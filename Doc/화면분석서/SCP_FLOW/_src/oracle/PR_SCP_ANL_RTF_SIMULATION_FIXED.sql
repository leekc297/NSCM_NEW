-- ZIOUI1 SCM_MGR.PR_SCP_ANL_RTF_SIMULATION_FIXED LAST_DDL 2026-12-15 15:07:37 조회 2026-12-15
PROCEDURE         PR_SCP_ANL_RTF_SIMULATION_FIXED
( 
    P_DIVISION_ID          IN VARCHAR2
  , P_PLAN_START_YYYYMMDD  IN VARCHAR2
  , P_PLAN_TYPE            IN VARCHAR2
  , P_SEQ                  IN NUMBER
  , P_DEMAND_VERSION_NO    IN VARCHAR2 DEFAULT NULL    /* 수요 버전 (NULL = 최신 CUTOFF 자동) */
  , P_STOCK_CUTOFF         IN VARCHAR2 DEFAULT NULL    /* 재고 스냅샷 기준일 (NULL = 계획시작일 이하 최대 CUTOFF 자동) */
  , P_INTRANSIT_DATE       IN VARCHAR2 DEFAULT NULL    /* 운송중 스냅샷 기준일 (NULL = 계획시작일 이하 최대 RESULT_DATE 자동) */
  , P_PROJECT_CODE         IN VARCHAR2 DEFAULT NULL
  , P_HORIZON_DAYS         IN NUMBER   DEFAULT NULL    /* 생성 기간(일). NULL·1 미만이면 GSCM 구간(주간 HORIZON_END + ADD_PLAN_PERIOD 룩업) 산출, 구간 미존재 시 630 */
  , P_GEN_MKT_FCST         IN VARCHAR2 DEFAULT 'Y'     /* 'Y' = MKT_FCST measure 도 수요 버전 기준으로 재생성. NULL 이면 'Y' 로 처리 */
  , P_GEN_SHIP_REQ         IN VARCHAR2 DEFAULT 'N'     /* NULL 이면 'N' 으로 처리 */
  , P_USER_ID              IN VARCHAR2 DEFAULT 'rtf_sim'
  , O_RESULT_CODE          OUT VARCHAR2                 /* 'S' 정상 / 'F' 오류 */
  , O_ERR_MESSAGE          OUT VARCHAR2                 /* 오류 메시지 ('S' 이면 NULL) */
)
IS
/*
 * Program ID   : PR_SCP_ANL_RTF_SIMULATION_FIXED
 * Description  : RTF 재계산 및 Shipment Plan FG measure 갱신 — 엔진 미수행 대비판 (기준정보 기반)
 *                PR_SCP_ANL_RTF_SIMULATION 과 계산 규칙(충족 발생일 버킷, 재고 우선 FIFO,
 *                Demand Group 대응, BALANCE/WH_IN_BALANCE 산식)은 같고, 입력 원천만 교체한다.
 *                  - 수요   : 통합 Dataset 계열 MKT_FCST 대신 DM_PLN_NET_DEMAND(지정 버전).
 *                             계획시작일 이전 납기(과거 낙착분)는 첫 버킷으로 합산.
 *                             P_GEN_MKT_FCST='Y' 면 MKT_FCST measure 도 이 수요로 재생성해
 *                             화면 BALANCE(RTF-MKT_FCST) 정합을 유지한다
 *                  - 재고   : SCP_EGN_OTPT_INV_M 대신 SCM_DNM_STOCK(판매법인 스냅샷, SCM_QTY).
 *                             전량 기초재고(계획시작일 가용) 처리
 *                  - 운송중 : SCM_DNM_INTRANSIT_V(DELIVERY_QTY, RESULT_TYPE I·C). 가용일 = ETA_DATE,
 *                             ETA 가 없거나 계획시작일 이전이면 계획시작일(기초재고) 처리.
 *                             뷰의 VMI('V') 갈래는 재고 테이블 전면 스캔으로 매우 느려 생략하고
 *                             같은 로직(STOCK×VMI_INT_SLOC, ETA=CUTOFF+1+VMI LT)을 직접 적재
 *                  - 재고에는 PROJECT 구분이 없으므로 수요의 (품목×To Site) 프로젝트 비중으로 안분.
 *                    운송중은 자체 PROJECT 가 있으면 그대로, 없으면 같은 방식으로 안분
 *                  - 출하계획(SHIP_PLAN_AMEND) + BOD L/T 도착일 공급(B줄기)은 원본과 동일
 *                - RTF    : 충족 발생일 버킷에 생성. 재고 우선, 가용일 순 소진.
 *                           RTF 누적은 수요 누적을 초과할 수 없음
 *                - Demand Group : SCP_MST_ITEM_GROUP(_DETAIL) 기준(Project/Group당 2개 모델 이상).
 *                           모델별 부족분은 그룹 내 타 모델 가용분으로 대응하되
 *                           RTF는 공급한 모델 쪽에 집계됨 (개별 RTF가 개별 수요 초과 가능)
 *                - BALANCE = 오늘까지 RTF 합 - 오늘까지 수요 합
 *                - WH_IN_BALANCE = Balance가 0보다 작으면 Balance+기말재고, 아니면 기말재고
 *                - WH_IN  : From site 별 생성. 출하계획·운송중·VMI 도착분이 대상이며,
 *                           가용일이 계획시작일로 당겨진 운송중분도 입고로 표기한다
 *                           (판매법인 보유재고만 기초재고로 두고 WH_IN 에서 제외)
 *                - INCOTERMS : VMI 사이트는 수요 기준, 그 외는 출하계획 기준으로 세팅
 *                - P_GEN_SHIP_REQ='Y' 인 경우 PR_SCP_ANL_SHIP_REQ_GEN_FIXED 호출하여 SHIP_REQ 재생성
 *                - 처리 결과는 O_RESULT_CODE('S'/'F') · O_ERR_MESSAGE 로 반환 (오류는 로그 기록 후 상위로 전파하지 않음)
 *                - Demand Group 교차 이전분(공급 Item ≠ 수요 Item)은 SCP_ANL_RTF_SIM_TRANS에 기록
 *                상세 계산 규칙은 ShipPlanFG Measure 생성로직 정의 문서 참조
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.09.22   JCH            Initial Release (PR_SCP_ANL_RTF_SIMULATION)
 * 2026.11.18   JCH            엔진 미수행 대비판 신규 — 수요/재고/운송중 원천을 기준정보
 *                             (DM_PLN_NET_DEMAND · SCM_DNM_STOCK · SCM_DNM_INTRANSIT_V)로 교체,
 *                             MKT_FCST measure 재생성 옵션 추가, 재고 프로젝트는 수요 비중 안분
 * 2026.11.18   JCH            수요 납기 축 ATTRIBUTE1 반영분의 날짜 형식 오탈자 수정(+365 상한),
 *                             MKT_FCST 행 ATTRIBUTE1 에 납기 기록 (SHIP_REQ 납기 축 참조용)
 * 2026.11.23   JCH            SCP_ANL_SHIPMENT_PLAN_FG 접근 4곳에 파티션 프루닝 조건 추가
 *                             (가상 컬럼 PLAN_START_YYYYMMDD_DATE — 원장이 큰 서버에서 전 파티션 반복 스캔 방지)
 * 2026.11.23   JCH            Warranty 플랜트 룩업을 행별 함수 호출에서 변수 1회 조회로 교체
 *                             (FN_GET_LOOKUP_VALUE 의 결과 캐시 경합 회피)
 * 2026.11.23   JCH            수요 납기 축 빈 값 방어 — ATTRIBUTE1 미적재(이관) 환경은 YYYYMMDD 로 대체
 *                             (미방어 시 수요 0건 적재로 MKT_FCST 소실·BALANCE 이원화)
 * 2026.11.23   JCH            Demand Group 의 TO_SITE 칸막이 제약을 주석으로 명문화
 *                             (교차 사이트 제공 차단·동일 사이트 제공 허용 — 합성 시험으로 입증)
 * 2026.11.24   JCH            기본값 파라미터 NULL 호출 방어 — 실행 도구가 빈 칸을 NULL 로 전달하면
 *                             P_HORIZON_DAYS=NULL 로 재귀 캘린더가 1행이 되어 첫날 1일치만 생성되고
 *                             P_GEN_MKT_FCST=NULL 로 재생성이 생략되던 결함 수정
 *                             (HORIZON NULL·1 미만 → 폴백 기간, 생성 플래그 NULL → 선언 기본값,
 *                              P_USER_ID NULL → 'rtf_sim' : 시스템 속성 NOT NULL 오류 방지)
 * 2026.11.25   JCH            수요가 없는 공급 조합(출하계획 Amend·운송중 PROJECT 보유분)이
 *                             공급 수집 범위(수요 조합)에서 탈락해 WH_IN·WH_IN_BALANCE 가
 *                             생성되지 않던 결함 수정 — 공급 조합을 수집·산출 범위에 포함
 *                             (AS-IS 대조 : 수요 없는 조합도 입고·기말재고 표시. RTF 계산은 불변)
 * 2026.11.25   JCH            MKT_FCST 의 INCOTERMS 를 AS-IS(엔진 수요 생성) 규칙으로 정합
 *                             ① 수요 적재·MKT_FCST 생성을 INCOTERMS 별 행 분리로 변경
 *                                (대표값 합산으로 INCOTERMS 2종 수요가 한 행에 합쳐지던 결함)
 *                             ② 판매 사이트가 VMI 이면 INCOTERMS 'DAP' 고정, 그 외 수요 값
 *                                (AS-IS PR_SCP_OPT_ENG_INPUT_DEMAND 의 규칙과 동일)
 * 2026.11.25   JCH            품목 마스터(SCP_MST_FINAL_ITEM) 미등록 품목의 수요 제외 —
 *                             수요 적재의 품목 마스터 조인을 외부조인에서 내부조인으로 변경
 *                             (AS-IS Initial 생성과 동일. 미등록 품목은 계획 measure 미생성)
 * 2026.11.26   JCH            INCOTERMS 를 계산 축에 추가 — INCOTERMS 가 다르면 수요-공급 Pegging 불가
 *                             (AS-IS 엔진의 "사이트~INCOTERMS" 노드 구조 재현)
 *                             ① 내부 TO_SITE 를 "사이트~INCOTERMS" 합성 키로 통과시키고 저장 시 분해
 *                             ② 재고/운송중 공급의 INCOTERMS = 그 (사이트×품목) 수요 대표값
 *                                → 없으면 사이트 대표값 → 없으면 'DAP'
 *                                (AS-IS PR_SCP_OPT_ENG_INPUT_INCOMING_STOCK 1.3 규칙과 동일)
 *                             ③ 공급이 전무한 수요 축도 전 기간 0 measure 행 생성
 *                                (INCOTERMS 축별 독립 스파인 — AS-IS 원장 구조와 동일)
 *                             ④ Demand Group 칸막이가 (PROJECT, GROUP, 사이트~INCOTERMS) 로 세분화
 *                                되어 INCOTERMS 가 다르면 그룹 간 제공도 불가
 *                             ⑤ 교차 이전 기록(SIM_TRANS)에 INCOTERMS 칼럼 추가 기록
 * 2026.11.27   JCH            운송중 도착분 WH_IN 의 From site 를 '-' 에서 운송중 원장의
 *                             출발지(FROM_SCM_SITE_ID)로 변경 — 출하한 From site 기준 표시
 *                             (AS-IS 원장 실측과 동일. VMI 재고 갈래는 '-' 유지)
 * 2026.11.29   JCH            계획 구간 Hard-coding 제거 — 생성 기간·수요 납기 상한을 GSCM 구간 로직
 *                             (주간 SCM_MST_PLAN HORIZON_END_DATE + ADD_PLAN_PERIOD/ADD_DEMAND_PERIOD 룩업,
 *                              AS-IS PR_SCP_ENG_IN_PRE_PROC_PLAN_INFO 산식)으로 산출.
 *                             P_HORIZON_DAYS 기본값 630 → NULL(지정 시 그 값 우선),
 *                             주간 구간 미존재 시 기존값(생성 630일·납기 시작일+365일) 폴백
 * 2026.12.02   AJS            PROJECT 미지정('-') 공급의 수요 프로젝트 귀속 보정 추가 —
 *                             운송중 법인간 이동분(RESULT_TYPE 'C')·출하계획(SHIP_PLAN_AMEND)의
 *                             PROJECT_CODE 가 '-' 인 물량이 수요(실 프로젝트)와 매칭되지 않아
 *                             RTF(ALLOCATION) 를 전혀 생성하지 못하고 '-' 축에 WH_IN 만 남던 결함 수정
 *                             (AS-IS PR_SCP_OPT_ENG_INPUT_INCOMING_STOCK 의 '-' 보정 MERGE 2개와 같은 취지.
 *                              AS-IS 는 수요 프로젝트 MAX 단일 귀속, 본 건은 기존 재고·VMI 갈래와 동일하게
 *                              수요 비중 안분. 귀속 수요가 없으면 '-' 로 잔존)
 * 2026.12.03   AJS            상기 12.02 보정을 일시 되돌렸다가 재반영 — 첫 버킷에 RTF 가 집중되고
 *                             SHIP_REQ 앞 버킷이 줄어드는 현상은 결함이 아니라 법인간 이동분이
 *                             보유재고로 정상 반영된 결과임이 업무 확인으로 판명됨
 * 2026.12.03   AJS            공급-수요 매칭 재설계 5건 (합성 시험으로 결함 재현 후 수정)
 *                             ① 재고·운송중 스냅샷 기준일을 계획시작일 직전일로 통일 —
 *                                PR_SCP_ANL_SHIP_REQ_GEN_FIXED 와 같은 산식. 종전 「계획시작일 이하
 *                                최대 CUTOFF」는 적재가 밀리면 묵은 스냅샷을 집어 두 객체가 다른 재고를 봤다
 *                             ② 운송중 INCOTERMS 를 원장 실값(FINAL_INCOTERMS)으로 —
 *                                종전엔 수요 대표값(MAX) 하나로 귀속해, 수요가 INCOTERMS 2종이면
 *                                운송중이 엉뚱한 축으로 쏠려 다른 축은 공급을 받지 못했다
 *                             ③ 운송중·VMI 를 기초재고가 아닌 도착분으로 — 가용일이 계획시작일로
 *                                당겨져도 WH_IN 에 표기된다. 기말재고 산식이 「기초재고 + 도착 누적」이고
 *                                당겨진 가용일이 첫 버킷이라 기말재고·RTF 결과는 변하지 않는다
 *                             ④ 재고·VMI 를 수요 조합이 없어도 '-' 로 적재 (내부조인 → 외부조인) —
 *                                종전엔 공급에 아예 적재되지 않아 입고·기말재고에도 나타나지 않았다
 *                             ⑤ 공용('-') 공급을 모자란 수요에 넘긴 뒤 RTF 재계산(4-1·4-2) —
 *                                페깅이 PROJECT 완전 일치라 '-' 는 어떤 수요에도 붙지 못했다.
 *                                기준은 「전용 공급을 가용일 FIFO 로 붙인 실제 결과」이며,
 *                                소진 순서는 재계산에서 가용일 FIFO 가 그대로 정한다
 * 2026.12.04   AJS            공급 PROJECT 체계를 안분(비율 분배)에서 AS-IS 귀속(UPDATE)으로 교체 —
 *                             안분 비율·공용 이전·재계산(4-1·4-2) 전부 제거.
 *                             모든 공급 갈래는 PROJECT 미지정분을 '-' 로 적재하고,
 *                             3-1 에서 같은 (품목 × 도착지~INCOTERMS) 수요의 MAX(PROJECT_CODE) 로
 *                             UPDATE 귀속(AS-IS INCOMING_STOCK 의 프로젝트 MERGE 와 동일 규칙).
 *                             매칭 수요가 없으면 '-' 잔존. VMI 는 AS-IS 대로 INCOTERMS 'DAP' 고정.
 *                             Demand Group 파트너 품목의 수요도 귀속 대상에 포함 —
 *                             자기 수요 없는 파트너 공급이 '-' 로 남으면 그룹 보충(5항)이 보지 못함
 *                             (AS-IS 의 CONST_DEMAND_GROUP 수정품목 룩업과 같은 취지).
 *                             재고 INCOTERMS 귀속(수요 품목 대표값 → 사이트 대표값 → 'DAP')은
 *                             AS-IS 1.3 재고 INCOTERMS UPDATE 와 같은 산식이라 유지
 * 2026.12.04   AJS            수요축 미존재 공급의 귀속 확대 2건 (합성 매트릭스 M4·M6 재현 후 수정) —
 *                             ① 수요축에 없는 PROJECT 실값('/'·MES 번호 등)을 단 운송중도 미지정과
 *                                동일하게 수요 MAX(PROJECT) 귀속 (수요축에 있는 실값은 유지)
 *                             ② 운송중 INCOTERMS 실값의 수요축이 없으면 수요 대표값으로 폴백
 *                                (AS-IS 40 사업부 INCOTERMS_ADJUST 와 같은 취지를 전 사업부에 적용)
 *                             미보정 시 해당 공급은 WH_IN 에만 남고 페깅·netting 에서 영구 제외되어
 *                             뒤 버킷 입고가 앞 버킷 MKT_FCST 를 차감하지 못했다
 * 2026.12.04   AJS            위 ② INCOTERMS 폴백 철회 — INCOTERMS 가 다른 공급이 수요 INCOTERMS 로
 *                             바뀌어 페깅되는 것은 업무 규칙 위반(운영 실측 : DAP 운송중이 FCA 수요에
 *                             RTF). 원장 실값 보존, 빈 값일 때만 수요 대표값 폴백(원래 규칙).
 *                             불일치 공급은 자기 축에 잔존해 입고·기말재고에만 표시. ①(PROJECT)은 유지
 * 2026.12.04   AJS            SO RESERVE 재고(SCM_DNM_INTRANSIT_C RESULT_TYPE 'B') 갈래 추가 —
 *                             AS-IS INCOMING_STOCK 1.2 와 동일하게 To Site 판매법인 기초재고로 처리.
 *                             종전엔 이 재고가 공급 집계에서 통째로 누락되어 엔진 재고 INPUT 과
 *                             RTF 시뮬레이션 재고가 어긋났다. 가용일=계획시작일·입고(WH_IN) 미표기,
 *                             PROJECT 는 공통 귀속(3-1)·INCOTERMS 는 수요 대표값(판매 재고와 동일)
 * 2026.12.05   AJS            Demand Group 일자 처리를 티어 2패스로 — 그룹 내 타 품목의 재고
 *                             (이월 기말재고 + 당일 재고성 도착)를 자기 출하계획 도착보다 먼저 사용.
 *                             종전에는 당일 가용이 티어 합산이라 자기 출하계획 도착이 파트너의
 *                             기보유 재고보다 먼저 소진되어, 파트너 잔여 재고가 방치되다가
 *                             먼 버킷 부족 때에야 쓰였다(운영 실측 : 그룹 재고 29,484 가 13개월 방치).
 *                             비그룹 4항 FIFO 「가용일 → 재고 우선」과 동치가 되도록 정렬
 * 2026.12.05   AJS            그룹 이월 기말재고를 원천별 분리(EOH=재고성 · EOH2=출하계획성,
 *                             GT_RTFS_G_ST 칼럼 추가) — 출하계획 도착 잔여가 다음 납기에서
 *                             이월 재고로 둔갑해 파트너의 진짜 재고보다 먼저 쓰이던 결함 수정
 *                             (운영 실측 : 도착·납기가 엇갈리는 달에 그룹 재고가 널뛰며 방치).
 *                             규칙 확정 : 그룹 내 재고 원천은 「언제 도착했든」 출하계획 물량보다 먼저
 * 2026.12.05   AJS            40 사업부 Cell Biz(OPERATION_GROUP 'A') 수요의 원산지
 *                             (CELL_PROD_SITE_ID) FROM_SITE 페깅 — 내부 합성 키를
 *                             "사이트~INCOTERMS^공급축" 으로 확장(PEG 의 기존 축과 동일,
 *                             그 외 사업부·수요는 '^-' 중립이라 동작 불변).
 *                             공급축 = From site 실값 공급은 그 값, 미보유(재고·VMI·SO RESERVE)는
 *                             셀 생산지별 수요 비중 분배. 원산지가 다르면 페깅·그룹 보충 불가.
 *                             저장 시 MKT_FCST·ALLOCATION·BALANCE·WH_IN_BALANCE·SIM_TRANS 의
 *                             From site 에 공급축(셀 생산지)을 기록 — PEG 의 ^재조립 축과 맞물림
 * 2026.12.08   AJS            위 「셀 생산지별 수요 비중 분배」 폐기 — From site 미지정 공급
 *                             (재고·VMI·SO RESERVE)을 비중으로 쪼개면서 기초재고가 소수점으로
 *                             갈라져 RTF 가 14.55 / 115.45 같은 값으로 생성되던 현상.
 *                             단일 귀속으로 변경 : 납기가 이른 수요 우선, 같은 납기면 수량이 큰
 *                             수요의 셀 생산지로 전량(동률은 셀 이름). PEG 도 같은 규칙
 * 2026.12.08   AJS            40 사업부 한정 운송중 INCOTERMS 대체 — 운송중 원장 INCOTERMS 로
 *                             매칭되는 수요가 없어 RTF 를 주지 못하던 물량을, 그 (사이트 × 품목)
 *                             에서 납기가 가장 이른 수요의 INCOTERMS 로 바꿔 공급에 쓴다.
 *                             40 외 사업부 · 운송중 외 공급 · 매칭되는 수요가 있는 경우는 종전 그대로.
 *                             (2026.12.04 철회분과 다른 점 : 그때는 전 사업부 + 대표값(MAX) 이었다)
 */
    /* LOG 용 변수 */
    V_PROGRAM_NAME   VARCHAR2(150 CHAR)  := 'PR_SCP_ANL_RTF_SIMULATION_FIXED';
    V_LOG_TYPE       VARCHAR2(30 CHAR);
    N_LOG_COUNT      NUMBER              := 0;
    V_LOG_MESSAGE    VARCHAR2(1000 CHAR);
    V_DESCRIPTION    VARCHAR2(500 CHAR);
    V_EVENT_DATE     DATE;

    V_START_TIME     DATE                := SYSDATE;
    V_EXEC_TIME      VARCHAR2(10 CHAR)   := '';

    N_DELETED        NUMBER              := 0;
    N_DEL_FCST       NUMBER              := 0;
    N_DEL_TR         NUMBER              := 0;
    N_BATCH          NUMBER;

    /* 기준정보 스냅샷 축 (파라미터 미지정 시 자동 결정) */
    V_DMD_VER        VARCHAR2(100 CHAR);
    V_STK_CUT        VARCHAR2(8 CHAR);
    V_INT_DT         VARCHAR2(8 CHAR);

    /* 일자 순차 처리용 */
    V_I              NUMBER              := 1;
    V_IMAX           NUMBER;
    V_DAY            VARCHAR2(32 CHAR);
    --  2026.12.05 AJS (START)
    V_TIER           NUMBER;                                  /* 그룹 일자 2패스 : 1=재고성, 2=출하계획 */
    --  2026.12.05 AJS (END)

    /* 결과 검증용 */
    V_SUM_RTF        NUMBER;
    V_SUM_DMD        NUMBER;
    V_SUM_SUP        NUMBER;
    V_CNT_NEG        NUMBER;
    V_CNT_GRPCAP     NUMBER;
    V_CNT_OUT        NUMBER;
    V_CNT_WHIN       NUMBER;
    V_CNT_TR         NUMBER;
    V_SUM_TR         NUMBER;
    V_CNT_MCOMBO     NUMBER;
    V_CHK_MSG        VARCHAR2(1000 CHAR);
    V_WARRANTY_PLANT VARCHAR2(100 CHAR);                /* Warranty 플랜트 (1회 조회) */
    V_DIVISION_GROUP VARCHAR2(30 CHAR);

    /* 기본값 파라미터 NULL 호출 방어 (실행 도구가 빈 칸을 NULL 로 전달하는 경우) */
    V_HORIZON        NUMBER;

    /* GSCM 계획 구간 산출용 (SCM_MST_PLAN 주간 구간 + 사업부별 추가기간 룩업) */
    V_HZN_WEEKDAY    NUMBER;
    V_HZN_MONDAY     VARCHAR2(8 CHAR);
    V_HZN_SUNDAY     VARCHAR2(8 CHAR);
    V_HZN_END_DT     DATE;
    V_DMD_END        VARCHAR2(8 CHAR);
    V_GEN_FCST       VARCHAR2(1 CHAR);
    V_GEN_SHIPREQ    VARCHAR2(1 CHAR);
    V_USER           VARCHAR2(100 CHAR);
