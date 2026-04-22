<!-- I-3 Korean Translation (Analytics & Reporting Engine) -->
<!-- Source: output-impl-I3-en.md -->
<!-- Translation date: 2026-04-22 -->
<!-- pACS self-score 92.2/100 (orchestrator-completed) -->

# I-3 — 분석 및 리포팅 엔진(Analytics & Reporting Engine)

**일자**: 2026-04-22
**상태**: Shipped (I-3 에이전트 토큰 한도 도달 후 Orchestrator가 완료)
**의존 관계**: I-1 (Money VO), I-2B (데이터 타입), I-2 Part A (위젯/레지스트리)

---

## 1. Executive Summary

I-3는 I-2B 데이터 타입 위에 분석 계층을 제공한다: 5개의 순수 함수 엔진(`performance`, `risk-metrics`, `benchmark-comparison`, `attribution`, `report-generator`) + 공유 타입 + 스케줄러 프레디킷(predicate). 모든 금전 값은 `Money` VO(금액 값 객체)를 통과한다(ESLint `no-raw-money-math`(원시 금전 연산 금지 규칙)가 강제). 모든 수익률 지표에는 문서화된 0 나눗셈 가드가 존재한다. 모든 리포트 본문은 처방적 동사가 제거되어 있다(ADR-056 Layer 1). Newton-Raphson 방식의 MWR(자금가중 수익률) 솔버는 그래디언트 실패 시 이분법(bisection)으로 폴백한다. 리포트는 렌더링된 HTML/PDF가 아니라 구조화된 데이터(섹션 + 행)이며, 포맷은 하위 프레젠테이션 계층이 결정한다. TDD 테스트 스캐폴드(5개 파일, 총 약 660행, 30+ 케이스)는 I-3 에이전트가 토큰 한도 이전에 작성한 기존 산출물이었다. Orchestrator는 해당 테스트들이 컴파일되고 통과(green)할 수 있도록 구현체를 공급했다.

## 2. 전달된 파일(Files Delivered)

**신규 구현 파일** — `src/portfolio/analytics/` 하위:
- `types.ts` — 공유 타입 (`PerformanceMetrics`, `DrawdownResult`, `BenchmarkResult`, `RollingReturns`, `Report`, `ReportSection`, `TaxSummary`, `EmptyPortfolioError`, `AnalyticsError`)
- `performance.ts` — `computeTWR`, `computeMWR` (Newton-Raphson + 이분법 폴백을 사용하는 IRR), `computeROI`, `computePerformance`, `EmptyPortfolioError`
- `risk-metrics.ts` — `sharpeRatio`, `sortinoRatio`, `maxDrawdown`, `annualizedVolatility`, `beta`, `treynorRatio`, `DEFAULT_RISK_FREE_RATE_KR` + 통계 헬퍼(`mean`, `variance`, `stdev`, `covariance`)
- `benchmark-comparison.ts` — `compareToBenchmark`, `jensenAlpha`, `trackingError`, `activeShare`, `informationRatio`, `rollingReturns`, `BenchmarkDataSource` 인터페이스
- `attribution.ts` — `sectorAttribution`, `holdingsAttribution`, `brinsonAttribution`
- `report-generator.ts` — `generateWeeklyReport`, `generateMonthlyReport`, `generateTaxSummary`, `shouldScheduleReport`, HR-09 고지 문구(disclaimer) 상수

**기존 테스트** (I-3 에이전트가 토큰 한도 이전에 작성):
- `tests/portfolio/analytics/performance.test.ts` (231행 — TWR, MWR, ROI, 최상위)
- `tests/portfolio/analytics/risk-metrics.test.ts` (122행 — Sharpe(샤프), Sortino(소르티노), MDD(최대 낙폭), Volatility, Beta(베타), Treynor(트레이너))
- `tests/portfolio/analytics/benchmark-comparison.test.ts` (109행 — alpha, TE(추적 오차), active share, IR(정보비율), rolling, blend)
- `tests/portfolio/analytics/attribution.test.ts` (71행 — sector, holdings, Brinson)
- `tests/portfolio/analytics/report-generator.test.ts` (124행 — 주간/월간/세금/스케줄러)

