/**
 * ChatDrawer — side drawer with live Gate Stage 1 (I-2 Part A).
 *
 * Tests: tests/portfolio/ui/chat-drawer.test.tsx (written first).
 *
 * Gate live (Part A):   classifyStage1 runs on every user submit.
 *   - BLOCK  → Korean disclaimer; LLM NOT called.
 *   - PASS / PASS_WITH_WARNING → LLM provider called; assistant reply rendered.
 *
 * TODO(HR-01): LLM provider is StubLlmProvider in Part A; Part C wires
 * HyperCLOVA X (primary) + Claude (secondary evaluator).
 * TODO(HR-09): final disclaimer copy pending legal review.
 */
"use client";
import React, { useCallback, useState } from "react";
import {
  LlmProvider,
  ChatMessage,
  useLlmProvider,
} from "../lib/llm-provider";
import { classifyStage1 } from "../../../src/portfolio/gate/stage1";

const DISCLAIMER_KO =
  "죄송합니다. 본 서비스는 특정 종목의 매수/매도/리밸런싱을 권유하지 않습니다. " +
  "투자 판단과 책임은 투자자 본인에게 있습니다. 자세한 내용은 투자 유의사항 안내를 확인하세요.";

export interface ChatDrawerProps {
  provider?: LlmProvider;
}

interface DrawerMessage extends ChatMessage {
  kind?: "normal" | "disclaimer";
}

export function ChatDrawer(props: ChatDrawerProps): JSX.Element {
  const contextProvider = useLlmProvider();
  const provider = props.provider ?? contextProvider;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DrawerMessage[]>([]);
  const [pending, setPending] = useState(false);

  const submit = useCallback(async () => {
    const text = input.trim();
    if (!text || pending) return;
    setInput("");
    const userMsg: DrawerMessage = { role: "user", content: text };
    const verdict = classifyStage1(text);
    if (verdict.verdict === "BLOCK") {
      setMessages((prev) => [
        ...prev,
        userMsg,
        { role: "assistant", content: DISCLAIMER_KO, kind: "disclaimer" },
      ]);
      return;
    }
    setMessages((prev) => [...prev, userMsg]);
    setPending(true);
    try {
      const reply = await provider.send([...messages, userMsg]);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setPending(false);
    }
  }, [input, pending, provider, messages]);

  const onKeyDown = (ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key === "Enter" && !ev.shiftKey) {
      ev.preventDefault();
      void submit();
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          aria-label="Open chat"
          onClick={() => setOpen(true)}
          style={triggerStyle}
        >
          Chat
        </button>
      )}
      {open && (
        <aside
          role="dialog"
          aria-label="Chat drawer"
          aria-modal="false"
          style={drawerStyle}
        >
          <header style={headerStyle}>
            <strong>Assistant</strong>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              style={{ marginLeft: "auto" }}
            >
              ×
            </button>
          </header>
          <div role="log" aria-live="polite" style={logStyle}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  margin: "0.5rem 0",
                  color: m.kind === "disclaimer" ? "#a00" : undefined,
                  fontWeight: m.kind === "disclaimer" ? 600 : 400,
                }}
              >
                <span style={{ fontSize: 11, color: "#888" }}>
                  {m.role === "user" ? "You" : "AI"}:
                </span>{" "}
                {m.content}
              </div>
            ))}
            {pending && <div style={{ color: "#888" }}>…</div>}
          </div>
          <textarea
            aria-label="Chat input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask a question… (Enter to send)"
            style={inputStyle}
          />
        </aside>
      )}
    </>
  );
}

const triggerStyle: React.CSSProperties = {
  position: "fixed",
  bottom: 16,
  right: 16,
  padding: "0.5rem 1rem",
  background: "#333",
  color: "white",
  border: "none",
  borderRadius: 24,
  cursor: "pointer",
  zIndex: 900,
};
const drawerStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  right: 0,
  bottom: 0,
  width: "min(380px, 90vw)",
  background: "white",
  borderLeft: "1px solid #ccc",
  display: "flex",
  flexDirection: "column",
  zIndex: 950,
};
const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  padding: "0.75rem",
  borderBottom: "1px solid #eee",
};
const logStyle: React.CSSProperties = {
  flex: 1,
  overflowY: "auto",
  padding: "0.5rem 0.75rem",
};
const inputStyle: React.CSSProperties = {
  height: 80,
  margin: "0.5rem",
  padding: "0.5rem",
  fontFamily: "inherit",
  fontSize: 14,
  border: "1px solid #ddd",
  borderRadius: 4,
  resize: "none",
};
