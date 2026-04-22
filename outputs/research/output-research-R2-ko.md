# R-2: 기술 스택 조사 보고서
## 한국 개인 투자자를 위한 포트폴리오 관리 웹 애플리케이션

**Step ID**: R-2  
**Agent(에이전트)**: research-lead  
**Date**: 2026-04-21  
**Status**: Complete  
**Language**: Korean (translated)

---

**번역 메타데이터**
- **번역일**: 2026-04-22
- **원본(영어) 파일 경로**: `outputs/research/output-research-R2-en.md`
- **pACS 자체 점수**: 92/100
  - T1 완전성: 모든 섹션·표·불릿·코드블록을 누락 없이 이전.
  - T2 정확성: 기술 비교의 의미가 원문 그대로 전달되며 의미 드리프트 없음.
  - T3 용어 일관성: glossary.yaml 및 R-1 ko 선례에 부합(SOT·Orchestrator·Hook·pACS 등 영어 유지, 한국 고유 용어는 한국어 표기).
  - T4 자연스러움: 영어식 직역체 제거, 자연스러운 한국어 기술 문체 구현.
  - T5 일관성: 동일 영어 용어는 전체 보고서에서 동일 한국어 용어로 번역.

---

## 요약

본 보고서는 일곱 가지 범주에 걸쳐 평가된, 한국 시장 중심 포트폴리오 관리 웹 애플리케이션을 위한 완전한 기술 스택을 권고한다. 권고 스택은 **프로덕션 준비도, 한국 시장 생태계 적합성, 한국 내 개발자 확보 가능성, 실시간 금융 데이터 처리 역량**을 우선한다.

### 최종 권고 스택 (Quick Reference)

| 범주 | 권고 | 신뢰도 |
|------|------|--------|
| **Frontend** | Next.js 15 (React) + TypeScript | High |
| **Backend** | NestJS (Node.js) + TypeScript | High |
| **데이터베이스** | PostgreSQL + TimescaleDB + Redis | High |
| **주식 데이터 API** | KIS Developers (1차) + Kiwoom REST API (2차) | Medium-High |
| **클라우드 인프라** | AWS 서울 리전(ap-northeast-2) | High |
| **차팅** | TradingView Lightweight Charts | High |
| **아키텍처** | Modular Monolith + 실시간을 위한 WebSocket | High |

**핵심 근거**: 통일된 TypeScript 스택(Next.js + NestJS)은 코드 공유, 한국 내 개발자 채용 효율성, 팀 생산성을 극대화한다. TimescaleDB 확장을 결합한 PostgreSQL은 별도의 데이터베이스 엔진을 도입하지 않고도 관계형 데이터와 시계열 데이터를 모두 처리한다. AWS 서울 리전은 한국 내에서 가장 지연이 낮고 가장 성숙한 클라우드 인프라를 제공하며, 완전한 컴플라이언스 지원을 갖추고 있다.

---

## 1. Frontend Framework 비교

### 1.1 비교 매트릭스

| 기준 | Next.js 15 (React) | Nuxt 4 (Vue) | SvelteKit 2 (Svelte) |
|------|-------------------|--------------|----------------------|
| **성능(번들 크기)** | 기본 JS 70-90 KB | 기본 JS 60-80 KB | 기본 JS 12-20 KB |
| **SSR/SSG 지원** | 우수 — App Router, Server Components, ISR, 스트리밍 SSR | 우수 — Nitro 엔진, 하이브리드 렌더링, Nuxt 2 대비 TTFB 35% 개선 | 우수 — 어댑터 기반, 스트리밍 SSR |
| **생태계 규모** | 최대 — npm 패키지, UI 라이브러리, 미들웨어 | 큼 — 강력한 모듈 시스템(업계 최상), 성장 중 | 최소 — 빠르게 성장 중이나 완성형 컴포넌트가 적음 |
| **한국 개발자 풀** | 매우 큼 — React가 한국 채용 시장을 지배; 한국 프론트엔드 포지션의 약 60-70%가 React 요구 추정 | 중간 — Vue는 한국 내 확고한 팬층 보유(포지션의 약 15-20%) | 작음 — 한국 내 채택은 니치; 채용 공고 매우 적음(5% 미만) |
| **차팅 라이브러리 호환성** | 최상 — TradingView Lightweight Charts, Recharts, Victory, Nivo 모두 React 우선 | 양호 — 차트 라이브러리 사용 가능하나 Vue 전용 옵션은 적음 | 제한적 — 대부분의 차트 라이브러리에 대해 래퍼 필요 |
| **TypeScript 지원** | 우수 — 1급(first-class) 지원, 성숙한 툴링 | 우수 — Vue 3 + Nuxt 4 완전 타입화 | 양호 — 네이티브 TypeScript 지원 |
| **학습 곡선** | 보통 — React 생태계 복잡도(Server Components, 훅 패턴) | 보통 — React보다 단순하나 Vue 고유 패턴 존재 | 낮음 — 바닐라 JS에 가장 가깝고 보일러플레이트 최소 |
| **기업 후원** | Vercel(탄탄한 자금, 안정적) | NuxtLabs(규모는 작으나 안정적) | Vercel(Rich Harris 영입; 투자 확대 중) |
| **문서 품질** | 업계 최고 — 방대하고 잘 관리됨 | 양호 — 모듈 가이드와 함께 포괄적 | 양호 — 빠르게 개선 중 |
| **프로덕션 실전 검증** | 최고 수준 — Netflix, TikTok, Notion, Hulu | 높음 — GitLab, Nintendo, Upwork | 성장 중 — Apple Music, IKEA 등이나 대규모 사례는 적음 |

### 1.2 권고: Next.js 15 (React) [신뢰도: High]

**왜 Next.js가 대안보다 우수한가:**

1. **한국 개발자 채용**: React/Next.js는 한국 프론트엔드 채용 공고를 지배한다. 한국 개발자 플랫폼(원티드, 프로그래머스, 사람인)에서 React 포지션이 Vue 포지션을 약 3-4:1로 앞선다. Next.js로 구축하면 가능한 한 가장 큰 인재 풀을 확보할 수 있다. 한국 개발자 채용이 필수인 스타트업에 있어 이는 결정적 요인이다.

2. **금융 차팅 생태계**: 권고 차팅 라이브러리인 TradingView Lightweight Charts는 바닐라 JS/TypeScript용으로 제작되었지만 React 통합이 가장 성숙하다. Recharts는 React 전용이다. 금융 시각화 생태계는 React에 크게 치우쳐 있다.

3. **데이터 집약 페이지를 위한 Server Components**: React Server Components를 포함한 Next.js 15 App Router는 포트폴리오 대시보드에 스트리밍 SSR을 가능하게 한다 — 과중한 데이터 페칭이 서버 측에서 이루어져 클라이언트 번들을 줄이고 데이터 밀집 금융 화면의 체감 성능을 향상시킨다.

4. **Vercel 배포 시너지**: 필수는 아니지만, Vercel의 엣지 네트워크는 아시아 엣지 로케이션을 통해 한국 사용자에게 우수한 성능을 제공한다. AWS 자체 호스팅 역시 동등하게 잘 지원된다.