BEGIN
    /* [E20261215-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

    /* 결과 OUT 초기화 */
    O_RESULT_CODE := 'S';
    O_ERR_MESSAGE := NULL;

    /* 생성 기간 — GSCM(AS-IS PR_SCP_ENG_IN_PRE_PROC_PLAN_INFO) 구간 로직과 동일 :
       (주간 HORIZON_END_DATE - 계획시작일) + ADD_PLAN_PERIOD 룩업(주 단위, 기본 13주) + 1.
       P_HORIZON_DAYS 지정(1 이상) 시 그 값을 우선, 주간 구간 미존재 시 기존 기본값 630 폴백 */
    V_HZN_WEEKDAY := MOD(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - DATE '1900-01-01', 7) + 1;   /* 1900-01-01 = 월요일 */
    V_HZN_MONDAY  := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + (1 - V_HZN_WEEKDAY), 'YYYYMMDD');
    V_HZN_SUNDAY  := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + (7 - V_HZN_WEEKDAY), 'YYYYMMDD');

    SELECT MAX(TO_DATE(HORIZON_END_DATE, 'YYYYMMDD'))
      INTO V_HZN_END_DT
      FROM SCM_MST_PLAN
     WHERE PLAN_CYCLE  = 'WEEKLY'
       AND DIVISION_ID = P_DIVISION_ID
       AND PLAN_NAME   = P_PLAN_START_YYYYMMDD  
     ;

    IF NVL(P_HORIZON_DAYS, 0) >= 1 THEN
        V_HORIZON := P_HORIZON_DAYS;
    ELSIF V_HZN_END_DT IS NOT NULL THEN
        SELECT (V_HZN_END_DT - TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'))
               + NVL(MAX(TO_NUMBER(TRIM(SEGMENT2)) * 7), 13 * 7) + 1
          INTO V_HORIZON
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'ADD_PLAN_PERIOD'
           AND VALID_YN    = 'Y'
           AND SEGMENT1    = P_DIVISION_ID;
    ELSE
        V_HORIZON := 630;
    END IF;

    /* 수요 납기 상한 — GSCM(AS-IS PR_SCP_ENG_IN_PRE_PROC_PLAN_INFO) 구간 로직과 동일 :
       주간(SCM_MST_PLAN) HORIZON_END_DATE + 사업부별 ADD_DEMAND_PERIOD 룩업(주 단위, 기본 0주).
       주간 구간 미존재 시 기존값(계획시작일 + 365일) 폴백.
       ※ RTF_SIMULATION·PEGGING_DTL·SHIP_REQ_GEN·SHIPMENT_PLAN_FG _FIXED 공통 산식 — 달라지면 분해·정합이 어긋남 */
    IF V_HZN_END_DT IS NOT NULL THEN
        SELECT TO_CHAR(V_HZN_END_DT + NVL(MAX(TO_NUMBER(TRIM(SEGMENT2)) * 7), 0), 'YYYYMMDD')
          INTO V_DMD_END
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'ADD_DEMAND_PERIOD'
           AND VALID_YN    = 'Y'
           AND SEGMENT1    = P_DIVISION_ID;
    ELSE
        V_DMD_END := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 365, 'YYYYMMDD');
    END IF;

    /* 기본값 파라미터 NULL 방어 — 생성 플래그 NULL 은 선언 기본값 */
    V_GEN_FCST    := NVL(P_GEN_MKT_FCST, 'Y');
    V_GEN_SHIPREQ := NVL(P_GEN_SHIP_REQ, 'N');
    V_USER        := NVL(P_USER_ID, 'rtf_sim');

    /* Warranty 플랜트 룩업 — 행마다 함수 호출하지 않도록 1회만 조회 (결과 캐시 경합 회피) */
    V_WARRANTY_PLANT := FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'WarrantyPlant');

    /* 사업부 그룹 — ORIGIN_FROM/TO_DIVISION_ID 산식(분석기 10항)의 EE 판정용 */
    SELECT  MAX(ATTRIBUTE3)
      INTO  V_DIVISION_GROUP
      FROM  SCM_MST_DIVISION
     WHERE  DIVISION_ID = P_DIVISION_ID
       AND  VALID_YN    = 'Y';
    
    /*-------------------------------------------------------------
      0. 기준정보 결정 — 수요 버전 / 재고 CUTOFF / 운송중 RESULT_DATE
    -------------------------------------------------------------*/
    V_DMD_VER := P_DEMAND_VERSION_NO;
    IF V_DMD_VER IS NULL THEN
        SELECT  VERSION_NO
          INTO  V_DMD_VER
          FROM  (SELECT  VERSION_NO
                   FROM  DM_PLN_NET_DEMAND
                  WHERE  DIVISION_ID = P_DIVISION_ID
                  GROUP BY VERSION_NO
                  ORDER BY MAX(CUTOFF_YYYYMMDD) DESC, MAX(CREATION_DATE) DESC, VERSION_NO DESC)
         WHERE  ROWNUM = 1;
    END IF;

    /* 재고·운송중 스냅샷 기준일 = 계획시작일 직전일.
       PR_SCP_ANL_SHIP_REQ_GEN_FIXED 와 같은 산식으로 맞춰, 같은 계획에서 두 객체가 같은 재고를 보게 한다.
       (종전 「계획시작일 이하 최대 CUTOFF」는 적재가 밀리면 묵은 스냅샷을 집어 ShipReq 와 어긋났다)
       파라미터로 지정하면 그 값을 우선한다 */
    V_STK_CUT := NVL(P_STOCK_CUTOFF,   TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD'));
    V_INT_DT  := NVL(P_INTRANSIT_DATE, TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD'));

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '[' || P_DIVISION_ID || '/' || P_PLAN_START_YYYYMMDD || '/' || P_PLAN_TYPE || '/' || P_SEQ
                  || '/dmd=' || V_DMD_VER || '/stk=' || V_STK_CUT || '/int=' || V_INT_DT
                  || '/proj=' || NVL(P_PROJECT_CODE, 'ALL')
                  || '/hrz=' || V_HORIZON || '/dmdend=' || V_DMD_END
                  || '/fcst=' || V_GEN_FCST || '/shipreq=' || V_GEN_SHIPREQ || ']';
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

    /*-------------------------------------------------------------
      1. 수요 - DM_PLN_NET_DEMAND (지정 버전)
         BIZ_TYPE 은 품목 마스터(SCP_MST_FINAL_ITEM_V)의 OPERATION_GROUP 을 따름
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_DMD;
    INSERT INTO GT_RTFS_DMD
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, DUE_D, MKT_INC, MKT_BIZ, QTY
    )
    SELECT  NVL(D.PROJECT_CODE, '-')  AS PROJECT_CODE
          , D.ITEM_ID
            /* 내부 TO_SITE = "사이트~INCOTERMS^공급축" 합성 키 — INCOTERMS·공급축이 다르면 수요-공급
               매칭 불가. 공급축 = 40 사업부 Cell Biz(OPERATION_GROUP 'A') 수요의 원산지
               CELL_PROD_SITE_ID(공급지 고정 지정), 그 외는 '-'(중립). 2026.12.05 AJS */
          , D.SCM_SITE_ID || '~' || CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                         ELSE NVL(D.INCOTERMS, '-') END
                          || '^' || CASE WHEN P_DIVISION_ID = '40' AND NVL(C.OPERATION_GROUP, '-') = 'A'
                                         THEN NVL(D.CELL_PROD_SITE_ID, '-') ELSE '-' END AS TO_SITE
          , NVL(D.ATTRIBUTE1, D.YYYYMMDD) AS DUE_DATE                           -- 납기 축 (ATTRIBUTE1 미적재 환경은 YYYYMMDD 로 대체)                                -- 납기일자 (계획시작일 이전 납기분은 첫 버킷)
          , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                 ELSE NVL(D.INCOTERMS, '-') END AS MKT_INC                       -- 유효 INCOTERMS (VMI 사이트는 'DAP' 고정 — AS-IS 엔진 수요 규칙)
          , MAX(NVL(C.OPERATION_GROUP, '-')) AS MKT_BIZ                          -- BIZ_TYPE (품목 마스터 OPERATION_GROUP)
          , SUM(D.QTY)                AS QTY                                     -- 수요수량
      FROM  DM_PLN_NET_DEMAND D
            /* 품목 마스터(SCP_MST_FINAL_ITEM) 미등록 품목의 수요는 계획 대상에서 제외
               (AS-IS Initial 생성의 내부조인과 동일 — 미등록 품목은 MKT_FCST 미생성) */
            INNER JOIN (SELECT  ITEM_ID
                             , MAX(OPERATION_GROUP) AS OPERATION_GROUP
                          FROM  SCP_MST_FINAL_ITEM_V
                         GROUP BY ITEM_ID
                       ) C ON C.ITEM_ID = D.ITEM_ID
            LEFT OUTER JOIN (SELECT  SCM_SITE_ID
                                  , MAX(VMI_YN) AS VMI
                               FROM  SCM_MST_SITE
                              WHERE  VALID_YN = 'Y'
                              GROUP BY SCM_SITE_ID
                            ) VM ON VM.SCM_SITE_ID = D.SCM_SITE_ID
     WHERE  D.VERSION_NO  = V_DMD_VER
       AND  D.DIVISION_ID = P_DIVISION_ID
       AND  D.QTY         > 0
       AND  NVL(D.ATTRIBUTE1, D.YYYYMMDD) >= P_PLAN_START_YYYYMMDD
       AND  NVL(D.ATTRIBUTE1, D.YYYYMMDD) <= V_DMD_END   /* GSCM 구간 상한 (기존 시작일+365 상수 제거) */
       AND  (P_PROJECT_CODE IS NULL OR D.PROJECT_CODE = P_PROJECT_CODE)
     GROUP BY NVL(D.PROJECT_CODE, '-'), D.ITEM_ID, D.SCM_SITE_ID
            , NVL(D.ATTRIBUTE1, D.YYYYMMDD)
            , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                   ELSE NVL(D.INCOTERMS, '-') END
            , CASE WHEN P_DIVISION_ID = '40' AND NVL(C.OPERATION_GROUP, '-') = 'A'
                   THEN NVL(D.CELL_PROD_SITE_ID, '-') ELSE '-' END
--            , CASE WHEN D.YYYYMMDD < P_PLAN_START_YYYYMMDD
--                   THEN P_PLAN_START_YYYYMMDD ELSE D.YYYYMMDD END
     ;

    /*-------------------------------------------------------------
      2. Demand Group 대상 조회 (Project/Group당 모델 2개 이상인 경우만)
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_GRP;
    INSERT INTO GT_RTFS_GRP
    (
        PROJECT_CODE, ITEM_ID, GROUP_ID
    )
    SELECT  A.PROJECT_CODE
          , A.ITEM_ID
          , A.GROUP_ID
      FROM  (SELECT  D.PROJECT_CODE
                   , D.ITEM_ID
                   , D.GROUP_ID
                   , COUNT(*) OVER (PARTITION BY D.PROJECT_CODE, D.GROUP_ID) AS CNT           -- 그룹 내 모델 수
               FROM  SCP_MST_ITEM_GROUP_DETAIL D
              WHERE  D.DIVISION_ID = P_DIVISION_ID
                AND  D.VALID_YN    = 'Y'
                AND  EXISTS (SELECT 1 FROM SCP_MST_ITEM_GROUP G
                              WHERE G.DIVISION_ID = D.DIVISION_ID AND G.GROUP_ID = D.GROUP_ID AND G.VALID_YN = 'Y')
            ) A
     WHERE  A.CNT > 1;

    /*-------------------------------------------------------------
      3. 공급 수집 — 재고/운송중(기준정보) + 출하계획 도착분 (수요 조합 및 같은 그룹의 모델 포함)
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_UNIVERSE;
    INSERT INTO GT_RTFS_UNIVERSE
    (
        PROJECT_CODE, ITEM_ID, TO_SITE
    )
    SELECT  DISTINCT
            U.PROJECT_CODE
          , U.ITEM_ID
          , U.TO_SITE
      FROM  (
             SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
               FROM  GT_RTFS_DMD
              UNION
             SELECT  G2.PROJECT_CODE
                   , G2.ITEM_ID
                   , D.TO_SITE
               FROM  GT_RTFS_DMD D
                     INNER JOIN GT_RTFS_GRP G1 ON G1.PROJECT_CODE = D.PROJECT_CODE AND G1.ITEM_ID = D.ITEM_ID
                     INNER JOIN GT_RTFS_GRP G2 ON G2.PROJECT_CODE = G1.PROJECT_CODE AND G2.GROUP_ID = G1.GROUP_ID
            ) U;
    /* ※ 수요 없는 공급 조합(출하계획 Amend·운송중)은 공급 수집이 직접 담고(UNIVERSE 필터 제거),
          measure 산출 범위(MCOMBO)가 공급 조합을 포함하므로 WH_IN·기말재고가 생성된다 */

    /* 공급 PROJECT 는 안분(비율 분배)하지 않는다 — 미지정분은 '-' 로 적재하고
       3-1 에서 수요의 PROJECT 로 귀속(UPDATE)한다. AS-IS INCOMING_STOCK 과 같은 체계 */
    DELETE FROM GT_RTFS_SUP;
    INSERT INTO GT_RTFS_SUP
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, AVAIL_D, QTY, SRC_PRIO, FROM_SITE, IS_BOH, AMEND_INC
    )
    WITH SALES AS (SELECT  DISTINCT SCM_SITE_ID
                     FROM  SCM_MST_SITE
                    WHERE  SITE_TYPE = 'SALES' AND VALID_YN = 'Y'),
         /* (사이트 × 품목 × 유효 INCOTERMS) 수요 집계 — 아래 DINC·SINC·FINC 의 공통 원천 */
         DIX   AS (SELECT  D.SCM_SITE_ID
                         , D.ITEM_ID
                         , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                ELSE NVL(D.INCOTERMS, '-') END AS INC
                         , MIN(NVL(D.ATTRIBUTE1, D.YYYYMMDD)) AS MIN_DUE
                         , SUM(D.QTY) AS DQTY
                     FROM  DM_PLN_NET_DEMAND D
                           LEFT OUTER JOIN (SELECT  SCM_SITE_ID
                                                 , MAX(VMI_YN) AS VMI
                                              FROM  SCM_MST_SITE
                                             WHERE  VALID_YN = 'Y'
                                             GROUP BY SCM_SITE_ID
                                           ) VM ON VM.SCM_SITE_ID = D.SCM_SITE_ID
                    WHERE  D.VERSION_NO  = V_DMD_VER
                      AND  D.DIVISION_ID = P_DIVISION_ID
                      AND  D.QTY         > 0
                    GROUP BY D.SCM_SITE_ID
                           , D.ITEM_ID
                           , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                  ELSE NVL(D.INCOTERMS, '-') END),
         /* 재고/운송중 공급의 귀속 INCOTERMS — 그 (사이트×품목) 수요 대표값 → 사이트 대표값 → 'DAP'
            (AS-IS 엔진 INCOMING_STOCK 1.3 규칙. VMI 사이트 수요는 'DAP' 로 본다) */
         DINC  AS (SELECT  SCM_SITE_ID
                         , ITEM_ID
                         , MAX(INC) AS INC_ITEM
                     FROM  DIX
                    GROUP BY SCM_SITE_ID, ITEM_ID),
         SINC  AS (SELECT  SCM_SITE_ID
                         , MAX(INC_ITEM) AS INC_SITE
                     FROM  DINC
                    GROUP BY SCM_SITE_ID),
         /* 40 사업부 운송중 INCOTERMS 대체값 — 그 (사이트 × 품목) 에서 납기가 가장 이른 수요의
            INCOTERMS (같은 납기면 수량이 큰 쪽, 동률은 INCOTERMS 이름). 2026.12.08 AJS */
         FINC  AS (SELECT  SCM_SITE_ID
                         , ITEM_ID
                         , INC AS FIRST_INC
                     FROM  (SELECT  SCM_SITE_ID
                                  , ITEM_ID
                                  , INC
                                  , ROW_NUMBER() OVER (PARTITION BY SCM_SITE_ID, ITEM_ID
                                                           ORDER BY MIN_DUE
                                                                  , DQTY DESC
                                                                  , INC) AS RN
                              FROM  DIX)
                    WHERE  RN = 1),
         /* From site 를 모르는 공급(재고·VMI·SO RESERVE)의 공급축 = 단일 귀속 (PEG 와 동일).
            쪼개지 않는다 — 납기가 이른 수요 우선, 같은 납기면 수량이 큰 수요의 셀 생산지로 전량 귀속.
            동률은 셀 생산지 이름으로 결정(실행마다 같은 결과) */
         CPRJ  AS (SELECT  ITEM_ID
                         , TO_SITE
                         , CELL_SITE
                     FROM  (SELECT  ITEM_ID
                                  , TO_SITE
                                  , CELL_SITE
                                  , ROW_NUMBER() OVER (PARTITION BY ITEM_ID, TO_SITE
                                                           ORDER BY DUE_D
                                                                  , DQTY DESC
                                                                  , CELL_SITE) AS RN
                              FROM  (SELECT  ITEM_ID
                                           , SUBSTR(TO_SITE, 1, INSTR(TO_SITE, '^') - 1)   AS TO_SITE
                                           , SUBSTR(TO_SITE, INSTR(TO_SITE, '^') + 1)      AS CELL_SITE
                                           , DUE_D
                                           , SUM(QTY) AS DQTY
                                       FROM  GT_RTFS_DMD
                                      WHERE  SUBSTR(TO_SITE, INSTR(TO_SITE, '^') + 1) <> '-'
                                      GROUP BY ITEM_ID
                                             , SUBSTR(TO_SITE, 1, INSTR(TO_SITE, '^') - 1)
                                             , SUBSTR(TO_SITE, INSTR(TO_SITE, '^') + 1)
                                             , DUE_D))
                    WHERE  RN = 1),
         /* 공급축을 쓰는 (품목 × 사이트~INCOTERMS) - 위 단일 귀속 집합이 곧 그 목록 */
         CAX   AS (SELECT  ITEM_ID
                         , TO_SITE
                     FROM  CPRJ)
    SELECT  S.PROJECT_CODE
          , S.ITEM_ID
            /* 공급축(^셀 생산지) 부여 — 축 미사용 조합은 '-', From site 실값 공급은 그 값,
               미보유(재고·VMI·SO RESERVE)는 CPRJ 가 고른 단일 셀로 전량 (PEG 와 동일. 2026.12.08 AJS) */
          , S.TO_SITE || '^' || CASE WHEN CX.ITEM_ID IS NULL THEN '-'
                                     WHEN S.FROM_SITE <> '-' THEN S.FROM_SITE
                                     ELSE NVL(CP.CELL_SITE, '-') END AS TO_SITE
          , S.AVAIL_D
          , S.QTY                                            /* 공급은 쪼개지 않는다 (2026.12.08 AJS) */
          , S.SRC_PRIO
          , S.FROM_SITE
          , S.IS_BOH
          , S.AMEND_INC
      FROM  (
             /* (1) 판매법인 재고 - 전량 기초재고, PROJECT 는 수요 비중 분배. INCOTERMS 는 수요 대표값 귀속 */
             SELECT  '-' AS PROJECT_CODE                                          -- 2026.12.04 AJS : '-' 적재 후 3-1 에서 수요 PROJECT 귀속 (AS-IS 와 동일)
                   , K.ITEM_ID
                   , K.TO_SITE || '~' || NVL(DI.INC_ITEM, NVL(SI.INC_SITE, 'DAP')) AS TO_SITE
                   , P_PLAN_START_YYYYMMDD AS AVAIL_D                                -- 가용일 (보유 재고 = 계획시작일)
                   , K.STK_QTY AS QTY
                   , 1   AS SRC_PRIO                                                   -- 공급 우선순위 1:재고
                   , '-' AS FROM_SITE
                   , 1   AS IS_BOH                                                     -- 기초재고
                   , CAST(NULL AS VARCHAR2(40 CHAR)) AS AMEND_INC
               FROM  (SELECT  S.ITEM_ID
                            , S.SCM_SITE_ID AS TO_SITE
                            , SUM(NVL(S.SCM_QTY, 0)) AS STK_QTY
                        FROM  SCM_DNM_STOCK S
                              INNER JOIN SALES M ON S.SCM_SITE_ID = M.SCM_SITE_ID
                       WHERE  S.CUTOFF_DATE = V_STK_CUT
                         AND  S.DIVISION_ID = P_DIVISION_ID
                         /* VMI 매핑 저장위치 재고는 VMI로 적재*/
                         AND  NOT EXISTS (SELECT 1 FROM SCM_MST_VMI_INT_SLOC VB
                                           WHERE VB.DIVISION_ID = S.DIVISION_ID AND VB.PLANT_ID = S.PLANT_ID
                                             AND VB.STORAGE_ID = S.STORAGE_ID AND VB.VALID_YN = 'Y')
                       GROUP BY S.ITEM_ID, S.SCM_SITE_ID
                      HAVING  SUM(NVL(S.SCM_QTY, 0)) > 0
                     ) K
                     LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = K.TO_SITE AND DI.ITEM_ID = K.ITEM_ID
                     LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = K.TO_SITE
              UNION ALL
             /* (1b) SO RESERVE 재고 — SCM_DNM_INTRANSIT_C RESULT_TYPE 'B' 를 To Site 판매법인
                기초재고로 처리 (AS-IS INCOMING_STOCK 1.2 「해상재고 대신 TO SITE 의 재고로 처리」와
                동일 취지. 2026.12.04 AJS). PROJECT 는 원장값('-' 포함) 적재 후 3-1 귀속,
                INCOTERMS 는 판매 재고와 동일하게 수요 대표값(AS-IS 1.2 도 '-' 적재 후 1.3 수요 귀속) */
             SELECT  NVL(A.PROJECT_CODE, '-')
                   , A.ITEM_ID
                   , A.TO_SCM_SITE_ID || '~' || NVL(DI.INC_ITEM, NVL(SI.INC_SITE, 'DAP'))
                   , P_PLAN_START_YYYYMMDD                                            -- 가용일 (보유 재고 = 계획시작일)
                   , A.DELIVERY_QTY
                   , 1                                                                -- 공급 우선순위 1:재고
                   , '-'
                   , 1                                                                -- 기초재고 (입고 표기 아님)
                   , CAST(NULL AS VARCHAR2(40 CHAR))
               FROM  SCM_DNM_INTRANSIT_C A
                     INNER JOIN SALES M ON A.TO_SCM_SITE_ID = M.SCM_SITE_ID
                     LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = A.TO_SCM_SITE_ID AND DI.ITEM_ID = A.ITEM_ID
                     LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = A.TO_SCM_SITE_ID
              WHERE  A.RESULT_DATE  = V_INT_DT
                AND  A.RESULT_TYPE  = 'B'
                AND  A.VALID_YN     = 'Y'
                AND  A.DIVISION_ID  = P_DIVISION_ID
                AND  A.DELIVERY_QTY > 0
              UNION ALL
             /* (2) 운송중 - 가용일 = ETA, ETA 가 없거나 과거면 계획시작일(기초재고)
                ※ RESULT_TYPE 조건으로 VMI('V') 갈래를 생략 - View는 재고 테이블 속도 이슈로 사용 불가. 
                VMI 재고는 아래에서 같은 로직으로 직접 적재 */
             --  2026.11.27 AJS (START)
--           SELECT  V.PROJECT_CODE
             /* (3) 운송중(PROJECT 미보유) — 수요 비중 안분 */
             SELECT  NVL(V.PROJECT_CODE, '-')                                     -- 2026.12.04 AJS : '-' 적재 후 3-1 에서 수요 PROJECT 귀속
             --  2026.11.27 AJS (END)
                   , V.ITEM_ID
                     --  2026.12.04 AJS (START)
--                   /* 운송중 INCOTERMS = 원장 실값. 단 그 값의 수요축이 없으면(수요와 INCOTERMS 만
--                      다른 운송중 — AS-IS 40 INCOTERMS_ADJUST 와 같은 취지) 수요 대표값으로 폴백.
--                      2026.12.04 AJS : 수요축 미존재 실값 폴백 추가 — 미보정 시 그 공급은 영원히
--                      페깅·netting 되지 못한 채 입고·기말재고에만 남는다 (합성 매트릭스 M6 재현) */
--                 , V.TO_SCM_SITE_ID || '~' ||
--                   CASE WHEN V.FINAL_INCOTERMS IS NOT NULL
--                         AND EXISTS (SELECT 1 FROM GT_RTFS_DMD D
--                                      WHERE D.ITEM_ID = V.ITEM_ID
--                                        AND D.TO_SITE = V.TO_SCM_SITE_ID || '~' || V.FINAL_INCOTERMS)
--                        THEN V.FINAL_INCOTERMS
--                        ELSE COALESCE(DI.INC_ITEM, SI.INC_SITE, NVL(V.FINAL_INCOTERMS, 'DAP')) END
                     /* 운송중 INCOTERMS = 원장 실값 그대로 (빈 값일 때만 수요 대표값 폴백).
                        2026.12.04 AJS : 「수요축 미존재 실값의 대표값 폴백」 철회 — INCOTERMS 가
                        다른 공급이 수요 INCOTERMS 로 바뀌어 페깅되는 것은 업무 규칙 위반
                        (운영 실측 : DAP 운송중이 FCA 수요에 RTF). 불일치 공급은 자기 축에 남아
                        입고·기말재고에만 표시되는 것이 정상 */
                     /* 2026.12.08 AJS : 40 사업부 한정 — 운송중 원장 INCOTERMS 로 매칭되는 수요가
                        없으면 그대로는 RTF 를 주지 못하므로, 납기가 가장 이른 수요의 INCOTERMS 로
                        대체한다. 매칭되는 수요가 있으면 원장 실값을 그대로 쓴다(종전 동작) */
                   , V.TO_SCM_SITE_ID || '~' ||
                     CASE WHEN P_DIVISION_ID      = '40'
                           AND V.FINAL_INCOTERMS IS NOT NULL
                           AND DX.INC            IS NULL
                           AND FI.FIRST_INC      IS NOT NULL
                          THEN FI.FIRST_INC
                          ELSE COALESCE(V.FINAL_INCOTERMS, DI.INC_ITEM, SI.INC_SITE, 'DAP') END
                     --  2026.12.04 AJS (END)
                   , CASE WHEN V.ETA_DATE IS NULL OR V.ETA_DATE <= P_PLAN_START_YYYYMMDD
                          THEN P_PLAN_START_YYYYMMDD ELSE V.ETA_DATE END
--                 , V.DELIVERY_QTY  --  2026.11.27 AJS
                   , V.DELIVERY_QTY
                   , 1
                   , NVL(V.FROM_SCM_SITE_ID, '-')                                     -- 운송중 출발지 (WH_IN 을 출하 From site 로 표시 — AS-IS 원장과 동일)
                   , 0                                                                   -- 2026.12.03 AJS : 운송중은 도착분 — 첫 버킷으로 당겨져도 WH_IN 에 표기
                   , CAST(NULL AS VARCHAR2(40 CHAR))
               --  2026.11.27 AJS (START)
--             FROM  SCM_DNM_INTRANSIT_V V
--                   INNER JOIN SALES M ON V.TO_SCM_SITE_ID = M.SCM_SITE_ID
--                   LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = V.TO_SCM_SITE_ID AND DI.ITEM_ID = V.ITEM_ID
--                   LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = V.TO_SCM_SITE_ID
--            WHERE  V.RESULT_DATE  = V_INT_DT
--              AND  V.RESULT_TYPE  IN ('I', 'C')
--              AND  V.DIVISION_ID  = P_DIVISION_ID
--              AND  V.PROJECT_CODE IS NOT NULL
--              AND  V.DELIVERY_QTY > 0
--            UNION ALL
--           /* (3) 운송중(PROJECT 미보유) — 수요 비중 안분 */
--           SELECT  P.PROJECT_CODE
--                 , V.ITEM_ID
--                 , V.TO_SCM_SITE_ID || '~' || NVL(DI.INC_ITEM, NVL(SI.INC_SITE, 'DAP'))
--                 , CASE WHEN V.ETA_DATE IS NULL OR V.ETA_DATE <= P_PLAN_START_YYYYMMDD
--                        THEN P_PLAN_START_YYYYMMDD ELSE V.ETA_DATE END
--                 , V.DELIVERY_QTY * P.RATIO
--                 , 1
--                 , NVL(V.FROM_SCM_SITE_ID, '-')                                     -- 운송중 출발지 (WH_IN 을 출하 From site 로 표시 — AS-IS 원장과 동일)
--                 , CASE WHEN V.ETA_DATE IS NULL OR V.ETA_DATE <= P_PLAN_START_YYYYMMDD THEN 1 ELSE 0 END
--                 , CAST(NULL AS VARCHAR2(40 CHAR))
--             FROM  SCM_DNM_INTRANSIT_V V
--                   INNER JOIN SALES M ON V.TO_SCM_SITE_ID = M.SCM_SITE_ID
--                   INNER JOIN PRJ P ON P.ITEM_ID = V.ITEM_ID AND P.TO_SITE = V.TO_SCM_SITE_ID
--                   LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = V.TO_SCM_SITE_ID AND DI.ITEM_ID = V.ITEM_ID
--                   LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = V.TO_SCM_SITE_ID
--            WHERE  V.RESULT_DATE  = V_INT_DT
--              AND  V.RESULT_TYPE  IN ('I', 'C')
--              AND  V.DIVISION_ID  = P_DIVISION_ID
--              AND  V.PROJECT_CODE IS NULL
               FROM  (SELECT  CASE WHEN SA.SCM_SITE_ID IS NOT NULL AND IA.PROJECT_CODE IS NULL THEN '-'
                                   WHEN SA.SCM_SITE_ID IS NOT NULL AND IA.RESULT_TYPE =  'C'   THEN '-'
                                   WHEN SA.SCM_SITE_ID IS NULL                                 THEN '-'
                                   ELSE IA.PROJECT_CODE
                               END AS PROJECT_CODE
--                              IA.PROJECT_CODE
                            , IA.ITEM_ID
                            , IA.FROM_SCM_SITE_ID
                            , IA.TO_SCM_SITE_ID
                            , IA.DELIVERY_QTY
                            , CASE WHEN VALIDATE_CONVERSION(IA.ETA_DATE AS DATE, 'YYYYMMDD') = 1
                                   THEN TO_CHAR(TO_DATE(IA.ETA_DATE, 'YYYYMMDD') + NVL(IB.LT_DAY, 0), 'YYYYMMDD')
                                   ELSE IA.ETA_DATE
                              END AS ETA_DATE
                            , IA.RESULT_TYPE
                            , IA.FINAL_INCOTERMS                                     -- 2026.12.03 AJS : 운송중 INCOTERMS 실값 (빈값 0건 실측)
                        FROM  (
                                 SELECT A.RESULT_DATE
                                      , A.RESULT_TYPE
                                      , A.COMPANY_ID
                                      , A.DIVISION_ID
                                      , A.PLANT_ID
                                      , A.SHIPMENT_NO
                                      , A.PROJECT_CODE
                                      , A.ITEM_ID
                                      , A.PLANT_ISSUE_DATE
                                      , CASE WHEN A.FROM_SCM_SITE_ID = FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'SCM_SITE_ID')
                                              AND A.TO_SCM_SITE_ID = 'LGE_US_HZP' THEN 'DDP' ELSE A.INCOTERMS
                                        END   AS INCOTERMS
                                      , CASE WHEN A.FROM_SCM_SITE_ID = FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'SCM_SITE_ID')
                                              AND A.TO_SCM_SITE_ID = 'LGE_US_HZP' THEN 'DDP' ELSE A.FINAL_INCOTERMS
                                        END   AS FINAL_INCOTERMS
                                      , A.FCST_TYPE
                                      , A.CUSTOMER_CODE
                                      , A.FINAL_SOLDTO_CODE
                                      , A.SHIPTO_CODE
                                      , A.FROM_SCM_SITE_ID
                                      , A.TO_SCM_SITE_ID
                                      , B.SITE_TYPE
                                      , A.DELIVERY_QTY
                                      , A.UOM
                                      , A.TRANSPORT_MODE
                                      , A.SHIPPING_DATE
                                      , A.POL
                                      , A.POL_ATD_DATE
                                      , A.POD
                                      , A.POD_ETA_DATE
                                      , A.POD_ATA_DATE
                                      , A.POD_ETD_DATE
                                      , A.POD_ATD_DATE
                                      , A.F_DEST_PORT_CODE
                                      , A.F_DEST_ETA_DATE
                                      , A.F_DEST_ATA_DATE
                                      , CASE WHEN A.F_DEST_ETA_DATE IS NULL THEN
                                                  CASE WHEN C.ADD_AFTER_LT_TOTAL IS NULL THEN
                                                            CASE WHEN D.ADD_AFTER_LT_TOTAL IS NULL
                                                                 THEN TO_CHAR(TO_DATE(A.RESULT_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD')
                                                                 ELSE TO_CHAR(TO_DATE(A.PLANT_ISSUE_DATE, 'YYYYMMDD') + D.ADD_AFTER_LT_TOTAL, 'YYYYMMDD')
                                                            END
                                                       ELSE TO_CHAR(TO_DATE(A.PLANT_ISSUE_DATE, 'YYYYMMDD') + C.ADD_AFTER_LT_TOTAL, 'YYYYMMDD')
                                                  END
                                             ELSE A.F_DEST_ETA_DATE
                                        END   AS ETA_DATE
                                      , A.ATTRIBUTE2
                                   FROM SCM_DNM_INTRANSIT_C   A
                                      , ( SELECT DIVISION_ID
                                               , SCM_SITE_ID
                                               , SITE_TYPE
                                            FROM SCM_MST_SITE
                                           WHERE SITE_TYPE IN ('PLANT', 'SALES')
                                             AND VALID_YN = 'Y' )   B
                                      , SCP_MST_BOD_N_V   C
                                      , ( SELECT A.DIVISION_ID
                                               , A.FROM_SITE
                                               , A.TO_SITE
                                               , A.TRANSPORT_MODE
                                               , MAX(A.ADD_AFTER_LT_TOTAL)   AS ADD_AFTER_LT_TOTAL
                                            FROM SCP_MST_BOD_N_V   A
                                           WHERE A.BOD_VALID_YN = 'Y'
                                           GROUP BY A.DIVISION_ID, A.FROM_SITE, A.TO_SITE, A.TRANSPORT_MODE )   D
                                  WHERE B.DIVISION_ID = A.DIVISION_ID
                                    AND B.SCM_SITE_ID = A.TO_SCM_SITE_ID
                                    AND C.DIVISION_ID(+) = A.DIVISION_ID
                                    AND C.FROM_SITE(+) = A.FROM_SCM_SITE_ID
                                    AND C.TO_SITE(+) = A.TO_SCM_SITE_ID
                                    AND C.INCOTERMS(+) = A.FINAL_INCOTERMS
                                    AND C.TRANSPORT_MODE(+) = A.TRANSPORT_MODE
                                    AND C.BOD_VALID_YN(+) = 'Y'
                                    AND C.FROM_YYYYMMDD(+) <= A.PLANT_ISSUE_DATE
                                    AND C.TO_YYYYMMDD(+) >= A.PLANT_ISSUE_DATE
                                    AND D.DIVISION_ID(+) = A.DIVISION_ID
                                    AND D.FROM_SITE(+) = A.FROM_SCM_SITE_ID
                                    AND D.TO_SITE(+) = A.TO_SCM_SITE_ID
                                    AND D.TRANSPORT_MODE(+) = A.TRANSPORT_MODE
                                    AND A.RESULT_TYPE = 'I'
                                    AND A.VALID_YN = 'Y'
                                    AND A.RESULT_DATE = V_INT_DT
                                    AND A.DIVISION_ID = P_DIVISION_ID
                                 UNION
                                 SELECT A.RESULT_DATE
                                      , A.RESULT_TYPE
                                      , A.COMPANY_ID
                                      , A.DIVISION_ID
                                      , A.PLANT_ID
                                      , A.SHIPMENT_NO
                                      , A.PROJECT_CODE
                                      , A.ITEM_ID
                                      , A.PLANT_ISSUE_DATE
                                      , CASE WHEN A.FROM_SCM_SITE_ID = FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'SCM_SITE_ID')
                                              AND A.TO_SCM_SITE_ID = 'LGE_US_HZP' THEN 'DDP' ELSE A.INCOTERMS
                                        END   AS INCOTERMS
                                      , CASE WHEN A.FROM_SCM_SITE_ID = FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'SCM_SITE_ID')
                                              AND A.TO_SCM_SITE_ID = 'LGE_US_HZP' THEN 'DDP' ELSE A.FINAL_INCOTERMS
                                        END   AS FINAL_INCOTERMS
                                      , A.FCST_TYPE
                                      , A.CUSTOMER_CODE
                                      , A.FINAL_SOLDTO_CODE
                                      , A.SHIPTO_CODE
                                      , A.FROM_SCM_SITE_ID
                                      , A.TO_SCM_SITE_ID
                                      , B.SITE_TYPE
                                      , A.DELIVERY_QTY
                                      , A.UOM
                                      , A.TRANSPORT_MODE
                                      , A.SHIPPING_DATE
                                      , A.POL
                                      , A.POL_ATD_DATE
                                      , A.POD
                                      , A.POD_ETA_DATE
                                      , A.POD_ATA_DATE
                                      , A.POD_ETD_DATE
                                      , A.POD_ATD_DATE
                                      , A.F_DEST_PORT_CODE
                                      , A.F_DEST_ETA_DATE
                                      , A.F_DEST_ATA_DATE
                                      , CASE WHEN A.F_DEST_ETA_DATE IS NULL THEN
                                                  CASE WHEN C.ADD_AFTER_LT_TOTAL IS NULL THEN
                                                            CASE WHEN D.ADD_AFTER_LT_TOTAL IS NULL
                                                                 THEN TO_CHAR(TO_DATE(A.RESULT_DATE, 'YYYYMMDD') + 1, 'YYYYMMDD')
                                                                 ELSE TO_CHAR(TO_DATE(A.PLANT_ISSUE_DATE, 'YYYYMMDD') + D.ADD_AFTER_LT_TOTAL, 'YYYYMMDD')
                                                            END
                                                       ELSE TO_CHAR(TO_DATE(A.PLANT_ISSUE_DATE, 'YYYYMMDD') + C.ADD_AFTER_LT_TOTAL, 'YYYYMMDD')
                                                  END
                                             ELSE A.F_DEST_ETA_DATE
                                        END   AS ETA_DATE
                                      , A.ATTRIBUTE2
                                   FROM SCM_DNM_INTRANSIT_C   A
                                      , ( SELECT DIVISION_ID
                                               , SCM_SITE_ID
                                               , SITE_TYPE
                                            FROM SCM_MST_SITE
                                           WHERE VALID_YN = 'Y' )   B
                                      , SCP_MST_BOD_N_V   C
                                      , ( SELECT A.DIVISION_ID
                                               , A.FROM_SITE
                                               , A.TO_SITE
                                               , A.TRANSPORT_MODE
                                               , MAX(A.ADD_AFTER_LT_TOTAL)   AS ADD_AFTER_LT_TOTAL
                                            FROM SCP_MST_BOD_N_V   A
                                           WHERE A.BOD_VALID_YN = 'Y'
                                           GROUP BY A.DIVISION_ID, A.FROM_SITE, A.TO_SITE, A.TRANSPORT_MODE )   D
                                  WHERE B.DIVISION_ID = A.DIVISION_ID
                                    AND B.SCM_SITE_ID = A.TO_SCM_SITE_ID
                                    AND C.DIVISION_ID(+) = A.DIVISION_ID
                                    AND C.FROM_SITE(+) = A.FROM_SCM_SITE_ID
                                    AND C.TO_SITE(+) = A.TO_SCM_SITE_ID
                                    AND C.INCOTERMS(+) = A.FINAL_INCOTERMS
                                    AND C.TRANSPORT_MODE(+) = A.TRANSPORT_MODE
                                    AND C.BOD_VALID_YN(+) = 'Y'
                                    AND C.FROM_YYYYMMDD(+) <= A.PLANT_ISSUE_DATE
                                    AND C.TO_YYYYMMDD(+) >= A.PLANT_ISSUE_DATE
                                    AND D.DIVISION_ID(+) = A.DIVISION_ID
                                    AND D.FROM_SITE(+) = A.FROM_SCM_SITE_ID
                                    AND D.TO_SITE(+) = A.TO_SCM_SITE_ID
                                    AND D.TRANSPORT_MODE(+) = A.TRANSPORT_MODE
                                    AND A.RESULT_TYPE = 'C'
                                    AND A.VALID_YN = 'Y'
                                    AND A.RESULT_DATE = V_INT_DT
                                    AND A.DIVISION_ID = P_DIVISION_ID
                              ) IA
                            , (SELECT  A.DIVISION_ID
                                     , A.SCM_SITE_ID
                                     , A.ITEM_ID
                                     , MAX(NVL(A.SCP_VMI_LT, 0)) AS LT_DAY
                                 FROM  SCM_MST_SITE_ITEM            A
                                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
                                WHERE  A.DIVISION_ID = B.SEGMENT1
                                  AND  A.SCM_SITE_ID = B.SEGMENT2
                                  AND  B.LOOKUP_TYPE = 'VMI_LT_SITE'
                                  AND  A.VALID_YN    = 'Y'
                                  AND  B.VALID_YN    = 'Y'
                                GROUP BY A.DIVISION_ID, A.SCM_SITE_ID, A.ITEM_ID
                              ) IB
                            , SALES SA
                       WHERE  IB.DIVISION_ID(+) = IA.DIVISION_ID
                         AND  IB.SCM_SITE_ID(+) = IA.TO_SCM_SITE_ID
                         AND  IB.ITEM_ID(+)     = IA.ITEM_ID
                         AND  IA.TO_SCM_SITE_ID = SA.SCM_SITE_ID(+)
                         AND  (IA.FROM_SCM_SITE_ID IS NULL
                           OR  IA.FROM_SCM_SITE_ID IN (SELECT  XA.SCM_SITE_ID
                                                         FROM  SCM_MST_SITE XA
                                                        WHERE  NVL(XA.OPERATION_GROUP, '*') <> 'W'))
                         AND  IA.PLANT_ID <> V_WARRANTY_PLANT
                     ) V
                   , SALES M
                   , DINC DI
                   , SINC SI
                   , DIX  DX
                   , FINC FI
              WHERE  M.SCM_SITE_ID     = V.TO_SCM_SITE_ID
                AND  DI.SCM_SITE_ID(+) = V.TO_SCM_SITE_ID
                AND  DI.ITEM_ID(+)     = V.ITEM_ID
                AND  SI.SCM_SITE_ID(+) = V.TO_SCM_SITE_ID
                                         /* 운송중 원장 INCOTERMS 로 매칭되는 수요가 있는지 판정 */
                AND  DX.SCM_SITE_ID(+) = V.TO_SCM_SITE_ID
                AND  DX.ITEM_ID(+)     = V.ITEM_ID
                AND  DX.INC(+)         = V.FINAL_INCOTERMS
                AND  FI.SCM_SITE_ID(+) = V.TO_SCM_SITE_ID
                AND  FI.ITEM_ID(+)     = V.ITEM_ID
                /* 2026.12.02 AJS : 귀속 수요가 없어 보정하지 못한 공급도 '-' 로 적재 (기존 탈락 조건 제거)
                   — AS-IS 엔진도 보정 실패분을 '-' 로 남긴다 */
               --  2026.11.27 AJS (END)
                AND  V.DELIVERY_QTY > 0
              UNION ALL
             /* VMI 재고 — SCM_DNM_INTRANSIT_V 와 같은 로직을 직접 적재
                (STOCK × SCM_MST_VMI_INT_SLOC, ETA = CUTOFF+1 + VMI LT, PROJECT 는 수요 비중 분배.)
             */
             SELECT  '-'                                                          -- 2026.12.04 AJS : '-' 적재 후 3-1 에서 수요 PROJECT 귀속
                   , K.ITEM_ID
                   , K.TO_SITE || '~DAP'                                             -- VMI 는 'DAP' 고정 (AS-IS VMI 적재와 동일. 수요도 VMI 사이트는 'DAP')
                   , CASE WHEN K.ETA_D <= P_PLAN_START_YYYYMMDD THEN P_PLAN_START_YYYYMMDD ELSE K.ETA_D END
                   , K.QTY
                   , 1
                   , '-'
                   , 0                                                                   -- 2026.12.03 AJS : VMI 운송분도 도착분 — WH_IN 에 표기
                   , CAST(NULL AS VARCHAR2(40 CHAR))
               FROM  (SELECT  A.ITEM_ID
                            , B.SCM_SITE_ID AS TO_SITE
                            , TO_CHAR(TO_DATE(A.CUTOFF_DATE, 'YYYYMMDD') + 1 + NVL(L.LT_DAY, 0), 'YYYYMMDD') AS ETA_D
                            , SUM(NVL(A.SCM_QTY, 0)) AS QTY
                        FROM  SCM_DNM_STOCK A
                              INNER JOIN SCM_MST_VMI_INT_SLOC B
                                      ON B.DIVISION_ID = A.DIVISION_ID AND B.PLANT_ID = A.PLANT_ID
                                     AND B.STORAGE_ID = A.STORAGE_ID AND B.VALID_YN = 'Y'
                              INNER JOIN SALES M ON B.SCM_SITE_ID = M.SCM_SITE_ID
                              LEFT OUTER JOIN (SELECT  SI.DIVISION_ID
                                                     , SI.SCM_SITE_ID
                                                     , SI.ITEM_ID
                                                     , MAX(NVL(SI.SCP_VMI_LT, 0)) AS LT_DAY        -- VMI 전진검사 LT
                                                 FROM  SCM_MST_SITE_ITEM SI
                                                       INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL LK
                                                               ON LK.SEGMENT1 = SI.DIVISION_ID AND LK.SEGMENT2 = SI.SCM_SITE_ID
                                                              AND LK.LOOKUP_TYPE = 'VMI_LT_SITE' AND LK.VALID_YN = 'Y'
                                                WHERE  SI.VALID_YN = 'Y'
                                                GROUP BY SI.DIVISION_ID, SI.SCM_SITE_ID, SI.ITEM_ID
                                              ) L ON L.DIVISION_ID = A.DIVISION_ID AND L.SCM_SITE_ID = B.SCM_SITE_ID AND L.ITEM_ID = A.ITEM_ID
                       WHERE  A.CUTOFF_DATE = V_STK_CUT
                         AND  A.DIVISION_ID = P_DIVISION_ID
                         AND  A.PLANT_ID <> V_WARRANTY_PLANT                                   -- 함수 1회 조회값 (행별 호출 제거)
                       GROUP BY A.ITEM_ID, B.SCM_SITE_ID
                              , TO_CHAR(TO_DATE(A.CUTOFF_DATE, 'YYYYMMDD') + 1 + NVL(L.LT_DAY, 0), 'YYYYMMDD')
                      HAVING  SUM(NVL(A.SCM_QTY, 0)) > 0) K
              UNION ALL
             /* (4) 출하계획 도착분 - 원본 참고. INCOTERMS 는 출하계획 행의 값 (다르면 수요와 매칭 불가) */
             SELECT /*+ NO_PUSH_PRED(B) */    /* 출하계획 건수를 1행으로 과소추정해 BOD 집계 뷰(B)를
                                                 행마다 재평가하던 플랜 고정 - 결과는 바뀌지 않는다.
                                                 2026.12.08 AJS */
                     NVL(F.PROJECT_CODE, '-')                                     -- 2026.12.04 AJS : '-' 적재 후 3-1 에서 수요 PROJECT 귀속
                   , F.ITEM_ID
                   , F.TO_SITE || '~' || NVL(F.INCOTERMS, '-')
                   , TO_CHAR(TO_DATE(F.YYYYMMDD, 'YYYYMMDD') + NVL(B.LT, 0), 'YYYYMMDD')  -- 도착일 (출하일 + 운송 L/T)
                   , F.QTY
                   , 2                                                                   -- 공급 우선순위 2:출하계획
                   , F.FROM_SITE
                   , 0                                                                   -- 기초재고 아님
                   , F.INCOTERMS                                                         -- 출하계획 INCOTERMS
               FROM  SCP_ANL_SHIPMENT_PLAN_FG F
                     LEFT OUTER JOIN (SELECT  DIVISION_ID
                                           , BOD_ID
                                           , MAX(ADD_AFTER_LT_TOTAL) AS LT
                                        FROM  SCP_MST_BOD_N_V
                                       WHERE  BOD_VALID_YN = 'Y'
                                       GROUP BY DIVISION_ID, BOD_ID
                                     ) B ON B.DIVISION_ID = F.DIVISION_ID AND B.BOD_ID = F.BOD_ID
              WHERE  F.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                AND  F.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
                AND  F.PLAN_TYPE           = P_PLAN_TYPE
                AND  F.SEQ                 = P_SEQ
                AND  F.DIVISION_ID         = P_DIVISION_ID
                AND  F.MEASURE             = 'SHIP_PLAN_AMEND'
                AND  F.QTY > 0
            ) S
            LEFT OUTER JOIN CAX  CX ON CX.ITEM_ID = S.ITEM_ID AND CX.TO_SITE = S.TO_SITE
            LEFT OUTER JOIN CPRJ CP ON CP.ITEM_ID = S.ITEM_ID AND CP.TO_SITE = S.TO_SITE
                                   AND S.FROM_SITE = '-';

    /*-------------------------------------------------------------
      3-1. 공급 PROJECT 귀속 — PROJECT 미지정('-') 공급을 수요의 PROJECT 로 UPDATE
           AS-IS PR_SCP_OPT_ENG_INPUT_INCOMING_STOCK 의 프로젝트 UPDATE(MERGE 2건)와 같은 규칙 :
           같은 (품목 × 도착지~INCOTERMS) 수요의 MAX(PROJECT_CODE) 단일 귀속,
           매칭되는 수요가 없으면 '-' 잔존(입고·기말재고에만 표시, 페깅 제외).
           내부 TO_SITE 가 「사이트~INCOTERMS」 합성 축이므로 AS-IS 의 INCOTERMS 동등 조건까지
           TO_SITE 동등 하나로 충족된다. 안분(비율 분배)은 쓰지 않는다
    -------------------------------------------------------------*/
    UPDATE  GT_RTFS_SUP A
       SET  A.PROJECT_CODE = (SELECT  MAX(D.PROJECT_CODE)
                                FROM  GT_RTFS_DMD D
                               WHERE  D.TO_SITE = A.TO_SITE
                                 AND (D.ITEM_ID = A.ITEM_ID
                                      /* Demand Group 파트너 품목의 수요도 귀속 대상 —
                                         자기 수요가 없는 파트너 공급이 '-' 로 남으면 5항 그룹 보충이
                                         그 공급을 보지 못한다 (AS-IS 는 CONST_DEMAND_GROUP 룩업으로 동일 처리) */
                                      OR EXISTS (SELECT  1
                                                   FROM  GT_RTFS_GRP GA
                                                       , GT_RTFS_GRP GD
                                                  WHERE  GA.ITEM_ID      = A.ITEM_ID
                                                    AND  GD.ITEM_ID      = D.ITEM_ID
                                                    AND  GD.PROJECT_CODE = D.PROJECT_CODE
                                                    AND  GA.GROUP_ID     = GD.GROUP_ID
                                                    AND  GA.PROJECT_CODE = GD.PROJECT_CODE)))
     WHERE  (   A.PROJECT_CODE = '-'
             /* 2026.12.04 AJS : 수요축에 존재하지 않는 PROJECT 실값('/'·MES 번호 등)을 단 공급도
                미지정과 동일하게 귀속 — 미보정 시 그 공급은 페깅되지 못한다 (합성 매트릭스 M4 재현).
                수요축에 있는 실값은 그대로 유지된다 */
             OR NOT EXISTS (SELECT  1
                              FROM  GT_RTFS_DMD D0
                             WHERE  D0.PROJECT_CODE = A.PROJECT_CODE
                               AND  D0.ITEM_ID      = A.ITEM_ID
                               AND  D0.TO_SITE      = A.TO_SITE))
       AND  EXISTS (SELECT  1
                      FROM  GT_RTFS_DMD D
                     WHERE  D.TO_SITE = A.TO_SITE
                       AND (D.ITEM_ID = A.ITEM_ID
                            OR EXISTS (SELECT  1
                                         FROM  GT_RTFS_GRP GA
                                             , GT_RTFS_GRP GD
                                        WHERE  GA.ITEM_ID      = A.ITEM_ID
                                          AND  GD.ITEM_ID      = D.ITEM_ID
                                          AND  GD.PROJECT_CODE = D.PROJECT_CODE
                                          AND  GA.GROUP_ID     = GD.GROUP_ID
                                          AND  GA.PROJECT_CODE = GD.PROJECT_CODE)));

    /*-------------------------------------------------------------
      4. 일반 모델 RTF 계산 (버킷 = 충족 발생일)
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_RTF;
    INSERT INTO GT_RTFS_RTF
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, BKT, QTY
    )
    WITH NG AS (SELECT  U.PROJECT_CODE, U.ITEM_ID, U.TO_SITE
                  FROM  GT_RTFS_UNIVERSE U
                 WHERE  NOT EXISTS (SELECT 1 FROM GT_RTFS_GRP G
                                     WHERE G.PROJECT_CODE = U.PROJECT_CODE AND G.ITEM_ID = U.ITEM_ID)),
         /* Demand */
         DC AS (SELECT  D.PROJECT_CODE, D.ITEM_ID, D.TO_SITE, D.DUE_D, D.QTY
                      , SUM(D.QTY) OVER (PARTITION BY D.PROJECT_CODE, D.ITEM_ID, D.TO_SITE ORDER BY D.DUE_D ROWS UNBOUNDED PRECEDING)         AS T  -- 수요 누적수량 구간 끝
                      , SUM(D.QTY) OVER (PARTITION BY D.PROJECT_CODE, D.ITEM_ID, D.TO_SITE ORDER BY D.DUE_D ROWS UNBOUNDED PRECEDING) - D.QTY AS F  -- 수요 누적수량 구간 시작
                  FROM  GT_RTFS_DMD D
                        INNER JOIN NG ON NG.PROJECT_CODE = D.PROJECT_CODE AND NG.ITEM_ID = D.ITEM_ID AND NG.TO_SITE = D.TO_SITE),
         /* Supply */
         SC AS (SELECT  S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE, S.AVAIL_D, S.QTY
                      , SUM(S.QTY) OVER (PARTITION BY S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE ORDER BY S.AVAIL_D, S.SRC_PRIO, S.FROM_SITE ROWS UNBOUNDED PRECEDING)       AS T  -- 공급 누적수량 구간 끝
                      , SUM(S.QTY) OVER (PARTITION BY S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE ORDER BY S.AVAIL_D, S.SRC_PRIO, S.FROM_SITE ROWS UNBOUNDED PRECEDING) - S.QTY AS F  -- 공급 누적수량 구간 시작
                  FROM  GT_RTFS_SUP S
                        INNER JOIN NG ON NG.PROJECT_CODE = S.PROJECT_CODE AND NG.ITEM_ID = S.ITEM_ID AND NG.TO_SITE = S.TO_SITE)
    SELECT  D.PROJECT_CODE
          , D.ITEM_ID
          , D.TO_SITE
          , CASE WHEN D.DUE_D > S.AVAIL_D THEN D.DUE_D ELSE S.AVAIL_D END            -- RTF 버킷 = 충족 발생일 (납기/가용일 중 늦은 날)
          , SUM((CASE WHEN D.T < S.T THEN D.T ELSE S.T END) - (CASE WHEN D.F > S.F THEN D.F ELSE S.F END))  -- 배분수량 (수요/공급 누적구간 겹침)
      FROM  DC D
            INNER JOIN SC S ON (S.PROJECT_CODE = D.PROJECT_CODE AND S.ITEM_ID = D.ITEM_ID AND
                                S.TO_SITE = D.TO_SITE           AND S.F < D.T AND S.T > D.F)
     GROUP BY D.PROJECT_CODE, D.ITEM_ID, D.TO_SITE
            , CASE WHEN D.DUE_D > S.AVAIL_D THEN D.DUE_D ELSE S.AVAIL_D END;

    /*-------------------------------------------------------------
      5. Demand Group 모델 RTF 계산 — 일자별 처리
         (자기 모델 가용 우선, 부족분은 그룹 내 타 모델 가용으로 대응. RTF는 공급 모델에 집계)
         (소진 순서) 하루를 2패스로 처리하고 이월 기말재고도 원천별로 분리 보관한다 —
                ①재고 원천(이월 EOH + 당일 재고·운송중·SO RESERVE 도착, SRC_PRIO 1)
                ②출하계획 원천(이월 EOH2 + 당일 출하계획 도착, SRC_PRIO 2).
                그룹 내 타 품목의 재고는 「언제 도착했든」 출하계획 물량(이월 잔여 포함)보다
                먼저 사용된다. 2026.12.05 AJS
         (제약) 그룹 대응은 같은 TO_SITE·같은 INCOTERMS·같은 공급축(원산지) 안에서만 — 상태·제공·수신·교차기록 전부
                (PROJECT, GROUP_ID, 사이트~INCOTERMS 합성 TO_SITE) 단위로 칸막이되어
                다른 TO_SITE 또는 다른 INCOTERMS 로는 제공 불가
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_G_ST;
    INSERT INTO GT_RTFS_G_ST
    (
--      PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, EOH, UNMET, CUM_RTF  --  2026.12.05 AJS
        PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, EOH, EOH2, UNMET, CUM_RTF  --  2026.12.05 AJS
    )
    SELECT  U.PROJECT_CODE
          , G.GROUP_ID
          , U.TO_SITE
          , U.ITEM_ID
          --  2026.12.05 AJS (START)
--        , 0                                                                       -- 기말재고
          , 0                                                                       -- 기말재고(재고 원천)
          , 0                                                                       -- 기말재고(출하계획 원천)
          --  2026.12.05 AJS (END)
          , 0                                                                       -- 미충족 이월수량
          , 0                                                                       -- RTF 누적
      FROM  GT_RTFS_UNIVERSE U
            INNER JOIN GT_RTFS_GRP G ON (G.PROJECT_CODE = U.PROJECT_CODE AND G.ITEM_ID = U.ITEM_ID);

    DELETE FROM GT_RTFS_G_DAYS;
    INSERT INTO GT_RTFS_G_DAYS
    (
        DAY_VAL, RN
    )
    SELECT  DAY_VAL
          , ROW_NUMBER() OVER (ORDER BY DAY_VAL) AS RN                              -- 일자 처리 순번
      FROM  (
             SELECT  DISTINCT D.DUE_D AS DAY_VAL
               FROM  GT_RTFS_DMD D
                     INNER JOIN GT_RTFS_G_ST S ON (S.PROJECT_CODE = D.PROJECT_CODE AND S.ITEM_ID = D.ITEM_ID AND S.TO_SITE = D.TO_SITE)
              UNION
             SELECT  DISTINCT P.AVAIL_D
               FROM  GT_RTFS_SUP P
                     INNER JOIN GT_RTFS_G_ST S ON (S.PROJECT_CODE = P.PROJECT_CODE AND S.ITEM_ID = P.ITEM_ID AND S.TO_SITE = P.TO_SITE)
            ) X;

    /* 그룹 교차 이전 상세 누적용 (공급 Item ≠ 수요 Item 인 대응분만) */
    DELETE FROM GT_RTFS_G_TR;

    ----순차 가용 Pegging
    SELECT  NVL(MAX(RN), 0) INTO V_IMAX FROM GT_RTFS_G_DAYS;
    V_I := 1;
    WHILE V_I <= V_IMAX
    LOOP
        SELECT  MAX(DAY_VAL) INTO V_DAY FROM GT_RTFS_G_DAYS WHERE RN = V_I;

        --  2026.12.05 AJS (START)
        /* 티어 2패스 : 1=재고성(이월 EOH + 당일 SRC_PRIO 1 도착), 2=출하계획(당일 SRC_PRIO 2 도착).
           당일 수요는 패스1에만 합산하고, 패스1의 미충족이 UNMET 으로 패스2에 이월된다 */
        FOR V_TIER IN 1 .. 2
        LOOP

        --  2026.12.05 AJS (END)
        DELETE FROM GT_RTFS_GT;
        INSERT INTO GT_RTFS_GT
        (
            PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED
        )
        SELECT  ST.PROJECT_CODE
              , ST.GROUP_ID
              , ST.TO_SITE
              , ST.ITEM_ID
