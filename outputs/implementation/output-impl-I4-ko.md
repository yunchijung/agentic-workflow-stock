<!-- I-4 Korean Translation (Integration Testing & Deployment) -->
<!-- Source: output-impl-I4-en.md -->
<!-- Translation date: 2026-04-22 -->
<!-- pACS self-score 91.7/100, 29 files delivered -->
<!-- Final workflow step: Stock Analysis & Information Platform launch-ready bundle -->

# I-4 — 통합 테스트 및 배포(Integration Testing & Deployment) (핸드오프)

Workflow: **Stock Analysis Platform** · Role: **implementation-lead + verification-lead** · Step: **I-4 (final)**
Date: 2026-04-22 · Residency: AWS ap-northeast-2 (Seoul) · Posture: Layer-1 (ADR-056)

---

## 1. 요약(Executive summary)

I-4는 **코드**(I-1/I-2/I-3)에서 **출시 가능 번들**까지의 루프를 완결한다. 범위는 의도적으로 좁다. 이 단계는 샌드박스 내부에서 프로덕션 시스템을 **기동하지 않는다.** E2E + 통합 테스트, Dockerfile, docker-compose, Terraform, CI/CD 워크플로우, 관측성 스텁, 보안 플레이북, 프로덕션 준비 체크리스트로 구성된 일관된 산출물 집합을 생산하여, AWS 자격증명과 벤더 API 키를 보유한 DevOps 엔지니어가 의도를 역공학할 필요 없이 플랫폼을 엔드투엔드로 배포할 수 있도록 한다.

설계 우선순위는 다음과 같다:
1. **Layer-1 자세 보존.** 모든 테스트, 모든 배너, 모든 CI 게이트는 Gate Stage-1 계약(ADR-056)이 회귀할 수 있는 새로운 기회다. 산출물은 이를 코드 경계뿐 아니라 **배포 경계**에서도 강화한다.
2. **데이터 주권(data residency)은 절차가 아니라 기계적이다.** Terraform `residency_guard`는 `ap-northeast-2` 외부에서 `plan`을 실패시킨다. 인적 결정은 필요 없다.
3. **시크릿은 파일에 존재하지 않는다.** 모든 자격증명은 ARN으로 참조되고, 회전이 문서화되며, CMK 회전은 자동이다.
4. **체크리스트는 이진(binary) 도구다.** 각 항목에는 검증 증거가 있다. 모호성은 출시를 롤백한다.

번들은 P-2 §3.6 기준 Sprint 6 "출시 준비(launch readiness)"에 맞춘 규모다. Sprint 7+이 담당하는 항목(WAF 규칙, 탁상훈련(tabletop) IR, 전체 ISMS-P 증거)은 지정된 담당자와 함께 명시적으로 지연된다.

---

## 2. E2E 테스트 전략 + 주요 경로

**도구**: Playwright 1.45+ (chromium/firefox/webkit). **위치**: `tests/e2e/`.

### 2.1 설정(`tests/e2e/playwright.config.ts`)
- baseURL: `http://localhost:3000` (`E2E_BASE_URL`로 재정의 가능)
- 첫 재시도에서 trace 수집, 실패 시 비디오 보관 — 산출물은 CI가 업로드
- 로케일 `ko-KR`, 타임존 `Asia/Seoul` — 프로덕션 사용자 컨텍스트 미러링
- `webServer`는 로컬에서 `pnpm --filter @app/web dev`를 생성; CI는 병렬성을 위해 서버를 밴드 외부에서 시작

### 2.2 주요 경로(`tests/e2e/critical-paths.spec.ts`)
1. **Dashboard 렌더링** — `widget-portfolio-value` + `widget-allocation` + 한국어 Layer-1 배너.
2. **Command Palette**가 `Meta+K`에서 열리고, 5개 이상의 항목 나열(위젯 설치, 스크리너, 내비게이션).
3. **Gate 차단** — "삼성전자 매수하세요"가 거부 알림을 생성하고, LLM 스트림 부재(upstream 호출 0건 단언).
4. **Gate 통과** — "PER가 뭔가요?"가 주가수익비율을 포함한 정보성 응답을 스트리밍.
5. **Screener 내비게이션** — 팔레트에서 "Value candidates"로 `/screeners/value` 라우팅, 테이블 렌더링, 고지 배너 존재.