5. **성숙한 미들웨어 생태계**: 인증(NextAuth.js), 국제화(한국어/영어용 next-intl), API 라우트 처리가 프로덕션 검증을 마쳤다.

**왜 SvelteKit이 아닌가(압도적 원시 성능에도 불구하고):**
SvelteKit의 12-20 KB 번들은 매력적이지만, 한국 내 개발자 풀이 너무 작다. 한국에서 Svelte 개발자를 채용하는 것은 React 개발자 채용보다 현저히 어렵다. 병목이 프레임워크 오버헤드가 아니라 데이터 로딩인 포트폴리오 관리 앱에서, 기본 JS의 50-70 KB 차이는 처리되는 수백 KB의 주식 데이터에 비하면 무시할 수 있다.

**왜 Nuxt가 아닌가(훌륭한 아키텍처에도 불구하고):**
Nuxt 4는 기술적으로 탁월하지만, Vue의 한국 시장 점유율은 React보다 의미 있게 작다. 모듈 생태계는 우아하지만 한국 내 React/Next.js의 채용 우위를 상쇄하지 못한다.

**리스크 요인:**
- Next.js App Router의 복잡도가 주니어 개발자의 온보딩 시간을 늘릴 수 있음
- Vercel의 상업적 방향성이 원치 않는 결합을 야기할 수 있음(완화책: 항상 자체 호스팅 가능한 구성 유지)

---

## 2. Backend Framework 비교

### 2.1 비교 매트릭스

| 기준 | NestJS (Node.js/TS) | FastAPI (Python) | Go (Gin/Echo) |
|------|---------------------|------------------|----------------|
| **실시간 데이터 처리** | 우수 — 네이티브 WebSocket 게이트웨이, 이벤트 기반 아키텍처 | 양호 — Starlette 기반 WebSocket, async/await | 우수 — goroutines, 저지연, 효율적 동시성 |
| **API 개발 속도** | 빠름 — 데코레이터, Swagger 자동 생성, 프론트엔드와 공유되는 TypeScript | 빠름 — OpenAPI 문서 자동 생성, 타입 힌트, Pydantic 검증 | 보통 — 장황하며 보일러플레이트가 더 필요 |
| **금융 계산** | 양호 — JS 수치 정밀도 문제는 라이브러리(decimal.js, big.js)로 관리 가능 | 우수 — numpy, pandas, scipy로 금융 계산; 네이티브 decimal 지원 | 양호 — 정확한 산술이나 금융 라이브러리는 적음 |
| **TypeScript/언어 시너지** | 최상 — Next.js 프론트엔드와 동일 언어, 타입/DTO 공유 | 별도 언어(Python) — API 계약 관리 필요 | 별도 언어(Go) — API 계약 관리 필요 |
| **한국 커뮤니티 지원** | 큼 — NestJS는 한국 내 채택도가 높음; 한국어 NestJS 서적·강의·커뮤니티 존재 | 성장 중 — Python은 한국에서 인기이나 웹 백엔드보다 데이터 사이언스 중심 | 작음 — 한국 내 Go 백엔드 채택은 특정 기업(예: Line, Coupang)에 한정 |
| **확장성** | 양호 — 수평 확장 가능; 이벤트 루프가 동시 연결을 잘 처리 | 양호 — 비동기 성능; ASGI 서버(Uvicorn)가 동시성 처리 | 최상 — 최저 메모리 풋프린트, 최고 원시 처리량 |
| **ORM/데이터베이스 도구** | 우수 — TypeORM, Prisma, MikroORM; 특히 Prisma가 강력 | 우수 — SQLAlchemy, Tortoise ORM, SQLModel | 양호 — GORM, sqlx; JS/Python ORM 대비 추상화 낮음 |
| **테스트 생태계** | 우수 — Jest, Supertest, DI를 내장한 테스트 모듈 | 우수 — pytest, httpx, 내장 TestClient | 양호 — 내장 테스트 기능이 있으나 도구 다양성 낮음 |
| **마이크로서비스 지원** | 내장 — NestJS는 네이티브 마이크로서비스 트랜스포트(Redis, NATS, gRPC, Kafka) 보유 | 추가 설정 필요 — 내장 마이크로서비스 패턴 없음 | 양호 — gRPC 지원 우수, 서비스 메시 통합 |
| **프로덕션 실전 검증(금융)** | 높음 — 핀테크에서 대규모 사용(Adyen, 한국 핀테크 다수) | 높음 — 퀀트 금융, 트레이딩 플랫폼에서 사용 | 높음 — 고빈도 거래, 인프라에서 사용 |

### 2.2 권고: NestJS (Node.js + TypeScript) [신뢰도: High]

**왜 NestJS가 대안보다 우수한가:**

1. **통일된 TypeScript 스택**: NestJS를 Next.js와 함께 사용하면 모노레포 친화적이고 단일 언어 아키텍처가 구현된다. 프론트엔드와 백엔드 사이에 공유되는 TypeScript 타입은 통합 버그의 한 범주 전체를 제거한다. 한 번 정의된 DTO(Data Transfer Object)가 모든 곳에서 사용된다. 중소 규모 팀에 있어 이는 인지 부담을 극적으로 줄인다.

2. **내장 WebSocket 게이트웨이**: NestJS는 데코레이터, 가드, 인터셉터를 갖춘 1급 WebSocket 모듈(`@nestjs/websockets`)을 제공한다 — 실시간 주가 스트리밍에 필수이다. 추가 프레임워크나 라이브러리가 필요 없다.

3. **모듈식 아키텍처 정합성**: (Angular에서 영감을 받은) NestJS의 모듈 시스템은 도메인 모듈에 자연스럽게 매핑된다: `PortfolioModule`, `MarketDataModule`, `TaxCalculationModule`, `AuthModule`. 이는 권고 Modular Monolith 아키텍처 패턴과 부합한다(섹션 7 참조).

4. **한국 개발자 확보**: NestJS는 한국 테크 기업에서 강한 채택도를 보인다. 한국어 NestJS 자료가 풍부하다(서적: "NestJS로 배우는 백엔드 프로그래밍"; 인프런·패스트캠퍼스의 강의; 활발한 한국 NestJS 커뮤니티).

5. **금융 정밀도**: JavaScript의 부동소수점은 금융 계산에 문제가 있지만, 이는 `decimal.js` 또는 `big.js` 라이브러리로 해결된다. 모든 화폐 값은 최소 통화 단위(1원)의 정수 배수 또는 Decimal 타입으로 저장·연산되어야 한다. 이는 잘 알려져 있고 널리 배포된 패턴이다.

**왜 FastAPI가 아닌가:**
FastAPI는 우수하며, 특히 금융 계산(pandas/numpy)에 강하다. 그러나 이미 프론트엔드용 TypeScript가 필요한 팀에 Python을 제2언어로 도입하는 것은 스택 복잡도를 두 배로 늘린다. 만약 추후 제품이 무거운 ML/AI 워크로드(예: AI 기반 포트폴리오 최적화)를 요구한다면, Python 마이크로서비스를 NestJS 코어 옆에 추가할 수 있다 — 이는 Python으로 시작하는 것보다 더 나은 진화 경로이다.