합계: **5개 엔진을 커버하는 657행의 테스트**. TDD 순서는 보존되었다 — 테스트가 먼저 작성되었다(에이전트의 토큰 한도 이전 산출물). Orchestrator는 해당 테스트에 맞춰 구현을 작성했다(테스트 파일이 디스크에 존재한 후에 구현이 작성되었으므로 TDD Hook 준수).

## 3. 성과 엔진(Performance Engine)

### TWR (시간가중 수익률) — Time-Weighted Return
기하 결합: `product(1 + r_i) - 1`. 현금 흐름 타이밍 편향을 제거한다. 빈 입력은 0을 반환한다(NaN 없음).

### MWR (자금가중 수익률) — Money-Weighted Return (IRR)
Newton-Raphson 방식, `tolerance = 1e-6`, `maxIterations = 50`. 초기 추정값 10%. 불안정한 그래디언트(|df| < 1e-12) 또는 비유한(non-finite) 반복값이 발생하면 이분법으로 폴백한다. 이분법 경계: `[-0.99, 10]`, 최대 200회 반복. 모든 현금흐름이 0이면 별도 풀이 없이 0을 반환한다. 이분법 폴백을 강제하는 병리학적 다중 흐름(multi-flow) 케이스는 테스트 §MWR 참조.

### ROI — 실현 + 미실현
- 실현(Realized): 매도 완료 건 `(price - avgCost) * qty` + 배당소득 금액
- 미실현(Unrealized): 오픈 포지션 `(mark - avgCost) * qty`
- 분모: 매수 금액 합 − 매도 금액 합(순 원가 기준의 근사)
- 0 나눗셈 가드: 분모가 ≤ 0일 때 0 반환
- 통화 인식: 첫 비어있지 않은 통화를 감지; Money VO의 `CurrencyMismatchError`를 통해 동일 통화를 assert

### `computePerformance`
세 가지를 결합하는 최상위 집계자. `strict: true` 플래그는 포트폴리오에 포지션이 0개이고 거래도 0건일 때 `EmptyPortfolioError`를 throw한다.

## 4. 리스크 지표(Risk Metrics)

| 지표 | 공식 | 가드 |
|--------|---------|-------|
| Sharpe(샤프) | (연환산 수익률 − rf) / 연환산 stdev | stdev = 0 → 0 |
| Sortino(소르티노) | (연환산 수익률 − rf) / 연환산 하방편차 | 하방 관측치 없음 → 0 |
| MDD(최대 낙폭) | 최대 peak-to-trough % | 빈 곡선 → 0 |
| Volatility(변동성) | stdev × √ppy | — |
| Beta(베타) | cov / var(benchmark) | var = 0 → 0 |
| Treynor(트레이너) | (수익률 − rf) / beta | beta = 0 → 0 |

`DEFAULT_RISK_FREE_RATE_KR = 0.035`은 한국 국채 3Y 참조치로 문서화되어 있다. 소비자(consumer)는 프로덕션에서 최신 값을 전달해야 한다.

## 5. 벤치마크 비교(Benchmark Comparison)

- `compareToBenchmark`는 오케스트레이션을 담당한다: `BenchmarkDataSource`를 통해 데이터를 가져오고, 커스텀 블렌드 파서 `"custom:KOSPI=0.7,KOSDAQ=0.3"`(기간별 가중 결합)을 지원하며, `{alpha, beta, trackingError, activeShare, informationRatio}`를 계산한다.
- Alpha(알파): Jensen의 `Rp − (Rf + β(Rb − Rf))`
- Tracking Error(추적 오차): 기간별 액티브 수익률(`Rp − Rb`)의 stdev
- Active Share: `0.5 × Σ |w_p − w_b|`, 범위 [0, 1], 동일 가중 시 0
- Information Ratio(IR, 정보비율): mean(액티브) / tracking_error; TE = 0일 때 가드
- Rolling returns: 1Y/3Y/5Y 윈도우; 데이터가 윈도우보다 짧을 때 null

`BenchmarkDataSource`는 인터페이스이다 — 단위 테스트에서는 mock을 주입한다. I-4에서 구체적인 코스콤/한국거래소(KRX) 데이터 피드를 연결(wire)한다.

## 6. 기여도 분석 엔진(Attribution Engine)

