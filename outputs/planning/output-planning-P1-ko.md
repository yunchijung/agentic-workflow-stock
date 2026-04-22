<!-- P-1 Korean Translation (Product Architecture & Feature Specification) -->
<!-- Source: outputs/planning/output-planning-P1-en.md (1,276 lines) -->
<!-- Translation date: 2026-04-22 -->
<!-- Translation method: 3 parallel chunks (chunk 1 lines 1-507, chunk 2 lines 508-992, chunk 3 lines 993-1276) -->
<!-- pACS translation scores: chunk1 87/100, chunk2 88/100, chunk3 87/100, composite ~87 -->
<!-- Source verification: L0-L2 PASS WITH ADVISORIES (84/100) — verification report at outputs/verification/output-verify-P-1-en.md -->
<!-- Downstream: authoritative input for P-2 (Roadmap), P-3 (Risk), I-1..I-4 (Implementation) -->

# P-1: 제품 아키텍처 및 기능 명세 — Planning 종합

## 한국 개인 투자자를 위한 개인 투자자 포트폴리오 관리 웹앱

**Step ID**: P-1 (planning 종합 절반 — planning-lead 역할)
**Agent**: planning-lead (P-1 팀의 두 번째 역할; workflow-architect의 아키텍처를 종합)
**Date**: 2026-04-22
**Status**: 정식 planning 산출물 — P-2(로드맵), P-3(리스크), I-1..I-4(구현)의 권위 있는 입력
**Language**: English (권위 본)
**Depends on**: R-1(시장), R-2(기술), R-3(규제), R-3 검증 보고서, `outputs/architecture/output-arch-P-1-en.md` (아키텍트 절반 — 1,430줄, 86/100 pACS)

**아키텍처 문서와의 관계**: 아키텍트 문서(`output-arch-P-1-en.md`)는 시스템 아키텍처, Feature Registry 스키마(§3), DB 스키마(§5), API 설계(§6), 컴플라이언스 계층(§7), 컴포넌트 계층 구조(§8), 태스크 그래프(§10), 리스크 레지스터(§11)에 대해 권위를 갖는다. 본 planning 종합은 해당 섹션들을 인용하며 다음을 추가한다: 검증 가능한 수용 기준을 갖춘 우선순위화된 기능 명세, Sprint 캘린더, 컴플라이언스 배포 체크리스트, 데이터 계약, 그리고 아키텍트가 유보한 세 가지 Open Questions에 대한 답변.

---

## 1. Executive Summary

본 제품은 `output-arch-P-1-en.md §2–§3`에 따라 **Schema-driven Hybrid Interface(스키마 기반 하이브리드 인터페이스)**(얇은 UI 셸 + Feature Registry + Prescriptive-Advice Gate)로 아키텍트된, 한국 개인 투자자를 위한 **브로커리지 독립형·KRX 네이티브 포트폴리오 관리 웹앱**이다. MVP 상한선은 법적으로 **"정보 + 분석 + 교육"**으로 엄격히 제한되어 — 개인화된 매수/매도/보유 처방은 제공하지 않음 — R-3 §1.2에 따라 제품은 투자자문업 기준선 미만으로 운영되며 2.5억 원 자본금 요건 및 금융위원회(FSC) 등록 부담을 회피한다. MVP 형태는 다음과 같다: **6개 2주 Sprint에 걸친 34개 기능(2주 Sprint 0 이후 12주)**, 페르소나 순서로 Sprint 1–3의 Consolidator(통합자)(R-1 §3.1)부터 Sprint 4–5의 Optimizer(최적화자)(R-1 §3.2)를 거쳐 Sprint 6의 초보자(Beginner)(R-1 §3.3)까지 배치되며, 아키텍트 §10.4(a)에 따라 Sprint 4 동안 병렬로 분기된 브로커 어댑터(KIS/Kiwoom/NH)가 함께 개발된다. I-1이 시작되기 전, 일곱 가지 인간 의사결정이 반드시 해결되어야 한다(§11): LLM 공급자 선정, 법률 고문 리테이너 계약, 브로커 ToS 법적 해석, MyData(본인신용정보관리업) 파트너 숏리스트 승인, 미성년자 연령 확인 방법 승인, 실시간 데이터 트리거 지표, 컴플라이언스 체크리스트 90% 이상 달성 시 MVP go/no-go 게이트. 계획의 핵심은 단일 스키마 기반 SOT로서의 Feature Registry(기능 레지스트리)와, 횡단 인터셉터로서의 Prescriptive-Advice Gate(처방적 자문 게이트)이며 — 두 가지 모두 고객 대면 기능이 구축되기 전 Sprint 0 말까지 정비되어야 한다.

---

## 2. 제품 범위 및 포지셔닝

### 2.1 제품 한 줄 정의 (주요 페르소나: Consolidator 3.1)

> **"원화로, 모든 증권사에서 보유한 모든 주식을 한눈에 — 한국 세무 명확성과 제로 처방으로."**

이 한 줄 정의는 김지훈(R-1 §3.1, 28–42세, 2–3개 증권 계좌, 3,000만–1.5억 원 포트폴리오, 연봉 4,000만–8,000만 원)을 겨냥해 조정되었다. "모든 증권사"라는 문구는 크로스-브로커리지 통합을 약속하며(R-1 §2.1, 가장 많이 언급된 단일 격차); "원화로"는 FX 영향 맹점을 해결하고(R-1 §4.4); "한국 세무 명확성"은 해외주식 양도소득 관련 고충에 답하며(R-1 §2.2); "제로 처방"은 첫인상부터 사용자의 멘탈 모델에 규제 경계선을 설정한다.

### 2.2 페르소나별 가치 제안

| 페르소나 | R-1 § | 해결하는 주요 고충 | MVP 기능 세트 (페르소나 가중) |
|---------|-------|-------------------------|------------------------------------|
| **3.1 The Consolidator** (주요) | R-1 §3.1 | 증권사 전반의 전체 포트폴리오를 볼 수 없음 | FEAT-01..07(수동/CSV/브로커-API 통합), FEAT-08(실제 KRW 성과), FEAT-12–13(배당 캘린더 + 공시), FEAT-16(해외 세무) |
| **3.2 The Optimizer** (보조) | R-1 §3.2 | 계좌 전반의 자산 배분 분석 도구 부재 | FEAT-09(섹터 배분), FEAT-10(집중도), FEAT-11(리스크 지표 Sharpe/변동성/MDD), FEAT-18(ETF 비교), FEAT-19(벤치마크), FEAT-20(목표 드리프트) |
| **3.3 The Beginner** (3순위) | R-1 §3.3 | "나 제대로 하고 있는 거 맞나?" — 과부하 없는 가이드 원함 | FEAT-21(교육용 채팅), FEAT-17(ISA/IRP 계산), 쉬운 언어 프레이밍으로 FEAT-10/11에서 파생되는 포트폴리오 건강도 |

### 2.3 명시적 비범위 (MVP)

R-3 §10.1 NO-GO 목록 및 아키텍트 §4.2 분류 원칙에 따라, 다음은 **MVP 범위에서 명시적으로 제외**된다:

1. 개인화된 매수/매도/보유 추천(투자자문업 발동 — R-3 §1.2).
2. 자동화된 세금 손실 수확(tax-loss harvesting) 처방(자문 상한선 초과 — R-3 §6.3).
3. 로보어드바이저 일임 포트폴리오 관리(Koscom RATB(로보어드바이저 테스트베드) 필요 — R-3 §1.3).
4. 실시간 KRX 시세(코스콤(Koscom) 상용 라이선스 필요 — R-3 §3.1; MVP는 15분 지연 데이터 제공).
5. MyData(본인신용정보관리업) 크로스-브로커리지 자동 집계(5억 원 + 라이선스 필요 — R-3 §4.1; MVP는 수동 + CSV + 사용자별 브로커 API 키 사용).
6. FnGuide 펀더멘털의 최종 사용자 노출(기본 구독은 소비자 노출 금지 — R-3 §5.1, 검증 보고서 Finding #2).
7. 프로덕션 데이터 소스로서의 Yahoo Finance / Google Finance(ToS + 신뢰성 — R-3 §5.3).
8. 커뮤니티 / 소셜 포트폴리오 공유(비조정 UGC는 유사투자자문업 리스크 — R-3 §10.3).
9. 암호화폐 보유(2027년 암호화폐 과세 명확화까지 유예 — R-3 §6.1; AML 강화).
10. 영문 UI / EU 사용자(GDPR 지역 범위 외 유지 — R-3 §2.6).
11. 모바일 네이티브 앱(R-2 §1에 따라 웹 우선; 모바일은 MVP 이후 유예).
12. 모든 종류의 주문 실행(투자중개업 발동 가능).
13. 사용자 자금 수탁(전자금융거래법(EFTA)/특정금융정보법 범위 강화 발동 — R-3 §2.3).

---

## 3. 기능 명세 (정식 MVP — 20개 기능)

이는 I-1..I-4를 위한 권위 있는 기능 목록이다. 각 기능은 수용 기준을 통해 독립적으로 검증 가능하다. 20개 모두에 대한 레지스트리 항목은 I-1 동안 `feature_registry`에 시드되어야 한다(아키텍트 §5.2).

### 3.1 MVP 기능 (Sprint 순서)

#### FEAT-01: 포트폴리오 개요 위젯
- **feature_id**: `portfolio.overview_widget`
- **name**: Portfolio Overview
- **description**: 총액, 당일 손익, 총 수익률을 KRW로 표시, 지연 시세에서 60초마다 새로고침.
- **persona_primary**: 3.1 Consolidator
- **value_proposition**: "지금 내 총 포트폴리오 가치는 얼마인가?"에 대한 한눈에 답하는 단일 창구.
- **ui_hint**: `widget` (아키텍트 §3.3)
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/portfolios/{id}/overview`는 아키텍트 §6.3에 따라 `{total_value_krw, day_pnl_krw, total_pnl_krw, as_of}`를 반환한다.
  2. 위젯이 대시보드에 p95 서버 응답 < 200 ms로 렌더링된다(아키텍트 §2.3 NFR).
  3. 값이 (holdings.quantity × latest_quote) + cash의 합계와 정확히 일치해야 하며, 단위 테스트에서 고정 포트폴리오에 대해 검증된다.
  4. `as_of`가 15분 초과 경과 시 stale-quote 배지가 표시된다.
  5. 레지스트리 항목이 `ui_hint=widget`, `risk_level=low`, `advisory_risk=false`로 존재한다.
- **dependencies**: FEAT-02(holdings), FEAT-24(auth), FEAT-35(KRX 지연 어댑터 인프라).
- **sprint_target**: Sprint 2

#### FEAT-02: 보유 종목 리스트
- **feature_id**: `portfolio.holdings`
- **name**: Holdings List
- **description**: 티커, 종목명(한국어 + 영어), 수량, 평균 단가, 현재 시세, 포지션 가치, 미실현 손익을 포함한 모든 현재 포지션 목록.
- **persona_primary**: 3.1
- **value_proposition**: "내가 무엇을 보유하고 있는가"에 대한 정식 뷰.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. 엔드포인트 `GET /api/v1/portfolios/{id}/holdings`는 아키텍트 §5.2 HOLDINGS 테이블에 따라 배열을 반환한다.
  2. 비원화 보유분에 대해 KRW와 원통화 가치가 모두 렌더링된다.
  3. 각 행은 티커를 통해 DART 공시(FEAT-13)로 연결된다.
  4. 빈 상태는 온보딩 CTA(거래 추가 / CSV 가져오기)를 표시한다.
  5. 가치, 손익률, 티커로 정렬 가능.
- **dependencies**: FEAT-24(auth), FEAT-03 또는 FEAT-05(데이터 수집).
- **sprint_target**: Sprint 2

#### FEAT-03: 거래 추가 (수동)
- **feature_id**: `portfolio.add_transaction`
- **name**: Add Transaction
- **description**: 매수/매도/배당/분할/신주인수권 거래를 수동으로 기록하는 폼.
- **persona_primary**: 3.1
- **value_proposition**: 브로커 API / CSV 연결 전 제로 장벽 온보딩.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. 폼은 `input_schema`(아키텍트 §3.6 Example 2)로부터 Form Generator를 통해 렌더링되며 — 기능별 UI 코드가 없다.
  2. POST `/api/v1/portfolios/{id}/transactions`가 `transactions` 테이블(아키텍트 §5.2)에 행을 영속화하고 `holdings`(portfolio_id+ticker+exchange에 대해 unique)를 갱신한다.
  3. 검증 오류가 필드별로 표면화된다(Zod 클라이언트 + 서버).
  4. 아키텍트 §7.2에 따라 feature_id + user_id + 요청 페이로드(PII 제거)가 포함된 감사 로그 행이 기록된다.
  5. 5분 이내에는 step-up 없이 Undo/삭제 가능(이후에는 편집 제한이 강화된다).
- **dependencies**: FEAT-24(auth), FEAT-34(Form Generator), Feature Registry(I-1).
- **sprint_target**: Sprint 1

#### FEAT-04: 거래 수정/삭제
- **feature_id**: `portfolio.mutate_transaction`
- **name**: Edit / Delete Transaction
- **description**: 이전에 기록된 거래를 수정하거나 제거.
- **persona_primary**: 3.1
- **value_proposition**: 전체 이력을 수동으로 재기입할 필요 없이 실수를 정정.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. PATCH 및 DELETE 엔드포인트는 불변성을 보존한다: 실제 구현은 수정값을 갖는 새 행을 생성하고 원본을 soft-delete한다; 과거 `transactions`의 제자리 변경은 금지된다(감사 요건).
  2. 삭제는 2초 이내에 holdings 재계산으로 전파된다.
  3. 감사 로그는 변경 전+후 값을 표시한다.
  4. 5분 이후에는 step-up 인증이 필요하다.
- **dependencies**: FEAT-03.
- **sprint_target**: Sprint 1

#### FEAT-05: CSV 명세서 가져오기 (상위 5개 증권사 + 범용)
- **feature_id**: `portfolio.csv_import`
- **name**: CSV Statement Import
- **description**: 증권사에서 내보낸 거래 CSV 업로드; 파서가 헤더 휴리스틱으로 증권사를 감지하고 정식 Transaction 형태로 정규화.
- **persona_primary**: 3.1
- **value_proposition**: 수년의 이력을 몇 분 안에 백필; R-1 §2.2 "수동 스프레드시트" 고충을 한 단계로 해결.
- **ui_hint**: form
- **risk_level**: high
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [csv_upload, internal]
- **acceptance_criteria**:
  1. 지원 증권사: Kiwoom, Samsung, NH, Mirae Asset, KB, 그리고 그 외에 대한 범용 컬럼 매핑 UI(아키텍트 §9.4).
  2. 파일 업로드는 SSE-KMS가 적용된 S3 ap-northeast-2로 이루어진다(아키텍트 §2.4).
  3. Worker ECS 태스크가 비동기로 파싱; 오류 보고서가 행별 실패를 표시.
  4. 업로드 전 step-up 인증이 필요하다(아키텍트 §3.4, high risk_level).
  5. 멱등성: 동일 파일(sha256) 재업로드 시 기존 import_id 반환; 중복 거래 없음.
  6. 성공적 가져오기 후 원시 S3 객체 삭제(아키텍트 §5.2 csv_imports 주석).
  7. 레이블된 50개 이상의 실제 명세서 테스트 코퍼스에서 감지 휴리스틱 정확도 ≥ 95%(fork §10.4(b): 규칙 기반 vs. 소형 ML).
- **dependencies**: FEAT-24(auth+step-up), FEAT-25(PIPA 동의), S3/KMS 인프라.
- **sprint_target**: Sprint 3

#### FEAT-06: 브로커 API 자격증명 연결
- **feature_id**: `account.link_broker_api`
- **name**: Link Broker API Credentials
- **description**: 사용자가 KIS/Kiwoom/NH/eBest app_key + app_secret 제공; Secrets Manager(KMS ap-northeast-2)에 envelope-encrypted되어 저장.
- **persona_primary**: 3.1
- **value_proposition**: "내가 입력하지 않아도 자동으로 내 포지션을 가져오기."
- **ui_hint**: form
- **risk_level**: high
- **advisory_risk**: false
- **license_required**: none (사용자 자격증명 흐름; 아키텍트 §9.3; R-3 §4.2)
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. POST `/api/v1/accounts/broker-credentials`는 아키텍트 §3.6 Example 3에 따라 `{broker, app_key, app_secret, account_alias}`를 수락한다.
  2. 비밀값은 ap-northeast-2의 KMS CMK로 암호화; 원시값은 절대 로깅되지 않음; 접근은 아키텍트 §6.4에 따라 step-up 인증으로 게이팅.
  3. 영속화 전 브로커 API에 테스트 호출로 자격증명 검증; 실패 시 구조화된 오류 반환.
  4. 감사 로그는 연결/교체/해지 이벤트를 3년 보존한다(PIPA 시행령 — R-3 §7.4).
  5. 사용자는 자격증명을 나열·교체·해지할 수 있으며; 해지는 60초 이내에 암호화된 블롭을 제거한다.
  6. 폼 제출 전 명시적 동의 `personal_info` + `credit_info`가 필요하다(아키텍트 §7.2 동의 세분성).
- **dependencies**: FEAT-24(auth+step-up), FEAT-25(PIPA 동의), KMS/Secrets Manager 인프라, **[HUMAN REVIEW] broker ToS interpretation**.
- **sprint_target**: Sprint 4

#### FEAT-07: 브로커 API로부터 동기화 (온디맨드)
- **feature_id**: `account.broker_sync`
- **name**: Sync from Broker
- **description**: 저장된 자격증명으로 사용자 브로커에서 현재 보유 종목 + 최근 거래를 가져옴.
- **persona_primary**: 3.1
- **value_proposition**: 한 번의 클릭으로 포트폴리오를 최신 상태로 유지; 더 이상 수동 입력 없음.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [kis_user, kiwoom_user, nh_user, ebest_user]
- **acceptance_criteria**:
  1. POST `/api/v1/accounts/broker-credentials/{id}/sync`는 공급자 독립적 `BrokerAdapter` 인터페이스(아키텍트 §9.3)를 통해 보유 종목을 가져온다.
  2. 중복 제거 로직: DB에 이미 있는 거래(broker + exchange + 체결 타임스탬프 + ticker + qty + price 기준)는 건너뜀.
  3. 아키텍트 §2.3에 따른 Rate limit: 사용자당 시간당 최대 10회; 서버 사이드 Redis 카운터.
  4. 브로커 장애 / 5xx는 circuit-breaker를 발동하고 사용자 대면 "Try later" 배너 표시; 부분 상태 보유 없음.
  5. 읽기 전용: `BrokerAdapter`는 타입 레벨에서 주문 배치 메서드 표면이 없다(아키텍트 §9.3).
  6. MVP에서 KIS 및 Kiwoom 작동; NH는 Sprint 5 fast-follow로(분기됨 — 아키텍트 §10.4(a)).
- **dependencies**: FEAT-06, fork 해결.
- **sprint_target**: Sprint 4

#### FEAT-08: 실제 성과 귀속 (KRW, FX 인식)
- **feature_id**: `analytics.true_performance_krw`
- **name**: True Performance (KRW)
- **description**: 각 포지션 및 포트폴리오 전체에 대해 자본이득, 배당, FX 효과, 수수료를 분리한 총 수익.
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: R-1 §4.4 "내 주식이 오른 건가 달러가 오른 건가?"에 답함 — 모든 한국 도구 대비 고유.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false (순수하게 후행적; 처방적이지 않음)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/analytics/performance`는 `{total_return_pct, capital_gain_pct, dividend_pct, fx_impact_pct, fee_drag_pct, by_position[]}`를 반환한다.
  2. 계산은 `fx_rates` 하이퍼테이블(아키텍트 §5.2)의 거래 체결일 FX 환율을 사용 — 현재 환율이 아님.
  3. 시간가중 및 자금가중 수익률이 모두 계산됨; UI는 기본적으로 TWR을 표시하고 토글 시 MWR.
  4. 모든 화폐 산술은 `decimal.js`를 사용 — ESLint 규칙이 화폐 컬럼에 대한 원시 float 연산을 차단(아키텍트 §11 Risk #9).
  5. 20개 이상의 수작업 계산 시나리오 단위 테스트 코퍼스가 소수점 2자리까지 정확히 통과.
  6. 벤치마크 비교(KOSPI, S&P-500-in-KRW, 60/40)가 인라인으로 렌더링됨(FEAT-19와 통합).
- **dependencies**: FEAT-01, FEAT-02, FX 수집 워커.
- **sprint_target**: Sprint 3

#### FEAT-09: 섹터/산업 배분
- **feature_id**: `analytics.sector_allocation`
- **name**: Sector Allocation
- **description**: WICS 섹터(국내) 및 GICS 섹터(글로벌)별 배분 파이 차트 + 테이블 — 아키텍트 §5.2 TICKERS.
- **persona_primary**: 3.2 Optimizer
- **value_proposition**: "내가 반도체에 과도하게 집중되어 있는가?"에 KRX 네이티브 분류로 답함.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. GET `/api/v1/analytics/allocation?dimension=wics|gics|geo`.
  2. 파이 차트(Recharts) + 데이터 테이블; 비율 합계가 100.00 ± 0.01.
  3. 드릴다운 행 클릭 시 보유 종목 리스트를 해당 섹터로 필터링.
  4. 알 수 없는 섹터 티커는 명시적 플래그와 함께 "Unclassified"로 폴백.
- **dependencies**: FEAT-02, WICS/GICS 티커 보강 잡.
- **sprint_target**: Sprint 3

#### FEAT-10: 집중도 분석
- **feature_id**: `analytics.concentration_check`
- **name**: Concentration Analysis
- **description**: 일반 휴리스틱 임계값을 갖는 단일 종목·섹터·지역 집중도 지표.
- **persona_primary**: 3.2
- **value_proposition**: 거래를 처방하지 않고 숨겨진 리스크를 표면화.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: **true** (Prescriptive-Advice Gate를 반드시 통과 — 아키텍트 §3.5, §7.1)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. 출력 봉투에 Gate(아키텍트 §7.1.3)가 부가한 `advisory_notice: "This is information, not investment advice..."`(KR + EN) 포함.
  2. 큐레이션된 CI 테스트 코퍼스에서 분류기는 50개 허용 예시 출력에 대해 `gate.decision = allow`를, 50개 처방적 출력에 대해 `rewrite` 또는 `refuse`를 반환해야 한다(아키텍트 §7.1.4).
  3. 출력은 아키텍트 §7.1.4 허용 예시("Your portfolio is 65% concentrated in technology")의 표현을 사용 — 금지 표현("Sell X")은 결코 사용하지 않음.
  4. 단일 종목 임계값이 보인다: "positions > 10% of portfolio are above the 65th-percentile concentration heuristic"(일반 규칙이며 개인화 조언 아님).
  5. 아키텍트 §7.1.3 stage 5에 따라 모든 호출에 Gate 감사 로그 행이 기록됨.
- **dependencies**: FEAT-02, Prescriptive-Advice Gate(I-1), Gate 테스트 코퍼스.
- **sprint_target**: Sprint 4

#### FEAT-11: 리스크 지표 (변동성, Sharpe, 최대 낙폭)
- **feature_id**: `analytics.risk_metrics`
- **name**: Risk Metrics
- **description**: 변동성(연율화), Sharpe 비율, Sortino 비율, 최대 낙폭 — TimescaleDB 스냅샷에서 계산.
- **persona_primary**: 3.2
- **value_proposition**: 기관급 지표를 기관급 비용 없이(R-1 §3.2).
- **ui_hint**: palette+form
- **risk_level**: low
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. POST `/api/v1/analytics/risk-metrics`에 `{portfolio_id, window: "1y"|"3y"|"5y", risk_free_rate?}`.
  2. Risk-free rate는 기본적으로 한국은행(BOK) 기준금리(하드코딩된 월별 테이블; 문서화됨).
  3. 모든 지표는 `portfolio_snapshots` 하이퍼테이블(아키텍트 §5.2)에서 계산; 스냅샷이 30개 미만인 경우 `transactions`로부터의 재구성으로 폴백(cold-start).
  4. 출력 봉투는 Prescriptive-Advice Gate를 통과; 표현은 "your 1y Sharpe is 0.92, sector median is 0.78"(정보성) 수준 유지.
  5. 봉투의 신뢰도 점수는 스냅샷 수를 반영(스냅샷이 적을수록 → 신뢰도 낮음).
- **dependencies**: FEAT-08, FEAT-30(스냅샷).
- **sprint_target**: Sprint 4

#### FEAT-12: 한국 배당 캘린더 + 배당락일 알림
- **feature_id**: `market.dividend_calendar`
- **name**: Dividend Calendar
- **description**: 한국 보유 종목의 다가오는 배당락일, 기준일, 지급일; 한국 특유의 사전 발표 배당락일 특이사항(R-3 §3.4) 모델링.
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: KRX 특유의 배당 또는 배당락일 특이사항을 놓치지 않음.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [dart, krx_delayed, internal]
- **acceptance_criteria**:
  1. 일일 수집 잡이 DART + KRX로부터 `corporate_actions`를 채움(아키텍트 §5.2).
  2. 위젯은 사용자 보유 종목에 한해 향후 7/30/90일 배당락일을 표시.
  3. 배당락일 계산은 한국 규칙(발표 전 회계 분기 마감 직전 영업일)을 따름.
  4. 알림(FEAT-31)은 배당락일 T-2 영업일 전에 발생.
- **dependencies**: FEAT-02, DART 클라이언트, FEAT-31.
- **sprint_target**: Sprint 5

#### FEAT-13: DART 공시 피드
- **feature_id**: `disclosure.latest_for_holdings`
- **name**: Disclosures for My Holdings
- **description**: 사용자의 현재 보유 종목으로 필터링된 DART 공시 스트림(아키텍트 §3.6 Example 7).
- **persona_primary**: 3.1
- **value_proposition**: 두 번째 탭 없이 실시간 기업 이벤트 인식.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [dart, internal]
- **acceptance_criteria**:
  1. 워커가 DART Open API를 15분 주기로 폴링(아키텍트 §9.1); Redis 15분 캐시.
  2. 위젯은 최근 10개 공시를 필터(중요/정기/전체)와 함께 표시.
  3. 출처 표기와 함께 DART 원문 페이지로 클릭-스루 딥링크(R-3 §3.2).
  4. DART 발행에서 위젯까지 지연시간 ≤ 15분 p95(아키텍트 §2.3).
- **dependencies**: FEAT-02, DART 클라이언트.
- **sprint_target**: Sprint 2

#### FEAT-14: 증권거래세 추정기
- **feature_id**: `tax.securities_transaction_est`
- **name**: 증권거래세 Estimator
- **description**: KOSPI/KOSDAQ 매도에 대한 블렌디드 0.20% 거래세 추정(R-3 §6.2).
- **persona_primary**: 3.1
- **value_proposition**: 다른 곳에서 매도 버튼을 누르기 전에 실제 순수익 파악.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. 입력: {ticker, proceeds_krw}; 출력: {tax_krw, net_proceeds_krw, rate_used}.
  2. 세율 테이블의 단일 진실 소스: 세무년도 적용 시점과 함께 커밋된 상수 파일; 업데이트는 PR + 코드 리뷰 필수.
  3. 면책 조항: "Estimation only — confirm with 세무사 for actual filing."
  4. Gate는 출력이 "sell X to save Y"가 아닌 정보로 표현되도록 보장.
- **dependencies**: Gate.
- **sprint_target**: Sprint 5

#### FEAT-15: 배당소득세 트래커 + 금융소득종합과세 임계값 알림
- **feature_id**: `tax.dividend_tracker`
- **name**: Dividend Tax Tracker
- **description**: 연초 이후 배당소득; 2,000만 원 금융소득종합과세 임계값 접근 시 알림(R-1 §4.2, R-3 §6.2).
- **persona_primary**: 3.2 + 3.1
- **value_proposition**: 모르는 사이에 임계값을 초과하는 것을 방지.
- **ui_hint**: widget+palette
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. YTD 배당소득 게이지가 2,000만 원의 50%/75%/90%/100%에서 표시.
  2. Notification Center(FEAT-31)를 통해 75% 및 90%에서 알림.
  3. 사용자가 기록한 경우 이자성 소득(예금, 채권) 포함; 그렇지 않으면 공시와 함께 배당만.
  4. 출력 봉투: "you are at KRW 18.3M of 20M threshold" — "reduce your next dividend payment"가 아님.
- **dependencies**: FEAT-02, Gate, FEAT-31.
- **sprint_target**: Sprint 5

#### FEAT-16: 해외주식 양도소득세 추정기
- **feature_id**: `tax.overseas_cap_gain_estimator`
- **name**: Overseas Cap Gains Estimator (22%)
- **description**: 연간 250만 원 공제를 포함한 22% 해외주식 양도소득세 추정(R-3 §6.2).
- **persona_primary**: 3.1
- **value_proposition**: R-1 §2.2의 최상위 고충 — 연말 세무 불안 해소.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. POST `/api/v1/tax/overseas-cap-gain`는 아키텍트 §3.6 Example 5에 따라 `{tax_year, include_unrealized_scenarios}`.
  2. 거래일 FX 환율로 FIFO 원가 기준에 따라 실현 이익 계산(R-1 §4.4).
  3. 연 1회 250만 원 공제 적용; 세금을 0으로 하한선 설정.
  4. 선택적 "what-if realize" 시나리오 모드는 명시적 "information, not advice" 프레이밍과 함께 제공.
  5. 다운로드 가능한 세무 보고용 CSV(신고 보조) — 완성된 신고서가 아님.
- **dependencies**: FEAT-08(FX 인식 성과), Gate.
- **sprint_target**: Sprint 5

#### FEAT-17: ISA / IRP 세제 혜택 계산기
- **feature_id**: `tax.isa_irp_benefit`
- **name**: ISA / IRP Benefit Calculator
- **description**: ISA(개인종합자산관리계좌) 및 IRP(개인형퇴직연금) 계좌 납입의 세제 혜택을 투영(R-3 §6.4).
- **persona_primary**: 3.3 Beginner + 3.2 Optimizer
- **value_proposition**: 초보자 이해를 Optimizer 행동으로 연결.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. 입력: annual_salary, planned_isa_contribution, planned_irp_contribution, existing_contributions_ytd.
  2. 출력은 200만 원(일반형) / 400만 원(서민형) ISA 한도 + 900만 원 IRP 공제 포함한 예상 세금 절감.
  3. 교육적 프레이밍만: "projected savings"이며 "you should contribute X"가 아님.
  4. 각 규칙의 국세청 공식 참조 링크.
- **dependencies**: Gate.
- **sprint_target**: Sprint 6

#### FEAT-18: 한국 ETF 비교
- **feature_id**: `etf.compare`
- **name**: ETF Comparison
- **description**: 동일 지수를 추종하는 2–6개 ETF(KODEX / TIGER / KBSTAR / SOL / ARIRANG)를 운용 보수, 추적 오차, AUM, 1년/3년 수익률 기준으로 나란히 비교(R-1 §2.2).
- **persona_primary**: 3.2 + 3.3
- **value_proposition**: 700개 이상의 한국 ETF가 존재; 이것이 노이즈를 압축.
- **ui_hint**: palette+form
- **risk_level**: low
- **advisory_risk**: false (비교 ≠ 추천)
- **license_required**: none
- **data_sources_needed**: [krx_delayed, dart]
- **acceptance_criteria**:
  1. POST `/api/v1/etf/compare`에 아키텍트 §3.6 Example 6에 따라 `{tickers: [2..6]}`.
  2. 매트릭스 뷰 + 오버레이 차트(TradingView Lightweight Charts — R-2 §6.1).
  3. 최저 운용 보수, 최저 추적 오차 강조(레이블만 — "이것을 고르세요"가 없음).
  4. 모든 ETF는 동일 기초 지수를 추종해야 함(아니면 검증 오류).
  5. 각 ETF에 대해 DART 자산운용사 KIID 데이터 표시.
- **dependencies**: FEAT-35(KRX 어댑터), DART 클라이언트.
- **sprint_target**: Sprint 6

#### FEAT-19: 벤치마크 비교
- **feature_id**: `analytics.benchmark_compare`
- **name**: Benchmark Comparison
- **description**: 포트폴리오 vs. KOSPI, KOSDAQ, S&P 500(KRW 환산), 60/40 혼합.
- **persona_primary**: 3.1 + 3.2
- **value_proposition**: "내가 시장을 이기고 있는가?"에 대한 맥락적 답.
- **ui_hint**: widget+palette
- **risk_level**: low
- **advisory_risk**: false
- **license_required**: none
- **data_sources_needed**: [krx_delayed, internal]
- **acceptance_criteria**:
  1. 시계열 차트가 포트폴리오 + 선택된 벤치마크에 대해 100으로 재기준화된 시리즈를 표시.
  2. S&P 500 벤치마크는 `fx_rates`의 일별 KRW/USD를 사용하여 KRW로 계산 — 현재 환율이 아님.
  3. 선택 가능한 창(1m/3m/YTD/1y/3y/5y).
  4. 값이 FEAT-08 성과 수치와 일치.
- **dependencies**: FEAT-08.
- **sprint_target**: Sprint 3

#### FEAT-20: 목표 배분 + 드리프트 뷰
- **feature_id**: `analytics.target_drift`
- **name**: Target Allocation & Drift
- **description**: 사용자가 버킷별 목표 배분을 선언; UI가 드리프트 표시 — 순수 정보성, 처방 없음(아키텍트 §7.6).
- **persona_primary**: 3.2
- **value_proposition**: 장기 의도를 가시화.
- **ui_hint**: palette+form
- **risk_level**: mid
- **advisory_risk**: true
- **license_required**: none
- **data_sources_needed**: [internal]
- **acceptance_criteria**:
  1. 사용자는 버킷별(섹터, 지역, 자산군) 목표를 설정; `target_allocations`(아키텍트 §5.2)에 저장.
  2. 드리프트는 수치적으로, 그리고 시각적으로(막대 diff) 표시.
  3. Gate는 "rebalance to X" 표현을 강제로 금지; 허용된 표현: "your US equity allocation is 48%, target 40%, drift +8 pp".
  4. 어느 버킷의 드리프트라도 5 pp 초과 시 일일 리마인더 — 정보성 알림만.
- **dependencies**: FEAT-09, Gate, FEAT-31.
- **sprint_target**: Sprint 6

### 3.2 지원 기능 (인프라/컴플라이언스 — 모두 MVP)

| feature_id | name | ui_hint | risk | advisory_risk | sprint_target |
|------------|------|---------|------|---------------|---------------|
| FEAT-21 `education.kr_tax_qa` | Educational Q&A Chat (non-personalized) | chat | low | **true** | Sprint 6 |
| FEAT-22 `chrome.command_palette` | Command Palette | chrome | n/a | n/a | Sprint 0 |
| FEAT-23 `chrome.chat_drawer` | Chat Drawer shell | chrome | n/a | n/a | Sprint 0 |
| FEAT-24 `auth.kakao_naver_oauth` | Kakao/Naver OAuth + session | auth | high | false | Sprint 0 |
| FEAT-25 `consent.pipa_center` | PIPA Consent Center | form | high | false | Sprint 0 |
| FEAT-26 `export.data_portability` | PIPA Data Export | form | high | false | Sprint 6 |
| FEAT-27 `account.delete` | PIPA Data Deletion / Closure | form | high | false | Sprint 6 |
| FEAT-28 `auth.stepup_kakaocert` | 간편인증 Step-Up | auth | high | false | Sprint 0 |
| FEAT-29 `audit.viewer` | User Audit Log Viewer | palette+form | low | false | Sprint 5 |
| FEAT-30 `portfolio.snapshot_history` | Snapshot history + time-travel | widget+palette | low | false | Sprint 4 |
| FEAT-31 `notification.center` | Notification Center | widget+palette | low | false | Sprint 5 |
| FEAT-32 `disclosure.major_holder_5pct_alert` | 5% 보고 awareness | widget+palette | low | true | Sprint 6 |
| FEAT-33 `admin.kill_switch` | Per-feature kill-switch (admin) | form | high | false | Sprint 0 |
| FEAT-34 `chrome.form_generator` | Schema-driven Form Generator | chrome | n/a | n/a | Sprint 0 |
| FEAT-35 `infra.krx_delayed_adapter` | KRX delayed-15min adapter | infra | n/a | n/a | Sprint 0 |
| FEAT-36 `infra.dart_client` | DART Open API client | infra | n/a | n/a | Sprint 0 |
| FEAT-37 `infra.pag` | Prescriptive-Advice Gate (rule + LLM classifier) | infra | n/a | n/a | Sprint 0 |
| FEAT-38 `account.minor_consent` | Minor-age consent flow (PIPA Art. 22-2) | form | high | false | Sprint 0 |

각 행의 수용 기준은 아키텍트 §3.6 예시 및 §7 컴플라이언스가 강제하는 골격 형태이다. 위의 전체 행(FEAT-01..20)은 배포 가능한 사용자 대면 제품이며; FEAT-21..38은 사용자 대면 Sprint를 가능하게 하기 위해 Sprint 0(또는 인용된 시점)에 반드시 안착해야 하는 인프라 + 컴플라이언스 근간이다.

### 3.3 Post-MVP 백로그 (10+)

아키텍트 §4.1(post-MVP 행 35–45), R-3 §10.3 재프레이밍, R-1 §4.6 보너스에 따라:

| ID | 기능 | 라이선스 / 트리거 |
|----|---------|-------------------|
| POST-01 | 실시간 KRX 시세 | 코스콤(Koscom) 상용 라이선스; 트리거: MAU > 50K |
| POST-02 | MyData 크로스-브로커리지 집계 | MyData(본인신용정보관리업) 라이선스 또는 파트너; 트리거: MAU > 20K |
| POST-03 | 규칙 기반 리밸런싱 제안(정보성만) | 법률 검토된 템플릿만 |
| POST-04 | 개인화된 리밸런싱 처방 | 투자자문업 자본시장법(FSCMA) 등록 — Series A+ 결정 |
| POST-05 | 자동화된 세금 손실 수확 처방 | 투자자문업 자본시장법(FSCMA) — Series A+ |
| POST-06 | 로보어드바이저 일임 포트폴리오 | 코스콤(Koscom) RATB(로보어드바이저 테스트베드) + 투자일임업 라이선스 — 장기 |
| POST-07 | 커뮤니티/소셜 포트폴리오 공유(조정됨) | UGC가 선을 넘을 경우 유사투자자문업 신고 |
| POST-08 | FnGuide Data Feed 통합 | 상용 Data Feed 계약 |
| POST-09 | 암호화폐 보유(2027년 과세 명확화 이후) | 특정금융정보법에 따른 AML 강화 |
| POST-10 | 영문 UI / 외국인 거주자 지원 | GDPR 대비 |
| POST-11 | 모바일 네이티브 앱(iOS/Android) | 플랫폼 스토어 컴플라이언스 |
| POST-12 | 협업형 포트폴리오 토론(자산 배분 초점, 종목 선정 아님) | 조정 + ToS + 유사투자자문 헤지 |
| POST-13 | 몬테카를로 은퇴 시나리오 | 교육적 프레이밍; 조언 없음 |
| POST-14 | 팩터 노출 분석 | 교육적 |

---
## 4. Sprint 계획 (Sprint 0 + 6 × 2주 Sprint = 14주)

**전제 팀 구성(§10 기준)**: 백엔드 2명, 프론트엔드 2명, DevOps 1명, PM 1명, 법률 고문 리테이너 0.2명. 풀스택 엔지니어 1인당 Sprint당 약 25 스토리 포인트의 속도를 가정한다.

### Sprint 0 (2주) — 기반 구축. **게이팅(GATING).**

**목표**: 고객 대면 기능은 일체 없음. 후속 모든 Sprint가 안전하게 진행될 수 있도록 뼈대를 출시한다.

**범위**:
- 모노레포 (Next.js 15 + NestJS 11 + Prisma + TypeScript 5.x per R-2 §8).
- AWS Seoul (ap-northeast-2) VPC + ECS Fargate + RDS PostgreSQL 16 + TimescaleDB + ElastiCache + S3 + KMS (architect §2.4).
- CI/CD: GitHub Actions 파이프라인 — test + lint + SAST + decimal-arithmetic ESLint 규칙 (R-2 §8.2 Risk #9).
- **Feature Registry(기능 레지스트리) 모듈** (architect §3) — 스키마 검증, FEAT-01..38 행을 포함한 시드 스크립트.
- **Prescriptive-Advice Gate(처방적 자문 게이트) 스켈레톤** (architect §7.1) — 규칙 기반 1단계 + LLM 분류기 stub + 감사 hook. Fork §10.4(c)가 여기서 시작.
- OAuth (Kakao + Naver) + 세션 + step-up 인증 플로우 (FEAT-24, FEAT-28).
- 개인정보보호법(PIPA) Consent Center (FEAT-25) + 미성년자 분기 (FEAT-38).
- 관리자 kill-switch (FEAT-33).
- Command Palette + Chat Drawer + Form Generator 껍데기 (FEAT-22, FEAT-23, FEAT-34).
- DART 클라이언트 (FEAT-36) + 한국거래소(KRX) 지연 어댑터 (FEAT-35).
- WORM 트리거를 가진 감사 로그 스키마 (architect §5.2).
- **ISMS-P 베이스라인 체크리스트** 수립; DPO 지정은 MAU 10K 초과 시까지 연기 (architect §7.2).

**진입 조건**: 법률 고문 리테이너 계약 체결(§11의 **[HUMAN REVIEW]**); LLM 공급사 선정(**[HUMAN REVIEW]**); AWS 계정 + Secrets Manager 프로비저닝 완료.

**종료 조건(데모 가능)**:
1. 개발자가 Kakao로 로그인하고 동의를 부여한 뒤 빈 대시보드에 도달할 수 있다.
2. 관리자가 kill-switch를 전환하면 기능이 회색 처리된다.
3. Feature Registry 시드 스크립트가 38개 행 전체에 대해 오류 없이 실행된다.
4. CI에서 수작업으로 만든 "X 매도" 테스트 페이로드를 게이트가 차단한다.
5. 모든 인증 + 동의 이벤트에 대해 감사 로그 행이 보존된다.
6. 부하 테스트: 동시 사용자 100명이 `/api/v1/users/me`를 호출할 때 p95 < 300ms.

**리스크**: 범위 팽창. 완화: 모든 사용자 대면 표면은 feature-flag를 OFF로 두고 배관만 존재.

### Sprint 1 (2주) — 수동 포트폴리오 프리미티브

**목표**: 사용자가 수동으로 거래를 추가하고 포트폴리오 개요를 확인할 수 있다.

**범위**: FEAT-03, FEAT-04 + FEAT-01 스캐폴드 (수동 입력 기반 정적 가치, 실시간 시세는 아직 없음).

**진입**: Sprint 0 종료 조건 충족.

**종료(데모 가능)**:
1. 사용자가 5건의 거래를 추가하고 보유 종목 리스트 + 정적 개요를 확인한다.
2. 감사 로그가 각 변경 사항을 포착한다.
3. 5분 이내의 실행취소/삭제는 step-up 없이 작동; 그 이후는 step-up 필수.
4. E2E Playwright 테스트: 가입 → 동의 → 거래 3건 추가 → 포트폴리오 가치 확인.

**리스크**: Decimal 산술 버그. 완화: 20개 이상 화폐 시나리오의 단위 테스트 코퍼스; ESLint 규칙이 raw float 연산을 차단.

### Sprint 2 (2주) — 실시간 시세 + 개요 + 공시

**목표**: Consolidator(통합자)의 첫 Aha 모먼트 — 거의 실시간 포트폴리오 가치.

**범위**: FEAT-01 (live), FEAT-02 (live), FEAT-13 (DART 피드).

**Fork 시작**: §10.4(b) CSV 탐지 휴리스틱 — 규칙 기반 대 ML 포크; 두 팀이 Sprint 3까지 병렬 프로토타입.

**종료(데모 가능)**:
1. 대시보드가 WebSocket을 통해 60초마다 갱신되는 실시간 포트폴리오 가치를 표시한다.
2. 보유 종목 리스트가 실시간 시세(architect §2.3 기준 15분 지연)와 함께 렌더링된다.
3. 공시 위젯이 사용자 종목의 최근 10개 DART 공시를 표시한다.
4. 네트워크 단절 시 WebSocket 재연결이 테스트된다.
5. `as_of` > 15분일 때 stale-quote 배지가 표시된다.

**리스크**: 한국거래소(KRX) 지연 데이터 품질 격차. 완화: EOD 대비 야간 정합성 작업 (architect §11 Risk #5).

### Sprint 3 (2주) — 성과 + 배분 + 벤치마크 + CSV 임포트

**목표**: "내 실적이 실제로 어떤가?"를 FX 인식 수학으로 답한다; CSV를 통한 대량 온보딩을 해제한다.

**범위**: FEAT-05 (CSV 임포트), FEAT-08 (실제 성과), FEAT-09 (섹터 배분), FEAT-19 (벤치마크 비교).

**Fork 수렴**: §10.4(b) — 레이블 코퍼스에서 정확도가 더 높은 CSV 탐지기를 선택.

**종료(데모 가능)**:
1. 사용자가 키움 CSV를 임포트하면 모든 과거 거래가 통합되어 표시된다.
2. 성과 위젯이 FX 영향 분해를 포함한 TWR을 표시; 수치가 수작업 계산 코퍼스와 일치.
3. 배분 파이 차트가 섹터 필터에 반응한다.
4. 벤치마크 차트가 KOSPI + 포트폴리오를 100으로 재기준화하여 오버레이.
5. 레이블 테스트 세트에서 CSV 탐지 정확도 ≥ 95%.

**리스크**: FX 환율 소스 신뢰성. 완화: 수집 워커에서 한국은행(BOK) + 복수 벤더 크로스체크.

### Sprint 4 (2주) — 브로커 API(포크) + 자문 게이트 분석

**목표**: 최초의 자동 브로커 동기화; 게이트를 통해 자문 리스크 기능을 도입한다.

**범위**: FEAT-06, FEAT-07 (**포크됨** — §10.4(a): KIS, 키움, NH 병렬; Sprint 종료 시 상위 2개로 수렴), FEAT-10 (집중도), FEAT-11 (리스크 지표), FEAT-30 (리스크 지표용 스냅샷).

**Fork 수렴**: §10.4(a) — MVP 앵커 = KIS + 키움 (R-1 §1.2 기준 최고 시장점유율); NH는 Sprint 5의 fast-follow가 된다.

**종료(데모 가능)**:
1. 사용자가 KIS app_key를 붙여넣으면 30초 이내에 보유 종목이 동기화된다.
2. 집중도 위젯이 정보 제공 형식의 출력을 생성; 게이트 테스트 코퍼스 100% 통과.
3. 리스크 지표가 스냅샷 깊이를 반영한 신뢰도 점수와 함께 Sharpe/Sortino/MDD를 표시.
4. 자격 증명 로테이션 + 철회가 작동.
5. `analytics.concentration_check`에 대한 kill-switch가 해당 표면을 성공적으로 차단.

**리스크**: 브로커 ToS 해석 블로커. 완화: Sprint 4 시작 **이전**에 법률 고문의 승인 (**[HUMAN REVIEW]**).

### Sprint 5 (2주) — 세금 엔진 + 배당 + 알림 + NH 어댑터 + 감사 뷰어

**목표**: 유료 전환을 해제하는 세무 통증 완화 기능을 제공한다.

**범위**: FEAT-14, FEAT-15, FEAT-16 (세금 엔진 3종), FEAT-12 (배당 캘린더), FEAT-31 (알림), FEAT-29 (감사 뷰어), FEAT-07 NH 어댑터 fast-follow.

**Fork §10.4(d) 종료**: Chat Drawer를 위한 intent 분류기 대 retrieval-augmented 디스패치 — Sprint 5 종료 시 승자 선정.

**종료(데모 가능)**:
1. 사용자가 2025 과세연도에 대한 해외 양도차익 추정기를 실행하고 세무 CSV를 받는다.
2. 배당 트래커가 2,000만 원 임계값의 75%에서 알림을 보낸다.
3. 배당락 알림이 다음 배당의 T-2에 발생한다.
4. 감사 뷰어가 게이트 결정을 포함한 사용자 범위 이력을 표시한다.
5. NH 브로커 동기화가 엔드투엔드로 작동한다.

**리스크**: 2026년 분리과세 체제에 대한 세법 모호성. 완화: 관보 세부사항이 나올 때까지 해당 기능을 플래그 뒤에 유지 (R-3 §6.2).

### Sprint 6 (2주) — 초보자 페르소나 + 목표 드리프트 + ETF 비교 + 권리 + 5% + 출시 준비도

**목표**: 3.3 초보자(Beginner) 페르소나의 간극을 메운다; 개인정보보호법 권리를 최종 확정; 컴플라이언스 사전 리허설.

**범위**: FEAT-17 (ISA/IRP), FEAT-18 (ETF 비교), FEAT-20 (목표 드리프트), FEAT-21 (교육형 Q&A 채팅), FEAT-26 (데이터 내보내기), FEAT-27 (계정 삭제), FEAT-32 (5% 알림).

**Fork §10.4(e) 종료**: TWR 대 MWR 표시 방식 확정.

**종료(데모 가능)**:
1. 초보자 사용자가 도달하여 "ISA가 무엇인가?"를 채팅하면 게이트를 통해 교육형 답변을 받는다.
2. ETF 비교가 3개의 KODEX 대 TIGER 행을 렌더링한다.
3. 전체 개인정보보호법 데이터 내보내기가 JSON+CSV 번들의 서명된 S3 URL을 생성한다.
4. 계정 삭제 플로우가 보관 시계 스케줄 워커를 트리거한다.
5. 컴플라이언스 체크리스트(아래 §7)가 ≥ 90% — **[HUMAN REVIEW] 출시 go/no-go**.
6. 500개 이상의 큐레이션 프롬프트로 게이트 red-team 통과; false-negative < 1%.

**리스크**: 컴플라이언스 게이트가 출시를 차단. 완화: Sprint 4부터 주간 체크리스트 리뷰.

### Sprint 계획 요약

```
Week 1-2   : Sprint 0 — 기반 + Gate + Feature Registry
Week 3-4   : Sprint 1 — 수동 거래
Week 5-6   : Sprint 2 — 실시간 시세 + DART
Week 7-8   : Sprint 3 — 성과 + CSV + 배분 + 벤치마크
Week 9-10  : Sprint 4 — 브로커 API(포크) + 자문 게이트 분석
Week 11-12 : Sprint 5 — 세금 엔진 + 배당 + 알림
Week 13-14 : Sprint 6 — 초보자 + 드리프트 + 개인정보보호법 권리 + 출시 준비도
```

### 병렬화 맵 (architect §10.5 기준)

| 동시 스트림 | 담당 | Sprint |
|-------------|------|--------|
| 백엔드 핸들러(portfolio, analytics, tax, etf) | Backend 1 + 2 | 1–6 |
| 프론트엔드 위젯 + 팔레트 + 채팅 | Frontend 1 + 2 | 1–6 |
| 브로커 어댑터 (KIS / 키움 / NH) | 교대 | Sprint 4 (포크) |
| DART 클라이언트 + 한국거래소(KRX) 어댑터 (브로커 어댑터와 독립) | DevOps + Backend | Sprint 0–2 |
| 게이트 규칙 코퍼스 구축 | Backend + 법률 고문 | 상시 |
| ISMS-P 증거 수집 | DevOps + PM | 상시 |

---

## 5. DB 스키마 확정

**권위 있는 출처**: architect §5.1 ERD + §5.2 노트 + §5.4 Redis 패턴.

### 5.1 마이그레이션 순서 (FK 의존성 기준)

1. `users`
2. `consents` (FK → users)
3. `minor_consents` (FK → users)
4. `portfolios` (FK → users)
5. `tickers` (독립 마스터)
6. `currency_pairs` (독립 마스터)
7. `broker_credentials` (FK → users)
8. `holdings` (FK → portfolios, 논리적 FK → tickers)
9. `transactions` (FK → portfolios, holdings) — architect §5.2 기준 **월별 RANGE(executed_at) 파티션**
10. `csv_imports` (FK → users)
11. `portfolio_snapshots` (FK → portfolios) — TimescaleDB 하이퍼테이블, 주간 청크
12. `target_allocations` (FK → portfolios)
13. `feature_registry` (독립 — FEAT-01..38 시드)
14. `audit_log` (FK → users, 논리적 FK → feature_registry) — **월별 RANGE(occurred_at) 파티션**, UPDATE/DELETE를 거부하는 WORM 트리거
15. `stock_prices` — 하이퍼테이블, 일별 청크, 7일 후 압축
16. `fx_rates` — 하이퍼테이블, 일별 청크
17. `corporate_actions` (논리적 FK → tickers)

### 5.2 시드 데이터 (Sprint 0 종료 게이트)

- `feature_registry`: 버전 관리 마이그레이션을 통해 38개 행(FEAT-01..38)을 삽입; 이후 기능 추가는 마이그레이션으로만 (관리자 도구 외 런타임 삽입 금지).
- `tickers`: KOSPI 200 + KOSDAQ 150 + 상위 100개 미국 티커를 WICS + GICS 분류와 함께 초기 로드.
- `currency_pairs`: KRW/USD, KRW/JPY, KRW/EUR, KRW/CNY, KRW/HKD.
- 세법 상수(DB 외): TypeScript const 테이블(`tax-rules-2026.ts`)로 커밋하고 DB에 두지 않음 — 법적 감사가 용이.

### 5.3 인덱스 전략 추가 (architect §5.2 외 추가 사항)

| 테이블 | 인덱스 | 근거 |
|--------|--------|------|
| `holdings` | UNIQUE (portfolio_id, ticker, exchange) | 포지션 유일성 강제 |
| `transactions` | (portfolio_id, executed_at DESC) | 성과 계산의 핫 패스 |
| `transactions` | (source, source_ref) | 브로커 동기화(FEAT-07)용 중복 제거 |
| `audit_log` | (user_id, occurred_at DESC) | 사용자 범위 감사 뷰어(FEAT-29) |
| `audit_log` | (feature_id, occurred_at DESC) | 관리자 조사 |
| `feature_registry` | (status, category) | 대시보드 조회 |
| `consents` | (user_id, consent_type, granted) | 게이트 호출 체크 |
| `stock_prices` | TimescaleDB를 통한 암시적 time_bucket 인덱스 | 표준 |
| `fx_rates` | (base, quote, time DESC) | FEAT-08용 거래일 조회 |

### 5.4 보관 및 파티션 프루닝

- `transactions`: 월별 파티션; 세무 감사(국세기본법)를 위해 ≥ 7년 보관.
- `audit_log`: 월별 파티션; R-3 §7.4 기준 접근 로그 1년, 개인정보 접근/제공 3년, 금융 기록 5년. 자동화된 프루닝 워커가 `feature_registry.metadata.retention`에서 보관 정책을 읽는다.
- `stock_prices`: TimescaleDB 7일 후 압축; 공격적 프루닝 없음 (과거 데이터는 압축 비용이 저렴).
- `portfolio_snapshots`: 30일 후 압축; 무기한 보관.

---

## 6. API 계약 확정

**권위 있는 출처**: architect §6.1–§6.5. 추가: 아래에 OpenAPI 스타일 상세로 기술된 대표 엔드포인트 10개.

### 6.1 인증 흐름

```
1. GET /api/v1/auth/oauth/kakao         → 302 Kakao로 이동
2. Kakao → GET /api/v1/auth/oauth/kakao/callback?code=...
   → 사용자 생성 또는 조회 (users 테이블)
   → is_minor인 경우: 302 /consent/minor-guardian (FEAT-38)
   → 그 외: 302 /consent/initial (FEAT-25)
3. POST /api/v1/consents (사용자가 personal_info + credit_info 동의)
4. 세션 쿠키 (HttpOnly, Secure, SameSite=Lax) 저장 → Redis `sess:{sid}` 30분 슬라이딩
5. 고위험 기능의 경우: POST /api/v1/auth/stepup → Kakao Cert(카카오 인증서)로 챌린지 → 성공 시 `stepup:{userId}:{nonce}` TTL 2분
```

### 6.2 에러 분류

| Code | HTTP | 의미 |
|------|------|------|
| `AUTH_REQUIRED` | 401 | 세션 없음 |
| `STEPUP_REQUIRED` | 403 | 세션은 유효하나 해당 기능에 step-up 필요 |
| `CONSENT_MISSING` | 403 | 필요한 동의 미부여 (feature.consent_required) |
| `KILL_SWITCH_ON` | 503 | `feature_registry.kill_switch = true` |
| `RATE_LIMITED` | 429 | Redis 카운터 초과 |
| `GATE_REFUSED` | 403 | Prescriptive-Advice Gate(처방적 자문 게이트)가 출력을 거부 |
| `VALIDATION_FAILED` | 400 | Zod input_schema 실패 — 필드별 상세 |
| `UPSTREAM_UNAVAILABLE` | 502 | 브로커 / DART / 한국거래소(KRX) circuit-breaker 오픈 |
| `STALE_DATA` | 200 + header X-Stale: true | 시세가 15분 이상 경과 — 배지와 함께 렌더링 |

### 6.3 OpenAPI 스타일 계약 (10개 엔드포인트)

**(1) POST `/api/v1/portfolios/{id}/transactions`** (FEAT-03)

```yaml
request:
  body: { ticker, exchange, type, quantity, price_krw, fx_rate?, fee_krw?, executed_at }
  required: session + consent(personal_info)
response 201:
  { data: { transaction_id, holding_id, portfolio_snapshot_as_of }, audit_id, gate: { triggered: false } }
errors: 400 VALIDATION_FAILED, 429 RATE_LIMITED
rate_limit: 20/min, 500/day
```

**(2) POST `/api/v1/portfolios/{id}/csv-import`** (FEAT-05)

```yaml
request:
  body: { broker, file_ref, mapping_overrides? }
  required: session + step-up + consent(personal_info, credit_info)
response 202:
  { data: { import_id, status: "queued" }, audit_id }
errors: 400, 403 STEPUP_REQUIRED, 429
rate_limit: 3/min, 30/day
```

**(3) POST `/api/v1/accounts/broker-credentials`** (FEAT-06)

```yaml
request:
  body: { broker, app_key, app_secret, account_alias? }
  required: session + step-up + consent(personal_info, credit_info)
response 201:
  { data: { credential_id, verified: true }, audit_id }
errors: 400 (브로커가 키 거부), 403 STEPUP_REQUIRED
rate_limit: 3/min, 10/day
```

**(4) POST `/api/v1/accounts/broker-credentials/{id}/sync`** (FEAT-07)

```yaml
request: none
response 200:
  { data: { transactions_added, holdings_updated, as_of }, audit_id, gate: { triggered: false } }
errors: 502 UPSTREAM_UNAVAILABLE
rate_limit: 10/hour
```

**(5) GET `/api/v1/portfolios/{id}/overview`** (FEAT-01)

```yaml
response 200:
  { data: { total_value_krw, day_pnl_krw, total_pnl_krw, as_of, positions_count }, audit_id }
  header X-Stale: true | false
rate_limit: 60/min
```

**(6) GET `/api/v1/analytics/performance`** (FEAT-08)

```yaml
query: { portfolio_id, window?: "1m"|"3m"|"ytd"|"1y"|"3y"|"5y" }
response 200:
  { data: { twr_pct, mwr_pct, capital_gain_pct, dividend_pct, fx_impact_pct, fee_drag_pct, by_position: [...] },
    confidence: 0.95, sources: [...], audit_id, gate: { triggered: false } }
rate_limit: 30/min
```

**(7) GET `/api/v1/analytics/concentration`** (FEAT-10) — **Gate ON**

```yaml
query: { portfolio_id }
response 200:
  { data: { single_name_top5: [...], sector_pct: {...}, geo_pct: {...}, heuristic_threshold: 0.10 },
    advisory_notice: "본 정보는 투자 자문이 아닙니다. 투자 판단은 본인의 책임입니다. / This is information, not investment advice...",
    confidence: 0.9, audit_id, gate: { triggered: true, decision: "allow" } }
rate_limit: 30/min
```

**(8) POST `/api/v1/tax/overseas-cap-gain`** (FEAT-16) — **Gate ON**

```yaml
request: { tax_year, include_unrealized_scenarios?: boolean }
response 200:
  { data: { realized_gain_krw, deduction_applied_krw, tax_owed_krw, filing_csv_url? },
    advisory_notice: "Estimation only — consult 세무사 for filing. / 추정치입니다...",
    audit_id, gate: { triggered: true, decision: "allow" } }
rate_limit: 10/min
```

**(9) POST `/api/v1/export/me`** (FEAT-26) — 개인정보보호법 권리

```yaml
request: { format: "json" | "csv" }
required: session + step-up
response 202:
  { data: { export_id, status: "queued" }, audit_id }
# 비동기 워커가 1시간 유효한 서명된 S3 URL 생성; FEAT-31 경로로 사용자에게 알림
rate_limit: 1/min, 5/day
```

**(10) WebSocket `/ws` 시세 + 포트폴리오 업데이트 구독**

```yaml
connect: 세션 쿠키
subscribe: { type: "subscribe", room: "quotes:KRX:005930" } | { type: "subscribe", room: "portfolio:{portfolio_id}" }
events:
  quote_tick: { ticker, exchange, price, as_of }
  portfolio_revaluation: { portfolio_id, total_value_krw, as_of }
limits: 사용자당 10개 구독
```

### 6.4 응답 엔벨로프 (architect §6.2 재기술)

모든 응답은 `{ data, advisory_notice, confidence, sources, audit_id, gate, errors? }`를 반환한다. 클라이언트는 `advisory_notice`가 존재할 때 이를 **반드시** 눈에 띄게 렌더링해야 한다.

---

## 7. 컴플라이언스 체크리스트 (출시 게이트)

이것은 **GO/NO-GO 사인오프 리스트**다. MVP는 ≥ 90% 그린일 때만 출시한다. 권위 있는 참조: architect §7.

| # | 항목 | 담당 | 블로킹 Sprint | 상태 (P-1 시점) | 필요 증거 |
|---|------|------|----------------|-----------------|-----------|
| **개인정보보호법(PIPA)** | | | | | |
| 1 | Consent Center UX (personal_info, credit_info, cross_border, marketing, minor_guardian) | Frontend + Legal | S0 | 디자인만 | 스크린샷 + 법무 사인오프 메모 |
| 2 | 보관 시계 구성 (30일 사용자 삭제; 1년 접근 로그; 3년 개인정보 접근 로그; 5년 금융) | Backend + DevOps | S0 | 대기 | 스케줄 워커 + 보관 테이블 + 런북 |
| 3 | DPO 지정 서한 | Founder | S5 (출시 전) | 미착수 | 계약서 + 등록된 지정 |
| 4 | 5만 사용자 트리거가 포함된 ISMS-P 로드맵 문서 | PM + DevOps | S6 | 미착수 | 로드맵 문서 + 한국인터넷진흥원(KISA) 사전 평가 예약 |
| 5 | 유출 통지 런북 (개인정보보호위원회(PIPC) 72시간 SLA) | DevOps + Legal | S6 | 미착수 | 테스트된 테이블탑 훈련 |
| 6 | 정보주체 권리 워크플로우: 내보내기(FEAT-26), 삭제(FEAT-27) | Backend | S6 | 대기 | E2E 테스트 + 법무 검토 |
| 7 | 개인정보보호법 10% 과징금 상한 인식 (검증 보고서 Finding #1 기준 2026-09-11 시행) | Legal | S6 | 기록됨 | 리스크 등록부 항목 |
| 8 | 미성년자 동의 플로우 (개인정보보호법 제22조의2) 구현 | Backend | S0 | 설계 중 | E2E 테스트 + 검증 방법에 대한 법무 검토 **[HUMAN REVIEW]** |
| **자문 천장** | | | | | |
| 9 | Prescriptive-Advice Gate 규칙 기반 분류기 (1단계) | Backend | S0 | 설계 중 | 금지 50 + 허용 50 코퍼스 테스트 통과 |
| 10 | Prescriptive-Advice Gate LLM 분류기 (2단계) | Backend | S0–S3 | fork §10.4(c) | 500개 프롬프트 CI 코퍼스; false-negative < 1% |
| 11 | 게이트 감사 로그 무결성 (WORM) | Backend | S0 | 대기 | 트리거 레벨 테스트 + 스키마 검토 |
| 12 | 게이트 분기별 red-team | Legal + Backend | S6 주기적 | 미착수 | 런북 + 테스트 코퍼스 버전 관리 |
| 13 | 면책 문구 (KR + EN) 법무 검토 | Legal | S2 | 초안 | 서명된 법무 메모 |
| 14 | 기능별 kill-switch 테스트 | DevOps | S0 | 설계 중 | kill-switch 전환 E2E 테스트 |
| **AML / 특정금융정보법** | | | | | |
| 15 | 범위 판정: MVP는 AML 범위 아님 (자금 수탁 없음, 거래 없음) | Legal | S0 | **[HUMAN REVIEW]** | 고문 메모 |
| 16 | AuthModule 내 워치리스트 스크리닝 hook (연기) | Backend | Post-MVP | 연기 | — |
| **브로커 ToS** | | | | | |
| 17 | KIS ToS 검토 — 사용자 자격 증명 플로우 허용 | Legal | S3 | **[HUMAN REVIEW]** | 고문 메모 |
| 18 | 키움 ToS 검토 — 동일 | Legal | S3 | **[HUMAN REVIEW]** | 고문 메모 |
| 19 | NH ToS 검토 — 동일 | Legal | S4 | **[HUMAN REVIEW]** | 고문 메모 |
| 20 | eBest ToS 검토 — 동일 | Legal | Post-MVP | 연기 | — |
| **데이터 레지던시** | | | | | |
| 21 | 모든 개인정보가 ap-northeast-2에 존재함을 검증 | DevOps | S0 | 설계 중 | AWS Config 규칙 + 아키텍처 검토 |
| 22 | 제3자 SaaS 허용목록 — 한국 리전 전용 | DevOps | S0 | 설계 중 | 서명된 데이터 처리 부속서 |
| 23 | 자체 호스팅 에러 추적 (서울 Sentry / GlitchTip) | DevOps | S0 | 미착수 | 배포 + 테스트 |
| **암호화** | | | | | |
| 24 | KMS를 통한 AES-256 미저장 암호화 (RDS + S3 + ElastiCache) | DevOps | S0 | 대기 | CMK 배포 + 로테이션 정책 |
| 25 | 전송 중 TLS 1.3 (ACM + ALB) | DevOps | S0 | 대기 | TLS 스캔 A+ |
| 26 | 브로커 자격 증명에 대한 envelope 암호화 | Backend | S4 | 대기 | 단위 테스트 + KMS 접근 감사 |
| 27 | 주민등록번호 수집하지 않음 | Backend + Legal | S0 | 설계상 확인 | 스키마 검토 |
| **감사** | | | | | |
| 28 | 감사 로그 WORM (UPDATE/DELETE를 거부하는 PG 트리거) | Backend | S0 | 설계 중 | 트리거 테스트 + 마이그레이션 |
| 29 | 모든 `advisory_risk=true` 기능에 대한 기능 수준 감사 커버리지 | Backend | 상시 | 게이트로 커버됨 | 각 gate-on 기능에 대한 audit_log 쿼리 |

**출시 go/no-go 게이트**: Sprint 6 종료 시 **[HUMAN REVIEW]** — 체크리스트 ≥ 90% 그린 (즉, 29개 항목 중 ≥ 27개가 증거와 함께 사인오프) AND 게이트 red-team false-negative < 1% AND 모든 [HUMAN REVIEW] 항목 해결.

---

## 8. 데이터 계약

### 8.1 DART Open API → 내부 도메인 모델

```
DART 응답 (opendart.fss.or.kr)
  { corp_code, rcept_no, corp_name, report_nm, rcept_dt, flr_nm, rm, ... }
↓ DartOpenApiClient.normalize()
도메인 모델: Disclosure
  { id (rcept_no), ticker (via corp_code → tickers), published_at, type (MAJOR|PERIODIC|EVENT), title, source_url, lang: "ko" }
```

- 수집 주기: 15분 폴링 (architect §9.1).
- 매핑 테이블: DART `report_nm` → 내부 `type` enum — `dart-mapping.ts`에서 유지.
- 캐싱: 리스트 엔드포인트는 Redis 15분, 정적 공시는 24시간.

### 8.2 한국거래소(KRX) 15분 지연 → 내부 가격 모델

```
KRX 오픈 데이터 / 제3자 지연 피드
  { isin_or_ticker, ohlcv, as_of (kst) }
↓ KrxAdapter.normalize()
stock_prices 하이퍼테이블
  { time, ticker, exchange, open, high, low, close, volume, source: "krx_delayed" }
```

- UI 지연 시맨틱: 이 데이터를 소비하는 모든 위젯은 `as_of`를 가시적으로 렌더링; `now - as_of > 15min`일 때 → X-Stale 배너 (architect §2.3 Data Freshness NFR).
- 실시간 티어 업그레이드(POST-01)는 어댑터 수준의 설정 변경; UI 재작성 없음.

### 8.3 브로커 API (제네릭 → 브로커별)

```
interface BrokerAdapter (architect §9.3)
  authenticate(credentials) → session_token
  getHoldings() → Holding[]
  getTransactions(dateRange) → Transaction[]
  getOrderHistory(dateRange) → Order[]   // 읽기 전용; 타입 수준에 주문 실행 메서드 없음
  refreshToken() → session_token
```

- **KisAdapter**: R-2 §4 기준 KIS Developers REST + WebSocket 사용.
- **KiwoomAdapter**: 신규 키움 REST 사용 (레거시 OCX 아님 — 크로스플랫폼 전용).
- **NhQvAdapter**: NH QV Open API.
- **EbestAdapter**: eBest Open API (post-MVP 연기).
- 각 어댑터는 사용자 네임스페이스별로 자체 rate-limit 예산과 circuit-breaker를 소유 (architect §9.5).

### 8.4 CSV 임포트 (브로커별 탐지 + 정규화)

지원되는 MVP 포맷 (architect §9.4):

| 브로커 | 탐지 시그널 (헤더) | 컬럼 맵 (예시) |
|--------|--------------------|----------------|
| 키움 | "체결일자","매매구분","종목번호","수량","단가" | kiwoom-map |
| 삼성(POP) | "거래일자","매매유형","종목코드","거래수량","거래단가" | samsung-map |
| NH(나무) | "거래일자","구분","종목코드","수량","가격" | nh-map |
| 미래에셋 | "약정일자","거래구분","종목코드","주수","단가" | mirae-map |
| KB | "거래일","거래구분","종목코드","수량","단가" | kb-map |
| 제네릭 | 사용자가 대화형으로 컬럼 매핑 | generic-map |

**정규화 규칙**:
- 날짜 파싱: `YYYYMMDD`, `YYYY-MM-DD`, `YYYY/MM/DD` 순으로 시도.
- 거래 유형 매핑: `매수`|`buy` → `buy`; `매도`|`sell` → `sell`; `배당금`|`dividend` → `dividend`; `주식병합/액면분할` → `split`; `유상증자/무상증자` → `rights`.
- FX: 가격 컬럼이 외화인 경우 FX 컬럼을 요구하거나 `fx_rates`를 통해 거래일 FX로 대체.
- 단위: 어디서나 decimal.js; 수량/가격이 비수치인 행은 거부.
- 연대기: 평균 단가 업데이트를 계산하기 전에 executed_at ASC로 행을 정렬.
- 에러 리포트 단위: 행 단위로 라인 번호 + 사유 포함.

### 8.5 FX 환율 소스

- 주: 한국은행(BOK) 일일 중간 환율.
- 부: 브로커 API 공급 FX (한국은행(BOK)의 당일 환율이 아직 없을 때 사용).
- 크로스체크: 주와 부가 0.5% 이상 차이 나면 DevOps에 알림.

---
## 9. 단계별 수용 기준 (하위 단계 입력)

### 9.1 P-2(구현 로드맵)용

**본 P-1 산출물로부터 고정된 입력값**(P-2는 아래 범위 내에서 재순서화는 가능하되 위반 불가):
1. 안정적 `feature_id`를 갖는 20개 MVP 기능(§3.1).
2. Sprint 0 선행 조건을 포함한 6-스프린트 케이던스(§4).
3. 런칭 hard gate로서의 컴플라이언스 체크리스트(§7).
4. 팀 가정(§10).
5. Fork 지점(§4는 architect §10.4 a–e를 참조).
6. 백엔드-프런트엔드 통합 계약으로서의 OpenAPI 계약(§6.3).

**P-2가 산출하는 것**: 스프린트별 상세 백로그(스토리 단위), fork 관리 케이던스, 사용자 수용 테스트, 기능별 리소스 배분, 리뷰 미팅 케이던스.

### 9.2 P-3(리스크 평가)용

**P-3에서 심층 처리가 필요한 architect §11 리스크들**:
1. Risk #1 Advisory Ceiling 위반 — 최고 영향도; FMEA + 분기별 레드팀 예산 필요.
2. Risk #3 PIPA 강화 — 3%·10% 상한 양 시나리오 하의 과징금 노출 모델 필요.
3. Risk #4 증권사 ToS 변경 — 증권사별 컨틴전시 플랜 필요.
4. Risk #5 데이터 정확도 drift — 운영 runbook 필요.
5. Risk #9 JS 부동소수점 유출 — 회귀 테스트 코퍼스 스펙 필요.
6. Risk #11 국경 간 이전 유출 — SaaS 감사 케이던스 필요.

**P-3가 리스크 레지스터에 ADD하는 항목**(아래 §12의 계획 특화 리스크): 스프린트 속도 오산정, 서드파티 API 중단, legal counsel 지연, Gate false-negative, Feature Registry 스키마 진화 고통.

### 9.3 I-1(Scaffolding — TDD-first)용

**Tests-first 모듈**(I-1은 CLAUDE.md 절대 기준 3 / TDD enforcer에 따라 구현 전에 실패하는 테스트부터 작성):
1. `FeatureRegistryModule`: 스키마 검증 단위 테스트(38행 유효; 잘못된 행 거부); 시드 스크립트 통합 테스트.
2. `PrescriptiveAdviceGateInterceptor`: 50개 금지 + 50개 허용 단위 테스트; Gate 결정은 타입 안전.
3. `AuditLogService`: WORM 테스트(DB 레벨에서 UPDATE/DELETE 거부); 편집(redaction) 테스트.
4. `AuthModule`: OAuth 콜백 테스트(Kakao 모킹); step-up 챌린지 테스트; 권한 변경 시 세션 순환.
5. `KmsEnvelopeEncryption`: CMK 순환을 포함한 왕복(round-trip) 테스트.
6. `DecimalArithmetic` 규칙: 금액 컬럼에 대한 `+` 연산을 차단하는 ESLint 커스텀 규칙 테스트.
7. `ConsentLedger`: 세분도 테스트(marketing 철회가 personal_info는 철회하지 않음); 버전-보존 테스트.
8. `RateLimitInterceptor`: Redis 슬라이딩 윈도우 테스트.
9. `MinorConsentFlow`: 14세 미만 경로; 보호자 간편인증 mock; 평문이 아닌 해시 테스트.
10. `KillSwitch`: feature_id flip → 다음 요청 503.

### 9.4 I-2(대시보드 + 데이터 통합)용

**최소 산출물**(architect §10.2 기준):
- FEAT-01, FEAT-02, FEAT-13용 Widget Slot(최소 3개; 가급적 Sprint 1–3 위젯 전부).
- Command Palette는 현재 사용자의 동의 + kill-switch 상태로 필터링된 전체 38개 Feature Registry 엔트리를 나열.
- Chat Drawer 스켈레톤은 `low` 및 `mid` risk_level 기능(chat_access true) 호출 가능; `high` 기능은 UI 계층에서 거부(심층 방어; 백엔드 Gate도 거부하지만).
- DART 클라이언트가 FEAT-13에 공급.
- KRX 지연 어댑터가 FEAT-01/02에 공급.
- CSV 임포터(FEAT-05)는 최소한 Kiwoom에 대해 동작.
- 증권사 크리덴셜 플로우(FEAT-06)가 최소 KIS에 대해 동작(Sprint 4 산출물).

### 9.5 I-3(분석 + 리포팅)용

- FEAT-08(성과), FEAT-09(섹터), FEAT-10(집중도), FEAT-11(리스크 지표), FEAT-14..17(세무), FEAT-18(ETF), FEAT-19(벤치마크), FEAT-20(목표 drift).
- 모든 `advisory_risk=true` 기능은 프로덕션 와이어링에서 Gate를 통과.
- 금액 및 세무 산술에 대한 단위 테스트 코퍼스 ≥ 95% 라인 커버리지.
- TimescaleDB 스냅샷 생성 잡이 일일 실행; 테스트는 ≥ 30일 콜드스타트 경로 검증.

### 9.6 I-4(통합/배포)용

- **환경 매트릭스**: dev(단일 AZ, 멀티-AZ RDS 없음) / staging(멀티-AZ; PII 마스킹된 시드) / prod(멀티-AZ + 백업 + KMS + WAF + GuardDuty).
- **배포 체크리스트**:
  1. 무중단 ECS 롤링 배포(최소 2 태스크).
  2. 배포 사전 CI 잡으로 DB 마이그레이션 실행(Prisma migrate deploy).
  3. Gate 테스트 코퍼스 ≥ 500개 프롬프트 통과.
  4. 부하 테스트: 동시 WebSocket 연결 10,000건(architect §2.3 NFR).
  5. 카오스 테스트: 한 AZ 킬 → RDS 페일오버 < 5분.
  6. 보안 스캔: SAST + 의존성 감사 + secrets 스캔 클린.
  7. PIPA 컴플라이언스 체크리스트 ≥ 90%.
  8. Kill-switch runbook 훈련 완료.
  9. 롤백 플랜 테스트(이전 ECS 태스크 정의 + DB 마이그레이션 가역성).
  10. DNS 컷오버 + CDN 캐시 퍼지 리허설.

---

## 10. 리소스 및 접근 권한 요구사항

### 10.1 인력 구성 (12주 MVP 가정)

| 역할 | FTE | 비고 |
|------|-----|------|
| Backend engineer (NestJS/TS) | 2 | 1명 Gate + auth 전문; 1명 portfolio/analytics 전문 |
| Frontend engineer (Next.js 15) | 2 | 1명 chrome(palette/chat/form-gen); 1명 widgets |
| DevOps / SRE | 1 | AWS Seoul + CI/CD + KMS + observability |
| Product manager | 1 | 스프린트 계획 + 사용자 리서치 + 컴플라이언스 연락 |
| Legal counsel(리테이너) | 0.2 | 검증 리포트 Finding #3 기준 핀테크 부티크 선호 |
| 디자이너(0.5 FTE) | 0.5 | Widget + form-gen + Chat Drawer UX; 제약 시 외주 |

### 10.2 Sprint 0 이전에 필요한 접근 권한/계정

- **AWS Seoul (ap-northeast-2)**: 계정 + KMS + Secrets Manager + Route 53 + Certificate Manager.
- **GitHub**: org + Actions 분(minutes) + 브랜치 보호.
- **DART API 키**: opendart.fss.or.kr 등록(무료).
- **KRX 오픈데이터 포털**: 등록.
- **증권사 개발자 포털 등록**: KIS(apiportal.koreainvestment.com), Kiwoom(openapi.kiwoom.com), NH QV, eBest — Sprint 4 중 사용자-크리덴셜 플로우 검증에 필요.
- **Kakao Developers** + **Naver Developers**: OAuth 클라이언트 등록.
- **간편인증 벤더 계정**: Kakao Cert, Naver Cert, PASS, Toss(토스) — 이중화를 위해 최소 2개.
- **Legal counsel 리테이너**(**[HUMAN REVIEW]**): R-3 §10.4(검증 리포트 Finding #3으로 보정)에 따라 초기 1,000–2,000만 원 + 월 500–1,000만 원 진행형의 핀테크 부티크 권고.
- **ISMS-P 컨설턴트**(Sprint 5 사전 감사 준비 태스크 전까지 engagement 지연).
- **LLM 공급자 API 키**(아래 Open Question 2 답변에 따라; 권고: MVP용 Claude + HyperCLOVA X 듀얼 트랙).
- **자체 호스팅 Sentry/GlitchTip** VM in Seoul(데이터 주권).
- **Grafana + Prometheus**(자체 호스팅) — CloudWatch로 시작, Sprint 4에 Grafana 추가.

### 10.3 예산 규모 (12주 MVP)

| 항목 | 추정 |
|------|------|
| Legal counsel(리테이너 + 3개 증권사 + MyData + Gate 면책조항 메모) | 5,000–8,000만 원(1,500–4,000만 원 대형 로펌 메모 범위 + 검증 리포트 Finding #3 기준 6개월 × 월 500–1,000만 원 진행) |
| AWS Seoul(ECS Fargate + RDS + ElastiCache + S3 + KMS + 데이터 egress) | 월 400–800만 원 → MVP 윈도우 1,200–2,400만 원 |
| LLM API(Gate 분류기 + Chat Drawer) — §13 Open Q2 답변 참조 | 초기 월 300–1,000만 원(사용자 수 증가에 따라 확장) |
| ISMS-P 사전 감사 컨설턴트(부분 engagement) | 500–1,000만 원 |
| 간편인증 벤더 통합 비용 | 200–500만 원 셋업 + 인증 건당 요금 |
| 인력(6 FTE × 3개월, KR 시장 요율) | 1.8–2.7억 원(대략 — 시니어리티 의존) |
| Observability(자체 호스팅 Sentry + Grafana Cloud 무료 티어) | 월 100–200만 원 |

### 10.4 도구

| 도구 | 용도 | 비용 |
|------|------|------|
| Linear | 스프린트 백로그 | 약 $8/user/월 |
| Figma | 디자인 | $15/editor/월 |
| 자체 호스팅 Sentry | 에러 트래킹(데이터 주권) | 서버 비용만 |
| Grafana + Prometheus | 메트릭 | 자체 호스팅 무료 |
| GitHub | 코드 + CI/CD | $4/user/월 |
| Notion | 문서 + 컴플라이언스 runbook | $10/user/월 |
| Slack | 팀 채팅 | $8/user/월 |

---

## 11. Human Review 포인트

아래 각 항목은 지정된 역할이 지정된 기한까지 RESOLVE해야 하며, 그렇지 않으면 의존 스프린트가 BLOCK된다.

| # | 결정 사항 | 결정 역할 | 기한 | 의존성 |
|---|-----------|-----------|------|--------|
| HR-01 | **LLM 공급자 선정** — Gate 분류기 + Chat Drawer용(권고 §13 Open Q2) | Founder + CTO | Sprint 0 시작 이전 | Sprint 0 Gate 분류기 + Chat Drawer 작업 |
| HR-02 | **Legal counsel 펌 선정 + 리테이너 engagement** | Founder | Sprint 0 시작 이전 | 컴플라이언스 체크리스트 사인오프 |
| HR-03 | **증권사 API ToS 해석** — 사용자-크리덴셜 플로우용(KIS, Kiwoom, NH) | Legal counsel | Sprint 3 종료까지 | Sprint 4 증권사 어댑터 |
| HR-04 | **MyData 파트너 vs. 자체 라이선스 트리거 메트릭**(권고 §13 Open Q3) | Founder + Investor | Sprint 0 시작 이전(트리거 정의만); 파트너 아웃리치 Sprint 4 시작 | Post-MVP 로드맵 |
| HR-05 | **실시간 KRX 데이터 라이선싱** go/no-go 트리거(예: MAU > 50K) | Founder + CTO | Sprint 6 기간 중 | Post-MVP |
| HR-06 | **MVP 런칭 go/no-go** — 컴플라이언스 체크리스트 ≥ 90% 기준 Sprint 6 출구 | Founder + Legal + PM | Sprint 6 종료 | 런칭 |
| HR-07 | **미성년자 연령 검증 방식 수용성**(보호자 간편인증 + 전자서명) | Legal counsel | Sprint 0 종료까지 | FEAT-38 구현 |
| HR-08 | **AML 범위 결정 메모**(MVP는 특정금융정보법 범위 외) | Legal counsel | Sprint 0 종료까지 | 체크리스트 항목 #15 |
| HR-09 | **자문 면책조항 문구(KR + EN)** 법률 검토 | Legal counsel | Sprint 2 종료까지 | FEAT-10, FEAT-14..16, FEAT-20 런칭 |
| HR-10 | **DPO 지정서**(MAU > 10K 궤적에서 런칭 전 필수) | Founder | Sprint 5 종료까지 | 런칭 전 |
| HR-11 | **Sprint-0 출구 사인오프**(스켈레톤 품질 기준) | Tech Lead + PM | Sprint 0 종료 | Sprint 1 시작 |
| HR-12 | **Gate 레드팀 통과**(500+ 코퍼스에서 false-negative < 1%) | Legal + CTO | Sprint 6 종료 | 런칭 |

**Sprint-0 이전 블로커 Top 5**(위의 부분집합): HR-01, HR-02, HR-04, HR-07, HR-08. Sprint 0 시작 시점에 이 5개 중 하나라도 미해결이면 Sprint 0는 PARTIAL로 시작한다(Gate LLM 분류기 없이 스켈레톤; 미성년자 동의 경로 없이; AML 범위 메모 없이).

---

## 12. 리스크 레지스터 (계획/실행 확장)

**통합**: architect §11 리스크 + 계획 특화 리스크 ADD:

| # | 리스크 (NEW = planning-lead가 추가) | 확률 | 영향 | 완화 소유자 | 스프린트 레벨 완화 |
|---|-------------------------------------|------|------|-------------|---------------------|
| 1 | Advisory Ceiling 위반(architect #1) | Medium | Critical | Legal + Backend | 스프린트별 Gate 레드팀; S0에 kill-switch 테스트 |
| 2 | MyData 결정 트랩(architect #2) | Medium | High | Founder + PM | S4에 파트너 아웃리치 시작; 게이팅된 feature flag |
| 3 | PIPA 강화 / 10% 상한(architect #3) | Medium | Critical | Legal + DevOps | S6 ISMS 로드맵 문서; S5 DPO 지정 |
| 4 | 증권사 ToS 변경(architect #4) | Medium | High | Legal + Backend | 공급자 불문 어댑터; CSV 폴백 상시 온 |
| 5 | 데이터 정확도 drift(architect #5) | Medium | High | Backend + DevOps | S3부터 야간 대사(reconciliation) 잡 |
| 6 | Feature Registry 스키마 진화 고통(architect #6) | Low | Medium | Backend | 버전 관리된 레지스트리 엔트리; 마이그레이션 한정 변경 |
| 7 | 실시간 데이터 비용 급증(architect #7) | Medium | Medium | Founder + CTO | 지연; 트리거 메트릭은 HR-05에 설정 |
| 8 | Kakao/Naver OAuth 장애(architect #8) | Low | High | DevOps | Google OAuth 보조; 서킷 브레이커 |
| 9 | 금액 계산의 JS 부동소수점(architect #9) | Medium | High | Backend | ESLint 커스텀 규칙 + S0에 PR 차단 테스트 |
| 10 | 5% 보고 노출(architect #10) | Low | Medium | Legal + Backend | FEAT-32 수동 surfacing; 명확한 면책조항 |
| 11 | SaaS 경유 국경 간 이전 유출(architect #11) | Medium | High | DevOps | S0에 SaaS allowlist; 자체 호스팅 Sentry |
| 12 | 미성년자 연령 동의 갭(architect #12) | Low | Medium | Backend + Legal | FEAT-38; HR-07 사인오프 |
| 13 | Gate false-positive(architect #13) | Medium | Medium | Backend | A/B 분류기; observability 대시보드 |
| 14 | AWS ap-northeast-2 리전 장애(architect #14) | Low | High | DevOps | 멀티-AZ; RTO 1h/RPO 5min |
| **15** | **NEW: 스프린트 속도 오산정** — 추정치가 20–30% 낙관 | Medium | Medium | PM | 주간 속도 추적; Sprint 3가 재계획 체크포인트 |
| **16** | **NEW: 스프린트를 블록하는 서드파티 API 가용성 부재** — DART/KRX/증권사 포털 장애 | Medium | High | DevOps + PM | S0부터 fixture 데이터 + mock 어댑터; 스프린트 블로킹 프로토콜 |
| **17** | **NEW: Legal counsel engagement 지연** — HR-02/HR-03이 Sprint 3를 지나감 | Medium | High | Founder | Sprint 0 이전에 리테이너 체결; 사전 초안 메모 공유 |
| **18** | **NEW: Gate false-negative(처방적 조언 유출)** — HR-12 런칭 블록 | Medium | Critical | Backend + Legal | Fork §10.4(c) S3 해결; S3 500-프롬프트 코퍼스; S6 레드팀 |
| **19** | **NEW: Feature Registry 스키마 변경 영향 반경** — 스프린트 중 breaking change가 실행 중 E2E 테스트 무효화 | Low | Medium | Tech Lead | 스프린트 중 additive-only 변경; deprecation 경로; CI 계약 테스트 |
| **20** | **NEW: fork Sprint 4 중 KIS/Kiwoom API 동시 rate-limit 소진** | Medium | Medium | Backend + DevOps | 사용자별 Redis namespace; 테스트 계정 순환; 개발 중 샌드박스 호출 선호 |
| **21** | **NEW: form-generator 경계에서의 디자인 스펙 모호성** — 복잡한 input_schemas가 부실 렌더링 | Medium | Low | Frontend + PM | FEAT-05, FEAT-16에 대한 디자인 우선; S3까지 Storybook 갤러리 |
| **22** | **NEW: 감사 로그 볼륨 폭증** — WORM 파티션이 보존 계획보다 빠르게 성장 | Low | Medium | Backend + DevOps | S0 월별 파티셔닝; S3 압축 워커; S4 메트릭 대시보드 |

---

## 13. 지연된 Open Decisions + Planning-Lead 권고안

### 13.1 Open Question 1 — Sprint 순서 및 MVP 기능 정렬

**Planning-lead 권고**: §4의 6-스프린트 계획은 기능을 (a) 최저 규제 리스크 우선(FEAT-03/04 수동 입력 — advisory_risk 없음, 증권사 ToS 의존성 없음), (b) 최고 Consolidator(통합자) 페르소나 가치(R-1 §3.1), 그 다음 Gate로 보호되는 Optimizer(최적화자)(3.2) 분석을 Sprint 3–4에 레이어링, 마지막으로 Beginner(초보자)(3.3)를 Sprint 6에 배치하는 순으로 정렬한다.

**근거**:
- **Consolidator(통합자) 우선**은 R-1 §2.1 최상위 pain(증권사 간 통합)을 가장 빠르게 포착하여 트랙션 내러티브 리스크를 낮춘다.
- **증권사 어댑터는 Sprint 1이 아닌 Sprint 4에서 fork**. 이유는 (a) 법적 ToS 사인오프 의존(HR-03), (b) Sprint 3의 CSV 임포트가 통합 가치 제안을 커버하는 기능적 폴백이므로 3개 증권사 어댑터가 모두 지연되어도 대응 가능, (c) fork §10.4(a)는 팀이 공유 인프라를 구축한 후에야 병렬 탐색의 이점을 누린다.
- **Gate 의존 기능(FEAT-10, 11, 14–16, 20)은 Sprint 4–5에 집중**하여 Gate의 규칙 + LLM 분류기 하이브리드(fork §10.4(c))가 매출 크리티컬 서페이스를 담당하기 전에 Sprint 0–3 동안 경화(harden)될 시간을 확보.
- **Beginner(초보자) 기능(FEAT-17, 21)은 Sprint 6에 배치** — Beginner 전환이 느리고 Consolidator 런칭을 블록하지 않으므로.

**고려된 대안**: 증권사 API 우선(Sprint 1 FEAT-06/07)으로 "wow" 효과 극대화. 전체 MVP 일정을 legal counsel 타임라인(HR-03)에 구속시키고 증권사 ToS 변경 시 Sprint 1이 중단될 수 있어 기각.

### 13.2 Open Question 2 — Chat Drawer + Prescriptive-Advice Gate 분류기용 LLM 공급자

**Planning-lead 권고**: **HyperCLOVA X (Naver)를 MVP Gate 분류기 + Chat Drawer의 primary로, Claude (Anthropic)를 Gate 파이프라인의 secondary 평가자로 사용**. 둘 다 `LlmProvider` 인터페이스 뒤에 추상화(fork §10.4(c)가 평가).

**결정 매트릭스**:

| 축 | Claude (Anthropic) | OpenAI (GPT-4/5-class) | HyperCLOVA X (Naver) | Upstage Solar / KORani |
|----|---------------------|--------------------------|-----------------------|--------------------------|
| 한국어 유창성(금융/세무 전문용어) | 높음(한국어 학습; 네이티브 한국 기업 아님) | 높음 | **네이티브 — 한국어 우선** | 한국어 경쟁력 |
| 추론 품질(복잡한 멀티스텝) | **동급 최상** | 높음 | 양호; 개선 중 | 중간 |
| 데이터 주권(PIPA 함의 — R-3 §2.5) | US 호스팅(국경 간 이전 필요) | US 호스팅(국경 간 이전 필요) | **한국 호스팅**(Naver Cloud Seoul) | 한국 호스팅 |
| 1M 토큰당 비용(대략, 2026) | $3–15 in / $15–75 out | $2.50–10 in / $10–40 out | 한국 경쟁력 있는 가격 | 최저 티어 |
| 레이턴시(Seoul 기준) | ~200–600 ms | ~200–600 ms | **~50–200 ms** | ~100–300 ms |
| 거부 행동(Advisory-Gate 적합성) | 강함, Constitutional-AI 학습 | 중간 — jail-break 가능 | 미상 — 평가 필요 | 미상 |
| 한국 맥락 안전성(원, 투자자문, 세무) | 양호 | 양호 | **네이티브 — 최상의 한국 법률 코퍼스** | 가변적 |

**권고 근거**:
1. **HyperCLOVA X primary**는 PIPA 국경 간 리스크(R-3 §2.5 / architect §2.4 데이터 주권 commitment)를 해소; 한국 체류는 어떠한 추론 품질 갭보다도 더 큰 가치를 지닌 과징금 노출 벡터를 제거.
2. **Claude secondary 평가자**(Gate stage-2 LLM 분류기)는 익명화된 토큰 해시에만(사용자 PII 절대 아님) HyperCLOVA X가 낮은 신뢰도를 반환하는 약 5% 케이스에 대해 사용. Claude의 추론 품질은 엣지 케이스 컴플라이언스 결정에서 동급 최상.
3. **Fork §10.4(c) 평가**는 Sprint 0–3 중 500-프롬프트 코퍼스에 대해 rule-only vs. rule+HyperCLOVA X vs. rule+HyperCLOVA X+Claude-fallback을 비교.
4. **공급자 추상화**(`LlmProvider` 인터페이스)는 MVP가 lock-in되지 않음을 의미 — post-MVP 평가에서 primary를 교체 가능.

**고려된 대안**: Claude-only — 주로 데이터 주권 리스크(Kakao Pay 83억 원 과징금 선례; 국경 간 데이터 흐름 — R-3 §2.1)와 Seoul 레이턴시로 기각. OpenAI — 같은 이유 + Claude 대비 결정적 우위 없음으로 기각.

### 13.3 Open Question 3 — MyData 파트너 vs. 자체 라이선스 시점

**Planning-lead 권고**:
1. **MVP(Sprint 0–6)**: 사용자 제공 증권사 크리덴셜 + CSV + 수동 입력. MyData 없음(R-3 §4.1 Option C).
2. **Post-MVP(V3, 런칭 후 첫 6–12개월)**: MyData B2B 파트너십. 평가 후보: **Banksalad(뱅크샐러드)**(aggregator 중심, 핀테크 친화성 최고 가능성), **Finda(핀다)**(신용 중심, 증권은 불확실), **Toss(토스)**(경쟁사 리스크 — 파트너 가능성 낮음). KFTC 직접 게이트웨이 옵션 평가(openapi.kftc.or.kr).
3. **자체 라이선스 트리거**(V4): **MAU ≥ 50,000 AND retention D30 ≥ 40% AND ARR ≥ 20억 원 AND Series A 클로징** — 4개 조건이 동시 성립. 근거: 5억 원 자본 + 6–18개월 프로세스는 파트너 수익 배분이 라이선싱 비용을 초과하고 회사가 규제 오버헤드를 흡수할 수 있을 때만 정당화됨.

**근거**:
- R-3 §4.1 Option C가 최저 리스크 MVP 경로; Option D(사용자 크리덴셜 증권사 API)가 보완.
- 파트너 경로는 자본 + 시간 비용을 지연시키면서 post-MVP 통합 역량 보존.
- 자체 라이선스 트리거 메트릭은 의도적으로 보수적 — MAU 단독으로는 불충분(봇/저잔류 가능성).

**고려된 대안**: MVP 빌드와 병행하여 MyData operator 라이선스 시도. 5억 원 자본 lockup + 6–18개월이 다른 모든 결정을 지배하고 런칭을 지연시키므로 기각.

### 13.4 P-2 또는 Human으로 지연된 기타 Open Decisions

| # | 결정 | 지연 대상 | 결정 기한 |
|---|------|-----------|----------|
| OD-01 | 코스콤 RFQ 시점 | P-2 + HR-05 | Sprint 5 |
| OD-02 | Observability 스택 commit(CloudWatch-only vs. + Grafana) | P-2 | Sprint 3(Grafana 추가 시) |
| OD-03 | 관리 콘솔 build vs. buy | P-2 | Sprint 4 |
| OD-04 | ISMS-P 인증 목표일 | P-3 + HR-10 | Sprint 5 |
| OD-05 | Fork §10.4(b) CSV detector 우승자(rule-based vs. small-ML) | I-2 실증 | Sprint 3 종료 |
| OD-06 | Fork §10.4(d) Chat Drawer intent routing | I-2 실증 | Sprint 5 종료 |
| OD-07 | Fork §10.4(e) TWR vs. MWR 기본 제시 | 사용자 리서치 | Sprint 6 종료 |
| OD-08 | 유사투자자문업 신고 경로(등록 vs. 비규제 유지) | Legal | Sprint 2 종료 |
| OD-09 | Post-MVP 리밸런싱 제안 템플릿(rule-based, 법률 검토) | Legal + P-2 후속 | Post-MVP |

---

## 14. pACS 자기 평가

**종합 점수: 85 / 100**

| 기준 | 점수 | 근거 |
|------|------|------|
| **기능 스펙 명료성(Clarity of feature specification)** | 88 | 20개 MVP 기능(§3.1) 모두 architect §3.3 기준의 stable ID, persona, value prop, ui_hint, risk_level, advisory_risk flag, license_required, data sources, 수용 기준(각 3–5 불릿), 의존성, sprint target을 보유. 엔트리는 architect §3.6 예시와 R-1 페르소나 섹션을 인용. I-1/I-2 팀은 이 엔트리만으로 코딩을 시작할 수 있다. 소폭 감점: FEAT-21..38 행은 풀-엔트리 포맷 대신 compact form을 사용하나, 수용 기준이 architect §3.6 예시 + §7 컴플라이언스로부터 상속되어 actionable 유지. |
| **수용 기준 완전성(Completeness of acceptance criteria)** | 83 | 모든 MVP 기능에 테스트 가능한 기준(schema, endpoint shape, observable NFR, audit-log row, Gate behavior) 존재. 금액 기능은 decimal.js + 단위 테스트 코퍼스 인용. 소폭 감점: FEAT-12(배당 캘린더)는 한국 사전공시 ex-date 엣지 케이스를 더 구체화 가능; FEAT-18 ETF 비교는 구체적 tracking-error 산출 방법론 부재. P-2 또는 I-3 스토리 분해에서 정제 가능. |
| **Sprint 플랜 현실성(Sprint-plan realism)** | 82 | Sprint 0 이후 6 × 2주 스프린트는 공격적이나 Feature Registry 패턴(architect §3.1)을 고려할 때 6-FTE 팀에 달성 가능 — 기능 추가가 레지스트리 쓰기 + 핸들러이기 때문. 현실적 가정: 스프린트·엔지니어당 25 스토리 포인트. 리스크: Sprint 4에서 5개 다른 기능과 동시에 fork §10.4(a) 증권사 어댑터는 고분산; 2개 앵커 선정 + NH의 Sprint 5 fast-follow로 완화. 소폭 감점: Sprint 3는 FEAT-05 + FEAT-08 + FEAT-09 + FEAT-19로 4개의 상당한 기능을 운반하며, decimal.js 규율 또는 CSV 탐지 정확도가 부진 시 1 스프린트 지연 가능. |
| **컴플라이언스 체크리스트 Actionability** | 90 | 29개 항목 체크리스트(§7)에 owner, blocking sprint, status, evidence 포함. 모든 항목이 측정 가능("PIPA 준수"가 아닌 "보유 기간 클럭 구성"). HR-01..12가 체크리스트를 교차 참조. 최강 차원. |
| **리스크 레지스터 완전성** | 85 | 14개 architect 승계 리스크 + 8개 계획 특화 리스크(§12 Risk #15–22). 각각 확률 × 영향, 소유자, 스프린트 레벨 완화. 소폭 감점: PIPA 3%/10% 시나리오에 대한 정량적 과징금 노출 모델 부재 — §9.2 기준 P-3의 job. |
| **P-2 및 P-3에 대한 Handoff 준비도** | 85 | §9는 P-2를 위한 고정 입력값과 P-3 심화가 필요한 architect §11 항목을 열거. Fork 지점 인용; 리소스/예산 규모 제공. I-1..I-4용으로 §9.3–9.6은 test-first 모듈, 위젯 최소치, 분석 커버리지, 환경 매트릭스를 명시. 소폭 감점: Sprint-0 출구 기준(HR-11)은 모듈 단위에서 더 granular할 수 있으나 P-2 상세 백로그의 영역. |

**추가 범위(본 합성 외)로 점수를 높일 수 있는 영역**:
- 전체 38개 엔드포인트(10개뿐만 아니라)의 완전한 OpenAPI YAML(+2점 Clarity + Handoff).
- 기능별 Playwright E2E 시나리오 이름(+2점 Completeness).
- 정량적 과징금 노출 시나리오 모델(+1 Risk + Handoff).
- Fork §10.4(e) TWR/MWR 사용자 리서치 플랜(+1 Sprint-plan).

**하위 단계 에이전트가 필요한 것을 보유한 확신도**: 높음.
- **P-2**: 스프린트 타겟을 포함한 기능 목록, fork 지점, 리소스 가정, 속도 베이스라인, 고정된 계약 보유.
- **P-3**: 소유자를 포함한 22개 리스크 + architect §11 교차 참조 + 컨트롤 리스트로서의 컴플라이언스 체크리스트 보유.
- **I-1**: TDD test-first 모듈 목록, Feature Registry 시드 스펙, 컴플라이언스 인프라 우선순위(Sprint 0 게이팅) 보유.
- **I-2 / I-3**: 수용 기준, API 계약, 데이터 계약, Gate 와이어링 규칙을 포함한 20개 사용자 대면 기능 보유.
- **I-4**: 환경 매트릭스, 배포 체크리스트, 런칭 go/no-go 기준 보유.

임계값 ≥ 80 달성; pACS 85/100.

---

*Planning 합성은 워크플로우 wf-portfolio-001의 P-1 단계를 위해 planning-lead 서브에이전트(두 번째 역할)가 생산했다.*
*본 문서는 영문 원본이다. 한국어 번역은 P-1 완료 후 @translator 에이전트가 생산한다.*
*인용: architect 문서(`output-arch-P-1-en.md`) §-레퍼런스; R-1 §-레퍼런스; R-2 §-레퍼런스; R-3 §-레퍼런스; R-3 검증 리포트 §-레퍼런스.*