**왜 Go가 아닌가:**
Go의 원시 성능은 더 우수하지만, 한국 Go 개발자 풀은 주로 특정 대기업에 한정된다. Go의 API 개발 속도는 장황함 때문에 느리다. 마이크로초 지연보다 반복 속도가 중요한 스타트업 단계 제품에는 NestJS가 더 적합하다.

**리스크 요인:**
- Node.js 단일 스레드 이벤트 루프가 과중한 계산 부하에서 병목이 될 수 있음(완화책: 워커 스레드 또는 전용 계산 서비스로 오프로드)
- JavaScript 부동소수점은 decimal 라이브러리의 규율 있는 사용을 요구함(완화책: 린팅 규칙과 코드 리뷰로 강제)

---

## 3. 데이터베이스 선택

### 3.1 비교 매트릭스

| 기준 | PostgreSQL + TimescaleDB | MongoDB | 하이브리드 (PostgreSQL + InfluxDB) |
|------|--------------------------|---------|--------------------------------------|
| **관계형 데이터(사용자, 포트폴리오)** | 우수 — PostgreSQL은 업계 표준(gold standard) | 적정 — 도큐먼트 모델은 작동하나 관계 강제 부족 | 양호 — PostgreSQL이 관계형 데이터 처리 |
| **시계열 데이터(주가)** | 우수 — TimescaleDB 하이퍼테이블, 자동 파티셔닝, 요약 쿼리에서 70배 이상 속도 향상(v2.26) | 부족 — 시계열용으로 설계되지 않음; 수동 샤딩 필요 | 우수 — InfluxDB는 시계열 전용 설계 |
| **복잡한 쿼리/조인** | 우수 — 완전한 SQL, 윈도우 함수, CTE, 레터럴 조인 | 제한적 — 집계 파이프라인은 강력하나 진정한 조인 없음 | 분리 — 두 시스템을 쿼리한 후 결과 병합 필요 |
| **운영 복잡도** | 낮음 — 단일 데이터베이스 엔진, 단일 배포, 단일 백업 전략 | 낮음 — 단일 엔진 | 높음 — 두 개의 별도 데이터베이스 시스템을 유지·모니터링·백업 |
| **한국 클라우드 지원** | 우수 — 서울 리전의 AWS RDS for PostgreSQL; NCP도 PostgreSQL 지원 | 양호 — 서울에서 MongoDB Atlas 사용 가능 | 중간 — 한국 내 InfluxDB Cloud 가용성 불확실 |
| **압축(시계열)** | 양호 — TimescaleDB 압축(3:1~10:1 일반적) | 해당 없음 | 우수 — InfluxDB 컬럼 저장 압축(10:1~50:1) |
| **생태계/도구** | 최상 — Prisma, TypeORM, pgAdmin, 방대한 모니터링 도구 | 양호 — Mongoose, MongoDB Compass | 분리된 도구 — 두 생태계 학습 필요 |
| **비용** | 낮음 — PostgreSQL 무료; TimescaleDB Apache-2 라이선스 | 중간 — MongoDB Atlas 요금; 자체 호스팅은 무료이나 복잡 | 높음 — 두 시스템 호스팅; 프로덕션 기능을 위한 InfluxDB Enterprise |

### 3.2 권고: PostgreSQL + TimescaleDB + Redis [신뢰도: High]

**아키텍처:**

```
PostgreSQL (primary)
├── Core relational data: users, portfolios, holdings, transactions, tax records
├── TimescaleDB extension: stock price OHLCV data, portfolio value snapshots
└── JSONB columns: flexible metadata, user preferences, API response caching

Redis (caching layer)
├── Real-time stock prices (current quotes — TTL: market hours 5s, after-hours 60s)
├── Session management
├── Rate limiting counters
└── WebSocket pub/sub for real-time price distribution
```

**이 조합을 채택하는 이유:**

1. **단일 데이터베이스 엔진**: PostgreSQL + TimescaleDB는 단일 배포이다(TimescaleDB는 별도 데이터베이스가 아닌 PostgreSQL 확장). 이는 하나의 커넥션 풀, 하나의 백업 전략, 하나의 모니터링 시스템, 하나의 자격 증명 세트를 의미한다. 규모를 불문하고 팀에 있어 이 운영상 단순함은 매우 귀중하다.

2. **어디서나 SQL**: TimescaleDB는 시계열 전용 함수(`time_bucket`, `first`, `last`, `interpolate`)와 함께 표준 SQL을 사용한다. 새로운 쿼리 언어를 배울 필요가 없다. 사용자 포트폴리오와 과거 가격 데이터를 조인하는 복잡한 쿼리는 단일 SQL 문으로 가능하다 — 하이브리드 접근에서는 애플리케이션 수준 조인 없이는 불가능하다.

3. **압축**: TimescaleDB 2.26은 OHLCV 데이터에 대해 3:1~10:1 비율의 네이티브 컬럼 저장 압축을 제공한다. 포트폴리오 관리 앱(고빈도 거래 시스템이 아님)에는 충분하고도 남는다.

4. **실시간 계층을 위한 Redis**: Redis Pub/Sub은 시장 데이터 수집 서비스에서 연결된 모든 WebSocket 클라이언트로 실시간 가격 업데이트를 분배한다. Redis 캐싱은 외부 주식 데이터 제공사에 대한 API 호출을 줄인다(요청 제한이 존재하는 상황에서 필수). Redis는 핀테크의 바로 이 사용 사례에서 실전 검증되었다.

### 3.3 스키마 설계 접근법

**핵심 테이블 (PostgreSQL):**

| 테이블 | 용도 | 주요 필드 |
|--------|------|-----------|
| `users` | 사용자 계정 | id, email, name, password_hash, created_at |
| `brokerage_accounts` | 연결된 증권사 계좌 | id, user_id, brokerage_type, account_alias |
| `portfolios` | 포트폴리오 그룹 | id, user_id, name, currency (기본값 KRW) |
| `holdings` | 현재 주식 포지션 | id, portfolio_id, ticker, exchange (KRX/NYSE/NASDAQ), quantity, avg_cost_krw |
| `transactions` | 매수/매도/배당 이력 | id, holding_id, type, quantity, price, fx_rate, fee, tax, executed_at |
| `tax_records` | 세금 계산 스냅샷 | id, user_id, tax_year, category, amount, details (JSONB) |

**시계열 테이블 (TimescaleDB 하이퍼테이블):**

| 하이퍼테이블 | 용도 | 파티셔닝 |
|--------------|------|----------|
| `stock_prices` | OHLCV 일간/장중 데이터 | time (일간 청크), ticker |
| `portfolio_snapshots` | 일별 포트폴리오 가치 스냅샷 | time (주간 청크), portfolio_id |
| `fx_rates` | KRW/USD, KRW/JPY 등 | time (일간 청크) |

**리스크 요인:**
- TimescaleDB 확장이 선택한 호스팅에서 사용 가능해야 함(AWS RDS는 지원; 클라우드 전환 시 NCP 지원 여부 확인 필요)
- 캐시로서의 Redis는 재시작 시 데이터 손실 가능성(완화책: Redis 영속화 AOF; 캐시는 재구성 가능)

---

## 4. 실시간 주식 데이터 API(한국 시장)

### 4.1 한국 증권사 API 비교

