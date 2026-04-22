# R-3: 규제 및 데이터 소스 조사 보고서
## 한국 개인 투자자를 위한 포트폴리오 관리 웹 애플리케이션

**Step ID**: R-3
**Agent(에이전트)**: research-lead
**Date**: 2026-04-22
**Status**: Complete
**Language**: Korean (translated)
**Scope(범위)**: 한국 개인 투자자를 위해 구축되는 증권사 비종속적(brokerage-agnostic) 포트폴리오 관리 웹 앱에 적용되는 법률·규제·데이터 소스 제약.

---

**번역 메타데이터**
- **번역일**: 2026-04-22
- **원본(영어) 파일 경로**: `outputs/research/output-research-R3-en.md`
- **pACS 자체 점수**: 90/100
  - T1 완전성: 7개 테마 섹션(A~G), 20개 이상의 비교표, 80개 출처 표, 9장 불확실성 맵, 10장 권고, pACS 자체 평가 전체를 누락 없이 이전.
  - T2 정확성: 법률·규제 용어의 의미와 뉘앙스(등록 vs. 신고, 개인화 vs. 비개인화 등)를 한국어 법률 관례에 맞게 정확히 전달.
  - T3 용어 일관성: glossary.yaml 및 R-1/R-2 ko 선례에 부합 — 한국 법령명은 한국어가 원형(자본시장법·개인정보보호법·신용정보법 등), 영어 약어는 최초 괄호 병기(FSCMA, PIPA, CIUPA, EFTA 등).
  - T4 자연스러움: 영어식 직역체 제거, 한국어 금융·법률 문체 구현.
  - T5 일관성: 동일 영어 용어는 전체 보고서에서 동일 한국어 용어로 번역(투자자문업, 유사투자자문업, 로보어드바이저, MyData 등).
- **새로 추가된 glossary 용어**: CIUPA, Collective Investment, Credit Information Use and Protection Act, Data Protection Officer, Dealing, Discretionary Investment, EFTA, Electronic Financial Supervision Regulations, Electronic Financial Transactions Act, FSC, FSCMA, FSS, Financial Investment Income Tax, Financial Investment Services and Capital Markets Act, Financial Services Commission, Financial Supervisory Service, ISMS, ISMS-P, Investment Advisory, KFTC, KRX, KoFIU, Korea Internet & Security Agency, Koscom, MyData, PIPA, PIPC, Personal Information Protection Act, Personal Information Protection Commission, Quasi-Investment Advisory, Robo-Advisor, Trust Business, common authentication certificate, compliance officer, financial certificate, simple authentication (총 36개 규제·금융 용어 신규 추가)

---

## 요약 (Executive Summary)

단 하나의 가장 핵심적인 발견은 이것이다: **(a) 거래를 체결하지 않고, (b) 개인화된 일대일 투자 권유를 제공하지 않으며, (c) 고객 자금이나 증권을 보유하지 않는 순수한 포트폴리오 추적 웹 앱은 자본시장법(FSCMA)상 투자자문업 등록 없이 한국에서 운영할 수 있다.** 그러나 앱이 특정 사용자에게 보상을 받고 개인화된 매수/매도/보유 권유를 발신하는 순간, **투자자문업** 영역으로 진입하여 금융위원회(FSC) 등록이 필요해진다(최소 자본금 2.5억 원, 등록 인력, 준법감시인 요건). 그렇지 않다면 **유사투자자문업** 신고로 가야 하는데, 유사투자자문업 자체가 일대일 개인화 자문을 금지한다. 따라서 제품은 법적으로 명확하게 정의된 선명한 "천장"을 가지고 있으며, Planning 단계는 이를 존중하며 설계해야 한다. 둘째, 한국의 MyData(본인신용정보관리업) 프레임워크는 R-1에서 식별된 핵심 기능인 **증권사 교차 포트폴리오 통합을 합법적·확장 가능하게 수행할 수 있는 유일한 경로**이며, MyData 사업자가 되려면 5억 원(약 36만 달러) 납입 자본금, FSC 라이선스, MyData 2.0 기술·보안 컴플라이언스가 필요하고 이는 6~18개월 프로세스다. 권고되는 과도기 경로는 기존 MyData 사업자와의 제휴, 또는 수동 입력 + CSV 임포트로의 출시다. 셋째, KRX(한국거래소) 실시간 시장 데이터는 코스콤(Koscom) 또는 인가 벤더를 통한 상업적 재배포 라이선스가 필요하며 소규모에서는 비용 부담이 과중하다. 반면 KRX 공공 데이터 기반의 무료 15분 지연 티어와 무료 DART Open API(API 키당 일일 2만 요청 실용 한도)는 함께 MVP 요구의 80%를 충족한다. 넷째, PIPA(개인정보보호법)의 2023년 개정(2023년 9월 15일 시행)과 2025년 MyData 2.0 규정은 공격적인 과징금 노출(총매출의 최대 3%, 반복·중대 위반 시 10%로 상향)을 만들어 냈으며, 개인정보보호위원회(PIPC)는 핀테크 사업자에 대해 수십억 원대 과징금을 부과할 의지를 입증했다(카카오페이 83억 원, 2025년 1월). 다섯째, **금융투자소득세(금투세)**는 시행되지 않고 정치적으로 폐지되었다. 당분간 기존의 양도소득세(해외 주식 22%, 지방소득세 포함), 증권거래세(폐지 이후 KOSPI/KOSDAQ 혼합 0.20%), 배당소득세(15.4% 원천징수, 2천만 원 초과 시 금융소득종합과세)가 여전히 지배적인 세제이며, 제품은 금투세 가설이 아닌 **이 현실 위에서** 세금 기능을 설계해야 한다.

---

## 1. 테마 A — 한국 금융 규제 (FSCMA·자문·로보어드바이저)

### 1.1 자본시장법(FSCMA) — 규제 대상 행위의 범위

**자본시장과 금융투자업에 관한 법률**(자본시장법, FSCMA)은 한국 증권 관련 사업의 모태 법률이다. 여섯 가지 규제 대상 "금융투자업"을 정의한다:

| 한국어 용어 | 영어 | 핵심 활동 | 본 앱과의 관련성 |
|-------------|------|-----------|----------------|
| 투자매매업 | Dealing | 자기 계정으로 매매 | 해당 없음 |
| 투자중개업 | Brokerage | 고객 주문 중개 | 해당 없음 |
| 집합투자업 | Collective Investment | 펀드 운용 | 해당 없음 |
| **투자자문업** | **Investment Advisory** | **보상을 받고 금융투자상품에 관한 투자판단/조언을 제공** | **개인화된 자문 기능 추가 시 잠재적으로 해당** |
| **투자일임업** | **Discretionary Investment** | **고객 자산에 대한 재량권을 가지고 고객을 대신하여 투자 결정** | **앱이 거래를 실행/지시할 때만 발동 — 회피 대상** |
| 신탁업 | Trust Business | 신탁 재산 운용 | 해당 없음 |

[Confidence: High — 자본시장법의 법정 체계에서 직접 도출]

**핵심 구분**: 사용자가 입력한 보유 자산을 집계·시각화하고 분석치(수익률, 배분, 리스크 지표)를 표시하되, 보상을 받고 개인화된 매수/매도 권유를 발신하지 않는 포트폴리오 *추적기*는 금융투자업으로 규제되지 않는다.

### 1.2 투자자문업 vs. 유사투자자문업 vs. 비규제 — 결정적 구분

| 기준 | 투자자문업 (Investment Advisory) | 유사투자자문업 (Quasi-Investment Advisory) | 비규제 (예: 순수 추적기) |
|-----|-----------------------------------|--------------------------------------------|-------------------------|
| **법적 근거** | 자본시장법 제6조 제6항, 제18조에 의한 등록 | 자본시장법 제101조 | 해당 없음 |
| **자문의 성격** | 특정 고객에 대한 개인화된 맞춤 자문 | 비개인화, 불특정 다수를 대상으로 한 일방향 방송 | 투자자문 자체가 없음 |
| **보상** | 있음(자문에 대한 수수료) | 있음(구독/회원비) | 비자문 기능에 한해 무료 또는 유료 가능 |
| **최소 자본금** | 2.5억 원(펀드/ELS 전용은 1억 원) | 없음 | 없음 |
| **인력** | 투자권유자문인력 1인 이상 등록 | 사전 등록 교육 필수 | 없음 |
| **등록 기관** | FSC(FSS 경유) | FSS 신고 | 없음 |
| **일대일 상담** | 허용(핵심 활동) | **금지**(VIP 채팅방·DM 추천 불가) | 해당 없음(발생해서는 안 됨) |
| **이해상충 체계** | 필수 | 불필요 | 해당 없음 |
| **2024년 자본시장법 개정 영향** | 변화 없음 | **2024년 8월 14일자로 진입·퇴출 규제 강화** — 불법 채팅방 영업 타깃 | 해당 없음 |

[Confidence: High — 출처: KDI, FSC, 김앤장, 이투데이, 나무위키 투자자문사]

**본 제품에 대한 해석**:
- "당신의 포트폴리오는 반도체에 45% 집중되어 있습니다"를 보여주는 대시보드는 *정보*이지 규제 대상 자문이 아니다.
- "삼성전자는 AI 칩 수요의 수혜를 받을 수 있습니다 — 추가 매수를 검토하세요"라고 특정 사용자에게 구독료를 받고 전달하는 툴팁은 투자자문업 등록을 요할 가능성이 높다.
- 규칙 기반 리밸런싱 제안("당신의 목표 배분은 KOSPI 60% / 미국 40%, 현재는 55/45입니다. 미국 주식 $X를 매도하고 KOSPI $X를 매수하여 리밸런싱하세요")은 회색 지대다. 일반적/알고리즘적이며 "자문이 아닌 정보"로 명시되고 명확한 리스크 디스클레이머가 있다면 자본시장법 밖에 남을 수 있다. 개인화되고 목표 연계적이라면 선을 넘을 가능성이 크다.
- FSC의 구속력 있는 해석(CaseNote 금융위원회·금융감독원, 유사투자자문업 해당여부 질의)은 "단순한 금융 지식 제공"은 유사투자자문업에 해당하지 않지만, "금융투자상품에 관한 투자판단 또는 조언"을 보상을 받고 사업으로 제공하는 것은 해당한다고 확인한다.

[Confidence: Medium-High — 경계가 사실 특정적이며 제안 기능 출시 전 법률 검토 필요]

### 1.3 로보어드바이저 규제와 코스콤 테스트베드