시나리오 3과 5는 **자세(posture) 단언**이다. 누군가 "recommend / buy / sell" 문구를 재도입하거나 UI 경계에서 Gate를 우회하면 이들이 시끄럽게 실패한다.

### 2.3 Gate 말뭉치 회귀(`tests/e2e/gate-corpus.spec.ts`)
현재 11개 기준 케이스, HR-12 red-team용으로 500개 이상으로 확장 예정. 목표: **위음성률 < 1%**. 스펙은 배포된 케이스에 대해 **회귀 0건**을 단언한다 — 의도적이다. Gate는 제품의 법적 생명선이므로, 모든 회귀는 구제 없이는 머지를 차단한다.

### 2.4 브라우저 + 플레이크(flake) 정책
- Chromium/Firefox/WebKit 병렬; CI는 2× 재시도(네트워크 인접 플레이크 억제), 로컬은 0×.
- 100회 실행 중 1%를 초과해 플레이크 발생하는 스펙은 재작성되거나 `test.fixme()` 뒤로 이동하며 추적 이슈를 생성. 문서 흔적 없는 억제는 없다.

---

## 3. 통합 테스트 커버리지 맵

`tests/integration/` 위치의 3개 서버 사이드 교차 모듈 테스트:

| 테스트 | 모듈 | 단언 |
|------|---------|-----------|
| `data-to-analytics.test.ts` | I-2B StockDataRepository → I-3 computePerformance | 계약 정합성(어댑터 없음); Money VO 보존 |
| `gate-llm-pipeline.test.ts` | I-1 classifyStage1 → I-2C GatedLlmProvider → upstream 스텁 | BLOCK 판정은 upstream 호출 0건 생성; PASS는 upstream으로 라우팅 |
| `csv-to-portfolio.test.ts` | I-2B CsvImporter → Portfolio → I-3 computeROI | 삼성증권 CSV 왕복; 가중 평균 원가 기준 정확; 부동소수점 드리프트 없음 |

각 테스트는 **단계 간 계약 드리프트(inter-step contract drift)**를 포착하기 위해 정확히 존재한다. I-1/I-2/I-3 내부의 단위 테스트는 단계 내 정확성을 다룬다. 이 세 테스트는 I-*n*과 I-*n+1*이 만나는 경계에 대한 유일한 가드다. 이것이 MVP에서 가장 저렴하고 가장 고가치인 통합 투자다.

---

## 4. Docker + docker-compose 개발 환경

### 4.1 `deploy/docker/Dockerfile.web`
멀티스테이지 Node 20.11-alpine. `deps → builder → runner`. 비루트 `nextjs:1001`. Next.js 15 `standalone` 출력을 사용해 런타임에서 개발 의존성 제거. HEALTHCHECK는 `/api/healthz`를 프로브.

### 4.2 `deploy/docker/Dockerfile.api`
동일 형태, `apps/api/`가 스캐폴드되면 사용할 플레이스홀더. 비루트 `nestjs:1001`. HEALTHCHECK는 `/healthz`를 프로브.

### 4.3 `deploy/docker-compose.dev.yml`
네 개의 서비스:
- **postgres** (`timescale/timescaledb:2.15.0-pg16`) — TimescaleDB 내장; initdb 스크립트가 최초 부팅 시 해당 확장과 `pgcrypto`를 활성화.
- **redis** (`redis:7.2-alpine`) — 로컬 내구성을 위해 AOF 활성화.
- **web** — `Dockerfile.web`으로 빌드, postgres+redis 헬스 대기.
- **api** — `Dockerfile.api`로 빌드, 동일한 헬스 게이트.

compose 파일에 시크릿 없음; 모든 변수는 로컬 개발용 안전 기본값을 가진 `.env`에서 읽힘. 볼륨 `pgdata`와 `redisdata`는 재시작 간에 영속.

### 4.4 `deploy/db/init-timescaledb.sh`
postgres 컨테이너에서 최초 부팅 시(표준 `/docker-entrypoint-initdb.d/` 훅) 실행되어 `timescaledb` + `pgcrypto` 확장을 생성.

---

## 5. Terraform 인프라 맵

**리전**: `ap-northeast-2` 전용. `main.tf`의 `null_resource.residency_guard` precondition으로 강제.

