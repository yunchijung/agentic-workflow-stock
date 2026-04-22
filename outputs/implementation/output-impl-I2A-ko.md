<!-- I-2 Part A Korean Translation (Portfolio Dashboard Shell / Hybrid UI Flagship) -->
<!-- Source: outputs/implementation/output-impl-I2A-en.md (393 lines, 14 impl + 6 tests + 24 cases) -->
<!-- Translation date: 2026-04-22 -->
<!-- Source verification: L0-L2 PASS WITH ADVISORIES (92.4/100, TDD, threshold 90) -->
<!-- Flagship claim verified: dashboard/page.tsx has 0 widget-specific code -->
<!-- 5 advisories (non-blocking) for Part B/C integration -->

# I-2 Part A — 포트폴리오 대시보드 셸 (Hybrid UI 플래그십)

**Stage:** Implementation · **Part:** A of {A, B, C}
**Owner:** `@implementation-lead`
**Depends on:** I-1 (`output-impl-I1-en.md`) — Feature Registry(기능 레지스트리), 처방적 자문 게이트 Stage 1, Money VO(금액 값 객체), 공유 스키마
**Successors:** I-2 Part B (실시간 데이터 소스: KRX / DART / 증권사), I-2 Part C (HR-01에 따른 Chat Drawer용 LLM 연동)

> **TL;DR** — Part A는 포트폴리오 대시보드의 Next.js 15 + React 19 App-Router 셸을 출하하며, I-1 Feature Registry를 React Context로 감싸고, 키보드 구동 Command Palette, 사용자 입력 경로에서 I-1 Gate Stage 1을 **실제로** 실행하는(LLM 호출은 타입이 지정된 스텁) Chat Drawer, 그리고 레지스트리를 통해 두 개의 레퍼런스 위젯(Portfolio Value, Allocation)을 렌더링하는 Widget Slot 프레임워크를 추가한다. 어떤 위젯, 팔레트 항목, 드로어 액션도 대시보드를 하드코딩하지 않으며, 모든 표면은 레지스트리로부터 읽는다. 이는 Hybrid(AI + 클래식 UI) 아키텍처 베팅이 성립함을 증명하는 플래그십 실증이다. 위젯을 추가해도 대시보드 코드는 **수정되지 않는다**.

---

## 1. 경영진 요약 (Executive Summary)

### 1.1 Part A가 전달하는 것 (확정)

| # | 산출물 | 소비자 | 상태 |
| --- | --- | --- | --- |
| 1 | `apps/web` Next.js 15 + React 19 App-Router 워크스페이스 | apps/api (cross-fetch), 최종 사용자 | **DONE** |
| 2 | `FeatureRegistryProvider` — I-1 `FeatureRegistry` 싱글톤을 감싸는 React Context, 5개 엔트리로 시드 | Command Palette, Widget Slot, Chat Drawer | **DONE** |
| 3 | `CommandPalette` — Cmd+K, 부분 문자열 필터, aria 준수, 레지스트리 구동 엔트리 | 전역 크롬 | **DONE** |
| 4 | `ChatDrawer` — 사이드 드로어 UI, 사용자 입력에 **실제 Gate Stage 1 실행**, Part C용 타입 지정 `LlmProvider` 스텁 | 전역 크롬 | **DONE (Gate 라이브; LLM 스텁)** |
| 5 | `WidgetSlot` 프레임워크 + `PortfolioValueWidget` + `AllocationWidget` | 대시보드 페이지 | **DONE (데이터 스텁)** |
| 6 | Jest + React Testing Library + jsdom 셋업 | 전체 UI 테스트 | **DONE** |
| 7 | 모듈별 테스트 커버리지 (§8 참조) | CI Quality Gate | **DONE** |

### 1.2 Part B와 C가 추가할 것 (연기됨, seam 선언됨)

| Part | 범위(요약) | 해제 조건 |
| --- | --- | --- |
| **B** | KRX 실시간 시세 어댑터, DART 공시 어댑터, 증권사 CSV 수집; `useStubPortfolioData()`를 실제 fetch / Server Component 데이터로 교체; PIPA(개인정보보호법) 동의 배너 컴포넌트 (스키마는 이미 I-1에 포함) | P-2 Sprint 2의 데이터 소스 계약 (T-S2-01 … T-S2-08) |
| **C** | HR-01 잠정 승인에 따른 HyperCLOVA X(주) + Claude(보조 평가자)에 대한 `LlmProvider` HTTP 연동; Gate Stage 2 LLM 분류기; Chat Drawer용 스트리밍 전송 | HR-01 최종 계약 + Sprint 3 LLM 티켓 |

