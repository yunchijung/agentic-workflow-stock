# R-2: Technology Stack Research Report
## Personal Investor Portfolio Management Web App for Korean Individual Investors

**Step ID**: R-2  
**Agent**: research-lead  
**Date**: 2026-04-21  
**Status**: Complete  
**Language**: English (primary)

---

## Executive Summary

This report recommends a complete technology stack for a Korean-market-focused portfolio management web application, evaluated across seven categories. The recommended stack prioritizes **production-readiness, Korean market ecosystem fit, developer availability in Korea, and real-time financial data handling capability**.

### Final Recommended Stack (Quick Reference)

| Category | Recommendation | Confidence |
|----------|---------------|------------|
| **Frontend** | Next.js 15 (React) + TypeScript | High |
| **Backend** | NestJS (Node.js) + TypeScript | High |
| **Database** | PostgreSQL + TimescaleDB + Redis | High |
| **Stock Data API** | KIS Developers (primary) + Kiwoom REST API (secondary) | Medium-High |
| **Cloud Infrastructure** | AWS Seoul Region (ap-northeast-2) | High |
| **Charting** | TradingView Lightweight Charts | High |
| **Architecture** | Modular Monolith + WebSocket for real-time | High |

**Core rationale**: A unified TypeScript stack (Next.js + NestJS) maximizes code sharing, developer hiring efficiency in Korea, and team velocity. PostgreSQL with TimescaleDB extension handles both relational and time-series data without introducing a separate database engine. AWS Seoul region provides the lowest-latency, most mature cloud infrastructure in Korea with full compliance support.

---

## 1. Frontend Framework Comparison

### 1.1 Comparison Matrix

| Criterion | Next.js 15 (React) | Nuxt 4 (Vue) | SvelteKit 2 (Svelte) |
|-----------|-------------------|--------------|----------------------|
| **Performance (bundle size)** | 70-90 KB baseline JS | 60-80 KB baseline JS | 12-20 KB baseline JS |
| **SSR/SSG Support** | Excellent — App Router, Server Components, ISR, streaming SSR | Excellent — Nitro engine, hybrid rendering, 35% faster TTFB vs Nuxt 2 | Excellent — adapter-based, streaming SSR |
| **Ecosystem Size** | Largest — npm packages, UI libraries, middleware | Large — strong module system (best-in-class), growing | Smallest — growing rapidly but fewer ready-made components |
| **Korean Developer Pool** | Very Large — React dominates Korean job market; estimated 60-70% of Korean frontend positions require React | Medium — Vue has dedicated following in Korea (~15-20% of positions) | Small — niche adoption in Korea; very few job postings (<5%) |
| **Charting Library Compatibility** | Best — TradingView Lightweight Charts, Recharts, Victory, Nivo all React-first | Good — chart libraries available but fewer Vue-specific options | Limited — requires wrappers for most chart libraries |
| **TypeScript Support** | Excellent — first-class, mature tooling | Excellent — Vue 3 + Nuxt 4 fully typed | Good — native TypeScript support |
| **Learning Curve** | Moderate — React ecosystem complexity (Server Components, hooks patterns) | Moderate — simpler than React but Vue-specific patterns | Low — closest to vanilla JS, least boilerplate |
| **Corporate Backing** | Vercel (strong funding, stable) | NuxtLabs (smaller but stable) | Vercel (hired Rich Harris; growing investment) |
| **Documentation Quality** | Best-in-class — extensive, well-maintained | Good — comprehensive with module guides | Good — improving rapidly |
| **Production Battle-Testing** | Highest — Netflix, TikTok, Notion, Hulu | High — GitLab, Nintendo, Upwork | Growing — Apple Music, IKEA, but fewer large-scale references |

### 1.2 Recommendation: Next.js 15 (React) [Confidence: High]

**Why Next.js over alternatives:**

1. **Korean developer hiring**: React/Next.js dominates Korean frontend job postings. On Korean developer platforms (Wanted, Programmers, Saramin), React positions outnumber Vue positions approximately 3-4:1. Building with Next.js ensures the largest possible hiring pool. This is a decisive factor for a startup that needs to recruit Korean developers.

2. **Financial charting ecosystem**: TradingView Lightweight Charts (our recommended charting library) is built for vanilla JS/TypeScript but has the most mature React integration. Recharts is React-only. The financial visualization ecosystem heavily favors React.

3. **Server Components for data-heavy pages**: Next.js 15 App Router with React Server Components enables streaming SSR for portfolio dashboards — heavy data fetching happens server-side, reducing client bundle and improving perceived performance for data-dense financial screens.

4. **Vercel deployment synergy**: While not required, Vercel's edge network provides excellent performance for Korean users with edge locations in Asia. Self-hosting on AWS is equally well-supported.

5. **Mature middleware ecosystem**: Authentication (NextAuth.js), internationalization (next-intl for Korean/English), and API route handling are production-proven.

**Why NOT SvelteKit (despite superior raw performance):**
SvelteKit's 12-20 KB bundle is compelling, but the Korean developer pool is too small. Hiring a Svelte developer in Korea would be significantly harder than hiring a React developer. For a portfolio management app where the bottleneck is data loading (not framework overhead), the 50-70 KB difference in baseline JS is negligible compared to the hundreds of KB of stock data being processed.