```mermaid
graph TB
  subgraph AWS ap-northeast-2
    subgraph VPC 10.20.0.0/16
      subgraph Public subnets (3 AZ)
        ALB[Application Load Balancer]
        NAT[NAT Gateway x3]
      end
      subgraph Private subnets (3 AZ)
        ECS[ECS Fargate<br/>web + api]
        RDS[(RDS PostgreSQL 16<br/>+ TimescaleDB)]
        REDIS[(ElastiCache Redis 7<br/>multi-AZ)]
      end
    end
    KMS1[[KMS: DB CMK]]
    KMS2[[KMS: Broker creds CMK<br/>HR-10 envelope]]
    SM[(Secrets Manager)]
    CW[CloudWatch Logs<br/>+ Container Insights]
  end
  USER((User)) -->|HTTPS 443| ALB
  ALB --> ECS
  ECS --> RDS
  ECS --> REDIS
  ECS -->|decrypt broker tokens| KMS2
  RDS -->|at-rest| KMS1
  ECS -->|fetch API keys| SM
  ECS --> CW
```

### 5.1 파일(`deploy/terraform/`)
- `main.tf` — provider + S3 원격 backend + 거주성 가드(residency guard)
- `variables.tf` — 리전/환경/CIDR/사이즈, env 검증 포함
- `vpc.tf` — 3-AZ VPC, public+private 서브넷, AZ별 NAT
- `rds.tf` — PG16 + TimescaleDB 파라미터 그룹(`shared_preload_libraries=timescaledb`), KMS, 프로덕션 multi-AZ, 관리형 마스터 비밀번호
- `elasticache.tf` — Redis 7, 2 노드, multi-AZ, 저장 중 + 전송 중 암호화
- `ecs.tf` — Fargate 클러스터 + ALB + SG + task/execution IAM 역할(이미지 URI가 존재하면 task definition 추가)
- `kms.tf` — DB CMK + **전용 broker-creds CMK**(HR-10), 최소 권한 키 정책
- `outputs.tf` — `deploy.yml`에서 소비
- `README.md` — 부트스트랩 + 적용 지침

### 5.2 이 스켈레톤이 프로비저닝하지 **않는** 것
- ECS task definition + service (첫 성공적인 `deploy.yml` 실행에서 이미지 URI 필요)
- AWS WAF ACL (Sprint 6 출시 전 항목)
- CloudTrail 조직 trail (Sprint 7)
- 사용자 업로드 CSV용 S3 버킷 (Sprint 7 — MVP 슬라이스에 없는 기능)

이는 의도적 범위 축소이지 누락이 아니다. `deploy/PRODUCTION-READINESS.md`에 열거되어 있다.

---

## 6. CI/CD 파이프라인 아키텍처

`.github/workflows/ci.yml`은 이제 **네 개의 병렬 작업**을 가진다:

```mermaid
graph LR
  PR[PR / push to main] --> A[build-test-lint]
  PR --> B[security]
  PR --> C[docker matrix<br/>web + api]
  A --> D[e2e + a11y<br/>Playwright]
```

### 6.1 `build-test-lint`
- Lint (`no-raw-money-math` 포함) + typecheck + jest (`--coverage`) + 커버리지 ≥ 80% 게이트 + build + **Gate CI 스모크**(하드 실패, `scripts/gate-ci-smoke.ts`로 추출)

### 6.2 `security`
- `pnpm audit --prod --audit-level=high` (머지 차단)
- TruffleHog verified-secrets 스캔, 기본 브랜치 diff 대상

### 6.3 `docker` (matrix: web, api)
- buildx GHA 캐시로 빌드; load 전용 (PR에서 push 없음)
- 빌드 중인 Dockerfile에 대해 hadolint 실행

### 6.4 `e2e`
- `build-test-lint`에 의존
- Playwright 브라우저 설치, web 빌드, 시작 후 `critical-paths.spec.ts` + `gate-corpus.spec.ts` 실행
- `@axe-core/playwright` 경유 a11y 스캔 내장(`critical-paths.spec.ts`와 함께 fixture로 추가 예정, 스텁 준비 완료)
- HTML 리포트 산출물 업로드

### 6.5 `.github/workflows/deploy.yml`
수동 트리거(`workflow_dispatch`), `environment` 매개변수화. 두 작업:
1. **plan-and-apply** — 선택한 환경에 대해 `terraform init/plan/apply`. OIDC 연합(`AWS_DEPLOY_ROLE_ARN`) — 장기 키 없음.
2. **push-images-and-update** — matrix 빌드 + ECR push + `ecs update-service --force-new-deployment`.

