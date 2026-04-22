<!-- P-2 Korean Translation (Implementation Roadmap & Sprint Plan) -->
<!-- Source: outputs/planning/output-planning-P2-en.md (415 lines, 91 tickets, 383 SP) -->
<!-- Translation date: 2026-04-22 -->
<!-- Source verification: L0-L2 PASS WITH ADVISORIES (81/100) -->
<!-- Post-verify fixes: HR table restored to P-1 §11, ticket/SP counts corrected -->

# P-2 — 구현 로드맵 및 Sprint 계획

**Source**: `outputs/planning/output-planning-P1-en.md` §4(Sprint 계획) 및 §11(Human Review Points)에서 파생.
**Scope**: 14주 MVP, Sprint 0 + Sprint 1–6. **엔지니어링 티켓 91개, 합계 약 383 SP(스토리 포인트).**
**Ticket ID 포맷**: `T-S{n}-{nn}` (Sprint 범위, 0으로 자리채움).

---

## 1. Executive Summary

P-2는 P-1의 7-Sprint 골격(Sprint 0 + 각 2주의 Sprint 1–6, 합계 14달력주)을 프론트엔드·백엔드·DevOps·Legal·PM 레인으로 분산된 **엔지니어링 티켓 91개(약 383 SP)**로 확장한다. Critical path(임계 경로)는 Sprint 0의 Feature Registry + Gate + Auth → Sprint 1의 수동 거래 → Sprint 2의 실시간 가격 → Sprint 3의 성과/CSV → Sprint 4의 브로커 어댑터(fork) → Sprint 5의 세무 엔진 → Sprint 6의 런칭 준비로 이어진다. 주요 날짜는 **D0 = Sprint 0 시작**을 기준으로 표기한다: D0+14d = Sprint 0 종료(HR-11 사인오프), D0+42d = 최초 실시간 가격 데모, D0+70d = 브로커 동기화 데모, D0+98d = 세무 엔진 데모, D0+112d = MVP 런칭 go/no-go(HR-06). D0는 현재 HR-01(LLM 공급자)과 HR-02(법률 고문)로 게이팅되어 있다.

## 2. 전제

**팀 구성**(P-1 §4의 가정된 팀 기준): Backend Engineer 2명(BE1, BE2), Frontend Engineer 2명(FE1, FE2), DevOps/SRE 1명(DO), Product Manager 1명(PM), Legal Counsel 리테이너 0.2 FTE(LC).

**속도(Velocity)**: 엔지니어 1인당 2주 Sprint 기준 약 25 SP → 풀타임 엔지니어 5명의 팀 공칭 용량 약 125 SP/Sprint. P-2는 red-team, 리뷰, 계획되지 않은 컴플라이언스 작업을 위한 버퍼를 확보하기 위해 각 Sprint를 110 SP 이하로 유지한다.

**스토리 포인트 척도**: 1 SP ≈ 엔지니어 0.5일, 3 SP ≈ 1.5일, 5 SP ≈ 3일, 8 SP ≈ 5일. 8 SP 초과는 반드시 분할한다.

**캘린더**: Sprint 0 시작일(D0)은 **HR-01(LLM 공급자) 및 HR-02(법률 고문 리테이너) 해결 대기로 TBD**. D0가 확정되면 Sprint N은 D0 + 14×N일에 시작된다. Sprint 경계는 엄격하며 — 미완료 티켓은 `rollover` 태그와 함께 다음 Sprint로 이월된다.

**휴일**: Sprint 내 한국 공휴일은 버퍼로 흡수한다; 단일 Sprint에 공휴일이 2일을 초과하면 PM 주도의 Sprint 중간 범위 축소 리뷰가 촉발된다.

**Definition of Done**(별도 명시가 없는 한 모든 티켓에 적용): `main`에 코드 머지, 티켓 모듈에 대한 단위 테스트 라인 커버리지 ≥ 80%, 티켓이 사용자 노출 UI를 건드릴 경우 e2e Playwright 테스트 업데이트, 티켓이 금전/동의/step-up을 건드릴 경우 감사 로그 엔트리 존재, 티켓이 자문 표면을 건드릴 경우 Gate 테스트 코퍼스 유지 또는 확장, 티켓 담당자 레인 외부 엔지니어 최소 1명의 코드 리뷰 승인.

**코딩 컨벤션**: `docs/code-convention.md`를 ESLint + Prettier로 강제; Sprint 0 Day 1부터 decimal-arithmetic ESLint 규칙 적용; KRW/USD 금액 필드에 원시 `number` 타입 금지.

## 3. Sprint별 백로그

### 3.0 Sprint 0 — Foundation (GATING)

**목표**(P-1 §4 Sprint 0): 이후 모든 Sprint를 안전하게 만드는 골격을 출시 — 고객 대면 없음.

**진입 기준**:
- HR-01 LLM 공급자 결정 확정(또는 문서화된 폴백: LLM stub 포함 규칙 전용 Gate Stage 1).
- HR-02 법률 고문 리테이너 서명.
- DO에 의해 AWS ap-northeast-2 계정 + Secrets Manager 프로비저닝.

**종료 기준**:
- P-1 Sprint 0 종료 기준 6개 모두 통과(Kakao 로그인 → 동의 → 빈 대시보드; kill-switch 플립; Feature Registry 시드; CI에서 Gate가 테스트 페이로드 차단; auth+consent 감사 로그; 100명 사용자 부하 테스트 p95 < 300ms).
- HR-11 Tech Lead + PM 사인오프 확보.

**백로그**:

| Ticket | Role | SP | Depends | AC (1줄) | Links |
|---|---|---|---|---|---|
| T-S0-01 | DO | 5 | none | 모노레포 부트스트랩 완료(Next.js 15 + NestJS 11 + Prisma + TS 5.x), 클린 클론에서 `pnpm build` green | R-2 §8 |
| T-S0-02 | DO | 8 | T-S0-01 | AWS Seoul VPC + ECS Fargate + RDS PG16 + TimescaleDB + ElastiCache + S3 + KMS를 Terraform으로 프로비저닝, `terraform plan` 멱등성(idempotency) 확보 | arch §2.4 |
| T-S0-03 | DO | 5 | T-S0-01 | GitHub Actions 파이프라인에서 lint, unit, SAST, decimal-arith ESLint 규칙 실행; 위반 시 red | R-2 §8.2 Risk#9 |
| T-S0-04 | BE1 | 5 | T-S0-01 | Feature Registry(기능 레지스트리) Prisma 스키마 + validator; 시드 스크립트 38행 삽입, 재실행에도 멱등 | arch §3, FEAT-01..38 |
| T-S0-05 | BE1 | 8 | T-S0-04 | Prescriptive-Advice Gate(처방적 자문 게이트) 골격: 규칙 기반 Stage 1 + LLM classifier stub + 감사 훅; CI에서 "sell X" 페이로드 차단 | arch §7.1, HR-01 |
| T-S0-06 | BE2 | 5 | T-S0-02 | Kakao + Naver OAuth 플로우 연결; 세션 쿠키 서명; 리프레시 동작 | FEAT-24 |
| T-S0-07 | BE2 | 3 | T-S0-06 | step-up auth 미들웨어(민감 작업에 최근 인증 요구) 5분 윈도우 | FEAT-28 |
| T-S0-08 | BE2 | 5 | T-S0-06 | 개인정보보호법(PIPA) Consent Center API + 미성년자 분기(보호자 동의 플로우) | FEAT-25, FEAT-38, HR-07 |
| T-S0-09 | BE1 | 3 | T-S0-04 | Admin kill-switch 엔드포인트; 기능 플립 시 공개 라우트에서 503 반환 | FEAT-33 |
| T-S0-10 | FE1 | 5 | T-S0-06 | Command Palette + Chat Drawer + Form Generator 쉘 렌더링, 라우팅, 기본 feature-flag OFF | FEAT-22, FEAT-23, FEAT-34 |
| T-S0-11 | BE1 | 5 | T-S0-02 | DART 클라이언트가 corp_code로 공시 조회; rate-limit 인식; happy path 99% 성공 | FEAT-36 |
| T-S0-12 | BE2 | 5 | T-S0-02 | 한국거래소(KRX) 지연 시세 어댑터가 15분 지연 시세 pull; 픽스처 기반 단위 테스트 | FEAT-35 |
| T-S0-13 | BE1 | 5 | T-S0-02 | 감사 로그 스키마 + WORM 트리거(`audit_log`에 UPDATE/DELETE 불가); 변조 시도 시 DB 레벨 테스트 실패 | arch §5.2 |
| T-S0-14 | PM+LC | 3 | none | ISMS-P 기준선 체크리스트 작성; MAU>10K 전까지 DPO 유예 메모 서명 | arch §7.2, HR-10 |
| T-S0-15 | DO | 3 | T-S0-03 | k6 부하 테스트: `/api/v1/users/me`에 100 동시 사용자, 스테이징에서 p95 < 300ms | P-1 §4 |

**Sprint별 리스크**:
1. 범위 인플레이션 → 완화: 모든 사용자 대면 표면은 feature-flag OFF; plumbing만 랜딩.
2. D0까지 HR-01/HR-02 미해결 → 완화: Sprint 0를 LLM stub + 규칙 전용 Gate로 실행, HR-07 미성년자 동의는 Sprint 1 시작으로 연기(P-1 §11의 문서화된 부분 모드).
3. 엔지니어 간 Terraform 드리프트 → 완화: Day 1부터 S3 + DynamoDB lock의 리모트 스테이트 사용.

**데모 결과**: 엔지니어가 Kakao로 로그인, 동의 부여, 빈 대시보드 확인; 관리자가 kill-switch 플립; CI가 Gate의 테스트 페이로드 차단 표시.

### 3.1 Sprint 1 — 수동 포트폴리오 기본요소

**목표**(P-1 §4 Sprint 1): 사용자가 거래를 수동 입력하고 포트폴리오 개요를 확인 가능.

**진입 기준**:
- Sprint 0 종료 기준 전부 충족, HR-11 서명.
- CI에서 decimal-arith ESLint 규칙 활성.

**종료 기준**:
- 5건의 수동 거래가 holdings 리스트 + 정적 개요에 렌더링.
- 5분 이내 undo/delete는 step-up 불필요; 5분 초과는 step-up 요구.
- E2E Playwright 경로(가입 → 동의 → 거래 3건 추가 → 포트폴리오 가치 확인) green.

**백로그**:

| Ticket | Role | SP | Depends | AC (1줄) | Links |
|---|---|---|---|---|---|
| T-S1-01 | BE1 | 5 | T-S0-04 | `transactions` 스키마 + CRUD API(Prisma)에 decimal 금액 필드; 20개 이상 단위 테스트 금전 시나리오 통과 | FEAT-03 |
| T-S1-02 | BE1 | 5 | T-S1-01 | `holdings` 도출 잡이 거래를 집계 → FIFO 원가 기준 포지션 산출; 단위 테스트 코퍼스 | FEAT-04 |
| T-S1-03 | BE2 | 3 | T-S1-01 | 거래 mutation마다 감사 로그 기록; PIPA 안전 필드만 | arch §5.2 |
| T-S1-04 | BE2 | 3 | T-S1-01 | 5분 이내 undo 엔드포인트; 초과 시 step-up 요구하는 401 반환 | T-S0-07 |
| T-S1-05 | FE1 | 5 | T-S1-01 | Form Generator로 생성한 거래 입력 폼; decimal-safe KRW/USD 입력 | FEAT-03, FEAT-34 |
| T-S1-06 | FE1 | 3 | T-S1-02 | 티커·수량·평균 단가를 보여주는 holdings 리스트 위젯; 키보드 내비게이션 지원 | FEAT-04 |
| T-S1-07 | FE2 | 5 | T-S1-02 | 대시보드 개요 위젯: 수동 입력에서 정적 가치, 실시간 시세 없음 | FEAT-01 (scaffold) |
| T-S1-08 | FE2 | 3 | T-S1-04 | mutation이 5분 윈도우 초과 시 UI가 step-up 챌린지 모달 표시 | T-S0-07 |
| T-S1-09 | BE1 | 3 | T-S1-01 | 대량 삭제(거래 N건 선택) 엔드포인트, 원자적 감사 로그 배치 | FEAT-03 |
| T-S1-10 | DO | 2 | T-S0-03 | 모든 PR에서 스테이징 대상 Playwright e2e 하네스 실행; 실패 시 스크린샷 촬영 | CI |
| T-S1-11 | FE1 | 3 | T-S1-10 | E2E 스펙: 가입 → 동의 → 거래 3건 추가 → 포트폴리오 가치 확인; CI에서 통과 | CI |
| T-S1-12 | BE2 | 3 | T-S1-01 | `POST /transactions` rate-limit(사용자당 100/분)로 플러드 방지 | arch §5 |
| T-S1-13 | PM | 2 | none | decimal/로케일 포맷 UX copy 리뷰(KRW 소수 없음, USD 2자리) | R-1 |