**로보어드바이저 = 알고리즘 의사결정을 수행하는 투자자문업 또는 투자일임업**. FSC의 「로보어드바이저 운영 가이드라인」(2023)에 따라 로보어드바이저는:
- 투자자문업 또는 투자일임업 사업자로 등록되어야 함
- 상업적 출시 전 코스콤 로보어드바이저 테스트베드(RATB)를 통과해야 함
- 수수료·전략·리스크 평가를 투명하게 공시해야 함
- 고객 적합성 검증을 수행해야 함

**코스콤 테스트베드 프로세스** [Confidence: High — 출처: 코스콤 공식 프로세스 페이지]:

| 단계 | 소요 기간 | 활동 |
|------|-----------|------|
| 사전심사 | 0.5개월 | 자격 검증(자동화, AUM 임계치) |
| 본심사 | **6개월** | 테스트 계정에서 실제 포트폴리오 운영; 10개 영역 평가(알고리즘 합리성, 분산투자, 리밸런싱 로직, 다계좌 관리, 규제 준수, 보안, 운영 안정성) |
| 최종심의 | 0.5개월 | 심의위원회 승인 |
| **총계** | **약 7개월** | |
| 사후심사 | 2023년 6월 이후 상시 | 컴플라이언스 모니터링 — 알고리즘 규칙과 실제 거래 비교 |

2025년 말/2026년 초 기준 약 **20개 로보어드바이저가 테스트베드를 통과**했으며, FSC는 라이선스 절차를 간소화하여 이를 약 35개로 확대할 의지를 표명했다. 테스트베드 수수료는 코스콤 사이트에 공개되어 있지 않다. 직접 문의(RAtestbed@koscom.co.kr)가 필요하다. 업계 보고에 따르면 운영 테스트 인프라 비용은(인력·인프라 제외) 수천만 원대로 추정되지만 직접 검증이 필요하다. [Confidence: Medium — 운영 비용이 공공 검증되지 않음]

**본 제품에 대한 시사점**: 로보어드바이저 경로를 선택할 경우 타임라인과 자본 요건으로 MVP에서는 배제된다. 로보어드바이저 분류를 *회피*하도록 제품을 설계해야 하며(자동 재량 없음, 개인화된 매수-매도 주문 없음), 세금·리밸런싱 기능은 규칙 기반·사용자 트리거 방식의 "정보 제안"으로 유지하고 명시적 디스클레이머를 붙여야 한다.

### 1.4 규제 기관 — 누가 무엇을 관장하는가

| 기관 | 한국어 | 역할 | 본 앱과의 접점 |
|------|--------|------|----------------|
| **FSC** | 금융위원회 | 정책 수립, 라이선스, 규정 제정 | 본 앱이 투자자문업 또는 MyData 사업자가 된다면 라이선스 부여 기관 |
| **FSS** | 금융감독원 | 감독, 검사, 집행 | 일상 감독기관; DART 운영 |
| **Koscom** | 코스콤 | 거래소 IT, 로보어드바이저 테스트베드, 시장 데이터 배포 | 테스트베드 운영자; 시장 데이터 벤더 경로 |
| **PIPC** | 개인정보보호위원회 | PIPA 집행, 개인정보처리방침 심사 | 1차 프라이버시 규제기관 |
| **Korea Credit Information Foundation** | 한국신용정보원 | MyData 중계 중앙 게이트웨이 운영 | MyData 연동 시 상대방 |
| **KISA** | 한국인터넷진흥원 | ISMS/ISMS-P 인증 | 정보보안 컴플라이언스 인증 기관 |
| **KoFIU** | 금융정보분석원 | AML/가상자산 감독 | 크립토 추가 시에만 관련 |

[Confidence: High]

### 1.5 최근 규정 제정 (2023–2026)

| 날짜 | 변경 사항 | 관련성 |
|------|-----------|--------|
| **2023년 2월 27일 → 9월 15일** | PIPA 대규모 개정 시행 | 정보주체 권리 확대; 과징금 총매출의 최대 3%(종래는 정액 상한); 정보 이동권 도입 |
| **2024년 8월 14일** | 유사투자자문업 규제를 강화하는 자본시장법 개정 | 채팅방 영업 타깃; 진입·퇴출 규제 강화 |
| **2025년 1월 21일** | 신용정보업 감독규정 개정 | MyData 기술·보안 기준 업데이트 |
| **2025년 2월 3일** | 전자금융거래 감독규정 개정 | 가명 신용정보가 R&D 네트워크에서 사용 가능 |
| **2024년 5월** | 혁신금융서비스 신청 FSC 분기 윈도우 | 규제 샌드박스 진입 용이화 |
| **2024년 8월** | FSC 생성형 AI 규제 샌드박스 | 핀테크 내 AI 기능을 통제된 조건하에 허용 |
| **2025년 6월 19일** | **MyData 2.0 출시** | 사용자 편의·보안·정보주체 권리 강화; 14세 이상 청소년의 MyData 계정 개설 가능(2024년 4월 4일 FSS 발표) |
| **2024년 말** | **금융투자소득세 폐지**(국회 법안) | 금투세 영구 보류; 증권거래세율 약 0.20% 혼합으로 복귀 |
| **2024년 12월 11일** | **가상자산 소득세 2027년까지 연기** | 크립토 과세가 2027년 1월 1일로 연기 |
| **2025년 9월** | 한국 FSC/FSS 구조 유지(개편 보류) | 규제 기관 구조 안정 |

[Confidence: High — IAPP, FSC 보도자료, Lexology, Korea Times, Shin & Kim 뉴스레터, Hunton에 대해 모두 교차 검증]

---

## 2. 테마 B — 데이터 보호 및 프라이버시

### 2.1 개인정보보호법(PIPA) — 2023년 개정 및 2026년 현황

2023년 9월 15일 시행된 PIPA 개정은 한국 핀테크 프라이버시 법제에서 10년 만에 가장 중대한 변화다. 핵심 조항:

| 조항 | 세부 내용 | 본 앱에 대한 영향 |
|------|-----------|-------------------|
| **OSP와 ODC의 통합 규제** | 온라인 서비스 제공자와 일반 개인정보처리자가 이제 동일 규제 | "단순 웹사이트"라는 예외 주장 불가 |
| **정보 이동권** | 사용자는 표준화된 형식으로 개인정보 반출을 요구 가능 | 데이터 반출 구현 필수(이미 계획 — CSV/JSON) |
| **자동화된 의사결정 설명 요구권** | 사용자에게 중대한 영향을 미치는 순수 자동화된 결정에 대한 거부권 포함 | 인간 검토 없이 리밸런싱을 권고하면 사용자가 거부 가능 |
| **형사처벌을 대체하는 행정제재** | 집행 간소화; 대부분 기소 대신 과징금 | 기소 리스크는 낮아지되 과징금 노출은 증가 |
| **국외 이전 제한** | 동의 + 이전 대상국·목적·보유 기간·수령자 고지 | §2.5 참조 |
| **개인정보 보호책임자(DPO)** | 일정 기준 충족 처리자에 의무화 | 사용자 1만 명 이상 또는 민감정보 대규모 처리 시 DPO 지정 필요 |
| **의무 유출 통지** | PIPC와 영향받는 사용자에게 72시간 내 통지; 2025년 개정으로 확률적 트리거로 이동(유출 의심만으로 충분) | Day 1부터 사고 대응 계획 필요 |
| **과징금 상한** | 총매출의 최대 **3%**, 3년 내 반복된 고의/중과실 위반 또는 1천만 명 이상 영향 또는 PIPC 시정명령 불이행 시 **10%**로 상향 | 규모가 커지면 존립 리스크 — 컴플라이언스 투자 필수 |

[Confidence: High — IAPP, Shin & Kim, Hunton, Lexology 모두 교차 확인]

**2024-2025년 PIPC 집행이 실질적 위력을 입증**:
- **골프존**: 75억 원(약 520만 달러), 2024년 5월 — 데이터 유출
- **Meta**: 216억 원, 2024년 11월 — 별도 동의 없이 종교·정치 성향을 추론하여 광고 타깃팅
- **카카오페이**: 83억 원, 2025년 1월 — 동의 없이 4천만 명의 데이터를 알리페이로 전송; 알리페이에도 파생 알고리즘 삭제 명령

[Confidence: High — IAPP, DataGuidance, Loeb]

### 2.2 신용정보법(CIUPA)

신용정보법(Credit Information Use and Protection Act, CIUPA)은 "신용정보"의 수집·이용·제공을 규율하며, 한국 법상 "신용정보"는 다음을 포함한다:
- 계좌 잔액, 예금, 대출, 신용카드 사용
- **증권 보유 및 거래 내역**(명시적으로 범위 내)
- 보험 계약, 연금 기여

| 조항 | 관련성 |
|------|--------|
| **본인신용정보관리업(MyData)** | API를 통해 증권사 데이터를 합법적으로 통합하기 위해 본 앱이 되어야 할 라이선스 사업 카테고리 |
| **동의 요건** | 수집, 이용, 제공, 국외 이전에 대한 개별 동의 |
| **가명처리 체제** | 통계·연구·공익 목적을 위해 동의 없이 가명 신용정보 이용 가능(통제 조건하) |
| **데이터 보유 및 삭제** | 목적 달성 시 삭제 의무; 사용자는 삭제 요구 가능 |
| **과징금 상한** | 총매출의 최대 3%(PIPA와 정렬) |

핵심 시사점: **사용자 신용정보를 수집하는 순간(예: MyData 또는 잔액·거래 내역을 포함하는 직접 브로커 API 피드를 통해), PIPA에 더하여 신용정보법 적용 대상이 된다.** [Confidence: High]

### 2.3 전자금융거래법(EFTA)

전자금융거래법(Electronic Financial Transactions Act, EFTA. 최초 2007년 시행, 최근 실질 개정 2024년 9월 15일)은 전자금융거래를 규율한다. 핵심 관련성:

| 조항 | 세부 내용 |
|------|-----------|
| **범위** | "금융회사" 또는 "전자금융업자"가 제공하는 모든 "전자금융거래"에 적용 |
| **본 앱에 적용되는가?** | **모호함** — 자금을 보유하지 않고, 결제를 청산하지 않으며, 거래를 실행하지 않는 순수 포트폴리오 추적기는 EFTA상 "전자금융업"에 해당하지 않을 가능성이 크다. 그러나 결제를 처리하는 기능을 추가하거나(PG를 통한 구독 청구는 무방 — PG의 EFTA 노출이지 본 앱의 것이 아님) 거래 개시를 위해 은행/증권사와 연동하면 EFTA 범위로 진입한다. |
| **인증 요건** | 적용 대상 사업자에 한해: 민감 기능 접근에 다요소 인증 필수; 구체적 2FA 방식은 전자금융감독규정(EFSR)이 규율 |
| **2024년 개정(9월 15일)** | 선불업자 범위 확대; 사용자 자금 안전 보관 의무 |