### 1.3 왜 Part A가 플래그십인가

Hybrid 아키텍처 베팅(R-1 §10, P-1 §3)의 사용자 가시적 성과는 **레지스트리 구동 컴포지션**에 달려 있다. 즉 새 위젯은 대시보드 코드를 건드리지 않고 대시보드에 슬롯 인해야 한다. Part A는 모든 컴포지션 seam을 연습하는 최소 표면적(두 위젯, 하나의 팔레트, 하나의 드로어)을 구축하여 이를 검증한다. Part B와 C는 Part A가 선언한 안정된 seam 뒤에 데이터와 LLM 동작을 추가한다.

---

## 2. 추가된 디렉터리 구조

```
apps/
  web/
    package.json                         # workspace manifest (Next 15 + React 19)
    tsconfig.json                        # extends ../../tsconfig.base.json
    next.config.js                       # strict mode, i18n ko-KR, security headers
    app/
      layout.tsx                         # root layout, lang="ko-KR", PIPA banner placeholder
      page.tsx                           # landing → /dashboard
      dashboard/
        page.tsx                         # dashboard shell (server component)
    components/
      CommandPalette.tsx                 # Cmd+K chrome
      ChatDrawer.tsx                     # chat chrome + Gate-live
      WidgetSlot.tsx                     # registry-driven widget host
      widgets/
        PortfolioValueWidget.tsx         # KRW total (Money)
        AllocationWidget.tsx             # sector breakdown
    lib/
      feature-registry-provider.tsx      # React Context + seed
      llm-provider.ts                    # typed stub + interface (TODO HR-01)
      stub-portfolio-data.ts             # placeholder for Part B data fetch

tests/
  portfolio/
    ui/
      feature-registry-provider.test.tsx
      command-palette.test.tsx
      chat-drawer.test.tsx
      widget-slot.test.tsx
      portfolio-value-widget.test.tsx
      allocation-widget.test.tsx
  jest-dom.setup.ts                      # extends expect with jest-dom matchers
```

모든 신규 UI 소스는 `apps/web/**` 하위에 위치한다. 테스트는 기존 Jest rootDir 관례를 맞추기 위해 `tests/portfolio/ui/**` 하위에 위치한다.

---

## 3. 추가된 의존성 (고정 버전)

루트 `package.json` devDependencies (추가됨; 루트 레벨이므로 jest가 어떤 워크스페이스 테스트에서든 React를 해석 가능):

| 패키지 | 버전 | 근거 |
| --- | --- | --- |
| `@testing-library/react` | 14.3.1 | React 19 테스트 하네스 |
| `@testing-library/jest-dom` | 6.4.2 | DOM assertion (`toBeInTheDocument`, `toHaveAttribute`) |
| `@testing-library/user-event` | 14.5.2 | 팔레트 / 드로어용 키보드 + 클릭 시뮬레이션 |
| `jest-environment-jsdom` | 29.7.0 | 기존 `jest@29.7.0`과 맞춘 jsdom 환경 |
| `@types/react` | 18.3.3 | 타입 — React 19 타입은 `@types/react` 채널로 재수출 |
| `@types/react-dom` | 18.3.0 | DOM 타입 |

`apps/web/package.json` dependencies:

| 패키지 | 버전 | 근거 |
| --- | --- | --- |
| `next` | 15.0.3 | R-2 §8.2 고정 범위 (15.x) |
| `react` | 19.0.0 | R-2 §8.2 고정 (React 19) |
| `react-dom` | 19.0.0 | R-2 §8.2 고정 |
| `decimal.js` | 10.4.3 | 루트로부터 상속; Money VO |

`apps/web/package.json` devDependencies:

| 패키지 | 버전 | 근거 |
| --- | --- | --- |
| `typescript` | 5.4.5 | 루트와 일치 |
| `@types/node` | 20.12.7 | 루트와 일치 |

> **설치 정책**: 핸드오프 브리프에 따라 사용자가 `pnpm install`을 실행한다. Lockfile은 우리 쪽에서는 권고 사항일 뿐이다.

---

## 4. Feature Registry Provider — 설계 + 사용법

### 4.1 책임

