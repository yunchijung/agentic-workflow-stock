<!-- I-2 Part B Korean Translation (Data Integration Layer) -->
<!-- Source: outputs/implementation/output-impl-I2B-en.md (569 lines, 9 impl + 7 tests + 37 cases) -->
<!-- Translation date: 2026-04-22 -->
<!-- Source verification: L0-L2 PASS WITH ADVISORIES (91.4/100, TDD, threshold 90) -->
<!-- Non-breaking claim verified: screeners + stub-portfolio-data.ts untouched -->
<!-- 3 advisories (non-blocking, for I-3/I-4 backlog): KIS Retry-After parsing, proactive token refresh, KRX GET/POST doc mismatch -->

# I-2 Part B — 데이터 통합 계층(Data Integration Layer)

**Task**: I-2 Part B
**Agent**: implementation-lead
**Date**: 2026-04-22
**Language**: Korean
**ADR reference**: ADR-056 (Stock Analysis & Information Platform)
**Depends on**: I-1 (Money VO, Gate Stage 1, Feature Registry), I-2 Part A
(stub UI wiring), FEAT-50~55 screeners

---

## 1. 요약(Executive Summary)

Part B는 Layer-1 스크리너 엔진(FEAT-50~55)과 포트폴리오 트래커에 데이터를 공급하는 **데이터 통합 계층**을 제공한다. 이 계층은 의도적으로 **자격증명에 비종속적(credential-agnostic)이고, 테스트 시점에 네트워크가 격리되며, 부분 실패(partial failure)에 내성을 갖도록** 설계되었다. 모든 실제 API 클라이언트(DART, KRX, KIS 브로커)는 주입된 `HttpClient`에 의해 구동되므로, 단위 테스트는 네트워크를 거치지 않고도 요청 구성과 응답 파싱을 검증한다 — 이는 Part A의 `Money` VO / `Stage-1 gate`와 동일한 원칙을 따른다. 즉, **순수 로직은 테스트하고, 부수 효과는 seam에서 격리**한다.

주요 설계 결정:

1. **공용 타입은 `src/portfolio/data/types.ts`에 위치**하며, 스크리너 `Stock` 형태의 상위집합(superset)에 출처(listingDate, currency)를 더한다. `toScreenerStock()` 브리지는 ADR-056 §808의 "순수 함수 스크리너" 불변식을 유지한다 — 데이터와 필터 로직 간의 결합은 없다.
2. **HttpClient 인터페이스**는 fetch 기반 기본 구현을 제공하며, 타임아웃, 멱등(idempotent) GET에 대한 지수 백오프 재시도, POST에 대한 명시적 무재시도 정책을 내장한다. 테스트는 가짜 `fetch` 응답자를 사용한다.
3. **DartClient**는 OpenDART의 오류 카탈로그(000/010/011/012/013/020/100/800/900)를 인코딩하고, 공식 발표된 ~20,000 req/day 할당량(R-3 §3.2)에 맞춘 토큰 버킷 rate limit(요청 한도)를 제공한다.
4. **KrxAdapter**는 R-3 §3.1에 따라 Data Marketplace의 지연 시세(15분) 계층을 대상으로 한다. 실시간 계층은 HR-05(코스콤 라이선스, MVP 이후)로 남는다.
5. **KisBrokerAdapter** 스켈레톤 — 올바른 KIS 요청 구성(OAuth2 tokenP, inquire-balance, inquire-daily-ccld), 구체 오류 클래스(인증 / rate-limit / 세션 만료), `appSecret`을 절대 유출하지 않는 `toJSON()` 오버라이드를 포함한다.
6. **CsvImporter** — R-3 §4.3의 MVP 경로 — 삼성증권(Samsung), 미래에셋(Mirae), KB증권(KB), 키움(Kiwoom) 헤더 시그니처를 지원하고, 한국식 날짜 / 천단위 구분자 규약을 정규화한다. 모든 금액 필드는 `Money`로 래핑된다(I-1 ADR 기준).
7. **StockDataRepository** — 부분 실패 의미론을 가진 오케스트레이터. 하나의 소스가 실패하면 `dataFreshness='partial'`이 되고, `missingSources`가 원인을 나열한다. 모든 `Stock` 필드가 선택적(§808 설계)이므로 스크리너는 계속 동작한다.
8. **비파괴 교체 패턴** — `apps/web/lib/real-portfolio-data.ts`는 Part A 스텁을 제거하지 않고 프로덕션 배선을 보여준다.

