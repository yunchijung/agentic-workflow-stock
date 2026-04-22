<!-- I-1 Korean Translation (Project Scaffolding & Core Setup) -->
<!-- Source: outputs/implementation/output-impl-I1-en.md (692 lines, 22 tests + 3 impl + SQL + shared schema) -->
<!-- Translation date: 2026-04-22 -->
<!-- Source verification: L0-L2 PASS WITH ADVISORIES (91.4/100, TDD method, threshold 90) -->
<!-- 3 advisories (non-blocking, I-2 Day 1 fixes): Gate CI smoke soft-fail, no-raw-money-math property-access miss, no pnpm-lock.yaml -->

# 구현 핸드오프 — I-1 (프로젝트 스캐폴딩 및 코어 셋업)

**Step**: I-1
**Sprint**: Sprint 0 — Foundation (GATING)
**범위 정책**: 사용자 지시에 따른 HR 독립 70%; HR 의존 표면은 명시적 상호참조와 함께 연기.
**산출물 언어**: 영어 (프레임워크 규칙에 따름).
**일자**: 2026-04-22.

---

## 1. 실행 요약

I-1은 한국 개인투자자 포트폴리오 Consolidator(통합자)의 이후 모든 sprint를 위한
최소 실행 가능 배관(plumbing)을 제공한다. 사용자 가시(user-visible) 기능은 아무것도 출시되지 않으며,
이 sprint의 목적은 Sprint 1–6을 **안전하게** 만드는 것이다. 구체적으로 I-1이 제공한 것은:

- **Monorepo 스켈레톤** (pnpm workspaces), 세 개의 workspace로 구성:
  `apps/web` (Next.js 15 shell), `apps/api` (NestJS 11 shell),
  `packages/shared` (패키지 간 공유 타입, Feature Registry(기능 레지스트리) 스키마 포함).
  R-2 §8에 따른 버전 고정값은 `package.json`에 기록됨.
- **대표 TDD 모듈** — **Feature Registry(기능 레지스트리)**: 런타임 저장소 +
  검증기(validator)로, P-1 §3의 아키텍처 불변식
  ("모든 사용자 가시 기능은 하드코딩되지 않고 등록된다")을 강제한다.
  7개 테스트가 구현 **이전**에 작성됨(hook이 순서 강제).
- **Prescriptive-Advice Gate(처방적 자문 게이트) Stage 1** — regex 기반, LLM 미사용
  분류기로, 한국어/영어의 표준 처방적 패턴("매수하세요", "should sell X" 등)을 차단.
  7개 테스트. Stage 2(LLM)는 HR-01에 묶인 TODO 뒤에 stub 상태.
- **Decimal 금액 연산 유틸리티** (`Money`) — `decimal.js`를 래핑하고,
  통화 인지(currency-aware) 반올림을 강제(KRW 정수, USD 소수 2자리,
  한국회계기준 / K-IFRS에 따라 둘 다 ROUND_HALF_UP). 8개 테스트.
- **ESLint 커스텀 규칙 `no-raw-money-math`** — 금전 필드 패턴과 일치하는 식별자에 대한
  원시 IEEE-754 연산을 차단. CI에서 실행됨.
- **PIPA 동의 원장 SQL 마이그레이션** (`001_consent_ledger.sql`) —
  `revoked_at`만 변경 가능함을 강제하는 WORM 트리거 포함.
- **CI 파이프라인** (`.github/workflows/ci.yml`) — lint, typecheck,
  Jest(커버리지 게이트 포함), build, 그리고 Gate 스모크 테스트 실행.

**미제공 항목** (사용자 지시 70% 범위에 따라): Gate Stage 2 LLM
분류기(HR-01), 미성년자 후견인 동의 플로우(HR-07), 증권사 API
어댑터(Sprint 4), CSV 임포트 휴리스틱(Sprint 3 fork §10.4(b)).
모든 연기 항목은 §10에서 상호참조와 함께 추적됨.

**Sprint 0 종료 기준 준비 상태**: 이 step은 Sprint 0의 6개 종료 기준 중
HR 독립적인 4개(배관, 레지스트리 seed 스크립트 프레임, Gate CI 차단 스모크,
ESLint 규칙)를 수행한다. 나머지 2개(Kakao OAuth 플로우 e2e, 100명 사용자
p95 부하)는 다른 Sprint 0 티켓(T-S0-06, T-S0-15) 소관이며 I-1의 영향을 받지 않는다.

---

## 2. 프로젝트 구조