--            , ST.EOH +  --  2026.12.05 AJS
              , CASE WHEN V_TIER = 1 THEN ST.EOH ELSE ST.EOH2 END +  --  2026.12.05 AJS
                --  2026.11.27 AJS (START)
--              NVL((SELECT SUM(P.QTY) FROM GT_RTFS_SUP P WHERE P.PROJECT_CODE = ST.PROJECT_CODE AND P.ITEM_ID = ST.ITEM_ID
--                                                          AND P.TO_SITE = ST.TO_SITE AND P.AVAIL_D = V_DAY), 0) AS AVAIL  -- 당일 가용 = 전일 기말재고 + 당일 도착분
                NVL(SP.QTY, 0) AS AVAIL  -- 당일 가용 = 원천별 이월 기말재고 + 당일 해당 원천 도착분
                --  2026.11.27 AJS (END)
              , ST.UNMET +
                --  2026.11.27 AJS (START)
--              NVL((SELECT SUM(D.QTY) FROM GT_RTFS_DMD D WHERE D.PROJECT_CODE = ST.PROJECT_CODE AND D.ITEM_ID = ST.ITEM_ID
--                                                          AND D.TO_SITE = ST.TO_SITE AND D.DUE_D = V_DAY), 0)   AS NEED   -- 당일 소요 = 당일 수요 + 이월 미충족
--        FROM  GT_RTFS_G_ST ST;
--              NVL(SD.QTY, 0)   AS NEED   -- 당일 소요 = 당일 수요 + 이월 미충족  --  2026.12.05 AJS
                CASE WHEN V_TIER = 1 THEN NVL(SD.QTY, 0) ELSE 0 END   AS NEED   -- 당일 소요 = 당일 수요(패스1만) + 이월 미충족  --  2026.12.05 AJS
          FROM  GT_RTFS_G_ST ST
              , (SELECT  P.PROJECT_CODE
                       , P.ITEM_ID
                       , P.TO_SITE
                       , SUM(P.QTY) AS QTY
                   FROM  GT_RTFS_SUP P
                  --  2026.12.05 AJS (START)
--                WHERE  P.AVAIL_D = V_DAY
                  WHERE  P.AVAIL_D  = V_DAY
                    AND  P.SRC_PRIO = V_TIER                                       /* 패스별 도착 티어 */
                  --  2026.12.05 AJS (END)
                  GROUP BY P.PROJECT_CODE, P.ITEM_ID, P.TO_SITE
                ) SP
              , (SELECT  D.PROJECT_CODE
                       , D.ITEM_ID
                       , D.TO_SITE
                       , SUM(D.QTY) AS QTY
                   FROM  GT_RTFS_DMD D
                  WHERE  D.DUE_D = V_DAY
                  GROUP BY D.PROJECT_CODE, D.ITEM_ID, D.TO_SITE
                ) SD
         WHERE  SP.PROJECT_CODE(+) = ST.PROJECT_CODE
           AND  SP.ITEM_ID(+)      = ST.ITEM_ID
           AND  SP.TO_SITE(+)      = ST.TO_SITE
           AND  SD.PROJECT_CODE(+) = ST.PROJECT_CODE
           AND  SD.ITEM_ID(+)      = ST.ITEM_ID
           AND  SD.TO_SITE(+)      = ST.TO_SITE;
                --  2026.11.27 AJS (END)

        DELETE FROM GT_RTFS_GT2;
        INSERT INTO GT_RTFS_GT2
        (
            PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED, OWN_RTF
        )
        SELECT  G.PROJECT_CODE
              , G.GROUP_ID
              , G.TO_SITE
              , G.ITEM_ID
              , G.AVAIL
              , G.NEED
              , CASE WHEN G.NEED < G.AVAIL THEN G.NEED ELSE G.AVAIL END AS OWN_RTF  -- 자기 모델 가용으로 충족한 수량
          FROM  GT_RTFS_GT G;

        DELETE FROM GT_RTFS_GT3;
        INSERT INTO GT_RTFS_GT3
        (
            PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED, OWN_RTF, SURPLUS, CUM_SUR, SHORT_TOT, DONATED
        )
        SELECT  G.PROJECT_CODE
              , G.GROUP_ID
              , G.TO_SITE
              , G.ITEM_ID
              , G.AVAIL
              , G.NEED
              , G.OWN_RTF
              , G.SURPLUS
              , G.CUM_SUR
              , SH.SHORT_TOT
              , CASE WHEN G.CUM_SUR             <= SH.SHORT_TOT THEN G.SURPLUS
                     WHEN G.CUM_SUR - G.SURPLUS >= SH.SHORT_TOT THEN 0
                     ELSE SH.SHORT_TOT - (G.CUM_SUR - G.SURPLUS) END AS DONATED     -- 그룹 내 타 모델에 제공한 수량
          FROM  (SELECT  PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED, OWN_RTF
                       , AVAIL - OWN_RTF AS SURPLUS                                            -- 자기 충족 후 잉여
                       , SUM(AVAIL - OWN_RTF) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING) AS CUM_SUR  -- 잉여 누적 (그룹 내)
                   FROM  GT_RTFS_GT2
                ) G
                INNER JOIN (SELECT  PROJECT_CODE
                                 , GROUP_ID
                                 , TO_SITE
                                 , SUM(NEED - OWN_RTF) AS SHORT_TOT                            -- 그룹 부족수량 합계
                              FROM  GT_RTFS_GT2
                             GROUP BY PROJECT_CODE, GROUP_ID, TO_SITE
                           ) SH ON (SH.PROJECT_CODE = G.PROJECT_CODE AND SH.GROUP_ID = G.GROUP_ID AND SH.TO_SITE = G.TO_SITE);

        DELETE FROM GT_RTFS_GT4;
        INSERT INTO GT_RTFS_GT4
        (
            PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED, OWN_RTF, SURPLUS, CUM_SUR, SHORT_TOT, DONATED, SH_Q, CUM_SH, RECEIVED
        )
        SELECT  G.PROJECT_CODE
              , G.GROUP_ID
              , G.TO_SITE
              , G.ITEM_ID
              , G.AVAIL
              , G.NEED
              , G.OWN_RTF
              , G.SURPLUS
              , G.CUM_SUR
              , G.SHORT_TOT
              , G.DONATED
              , G.SH_Q
              , G.CUM_SH
              , CASE WHEN G.CUM_SH        <= DT.DON_TOT THEN G.SH_Q
                     WHEN G.CUM_SH - G.SH_Q >= DT.DON_TOT THEN 0
                     ELSE DT.DON_TOT - (G.CUM_SH - G.SH_Q)
                 END AS RECEIVED                                                    -- 그룹 내 타 모델로부터 받은 수량
          FROM  (SELECT  PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID, AVAIL, NEED, OWN_RTF, SURPLUS, CUM_SUR, SHORT_TOT, DONATED
                       , NEED - OWN_RTF AS SH_Q                                                -- 자기 부족수량
                       , SUM(NEED - OWN_RTF) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING) AS CUM_SH  -- 부족수량 누적 (그룹 내)
                   FROM  GT_RTFS_GT3
                ) G
                INNER JOIN (SELECT  PROJECT_CODE
                                 , GROUP_ID
                                 , TO_SITE
                                 , SUM(DONATED) AS DON_TOT                                     -- 그룹 제공수량 합계
                              FROM  GT_RTFS_GT3
                             GROUP BY PROJECT_CODE, GROUP_ID, TO_SITE
                           ) DT ON (DT.PROJECT_CODE = G.PROJECT_CODE AND DT.GROUP_ID = G.GROUP_ID AND DT.TO_SITE = G.TO_SITE);

        INSERT INTO GT_RTFS_RTF
        (
            PROJECT_CODE, ITEM_ID, TO_SITE, BKT, QTY
        )
        SELECT  T.PROJECT_CODE
              , T.ITEM_ID
              , T.TO_SITE
              , V_DAY
              , T.OWN_RTF + T.DONATED                                              -- RTF = 자기 충족 + 타 모델 제공분 (공급 모델 기준 집계)
          FROM  GT_RTFS_GT4 T
         WHERE  T.OWN_RTF + T.DONATED > 0;

        /* 교차 이전 상세: 제공/수신 수량을 ITEM_ID 순 누적 구간 겹침으로 공급-수요 Item 쌍 분해 */
        INSERT INTO GT_RTFS_G_TR
        (
            PROJECT_CODE, GROUP_ID, TO_SITE, YYYYMMDD, SUPPLY_ITEM_ID, DEMAND_ITEM_ID, QTY
        )
        SELECT  DN.PROJECT_CODE
              , DN.GROUP_ID
              , DN.TO_SITE
              , V_DAY
              , DN.ITEM_ID                                                         -- 공급 Item
              , RC.ITEM_ID                                                         -- 수요 Item
              , (CASE WHEN DN.T < RC.T THEN DN.T ELSE RC.T END)
              - (CASE WHEN DN.F > RC.F THEN DN.F ELSE RC.F END)                    -- 이전수량 (제공/수신 누적구간 겹침)
          FROM  (SELECT  PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID
                       , SUM(DONATED) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING)           AS T  -- 제공 누적 구간 끝
                       , SUM(DONATED) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING) - DONATED AS F  -- 제공 누적 구간 시작
                   FROM  GT_RTFS_GT4
                  WHERE  DONATED > 0
                ) DN
                INNER JOIN (SELECT  PROJECT_CODE, GROUP_ID, TO_SITE, ITEM_ID
                                 , SUM(RECEIVED) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING)            AS T  -- 수신 누적 구간 끝
                                 , SUM(RECEIVED) OVER (PARTITION BY PROJECT_CODE, GROUP_ID, TO_SITE ORDER BY ITEM_ID ROWS UNBOUNDED PRECEDING) - RECEIVED AS F  -- 수신 누적 구간 시작
                              FROM  GT_RTFS_GT4
                             WHERE  RECEIVED > 0
                           ) RC ON (RC.PROJECT_CODE = DN.PROJECT_CODE AND RC.GROUP_ID = DN.GROUP_ID AND RC.TO_SITE = DN.TO_SITE
                                    AND RC.F < DN.T AND RC.T > DN.F);

        --  2026.12.05 AJS (START)