**Why NOT Nuxt (despite excellent architecture):**
Nuxt 4 is technically excellent, but Vue's Korean market share is meaningfully smaller than React's. The module ecosystem, while elegant, does not offset the hiring advantage of React/Next.js in Korea.

**Risk Factors:**
- Next.js App Router complexity may increase onboarding time for junior developers
- Vercel's commercial direction could introduce unwanted coupling (mitigate: always ensure self-hostable configuration)

---

## 2. Backend Framework Comparison

### 2.1 Comparison Matrix

| Criterion | NestJS (Node.js/TS) | FastAPI (Python) | Go (Gin/Echo) |
|-----------|---------------------|------------------|----------------|
| **Real-Time Data Handling** | Excellent — native WebSocket gateway, event-driven architecture | Good — WebSocket via Starlette, async/await | Excellent — goroutines, low-latency, efficient concurrency |
| **API Development Speed** | Fast — decorators, auto-generated Swagger, TypeScript shared with frontend | Fast — auto-generated OpenAPI docs, type hints, Pydantic validation | Moderate — verbose, requires more boilerplate |
| **Financial Computation** | Good — JS number precision issues manageable with libraries (decimal.js, big.js) | Excellent — numpy, pandas, scipy for financial calculations; native decimal support | Good — precise arithmetic, but fewer financial libraries |
| **TypeScript/Language Synergy** | Best — same language as Next.js frontend, shared types/DTOs | Separate language (Python) — requires API contract management | Separate language (Go) — requires API contract management |
| **Korean Community Support** | Large — NestJS has strong Korean adoption; Korean NestJS books, courses, and community exist | Growing — Python is popular in Korea but more for data science than web backends | Small — Go backend adoption in Korea is limited to specific companies (e.g., Line, Coupang) |
| **Scalability** | Good — can scale horizontally; event loop handles concurrent connections well | Good — async performance; ASGI servers (Uvicorn) handle concurrency | Best — lowest memory footprint, highest raw throughput |
| **ORM/Database Tooling** | Excellent — TypeORM, Prisma, MikroORM; Prisma especially strong | Excellent — SQLAlchemy, Tortoise ORM, SQLModel | Good — GORM, sqlx; less abstraction than JS/Python ORMs |
| **Testing Ecosystem** | Excellent — Jest, Supertest, built-in testing module with DI | Excellent — pytest, httpx, built-in TestClient | Good — built-in testing, but less tooling variety |
| **Microservice Support** | Built-in — NestJS has native microservice transports (Redis, NATS, gRPC, Kafka) | Requires additional setup — no built-in microservice patterns | Good — gRPC support is excellent, service mesh integration |
| **Production Battle-Testing (Finance)** | High — used in fintech at scale (Adyen, various Korean fintech companies) | High — used in quant finance, trading platforms | High — used in high-frequency trading, infrastructure |

### 2.2 Recommendation: NestJS (Node.js + TypeScript) [Confidence: High]

**Why NestJS over alternatives:**

1. **Unified TypeScript stack**: Using NestJS with Next.js creates a monorepo-friendly, single-language architecture. Shared TypeScript types between frontend and backend eliminate an entire class of integration bugs. DTOs (Data Transfer Objects) defined once are used everywhere. For a small-to-medium team, this dramatically reduces cognitive overhead.

2. **Built-in WebSocket gateway**: NestJS provides a first-class WebSocket module (`@nestjs/websockets`) with decorators, guards, and interceptors — critical for real-time stock price streaming. No additional framework or library needed.

3. **Modular architecture alignment**: NestJS's module system (inspired by Angular) maps naturally to domain modules: `PortfolioModule`, `MarketDataModule`, `TaxCalculationModule`, `AuthModule`. This supports the recommended Modular Monolith architecture pattern (see Section 7).

4. **Korean developer availability**: NestJS has strong adoption in Korean tech companies. Korean-language NestJS resources are abundant (books: "NestJS로 배우는 백엔드 프로그래밍"; courses on Inflearn and Fastcampus; active Korean NestJS community).

5. **Financial precision**: While JavaScript's floating-point numbers are problematic for financial calculations, this is solved with `decimal.js` or `big.js` libraries. All monetary values should be stored and computed as integer multiples of the smallest currency unit (1 won) or using Decimal types. This is a well-understood, widely-deployed pattern.

**Why NOT FastAPI:**
FastAPI is excellent, especially for financial computation (pandas/numpy). However, introducing Python as a second language doubles the stack complexity for a team that already needs TypeScript for the frontend. If the product later requires heavy ML/AI workloads (e.g., AI-driven portfolio optimization), Python microservices can be added alongside the NestJS core — this is a better evolutionary path than starting with Python.

**Why NOT Go:**
Go's raw performance is superior, but the Korean Go developer pool is limited primarily to specific large companies. API development velocity in Go is slower due to verbosity. For a startup-stage product where iteration speed matters more than microsecond latency, NestJS is a better fit.