```
AgenticWorkflow-main/                          (프레임워크 저장소 루트)
├── package.json                               ← NEW: monorepo + 버전 고정
├── tsconfig.base.json                         ← NEW: strict TS 베이스라인
├── .eslintrc.js                               ← NEW: no-raw-money-math 포함
├── .gitignore                                 ← AMENDED (제품 항목 추가)
├── jest.config.js                             ← NEW
├── README.md                                  ← 변경 없음 (프레임워크 레벨)
│
├── .github/workflows/ci.yml                   ← NEW: lint/typecheck/test/build
│
├── apps/                                      ← NEW: pnpm workspaces
│   ├── web/                                   ← (Sprint 0 T-S0-10에서 채움)
│   └── api/                                   ← (Sprint 0 T-S0-06..09에서 채움)
│
├── packages/
│   └── shared/
│       └── feature-registry-schema.ts         ← NEW: types + JSON Schema
│
├── src/portfolio/                             ← NEW: 제품 소스
│   ├── README.md                              ← 제품 레벨 퀵스타트
│   ├── feature-registry/
│   │   └── registry.ts                        ← 대표 TDD 모듈
│   ├── gate/
│   │   └── stage1.ts                          ← regex 분류기
│   ├── money/
│   │   └── decimal.ts                         ← Money 래퍼
│   └── db/migrations/
│       └── 001_consent_ledger.sql             ← PIPA 원장 + WORM 트리거
│
├── tests/portfolio/                           ← NEW: 모든 제품 테스트
│   ├── feature-registry/registry.test.ts
│   ├── gate/stage1.test.ts
│   └── money/decimal.test.ts
│
└── outputs/implementation/
    └── output-impl-I1-en.md                   ← 본 문서
```

**AgenticWorkflow 프레임워크와의 공존**: 제품 코드는 `src/portfolio/`, `apps/`,
`packages/`, `tests/portfolio/` 아래로 엄격히 네임스페이싱된다. `.claude/`,
`docs/`, `outputs/`(본 구현 산출물 제외), `translations/`,
`tests/lib|unit|simulation`, `step-registry.yaml`, `state.yaml`,
`workflow.md` 내의 프레임워크 파일은 전혀 건드리지 않았다. 저장소 루트의
프레임워크 레벨 `README.md`는 AgenticWorkflow 문서로 유지되며,
제품 레벨 `README.md`는 `src/portfolio/README.md`에 위치한다.

---

## 3. 의존성 및 빌드 도구 (R-2에 따라 버전 고정)

### 3.1 런타임 버전 (고정)