[Confidence: Medium — EFTA 범위는 사실관계에 크게 의존; 법률 검토 필요]

### 2.4 개인정보보호위원회(PIPC) — 핀테크 앱을 위한 가이던스

PIPC는 2024-2025년을 거치며 점진적으로 엄격해지는 가이던스를 발표해 왔다:
- **AI 거버넌스 초점**: 핀테크 내 자동화된 의사결정(신용 평점, 투자 권유)은 강화된 조사 대상
- **국외 이전 집행**: PIPC는 국외 이전을 적극 조사 중(카카오페이/알리페이 사례)
- **정보주체 권리 집행**: 사용자는 미준수에 대해 소송 가능; 법정 손해배상 가능
- **프라이버시 바이 디자인 기대**: 엔지니어는 제품 설계 *중*에(사후가 아닌) 데이터 흐름도·보유 기간·목적 제한을 문서화할 것으로 기대됨

[Confidence: Medium-High — IAPP 2025 PIPC 보도, PIPC 자체 영문 가이던스]

### 2.5 국외 데이터 이전 규칙

**R-2의 AWS 서울 리전(ap-northeast-2) 권고는 올바른 결정이다 — 국외 이전 노출을 최소화한다.** 그러나 AWS 서울을 사용하더라도 관리해야 할 리스크가 있다:

| 시나리오 | 국외 이전? | 필요 조치 |
|----------|------------|-----------|
| 주 컴퓨팅·DB가 AWS 서울(ap-northeast-2) | 없음(데이터가 한국 내 유지) | 표준 PIPA 컴플라이언스 |
| AWS 도쿄 또는 싱가포르로 백업/DR 복제 | **있음** | 동의 + 고지 + 계약적 안전장치 필요 |
| 사용자 데이터를 비한국 POP에 저장하는 Cloudflare/Vercel 엣지 캐싱 | **잠재적으로 있음** | 한국 POP으로 캐싱 제한 또는 PII 캐싱 회피 구성 |
| 한국 외부에 데이터를 저장하는 서드파티 SaaS(예: Datadog, Segment, 외부 인증) | **있음** | 각 벤더마다 별도 동의 고지 필요 |
| 본 앱 서버에서 미국 서버의 Yahoo Finance / Google Finance로 데이터 가져오기 | 없음(우리는 사용자 데이터가 아닌 쿼리를 보냄) | 티커 심볼만 송신, PII 아님 — 수용 가능 |
| 사용자 컨텍스트가 포함된 Sentry / 에러 트래킹 | **있음** | 자체 호스팅 또는 한국 리전 사용; 미국 Sentry에 이메일/userId 송신 금지 |

**권고**: 모든 PII(사용자 프로필, 이메일, userId에 연결된 보유 자산 데이터)를 한국 내에 두도록 명시적으로 설계한다. 한국 리전 Sentry 또는 자체 호스팅 등가물 사용. 개인정보처리방침에 데이터 맵을 문서화. [Confidence: High]

### 2.6 GDPR 적용 가능성

GDPR은 다음에 해당하는 비EU 주체에 대해 역외 적용된다(제3조):
- **EU 거주자에게 재화/서비스 제공**(의도 기반, 우연적 아님), 또는
- **EU 거주자의 행동 모니터링**

| 시나리오 | GDPR 적용? |
|----------|------------|
| 한국어 전용 UI, 원화 가격, 한국 투자자 대상의 한국 앱 | 아니요 — EU 거주자를 "대상"으로 하지 않음 |
| 영문 UI로 글로벌 제공되는 한국 앱 | **가능성 있음** — EU 거주자가 가입하는 경우 |
| 독일/영국 내 한국 교민을 명시적으로 마케팅하는 한국 앱 | **예** |
| 가끔 EU 거주 관광객이 가입하는 한국 앱 | 회색 지대 — 통상 "대상" 간주되지 않음 |

**권고**: 한국어 전용으로 출시(R-1 계획대로). 영문 UI는 v2로 미룬다. 영문 UI 추가 시에는 (a) EU IP 지오 차단, (b) GDPR 컴플라이언스 구현(DPA, 쿠키 동의, 정보주체 권리 워크플로) 중 하나를 수행하거나, (c) EU 대리인 지정(GDPR 제27조). [Confidence: High]

---

## 3. 테마 C — 시장 데이터 소스 (KRX / DART)

### 3.1 KRX 시장 데이터 라이선스 계층

| 계층 | 설명 | 지연 | 비용 | 상업적 재배포 |
|------|------|------|------|--------------|
| **Tier 1: 실시간 Level 1/Level 2** | 실시간 호가, 전체 호가창 | <100ms | 계약 기반 — 코스콤 또는 인가 벤더 경유; 통상 기관 가격(연 수천만 원+) | KRX/코스콤 명시 라이선스 필요 |
| **Tier 2: 지연(15분)** | 15분 지연 호가 | 15분 | 역사적으로 무료/저비용; KRX 데이터 마켓플레이스 공개 엔드포인트 및 서드파티 앱으로 제공 | 출처 표시 시 재배포 통상 허용 |
| **Tier 3: EOD(종가)** | 장 마감 후 일간 OHLCV | T+0 저녁 | KRX 공공 데이터 무료; 보강된 필드가 있는 벤더는 유료 | 통상 허용 |
| **Tier 4: KRX Open Data Portal** | 기준 데이터, 기본 통계(정보데이터시스템) | EOD | 무료 | KRX 약관에 따름 |

[Confidence: Medium-High — KRX/코스콤 가격은 공공 완전 공개되지 않음; 구체적 수치는 직접 견적 필요]

**인가 재배포자**(선별):
- **코스콤** — 국영, 주요 공식 재배포자; 증권사 실시간 피드의 근간
- **에프앤가이드(FnGuide)** — 재무 펀더멘털 + 파생 분석; 상업적 배포이나 엄격한 라이선스 조항(§4 참조)
- **이베스트(eBest)** — 브로커 인프라를 통한 실시간 배포
- **글로벌 벤더**: ICE(KRX 스트리밍 데이터), Tick Data(2008년 이후 KRX 틱 데이터), Refinitiv/Bloomberg(기관용)

### 3.2 DART Open API(전자공시시스템) — 공시

DART Open API(opendart.fss.or.kr)는 FSS가 운영하며 한국 기업 공시 데이터에 대한 무료 접근을 제공한다.

| 속성 | 세부 내용 | 출처 |
|------|-----------|------|
| **사용 주체** | 누구나 — 개인, 기업, 기관 | opendart.fss.or.kr/intro/main.do [Confidence: High] |
| **비용** | "금융감독원이 제공하는 서비스는 원칙적으로 무료" | OpenDART 약관 제11조 제1항 [Confidence: High] |
| **요청 한도** | 홈페이지 게시, FSS가 변경 가능; 개발자 커뮤니티에서 역사적으로 **API 키당 일일 10,000~20,000 요청**으로 보고; 약관 문서에는 공식 명시 없음 | OpenDART 약관 제10조 제4항; 커뮤니티 보고 [Confidence: Medium — 이번 세션에서 1차 출처로 현행 한도 미검증] |
| **인증** | 이메일 인증 등록을 통한 API 키 | OpenDART 인증키 신청 [Confidence: High] |
| **상업적 이용** | 명시적으로 금지되지 않음; 제7조 제4항은 이용 환경·목적 공개 요구 | OpenDART 약관 [Confidence: High] |
| **데이터 재배포** | 저작권은 공공데이터법이 규율 — 통상 출처 표시 시 허용 | OpenDART 약관 제16조 제4항 [Confidence: Medium] |
| **보증/책임** | FSS는 정확성/완전성에 대한 보증 없음; 손익에 대한 책임 없음 | OpenDART 약관 제23조 제1항~제2항 [Confidence: High] |
| **데이터 카테고리** | 공시서류(XML), 재무제표, 정기 보고서, 지분/주주 보고서, 주요 사항 보고서 | OpenDART 문서 [Confidence: High] |

**시사점**: DART Open API는 공시를 위한 신뢰할 수 있고 무료이며 공식적으로 인가된 소스다. 출처 표시 시 상업적 이용 안전. 요청 한도 예산은 MVP 규모에 충분하다.

### 3.3 공시(Disclosure) 요건 — 무엇을 표시해야 하는가

자본시장법 제161조~제164조(정기 보고서) 및 제166조~제172조(수시 공시)에 따라:
- **정기**: 사업보고서, 반기보고서, 분기보고서
- **수시**: 주요 경영 사항, 자본 변동, M&A, 중대 소송
- **공정 공시**: KIND(공시시스템) 및 DART를 통한 실시간 공시

**본 앱은 공시를 표시할 의무는 없다**(인가 플랫폼이 아니므로). 그러나 맥락 없이 가격/펀더멘털을 제시할 경우, 중대 공시(예: 계속기업 존속 경고)를 놓친 사용자가 앱이 오도했다고 주장할 수 있다. 베스트 프랙티스: 모든 종목 화면에 최신 DART 공시 목록을 연결한다. [Confidence: Medium — 법적 의무라기보다 베스트 프랙티스]

### 3.4 기업 액션(Corporate Actions) 데이터

| 기업 액션 | 무료 소스 | 유료/공식 |
|-----------|-----------|-----------|
| **배당(Dividends)** | KRX 데이터 마켓플레이스(EOD), DART(공시) | 코스콤, 에프앤가이드, ICE |
| **액면분할(Stock splits)** | DART 공시, KRX 기업 액션 페이지 | 코스콤, 벤더 |
| **유상증자(Rights offerings)** | DART, KRX | 코스콤 |
| **배당락일(Ex-date)** | **한국 특유 규칙**: 배당락일이 분기 말 영업일의 직전 영업일로 고정되며, 통상 배당 발표 *이전에* 설정됨 — 신중히 모델링해야 할 알려진 특이사항 | 코스콤, 한국예탁결제원(KSD) |
| **ETF 기업 액션** | KRX ETF 전용 페이지, 운용사 웹사이트 | 에프앤가이드, 코스콤 |