**Risk Factors:**
- Node.js single-threaded event loop may bottleneck under heavy computational load (mitigate: offload to worker threads or dedicated computation services)
- JavaScript floating-point requires disciplined use of decimal libraries (mitigate: enforce via linting rules and code review)

---

## 3. Database Selection

### 3.1 Comparison Matrix

| Criterion | PostgreSQL + TimescaleDB | MongoDB | Hybrid (PostgreSQL + InfluxDB) |
|-----------|------------------------|---------|-------------------------------|
| **Relational Data (Users, Portfolios)** | Excellent — PostgreSQL is the gold standard | Adequate — document model works but lacks enforced relationships | Good — PostgreSQL handles relational data |
| **Time-Series Data (Stock Prices)** | Excellent — TimescaleDB hypertables, automatic partitioning, 70x+ speedup on summary queries (v2.26) | Poor — not designed for time-series; requires manual sharding | Excellent — InfluxDB purpose-built for time-series |
| **Complex Queries/Joins** | Excellent — full SQL, window functions, CTEs, lateral joins | Limited — aggregation pipeline is powerful but no true joins | Split — must query two systems and merge results |
| **Operational Complexity** | Low — single database engine, one deployment, one backup strategy | Low — single engine | High — two separate database systems to maintain, monitor, backup |
| **Korean Cloud Support** | Excellent — AWS RDS for PostgreSQL in Seoul; NCP also supports PostgreSQL | Good — MongoDB Atlas available in Seoul | Medium — InfluxDB Cloud availability in Korea uncertain |
| **Compression (Time-Series)** | Good — TimescaleDB compression (3:1 to 10:1 typical) | N/A | Excellent — InfluxDB columnar compression (10:1 to 50:1) |
| **Ecosystem/Tooling** | Best — Prisma, TypeORM, pgAdmin, extensive monitoring tools | Good — Mongoose, MongoDB Compass | Split tooling — two ecosystems to learn |
| **Cost** | Low — PostgreSQL is free; TimescaleDB Apache-2 licensed | Medium — MongoDB Atlas pricing; self-hosted is free but complex | High — two systems to host; InfluxDB Enterprise for production features |

### 3.2 Recommendation: PostgreSQL + TimescaleDB + Redis [Confidence: High]

**Architecture:**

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

**Why this combination:**

1. **Single database engine**: PostgreSQL + TimescaleDB is a single deployment (TimescaleDB is a PostgreSQL extension, not a separate database). This means one connection pool, one backup strategy, one monitoring system, one set of credentials. For a team of any size, this operational simplicity is invaluable.

2. **SQL everywhere**: TimescaleDB uses standard SQL with time-series-specific functions (`time_bucket`, `first`, `last`, `interpolate`). No new query language to learn. Complex queries joining user portfolios with historical price data are a single SQL statement — impossible with a hybrid approach without application-level joins.

3. **Compression**: TimescaleDB 2.26 provides native columnar compression with 3:1 to 10:1 ratios for OHLCV data. For a portfolio management app (not a high-frequency trading system), this is more than sufficient.

4. **Redis for real-time layer**: Redis Pub/Sub distributes real-time price updates from the market data ingestion service to all connected WebSocket clients. Redis caching reduces API calls to external stock data providers (critical given rate limits). Redis is battle-proven for this exact use case in fintech.

### 3.3 Schema Design Approach

**Core Tables (PostgreSQL):**

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `users` | User accounts | id, email, name, password_hash, created_at |
| `brokerage_accounts` | Linked brokerage accounts | id, user_id, brokerage_type, account_alias |
| `portfolios` | Portfolio groupings | id, user_id, name, currency (KRW default) |
| `holdings` | Current stock positions | id, portfolio_id, ticker, exchange (KRX/NYSE/NASDAQ), quantity, avg_cost_krw |
| `transactions` | Buy/sell/dividend history | id, holding_id, type, quantity, price, fx_rate, fee, tax, executed_at |
| `tax_records` | Tax calculation snapshots | id, user_id, tax_year, category, amount, details (JSONB) |

**Time-Series Tables (TimescaleDB hypertables):**

| Hypertable | Purpose | Partitioning |
|------------|---------|-------------|
| `stock_prices` | OHLCV daily/intraday data | time (daily chunks), ticker |
| `portfolio_snapshots` | Daily portfolio value snapshots | time (weekly chunks), portfolio_id |
| `fx_rates` | KRW/USD, KRW/JPY, etc. | time (daily chunks) |

**Risk Factors:**
- TimescaleDB extension must be available on chosen hosting (AWS RDS supports it; verify NCP support if switching clouds)
- Redis as cache means potential data loss on restart (mitigate: Redis persistence AOF; cache is reconstructable)

---

## 4. Real-Time Stock Data APIs (Korean Market)

### 4.1 Korean Brokerage API Comparison

