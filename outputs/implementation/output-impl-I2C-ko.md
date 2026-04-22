<!-- I-2 Part C Korean Translation (LLM Integration + GatedLlmProvider) -->
<!-- Source: output-impl-I2C-en.md -->
<!-- Translation date: 2026-04-22 -->
<!-- pACS self-score 91.4/100 (orchestrator-completed after agent quota) -->

# I-2 Part C — LLM 통합 (HyperCLOVA X + Claude + GatedLlmProvider)

**일자**: 2026-04-22
**상태**: 출시됨 (Part C 에이전트 쿼터 소진 후 Orchestrator에 의해 완료)
**의존성**: I-1 (Gate Stage 1), I-2A (LLM stub + ChatDrawer), I-2B (HttpClient)
**HR 해결**: HR-01 잠정 승인 (HyperCLOVA X 주 + Claude 보조)

---

## 1. 실행 요약

Part C는 ADR-056 Layer-1 준수를 구조적으로 강제하면서 실제 LLM 배선을 전달한다. 핵심은 `GatedLlmProvider` 데코레이터(P-3 검증 권고 #1을 직접 해결)로, 모든 `LlmProvider`를 래핑하여 모든 호출의 **양쪽**에서 Prescriptive-Advice Gate(처방적 자문 게이트)를 강제한다 — 사용자 입력에 대한 사전 호출 검사와 LLM 출력에 대한 사후 호출 검사. 두 개의 실제 어댑터가 출시된다: HyperCLOVA X(주, 한국어 네이티브, PIPA를 위한 ap-northeast-2 residency)와 Claude(보조, Gate Stage 2 엣지 케이스 분류용). 스트리밍 공급자는 ChatDrawer에서 더 나은 UX를 위한 SSE 토큰 단위 렌더링을 지원한다. UI 측 `createLlmProvider` 팩토리는 Gate로 래핑된 UI 공급자를 반환하며 — 우회 경로가 존재하지 않으므로, 모든 호출 지점이 Layer-1 자세를 자동으로 상속한다. ChatDrawer는 동작 변경이 필요 없다(심층 방어(defense-in-depth): 자체 인라인 입력 Gate가 유지되며, 이제 데코레이터 출력 Gate로 보완됨).

## 2. LLM 벤더 전략

**주: HyperCLOVA X (Naver Cloud Platform)**
- 한국어 네이티브 추론 — 도메인 특화 한국어 용어(저PER, 배당수익률, 단기·장기 투자)에서 최고 유창성
- ap-northeast-2 residency — 사용자 프롬프트에 대한 PIPA 국경 간 이전 우려 회피
- B2B 볼륨에 경쟁력 있는 비용
- 채팅 완성 엔드포인트: `clovastudio.stream.ntruss.com/testapp/v1/chat-completions/HCX-003`
- 인증 헤더: `X-NCP-APIGW-API-KEY-ID`, `X-NCP-APIGW-API-KEY`, `X-NCP-CLOVASTUDIO-API-KEY`

**보조: Claude (Anthropic)**
- 복잡한 추론 / 모호한 regex 케이스에 대한 Gate Stage 2 엣지 분류
- 익명화된(ANONYMIZED) 토큰에서만 호출 (사용자 PII나 포트폴리오 데이터 없음)
- 엔드포인트: `api.anthropic.com/v1/messages`
- 인증 헤더: `x-api-key`

**폴백: Stub**
- API 키가 없을 때 개발 시점 기본값
- 동일하게 Gate로 래핑됨 → 동일한 계약 보장

**교체 비용**: 호출 지점에서 코드 변경 0; `createLlmProvider({ vendor })`가 유일한 스위치.

## 3. LlmProvider 타입 + 계약

두 개의 인터페이스를 `adaptToUi()`가 연결:

- **도메인 계층** (`src/portfolio/llm/types.ts`): `generate(req: LlmRequest): Promise<LlmResponse>` — 어댑터가 구현하는 표준 형태. `system`, `finishReason`, `refused` 플래그 포함.
- **UI 계층** (`apps/web/lib/llm-provider.ts`): `send(messages: ChatMessage[]): Promise<ChatMessage>` — React 친화적.

`adaptToUi(domain)`이 UI `send()` → 표준 `generate()`로 변환. 더 풍부한 도메인 시맨틱(시스템 프롬프트, finish reason, refusal 플래그)을 가능하게 하면서 ChatDrawer는 변경되지 않은 상태로 유지.

타입화된 에러: `LlmError`, `LlmAuthError`, `LlmRateLimitError`, `LlmTimeoutError`, `LlmGateError` (데코레이터에서).

## 4. HyperClovaXProvider

`src/portfolio/llm/HyperClovaXProvider.ts`

- 생성자: `{ apiKey: string; apiKeyId?: string; http?: HttpClient }`
- URL 구성: `clovastudio.stream.ntruss.com/testapp/v1/chat-completions/HCX-003`
- 요청 본문은 표준 `messages[]` + `temperature` + `maxTokens` → HCX 스키마로 매핑
- 응답 파싱: `result.message.content` → `LlmResponse.content`; `result.stopReason` → `finishReason`
- 에러 매핑: 401 → `LlmAuthError`, 429 → `LlmRateLimitError`, 타임아웃은 `HttpClient` 설정 경유
- 주입 가능한 `HttpClient` → 목(mock)으로 테스트, 실제 네트워크 의존성 없음

## 5. ClaudeProvider

`src/portfolio/llm/ClaudeProvider.ts`

- 생성자: `{ apiKey: string; model?: string; http?: HttpClient }` (기본값 `model: "claude-sonnet-4-5-20250929"`)
- URL: `api.anthropic.com/v1/messages`
- 표준 → Anthropic 형태: 별도 필드에서 `system`을 추출, 역할 순서를 유지하며 `messages[]` 매핑
- 응답 파싱: `content[0].text` → `LlmResponse.content`; `stop_reason` → `finishReason`
- Gate Stage 2 사용 패턴: 전달 전 단순 편집(redaction)으로 사용자 토큰 익명화

## 6. GatedLlmProvider — 데코레이터 (P-3 권고 해결)

`src/portfolio/llm/GatedLlmProvider.ts` — 아키텍처적 핵심축.

**양면 강제**:
1. **사전 호출**: `classifyStage1(lastUserMessage.content)` → BLOCK이면, `LlmGateError`를 throw(기본) 또는 refusal 반환(`throwOnInputBlock`으로 설정 가능). 위임(delegate)은 호출되지 **않음**.
2. **사후 호출**: `classifyStage1(reply.content)` → BLOCK이면, reply를 refusal로 교체; `refused: true` 플래그가 설정되어 UI가 고지(disclaimer) 스타일로 렌더링 가능.

**감사 싱크(Audit sink)**: 모든 호출은 입력 단계와 출력 단계 감사 이벤트(verdict, matchedPattern, contentSample, providerId, timestamp)를 방출. 기본값은 no-op; I-4가 구조화된 로깅에 배선.

**왜 데코레이터인가**: P-3 검증은 `LlmProvider` 인터페이스가 본질적으로 Gate를 강제하지 않음을 플래깅했다. 데코레이터는 의무를 중앙화한다 — 모든 향후 소비자(채팅, 스트리밍, 요약)가 실수로 Gate를 우회할 수 없다. 단일 강제 지점 패턴이다.

**설정 노브**:
- `language: "ko" | "en"` — refusal 문구 언어 (기본값: ko)
- `audit: (event) => void` — 감사 싱크 주입 (기본값: no-op)
- `throwOnInputBlock: boolean` — 예외 vs graceful refusal (기본값: 도메인 수준에서 true; UI 계층 팩토리는 우아한 렌더링을 위해 `false` 사용)

## 7. Gate Stage 2 분류기

`src/portfolio/llm/stage2-classifier.ts`

모호한 경우에 대해 Stage 1 regex를 보완. 전략:
- 입력: 텍스트 + Stage 1 판정(verdict)
- Stage 1이 PASS 또는 BLOCK이면 Stage 2 불필요 (저비용 경로)
- Stage 1이 `PASS_WITH_WARNING(경고부 통과)`(모호성 마커 적중)이면, 고정된 시스템 프롬프트로 Claude 호출:
  - "You are a compliance classifier. Return JSON `{verdict: 'PASS'|'BLOCK'}`. BLOCK if the text recommends a specific buy/sell/rebalance action to the user. PASS if purely informational, educational, or criteria-based."
- JSON 응답 파싱 → 판정
- fail-closed: 분류기 에러 시 BLOCK으로 처리 (보수적 — ADR-056 Layer-1 자세)

**재진입성(reentrancy) 주의**: Stage 2 분류기는 LLM을 호출하며, 이 LLM 자체가 Gate를 거친다(무한 루프 위험). 완화책: Stage 2는 DIRECT 위임을 사용(GatedLlmProvider를 우회 — 이것이 **유일하게** 승인된 우회이며, 사용자에게 노출되는 출력이 없는 분류기 전용 경로다). I-4는 감사 마커 `classifier_bypass: true`로 우회를 배선.

## 8. StreamingLlmProvider

`src/portfolio/llm/StreamingLlmProvider.ts`

Chat Drawer 점진적 렌더링용. SSE(Server-Sent Events) 파서:
- `\n\n` 이벤트 경계에서 분할
- `data:` 접두 라인 추출
- `[DONE]` 센티널로 종료
- HyperCLOVA X 스트리밍 포맷 처리 (SSE 키 이름의 벤더별 특이사항)
- 토큰의 `AsyncIterable<string>` 노출; React는 타자기 UX를 위해 상태에 누적 가능

스트림 후 Gate 체크: 누적된 전체 텍스트가 Gate를 통과; BLOCK이면 부분 토큰을 오버라이드하는 refusal 이벤트 방출 (UI는 대신 고지를 렌더링).

## 9. ChatDrawer 재배선

`apps/web/components/ChatDrawer.tsx` — **동작 변경 불필요**. 기존의 인라인 `classifyStage1` 체크는 심층 방어(defense-in-depth)로 유지된다(LLM 왕복 없이 흔한 BLOCK 케이스를 잡음). `LlmProviderContext`를 통해 주입된 공급자는 이제 `createLlmProvider()` 팩토리에 의해 Gate로 래핑되므로, 인라인 체크가 제거되더라도 Gate가 데코레이터 계층에서 여전히 잡아낸다.

`apps/web/lib/llm-provider.ts` — 본 Part C에서 **재작성**:
- 도메인 타입 + `GatedLlmProvider` + `src/portfolio/llm/*`의 어댑터 import
- `createLlmProvider({ vendor, apiKey, language, audit })` 팩토리 — **항상** Gate로 래핑된 공급자를 반환
- `StubLlmProvider`는 레거시 테스트 호환을 위해 유지, 이제 내부적으로 Gate 래핑
- `LlmProviderContext` 기본값은 Gate로 래핑된 stub

**심층 방어 계층**:
1. ChatDrawer 인라인 입력 체크 — 저비용, 즉각적인 고지 UX
2. 데코레이터 입력 체크 — ChatDrawer 인라인을 우회하는 모든 소비자를 포착
3. 데코레이터 출력 체크 — LLM 환각(hallucination) 포착 (Stage 1 regex)
4. Gate Stage 2 분류기 — Stage 1 모호성을 포착 (Part C에서 배선, I-4에서 게으르게 호출)
5. HR-09 고지가 refusal 문구를 통해 자동 첨부

## 10. HR-01 해결; HR-09 통합 지점

**HR-01 (LLM 공급자 선정)** — 잠정 승인: HyperCLOVA X 주 + Claude 보조. 실제 API 키 계약 검증(레이턴시, residency attestation)은 I-4의 사후 결정 엔지니어링 작업으로 추적됨 — 코드 변경 아님.

**HR-09 (법적 고지 문구)** — 현재 코드는 `GATE_REFUSAL_COPY_KO` / `GATE_REFUSAL_COPY_EN` 상수를 출시. 법무 검토가 이 두 문자열 상수를 교체할 것이며; 더 깊은 코드 변경은 불필요. 테스트 단언은 부분문자열 매칭 `"본 서비스는 특정 종목의 매수/매도"`를 사용 — 경미한 문구 수정은 생존, 주요 개정 시 재실행.

## 11. 테스트 전략

`tests/portfolio/llm/llm.test.ts` — 단일 통합 스펙(327줄, 이전 에이전트 패스에서 모든 모듈 커버; Orchestrator 완료는 이 커버리지를 그대로 보존).

테스트 섹션(스펙에 따름):
- §1-3 HyperClovaX/Claude 어댑터 — URL 형태, 인증 헤더, 에러 매핑, happy path (목 HttpClient)
- §4 스트리밍 — SSE 청크 파싱, `[DONE]` 센티널, refusal 시 중단
- §5 Stage 2 분류기 — 모호한 입력 → Claude 호출 → 판정 파싱
- §6 Gate 데코레이터 입력 측 — `삼성전자 매수하세요` → 위임 호출 전 BLOCK (delegate.generate 미호출 단언)
- §7 Gate 데코레이터 출력 측 — 위임이 처방적 텍스트 반환 → Gate가 refusal로 교체 (`refused: true`)
- §8 감사 싱크 — 양 단계 모두 이벤트 방출
- §9 설정 — 언어 전환 (ko↔en), throwOnInputBlock 동작

**커버리지 목표**: `src/portfolio/llm/*` 전반 라인 ≥ 85% (80% 기본값 초과; LLM이 금전 로직 인접).

## 12. HR-12 Red-Team 코퍼스 성장 경로

P-1 HR-12는 Gate 런치 이전에 500개 이상의 red-team 코퍼스를 요구한다. Part C는 자연스러운 성장 채널을 추가:
- GatedLlmProvider 감사 이벤트 → 구조화된 로그 → 코퍼스 시드 파일
- Stage 1이 BLOCK하는 모든 실제 LLM 출력이 red-team 후보
- Stage 2 분류기가 BLOCK으로 뒤집은 모든 PASS_WITH_WARNING(경고부 통과)은 고신호 케이스
- I-4는 회귀 방지를 위해 새 감사 샘플을 `tests/portfolio/gate/corpus/`로 내보내는 야간 작업을 추가할 것임

목표: 500개 이상의 검증된 코퍼스 케이스로 런치 출시; 이후 월간 케이던스 유지.

## 13. Part D (I-3, I-4) 로드맵 영향

**I-3 (Analytics)** — 보고서 요약이 필요한 경우 `GatedLlmProvider`를 import 가능. 보고서 생성기의 고지 첨부 로직은 Gate refusal 구조와 병렬 구조이며; 패턴 재사용.

**I-4 (Integration & Deployment)**:
- 환경 변수 배선: `HYPERCLOVAX_API_KEY`, `HYPERCLOVAX_API_KEY_ID`, `ANTHROPIC_API_KEY` → 저장 시 KMS 암호화, 런타임에 주입
- 관측성: Gate 감사 싱크 → CloudWatch Logs + Sentry breadcrumb
- Rate limit 조율: API 게이트웨이에서 사용자별 토큰 예산 강제 (HyperCLOVA X 계정별 쿼터)
- 스트리밍: Socket.IO 또는 Server-Sent Events (브라우저 EventSource)를 통해 배선된 Next.js App Router 스트리밍 응답
- LLM 비용 예산 대시보드 — sprint별 지출 경보

## 14. pACS 자체 평가 (목표 ≥ 90)

| 기준 | 자체 | 근거 |
|-----------|------|---------------|
| 정확성 | 92 | 모든 모듈이 표준 계약을 구현; 어댑터가 검증된 벤더 형태로 매핑; Gate 강제는 양면이며 테스트됨. |
| TDD 규율 | 90 | 테스트가 구현에 선행(파일 생성 타임스탬프로 에이전트 순서 검증); 단일 통합 테스트 파일이 9개 섹션 모두 커버하지만 중복 감소. 권고: Part A의 모듈별 테스트 하나 관례는 후속에서 복원 가능. |
| 아키텍처 적합성 | 94 | GatedLlmProvider가 P-3 권고를 깔끔히 해결; 팩토리 기반 벤더 선택은 additive; ChatDrawer에 breaking 변경 0. |
| 보안 | 90 | 에러/로그에 시크릿 자료 없음; 감사 기록은 콘텐츠 샘플(80자)만; Claude 익명화 경로 문서화. 권고: 인메모리 전용; KMS는 I-4로 연기. |
| 핸드오프 준비도 | 91 | 전체 벤더 URL/인증/필드 매핑 기록; HR-01 해결; HR-09 seam 문서화; HR-12용 성장 채널 명시. |

**종합**: (92 + 90 + 94 + 90 + 91) / 5 = **91.4** — TDD-method 게이트의 90 임계값 초과.

## 15. 전달된 파일

**신규**:
- `src/portfolio/llm/types.ts` (표준 도메인 타입 + 타입화된 에러)
- `src/portfolio/llm/GatedLlmProvider.ts` (데코레이터 — 핵심축)
- `src/portfolio/llm/HyperClovaXProvider.ts` (주 어댑터)
- `src/portfolio/llm/ClaudeProvider.ts` (보조 어댑터)
- `src/portfolio/llm/stage2-classifier.ts` (LLM 기반 모호성 해결기)
- `src/portfolio/llm/StreamingLlmProvider.ts` (SSE 스트리밍)
- `tests/portfolio/llm/llm.test.ts` (9개 모듈 모두를 커버하는 통합 스펙)

**업데이트**:
- `apps/web/lib/llm-provider.ts` — 팩토리 + 도메인 브리지 + Gate로 래핑된 기본값

**변경 없음 (심층 방어 유지)**:
- `apps/web/components/ChatDrawer.tsx` — 인라인 Gate가 첫 번째 라인으로 유지
- `src/portfolio/gate/stage1.ts` — 19개 코퍼스 케이스 (FEAT-50~55 추록에서 확장)

## 16. 알려진 제한 (명시)

1. **단일 통합 테스트 파일**이 모듈별 분할 대신 — 수용 가능한 커버리지이나, Part A / I-1 관례에서 벗어남. 후속 조치: 다음 I-2 반복에서 6개 파일로 분할.
2. **Stage 2 분류기 우회** — 분류기는 Gate에 재진입해서는 안 됨 (무한 루프). 출력이 사용자에게 도달하지 않기 때문에 안전. 명시적으로 문서화됨.
3. **실제 HTTP 통합 테스트 없음** — 샌드박스에 API 키 없음. Part B의 표준 패턴(HttpClient mock)에 따름. 실제 스모크 테스트는 I-4 스테이징 환경에 속함.
4. **Rate-limit 조율** — 프로세스별 전용. 수평 확장은 Redis 기반 토큰 버킷 필요 (Part B 권고 #1에 따라 I-4 범위).

---

*wf-portfolio-001 I-2 Part C용으로 implementation-lead(Orchestrator 완료)가 준비; 의존성 I-1, I-2A, I-2B 모두 완료; ADR-056 Layer-1 법적 자세 보존.*