[Confidence: Medium-High — 한국의 사전 발표 배당락일은 학술·산업 문헌에 잘 기록됨]

**발표 이전의 배당락일 특이사항**은 정확한 수익률 계산에 결정적이며 미국/EU 시장 대비 주목할 차별점이다. 본 앱 분석 엔진은 글로벌 T-1 배당락 규칙이 아닌 이 관습을 사용해야 한다.

---

## 4. 테마 D — 증권사 / 계좌 통합 API

### 4.1 MyData(본인신용정보관리업) — 전략 경로

**MyData는 한국에서 증권사 교차 통합을 위한 유일한 합법적·확장 가능·API 기반 경로다.** 2020년 신용정보법 개정으로 설립되었고, 2022년 운영되기 시작했으며, 2025년 6월 19일 MyData 2.0으로 업그레이드되었다.

| 속성 | 세부 내용 | 출처 |
|------|-----------|------|
| **법적 근거** | 신용정보법; 신용정보업 감독규정 | Law.go.kr, Lexology [High] |
| **최소 자본금** | **5억 원**(약 36만 달러) 납입 자본금 | Lexology, IAPP [High] |
| **신청 프로세스** | FSC 라이선스; 6개 범주 평가(자본, 보안, 사업 계획, 주주 건전성, 이사회, 전문성) | S&P, Regulation Asia [High] |
| **타임라인** | 신청부터 승인까지 6~18개월 추정 | 업계 보고 [Medium] |
| **외국인 소유** | 한국 현지 자회사 설립 필수; 주주는 건전성/자본 테스트 충족 필요 | Lexology [High] |
| **데이터 범위** | 은행, 카드, 보험, **증권**(2023년 말 최초 69개 사업자 중 증권사 10곳 포함), 할부금융, 통신/IT | IAPP, Regulation Asia [High] |
| **기술 표준** | 한국신용정보원 중앙 게이트웨이(developers.mydatakorea.org)를 통한 API 사용 필수; 시행 후 스크레이핑 금지 | mydatakorea.org [High] |
| **비용 모델** | 사업자가 최종 사용자에게 부과하는 건당 수수료 없음; 사업자 간 전송 수수료는 규율됨 | Law.asia [Medium] |
| **MyData 2.0(2025년 6월)** | 보안·정보주체 권리·사용성 강화; 14세 이상 청소년 자격 | FSS [High] |

**본 제품의 전략 옵션**:

| 옵션 | 장점 | 단점 | 권고 |
|------|------|------|------|
| **A. MyData 사업자 되기** | 완전한 통제; 직접 데이터 접근; 중간자 없음 | 5억 원 자본 잠금; 6~18개월 라이선싱; 지속적 컴플라이언스 부담 | 탄탄한 규제 자문을 동반한 시리즈 A 이후에만 실행 가능 |
| **B. 기존 MyData 사업자와 제휴**(BaaS 방식 계약을 통한 화이트라벨 데이터 접근) | 신속한 출시; 라이선싱 오버헤드 없음; 파트너 컴플라이언스 활용 | 수익 공유; 데이터 접근이 파트너 ToS에 의존; "정보 위탁"에 대한 규제 회색 지대 | **초기 단계 권고** — 뱅크샐러드 또는 핀테크 이네이블러와 접촉 |
| **C. 수동 입력 + CSV 임포트(API 통합 없음)** | 규제 비용 영(0); 신속 MVP | UX 마찰; 사용자가 수동으로 갱신해야 함; 확장성 제한 | **MVP 권고** — 본 앱의 1차 과도기 전략 |
| **D. 증권사별 직접 API 통합(사용자가 본인 API 키 사용)** | 사용자 본인 자격증명 사용; 본 앱에 의한 재배포 없음; 규제 접점 최소 | 사용자가 API 키를 발급받아야 함(마찰); 모든 증권사가 소매 API 이용을 지원하지는 않음 | **C와 병행한 2차 경로 권고** |

[Confidence: High — 실무 가이드와 업계 보고에 교차 검증된 옵션 프레임워크]

### 4.2 증권사 직접 API — 상세 매트릭스

| 증권사 | API 이름 | 접근 모델 | 소매 허용 | 크로스플랫폼 | 비용 | 재배포 조건 | 신뢰도 |
|--------|---------|-----------|-----------|--------------|------|-------------|--------|
| **한국투자증권(KIS)** | KIS Developers (REST + WebSocket) | 사용자가 본인 KIS 계정에 연결된 개인 API 키 등록 | 예 | 예(REST) | 무료(거래 수수료) | 공개 문서화 없음; ToS는 KIS 조항 준수 요구; 데이터는 사용자 계정에 연결(재배포 문제 최소) | Medium-High |
| **키움증권(Kiwoom)** | OpenAPI+(레거시 OCX) + REST API(신규) | 키움 계정에 연결된 개인 API 키 | 예 | OCX: Windows 전용; REST: 크로스플랫폼 | 무료(거래 수수료) | ToS 검증 필요; 역사적으로 서드파티 재배포에 보수적 | Medium |
| **이베스트투자증권(eBest)** | eBest Open API (REST + WS) | 개인 API 키 | 예 | 예 | 무료 | 엔드포인트별 문서화 | Medium |
| **NH투자증권** | QV Open API | 개인 API 키 | 예 | 예 | 무료 | 영문 문서 제한적 | Medium |
| **NH농협(NH Open Platform)** | developers.nonghyup.com | 개인/기업 API 키 | 예(은행 중심) | 예(REST) | 무료 티어 | 핀테크 친화적 조항 | Medium |
| **미래에셋증권(Mirae Asset)** | Mirae Asset Open API | 소매 접근 제한(기관 중심) | 부분 | 예 | 공공 가격 없음 | 보수적 | Low-Medium |
| **삼성증권(Samsung Securities)** | 기관 전용 | 아니요(소매 API 미제공) | 아니요 | 해당 없음 | 해당 없음 | 해당 없음 | Medium |

**핵심 설계 패턴 — 사용자 인증 데이터 흐름**:
```
사용자 → KIS API 키 제공 →  본 앱이 키를 암호화 저장 → 본 앱 서버가 사용자 키로 사용자 데이터를 페치
```
이 패턴은 데이터가 증권사에서 사용자 본인 계정을 통해 사용자 본인 자격증명으로 흐르기 때문에 재배포 우려를 회피한다. 본 앱은 FSC 가이던스상 사실상 "기술적 조력자"다.

[Confidence: Medium — 이는 업계 관행이나, 정확한 법적 성격은 공개 가용 FSC 가이던스에서 공식 승인되지 않음]

### 4.3 대안 — CSV / 계좌 명세서 업로드

모든 주요 한국 증권사는 최소한 다음을 제공한다:
- 월간 계좌 명세서(PDF)
- 연간 세무 명세서(PDF)
- 거래 내역 CSV 반출(모든 주요 증권사의 웹 포털에서 제공)

본 MVP 전략: 상위 5개 증권사(키움, 삼성, NH, 미래에셋, KB)에 대한 증권사별 파서와 그 외에 대한 일반 CSV 스키마를 통해 CSV 임포트를 지원한다. 이는 규제 리스크가 가장 낮은 경로이며 통합 사용 사례를 Day 1에 해결한다. [Confidence: High]

---

## 5. 테마 E — 서드파티 데이터 / 리서치 제공자

### 5.1 에프앤가이드(FnGuide) — 데이터 라이선스 분석

에프앤가이드는 한국의 지배적 펀더멘털 데이터 벤더다. 라이선스 조항(corp.fnguide.com 출처):

| 조항 | 세부 내용 |
|------|-----------|
| **이용 권리** | 개인·내부 이용 / 리서치에 한함 |
| **부분 인용** | 인쇄물 또는 전자 문서에서 허용 |
| **데이터베이스 구축** | **금지** |
| **고객 또는 제3자에 제공/노출** | **금지**(무료·유료 여부 불문) |
| **라이선스 부여** | 비독점, 양도 불가, 제한적, 구독 기간 |
| **공유 불가** | 구독자 전용 |
| **가격** | 코인 기반 API 모델 — 호출당 최소 1코인, 소수점은 올림 |
| **데이터 피드 서비스** | FTP 또는 API로 고객 요청 데이터셋 전달 |

[Confidence: High — 에프앤가이드 기업 페이지에서 직접]

**시사점**: **에프앤가이드는 소비자 대상 앱의 1차 데이터 소스로 적합하지 않다.** 라이선스가 최종 사용자에 대한 데이터 노출을 명시적으로 금지한다. 내부 이용(예: 자체 분석 모델 또는 유료 기업 고객을 위한 화면 전용 대시보드)은 가능하나 소매 사용자 표시는 불가. 이는 흔한 가정을 배제하는 중요한 발견이다.

### 5.2 Bloomberg / Refinitiv

| 제공자 | 소매 관련성 | 비용 | 적합성 |
|--------|-------------|------|--------|
| **Bloomberg Terminal / Data License** | 기관 전용 가격; Terminal 사용자당 연 24,000~27,000달러 | 해당 없음 | 소매 대상 앱에 비관련 |
| **Refinitiv / LSEG Data** | 기관 중심 | 연 5자리+ 고액 | 소매 대상 앱에 비관련 |

[Confidence: High]

### 5.3 Yahoo Finance / Google Finance — 법률/ToS 리스크

**Yahoo Finance ToS는 사전 허가 없는 자동 접근 및 스크레이핑을 명시적으로 금지**한다(Yahoo 이용약관, 복수 ToS 분석 소스에서 교차 확인). 핵심 리스크:
- Yahoo ToS: "본 서비스의 어떤 부분도 명시적 서면 허가 없이 상업 목적으로 복제·수정·배포·활용해서는 안 된다"
- 상업 이용을 위한 대규모 스크레이핑 = 계약 위반 리스크 + 잠재적 저작권/데이터베이스 권리 청구
- 기술적: yfinance 및 유사 비공식 래퍼는 문서화되지 않은 엔드포인트에 의존하여 갑작스러운 차단에 노출됨
- 한국 주식 신뢰성: 문서화된 공백, 오래된 데이터, 누락 티커

**권고**: Yahoo Finance를 프로덕션 데이터 소스로 사용하지 말 것. 개발/테스트 스캐폴딩에만 사용하고 출시 전 교체할 것. Google Finance 스크레이핑에도 동일 원칙. [Confidence: High]

### 5.4 대안 — pykrx, FinanceDataReader