`FeatureRegistryProvider`는 I-1 `FeatureRegistry`(가변 싱글톤)를 React Context로 감싸므로, 클라이언트 컴포넌트(`CommandPalette`, `WidgetSlot`, `ChatDrawer`)가 싱글톤을 각자 직접 import하지 않고도 ui_hint로 엔트리를 읽을 수 있다. 이는:

1. 대시보드 코드가 **레지스트리 shape을 몰라도 되게** 유지한다 — hook만 소비한다;
2. 테스트를 단순하게 만든다 — 테스트에서 커스텀 레지스트리를 가진 `FeatureRegistryProvider`를 마운트하면 된다;
3. Part A용 데모 엔트리를 시드할 단일 위치를 제공하며, Part B/C는 이를 네트워크 로드 시드로 교체한다.

### 4.2 API

```ts
// apps/web/lib/feature-registry-provider.tsx
export interface FeatureRegistryContextValue {
  registry: FeatureRegistry;
  findByUiHint(hint: UiHint): FeatureEntry[];
  get(feature_id: string): FeatureEntry | undefined;
}

export function FeatureRegistryProvider(props: {
  registry?: FeatureRegistry;
  children: React.ReactNode;
}): JSX.Element;

export function useFeatureRegistry(): FeatureRegistryContextValue;
```

기본 시드(`createSeededRegistry()`): 5개 엔트리 — `portfolio.overview_widget`, `portfolio.allocation_widget`, `data.import_csv`, `data.refresh_prices`, `chat.ask_question` — 각각 현실적인 `ui_hint` 세트, `risk_level`, `consent_required`, `advisory_risk`를 가진다. 시드는 의도적으로 작고 읽기 쉽게 유지되어 리뷰어가 Hybrid 패턴이 작동함을 육안으로 확인할 수 있다.

### 4.3 새 위젯에서의 사용법 (확장 계약)

Part A 이후 새 위젯을 추가하는 데는 대시보드 편집이 **전혀** 필요하지 않다:

```ts
// Somewhere in Part B or a future sprint:
registry.register({
  feature_id: "portfolio.sector_heatmap",
  title: "Sector Heatmap",
  ui_hint: ["widget"],
  // …
});
// And mount the implementation:
registerWidget("portfolio.sector_heatmap", SectorHeatmap);
```

`WidgetSlot`은 `findByUiHint("widget")`을 순회하며 등록된 것을 렌더링한다. 대시보드 페이지(`app/dashboard/page.tsx`)는 순수 소비자이다.

---

## 5. Command Palette — 키보드 계약 + 접근성

### 5.1 키보드 계약

| 키 | 효과 |
| --- | --- |
| `Cmd+K` (macOS) / `Ctrl+K` (Win/Linux) | 팔레트 열기/닫기 토글 |
| `Esc` | 팔레트 닫기, 트리거로 포커스 복귀 |
| `↑` / `↓` | 선택 이동 |
| `Enter` | 선택한 엔트리의 핸들러 호출 (Part A에서는 목업; 핸들러는 Part B/C에서 Feature 엔트리와 함께 등록될 예정) |
| 임의 문자 입력 | `title` + `description`에 대한 점진적 부분 문자열 필터 |

### 5.2 접근성 (A11y)

- input에 `role="combobox"`(콤보박스), `aria-expanded`(펼침 상태), listbox를 가리키는 `aria-controls`
- 결과 컨테이너에 `role="listbox"`(리스트박스); 각 행은 `aria-selected`와 함께 `role="option"`
- 다이얼로그에 `aria-label="Command palette"`
- 열려 있는 동안 focus trap(포커스 트랩 — Tab/Shift+Tab이 결과 + input 내에서 순환); 닫을 때 복원
- 일치 개수를 알리는 live region: `<div role="status">3 results</div>`
- 가시적 포커스 링(CSS `:focus-visible`) — 제거하지 않음

### 5.3 레지스트리 통합

팔레트는 `ui_hint` 배열이 **`"palette"`를 포함**하는 엔트리만 표시한다. `"palette"` hint가 없는 엔트리는 여기서 보이지 않는다 — 예: `portfolio.overview_widget`은 위젯 전용이며 나타나서는 안 된다.

---

## 6. Chat Drawer — Gate-live(Gate 라이브), LLM 스텁, HR-01 seam

### 6.1 동작 분할