--      /* 상태 갱신 : RTF 누적 / 미충족 이월 / 기말재고 */
--      UPDATE  GT_RTFS_G_ST ST
--         SET  (ST.CUM_RTF, ST.UNMET, ST.EOH) =
--              (SELECT  ST.CUM_RTF + T.OWN_RTF + T.DONATED
--                     , T.NEED     - T.OWN_RTF - T.RECEIVED
--                     , T.AVAIL    - T.OWN_RTF - T.DONATED
--                 FROM  GT_RTFS_GT4 T
--                WHERE  T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE)
--       WHERE  EXISTS (SELECT 1 FROM GT_RTFS_GT4 T
--                       WHERE T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE);
        /* 상태 갱신 : RTF 누적 / 미충족 이월 / 원천별 기말재고 (해당 패스의 원천만 갱신) */
        IF V_TIER = 1 THEN
            /* [E20261215-GSTMRG] 행마다 GT4 를 다시 읽던 상관 UPDATE 를 MERGE 1번 조인으로 바꿈(키, 식 같음) */
            MERGE INTO GT_RTFS_G_ST ST
            USING (SELECT  PROJECT_CODE, ITEM_ID, TO_SITE, OWN_RTF, DONATED, RECEIVED, NEED, AVAIL
                     FROM  GT_RTFS_GT4) T
               ON (T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE)
            WHEN MATCHED THEN UPDATE
               SET  ST.CUM_RTF = ST.CUM_RTF + T.OWN_RTF + T.DONATED
                 ,  ST.UNMET   = T.NEED     - T.OWN_RTF - T.RECEIVED
                 ,  ST.EOH     = T.AVAIL    - T.OWN_RTF - T.DONATED;
        ELSE
            /* [E20261215-GSTMRG] 행마다 GT4 를 다시 읽던 상관 UPDATE 를 MERGE 1번 조인으로 바꿈(키, 식 같음) */
            MERGE INTO GT_RTFS_G_ST ST
            USING (SELECT  PROJECT_CODE, ITEM_ID, TO_SITE, OWN_RTF, DONATED, RECEIVED, NEED, AVAIL
                     FROM  GT_RTFS_GT4) T
               ON (T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE)
            WHEN MATCHED THEN UPDATE
               SET  ST.CUM_RTF = ST.CUM_RTF + T.OWN_RTF + T.DONATED
                 ,  ST.UNMET   = T.NEED     - T.OWN_RTF - T.RECEIVED
                 ,  ST.EOH2    = T.AVAIL    - T.OWN_RTF - T.DONATED;
        END IF;

        END LOOP;   /* V_TIER */
        --  2026.12.05 AJS (END)

        V_I := V_I + 1;
    END LOOP;

    /*-------------------------------------------------------------
      6. Measure 산출 - 대상 조합 × 전체 기간 (0값 버킷 포함)
    -------------------------------------------------------------*/
    DELETE FROM GT_RTFS_MCOMBO;
    INSERT INTO GT_RTFS_MCOMBO
    (
        PROJECT_CODE, ITEM_ID, TO_SITE
    )
    SELECT  DISTINCT PROJECT_CODE
          , ITEM_ID
          , TO_SITE
      FROM  (SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
               FROM  GT_RTFS_DMD
              UNION
             SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
               FROM  GT_RTFS_RTF
              UNION
             /* 수요 없는 공급 조합도 measure 스파인 생성 대상 (WH_IN·기말재고 표시) */
             SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
               FROM  GT_RTFS_SUP
            ) X;

    DELETE FROM GT_RTFS_OUT;
    INSERT INTO GT_RTFS_OUT
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, BKT, RTF, BAL, EOH
    )
    WITH CAL (D, N) AS (SELECT  TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') AS D
                              , 1 AS N                                                           -- 일자 카운터 (재귀)
                          FROM  DUAL
                        UNION ALL
                        SELECT  D + 1
                              , N + 1
                          FROM  CAL WHERE N < V_HORIZON
                       ),
         SPINE AS (SELECT  C.PROJECT_CODE
                         , C.ITEM_ID
                         , C.TO_SITE
                         , TO_CHAR(K.D, 'YYYYMMDD') AS BKT                                    -- 일자 버킷
                     FROM  GT_RTFS_MCOMBO C CROSS JOIN CAL K
                  ),
         FX AS (SELECT  PROJECT_CODE
                      , ITEM_ID
                      , TO_SITE
                      , DUE_D
                      , SUM(QTY) AS Q
                  FROM  GT_RTFS_DMD
                 GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, DUE_D
               ),
         RX AS (SELECT  PROJECT_CODE
                      , ITEM_ID
                      , TO_SITE
                      , BKT
                      , SUM(QTY) AS Q
                  FROM  GT_RTFS_RTF
                 GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, BKT
               ),
         WX AS (SELECT  PROJECT_CODE
                      , ITEM_ID
                      , TO_SITE
                      , AVAIL_D
                      , SUM(QTY) AS Q
                  FROM  GT_RTFS_SUP
                 WHERE  IS_BOH = 0
                 GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, AVAIL_D
               ),
         BX AS (SELECT  PROJECT_CODE
                      , ITEM_ID
                      , TO_SITE
                      , SUM(QTY) AS Q
                  FROM  GT_RTFS_SUP
                 WHERE  IS_BOH = 1
                 GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE
               )
    SELECT  S.PROJECT_CODE
          , S.ITEM_ID
          , S.TO_SITE
          , S.BKT
          , NVL(R.Q, 0) AS RTF                                                      -- RTF
          , SUM(NVL(R.Q, 0) - NVL(F.Q, 0)) OVER (PARTITION BY S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE ORDER BY S.BKT ROWS UNBOUNDED PRECEDING) AS BAL  -- Balance = RTF 누적 - 수요 누적
          , NVL(B.Q, 0)
            + SUM(NVL(W.Q, 0)) OVER (PARTITION BY S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE ORDER BY S.BKT ROWS UNBOUNDED PRECEDING)
            - SUM(NVL(R.Q, 0)) OVER (PARTITION BY S.PROJECT_CODE, S.ITEM_ID, S.TO_SITE
              ORDER BY S.BKT ROWS UNBOUNDED PRECEDING) AS EOH                        -- 기말재고 = 기초재고 + 도착 누적 - RTF 누적
      FROM  SPINE S
            LEFT OUTER JOIN FX F ON F.PROJECT_CODE = S.PROJECT_CODE AND F.ITEM_ID = S.ITEM_ID AND F.TO_SITE = S.TO_SITE AND F.DUE_D = S.BKT
            LEFT OUTER JOIN RX R ON R.PROJECT_CODE = S.PROJECT_CODE AND R.ITEM_ID = S.ITEM_ID AND R.TO_SITE = S.TO_SITE AND R.BKT = S.BKT
            LEFT OUTER JOIN WX W ON W.PROJECT_CODE = S.PROJECT_CODE AND W.ITEM_ID = S.ITEM_ID AND W.TO_SITE = S.TO_SITE AND W.AVAIL_D = S.BKT
            LEFT OUTER JOIN BX B ON B.PROJECT_CODE = S.PROJECT_CODE AND B.ITEM_ID = S.ITEM_ID AND B.TO_SITE = S.TO_SITE;

    /* WH_IN : From site 별 생성. 출하계획 도착분은 해당 From site, 재고/운송중 도착분은 '-'. 0값 버킷 포함 */
    DELETE FROM GT_RTFS_WHIN;
    INSERT INTO GT_RTFS_WHIN
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, FROM_SITE, BKT, QTY
    )
    WITH CAL (D, N) AS (SELECT  TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') AS D
                              , 1 AS N                                                           -- 일자 카운터 (재귀)
                          FROM  DUAL
                        UNION ALL
                        SELECT  D + 1
                              , N + 1
                          FROM  CAL WHERE N < V_HORIZON
                       ),
         SRC AS (SELECT  PROJECT_CODE
                       , ITEM_ID
                       , TO_SITE
                       , FROM_SITE
                       , AVAIL_D
                       , SUM(QTY) AS Q
                   FROM  GT_RTFS_SUP
                  WHERE  IS_BOH = 0
                  GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, FROM_SITE, AVAIL_D
                ),
         FSU AS (SELECT  DISTINCT
                         C.PROJECT_CODE
                       , C.ITEM_ID
                       , C.TO_SITE
                       , S.FROM_SITE
                   FROM  GT_RTFS_MCOMBO C
                         INNER JOIN SRC S ON S.PROJECT_CODE = C.PROJECT_CODE AND S.ITEM_ID = C.ITEM_ID AND S.TO_SITE = C.TO_SITE
                )
    SELECT  F.PROJECT_CODE
          , F.ITEM_ID
          , F.TO_SITE
          , F.FROM_SITE
          , TO_CHAR(K.D, 'YYYYMMDD') AS BKT
          , NVL(S.Q, 0)              AS QTY                                          -- 도착수량 (없으면 0)
      FROM  FSU F
            CROSS JOIN CAL K
            LEFT OUTER JOIN SRC S ON S.PROJECT_CODE = F.PROJECT_CODE AND S.ITEM_ID = F.ITEM_ID AND S.TO_SITE = F.TO_SITE
                                 AND S.FROM_SITE = F.FROM_SITE AND S.AVAIL_D = TO_CHAR(K.D, 'YYYYMMDD');

    /* BIZ_TYPE / INCOTERMS 세팅 (VMI 사이트는 수요 기준, 그 외 출하계획 기준) */
    DELETE FROM GT_RTFS_ATTR;
    INSERT INTO GT_RTFS_ATTR
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, BIZ_TYPE, INCOTERMS
    )
    SELECT  C.PROJECT_CODE
          , C.ITEM_ID
          , C.TO_SITE
          , COALESCE(A.AMEND_BIZ, D.MKT_BIZ, '-') AS BIZ_TYPE                        -- BIZ_TYPE (출하계획 -> 수요 순)
          , SUBSTR(C.TO_SITE, INSTR(C.TO_SITE, '~') + 1, INSTR(C.TO_SITE, '^') - INSTR(C.TO_SITE, '~') - 1) AS INCOTERMS   -- INCOTERMS (합성 축에서 분해)
      FROM  GT_RTFS_MCOMBO C
            LEFT OUTER JOIN (SELECT  PROJECT_CODE
                                  , ITEM_ID
                                  , TO_SITE
                                  , MAX(MKT_BIZ) AS MKT_BIZ
                               FROM  GT_RTFS_DMD
                              GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE
                            ) D ON D.PROJECT_CODE = C.PROJECT_CODE AND D.ITEM_ID = C.ITEM_ID AND D.TO_SITE = C.TO_SITE
            LEFT OUTER JOIN (SELECT  F.PROJECT_CODE
                                  , F.ITEM_ID
                                  , F.TO_SITE || '~' || NVL(F.INCOTERMS, '-') AS TO_SITE   -- 합성 키 (공급 적재와 동일)
                                  , MAX(F.BIZ_TYPE) AS AMEND_BIZ
                               FROM  SCP_ANL_SHIPMENT_PLAN_FG F
                              WHERE  F.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                                AND  F.PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
                                AND  F.PLAN_TYPE           = P_PLAN_TYPE
                                AND  F.SEQ                 = P_SEQ
                                AND  F.DIVISION_ID         = P_DIVISION_ID
                                AND  F.MEASURE             = 'SHIP_PLAN_AMEND'
                              GROUP BY F.PROJECT_CODE, F.ITEM_ID, F.TO_SITE || '~' || NVL(F.INCOTERMS, '-')
                            ) A ON A.PROJECT_CODE = C.PROJECT_CODE AND A.ITEM_ID = C.ITEM_ID
                                 AND A.TO_SITE = SUBSTR(C.TO_SITE, 1, INSTR(C.TO_SITE, '^') - 1);   /* 공급축 무시 매칭 */

    /*-------------------------------------------------------------
      7. 기존 measure 삭제 후 재생성 (락 방지를 위해 분할 삭제)
    -------------------------------------------------------------*/
    /* [E20261215-FGDEL] 4000행씩 반복 삭제는 반복 사이 COMMIT 이 없어 잠금을 줄이지 못하고,
       반복마다 같은 색인 구간을 처음부터 다시 읽음. 같은 조건 1문장 삭제로 바꿈(삭제 행, 건수 같음) */
    DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
     WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
       AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
       AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
       AND  MEASURE IN ('ALLOCATION', 'BALANCE', 'WH_IN', 'WH_IN_BALANCE')
       AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
    N_DELETED := N_DELETED + SQL%ROWCOUNT;

    /* MKT_FCST 재생성 — 직전 버전 복제분(엔진 미수행 Initial)을 지정 수요 버전으로 대체 */
    IF V_GEN_FCST = 'Y' THEN
        /* [E20261215-FGDEL] 1문장 삭제 */
        DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
           AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
           AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
           AND  MEASURE = 'MKT_FCST'
           AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
        N_DEL_FCST := N_DEL_FCST + SQL%ROWCOUNT;

        INSERT INTO SCP_ANL_SHIPMENT_PLAN_FG
              ( DIVISION_ID,   PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ,       BIZ_TYPE
              , PROJECT_CODE,  ITEM_ID,             TO_SITE,   INCOTERMS, FROM_SITE, BOD_ID
              , MEASURE,       YYYYMMDD,            QTY,       ATTRIBUTE1
              , CREATED_BY,    CREATION_DATE,       LAST_UPDATED_BY,      LAST_UPDATE_DATE )
        WITH CAL (D, N) AS (SELECT  TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') AS D
                                  , 1 AS N                                                       -- 일자 카운터 (재귀)
                              FROM  DUAL
                            UNION ALL
                            SELECT  D + 1
                                  , N + 1
                              FROM  CAL WHERE N < V_HORIZON
                           ),
             DA AS (SELECT  PROJECT_CODE
                          , ITEM_ID
                          , TO_SITE
                          , MAX(MKT_BIZ) AS MKT_BIZ
                      FROM  GT_RTFS_DMD
                     GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE
                   ),
             FX AS (SELECT  PROJECT_CODE
                          , ITEM_ID
                          , TO_SITE
                          , DUE_D
                          , SUM(QTY) AS Q
                      FROM  GT_RTFS_DMD
                     GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, DUE_D
                   )
        SELECT  P_DIVISION_ID
              , P_PLAN_START_YYYYMMDD
              , P_PLAN_TYPE
              , P_SEQ
              , COALESCE(DA.MKT_BIZ, T.BIZ_TYPE, '-')                                -- BIZ_TYPE (수요 기준, 수요 없는 축은 공통 속성)
              , C.PROJECT_CODE
              , C.ITEM_ID
              , SUBSTR(C.TO_SITE, 1, INSTR(C.TO_SITE, '~') - 1)                      -- 합성 축 분해 : 사이트
              , SUBSTR(C.TO_SITE, INSTR(C.TO_SITE, '~') + 1, INSTR(C.TO_SITE, '^') - INSTR(C.TO_SITE, '~') - 1)   -- 합성 축 분해 : INCOTERMS
              , SUBSTR(C.TO_SITE, INSTR(C.TO_SITE, '^') + 1)                                  -- From site = 공급축(셀 생산지. 미지정 '-')
              , '-'
              , 'MKT_FCST'
              , TO_CHAR(K.D, 'YYYYMMDD')
              , NVL(F.Q, 0)
              , TO_CHAR(K.D, 'YYYYMMDD')                                             -- ATTRIBUTE1 = 납기 (SHIP_REQ 가 납기 축으로 참조)
              , V_USER
              , SYSDATE
              , V_USER
              , SYSDATE
          FROM  GT_RTFS_MCOMBO C
                CROSS JOIN CAL K
                LEFT OUTER JOIN DA             ON DA.PROJECT_CODE = C.PROJECT_CODE AND DA.ITEM_ID = C.ITEM_ID AND DA.TO_SITE = C.TO_SITE
                LEFT OUTER JOIN GT_RTFS_ATTR T ON T.PROJECT_CODE = C.PROJECT_CODE AND T.ITEM_ID = C.ITEM_ID AND T.TO_SITE = C.TO_SITE
                LEFT OUTER JOIN FX F           ON F.PROJECT_CODE = C.PROJECT_CODE AND F.ITEM_ID = C.ITEM_ID AND F.TO_SITE = C.TO_SITE
                                              AND F.DUE_D = TO_CHAR(K.D, 'YYYYMMDD')
          WHERE COALESCE(DA.MKT_BIZ, T.BIZ_TYPE, '-') <> '-'
        ;
    END IF;

    /* ALLOCATION / BALANCE / WH_IN_BALANCE : To site 기준 (From site 구분 없음) */
    INSERT INTO SCP_ANL_SHIPMENT_PLAN_FG
          ( DIVISION_ID,   PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ,       BIZ_TYPE
          , PROJECT_CODE,  ITEM_ID,             TO_SITE,   INCOTERMS, FROM_SITE, BOD_ID
          , MEASURE,       YYYYMMDD,            QTY
          , CREATED_BY,    CREATION_DATE,       LAST_UPDATED_BY,      LAST_UPDATE_DATE )
    SELECT  P_DIVISION_ID
          , P_PLAN_START_YYYYMMDD
          , P_PLAN_TYPE
          , P_SEQ
          , T.BIZ_TYPE
          , O.PROJECT_CODE
          , O.ITEM_ID
          , SUBSTR(O.TO_SITE, 1, INSTR(O.TO_SITE, '~') - 1)                        -- 합성 축 분해 : 사이트
          , SUBSTR(O.TO_SITE, INSTR(O.TO_SITE, '~') + 1, INSTR(O.TO_SITE, '^') - INSTR(O.TO_SITE, '~') - 1)     -- 합성 축 분해 : INCOTERMS
          , SUBSTR(O.TO_SITE, INSTR(O.TO_SITE, '^') + 1)                                    -- From site = 공급축(셀 생산지. 미지정 '-')
          , '-'
          , M.MNAME
          , O.BKT
          , CASE M.MNAME WHEN 'ALLOCATION' THEN O.RTF
                         WHEN 'BALANCE'    THEN O.BAL
                         ELSE CASE WHEN O.BAL < 0 THEN O.BAL ELSE 0 END + O.EOH    -- WH_IN_BALANCE = Balance(음수) + 기말재고
            END
          , V_USER
          , SYSDATE
          , V_USER
          , SYSDATE
      FROM  GT_RTFS_OUT O
            INNER JOIN GT_RTFS_ATTR T ON T.PROJECT_CODE = O.PROJECT_CODE AND T.ITEM_ID = O.ITEM_ID AND T.TO_SITE = O.TO_SITE
            CROSS JOIN (SELECT 'ALLOCATION' AS MNAME FROM DUAL
                        UNION ALL SELECT 'BALANCE' FROM DUAL
                        UNION ALL SELECT 'WH_IN_BALANCE' FROM DUAL) M;

    /* WH_IN (From site별) */
    INSERT INTO SCP_ANL_SHIPMENT_PLAN_FG
          ( DIVISION_ID,   PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ,       BIZ_TYPE
          , PROJECT_CODE,  ITEM_ID,             TO_SITE,   INCOTERMS, FROM_SITE, BOD_ID
          , MEASURE,       YYYYMMDD,            QTY
          , CREATED_BY,    CREATION_DATE,       LAST_UPDATED_BY,      LAST_UPDATE_DATE )
    SELECT  P_DIVISION_ID
          , P_PLAN_START_YYYYMMDD
          , P_PLAN_TYPE
          , P_SEQ
          , T.BIZ_TYPE
          , W.PROJECT_CODE
          , W.ITEM_ID
          , SUBSTR(W.TO_SITE, 1, INSTR(W.TO_SITE, '~') - 1)                        -- 합성 축 분해 : 사이트
          , SUBSTR(W.TO_SITE, INSTR(W.TO_SITE, '~') + 1, INSTR(W.TO_SITE, '^') - INSTR(W.TO_SITE, '~') - 1)     -- 합성 축 분해 : INCOTERMS
          , W.FROM_SITE
          , '-'
          , 'WH_IN'
          , W.BKT
          , W.QTY
          , V_USER
          , SYSDATE
          , V_USER
          , SYSDATE
      FROM  GT_RTFS_WHIN W
            INNER JOIN GT_RTFS_ATTR T ON T.PROJECT_CODE = W.PROJECT_CODE AND T.ITEM_ID = W.ITEM_ID AND T.TO_SITE = W.TO_SITE;

    /* Demand Group 교차 이전 상세 재생성 */
    /* [E20261215-FGDEL] 1문장 삭제 */
    DELETE  FROM SCP_ANL_RTF_SIM_TRANS
     WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
       AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
       AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
    N_DEL_TR := N_DEL_TR + SQL%ROWCOUNT;

    INSERT INTO SCP_ANL_RTF_SIM_TRANS
          ( DIVISION_ID,    PLAN_START_YYYYMMDD, PLAN_TYPE,       SEQ
          , PROJECT_CODE,   GROUP_ID,            TO_SITE,         INCOTERMS,       FROM_SITE,       YYYYMMDD
          , SUPPLY_ITEM_ID, DEMAND_ITEM_ID,      QTY
          , CREATED_BY,     CREATION_DATE,       LAST_UPDATED_BY, LAST_UPDATE_DATE )
    SELECT  P_DIVISION_ID
          , P_PLAN_START_YYYYMMDD
          , P_PLAN_TYPE
          , P_SEQ
          , G.PROJECT_CODE
          , G.GROUP_ID
          , SUBSTR(G.TO_SITE, 1, INSTR(G.TO_SITE, '~') - 1)                      -- 합성 축 분해 : 사이트
          , SUBSTR(G.TO_SITE, INSTR(G.TO_SITE, '~') + 1, INSTR(G.TO_SITE, '^') - INSTR(G.TO_SITE, '~') - 1)   -- 합성 축 분해 : INCOTERMS
          , SUBSTR(G.TO_SITE, INSTR(G.TO_SITE, '^') + 1)                                  -- From site = 공급축(셀 생산지. 미지정 '-')
          , G.YYYYMMDD
          , G.SUPPLY_ITEM_ID
          , G.DEMAND_ITEM_ID
          , SUM(G.QTY)                                                           -- 이전수량
          , V_USER
          , SYSDATE
          , V_USER
          , SYSDATE
      FROM  GT_RTFS_G_TR G
     WHERE  G.QTY > 0
     GROUP BY G.PROJECT_CODE, G.GROUP_ID, G.TO_SITE, G.YYYYMMDD, G.SUPPLY_ITEM_ID, G.DEMAND_ITEM_ID;

    /*-------------------------------------------------------------
      9. 결과 검증 (COMMIT 전 GTT 집계. 결과는 CHECK 로그로 남긴다)
    -------------------------------------------------------------*/
    SELECT NVL(SUM(QTY), 0) INTO V_SUM_RTF FROM GT_RTFS_RTF;
    SELECT NVL(SUM(QTY), 0) INTO V_SUM_DMD FROM GT_RTFS_DMD;
    SELECT NVL(SUM(QTY), 0) INTO V_SUM_SUP FROM GT_RTFS_SUP;
    SELECT COUNT(*)         INTO V_CNT_NEG FROM GT_RTFS_RTF WHERE QTY < 0;
    SELECT COUNT(*)         INTO V_CNT_OUT FROM GT_RTFS_OUT;
    SELECT COUNT(*)         INTO V_CNT_WHIN FROM GT_RTFS_WHIN;
    SELECT COUNT(*), NVL(SUM(QTY), 0) INTO V_CNT_TR, V_SUM_TR FROM GT_RTFS_G_TR WHERE QTY > 0;
    SELECT COUNT(*)         INTO V_CNT_MCOMBO FROM GT_RTFS_MCOMBO;

    SELECT  COUNT(*) INTO V_CNT_GRPCAP
      FROM  (SELECT  A.PROJECT_CODE, A.GROUP_ID, A.TO_SITE                       -- Demand Group 단위 RTF 합 > 수요 합 위반 건
               FROM  (SELECT  G.PROJECT_CODE
                            , G.GROUP_ID
                            , R.TO_SITE
                            , SUM(R.QTY) AS RQ
                        FROM  GT_RTFS_RTF R INNER JOIN GT_RTFS_GRP G ON G.PROJECT_CODE = R.PROJECT_CODE AND G.ITEM_ID = R.ITEM_ID
                       GROUP BY G.PROJECT_CODE, G.GROUP_ID, R.TO_SITE) A
                     INNER JOIN (SELECT  G.PROJECT_CODE
                                      , G.GROUP_ID
                                      , D.TO_SITE
                                      , SUM(D.QTY) AS DQ
                                   FROM  GT_RTFS_DMD D INNER JOIN GT_RTFS_GRP G ON G.PROJECT_CODE = D.PROJECT_CODE AND G.ITEM_ID = D.ITEM_ID
                                  GROUP BY G.PROJECT_CODE, G.GROUP_ID, D.TO_SITE) B
                             ON A.PROJECT_CODE = B.PROJECT_CODE AND A.GROUP_ID = B.GROUP_ID AND A.TO_SITE = B.TO_SITE
              WHERE  A.RQ > B.DQ + 0.01) X
    ;

    V_CHK_MSG := 'V1_rtf_le_demand='  || CASE WHEN V_SUM_RTF <= V_SUM_DMD + 0.01 THEN 'PASS' ELSE 'FAIL' END
              || ' / V2_rtf_le_supply=' || CASE WHEN V_SUM_RTF <= V_SUM_SUP + 0.01 THEN 'PASS' ELSE 'FAIL' END
              || ' / V3_no_neg_rtf='   || CASE WHEN V_CNT_NEG = 0 THEN 'PASS' ELSE 'FAIL' END
              || ' / V4_group_cap='    || CASE WHEN V_CNT_GRPCAP = 0 THEN 'PASS' ELSE 'FAIL' END
              || ' / V5_written=[deleted=' || N_DELETED || '/fcst_del=' || N_DEL_FCST
              || '/measure3=' || (V_CNT_OUT * 3) || '/whin=' || V_CNT_WHIN || ']'
              || ' / V6_trans=[deleted=' || N_DEL_TR || '/rows=' || V_CNT_TR || '/qty=' || V_SUM_TR || ']';

    V_LOG_TYPE    := 'CHECK';
    V_LOG_MESSAGE := SUBSTR(V_CHK_MSG, 1, 1000);
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

    /* 종료 LOG */
    V_EXEC_TIME   := LPAD(TO_CHAR(FLOOR((SYSDATE - V_START_TIME) * 1440)), 2, '0') || ':' ||
                     LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');
    N_LOG_COUNT   := N_DELETED;
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := 'deleted=' || N_DELETED || ', combos=' || V_CNT_MCOMBO || ' [' || V_EXEC_TIME || ']';
    V_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

    /* 정상경로 확정 (GTT 는 이 시점에 자동으로 비워진다) */
    COMMIT;

    /*-------------------------------------------------------------
      8. SHIP_REQ 재생성 (옵션) — 원장 확정 후 별도 트랜잭션으로 호출
    -------------------------------------------------------------*/ 
    IF V_GEN_SHIPREQ = 'Y' THEN
        PR_SCP_ANL_SHIP_REQ_GEN_FIXED(P_DIVISION_ID, P_PLAN_START_YYYYMMDD, P_PLAN_TYPE, P_SEQ,
                                      V_DMD_VER, V_STK_CUT, V_INT_DT, P_PROJECT_CODE, V_USER);
    END IF;

    -- ORIGIN_FR/TO_DIVISION_ID 채우기
    UPDATE SCP_ANL_SHIPMENT_PLAN_FG O
       SET ORIGIN_FROM_DIVISION_ID = (SELECT MIN(Y.DIVISION_ID) FROM SCM_MST_SITE Y  WHERE Y.SCM_SITE_ID = REPLACE(O.FROM_SITE, '-S', '') AND Y.VALID_YN = 'Y'  AND (V_DIVISION_GROUP = 'EE' OR Y.DIVISION_ID = P_DIVISION_ID))
         , ORIGIN_TO_DIVISION_ID   = (SELECT MIN(Y.DIVISION_ID) FROM SCM_MST_SITE Y  WHERE Y.SCM_SITE_ID = REPLACE(O.TO_SITE, '-S', '') AND Y.VALID_YN = 'Y'  AND (V_DIVISION_GROUP = 'EE' OR Y.DIVISION_ID = P_DIVISION_ID))
     WHERE DIVISION_ID         = P_DIVISION_ID
--       AND DIVISION_ID         <> 'EE'
       AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
       AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- [E20261215-ORGPRN] 파티션 프루닝
       AND PLAN_TYPE           = P_PLAN_TYPE
       AND SEQ                 = P_SEQ
       --AND (ORIGIN_FROM_DIVISION_ID IS NULL OR ORIGIN_TO_DIVISION_ID IS NULL)
     ;
    
EXCEPTION
    WHEN OTHERS THEN
        /* 오류가 나면 이 프로시저가 바꾼 내용을 되돌리고 로그만 남긴 뒤 종료한다
           (오류를 상위로 전파하지 않는다) */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            ROLLBACK;
        END IF;
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := SUBSTR('ERROR ' || SQLCODE || ': ' || SQLERRM || ' / ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 1000);
        V_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, V_EVENT_DATE);

        /* 오류를 상위로 전파하지 않는 대신 OUT 으로 호출자에게 알린다 */
        O_RESULT_CODE := 'F';
        O_ERR_MESSAGE := V_LOG_MESSAGE;
END;