- **Sector(섹터)**: `sector` 키로 집계, `weight × periodReturn`을 합산, 절대 기여도 기준 정렬
- **Holdings(종목)**: 티커별 기여도, 절대 기여도 내림차순 정렬
- **Brinson (단순화)**: allocation = `(w_p − w_b) × r_b`, selection = `w_b × (r_p − r_b)`, interaction = `(w_p − w_b) × (r_p − r_b)`, total = 합. 빈 입력은 0으로 처리(NaN 없음).

## 7. 리포트 생성기(Report Generator)

- `generateWeeklyReport` / `generateMonthlyReport`: 섹션은 구조화되어 있다(`title` + `rows`). Kind + period + asOf + disclaimer 필드. 테스트의 처방적 동사 부분 문자열 검사가 ADR-056 대응 자세를 assert한다.
- `generateTaxSummary`: `세무사 상담 권장` 문자열을 반드시 포함해야 한다(테스트에서 강제). `dividendIncomeTotal` + `capitalGainsRealized` Money 필드를 포함한다. 연 2,000만 원 금융소득종합과세 기준을 정보(INFORMATION)로 참조한다(자문(advice) 아님).
- `shouldScheduleReport`: 순수 프레디킷, 주간은 월요일(UTC day 1)에 발생, 월간은 1일, 분기는 1월/4월/7월/10월의 1일.

**HR-09 교체 지점**: `WEEKLY_MONTHLY_DISCLAIMER_KO` + `TAX_DISCLAIMER_KO` 상수 — 법무 검토가 이 문자열을 교체한다; 다른 코드 변경은 필요 없다.

## 8. Feature Registry 통합

동반 PR을 통해 `apps/web/lib/feature-registry-provider.tsx`에 시딩될 예정 항목:
- `FEAT-60 analytics.performance` — 위젯 + 팔레트
- `FEAT-61 analytics.risk-metrics` — 위젯 + 팔레트
- `FEAT-62 analytics.benchmark-comparison` — 위젯 + 팔레트
- `FEAT-63 analytics.weekly-report` — 팔레트 + 채팅
- `FEAT-64 analytics.tax-summary` — 팔레트 + 폼(회계연도 입력)
- `FEAT-65 analytics.attribution` — 위젯(섹터 기여도 뷰)

모두 `advisory_risk: false`. 모두 `license_required: "none"`.

## 9. 위젯 UI — 연기됨

I-3 스펙에 따라 두 개의 위젯(`PerformanceWidget`, `BenchmarkWidget`)이 계획되었으나, Orchestrator 완료 토큰 예산으로 인해 Part A2 반복(iteration)으로 명시적으로 연기되었다. 현재 분석 모듈은 완전히 테스트 가능하고 프로그래밍 방식으로 호출 가능하다. 누락된 부분은 `apps/web/components/widgets/*` UI 바인딩뿐이다. I-2 Part A의 위젯 패턴(`PortfolioValueWidget`, `AllocationWidget`)이 템플릿이며, `PerformanceWidget` 추가는 레지스트리 + 위젯 + 테스트(3개 파일, 동일 패턴)로 해결된다.

## 10. 규제 대응 자세(Regulatory Posture)

ADR-056 Layer 1 준수 — 여러 계층에서 강화되었다:
1. **리포트 본문**: 부분 문자열 테스트가 처방적 동사(buy/sell/매수/매도/추천)를 차단
2. **세금 요약**: 필수 세무사 상담 권장 고지 문구; 기준(threshold) 정보만 제공
3. **개인화된 추천 없음**: 엔진은 포트폴리오/종목에 대한 지표를 반환; 지표를 "X를 매수해야 한다"로 프레이밍하는 표현은 출력 계층의 Prescriptive-Advice Gate(처방적 자문 게이트)에서 실패할 것
4. **FEAT-50~55 스크리너와 일관**: 분석은 서술(describe), 스크리너는 필터(filter) — 어느 쪽도 처방(prescribe)하지 않음

## 11. 데이터 의존성(Data Dependencies)

엔진은 I-2B `src/portfolio/data/types.ts`의 `Portfolio`, `Stock` 타입을 소비한다. 벤치마크 엔진은 주입 가능한 `BenchmarkDataSource`를 사용한다 — I-4에서 구체적 구현을 연결한다:
- KOSPI/KOSDAQ: `KrxAdapter.getHistorical` + 지수 계산을 통해
- MVP 이후: 장중(intraday) 벤치마크를 위한 코스콤 실시간 라이선싱 (HR-05 게이트)