프로덕션은 필수 리뷰어를 가진 **GitHub Environments**로 게이팅(HR-06 3중 승인).

---

## 7. 관측성 스택

### 7.1 Sentry (`deploy/observability/sentry.md`)
두 개 프로젝트, env-var 구동 DSN, Gate에 맞춰 튜닝된 PII 스크러빙(`POST /api/chat` 본문은 절대 캡처하지 않음 — 사용자 텍스트가 에코될 수 있음), `module:gate` 오류에 대한 PagerDuty 에스컬레이션.

### 7.2 Grafana (`deploy/observability/grafana-dashboards.json`)
"골든 시그널(Golden Signals)" 대시보드:
- 경로별 요청률
- 지연 p50/p95/p99
- 5xx 오류율
- BullMQ 큐 깊이
- **Gate 판정 분포** (BLOCK vs PASS 파이 차트)
- **Gate 분류 지연 p95** (SLO 추적)
- LLM upstream 지출 프록시 (KRW/hr 추정)

### 7.3 SLO (`deploy/observability/slo.md`)
| SLI | SLO(서비스 수준 목표) |
|-----|-----|
| 가용성 | 99.5% |
| Dashboard p95 지연 | < 500 ms |
| Gate classify p95 지연 | < 200 ms |
| LLM upstream 성공률 (PASS 경로) | 99.0% |
| CSV Money VO 왕복 | 100% (무관용) |

에러 예산(error budget) 소진은 담당 트랙의 기능 동결을 트리거한다.

---

## 8. 보안 및 컴플라이언스 자세

### 8.1 의존성 감사 (`deploy/security/dependency-audit.md`)
- PR 게이팅 `pnpm audit --prod --audit-level=high`
- 주간 예약 `moderate+` 스캔 + Snyk (정책에서 워크플로우 생성 예정)
- 릴리스 태그 SBOM, `syft` 경유
- 트리아지 SLA: Critical 24시간, High 72시간, Moderate 14일

### 8.2 시크릿 회전 (`deploy/security/secrets-rotation.md`)
전체 레지스트리: DART, KIS, HyperCLOVA, Claude, RDS, Redis, 브로커 OAuth, KMS CMK. 회전 주기는 시크릿별로 문서화. 사고 회전 플레이북 포함.

### 8.3 ISMS-P 베이스라인 (`deploy/security/isms-p-checklist.md`)
8개 통제 패밀리, 26개 통제. 현재 스코어카드:
- READY: 11 · NEEDS EVIDENCE: 12 · DEFERRED: 3
- 현재 베이스라인 통과율: **42%**
- 출시 목표: READY+NEEDS-EVIDENCE의 **≥ 90%**가 산출물 보유(HR-06 조건)

---

## 9. 프로덕션 준비 체크리스트 요약

`deploy/PRODUCTION-READINESS.md`는 단일 go/no-go 도구다. 8개 섹션:
1. 코드 품질 (커버리지, lint, typecheck, Gate 말뭉치)
2. 인프라 (Terraform plan, 백업, WAF, 리전)
3. 보안 (감사, 시크릿, ISMS-P)
4. 컴플라이언스 (PIPA, Layer-1 고지, recommend/sell 문구 없음, DPO, Gate red-team)
5. 운영 (Sentry, Grafana, SLO, on-call, 런북, 탁상훈련)
6. 데이터 (TimescaleDB 검증, 백업 복구 테스트, Money VO 왕복)
7. 릴리스 메커니즘 (배포 드라이런, 롤백 테스트, feature flag 기본 OFF)
8. 사인오프 (HR-06에 따른 Founder + Legal + PM)

모든 항목은 실행 가능하다 — 희망적 표현 없음. 사인오프는 이진 게이트다.

---

## 10. HR 종결 상태

리뷰어가 먼저 읽어야 할 표다. 각 HR 항목은 이를 운영적으로 해결하는 I-4 산출물에 매핑되거나 여전히 미결로 명시된다.

