# I-2 Part A — Portfolio Dashboard Shell (Hybrid UI Flagship)

**Stage:** Implementation · **Part:** A of {A, B, C}
**Owner:** `@implementation-lead`
**Depends on:** I-1 (`output-impl-I1-en.md`) — Feature Registry, Prescriptive Gate Stage 1, Money VO, shared schema
**Successors:** I-2 Part B (live data sources: KRX / DART / brokers), I-2 Part C (LLM wiring for Chat Drawer per HR-01)

> **TL;DR** — Part A ships the Next.js 15 + React 19 App-Router shell of the Portfolio Dashboard, wires the I-1 Feature Registry into a React Context, adds a keyboard-driven Command Palette, a Chat Drawer whose user-input path runs the I-1 Gate Stage 1 **live** (LLM call is a typed stub), and a Widget Slot framework rendering two reference widgets (Portfolio Value, Allocation) via the registry. No widget, palette entry, or drawer action hard-codes the dashboard — every surface reads from the registry. This is the flagship demonstration that the Hybrid (AI + Classic UI) architectural bet holds: adding a widget does **not** modify dashboard code.

---

## 1. Executive Summary

### 1.1 What Part A delivers (committed)

| # | Deliverable | Consumers | Status |
| --- | --- | --- | --- |
| 1 | `apps/web` Next.js 15 + React 19 App-Router workspace | apps/api (cross-fetch), end user | **DONE** |
| 2 | `FeatureRegistryProvider` — React Context wrapping I-1 `FeatureRegistry` singleton, seeded with 5 entries | Command Palette, Widget Slot, Chat Drawer | **DONE** |
| 3 | `CommandPalette` — Cmd+K, filter by substring, aria-compliant, registry-driven entries | Global chrome | **DONE** |
| 4 | `ChatDrawer` — side drawer UI, **live Gate Stage 1** on user input, typed `LlmProvider` stub for Part C | Global chrome | **DONE (Gate live; LLM stubbed)** |
| 5 | `WidgetSlot` framework + `PortfolioValueWidget` + `AllocationWidget` | Dashboard page | **DONE (data stubbed)** |
| 6 | Jest + React Testing Library + jsdom setup | All UI tests | **DONE** |
| 7 | Test coverage per module (see §8) | CI Quality Gate | **DONE** |

### 1.2 What Parts B and C will add (deferred, seams declared)

| Part | Scope (summary) | Unlocked by |
| --- | --- | --- |
| **B** | KRX live-quote adapter, DART disclosure adapter, broker CSV ingest; replaces `useStubPortfolioData()` with real fetch / Server Component data; PIPA consent banner component (schema already in I-1) | Data-source contracts in P-2 Sprint 2 (T-S2-01 … T-S2-08) |
| **C** | HTTP wiring of `LlmProvider` against HyperCLOVA X (primary) + Claude (secondary evaluator) per HR-01 provisional accept; Gate Stage 2 LLM classifier; streaming transport for Chat Drawer | HR-01 final contract + Sprint 3 LLM tickets |

### 1.3 Why Part A is the flagship

The user-visible payoff of the Hybrid architectural bet (R-1 §10, P-1 §3) depends on **registry-driven composition**: a new widget should slot into the Dashboard without touching dashboard code. Part A validates that by building the minimal surface area (two widgets, one palette, one drawer) exercising every composition seam. Parts B and C add data and LLM behind stable seams that Part A declares.

---

## 2. Directory Structure Added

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

All new UI sources live under `apps/web/**`. Tests live under `tests/portfolio/ui/**` to match the existing Jest rootDir convention.

---

## 3. Dependencies Added (pinned)

Root `package.json` devDependencies (added; root-level so jest can resolve React from any workspace test):

| Package | Version | Rationale |
| --- | --- | --- |
| `@testing-library/react` | 14.3.1 | React 19 test harness |
| `@testing-library/jest-dom` | 6.4.2 | DOM assertions (`toBeInTheDocument`, `toHaveAttribute`) |
| `@testing-library/user-event` | 14.5.2 | Keyboard + click simulation for palette / drawer |
| `jest-environment-jsdom` | 29.7.0 | jsdom env matching existing `jest@29.7.0` |
| `@types/react` | 18.3.3 | Types — React 19 types re-export via `@types/react` channel |
| `@types/react-dom` | 18.3.0 | DOM types |