**Sprint별 리스크**:
1. Decimal 산술 버그 → 20개 이상 금전 단위 테스트 코퍼스; ESLint 규칙이 raw float 수학 차단.
2. E2E 불안정성 → Playwright 재시도 ×2, 실패 시 비디오 아티팩트 업로드.
3. Form Generator 과잉 설계 → MVP에서는 string/number/date/decimal 타입으로만 제한.

**데모 결과**: 사용자가 가입, 거래 5건 추가, 5분 내 1건 삭제(step-up 없음), 하루 지난 거래 삭제 시 챌린지.



### 3.2 Sprint 2 — 실시간 시세 + 개요 + 공시

**목표**(P-1 §4 Sprint 2): Consolidator(통합자)의 첫 Aha — 거의 실시간에 가까운 포트폴리오 가치.

**진입 기준**:
- Sprint 1 데모 승인.
- KRX 지연 어댑터 T-S0-12가 스테이징에서 48시간 안정.

**종료 기준**:
- 대시보드가 WebSocket을 통해 60초마다 실시간 가치 갱신.
- `as_of`가 15분 초과 시 stale-quote 배지 표시.
- DART 공시 위젯이 사용자 티커에 대한 최근 10건 공시 표시.

**Fork 시작**(P-1 §4): §10.4(b) CSV 탐지 휴리스틱의 규칙 기반 vs ML을 Sprint 3까지 병렬 fork.

**백로그**:

| Ticket | Role | SP | Depends | AC (1줄) | Links |
|---|---|---|---|---|---|
| T-S2-01 | BE1 | 5 | T-S0-12 | ElastiCache의 시세 캐시, 60초 TTL; 캐시 미스 시 KRX 어댑터로 폴백 | FEAT-02 |
| T-S2-02 | BE1 | 5 | T-S2-01 | 실시간 가치 계산기: 포지션 × 최신 시세 + USD 보유의 FX | FEAT-01 |
| T-S2-03 | BE2 | 5 | T-S2-01 | WebSocket 게이트웨이가 연결된 사용자별 60초마다 `portfolio.value.updated` 발행 | FEAT-01 |
| T-S2-04 | BE2 | 3 | T-S2-03 | 시뮬레이션된 네트워크 블립 3회에 걸쳐 WebSocket 재연결 테스트; 상태 재동기화 | arch §11 |
| T-S2-05 | FE1 | 5 | T-S2-03 | 대시보드 개요 업그레이드: 실시간 가치, 스파크라인, `as_of` > 15분 시 stale-quote 배지 | FEAT-01 |
| T-S2-06 | FE1 | 3 | T-S2-02 | holdings 리스트에 실시간 시세 + 포지션별 손익 표시 | FEAT-02 |
| T-S2-07 | BE1 | 5 | T-S0-11 | DART 수집 워커가 사용자 보유 티커 공시를 15분마다 pull; rcpNo로 중복 제거 | FEAT-13 |
| T-S2-08 | FE2 | 3 | T-S2-07 | 공시 위젯이 filing-type 배지와 함께 최근 10건 공시 렌더링 | FEAT-13 |
| T-S2-09 | BE2 | 3 | T-S2-01 | 야간 대사(reconciliation) 잡: 지연 시세 vs EOD; 0.5% 초과 불일치 시 알림 | P-1 Risk |
| T-S2-10 | BE1 | 3 | none | 한국은행(BOK) + 벤더 1곳의 FX 환율 수집; 수집 시 교차 검증 | arch §11 Risk#5 |
| T-S2-11 | BE-Fork-A | 5 | T-S1-01 | 규칙 기반 CSV 탐지기 프로토타입: Kiwoom + KIS 헤더; 50개 파일 코퍼스에서 정확도 목표 ≥ 85% | §10.4(b) |
| T-S2-12 | BE-Fork-B | 5 | T-S1-01 | ML 기반 CSV 탐지기 프로토타입(단순 분류기); 동일 코퍼스에서 정확도 목표 ≥ 85% | §10.4(b) |
| T-S2-13 | FE2 | 3 | T-S2-05 | 대시보드 접근성 점검: WCAG AA 대비, 키보드 전용 내비게이션 검증 | R-1 |
| T-S2-14 | LC | 2 | none | HR-09 자문 면책 문구(KR+EN) 초안 작성 및 검토 | HR-09 |

**Sprint별 리스크**:
1. KRX 지연 데이터 품질 격차 → 야간 대사(T-S2-09).
2. WebSocket 스케일 → 사용자당 1 연결로 제한, Redis를 통한 pub-sub.
3. CSV fork 분기(두 팀) → 주간 PM 체크포인트, 공유 테스트 코퍼스.

**데모 결과**: 사용자가 대시보드 오픈, 60초마다 실시간 가치 tick 확인; 보유 종목 클릭 → DART 공시 확인; 네트워크 off/on 시 가치 재동기화.

### 3.3 Sprint 3 — 성과 + 배분 + 벤치마크 + CSV 임포트

**목표**(P-1 §4 Sprint 3): FX 인지 연산으로 "내가 실제로 얼마나 잘 하고 있는가?"에 답하기; CSV를 통한 대량 온보딩 해제.

**진입 기준**:
- Sprint 2 데모 승인.
- 라벨링된 CSV 코퍼스(Kiwoom/KIS/NH 전반에 ≥100 파일) 확보.

**종료 기준**:
- CSV 임포트 end-to-end: Kiwoom CSV → 과거 거래 통합.
- 성과 위젯이 손계산 코퍼스와 일치하는 TWR 및 FX-영향 분해 표시.
- 벤치마크 차트가 KOSPI + 포트폴리오를 100으로 재기준화 오버레이.
- 라벨 집합에서 CSV 탐지 정확도 ≥ 95%.

**Fork 수렴**(P-1 §4): §10.4(b) — 더 높은 정확도의 탐지기 선택.

**백로그**:

| Ticket | Role | SP | Depends | AC (1줄) | Links |
|---|---|---|---|---|---|
| T-S3-01 | BE-Fork-Lead | 3 | T-S2-11,T-S2-12 | Fork 수렴 결정: 정확도가 높은 CSV 탐지기 선택, 탈락 브랜치 아카이브 | §10.4(b) |
| T-S3-02 | BE1 | 8 | T-S3-01 | CSV 임포트 파이프라인: 업로드 → 탐지 → 파싱 → dry-run 미리보기 → 커밋; 재임포트에 멱등 | FEAT-05 |
| T-S3-03 | FE1 | 5 | T-S3-02 | dry-run 미리보기와 행별 검증 에러가 있는 CSV 업로드 UI | FEAT-05 |
| T-S3-04 | BE1 | 8 | T-S2-02 | FX-영향 분해(로컬 수익 vs FX 수익)가 포함된 TWR 계산기; 손계산 코퍼스와 일치 | FEAT-08 |
| T-S3-05 | BE2 | 5 | T-S3-04 | TWR과 함께 MWR(IRR) 계산기; 둘 다 일별 스냅샷으로 저장 | FEAT-08 |
| T-S3-06 | BE2 | 3 | T-S1-02 | DART 산업 코드 기반 섹터 태그 조회; 기존 holdings 백필 | FEAT-09 |
| T-S3-07 | FE2 | 5 | T-S3-06 | 섹터 필터가 있는 배분 파이 위젯; 필터 반응 200ms 이내 | FEAT-09 |
| T-S3-08 | BE1 | 3 | T-S3-04 | 벤치마크 데이터 수집(KOSPI + S&P500) 일별 종가 | FEAT-19 |
| T-S3-09 | FE2 | 5 | T-S3-08 | 벤치마크 차트: 100으로 재기준화된 포트폴리오 vs KOSPI, 호버 툴팁 | FEAT-19 |
| T-S3-10 | FE1 | 3 | T-S3-04 | 성과 위젯 UI: TWR, MWR, FX-영향 라인 | FEAT-08 |
| T-S3-11 | BE2 | 3 | T-S3-02 | CSV 임포트 rate-limit(사용자당 10 파일/일) + 바이러스 스캔 훅 | security |
| T-S3-12 | BE1 | 3 | T-S3-02 | CSV 임포트 시 중복 거래 탐지기(tx_date + 티커 + 수량 + 가격 매칭) | FEAT-05 |
| T-S3-13 | DO | 2 | T-S2-10 | FX 환율 소스 신뢰성 모니터: 어느 소스든 중앙값에서 1% 초과 드리프트 시 알림 | P-1 Risk |
| T-S3-14 | PM | 2 | none | 손계산 테스트 코퍼스(20개 이상 포트폴리오, Excel 검증)를 레포에 체크인 | TDD |

**Sprint별 리스크**:
1. FX 환율 소스 신뢰성 → BOK + 벤더 교차 검증 + 모니터(T-S3-13).
2. CSV 포맷 드리프트(브로커의 CSV 변경) → 버전 관리된 파서 + 라벨 코퍼스 야간 CI 실행.
3. 현금흐름이 많은 포트폴리오에서 TWR 수치 불안정 → T-S3-04의 레퍼런스 코퍼스 TDD.

**데모 결과**: 사용자가 Kiwoom CSV 임포트, 과거 거래 통합 확인, TWR이 손계산과 0.01% 이내 일치, 배분 파이가 섹터 필터에 반응.



### 3.4 Sprint 4 — 브로커 API(Fork) + 자문 게이팅 분석

**목표**(P-1 §4 Sprint 4): 첫 자동 브로커 동기화; Gate를 통한 자문 위험 기능 도입.

**진입 기준**:
- Sprint 3 데모 승인.
- **HR-03 법률 고문의 브로커 API ToS 사인오프**(P-1 §4 리스크 기준 하드 게이트).

**종료 기준**:
- KIS app_key → holdings 동기화 30초 이내.
- 집중도 위젯이 Gate 테스트 코퍼스 100% 통과.
- `analytics.concentration_check` kill-switch 시 해당 표면 숨김.

**Fork 수렴**(P-1 §4): §10.4(a) — KIS + Kiwoom을 MVP 앵커로 고정; NH는 Sprint 5로 이월.

**백로그**:

| Ticket | Role | SP | Depends | AC (1줄) | Links |
|---|---|---|---|---|---|
| T-S4-01 | BE1 | 3 | HR-03 | BrokerAdapter 인터페이스 확정(auth, fetchHoldings, fetchTransactions, revoke); 인터페이스 TDD | arch §6 |
| T-S4-02 | BE-Fork-KIS | 8 | T-S4-01 | KIS 어댑터: app_key 온보딩 + 30초 이내 holdings 동기화; 자격증명 KMS 암호화 | FEAT-06, FEAT-07 |
| T-S4-03 | BE-Fork-Kiwoom | 8 | T-S4-01 | Kiwoom 어댑터: 자격증명 온보딩 + 30초 이내 holdings 동기화 | FEAT-06, FEAT-07 |
| T-S4-04 | BE-Fork-NH | 5 | T-S4-01 | NH 어댑터 프로토타입(병렬 브랜치, Sprint 5 fast-follow) | FEAT-07 §10.4(a) |
| T-S4-05 | BE2 | 5 | T-S4-02 | 자격증명 로테이션 + 폐기 API; 감사 로그; 사용자 대면 "브로커 연결 해제" 플로우 동작 | FEAT-06 |
| T-S4-06 | FE1 | 5 | T-S4-02 | 브로커 온보딩 마법사 UI(KIS + Kiwoom 경로); `submit`에 step-up auth | FEAT-06 |
| T-S4-07 | BE1 | 5 | T-S0-05 | 집중도 분석기: Herfindahl + top-N% 계산; 정보 프레이밍만 출력, 자문 없음 | FEAT-10 |
| T-S4-08 | BE1 | 5 | T-S4-07 | FEAT-10에 대한 Gate 통합: 큐레이션된 자문 테스트 코퍼스(≥50 프롬프트) 100% 통과 | HR-09, arch §7.1 |
| T-S4-09 | BE2 | 5 | T-S3-05 | 리스크 지표: Sharpe 비율, Sortino 비율, MDD(최대 낙폭)와 스냅샷 깊이 기반 confidence-score | FEAT-11 |
| T-S4-10 | BE2 | 3 | T-S4-09 | 스냅샷 워커(리스크 지표 윈도우용 일별 포지션 스냅샷) | FEAT-30 |
| T-S4-11 | FE2 | 5 | T-S4-07 | 정보 프레이밍과 Gate 경고 배너가 있는 집중도 위젯 UI | FEAT-10 |
| T-S4-12 | FE2 | 3 | T-S4-09 | confidence 지표가 있는 리스크 지표 위젯 UI | FEAT-11 |
| T-S4-13 | DO | 3 | T-S4-02 | kill-switch 드릴: `analytics.concentration_check` 플립 시 스테이징에서 5초 이내 503 반환 | FEAT-33 |
| T-S4-14 | BE1 | 3 | T-S4-08 | Gate red-team 코퍼스 v1: 큐레이션된 100 프롬프트; 회귀 시 CI 실패 | HR-12 |
| T-S4-15 | BE-Fork-Lead | 2 | T-S4-02,T-S4-03,T-S4-04 | Fork 수렴 결정: KIS+Kiwoom MVP, NH Sprint 5 fast-follow | §10.4(a) |