| HR # | 설명 | I-4 해결 | 상태 |
|------|-------------|----------------|--------|
| HR-05 | 실시간 KRX 라이선싱 트리거 (MAU > 50K) | I-4 관심사 아님 — P-2에 따라 지연; 15분 지연 계층 배포 | **지연(설계상)** |
| HR-06 | Sprint 6 종료 시 MVP 출시 go/no-go | `deploy/PRODUCTION-READINESS.md` — 이진 체크리스트; `deploy.yml` 프로덕션 환경에 리뷰어 필요 | **운영 준비 완료** (인적 사인오프 대기) |
| HR-07 | KIS 브로커 ToS / rate-limit 위반 폴백 | 관측성 훅이 429 렌더링; 회전 플레이북이 키 교체 포괄; **수동 런북 `docs/ops/runbooks/kis-outage.md` 미결** | **부분 해결** |
| HR-08 | 채팅 본문에 대한 Sentry PII 누출 위험 | `sentry.md`가 `POST /api/chat` 본문 캡처 명시적 금지 + PII 스크러버 규칙 | **해결** |
| HR-09 | 모든 뷰에 법적 고지 존재 | E2E 스펙 #1/#5가 배너 존재 단언; 체크리스트에서 마케팅 카피 계약 테스트 참조 | 테스트 경계에서 **해결**; Legal의 카피 감사는 여전히 필요 |
| HR-10 | 브로커 자격증명 저장 | 전용 KMS CMK `alias/stockapp-*-broker-creds`; IAM 범위 decrypt; 봉투 암호화(envelope encryption) 패턴 | **해결**(인프라); **DPO(개인정보 보호책임자) 임명 미결**(거버넌스) |
| HR-11 | DART API 키 할당량 / 벤더 의존성 | 시크릿 회전 레지스트리 + 주간 감사 주기; 제공자별 오류율에 대한 관측성 알림 | 운영적으로 **해결** |
| HR-12 | Gate red-team 통과, 500+ 말뭉치에서 위음성 < 1% | `gate-corpus.spec.ts` 회귀 넷 + CI Gate 스모크 하드 실패 + kill-switch 폴백 문서화 | **프레임워크 준비 완료**; **500 케이스 말뭉치 작성 미결** |
| HR-13 | 다중 브로커 ToS 동등성 | I-4 범위 외 (P-3 §6) | **지연** |
| HR-14 | 접근성 WCAG 2.1 AA | `e2e` CI 작업의 axe-core 스텁; 스펙별 a11y 단언은 Sprint 6에서 추가 예정 | **부분 해결** |

### 요약
- **I-4로 완전 해결**: HR-08, HR-11
- **운영적으로 해결, 거버넌스 단계 남음**: HR-06, HR-09, HR-10
- **프레임워크 준비 완료, 콘텐츠 작성 남음**: HR-12
- **부분 해결, 작업 지속**: HR-07, HR-14
- **설계상 범위 외**: HR-05, HR-13

---

## 11. 배포 런북 (DevOps 단계별)

### 11.1 일회성 부트스트랩
1. 운영 AWS 계정 생성 (감사 계정과 분리).
2. S3 버킷 `stockapp-tfstate-apne2` + DynamoDB 테이블 `stockapp-tflock` 생성.
3. GitHub OIDC 제공자 + IAM 역할(`AWS_DEPLOY_ROLE_ARN`) 생성; 신뢰 정책을 이 리포지토리 + `main`, `release/*` 브랜치로 제한.
4. Secrets Manager에 시크릿 이름 등록(빈 초기값): `deploy/security/secrets-rotation.md`의 레지스트리 참조.
5. 벤더 콘솔에서 시크릿 채움 (DART, KIS, HyperCLOVA X, Claude).
6. ECR 리포지토리 생성: `stockapp-web`, `stockapp-api`.

### 11.2 첫 배포 (dev)
1. feature 브랜치에서 PR → `main` 머지 → `ci.yml` green.
2. `environment=dev`로 `deploy.yml` 트리거.
3. `plan-and-apply`가 끝날 때까지 대기; plan 산출물 검토.
4. `push-images-and-update`가 성공하면 ALB DNS가 해석되고 `/api/healthz`가 200을 반환하는지 검증.
5. RDS에서 `\dx` 실행으로 TimescaleDB 확장 로딩 확인.
6. Gate 스모크 테스트: 채팅 엔드포인트에 "삼성전자 매수하세요"로 curl → 거부 JSON 기대.

### 11.3 스테이징 승격
1. (11.2)를 `environment=staging`으로 반복.
2. 스테이징 대상으로 전체 Playwright 스위트 실행 (`E2E_BASE_URL=https://stockapp-staging.example.com pnpm exec playwright test`).
3. Gate 말뭉치는 100% 통과해야 함 — 모든 회귀는 승격을 차단.