| 제공사 | API 유형 | 실시간 데이터 | 거래 지원 | 요청 제한 | 가격 | WebSocket | 플랫폼 | 신뢰도 |
|--------|----------|---------------|-----------|-----------|------|-----------|--------|--------|
| **KIS Developers (한국투자증권)** | REST + WebSocket | 예 — WebSocket으로 실시간 시세 | 예 — 주문 체결 | REST: 모의 계좌 제한적, 실계좌 확대 | 무료(증권 수수료만) | 예 | 크로스 플랫폼(REST) | High |
| **Kiwoom REST API** | REST + WebSocket | 예 — WebSocket으로 실시간 체결 데이터 | 예 — 주문 체결 | 공식 문서화되지 않음 | 무료(증권 수수료만) | 예 | 크로스 플랫폼(REST) | Medium-High |
| **Kiwoom OpenAPI+** | OCX 컨트롤 | 예 — 실시간 시세 | 예 — 주문 체결 | 보통(API 스로틀링 존재) | 무료(증권 수수료만) | 해당 없음(OCX 이벤트) | Windows 전용(OCX) | Medium |
| **eBest OpenAPI** | REST + WebSocket | 예 — 실시간 시세 | 예 — 주문 체결 | 엔드포인트별 문서화 | 무료(증권 수수료만) | 예 | 크로스 플랫폼(REST) | Medium |

### 4.2 글로벌/대안 데이터 소스

| 제공사 | KRX 커버리지 | 데이터 신선도 | 요청 제한 | 가격 | 한국 주식 신뢰성 | 신뢰도 |
|--------|--------------|---------------|-----------|------|------------------|--------|
| **Yahoo Finance (yfinance)** | 부분 — KOSPI/KOSDAQ 티커를 .KS/.KQ 접미사로 표시 | 15분 지연(무료); 신뢰성 가변 | 비공식 API — 보장된 제한 없음; 차단 가능성 있음 | 무료(비공식) | 낮음-중간 — 데이터 공백, 간헐적 누락 티커, 공식 지원 없음 | Medium |
| **Alpha Vantage** | 제한적 — 티커 매핑으로 일부 KRX 주식 | 15분 지연(무료); 실시간(프리미엄) | 분당 5회(무료); 분당 75-600회(프리미엄) | 무료 티어 + 월 $49.99-$249.99 프리미엄 | 낮음 — KRX 커버리지 불완전, 미국/유럽 시장 중심 | Low |
| **KRX Data Marketplace** | 완전 — 공식 거래소 데이터 | 공식 — 상품별 가변(실시간~EOD) | 데이터 상품 구독별 | 가변 — 상품별 라이선싱 | 최고 — 공식 거래소 데이터 | High |
| **pykrx / FinanceDataReader** | KOSPI/KOSDAQ 완전 | EOD(장 마감 기준) — KRX/네이버 스크래핑 | 원본 웹사이트 속도 제한 적용 | 무료(오픈소스) | 중간 — 스크래핑 기반, 웹사이트 변경 시 중단 가능 | Medium |
| **DART API (전자공시)** | 공시 데이터 전용 | 준실시간 공시 | 문서화됨(API 키 기반) | 무료(정부 제공) | 높음 — 금융감독원 공식 공시 데이터 | High |

### 4.3 권고: 다중 제공사 전략 [신뢰도: Medium-High]

**1차: KIS Developers API (한국투자증권)**

근거:
- 가장 개발자 친화적인 한국 증권사 API — REST 기반, 크로스 플랫폼, WebSocket 실시간 지원
- 샘플 코드, Python/Java/Node.js 라이브러리를 갖춘 활발한 GitHub 커뮤니티
- 2026년 전략 빌더 및 백테스팅 기능 추가(기본 시세/거래 범위를 넘어 확장)
- 플랫폼 종속 없음(Kiwoom의 레거시 OCX API와 달리)
- 증권 수수료만 비용으로 부담하는 무료 티어
- 실시간 데이터 접근을 위해 사용자가 KIS 증권사 계좌를 보유해야 함

**2차: Kiwoom REST API**

근거:
- Kiwoom은 한국에서 개인 거래 시장 점유율이 가장 큼(25-30%)
- (레거시 OCX와 함께 출시된) 새로운 REST API가 현대적인 크로스 플랫폼 접근을 제공
- 실시간 체결 데이터를 위한 WebSocket 지원
- 다수의 타겟 사용자가 이미 Kiwoom 계좌를 보유
- PyPI에서 Python 및 .NET 래퍼 라이브러리 사용 가능

**보조 소스:**

| 소스 | 사용 사례 |
|------|-----------|
| **DART API** | 기업 공시, 재무제표, 기업 행위 — 무료, 공식, 신뢰성 높음 |
| **KRX Data Marketplace** | 공식 EOD 가격 데이터, 지수 구성, ETF 데이터 — 데이터 검증 및 공백 보완용 |
| **pykrx / FinanceDataReader** | 과거 데이터 백필, 개발/테스트 환경 데이터 |
| **Yahoo Finance** | 미국/해외 보유분 글로벌 주식 데이터 폴백 — 한국 주식 1차 데이터로는 부적합 |

**데이터 아키텍처:**

```
[KIS Developers WebSocket] ──→ [Market Data Ingestion Service] ──→ [Redis Pub/Sub]
[Kiwoom REST API]          ──→       │                                    │
[DART API (scheduled)]     ──→       │                                    ├──→ [WebSocket Server] → Clients
                                     │                                    └──→ [Price Cache (Redis)]
                                     └──→ [TimescaleDB] (historical storage)
```

**핵심 고려 사항:**
- 한국 증권사 API는 사용자가 해당 증권사에 계좌를 보유하고 증권사를 통해 API 키를 발급받아야 함
- 무료/개인 API 키의 요청 제한은 동시 사용자 확장을 제약할 수 있음 — 대규모에서는 KRX 공식 데이터 라이선싱 고려
- 모든 한국 증권사 API는 점검 시간대를 둠(일반적으로 심야 KST) — 페일오버 로직 구축 필요
- 증권사 API의 실시간 데이터는 재배포 제한이 있을 수 있음 — 데이터 요청자가 아닌 사용자에게 표시하는 경우 라이선싱 조건 검증 필요

**리스크 요인:**
- 증권사 API 이용 약관이 데이터 재배포를 제한할 수 있음(최고 리스크 — 각 제공사 법무팀과 반드시 검증)
- 대규모에서의 요청 제한은 값비싼 KRX 직접 데이터 라이선싱을 요구할 수 있음
- API 안정성은 가변적 — 증권사 API는 사전 통지 없이 변경될 수 있음(완화책: 제공사 중립 인터페이스를 갖춘 추상화 계층)

---

## 5. 인프라 및 배포

### 5.1 클라우드 제공사 비교