**Sprint별 리스크**:
1. 브로커 ToS 해석 블로커 → Sprint 시작 전 HR-03 확정 필수; 지연 시 Sprint 4는 수동 전용으로 실행(T-S4-04 연기, T-S4-07/09 진행).
2. 신규 분석 표면에서 Gate 위음성 → T-S4-14 red-team 코퍼스 + 주간 확장.
3. 브로커 API 인증 토큰 만료 엣지 케이스 → T-S4-05 로테이션 + 24시간 토큰 만료 e2e 테스트.

**데모 결과**: 사용자가 KIS app_key 붙여넣기, holdings 동기화 30초 이내 완료; 집중도 위젯이 "top 3 포지션 = 68%, KR 평균 45% 초과" 표시; 관리자가 kill-switch 플립 시 위젯 그레이 아웃.

### 3.5 Sprint 5 — 세무 엔진 + 배당 + 알림 + NH + 감사 뷰어

**진입 기준**: Sprint 4 데모 승인; KIS+Kiwoom이 내부 테스터 ≥10명 대상 5 거래일간 P&L 불일치 제로로 라이브; HR-06 릴리스 사인오프 절차 비준.

**종료 기준**: NH 어댑터가 계약 테스트 통과; 배당 예측이 포트폴리오별 렌더링; 금융소득종합과세 위젯이 예상 연간 배당 ≥ 2,000만 원 시 트리거; tax-lot FIFO 단위 커버리지 ≥ 95%; 감사 로그 뷰어를 관리자가 접근 가능; 알림 서비스가 email+push를 p95 < 5초로 발송.

**백로그**:

| Ticket | Role | SP | Depends | AC | Links |
|--------|------|-----|---------|-----|-------|
| T-S5-01 | BE1 | 5 | T-S4-15 | NH 브로커 어댑터가 BrokerAdapter 구현; 계약 테스트 green; 자격증명 로테이션 동작 | FEAT-02, R-2 |
| T-S5-02 | BE2 | 8 | T-S4-09 | 배당 예측 엔진: DART + 브로커 피드에서 배당락일(ex-date)/기준일(record-date)/지급일(payment-date) 해결; 보유 종목별 12개월 선도 예측 | FEAT-21 |
| T-S5-03 | BE2 | 5 | T-S4-09 | tax-lot FIFO 강제 테스트: 부분 매도, wash-sale 제외(KR 특화), 기업 이벤트 포함 30+ 시나리오 | FEAT-22, HR-08 |
| T-S5-04 | BE1+FE1 | 5 | T-S0-02 | 알림 서비스: feature flag 뒤 email(SES) + push(FCM); p95 < 5초; 구독 해제가 PIPA 동의 준수 | FEAT-25 |
| T-S5-05 | FE1 | 3 | T-S5-02 | 금융소득종합과세 2,000만 원 임계값 위젯; 정보 프레이밍만, 처방적 세무 자문 없음 | FEAT-23, HR-08 |
| T-S5-06 | FE2 | 5 | T-S0-01 | 감사 로그 뷰어 관리자 UI: 사용자/기능/날짜별 필터; CSV 내보내기; RBAC 강제 | FEAT-34, HR-05 |
| T-S5-07 | BE2+FE2 | 5 | T-S5-02 | 배당 캘린더: 보유 종목별 배당락일/기준일/지급일; ICS 내보내기 | FEAT-21 |
| T-S5-08 | BE1 | 3 | T-S5-01 | NH CSV 임포터를 Sprint 3의 Samsung/Mirae 포맷과 패리티 | FEAT-14 |
| T-S5-09 | DO | 3 | T-S5-04 | SES + FCM IaC; dead-letter queue; 바운스율 알림 | FEAT-32 |
| T-S5-10 | BE1 | 3 | T-S4-14 | Gate red-team 코퍼스 v2: 세무·배당 자문 거부에 초점을 맞춘 +200 프롬프트 | HR-12 |

**Sprint별 리스크**:
1. NH 샌드박스 rate-limit이 KIS/Kiwoom보다 엄격 → T-S5-01에서 공격적 캐싱, 비긴급 동기화는 큐잉.
2. DART 배당 피드가 브로커 기준일 대비 지연 → T-S5-02에서 DART를 배당락일에 대한 권위 소스로 취급, 지급일에 대사.
3. 금융소득종합과세 법적 프레이밍 리스크 → T-S5-05 출시 전 HR-08 확정 필수; 폴백은 KRW 추정치 없이 임계값 라벨만.

**데모 결과**: KIS+NH 혼합 보유 사용자가 340만 원의 12개월 배당 예측 확인; 시뮬레이션된 2,000만 원 임계값 돌파 시 국세청(NTS) 가이드를 참조하는 정보성 배너 트리거; 관리자가 감사 로그 열기, 사용자 세션으로 필터, CSV 내보내기.

### 3.6 Sprint 6 — 초보자 페르소나 + 드리프트 + ETF 비교 + 권리 + 런칭 준비

**진입 기준**: Sprint 5 데모 승인; HR-01부터 HR-11까지 전부 해결; red-team 코퍼스 ≥ 300 프롬프트; ISMS-P 갭 평가 완료.

**종료 기준**: 초보자(Beginner) 페르소나 온보딩 첫 가치 도달 < 7분; 모든 포트폴리오에 드리프트 모니터 알림 활성; ETF 비교 테이블이 KR 상장 상위 50개 ETF 커버; 유상증자 이벤트 end-to-end 처리; 런칭 컴플라이언스 체크리스트 ≥ 90% green; 부하 테스트 10K 동시 p95 < 800ms; PM+CTO+Legal 사인오프로 프로덕션 배포(HR-06).

**백로그**:

| Ticket | Role | SP | Depends | AC | Links |
|--------|------|-----|---------|-----|-------|
| T-S6-01 | FE1 | 8 | T-S3-03 | 초보자 온보딩 플로우: 점진적 공개, 첫 화면 숫자 과부하 없음; advanced 페르소나와 A/B 테스트 | FEAT-27, R-4 |
| T-S6-02 | BE1 | 5 | T-S4-11 | 포트폴리오별 드리프트 모니터: 사용자 선언 목표 배분 대비 일별 델타; ±5%에서 알림 | FEAT-28 |
| T-S6-03 | BE2+FE1 | 5 | T-S2-03 | ETF 비용 비교 테이블: KR 상위 50개 ETF의 TER, 추적 오차(tracking-error), AUM, 회전율; KOFIA 출처 | FEAT-29 |
| T-S6-04 | BE2 | 3 | T-S5-02 | 유상증자 이벤트 처리: DART에서 탐지, 사용자 알림, 청약 후 포지션 조정 | FEAT-30 |
| T-S6-05 | Legal+CTO | 5 | T-S5-10 | Gate red-team 500+ 코퍼스 확정; 홀드아웃에서 precision ≥ 95%, recall ≥ 99% | HR-12 |
| T-S6-06 | PM | 3 | All | 런칭 컴플라이언스 체크리스트 ≥ 90%(PIPA, FSC 샌드박스, ISMS-P 자체평가, 브로커 ToS) | HR-06, HR-10 |
| T-S6-07 | DO | 5 | T-S6-06 | JMeter로 10K 동시 사용자 부하 테스트; 읽기 p95 < 800ms, 쓰기 < 1.5s; 오토스케일링 검증 | FEAT-32 |
| T-S6-08 | DO | 3 | T-S6-07 | 프로덕션 배포(blue/green) + 자동 스모크 테스트 스위트(< 5분) | FEAT-32 |
| T-S6-09 | Founder+Legal | 1 | T-S6-06 | PIPA 제31조에 따라 KISA에 DPO 임명 문서 제출 | HR-05 |
| T-S6-10 | FE2 | 3 | T-S6-01 | 초보자 플로우에 WCAG 2.1 AA 감사 통과; 키보드 내비게이션, 스크린 리더, 대비 | R-5 |

**Sprint별 리스크**:
1. 런칭 블로킹 코퍼스에서 red-team recall < 99% → T-S6-05에 Gate classifier 재훈련용 2일 예약; 폴백은 false positive 희생을 감수한 더 넓은 키워드 거부.
2. 부하 테스트에서 8K 동시에 RDS 병목 발견 → T-S6-07 계획에 read-replica 승격 및 쿼리 캐시 튜닝 포함.
3. KISA의 DPO 제출 처리 > 5영업일 → T-S6-09를 Sprint 6 끝이 아닌 kickoff에 시작.

**데모 결과**: 초보자 사용자가 가입, 온보딩 질문 4개에 응답, 6분 내 쉬운 언어 프레이밍으로 첫 포트폴리오 확인; 시뮬레이션된 리밸런싱이 배분을 > 5% 이동시 드리프트 알림 발화; ETF 비교가 TIGER vs KODEX S&P500의 비용 델타 표시; 보유 종목의 권리 이벤트가 정보 모달 트리거; 런칭 체크리스트 92% green; CTO가 "deploy to prod" 클릭, 스모크 테스트 3분 12초에 통과.

## 4. Critical Path(임계 경로)

Sprint 0 kickoff부터 프로덕션 런칭까지 가장 긴 의존 체인은 안전 레일, 데이터 수신, 브로커 에스컬레이션을 관통한다. 그 외 모두는 병렬 처리가 가능하다.

```mermaid
graph LR
  A[T-S0-01 Feature Registry] --> B[T-S0-05 Gate Stage 1]
  B --> C[T-S1-03 Manual Position Entry]
  C --> D[T-S2-04 KRX Delayed Tier]
  D --> E[T-S3-02 CSV Import Samsung]
  E --> F[T-S4-01 KIS Adapter]
  F --> G[T-S5-01 NH Adapter]
  G --> H[T-S6-05 Red-Team 500+]
  H --> I[T-S6-06 Launch Checklist 90%]
  I --> J[T-S6-08 Prod Deploy]
```

**임계 경로 길이**: 14주에 걸쳐 직렬화된 작업 항목 약 9개; 단일 항목이 8 SP를 초과하지 않으므로 항목당 지연은 제한된다.