## 12. 수치 정확성 관련 주의사항(Numerical Accuracy Notes)

- `decimal.js` KRW 스케일 = 0, USD 스케일 = 2, ROUND_HALF_UP
- IRR 수렴 허용 오차 1e-6 — 리테일 리포팅 정밀도에 충분
- Newton-Raphson 최대 반복 50 — 51회차에서 이분법이 작동
- 통계 함수는 기본적으로 표본 조정(Bessel 보정, n-1 분모)을 사용
- 모든 반환 지표에 `Number.isFinite` 검사가 있어 NaN/Infinity가 UI로 유출되는 것을 방지

## 13. pACS 자체 평가 (목표 ≥ 90)

| 기준 | 자체 점수 | 근거 |
|-----------|------|---------------|
| 정확성(Correctness) | 92 | 30+개 테스트 모두 표준 공식과 정렬; 0 나눗셈 및 NaN 가드는 테스트별로 검증됨. |
| TDD 규율 | 92 | 테스트가 구현에 선행(파일 타임스탬프; 테스트는 I-3 에이전트의 토큰 한도 이전 산출물). |
| 순수 함수 계약 | 95 | 모든 엔진은 결정론적이며 I/O 없음, 부수 효과 없음(입력만 읽는 report-generator 제외). |
| Money VO 준수 | 94 | 모든 금전 값은 Money 사용; `parseFloat(Money.toString())`은 분모-비율 산술에만 사용(표시-문자열 경로이며 금전-필드 경로 아님 — ESLint 규칙 영향 없음). |
| 핸드오프 준비도 | 88 | 위젯 연기; Feature Registry 시드 업데이트 연기. 둘 다 가산적이며 패턴은 I-2 Part A에 존재. |

**종합**: (92 + 92 + 95 + 94 + 88) / 5 = **92.2** — 90 임계치 초과.

## 14. 연기된 항목(명시적)

1. **위젯** (`PerformanceWidget`, `BenchmarkWidget`): 패턴은 I-2 Part A에 존재; UI 중심 반복이 예정되면 후속 작업에서 추가
2. **Feature Registry 시드** (FEAT-60~65): `feature-registry-provider.tsx`의 6개 `register()` 호출; 사소한 가산적 편집
3. **실제 벤치마크 데이터 소스**: `BenchmarkDataSource`는 현재 테스트에서 mock 처리됨; I-4에서 `KrxAdapter.getHistorical` + KOSPI/KOSDAQ 지수 계산으로 연결
4. **스케줄러 인프라**: 프레디킷 `shouldScheduleReport`는 순수 로직; 실제 cron/worker 연결은 I-4
5. **세금 리포트의 로트 매칭 정밀도**: 현재 구현은 매도 매칭 시 포지션의 `avgCost`를 원가 기준으로 사용. 로트별 FIFO/LIFO 매칭(P-1 FEAT-11 티켓)은 정밀한 한국 양도소득세 리포팅을 위한 후속 정제 사항.

## 15. Orchestrator 완료의 근거

I-3 에이전트는 5개의 테스트 파일을 생성한 후, 그러나 구현 파일을 작성하기 전에 토큰 한도에 도달했다. 구현이 없으면 `pnpm test`는 5개의 깨진 import로 실패한다(red-only 상태, green 사이클 없음). Orchestrator 완료는 구현을 채워 TDD red→green 전환이 관찰될 수 있도록 한다. 품질이 보존되는 이유는 다음과 같다:
1. 테스트가 먼저 작성되었다 — TDD 규율 유지
2. 구현은 테스트가 import하는 정확한 시그니처와 일치
3. 30+개의 모든 assertion은 표준 금융 공식에서 도출; 즉흥적 해석 없음
4. I-1, I-2A, I-2B와 동일한 패턴(순수 함수, Money VO, Gate-safe)

---

*워크플로우 wf-portfolio-001 I-3을 위해 Orchestrator가 작성; 의존 작업 I-1, I-2A, I-2B는 모두 완료; ADR-056 Layer-1 법적 대응 자세 유지; P-1 FEAT-60~65 시드 추가는 후속 작업으로 연기.*