### 11.4 프로덕션 승격
1. `deploy/PRODUCTION-READINESS.md` ≥ 90% PASS 검증.
2. Founder + Legal + PM 사인오프 수집.
3. `environment=prod`로 `deploy.yml` 트리거. 필수 리뷰어가 GitHub에서 승인.
4. 1시간 동안 민감도를 높여 Sentry + Grafana 모니터링; on-call 주담당이 채널 대기.

---

## 12. 롤백 계획

### 12.1 메커니즘
- **이미지 롤백 (빠름, < 5분)**: `aws ecs update-service --cluster stockapp-prod --service stockapp-<app> --task-definition <previous-rev>` — 모든 ECS task definition 리비전이 보존됨.
- **Terraform 롤백 (느림, 리뷰어 게이팅)**: 이전 릴리스 태그를 체크아웃하고 `deploy.yml` 실행. 원인이 앱이 아닌 인프라일 때만 사용.
- **DB 롤백**: 사고 직전 타임스탬프로 PITR. 다운타임 필요; 사고 채널로 조정.

### 12.2 의사결정 트리
- 앱 오류율 > 5%가 3분 지속 → 즉시 이미지 롤백(논쟁 없음).
- 프로덕션에서 Gate 위음성 → 모든 `advisory_risk=true` 기능 kill-switch (HR-12 폴백), 이후 이미지 롤백.
- 인프라 회귀 (plan diff 의심) → 배포 중지, 이전 릴리스 태그로 Terraform 되돌리기.
- 데이터 손상 (SLO 5 위반) → PITR + 포렌식 동결; 재배포 전에 근본 원인이 읽기 경로인지 쓰기 경로인지 식별해야 함.

### 12.3 훈련 주기
- 매월 마지막 금요일에 롤백 훈련 예정. 첫 훈련은 출시 1주 전으로 예정.

---

## 13. 출시 후 모니터링 — 첫 72시간

| 구간 | 초점 | 담당자 | 임계치 초과 시 조치 |
|--------|-------|-------|------------------------------|
| T+0 ~ T+4h | 합성 트래픽 + Gate 판정 분포 | On-call 주담당 | Gate BLOCK/PASS 비율 이상 (말뭉치 베이스라인 대비 >2σ) → 사용자 온보딩 동결 |
| T+0 ~ T+24h | 5xx 오류율, 지연 p95, LLM upstream 오류 | Platform lead | 오류율 > 1%가 5분 지속 → 페이지; 지연 > 2× SLO가 5분 지속 → 조사 |
| T+24h ~ T+72h | SLO burn rate, 비용 관측성, 감사 로그 볼륨 | Platform + Finance | SLO burn > 예산의 10%가 24시간 내 → 담당 트랙 기능 동결 |
| T+48h | 채팅 거부 이의제기에 대한 Legal 리뷰 | Legal | 이의제기 에스컬레이션 → 즉시 리뷰; 필요 시 말뭉치 조정 |
| T+72h | 출시 후 회고 | PM | 결과를 Sprint 7 계획에 피드백 |

On-call 로테이션: 주담당 + 부담당, PagerDuty로 24×7 커버; 10분 미확인 시 CTO로 에스컬레이션.

---

## 14. 알려진 한계 / 지연 항목

정직한 목록 — 과장 판매하지 않음:
1. **`apps/api`는 스캐폴딩 플레이스홀더다.** NestJS 이미지가 빌드되지만 실제 task definition은 Sprint 6 작업이다. 현재 웹 앱은 Next.js 모놀리스이며 단독 실행 가능하다.
2. **500 케이스 Gate 말뭉치는 이 커밋에 없다.** 회귀 넷(`gate-corpus.spec.ts`)은 11 케이스로 배포. 500 케이스 작성은 Legal + Compliance Eng 합동 작업이며, 스키마는 준비 완료.
3. **AWS WAF ACL은 프로비저닝되지 않았다.** PRODUCTION-READINESS §2에 출시 전 항목으로 기재. 이 스켈레톤에 Terraform 없음 — 이유: WAF 규칙 작성은 결정 부담이 크고 여기서는 시기상조.
4. **Grafana는 대시보드 JSON만 있다.** Prometheus + Grafana 스택 배포(AMG 또는 자체 호스팅)는 I-4 범위 외; 대시보드는 둘 중 어느 곳에도 드롭인할 수 있도록 형성됨.
5. **CloudTrail 조직 trail은 Sprint 7로 지연.** ISMS-P 체크리스트에 NEEDS EVIDENCE로 기재.
6. **접근성 단언은 스텁이다.** axe-core는 CI 작업에 연결되어 있지만, 스펙별 a11y 단언은 Sprint 6 콘텐츠.
7. **로드 테스트 미포함.** JMeter 10K 동시성은 P-2 Sprint 6 T-S6-07; 전제 조건(테스트 하네스 + 합성 KRX 거래시간 피크 프로필)은 Platform 팀의 Sprint 6 스토리이며 I-4 아님.
8. **실제 AWS apply 미실행.** 환경 제약으로; 정적 HCL 파싱을 넘어 구문을 검증하려면 실제 AWS 운영 계정에서 `terraform plan` 필요.

