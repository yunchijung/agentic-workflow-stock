/**
 * Streaming LLM provider utilities.
 *
 * Tests: tests/portfolio/llm/llm.test.ts §13-§14.
 *
 * This module ships:
 *   - `StreamEvent`                : per-token event shape.
 *   - `parseSseStream(stream)`     : async iterator that parses an SSE
 *                                    byte stream (Server-Sent Events) per
 *                                    HyperCLOVA X streaming protocol.
 *   - `StreamingLlmProvider`       : optional interface consumers may
 *                                    implement alongside `LlmProvider`
 *                                    to expose token-by-token reads.
 *
 * SSE protocol notes:
 *   - Events are delimited by blank line ("\n\n").
 *   - Lines starting with "data: " carry a JSON payload OR the sentinel
 *     "[DONE]" which terminates the stream.
 *   - Chunks may split mid-event; we buffer until "\n\n" arrives.
 *
 * React render strategy (doc-only, wired in ChatDrawer):
 *   - Consumer calls `provider.generateStream(req)`.
 *   - For each `{delta, done}` event, append `delta` to the assistant
 *     message state; flush React updates at ~60fps via setState batching.
 *   - On `done=true`, run Gate Stage 1 on accumulated content; if BLOCK,
 *     replace with refusal copy (same contract as GatedLlmProvider).
 */
import type { LlmProvider, LlmRequest } from "./types";

export interface StreamEvent {
  delta: string;
  done: boolean;
}

export interface StreamingLlmProvider extends LlmProvider {
  generateStream(req: LlmRequest): AsyncIterable<StreamEvent>;
}

/**
 * Parse a byte stream of SSE events into `StreamEvent` objects.
 * Recognizes HyperCLOVA X delta shape `{"delta":"..."}` and passes
 * through unknown shapes' `delta` field. Emits `{done:true}` on
 * `[DONE]` sentinel.
 */
export async function* parseSseStream(
  stream: ReadableStream<Uint8Array>,
): AsyncIterable<StreamEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let sepIdx: number;
      while ((sepIdx = buffer.indexOf("\n\n")) !== -1) {
        const rawEvent = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);
        const event = parseEvent(rawEvent);
        if (event) {
          yield event;
          if (event.done) return;
        }
      }
    }
    // Flush tail (rare, SSE should always end with \n\n).
    if (buffer.length > 0) {
      const event = parseEvent(buffer);
      if (event) yield event;
    }
  } finally {
    reader.releaseLock();
  }
}

function parseEvent(raw: string): StreamEvent | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("data:")) return null;
  const payload = trimmed.slice(5).trim();
  if (payload === "[DONE]") return { delta: "", done: true };
  try {
    const obj = JSON.parse(payload) as { delta?: string; text?: string };
    const delta = obj.delta ?? obj.text ?? "";
    return { delta, done: false };
  } catch {
    return null;
  }
}