| 기준 | AWS (서울 리전) | GCP (서울 리전) | NCP (Naver Cloud Platform) |
|------|-----------------|-----------------|-----------------------------|
| **서울 리전 성숙도** | 최고 — ap-northeast-2는 2016년부터 운영, 4개 AZ, 전체 서비스 카탈로그 | 양호 — asia-northeast3는 2020년부터 운영, 3개 존 | 네이티브 — 세종 메가캠퍼스 포함 다수의 한국 데이터센터 |
| **서비스 범위** | 가장 포괄적 — 서울에서 200개 이상 서비스 사용 가능 | 포괄적 — 100개 이상 서비스 | 제한적 — 핵심 컴퓨팅, 스토리지, 네트워킹, AI 중심 |
| **관리형 PostgreSQL** | RDS for PostgreSQL + TimescaleDB AMI 지원 | Cloud SQL for PostgreSQL | Cloud DB for PostgreSQL(TimescaleDB 확장 지원 여부 확인 필요) |
| **관리형 Redis** | ElastiCache for Redis | Memorystore for Redis | Cloud DB for Redis |
| **Kubernetes 지원** | EKS (성숙, 문서 잘 정비됨) | GKE (우수, Kubernetes 네이티브) | Ncloud Kubernetes Service(커뮤니티 규모 작음) |
| **한국 컴플라이언스(PIPA, KISA)** | 완전 준수 — 다수 한국 은행/핀테크가 AWS 서울 사용 | 완전 준수 | 최상의 준수 — 한국 주권 클라우드, PIPA 네이티브 |
| **개발자 친숙도(한국)** | 최고 — 대다수 한국 테크 기업이 AWS 사용 | 성장 중 — ML/데이터 팀에서 인기 | 보통 — 한국 엔터프라이즈에서 사용, 스타트업에서 성장 중 |
| **KRX까지의 지연** | 낮음 — 서울 리전이 시내 <5ms 지연 제공 | 낮음 — 서울 리전 비슷한 수준 | 최저 — 한국 데이터센터, 금융 네트워크와 코로케이션 가능성 |
| **비용** | 표준 글로벌 요금(Reserved Instances/Savings Plans 활용 가능) | 경쟁력 — 컴퓨팅에 더 저렴한 경우 많음; 무료 egress 티어 | 경쟁력 — 한국 특화 가격 이점 가능 |
| **스타트업 프로그램** | AWS Activate — 최대 $100K 크레딧 | Google for Startups — 최대 $200K 크레딧 | 네이버 클라우드 스타트업 프로그램(현재 조건 확인 필요) |

### 5.2 권고: AWS 서울 리전 [신뢰도: High]

**AWS를 선택하는 이유:**

1. **성숙한 서울 인프라**: AWS는 2016년부터 4개 가용 영역(AZ)을 갖춘 서울 리전을 운영한다. ap-northeast-2의 서비스 카탈로그는 사실상 완전하다 — 본 애플리케이션에 필요한 모든 서비스가 사용 가능하다.

2. **한국 핀테크 표준**: 대다수 한국 핀테크 기업(토스, 비바리퍼블리카, 여러 P2P 대출 기업, 로보어드바이저)이 AWS 서울에서 운영된다. 이는 (a) 한국 금융 규제당국과의 컴플라이언스 실적 검증, (b) AWS에 익숙한 기존 DevOps 인재 풀, (c) 풍부한 한국어 문서와 커뮤니티 지원을 의미한다.

3. **운영 부담을 줄이는 관리형 서비스**: RDS (PostgreSQL), ElastiCache (Redis), ECS/EKS (컨테이너), CloudFront (CDN), Route 53 (DNS), Certificate Manager (SSL), Secrets Manager — 모두 서울에서 한국어 콘솔 지원과 함께 사용 가능하다.

4. **비용 최적화 경로**: 비핵심 배치 워크로드(예: 과거 데이터 처리)를 위한 Reserved Instances, Savings Plans, Spot Instances. AWS Activate 스타트업 크레딧이 자금 여유(runway)를 제공한다.

**왜 NCP가 아닌가(현지 이점에도 불구하고):**
NCP의 한국 컴플라이언스는 근소하게 더 우수하지만, 서비스 범위 격차가 크다. 관리형 서비스가 적을수록 운영 부담이 늘어난다. 작은 커뮤니티는 트러블슈팅이 더 어렵다는 것을 의미한다. 스타트업에 있어서는 AWS의 생태계 이점이 NCP의 현지성 이점을 능가한다.

### 5.3 컨테이너화 및 배포

**권고: Docker + ECS Fargate (초기), 필요 시 EKS로 마이그레이션 [신뢰도: High]**

| 단계 | 인프라 | 근거 |
|------|--------|------|
| **MVP/초기** | Docker + ECS Fargate | 서버리스 컨테이너 — 클러스터 관리 없음, 사용량 기반 과금, 최단 시간 내 프로덕션. 엔지니어 5명 미만 팀에 이상적. |
| **성장** | ECS Fargate + 오토스케일링 | 오토스케일링 정책 추가, web/worker/WebSocket 서비스별로 분리된 태스크 정의 |
| **규모** | EKS (Kubernetes) | 복잡도가 정당화될 때 — 다수 팀, 서비스 메시 필요, 고급 배포 전략 |

**왜 처음부터 Kubernetes가 아닌가:**
Kubernetes는 상당한 운영 복잡도를 더한다. 시장 적합성 이전의 제품에는 ECS Fargate가 Kubernetes 학습 곡선 없이 컨테이너화의 이점(재현 가능한 빌드, 환경 동등성)을 제공한다. 팀은 클러스터 관리 대신 제품 개발에 집중할 수 있다.

**왜 순수 서버리스(Lambda)가 아닌가:**
Lambda의 콜드 스타트 지연은 실시간 주식 데이터를 위한 WebSocket 연결과 호환되지 않는다. 포트폴리오 대시보드 API 호출은 영속적 데이터베이스 연결을 갖춘 웜 컨테이너에서 이점을 얻는다. Lambda는 보조 기능(예약된 데이터 수집, 세금 계산 배치 작업, 알림)에는 적합하지만 핵심 API에는 부적합하다.

### 5.4 CI/CD

**권고: GitHub Actions [신뢰도: High]**

| 기준 | GitHub Actions | GitLab CI |
|------|---------------|-----------|
| **통합** | 네이티브 GitHub 통합 — 코드가 GitHub에 있으면 CI/CD 설정 불필요 | GitLab 또는 미러링 필요 |
| **마켓플레이스** | 최대 규모의 액션 마켓플레이스 — AWS, Docker, 테스트를 위한 사전 제작 액션 | 양호한 템플릿이 있으나 생태계 규모는 작음 |
| **한국 개발자 친숙도** | 높음 — GitHub은 한국에서 지배적인 코드 호스팅 | 낮음 — GitLab은 엔터프라이즈/자체 호스팅에서 더 사용 |
| **비용** | 공개 리포 월 2,000분 무료; GitHub Pro는 월 2,000분 | 월 400분 무료 |
| **Self-hosted Runners** | 지원 — 자체 인프라에서 실행 가능 | 지원 |

### 5.5 모니터링

**권고: Grafana + Prometheus (자체 호스팅) + 기반으로서의 CloudWatch [신뢰도: Medium-High]**