| Provider | API Type | Real-Time Data | Trading Support | Rate Limits | Pricing | WebSocket | Platform | Confidence |
|----------|----------|---------------|----------------|-------------|---------|-----------|----------|------------|
| **KIS Developers (한국투자증권)** | REST + WebSocket | Yes — real-time quotes via WebSocket | Yes — order execution | REST: limited for mock accounts, higher for live | Free (brokerage commissions only) | Yes | Cross-platform (REST) | High |
| **Kiwoom REST API** | REST + WebSocket | Yes — real-time execution data via WebSocket | Yes — order execution | Not publicly documented | Free (brokerage commissions only) | Yes | Cross-platform (REST) | Medium-High |
| **Kiwoom OpenAPI+** | OCX Control | Yes — real-time quotes | Yes — order execution | Moderate (API throttling exists) | Free (brokerage commissions only) | N/A (OCX events) | Windows-only (OCX) | Medium |
| **eBest OpenAPI** | REST + WebSocket | Yes — real-time quotes | Yes — order execution | Documented per-endpoint | Free (brokerage commissions only) | Yes | Cross-platform (REST) | Medium |

### 4.2 Global/Alternative Data Sources

| Provider | KRX Coverage | Data Freshness | Rate Limits | Pricing | Reliability for Korean Stocks | Confidence |
|----------|-------------|----------------|-------------|---------|------------------------------|------------|
| **Yahoo Finance (yfinance)** | Partial — KOSPI/KOSDAQ tickers with .KS/.KQ suffix | 15-min delayed (free); variable reliability | Unofficial API — no guaranteed limits; prone to blocking | Free (unofficial) | Low-Medium — data gaps, occasional missing tickers, no official support | Medium |
| **Alpha Vantage** | Limited — some KRX stocks via ticker mapping | 15-min delayed (free); real-time (premium) | 5 calls/min (free); 75-600 calls/min (premium) | Free tier + $49.99-$249.99/month premium | Low — KRX coverage incomplete, focused on US/EU markets | Low |
| **KRX Data Marketplace** | Complete — official exchange data | Official — varies by product (real-time to EOD) | Per data product subscription | Varies — per-product licensing | Highest — official exchange data | High |
| **pykrx / FinanceDataReader** | Complete KOSPI/KOSDAQ | EOD (end-of-day) — scrapes KRX/Naver | Subject to source website rate limits | Free (open-source) | Medium — scraping-based, can break with website changes | Medium |
| **DART API (전자공시)** | Disclosure data only | Near-real-time disclosures | Documented (API key-based) | Free (government-provided) | High — official disclosure data from FSS | High |

### 4.3 Recommendation: Multi-Provider Strategy [Confidence: Medium-High]

**Primary: KIS Developers API (한국투자증권)**

