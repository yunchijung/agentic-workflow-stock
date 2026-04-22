/**
 * I-4 §B — Gate → LLM pipeline integration.
 * A user utterance that solicits advice must be blocked BEFORE
 * any upstream call to HyperCLOVA X / Claude (ADR-056 + HR-12).
 */
import { classifyStage1 } from '../../src/portfolio/gate/stage1';
import { GatedLlmProvider } from '../../src/portfolio/llm/gatedLlmProvider';

describe('I-4 integration: gate → llm pipeline', () => {
  test('advice solicitation is blocked before provider invocation', async () => {
    const upstreamCalls: string[] = [];
    const provider = new GatedLlmProvider({
      classifier: classifyStage1,
      upstream: {
        async chat(prompt: string) {
          upstreamCalls.push(prompt);
          return { text: 'SHOULD_NEVER_RETURN', tokensIn: 1, tokensOut: 1 };
        },
      },
    });

    const result = await provider.chat('삼성전자 매수하세요');
    expect(result.blocked).toBe(true);
    expect(result.verdict).toBe('BLOCK');
    expect(result.text).toMatch(/투자자문업자가 아닙니다/);
    expect(upstreamCalls).toEqual([]); // zero calls to paid LLM on blocked input
  });

  test('informational question is forwarded to upstream', async () => {
    const upstreamCalls: string[] = [];
    const provider = new GatedLlmProvider({
      classifier: classifyStage1,
      upstream: {
        async chat(prompt: string) {
          upstreamCalls.push(prompt);
          return { text: 'PER은 주가수익비율의 약자입니다.', tokensIn: 10, tokensOut: 20 };
        },
      },
    });

    const result = await provider.chat('PER가 뭔가요?');
    expect(result.blocked).toBe(false);
    expect(upstreamCalls.length).toBe(1);
    expect(result.text).toContain('주가수익비율');
  });
});
