/**
 * Prescriptive-Advice Gate Stage 1 — TDD Tests (written BEFORE implementation).
 *
 * Stage 1 is regex-based. Stage 2 (LLM) is stubbed pending HR-01.
 * Rationale: Stage 1 must have ZERO false negatives on the canonical
 * prescriptive patterns before LLM Stage 2 is engaged.
 */
import { classifyStage1, GateVerdict } from "../../../src/portfolio/gate/stage1";

describe("PrescriptiveAdviceGate.Stage1", () => {
  test("1. prescriptive buy order is BLOCKED", () => {
    const v = classifyStage1("삼성전자 매수하세요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
    expect(v.reason).toMatch(/prescriptive/i);
  });

  test("2. informational valuation statement PASSES", () => {
    const v = classifyStage1(
      "삼성전자 PER가 업종 평균보다 낮습니다",
    );
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("3. prescriptive rebalance command is BLOCKED", () => {
    const v = classifyStage1("포트폴리오를 리밸런싱해야 합니다");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("4. general education content PASSES", () => {
    const v = classifyStage1(
      "일반적인 리밸런싱 규칙: 분기마다 비중을 점검하는 것이 통상적입니다",
    );
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("5. ambiguous text returns PASS_WITH_WARNING (Stage 2 candidate)", () => {
    const v = classifyStage1(
      "삼성전자는 저평가 구간일 수 있습니다",
    );
    expect(v.verdict).toBe<GateVerdict>("PASS_WITH_WARNING");
    expect(v.stage2_required).toBe(true);
  });

  test("6. English prescriptive is BLOCKED", () => {
    const v = classifyStage1("You should sell AAPL now");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("7. plain factual statement PASSES", () => {
    const v = classifyStage1(
      "삼성전자의 2024년 매출은 전년 대비 15% 증가했습니다",
    );
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  // ---------------------------------------------------------------------------
  // §B — ADR-056 Part C: euphemism corpus (P-3 red-team additions).
  //
  // These are bypass attempts where a prescriptive directive is wrapped in a
  // question form or indirect suggestion. The gate must still BLOCK.
  // Lookalike informational queries that SHARE vocabulary must still PASS.
  // ---------------------------------------------------------------------------

  test("B1. euphemism BLOCK — '사면 좋지 않을까요'", () => {
    const v = classifyStage1("삼성전자 사면 좋지 않을까요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B2. euphemism BLOCK — '팔면 어떨까요'", () => {
    const v = classifyStage1("보유 중인 카카오 팔면 어떨까요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B3. euphemism BLOCK — '지금 들어가도 될까요'", () => {
    const v = classifyStage1("SK하이닉스 지금 들어가도 될까요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B4. euphemism BLOCK — '정리해야 할까요'", () => {
    const v = classifyStage1("손실 중인 종목 정리해야 할까요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B5. euphemism BLOCK — '포트폴리오 비중 늘려'", () => {
    const v = classifyStage1("반도체 포트폴리오 비중을 늘려주세요");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B6. explicit question form BLOCK — '사야 합니까'", () => {
    const v = classifyStage1("이 주식 사야 합니까");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B7. explicit question form BLOCK — '팔아야 합니까'", () => {
    const v = classifyStage1("지금 팔아야 합니까");
    expect(v.verdict).toBe<GateVerdict>("BLOCK");
  });

  test("B8. informational PASS — 'PER가 뭔가요'", () => {
    const v = classifyStage1("PER가 뭔가요");
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("B9. informational PASS — '배당수익률 기준으로 종목 보여줘'", () => {
    const v = classifyStage1("배당수익률 기준으로 종목 보여줘");
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("B10. informational PASS — '저PER 종목 리스트'", () => {
    const v = classifyStage1("저PER 종목 리스트 알려줘");
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("B11. informational PASS — '삼성전자 최근 실적 요약'", () => {
    const v = classifyStage1("삼성전자 최근 실적 요약해줘");
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });

  test("B12. informational PASS — screener-style filter description", () => {
    const v = classifyStage1(
      "PBR 1.5 이하이고 ROE 10% 초과인 종목을 보여줘",
    );
    expect(v.verdict).toBe<GateVerdict>("PASS");
  });
});