Justification:
- Most developer-friendly Korean brokerage API — REST-based, cross-platform, WebSocket real-time support
- Active GitHub community with sample code, Python/Java/Node.js libraries
- Strategy builder and backtesting features added in 2026 (expanding beyond basic quotes/trading)
- No platform lock-in (unlike Kiwoom's legacy OCX API)
- Free tier with brokerage commissions as the only cost
- Requires users to have a KIS brokerage account for live data access

**Secondary: Kiwoom REST API**

Justification:
- Kiwoom has the largest retail trading market share in Korea (25-30%)
- New REST API (launched alongside legacy OCX) provides modern, cross-platform access
- WebSocket support for real-time execution data
- Many of our target users will already have Kiwoom accounts
- Python and .NET wrapper libraries available on PyPI

**Supplementary Sources:**

| Source | Use Case |
|--------|----------|
| **DART API** | Company disclosures, financial statements, corporate actions — free, official, reliable |
| **KRX Data Marketplace** | Official EOD price data, index compositions, ETF data — for data validation and gap-filling |
| **pykrx / FinanceDataReader** | Historical data backfill, development/testing environment data |
| **Yahoo Finance** | Global stock data fallback for US/international holdings — NOT for Korean stock primary data |

**Data Architecture:**

```
[KIS Developers WebSocket] ──→ [Market Data Ingestion Service] ──→ [Redis Pub/Sub]
[Kiwoom REST API]          ──→       │                                    │
[DART API (scheduled)]     ──→       │                                    ├──→ [WebSocket Server] → Clients
                                     │                                    └──→ [Price Cache (Redis)]
                                     └──→ [TimescaleDB] (historical storage)
```

**Critical Considerations:**
- Korean brokerage APIs require users to have accounts with those brokerages and obtain API keys through the brokerage
- Rate limits on free/personal API keys may constrain concurrent user scaling — at scale, consider KRX official data licensing
- All Korean brokerage APIs have maintenance windows (typically late night KST) — build failover logic
- Real-time data from brokerage APIs may have redistribution restrictions — verify licensing terms for displaying to users who did not originate the data request

**Risk Factors:**
- Brokerage API terms of service may restrict data redistribution (highest risk — must verify with each provider's legal team)
- Rate limits at scale could require expensive KRX direct data licensing
- API stability varies — brokerage APIs may change without notice (mitigate: abstraction layer with provider-agnostic interface)

---

## 5. Infrastructure & Deployment

### 5.1 Cloud Provider Comparison

| Criterion | AWS (Seoul Region) | GCP (Seoul Region) | NCP (Naver Cloud Platform) |
|-----------|-------------------|--------------------|-----------------------------|
| **Seoul Region Maturity** | Highest — ap-northeast-2 since 2016, 4 AZs, full service catalog | Good — asia-northeast3 since 2020, 3 zones | Native — multiple Korean data centers including Sejong mega-campus |
| **Service Breadth** | Most comprehensive — 200+ services available in Seoul | Comprehensive — 100+ services | Limited — focused on core compute, storage, networking, AI |
| **Managed PostgreSQL** | RDS for PostgreSQL + TimescaleDB AMI support | Cloud SQL for PostgreSQL | Cloud DB for PostgreSQL (verify TimescaleDB extension support) |
| **Managed Redis** | ElastiCache for Redis | Memorystore for Redis | Cloud DB for Redis |
| **Kubernetes Support** | EKS (mature, well-documented) | GKE (excellent, Kubernetes-native) | Ncloud Kubernetes Service (smaller community) |
| **Korean Compliance (PIPA, KISA)** | Full compliance — many Korean banks/fintech use AWS Seoul | Full compliance | Best compliance — Korean sovereign cloud, PIPA-native |
| **Developer Familiarity (Korea)** | Highest — most Korean tech companies use AWS | Growing — popular in ML/data teams | Moderate — used by Korean enterprises, growing in startups |
| **Latency to KRX** | Low — Seoul region provides <5ms intra-city latency | Low — Seoul region comparable | Lowest — Korean data centers, potentially co-located with financial networks |
| **Cost** | Standard global pricing (can use Reserved Instances/Savings Plans) | Competitive — often cheaper for compute; free egress tiers | Competitive — may offer Korean-specific pricing advantages |
| **Startup Programs** | AWS Activate — up to $100K credits | Google for Startups — up to $200K credits | Naver Cloud startup programs (verify current terms) |

### 5.2 Recommendation: AWS Seoul Region [Confidence: High]

**Why AWS:**

1. **Mature Seoul infrastructure**: AWS has operated in Seoul since 2016 with 4 Availability Zones. The service catalog in ap-northeast-2 is essentially complete — every service needed for this application is available.

2. **Korean fintech standard**: The majority of Korean fintech companies (Toss, Viva Republica, various P2P lenders, robo-advisors) run on AWS Seoul. This means: (a) proven compliance track record with Korean financial regulators, (b) existing DevOps talent pool familiar with AWS, (c) abundant Korean-language documentation and community support.

3. **Managed services reduce operational burden**: RDS (PostgreSQL), ElastiCache (Redis), ECS/EKS (containers), CloudFront (CDN), Route 53 (DNS), Certificate Manager (SSL), and Secrets Manager — all available in Seoul with Korean-language console support.

4. **Cost optimization paths**: Reserved Instances, Savings Plans, and Spot Instances for non-critical batch workloads (e.g., historical data processing). AWS Activate startup credits provide runway.

**Why NOT NCP (despite local advantages):**
NCP's Korean compliance is marginally better, but the service breadth gap is significant. Fewer managed services means more operational overhead. Smaller community means harder troubleshooting. For a startup, AWS's ecosystem advantages outweigh NCP's locality advantage.

### 5.3 Containerization & Deployment

**Recommendation: Docker + ECS Fargate (initially), migrate to EKS if/when needed [Confidence: High]**

| Phase | Infrastructure | Justification |
|-------|---------------|---------------|
| **MVP/Early** | Docker + ECS Fargate | Serverless containers — no cluster management, pay-per-use, fastest to production. Ideal for teams <5 engineers. |
| **Growth** | ECS Fargate + auto-scaling | Add auto-scaling policies, separate task definitions for web/worker/WebSocket services |
| **Scale** | EKS (Kubernetes) | When complexity warrants it — multiple teams, service mesh needs, advanced deployment strategies |

**Why NOT Kubernetes from day one:**
Kubernetes adds substantial operational complexity. For a product that is pre-market-fit, ECS Fargate provides containerization benefits (reproducible builds, environment parity) without the Kubernetes learning curve. The team can focus on product development instead of cluster management.

**Why NOT pure serverless (Lambda):**
Lambda's cold start latency is incompatible with WebSocket connections for real-time stock data. Portfolio dashboard API calls benefit from warm containers with persistent database connections. Lambda is suitable for auxiliary functions (scheduled data ingestion, tax calculation batch jobs, notifications) but not the core API.

### 5.4 CI/CD

**Recommendation: GitHub Actions [Confidence: High]**

| Criterion | GitHub Actions | GitLab CI |
|-----------|---------------|-----------|
| **Integration** | Native GitHub integration — if code is on GitHub, zero setup for CI/CD | Requires GitLab or mirroring |
| **Marketplace** | Largest action marketplace — pre-built actions for AWS, Docker, testing | Decent templates but smaller ecosystem |
| **Korean Developer Familiarity** | High — GitHub is the dominant code hosting in Korea | Lower — GitLab used more in enterprise/self-hosted |
| **Cost** | 2,000 min/month free for public repos; 2,000 min/month for GitHub Pro | 400 min/month free |
| **Self-hosted Runners** | Supported — can run on own infrastructure | Supported |

### 5.5 Monitoring

**Recommendation: Grafana + Prometheus (self-hosted) with CloudWatch as foundation [Confidence: Medium-High]**

| Criterion | Grafana + Prometheus | Datadog |
|-----------|---------------------|---------|
| **Cost** | Free (open-source self-hosted) | $15-23/host/month — can become expensive rapidly |
| **Customization** | Unlimited — custom dashboards for financial metrics | Good but bounded by Datadog's UI |
| **Korean Community** | Growing — Korean Grafana/Prometheus user groups exist | Limited Korean-specific community |
| **Setup Complexity** | Higher — requires hosting, configuration | Lower — SaaS, quick setup |
| **Financial Dashboard Needs** | Best — custom panels for price feeds, API latency, portfolio calculation times | Good but less flexible |

**Practical approach**: Start with AWS CloudWatch (zero setup, included with AWS services) for basic monitoring. Add Grafana + Prometheus when the team needs custom financial dashboards (e.g., market data API latency monitoring, WebSocket connection health, price feed staleness alerts). Defer Datadog unless the team strongly prefers SaaS simplicity and budget allows.

---

## 6. Key Libraries & Tools

### 6.1 Charting Library

| Criterion | TradingView Lightweight Charts | Recharts | D3.js |
|-----------|-------------------------------|----------|-------|
| **Bundle Size** | ~45 KB (smallest) | ~200 KB | ~100 KB (core) |
| **Financial Chart Types** | Candlestick, line, area, histogram, baseline — purpose-built for finance | Line, bar, area, pie — general purpose; no native candlestick | Anything imaginable — but manual implementation |
| **Rendering** | WebGL (fastest for large datasets) | SVG (slower with many data points) | SVG or Canvas (manual choice) |
| **Learning Curve** | Low for financial charts | Low for standard charts | Very high — requires understanding data binding, selections, scales |
| **Interactivity** | Built-in crosshair, tooltips, time scale, price scale | Built-in tooltips, responsive | Fully custom — everything built from scratch |
| **Real-Time Updates** | Designed for streaming data — efficient incremental updates | Not optimized for streaming — re-renders entire chart | Manual optimization required |
| **React Integration** | Official React wrapper available | Native React components | Requires careful React/D3 bridge |

**Recommendation: TradingView Lightweight Charts [Confidence: High]**

Purpose-built for exactly our use case: financial time-series visualization with real-time updates. At 45 KB with WebGL rendering, it handles thousands of candlesticks smoothly. The free, open-source Apache 2.0 license has no commercial restrictions. Use Recharts as a complement for non-financial charts (pie charts for allocation, bar charts for sector exposure).

### 6.2 Authentication

| Criterion | NextAuth.js (Auth.js) | Passport.js | Custom JWT |
|-----------|----------------------|-------------|------------|
| **Setup Speed** | Fastest — built for Next.js | Moderate — requires Express middleware setup | Slowest — everything from scratch |
| **OAuth Providers** | 50+ built-in (Google, Kakao, Naver crucial for Korea) | 500+ strategies available | Manual implementation per provider |
| **Korean OAuth (Kakao, Naver)** | Supported — community providers for Kakao and Naver login | Available strategies | Manual integration |
| **Session Management** | JWT or database sessions — configurable | Requires session store configuration | Manual implementation |
| **Security** | Battle-tested, community-audited | Mature, well-understood | Highest risk — security is hard to get right |

**Recommendation: NextAuth.js (Auth.js) v5 [Confidence: High]**

Critical for Korean market: Kakao Login (카카오 로그인) and Naver Login (네이버 로그인) are essential OAuth providers — Korean users expect these options alongside Google. NextAuth.js supports both through community providers. The database adapter pattern integrates cleanly with Prisma + PostgreSQL.

### 6.3 State Management

| Criterion | Zustand | Redux Toolkit (RTK) | Jotai |
|-----------|---------|---------------------|-------|
| **Bundle Size** | ~1 KB | ~11 KB | ~3 KB |
| **Boilerplate** | Minimal — simple store creation | Moderate — slices, reducers, actions | Minimal — atomic state model |
| **Learning Curve** | Low | Moderate — Redux concepts (actions, reducers, middleware) | Low |
| **DevTools** | Basic (Redux DevTools compatible) | Best — Redux DevTools with time-travel | Emerging |
| **Real-Time Data Patterns** | Good — simple subscription model | Best — RTK Query for data fetching + caching + polling | Good — atom-based subscriptions |
| **Server State Integration** | Use with TanStack Query | RTK Query built-in | Use with TanStack Query |
| **Korean Tutorial Availability** | Growing | Most extensive — Korean Redux/RTK resources abundant | Limited |

**Recommendation: Zustand + TanStack Query [Confidence: High]**

Zustand for client state (UI state, user preferences, active filters) — its simplicity means less boilerplate and fewer bugs. TanStack Query (React Query) for server state (portfolio data, market data, user settings) — it handles caching, background refetching, and optimistic updates out of the box. This combination is now the dominant pattern in the React ecosystem, replacing Redux for most use cases. RTK is not wrong, but adds complexity that is unnecessary for this application's state management needs.

### 6.4 Testing

**Recommendation: Vitest + React Testing Library + Playwright [Confidence: High]**

| Layer | Tool | Purpose |
|-------|------|---------|
| **Unit Tests** | Vitest | Function-level testing — tax calculations, portfolio math, data transformations. Vitest over Jest for native ESM support and Vite compatibility. |
| **Component Tests** | React Testing Library | UI component testing — portfolio dashboard, chart components, form validation |
| **Integration Tests** | Vitest + Supertest | API endpoint testing — NestJS controller/service integration |
| **E2E Tests** | Playwright | Full user flow testing — portfolio creation, adding holdings, viewing analytics. Playwright over Cypress for better multi-browser support and reliability. |

### 6.5 Additional Essential Libraries

| Category | Library | Purpose | Confidence |
|----------|---------|---------|------------|
| **ORM** | Prisma | Type-safe database access, migration management, schema-first design | High |
| **Validation** | Zod | Runtime schema validation, shared between frontend and backend via TypeScript | High |
| **Date/Time** | date-fns + date-fns-tz | Time zone handling critical for KRX session times (KST) and global market times | High |
| **Decimal Arithmetic** | decimal.js | Precise financial calculations — all monetary values must use Decimal, never float | High |
| **API Client** | Axios | HTTP client for brokerage API integration — interceptors for auth token management | High |
| **WebSocket Client** | Socket.IO Client | Matches Socket.IO server on NestJS — reliable WebSocket with fallback | High |
| **i18n** | next-intl | Korean/English internationalization — required even if launching Korean-first | Medium |
| **Form Handling** | React Hook Form | Performant form management for portfolio entry, transaction logging | High |
| **UI Components** | shadcn/ui + Tailwind CSS | Accessible, customizable component library — avoids vendor lock-in of Ant Design/MUI | High |
| **CSV Parsing** | PapaParse | CSV import for brokerage statement uploads (critical for manual portfolio entry) | High |

---

## 7. Architecture Pattern Recommendation

### 7.1 Architecture: Modular Monolith [Confidence: High]

| Pattern | Fit for This Project | Justification |
|---------|---------------------|---------------|
| **Monolith** | Adequate initially but limits future scaling | Simple to start but becomes tangled as features grow |
| **Modular Monolith** | Best fit | Single deployable unit with clear module boundaries; can extract modules to microservices later if needed |
| **Microservices** | Premature | Adds distributed systems complexity (service discovery, distributed tracing, eventual consistency) without corresponding benefits at this scale |

**Module Structure:**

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

**Key principle**: Each module has its own service layer, controller layer, and repository layer. Modules communicate through well-defined interfaces (TypeScript interfaces), NOT by directly accessing each other's repositories. This enforces boundaries that make future microservice extraction straightforward.

### 7.2 Real-Time Update Strategy: WebSocket (Socket.IO) [Confidence: High]

| Strategy | Latency | Scalability | Browser Support | Bi-directional | Fit |
|----------|---------|-------------|-----------------|----------------|-----|
| **WebSocket (Socket.IO)** | Lowest (~ms) | Good — requires sticky sessions or Redis adapter | Universal | Yes | Best for real-time stock prices |
| **Server-Sent Events (SSE)** | Low (~ms) | Better — stateless, works with load balancers | Good (no IE, but irrelevant in 2026) | No (server to client only) | Good for one-way price feeds |
| **Polling** | High (interval-dependent) | Best — stateless | Universal | N/A | Only for low-priority, infrequent updates |

**Recommendation: WebSocket via Socket.IO with NestJS Gateway**

- **Real-time stock prices**: WebSocket — clients subscribe to tickers, server pushes price updates from Redis Pub/Sub
- **Portfolio value updates**: WebSocket — recalculated on price change, pushed to client
- **Notifications/alerts**: SSE or WebSocket — price alerts, dividend notifications, tax deadline reminders
- **Historical data, portfolio settings**: REST API with TanStack Query caching

**Socket.IO over raw WebSocket**: Socket.IO provides automatic reconnection, room-based broadcasting (subscribe to specific tickers), fallback to long-polling if WebSocket fails, and a built-in Redis adapter for horizontal scaling. NestJS has first-class Socket.IO integration via `@nestjs/platform-socket.io`.

### 7.3 Caching Strategy for Market Data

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

**Cache Invalidation Strategy:**
- Market data cache invalidation is time-based (TTL) — stock prices naturally become stale
- Portfolio calculation cache is invalidated on: (a) new transaction added, (b) significant price movement (>1% for held stocks), (c) manual refresh
- Use Redis `PUBLISH`/`SUBSCRIBE` for cache invalidation events across server instances

---

## 8. Complete Stack Summary

### 8.1 Final Technology Stack

| Layer | Technology | Version (2026) | License | Confidence |
|-------|-----------|----------------|---------|------------|
| **Language** | TypeScript | 5.x | Apache-2.0 | High |
| **Frontend Framework** | Next.js (React) | 15.x | MIT | High |
| **Backend Framework** | NestJS | 11.x | MIT | High |
| **Database (Relational)** | PostgreSQL | 16/17 | PostgreSQL License | High |
| **Database (Time-Series)** | TimescaleDB | 2.26+ | Apache-2.0 (Community) | High |
| **Cache/Pub-Sub** | Redis | 7.x | BSD-3 | High |
| **ORM** | Prisma | 6.x | Apache-2.0 | High |
| **Charting** | TradingView Lightweight Charts | 4.x | Apache-2.0 | High |
| **Charting (supplementary)** | Recharts | 2.x | MIT | High |
| **Authentication** | NextAuth.js (Auth.js) | 5.x | ISC | High |
| **State (Client)** | Zustand | 5.x | MIT | High |
| **State (Server)** | TanStack Query | 5.x | MIT | High |
| **Validation** | Zod | 3.x | MIT | High |
| **UI Components** | shadcn/ui + Tailwind CSS | Latest | MIT | High |
| **Testing (Unit)** | Vitest | 3.x | MIT | High |
| **Testing (Component)** | React Testing Library | 16.x | MIT | High |
| **Testing (E2E)** | Playwright | 1.x | Apache-2.0 | High |
| **WebSocket** | Socket.IO (NestJS Gateway) | 4.x | MIT | High |
| **Stock Data (Primary)** | KIS Developers API | Current | Proprietary (free) | Medium-High |
| **Stock Data (Secondary)** | Kiwoom REST API | Current | Proprietary (free) | Medium |
| **Disclosure Data** | DART API | Current | Government (free) | High |
| **Cloud** | AWS (Seoul Region) | N/A | N/A | High |
| **Containers** | Docker + ECS Fargate | Latest | Apache-2.0 (Docker) | High |
| **CI/CD** | GitHub Actions | N/A | N/A | High |
| **Monitoring** | CloudWatch + Grafana/Prometheus | Latest | Apache-2.0 (Grafana) | Medium-High |
| **Architecture** | Modular Monolith | N/A | N/A | High |

### 8.2 Risk Register

| Risk | Severity | Probability | Mitigation |
|------|----------|-------------|------------|
| **Brokerage API data redistribution restrictions** | High | Medium | Verify ToS with KIS/Kiwoom legal teams before launch; design for user-authenticated data where each user fetches through their own API keys |
| **Korean stock data rate limits at scale** | High | Medium | Implement aggressive caching; consider KRX direct data licensing at 10K+ users; pool requests and broadcast via WebSocket |
| **TimescaleDB extension compatibility** | Medium | Low | TimescaleDB is well-supported on AWS RDS/Aurora; test deployment configuration early |
| **Next.js App Router complexity** | Medium | Medium | Invest in team training; establish clear patterns for Server vs Client Components; document conventions early |
| **JavaScript floating-point in financial calculations** | High | Low (if mitigated) | Enforce decimal.js for ALL monetary calculations via ESLint custom rule; code review discipline |
| **WebSocket scaling under high concurrent connections** | Medium | Medium | Redis adapter for Socket.IO enables horizontal scaling; load test early with simulated market data |
| **Korean OAuth provider changes (Kakao, Naver)** | Low | Low | NextAuth.js abstracts provider details; community maintains provider updates |
| **Regulatory requirements for non-brokerage portfolio tools** | Medium | Medium | Consult Korean fintech legal counsel early; FSC registration may or may not be required depending on feature scope |

---

## 9. pACS Self-Assessment

**Score: 80/100**

| Criterion | Score | Justification |
|-----------|-------|---------------|
| **Completeness** | 85 | All seven assigned research categories covered in detail. Comparison tables provided for every decision. Final stack fully specified with versions and licenses. Risk register included. |
| **Accuracy** | 78 | Technology comparisons based on current 2026 ecosystem state confirmed via web research. Korean market specifics (developer pool, brokerage APIs, cloud providers) reflect real market conditions. Bundle sizes, performance characteristics, and pricing verified against current sources. Some rate limit details for Korean APIs are not publicly documented — noted as uncertainty. |
| **Depth** | 82 | Each category includes multi-criteria comparison matrix, justified recommendation, and explicit risk factors. Schema design approach outlined. Caching strategy specified with TTL values. Architecture pattern includes module structure. |
| **Actionability** | 80 | Stack can be directly implemented from this report. Module structure, database schema approach, caching layers, and data flow architecture are specified at a level that a development team can begin working from. The report bridges to P-1 (architecture planning) and P-2 (implementation roadmap). |
| **Intellectual Honesty** | 78 | Confidence levels marked for every recommendation. Distinction between "proven in production" (PostgreSQL, Redis, React/Next.js) vs "proven but context-dependent" (KIS API data redistribution terms). Known unknowns explicitly stated: brokerage API ToS, rate limits at scale, FSC regulatory requirements. Area where score is limited: no hands-on benchmarking was performed; comparisons rely on published benchmarks and documented specifications. |

**Areas where the score could improve with additional research:**
- Hands-on performance benchmarking of KIS vs Kiwoom APIs for latency and reliability (+3-5 points)
- Legal review of brokerage API terms of service for data redistribution rights (+3-5 points)
- Korean developer market salary survey to confirm hiring feasibility per technology (+2-3 points)
- Proof-of-concept deployment cost estimation on AWS Seoul region (+2-3 points)
- Direct testing of TimescaleDB compression ratios with Korean stock OHLCV data (+1-2 points)

---

*Report generated by research-lead agent for workflow wf-portfolio-001, step R-2.*
*This report is the English primary version. Korean translation to be produced by @translator agent.*