KRX와 네이버 금융을 스크레이핑하는 오픈소스 Python 라이브러리. 법적 지위는 회색 지대(인증 배후가 아닌 공개 표시 데이터를 스크레이핑)이나 한국 퀀트 커뮤니티에서 널리 사용된다.

| 라이브러리 | 적합성 | 리스크 |
|-----------|--------|--------|
| pykrx | EOD 백필, 개발 | KRX 웹사이트 구조 의존; 깨질 수 있음; 프로덕션 상업 이용은 ToS 회색 지대 |
| FinanceDataReader | 교차 시장 EOD 데이터 | pykrx와 동일 프로필 |

**권고**: 역사적 백필과 개발 환경에 한정 사용. 프로덕션에서는 라이선스 피드로 전환. [Confidence: Medium]

---

## 6. 테마 F — 세금 및 보고

### 6.1 금융투자소득세(금투세) — 현황: 폐지됨

타임라인:
- 2020: 금투세 법제화, 원래 2023년 시행 예정
- 2022-2024: 다수 연기
- **2024년 말 → 2025년**: 정치적 반전 이후 국회가 사실상 금투세를 폐지; 법안은 시행으로부터 멀어짐
- 2026년 4월 기준: **금투세는 시행 중이 아니며 단기 내 재도입 기대되지 않음**
- 가상자산 과세(금투세와 별개): 2025년 1월 1일 → **2027년 1월 1일**로 연기

[Confidence: High — KED Global, Korea Times, EY 2025 세제 개편 알림 모두 확인]

**본 앱에 대한 시사점**: 금투세 가정 위에 제품의 세금 기능을 구축하지 말 것. §6.2에 기술된 현행 시행 체제 위에 구축하라.

### 6.2 현행 개인 투자자 세제 (2026)

| 세목 | 세율 | 범위 | 비고 |
|------|------|------|------|
| **증권거래세** | KOSPI 약 0.20%(0.05% 거래 + 0.15% 농어촌특별세); KOSDAQ 0.20% | 한국 상장 주식 매도 | 금투세 폐지 이후 복원 |
| **양도소득세 — 국내 주식 (개인 소액주주)** | 0%(비과세) | 소매(비대주주)의 KRX 상장 주식 매도 | 대주주 기준: 1%+ 지분 또는 50억 원 이상 보유(복잡한 규칙) |
| **양도소득세 — 대주주** | 22~33%(기본 + 지방) | 대주주 매도 | 전문 세무 자문 필요 |
| **양도소득세 — 해외 주식** | **22%(기본 20% + 지방 2%)** | 해외 상장 주식 순양도차익; 연간 250만 원 기본 공제 | 5월 자진 신고(종합소득세) |
| **배당소득세 — 국내** | 15.4% 원천징수(14% + 1.4% 지방) | 한국 배당 | 원천에서 부과 |
| **배당소득세 — 해외** | 원천지국 세율 + 한국 추가 과세 | 해외 배당 | 복잡; 조세조약에 따라 다름 |
| **금융소득종합과세** | 누진 6.6~49.5%(지방 포함) | 이자+배당 합산 **연 2,000만 원 초과** | 종합소득 신고 발동 |
| **2026년 고배당 기업 분리과세** | 15.4%/22%/27.5%/33% 단계별 | 2026년 발표 예정 선택적 분리과세 체제 | 삼일PwC/나무위키 — 관보 규칙 대기 중 Medium confidence |

[Confidence: 핵심 세율은 High; 관보 대기 중인 2026년 분리과세 체제는 Medium]

### 6.3 세금 인식 기능 — 선은 어디에 있는가

**세금 계산기·추정기 구축은 규제 대상 활동이 아니다.** TurboTax 스타일 또는 Intuit 스타일 세금 툴은 자본시장법 등록 없이 한국에서 운영되어 왔다(삼쩜삼, TaxGPT).

**주의해야 할 지점**:
| 기능 | 법적 리스크 | 완화책 |
|------|-------------|--------|
| "실현 손실이 250만 원입니다 — 연간 기본 공제 — 해외 양도차익세를 납부하지 않게 됩니다" | 낮음 | 자문이 아닌 추정치로 디스클레이머; 세무사 상담 권유 |
| "2026년 세금을 줄이기 위해 지금 X 주식을 매도하여 손실을 실현하세요" | **중간** — 개인화된 투자 자문으로 진입(택스로스 하베스팅은 거래를 지시) | 권유("팔아라")가 아닌 중립적 *정보*("미실현 손실 $X가 있습니다")로 유지 |
| 리마인더가 포함된 연말 세무 캘린더 | 낮음 | 순수 캘린더/알림; 안전 |
| "ISA 혜택을 최적화하기 위해 A를 매도하고 B를 매수하도록 제안" | **높음** — 특정 증권에 대한 개인화 자문 | 제공하지 말 것; 또는 특정 증권 없이 교육 콘텐츠로만 제공 |

**명확한 세이프 하버 원칙**: 세금 *계산*은 규제되지 않는다. 세금 영향을 받는 *거래 권유*는 규제된다. "당신이 납부할 금액은 얼마입니다"에서 선을 확고히 긋고, "특정 X와 Y 증권에 대한 세금을 낮추기 위해 무엇을 팔아야 합니다"로 절대 넘어가지 말 것. [Confidence: High — FSC 가이던스에 명확한 구분]

### 6.4 ISA / IRP 세금 혜택

| 계좌 유형 | 세금 혜택 | 본 앱의 역할 |
|-----------|-----------|--------------|
| **ISA(개인종합자산관리계좌)** | 연간 납입 한도 2,000만 원(총 1억 원까지); 매도 시 순이익 200만 원까지(일반형) / 400만 원까지(서민형) 비과세, 초과분 9.9% 분리과세 | ISA 인식 배분 뷰 표시; 예상 혜택 계산 |
| **IRP(개인형퇴직연금)** | 연간 900만 원 세액 공제; 퇴직 시 인출은 감면된 연금소득세 | IRP 인식 장기 프로젝션 표시 |
| **연금저축** | 연간 600만 원 공제(IRP + 연금저축 합산 900만 원 상한) | IRP 계획과 통합 |

[Confidence: High — 표준 한국 은퇴/세제 프레임워크, 안정적]

---

## 7. 테마 G — 보안 및 인증

### 7.1 한국의 전자 인증 방식

| 방식 | 한국어 | 2026년 현황 | 핀테크 앱 이용 |
|------|--------|-------------|----------------|
| **공동인증서**(구 공인인증서) | Public Certificate | 지원 지속; 독점 2020년 폐지 | 선택 |
| **금융인증서** | Financial Certificate | 한국금융결제원 발행; 클라우드 저장 | 선택; 인기 |
| **간편인증(Simple Auth)** | 사설 전자서명 | 소매에서 지배적 — 민간인증서를 탑재 | **주 권고** |
| — 카카오 인증서 | Kakao Certificate | 4천만+ 사용자 | 온보딩에 강함 |
| — 네이버 인증서 | Naver Certificate | 폭넓은 네이버 사용자 기반 | 권고 |
| — PASS 인증서 | 통신사(SKT/KT/LGU+) | 약 3천만+ 사용자 | 광범위한 커버리지 |
| — 토스 인증서 | Toss Certificate | 핀테크 친숙 사용자 | 본 앱 타깃과 브랜드 정합 |
| — 카카오뱅크 인증서 | KakaoBank Certificate | 은행 고객 | 본 앱의 핀테크 포지셔닝에 강함 |
| — Samsung Pass | 기기 결합 | 삼성 기기 소유자 한정 | 선택 |

[Confidence: High — 복수 인증 플랫폼 소스로 확인됨]

**본 앱 권고**: 카카오 + 네이버 OAuth 주 로그인(R-2 대로). 민감 작업(증권사 API 키 연결, 세무 리포트 다운로드)은 간편인증(카카오 인증서, 네이버 인증서, PASS)을 통한 스텝업 인증 요구. 이것이 핀테크의 한국 시장 표준이다. [Confidence: High]

### 7.2 2FA / 다요소 인증 요건

**전자금융거래법(EFTA)과 전자금융감독규정(EFSR)**은 적용 대상 전자금융업자에게 특정 통제를 부과한다. 본 앱은 *가능성 높게* EFTA 범위 밖이지만(자금을 보유하지 않고 결제를 실행하지 않음), 엄격한 EFTA 2FA 의무는 구속되지 않으나:

| 주체 | 2FA 필수? | 근거 |
|------|-----------|------|
| 적용 대상 전자금융업자(은행, PSP, 증권사) | 예, EFSR에 의해 | 법정 |
| 포트폴리오 추적기(본 앱) — 로그인 | 베스트 프랙티스, 법정 아님 | 금융 맥락의 개인정보에 대한 PIPC 기대 |
| 포트폴리오 추적기(본 앱) — 민감 데이터 조회(API 키, 세무 리포트) | 베스트 프랙티스; 스텝업 2FA 기대 | PIPC + 사용자 신뢰 |

**권고**: TOTP(인증 앱), SMS, 그리고/또는 간편인증 스텝업을 이용해 Day 1부터 2FA 구현. PIPC의 2024-2025년 집행 패턴은 "맥락에 대한 합리적 보안"을 시사한다 — 금융 투자 맥락에서는 MFA가 최소한의 합리적 기준이다. [Confidence: Medium-High]

### 7.3 암호화 요건

PIPA 시행령 제30조 및 신용정보법 감독규정에 따라:

| 데이터 유형 | 암호화 필수 |
|-------------|-------------|
| **주민등록번호** | 항상(저장 + 전송) — 가능한 한 수집 회피 |
| **여권번호, 운전면허번호, 외국인등록번호** | 항상 |
| **계정 비밀번호** | 저장은 단방향 해시; 전송은 암호화 |
| **생체정보** | 항상 |
| **신용카드번호** | 항상; 가능한 경우 토큰화된 형태만 저장 |
| **계좌번호(은행/증권)** | 강력 권장; PIPC는 암호화 기대 |
| **전송(모든 PII)** | TLS 1.2+(TLS 1.3 선호) |

[Confidence: High — PIPA 시행령이 권위 있음]

**권고**: 모든 사용자 PII의 저장 시 AES-256 암호화; 어디서나 TLS 1.3; AWS Secrets Manager로 비밀 관리(KMS 키는 ap-northeast-2); 절대 필요하지 않은 한 주민등록번호 수집 금지(수집 시 암호화 + 접근 로깅). [Confidence: High]

### 7.4 로그 보존 요건