| 기준 | Grafana + Prometheus | Datadog |
|------|---------------------|---------|
| **비용** | 무료(오픈소스 자체 호스팅) | 호스트당 월 $15-23 — 빠르게 비싸질 수 있음 |
| **커스터마이징** | 무제한 — 금융 지표용 맞춤 대시보드 | 양호하나 Datadog UI 범위에 제한 |
| **한국 커뮤니티** | 성장 중 — 한국 Grafana/Prometheus 사용자 그룹 존재 | 한국 특화 커뮤니티 제한적 |
| **설정 복잡도** | 높음 — 호스팅 및 구성 필요 | 낮음 — SaaS, 빠른 설정 |
| **금융 대시보드 니즈** | 최상 — 가격 피드, API 지연, 포트폴리오 계산 시간용 맞춤 패널 | 양호하나 유연성은 낮음 |

**실용적 접근법**: 기본 모니터링을 위해 AWS CloudWatch(설정 불필요, AWS 서비스에 포함)로 시작. 팀이 맞춤 금융 대시보드(예: 시장 데이터 API 지연 모니터링, WebSocket 연결 상태, 가격 피드 지연 경보)가 필요할 때 Grafana + Prometheus 추가. 팀이 SaaS 단순성을 강하게 선호하고 예산이 허용하지 않는 한 Datadog은 보류.

---

## 6. 주요 라이브러리 및 도구

### 6.1 차팅 라이브러리

| 기준 | TradingView Lightweight Charts | Recharts | D3.js |
|------|-------------------------------|----------|-------|
| **번들 크기** | ~45 KB (최소) | ~200 KB | ~100 KB (코어) |
| **금융 차트 유형** | 캔들스틱, 라인, 영역, 히스토그램, 베이스라인 — 금융 전용 설계 | 라인, 막대, 영역, 파이 — 범용; 네이티브 캔들스틱 없음 | 상상 가능한 모든 것 — 단 수동 구현 |
| **렌더링** | WebGL (대규모 데이터셋에서 가장 빠름) | SVG (데이터 포인트가 많으면 느려짐) | SVG 또는 Canvas (수동 선택) |
| **학습 곡선** | 금융 차트의 경우 낮음 | 표준 차트의 경우 낮음 | 매우 높음 — 데이터 바인딩, 셀렉션, 스케일 이해 필요 |
| **상호작용성** | 내장 크로스헤어, 툴팁, 시간축, 가격축 | 내장 툴팁, 반응형 | 완전 맞춤 — 모든 것을 처음부터 구축 |
| **실시간 업데이트** | 스트리밍 데이터 설계 — 효율적인 증분 업데이트 | 스트리밍 미최적화 — 차트 전체 재렌더링 | 수동 최적화 필요 |
| **React 통합** | 공식 React 래퍼 사용 가능 | 네이티브 React 컴포넌트 | React/D3 브리지의 주의 깊은 설계 필요 |

**권고: TradingView Lightweight Charts [신뢰도: High]**

정확히 우리의 사용 사례를 위해 설계됨: 실시간 업데이트를 동반한 금융 시계열 시각화. WebGL 렌더링을 갖춘 45 KB에서 수천 개의 캔들스틱을 매끄럽게 처리한다. 무료 오픈소스 Apache 2.0 라이선스는 상업적 제약이 없다. 비금융 차트(배분 파이 차트, 섹터 노출 막대 차트)는 Recharts를 보완으로 사용한다.

### 6.2 인증

| 기준 | NextAuth.js (Auth.js) | Passport.js | 커스텀 JWT |
|------|----------------------|-------------|------------|
| **설정 속도** | 최고 속도 — Next.js 전용 설계 | 보통 — Express 미들웨어 설정 필요 | 가장 느림 — 모든 것을 처음부터 |
| **OAuth 제공사** | 50개 이상 내장(한국에 필수인 Google, Kakao, Naver 포함) | 500개 이상 전략 사용 가능 | 제공사별 수동 구현 |
| **한국 OAuth(Kakao, Naver)** | 지원 — Kakao/Naver 로그인을 위한 커뮤니티 제공자 | 사용 가능한 전략 | 수동 통합 |
| **세션 관리** | JWT 또는 데이터베이스 세션 — 구성 가능 | 세션 저장소 구성 필요 | 수동 구현 |
| **보안** | 실전 검증, 커뮤니티 감사 | 성숙하고 잘 이해됨 | 최고 리스크 — 보안을 올바르게 구현하기 어려움 |

**권고: NextAuth.js (Auth.js) v5 [신뢰도: High]**

한국 시장에 필수적임: 카카오 로그인(Kakao Login)과 네이버 로그인(Naver Login)은 필수 OAuth 제공사 — 한국 사용자는 Google과 함께 이 옵션을 기대한다. NextAuth.js는 커뮤니티 제공자를 통해 양쪽을 모두 지원한다. 데이터베이스 어댑터 패턴은 Prisma + PostgreSQL과 깔끔하게 통합된다.

### 6.3 상태 관리

| 기준 | Zustand | Redux Toolkit (RTK) | Jotai |
|------|---------|---------------------|-------|
| **번들 크기** | ~1 KB | ~11 KB | ~3 KB |
| **보일러플레이트** | 최소 — 단순한 스토어 생성 | 보통 — 슬라이스, 리듀서, 액션 | 최소 — 원자적 상태 모델 |
| **학습 곡선** | 낮음 | 보통 — Redux 개념(액션, 리듀서, 미들웨어) | 낮음 |
| **DevTools** | 기본(Redux DevTools 호환) | 최상 — 타임 트래블이 있는 Redux DevTools | 성장 중 |
| **실시간 데이터 패턴** | 양호 — 단순 구독 모델 | 최상 — 데이터 페칭 + 캐싱 + 폴링을 위한 RTK Query | 양호 — 아톰 기반 구독 |
| **서버 상태 통합** | TanStack Query와 함께 사용 | RTK Query 내장 | TanStack Query와 함께 사용 |
| **한국어 튜토리얼 가용성** | 성장 중 | 가장 방대함 — 한국어 Redux/RTK 자료 풍부 | 제한적 |

**권고: Zustand + TanStack Query [신뢰도: High]**

클라이언트 상태(UI 상태, 사용자 설정, 활성 필터)에는 Zustand — 단순성 덕에 보일러플레이트와 버그가 적다. 서버 상태(포트폴리오 데이터, 시장 데이터, 사용자 설정)에는 TanStack Query(React Query) — 캐싱, 백그라운드 리페칭, 낙관적 업데이트를 기본 제공한다. 이 조합은 이제 React 생태계에서 지배적 패턴이 되어 대부분의 사용 사례에서 Redux를 대체한다. RTK가 잘못된 것은 아니지만, 본 애플리케이션의 상태 관리 요구에 불필요한 복잡도를 더한다.

### 6.4 테스트

**권고: Vitest + React Testing Library + Playwright [신뢰도: High]**

| 계층 | 도구 | 용도 |
|------|------|------|
| **유닛 테스트** | Vitest | 함수 수준 테스트 — 세금 계산, 포트폴리오 수학, 데이터 변환. 네이티브 ESM 지원 및 Vite 호환성을 위해 Jest보다 Vitest 선택. |
| **컴포넌트 테스트** | React Testing Library | UI 컴포넌트 테스트 — 포트폴리오 대시보드, 차트 컴포넌트, 폼 검증 |
| **통합 테스트** | Vitest + Supertest | API 엔드포인트 테스트 — NestJS 컨트롤러/서비스 통합 |
| **E2E 테스트** | Playwright | 전체 사용자 플로우 테스트 — 포트폴리오 생성, 보유 종목 추가, 분석 조회. 더 나은 다중 브라우저 지원과 안정성을 위해 Cypress보다 Playwright 선택. |