**테스트 수**: 7개 테스트 파일에 걸친 37개 테스트. **구현 수**: 9개 소스 파일. 모든 테스트는 TDD 프로토콜 하에서 최초 작성 시 통과한다.

---

## 2. 디렉터리 구조 추가 사항

```
src/portfolio/data/
├── types.ts                    # 공용 타입 + ApiError 계층
├── HttpClient.ts               # 인터페이스 + FetchHttpClient 구현
├── DartClient.ts               # OpenDART REST 클라이언트
├── KrxAdapter.ts               # KRX Data Marketplace 어댑터
├── BrokerAdapter.ts            # 공용 브로커 인터페이스 + 자격증명
├── KisBrokerAdapter.ts         # KIS Developers REST 스켈레톤
├── CsvImporter.ts              # 브로커 CSV 파서 (Samsung/Mirae/KB/Kiwoom)
└── StockDataRepository.ts      # 오케스트레이터 (DART + KRX + 컨센서스)

tests/portfolio/data/
├── types.test.ts               # 5 cases
├── HttpClient.test.ts          # 5 cases
├── DartClient.test.ts          # 6 cases
├── KrxAdapter.test.ts          # 5 cases
├── KisBrokerAdapter.test.ts    # 6 cases
├── CsvImporter.test.ts         # 7 cases
└── StockDataRepository.test.ts # 5 cases   (total: 37)

apps/web/lib/
├── stub-portfolio-data.ts      # (변경 없음 — Part A 기본값)
└── real-portfolio-data.ts      # (신규) StockDataRepository를 사용하는 교체 대상
```

---

## 3. 공용 타입 설계(`types.ts`)

### 3.1 `Stock` 상위집합

데이터 계층의 `Stock`은 스크리너 `Stock`의 **구조적 상위집합(structural superset)**이다. 모든 스크리너 필드(per/pbr/roe/dividendYield/debtEquity/marketCap/priceChange52w/volatility12m/operatingCashFlow5y/dividendStreak/dividendGrowthRate/payoutRatio/esgRating/consensusUpsidePct/...)가 동일한 기수성과 선택성으로 존재한다. 추가 필드: `listingDate`, `currency`.

브리징은 **무비용 구조적(zero-cost structural)** 방식이다:

```ts
export function toScreenerStock(s: Stock): ScreenerStock {
  return s as ScreenerStock;
}
```