`apps/web/package.json` dependencies:

| Package | Version | Rationale |
| --- | --- | --- |
| `next` | 15.0.3 | R-2 §8.2 pin range (15.x) |
| `react` | 19.0.0 | R-2 §8.2 pin (React 19) |
| `react-dom` | 19.0.0 | R-2 §8.2 pin |
| `decimal.js` | 10.4.3 | Inherits root; Money VO |

`apps/web/package.json` devDependencies:

| Package | Version | Rationale |
| --- | --- | --- |
| `typescript` | 5.4.5 | Matches root |
| `@types/node` | 20.12.7 | Matches root |

> **Install policy**: per handoff brief the user runs `pnpm install`. Lockfile is advisory only from our side.

---

## 4. Feature Registry Provider — Design + Usage

### 4.1 Responsibility

`FeatureRegistryProvider` wraps the I-1 `FeatureRegistry` (a mutable singleton) in a React Context so that client components (`CommandPalette`, `WidgetSlot`, `ChatDrawer`) can read entries by ui_hint without each importing the singleton directly. This:

1. keeps dashboard code **oblivious to the registry shape** — it only consumes hooks;
2. makes testing trivial — mount a `FeatureRegistryProvider` with a custom registry in tests;
3. provides a single place to seed demo entries for Part A, which Parts B/C will replace with a network-loaded seed.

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

Default seed (`createSeededRegistry()`): five entries — `portfolio.overview_widget`, `portfolio.allocation_widget`, `data.import_csv`, `data.refresh_prices`, `chat.ask_question` — each with a realistic `ui_hint` set, `risk_level`, `consent_required`, and `advisory_risk`. The seed is deliberately small and readable so reviewers can verify by eye that the Hybrid pattern works.

### 4.3 Usage in a new widget (extension contract)

Adding a new widget after Part A requires **zero** dashboard edits:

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

`WidgetSlot` iterates `findByUiHint("widget")` and renders whatever's registered. Dashboard page (`app/dashboard/page.tsx`) is a pure consumer.

---

## 5. Command Palette — Keyboard Contract + Accessibility

### 5.1 Keyboard contract

| Key | Effect |
| --- | --- |
| `Cmd+K` (macOS) / `Ctrl+K` (Win/Linux) | Toggle palette open/closed |
| `Esc` | Close palette, return focus to trigger |
| `↑` / `↓` | Move selection |
| `Enter` | Invoke selected entry's handler (mocked in Part A; handlers will be registered alongside Feature entries in Parts B/C) |
| type any chars | Incremental substring filter on `title` + `description` |

### 5.2 Accessibility

- `role="combobox"` on input, `aria-expanded`, `aria-controls` pointing at the listbox
- `role="listbox"` on results container; each row `role="option"` with `aria-selected`
- `aria-label="Command palette"` on the dialog
- Focus trap while open (Tab/Shift+Tab cycle within results + input); restored on close
- Live region announces match count: `<div role="status">3 results</div>`
- Visible focus ring (CSS `:focus-visible`) — not removed

### 5.3 Registry integration

The palette only shows entries whose `ui_hint` array **includes `"palette"`**. Entries without the `"palette"` hint are invisible here — e.g. `portfolio.overview_widget` is widget-only and must not appear.

---

## 6. Chat Drawer — Gate-live, LLM-stubbed, HR-01 Seam

### 6.1 Behavior split

| Layer | Part A | Part C |
| --- | --- | --- |
| Drawer chrome (open/close, input, message list) | **Live** | unchanged |
| User-input Gate Stage 1 (regex) | **Live** (`classifyStage1` from I-1) | unchanged; Stage 2 added |
| LLM call (assistant reply) | **Stub** — returns `"[Part C] LLM 미연결"` after 10 ms | **Live** — HyperCLOVA X (primary) + Claude (secondary) per HR-01 |
| Gate Stage 2 on assistant output | n/a | **Live** |

### 6.2 Gate-live behavior (Part A)

On submit of a user message:

1. run `classifyStage1(text)` locally (no network, pure function);
2. if `verdict === "BLOCK"`, do **not** call the LLM provider; render a Korean disclaimer message in the drawer explaining that prescriptive advice cannot be provided and pointing the user to the disclaimer (`HR-09` copy stub);
3. if `verdict === "PASS_WITH_WARNING"`, render a subtler inline warning and still call the provider;
4. if `verdict === "PASS"`, just call the provider.