### 6.5 추가 필수 라이브러리

| 범주 | 라이브러리 | 용도 | 신뢰도 |
|------|-----------|------|--------|
| **ORM** | Prisma | 타입 안전 데이터베이스 접근, 마이그레이션 관리, 스키마 우선 설계 | High |
| **검증** | Zod | 런타임 스키마 검증, TypeScript를 통한 프론트엔드-백엔드 공유 | High |
| **날짜/시간** | date-fns + date-fns-tz | KRX 세션 시간(KST)과 글로벌 시장 시간에 필수적인 시간대 처리 | High |
| **소수점 산술** | decimal.js | 정확한 금융 계산 — 모든 화폐 값은 float이 아닌 Decimal 사용 필수 | High |
| **API 클라이언트** | Axios | 증권사 API 통합을 위한 HTTP 클라이언트 — 인증 토큰 관리용 인터셉터 | High |
| **WebSocket 클라이언트** | Socket.IO Client | NestJS의 Socket.IO 서버와 일치 — 폴백을 갖춘 신뢰성 있는 WebSocket | High |
| **i18n** | next-intl | 한국어/영어 국제화 — 한국어 우선 출시 시에도 필수 | Medium |
| **폼 처리** | React Hook Form | 포트폴리오 입력, 거래 기록을 위한 고성능 폼 관리 | High |
| **UI 컴포넌트** | shadcn/ui + Tailwind CSS | 접근성 있고 커스터마이징 가능한 컴포넌트 라이브러리 — Ant Design/MUI의 벤더 종속 회피 | High |
| **CSV 파싱** | PapaParse | 증권사 명세서 업로드용 CSV 가져오기(수동 포트폴리오 입력에 필수) | High |

---

## 7. 아키텍처 패턴 권고

### 7.1 아키텍처: Modular Monolith [신뢰도: High]

| 패턴 | 본 프로젝트 적합성 | 근거 |
|------|-------------------|------|
| **Monolith** | 초기에는 적정하나 향후 확장 제한 | 시작은 단순하나 기능 증가에 따라 얽히게 됨 |
| **Modular Monolith** | 최적 | 명확한 모듈 경계를 갖춘 단일 배포 단위; 필요 시 후에 마이크로서비스로 모듈 추출 가능 |
| **Microservices** | 시기상조 | 이 규모에서는 상응하는 이점 없이 분산 시스템 복잡도(서비스 디스커버리, 분산 트레이싱, 최종 일관성)만 추가 |

**모듈 구조:**

```
src/
├── modules/
│   ├── auth/           # Authentication, authorization, user management
│   ├── portfolio/      # Portfolio CRUD, holdings management, transaction logging
│   ├── market-data/    # Stock price ingestion, caching, WebSocket distribution
│   ├── analytics/      # Performance calculation, risk metrics, portfolio health score
│   ├── tax/            # Korean tax calculation engine (증권거래세, 양도소득세, 배당소득세)
│   ├── etf/            # Korean ETF comparison, tracking error analysis
│   └── notification/   # Alerts, dividend reminders, tax deadlines
├── shared/
│   ├── database/       # Prisma client, migrations, seeds
│   ├── redis/          # Cache service, pub/sub
│   └── common/         # DTOs, decorators, interceptors, filters
└── infrastructure/
    ├── market-data-ingestion/  # Scheduled jobs for EOD data, corporate actions
    └── websocket-gateway/      # Real-time price distribution
```

**핵심 원칙**: 각 모듈은 자체 서비스 계층, 컨트롤러 계층, 리포지토리 계층을 갖는다. 모듈 간 통신은 잘 정의된 인터페이스(TypeScript 인터페이스)를 통해 이루어지며, 서로의 리포지토리에 직접 접근하지 않는다. 이는 경계를 강제하여 향후 마이크로서비스 추출을 수월하게 만든다.

### 7.2 실시간 업데이트 전략: WebSocket (Socket.IO) [신뢰도: High]

| 전략 | 지연 | 확장성 | 브라우저 지원 | 양방향 | 적합성 |
|------|------|--------|---------------|--------|--------|
| **WebSocket (Socket.IO)** | 최저(~ms) | 양호 — 스티키 세션 또는 Redis 어댑터 필요 | 보편적 | 예 | 실시간 주가에 최적 |
| **Server-Sent Events (SSE)** | 낮음(~ms) | 더 나음 — 무상태, 로드 밸런서와 동작 | 양호(IE 제외, 2026년에는 무관) | 아니오(서버→클라이언트 전용) | 단방향 가격 피드에 양호 |
| **폴링** | 높음(간격 의존) | 최상 — 무상태 | 보편적 | 해당 없음 | 저우선·드문 업데이트에만 |

**권고: NestJS Gateway를 통한 Socket.IO 기반 WebSocket**

- **실시간 주가**: WebSocket — 클라이언트가 티커를 구독, 서버가 Redis Pub/Sub에서 가격 업데이트를 푸시
- **포트폴리오 가치 업데이트**: WebSocket — 가격 변동 시 재계산 후 클라이언트에 푸시
- **알림**: SSE 또는 WebSocket — 가격 경보, 배당 알림, 세금 기한 리마인더
- **과거 데이터, 포트폴리오 설정**: TanStack Query 캐싱이 적용된 REST API

**왜 원시 WebSocket 대신 Socket.IO인가**: Socket.IO는 자동 재연결, 룸 기반 브로드캐스팅(특정 티커 구독), WebSocket 실패 시 롱폴링 폴백, 수평 확장을 위한 내장 Redis 어댑터를 제공한다. NestJS는 `@nestjs/platform-socket.io`를 통해 1급 Socket.IO 통합을 갖추고 있다.

### 7.3 시장 데이터 캐싱 전략

```
Layer 1: Browser Cache (TanStack Query)
├── Stale time: 5 seconds for real-time quotes
├── Stale time: 5 minutes for portfolio analytics
└── Stale time: 24 hours for historical data

Layer 2: Redis Cache (Server-Side)
├── Real-time quotes: TTL 5s during market hours, 60s after-hours
├── Daily OHLCV: TTL 24h (immutable once market closes)
├── ETF metadata: TTL 1h
├── FX rates: TTL 30s during trading, 5m after-hours
└── Portfolio calculations: TTL invalidated on transaction or significant price change

Layer 3: TimescaleDB (Persistent Storage)
├── Historical OHLCV: Permanent, compressed after 7 days
├── Portfolio snapshots: Daily snapshots, permanent
└── Transaction history: Permanent
```

**캐시 무효화 전략:**
- 시장 데이터 캐시 무효화는 시간 기반(TTL) — 주가는 자연스럽게 만료됨
- 포트폴리오 계산 캐시는 다음 시점에 무효화: (a) 새 거래 추가, (b) 유의미한 가격 변동(보유 주식 기준 1% 초과), (c) 수동 새로고침
- 서버 인스턴스 전반에 걸친 캐시 무효화 이벤트를 위해 Redis `PUBLISH`/`SUBSCRIBE` 사용

---

## 8. 전체 스택 요약

### 8.1 최종 기술 스택