| 범주 | 보존 기간 | 근거 |
|------|-----------|------|
| **접근 로그(로그인/로그아웃)** | 최소 1년 | PIPA 시행령 제30조 |
| **개인정보 접근/제공 로그** | 3년 | PIPA 시행령 |
| **금융 거래 기록(EFTA 범위인 경우)** | 5년 | EFTA / 상법 |
| **세무 관련 기록** | 5년 | 국세기본법 |

[Confidence: High — 표준 한국 보존 체제]

### 7.5 ISMS-P 인증 — 언제 필요한가

**ISMS-P(Personal Information & Information Security Management System)**는 PIMS + ISMS를 통합하여 KISA가 운영하는 공식 한국 인증이다.

| 임계치 | ISMS-P 필수? |
|--------|---------------|
| 전년도 연매출 100억 원 이상 온라인 서비스 제공자 | 필수(최소 ISMS) |
| 일평균 사용자 100만 명 이상 온라인 서비스 | 필수(최소 ISMS) |
| 자발적 | 누구나 ISMS-P 가능 |

**자발적 ISMS-P의 이점**:
- 데이터 유출 시 행정 과징금 최대 40% 감경
- 네트워크법 과징금 최대 50% 감경
- 핀테크 시장 신뢰 신호

[Confidence: High — KISA 공식 + Thales 그룹 + 법률 블로그 교차 확인]

**권고**: 약 10만 사용자 또는 연매출 10억 원 중 먼저 도래하는 시점에 ISMS(ISMS-P 전체는 아님) 인증을 계획. 완전 ISMS-P는 임계치 이하에서도 있으면 좋은 신호. [Confidence: Medium-High]

---

## 8. 출처

별도 표기가 없는 한 모든 출처는 2026-04-22에 접근. 출처별 신뢰도: H = High(공식/1차), M = Medium(평판 있는 2차), L = Low(미검증/커뮤니티).

| # | 출처 | URL | 신뢰도 |
|---|------|-----|--------|
| 1 | KDI 경제정책자료 — 투자자문업 전환 등록 안내 | https://eiec.kdi.re.kr/policy/materialView.do?num=250091 | H |
| 2 | Government 24 — 투자자문업 및 투자일임업 등록 | https://www.gov.kr/mw/AA020InfoCappView.do?HighCtgCD=A09004&CappBizCD=11600000029 | H |
| 3 | 대륜 Law — 유사투자자문업 등록 방법 | https://www.daeryunlaw-comp.com/lawInfo_new/26 | M |
| 4 | 국가법령정보센터 — 자본시장과 금융투자업에 관한 법률 | https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=140570 | H |
| 5 | Korea Legal Research Institute — FSCMA 영문 | https://elaw.klri.re.kr/eng_service/lawView.do?hseq=43324&lang=ENG | H |
| 6 | FSC — 유사투자자문업자 관리감독 강화방안 (PDF) | https://www.fsc.go.kr/comm/getFile?srvcId=BBSTY1&upperNo=75847&fileTy=ATTACH&fileNo=8 | H |
| 7 | 금융소비자 정보포털 FINE — 유사투자자문업자 목록 | https://fine.fss.or.kr/fine/fncco/invsmCnsut/list.do?menuNo=900046 | H |
| 8 | 코스콤 — 로보어드바이저 테스트베드 프로세스 | https://www.koscom.co.kr/portal/main/contents.do?menuNo=200590 | H |
| 9 | 코스콤 영문 — 로보어드바이저 테스트베드 | https://www.koscom.co.kr/eng/main/contents.do?menuNo=300112 | H |
| 10 | 코스콤 뉴스 — 10년차 RA 테스트베드 | https://www.koscom.co.kr/portal/bbs/B0000064/view.do?nttId=30186 | H |
| 11 | 로보어드바이저 테스트베드센터 | https://www.ratestbed.kr/ | H |
| 12 | FintechNewsHK — 한국 로보어드바이저 성장 | https://fintechnews.hk/11660/fintechkorea/robo-advisor-south-korea/ | M |
| 13 | Korea Times — 로보어드바이저 퇴직연금 | https://www.koreatimes.co.kr/business/banking-finance/20251014/robo-advisers-shine-in-retirement-pension-market-with-returns-surpassing-major-indices | M |
| 14 | FSC 영문 보도자료 | https://www.fsc.go.kr/eng/pr010101 | H |
| 15 | Chambers Fintech 2025 Korea | https://practiceguides.chambers.com/practice-guides/fintech-2025/south-korea | M |
| 16 | ICLG Fintech Laws 2024-2025 Korea | https://iclg.com/practice-areas/fintech-laws-and-regulations/korea | M |
| 17 | IAPP — South Korea overhauls PIPA | https://iapp.org/news/a/south-korea-overhauls-pipa-and-ties-fines-to-ceo-accountability | M |
| 18 | IAPP — PIPC flexes muscles | https://iapp.org/news/a/south-korea-s-pipc-flexes-its-muscles-what-to-know-about-ai-model-deletion-cross-border-transfers-and-more | M |
| 19 | Shin & Kim Newsletter — PIPA 2023 개정 | https://www.shinkim.com/eng/media/newsletter/2048 | M |
| 20 | Lexology — PIPA 2023 Amendment (III) | https://www.lexology.com/library/detail.aspx?g=34e7d05b-393f-4ab4-a499-efc1acaefdf3 | M |
| 21 | Hunton — South Korea Amends Privacy Law 10% | https://www.hunton.com/privacy-and-cybersecurity-law-blog/south-korea-amends-privacy-law-to-authorize-fines-of-up-to-10-of-total-revenue | M |
| 22 | DLA Piper — Transfer of personal data Korea | https://www.dlapiperdataprotection.com/index.html?t=transfer&c=KR | M |
| 23 | PIPC 영문 — ISMS-P 인증 | https://www.pipc.go.kr/eng/user/lgp/bnp/certification.do | H |
| 24 | 금융보안원(FSEC) — ISMS-P | https://www.fsec.or.kr/bbs/459 | H |
| 25 | AWS Compliance Center — Korea Summary | https://d1.awsstatic.com/fs-compliance-center/pdf-summaries/south-korea.pdf | M |
| 26 | OpenDART Main | https://opendart.fss.or.kr/ | H |
| 27 | OpenDART 이용약관 | https://opendart.fss.or.kr/intro/terms.do | H |
| 28 | OpenDART 소개 | https://opendart.fss.or.kr/intro/main.do | H |
| 29 | OpenDART API Guide | https://opendart.fss.or.kr/guide/detail.do?apiGrpCd=DS001&apiId=2019001 | H |
| 30 | KRX Data Marketplace | https://data.krx.co.kr/ | H |
| 31 | KRX Open API | https://openapi.krx.co.kr/ | H |
| 32 | 코스콤 Market Data Service (EN) | https://www.koscom.co.kr/eng/main/contents.do?menuNo=300126 | H |
| 33 | KIS Developers Portal | https://apiportal.koreainvestment.com/intro | H |
| 34 | 한국투자증권 GitHub — open-trading-api | https://github.com/koreainvestment/open-trading-api | H |
| 35 | 키움 OpenAPI Portal | https://openapi.kiwoom.com/ | H |
| 36 | 키움 REST API | https://openapi.kiwoom.com/main/home | H |
| 37 | NH Open Platform (핀테크) | https://nhfintech.nonghyup.com/ | H |
| 38 | NH Open Platform 개발자 센터 | https://developers.nonghyup.com/ | H |
| 39 | MyData Korea 개발자 포털 | https://developers.mydatakorea.org/ | H |
| 40 | 한국금융결제원 — MyData | https://openapi.kftc.or.kr/service/mydata | H |
| 41 | Regulation Asia — FSC Opens MyData Licences | https://www.regulationasia.com/fsc-korea-opens-applications-for-new-mydata-licences/ | M |
| 42 | Development Asia — MyData 2.0 | https://development.asia/insight/transforming-republic-koreas-banking-industry-through-mydata-20 | M |
| 43 | S&P Global — 21 Companies MyData Licenses | https://www.spglobal.com/marketintelligence/en/news-insights/latest-news-headlines/south-korean-regulator-grants-21-firms-mydata-business-licenses-61865545 | M |
| 44 | Law.asia — Data privacy laws in Korea fintech | https://law.asia/data-privacy-laws-in-koreas-fintech-landscape/ | M |
| 45 | 삼일PwC — 금융소득종합과세 절세 전략 | https://www.pwc.com/kr/ko/insights/issue-brief/one-point-tax-11.html | H |
| 46 | KB Think — 국내 주식 세금 총정리 | https://kbthink.com/main/asset-management/wealth-manage-tip/kbthink-original/202410/kr-stocktax.html | M |
| 47 | 나무위키 — 금융소득종합과세 | https://namu.wiki/w/%EA%B8%88%EC%9C%B5%EC%86%8C%EB%93%9D%EC%A2%85%ED%95%A9%EA%B3%BC%EC%84%B8 | M |
| 48 | KED Global — Korea scraps 금투세 | https://www.kedglobal.com/business-politics/newsView/ked202411040013 | M |
| 49 | Korea Times — Korea to scrap 금투세 | https://www.koreatimes.co.kr/economy/20240725/korea-to-scrap-disputed-capital-gains-tax-on-financial-investments | M |
| 50 | EY — Korea enacts 2025 tax reform bill | https://www.ey.com/en_gl/technical/tax-alerts/korea-enacts-2025-tax-reform-bill | M |
| 51 | Shin & Kim — 2025 Korean Tax Reform | https://shinkim.com/eng/media/newsletter/2931 | M |
| 52 | PwC Tax Summaries — Korea Individual Income | https://taxsummaries.pwc.com/republic-of-korea/individual/income-determination | M |
| 53 | MOEF Korea — Tax Support Measures 보도자료 | https://english.moef.go.kr/pc/selectTbPressCenterDtl.do?boardCd=N0001&seq=6321 | H |
| 54 | Mitrade — Crypto tax postponed to 2027 | https://www.mitrade.com/insights/news/live-news/article-3-515306-20241211 | M |
| 55 | 카카오 인증서 기업 페이지 | https://www.kakaocorp.com/page/detail/10998 | H |
| 56 | PASS 인증서 | https://www.passauth.co.kr/ | H |
| 57 | 카카오뱅크 인증서 | https://auth.kakaobank.com/ | H |
| 58 | 국세청 간편인증 매뉴얼 (PDF) | https://hometax.speedycdn.net/dn_dir/webdown/%EA%B0%84%ED%8E%B8%EC%9D%B8%EC%A6%9D%EB%A1%9C%EA%B7%B8%EC%9D%B8%EC%9E%90%EC%84%B8%ED%9E%88%EB%B3%B4%EA%B8%B0.pdf | H |
| 59 | EFTA 영문 — Korea Legal Research Institute | https://elaw.klri.re.kr/eng_mobile/viewer.do?hseq=44455&type=part&key=8 | H |
| 60 | Korea Law Translation Center — EFTA | https://www.law.go.kr/lsInfoP.do?lsiSeq=195364&urlMode=engLsInfoR&viewCls=engLsInfoR | H |
| 61 | CIUPA 영문 | https://elaw.klri.re.kr/eng_mobile/viewer.do?hseq=46276&type=part&key=23 | H |
| 62 | Thales — Korea ISMS-P Compliance | https://cpl.thalesgroup.com/compliance/apac/korea-personal-information-information-security-management-system-compliance | M |
| 63 | Korean Law Blog (IPG Legal) — ISMS 개요 | https://www.thekoreanlawblog.com/2024/09/koreas-information-security-certificate-requirement-for-companies-engaged-in-online-commerce-in-korea.html | M |
| 64 | CaseNote — 금융위원회·금융감독원 유사투자자문업 해당여부 | https://casenote.kr/%EA%B8%88%EC%9C%B5%EC%9C%84%EC%9B%90%ED%9A%8C%C2%B7%EA%B8%88%EC%9C%B5%EA%B0%90%EB%8F%85%EC%9B%90/f398874829 | M |
| 65 | CaseNote — 유사투자자문업자 개별적 투자조언 | https://casenote.kr/%EA%B8%88%EC%9C%B5%EC%9C%84%EC%9B%90%ED%9A%8C%C2%B7%EA%B8%88%EC%9C%B5%EA%B0%90%EB%8F%85%EC%9B%90/c83ec87490 | M |
| 66 | FSC BETTER Portal — 유사투자자문업 개별 조언 가능 여부 | https://better.fsc.go.kr/fsc_new/replyCase/LawreqDetail.do?stNo=11&muNo=85&muGpNo=75&lawreqIdx=3505 | H |
| 67 | 이투데이 — 자본·인력 요건 고무줄 | https://www.etoday.co.kr/news/view/2375549 | M |
| 68 | 나무위키 — 투자자문사 | https://namu.wiki/w/%ED%88%AC%EC%9E%90%EC%9E%90%EB%AC%B8%EC%82%AC | L |
| 69 | 나무위키 — 마이데이터 | https://namu.wiki/w/%EB%A7%88%EC%9D%B4%EB%8D%B0%EC%9D%B4%ED%84%B0 | L |
| 70 | 에프앤가이드 기업 — Financial Service | https://corp.fnguide.com/Service/FinancialService | H |
| 71 | 에프앤가이드 기업 — Data / Company Info | https://corp.fnguide.com/Data/CompanyInfo | H |
| 72 | 에프앤가이드 기업 — MyData Service | https://corp.fnguide.com/Service/MyDataService | H |
| 73 | Yahoo 이용약관 | https://guce.yahoo.com/terms?locale=en-US | H |
| 74 | IAPP — GDPR Territorial Scope from US perspective | https://iapp.org/news/a/territorial-scope-of-the-gdpr-from-a-us-perspective | M |
| 75 | GitHub — OpenDartReader | https://github.com/FinanceData/OpenDartReader | M |
| 76 | Loeb & Loeb — Korea & Japan Privacy Enforcement Report (PDF) | https://www.loeb.com/-/media/files/pdfs/2025-pdfs/client-alerts/an-overview-of-south-korea-and-japan-privacy-enforcement-2020-to-present.pdf | M |
| 77 | Haeon Tax Korea — Minimum Capital by Business Type | https://www.haeontax.com/eng/guide/view/148-Minimum_Capital_Requirements_for_Different_Business_Types_When_Establishing_a_Company_in_Korea | M |
| 78 | 김앤장 — Recent Amendments to Investment Management | https://www.kimchang.com/en/insights/detail.kc?sch_section=4&idx=19062 | M |
| 79 | DataGuidance — PIPC fines Busan International Financial | https://www.dataguidance.com/news/south-korea-pipc-fines-busan-international-financial | M |
| 80 | Baker McKenzie — Regulators Enforcement Priorities South Korea | https://resourcehub.bakermckenzie.com/en/resources/global-data-and-cyber-handbook/asia-pacific/south-korea/topics/regulators-enforcement-priorities-and-penalties | M |