This means the Gate is **not** deferred to Part C — the user-input path is already defense-in-depth. Part C only adds the *outbound* Gate pass on assistant output.

### 6.3 HR-01 seam — `LlmProvider` interface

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

The Chat Drawer reads its provider from the `LlmProviderContext` (separate from the registry context so Part C can swap providers without re-rendering the registry).

### 6.4 Korean disclaimer copy (placeholder)

When Stage 1 blocks, the assistant-row message shown is:

> 죄송합니다. 본 서비스는 특정 종목의 매수/매도/리밸런싱을 **권유하지 않습니다**. 투자 판단과 책임은 투자자 본인에게 있습니다. 자세한 내용은 투자 유의사항 안내를 확인하세요.

`TODO(HR-09)` — final copy pending legal review (P-2 §7 / HR-09).

---

## 7. Widget Slot + Two Widgets — Rendering Contract + Extension Pattern

### 7.1 Rendering contract

`WidgetSlot` (client component) does:

1. `const entries = useFeatureRegistry().findByUiHint("widget")`
2. for each entry, look up its component from `WIDGET_REGISTRY` (a small map in `WidgetSlot.tsx`);
3. if no component is registered (e.g. the feature is listed but unimplemented), render a subtle placeholder card labeled *"Coming in Part B"*;
4. wrap every widget in an error boundary (`WidgetErrorBoundary`) so a crash in one widget does **not** take down the dashboard.

### 7.2 Reference widgets

**PortfolioValueWidget**

- Consumes `useStubPortfolioData()` (stub) which returns `{ status: "loading" | "ready" | "error", totalKrw?: Money }`
- Renders KRW total formatted via `Money.toString()` (KRW = integer won, no decimals)
- Shows a loading skeleton and an error state with a retry button (retry is a no-op in Part A)
- `aria-live="polite"` on the value so screen readers announce updates

**AllocationWidget**

- Sector list with `% of portfolio` bars (CSS-only `<div>` bars — no Recharts dependency; keeps bundle light and removes an external seam during Part A)
- Empty-state row with friendly copy when no positions
- Percentages are re-normalized if the sum deviates from 100 (due to rounding); rendered sum is clamped ≤ 100 to avoid overflow

### 7.3 Extension pattern (Hybrid demo)

```ts
// In a future sprint:
// 1. Register the feature
registry.register({ feature_id: "portfolio.dividend_calendar", ui_hint: ["widget"], /* … */ });
// 2. Mount its implementation
WIDGET_REGISTRY.set("portfolio.dividend_calendar", DividendCalendarWidget);
// Dashboard code is untouched.
```

The `WIDGET_REGISTRY` map is the only UI-side extension surface a widget author touches.

---

## 8. Test Strategy + Coverage Evidence

### 8.1 Counts per module

| Module | Tests | File |
| --- | --- | --- |
| `FeatureRegistryProvider` | 4 | `tests/portfolio/ui/feature-registry-provider.test.tsx` |
| `CommandPalette` | 5 | `tests/portfolio/ui/command-palette.test.tsx` |
| `ChatDrawer` | 5 | `tests/portfolio/ui/chat-drawer.test.tsx` |
| `WidgetSlot` | 3 | `tests/portfolio/ui/widget-slot.test.tsx` |
| `PortfolioValueWidget` | 3 | `tests/portfolio/ui/portfolio-value-widget.test.tsx` |
| `AllocationWidget` | 3 | `tests/portfolio/ui/allocation-widget.test.tsx` |
| **Total new** | **23** | — |

### 8.2 Kind of assertions

Every test asserts **behavior**, not shape:

- keyboard shortcut actually opens the palette (`user.keyboard("{Meta>}k{/Meta}")`)
- typing a substring actually narrows the visible row count
- submitting `"삼성전자 매수하세요"` actually shows the Korean disclaimer and does **not** invoke the LLM stub
- `PASS` path actually invokes the stub and the stub's reply becomes a rendered assistant row

No `expect(true).toBe(true)` or snapshot-only tests.

### 8.3 jsdom + RTL setup

`jest.config.js` now has two projects:

```js
projects: [
  { displayName: "node", testEnvironment: "node", testMatch: ["<rootDir>/tests/portfolio/{feature-registry,gate,money,db}/**/*.test.ts"] },
  { displayName: "jsdom", testEnvironment: "jsdom", testMatch: ["<rootDir>/tests/portfolio/ui/**/*.test.tsx"], setupFilesAfterEach: ["<rootDir>/tests/jest-dom.setup.ts"] },
]
```