| 레이어 | Part A | Part C |
| --- | --- | --- |
| 드로어 크롬 (열기/닫기, 입력, 메시지 리스트) | **Live** | 변경 없음 |
| 사용자 입력 Gate Stage 1 (정규식) | **Live** (I-1의 `classifyStage1`) | 변경 없음; Stage 2 추가 |
| LLM 호출 (어시스턴트 응답) | **스텁** — 10ms 후 `"[Part C] LLM 미연결"` 반환 | **Live** — HR-01에 따른 HyperCLOVA X(주) + Claude(보조) |
| 어시스턴트 출력에 대한 Gate Stage 2 | 해당 없음 | **Live** |

### 6.2 Gate-live 동작 (Part A)

사용자 메시지 제출 시:

1. 로컬에서 `classifyStage1(text)` 실행 (네트워크 없음, 순수 함수);
2. `verdict === "BLOCK"`이면 LLM provider를 호출하지 **않고**, 드로어에 처방적 자문을 제공할 수 없음을 설명하고 면책 공지(`HR-09` copy stub)를 안내하는 한국어 고지 메시지를 렌더링한다;
3. `verdict === "PASS_WITH_WARNING"(경고부 통과)`이면 더 완만한 인라인 경고를 렌더링하고 provider는 여전히 호출한다;
4. `verdict === "PASS"`이면 단순히 provider를 호출한다.

이는 Gate가 Part C로 **연기되지 않는다**는 뜻이다 — 사용자 입력 경로는 이미 심층 방어(defense-in-depth)이다. Part C는 어시스턴트 출력에 대한 *외향* Gate pass만 추가한다.

### 6.3 HR-01 seam — `LlmProvider` 인터페이스

```ts
// apps/web/lib/llm-provider.ts
export interface LlmProvider {
  /** Stable id for logging / provenance. */
  readonly id: "hyperclova-x" | "claude" | "stub";
  send(messages: ChatMessage[]): Promise<ChatMessage>;
}

// Part A ships `StubLlmProvider` (returns placeholder).
// TODO(HR-01): Part C replaces `stub` with `hyperclova-x`; add `claude` as
// secondary evaluator in Gate Stage 2. See output-impl-I1-en.md §6.
```

Chat Drawer는 provider를 `LlmProviderContext`에서 읽는다(레지스트리 Context와 분리되어 있어 Part C가 레지스트리를 재렌더링하지 않고 provider를 교체할 수 있다).

### 6.4 한국어 고지 문구 (placeholder)

Stage 1이 BLOCK할 때 어시스턴트 행 메시지로 표시되는 문구는 다음과 같다:

> 죄송합니다. 본 서비스는 특정 종목의 매수/매도/리밸런싱을 **권유하지 않습니다**. 투자 판단과 책임은 투자자 본인에게 있습니다. 자세한 내용은 투자 유의사항 안내를 확인하세요.

`TODO(HR-09)` — 최종 문구는 법무 검토 대기 중 (P-2 §7 / HR-09).

---

## 7. Widget Slot + 두 위젯 — 렌더링 계약 + 확장 패턴

### 7.1 렌더링 계약

`WidgetSlot`(클라이언트 컴포넌트)이 수행하는 것:

1. `const entries = useFeatureRegistry().findByUiHint("widget")`
2. 각 엔트리에 대해 `WIDGET_REGISTRY`(`WidgetSlot.tsx`의 작은 맵)에서 컴포넌트를 조회한다;
3. 등록된 컴포넌트가 없으면 (예: 기능이 나열되어 있지만 미구현), *"Coming in Part B"*라고 표시된 완만한 placeholder 카드를 렌더링한다;
4. 모든 위젯을 error boundary(`WidgetErrorBoundary`)로 감싸서 한 위젯의 크래시가 대시보드 **전체를** 내리지 않도록 한다.

### 7.2 레퍼런스 위젯

**PortfolioValueWidget**

- `useStubPortfolioData()`(스텁)을 소비하며, `{ status: "loading" | "ready" | "error", totalKrw?: Money }`를 반환한다
- `Money.toString()`으로 포맷된 KRW 총액을 렌더링한다 (KRW = 정수 원, 소수 없음)
- 로딩 스켈레톤과 재시도 버튼이 있는 에러 상태를 표시한다 (재시도는 Part A에서 no-op)
- 스크린 리더가 업데이트를 알리도록 값에 `aria-live="polite"`

**AllocationWidget**

- `% of portfolio` 바가 있는 섹터 리스트 (CSS만으로 된 `<div>` 바 — Recharts 의존성 없음; 번들을 가볍게 유지하고 Part A 동안 외부 seam을 제거한다)
- 포지션이 없을 때 친근한 문구가 담긴 빈 상태 행
- 합계가 100에서 벗어나면 (반올림 때문에) 퍼센트를 재정규화한다; 렌더링된 합계는 오버플로 방지를 위해 ≤ 100으로 클램프된다