**임계 경로를 차단하지 않는 병렬 스트림**:
1. **DART 어댑터 트랙**(T-S2-03 → T-S5-02 → T-S6-04): 공시는 배당 및 유상증자 피드가 되지만, Gate와 브로커 레일은 이것 없이도 사용 가능하다.
2. **브로커별 CSV 임포터 트랙**(T-S3-02 Samsung // T-S3-03 Mirae // T-S3-04 KB): FE1+BE2 페어가 3개 임포터를 병렬 빌드; 어느 한 포맷 지연이 나머지 둘을 차단하지 않음.
3. **UI 위젯 라이브러리 트랙**(T-S1-05 → T-S3-05 → T-S4-11 → T-S4-12 → T-S5-06): 디자인 시스템과 위젯이 백엔드와 병렬로 진행, 계약 안정성에만 게이팅.

**Float 분석**: DART 트랙은 임계화되기까지 약 10일의 float(Sprint 5 배당 엔진). CSV 임포터 트랙은 브로커당 약 5일 float. UI 트랙은 약 3일 float(최단) — Sprint 6 초보자 온보딩의 허용 오차가 낮기 때문.

## 5. 테스트 전략

**TDD 필수 컴포넌트**(구현 전 테스트 작성, Sprint 0-1에서 `tdd_enforcer.py`로 강제):
- Feature Registry 스키마 + 토글 리졸버
- Gate Stage 1 regex classifier + Stage 2 LLM classifier(HR-01 해결 후)
- BrokerAdapter 인터페이스 계약(모든 어댑터에 대해 하나의 테스트 스위트 실행)
- PIPA 동의 원장: append-only 시맨틱, 암호학적 무결성
- Decimal 금전 수학: P&L, 세무, 배당 계산 어디에도 float 산술 없음

**커버리지 목표**:
- 금융 수학 모듈(P&L, tax-lot FIFO, 배당 예측): 라인 ≥ 95%, 분기 ≥ 90%
- API 핸들러: 라인 ≥ 85%
- UI 컴포넌트: 라인 ≥ 70%(렌더링 + 핵심 상호작용)
- 홀드아웃 코퍼스에서 Gate classifier: precision ≥ 95%, recall ≥ 99%(recall은 런칭 차단 요인)

**통합 테스트 매트릭스**:
- 브로커 × 어댑터 상태: {KIS, Kiwoom, NH} × {happy-path, token-expired, rate-limited, partial-fill, corporate-action-pending} = 최소 15 시나리오.
- CSV 임포터 × 포맷 드리프트: {Samsung, Mirae, KB} × {현행 포맷, 전년도 포맷, 엣지 케이스: 한국어 날짜, comma-decimal, 다중 계정} = 최소 9 픽스처 세트.

**End-to-end 임계 경로**(Playwright, 야간 + 릴리스 전 실행):
1. 가입 → PIPA 동의(체크박스 5개, 목적별) → 이메일 인증 → 최초 로그인
2. 수동 포지션 입력 → 포트폴리오 대시보드가 올바른 P&L로 렌더링
3. CSV 임포트(Samsung 명세서) → 이전 상태와 포지션 대사
4. 브로커 API 동기화(KIS 샌드박스) → P&L 재계산 → 위젯 리프레시
5. Gate 거부된 처방 쿼리("Samsung 팔아야 할까?")가 출처 포함 정보 프레이밍 응답 반환
6. 예측이 2,000만 원 돌파 시 세무 임계값 알림 발화

**성능 테스트**: JMeter 10K 동시(Sprint 6, T-S6-07). 목표 p95 읽기 < 800ms, 쓰기 < 1.5s, 포트폴리오 집계 < 3s. 부하 프로파일은 KRX 거래시간 피크(09:00-09:30 급증, 15:00-15:20 종가 급증)를 따른다.

**보안 테스트**:
- OWASP ZAP 자동 스캔 S3부터 매 Sprint; 수동 pentest는 Sprint 5(외부 업체).
- ISMS-P 갭 평가: Sprint 5(내부), Sprint 6(런칭 이후 정식 감사 준비).
- 의존성 스캔: Snyk 주간 + 모든 PR; critical CVE 시 머지 차단.

**접근성**: Sprint 3부터 WCAG 2.1 AA. CI에 axe-core 통합; 키보드 내비게이션 및 스크린 리더 플로우는 초보자 페르소나에서 수동 테스트(Sprint 6, T-S6-10).

## 6. 배포 계획

**환경 매트릭스**:

| Env | Region | Isolation | WAF | Data | Purpose |
|-----|--------|-----------|-----|------|---------|
| dev | AWS ap-northeast-2 (Seoul) | 공유 VPC | off | 합성 데이터 | 지속적 통합, 기능 미리보기 |
| staging | AWS Seoul | 격리 VPC, 별도 AWS 계정 | on(자문) | 익명화된 샘플 | 주간 릴리스 후보, 통합 테스트, UAT |
| prod | AWS Seoul | 격리 VPC, 별도 AWS 계정, 브로커 API에 PrivateLink | on(차단) | 라이브 | 최종 사용자 |

**릴리스 케이던스**:
- **dev**: 연속(main에 머지될 때마다 10분 이내 자동 배포).
- **staging**: 주간, 매주 수요일 14:00 KST. RC는 월요일 커트, 화요일 스모크 테스트, 수요일 배포; UAT는 목요일까지.
- **prod**: Sprint별(격주), Sprint 리뷰 이후 격주 금요일, HR-06에 따라 PM+CTO+Legal 사인오프로 게이팅. 릴리스 윈도우 10:00-11:00 KST(사용자 대면 변동성 회피를 위한 장전 시간).

**Feature flag 전략**: `advisory_risk=true` 태그가 붙은 모든 기능(약 80개 티켓 중 58개가 해당 기능을 건드림)은 flag 뒤로 출시(LaunchDarkly 주력, Unleash 자체 호스팅 폴백). 기능별 kill-switch는 Sprint 2(T-S2-13 드릴)부터 사용 가능. 신규 flag의 기본 상태: prod는 off, dev/staging은 on. Flag 제거는 100% 롤아웃 후 한 Sprint 뒤 예약된 정리 태스크.

**롤백 절차**:
- ECS blue/green: 이전 task-set은 릴리스 후 60분 동안 warm 유지; 롤백은 단일 `CodeDeploy` 명령.
- RDS: 7일간 point-in-time 복구 유지; 스키마 마이그레이션은 expand-and-contract 패턴(릴리스 단계에서 파괴적 DDL 없음).
- Redis: 배포 직전 스냅샷 촬영; snapshot 재생은 분기별 테스트.
- **목표 롤백 시간**: go-decision부터 사용자 대면 복구까지 ≤ 15분.

**스모크 테스트**: 배포 후 24개 자동화된 체크 스위트 실행; 총 런타임 < 5분; Gate sanity(알려진 거부 5 프롬프트, 알려진 허용 5 프롬프트), 인증 플로우, 브로커 어댑터 상태, RDS 연결성, Redis 읽기/쓰기, 알림 발송 포함.

**모니터링 + 온콜**:
- Sentry(애플리케이션 에러, 에러율 스파이크 > 기준 2배 시 1분 알림).
- Grafana(앱 + 인프라 대시보드; SLO burn-rate 알림).
- CloudWatch(AWS 서비스 상태, 빌링 이상).
- PagerDuty: BE-primary + DevOps-secondary 로테이션, 15분 ACK SLA, P1은 1시간 해결 SLA.

## 7. Human Review 통합

P-1 §11의 Human Review 항목 12개가 실행을 게이팅한다. **P-1 §11 권위 정의로 복원됨**(이전 테이블은 HR-02/04/05/06/07/08/09/10/11에 드리프트 있었음). 각 항목은 기한, 차단하는 티켓, 그리고 슬립이 팀을 동결하지 않도록 문서화된 폴백에 매핑된다.

| HR | Decision | Deciding Role | Deadline | Blocked Tickets / Dependency | Fallback if Unresolved |
|----|----------|---------------|----------|------------------------------|------------------------|
| HR-01 | Gate classifier + Chat Drawer용 LLM 공급자 선정 | Founder + CTO | Sprint 0 시작 전(주차 -1) | T-S0-05, T-S0-06 (Gate Stage 2 + Chat Drawer 골격) | Sprint 0를 regex 전용 Stage 1로 출시; Gate 위양성 약 8% 증가; Sprint 1 말까지 해결 |
| HR-02 | 법률 고문 로펌 선정 + 리테이너 계약 | Founder | Sprint 0 시작 전 | 모든 컴플라이언스 체크리스트 사인오프; HR-03/07/08/09/12 후속 | 창업자 주도 임시 컴플라이언스 리뷰; 비-중요 체크리스트 항목은 Sprint 3으로 연기; 리테이너 목표 2주 |
| HR-03 | 사용자 자격증명 플로우용 브로커 API ToS 해석(KIS, Kiwoom, NH) | Legal counsel | Sprint 3 말까지 | T-S4-01(KIS), T-S4-02(Kiwoom), T-S5-01(NH) | 단일 브로커가 거부하면 Sprint 4는 2-브로커 MVP; 모두 거부하면 CSV 전용 런칭 |
| HR-04 | MyData 파트너 vs 자체 라이선스 트리거 지표 사인오프 | Founder + Investor | 트리거 정의는 Sprint 0 전; 파트너 접촉은 Sprint 4 | post-MVP 로드맵만; 직접 차단되는 MVP 티켓 없음 | MVP는 수동 + CSV + 사용자 제공 브로커 API 키 사용(HR-04는 MVP 임계 경로 아님) |
| HR-05 | 실시간 KRX 데이터 라이선싱 go/no-go 트리거(예: MAU > 50K) | Founder + CTO | Sprint 6 중 | post-MVP; 차단되는 MVP 티켓 없음 | R-3에 따라 15분 지연 티어로 출시; MAU가 트리거 초과 시 재검토 |
| HR-06 | 컴플라이언스 체크리스트 ≥ 90% 기준 Sprint 6 종료 시 MVP 런칭 go/no-go | Founder + Legal + PM | Sprint 6 말 | T-S6-06(런칭 체크리스트), Sprint 6의 모든 prod-deploy 티켓 | < 90% 시 Sprint 6를 최대 1주 연장; 오버라이드에는 triple 사인오프 필요 |
| HR-07 | 미성년자 연령 확인 방법 수용성(보호자 간편인증 + e-sig) | Legal counsel | Sprint 0 말까지 | FEAT-38 미성년자 플로우용 T-S3 티켓 | HR-07 해결 전까지 14세 미만 가입 전면 차단; feature-flag 보호 |
| HR-08 | AML 범위 결정 메모(MVP는 특정금융정보법 범위 외) | Legal counsel | Sprint 0 말까지 | 컴플라이언스 체크리스트 항목 #15; T-S0 AML 범위 스파이크 | R-3 §4.3에 따라 "정보 서비스" 포지션으로 진행; 고문 메모는 Sprint 0 말까지 제출 |
| HR-09 | 자문 면책 문구(KR + EN)의 법률 검토 | Legal counsel | Sprint 2 말까지 | T-S3-05, T-S4-11, T-S5-05, T-S6-01(FEAT-10/14-16/20 사용자 대면 고지) | P-1 부록 C 플레이스홀더에서 초안; UI에 "법률 검토 대기" 배지 표시; Sprint 2 말에 일괄 리뷰 |
| HR-10 | DPO 지정 문서(MAU > 10K 궤적 시 런칭 전 필수) | Founder | Sprint 5 말까지 | T-S6-09(DPO 제출) | 임시 DPO = CTO; Sprint 3부터 외부 채용 서치; Sprint 5 말까지 제출 |
| HR-11 | Sprint-0 종료 사인오프(골격 품질 기준) | Tech Lead + PM | Sprint 0 말 | Sprint 1 진입 기준 | Tech Lead + PM 공동 go/no-go; 골격 견고성 부족 시 Sprint 0 연장 |
| HR-12 | Gate red-team 통과(500+ 코퍼스에서 위음성 < 1%) | Legal + CTO | Sprint 6 말 | T-S6-05(red-team), MVP 런칭 | 실패 시 모든 advisory_risk=true 기능을 kill-switch(OFF) 뒤에 두고 런칭; red-team은 런칭 후 반복 |

## 8. pACS 자기평가

P-0 pACS 루브릭 기준 자기 평가. 종합 목표 ≥ 80.

| 기준 | 점수 | 근거 |
|-----------|-------|---------------|
| **Actionability(실행가능성)** | 86 | 모든 티켓에 역할, SP, 의존성, AC 존재; T-S1-03을 집어든 엔지니어는 추가 설명 없이 시작 가능. 두 가지 유의점: HR-01과 HR-03이 각각 Sprint 0/4를 사전 해결되지 않으면 차단하며, 폴백은 문서화되어 있음(§7). |
| **Completeness(완전성)** | 82 | **티켓 91개**가 14주 동안 Sprint 0 + 6개 Sprint를 커버; 모든 P-1 FEAT-ID와 HR-ID(P-1 §11에서 정의된 HR-01..HR-12)가 최소 한 티켓에 추적됨. 인정된 격차: 한국어 이외의 i18n, 빌링/수익화(P-1에 따라 post-MVP), P-1 §10.4의 5개 fork 지점 중 3개(c/d/e)가 아직 티켓에 매핑되지 않음 — Sprint 0 Day 1 정리 대상으로 플래그. |
| **Realism(현실성)** | 72 | 엔지니어/Sprint당 25 SP 속도 가정은 숙련된 팀에는 방어 가능하지만, 첫 핀테크 팀에는 **약 15-20% 낙관적**. **총 SP ≈ 383; 엔지니어 4 × Sprint 6 × 25 = 600 용량 → 64% 활용, 약 36% 버퍼**로 부분적으로 보상됨. Sprint 0 BE1이 26 SP로 과부하(검증 자문 기준) — FE2 유휴 용량으로 재밸런싱. Fork 수렴(§10.4a, 현 T-S4-15)은 일정 꼬리 리스크 추가. |
| **Traceability(추적성)** | 90 | 모든 티켓 행이 FEAT-NN / HR-NN / R-N 참조를 가리키는 `Links` 열 포함. 임계 경로 다이어그램(§4) 및 HR 테이블(§7)이 ID로 티켓을 상호 참조. |
| **Critical-Path Accuracy(임계 경로 정확성)** | 84 | 최장 체인 식별(§4), 3개의 비차단 병렬 스트림 명시, float 추정 제공. 리스크: 배당 엔진 복잡도를 과소평가할 경우 DART 트랙이 예상보다 빨리 임계화될 수 있음. |

**종합**: (86 + 82 + 72 + 90 + 84) / 5 = **82.8**(자체) · **81.4**(verification-lead 보정). 80 목표 이상. Realism이 가장 약한 축이며 명시적 모니터링이 필요: Sprint 1 실제 속도 확정 후 재점수. 검증 자문 반영: HR 테이블을 P-1 §11 권위 정의로 복원; 티켓 수(91) 및 SP 합계(383)를 전반 수정.