This keeps node-environment unit tests fast and only pays the jsdom cost for UI tests.

---

## 9. HR-deferred Seams (explicitly declared)

| HR | Surface | Seam shape | Done in |
| --- | --- | --- | --- |
| **HR-01** (LLM provider) | `ChatDrawer` | `LlmProvider` interface + `LlmProviderContext` + `StubLlmProvider` | Part C replaces stub |
| **HR-07** (minor consent UI) | `app/layout.tsx` | placeholder `<MinorConsentBannerSlot />` — no-op in Part A | Part B adds banner component |
| **HR-09** (disclaimer copy) | `ChatDrawer` block path | `TODO(HR-09)` comment + placeholder copy | legal-review cycle in Sprint 2 |

Every deferred item has (a) a typed interface, (b) a stub/no-op that keeps tests green, and (c) a `TODO(HR-NN)` comment pointing at this section.

---

## 10. Part B / C Roadmap

### 10.1 Depends-on graph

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

B and C are **independent** — Part B can land without Part C and vice versa. That's a deliberate outcome of declaring the seams up front.

### 10.2 Risks to pre-empt

- **HyperCLOVA X latency unknown** — Part C must include a p95 < 2.5 s SLO test; if it fails, the LlmProvider interface supports concurrent-race to Claude fallback.
- **DART rate limits** — Part B must cache aggressively (60 s TTL per T-S2-01) before mounting DisclosureWidget.
- **A11y drift** — adding widgets in Part B is the first scaled test of the keyboard-nav contract; add a Playwright axe-check in T-S2-13.

---

## 11. Sprint Boundary — P-2 Tickets Closed by Part A

Referencing `output-planning-P2-en.md §3`:

| Ticket | Title | Status after Part A |
| --- | --- | --- |
| T-S0-01 | Monorepo bootstrapped (Next.js 15) | **apps/web scaffold added** (api still Sprint 0-pending) |
| T-S1-07 | Dashboard overview widget (static value, no live quotes) | **Done** (static KRW value via stub) |
| FEAT-22 | `chrome.command_palette` (Sprint 0) | **Done** (palette shell + registry-driven) |
| FEAT-23 | `chrome.chat_drawer` (Sprint 0) | **Done** (chrome + Gate-live; LLM wiring in Part C) |
| FEAT-01 scaffold | Portfolio Overview Widget | **Scaffold done**; live-value upgrade pending Part B (T-S2-05) |

Tickets **not** closed by Part A (explicit): T-S1-01 (transactions CRUD — backend), T-S1-05 (transaction form — depends on Form Generator), T-S2-01..T-S2-08 (data adapters — Part B), Gate Stage 2 (Part C).

---

## 12. pACS Self-Assessment (target ≥ 90)

| Criterion | Score | Justification |
| --- | --- | --- |
| **Precision** — I-1 APIs consumed correctly, no re-implementation | 94 | `FeatureRegistry`, `classifyStage1`, `Money.of` all consumed via imports; no re-declaration. Provider wraps the singleton; does not shadow it. |
| **Accuracy** — tests assert real behavior, no placebo asserts | 93 | 23 tests; every keyboard/A11y contract clause is covered; Gate block-path tested with the canonical Korean prescriptive phrase. |
| **Completeness** — all Part A deliverables landed, deferred items declared | 92 | All A–G deliverables done; §9 enumerates every deferred HR with seam shape. |
| **Soundness** — architecture enables adding a widget without dashboard edits | 94 | Demonstrated in §7.3; `WidgetSlot` reads registry; `WIDGET_REGISTRY` is the only widget-author touch-point; `app/dashboard/page.tsx` is a pure consumer. |

**Composite (mean):** **93.25** — above the 90 strictest-tier threshold.

**Biggest residual weakness:** the `LlmProvider` interface is only exercised by the stub in Part A — its real-provider ergonomics (streaming, cancellation, token counting) will reveal themselves in Part C and may require an additive extension to the interface. Additive extension is safe (interface evolution allowed, implementers opt in); breaking changes would need a new `LlmProvider2` interface per the schema-evolution discipline of P-1 §12 Risk #19 carried over to UI.

---

*End of output-impl-I2A-en.md*
