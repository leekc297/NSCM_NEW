-- ZIOUI1 SCM_MGR.PR_SCP_ANL_SHIP_REQ_GEN_FIXED LAST_DDL 2026-12-14 13:49:24 조회 2026-12-15
PROCEDURE         PR_SCP_ANL_SHIP_REQ_GEN_FIXED
(
    P_DIVISION_ID          IN VARCHAR2
  , P_PLAN_START_YYYYMMDD  IN VARCHAR2 
  , P_PLAN_TYPE            IN VARCHAR2
  , P_SEQ                  IN NUMBER
  , P_DEMAND_VERSION_NO    IN VARCHAR2 DEFAULT NULL    /* 재고 프로젝트 안분 기준 수요 버전 (NULL = 최신 CUTOFF 자동) */
  , P_STOCK_CUTOFF         IN VARCHAR2 DEFAULT NULL    /* 재고 스냅샷 기준일 (NULL = 계획시작일 이하 최대 CUTOFF 자동) */
  , P_INTRANSIT_DATE       IN VARCHAR2 DEFAULT NULL    /* 운송중 스냅샷 기준일 (NULL = 계획시작일 이하 최대 RESULT_DATE 자동) */
  , P_PROJECT_CODE         IN VARCHAR2 DEFAULT NULL    /* NULL = 전체 demand 재생성 */
  , P_USER_ID              IN VARCHAR2 DEFAULT 'rtf_sim'
)
IS
/*
 * Program ID   : PR_SCP_ANL_SHIP_REQ_GEN_FIXED
 * Description  : SHIP_REQ measure 재생성 — 엔진 미수행 대비판 (기준정보 기반)
 *                PR_SCP_ANL_SHIP_REQ_GEN 과 계산 규칙은 같고, 수요/가용재고 원천을
 *                통합 Dataset 계열 대신 기준정보/실적으로 교체한다.
 *                  - 수요     = DM_PLN_NET_DEMAND(지정 버전, 납기 축 ATTRIBUTE1 · 계획시작일~GSCM 구간 상한)
 *                  - 가용재고 = SCM_DNM_STOCK(판매법인 재고 스냅샷, SCM_QTY)
 *                             + SCM_DNM_INTRANSIT_V(운송중, DELIVERY_QTY, RESULT_TYPE I·C) — 판매법인향 전량
 *                             + VMI 재고(STOCK×VMI_INT_SLOC 직접 적재 — 뷰의 'V' 갈래는 전면 스캔으로 느려 생략)
 *                  - 재고에는 PROJECT 구분이 없으므로 수요(DM_PLN_NET_DEMAND, 지정 버전)의
 *                    (품목×To Site) 프로젝트 비중으로 안분. 운송중은 자체 PROJECT 가 있으면 그대로,
 *                    없으면 같은 방식으로 안분
 *                  - 수요 차감/1순위 경로/역shift 규칙은 원본과 동일
 *                1. 수요(DM_PLN_NET_DEMAND)에서 가용재고를 차감. 차감은 재고 가용일과 관계없이
 *                   납기가 빠른 수요부터 순서대로 처리
 *                2. From site = 공급 우선순위(SCM_MST_SITE_ITEM_PRIORITY, VALID_YN='Y') 에서
 *                   수요의 (PROJECT×ITEM×To Site[SALES_SITE_ID]) 를 공급 가능한 PLANT_SITE_ID 중
 *                   PRIORITY 최우선(1이 최고) 공급지. 공급 가능지가 없으면 SHIP_REQ 미생성(0)
 *                3. L/T·BOD = 선정된 공급지 → To Site 의 BOD 경로
 *                   (SCP_MST_BOD_ITEM 우선순위 최소 → BOD → 수요 INCOTERMS 일치 경로 우선)
 *                4. 버킷 = 납기 - 운송 L/T. 계획시작일 이전으로 밀리는 수량은 첫 버킷에 합산
 *                5. Demand Group 무관하게 개별 모델 기준으로 생성
 *                ※ 공급지 PRIORITY 동일 시 PLANT_SITE_ID 순, 경로 우선순위 동일 시 BOD priority 순.
 *                ※ 경로/L/T 유효기간 판정은 수요 납기 기준 — 납기가 속한 기간의 L/T 를 쓴다.
 *                   납기에 유효한 경로가 없으면 그 납기의 수요는 SHIP_REQ 를 만들지 않는다(0).
 *                   (재고 차감 순서에는 포함하고 결과만 미생성 — 재고는 도착지에 이미 있어 경로와 무관)
 * Program History
 *===================================================================================================
 *   Date         In Charge   Description
 *===================================================================================================
 * 2026.09.28     JCH         Initial Release (PR_SCP_ANL_SHIP_REQ_GEN)
 * 2026.11.23     JCH         수요 납기 축 빈 값 방어 — ATTRIBUTE1 미적재(이관) 환경은 YYYYMMDD 로 대체
 * 2026.11.23     JCH         SHIP_REQ 삭제에 파티션 프루닝 조건 추가 (가상 컬럼 PLAN_START_YYYYMMDD_DATE),
 *                            Warranty 플랜트 룩업을 행별 함수 호출에서 변수 1회 조회로 교체
 * 2026.11.25     JCH         품목 마스터(SCP_MST_FINAL_ITEM) 미등록 품목의 수요 제외 —
 *                            수요 적재의 품목 마스터 조인을 외부조인에서 내부조인으로 변경
 *                            (AS-IS Initial 생성과 동일. RTF_SIMULATION_FIXED 와 같은 게이트)
 * 2026.11.26     JCH         ① 경로/L/T 유효기간 판정을 계획시작일에서 수요 납기 기준으로 변경 —
 *                            납기별(기간별) L/T 반영, 납기에 유효한 경로가 없으면 SHIP_REQ 미생성(0)
 *                            ② From site 를 공급 우선순위(SCM_MST_SITE_ITEM_PRIORITY) 최우선 공급지로
 *                            선정 — 공급 가능지가 없는 수요는 SHIP_REQ 미생성(0)
 *                            ③ 결과에 BOD_ID 기록 (선정 경로의 BOD)
 *                            ④ ORIGIN_FROM/TO_DIVISION_ID 를 다른 MEASURE 와 같은 기준으로 기록
 *                            (산출 분석기 PR_SCP_ANL_SHIPMENT_PLAN_FG 10항 산식)
 * 2026.11.26     JCH         (2차) 경로의 INCOTERMS 를 수요 INCOTERMS 와 일치 "필수"로 변경 —
 *                            일치 우선(불일치 폴백 허용)에서 일치 경로가 없으면 미생성으로 강화
 * 2026.11.26     JCH         INCOTERMS 를 계산 축에 추가 — INCOTERMS 가 다르면 차감·경로 매칭 불가
 *                            (RTF_SIMULATION_FIXED 의 "사이트~INCOTERMS" 합성 축과 동일 구성 :
 *                             수요·가용재고·경로를 합성 축으로 매칭 후 저장 시 분해.
 *                             VMI 사이트 수요는 'DAP' 고정·INCOTERMS 별 행 분리.
 *                             재고/운송중 가용의 귀속 INCOTERMS = 수요 대표값 → 사이트 대표값 → 'DAP')
 *                            ※ 본 판은 동시수정 사고 복구 병합본 — 납기 L/T·공급지 게이트 개선(위 ①~④·2차)
 *                               위에 INCOTERMS 축 수정을 재적용한 것
 * 2026.12.02     JCH         공급 가능지 선정에 미지정('-') 등록행 폴백 추가 — 공급 우선순위 원장의
 *                            프로젝트·판매사이트가 미지정인 사업부(40·82)는 3축 정확일치 조인에서
 *                            전건 탈락해 SHIP_REQ 가 하나도 생성되지 않던 결함 수정
 *                            (실값 정확일치 우선, 미지정 등록행은 차선. 둘 다 없으면 종전대로 미생성.
 *                             공급 가능지를 수요 조합 단위로 먼저 확정하므로
 *                             「최우선 공급지에 납기 유효 경로가 없으면 미생성」 사양은 그대로)
 * 2026.12.02     JCH         운송중 공급의 PROJECT 귀속 보정 — 법인간 이동('C')·PROJECT 미지정 물량이
 *                            실 프로젝트 수요와 매칭되지 않아 가용재고에서 빠지고 SHIP_REQ 가
 *                            과다 생성되던 결함 수정. PR_SCP_ANL_RTF_SIMULATION_FIXED 와 같은 규칙으로
 *                            수요 비중 안분(귀속 수요가 없으면 '-' 로 잔존)하여 netting 기준을 일치시킨다
 * 2026.12.02     JCH         공급 가능지 선정에 셀 생산지 우선 순위와 납기 축 추가 —
 *                            수요가 셀 생산지를 지정한 경우(40 사업부 조립) 그 생산지를 From site 로
 *                            우선 선정하고, 선정 단위를 수요 조합에서 납기별로 내린다.
 *                            같은 품목·도착지라도 납기 시기에 따라 셀 생산지가 바뀌면
 *                            그 시기의 SHIP_REQ 는 해당 생산지에서 나간다
 *                            (종전에는 조합 대표 공급지 하나로 전 구간이 묶여, 지정되지 않은
 *                             From site 로 생성되던 결함. 셀 생산지가 공급 우선순위 원장에
 *                             없으면 종전 순서(프로젝트 → 판매사이트 → PRIORITY)로 선정)
 * 2026.12.03     JCH         공급-수요 매칭 재설계 4건 (RTF_SIMULATION_FIXED 와 같은 규칙)
 *                            ① 재고·VMI 를 수요 조합이 없어도 '-' 로 적재 (내부조인 → 외부조인)
 * 2026.12.14   AJS           운송중이 셀 개수만큼 복제되어 가용이 배수로 잡히던 결함 수정 —
 *                            DIX 가 셀 단위이고 FINC 의 PARTITION 에도 셀이 들어가 있는데 운송중
 *                            조인에는 셀이 없어 1:N 이 됐다(셀 2개 조합에서 운송중 572,000 이
 *                            1,144,000 으로 차감). 조인 상대를 셀을 접은 집합으로 바꿔 1행을
 *                            보장한다 — 판정 결과는 12-08 검증 통과본과 같고 복제만 없어진다
 * 2026.12.12   AJS           가용의 셀축 결정을 RTF 와 같은 3분기로 교정 — 출발지가 이미
 *                            정해진 공급(운송중)까지 단일 귀속 셀로 덮어써, 다른 셀 생산지의
 *                            운송중이 수요가 있는 셀로 둔갑해 MKT_FCST 를 차감하던 결함 수정
 *                            (실측 : HQ06 운송중 41,600 이 NJ01 수요 차감에 사용)
 * 2026.12.08   AJS           RTF·페깅과 같은 두 요건 적용 — ①From site 미지정 가용의 셀 생산지
 *                            단일 귀속(납기 이른 수요 우선, 같은 납기면 수량 큰 수요의 셀)을
 *                            GT_SREQ_AVAIL.CELL_SITE 로 두고 netting 조인에 포함 — 수요만 셀별로
 *                            누적하고 가용은 셀 구분 없이 붙어 같은 재고가 셀마다 중복 차감되던
 *                            결함 수정(선행 DDL : GT_SREQ_AVAIL 에 CELL_SITE 칸 추가)
 *                            ②40 사업부 운송중 INCOTERMS 가 매칭 수요 없을 때 납기 가장 이른
 *                            수요의 INCOTERMS 로 대체. 40 외·비 Cell Biz 는 셀축이 '-' 라 동작 불변
 *                            ② 운송중 INCOTERMS 를 원장 실값(FINAL_INCOTERMS)으로
 *                            ③ 공용('-') 가용재고를 모자란 수요에 넘긴 뒤 '-' 행 제거(2-1 항) —
 *                               netting 이 PROJECT 완전 일치라 '-' 는 어떤 수요도 차감하지 못했다
 *                            ④ netting 의 가용재고 조인은 키별 집계로 읽어 수요 행 복제를 막는다
 * 2026.12.04     JCH         가용재고 PROJECT 체계를 안분(비율 분배)에서 AS-IS 귀속(UPDATE)으로 교체 —
 *                            안분 비율·공용 이전(종전 2-1) 제거. 모든 갈래는 PROJECT 미지정분을
 *                            '-' 로 적재하고, 2-1 에서 같은 (품목 × 도착지~INCOTERMS) 수요의
 *                            MAX(PROJECT_CODE) 로 UPDATE 귀속(AS-IS INCOMING_STOCK 프로젝트 MERGE 와
 *                            동일 규칙). 매칭 수요가 없으면 '-' 잔존. 법인간 이동('C')은 '-' 취급 유지.
 *                            VMI 는 AS-IS 대로 INCOTERMS 'DAP' 고정.
 *                            PR_SCP_ANL_RTF_SIMULATION_FIXED 3-1 과 같은 규칙(공급 기준 일치)
 * 2026.12.04     JCH         수요축 미존재 공급의 귀속 확대 2건 (매트릭스 M4·M6, RTF 와 동일) —
 *                            수요축에 없는 PROJECT 실값 귀속 · 운송중 INCOTERMS 수요축 폴백.
 *                            미보정 시 뒤 버킷 입고가 앞 버킷 MKT_FCST 를 netting 하지 못했다
 * 2026.12.04     JCH         SO RESERVE 재고(RESULT_TYPE 'B') 갈래 추가 — To Site 판매법인
 *                            기초재고로 가용재고에 합산 (AS-IS 1.2 · RTF 와 동일 규칙)
 * 2026.12.04     JCH         Demand Group netting 추가 — ①귀속(2-1)에 그룹 파트너 수요 경유
 *                            (RTF 3-1 과 동일 취지) ②그룹 내 가용재고 재배분(2-2) :
 *                            (PROJECT×GROUP×TO_SITE~INCOTERMS) 칸막이 안에서 자기 수요 우선,
 *                            잉여를 ITEM_ID 순 누적 구간 대응으로 부족 품목에 이전(± 조정 행).
 *                            미반영 시 그룹 파트너의 재고·운송중이 수요 품목 SHIP_REQ 를
 *                            줄이지 못해 과다 생성 (RTF 그룹 보충과 비대칭이던 결함)
 */
    V_PROGRAM_NAME   VARCHAR2(150 CHAR)  := 'PR_SCP_ANL_SHIP_REQ_GEN_FIXED';
    V_LOG_TYPE       VARCHAR2(30 CHAR);
    N_LOG_COUNT      NUMBER              := 0;
    V_LOG_MESSAGE    VARCHAR2(1000 CHAR);
    V_DESCRIPTION    VARCHAR2(500 CHAR);
    D_EVENT_DATE     DATE;
    N_DELETED        NUMBER              := 0;
    N_BATCH          NUMBER;
    N_INSERTED       NUMBER              := 0;

    /* 기준정보 스냅샷 축 (파라미터 미지정 시 자동 결정) */
    V_DMD_VER        VARCHAR2(100 CHAR);
    V_STK_CUT        VARCHAR2(8 CHAR);
    V_INT_DT         VARCHAR2(8 CHAR);

    /* 검증 결과 보관용 (ON COMMIT DELETE ROWS GTT 는 COMMIT 후 비므로 COMMIT 전에 계산) */
    V_R1             VARCHAR2(10 CHAR);
    V_R2             VARCHAR2(10 CHAR);
    N_NO_ROUTE       NUMBER              := 0;
    N_NO_ROUTE_QTY   NUMBER              := 0;           /* 미생성 수요 전체 (공급지 부재 + 유효 경로 부재) */
    N_NO_SUPPLY      NUMBER              := 0;
    N_NO_SUPPLY_QTY  NUMBER              := 0;           /* 그중 공급 가능지(SITE_ITEM_PRIORITY) 부재분 */
    V_WARRANTY_PLANT VARCHAR2(100 CHAR);                /* Warranty 플랜트 (1회 조회) */
    V_DIVISION_GROUP VARCHAR2(30 CHAR);                 /* 사업부 그룹 = SCM_MST_DIVISION.ATTRIBUTE3 (ORIGIN 산식 EE 판정) */

    /* GSCM 계획 구간 산출용 (SCM_MST_PLAN 주간 구간 + 사업부별 추가기간 룩업) */
    V_HZN_WEEKDAY    NUMBER;
    V_HZN_MONDAY     VARCHAR2(8 CHAR);
    V_HZN_SUNDAY     VARCHAR2(8 CHAR);
    V_HZN_END_DT     DATE;
    V_DMD_END        VARCHAR2(8 CHAR);