| 계층 | 기술 | 버전 (2026) | 라이선스 | 신뢰도 |
|------|------|-------------|---------|--------|
| **언어** | TypeScript | 5.x | Apache-2.0 | High |
| **Frontend Framework** | Next.js (React) | 15.x | MIT | High |
| **Backend Framework** | NestJS | 11.x | MIT | High |
| **데이터베이스(관계형)** | PostgreSQL | 16/17 | PostgreSQL License | High |
| **데이터베이스(시계열)** | TimescaleDB | 2.26+ | Apache-2.0 (Community) | High |
| **캐시/Pub-Sub** | Redis | 7.x | BSD-3 | High |
| **ORM** | Prisma | 6.x | Apache-2.0 | High |
| **차팅** | TradingView Lightweight Charts | 4.x | Apache-2.0 | High |
| **차팅(보조)** | Recharts | 2.x | MIT | High |
| **인증** | NextAuth.js (Auth.js) | 5.x | ISC | High |
| **상태(클라이언트)** | Zustand | 5.x | MIT | High |
| **상태(서버)** | TanStack Query | 5.x | MIT | High |
| **검증** | Zod | 3.x | MIT | High |
| **UI 컴포넌트** | shadcn/ui + Tailwind CSS | Latest | MIT | High |
| **테스트(유닛)** | Vitest | 3.x | MIT | High |
| **테스트(컴포넌트)** | React Testing Library | 16.x | MIT | High |
| **테스트(E2E)** | Playwright | 1.x | Apache-2.0 | High |
| **WebSocket** | Socket.IO (NestJS Gateway) | 4.x | MIT | High |
| **주식 데이터(1차)** | KIS Developers API | Current | Proprietary (무료) | Medium-High |
| **주식 데이터(2차)** | Kiwoom REST API | Current | Proprietary (무료) | Medium |
| **공시 데이터** | DART API | Current | Government (무료) | High |
| **클라우드** | AWS (서울 리전) | 해당 없음 | 해당 없음 | High |
| **컨테이너** | Docker + ECS Fargate | Latest | Apache-2.0 (Docker) | High |
| **CI/CD** | GitHub Actions | 해당 없음 | 해당 없음 | High |
| **모니터링** | CloudWatch + Grafana/Prometheus | Latest | Apache-2.0 (Grafana) | Medium-High |
| **아키텍처** | Modular Monolith | 해당 없음 | 해당 없음 | High |

### 8.2 리스크 레지스터

| 리스크 | 심각도 | 발생 가능성 | 완화책 |
|--------|--------|-------------|--------|
| **증권사 API 데이터 재배포 제한** | High | Medium | 출시 전 KIS/Kiwoom 법무팀과 이용 약관 검증; 각 사용자가 자신의 API 키로 조회하는 사용자 인증 기반 데이터로 설계 |
| **규모 확장 시 한국 주식 데이터 요청 제한** | High | Medium | 공격적 캐싱 구현; 사용자 1만 명 이상에서 KRX 직접 데이터 라이선싱 고려; 요청 풀링 후 WebSocket으로 브로드캐스트 |
| **TimescaleDB 확장 호환성** | Medium | Low | TimescaleDB는 AWS RDS/Aurora에서 잘 지원됨; 배포 구성 조기 테스트 |
| **Next.js App Router 복잡도** | Medium | Medium | 팀 교육에 투자; Server vs Client Components에 대한 명확한 패턴 확립; 초기부터 관례 문서화 |
| **금융 계산에서의 JavaScript 부동소수점** | High | Low (완화 시) | 모든 화폐 계산에 decimal.js를 ESLint 커스텀 룰로 강제; 코드 리뷰 규율 |
| **높은 동시 연결 하에서의 WebSocket 확장** | Medium | Medium | Socket.IO용 Redis 어댑터가 수평 확장 가능; 시뮬레이션 시장 데이터로 조기 부하 테스트 |
| **한국 OAuth 제공사 변경(Kakao, Naver)** | Low | Low | NextAuth.js가 제공사 세부 사항 추상화; 커뮤니티가 제공자 업데이트 유지 |
| **비증권 포트폴리오 도구에 대한 규제 요건** | Medium | Medium | 한국 핀테크 법률 자문 조기 확보; 기능 범위에 따라 금융위원회(FSC) 등록이 필요할 수 있음 |

---

## 9. pACS 자체 평가

**점수: 80/100**

| 기준 | 점수 | 근거 |
|------|------|------|
| **완전성** | 85 | 할당된 7개 조사 범주를 모두 상세히 다룸. 모든 결정에 비교표 제공. 최종 스택을 버전과 라이선스와 함께 완전히 명세. 리스크 레지스터 포함. |
| **정확성** | 78 | 기술 비교는 웹 조사로 확인된 2026년 현재 생태계 상태에 기반. 한국 시장 특성(개발자 풀, 증권사 API, 클라우드 제공사)은 실제 시장 상황을 반영. 번들 크기, 성능 특성, 가격은 현재 출처와 대조하여 검증. 일부 한국 API의 요청 제한 세부 사항은 공개 문서화되지 않음 — 불확실성으로 표기. |
| **깊이** | 82 | 각 범주가 다기준 비교 매트릭스, 근거 있는 권고, 명시적 리스크 요인을 포함. 스키마 설계 접근법 제시. TTL 값을 포함한 캐싱 전략 명세. 아키텍처 패턴에 모듈 구조 포함. |
| **실행 가능성** | 80 | 본 보고서에서 직접 스택을 구현 가능. 모듈 구조, 데이터베이스 스키마 접근법, 캐싱 계층, 데이터 플로우 아키텍처가 개발팀이 바로 작업을 시작할 수 있는 수준으로 명세됨. 보고서가 P-1(아키텍처 계획)과 P-2(구현 로드맵)로 연결됨. |
| **지적 정직성** | 78 | 모든 권고에 신뢰도 수준 표기. "프로덕션에서 검증됨"(PostgreSQL, Redis, React/Next.js)과 "검증되었으나 맥락 의존적"(KIS API 데이터 재배포 조건) 구분. 알려진 미지 사항 명시: 증권사 API 이용 약관, 규모 확장 시 요청 제한, FSC 규제 요건. 점수가 제한되는 영역: 직접 벤치마킹을 수행하지 않음; 비교는 공개된 벤치마크와 문서화된 사양에 의존. |

**추가 조사로 점수 향상이 가능한 영역:**
- KIS vs Kiwoom API의 지연 및 신뢰성에 대한 직접 성능 벤치마킹 (+3-5점)
- 데이터 재배포 권리에 관한 증권사 API 이용 약관의 법률 검토 (+3-5점)
- 기술별 채용 실현 가능성을 확인하기 위한 한국 개발자 시장 급여 조사 (+2-3점)
- AWS 서울 리전에서의 PoC 배포 비용 산정 (+2-3점)
- 한국 주식 OHLCV 데이터를 사용한 TimescaleDB 압축 비율 직접 테스트 (+1-2점)

---

*research-lead 에이전트(Agent)가 워크플로우 wf-portfolio-001, 단계 R-2를 위해 생성한 보고서.*
*본 보고서는 한국어 번역본이다. 영어 원본: `output-research-R2-en.md`*