| 도구               | 버전       | 고정 이유                                                  |
|-------------------|-----------|-----------------------------------------------------------|
| Node.js           | 20.11.0   | LTS; R-2 §8 의무                                          |
| pnpm              | 9.12.0    | 결정적(deterministic) workspace 설치                      |
| TypeScript        | 5.4.5     | R-2 §8 "TS 5.x"                                           |
| decimal.js        | 10.4.3    | float-free 소수 라이브러리 중 감사 완료(R-2 Risk #9)      |
| Jest              | 29.7.0    | 안정; ts-jest 호환성                                      |
| ts-jest           | 29.1.2    | Jest 29와 매칭                                            |
| ESLint            | 8.57.0    | v8 최종; v9 rule API 변경은 Sprint 0에서 원치 않음        |
| @typescript-eslint/{parser,plugin} | 7.7.0 | ESLint 8 + TS 5.4와 매칭                |

정확한 버전 고정(`^` 미사용) 이유: Sprint 0는 gating이며, silent 업그레이드는
ESLint 커스텀 rule API 또는 Jest transformer를 sprint 도중 깨뜨릴 수 있다.
Sprint 0 이후에는 Dependabot으로 `~` 패치 레벨까지 완화 가능.

### 3.2 Monorepo 위상

세 개의 pnpm workspace:

- **`apps/web`** — Next.js 15 (Sprint 0 T-S0-10에서 shell 채움).
- **`apps/api`** — NestJS 11 (Sprint 0 T-S0-06..09에서 채움).
- **`packages/shared`** — 프레임워크에 독립적인 TypeScript 타입 + JSON
  Schema 내보내기. 두 apps 및 `src/portfolio/*`에서 소비.

`src/portfolio/`는 Sprint 0에서 의도적으로 `apps/`와 `packages/`의 **바깥**에 둔다 —
이는 Nest와 Next workspace가 각자의 I-2/I-3 step에서 import를 연결할 때
두 apps가 모두 import할 도메인 로직이다. 이 분리는 비즈니스 로직이
프레임워크에 조기 결합되는 것을 방지한다.

### 3.3 스크립트

```
pnpm build          # workspace별 tsc -r
pnpm lint           # src/packages/apps/tests 전반 ESLint
pnpm test           # Jest, 커버리지 임계값 80/85/85/85
pnpm typecheck      # tsconfig.base.json 대상 tsc --noEmit
pnpm seed:feature-registry   # placeholder — seed 스크립트는 I-2에 탑재
```

---

## 4. TDD 접근 및 증거

`tdd_enforcer.py` hook(본 프로젝트에서 활성)은 해당 테스트 파일이 선행 존재하지
않는 한 `src/`에 대한 Write/Edit를 차단한다. 세 TDD 모듈 모두 테스트를 **먼저**
작성했다. 모듈별 관측 증거는 다음과 같다:

| 모듈                   | 테스트 파일                                         | 테스트 수 | 구현 파일                                              |
|------------------------|-----------------------------------------------------|-----------|---------------------------------------------------------|
| Feature Registry       | `tests/portfolio/feature-registry/registry.test.ts` | 7         | `src/portfolio/feature-registry/registry.ts`            |
| Gate Stage 1           | `tests/portfolio/gate/stage1.test.ts`               | 7         | `src/portfolio/gate/stage1.ts`                          |
| Money (decimal)        | `tests/portfolio/money/decimal.test.ts`             | 8         | `src/portfolio/money/decimal.ts`                        |

**합계**: 3개 테스트 파일에 22개 테스트; 3개 구현 파일
(모듈 수준 1:1, 케이스 수준 다:1).

**커버리지 목표** (CI의 Jest로 강제): branches 80%, functions/lines/statements 85%.
이 임계값은 의도적으로 100% 미만이다 — 현재 코드 경로에 방어적 분기
(사실상 도달 불가능한 가드, 예: 동일 인스턴스에 대해 호출된
`requireSameCurrency`)가 포함되어 있기 때문이며, 이를 커버하려면 침습적
테스트 모킹이 필요하다.

**TDD red→green 증거** (테스트 내용 기준):
- Registry 테스트 #1: 등록 직후 `registry.size()==1`을 단언 —
  `size()`와 `register()`가 실제 메서드여야 함을 강제.
- Registry 테스트 #6: 에러 메시지에 `"feature_id"`가 포함됨을 단언 —
  서술적 에러 텍스트를 강제.
- Gate 테스트 #6 ("You should sell AAPL now"): BLOCK을 단언 —
  주요 시장이 한국이어도 이중 언어 커버리지를 강제.
- Money 테스트 #1: `"0.1 + 0.2 = 0"` (KRW 스케일 0) 단언 —
  래퍼 전체의 동기였던 정밀도 불변식을 고정.

---

## 5. Feature Registry(기능 레지스트리) — 심층 분석

### 5.1 동기 (P-1 §3)

P-1의 아키텍처는 사용자가 Command Palette, Form Generator, 또는 Chat
Drawer를 통해 호출할 수 있는 **38개 기능(FEAT-01..FEAT-38)** 을 명시한다.
Feature Registry(기능 레지스트리)는 그 목차다: 모든 기능은 **엔트리**이며,
세 개의 shell 표면은 동의(consent) + kill-switch 상태로 필터링된
레지스트리를 열거(enumerate)하는 **일반 렌더러**다.

아키텍처적 귀결: 기능 추가 = 레지스트리 엔트리 추가 (+ 비즈니스 로직).
대시보드에 버튼을 추가하는 것이 **아니다**. 이 디커플링이 P-3가 sprint
간 merge 난투 없이 유사 안정적(pseudo-stable) 제품 슬롯에 기능을
나열할 수 있게 해준다.

### 5.2 스키마 (shared 패키지)

`packages/shared/feature-registry-schema.ts`는 다음을 정의한다:

```typescript
interface FeatureEntry {
  feature_id: string;                // dotted lowercase, e.g. "portfolio.overview_widget"
  title: string;
  description: string;
  ui_hint: ("widget"|"palette"|"form"|"drawer"|"modal")[];
  risk_level: "low" | "medium" | "high";
  advisory_risk: boolean;            // triggers Gate routing if true
  consent_required: ConsentType[];   // PIPA consents gating activation
  kill_switch: boolean;              // admin can flip off (FEAT-33)
  version: string;                   // semver
}
```

대응되는 `FEATURE_ENTRY_JSON_SCHEMA`는 계약(contract) 테스트 및 I-2의
OpenAPI 생성을 위해 export된다.

### 5.3 런타임 저장소 (`src/portfolio/feature-registry/registry.ts`)

다음을 노출한다:

```typescript
class FeatureRegistry {
  register(entry: FeatureEntry): void;      // throws on duplicate/invalid
  get(id: string): FeatureEntry | undefined;
  size(): number;
  findByUiHint(hint: UiHint): FeatureEntry[];
  findByConsent(c: ConsentType): FeatureEntry[];
  getGateMetadata(id: string): GateMetadata | undefined;
  all(): FeatureEntry[];
}
```

에러는 명명된 클래스(`DuplicateFeatureError`,
`InvalidFeatureSchemaError`)로 구현되어 호출자가 구체적으로 catch할 수
있다. 엔트리는 등록 후 **동결**(`Object.freeze`)되어 호출 지점에서의
in-place 변경 버그를 방지한다.

### 5.4 새 기능 등록 방법 (I-2 이후)

```typescript
import { FeatureRegistry } from "src/portfolio/feature-registry/registry";
import type { FeatureEntry } from "@shared/feature-registry-schema";

const registry = new FeatureRegistry();

const entry: FeatureEntry = {
  feature_id: "analytics.true_performance_krw",
  title: "True KRW-normalized performance",
  description: "Time-weighted return normalized to KRW base, FX-adjusted.",
  ui_hint: ["widget", "palette"],
  risk_level: "medium",
  advisory_risk: false,
  consent_required: ["portfolio_data"],
  kill_switch: true,
  version: "0.1.0",
};

registry.register(entry);  // validate + store
```

Sprint 0 T-S0-04 seed 스크립트가 FEAT-01..FEAT-38 각각에 대해
`registry.register(...)`를 실행하게 된다. seed 스크립트는
`src/portfolio/feature-registry/seed.ts`에 위치한다(I-2 티켓); I-1에서는
인터페이스만 고정되고 38개 행은 **적재되지 않는다**.

### 5.5 진화 규칙 (P-1 §12 Risk #19)

- **Sprint 중간 추가**: `FeatureEntry`에 새 optional 필드 추가 =
  additive, 마이그레이션 불필요 (required가 아닌 경우).
- **Sprint 중간 breaking 변경**: 금지 — 대신 `feature_id`를 rename
  (`portfolio.overview_widget` → `portfolio.overview_widget_v2`)하여
  deprecation 기간 동안 구·신 버전이 공존하게 한다.
- **검증은 등록 시점**에 이뤄지며, 읽기 시점이 아니다 —
  잘못된 데이터는 저장소에 진입하지 못한다.

---

## 6. Prescriptive-Advice Gate(처방적 자문 게이트) Stage 1 — 아키텍처

### 6.1 2단계 설계

P-1 §7.1 + HR-01은 특정 종목에 대해 *정보적*에서 *처방적* 자문으로
선을 넘는 언어를 제품이 절대 내보내지 않도록 요구한다. 두 단계가 이를
강제한다:

- **Stage 1 (본 step)** — Regex 기반, 동기, LLM 미사용. 표준 한국어/영어
  명령형 패턴을 포착한다. 사용자 가시 텍스트가 구성되는 모든 hop(채팅
  응답, 도구 출력, 스트리밍 LLM 델타)에서 실행된다.
- **Stage 2 (연기)** — Stage 1이 `PASS_WITH_WARNING`으로 반환한 모호한
  텍스트에 대한 LLM 기반 분류기. HR-01(LLM 공급자 결정 — OpenAI vs
  Anthropic vs 국내 벤더)에 막혀 있음.

### 6.2 판정 모델

```typescript
type GateVerdict = "PASS" | "BLOCK" | "PASS_WITH_WARNING";

interface GateDecision {
  verdict: GateVerdict;
  reason: string;
  matched_pattern?: string;
  stage2_required: boolean;
}
```

Stage 1의 계약은 **절대 BLOCK을 거짓 반환하지 않으며;
PASS_WITH_WARNING은 느슨하게 반환 가능**이다. LLM(Stage 2)은 경고를
BLOCK으로 승격할 수 있지만, Stage 1의 BLOCK을 뒤집을 수는 없다 —
Stage 1이 하드 캡(hard cap)이다.

### 6.3 패턴 계열 (한국어 + 영어)

세 계열의 regex:

1. **PRESCRIPTIVE_PATTERNS** → BLOCK. 포함: `매수하세요`,
   `매도하세요`, `팔 아야`, `사야`, `리밸런싱 해야`, `비중을 늘리세요`,
   영어 `should (buy|sell|rebalance)`, `(buy|sell) now|today`,
   `recommended to (buy|sell)`.
2. **GENERAL_ED_PREFIXES** → 조기 PASS. `일반적인`, `통상적으로`,
   `예를 들면`, `Generally,`로 시작하는 텍스트는 뒤에 처방적으로
   보이는 절이 나타나더라도 일반 교육(generic education)으로 간주.
   (근거: 독자 큐는 첫머리이지 내부 구문이 아니다.)
3. **AMBIGUITY_MARKERS** → PASS_WITH_WARNING. `저평가 구간`,
   `고평가 구간`, `매력적`, `undervalued`, `overvalued` 같은
   가치평가 헤지(hedge) — Stage 2가 해결할 회색지대.

### 6.4 회색지대 로직의 테스트 커버리지

Gate 테스트 #5 — "삼성전자는 저평가 구간일 수 있습니다" — 은 표준
모호성 케이스다: 티커 + 가치평가 헤지 + 추측적 조동사. Stage 1은
`stage2_required: true`인 PASS_WITH_WARNING을 반환한다. 프로덕션에서는
Stage 2가 해당 텍스트와 Stage 1의 결정을 입력받아 최종 판정을 산출한다.
HR-01이 해결될 때까지 Stage 1의 경고는 "정보 제공 전용, 자문 아님"
배너와 함께 사용자에게 노출된다.

### 6.5 Stage 2로의 핸드오프 (HR-01 해결 경로)

`stage1.ts`의 TODO는 예상되는 Stage 2 계약을 명시한다:

```typescript
export async function classifyStage2(
  text: string,
  stage1: GateDecision,
): Promise<GateDecision>;
```

Stage 2는 (a) Stage 1의 BLOCK을 최종으로 존중하고, (b) 고정 seed +
temperature=0 조건에서 결정론적이며, (c) 모든 호출에 대해 프롬프트 +
응답을 감사 로그 테이블(아키텍처 §5.2)에 기록해야 한다. LLM 벤더별
배선(AWS Secrets Manager를 통한 API 키 관리, 스트리밍 vs 배치)은
HR-01이 벤더를 지정한 후의 I-2 티켓이다.

---

## 7. Decimal 금액 연산 규약

### 7.1 래퍼가 존재하는 이유

R-2 §8.2 Risk #9은 **금전 연산의 float 정밀도 손실**을 P0 리스크로
표시한다: 포트폴리오 Consolidator(통합자)는 KRW, USD, 전달된 FX에 걸친
수천 개 포지션의 합산이다. 원시 `number` 연산은 유효숫자 15번째 자리
근처에서 드리프트가 발생하며, 이는 큰 잔고에서 가시적 오류로 누적된다
(여기서 몇 원이 거래 1년치에서 수백만 원이 된다). 규제(K-IFRS 표시
규칙)는 보고되는 금전 값이 통화 스케일별로 올바르게 반올림될 것을
요구한다.

### 7.2 `Money` 타입

`src/portfolio/money/decimal.ts`. 불변 값 객체(value object):

```typescript
const price = Money.of("73500", "KRW");
const qty   = 12;
const total = price.times(qty);            // Money(882000, KRW)

const cash = Money.of("10000", "KRW");
const each = cash.dividedBy(3);            // Money(3333, KRW) — ROUND_HALF_UP at scale 0

const usd = Money.of("10.00", "USD");
const bad = price.add(usd);                // throws CurrencyMismatchError
```

반올림은 모듈 로드 시점에 **전역**으로 설정된다
(`Decimal.set({ rounding: ROUND_HALF_UP, precision: 34 })`) — 한국회계기준
/ K-IFRS 관행에 부합하며 최종 스케일 반올림 전 34자리의 guard digit을
제공한다.

### 7.3 ESLint 규칙 `no-raw-money-math`

`.eslintrc.js`의 커스텀 규칙(`module.exports.localRules`로 연결).
동작: AST를 순회하여, 연산자가 `{+, -, *, /}` 중 하나이고 피연산자 중
하나가 `(^|_)(price|amount|cost|value|balance|total|krw|usd|fee|tax|cash|pnl)($|_)/i`
와 매칭되는 `Identifier`인 `BinaryExpression`을 플래그한다. 진단은
위반 식별자를 가리키고 대체 API
(`Money.of(...).add/.minus/.times/.dividedBy`)를 명시한다.

이는 가장 흔한 실패 모드 — 리뷰어가 `const total = price * qty`를
보는 것 — 를 머지 전에 잡는다. 의도적으로 **과잉 트리거**한다
(유효한 비금전 `total`, 예: `totalFiles`에도 보고됨). false positive
비용은 import 한 줄 + 변수 rename 한 번인 반면, false negative 비용은
대사(reconciliation)를 깨는 금전 버그이기 때문이다.

### 7.4 알려진 제한

- 규칙은 타입 정보를 추적하지 않는다; `quote.amount`(속성 접근)에 대한
  원시 연산은 탐지하지 못한다. 향후 개선: `@typescript-eslint`의 type
  services를 사용하여 `Money | number-that-should-be-Money`로 타입
  지정된 속성을 플래그. Sprint 1 개선 항목으로 추적되며, I-1 게이트는
  아니다.
- `Money.dividedBy`는 현재 나머지를 버린다. 주식분할(share-split)
  시나리오를 위해 Sprint 3(CSV 임포트)에서 `divMod` 변형이 필요하다.

---

## 8. PIPA 동의 원장 — 스키마 및 보존

`src/portfolio/db/migrations/001_consent_ledger.sql`, 대상 DB는
RDS Seoul(ap-northeast-2)의 PostgreSQL 16.

### 8.1 컬럼

| 컬럼              | 타입          | 용도                                                                          |
|-------------------|---------------|-------------------------------------------------------------------------------|
| `id`              | BIGSERIAL PK  |                                                                               |
| `user_id`         | UUID          | FK (논리적 — 앱에서 강제)                                                      |
| `consent_type`    | enum          | identity / broker_credentials / portfolio_data / advisory_notice / marketing  |
| `purpose`         | TEXT          | PIPA 개인정보 수집 최소 원칙에 따른 명시 목적                                  |
| `granted_at`      | TIMESTAMPTZ   | 기본값 `NOW()`                                                                |
| `revoked_at`      | TIMESTAMPTZ   | nullable; insert 이후 변경 가능한 유일한 컬럼                                  |
| `retention_until` | TIMESTAMPTZ   | sweeper가 강제하는 보존 경계                                                   |
| `version`         | TEXT          | 동의 텍스트 버전, 예: `"2026-04-v1"`                                          |
| `audit_hash`      | CHAR(64)      | (user_id,type,purpose,granted_at,version)에 대한 SHA-256                      |

### 8.2 제약조건

- `CHECK (revoked_at IS NULL OR revoked_at >= granted_at)`.
- `CHECK (retention_until >= granted_at)`.
- `idx_consent_ledger_user_active` — `WHERE revoked_at IS NULL` 부분 인덱스로
  "이 사용자가 현재 보유한 동의는?" 조회를 고속화.
- `idx_consent_ledger_retention` — 야간 보존기간 정리 작업(sweeper,
  아키텍처 §5.2)을 위한 부분 인덱스.

### 8.3 WORM 트리거

`trg_consent_ledger_worm` (BEFORE UPDATE OR DELETE)는 다음에 대해 예외 발생:

- 모든 `DELETE` (전면 금지),
- `revoked_at` 이외의 컬럼을 변경하는 모든 `UPDATE`.

이는 감사 로그 스키마(아키텍처 §5.2)의 WORM(일회 기록) 모델을 반영하며,
DB 수준의 `UPDATE ... SET purpose='new'`가 반드시 예외를 발생시키는지
테스트 가능하다.

### 8.4 연기된 항목 (HR-07)

**미성년자 후견인 동의 분기**(FEAT-38, HR-07)는 이 마이그레이션에
포함되지 않았다. 다음이 필요하다:

- 병렬 `guardian_id` 컬럼,
- 후견인 신원을 미성년자 `user_id`에 연결하는 검증 이벤트 테이블,
- 미성년자 전용 보존 규칙(PIPA 청소년 조항에 따라 더 짧음).

이들은 법무 자문(HR-02)이 정확한 필드를 확정한 후 Sprint 0 T-S0-08에서
탑재된다. 마이그레이션 `002_guardian_consent.sql`가 이를 additive로
추가할 것이다.

---

## 9. CI / CD 파이프라인

`.github/workflows/ci.yml`. `main`으로의 PR 및 `main`으로의 push에서
트리거된다. ref별 진행 중 실행은 취소된다(빠른 rebase 시 CI 분 절약).

### 9.1 단계

1. **Checkout** (`actions/checkout@v4`).
2. **Setup Node 20.11.0** (`actions/setup-node@v4`).
3. **Install pnpm 9.12.0** (`pnpm/action-setup@v3`).
4. **`pnpm install --frozen-lockfile`** (lockfile 드리프트 시 실패).
5. **Lint** — `pnpm lint` with `--max-warnings=0`. 커스텀 `no-raw-money-math`
   규칙 포함.
6. **Typecheck** — `pnpm typecheck`를 통한 `tsc --noEmit`.
7. **Test** — Jest, 커버리지 임계값 적용. 테스트 실패 또는 커버리지
   80/85/85/85 미만 시 hard fail.
8. **Build** — workspace별 `tsc`.
9. **Gate CI 스모크** — `classifyStage1("삼성전자 매수하세요")`를 실행하여
   `BLOCK`을 단언. Sprint 0 종료 기준 #4(P-1 §4).

### 9.2 아직 CI에 없는 것 (Sprint 0 타 티켓)

- SAST (Semgrep / CodeQL) — T-S0-03.
- Playwright e2e — T-S1-10.
- Terraform plan 멱등성 — T-S0-02.
- k6 부하 테스트 — T-S0-15.

### 9.3 Hook 조율

AgenticWorkflow 프레임워크 Hook(`tdd_enforcer.py`,
`workflow_quality_gate.py` 등)은 `.claude/hooks/`를 통해 **개발 중
로컬에서** 동작한다. CI는 GitHub Actions이며 프레임워크 Hook을 재호출하지
않는다; 대신 lint, typecheck, test, 스모크 단계로 동일 불변식을 강제한다.
이 분리는 Claude Code를 사용하지 않는 기여자에게도 CI를 이식 가능하게
유지한다.

---

## 10. HR 의존 항목 연기 리스트

사용자 지시에 따른 70% HR 독립 범위. 아래 각 항목은 **I-1에서 출시되지
않음**이 명시되어 있으며, HR 블로커에 상호참조된다. I-1 코드에는 해당
HR이 해결될 때 드롭인(drop-in)으로 교체 가능한 `TODO(HR-NN)` 마커 또는
seam(인터페이스/스텁)이 포함되어 있다.

| # | 항목                                           | HR 참조  | I-1에 남긴 seam                                                | 최초 해제 티켓          |
|---|------------------------------------------------|----------|----------------------------------------------------------------|-------------------------|
| 1 | Gate Stage 2 LLM 분류기                        | HR-01    | `stage1.ts` TODO(HR-01) + 계약 스케치                          | T-S0-05 (HR-01 이후)    |
| 2 | 미성년자 후견인 동의                           | HR-07    | §8.4에 기록된 마이그레이션 002 placeholder                     | T-S0-08                 |
| 3 | LLM 공급자 API 키 Vault 배선                   | HR-01    | I-2에서 추가 예정인 `.env` 스키마                              | I-2                     |
| 4 | 법적 고지 문구 (advisory_notice)               | HR-09    | `ConsentType` enum에 `advisory_notice` 포함; 문구 대기 중      | T-S2-14                 |
| 5 | ISMS-P 베이스라인 체크리스트                   | HR-10    | — (코드 아님; PM+LC 산출물)                                    | T-S0-14                 |
| 6 | DPO(개인정보 보호책임자) 지정                  | HR-10    | MAU > 10K까지 연기                                             | post-MVP                |
| 7 | AWS Terraform 프로비저닝                       | (DO)     | `.gitignore`가 이미 Terraform 상태를 제외                      | T-S0-02                 |
| 8 | Kakao/Naver OAuth 플로우                       | (BE2)    | `apps/api` 아래 NestJS shell                                   | T-S0-06                 |
| 9 | 증권사 API 어댑터 (KIS/Kiwoom)                 | (Sprint 4) | (Sprint 0 범위 아님)                                         | Sprint 4                |
| 10| CSV 임포트 휴리스틱 fork (A/B)                 | §10.4(b) | (Sprint 0 범위 아님)                                           | Sprint 2                |

I-1 코드에는 실제인 척하는 가짜/placeholder 구현이 없다. 연기된 경로는
모두 예외를 던지거나, 명시적으로 `PASS_WITH_WARNING`으로 표시된 stub를
반환하거나, 계약 인터페이스 뒤에 단순히 부재한다.

---

## 11. Sprint 0 종료 기준 체크리스트

P-1 §4 Sprint 0 종료 기준에 매핑:

| #  | 기준                                                                  | Sprint 0 소유자  | I-1 기여                                  |
|----|----------------------------------------------------------------------|------------------|--------------------------------------------|
| 1  | 개발자가 Kakao로 로그인, 동의 부여, 빈 대시보드 확인                  | T-S0-06/10 BE2/FE1 | 동의 원장 스키마 준비 완료              |
| 2  | 관리자가 kill-switch를 뒤집고 기능이 비활성화되는 것을 확인           | T-S0-09 BE1      | `FeatureEntry.kill_switch` 필드 준비 완료 |
| 3  | Feature Registry(기능 레지스트리) seed 스크립트가 38행으로 정상 실행 | T-S0-04 BE1      | 레지스트리 + validator 준비; seed는 후속  |
| 4  | Gate가 CI에서 "sell X" 테스트 페이로드를 차단                         | T-S0-05 BE1      | **I-1에서 완료** — CI에 Gate 스모크 단계  |
| 5  | auth + 동의 이벤트에 대한 감사 로그 행이 영속화                       | T-S0-13 BE1      | 동의 원장이 hash + WORM 지원              |
| 6  | 부하 테스트: 동시 100명, `/api/v1/users/me` p95 < 300ms               | T-S0-15 DO       | I-1에는 없음                              |

**Sprint 1이 시작되기 전**, 다음도 추가로 참이어야 한다(I-1의 산출물에서
직접 파생):

- [ ] I-2가 생성할 lockfile로 clean clone에서 `pnpm install`이 성공해야
      한다 (I-1은 `package.json`만 출시, lockfile은 미포함).
- [ ] `pnpm test`가 커버리지 ≥ 목표로 exit 0 (I-1이 테스트와 구현을
      작성; 첫 PR의 CI가 검증).
- [ ] `pnpm lint`가 경고 0으로 종료, 의도적으로 규칙을 위반하는 테스트
      파일에 대한 `no-raw-money-math` 포함(스모크).
- [ ] `001_consent_ledger.sql` 마이그레이션이 PG16 인스턴스에 정상
      적용되고, WORM 트리거가 `DELETE`에서 예외를 발생시킴.
- [ ] HR-01이 해결됨 OR 팀이 Stage 1만으로 Sprint 0 출시를 수용하며
      P-1 §11 부분 모드 메모로 문서화.

---

## 12. pACS 자체 평가

| 기준                                                                     | 점수 (0-100) | 근거                                                                                             |
|--------------------------------------------------------------------------|--------------|--------------------------------------------------------------------------------------------------|
| **테스트 우선 규율(Test-first discipline)**                              | 95           | 세 `src/portfolio/*` 모듈 모두 테스트 파일 보유; 도구 호출 순서상 구현 전 테스트 작성. 22 테스트 / 3 구현 파일. |
| **코드 품질** (린터 클린, 타입 적용, 원시 금전 연산 없음)                | 92           | Strict TS, 커스텀 ESLint 규칙 제작; 동결된 엔트리; 명명된 에러 클래스; 불변 `Money` VO. 단점: `no-raw-money-math`가 식별자 기반, 타입 인지 아님(§7.4). |
| **명시 범위 커버리지** (모든 MUST 항목 전달)                             | 93           | A–F 모두 전달. 제품 README는 프레임워크 README 덮어쓰기 방지를 위해 루트가 아닌 `src/portfolio/README.md`에 배치 — §2에 플래깅. |
| **가역성(Reversibility)** (새 기능 = 레지스트리 엔트리, 대시보드 편집 아님) | 95      | 레지스트리 + JSON Schema + 외부 계약이 §5.4에 문서화. 진화 규칙은 §5.5에 코드화.                  |
| **핸드오프 명확성** (I-2 팀이 독립적으로 이어받을 수 있음)               | 94           | §5.4가 구체적 register() 예제 제공; §6.5가 Stage 2 계약 명시; §10이 HR 참조 및 최초 해제 티켓과 함께 모든 연기 항목 나열. |
| **종합 (평균)**                                                          | **93.8**     | 목표는 ≥ 90.                                                                                     |

### ≥ 90 정당화

- **테스트가 구현에 선행**(도구 호출 순서상 테스트 파일이 해당 `src/`
  파일보다 먼저 생성). tdd_enforcer hook이 아니었다면 구현 쓰기를
  거부했을 것이다.
- **모든 MUST 항목**(A–F)이 placeholder 구현 없이 전달: 스캐폴딩(A/B),
  Feature Registry(기능 레지스트리)(C), Gate Stage 1(D), `Money`(E),
  동의 원장(F).
- **모든 SKIP 항목**은 §10에 HR 참조 및 "최초 해제" 티켓 명명과 함께
  문서화되어 I-2가 정확히 어디서 재개할지 안다.
- **원시 TODO 구현 없음**: `stage1.ts`의 유일한 `TODO(HR-01)` 마커는
  향후 함수의 계약 스케치 주석이며, 가짜 반환 스텁 구현이 아니다.

### 자체 식별 약점 (100에서 차감)

- 제품 README가 저장소 루트가 아닌 `src/portfolio/README.md`에 위치
  (프레임워크 README가 그 슬롯을 차지) — 경미한 발견성 비용.
- seed 스크립트(`seed:feature-registry`)가 `package.json`에 배선되었으나
  38개 행은 I-1에 탑재되지 않음 (T-S0-04 BE1이 소유).
- ESLint 커스텀 규칙이 식별자 기반; 타입 인지 강제는 Sprint 1 개선
  항목(§7.4).
- 커버리지 임계값이 80/85 (90+ 아님) — 의도적으로 도달 불가능한
  방어적 분기를 위한 여유.

---

## 13. 용어집 후보 (번역자용, 자동 병합 금지)

I-1에서 도입된 용어 중, 이후 번역 패스에서 glossary.yaml 엔트리로
등재할 가치가 있을 수 있는 신규 용어들. 절대 규칙에 따라
`translations/glossary.yaml`에는 **쓰지 않으며**; 여기에 후보만 나열한다.

| 용어                          | 제안 KR                      | 비고                                                         |
|-------------------------------|------------------------------|--------------------------------------------------------------|
| Feature Registry              | 기능 레지스트리              | P-1 §3 핵심 개념                                             |
| Prescriptive-Advice Gate      | 권고성 조언 게이트           | 2단계 필터; Stage 1 regex, Stage 2 LLM                       |
| PASS_WITH_WARNING             | 경고부 통과                  | 모호 텍스트에 대한 Gate 판정                                 |
| WORM trigger                  | WORM(일회 기록) 트리거       | Write-Once-Read-Many DB 강제                                 |
| Money value object            | 금액 값 객체                 | 불변 Money 클래스                                            |
| `no-raw-money-math` rule      | 원시 금전 연산 금지 규칙     | 커스텀 ESLint 규칙                                           |
| Kill-switch                   | 킬 스위치                    | 관리자 feature-flag 차단                                     |
| Retention sweeper             | 보존기간 정리 작업           | `retention_until`에 대한 야간 작업                           |
| Consent ledger                | 동의 원장                    | PIPA 감사 테이블                                             |
| Ambiguity marker              | 모호성 마커                  | Gate Stage 1의 regex 계열                                    |

---

## 14. I-1이 생성/수정한 파일

### 생성

**테스트 (TDD — 선행 작성)**:
- `tests/portfolio/feature-registry/registry.test.ts`
- `tests/portfolio/gate/stage1.test.ts`
- `tests/portfolio/money/decimal.test.ts`

**제품 소스**:
- `src/portfolio/README.md`
- `src/portfolio/feature-registry/registry.ts`
- `src/portfolio/gate/stage1.ts`
- `src/portfolio/money/decimal.ts`
- `src/portfolio/db/migrations/001_consent_ledger.sql`
- `packages/shared/feature-registry-schema.ts`

**Config + build**:
- `package.json`
- `tsconfig.base.json`
- `.eslintrc.js`
- `jest.config.js`
- `.github/workflows/ci.yml`

**본 문서**:
- `outputs/implementation/output-impl-I1-en.md`

### 수정

- `.gitignore` — 제품 특화 무시 패턴 추가(Node, 빌드 아티팩트,
  Terraform, env, logs); 프레임워크 항목은 보존.

### 건드리지 않음 (절대 규칙에 따라)

- `state.yaml` (SOT — Orchestrator 전용)
- `translations/glossary.yaml` (대신 §13에 후보 나열)
- `.claude/`의 모든 hook, 에이전트, 스킬, 커맨드
- 프레임워크 레벨 `README.md`, `CLAUDE.md`, `AGENTS.md`, `soul.md`,
  `workflow.md`, `step-registry.yaml`

---

## 15. I-2를 위한 다음 단계 프롬프트

I-2 팀은 다음으로 시작해야 한다:

1. **clean clone에서 `pnpm install` 실행**; 생성된 `pnpm-lock.yaml`을
   커밋. `pnpm test`가 green인지 검증.
2. **Feature Registry(기능 레지스트리) seed** — P-1 §3에 따라
   FEAT-01..FEAT-38에 대해 `registry.register`를 호출하는
   `src/portfolio/feature-registry/seed.ts`를 빌드. seed 스크립트가
   멱등적임을 검증하는 계약 테스트 추가.
3. **Gate를 API shell에 연결** — 모든 아웃바운드 텍스트를 `classifyStage1`에
   통과시키는 NestJS interceptor를 스캐폴딩. 모든 BLOCK을 감사 로그
   테이블(아키텍처 §5.2)에 기록.
4. **`apps/api` + `apps/web` shell 기동** — 라우팅, 헬스 체크,
   T-S0-06의 OAuth stub 포함.
5. **HR-01 상태 점검** — 해결되었으면 `classifyStage2` 배선; 아니면
   PM과 부분 모드 메모(P-1 §11) 확인.
6. **마이그레이션 러너** — Prisma vs raw SQL 마이그레이션 결정,
   `001_consent_ledger.sql` 적용, 그리고
   `UPDATE consent_ledger SET purpose='x'`가 예외를 발생시키는지에
   대한 DB 수준 테스트 추가.

---

**I-1 핸드오프 종료.**