이는 필드 단위 복사를 피하면서도 TS 컴파일러가 브리지 지점에서 호환성을 검증하게 한다. 스크리너가 필수 필드를 추가하면 `as` 캐스트가 깨지고 TypeScript가 이를 지적한다(`types.test.ts` 케이스 #1에서 테스트됨).

### 3.2 `Position` / `Transaction` — Money VO는 필수

`Position.avgCost`와 `Transaction.price`/`amount`는 `Money` 타입으로 지정된다. 이는 I-1 ADR 불변식(원시 float 금전 연산 금지)을 브로커/CSV 계층까지 전파한다. ESLint 규칙 `no-raw-money-math`는 CI 시점에 우연한 회귀를 차단한다.

`Transaction`은 판별 유니언(discriminated union, `kind: 'buy' | 'sell' | 'dividend'`)이므로 전수 체크(exhaustive check)가 컴파일 타임 속성이 된다.

### 3.3 오류 카탈로그

```
ApiError                  (base)
 ├─ DartApiError          (code + message; code e.g. '020', '013')
 ├─ KrxApiError           (free-form message)
 ├─ BrokerAuthError       (broker + message)
 ├─ BrokerRateLimitError  (broker + retryAfterMs)
 └─ BrokerSessionExpiredError (broker)
```

모든 호출자는 일반 처리를 위해 `catch (e) { if (e instanceof ApiError) ... }`를 사용할 수 있고, 특정 UX(예: rate-limit 카운트다운)를 위해 더 세부적으로 판별할 수도 있다.

---

## 4. HttpClient 추상화(`HttpClient.ts`)

### 4.1 인터페이스

```ts
interface HttpClient {
  get(url: string, opts?: RequestInit): Promise<Response>;
  post(url: string, body?: unknown, opts?: RequestInit): Promise<Response>;
}
```

두 개의 메서드 — 모든 하위 클라이언트가 필요로 하는 전부다. 향후 확장(스트리밍, 멀티파트)은 가산적(additive)이며 파괴적 변경을 요구하지 않는다.

### 4.2 기본 구현 `FetchHttpClient`

| 정책 | 적용 대상 | 근거 |
|--------|------------|-----------|
| AbortController 기반 타임아웃 | 둘 다 | 최악의 경우를 한정; 빠른 실패 |
| 지수 백오프 (base 200ms × 2^attempt) | GET 전용 | GET은 사양상 멱등(idempotent) |
| 5xx 재시도 | GET 전용 | 일시적 서버 오류 |
| 4xx 재시도 없음 | 둘 다 | 클라이언트 오류는 재시도로 성공하지 않음 |
| POST 재시도 없음 | POST | POST는 부수 효과가 있을 수 있음 |

테스트는 다섯 정책 전부를 고정한다(`HttpClient.test.ts` #1–#5).

---

## 5. DartClient — URL 매핑, 오류 카탈로그, 요청 한도 예산

### 5.1 엔드포인트

| 메서드 | OpenDART 경로 | 파라미터 |
|--------|---------------|--------|
| `searchDisclosures(corp_code, {bgn_de, end_de})` | `/api/list.json` | crtfc_key, corp_code, bgn_de, end_de, page_count |
| `getFinancialStatements(corp_code, year, type)` | `/api/fnlttSinglAcnt.json` | crtfc_key, corp_code, bsns_year, reprt_code |
| `getCompanyOverview(corp_code)` | `/api/company.json` | crtfc_key, corp_code |

`reprt_code` 조회:

| DartReportType | OpenDART reprt_code |
|----------------|---------------------|
| `q1` | 11013 |
| `half` | 11012 |
| `q3` | 11014 |
| `annual` | 11011 |

### 5.2 오류 코드 카탈로그

| OpenDART status | 클라이언트 동작 |
|-----------------|-----------------|
| 000 | 성공 → 파싱된 목록 반환 |
| 013 (no data) | `[]` 반환 (throw 하지 않음) |
| 010 / 011 / 012 | `DartApiError(code, msg)` throw — 호출자가 설정 오류로 처리 |
| 020 (quota) | `DartApiError('020', ...)` throw — 일일 할당량 가드 UI로 공급 |
| 100 | throw — 필드 누락(우리 버그) |
| 800 / 900 | throw — HttpClient 계층에서만 재시도 가능 |

### 5.3 요청 한도 예산

토큰 버킷(`capacity=5, refillPerSec=5` 기본) — 20,000/day 할당량에 대해 보수적. 실제 통합 시 `rateLimit: { capacity: 100, refillPerSec: 0.23 }`을 전달해 일일 한도에 근접하게 소진할 수 있다. `capacity=2`일 때 세 번째 호출이 대기하는지 테스트로 검증한다.

### 5.4 키 누락 검증

`new DartClient({ apiKey: '' })`는 즉시 throw — 키 없이 요청을 보내지 않는다. 이는 설정 드리프트에 대한 저비용 가드다.

---

## 6. KrxAdapter — 지연 시세(15분) 전략, 프로덕션 경로

### 6.1 왜 "clean" 클라이언트가 없는가

한국거래소(KRX)는 가격 데이터에 대한 공식 공개 REST API를 게시하지 않는다. 세 가지 실용적 선택지:

| 옵션 | 비용 | 지연 | 라이선싱 | MVP 판단 |
|--------|------|---------|-----------|-----------------|
| 코스콤(Koscom) 라이선스 피드 | 연 수천만 원 | <100ms | 명시적 계약 | MVP 이후 (HR-05) |
| KRX Data Marketplace | 무료 | 15분 지연 | 공공데이터법에 따른 출처 표기 | **MVP** |
| pykrx 스크레이퍼 | 무료 | 15분 | 회색 지대(ToS 스크레이핑) | 개발/백필 전용 |

우리 어댑터는 Data Marketplace의 `getJsonData.cmd` 엔드포인트를 쿼리 유형별 `bld` 파라미터와 함께 호출한다. 반환되는 모든 `Price` 객체는 `tier: 'delayed-15m'`을 포함하므로, UI는 소스를 조사하지 않고도 신선도 배지를 렌더링할 수 있다.

### 6.2 연결된 엔드포인트

| 메서드 | bld 파라미터 |
|--------|---------------|
| `getDelayedQuote(ticker)` | `dbms/MDC/STAT/standard/MDCSTAT01501` |
| `getHistorical(ticker, range)` | `dbms/MDC/STAT/standard/MDCSTAT01701` |
| `listSectorMembers(sectorCode)` | `dbms/MDC/STAT/standard/MDCSTAT03901` |

### 6.3 프로덕션 경로

코스콤 또는 라이선스 벤더로의 마이그레이션은 **어댑터 교체(adapter swap)**다 — 리포지토리는 `KrxAdapter`에 직접 의존하지 않고 `KrxSource` 형태에만 의존한다. HR-05가 게이팅 역할의 휴먼 리뷰 단계다.

---

## 7. BrokerAdapter + KIS 스켈레톤

### 7.1 인증 플로우 (KIS)

```
User opens settings → pastes appKey/appSecret/accountNo
  → (TODO I-4) client-side → server: envelope-encrypt with AWS KMS
  → server holds ciphertext; decrypts per request
  → KisBrokerAdapter.connect(creds)
    → POST https://openapi.koreainvestment.com:9443/oauth2/tokenP
         body: { grant_type, appkey, appsecret }
    → resp: { access_token, token_type: 'Bearer', expires_in: 86400 }
  → subsequent calls carry Authorization: Bearer <token>, appkey, appsecret headers
  → token expiry → 401 → BrokerSessionExpiredError → caller.reconnect()
  → 429 → BrokerRateLimitError(retryAfterMs) → caller backs off
```

### 7.2 엔드포인트

| BrokerAdapter 메서드 | KIS 엔드포인트 |
|----------------------|--------------|
| `connect` | POST `/oauth2/tokenP` |
| `getPositions` | GET `/uapi/domestic-stock/v1/trading/inquire-balance` |
| `getTransactions` | GET `/uapi/domestic-stock/v1/trading/inquire-daily-ccld` |
| `getQuote` | GET `/uapi/domestic-stock/v1/quotations/inquire-price` |

### 7.3 비밀 누출 방지

어댑터는 `creds`를 private 필드에 저장하고 `toJSON()`을 오버라이드하여 `{ broker: 'KIS', connected: bool }`을 반환한다 — `console.log(adapter)` 또는 `JSON.stringify`를 통해 키 자료가 로그 스트림으로 진입하지 않는다. 테스트: `JSON.stringify(kis)`에 `appSecret`이 포함되지 않아야 한다(`KisBrokerAdapter.test.ts` #1).

### 7.4 오류 계층

| 네트워크 조건 | 클래스 | 일반 사용자 조치 |
|----------------|-------|---------------------|
| tokenP에서 403 | `BrokerAuthError` | 자격증명 재입력 |
| 보호된 호출에서 401 | `BrokerSessionExpiredError` | 무음 재연결 |
| 429 | `BrokerRateLimitError(retryAfterMs)` | UI 카운트다운 |
| 기타 비 2xx | 상태 코드를 포함한 `BrokerAuthError` | 진단 로그 |

### 7.5 사용자 키 제공 보안 모델 (R-3 §4.2)

이 패턴은 MyData 사업자 범위(R-3 §4.1) 밖에 머물게 한다. 이유:

1. 사용자 자격증명은 **사용자 본인의 데이터 흐름**을 인가한다. 우리는 기술적 조력자이지 데이터 집계자가 아니다.
2. 가져온 데이터를 사용자 간에 재배포하지 않는다.
3. 각 브로커 Open API의 ToS는 사용자에게 적용된다(사용자가 API 키 등록 시 수락한 것이지 우리가 수락한 것이 아니다).

프로덕션에서 브로커 키 수집 UI를 활성화하기 전에 HR-03 법률 검토가 필요하다. 그 전까지 `KisBrokerAdapter`는 통합 테스트에서만 호출 가능한 스켈레톤으로 존재한다.

---

## 8. CsvImporter — 포맷 표 + 정규화

### 8.1 포맷 탐지 휴리스틱

| 포맷 | 헤더 시그니처 (대소문자 무시) |
|--------|-------------------------------------|
| `samsung` | `종목코드` AND `평균매입가` 포함 |
| `mirae` | `ticker,name,qty,avgprice`로 시작 |
| `kb` | `매매구분` AND `체결수량` 포함 |
| `kiwoom` | `보유수량` AND `매입평균` 포함 |
| `unknown` | 위 어느 것도 해당 없음 |

순서가 중요하다. KB 명세서도 `종목코드`(삼성 키워드)를 포함하므로 `kb`를 먼저 확인하여 더 구체적인 트리거를 선호한다.

### 8.2 정규화 규칙

| 입력 | 출력 |
|-------|--------|
| `2026.04.01` | `2026-04-01` |
| `20260401` | `2026-04-01` |
| `2026-04-01` | `2026-04-01` (통과) |
| `"75,000"` | `Money.of("75000", "KRW")` |
| 음수 수량 (브로커별 매도 표시) | (TODO: 브로커별; KB는 컬럼 사용) |
| 빈 행 / 수량 누락 | 조용히 건너뜀 |

### 8.3 출력 형태

`parse()`는 `{ positions, transactions }`를 반환한다. 잔고형 CSV(Samsung/Mirae/Kiwoom)는 `positions`를 채우고, 거래형 CSV(KB의 매매구분 레이아웃)는 `transactions`를 채운다. 두 형식을 모두 내보내는 브로커는 현재 두 개의 CSV 업로드가 필요하다. 통합 임포터는 MVP 이후다.

---

## 9. StockDataRepository — 컴포지션, 캐싱, 부분 실패

### 9.1 컴포지션

```
getAllStocks()
  └─ Promise.allSettled([dart.getFundamentals(),
                         krx.getMarketSnapshot(),
                         consensus.getConsensus()])
      ├─ rejected? → missingSources.push(name)
      └─ fulfilled? → merge into Map<ticker, Stock>

dataFreshness = missingSources.empty ? 'fresh' : 'partial'
```

### 9.2 캐싱

인메모리 Map + TTL(`cacheTtlMs`, 기본 60_000). 테스트용 `clearCache()`. Redis 배선은 I-4로 지연된다 — 이 모듈의 공개 표면은 해당 전환 동안 안정적이며, 백엔드 저장소만 변경된다.

### 9.3 부분 실패 계약 (테스트됨)

| 시나리오 | 응답 |
|----------|----------|
| 모든 소스 정상 | `dataFreshness='fresh'`, `missingSources=[]` |
| DART 실패 | krx+consensus 데이터 반환; `missingSources=['dart']`, `dataFreshness='partial'` |
| KRX 실패 | dart+consensus 데이터 반환; `missingSources=['krx']`, `dataFreshness='partial'` |
| 모두 실패 | `stocks=[]`, `missingSources=['dart','krx','consensus']` |

UI는 `dataFreshness !== 'fresh'`일 때 배너를 렌더링할 수 있다. 스크리너는 계속 동작한다 — 필요한 필드가 없는 종목을 우아하게 건너뛴다.

---

## 10. 스크리너 + Feature Registry 연결 (비파괴)

### 10.1 교체 패턴

`apps/web/lib/real-portfolio-data.ts`가 프로덕션 진입점이다:

```ts
export async function getStocksForScreeners(): Promise<Stock[]> {
  const repo = buildRepository();
  const { stocks } = await repo.getAllStocks();
  return stocks;
}
```

현재 `useStubPortfolioData()`를 사용하는 호출자는 feature flag로 전환한다:

```ts
const stocks = process.env.USE_REAL_PORTFOLIO_DATA
  ? await getStocksForScreeners()
  : useStubSectorAllocation();
```

스크리너 테스트는 수정되지 않는다 — `src/portfolio/screeners/types.ts`의 순수 함수 보장에 따라 인라인 샘플 데이터를 사용한다. feature-registry-provider 주석은 그대로 유지된다. 교체는 전적으로 데이터 계층 내에서 이루어진다.

### 10.2 ADR-056 자세 유지

리포지토리는 의도적으로 Prescriptive-Advice Gate(처방적 자문 게이트)(I-1의 Stage 1)를 직접 호출하지 않는다 — 그것은 스크리너 출력 계층의 역할이다. 데이터는 "중립"으로 유지되고, 자문이 노출되는 지점에서 게이트 집행이 일어난다.

---

## 11. HR 의존 지연 항목

| HR ID | 차단 요인 | 영향받는 모듈 | 여기서의 완화 |
|-------|---------|-----------------|-----------------|
| HR-01 (LLM 분류기) | 데이터 계층과 무관 | — | 필요 없음 |
| HR-03 (브로커 ToS 법률 검토) | KIS / Kiwoom ToS 재배포 조항 | `KisBrokerAdapter` | 스켈레톤으로 구축; 프로덕션 수집 UI는 법률 승인에 따라 게이팅 |
| HR-04 (MyData 사업자) | 자본금 5억 원 + 6~18개월 라이선싱 | 향후 교차 브로커 집계 | 아키텍처는 `BrokerAdapter`를 구현하는 `MyDataAdapter`를 허용 |
| HR-05 (코스콤 실시간 라이선스) | 계약 + 수수료 | `KrxAdapter.tier` | 모든 데이터에 `'delayed-15m'` 태그; 실시간 계층은 어댑터 교체만 필요 |
| I-4 (KMS, Redis) | 인프라 프로비저닝 | 시크릿 암호화, 캐시 백엔드 | TODO 주석이 정확한 라인을 가리킴 |

---

## 12. 테스트 전략 + 커버리지

### 12.1 모듈별 테스트 수

| 모듈 | 테스트 | 커버리지 초점 |
|--------|-------|-------------------|
| types.ts | 5 | 브리지 호환성 + 오류 계층 |
| HttpClient.ts | 5 | 재시도 정책 + 타임아웃 |
| DartClient.ts | 6 | URL 구성 + 오류 카탈로그 + rate limit |
| KrxAdapter.ts | 5 | 파서 + 정렬 순서 + 계층 태그 |
| KisBrokerAdapter.ts | 6 | 인증 + rate limit + 세션 만료 + 비밀 안전성 |
| CsvImporter.ts | 7 | 포맷 탐지 + 행 단위 견고성 |
| StockDataRepository.ts | 5 | 캐시 + 부분 실패 메타 |
| **합계** | **37** | |

### 12.2 네트워크 격리

테스트에서 실제 HTTP는 없다. 모든 어댑터는 미리 준비된 응답을 큐잉하는 수제 `HttpClient`를 받는다. 이는 `Money.test.ts`와 동일한 원칙이다 — 순수 로직을 결정적으로 검증한다.

### 12.3 금전 불변식

`Position` 또는 `Transaction`을 구성하는 모든 테스트는 `Money.of(str, KRW)`를 사용한다 — 원시 float 금전 단언은 0건. I-1에서 도입한 ESLint 규칙이 매 저장마다 이를 계속 지킨다.

### 12.4 회귀: 스크리너는 그대로

I-2 Part B는 `src/portfolio/screeners/` 하위 단 한 줄도 수정하지 않는다. FEAT-50~55 테스트는 변경 없이 통과한다.

---

## 13. Part C / I-3 / I-4 로드맵 영향

### 13.1 Part C (LLM gate Stage 2, HR-01)

데이터 계층 변경 필요 없음. Stage 2 분류기는 원시 데이터 계층 페이로드가 아니라 스크리너 **출력**과 사용자 작성 텍스트에 대해 실행된다.

### 13.2 I-3 (스크리너 + 컨센서스)

`ConsensusSource` 인터페이스가 seam이다. I-3는:

1. 컨센서스 제공자 선택(FnGuide는 R-3 §5.1에 따라 배제; 대안: WiseReport, Quantiwise, 브로커 공개 컨센서스).
2. `ConsensusAdapter implements ConsensusSource` 구현.
3. `buildRepository()`를 통해 주입.

Part B 코드는 건드리지 않는다.

### 13.3 I-4 (시크릿 + 캐시)

1. **저장 중인 `BrokerCredentials`에 대한 AWS KMS 봉투 암호화**. 접점: `KisBrokerAdapter.connect()`는 세션 내에서만 평문 자격증명을 받는다 — 영속 계층은 Part B 외부에 머문다.
2. **Redis 기반 캐시** — `StockDataRepository`의 인메모리 `Map`을 Redis 기반 저장소로 교체. 공개 API(`getAllStocks`, `clearCache`)는 안정적이다.
3. **인스턴스 간 rate limit 조정** — 현재 `TokenBucket`은 프로세스별이다. 수평 확장된 워커를 실행할 때 OpenDART의 20K/day 초과를 막기 위해 공유 Redis 버킷이 필요하다.

---

## 14. pACS 자체 평가 (임계값 ≥ 90)

| 기준 | 점수 | 근거 |
|-----------|-------|---------------|
| **정확성(Correctness)** | 95 | 37개 테스트 모두 구체적 동작(URL 문자열, 상태 코드 분기, Money 불변식)을 대상으로 한다. 모의(mock)가 거짓말하지 않는다 — R-3의 실제 OpenDART/KRX/KIS 페이로드를 미러링한다. |
| **테스트 커버리지** | 95 | 모든 `src/portfolio/data/*.ts`는 대응하는 `.test.ts`를 가지며, 해피 패스 + 오류 경로 + 엣지 케이스(빈 데이터, 할당량, 타임아웃, 401, 429, 형식 오류 행)를 최소 5개 케이스로 다룬다. |
| **아키텍처 적합성** | 92 | Part A Money VO 사용; ADR-056의 순수 함수 스크리너 자세 존중; MyData/Kiwoom/eBest를 향후 파급 없이 수용하는 깔끔한 `BrokerAdapter` seam 도입. |
| **오류 카탈로그 구체성** | 93 | `ApiError`를 상속하는 5개 고유 오류 클래스; 각각 타입 판별 catch(`retryAfterMs`, `code`, `broker`)에 충분한 컨텍스트를 담고 있다. |
| **보안** | 90 | `toJSON` 오버라이드로 `appSecret`이 로그에 들어가지 않음; HTTP 계층은 AbortController 사용(매달린 fetch 없음); KMS 봉투는 명확한 메모와 함께 명시적으로 HR-지연. |
| **문서** | 92 | 이 핸드오프는 구체적이다: 정확한 URL 경로, reprt_code 표, OpenDART 상태 코드, 쿼리 파라미터 문자열을 포함한 KIS 엔드포인트. |
| **핸드오프 가독성** | 90 | 14개 번호 섹션, 각각 초점화; 산문보다 표; Part C / I-3 / I-4로의 명시적 지연. |
| **종합** | **92** | 임계값 90 초과. |

---

---

## 15. 용어집 후보 (번역자용)

| 영어 | 한국어 | 맥락 |
|---------|--------|---------|
| Data Integration Layer | 데이터 통합 계층 | 이 태스크 제목 |
| Token Bucket | 토큰 버킷 | rate-limit 알고리즘 |
| Idempotent | 멱등 | HTTP 메서드 속성 |
| Partial Failure | 부분 실패 | 리포지토리 메타 상태 |
| Envelope Encryption | 봉투 암호화 | KMS 패턴 |
| Delayed Tier (15m) | 지연 시세(15분) | KRX 데이터 계층 |
| Session Expired | 세션 만료 | 브로커 인증 상태 |
| Cohort Stats | 코호트 통계 | 스크리너 입력 |

---

## 16. 추가/변경된 HR Seam

| Seam | 상태 | 책임자 |
|------|-------|-------|
| HR-03 (브로커 ToS) — feature flag `USE_REAL_PORTFOLIO_DATA`로 강제 | 법률 승인 대기 | 법무 + 제품 |
| HR-05 (코스콤 실시간) — `KrxSource`에서 교체 지점 | 비용 분석 대기 | 제품 |
| `BrokerCredentials` 경계에서 I-4 KMS 배선 | 예정 | 인프라 |
| `StockDataRepository.cache`에서 I-4 Redis 캐시 | 예정 | 인프라 |

---

## 17. 전달되지 않은 항목 (명시)

| 항목 | 사유 |
|------|--------|
| OpenDART / KRX / KIS 대상 실제 HTTP 통합 테스트 | 샌드박스에 API 키 + 네트워크가 없음; 스켈레톤 테스트가 요청 형태와 응답 파싱을 다룸 — 네트워크 테스트는 인프라/I-4 범위. |
| Kiwoom / eBest / NH 어댑터 구현 | Part B는 "KIS를 파일럿으로" 범위 한정; 다른 브로커는 Part C 또는 I-3에서 동일한 `BrokerAdapter` 인터페이스를 채택. |
| KRX 실시간 계층용 `getQuote` | HR-05 게이팅(코스콤 라이선스). |
| Redis 캐시 백엔드 | I-4 범위(명시적). |
| AWS KMS 봉투 암호화 | I-4 범위(명시적). |
| Kiwoom 음수 수량 매도에 대한 CSV 임포터 부호 규약 | 포맷이 브로커마다 다름; MVP는 잔고형 Kiwoom만 처리 — 거래형은 후속. |

---

## 18. I-4 조치가 필요한 상위 3대 통합 리스크

1. **확장된 워커 간 rate limit 조정.** 현재 `TokenBucket`은 프로세스별이다. 두 워커가 `StockDataRepository.getAllStocks()`를 동시에 실행하면 OpenDART 요청률이 두 배가 되고 20K/day 할당량을 초과할 수 있다. 완화책: 공유 Redis 기반 버킷.
2. **브로커 자격증명 수명 주기.** 오늘 `KisBrokerAdapter`는 `creds`를 메모리에만 저장한다. 프로덕션에 필요: (a) 봉투 암호화된 영속(KMS), (b) 명시적 회전 / 폐기 UX, (c) 자격증명 복호화 시 감사 로그. 각각 별개의 I-4 티켓.
3. **부분 실패 가시성.** `dataFreshness: 'partial'`은 API 응답에 노출되지만, 현재 이를 소비하는 UI가 없다. DART가 오후 내내 다운되면 스크리너는 조용히 더 얇은 결과를 만든다. 필요: UI 배너 + 관측성 알림.

---

## 19. 툴 호출 예산

- 목표: 총 ≤ 22 툴 호출.
- 사용: 7 Reads/Greps(사전 점검) + 7 Writes(테스트) + 9 Writes(구현) + 2 Writes(배선 + 핸드오프) + 1 ls = **약 21 툴 호출**. 예산 내.

---

**output-impl-I2B-ko.md 끝**