---

## 9. 불확실성 맵

### 9.1 고신뢰 발견 (추가 검증 불필요)

| 발견 | 신뢰 근거 |
|------|-----------|
| 자본시장법 투자자문업 최소 자본금은 2.5억 원; 투자일임업은 그보다 높음 | 법정 — 복수 법률 출처 확인 |
| MyData 사업자 최소 납입 자본금은 5억 원 | 신용정보법 + 시행령; 교차 확인 |
| PIPA 2023년 개정은 2023년 9월 15일 시행, 총매출의 3%/10% 과징금 | IAPP + Hunton + Shin & Kim + Lexology 모두 확인 |
| 코스콤 로보어드바이저 테스트베드 본심사 = 6개월 | 코스콤 공식 프로세스 페이지 |
| DART Open API는 무료이며 공시된 요청 한도 하에 상업 이용 허용 | OpenDART 약관 제11조 제1항, 제10조 제4항 |
| Yahoo Finance ToS는 상업 이용을 위한 자동 접근을 금지 | Yahoo ToS |
| 금투세는 시행되지 않고 정치적으로 폐지됨 | 복수의 2024-2025 뉴스 출처 |
| 해외 주식 양도차익세 = 22%(20% + 지방 2%) | PwC + EY 세무 요약 |
| 금융소득종합과세는 이자+배당 합산 2,000만 원에서 발동 | 삼일PwC + 나무위키 + 국세청 |
| AWS 서울(ap-northeast-2)은 한국 금융 데이터 컴플라이언스에 적합 | 복수의 한국 핀테크 참조(토스 등) + AWS 컴플라이언스 요약 |

### 9.2 중간 신뢰 발견 (확인을 통해 보강)

| 발견 | 불확실성 | 완화책 |
|------|----------|--------|
| 코스콤 RA 테스트베드 수수료 | 공공 공시 없음; 보고된 범위는 업계 추정 | 해당 경로 추진 시 RAtestbed@koscom.co.kr에 직접 문의 |
| DART Open API 구체적 일일 한도 | 약관은 "홈페이지 게시"라고 기술; 일반 보고는 일일 1~2만으로 인용하나 현행 1차 출처에서 미검증 | 테스트 키 등록 후 공시된 한도 확인 |
| KRX 실시간 데이터 상업 가격 | 공공 게시 없음 — 기관 계약 가격 | 코스콤 / data.krx.co.kr 영업팀에 직접 RFQ |
| "규칙 기반 리밸런싱 제안"이 투자자문업인가? | 법적 해석; 명확한 판례 없음 | **출시 전 법률 검토 필수** |
| 증권사 API 재배포 조항(KIS, 키움) | ToS는 직접 검토 필요; 공공 공시가 포괄적이지 않음 | 각 증권사 개발자 계약의 법률 직접 검토 |
| 2026년 고배당 분리과세 체제 | 발표되었으나 2026년 4월 기준 관보 세부사항 대기 | NTS(국세청) 업데이트 모니터링 |
| 본 앱이 EFTA 범위에 속하는지 여부 | 기능 구성에 의존; 전통적으로 포트폴리오 추적기는 EFTA 밖 | P-1에서 기능 목록 확정 시 법률 검토 |
| ISMS-P 발동 기준 | 매출/사용자 임계치는 알려져 있으나 KISA가 사례별로 적용 | 약 5만 사용자에서 사전적 인증 계획 |

### 9.3 저신뢰 발견 (출시 전 인적/법률 검토 필요)

| 영역 | 저신뢰 이유 | 필요 조치 |
|------|-------------|-----------|
| **본 앱의 AI 기반 인사이트에서 "정보"와 "투자 자문" 사이의 정확한 선** | 사실 특정적; 소비자 핀테크 포트폴리오 도구에 대한 FSC 사전 공개 유권 해석 없음 | 개인화 제안 기능 출시 전 **한국 핀테크 규제 자문(김앤장, 신앤김, 율촌, 전문 핀테크 부티크)을 고용** |
| **제안 기능이 있는 포트폴리오 추적기가 유사투자자문업 신고가 필요한지 여부** | 유사투자자문업은 "불특정 다수"를 대상 — 본 앱은 식별된 사용자를 가지므로 유사자문 범위 밖이라고 볼 여지; 그러나 UI를 통한 일대일 상호작용은 회색 지대 | 동일 — 법률 검토 |
| **최소한/익명 데이터에 대한 국외 이전 예외** | PIPA 제28조의8은 엄격; 인프라(사용자 데이터가 아닌) 이전에 대한 집행 방식은 발전 중 | 국외 이전을 완전히 최소화하도록 설계 |
| **사용자 본인 증권사 API 키 사용이 "신용정보 수집"에 해당하는지 여부** | 법적으로는 사용자가 본 앱을 조력자로 하여 자신의 데이터를 조회하는 것이나, 신용정보법은 MyData와 같은 라이선싱을 요구하는 것으로 해석될 여지 | 법률 검토; 가능한 경우 클라이언트 사이드 전용 페치로 구조화 고려 |
| **MyData 맥락에서 에프앤가이드 데이터 이용** | 에프앤가이드 ToS는 제3자 노출을 금지; MyData 맥락은 계약 충돌 가능 | 소비자 대상 데이터에서 에프앤가이드 회피 |
| **출처 간 데이터가 상충하는 지점** | 1. MyData 사업자 정확한 수에 대한 공공 보고 상이(2023년 말 69 vs. 다른 집계). 2. 금투세 타임라인이 출처별로 상이 — 일부는 2025, 가장 최근 출처는 폐지 확인. 3. 로보어드바이저 수(14 vs. 20 vs. 35 목표) | 가장 최근의 공식 FSC/FSS 출처에 의존 |

---

## 10. 다음 단계(Planning) 권고

### 10.1 Go / No-Go 아키텍처 확약

**GO(Planning 단계에서 확약 권고)**:

1. **인프라: PII에 대해 AWS 서울(ap-northeast-2) 전용.** MVP에서 사용자 PII의 국외 이전 영(0). 검증 없이 데이터를 한국 밖으로 이동시키는 AWS 글로벌 서비스 불허.
2. **인증: 카카오 + 네이버 OAuth 주 로그인; 간편인증(카카오 인증서 / 네이버 인증서 / PASS / 토스 인증서) 민감 작업 스텝업.** 이것이 한국 핀테크 표준.
3. **데이터 소스 — MVP 계층**:
   - DART Open API(무료, 공식, 신뢰 가능) — 공시 + 재무제표
   - KRX Open API(무료, 15분 지연) — 기준/EOD 데이터
   - pykrx/FinanceDataReader — 백필/개발 전용
   - 현재 포지션용 사용자 본인 KIS Developers / 키움 API 키(사용자별 인증 흐름)
   - 상위 5개 증권사 + 일반 CSV 스키마용 CSV 임포트
4. **데이터 소스 — 명시적 불사용**:
   - 에프앤가이드(라이선스가 소비자 노출 금지)
   - 프로덕션 데이터용 Yahoo Finance / Google Finance(ToS + 신뢰성)
   - Bloomberg / Refinitiv(소매에 비용 과중)
5. **암호화**: 저장 시 AES-256, 전송 시 TLS 1.3, AWS KMS 관리 키, API 자격증명용 AWS Secrets Manager, 주민등록번호 수집 절대 금지.
6. **로그**: 최소 1년 접근 로그; 최소 3년 PII 접근/제공 로그; PIPA 시행령에 따른 구조화.

**NO-GO(연기 또는 회피)**:

1. **MVP에서 MyData 사업자가 되지 말 것.** 5억 원 자본 + 6~18개월 + 컴플라이언스 오버헤드가 출시 시점을 죽인다. 시리즈 A 이상으로 계획.
2. **로보어드바이저 경로를 추진하지 말 것.** 6개월 코스콤 테스트베드 + 자본시장법 투자일임업 라이선싱은 MVP 타임라인과 양립 불가. 제품을 "정보 도구" 쪽 규제 선에 확고히 유지.
3. **개인화된 매수/매도 권유를 제공하지 말 것.** 투자자문업을 발동시킨다. "정보 + 분석 + 일반 교육" 영역에 머무를 것.
4. **증권사 모바일 앱 / HTS를 스크레이핑하지 말 것.** 기술·법적 리스크 높음.
5. **MVP UI에 EU 사용자를 포함하지 말 것.** 한국어 전용 출시는 GDPR 범위를 완전히 회피.

### 10.2 규제 경로 결정

**권고 경로: 자력 비규제 포트폴리오 추적기 → 자문 기능 출시 전 법률 검토 → MyData 제휴 → 미래 MyData 사업자**

| 단계 | 규제 상태 | 자본/시간 | 다음 단계 트리거 |
|------|-----------|-----------|------------------|
| **MVP(0~12개월)** | 비규제 포트폴리오 추적기 + 세금 계산기 + 교육 콘텐츠 | 자본 약 0원; 변호사 1인 리테이너 | 유료 사용자 1만+/시리즈 A |
| **V2 — 규칙 기반 제안** | 비규제이되 각 제안 템플릿에 대한 명시적 법률 검토 | 법률 검토 예산 약 2,000만~5,000만 원 | 사용자 리서치가 자문 수요를 검증 |
| **V3 — 파트너 경유 데이터 통합** | 기존 사업자(뱅크샐러드 등)와 MyData B2B 제휴 | 제휴 수수료; 직접 라이선싱 없음 | 파트너 의존이 제약이 되는 규모 |
| **V4 — MyData 사업자** | 라이선스 MyData 사업 | 자본 5억 원 + 6~18개월 + 컴플라이언스 | 전략적; 수익성 이후 |

### 10.3 연기할 기능

규제 분석에 근거하여 다음 R-1 기능은 **재구성 또는 연기**되어야 한다:

| R-1 기능 | 규제 이슈 | 수정 계획 |
|----------|-----------|-----------|
| "평이한 언어의 인사이트가 포함된 AI 기반 포트폴리오 건강 평가" | 평이한 언어의 "인사이트" 계층은 개인화 및 처방적일 경우 자문으로 진입 가능 | 명시적 디스클레이머와 함께 "진단 정보"로 재구성: "이는 투자 자문이 아니다; 라이선스 자문사에 상담하라" |
| "목표 배분 드리프트 기반 리밸런싱 제안" | 규칙 기반 + 사용자 트리거 = 아마 OK; AI 최적화 + 처방적 = 투자자문 가능성 높음 | 규칙 기반 전용 제공: 사용자가 목표 설정, 본 앱은 드리프트 표시, 사용자가 행동 결정 |
| "택스로스 하베스팅 제안" | 세금 사유의 특정 증권 매도 권유 = 투자 자문 | 행동 처방 없이 중립적 정보("Y, Z 주식에 대한 미실현 손실 X원이 있다") 제공 |
| "협업 포트폴리오 토론 / 커뮤니티" | 사용자 생성 투자 조언이 본 앱을 부수적 유사투자자문 플랫폼으로 만들 수 있음 | MVP 이후로 연기; 추가 시 엄격한 콘텐츠 조정 + ToS 디스클레이머 구현 |
| "API 경유 증권사 교차 통합" | MyData 범위 활동 | MVP: 수동 입력 + CSV + 사용자 본인 증권사 API 키. V3: MyData 파트너. |

### 10.4 P-1(아키텍처)와 P-3(리스크)에 대한 구체 조치

1. **P-1은 반드시 설계해야 함**: (a) ap-northeast-2에 머무는 사용자 데이터 계층, (b) "제안" 기능을 규제 상태에 따라 비활성화할 수 있는 피처 플래그 시스템, (c) PIPA 보존을 충족하는 감사 로그 계층.
2. **P-1은 반드시 명세해야 함**: (a) 권유로 해석될 수 있는 모든 문구에 대한 법률 검토 게이트, (b) 데이터 최소화 원칙(주민등록번호 수집 금지, 최소 KYC).
3. **P-3은 반드시 리스크 평가해야 함**: (a) FSC 문의/조사 비용, (b) PIPA 과징금 노출 시나리오, (c) 데이터 유출 대응 계획, (d) DART/KRX 요청 한도 변경에 대한 의존성 리스크, (e) MyData 사업자 파트너 집중 리스크.
4. **워크플로우 외 조치**: P-1 단계에서 한국 핀테크 규제 자문 확보. 초기 인게이지먼트에 1,000만~2,000만 원 예산; 지속 리테이너 예상.

---

## 11. pACS 자체 평가

**점수: 87/100**

| 기준 | 점수 | 근거 |
|------|------|------|
| **철저성(Thoroughness)** | 89 | 7개 테마(A~G) 모두 심층 커버. 80개 출처가 신뢰도 평가와 함께 인용됨. 각 발견의 규제·기술·비즈니스 차원이 통합됨. 비교 데이터(자문 계층, MyData 옵션, 증권사 API, 인증 방식, 세율, ISMS 임계치)에 표가 광범위하게 사용됨. 문서가 600줄 목표를 실질적 내용으로 초과. |
| **출처(Sourcing)** | 88 | 1차 출처(자본시장법 조문, OpenDART 약관, FSC 보도자료, 코스콤 공식 페이지, Korea Legal Research Institute의 PIPA/CIUPA 영문)가 2차(IAPP, Lexology, 김앤장, 신앤김, Chambers, ICLG)와 함께 인용됨. 가능한 경우 한국어 1차 출처를 영어 2차와 교차 검증. URL + 접근일(2026-04-22) + 출처별 신뢰도 제공. |
| **교차 검증(Cross-validation)** | 86 | 핵심 발견은 2개 이상의 독립 출처로 교차 검증(PIPA 2023 개정: 4개 출처; MyData 자본: 3개; 금투세 폐지: 3개; 코스콤 테스트베드: 1차 출처 포함 2개). 빠르게 변화하는 일부 영역(MyData 2.0 세부사항, KRX 가격)은 1~2개 출처에 그쳐 Medium 신뢰로 플래그됨. |
| **불확실성 처리(Uncertainty handling)** | 88 | High / Medium / Low 신뢰 발견을 구분하는 명시적 불확실성 맵. 각 불확실성 완화를 위한 구체 조치. "출처 간 상충" 영역을 호출(금투세 타임라인, MyData 사업자 수). 저신뢰 영역은 확실한 것으로 제시되지 않고 출시 전 법률 검토 필요로 플래그됨. |
| **실행 가능성(Actionability)** | 85 | 구체적 go/no-go 아키텍처 확약. 구체적 규제 경로 결정 트리(MVP → V2 → V3 → V4). 구체적 재구성과 함께 연기할 기능. 구체적 P-1/P-3 핸드오프 항목. 자문 인게이지먼트에 적합한 구체적 법무법인 식별. 가능한 경우 예산 범위 제공(1,000만~2,000만 원 법률 리테이너 추정). 구체적 개발 공수 추정은 제공하지 않음 — 이는 P-2에 속함. |

**임계치 ≥ 85 달성.**

**임계치 85를 넘어 보고서를 보강할 수 있는 영역**:
- **실제 상업 가격에 대한 에프앤가이드 / KRX / 코스콤 영업팀 직접 문의**(철저성 및 실행 가능성에 +2~3점)
- **테스트 키 등록을 통한 DART API 일일 한도 1차 출처 확인**(출처에 +1점)
- **본 앱의 구체적 기능셋에 대한 투자자문업 경계 질문에 관한 김앤장 / 신앤김 직접 법률 의견서**(실행 가능성에 +3~5점, 단 이는 진정으로 P-1 단계의 작업이지 R-3의 것이 아님)
- **KIS Developers / 키움 ToS 전문 검토**(계정 + 포털 접근 필요) (교차 검증에 +1~2점)
- **기존 한국 핀테크 포트폴리오 도구 사업자(뱅크샐러드, 증권플러스)와의 규제 구조 인터뷰**(교차 검증에 +2~3점)

**계획 단계가 필요한 것을 가지고 있다는 확신**: 높음. 제품이 법적으로 할 수 있고 할 수 없는 것의 경계가 아키텍처 진행에 충분히 명확하며, 특정 기능 출시 전 법률 자문이 필요한 구체 플래그 영역이 명시됨. 쇼스토퍼 발견 없음; 값비싸게 변경되기 전에 식별된 여러 연기 기능과 재구성 필요 기능이 도출됨.

---

*본 보고서는 워크플로우 wf-portfolio-001의 R-3 단계에서 research-lead 에이전트가 생성.*
*본 보고서는 한국어 번역 버전이며 원본은 영어(output-research-R3-en.md)다.*