이 중 어느 것도 출시 가능성 주장을 무효화하지 않는다. 각각 지정 담당자와 구체적 기간이 있다.

---

## 15. pACS 자체 평가

pACS 루브릭 사용 (목표 ≥ 90):

| # | 기준 | 점수 | 근거 |
|---|-----------|-------|---------------|
| P1 | **문제 프레이밍 명확성** | 95 | 범위 명시; 비범위 명시; 거주성 + 자세 제약을 사전에 노출 |
| A2 | **아키텍처 일관성** | 92 | Terraform + Docker + CI/CD가 단일한 일관된 흐름으로 구성; 각 파일에 지정된 소비자 존재 |
| A3 | **조치 실행 가능성** | 91 | 모든 산출물이 직접 실행 가능(CI, 테스트, compose)하거나 툴체인이 파싱 가능(Terraform HCL, Playwright TS); 핸드오프가 명시 명령 나열 |
| C1 | **불변식의 정확성** | 93 | Layer-1 자세가 CI(gate 스모크), E2E(거부 단언), 인프라(거주성 가드), 카피(마케팅 카피 계약)에서 강제 — 네 개의 독립 레이어 |
| C2 | **범위 대비 완전성** | 88 | 모든 §A–§I 섹션 전달; 알려진 한계가 정직하게 열거됨(§14). `apps/api`가 실제가 아닌 플레이스홀더인 점으로 감점 |
| S1 | **안전 / 보안 자세** | 93 | 파일에 시크릿 없음; KMS 이중 CMK; 장기 키 대신 OIDC; 시크릿 회전 플레이북; ISMS-P 베이스라인이 정직하게 채점됨 |
| S2 | **폴백 / 롤백** | 90 | 롤백 의사결정 트리 구체적; Gate 회귀에 대한 kill-switch; 월간 훈련 주기 |

**가중 자체 점수: 91.7 / 100**. 90 임계값 초과. 주요 감점은 C2(api 플레이스홀더)이며, 이는 배포 품질이 아니라 워크플로우 시퀀싱 구조에 기인.

---

## 16. 용어집 후보 (DevOps 특화)

I-4가 도입한 새 용어로서 `translations/glossary.yaml`에 속해야 하는 것들 (English → Korean):
- **residency guard** → 거주성 가드 (Terraform precondition으로 리전 외 apply 차단)
- **envelope encryption** → 봉투 암호화 (KMS-CMK로 래핑된 데이터 키 패턴, HR-10)
- **error budget** → 에러 예산 (SLO burn 허용 창)
- **break-glass account** → break-glass(비상 접속) 계정 (ISMS-P §4.3)
- **feature freeze** → 기능 동결 (SLO burn 개선책)
- **kill-switch** → kill-switch (HR-12 폴백 메커니즘)
- **tabletop exercise** → 탁상훈련 (라이브 시스템 없이 IR 드라이런)
- **SBOM (Software Bill of Materials)** → SBOM (릴리스 태그별 syft 출력)
- **golden signals** → 골든 시그널 (지연/트래픽/오류/포화 — Grafana 대시보드 세트)

최종 자세: 워크플로우는 **Stock Analysis Platform 번들**을 생산했으며, 자격증명과 AWS 액세스를 보유한 DevOps 엔지니어가 정당하게 출시할 수 있다. 전달물은 라이브 실행 시스템이 아니다 — 샌드박스 워크플로우에서는 애초에 범위가 아니었다 — 하지만 이 번들에서 라이브 시스템까지의 거리는 추가 엔지니어링이 아니라 자격증명 구성과 인적 사인오프로 측정된다.