BEGIN

    /* Warranty 플랜트 룩업 — 행마다 함수 호출하지 않도록 1회만 조회 (결과 캐시 경합 회피) */
    V_WARRANTY_PLANT := FN_GET_LOOKUP_VALUE('SCM_DNM_INTRANSIT_V', 'WarrantyPlant');

    /* 수요 납기 상한 — GSCM(AS-IS PR_SCP_ENG_IN_PRE_PROC_PLAN_INFO) 구간 로직과 동일 :
       주간(SCM_MST_PLAN) HORIZON_END_DATE + 사업부별 ADD_DEMAND_PERIOD 룩업(주 단위, 기본 0주).
       주간 구간 미존재 시 기존값(계획시작일 + 365일) 폴백.
       ※ RTF_SIMULATION·PEGGING_DTL·SHIP_REQ_GEN·SHIPMENT_PLAN_FG _FIXED 공통 산식 — 달라지면 분해·정합이 어긋남 */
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

    /* 사업부 그룹 — ORIGIN_FROM/TO_DIVISION_ID 산식(분석기 10항)의 EE 판정용 */
    SELECT  MAX(ATTRIBUTE3)
      INTO  V_DIVISION_GROUP
      FROM  SCM_MST_DIVISION
     WHERE  DIVISION_ID = P_DIVISION_ID
       AND  VALID_YN    = 'Y';

    /* 0. 기준정보 결정 — 수요 버전 / 재고 CUTOFF / 운송중 RESULT_DATE */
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

    V_STK_CUT  := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD'); -- 지난주 일요일 YYYYMMDD
    V_INT_DT   := TO_CHAR(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD'); -- 지난주 일요일 YYYYMMDD
    
--    V_STK_CUT := P_STOCK_CUTOFF;
--    IF V_STK_CUT IS NULL THEN
----        SELECT  NVL(MAX(CASE WHEN CUTOFF_DATE <= P_PLAN_START_YYYYMMDD THEN CUTOFF_DATE END), MAX(CUTOFF_DATE))
--        SELECT  MAX(CUTOFF_DATE)
--          INTO  V_STK_CUT
--          FROM  SCM_DNM_STOCK
--         WHERE  DIVISION_ID = P_DIVISION_ID
--           AND  CUTOFF_DATE <= P_PLAN_START_YYYYMMDD
--         ;
--    END IF;
--
--    V_INT_DT := P_INTRANSIT_DATE;
--    IF V_INT_DT IS NULL THEN
----        SELECT  NVL(MAX(CASE WHEN RESULT_DATE <= P_PLAN_START_YYYYMMDD THEN RESULT_DATE END), MAX(RESULT_DATE))
--        SELECT  MAX(RESULT_DATE)
--          INTO  V_INT_DT
--          FROM  SCM_DNM_INTRANSIT_C
--         WHERE  DIVISION_ID = P_DIVISION_ID
--           AND  RESULT_DATE <= P_PLAN_START_YYYYMMDD
--         ;
--    END IF;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := '[' || P_DIVISION_ID || '/' || P_PLAN_START_YYYYMMDD || '/' || P_PLAN_TYPE || '/' || P_SEQ
                  || '/dmd=' || V_DMD_VER || '/stk=' || V_STK_CUT || '/int=' || V_INT_DT
                  || '/proj=' || COALESCE(P_PROJECT_CODE, 'ALL') || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    /* 1. 수요 — DM_PLN_NET_DEMAND (지정 버전. RTF_SIMULATION_FIXED 수요 적재와 같은 축)
          납기 축 = ATTRIBUTE1, 계획시작일 ~ GSCM 구간 상한(V_DMD_END)
          BIZ_TYPE 은 품목 마스터(SCP_MST_FINAL_ITEM_V)의 OPERATION_GROUP 을 따름 */
    DELETE FROM GT_SREQ_DMD;

    INSERT INTO GT_SREQ_DMD
    (
        PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , DUE_D
      , INCOTERMS
      , BIZ_TYPE
      , QTY
      , CELL_SITE
    )
    SELECT  NVL(D.PROJECT_CODE, '-')  AS PROJECT_CODE
          , D.ITEM_ID
            /* 내부 TO_SITE = "사이트~INCOTERMS" 합성 키 — INCOTERMS 가 다르면 차감·경로 매칭 불가 (RTF_SIMULATION_FIXED 와 동일 축) */
          , D.SCM_SITE_ID || '~' || CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                         ELSE NVL(D.INCOTERMS, '-') END AS TO_SITE
          , NVL(D.ATTRIBUTE1, D.YYYYMMDD) AS due_d                              /* 납기 축 (ATTRIBUTE1 미적재 환경은 YYYYMMDD 로 대체) */                                       /* 납기일자 (납기 축 = ATTRIBUTE1) */
          , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                 ELSE NVL(D.INCOTERMS, '-') END AS incoterms                         /* 유효 INCOTERMS (VMI 사이트 'DAP' 고정·INCOTERMS 별 행 분리) */
          , MAX(NVL(C.OPERATION_GROUP, '-')) AS biz_type                             /* BIZ_TYPE (품목 마스터 OPERATION_GROUP) */
          , SUM(D.QTY)                AS qty                                         /* 수요수량 */
            /* 셀 생산지 — 공급 가능지 선정의 최우선 기준. 40 사업부 조립 수요만 실값을 쓴다
               (PR_SCP_ANL_RTF_SIMULATION_FIXED 의 공급축과 같은 기준).
               같은 납기 안에 생산지가 둘 이상이면 대표값 하나로 모인다 */
--          , MAX(CASE WHEN P_DIVISION_ID = '40' AND NVL(C.OPERATION_GROUP, '-') = 'A'
--                     THEN NVL(D.CELL_PROD_SITE_ID, '-')
--                     ELSE '-' END)    AS cell_site
          , CASE WHEN P_DIVISION_ID = '40' AND NVL(C.OPERATION_GROUP, '-') = 'A'
                 THEN NVL(D.CELL_PROD_SITE_ID, '-')
                 ELSE '-' END    AS cell_site
      FROM  DM_PLN_NET_DEMAND D
            /* 품목 마스터(SCP_MST_FINAL_ITEM) 미등록 품목의 수요는 계획 대상에서 제외
               (AS-IS Initial 생성의 내부조인과 동일) */
            INNER JOIN (SELECT  ITEM_ID
                             , MAX(OPERATION_GROUP) AS OPERATION_GROUP
                          FROM  SCP_MST_FINAL_ITEM_V
                         WHERE ((V_DIVISION_GROUP <> 'EE' AND OPERATION_GROUP <> 'E') OR
                                (V_DIVISION_GROUP = 'EE' AND OPERATION_GROUP = 'E')     )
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
     GROUP BY NVL(D.PROJECT_CODE, '-'), D.ITEM_ID, D.SCM_SITE_ID, NVL(D.ATTRIBUTE1, D.YYYYMMDD)
            , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP' ELSE NVL(D.INCOTERMS, '-') END
            , CASE WHEN P_DIVISION_ID = '40' AND NVL(C.OPERATION_GROUP, '-') = 'A'
                   THEN NVL(D.CELL_PROD_SITE_ID, '-')
                   ELSE '-' END
    ;

    /* 2. 가용재고 집계 - 기준정보 기반 (판매법인 재고 스냅샷 + 운송중 도착예정 전량)
          PROJECT 는 안분(비율 분배)하지 않는다 — 미지정분은 '-' 로 적재하고
          2-1 에서 수요의 PROJECT 로 귀속(UPDATE)한다. AS-IS INCOMING_STOCK 과 같은 체계 */
    DELETE FROM GT_SREQ_AVAIL;

    INSERT INTO GT_SREQ_AVAIL
    (
        PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , AVAIL_QTY
      , CELL_SITE
    )
    WITH SALES AS (SELECT  DISTINCT SCM_SITE_ID
                     FROM  SCM_MST_SITE
                    WHERE  SITE_TYPE = 'SALES' AND VALID_YN = 'Y'),
         /* (사이트 × 품목 × 유효 INCOTERMS) 수요 집계 — DINC·SINC·FINC 의 공통 원천 */
         DIX   AS (SELECT  D.SCM_SITE_ID
                         , D.ITEM_ID
                         , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                ELSE NVL(D.INCOTERMS, '-') END AS INC
                         , MIN(NVL(D.ATTRIBUTE1, D.YYYYMMDD)) AS MIN_DUE
                         , SUM(D.QTY) AS DQTY
                         , NVL(CELL_PROD_SITE_ID, '-') AS CELL_PROD_SITE_ID
                     FROM  DM_PLN_NET_DEMAND D
                           LEFT OUTER JOIN (SELECT SCM_SITE_ID, MAX(VMI_YN) AS VMI
                                              FROM SCM_MST_SITE WHERE VALID_YN = 'Y'
                                             GROUP BY SCM_SITE_ID
                                           ) VM ON VM.SCM_SITE_ID = D.SCM_SITE_ID
                    WHERE  D.VERSION_NO  = V_DMD_VER
                      AND  D.DIVISION_ID = P_DIVISION_ID
                      AND  D.QTY         > 0
                    GROUP BY D.SCM_SITE_ID
                           , D.ITEM_ID
                           , CASE WHEN NVL(VM.VMI, 'N') = 'Y' THEN 'DAP'
                                  ELSE NVL(D.INCOTERMS, '-') END
                           , NVL(CELL_PROD_SITE_ID, '-')
                                  ),
         /* 재고/운송중 가용의 귀속 INCOTERMS — (사이트×품목) 수요 대표값 → 사이트 대표값 → 'DAP' */
         DINC  AS (SELECT  SCM_SITE_ID
                         , ITEM_ID
                         , MAX(INC) AS INC_ITEM
                     FROM  DIX
                    GROUP BY SCM_SITE_ID, ITEM_ID),
         SINC  AS (SELECT  SCM_SITE_ID
                         , MAX(INC_ITEM) AS INC_SITE
                     FROM  DINC
                    GROUP BY SCM_SITE_ID),
         /* 운송중 원장 INCOTERMS 로 매칭되는 수요가 있는지 판정하는 집합 — 셀을 접는다.
            DIX 는 셀 단위라 그대로 조인하면 셀 수만큼 복제된다. 2026.12.14 AJS */
         DIXJ  AS (SELECT  SCM_SITE_ID
                         , ITEM_ID
                         , INC
                     FROM  DIX
                    GROUP BY SCM_SITE_ID, ITEM_ID, INC),
         /* 40 사업부 운송중 INCOTERMS 대체값 — 납기가 가장 이른 수요의 INCOTERMS (RTF 와 동일) */
         FINC  AS (SELECT  SCM_SITE_ID
                         , ITEM_ID
                         , INC AS FIRST_INC
                     FROM  (SELECT  SCM_SITE_ID
                                  , ITEM_ID
                                  , CELL_PROD_SITE_ID
                                  , INC
                                    /* 2026.12.14 AJS : PARTITION 에 셀을 두면 (사이트 × 품목)
                                       당 셀 수만큼 행이 생겨 운송중 조인이 1:N 이 된다.
                                       셀을 빼 1행으로 되돌린다(판정 결과는 12-08 판과 동일) */
                                  , ROW_NUMBER() OVER (PARTITION BY SCM_SITE_ID, ITEM_ID
                                                           ORDER BY MIN_DUE
                                                                  , DQTY DESC
                                                                  , INC) AS RN
                              FROM  DIX)
                    WHERE  RN = 1),
         /* From site 미지정 가용의 셀 생산지 = 단일 귀속 (RTF 와 동일 규칙) — 쪼개지 않는다.
            납기가 이른 수요 우선, 같은 납기면 수량이 큰 수요의 셀, 동률은 셀 이름. 2026.12.08 AJS */
         CPRJ  AS (SELECT  ITEM_ID
                         , TO_SITE
                         , CELL_SITE
                     FROM  (SELECT  ITEM_ID
                                  , TO_SITE
                                  , CELL_SITE
                                  , ROW_NUMBER() OVER (PARTITION BY ITEM_ID, TO_SITE
                                                           ORDER BY MIN_DUE
                                                                  , DQTY DESC
                                                                  , CELL_SITE) AS RN
                              FROM  (SELECT  ITEM_ID
                                           , TO_SITE
                                           , CELL_SITE
                                           , MIN(DUE_D) AS MIN_DUE
                                           , SUM(QTY)   AS DQTY
                                       FROM  GT_SREQ_DMD
                                      WHERE  CELL_SITE <> '-'
                                      GROUP BY ITEM_ID, TO_SITE, CELL_SITE))
                    WHERE  RN = 1),
         /* 셀축을 쓰는 (품목 × 사이트~INCOTERMS) — 위 단일 귀속 집합이 곧 그 목록 */
         CAX   AS (SELECT  ITEM_ID
                         , TO_SITE
                     FROM  CPRJ)
    SELECT  U.PROJECT_CODE
          , U.ITEM_ID
          , U.TO_SITE
          , SUM(U.QTY) AS AVAIL_QTY                                                  /* 가용재고 합계 (재고 + 운송중) */
            /* 셀축 결정 (RTF_SIMULATION_FIXED 공급 적재와 같은 3분기. 2026.12.12 AJS)
               ① 셀축을 쓰지 않는 조합은 '-'  ② 출발지를 아는 공급(운송중)은 그 출발지
               ③ 출발지를 모르는 공급(재고·VMI·SO RESERVE)만 단일 귀속 셀 */
          , CASE WHEN CX.ITEM_ID   IS NULL THEN '-'
                 WHEN U.FROM_SITE  <> '-'  THEN U.FROM_SITE
                 ELSE NVL(CP.CELL_SITE, '-') END AS CELL_SITE
      FROM  (
             /* (1) 판매법인 재고 — PROJECT 없음 → '-' 적재 후 2-1 에서 수요 귀속 */
             SELECT  '-' AS PROJECT_CODE                                          -- 2026.12.04 JCH : AS-IS 와 동일하게 '-' 적재 후 UPDATE 귀속
                   , K.ITEM_ID
                   , K.TO_SITE || '~' || NVL(DI.INC_ITEM, NVL(SI.INC_SITE, 'DAP')) AS TO_SITE
                   , K.STK_QTY AS QTY
                   , '-' AS FROM_SITE                                             /* 재고는 출발지 없음 */
               FROM  (SELECT  S.ITEM_ID
                            , S.SCM_SITE_ID AS TO_SITE
                            , SUM(NVL(S.SCM_QTY, 0)) AS STK_QTY
                        FROM  SCM_DNM_STOCK S
                              INNER JOIN SALES M ON S.SCM_SITE_ID = M.SCM_SITE_ID
                       WHERE  S.CUTOFF_DATE = V_STK_CUT
                         AND  S.DIVISION_ID = P_DIVISION_ID
                         /* VMI 매핑 저장위치 재고는 VMI 로직에서 적재 */
                         AND  NOT EXISTS (SELECT 1 FROM SCM_MST_VMI_INT_SLOC VB
                                           WHERE VB.DIVISION_ID = S.DIVISION_ID AND VB.PLANT_ID = S.PLANT_ID
                                             AND VB.STORAGE_ID = S.STORAGE_ID AND VB.VALID_YN = 'Y')
                       GROUP BY S.ITEM_ID, S.SCM_SITE_ID
                      HAVING  SUM(NVL(S.SCM_QTY, 0)) > 0
                     ) K
                     LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = K.TO_SITE AND DI.ITEM_ID = K.ITEM_ID
                     LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = K.TO_SITE
             UNION ALL
             /* (1b) SO RESERVE 재고 — RESULT_TYPE 'B' 를 To Site 판매법인 기초재고로 처리
                (AS-IS INCOMING_STOCK 1.2 · RTF_SIMULATION_FIXED 와 동일 규칙. 2026.12.04 JCH) */
             SELECT  NVL(A.PROJECT_CODE, '-')
                   , A.ITEM_ID
                   , A.TO_SCM_SITE_ID || '~' || NVL(DI.INC_ITEM, NVL(SI.INC_SITE, 'DAP'))
                   , A.DELIVERY_QTY
                   , '-'                                                          /* SO RESERVE 는 To Site 보유재고 */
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
             /* (2) 운송중 — 법인간 이동('C')과 PROJECT 미지정 물량은 '-' 로 적재하고
                2-1 에서 수요의 PROJECT 로 귀속한다(AS-IS 운송중 적재 CASE 와 동일).
                ※ RESULT_TYPE 조건으로 VMI('V') 갈래를 생략한다 — 뷰는 속도 이슈로 사용 불가.
                VMI 재고는 아래 (4)에서 같은 로직으로 직접 적재
             */
             SELECT  CASE WHEN NVL(V.PROJECT_CODE, '-') = '-' OR V.RESULT_TYPE = 'C'
                          THEN '-' ELSE V.PROJECT_CODE END                        -- 2026.12.04 JCH
                   , V.ITEM_ID
                     /* 운송중 INCOTERMS = 원장 실값. 단 40 사업부에서 그 값으로 매칭되는 수요가
                        없으면 납기가 가장 이른 수요의 INCOTERMS 로 대체한다 (RTF 와 동일 규칙).
                        2026.12.08 AJS */
                   , V.TO_SCM_SITE_ID || '~' ||
                     CASE WHEN P_DIVISION_ID      = '40'
                           AND V.FINAL_INCOTERMS IS NOT NULL
                           AND DX.INC            IS NULL
                           AND FI.FIRST_INC      IS NOT NULL
                          THEN FI.FIRST_INC
                          ELSE COALESCE(V.FINAL_INCOTERMS, DI.INC_ITEM, SI.INC_SITE, 'DAP') END
                   , V.DELIVERY_QTY
                   , NVL(V.FROM_SCM_SITE_ID, '-')                                 /* 운송중 출발지 = 셀 생산지 */
               FROM  SCM_DNM_INTRANSIT_V V
                     INNER JOIN SALES M ON V.TO_SCM_SITE_ID = M.SCM_SITE_ID
                     LEFT OUTER JOIN DINC DI ON DI.SCM_SITE_ID = V.TO_SCM_SITE_ID AND DI.ITEM_ID = V.ITEM_ID
                     LEFT OUTER JOIN SINC SI ON SI.SCM_SITE_ID = V.TO_SCM_SITE_ID
                     LEFT OUTER JOIN DIXJ DX ON DX.SCM_SITE_ID = V.TO_SCM_SITE_ID AND DX.ITEM_ID = V.ITEM_ID
                                            AND DX.INC = V.FINAL_INCOTERMS
                     LEFT OUTER JOIN FINC FI ON FI.SCM_SITE_ID = V.TO_SCM_SITE_ID AND FI.ITEM_ID = V.ITEM_ID
              WHERE  V.RESULT_DATE  = V_INT_DT
                AND  V.RESULT_TYPE  IN ('I', 'C')
                AND  V.DIVISION_ID  = P_DIVISION_ID
                AND  V.DELIVERY_QTY > 0
             UNION ALL
             /* (4) VMI 재고 — SCM_DNM_INTRANSIT_V 'V' 갈래와 같은 로직을 직접 적재
                (STOCK × SCM_MST_VMI_INT_SLOC. 가용 총량만 쓰므로 ETA 가산은 불요, PROJECT 는 수요 비중 안분) */
             SELECT  '-'                                                         -- 2026.12.04 JCH : '-' 적재 후 2-1 에서 수요 PROJECT 귀속
                   , K.ITEM_ID
                   , K.TO_SITE || '~DAP'                                            -- VMI 는 'DAP' 고정 (AS-IS VMI 적재와 동일)
                   , K.QTY
                   , '-'                                                          /* VMI 는 출발지 없음 */
               FROM  (SELECT  A.ITEM_ID
                            , B.SCM_SITE_ID AS TO_SITE
                            , SUM(NVL(A.SCM_QTY, 0)) AS QTY
                        FROM  SCM_DNM_STOCK A
                              INNER JOIN SCM_MST_VMI_INT_SLOC B
                                      ON B.DIVISION_ID = A.DIVISION_ID AND B.PLANT_ID = A.PLANT_ID
                                     AND B.STORAGE_ID = A.STORAGE_ID AND B.VALID_YN = 'Y'
                              INNER JOIN SALES M ON B.SCM_SITE_ID = M.SCM_SITE_ID
                       WHERE  A.CUTOFF_DATE = V_STK_CUT
                         AND  A.DIVISION_ID = P_DIVISION_ID
                         AND  A.PLANT_ID <> V_WARRANTY_PLANT                             /* 함수 1회 조회값 (행별 호출 제거) */
                       GROUP BY A.ITEM_ID, B.SCM_SITE_ID
                      HAVING  SUM(NVL(A.SCM_QTY, 0)) > 0) K
            ) U
            LEFT OUTER JOIN CAX  CX ON CX.ITEM_ID = U.ITEM_ID AND CX.TO_SITE = U.TO_SITE
            LEFT OUTER JOIN CPRJ CP ON CP.ITEM_ID = U.ITEM_ID AND CP.TO_SITE = U.TO_SITE
     GROUP BY U.PROJECT_CODE
            , U.ITEM_ID
            , U.TO_SITE
            , CASE WHEN CX.ITEM_ID   IS NULL THEN '-'
                   WHEN U.FROM_SITE  <> '-'  THEN U.FROM_SITE
                   ELSE NVL(CP.CELL_SITE, '-') END;

    /*-------------------------------------------------------------
      2-1. 가용재고 PROJECT 귀속 — PROJECT 미지정('-') 가용재고를 수요의 PROJECT 로 UPDATE
           AS-IS PR_SCP_OPT_ENG_INPUT_INCOMING_STOCK 의 프로젝트 UPDATE(MERGE 2건)와 같은 규칙 :
           같은 (품목 × 도착지~INCOTERMS) 수요의 MAX(PROJECT_CODE) 단일 귀속,
           매칭되는 수요가 없으면 '-' 잔존(차감에 쓰이지 않음). 안분(비율 분배)은 쓰지 않는다.
           PR_SCP_ANL_RTF_SIMULATION_FIXED 3-1 과 같은 규칙 — 두 객체의 공급 기준 일치
    -------------------------------------------------------------*/
    UPDATE  GT_SREQ_AVAIL A
       SET  A.PROJECT_CODE = (SELECT  MAX(D.PROJECT_CODE)
                                FROM  GT_SREQ_DMD D
                               WHERE  D.TO_SITE = A.TO_SITE
                                 AND (D.ITEM_ID = A.ITEM_ID
                                      OR EXISTS (SELECT 1
                                      FROM SCP_MST_ITEM_GROUP_DETAIL GA
                                         , SCP_MST_ITEM_GROUP_DETAIL GD
                                         , SCP_MST_ITEM_GROUP        G
                                     WHERE GA.DIVISION_ID  = P_DIVISION_ID
                                       AND GD.DIVISION_ID  = P_DIVISION_ID
                                       AND G.DIVISION_ID   = P_DIVISION_ID
                                       AND GA.ITEM_ID      = A.ITEM_ID
                                       AND GD.ITEM_ID      = D.ITEM_ID
                                       AND GA.GROUP_ID     = G.GROUP_ID
                                       AND GD.GROUP_ID     = G.GROUP_ID
                                       AND GA.PROJECT_CODE = GD.PROJECT_CODE
                                       AND GD.PROJECT_CODE = D.PROJECT_CODE
                                       AND GA.VALID_YN     = 'Y'
                                       AND GD.VALID_YN     = 'Y'
                                       AND G.VALID_YN      = 'Y')))
     WHERE  (   A.PROJECT_CODE = '-')
             /* 2026.12.04 JCH : 수요축에 없는 PROJECT 실값을 단 가용재고도 귀속 (매트릭스 M4) */
--             OR NOT EXISTS (SELECT  1
--                              FROM  GT_SREQ_DMD D0
--                             WHERE  D0.PROJECT_CODE = A.PROJECT_CODE
--                               AND  D0.ITEM_ID      = A.ITEM_ID
--                               AND  D0.TO_SITE      = A.TO_SITE))
       AND  EXISTS (SELECT  1
                      FROM  GT_SREQ_DMD D
                     WHERE  D.TO_SITE = A.TO_SITE
                       AND (D.ITEM_ID = A.ITEM_ID
                            OR EXISTS (SELECT 1
                                      FROM SCP_MST_ITEM_GROUP_DETAIL GA
                                         , SCP_MST_ITEM_GROUP_DETAIL GD
                                         , SCP_MST_ITEM_GROUP        G
                                     WHERE GA.DIVISION_ID  = P_DIVISION_ID
                                       AND GD.DIVISION_ID  = P_DIVISION_ID
                                       AND G.DIVISION_ID   = P_DIVISION_ID
                                       AND GA.ITEM_ID      = A.ITEM_ID
                                       AND GD.ITEM_ID      = D.ITEM_ID
                                       AND GA.GROUP_ID     = G.GROUP_ID
                                       AND GD.GROUP_ID     = G.GROUP_ID
                                       AND GA.PROJECT_CODE = GD.PROJECT_CODE
                                       AND GD.PROJECT_CODE = D.PROJECT_CODE
                                       AND GA.VALID_YN     = 'Y'
                                       AND GD.VALID_YN     = 'Y'
                                       AND G.VALID_YN      = 'Y')));

    /*-------------------------------------------------------------
      2-2. Demand Group 내 가용재고 재배분 — 그룹 netting (2026.12.04 JCH)
           RTF 5항과 같은 칸막이 (PROJECT × GROUP_ID × TO_SITE~INCOTERMS) 안에서,
           각 품목은 자기 가용재고를 먼저 쓰고(잉여 = 가용 - 자기수요), 잉여를
           ITEM_ID 순 누적 구간 대응으로 부족 품목에 이전한다 (RTF 그룹 제공·수신과 동일 산식).
           이전은 ± 조정 행 INSERT 로 기록 — netting(3항)의 가용재고 조인이 키별 SUM 이라
           합산 결과가 곧 재배분 후 가용재고가 된다. 그룹 총량은 보존된다.
           미반영 시 그룹 파트너 품목의 재고·운송중이 수요 품목의 SHIP_REQ 를 줄이지 못해
           SHIP_REQ 가 과다 생성된다 (RTF 는 그룹 보충으로 RTF 를 주는데 netting 만 빠짐)
    -------------------------------------------------------------*/
    INSERT INTO GT_SREQ_AVAIL
    (
        PROJECT_CODE, ITEM_ID, TO_SITE, AVAIL_QTY, CELL_SITE
    )
    WITH CPRJ AS (SELECT  ITEM_ID
                        , TO_SITE
                        , CELL_SITE
                    FROM  (SELECT  ITEM_ID
                                 , TO_SITE
                                 , CELL_SITE
                                 , ROW_NUMBER() OVER (PARTITION BY ITEM_ID, TO_SITE
                                                                 --, CELL_SITE ----수정
                                                          ORDER BY MIN_DUE
                                                                 , DQTY DESC
                                                                 , CELL_SITE) AS RN
                             FROM  (SELECT  ITEM_ID
                                          , TO_SITE
                                          , CELL_SITE
                                          , MIN(DUE_D) AS MIN_DUE
                                          , SUM(QTY)   AS DQTY
                                      FROM  GT_SREQ_DMD
                                     WHERE  CELL_SITE <> '-'
                                     GROUP BY ITEM_ID, TO_SITE, CELL_SITE))
                   WHERE  RN = 1),
         GRP  AS (SELECT  DT.PROJECT_CODE
                       , DT.ITEM_ID
                       , DT.GROUP_ID
                   FROM  (SELECT  D.PROJECT_CODE
                                , D.ITEM_ID
                                , D.GROUP_ID
                                , COUNT(*) OVER (PARTITION BY D.PROJECT_CODE, D.GROUP_ID) AS CNT
                            FROM  SCP_MST_ITEM_GROUP_DETAIL D
                           WHERE  D.DIVISION_ID = P_DIVISION_ID
                             AND  D.VALID_YN    = 'Y'
                             AND  EXISTS (SELECT 1 FROM SCP_MST_ITEM_GROUP G
                                           WHERE G.DIVISION_ID = D.DIVISION_ID
                                             AND G.GROUP_ID    = D.GROUP_ID
                                             AND G.VALID_YN    = 'Y')) DT
                  WHERE  DT.CNT > 1),
         AX  AS (SELECT  X.PROJECT_CODE
                       , X.ITEM_ID
                       , X.TO_SITE
--                       , X.CELL_SITE
                       , G.GROUP_ID
                       , SUM(X.AQ) AS AQ                                             /* 품목 가용재고 */
                       , SUM(X.DQ) AS DQ                                             /* 품목 수요 */
                   FROM  (SELECT  PROJECT_CODE, ITEM_ID, TO_SITE, SUM(AVAIL_QTY) AS AQ, 0 AS DQ 
--                               , CELL_SITE --수정
                            FROM  GT_SREQ_AVAIL
                           GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE
--                                  , CELL_SITE --수정
                          UNION ALL
                          SELECT  PROJECT_CODE, ITEM_ID, TO_SITE, 0, SUM(QTY)
--                               , CELL_SITE --수정
                            FROM  GT_SREQ_DMD
                           GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE
--                                  , CELL_SITE
                           ) X
                         INNER JOIN GRP G ON G.PROJECT_CODE = X.PROJECT_CODE AND G.ITEM_ID = X.ITEM_ID
                  GROUP BY X.PROJECT_CODE, X.ITEM_ID, X.TO_SITE, G.GROUP_ID
--                        , X.CELL_SITE --수정
                  ),
         RB  AS (SELECT  A.PROJECT_CODE
                       , A.ITEM_ID
                       , A.TO_SITE
                         /* 수신(부족 품목) : 부족 누적 구간 ∩ [0, 그룹 이전가능량) */
                       , GREATEST(0, LEAST(A.CUM_SH, A.POOL) - (A.CUM_SH - A.SH))    AS RECV
                         /* 제공(잉여 품목) : 잉여 누적 구간 ∩ [0, 그룹 이전가능량) */
                       , GREATEST(0, LEAST(A.CUM_SP, A.POOL) - (A.CUM_SP - A.SP))    AS DONA
                   FROM  (SELECT  AX.PROJECT_CODE
                                , AX.ITEM_ID
                                , AX.TO_SITE
                                , GREATEST(AX.DQ - AX.AQ, 0) AS SH                   /* 부족 */
                                , GREATEST(AX.AQ - AX.DQ, 0) AS SP                   /* 잉여 */
                                , SUM(GREATEST(AX.DQ - AX.AQ, 0)) OVER (PARTITION BY AX.PROJECT_CODE, AX.GROUP_ID, AX.TO_SITE
                                       ORDER BY AX.ITEM_ID ROWS UNBOUNDED PRECEDING) AS CUM_SH
                                , SUM(GREATEST(AX.AQ - AX.DQ, 0)) OVER (PARTITION BY AX.PROJECT_CODE, AX.GROUP_ID, AX.TO_SITE
                                       ORDER BY AX.ITEM_ID ROWS UNBOUNDED PRECEDING) AS CUM_SP
                                , LEAST(SUM(GREATEST(AX.DQ - AX.AQ, 0)) OVER (PARTITION BY AX.PROJECT_CODE, AX.GROUP_ID, AX.TO_SITE)
                                      , SUM(GREATEST(AX.AQ - AX.DQ, 0)) OVER (PARTITION BY AX.PROJECT_CODE, AX.GROUP_ID, AX.TO_SITE)) AS POOL
                            FROM  AX) A
                  WHERE  A.SH > 0 OR A.SP > 0)
    SELECT  RB.PROJECT_CODE
          , RB.ITEM_ID
          , RB.TO_SITE
          , RB.RECV - RB.DONA                                                        /* ± 조정 (그룹 총량 보존) */
          , NVL(CP.CELL_SITE, '-')                                                   /* 2026.12.08 AJS : 1차 가용과 같은 셀축 */
      FROM  RB
            LEFT OUTER JOIN CPRJ CP ON CP.ITEM_ID = RB.ITEM_ID AND CP.TO_SITE = RB.TO_SITE
     WHERE  RB.RECV - RB.DONA <> 0;

    /* 3. netting — 조합별 가용 총량을 납기 FIFO 누적 차감 */
    DELETE FROM GT_SREQ_NET;

    INSERT INTO GT_SREQ_NET
    (
        PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , DUE_D
      , INCOTERMS
      , BIZ_TYPE
      , QTY
      , CUM
      , AVAIL_QTY
      , REQ_QTY 
      , CELL_PROD_SITE
    )
    SELECT  d.PROJECT_CODE
          , d.ITEM_ID
          , d.TO_SITE
          , d.DUE_D
          , d.INCOTERMS
          , d.BIZ_TYPE
          , d.QTY
          , d.CUM
          , COALESCE(a.avail_qty, 0) AS avail_qty
          , CASE WHEN d.CUM         <= COALESCE(a.avail_qty, 0) THEN 0
                 WHEN d.CUM - d.QTY >= COALESCE(a.avail_qty, 0) THEN d.QTY
                 ELSE d.CUM - COALESCE(a.avail_qty, 0)
            END AS req_qty          /* 출하 필요수량 (가용재고 차감 후 잔여) */
          , d.CELL_PROD_SITE 
      FROM  (SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
                   , DUE_D
                   , INCOTERMS
                   , BIZ_TYPE
                   , QTY
                   , SUM(QTY) OVER (PARTITION BY PROJECT_CODE, ITEM_ID, TO_SITE
                                               , CASE WHEN P_DIVISION_ID = '40' AND BIZ_TYPE = 'A' THEN CELL_SITE ELSE '-' END
                                        ORDER BY DUE_D ROWS UNBOUNDED PRECEDING) AS CUM                /* 수요 누적 (납기 순) */
                   , CASE WHEN P_DIVISION_ID = '40' AND BIZ_TYPE = 'A' THEN CELL_SITE 
                          ELSE '-' END AS CELL_PROD_SITE
               FROM  GT_SREQ_DMD) d
            /* 공용 배분으로 같은 키가 여러 행이 될 수 있어 집계해서 읽는다 (수요 행 복제 방지) */
            LEFT OUTER JOIN (SELECT  PROJECT_CODE
                                   , ITEM_ID
                                   , TO_SITE
                                   , CELL_SITE
                                   , SUM(AVAIL_QTY) AS AVAIL_QTY
                               FROM  GT_SREQ_AVAIL
                              GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE, CELL_SITE
                            ) a ON a.PROJECT_CODE = d.PROJECT_CODE AND a.ITEM_ID = d.ITEM_ID
                               AND a.TO_SITE = d.TO_SITE
                               AND a.CELL_SITE = d.CELL_PROD_SITE;

    /* 4. 공급지 선정 + 납기별 경로/L/T
          ① From site = 공급 우선순위(SCM_MST_SITE_ITEM_PRIORITY, VALID_YN='Y') 에서 수요의
             (PROJECT×ITEM×To Site) 를 공급 가능한 PLANT_SITE_ID 중 PRIORITY 최우선(1이 최고).
             공급 가능지가 없는 수요는 적재하지 않는다 (SHIP_REQ 미생성)
          ② L/T·BOD = 선정 공급지 → To Site 의 BOD 경로 (BOD_ITEM 우선순위 → INCOTERMS 일치 우선).
             경로/L/T 유효기간은 수요 납기(DUE_D) 기준으로 판정한다 — 납기가 속한 기간의 L/T 를 쓴다.
             납기에 유효한 경로가 없는 조합은 적재하지 않는다 (그 납기의 수요는 SHIP_REQ 미생성) */
    DELETE FROM GT_SREQ_ROUTE;

    INSERT INTO GT_SREQ_ROUTE
    (
        PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , INCOTERMS
      , DUE_D
      , FROM_SITE
      , TRANSPORT_MODE
      , LT
      , BOD_ID
    )
    SELECT  PROJECT_CODE
          , ITEM_ID
          , TO_SITE
          , incoterms
          , DUE_D
          , FROM_SITE
          , TRANSPORT_MODE
          , lt
          , BOD_ID
      FROM  (
            SELECT  c.PROJECT_CODE
                  , c.ITEM_ID
                  , c.TO_SITE
                  , c.incoterms
                  , c.DUE_D
--                  , b.from_site      AS FROM_SITE
                  , s.plant_site_id    AS FROM_SITE
                  , b.transport_mode AS TRANSPORT_MODE
                  , COALESCE(b.add_after_lt_total, 0) AS lt                           /* 운송 L/T (일) */
                  , b.BOD_ID                                                         /* 선정 경로의 BOD */
                  , ROW_NUMBER() OVER (PARTITION BY c.PROJECT_CODE, c.ITEM_ID, c.TO_SITE, c.incoterms, c.DUE_D, s.plant_site_id
                      ORDER BY bi.PRIORITY, b.priority) AS rn                                               /* 경로 선정 순번 (공급지는 s 에서 확정) */
              FROM  (SELECT DISTINCT PROJECT_CODE
                          , ITEM_ID
                          , TO_SITE
                          , incoterms
                          , DUE_D
                       FROM GT_SREQ_DMD) c --Driving
                    /* 공급 가능지 — 수요 조합별 PRIORITY 최우선 PLANT.*/
                    INNER JOIN (SELECT  PROJECT_CODE
                                      , ITEM_ID
                                      , TO_SITE
                                      , DUE_D
                                      , PLANT_SITE_ID
                                  FROM  (SELECT  IA.PROJECT_CODE
                                               , IA.ITEM_ID
                                               , IA.TO_SITE
                                               , IA.DUE_D 
                                               , CASE WHEN P_DIVISION_ID = '40' AND IA.biz_type = 'A' THEN IA.CELL_SITE ELSE SA.PLANT_SITE_ID END AS PLANT_SITE_ID
                                               , ROW_NUMBER() OVER (PARTITION BY IA.PROJECT_CODE, IA.ITEM_ID, IA.TO_SITE, IA.DUE_D
                                                                               , CASE WHEN P_DIVISION_ID = '40' AND IA.BIZ_TYPE = 'A' THEN IA.CELL_SITE ELSE '-' END 
                                                   ORDER BY CASE WHEN SA.PROJECT_CODE   = IA.PROJECT_CODE THEN 0 ELSE 1 END
                                                          , CASE WHEN SA.PLANT_SITE_ID  = IA.CELL_SITE    THEN 0 ELSE 1 END
                                                          , CASE WHEN SA.SALES_SITE_ID  = IA.SALES_SITE   THEN 0 ELSE 1 END
                                                          , SA.PRIORITY, SA.PLANT_SITE_ID) AS prn
                                           FROM  (SELECT  DISTINCT PROJECT_CODE
                                                        , ITEM_ID
                                                        , TO_SITE
                                                        , DUE_D
                                                        , CELL_SITE
                                                        , BIZ_TYPE
                                                        , SUBSTR(TO_SITE, 1, INSTR(TO_SITE, '~') - 1) AS SALES_SITE
                                                    FROM  GT_SREQ_DMD)        IA
                                               ,  SCM_MST_SITE_ITEM_PRIORITY  SA
                                          WHERE  SA.ITEM_ID       = IA.ITEM_ID
                                            AND  (SA.PROJECT_CODE  = IA.PROJECT_CODE OR SA.PROJECT_CODE  = '-')
                                            AND  (SA.SALES_SITE_ID = IA.SALES_SITE   OR SA.SALES_SITE_ID = '-')
                                            AND  SA.DIVISION_ID   = P_DIVISION_ID
                                            AND  SA.VALID_YN      = 'Y'
                                            AND  SA.TO_YYYYMMDD   > P_PLAN_START_YYYYMMDD
                                            AND  IA.DUE_D         >= SA.FROM_YYYYMMDD 
                                            AND  IA.DUE_D         <= SA.TO_YYYYMMDD
                                        )
                                 WHERE  prn = 1
                               ) s
                            ON s.PROJECT_CODE = c.PROJECT_CODE AND s.ITEM_ID = c.ITEM_ID
                           AND s.TO_SITE      = c.TO_SITE      AND s.DUE_D   = c.DUE_D  
                    INNER JOIN SCP_MST_BOD_ITEM bi
                            ON bi.DIVISION_ID = P_DIVISION_ID AND bi.ITEM_ID = s.ITEM_ID AND bi.VALID_YN = 'Y'
                           AND bi.FROM_YYYYMMDD <= s.DUE_D    AND bi.TO_YYYYMMDD >= s.DUE_D
                    INNER JOIN SCP_MST_BOD_N_V b
                            ON b.division_id = P_DIVISION_ID 
                           AND b.BOD_ID      = bi.BOD_ID    
                           AND b.to_site     = SUBSTR(c.TO_SITE, 1, INSTR(c.TO_SITE, '~') - 1)       
                           AND b.incoterms   = c.incoterms                                         
                           AND b.from_site   = s.PLANT_SITE_ID
                           AND b.bod_valid_yn = 'Y'
                           AND b.from_yyyymmdd <= c.DUE_D AND b.to_yyyymmdd >= c.DUE_D
            ) r WHERE rn = 1;

    /* 5. 역shift + 과거 납기 첫 버킷 → 결과
          공급 가능지가 없거나 납기에 유효한 경로가 없는 수요는 결과에서 제외한다 (SHIP_REQ 0 — 내부조인) */
    DELETE FROM GT_SREQ_REQ;

    INSERT INTO GT_SREQ_REQ
    (
        PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , BIZ_TYPE
      , INCOTERMS
      , FROM_SITE
      , TRANSPORT_MODE
      , BOD_ID
      , BKT
      , QTY
    )
    SELECT  n.PROJECT_CODE
          , n.ITEM_ID
          , n.TO_SITE
          , n.biz_type
          , n.incoterms
          , CASE WHEN P_DIVISION_ID = '40' AND n.biz_type = 'A' THEN n.CELL_PROD_SITE 
                 ELSE r.FROM_SITE 
            END AS FROM_SITE
--          , r.FROM_SITE 
          , r.TRANSPORT_MODE
          , r.BOD_ID
          , CASE WHEN TO_CHAR(TO_DATE(n.DUE_D, 'YYYYMMDD') - r.lt, 'YYYYMMDD') < P_PLAN_START_YYYYMMDD
                 THEN P_PLAN_START_YYYYMMDD
                 ELSE TO_CHAR(TO_DATE(n.DUE_D, 'YYYYMMDD') - r.lt, 'YYYYMMDD')
            END AS bkt                   /* 출하 버킷 (납기 - L/T, 계획시작일 이전은 첫 버킷) */
          , SUM(n.req_qty) AS qty        /* 출하 필요수량 합계 */
      FROM  GT_SREQ_NET n
            INNER JOIN GT_SREQ_ROUTE r ON r.PROJECT_CODE = n.PROJECT_CODE AND r.ITEM_ID = n.ITEM_ID AND r.TO_SITE = n.TO_SITE
                                      AND r.incoterms    = n.incoterms    AND r.DUE_D   = n.DUE_D
                                      AND r.FROM_SITE    = (CASE WHEN P_DIVISION_ID = '40' AND n.biz_type = 'A' THEN n.CELL_PROD_SITE  ELSE r.FROM_SITE END)
     WHERE  n.req_qty > 0
     GROUP BY n.PROJECT_CODE, n.ITEM_ID, n.TO_SITE, n.biz_type, n.incoterms,
--              r.FROM_SITE,
              CASE WHEN P_DIVISION_ID = '40' AND n.biz_type = 'A' THEN n.CELL_PROD_SITE 
                   ELSE r.FROM_SITE  END, 
              r.TRANSPORT_MODE, r.BOD_ID,
              CASE WHEN TO_CHAR(TO_DATE(n.DUE_D, 'YYYYMMDD') - r.lt, 'YYYYMMDD') < P_PLAN_START_YYYYMMDD
                   THEN P_PLAN_START_YYYYMMDD
                   ELSE TO_CHAR(TO_DATE(n.DUE_D, 'YYYYMMDD') - r.lt, 'YYYYMMDD') END;

    /* 6. 반영 — 기존 SHIP_REQ 삭제 후 재적재 (대량 삭제는 4000건 단위로 분할) */
    N_BATCH := 1;
    WHILE N_BATCH > 0
    LOOP
        DELETE FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   /* 파티션 프루닝 */
           AND PLAN_TYPE           = P_PLAN_TYPE
           AND SEQ                 = P_SEQ
           AND DIVISION_ID         = P_DIVISION_ID
           AND MEASURE = 'SHIP_REQ'
           AND (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE)
           AND ROWNUM <= 4000;
        N_BATCH := SQL%ROWCOUNT;
        N_DELETED := N_DELETED + N_BATCH;
    END LOOP;

    INSERT INTO SCP_ANL_SHIPMENT_PLAN_FG
    (
        DIVISION_ID
      , PLAN_START_YYYYMMDD
      , PLAN_TYPE
      , SEQ
      , BIZ_TYPE
      , PROJECT_CODE
      , ITEM_ID
      , TO_SITE
      , INCOTERMS
      , FROM_SITE
      , BOD_ID
      , MEASURE
      , YYYYMMDD
      , QTY
      , ORIGIN_FROM_DIVISION_ID
      , ORIGIN_TO_DIVISION_ID
      , CREATED_BY
      , CREATION_DATE
      , LAST_UPDATED_BY
      , LAST_UPDATE_DATE
    )
    SELECT  P_DIVISION_ID
          , P_PLAN_START_YYYYMMDD
          , P_PLAN_TYPE
          , P_SEQ
          , COALESCE(r.biz_type, '-')
          , r.PROJECT_CODE
          , r.ITEM_ID
          , SUBSTR(r.TO_SITE, 1, INSTR(r.TO_SITE, '~') - 1)                    
          , COALESCE(r.incoterms, '-')                                         
          , COALESCE(r.FROM_SITE, '-')
          , COALESCE(r.BOD_ID, '-')                                                  /* 1순위 경로의 BOD */
          , 'SHIP_REQ'
          , r.bkt
          , r.qty
            /* ORIGIN_FROM/TO_DIVISION_ID — 다른 MEASURE 와 같은 기준
               (산출 분석기 PR_SCP_ANL_SHIPMENT_PLAN_FG 10항 산식 : 사이트 소속 사업부 MIN,
                사업부 그룹 'EE' 면 사업부 무제한, 아니면 자기 사업부만) 
            */
          , (SELECT MIN(Y.DIVISION_ID)
               FROM SCM_MST_SITE Y
              WHERE Y.SCM_SITE_ID = REPLACE(r.FROM_SITE, '-S', '')
                AND Y.VALID_YN    = 'Y'
                AND (V_DIVISION_GROUP = 'EE' OR Y.DIVISION_ID = P_DIVISION_ID))
          , (SELECT MIN(Y.DIVISION_ID)
               FROM SCM_MST_SITE Y
              WHERE Y.SCM_SITE_ID = REPLACE(r.FROM_SITE, '-S', '')
                AND Y.VALID_YN    = 'Y'
                AND (V_DIVISION_GROUP = 'EE' OR Y.DIVISION_ID = P_DIVISION_ID))
          , P_USER_ID
          , SYSDATE
          , P_USER_ID
          , SYSDATE
      FROM  GT_SREQ_REQ r;

    N_INSERTED := SQL%ROWCOUNT;

    /* 7. 검증 결과 — COMMIT 전에 GTT 를 읽어 계산한다 */
    SELECT  CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END
      INTO  V_R1
      FROM  (SELECT  PROJECT_CODE
                   , ITEM_ID
                   , TO_SITE
                   , SUM(QTY) AS fcst                                                /* 수요 합계 */
                   , MAX(AVAIL_QTY) AS av                                            /* 가용재고 합계 */
                   , SUM(REQ_QTY) AS req
               FROM  GT_SREQ_NET GROUP BY PROJECT_CODE, ITEM_ID, TO_SITE) x
     WHERE  ABS(x.req - CASE WHEN x.fcst - x.av > 0 THEN x.fcst - x.av ELSE 0 END) > 0.01;

    SELECT  CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END
      INTO  V_R2
      FROM  GT_SREQ_REQ
     WHERE  QTY < 0;

    /* SHIP_REQ 를 만들지 않은 수요 (행수·수량) — 전체와, 그중 공급 가능지 부재분 */
    SELECT  COUNT(*)
          , NVL(SUM(n.REQ_QTY), 0)
          , COUNT(CASE WHEN NOT EXISTS (SELECT 1
                                          FROM SCM_MST_SITE_ITEM_PRIORITY SP
                                         WHERE SP.ITEM_ID       = n.ITEM_ID
                                           AND (SP.PROJECT_CODE  = n.PROJECT_CODE OR SP.PROJECT_CODE = '-')
                                           AND (SP.SALES_SITE_ID = SUBSTR(n.TO_SITE, 1, INSTR(n.TO_SITE, '~') - 1)
                                            OR  SP.SALES_SITE_ID = '-')
                                           AND SP.DIVISION_ID   = P_DIVISION_ID
                                           AND SP.VALID_YN      = 'Y') THEN 1 END)
          , NVL(SUM(CASE WHEN NOT EXISTS (SELECT 1
                                            FROM SCM_MST_SITE_ITEM_PRIORITY SP
                                           WHERE SP.ITEM_ID       = n.ITEM_ID
                                             AND (SP.PROJECT_CODE  = n.PROJECT_CODE OR SP.PROJECT_CODE = '-')
                                             AND (SP.SALES_SITE_ID = SUBSTR(n.TO_SITE, 1, INSTR(n.TO_SITE, '~') - 1)
                                              OR  SP.SALES_SITE_ID = '-')
                                             AND SP.DIVISION_ID   = P_DIVISION_ID
                                             AND SP.VALID_YN      = 'Y') THEN n.REQ_QTY END), 0)
      INTO  N_NO_ROUTE
          , N_NO_ROUTE_QTY
          , N_NO_SUPPLY
          , N_NO_SUPPLY_QTY
      FROM  GT_SREQ_NET n
     WHERE  n.REQ_QTY > 0
       AND  NOT EXISTS (SELECT 1
                          FROM GT_SREQ_ROUTE r
                         WHERE r.PROJECT_CODE = n.PROJECT_CODE AND r.ITEM_ID = n.ITEM_ID AND r.TO_SITE = n.TO_SITE
                           AND r.INCOTERMS = n.INCOTERMS AND r.DUE_D = n.DUE_D);

    /* 검증 결과를 CHECK 로그로 남긴다 */
    V_LOG_TYPE    := 'CHECK';
    V_LOG_MESSAGE := 'R1_netting_conservation=' || V_R1 || ' / R2_no_negative=' || V_R2
                  || ' / R3_dropped=rows:' || N_NO_ROUTE || '/qty:' || N_NO_ROUTE_QTY
                  || '(no_supply=rows:' || N_NO_SUPPLY || '/qty:' || N_NO_SUPPLY_QTY || ')'
                  || ' / R4_written=[deleted=' || N_DELETED || '/inserted=' || N_INSERTED || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    COMMIT;

    DBMS_OUTPUT.PUT_LINE('R1_netting_conservation : ' || V_R1);
    DBMS_OUTPUT.PUT_LINE('R2_no_negative : ' || V_R2);
    DBMS_OUTPUT.PUT_LINE('R3_dropped : rows=' || N_NO_ROUTE || ' / qty=' || N_NO_ROUTE_QTY
                      || ' (no_supply rows=' || N_NO_SUPPLY || ' / qty=' || N_NO_SUPPLY_QTY || ')');
    DBMS_OUTPUT.PUT_LINE('R4_written : deleted=' || N_DELETED || ' / inserted=' || N_INSERTED);

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := 'deleted=' || N_DELETED || ', inserted=' || N_INSERTED;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

EXCEPTION
    WHEN OTHERS THEN
        /* 오류가 나면 이 프로시저가 바꾼 내용만 되돌리고 로그를 남긴 뒤 종료한다 */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            ROLLBACK;
        END IF;
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := SUBSTR('ERROR ' || SQLCODE || ': ' || SQLERRM || ' | ' ||
                                DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 1000);
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
END;