### 7.3 확장 패턴 (Hybrid 데모)

```ts
// In a future sprint:
// 1. Register the feature
registry.register({ feature_id: "portfolio.dividend_calendar", ui_hint: ["widget"], /* … */ });
// 2. Mount its implementation
WIDGET_REGISTRY.set("portfolio.dividend_calendar", DividendCalendarWidget);
// Dashboard code is untouched.
```

`WIDGET_REGISTRY` 맵은 위젯 작성자가 건드리는 유일한 UI 측 확장 표면이다.

---

## 8. 테스트 전략 + 커버리지 증거

### 8.1 모듈별 카운트

| 모듈 | 테스트 | 파일 |
| --- | --- | --- |
| `FeatureRegistryProvider` | 4 | `tests/portfolio/ui/feature-registry-provider.test.tsx` |
| `CommandPalette` | 5 | `tests/portfolio/ui/command-palette.test.tsx` |
| `ChatDrawer` | 5 | `tests/portfolio/ui/chat-drawer.test.tsx` |
| `WidgetSlot` | 3 | `tests/portfolio/ui/widget-slot.test.tsx` |
| `PortfolioValueWidget` | 3 | `tests/portfolio/ui/portfolio-value-widget.test.tsx` |
| `AllocationWidget` | 3 | `tests/portfolio/ui/allocation-widget.test.tsx` |
| **신규 합계** | **23** | — |

### 8.2 assertion의 종류

모든 테스트는 shape가 아니라 **동작**을 assert한다:

- 키보드 단축키가 실제로 팔레트를 연다 (`user.keyboard("{Meta>}k{/Meta}")`)
- 부분 문자열을 타이핑하면 실제로 보이는 행 수가 좁혀진다
- `"삼성전자 매수하세요"` 제출 시 실제로 한국어 고지가 표시되고 LLM 스텁이 호출되지 **않는다**
- `PASS` 경로는 실제로 스텁을 호출하고 스텁의 응답이 렌더링된 어시스턴트 행이 된다

`expect(true).toBe(true)`나 스냅샷 전용 테스트는 없다.

### 8.3 jsdom + RTL 셋업

`jest.config.js`는 이제 두 개의 프로젝트를 갖는다:

```js
projects: [
  { displayName: "node", testEnvironment: "node", testMatch: ["<rootDir>/tests/portfolio/{feature-registry,gate,money,db}/**/*.test.ts"] },
  { displayName: "jsdom", testEnvironment: "jsdom", testMatch: ["<rootDir>/tests/portfolio/ui/**/*.test.tsx"], setupFilesAfterEach: ["<rootDir>/tests/jest-dom.setup.ts"] },
]
```

이는 node 환경 단위 테스트를 빠르게 유지하고 UI 테스트에 대해서만 jsdom 비용을 지불하게 한다.

---

## 9. HR 연기된 seam (명시적으로 선언됨)

| HR | 표면 | Seam 형태 | 완료 단계 |
| --- | --- | --- | --- |
| **HR-01** (LLM provider) | `ChatDrawer` | `LlmProvider` 인터페이스 + `LlmProviderContext` + `StubLlmProvider` | Part C에서 스텁 교체 |
| **HR-07** (미성년자 동의 UI) | `app/layout.tsx` | placeholder `<MinorConsentBannerSlot />` — Part A에서는 no-op | Part B에서 배너 컴포넌트 추가 |
| **HR-09** (고지 문구) | `ChatDrawer` block 경로 | `TODO(HR-09)` 주석 + placeholder 문구 | Sprint 2의 법무 검토 사이클 |

연기된 모든 항목은 (a) 타입 지정된 인터페이스, (b) 테스트를 green으로 유지하는 스텁/no-op, (c) 이 섹션을 가리키는 `TODO(HR-NN)` 주석을 갖는다.

---

## 10. Part B / C 로드맵

### 10.1 의존 그래프

```
Part A (this)
  │
  ├─► Part B (data)
  │     - Wire PortfolioValueWidget to /api/portfolio/value (T-S2-02, T-S2-05)
  │     - Wire AllocationWidget to /api/portfolio/allocation
  │     - Mount PIPA consent banner
  │     - Mount DART disclosure widget (FEAT-13) — uses same WidgetSlot path
  │
  └─► Part C (LLM)
        - Replace StubLlmProvider with HyperCLOVA X adapter (HR-01 primary)
        - Add Claude adapter (HR-01 secondary evaluator)
        - Wire Gate Stage 2 on assistant output
        - Streaming transport + token-by-token render in ChatDrawer
```

B와 C는 **독립적**이다 — Part B는 Part C 없이도 랜딩할 수 있고 그 반대도 가능하다. 이는 seam을 선제적으로 선언한 의도적 결과이다.

### 10.2 선제 대응 리스크

- **HyperCLOVA X 지연시간 미지수** — Part C는 p95 < 2.5s SLO 테스트를 포함해야 한다; 실패 시 LlmProvider 인터페이스는 Claude fallback으로 concurrent-race를 지원한다.
- **DART rate limit** — Part B는 DisclosureWidget을 마운트하기 전에 적극적으로 캐시(T-S2-01당 60s TTL)해야 한다.
- **A11y 드리프트** — Part B에서 위젯을 추가하는 것은 키보드 내비게이션 계약의 첫 스케일 테스트이다; T-S2-13에 Playwright axe-check를 추가한다.

---

## 11. Sprint 경계 — Part A로 종료되는 P-2 티켓

`output-planning-P2-en.md §3` 참조:

| 티켓 | 제목 | Part A 이후 상태 |
| --- | --- | --- |
| T-S0-01 | 모노레포 부트스트랩 (Next.js 15) | **apps/web 스캐폴드 추가** (api는 여전히 Sprint 0 보류 중) |
| T-S1-07 | 대시보드 개요 위젯 (정적 값, 실시간 시세 없음) | **Done** (스텁을 통한 정적 KRW 값) |
| FEAT-22 | `chrome.command_palette` (Sprint 0) | **Done** (팔레트 셸 + 레지스트리 구동) |
| FEAT-23 | `chrome.chat_drawer` (Sprint 0) | **Done** (크롬 + Gate 라이브; LLM 연결은 Part C) |
| FEAT-01 스캐폴드 | Portfolio Overview Widget | **스캐폴드 완료**; 실시간 값 업그레이드는 Part B(T-S2-05) 대기 |

Part A로 종료되지 **않은** 티켓(명시적): T-S1-01 (거래 CRUD — 백엔드), T-S1-05 (거래 폼 — Form Generator 의존), T-S2-01..T-S2-08 (데이터 어댑터 — Part B), Gate Stage 2 (Part C).

---

## 12. pACS 자체 평가 (목표 ≥ 90)

| 기준 | 점수 | 정당화 |
| --- | --- | --- |
| **Precision(정확도)** — I-1 API가 올바르게 소비되고, 재구현 없음 | 94 | `FeatureRegistry`, `classifyStage1`, `Money.of`가 모두 import를 통해 소비됨; 재선언 없음. Provider가 싱글톤을 감쌀 뿐, shadow하지 않음. |
| **Accuracy(정밀도)** — 테스트가 실제 동작을 assert, placebo assert 없음 | 93 | 23개 테스트; 모든 키보드/A11y 계약 조항이 커버됨; Gate block 경로가 대표적인 한국어 처방 문구로 테스트됨. |
| **Completeness(완전성)** — 모든 Part A 산출물 랜딩, 연기 항목 선언됨 | 92 | 모든 A–G 산출물 완료; §9가 모든 연기된 HR의 seam 형태를 열거함. |
| **Soundness(건전성)** — 아키텍처가 대시보드 편집 없이 위젯 추가를 가능하게 함 | 94 | §7.3에서 실증됨; `WidgetSlot`이 레지스트리를 읽고; `WIDGET_REGISTRY`는 위젯 작성자의 유일한 접점; `app/dashboard/page.tsx`는 순수 소비자. |

**Composite(평균):** **93.25** — 가장 엄격한 tier 임계값 90을 상회.

**가장 큰 잔여 약점:** `LlmProvider` 인터페이스는 Part A에서 스텁으로만 연습된다 — 실제 provider 에르고노믹스(스트리밍, 취소, 토큰 카운팅)는 Part C에서 드러날 것이며 인터페이스에 additive 확장이 필요할 수 있다. Additive 확장은 안전하다(인터페이스 진화 허용, 구현자가 opt-in); breaking change는 P-1 §12 Risk #19의 스키마 진화 규율을 UI로 이전하여 새 `LlmProvider2` 인터페이스가 필요할 것이다.

---

*End of output-impl-I2A-ko.md*
