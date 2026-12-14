PROCEDURE PR_SSP_ANL_SHIP_PLAN_EE
/**=========================================================================================================================================================
 * Program ID   : PR_SSP_ANL_SHIP_PLAN_EE
 * Description  : 전극 PSI 정보 생성 
 * OutTable     :
 * Execute      : XXXX 에서 호출 
 * Program History
 *=========================================================================================================================================================
 *   Date       In Charge      Description
 *   20210422   SSP Pjt.       전극 FG 적용
 * 2024.05.03   hsbang         확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT])
 * 2024.10.01   KHJ            NERP_SSP
 * 2026.10.30   ZIONEX         [PJ202650304] SSP_ANL_STOCK_EE_C 빈값 쓰기 VERSION·STORAGE_ID '-' → '/', EXPIRATION_DATE '-' → '19000101' (AS-IS ISNULL(x,''), 데이터팀 H-5)
 *=========================================================================================================================================================
 <MEASURE>  
 * Request용 Measure생성(MEASURE_TYPE = R)
 [R_SCP_PROD_PLAN] SCP Target (Coater)                            
 [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                         
 [R_FP_COATER_PLAN] Coater Plan                                   
 [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield                  
 [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)   - 실시간          
 [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)           
 [R_SHIP_REQ_ETA] Shipment Request (ETA)  - 실시간                
 [R_SHIP_PLAN_ETD] Shipment Plan(Out)     - 실시간                
 [R_INV_SHIP_REQ] Inventory(Ship Req)     - 계산                  
 [R_INV_SHIP_PLAN] Inventory(Ship Plan)   - 계산                  
                                                             
  * Plan용 Measure생성(MEASURE_TYPE = P)                                        
 [P_SCP_PROD_PLAN] SCP Target (Coater)                            
 [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                         
 [P_FP_COATER_PLAN] Coater Plan                                   
 [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield                  
 [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)   - 실시간          
 [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)           
 [P_SHIP_REQ_ETD] Shipment Request (ETD)                 -- 실시간
 [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)                       
 [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)         -- 실시간
 [P_INV_SIM] Inventory(Simualtion)                       -- 계산  
 [P_INV_CONFIRM] Inventory(Confirm)                      -- 계산  
                        
 <처리 순서>
 1.기준 데이터 추출 및 생성 
    1-1. BOH CUTOFF 생성  
    1-2. FP_PLAN 추출
    1-3. SCP_PROD_PLAN 추출 
    1-4. SCP_SHIP_PLAN  
    1-5. 출하요청 생성 
    1-6. 생성 대상  ITEM  추출 
    1-7. Stock Deatail cutoff 생성   
 
 2. MEASURE별 Data생성(당일용) 
    2-1. Request용 Measure생성(MEASURE_TYPE = R)
    2-2. Plan용 Measure생성(MEASURE_TYPE = P)      
           
 3. MEASURE별 Data생성 (CUTOFF용) 
    3-0. CUTOFF용 전일 대상 추출 ITEM 
    3-1. 기생성 정보 추출 (전날 기 생성된 정보) 
    3-2. Request용 Measure생성(MEASURE_TYPE = R) 실시간,계산용 MEASURE
    3-3. Plan용 Measure생성(MEASURE_TYPE = P) 실시간,계산용 MEASURE              
                        
 4. 확정 데이터 생성 및 ERP 전송             
    4-1. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_H 생성 
    4-2. ERP 전송 데이터 생성
    4-3. SSP_ANL_SHIP_REQ_EE  CONFIRM_ID,FLAG UPDATE                    
 
 5. FP출하타겟 전송 (PR_SSP_PLN_FP_SHIP_TARGET_EE)
 
 *=========================================================================================================================================================
 * 2020.06.16   juhlee         Initial Release [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선 
 * 2020.07.02   juhlee         1-7. Stock Deatail cutoff생성 로직 변경 
 * 2020.07.21   juhlee         1-7. Stock Deatail cutoff생성 로직 변경 (PALLET_ID 추가)  
 *              KIMBK          P_SHIP_PLAN_SIMU_ETD Shipment Plan 값 이 0으로 변경
 *                             전극 SITE 별 미사용 STORAGE 정보관리
 * 2020.07.xx                  [C20200723-000010] I/F Blocking 관련 (SSP - SCP Final Plan 동기화)
 * 2020.07.21                  [ADD_20200721] 출하요청 자동 생성 시 LOOKUP으로 자동 생성 SITE만 생성(LOOKUP : ELECTRODE_SHIP_REQ_AUTO_CREATE VALID_YN ='Y' : 자동생성 ) 
 * 2020.07.22                  1-7. Stock Deatail cutoff생성 로직 위치 변경 : BOH 생성 정보 기준 데이터 변경을 위한 위치 이동
 * 2020.09.21   KIM BOK KI     INCOTERMS COLUMN 변경(INCOTERMS -> SSP_INCOTERMS)
 * 2021.01.20   KIM BOK KI     MES & OWMS 재고 정보 체크로직 추가 (I/F 재고 정보미 존재 시 수행하지 않음)
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2022.02.08   SSP Pjt.       SSP_DNM_MES_STOCK_EE -> SSP_DNM_GMES_STOCK_EE
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2022.08.01   SSP Pjt.       CONFIRM_ROUTE 적용
 * 2024.03.12   jilee          VER CODE 자릿수 제한(Length 10)
 * 2025-07-22   chkim.68       Adding G880 (2025-07-22)
 * 2025/08/18   chkim.68       to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
                            FN_GET_SSP_SITE_INFO -> FN_GET_SSP_SITE_INFO_TO_COMPANY_ID
 * 2026.08.13   강주용        [E20260804-000830] MES 재고 부가정보 Data Type varchar Length 정렬
 * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.10.30   ZIONEX       [PJ202650304] 티라엔진 제거 - SCP_PLN_SHIPMENT_PLAN(+PEGGING) -> SCP_OPT_SHIPMENT_PLAN_V(+PEGGING_V) 교체
*=========================================================================================================================================================*/
AS
    /* ---------------------------------------------------------------------------------------------
       [전환 메모] MSSQL -> Oracle (변환 결정 상세: work/BATCH/JOB_PR_SSP_PLN_SHIP_PLAN_EE/04_BUILD노트.md)
       - #임시테이블 13개 -> GTT GT_SPEE_* (ON COMMIT PRESERVE ROWS, 별도 DDL DRAFT_00). 사용 직전 DELETE (TRUNCATE 금지)
       - @TAB_COMPANY / @TAB_CONFIRM_ROUTE (테이블 변수) -> PL/SQL 컬렉션 (BULK COLLECT)
       - WITH(NOLOCK) / (NOLOCK) 제거, SET ISOLATION/NOCOUNT/XACT_ABORT 제거
       - BEGIN TRAN TX_SH ~ COMMIT : 회사 루프 전체를 한 트랜잭션 (중간 COMMIT 없음), 오류 시 전체 ROLLBACK
       - GETDATE()/SYSDATETIME() -> SYSDATE, CONVERT(..,112) -> TO_CHAR/TO_DATE 'YYYYMMDD'
       - ISNULL -> NVL, CEILING -> CEIL, + (문자결합) -> ||, TOP 1 -> FETCH FIRST 1 ROWS ONLY
       - NOT NULL 키 컬럼에 ISNULL(x,'') 로 '' 를 넣던 곳 -> NVL(x,'-') (Oracle 은 '' = NULL, 이관 채움값 '-' : res/B08)
       - UPDATE/DELETE ... FROM JOIN -> 상관 서브쿼리 / EXISTS
       - LEFT OUTER JOIN -> (+). 단 FULL OUTER JOIN, 상수 조건만 있는 외부조인(달력 펼치기)은 ANSI 유지
       - 원본 라인 주석(--)은 블록 주석으로 감쌈 (내용 유지)
       --------------------------------------------------------------------------------------------- */

    /* LOG 용 변수 설정 */
    V_BATCH_USER                    VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME                  VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_PLAN_EE';
    V_LOG_TYPE                      VARCHAR2(30 CHAR);              /* START/END/ERROR/... */
    N_LOG_COUNT                     NUMBER := 0;
    V_LOG_MESSAGE                   VARCHAR2(1000 CHAR);
    V_DESCRIPTION                   VARCHAR2(500 CHAR);             /* ▶ 상세설명 */
    V_TABLE_ID                      VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_PLAN_EE'; /* ▶ 테이블 필수 */
    D_EVENT_DATE                    DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME                    DATE := SYSDATE;
    V_EXEC_TIME                     VARCHAR2(10 CHAR);
    V_EXEC_SEC                      NUMBER;
    V_SMS_DESC                      VARCHAR2(4000 CHAR);
    V_SMS_REQ                       VARCHAR2(10 CHAR);
    V_STOCK_CNT                     NUMBER := 0;

    V_APP_TYPE                      VARCHAR2(8 CHAR) := 'SSP';
    V_COMPANY_ID                    VARCHAR2(100 CHAR);
    V_COMPANY_LIST                  VARCHAR2(4000 CHAR);

    /* NERP 매핑코드 */
    V_C100                          VARCHAR2(10 CHAR);
    V_G180                          VARCHAR2(10 CHAR);
    V_G480                          VARCHAR2(10 CHAR);
    V_G670                          VARCHAR2(10 CHAR);
    V_G740                          VARCHAR2(10 CHAR);
    V_G820                          VARCHAR2(10 CHAR);
    V_G870                          VARCHAR2(10 CHAR);
    V_G880                          VARCHAR2(10 CHAR);

    V_G481A                         VARCHAR2(10 CHAR);
    V_A011E                         VARCHAR2(10 CHAR);
    V_A041E                         VARCHAR2(10 CHAR);
    V_G182A                         VARCHAR2(10 CHAR);

    V_G481A_100X                    VARCHAR2(10 CHAR);
    V_A011E_310H                    VARCHAR2(10 CHAR);
    V_A011E_320W                    VARCHAR2(10 CHAR);
    V_A011E_312W                    VARCHAR2(10 CHAR);
    V_A041E_310N                    VARCHAR2(10 CHAR);
    V_A041E_320N                    VARCHAR2(10 CHAR);

    /* 원본 @TAB_COMPANY (TID IDENTITY, COMPANY_ID) -> 컬렉션. 인덱스 = TID */
    TYPE T_COMPANY_TAB IS TABLE OF VARCHAR2(50 CHAR);
    V_TAB_COMPANY                   T_COMPANY_TAB := T_COMPANY_TAB();

    V_INX                           PLS_INTEGER := 0;
    V_MAX_NUM                       PLS_INTEGER := 0;
    V_C_COMPANY_ID                  VARCHAR2(30 CHAR);

    /* 원본 @V_INX / @V_MAX_NUM / @lv_confirm_id / @lv_route_id (CONFIRM_ROUTE 루프) -> 컬렉션 FOR 루프 */
    V_LV_CONFIRM_ID                 VARCHAR2(20 CHAR);
    V_LV_ROUTE_ID                   NUMBER(19);

    /* 원본 @TAB_CONFIRM_ROUTE (TID IDENTITY, confirm_id, route_id) -> 레코드 컬렉션 */
    TYPE T_CONFIRM_ROUTE_REC IS RECORD
    (
        CONFIRM_ID                  VARCHAR2(20 CHAR)
      , ROUTE_ID                    NUMBER(19)
    );
    TYPE T_CONFIRM_ROUTE_TAB IS TABLE OF T_CONFIRM_ROUTE_REC;
    V_TAB_CONFIRM_ROUTE             T_CONFIRM_ROUTE_TAB := T_CONFIRM_ROUTE_TAB();

    /* 계획 구간 Start End 일자 (현재일 ~ 8주) */
    V_PLAN_START_YYYYMMDD           VARCHAR2(8 CHAR);
    V_PLAN_END_YYYYMMDD             VARCHAR2(8 CHAR);

    /* 실적구간 Start End 일자 (전주 월요일 ~ 계획구간 start일자-1) */
    V_RESULT_PLAN_START_YYYYMMDD    VARCHAR2(8 CHAR);
    V_RESULT_PLAN_END_YYYYMMDD      VARCHAR2(8 CHAR);

    /* SCP EE FINAL PLAN INFO (원본: 루프 안 DECLARE - 회사마다 초기화) */
    V_SCP_PLAN_START_YYYYMMDD       VARCHAR2(8 CHAR);
    V_SCP_PLAN_TYPE                 VARCHAR2(30 CHAR);
    V_SCP_SEQ                       NUMBER;

    V_FN_PLAN_CNT                   NUMBER := 0;
    V_SCP_BLOCK_COUNT               NUMBER := 0;

    /* CUTOFF 용 (원본: 루프 안 DECLARE - 회사마다 초기화) */
    V_CUTOFF_PLAN_START_YYYYMMDD    VARCHAR2(8 CHAR);
    V_CUTOFF_PLAN_END_YYYYMMDD      VARCHAR2(8 CHAR);
    V_RESULT_CUTOFF_START_YYYYMMDD  VARCHAR2(8 CHAR);
    V_RESULT_CUTOFF_END_YYYYMMDD    VARCHAR2(8 CHAR);

    /* ERP 전송 */
    V_INFSEQNO                      VARCHAR2(14 CHAR);
    V_ERP_COMPANY_ID                VARCHAR2(30 CHAR);   /* 원본 @company_id */
    V_ERP_YYYYMMDD                  VARCHAR2(8 CHAR);    /* 원본 @yyyymmdd */
    V_IDX_01                        NUMBER := 0;

    /* 원본 DECLARE CUR_ERP_S CURSOR (루프 안) -> 선언부로 이동, 회사를 인자로 */
    CURSOR CUR_ERP_S (P_COMPANY_ID VARCHAR2) IS
        SELECT C.COMPANY_ID
             , MAX(C.YYYYMMDD) AS YYYYMMDD
          FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE C
         WHERE 1 = 1
           AND C.COMPANY_ID   = P_COMPANY_ID
           AND C.CONFIRM_TYPE = 'N'  /* 신규건만 전송 */
         GROUP BY C.COMPANY_ID;

BEGIN

    /* 원본 SET @v_xxx = dbo.FN_GET_LOOKUP_VALUE(..) : NVARCHAR(10) 변수 대입 시 MSSQL 은 조용히 잘림 -> SUBSTR(1,10) 로 같은 동작 */
    V_C100  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESOC'), 1, 10);   /* C100 */
    V_G180  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESNJ'), 1, 10);   /* G180 */
    V_G480  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESWA'), 1, 10);   /* G480 */
    V_G670  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESUC'), 1, 10);   /* G670 */
    V_G740  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHM'), 1, 10);   /* G740 */
    V_G820  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESST'), 1, 10);   /* G820 */
    V_G870  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHD'), 1, 10);   /* G870 */
    V_G880  := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'ESHG'), 1, 10);   /* G880 (2025-07-22) */

    V_G481A := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'G481A'), 1, 10);  /* G481-A */
    V_A011E := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A011E'), 1, 10);  /* A011-E */
    V_A041E := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A041E'), 1, 10);  /* A041-E */
    V_G182A := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'G182A'), 1, 10);  /* G182-A */

    V_G481A_100X := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'G481A_100X'), 1, 10);
    V_A011E_310H := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A011E_310H'), 1, 10);
    V_A011E_320W := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A011E_320W'), 1, 10);
    V_A011E_312W := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A011E_312W'), 1, 10);
    V_A041E_310N := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A041E_310N'), 1, 10);
    V_A041E_320N := SUBSTR(FN_GET_LOOKUP_VALUE('PR_SSP_ANL_SHIP_PLAN_EE', 'A041E_320N'), 1, 10);

    /* 계획 구간 Start End 일자 (현재일 ~ 8주) ------------------------------------------------------- */
    V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMMDD');   /* 현재일 */
    V_PLAN_END_YYYYMMDD   := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 56, 'YYYYMMDD');

    /* 실적구간 Start End 일자 (전주 월요일 ~ 계획구간 start일자-1) ------------------------------------ */
    /* 해당주 전주 월요일
       원본 SELECT @v = C.BASIS_YYYYMMDD (0행이면 '' 유지, 다건이면 마지막 행) -> MAX (0행이면 NULL) */
    SELECT MAX(C.BASIS_YYYYMMDD)
      INTO V_RESULT_PLAN_START_YYYYMMDD
      FROM SCM_SYS_CALENDAR_M C
     WHERE C.ISO_YYYYWW = (SELECT MIN(IA.ISO_YYYYWW) AS ISO_YYYYWW
                             FROM SCM_SYS_CALENDAR_M IA
                            WHERE IA.BASIS_YYYYMMDD >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 7, 'YYYYMMDD')
                              AND IA.BASIS_YYYYMMDD <= V_PLAN_START_YYYYMMDD)
       AND C.DAYOFWEEK = 'MON';

    V_RESULT_PLAN_END_YYYYMMDD := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');

    /* FP MES 실적 수신 완료 된 법인 만 수행 (실적수신이 되어야 FP 과거 실적정보가 만들어짐) ,시업시간
       원본 STUFF(( SELECT ','+ ... FOR XML PATH('')),1,1,'') -> LISTAGG (IN 목록 용도라 순서 무관)
       원본 [LGCE_FP_TR].[DBO].[SCM_SYS_LOOKUP_VALUE] -> 시노님 SCM_SYS_LOOKUP_VALUE (FP_MGR.SCM_SYS_LOOKUP_VALUE) */
    SELECT SUBSTR(LISTAGG(TT.COMPANY_ID, ',') WITHIN GROUP (ORDER BY TT.COMPANY_ID), 1, 100)
      INTO V_COMPANY_ID
      FROM (SELECT S.COMPANY_ID AS COMPANY_ID
              FROM SCM_SYS_LOOKUP_VALUE L
                 , SCM_MST_SITE S
                 , SCM_ADM_LOOKUP_MASTER_DETAIL L2
                 , SSP_MST_SHIP_PLAN_SCHEDULE_EE E
             WHERE S.SITE_ID                     = L.SEGMENT1
               AND L2.SEGMENT1                   = S.PLANT_ID
               AND L2.SEGMENT4                   = S.COMPANY_ID
               AND REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2   /* 시업시간 */
               AND E.COMPANY_ID                  = S.COMPANY_ID
               AND L2.LOOKUP_TYPE                = 'BASIS_START_TIME_PLANT'
               AND E.CURRENT_PLAN_DATE_YN        = 'N'          /* 미수행 */
               AND L.LOOKUP_TYPE_CODE            = 'AUTO_PLAN_CALL_FLAG'
               AND L.ACTIVE_FLAG                 = 'Y'
               AND E.PLAN_START_YYYYMMDD         = V_PLAN_START_YYYYMMDD
               AND L.ATTRIBUTE1                  = V_PLAN_START_YYYYMMDD
             GROUP BY S.COMPANY_ID) TT;

    /* MANUAL로 수행시 법인 SETUP
    SET @v_company_id = 'G180';
    SET @v_company_id = 'G180,G450';
    SET @v_company_id = 'C100,G180,G450';
    SET @v_company_id = 'C100,G180,G450,G630';
    SET @v_company_id = 'C100,G180,G450,G630,G480';
    SET @v_company_id = 'C100,G180,G450,G630,G480,G380'; -- 전체
    SET @v_company_id = 'G180,G380,G450,G480'; */

    /* 원본 INSERT INTO @TAB_COMPANY ... (IDENTITY 순서 = 삽입 순서, 원본 ORDER BY 없음) -> BULK COLLECT, 순서 SEGMENT4 로 고정 */
    SELECT X.SEGMENT4 AS COMPANY_ID
      BULK COLLECT INTO V_TAB_COMPANY
      FROM (SELECT IA.SEGMENT4
                 , COUNT(*) AS CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL IA
             WHERE 1 = 1
               AND IA.SEGMENT4 IN (SELECT XA.TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) XA)
               AND IA.LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND IA.VALID_YN    = 'Y'
               AND IA.SEGMENT1    = 'PLAN_EE'
               AND IA.SEGMENT3    = 'EE'
             GROUP BY IA.SEGMENT4) X
         , (SELECT IB.SEGMENT4
                 , COUNT(*) AS CNT
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL IB
             WHERE 1 = 1
               AND IB.SEGMENT4 IN (SELECT XB.TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID, ',')) XB)
               AND IB.LOOKUP_TYPE = 'IF_STOCK_CHECK'
               AND IB.VALID_YN    = 'Y'
               AND IB.SEGMENT1    = 'PLAN_EE'
               AND IB.SEGMENT3    = 'EE'
               AND IB.SEGMENT5    = TO_CHAR(SYSDATE, 'YYYYMMDD')
             GROUP BY IB.SEGMENT4) Y
     WHERE X.SEGMENT4 = Y.SEGMENT4
       AND X.CNT      = Y.CNT
     ORDER BY X.SEGMENT4;

    V_INX     := 1;
    V_MAX_NUM := V_TAB_COMPANY.COUNT;

    IF V_MAX_NUM = 0 THEN
        RETURN;
    END IF;

    /* 원본 SELECT @v_company_id = STUFF((SELECT ',' + T.COMPANY_ID FROM @TAB_COMPANY ...)) -> TID 순서로 결합 (NVARCHAR(100) 잘림 동일) */
    V_COMPANY_LIST := NULL;
    FOR I IN 1 .. V_TAB_COMPANY.COUNT LOOP
        V_COMPANY_LIST := SUBSTR(V_COMPANY_LIST || CASE WHEN I > 1 THEN ',' END || V_TAB_COMPANY(I), 1, 4000);
    END LOOP;
    V_COMPANY_ID := SUBSTR(V_COMPANY_LIST, 1, 100);

    /* 시업시간과 일치하는 법인 만 수행 */
    /* --------------------------------------------------------- */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SHIP_PLAN_EE INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    /* 원본 BEGIN TRY / BEGIN TRAN TX_SH */
    BEGIN

        WHILE V_INX <= V_MAX_NUM LOOP

            V_C_COMPANY_ID := V_TAB_COMPANY(V_INX);

            /* 중복수행 방지 CURRENT_PLAN_DATE_YN  = 'P' --진행중 */
            UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE
               SET CURRENT_PLAN_DATE_YN = 'P'  /* 진행중 */
                 , CREATION_DATE        = SYSDATE
                 , LAST_UPDATE_DATE     = SYSDATE
                 , LAST_UPDATED_BY      = V_BATCH_USER
             WHERE COMPANY_ID          = V_C_COMPANY_ID
               AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

            /****************************************************************************************************************
            1.기준 데이터 추출 및 생성
                1-1 BOH CUTOFF생성       : #TMP_FP_BOH -->  SSP_ANL_BOH_CUTOFF_EE
                1-2 FP_PLAN              : #TMP_FP_PLAN
                1-3 SCP_PROD_PLAN        : #TMP_SCP_PROD_PLAN
                1-4 SCP_SHIP_PLAN        : #TMP_SCP_SHIP_PLAN
                1-5 출하요청 DEFAULT생성 : SSP_ANL_SHIP_REQ_EE
                1-6 생성 대상            : #TMP_PLAN_ITEM
                                            SCM_MST_SITE_ITEM 등록기준으로 (BOH + FP + SCP_PROD_PLAN + SCP_SHIP_PLAN) 있는것들
                                            SSP_MST_SITE_ITEM_EE_V로 적용 ( <-- SCM_MST_SITE_ITEM기준)
                1-7 Stock Deatail cutoff생성 : SSP_ANL_STOCK_EE_C
            ***************************************************************************************************************/

            /*-------------------------------------------------------------------------------------------------------------
            1-7. Stock Deatail cutoff생성 : SSP_ANL_STOCK_EE_C
                    iWMS, GMES, oWMS 재고
                    - iWMS : 조립기준
                    - GMES : 조립/전극 구분
                    - oWMS : 조립기준

            2020.06.30 : 조립/전극 분리하여 각 화면별로 조회하였으나 통합하여 보여줌
                    - iWMS : 조립기준  --> 조립 + 전극 MAPPING 추가 생성 (조립-> 전극)
                    - GMES : 조립/전극 --> 조립/전극 + 전극/조립 MAPPING 추가 생성(조립->전극 , 전극 -> 조립)
                    - oWMS : 조립기준  --> 조립 + 전극 MAPPING 추가 생성 (조립-> 전극)

                    Shipment Request > Stock Detail : TYPE = 'A' (iWMS/GMES/oWMS)
                    Shipment Plan    > Stock Detail : TYPE = 'E' (GMES/oWMS/oWMS)

            2020.07.21 : PALLET_ID 컬럼 추가
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_NEW_STOCK_EE;

            /* 금일자 재고정보 추출
               원본 ISNULL(X.VERSION,'') / ISNULL(X.STORAGE_ID,'') / ISNULL(X.EXPIRATION_DATE,'') : 적재 대상 SSP_ANL_STOCK_EE_C 의
               VERSION·STORAGE_ID·EXPIRATION_DATE 가 NOT NULL -> Oracle 은 '' 를 넣을 수 없음 -> 빈값 센티넬 '/' · 날짜형 문자 '19000101'
               (데이터팀 H-5, 10/30 수정 — 이관 데이터도 이 값. VERSION 의 '-' 는 MSSQL 에도 있는 실값이라 빈값과 구분) */
            INSERT INTO GT_SPEE_NEW_STOCK_EE
                 ( COMPANY_ID
                 , PLAN_START_YYYYMMDD
                 , DIVISION_ID
                 , TYPE
                 , FROM_SITE
                 , PLANT_ID
                 , ITEM_ID
                 , LOT_ID
                 , PALLET_ID
                 , VERSION
                 , STORAGE_ID
                 , OPERATION_ID
                 , CHANGE_STATUS
                 , IWMS_QTY
                 , GMES_QTY
                 , OWMS_QTY
                 , TOT_QTY
                 , AVAILABLE_YN
                 , IWMS_HOLD_YN
                 , GMES_HOLD_YN
                 , QMS_HOLD_YN
                 , OWMS_HOLD_YN
                 , EXPIRATION_DATE
                 , PACKAGE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT X.COMPANY_ID
                 , X.PLAN_START_YYYYMMDD
                 , X.DIVISION_ID
                 , X.TYPE
                 , X.FROM_SITE
                 , X.PLANT_ID
                 , X.ITEM_ID
                 , X.LOT_ID
                 , X.PALLET_ID
                 , NVL(X.VERSION, '/')          AS VERSION
                 , NVL(X.STORAGE_ID, '/')       AS STORAGE_ID
                 , NVL(X.OPERATION_ID, '-')     AS OPERATION_ID
                 , NULL                         AS CHANGE_STATUS
                 , SUM(X.IWMS_QTY)              AS IWMS_QTY
                 , SUM(X.GMES_QTY)              AS GMES_QTY
                 , SUM(X.OWMS_QTY)              AS OWMS_QTY
                 , SUM(X.TOT_QTY)               AS TOT_QTY
                 , CASE WHEN SUM(X.IWMS_HOLD_CNT + X.GMES_HOLD_CNT + X.QMS_HOLD_CNT + X.OWMS_HOLD_CNT) > 0 THEN 'N' ELSE 'Y' END AS AVAILABLE_YN
                 , CASE WHEN SUM(X.IWMS_HOLD_CNT) > 0 THEN 'Y' ELSE 'N' END AS IWMS_HOLD_YN
                 , CASE WHEN SUM(X.GMES_HOLD_CNT) > 0 THEN 'Y' ELSE 'N' END AS GMES_HOLD_YN
                 , CASE WHEN SUM(X.QMS_HOLD_CNT)  > 0 THEN 'Y' ELSE 'N' END AS QMS_HOLD_YN
                 , CASE WHEN SUM(X.OWMS_HOLD_CNT) > 0 THEN 'Y' ELSE 'N' END AS OWMS_HOLD_YN
                 , NVL(X.EXPIRATION_DATE, '19000101') AS EXPIRATION_DATE
                 , MAX(X.PACKAGE_TYPE)          AS PACKAGE_TYPE   /* 원본 MAX(ISNULL(x,'')) : '' 는 Oracle 에서 NULL */
                 , 'ssp_batch'                  AS CREATED_BY
                 , SYSDATE                      AS CREATION_DATE
                 , 'ssp_batch'                  AS LAST_UPDATED_BY
                 , SYSDATE                      AS LAST_UPDATE_DATE
              FROM (
                    /* MES는 조립/전극 구분 */
                    /* 원 조립/전극 */
                    SELECT 'MES'                   AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , A.DIVISION_ID           AS DIVISION_ID
                         , A.INSTANCE_TYPE         AS TYPE    /* E:전극, A:조립 */
                         , A.FROM_SITE             AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , '-'                     AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.STORAGE_ID_ERP        AS STORAGE_ID
                         , A.OPERATION_ID          AS OPERATION_ID
                         , 0                       AS IWMS_QTY
                         , SUM(A.STOCK_QTY)        AS GMES_QTY
                         , 0                       AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , NULL                    AS IWMS_HOLD_YN
                         , 0                       AS IWMS_HOLD_CNT
                         , NVL(A.MES_HOLD, 'N')    AS GMES_HOLD_YN
                         , CASE WHEN NVL(A.MES_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS GMES_HOLD_CNT
                         , NVL(A.QMS_HOLD, 'N')    AS QMS_HOLD_YN
                         , CASE WHEN NVL(A.QMS_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS QMS_HOLD_CNT
                         , NULL                    AS OWMS_HOLD_YN
                         , 0                       AS OWMS_HOLD_CNT
                         , A.EXPIRATION_DATE       AS EXPIRATION_DATE
                         , NULL                    AS PACKAGE_TYPE
                      FROM SSP_DNM_GMES_STOCK_EE A
                     WHERE A.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , A.DIVISION_ID
                            , A.INSTANCE_TYPE
                            , A.FROM_SITE
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.ELECTRODE_VERSION
                            , A.STORAGE_ID_ERP
                            , A.OPERATION_ID
                            , A.MES_HOLD
                            , A.QMS_HOLD
                            , A.EXPIRATION_DATE

                     UNION ALL
                    /* 조립 --> 전극 */
                    SELECT 'MES'                   AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , L.SEGMENT3              AS DIVISION_ID
                         , 'E'                     AS TYPE    /* E:전극, A:조립 */
                         , L.ATTRIBUTE2            AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , '-'                     AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.STORAGE_ID_ERP        AS STORAGE_ID
                         , A.OPERATION_ID          AS OPERATION_ID
                         , 0                       AS IWMS_QTY
                         , SUM(A.STOCK_QTY)        AS GMES_QTY
                         , 0                       AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , NULL                    AS IWMS_HOLD_YN
                         , 0                       AS IWMS_HOLD_CNT
                         , NVL(A.MES_HOLD, 'N')    AS GMES_HOLD_YN
                         , CASE WHEN NVL(A.MES_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS GMES_HOLD_CNT
                         , NVL(A.QMS_HOLD, 'N')    AS QMS_HOLD_YN
                         , CASE WHEN NVL(A.QMS_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS QMS_HOLD_CNT
                         , NULL                    AS OWMS_HOLD_YN
                         , 0                       AS OWMS_HOLD_CNT
                         , A.EXPIRATION_DATE       AS EXPIRATION_DATE
                         , NULL                    AS PACKAGE_TYPE
                      FROM SSP_DNM_GMES_STOCK_EE A
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                     WHERE L.SEGMENT1      = A.DIVISION_ID  /* 조립 DIVISION */
                       AND L.ATTRIBUTE1    = A.FROM_SITE    /* 조립 SCM_SITE_ID */
                       AND L.LOOKUP_TYPE   = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 조립-> 전극 */
                       AND A.INSTANCE_TYPE = 'A'  /* 조립 */
                       AND A.YYYYMMDD      = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID    = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , L.SEGMENT3
                            , L.ATTRIBUTE2
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.ELECTRODE_VERSION
                            , A.STORAGE_ID_ERP
                            , A.OPERATION_ID
                            , A.MES_HOLD
                            , A.QMS_HOLD
                            , A.EXPIRATION_DATE

                     UNION ALL
                    /* 전극 --> 조립 */
                    SELECT 'MES'                   AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , L.SEGMENT1              AS DIVISION_ID
                         , 'A'                     AS TYPE    /* E:전극, A:조립 */
                         , L.ATTRIBUTE1            AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , '-'                     AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.STORAGE_ID_ERP        AS STORAGE_ID
                         , A.OPERATION_ID          AS OPERATION_ID
                         , 0                       AS IWMS_QTY
                         , SUM(A.STOCK_QTY)        AS GMES_QTY
                         , 0                       AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , NULL                    AS IWMS_HOLD_YN
                         , 0                       AS IWMS_HOLD_CNT
                         , NVL(A.MES_HOLD, 'N')    AS GMES_HOLD_YN
                         , CASE WHEN NVL(A.MES_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS GMES_HOLD_CNT
                         , NVL(A.QMS_HOLD, 'N')    AS QMS_HOLD_YN
                         , CASE WHEN NVL(A.QMS_HOLD, 'N') = 'Y' THEN 1 ELSE 0 END AS QMS_HOLD_CNT
                         , NULL                    AS OWMS_HOLD_YN
                         , 0                       AS OWMS_HOLD_CNT
                         , A.EXPIRATION_DATE       AS EXPIRATION_DATE
                         , NULL                    AS PACKAGE_TYPE
                      FROM SSP_DNM_GMES_STOCK_EE A
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                     WHERE L.SEGMENT3      = A.DIVISION_ID  /* 전극 DIVISION */
                       AND L.ATTRIBUTE2    = A.FROM_SITE    /* 전극 SCM_SITE_ID */
                       AND L.LOOKUP_TYPE   = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 전극 -> 조립 */
                       AND L.VALID_YN      = 'Y'
                       AND A.INSTANCE_TYPE = 'E'  /* 전극 */
                       AND A.YYYYMMDD      = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID    = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , L.SEGMENT1
                            , L.ATTRIBUTE1
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.ELECTRODE_VERSION
                            , A.STORAGE_ID_ERP
                            , A.OPERATION_ID
                            , A.MES_HOLD
                            , A.QMS_HOLD
                            , A.EXPIRATION_DATE

                     UNION ALL
                    /* 조립 IWMS (TYPE : A) */
                    SELECT 'IWMS'                  AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , A.DIVISION_ID           AS DIVISION_ID
                         , 'A'                     AS TYPE    /* E:전극, A:조립 */
                         , A.FROM_SITE             AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , '-'                     AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.ERP_SLOC_ID           AS STORAGE_ID
                         , '-'                     AS OPERATION_ID
                         , SUM(A.STOCK_QTY)        AS IWMS_QTY
                         , 0                       AS GMES_QTY
                         , 0                       AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , A.HOLD                  AS IWMS_HOLD_YN
                         , CASE WHEN A.HOLD = 'Y' THEN 1 ELSE 0 END AS IWMS_HOLD_CNT
                         , NULL                    AS GMES_HOLD_YN
                         , 0                       AS GMES_HOLD_CNT
                         , NULL                    AS QMS_HOLD_YN
                         , 0                       AS QMS_HOLD_CNT
                         , NULL                    AS OWMS_HOLD_YN
                         , 0                       AS OWMS_HOLD_CNT
                         , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD') AS EXPIRATION_DATE
                         , NULL                    AS PACKAGE_TYPE
                      FROM SSP_DNM_IWMS_STOCK_EE A
                     WHERE A.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , A.DIVISION_ID
                            , A.FROM_SITE
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.ELECTRODE_VERSION
                            , A.ERP_SLOC_ID
                            , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD')
                            , A.HOLD

                     UNION ALL
                    /* 전극IWMS (TYPE : E) : 조립 --> 전극 */
                    SELECT 'IWMS'                  AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , L.SEGMENT3              AS DIVISION_ID
                         , 'E'                     AS TYPE    /* E:전극, A:조립 */
                         , L.ATTRIBUTE2            AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , '-'                     AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.ERP_SLOC_ID           AS STORAGE_ID
                         , '-'                     AS OPERATION_ID
                         , SUM(A.STOCK_QTY)        AS IWMS_QTY
                         , 0                       AS GMES_QTY
                         , 0                       AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , A.HOLD                  AS IWMS_HOLD_YN
                         , CASE WHEN A.HOLD = 'Y' THEN 1 ELSE 0 END AS IWMS_HOLD_CNT
                         , NULL                    AS GMES_HOLD_YN
                         , 0                       AS GMES_HOLD_CNT
                         , NULL                    AS QMS_HOLD_YN
                         , 0                       AS QMS_HOLD_CNT
                         , NULL                    AS OWMS_HOLD_YN
                         , 0                       AS OWMS_HOLD_CNT
                         , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD') AS EXPIRATION_DATE
                         , NULL                    AS PACKAGE_TYPE
                      FROM SSP_DNM_IWMS_STOCK_EE A
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                     WHERE L.SEGMENT1    = A.DIVISION_ID  /* 조립 DIVISION */
                       AND L.ATTRIBUTE1  = A.FROM_SITE    /* 조립 SCM_SITE_ID */
                       AND L.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 조립-> 전극 */
                       AND A.YYYYMMDD    = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID  = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , L.SEGMENT3
                            , L.ATTRIBUTE2
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.ELECTRODE_VERSION
                            , A.ERP_SLOC_ID
                            , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD')
                            , A.HOLD

                     UNION ALL
                    /* 전극 OWMS  (TYPE : A)  전극 --> 조립 */
                    SELECT 'OWMS'                  AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , L.SEGMENT1              AS DIVISION_ID
                         , 'A'                     AS TYPE    /* E:전극, A:조립 */
                         , L.ATTRIBUTE1            AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , A.PALLET_ID             AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.STORAGE_ID            AS STORAGE_ID
                         , '-'                     AS OPERATION_ID
                         , 0                       AS IWMS_QTY
                         , 0                       AS GMES_QTY
                         , SUM(A.STOCK_QTY)        AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , NULL                    AS IWMS_HOLD_YN
                         , 0                       AS IWMS_HOLD_CNT
                         , NULL                    AS GMES_HOLD_YN
                         , 0                       AS GMES_HOLD_CNT
                         , NULL                    AS QMS_HOLD_YN
                         , 0                       AS QMS_HOLD_CNT
                         , CASE WHEN A.STOCK_STATUS = '40' THEN 'Y' ELSE 'N' END        AS OWMS_HOLD_YN   /* STOCK STATUS : 40 (품질HOLD) */
                         , SUM(CASE WHEN A.STOCK_STATUS = '40' THEN 1 ELSE 0 END)        AS OWMS_HOLD_CNT
                         , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD') AS EXPIRATION_DATE
                         , A.PACKING_STATUS_ELEC   AS PACKAGE_TYPE
                      FROM SSP_DNM_OWMS_STOCK_EE A
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                     WHERE L.SEGMENT3    = A.DIVISION_ID  /* 전극 DIVISION */
                       AND L.ATTRIBUTE2  = A.FROM_SITE    /* 전극 SCM_SITE_ID */
                       AND L.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 전극 -> 조립 */
                       AND L.VALID_YN    = 'Y'
                       AND A.YYYYMMDD    = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID  = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , L.SEGMENT1
                            , L.ATTRIBUTE1
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.PALLET_ID
                            , A.ELECTRODE_VERSION
                            , A.STORAGE_ID
                            , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD')
                            , A.STOCK_STATUS
                            , A.PACKING_STATUS_ELEC

                     UNION ALL
                    /* 전극 OWMS  (TYPE : E) */
                    SELECT 'OWMS'                  AS SOURCE_TYPE
                         , A.COMPANY_ID            AS COMPANY_ID
                         , A.YYYYMMDD              AS PLAN_START_YYYYMMDD
                         , A.DIVISION_ID           AS DIVISION_ID
                         , 'E'                     AS TYPE    /* E:전극, A:조립 */
                         , A.FROM_SITE             AS FROM_SITE
                         , A.PLANT_ID              AS PLANT_ID
                         , A.ITEM_ID               AS ITEM_ID
                         , A.LOT_ID                AS LOT_ID
                         , A.PALLET_ID             AS PALLET_ID
                         , A.ELECTRODE_VERSION     AS VERSION
                         , A.STORAGE_ID            AS STORAGE_ID
                         , '-'                     AS OPERATION_ID
                         , 0                       AS IWMS_QTY
                         , 0                       AS GMES_QTY
                         , SUM(A.STOCK_QTY)        AS OWMS_QTY
                         , SUM(A.STOCK_QTY)        AS TOT_QTY
                         , NULL                    AS IWMS_HOLD_YN
                         , 0                       AS IWMS_HOLD_CNT
                         , NULL                    AS GMES_HOLD_YN
                         , 0                       AS GMES_HOLD_CNT
                         , NULL                    AS QMS_HOLD_YN
                         , 0                       AS QMS_HOLD_CNT
                         , CASE WHEN A.STOCK_STATUS = '40' THEN 'Y' ELSE 'N' END        AS OWMS_HOLD_YN   /* STOCK STATUS : 40 (품질HOLD) */
                         , SUM(CASE WHEN A.STOCK_STATUS = '40' THEN 1 ELSE 0 END)        AS OWMS_HOLD_CNT
                         , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD') AS EXPIRATION_DATE
                         , A.PACKING_STATUS_ELEC   AS PACKAGE_TYPE
                      FROM SSP_DNM_OWMS_STOCK_EE A
                     WHERE A.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.YYYYMMDD
                            , A.DIVISION_ID
                            , A.FROM_SITE
                            , A.PLANT_ID
                            , A.ITEM_ID
                            , A.LOT_ID
                            , A.PALLET_ID
                            , A.ELECTRODE_VERSION
                            , A.STORAGE_ID
                            , TO_CHAR(A.EXPIRATION_DATE, 'YYYYMMDD')
                            , A.STOCK_STATUS
                            , A.PACKING_STATUS_ELEC
                   ) X
             GROUP BY X.COMPANY_ID
                    , X.PLAN_START_YYYYMMDD
                    , X.DIVISION_ID
                    , X.TYPE
                    , X.FROM_SITE
                    , X.PLANT_ID
                    , X.ITEM_ID
                    , X.LOT_ID
                    , X.PALLET_ID
                    , X.VERSION
                    , X.STORAGE_ID
                    , X.OPERATION_ID
                    , X.EXPIRATION_DATE;

            DELETE FROM SSP_ANL_STOCK_EE_C
             WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
               AND COMPANY_ID          = V_C_COMPANY_ID;

            /* 이전 데이터 비교 후 INSERT
               원본 FULL OUTER JOIN -> (+) 로 표현 불가하여 ANSI FULL OUTER JOIN 유지 */
            INSERT INTO SSP_ANL_STOCK_EE_C
                 ( COMPANY_ID
                 , PLAN_START_YYYYMMDD
                 , DIVISION_ID
                 , TYPE
                 , FROM_SITE
                 , PLANT_ID
                 , ITEM_ID
                 , LOT_ID
                 , PALLET_ID
                 , VERSION
                 , STORAGE_ID
                 , OPERATION_ID
                 , CHANGE_STATUS
                 , IWMS_QTY
                 , GMES_QTY
                 , OWMS_QTY
                 , TOT_QTY
                 , AVAILABLE_YN
                 , IWMS_HOLD_YN
                 , GMES_HOLD_YN
                 , QMS_HOLD_YN
                 , OWMS_HOLD_YN
                 , EXPIRATION_DATE
                 , PACKAGE_TYPE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT NVL(A.COMPANY_ID      , B.COMPANY_ID)       AS COMPANY_ID
                 , V_PLAN_START_YYYYMMDD                       AS PLAN_START_YYYYMMDD
                 , NVL(A.DIVISION_ID     , B.DIVISION_ID)      AS DIVISION_ID
                 , NVL(A.TYPE            , B.TYPE)             AS TYPE
                 , NVL(A.FROM_SITE       , B.FROM_SITE)        AS FROM_SITE
                 , NVL(A.PLANT_ID        , B.PLANT_ID)         AS PLANT_ID
                 , NVL(A.ITEM_ID         , B.ITEM_ID)          AS ITEM_ID
                 , NVL(A.LOT_ID          , B.LOT_ID)           AS LOT_ID
                 , NVL(A.PALLET_ID       , B.PALLET_ID)        AS PALLET_ID
                 /* START [E20260804-000830] MES 재고 부가정보 Data Type varchar Length 정렬 */
                 /* 원본,      ISNULL(LEFT(A.VERSION,10)         , LEFT(B.VERSION,10)             )  AS VERSION */
                 , NVL(A.VERSION         , B.VERSION)          AS VERSION
                 /* END [E20260804-000830] MES 재고 부가정보 Data Type varchar Length 정렬 */
                 , NVL(A.STORAGE_ID      , B.STORAGE_ID)       AS STORAGE_ID
                 , NVL(A.OPERATION_ID    , B.OPERATION_ID)     AS OPERATION_ID
                 , CASE WHEN B.AVAILABLE_YN IS NULL THEN 'N'  /* 신규 */
                        ELSE CASE WHEN A.AVAILABLE_YN IS NULL THEN 'D'  /* 삭제 */
                                  ELSE CASE WHEN A.AVAILABLE_YN <> B.AVAILABLE_YN THEN 'C'  /* 변경 */
                                            ELSE 'X'  /* 변경없음 */
                                       END
                             END
                   END                                         AS CHANGE_STATUS
                 , NVL(A.IWMS_QTY        , B.IWMS_QTY)         AS IWMS_QTY
                 , NVL(A.GMES_QTY        , B.GMES_QTY)         AS GMES_QTY
                 , NVL(A.OWMS_QTY        , B.OWMS_QTY)         AS OWMS_QTY
                 , NVL(A.TOT_QTY         , B.TOT_QTY)          AS TOT_QTY
                 , NVL(A.AVAILABLE_YN    , B.AVAILABLE_YN)     AS AVAILABLE_YN
                 , NVL(A.IWMS_HOLD_YN    , B.IWMS_HOLD_YN)     AS IWMS_HOLD_YN
                 , NVL(A.GMES_HOLD_YN    , B.GMES_HOLD_YN)     AS GMES_HOLD_YN
                 , NVL(A.QMS_HOLD_YN     , B.QMS_HOLD_YN)      AS QMS_HOLD_YN
                 , NVL(A.OWMS_HOLD_YN    , B.OWMS_HOLD_YN)     AS OWMS_HOLD_YN
                 , NVL(A.EXPIRATION_DATE , B.EXPIRATION_DATE)  AS EXPIRATION_DATE
                 , NVL(A.PACKAGE_TYPE    , B.PACKAGE_TYPE)     AS PACKAGE_TYPE
                 , NVL(B.CREATED_BY      , V_BATCH_USER)       AS CREATED_BY
                 , NVL(B.CREATION_DATE   , SYSDATE)            AS CREATION_DATE
                 , NVL(B.LAST_UPDATED_BY , V_BATCH_USER)       AS LAST_UPDATED_BY
                 , NVL(B.LAST_UPDATE_DATE, SYSDATE)            AS LAST_UPDATE_DATE
              FROM GT_SPEE_NEW_STOCK_EE A
                   FULL OUTER JOIN (
                                    /* 이전 정보 */
                                    SELECT IA.COMPANY_ID
                                         , IA.PLAN_START_YYYYMMDD
                                         , IA.DIVISION_ID
                                         , IA.TYPE
                                         , IA.FROM_SITE
                                         , IA.PLANT_ID
                                         , IA.ITEM_ID
                                         , IA.LOT_ID
                                         , IA.PALLET_ID
                                         , IA.VERSION
                                         , IA.STORAGE_ID
                                         , IA.OPERATION_ID
                                         , IA.CHANGE_STATUS
                                         , IA.IWMS_QTY
                                         , IA.GMES_QTY
                                         , IA.OWMS_QTY
                                         , IA.TOT_QTY
                                         , IA.AVAILABLE_YN
                                         , IA.IWMS_HOLD_YN
                                         , IA.GMES_HOLD_YN
                                         , IA.QMS_HOLD_YN
                                         , IA.OWMS_HOLD_YN
                                         , IA.EXPIRATION_DATE
                                         , IA.PACKAGE_TYPE
                                         , IA.CREATED_BY
                                         , IA.CREATION_DATE
                                         , IA.LAST_UPDATED_BY
                                         , IA.LAST_UPDATE_DATE
                                      FROM SSP_ANL_STOCK_EE_C IA
                                     WHERE IA.PLAN_START_YYYYMMDD = (SELECT MAX(XA.PLAN_START_YYYYMMDD)
                                                                       FROM SSP_ANL_STOCK_EE_C XA
                                                                      WHERE 1 = 1
                                                                        AND XA.PLAN_START_YYYYMMDD < V_PLAN_START_YYYYMMDD
                                                                        AND XA.COMPANY_ID          = V_C_COMPANY_ID)
                                       AND IA.COMPANY_ID     = V_C_COMPANY_ID
                                       AND IA.CHANGE_STATUS <> 'D'  /* 삭제된건 제외 */
                                   ) B
                ON B.COMPANY_ID      = A.COMPANY_ID
               AND B.DIVISION_ID     = A.DIVISION_ID
               AND B.TYPE            = A.TYPE
               AND B.FROM_SITE       = A.FROM_SITE
               AND B.PLANT_ID        = A.PLANT_ID
               AND B.ITEM_ID         = A.ITEM_ID
               AND B.LOT_ID          = A.LOT_ID
               AND B.PALLET_ID       = A.PALLET_ID
               AND B.VERSION         = A.VERSION
               AND B.STORAGE_ID      = A.STORAGE_ID
               AND B.EXPIRATION_DATE = A.EXPIRATION_DATE
               AND B.OPERATION_ID    = A.OPERATION_ID;

            /* DELETE 상태 삭제 , 0 인것 삭제 */
            DELETE FROM SSP_ANL_STOCK_EE_C
             WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
               AND COMPANY_ID          = V_C_COMPANY_ID
               AND (CHANGE_STATUS = 'D' OR TOT_QTY = 0);

            /*-------------------------------------------------------------------------------------------------------------
            1-1.SSP_ANL_BOH_CUTOFF_EE
                FP PANCAKE SIMULATION BOH ([LGCE_FP_TR].[DBO].[IF_SSP_FP_PANCAKE_SIMUL_WIP_V] )
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_FP_BOH;

            /* 전극 SITE 기준 재고 ( PLAN용: 전극기준 ) */
            INSERT INTO GT_SPEE_FP_BOH
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , TOT_BOH_QTY
                 , JR_BOH_QTY
                 , PC_BOH_QTY
                 , TOT_BOH_QTY_TO_PCM
                 , JR_BOH_QTY_TO_PCM
                 , PC_BOH_QTY_TO_PCM
                 , TOT_BOH_QTY_TO_CELL
                 , JR_BOH_QTY_TO_CELL
                 , PC_BOH_QTY_TO_CELL
                 , OP_LT
                 , MEASURE_TYPE )
            SELECT T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , T.TOT_BOH_QTY
                 , T.JR_BOH_QTY
                 , T.PC_BOH_QTY
                 , T.TOT_BOH_QTY_TO_PCM
                 , T.JR_BOH_QTY_TO_PCM
                 , T.PC_BOH_QTY_TO_PCM
                 , T.TOT_BOH_QTY_TO_CELL
                 , T.JR_BOH_QTY_TO_CELL
                 , T.PC_BOH_QTY_TO_CELL
                 , T.OP_LT
                 , T.MEASURE_TYPE
              FROM (
                    /* 원본: A LEFT OUTER JOIN L ... JOIN E ON E.PLANT_ID = L.SEGMENT4 (L 이 없으면 E 조인에서 탈락 = 원본과 같음)
                       ISNULL(E.ELECTRODE_POST_OPER_LT, 1) : 컬럼이 VARCHAR2 -> NVL(.., '1') (원본 ISNULL 도 첫 인자 타입) */
                    SELECT A.COMPANY_ID
                         , A.DIVISION_ID
                         , L.SEGMENT4              AS PLANT_ID   /* A.PLANT_ID */
                         , E.SCM_SITE_ID
                         , E.MODEL_ID
                         , A.ITEM_ID
                         , SUM(CEIL(A.TOT_QTY))    AS TOT_BOH_QTY
                         , 0                       AS JR_BOH_QTY
                         , 0                       AS PC_BOH_QTY
                         , SUM(CEIL(A.TOT_QTY * NVL(E.CONVERT_TO_PCM, 1)))  AS TOT_BOH_QTY_TO_PCM
                         , 0                       AS JR_BOH_QTY_TO_PCM
                         , 0                       AS PC_BOH_QTY_TO_PCM
                         , SUM(CEIL(A.TOT_QTY * NVL(E.CONVERT_TO_CELL, 1))) AS TOT_BOH_QTY_TO_CELL
                         , 0                       AS JR_BOH_QTY_TO_CELL
                         , 0                       AS PC_BOH_QTY_TO_CELL
                         , NVL(E.ELECTRODE_POST_OPER_LT, '1') AS OP_LT
                         , 'P'                     AS MEASURE_TYPE
                      FROM SSP_ANL_STOCK_EE_C A
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SSP_MST_SITE_ITEM_EE_V E
                     WHERE L.SEGMENT3(+)         = A.DIVISION_ID  /* 전극 DIVISION */
                    /* AND L.SEGMENT4    = A.PLANT_ID     -- 전극 PLANT_ID */
                       AND L.ATTRIBUTE2(+)       = A.FROM_SITE    /* 전극 SCM_SITE_ID */
                       AND E.DIVISION_ID         = A.DIVISION_ID
                       AND E.PLANT_ID            = L.SEGMENT4     /* A.PLANT_ID */
                       AND E.ITEM_ID             = A.ITEM_ID
                       AND EXISTS (SELECT 1
                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                    WHERE 1 = 1
                                      AND B.SEGMENT1    = A.PLANT_ID    /* 'R' 인 경우 @TO_PLANT */
                                      AND B.SEGMENT2    = A.FROM_SITE   /* 'R' 인 경우 @TO_SITE */
                                      AND B.SEGMENT3    = A.STORAGE_ID  /* 'R' 인 경우 @TO_SITE */
                                      AND B.LOOKUP_TYPE = 'ELECTRODE_SHIP_STORAGE'
                                      AND B.VALID_YN    = 'Y'
                                      AND B.SEGMENT4    = 'P')          /* 'R' 인 경우 REQUEST 에 사용 */
                       AND L.LOOKUP_TYPE(+)      = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 전극-> 조립 */
                       AND L.VALID_YN(+)         = 'Y'
                       AND A.AVAILABLE_YN       <> 'N'
                       AND A.TYPE                = 'E'
                       AND A.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID          = V_C_COMPANY_ID
                     GROUP BY A.COMPANY_ID
                            , A.DIVISION_ID
                            , L.SEGMENT4  /* A.PLANT_ID */
                            , E.SCM_SITE_ID
                            , E.MODEL_ID
                            , A.ITEM_ID
                            , E.CONVERT_TO_PCM
                            , E.CONVERT_TO_CELL
                            , NVL(E.ELECTRODE_POST_OPER_LT, '1')

                     UNION ALL

                    SELECT S.COMPANY_ID
                         , S.DIVISION_ID
                         , S.PLANT_ID
                         , S.SCM_SITE_ID
                         , E.MODEL_ID
                         , A.ITEM_ID
                         , SUM(CEIL(A.TOT_QTY))    AS TOT_BOH_QTY
                         , 0                       AS JR_BOH_QTY
                         , 0                       AS PC_BOH_QTY
                         , SUM(CEIL(A.TOT_QTY * NVL(E.CONVERT_TO_PCM, 1)))  AS TOT_BOH_QTY_TO_PCM
                         , 0                       AS JR_BOH_QTY_TO_PCM
                         , 0                       AS PC_BOH_QTY_TO_PCM
                         , SUM(CEIL(A.TOT_QTY * NVL(E.CONVERT_TO_CELL, 1))) AS TOT_BOH_QTY_TO_CELL
                         , 0                       AS JR_BOH_QTY_TO_CELL
                         , 0                       AS PC_BOH_QTY_TO_CELL
                         , NVL(E.ELECTRODE_POST_OPER_LT, '1') AS OP_LT
                         , 'R'                     AS MEASURE_TYPE
                      FROM SSP_ANL_STOCK_EE_C A
                         , SSP_MST_SITE_ITEM_EE_V E
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SCM_MST_SITE S
                     WHERE E.DIVISION_ID         = A.DIVISION_ID
                       AND E.PLANT_ID            = A.PLANT_ID
                       AND E.ITEM_ID             = A.ITEM_ID
                       AND L.SEGMENT3            = A.DIVISION_ID  /* 전극 DIVISION */
                       AND L.SEGMENT4            = A.PLANT_ID     /* 전극 PLANT_ID */
                       AND L.ATTRIBUTE2          = A.FROM_SITE    /* 전극 SCM_SITE_ID */
                       AND S.DIVISION_ID         = L.SEGMENT1     /* 조립 DIVISION */
                       AND S.PLANT_ID            = L.SEGMENT2     /* 조립 PLANT_ID */
                       AND S.SCM_SITE_ID         = L.ATTRIBUTE1   /* 조립 SCM_SITE_ID */
                       AND EXISTS (SELECT 1
                                     FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                    WHERE 1 = 1
                                      AND B.SEGMENT1    = S.PLANT_ID
                                      AND B.SEGMENT2    = S.SCM_SITE_ID
                                      AND B.SEGMENT3    = A.STORAGE_ID
                                      AND B.LOOKUP_TYPE = 'ELECTRODE_SHIP_STORAGE'
                                      AND B.VALID_YN    = 'Y'
                                      AND B.SEGMENT4    = 'R')          /* 'R' 인 경우 REQUEST 에 사용 */
                       AND L.LOOKUP_TYPE         = 'ELECTRODE_ASSY_PLANT_MAPPING'  /* 전극-> 조립 */
                       AND L.VALID_YN            = 'Y'
                       AND A.AVAILABLE_YN       <> 'N'
                       AND A.TYPE                = 'A'
                       AND A.PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
                       AND A.COMPANY_ID          = V_C_COMPANY_ID
                     GROUP BY S.COMPANY_ID
                            , S.DIVISION_ID
                            , S.PLANT_ID
                            , S.SCM_SITE_ID
                            , E.MODEL_ID
                            , A.ITEM_ID
                            , E.CONVERT_TO_PCM
                            , E.CONVERT_TO_CELL
                            , NVL(E.ELECTRODE_POST_OPER_LT, '1')
                   ) T;

            DELETE FROM SSP_ANL_BOH_CUTOFF_EE
             WHERE CUTOFF_DATE = V_PLAN_START_YYYYMMDD
               AND COMPANY_ID  = V_C_COMPANY_ID;

            INSERT INTO SSP_ANL_BOH_CUTOFF_EE
                 ( CUTOFF_DATE
                 , COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , TOT_BOH_QTY
                 , JR_BOH_QTY
                 , PC_BOH_QTY
                 , TOT_BOH_QTY_TO_PCM
                 , JR_BOH_QTY_TO_PCM
                 , PC_BOH_QTY_TO_PCM
                 , TOT_BOH_QTY_TO_CELL
                 , JR_BOH_QTY_TO_CELL
                 , PC_BOH_QTY_TO_CELL
                 , OP_LT
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT V_PLAN_START_YYYYMMDD  AS CUTOFF_DATE
                 , T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , T.MEASURE_TYPE
                 , T.TOT_BOH_QTY          AS TOT_BOH_QTY
                 , T.JR_BOH_QTY           AS JR_BOH_QTY
                 , T.PC_BOH_QTY           AS PC_BOH_QTY
                 , T.TOT_BOH_QTY_TO_PCM
                 , T.JR_BOH_QTY_TO_PCM
                 , T.PC_BOH_QTY_TO_PCM
                 , T.TOT_BOH_QTY_TO_CELL
                 , T.JR_BOH_QTY_TO_CELL
                 , T.PC_BOH_QTY_TO_CELL
                 , T.OP_LT
                 , V_BATCH_USER
                 , SYSDATE
                 , V_BATCH_USER
                 , SYSDATE
              FROM GT_SPEE_FP_BOH T
             WHERE T.COMPANY_ID = V_C_COMPANY_ID;

            /*-------------------------------------------------------------------------------------------------------------
            1-2.#TMP_FP_PLAN
                FP PANCAKE SIMULATION PLAN ([LGCE_FP_TR].[DBO].[IF_SSP_FP_PANCAKE_SIMUL_PLAN_V] )
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_FP_PLAN_RAW;

            /* ※ SSP_DNM_FP_PANCAKE_SIMUL_PLAN_V_SN : 로컬 Oracle 에 없음 (res/B03, B04) -> 이 문장 때문에 컴파일 오류(ORA-00942) 예상.
                  우회하지 않고 원본 그대로 둠 (시노님/원천 뷰 생성은 데이터 동기화·FP 담당 결정 사항)
                  PLAN_DATE 타입 미확인 : 원본 CONVERT(CHAR(8), P.PLAN_DATE, 112) 사용으로 DATE 로 가정 -> 문자 변수는 TO_DATE 로 비교 */
            INSERT INTO GT_SPEE_FP_PLAN_RAW
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , ITEM_ID
                 , ASSY_PLANT_ID
                 , YYYYMMDD
                 , NPC_PLAN_QTY
                 , COATER_PLAN_QTY
                 , P_COATER_PLAN_QTY )
            SELECT P.COMPANY_ID                        AS COMPANY_ID
                 , P.DIVISION_ID                       AS DIVISION_ID
                 , P.PLANT_ID                          AS PLANT_ID
                 , P.ITEM_ID                           AS ITEM_ID
                 , P.ASSY_PLANT_ID                     AS ASSY_PLANT_ID
                 , TO_CHAR(P.PLAN_DATE, 'YYYYMMDD')    AS YYYYMMDD
                 , ROUND(SUM(P.ASSY_PC_REQ_QTY), 10)   AS NPC_PLAN_QTY   /* ASSY 필요수량 */
                 , ROUND(SUM(P.PLAN_QTY), 10)          AS COATER_PLAN_QTY
                 , ROUND(SUM(P.POST_PLAN_QTY), 10)     AS P_COATER_PLAN_QTY
              FROM SSP_DNM_FP_PANCAKE_SIMUL_PLAN_V_SN P
             WHERE 1 = 1
               AND P.PLAN_DATE >= TO_DATE(V_RESULT_PLAN_START_YYYYMMDD, 'YYYYMMDD')
               AND P.PLAN_DATE <  TO_DATE(V_PLAN_END_YYYYMMDD, 'YYYYMMDD')
             GROUP BY P.COMPANY_ID
                    , P.DIVISION_ID
                    , P.PLANT_ID
                    , P.ITEM_ID
                    , P.ASSY_PLANT_ID
                    , P.PLAN_DATE;

            DELETE FROM GT_SPEE_FP_PLAN;

            /* 조립 SITE 기준
               원본: X JOIN E / LEFT OUTER JOIN L / JOIN SA ON SA.PLANT_ID = ISNULL(X.ASSY_PLANT_ID, L.SEGMENT2) */
            INSERT INTO GT_SPEE_FP_PLAN
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , YYYYMMDD
                 , NPC_PLAN_QTY
                 , COATER_PLAN_QTY
                 , P_COATER_PLAN_QTY
                 , MEASURE_TYPE )
            SELECT SA.COMPANY_ID
                 , SA.DIVISION_ID
                 , SA.PLANT_ID
                 , SA.SCM_SITE_ID
                 , E.MODEL_ID
                 , X.ITEM_ID
                 , X.YYYYMMDD
                 , ROUND(X.NPC_PLAN_QTY, 10)      AS NPC_PLAN_QTY
                 , ROUND(X.COATER_PLAN_QTY, 10)   AS COATER_PLAN_QTY
                 , ROUND(X.P_COATER_PLAN_QTY, 10) AS P_COATER_PLAN_QTY
                 , 'R'
              FROM GT_SPEE_FP_PLAN_RAW X
                 , SSP_MST_SITE_ITEM_EE_V E
                 , SCM_ADM_LOOKUP_MASTER_DETAIL L
                 , SCM_MST_SITE SA
             WHERE E.DIVISION_ID        = X.DIVISION_ID
               AND E.PLANT_ID           = X.PLANT_ID
               AND E.ITEM_ID            = X.ITEM_ID
               AND L.SEGMENT3(+)        = X.DIVISION_ID  /* 전극 DIVISION */
               AND L.SEGMENT4(+)        = X.PLANT_ID     /* 전극 PLANT_ID */
               AND SA.PLANT_ID          = NVL(X.ASSY_PLANT_ID, L.SEGMENT2)  /* ASSY_PLANT_ID가 없을 경우 전극의 조립 PLANT */
               AND L.LOOKUP_TYPE(+)     = 'ELECTRODE_ASSY_PLANT_MAPPING'
               AND L.VALID_YN(+)        = 'Y'
               AND SA.OPERATION_GROUP   = 'A'
               AND SA.COMPANY_ID        = V_C_COMPANY_ID;

            /* 전극 SITE 기준
               전극 SITE <-> 조립 SITE 가 MAPPING 후 조립 SITE =  FP의 ASSY_PLANT_ID 가 NULL 과 전극<-->조립 Mapping되는 조립 PLANT와 동일한 것 */
            INSERT INTO GT_SPEE_FP_PLAN
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , YYYYMMDD
                 , NPC_PLAN_QTY
                 , COATER_PLAN_QTY
                 , P_COATER_PLAN_QTY
                 , MEASURE_TYPE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , E.SCM_SITE_ID
                 , E.MODEL_ID
                 , X.ITEM_ID
                 , X.YYYYMMDD
                 , ROUND(X.NPC_PLAN_QTY, 10)      AS NPC_PLAN_QTY
                 , ROUND(X.COATER_PLAN_QTY, 10)   AS COATER_PLAN_QTY
                 , ROUND(X.P_COATER_PLAN_QTY, 10) AS P_COATER_PLAN_QTY
                 , 'P'
              FROM GT_SPEE_FP_PLAN_RAW X
                 , SSP_MST_SITE_ITEM_EE_V E
                 , SCM_ADM_LOOKUP_MASTER_DETAIL L
             WHERE E.DIVISION_ID    = X.DIVISION_ID
               AND E.PLANT_ID       = X.PLANT_ID
               AND E.ITEM_ID        = X.ITEM_ID
               AND L.SEGMENT3(+)    = X.DIVISION_ID  /* 전극 DIVISION */
               AND L.SEGMENT4(+)    = X.PLANT_ID     /* 전극 PLANT_ID */
               AND L.LOOKUP_TYPE(+) = 'ELECTRODE_ASSY_PLANT_MAPPING'
               AND L.VALID_YN(+)    = 'Y'
               AND X.COMPANY_ID     = V_C_COMPANY_ID
               AND L.SEGMENT2       = NVL(X.ASSY_PLANT_ID, L.SEGMENT2);

            /*-------------------------------------------------------------------------------------------------------------
            1-3.#TMP_SCP_PROD_PLAN
                SCP_ANL_PRODUCTION_PLAN ,FN PLAN
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_SCP_PROD_PLAN;

            /* SCP EE FINAL PLAN INFO : 원본 루프 안 DECLARE @v = '' / 'FN' / 0 -> 회사마다 다시 초기화 */
            V_SCP_PLAN_START_YYYYMMDD := NULL;
            V_SCP_PLAN_TYPE           := 'FN';
            V_SCP_SEQ                 := 0;

            /* 원본 SELECT TOP 1 @v.. = .. ORDER BY PLAN_START_YYYYMMDD DESC, PLAN_TYPE_ORDER DESC, PLAN_SEQ DESC
               - 0행이면 변수 유지 -> NO_DATA_FOUND 만 처리
               - MSSQL DESC 는 NULL 을 마지막에 둠 -> Oracle 은 DESC 시 NULL 이 먼저 -> PLAN_TYPE_ORDER(NULL 허용) 에 NULLS LAST
               - NVARCHAR(8)/(30) 변수 대입 잘림 -> SUBSTR */
            BEGIN
                SELECT SUBSTR(A.PLAN_START_YYYYMMDD, 1, 8)
                     , SUBSTR(A.PLAN_TYPE, 1, 30)
                     , A.PLAN_SEQ
                  INTO V_SCP_PLAN_START_YYYYMMDD
                     , V_SCP_PLAN_TYPE
                     , V_SCP_SEQ
                  FROM SCP_PLAN_VERSION_V A
                 WHERE 1 = 1
                /*
                   AND    A.DIVISION_ID = CASE WHEN @c_company_id = 'G670' THEN 'EE_UC'
                                               WHEN @c_company_id = 'G740' THEN 'EE_HM'
                                               WHEN @c_company_id = 'G820' THEN 'EE_ST'
                                               ELSE 'EE' END
                */
                   AND A.DIVISION_ID = CASE WHEN V_C_COMPANY_ID = V_G670 THEN 'EE_UC'
                                            WHEN V_C_COMPANY_ID = V_G740 THEN 'EE_HM'
                                            WHEN V_C_COMPANY_ID = V_G820 THEN 'EE_ST'
                                            WHEN V_C_COMPANY_ID = V_G870 THEN 'EE_HD'
                                            WHEN V_C_COMPANY_ID = V_G880 THEN 'EE_HG'  /* G880 (2025-07-22) */
                                            ELSE 'EE' END
                   AND A.PLAN_CYCLE  = 'WEEKLY'
                   AND A.PLAN_TYPE   = 'FN'
                 ORDER BY A.PLAN_START_YYYYMMDD DESC
                        , A.PLAN_TYPE_ORDER DESC NULLS LAST
                        , A.PLAN_SEQ DESC
                 FETCH FIRST 1 ROWS ONLY;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN
                    NULL;  /* 원본 TOP 1 0행 = 변수 값 유지 */
            END;

            /* 전극 SITE 기준 */
            INSERT INTO GT_SPEE_SCP_PROD_PLAN
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , YYYYMMDD
                 , QTY
                 , MEASURE_TYPE )  /* R (Request) :조립기준, P(plan) : 전극기준 */
            SELECT E.COMPANY_ID              AS COMPANY_ID
                 , E.DIVISION_ID             AS DIVISION_ID
                 , E.PLANT_ID                AS PLANT_ID
                 , E.SCM_SITE_ID             AS SCM_SITE_ID
                 , E.MODEL_ID                AS MODEL_ID
                 , P.ITEM_ID                 AS ITEM_ID
                 , P.YYYYMMDD                AS YYYYMMDD
                 , ROUND(SUM(P.QTY), 10)     AS QTY
                 , 'P'                       AS MEASURE_TYPE
              FROM SCP_ANL_PRODUCTION_PLAN P
                 , SSP_MST_SITE_ITEM_EE_V E
             WHERE E.DIVISION_ID         = P.ORIGIN_DIVISION_ID
               AND E.SCM_SITE_ID         = P.SCM_SITE_ID
               AND E.ITEM_ID             = P.ITEM_ID
            /*
               AND   P.DIVISION_ID         = CASE WHEN @c_company_id = 'G670' THEN 'EE_UC'
                                                  WHEN @c_company_id = 'G740' THEN 'EE_HM'
                                                  WHEN @c_company_id = 'G820' THEN 'EE_ST'
                                                  ELSE 'EE' END
            */
               AND P.OPERATION_GROUP     = 'E'
               AND P.MEASURE             = 'PROD_PLAN_AMEND'
               AND P.QTY                 > 0
               AND P.DIVISION_ID         = CASE WHEN V_C_COMPANY_ID = V_G670 THEN 'EE_UC'
                                                WHEN V_C_COMPANY_ID = V_G740 THEN 'EE_HM'
                                                WHEN V_C_COMPANY_ID = V_G820 THEN 'EE_ST'
                                                WHEN V_C_COMPANY_ID = V_G870 THEN 'EE_HD'
                                                WHEN V_C_COMPANY_ID = V_G880 THEN 'EE_HG'  /* G880 (2025-07-22) */
                                                ELSE 'EE' END
               AND P.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND P.PLAN_TYPE           = V_SCP_PLAN_TYPE
               AND P.SEQ                 = V_SCP_SEQ
               AND P.YYYYMMDD           >= V_RESULT_PLAN_START_YYYYMMDD
               AND P.YYYYMMDD            < V_PLAN_END_YYYYMMDD
               AND E.COMPANY_ID          = V_C_COMPANY_ID
             GROUP BY E.COMPANY_ID
                    , E.DIVISION_ID
                    , E.PLANT_ID
                    , E.SCM_SITE_ID
                    , E.MODEL_ID
                    , P.ITEM_ID
                    , P.YYYYMMDD;

            /* 조립 SITE 기준 */
            INSERT INTO GT_SPEE_SCP_PROD_PLAN
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , YYYYMMDD
                 , QTY
                 , MEASURE_TYPE )  /* R (Request) :조립기준, P(plan) : 전극기준 */
            SELECT S.COMPANY_ID
                 , S.DIVISION_ID
                 , S.PLANT_ID
                 , S.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , T.YYYYMMDD
                 , T.QTY
                 , 'R'
              FROM GT_SPEE_SCP_PROD_PLAN T
                 , SCM_ADM_LOOKUP_MASTER_DETAIL L
                 , SCM_MST_SITE S
             WHERE L.SEGMENT3    = T.DIVISION_ID   /* 전극 DIVISION */
               AND L.SEGMENT4    = T.PLANT_ID      /* 전극 PLANT_ID */
               AND L.ATTRIBUTE2  = T.SCM_SITE_ID   /* 전극 SCM_SITE_ID */
               AND S.DIVISION_ID = L.SEGMENT1      /* 조립 DIVISION */
               AND S.PLANT_ID    = L.SEGMENT2      /* 조립 PLANT_ID */
               AND S.SCM_SITE_ID = L.ATTRIBUTE1    /* 조립 SCM_SITE_ID */
               AND L.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'
               AND L.VALID_YN    = 'Y';

            /*-------------------------------------------------------------------------------------------------------------
            1-4. #TMP_SCP_SHIP_PLAN
                 SCP_ANL_SHIPMENT_PLAN_SEMI FN Plan
                 출하요청을 Default 생성을 위한 SCP 출하타겟 데이터 추출 (FN 기준)
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_SCP_SHIP_PLAN;

            INSERT INTO GT_SPEE_SCP_SHIP_PLAN
                 ( FROM_COMPANY_ID
                 , FROM_DIVISION_ID
                 , FROM_PLANT_ID
                 , FROM_SITE
                 , FROM_SITE_OPERATION_GROUP
                 , TO_COMPANY_ID
                 , TO_DIVISION_ID
                 , TO_PLANT_ID
                 , TO_SITE
                 , TO_SITE_OPERATION_GROUP
                 , MODEL_ID
                 , ITEM_ID
                 , QTY
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT A.FROM_COMPANY_ID
                 , A.FROM_DIVISION_ID
                 , A.FROM_PLANT_ID
                 , A.FROM_SITE
                 , A.FROM_SITE_OPERATION_GROUP
                 , A.TO_COMPANY_ID
                 , A.TO_DIVISION_ID
                 , A.TO_PLANT_ID
                 , A.TO_SITE
                 , A.TO_SITE_OPERATION_GROUP
                 , A.MODEL_ID
                 , A.ITEM_ID
                 , A.QTY
                 , A.BOD_ID
                 , A.ETD_DATE
                 , A.ETA_DATE
              FROM (SELECT FS.COMPANY_ID                AS FROM_COMPANY_ID
                         , FS.DIVISION_ID               AS FROM_DIVISION_ID
                         , FS.PLANT_ID                  AS FROM_PLANT_ID
                         , FS.SCM_SITE_ID               AS FROM_SITE
                         , MAX(FS.OPERATION_GROUP)      AS FROM_SITE_OPERATION_GROUP
                         , TS.COMPANY_ID                AS TO_COMPANY_ID
                         , TS.DIVISION_ID               AS TO_DIVISION_ID
                         , TS.PLANT_ID                  AS TO_PLANT_ID
                         , TS.SCM_SITE_ID               AS TO_SITE
                         , MAX(TS.OPERATION_GROUP)      AS TO_SITE_OPERATION_GROUP
                         , V.MODEL_ID                   AS MODEL_ID
                         , P.ITEM_ID                    AS ITEM_ID
                         , ROUND(SUM(P.QTY), 0)         AS QTY
                         , P.BOD_ID                     AS BOD_ID
                         , P.YYYYMMDD                   AS ETD_DATE
                         , FN_GET_SSP_ETA_DATE(FS.DIVISION_ID, P.BOD_ID, P.YYYYMMDD) AS ETA_DATE
                      FROM SCP_ANL_SHIPMENT_PLAN_SEMI P   /* SCP_ANL_SHIPMENT_PLAN_SEMI P WITH(NOLOCK) */
                         , SCM_MST_SITE FS                /* FROM_SITE 기준 */
                         , SCM_MST_SITE TS                /* TO_SITE 기준 */
                         , SSP_MST_SITE_ITEM_EE_V V
                     WHERE FS.DIVISION_ID       = P.ORIGIN_FROM_DIVISION_ID
                       AND FS.SCM_SITE_ID       = P.FROM_SITE
                       AND TS.DIVISION_ID       = P.ORIGIN_TO_DIVISION_ID
                       AND TS.SCM_SITE_ID       = P.TO_SITE
                       AND V.DIVISION_ID        = P.ORIGIN_FROM_DIVISION_ID
                       AND V.SCM_SITE_ID        = P.FROM_SITE
                       AND V.ITEM_ID            = P.ITEM_ID
                    /*
                       AND   P.DIVISION_ID         = CASE WHEN @c_company_id = 'G670' THEN 'EE_UC'
                                                          WHEN @c_company_id = 'G740' THEN 'EE_HM'
                                                          WHEN @c_company_id = 'G820' THEN 'EE_ST'
                                                          ELSE 'EE' END
                    */
                       AND P.MEASURE            = 'SHIP_PLAN_AMEND'
                       AND P.QTY                > 0
                       AND P.DIVISION_ID        = CASE WHEN V_C_COMPANY_ID = V_G670 THEN 'EE_UC'
                                                       WHEN V_C_COMPANY_ID = V_G740 THEN 'EE_HM'
                                                       WHEN V_C_COMPANY_ID = V_G820 THEN 'EE_ST'
                                                       WHEN V_C_COMPANY_ID = V_G870 THEN 'EE_HD'
                                                       WHEN V_C_COMPANY_ID = V_G880 THEN 'EE_HG'  /* G880 (2025-07-22) */
                                                       ELSE 'EE' END
                       AND P.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
                       AND P.PLAN_TYPE           = V_SCP_PLAN_TYPE
                       AND P.SEQ                 = V_SCP_SEQ
                       AND P.YYYYMMDD           >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_scp_plan_start_yyyymmdd */
                       /* SCP 주단위 생성이여서 생성시점 보다 7일 더 추출 */
                       AND P.YYYYMMDD            < TO_CHAR(TO_DATE(V_PLAN_END_YYYYMMDD, 'YYYYMMDD') + 7, 'YYYYMMDD')  /* @v_plan_end_yyyymmdd */
                       /* AND   FS.COMPANY_ID  IN (  SELECT TOKEN FROM DBO.UF_FX_STRING_SPLIT(@v_company_id,',') ) */
                     GROUP BY FS.COMPANY_ID
                            , FS.DIVISION_ID
                            , FS.PLANT_ID
                            , FS.SCM_SITE_ID
                            , TS.COMPANY_ID
                            , TS.DIVISION_ID
                            , TS.PLANT_ID
                            , TS.SCM_SITE_ID
                            , V.MODEL_ID
                            , P.ITEM_ID
                            , P.BOD_ID
                            , P.YYYYMMDD

                     /* SCP FG 반영 */
                     UNION ALL

                    SELECT IX.FROM_COMPANY_ID
                         , IX.FROM_DIVISION_ID
                         , IX.FROM_PLANT_ID
                         , IX.FROM_SITE
                         , IX.FROM_SITE_OPERATION_GROUP
                         , IX.TO_COMPANY_ID
                         , IX.TO_DIVISION_ID
                         , IX.TO_PLANT_ID
                         , IX.TO_SITE
                         , IX.TO_SITE_OPERATION_GROUP
                         , IX.MODEL_ID
                         , IX.ITEM_ID
                         , ROUND(SUM(IX.QTY), 0)  AS QTY
                         , IX.BOD_ID
                         , IX.ETD_DATE
                         , IX.ETA_DATE
                      FROM (
                            /* 원본 CASE WHEN ISNULL(T.COMPANY_ID, '-') = '' THEN '-' ELSE ISNULL(T.COMPANY_ID, '-') END
                               -> NULL·빈값(공백 포함, MSSQL '' = ' ') 이면 '-' */
                            SELECT F.COMPANY_ID                  AS FROM_COMPANY_ID
                                 , F.DIVISION_ID                 AS FROM_DIVISION_ID
                                 , F.PLANT_ID                    AS FROM_PLANT_ID
                                 , F.SCM_SITE_ID                 AS FROM_SITE
                                 , F.OPERATION_GROUP             AS FROM_SITE_OPERATION_GROUP
                                 , CASE WHEN TRIM(T.COMPANY_ID) IS NULL THEN '-' ELSE T.COMPANY_ID END AS TO_COMPANY_ID
                                 , T.DIVISION_ID                 AS TO_DIVISION_ID
                                 , NVL(T.PLANT_ID, '-')          AS TO_PLANT_ID
                                 , T.SCM_SITE_ID                 AS TO_SITE
                                 , NVL(T.OPERATION_GROUP, '-')   AS TO_SITE_OPERATION_GROUP
                                 , V.MODEL_ID                    AS MODEL_ID
                                 , A.ITEM_ID                     AS ITEM_ID
                                 , A.ALLOCATION_QTY              AS QTY
                                 , B.BOD_ID                      AS BOD_ID
                                 , B.YYYYMMDD                    AS ETD_DATE
                                 , FN_GET_SSP_ETA_DATE(F.DIVISION_ID, B.BOD_ID, B.YYYYMMDD) AS ETA_DATE
                              FROM SCP_OPT_SHIPMENT_PLAN_PEGGING_V A
                                 , SCP_OPT_SHIPMENT_PLAN_V B
                                 , SCP_MST_BOD_N_V C
                                 , SCM_MST_SITE F              /* FROM_SITE 기준 */
                                 , SCM_MST_SITE T              /* TO_SITE 기준 */
                                 , SSP_MST_SITE_ITEM_EE_V V
                             WHERE 1 = 1
                               AND B.DIVISION_ID(+)         = A.DIVISION_ID
                               AND B.PLAN_START_YYYYMMDD(+) = A.PLAN_START_YYYYMMDD
                               AND B.PLAN_TYPE(+)           = A.PLAN_TYPE
                               AND B.SEQ(+)                 = A.SEQ
                               AND B.ORDER_ID(+)            = A.ORDER_ID
                               AND C.DIVISION_ID(+)         = B.ORIGIN_FROM_DIVISION_ID
                               AND C.BOD_ID(+)              = B.BOD_ID
                               AND F.SCM_SITE_ID            = B.FROM_SITE
                               AND F.DIVISION_ID            = B.ORIGIN_FROM_DIVISION_ID
                               AND T.SCM_SITE_ID            = B.TO_SITE
                               AND T.DIVISION_ID            = B.ORIGIN_TO_DIVISION_ID
                               AND V.DIVISION_ID            = F.DIVISION_ID
                               AND V.SCM_SITE_ID            = F.SCM_SITE_ID
                               AND V.ITEM_ID                = A.ITEM_ID
                               AND B.MEASURE(+)             = 'SHIP_PLAN'
                               AND B.SEMI_YN(+)             = 'N'
                               AND B.OPERATION_GROUP(+)     = 'E'
                            /*
                               AND A.DIVISION_ID            = CASE WHEN @c_company_id = 'G670' THEN 'EE_UC'
                                                                   WHEN @c_company_id = 'G740' THEN 'EE_HM'
                                                                   WHEN @c_company_id = 'G820' THEN 'EE_ST'
                                                                   ELSE 'EE' END
                            */
                               AND A.ALLOCATION_QTY         > 0
                               AND B.DIVISION_ID            IS NOT NULL
                               AND A.DIVISION_ID            = CASE WHEN V_C_COMPANY_ID = V_G670 THEN 'EE_UC'
                                                                   WHEN V_C_COMPANY_ID = V_G740 THEN 'EE_HM'
                                                                   WHEN V_C_COMPANY_ID = V_G820 THEN 'EE_ST'
                                                                   WHEN V_C_COMPANY_ID = V_G870 THEN 'EE_HD'
                                                                   WHEN V_C_COMPANY_ID = V_G880 THEN 'EE_HG'  /* G880 (2025-07-22) */
                                                                   ELSE 'EE' END
                               AND A.PLAN_START_YYYYMMDD    = V_SCP_PLAN_START_YYYYMMDD
                               AND A.PLAN_TYPE              = V_SCP_PLAN_TYPE
                               AND A.SEQ                    = V_SCP_SEQ
                               AND B.YYYYMMDD              >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_scp_plan_start_yyyymmdd */
                               AND B.YYYYMMDD               < TO_CHAR(TO_DATE(V_PLAN_END_YYYYMMDD, 'YYYYMMDD') + 7, 'YYYYMMDD')  /* @v_plan_end_yyyymmdd */
                               /* AND F.COMPANY_ID  IN (  SELECT TOKEN FROM DBO.UF_FX_STRING_SPLIT(@v_company_id,',') ) */
                           ) IX
                     GROUP BY IX.FROM_COMPANY_ID
                            , IX.FROM_DIVISION_ID
                            , IX.FROM_PLANT_ID
                            , IX.FROM_SITE
                            , IX.FROM_SITE_OPERATION_GROUP
                            , IX.TO_COMPANY_ID
                            , IX.TO_DIVISION_ID
                            , IX.TO_PLANT_ID
                            , IX.TO_SITE
                            , IX.TO_SITE_OPERATION_GROUP
                            , IX.MODEL_ID
                            , IX.ITEM_ID
                            , IX.BOD_ID
                            , IX.ETD_DATE
                            , IX.ETA_DATE
                   ) A
             WHERE 1 = 1;

            /*-------------------------------------------------------------------------------------------------------------
            1-4-1. 출하대상 (LOOKUP) 확인 및 자동 등록 ELECTRODE_SHIP_FROM_TO
            -- #TMP_SCP_SHIP_PLAN FROM_SITE , TO_SITE 와 LOOKUP 등록된 FROM_SITE , TO_SITE 비교하여 LOOKUP에 없으면 LOOKUP자동 등록
            -- 등록대상  전극SITE ->  셀SITE 이면서 FROM_SITE 와 TO_SITE의 COMPANY가 다른것
            --------------------------------------------------------------------------------------------------------------*/

            /* 전극출하대상에 없는 SCP 출하계획이 있는 경우 전극출하대상 LOOKUP에 자동 신규 추가 함
               단, SALES_COMPANY_ID(3자거래 대상)는 PI담당자가 추가 입력해야 해서 제외 함(시스템판단로직 불가)
               VALID_YN N으로 설정된값은 추가 대상이 아님(VALID_YN 관계없이 비교하여 없으면 신규생성함) */
            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL
                 ( LOOKUP_TYPE
                 , SEGMENT1     /* FROM_COMPANY_ID */
                 , SEGMENT2     /* FROM_DIVISION_ID */
                 , SEGMENT3     /* FROM_SITE */
                 , SEGMENT4     /* TO_COMPANY_ID */
                 , SEGMENT5     /* TO_DIVISION_ID */
                 , ATTRIBUTE1   /* TO_SITE */
                 , DISPLAY_SEQ
                 , VALID_YN
                 , DESCRIPTION
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT DISTINCT
                   'ELECTRODE_SHIP_FROM_TO'
                 , T.FROM_COMPANY_ID
                 , T.FROM_DIVISION_ID
                 , T.FROM_SITE
                 , T.TO_COMPANY_ID
                 , T.TO_DIVISION_ID
                 , T.TO_SITE
                 , 10                     /* DISPLAY_SEQ */
                 , 'Y'                    /* VALID_YN */
                 , 'System Auto Create'   /* DESCRIPTION */
                 , 'ssp_batch'            /* CREATED_BY   @v_batch_user */
                 , SYSDATE                /* CREATION_DATE */
                 , 'ssp_batch'            /* LAST_UPDATED_BY  @v_batch_user */
                 , SYSDATE                /* LAST_UPDATE_DATE */
              FROM GT_SPEE_SCP_SHIP_PLAN T
             WHERE 1 = 1
               /* 전극 출하대상 LOOKUP에 등록되지 않은 FROM,TO SITE */
               AND NOT EXISTS (SELECT 1   /* 전극출하대상 (원본 SELECT *) */
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                                WHERE 1 = 1
                                  AND L.SEGMENT1    = T.FROM_COMPANY_ID
                                  AND L.SEGMENT2    = T.FROM_DIVISION_ID
                                  AND L.SEGMENT3    = T.FROM_SITE
                                  AND L.SEGMENT4    = T.TO_COMPANY_ID
                                  AND L.SEGMENT5    = T.TO_DIVISION_ID
                                  /* AND L.ATTRIBUTE1  =  T.TO_SITE */
                                  AND L.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO')
               AND T.FROM_SITE_OPERATION_GROUP = 'E'
               AND T.TO_SITE_OPERATION_GROUP   IN ('A', '-')
               AND T.FROM_COMPANY_ID          <> T.TO_COMPANY_ID;

            /* 전극 출하대상이 아닌 대상은 삭제
               전극 출하대상 LOOKUP에 등록되지 않은 대상 제외 */
            DELETE FROM GT_SPEE_SCP_SHIP_PLAN T
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                                WHERE L.SEGMENT1    = T.FROM_COMPANY_ID
                                  AND L.SEGMENT2    = T.FROM_DIVISION_ID
                                  AND L.SEGMENT3    = T.FROM_SITE
                                  AND L.SEGMENT4    = T.TO_COMPANY_ID
                                  AND L.SEGMENT5    = T.TO_DIVISION_ID
                                  AND L.ATTRIBUTE1  = T.TO_SITE
                                  AND L.LOOKUP_TYPE = 'ELECTRODE_SHIP_FROM_TO'
                                  AND L.VALID_YN    = 'Y');

            /*-------------------------------------------------------------------------------------------------------------
            [ADD_20200721]
            --출하요청 자동 생성 LOOKUP 확인 및 자동 등록 ELECTRODE_SHIP_REQ_AUTO_CREATE
            -- 1-5에서 SCP 출하게획을 출하요청 자동 생성 여부로 사용 (신규 대상 발생시 LOOKUP 추가 등록(추가등록시 Y로 설정)
            -- #TMP_SCP_SHIP_PLAN TO_DIVISION , TO_SITE 와 LOOKUP 등록된 , TO_DIVISION TO_SITE 비교하여 LOOKUP에 없으면 LOOKUP자동 등록
            -- 등록대상  전극SITE ->  셀SITE 이면서 FROM_SITE 와 TO_SITE의 COMPANY가 다른것
            --------------------------------------------------------------------------------------------------------------*/
            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL
                 ( LOOKUP_TYPE
                 , SEGMENT1     /* TO_DIVISION_ID */
                 , SEGMENT2     /* TO_SITE */
                 , SEGMENT3
                 , SEGMENT4
                 , SEGMENT5
                 , ATTRIBUTE1
                 , DISPLAY_SEQ
                 , VALID_YN
                 , DESCRIPTION
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            SELECT DISTINCT
                   'ELECTRODE_SHIP_REQ_AUTO_CREATE'
                 , T.TO_DIVISION_ID
                 , T.TO_SITE
                 , '-'
                 , '-'
                 , '-'
                 , '-'
                 , 0                      /* DISPLAY_SEQ */
                 , 'Y'                    /* VALID_YN */
                 , 'System Auto Create'   /* DESCRIPTION */
                 , 'ssp_batch'            /* CREATED_BY   @v_batch_user */
                 , SYSDATE                /* CREATION_DATE */
                 , 'ssp_batch'            /* LAST_UPDATED_BY  @v_batch_user */
                 , SYSDATE                /* LAST_UPDATE_DATE */
              FROM GT_SPEE_SCP_SHIP_PLAN T
             WHERE 1 = 1
               /* 전극 출하대상 LOOKUP에 등록되지 않은 TO SITE */
               AND NOT EXISTS (SELECT 1   /* 전극출하대상 (원본 SELECT *) */
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                                WHERE 1 = 1
                                  AND L.SEGMENT1    = T.TO_DIVISION_ID
                                  AND L.SEGMENT2    = T.TO_SITE
                                  AND L.LOOKUP_TYPE = 'ELECTRODE_SHIP_REQ_AUTO_CREATE')
               AND T.FROM_SITE_OPERATION_GROUP = 'E'
               AND T.TO_SITE_OPERATION_GROUP   IN ('A', '-')
               AND T.FROM_COMPANY_ID          <> T.TO_COMPANY_ID;

            /*-------------------------------------------------------------------------------------------------------------
            1-5. SSP_ANL_SHIP_REQ_EE : SCP FN PLAN 기준 DEFAULT 생성 (주1회)  ETA 기준
                * 생성 구간 및 삭제 로직 정리
                - 확정구간 이후 : 변동없음
                   확정구간 : CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](P.DIVISION_ID,P.FROM_SITE) , CONVERT(DATETIME, @v_cutoff_date ,112)) ,112)
                - 확정구간 + OVERWRITE 구간 : 사용자가 수정한 내역은 제외하고 삭제 후 신규 생성
                - OVERWRITE 구간 : 전부 삭제 신규 생성
                - [C20200723-000010] SCP계획사용안할 경우는 자동 생성 제외
            --------------------------------------------------------------------------------------------------------------*/
            /* 원본 루프 안 DECLARE @v_fn_plan_cnt INTEGER = 0 / @v_scp_block_count INTEGER = 0 */
            V_FN_PLAN_CNT     := 0;
            V_SCP_BLOCK_COUNT := 0;

            /* 최근 FN PLAN 정보가 SSP_ANL_SHIP_REQ_EE에 없을때 생성 있으면 생성 안함
               원본 COUNT(*) 는 = 0 판정에만 사용 -> ROWNUM = 1 존재 확인 (CNS 9항 #2) */
            SELECT COUNT(*)
              INTO V_FN_PLAN_CNT
              FROM SSP_ANL_SHIP_REQ_EE R
             WHERE R.SCP_PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND R.SCP_PLAN_TYPE           = V_SCP_PLAN_TYPE
               AND R.SCP_PLAN_SEQ            = V_SCP_SEQ
               AND ROWNUM                    = 1;

            /* [C20200723-000010]-----------------------------------------------------------------------------------------------
               SCP계획사용안할 경우는 자동 생성 제외(Admin > System > SCP I/F Blocking 의 FP Target YN = 'N'일 경우)
               휴가기간, 연말(Season Holiday)등의 경우 등록됨 */
            SELECT COUNT(*)
              INTO V_SCP_BLOCK_COUNT
              FROM SCP_PLN_INTERFACE_YN A
             WHERE 1 = 1
            /*
               AND    DIVISION_ID         = CASE WHEN @c_company_id = 'G670' THEN 'EE_UC'
                                                 WHEN @c_company_id = 'G740' THEN 'EE_HM'
                                                 WHEN @c_company_id = 'G820' THEN 'EE_ST'
                                                 ELSE 'EE' END
            */
               AND A.FP_TARGET_YN        = 'N'
               AND A.DIVISION_ID         = CASE WHEN V_C_COMPANY_ID = V_G670 THEN 'EE_UC'
                                                WHEN V_C_COMPANY_ID = V_G740 THEN 'EE_HM'
                                                WHEN V_C_COMPANY_ID = V_G820 THEN 'EE_ST'
                                                WHEN V_C_COMPANY_ID = V_G870 THEN 'EE_HD'
                                                WHEN V_C_COMPANY_ID = V_G880 THEN 'EE_HG'  /* G880 (2025-07-22) */
                                                ELSE 'EE' END
               AND A.PLAN_START_YYYYMMDD = V_SCP_PLAN_START_YYYYMMDD
               AND ROWNUM                = 1;

            IF (V_FN_PLAN_CNT = 0 AND V_SCP_BLOCK_COUNT = 0) THEN  /* 신규생성해야 할 경우 */
            /* REQ 생성 BEGIN */

                /*************************************************************************************
                기존 요청 삭제
                    (예시)    현재일  : 04-08
                            확정구간: 10 일
                            OVERWRITE PERIOD : 7 일

                기존 데이터 삭제
                    확정구간 이후 : 04-18 ~
                    1)OVERWRITE PERIOD 이후 : 04-25 ~   ==> 전체 삭제
                    2)OVERWRITE PERIOD : 04-18 ~ 04-24  ==> 사용자 수정, 기확정 제외하고 삭제

                신규 데이터 생성
                    1)OVERWRITE PERIOD 이후 : 04-25 ~   ==> 전체 생성
                    2)OVERWRITE PERIOD : 04-18 ~ 04-24  ==> 사용자 수정 및 생성 제외 하고 생성

                **************************************************************************************/
                /* temp 테이블 생성 : SSP_ANL_SHIP_REQ_EE , SSP_ANL_SHIP_REQ_EE_H insert 용도 */
                DELETE FROM GT_SPEE_SSP_ANL_SHIP_REQ_EE;

                /*-----------------------------------------------------------------------------------------
                  기존 데이터 삭제 대상 추출
                -----------------------------------------------------------------------------------------*/
                /* 확정구간 + OVERWIRTE 이후 : 모두 삭제 (CONFIRM된 건 제외)
                   원본 DATEADD(D, FN(..) + ISNULL(CONVERT(INT, L.SEGMENT5),0), CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112))
                   -> TO_DATE(V_PLAN_START_YYYYMMDD) + FN(..) + NVL(TO_NUMBER(L.SEGMENT5), 0) */
                INSERT INTO GT_SPEE_SSP_ANL_SHIP_REQ_EE
                     ( TRANS_TYPE
                     , FROM_COMPANY_ID
                     , FROM_DIVISION_ID
                     , FROM_PLANT_ID
                     , FROM_SITE
                     , TO_COMPANY_ID
                     , TO_DIVISION_ID
                     , TO_PLANT_ID
                     , TO_SITE
                     , MODEL_ID
                     , ITEM_ID
                     , BOD_ID
                     , ETD_DATE
                     , ETA_DATE
                     , QTY
                     , QTY_TO_PCM
                     , QTY_TO_CELL
                     , SCP_PLAN_START_YYYYMMDD
                     , SCP_PLAN_TYPE
                     , SCP_PLAN_SEQ
                     , REQUEST_ID
                     , CONFIRM_ID
                     , CONFIRM_FLAG
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT 'D'             AS TRANS_TYPE   /* D:Delete , I:Insert, U:Update */
                     , R.FROM_COMPANY_ID
                     , R.FROM_DIVISION_ID
                     , R.FROM_PLANT_ID
                     , R.FROM_SITE
                     , R.TO_COMPANY_ID
                     , R.TO_DIVISION_ID
                     , R.TO_PLANT_ID
                     , R.TO_SITE
                     , R.MODEL_ID
                     , R.ITEM_ID
                     , R.BOD_ID
                     , R.ETD_DATE
                     , R.ETA_DATE
                     , R.QTY
                     , R.QTY_TO_PCM
                     , R.QTY_TO_CELL
                     , R.SCP_PLAN_START_YYYYMMDD
                     , R.SCP_PLAN_TYPE
                     , R.SCP_PLAN_SEQ
                     , R.REQUEST_ID
                     , R.CONFIRM_ID
                     , R.CONFIRM_FLAG
                     , R.CREATED_BY
                     , R.CREATION_DATE
                     , R.LAST_UPDATED_BY
                     , R.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_REQ_EE R
                     , SCM_ADM_LOOKUP_MASTER_DETAIL L
                 WHERE 1 = 1
                   AND L.SEGMENT1(+)    = R.FROM_COMPANY_ID
                   AND L.SEGMENT2(+)    = R.FROM_DIVISION_ID
                   AND L.SEGMENT3(+)    = R.FROM_PLANT_ID
                   AND L.SEGMENT4(+)    = R.FROM_SITE
                   AND L.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_REQ_OW_PERIOD'
                   AND L.VALID_YN(+)    = 'Y'
                /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                /* AND    R.ETD_DATE >=  CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE) + ISNULL(CONVERT(INT, L.SEGMENT5),0)
                                                             , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112) */
                   AND R.ETD_DATE      >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                  + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD)
                                                  + NVL(TO_NUMBER(L.SEGMENT5), 0), 'YYYYMMDD')
                   AND R.CONFIRM_FLAG  <> 'Y';

                /* 확정구간 ~ 확정구간 + OVERWIRTE 구간: 사용자 수정 없는 것(R.LAST_UPDATED_BY = 'SCP FN Plan')  삭제, 단 확정된건은 제외(CONFIRM_FLAG <>'Y') */
                INSERT INTO GT_SPEE_SSP_ANL_SHIP_REQ_EE
                     ( TRANS_TYPE
                     , FROM_COMPANY_ID
                     , FROM_DIVISION_ID
                     , FROM_PLANT_ID
                     , FROM_SITE
                     , TO_COMPANY_ID
                     , TO_DIVISION_ID
                     , TO_PLANT_ID
                     , TO_SITE
                     , MODEL_ID
                     , ITEM_ID
                     , BOD_ID
                     , ETD_DATE
                     , ETA_DATE
                     , QTY
                     , QTY_TO_PCM
                     , QTY_TO_CELL
                     , SCP_PLAN_START_YYYYMMDD
                     , SCP_PLAN_TYPE
                     , SCP_PLAN_SEQ
                     , REQUEST_ID
                     , CONFIRM_ID
                     , CONFIRM_FLAG
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT 'D'             AS TRANS_TYPE   /* D:Delete , I:Insert, U:Update */
                     , R.FROM_COMPANY_ID
                     , R.FROM_DIVISION_ID
                     , R.FROM_PLANT_ID
                     , R.FROM_SITE
                     , R.TO_COMPANY_ID
                     , R.TO_DIVISION_ID
                     , R.TO_PLANT_ID
                     , R.TO_SITE
                     , R.MODEL_ID
                     , R.ITEM_ID
                     , R.BOD_ID
                     , R.ETD_DATE
                     , R.ETA_DATE
                     , R.QTY
                     , R.QTY_TO_PCM
                     , R.QTY_TO_CELL
                     , R.SCP_PLAN_START_YYYYMMDD
                     , R.SCP_PLAN_TYPE
                     , R.SCP_PLAN_SEQ
                     , R.REQUEST_ID
                     , R.CONFIRM_ID
                     , R.CONFIRM_FLAG
                     , R.CREATED_BY
                     , R.CREATION_DATE
                     , R.LAST_UPDATED_BY
                     , R.LAST_UPDATE_DATE
                  FROM SSP_ANL_SHIP_REQ_EE R
                     , SCM_ADM_LOOKUP_MASTER_DETAIL L
                 WHERE 1 = 1
                   AND L.SEGMENT1(+)    = R.FROM_COMPANY_ID
                   AND L.SEGMENT2(+)    = R.FROM_DIVISION_ID
                   AND L.SEGMENT3(+)    = R.FROM_PLANT_ID
                   AND L.SEGMENT4(+)    = R.FROM_SITE
                   AND L.LOOKUP_TYPE(+) = 'ELECTRODE_SHIP_REQ_OW_PERIOD'
                   AND L.VALID_YN(+)    = 'Y'
                /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                /*
                AND    R.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE)
                                                              , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                AND    R.ETD_DATE  < CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE) + ISNULL(CONVERT(INT, L.SEGMENT5),0)
                                                              , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                */
                   AND R.ETD_DATE      >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                  + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                   AND R.ETD_DATE       < TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                  + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD)
                                                  + NVL(TO_NUMBER(L.SEGMENT5), 0), 'YYYYMMDD')
                   AND R.LAST_UPDATED_BY = 'SCP FN Plan'
                   AND R.CONFIRM_FLAG   <> 'Y';

                /*-----------------------------------------------------------------------------------------
                  신규 데이터 대상 추출
                  원본: SELECT ... NEXT VALUE FOR SEQ1_SSP_ANL_SHIP_REQ_EE_ID ... GROUP BY
                        Oracle 은 GROUP BY 문장에 NEXTVAL 불가(ORA-02287) -> 집계를 인라인뷰로 내리고 바깥에서 채번
                  원본 RIGHT('000000' + CONVERT(NVARCHAR, seq),6) = 끝 6자리 -> SUBSTR('000000' || seq, -6)
                -----------------------------------------------------------------------------------------*/
                INSERT INTO GT_SPEE_SSP_ANL_SHIP_REQ_EE
                     ( TRANS_TYPE
                     , FROM_COMPANY_ID
                     , FROM_DIVISION_ID
                     , FROM_PLANT_ID
                     , FROM_SITE
                     , TO_COMPANY_ID
                     , TO_DIVISION_ID
                     , TO_PLANT_ID
                     , TO_SITE
                     , MODEL_ID
                     , ITEM_ID
                     , BOD_ID
                     , ETD_DATE
                     , ETA_DATE
                     , QTY
                     , QTY_TO_PCM
                     , QTY_TO_CELL
                     , SCP_PLAN_START_YYYYMMDD
                     , SCP_PLAN_TYPE
                     , SCP_PLAN_SEQ
                     , REQUEST_ID
                     , CONFIRM_ID
                     , CONFIRM_FLAG
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT 'I'                         AS TRANS_TYPE   /* D:Delete , I:Insert, U:Update */
                     , G.FROM_COMPANY_ID
                     , G.FROM_DIVISION_ID
                     , G.FROM_PLANT_ID
                     , G.FROM_SITE
                     , G.TO_COMPANY_ID
                     , G.TO_DIVISION_ID
                     , G.TO_PLANT_ID
                     , G.TO_SITE
                     , G.MODEL_ID
                     , G.ITEM_ID
                     , G.BOD_ID
                     , G.ETD_DATE
                     , G.ETA_DATE
                     , G.QTY
                     , NULL                        AS QTY_TO_PCM
                     , NULL                        AS QTY_TO_CELL
                     , V_SCP_PLAN_START_YYYYMMDD   /* PLAN_START_YYYYMMDD */
                     , V_SCP_PLAN_TYPE             /* PLAN_TYPE */
                     , V_SCP_SEQ                   /* PLAN_SEQ */
                     , 'R' || TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_SSP_ANL_SHIP_REQ_EE_ID.NEXTVAL), -6)  /* REQUEST_ID */
                     , NULL                        /* CONFIRM_ID */
                     , 'N'                         /* CONFIRM_FLAG */
                     , 'SCP FN Plan'               /* CREATED_BY */
                     , SYSDATE                     /* CREATION_DATE */
                     , 'SCP FN Plan'               /* LAST_UPDATED_BY */
                     , SYSDATE                     /* LAST_UPDATE_DATE */
                  FROM (SELECT T.FROM_COMPANY_ID
                             , T.FROM_DIVISION_ID
                             , T.FROM_PLANT_ID
                             , T.FROM_SITE
                             , T.TO_COMPANY_ID
                             , T.TO_DIVISION_ID
                             , T.TO_PLANT_ID
                             , T.TO_SITE
                             , T.MODEL_ID
                             , T.ITEM_ID
                             , T.BOD_ID
                             , T.ETD_DATE
                             , T.ETA_DATE
                             , ROUND(SUM(T.QTY), 10)   AS QTY
                          FROM GT_SPEE_SCP_SHIP_PLAN T
                         WHERE 1 = 1
                        /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                        /*
                        AND   T.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](T.FROM_DIVISION_ID,T.FROM_SITE)  --확정구간 이후
                                                    , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                        */
                           AND NOT EXISTS (SELECT 1  /* 확정구간 ~ 확정구간+OW구간 의 사용자가 수정한값 과 동일한것은 제외 */
                                             FROM SSP_ANL_SHIP_REQ_EE R
                                                , SCM_ADM_LOOKUP_MASTER_DETAIL L
                                            WHERE 1 = 1
                                              AND L.SEGMENT1(+)      = R.FROM_COMPANY_ID
                                              AND L.SEGMENT2(+)      = R.FROM_DIVISION_ID
                                              AND L.SEGMENT3(+)      = R.FROM_PLANT_ID
                                              AND L.SEGMENT4(+)      = R.FROM_SITE
                                              AND R.FROM_COMPANY_ID  = T.FROM_COMPANY_ID
                                              AND R.FROM_DIVISION_ID = T.FROM_DIVISION_ID
                                              AND R.FROM_PLANT_ID    = T.FROM_PLANT_ID
                                              AND R.FROM_SITE        = T.FROM_SITE
                                              AND R.TO_COMPANY_ID    = T.TO_COMPANY_ID
                                              AND R.TO_DIVISION_ID   = T.TO_DIVISION_ID
                                              AND R.TO_PLANT_ID      = T.TO_PLANT_ID
                                              AND R.TO_SITE          = T.TO_SITE
                                              AND R.MODEL_ID         = T.MODEL_ID
                                              AND R.ITEM_ID          = T.ITEM_ID
                                              AND R.BOD_ID           = T.BOD_ID
                                              AND R.ETD_DATE         = T.ETD_DATE
                                              AND R.ETA_DATE         = T.ETA_DATE
                                              AND L.LOOKUP_TYPE(+)   = 'ELECTRODE_SHIP_REQ_OW_PERIOD'
                                              AND L.VALID_YN(+)      = 'Y'
                                              AND R.LAST_UPDATED_BY <> 'SCP FN Plan'  /* 사용자 수정 */
                                              AND R.CONFIRM_FLAG    <> 'Y'
                                           /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                                           /*
                                           AND   R.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE)
                                                                                          , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                                           AND   R.ETD_DATE  < CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE) + ISNULL(CONVERT(INT, L.SEGMENT5),0)
                                                                                          , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                                           */
                                              AND R.ETD_DATE        >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                               + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                                              AND R.ETD_DATE         < TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                               + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD)
                                                                               + NVL(TO_NUMBER(L.SEGMENT5), 0), 'YYYYMMDD'))
                           AND T.ETD_DATE >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                     + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, T.FROM_DIVISION_ID, T.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                         GROUP BY T.FROM_COMPANY_ID
                                , T.FROM_DIVISION_ID
                                , T.FROM_PLANT_ID
                                , T.FROM_SITE
                                , T.TO_COMPANY_ID
                                , T.TO_DIVISION_ID
                                , T.TO_PLANT_ID
                                , T.TO_SITE
                                , T.MODEL_ID
                                , T.ITEM_ID
                                , T.BOD_ID
                                , T.ETD_DATE
                                , T.ETA_DATE) G;

                /*-----------------------------------------------------------------------------------------
                --[ADD_20200721]
                -- 자동생성 대상이 아닌경우 제외 (LOOKUP : ELECTRODE_SHIP_REQ_AUTO_CREATE ) VALID_YN ='N' 경우 대상 삭제 (20200721)
                -- 기존 만들어 진후 LOOKUP이 바뀔경우 기존 생성된 내용은 삭제 안하고 신규경우만 생성안됨 )
                -- 만약 이전것도 삭제하려면 TRANS_TYPE = 'D' 인것은 제외 해야 함 (WHERE T.TRANS_TYPE <> 'D' 추가)
                원본 DELETE #T FROM #T JOIN L ON ... -> WHERE EXISTS
                -----------------------------------------------------------------------------------------*/
                DELETE FROM GT_SPEE_SSP_ANL_SHIP_REQ_EE T
                 WHERE EXISTS (SELECT 1
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL L
                                WHERE L.SEGMENT1    = T.TO_DIVISION_ID
                                  AND L.SEGMENT2    = T.TO_SITE
                                  AND L.LOOKUP_TYPE = 'ELECTRODE_SHIP_REQ_AUTO_CREATE'
                                  AND L.VALID_YN    = 'N');

                /*-----------------------------------------------------------------------------------------
                  신규 데이터 생성 SSP_ANL_SHIP_REQ_EE
                -----------------------------------------------------------------------------------------*/
                INSERT INTO SSP_ANL_SHIP_REQ_EE
                     ( FROM_COMPANY_ID
                     , FROM_DIVISION_ID
                     , FROM_PLANT_ID
                     , FROM_SITE
                     , TO_COMPANY_ID
                     , TO_DIVISION_ID
                     , TO_PLANT_ID
                     , TO_SITE
                     , MODEL_ID
                     , ITEM_ID
                     , BOD_ID
                     , ETD_DATE
                     , ETA_DATE
                     , QTY
                     , QTY_TO_PCM
                     , QTY_TO_CELL
                     , SCP_PLAN_START_YYYYMMDD
                     , SCP_PLAN_TYPE
                     , SCP_PLAN_SEQ
                     , REQUEST_ID
                     , CONFIRM_ID
                     , CONFIRM_FLAG
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE )
                SELECT T.FROM_COMPANY_ID
                     , T.FROM_DIVISION_ID
                     , T.FROM_PLANT_ID
                     , T.FROM_SITE
                     , T.TO_COMPANY_ID
                     , T.TO_DIVISION_ID
                     , T.TO_PLANT_ID
                     , T.TO_SITE
                     , T.MODEL_ID
                     , T.ITEM_ID
                     , T.BOD_ID
                     , T.ETD_DATE
                     , T.ETA_DATE
                     , ROUND(T.QTY, 0)                                     AS QTY
                     , CEIL(ROUND(T.QTY, 0) * NVL(E.CONVERT_TO_PCM, 1))    AS QTY_TO_PCM
                     , CEIL(ROUND(T.QTY, 0) * NVL(E.CONVERT_TO_CELL, 1))   AS QTY_TO_CELL
                     , T.SCP_PLAN_START_YYYYMMDD
                     , T.SCP_PLAN_TYPE
                     , T.SCP_PLAN_SEQ
                     , T.REQUEST_ID
                     , T.CONFIRM_ID
                     , T.CONFIRM_FLAG
                     , T.CREATED_BY
                     , T.CREATION_DATE
                     , T.LAST_UPDATED_BY
                     , T.LAST_UPDATE_DATE
                  FROM GT_SPEE_SSP_ANL_SHIP_REQ_EE T
                     , SSP_MST_SITE_ITEM_EE_V E
                 WHERE E.DIVISION_ID = T.FROM_DIVISION_ID
                   AND E.SCM_SITE_ID = T.FROM_SITE   /* 출하요청은 FROM_SITE 기준 */
                   AND E.ITEM_ID     = T.ITEM_ID
                   AND T.TRANS_TYPE  = 'I';

                /*-----------------------------------------------------------------------------------------
                  기존 데이터 삭제 : T.TRANS_TYPE  = 'D'
                  원본 DELETE R FROM R JOIN #T ON T.REQUEST_ID = R.REQUEST_ID AND T.TRANS_TYPE ='D' -> WHERE EXISTS
                -----------------------------------------------------------------------------------------*/
                DELETE FROM SSP_ANL_SHIP_REQ_EE R
                 WHERE EXISTS (SELECT 1
                                 FROM GT_SPEE_SSP_ANL_SHIP_REQ_EE T
                                WHERE T.REQUEST_ID = R.REQUEST_ID
                                  AND T.TRANS_TYPE = 'D');

                /*-----------------------------------------------------------------------------------------
                  HISTORY TALBE INSERT  SSP_ANL_SHIP_REQ_EE_H
                -----------------------------------------------------------------------------------------*/
                INSERT INTO SSP_ANL_SHIP_REQ_EE_H
                     ( HISTORY_SEQ
                     , TRANS_TYPE
                     , FROM_COMPANY_ID
                     , FROM_DIVISION_ID
                     , FROM_PLANT_ID
                     , FROM_SITE
                     , TO_COMPANY_ID
                     , TO_DIVISION_ID
                     , TO_PLANT_ID
                     , TO_SITE
                     , MODEL_ID
                     , ITEM_ID
                     , BOD_ID
                     , ETD_DATE
                     , ETA_DATE
                     , QTY
                     , QTY_TO_PCM
                     , QTY_TO_CELL
                     , SCP_PLAN_START_YYYYMMDD
                     , SCP_PLAN_TYPE
                     , SCP_PLAN_SEQ
                     , REQUEST_ID
                     , CONFIRM_ID
                     , CONFIRM_FLAG
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     , HISTORY_CREATION_DATE )
                SELECT SEQ1_SSP_ANL_SHIP_REQ_EE_H.NEXTVAL
                     , T.TRANS_TYPE
                     , T.FROM_COMPANY_ID
                     , T.FROM_DIVISION_ID
                     , T.FROM_PLANT_ID
                     , T.FROM_SITE
                     , T.TO_COMPANY_ID
                     , T.TO_DIVISION_ID
                     , T.TO_PLANT_ID
                     , T.TO_SITE
                     , T.MODEL_ID
                     , T.ITEM_ID
                     , T.BOD_ID
                     , T.ETD_DATE
                     , T.ETA_DATE
                     , ROUND(T.QTY, 0)                          AS QTY
                     , CEIL(T.QTY * NVL(E.CONVERT_TO_PCM, 1))   AS QTY_TO_PCM
                     , CEIL(T.QTY * NVL(E.CONVERT_TO_CELL, 1))  AS QTY_TO_CELL
                     , T.SCP_PLAN_START_YYYYMMDD
                     , T.SCP_PLAN_TYPE
                     , T.SCP_PLAN_SEQ
                     , T.REQUEST_ID
                     , T.CONFIRM_ID
                     , T.CONFIRM_FLAG
                     , T.CREATED_BY
                     , T.CREATION_DATE
                     , T.LAST_UPDATED_BY
                     , T.LAST_UPDATE_DATE
                     , SYSDATE
                  FROM GT_SPEE_SSP_ANL_SHIP_REQ_EE T
                     , SSP_MST_SITE_ITEM_EE_V E
                 WHERE E.DIVISION_ID = T.FROM_DIVISION_ID
                   AND E.SCM_SITE_ID = T.FROM_SITE   /* 출하요청은 FROM_SITE 기준 */
                   AND E.ITEM_ID     = T.ITEM_ID;

            /* REQ 생성 END */
            END IF;

            /*-------------------------------------------------------------------------------------------------------------
            1-6. #TMP_PLAN_ITEM
                 SCM_MST_SITE_ITEM 등록기준으로 (BOH + FP + SCP_PROD_PLAN + SCP_SHIP_PLAN) 있는것들
                 SSP_MST_SITE_ITEM_EE_V로 적용 ( <-- SCM_MST_SITE_ITEM기준)

            MEASURE_TYPE : R -> Request 메져용 ( 전극 --> 조립(cell) 으로 )
            MEASURE_TYPE : P -> Plan 메져용 ( 전극 기준 )
            --------------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_PLAN_ITEM;

            INSERT INTO GT_SPEE_PLAN_ITEM
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , X.MEASURE_TYPE
              FROM (SELECT DISTINCT
                           T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID
                         , T.ITEM_ID
                         , T.MEASURE_TYPE
                      FROM GT_SPEE_FP_BOH T

                     UNION ALL

                    SELECT DISTINCT
                           T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID
                         , T.ITEM_ID
                         , T.MEASURE_TYPE
                      FROM GT_SPEE_FP_PLAN T

                     UNION ALL

                    SELECT DISTINCT
                           T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID
                         , T.ITEM_ID
                         , T.MEASURE_TYPE
                      FROM GT_SPEE_SCP_PROD_PLAN T

                     UNION ALL

                    SELECT DISTINCT  /* ETA기준 */
                           R.TO_COMPANY_ID   AS COMPANY_ID
                         , R.TO_DIVISION_ID  AS DIVISION_ID
                         , R.TO_PLANT_ID     AS PLANT_ID
                         , R.TO_SITE         AS SCM_SITE_ID
                         , R.MODEL_ID
                         , R.ITEM_ID
                         , 'R'
                      FROM SSP_ANL_SHIP_REQ_EE R
                     WHERE 1 = 1
                       AND R.TO_COMPANY_ID = V_C_COMPANY_ID
                       AND R.ETA_DATE     >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
                       AND R.ETA_DATE      < V_PLAN_END_YYYYMMDD

                     UNION ALL

                    SELECT DISTINCT  /* ETD기준 */
                           R.FROM_COMPANY_ID   AS COMPANY_ID
                         , R.FROM_DIVISION_ID  AS DIVISION_ID
                         , R.FROM_PLANT_ID     AS PLANT_ID
                         , R.FROM_SITE         AS SCM_SITE_ID
                         , R.MODEL_ID
                         , R.ITEM_ID
                         , 'P'
                      FROM SSP_ANL_SHIP_REQ_EE R
                     WHERE 1 = 1
                       AND R.FROM_COMPANY_ID = V_C_COMPANY_ID
                       AND R.ETD_DATE       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
                       AND R.ETD_DATE        < V_PLAN_END_YYYYMMDD
                   ) X
             WHERE X.COMPANY_ID = V_C_COMPANY_ID
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.MEASURE_TYPE;

            /*-------------------------------------------------------------------------------------------------------------
              2. MEASURE별 Data생성(당일용)
            ---------------------------------------------------------------------------------------------------------------
                2-1. Request용 Measure생성(MEASURE_TYPE = R)
                    (O) 2-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)
                    (O) 2-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
                    (O) 2-1-3. [R_FP_COATER_PLAN] Coater Plan
                    (O) 2-1-4. [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield
                    (X) 2-1-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In) - 실시간
                    (O) 2-2-1. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)
                    (X) 2-2-2. [R_SHIP_REQ_ETA] Shipment Request (ETA)  - 실시간
                    (X) 2-2-3. [R_SHIP_PLAN_ETD] Shipment Plan(Out)     - 실시간
                    (X) 2-2-4. [R_INV_SHIP_REQ] Inventory(Ship Req)     - 계산
                    (X) 2-2-5. [R_INV_SHIP_PLAN] Inventory(Ship Plan)   - 계산

                2-2. Plan용 Measure생성(MEASURE_TYPE = P)
                    (O) 2-1-1. [P_SCP_PROD_PLAN] SCP Target (Coater)
                    (O) 2-1-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
                    (O) 2-1-3. [P_FP_COATER_PLAN] Coater Plan
                    (0) 2-1-4. [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield
                    (X) 2-1-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)  - 실시간
                    (O) 2-3-1. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)
                    (X) 2-3-2. [P_SHIP_REQ_ETD] Shipment Request (ETD)                 - 실시간
                    (O) 2-3-3. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)
                    (X) 2-3-4. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)         - 실시간
                    (X) 2-3-5. [P_INV_SIM] Inventory(Simualtion)                       - 계산
                    (X) 2-3-6. [P_INV_CONFIRM] Inventory(Confirm)                      - 계산
            --------------------------------------------------------------------------------------------------------------*/
            /* temp 테이블 생성 : SSP_ANL_SHIP_PLAN_EE insert 용도 (당일) */
            DELETE FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE;

            /*-----------------------------------------------------------------------------------------------------------
             2-1. Request  Measure생성(MEASURE_TYPE = R)
            -------------------------------------------------------------------------------------------------------------
                (O) 2-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)
                (O) 2-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
                (O) 2-1-3. [R_FP_COATER_PLAN] Coater Plan
                (O) 2-1-4. [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield
                (X) 2-1-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)  - 실시간

                (O) 2-1-6. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)
                (X) 2-1-7. [R_SHIP_REQ_ETA] Shipment Request (ETA)  - 실시간
                (X) 2-1-8. [R_SHIP_PLAN_ETD] Shipment Plan(Out)     - 실시간
                (X) 2-1-9. [R_INV_SHIP_REQ] Inventory(Ship Req)     - 계산
                (X) 2-1-10.[R_INV_SHIP_PLAN] Inventory(Ship Plan)   - 계산
            -------------------------------------------------------------------------------------------------------------*/
            /* 원본 패턴: M LEFT OUTER JOIN T ON .. + WHERE T.YYYYMMDD >= .. (WHERE 에 T 조건이 있어 사실상 내부조인)
               -> (+) 는 ON 조건에만 붙이고 WHERE 조건은 (+) 없이 그대로 (원본과 같은 결과) */

            /*-----------------------------------------------------------------------------------------------------------
              2-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'R'                                            AS MEASURE_TYPE
                 , 'R_SCP_PROD_PLAN'                              AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.QTY, 0)), 10)                  AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_SCP_PROD_PLAN T   /* 조립 PLANT */
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'R'
               AND M.MEASURE_TYPE    = 'R'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'R'                                            AS MEASURE_TYPE
                 , 'R_FP_NPC_ASSY_PLAN'                           AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.NPC_PLAN_QTY, 0)), 10)         AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'R'
               AND M.MEASURE_TYPE    = 'R'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-1-3. [R_FP_COATER_PLAN] Coater Plan
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'R'                                            AS MEASURE_TYPE
                 , 'R_FP_COATER_PLAN'                             AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.COATER_PLAN_QTY, 0)), 10)      AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'R'
               AND M.MEASURE_TYPE    = 'R'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-1-4. [R_FP_COATER_POST_PLAN] Coater Plan
              실적구간 필요없음
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'R'                                            AS MEASURE_TYPE
                 , 'R_FP_COATER_POST_PLAN'                        AS MEASURE
                 , NVL(T.YYYYMMDD, V_PLAN_START_YYYYMMDD)         AS YYYYMMDD
                 , ROUND(SUM(NVL(T.COATER_PLAN_QTY, 0)), 10)      AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'R'
               AND M.MEASURE_TYPE    = 'R'
               AND T.YYYYMMDD       >= V_PLAN_START_YYYYMMDD
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-1-6. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target) (ETA) : F.SCM_SITE_ID = T.TO_SITE
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT F.COMPANY_ID
                 , F.DIVISION_ID
                 , F.PLANT_ID
                 , F.SCM_SITE_ID
                 , F.MODEL_ID
                 , F.ITEM_ID
                 , 'R'                       AS MEASURE_TYPE
                 , 'R_SCP_SHIP_PLAN_ETA'     AS MEASURE
                 , T.ETA_DATE                AS YYYYMMDD
                 , ROUND(SUM(T.QTY), 10)     AS QTY
                 , T.FROM_DIVISION_ID        AS FROM_DIVISION_ID
                 , T.FROM_SITE               AS FROM_SITE
                 , T.TO_DIVISION_ID          AS TO_DIVISION_ID
                 , T.TO_SITE                 AS TO_SITE
                 , T.BOD_ID                  AS BOD_ID
                 , T.ETD_DATE                AS ETD_DATE
                 , T.ETA_DATE                AS ETA_DATE
              FROM GT_SPEE_SCP_SHIP_PLAN T
                 , GT_SPEE_PLAN_ITEM F
             WHERE F.SCM_SITE_ID   = T.TO_SITE
               AND F.ITEM_ID       = T.ITEM_ID
               AND F.MEASURE_TYPE  = 'R'
               AND T.ETA_DATE     >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.ETA_DATE      < V_PLAN_END_YYYYMMDD
             GROUP BY F.COMPANY_ID
                    , F.DIVISION_ID
                    , F.PLANT_ID
                    , F.SCM_SITE_ID
                    , F.MODEL_ID
                    , F.ITEM_ID
                    , T.FROM_DIVISION_ID
                    , T.FROM_SITE
                    , T.TO_DIVISION_ID
                    , T.TO_SITE
                    , T.BOD_ID
                    , T.ETD_DATE
                    , T.ETA_DATE;

            /*-----------------------------------------------------------------------------------------------------------
             2-2. Plan용 Measure생성(MEASURE_TYPE = P)
            -------------------------------------------------------------------------------------------------------------
                (O) 2-2-1. [P_SCP_PROD_PLAN] SCP Target (Coater)
                (O) 2-2-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
                (O) 2-2-3. [P_FP_COATER_PLAN] Coater Plan
                (O) 2-2-4. [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield
                (X) 2-2-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)  - 실시간
                (O) 2-2-6. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)
                (X) 2-2-7. [P_SHIP_REQ_ETD] Shipment Request (ETD)                 - 실시간
                (O) 2-2-8. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)
                (X) 2-2-9. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)         - 실시간
                (X) 2-2-10.[P_INV_SIM] Inventory(Simualtion)                       - 계산
                (X) 2-2-11.[P_INV_CONFIRM] Inventory(Confirm)                      - 계산
            -------------------------------------------------------------------------------------------------------------*/

            /*-----------------------------------------------------------------------------------------------------------
              2-2-1. [P_SCP_PROD_PLAN] SCP Target (Coater)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'P'                                            AS MEASURE_TYPE
                 , 'P_SCP_PROD_PLAN'                              AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.QTY, 0)), 10)                  AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_SCP_PROD_PLAN T   /* 조립 PLANT */
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'P'
               AND M.MEASURE_TYPE    = 'P'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-2-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'P'                                            AS MEASURE_TYPE
                 , 'P_FP_NPC_ASSY_PLAN'                           AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.NPC_PLAN_QTY, 0)), 10)         AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'P'
               AND M.MEASURE_TYPE    = 'P'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-2-3. [P_FP_COATER_PLAN] Coater Plan
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'P'                                            AS MEASURE_TYPE
                 , 'P_FP_COATER_PLAN'                             AS MEASURE
                 , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD)  AS YYYYMMDD
                 , ROUND(SUM(NVL(T.COATER_PLAN_QTY, 0)), 10)      AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'P'
               AND M.MEASURE_TYPE    = 'P'
               AND T.YYYYMMDD       >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-2-4. [P_FP_COATER_POST_PLAN] Coater Plan
              실적구간 필요없음
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT M.COMPANY_ID                                   AS COMPANY_ID
                 , M.DIVISION_ID                                  AS DIVISION_ID
                 , M.PLANT_ID                                     AS PLANT_ID
                 , M.SCM_SITE_ID                                  AS SCM_SITE_ID
                 , M.MODEL_ID                                     AS MODEL_ID
                 , M.ITEM_ID                                      AS ITEM_ID
                 , 'P'                                            AS MEASURE_TYPE
                 , 'P_FP_COATER_POST_PLAN'                        AS MEASURE
                 , NVL(T.YYYYMMDD, V_PLAN_START_YYYYMMDD)         AS YYYYMMDD
                 , ROUND(SUM(NVL(T.COATER_PLAN_QTY, 0)), 10)      AS QTY
                 , '-'                                            AS FROM_DIVISION_ID
                 , '-'                                            AS FROM_SITE
                 , '-'                                            AS TO_DIVISION_ID
                 , '-'                                            AS TO_SITE
                 , '-'                                            AS BOD_ID
                 , '-'                                            AS ETD_DATE
                 , '-'                                            AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM M
                 , GT_SPEE_FP_PLAN T
             WHERE T.COMPANY_ID(+)   = M.COMPANY_ID
               AND T.DIVISION_ID(+)  = M.DIVISION_ID
               AND T.PLANT_ID(+)     = M.PLANT_ID
               AND T.SCM_SITE_ID(+)  = M.SCM_SITE_ID
               AND T.MODEL_ID(+)     = M.MODEL_ID
               AND T.ITEM_ID(+)      = M.ITEM_ID
               AND T.MEASURE_TYPE(+) = 'P'
               AND M.MEASURE_TYPE    = 'P'
               AND T.YYYYMMDD       >= V_PLAN_START_YYYYMMDD
               AND T.YYYYMMDD        < V_PLAN_END_YYYYMMDD
             GROUP BY M.COMPANY_ID
                    , M.DIVISION_ID
                    , M.PLANT_ID
                    , M.SCM_SITE_ID
                    , M.MODEL_ID
                    , M.ITEM_ID
                    , NVL(T.YYYYMMDD, V_PLAN_START_YYYYMMDD);

            /*-----------------------------------------------------------------------------------------------------------
              2-2-6. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)   F.SCM_SITE_ID = T.FROM_SITE
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT F.COMPANY_ID
                 , F.DIVISION_ID
                 , F.PLANT_ID
                 , F.SCM_SITE_ID
                 , F.MODEL_ID
                 , F.ITEM_ID
                 , 'P'                       AS MEASURE_TYPE
                 , 'P_SCP_SHIP_PLAN_ETD'     AS MEASURE
                 , T.ETD_DATE                AS YYYYMMDD
                 , ROUND(SUM(T.QTY), 10)     AS QTY
                 , T.FROM_DIVISION_ID        AS FROM_DIVISION_ID
                 , T.FROM_SITE               AS FROM_SITE
                 , T.TO_DIVISION_ID          AS TO_DIVISION_ID
                 , T.TO_SITE                 AS TO_SITE
                 , T.BOD_ID                  AS BOD_ID
                 , T.ETD_DATE                AS ETD_DATE
                 , T.ETA_DATE                AS ETA_DATE
              FROM GT_SPEE_SCP_SHIP_PLAN T
                 , GT_SPEE_PLAN_ITEM F
             WHERE F.SCM_SITE_ID   = T.FROM_SITE
               AND F.ITEM_ID       = T.ITEM_ID
               AND F.MEASURE_TYPE  = 'P'
               AND T.ETD_DATE     >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd */
               AND T.ETD_DATE      < V_PLAN_END_YYYYMMDD
             GROUP BY F.COMPANY_ID
                    , F.DIVISION_ID
                    , F.PLANT_ID
                    , F.SCM_SITE_ID
                    , F.MODEL_ID
                    , F.ITEM_ID
                    , T.FROM_DIVISION_ID
                    , T.FROM_SITE
                    , T.TO_DIVISION_ID
                    , T.TO_SITE
                    , T.BOD_ID
                    , T.ETD_DATE
                    , T.ETA_DATE;

            /*-----------------------------------------------------------------------------------------------------------
              2-2-8. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD) : 출하 확정 + 출하요청
                     최초 출하요청 기준이고 사용자가 SIMULATION 저장, CONFIRM 수정되면 수정된 값으로 변경
                     #TMP_PLAN_ITEM.SCM_SITE_ID = 출하확정의 FROM_SITE, 출하요청의 FROM_SITE
                     확정구간 : 출하확정
                     확정구간 이후 : 출하확정 + 출하요청
                     다음날 생성 시 최근값 유지
                     별도 이력값 관리  (SSP_ANL_SHIP_PLAN_SIMU_EE)
            -----------------------------------------------------------------------------------------------------------*/
            /* 2020.07.17   KIMBK   P_SHIP_PLAN_SIMU_ETD SCM_SYS_CALENDAR_M 일자 기준으로 로직변경 */
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , 'P'                       AS MEASURE_TYPE
                 , 'P_SHIP_PLAN_SIMU_ETD'    AS MEASURE
                 , NVL(X.YYYYMMDD, V_RESULT_PLAN_START_YYYYMMDD) AS YYYYMMDD
                 , CASE WHEN ROUND(SUM(NVL(Y.QTY, 0)), 10) <> 0 THEN SUM(NVL(Y.QTY, 0)) ELSE ROUND(SUM(NVL(X.QTY, 0)), 10) END AS QTY
                 /* ,        CASE WHEN ROUND(SUM( ISNULL(X.QTY, 0) ),10) <> 0 THEN SUM( ISNULL(X.QTY, 0) ) ELSE ROUND(SUM( ISNULL(Y.QTY, 0) ),10) END AS QTY */
                 /* ,        ISNULL(CASE WHEN SUM(Y.QTY) IS NULL or SUM(Y.QTY) = 0 THEN  SUM(X.QTY) ELSE SUM(Y.QTY) END,0)  AS QTY */
                 , '-'                       AS FROM_DIVISION_ID
                 , '-'                       AS FROM_SITE
                 , '-'                       AS TO_DIVISION_ID
                 , '-'                       AS TO_SITE
                 , '-'                       AS BOD_ID
                 , '-'                       AS ETD_DATE
                 , '-'                       AS ETA_DATE
              FROM (SELECT A.COMPANY_ID
                         , A.DIVISION_ID
                         , A.PLANT_ID
                         , A.SCM_SITE_ID
                         , A.MODEL_ID
                         , A.ITEM_ID
                         , A.YYYYMMDD
                         , NVL(B.QTY, 0) AS QTY
                      FROM (
                            /* 원본 SCM_SYS_CALENDAR_M A JOIN #TMP_PLAN_ITEM B ON B.COMPANY_ID = @c AND B.MEASURE_TYPE = 'P' (A 와 연결 조건 없음 = 곱집합) */
                            SELECT IB.COMPANY_ID
                                 , IB.DIVISION_ID
                                 , IB.PLANT_ID
                                 , IB.SCM_SITE_ID
                                 , IB.MODEL_ID
                                 , IB.ITEM_ID
                                 , IA.BASIS_YYYYMMDD AS YYYYMMDD
                              FROM SCM_SYS_CALENDAR_M IA
                                 , GT_SPEE_PLAN_ITEM IB
                             WHERE IB.COMPANY_ID      = V_C_COMPANY_ID
                               AND IB.MEASURE_TYPE    = 'P'
                               AND IA.BASIS_YYYYMMDD >= V_RESULT_PLAN_START_YYYYMMDD
                               AND IA.BASIS_YYYYMMDD <= V_PLAN_END_YYYYMMDD
                             GROUP BY IB.COMPANY_ID
                                    , IB.DIVISION_ID
                                    , IB.PLANT_ID
                                    , IB.SCM_SITE_ID
                                    , IB.MODEL_ID
                                    , IB.ITEM_ID
                                    , IA.BASIS_YYYYMMDD
                           ) A
                         , (SELECT XA.COMPANY_ID
                                 , XA.DIVISION_ID
                                 , XA.PLANT_ID
                                 , XA.SCM_SITE_ID
                                 , XA.MODEL_ID
                                 , XA.ITEM_ID
                                 , XA.YYYYMMDD
                                 , SUM(NVL(XA.QTY, 0)) AS QTY
                              FROM (
                                    /* 출하 확정 : 전체 */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , C.YYYYMMDD
                                         , CASE WHEN C.QTY IS NULL THEN 0 ELSE C.QTY END AS QTY
                                      FROM GT_SPEE_PLAN_ITEM T
                                         , SSP_ANL_SHIP_CONFIRM C
                                     WHERE C.DIVISION_ID(+)  = T.DIVISION_ID
                                       AND C.FROM_SITE(+)    = T.SCM_SITE_ID
                                       AND C.ITEM_ID(+)      = T.ITEM_ID
                                       AND C.CHANGE_TYPE(+)  = 'C'
                                       AND C.YYYYMMDD(+)    >= V_RESULT_PLAN_START_YYYYMMDD  /* @v_plan_start_yyyymmdd -- ETD */
                                       AND C.YYYYMMDD(+)    <= V_PLAN_END_YYYYMMDD
                                       AND T.COMPANY_ID      = V_C_COMPANY_ID
                                       AND T.MEASURE_TYPE    = 'P'

                                     UNION ALL

                                    /* 출하요청 ( 확정구간 이후 ~ )
                                       원본 LEFT OUTER JOIN R ON .. AND R.ETD_DATE >= <함수식(R)> AND R.ETD_DATE < .. AND R.CONFIRM_FLAG <> 'Y'
                                       -> R 만 참조하는 ON 조건은 R 사전 필터와 같음 -> 인라인뷰로 내린 뒤 (+) 조인 */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , R.ETD_DATE    AS YYYYMMDD
                                         , CASE WHEN R.QTY IS NULL THEN 0 ELSE R.QTY END AS QTY
                                      FROM GT_SPEE_PLAN_ITEM T
                                         , (SELECT SA.FROM_DIVISION_ID
                                                 , SA.FROM_SITE
                                                 , SA.ITEM_ID
                                                 , SA.ETD_DATE
                                                 , SA.QTY
                                              FROM SSP_ANL_SHIP_REQ_EE SA
                                             WHERE 1 = 1
                                               /* 당일 확정될 수량 포함하여 생성 시작일자를 하루전으로 */
                                               /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                                               /*
                                               AND R.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID ,R.FROM_SITE) -1, CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112)
                                               */
                                               AND SA.ETD_DATE     >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1
                                                                              + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, SA.FROM_DIVISION_ID, SA.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                                               AND SA.ETD_DATE      < V_PLAN_END_YYYYMMDD
                                               AND SA.CONFIRM_FLAG <> 'Y') R
                                     WHERE R.FROM_DIVISION_ID(+) = T.DIVISION_ID
                                       AND R.FROM_SITE(+)        = T.SCM_SITE_ID
                                       AND R.ITEM_ID(+)          = T.ITEM_ID
                                       AND T.COMPANY_ID          = V_C_COMPANY_ID
                                       AND T.MEASURE_TYPE        = 'P'
                                   ) XA
                             WHERE 1 = 1
                             GROUP BY XA.COMPANY_ID
                                    , XA.DIVISION_ID
                                    , XA.PLANT_ID
                                    , XA.SCM_SITE_ID
                                    , XA.MODEL_ID
                                    , XA.ITEM_ID
                                    , XA.YYYYMMDD
                           ) B
                     WHERE B.DIVISION_ID(+) = A.DIVISION_ID
                       AND B.SCM_SITE_ID(+) = A.SCM_SITE_ID
                       AND B.ITEM_ID(+)     = A.ITEM_ID
                       AND B.YYYYMMDD(+)    = A.YYYYMMDD
                   ) X
                 , (/* 사용자 입력값이 있으면 사용자 입력값으로 */
                    SELECT H.COMPANY_ID
                         , H.DIVISION_ID
                         , H.PLANT_ID
                         , H.SCM_SITE_ID
                         , H.MODEL_ID
                         , H.ITEM_ID
                         , H.YYYYMMDD
                         , H.QTY
                         , H.QTY_TO_CELL
                      FROM SSP_ANL_SHIP_PLAN_SIMU_EE H
                     WHERE H.SEQ = (SELECT MAX(SB.SEQ)
                                      FROM SSP_ANL_SHIP_PLAN_SIMU_EE SB
                                     WHERE 1 = 1
                                       AND SB.COMPANY_ID  = H.COMPANY_ID
                                       AND SB.DIVISION_ID = H.DIVISION_ID
                                       AND SB.PLANT_ID    = H.PLANT_ID
                                       AND SB.SCM_SITE_ID = H.SCM_SITE_ID
                                       AND SB.MODEL_ID    = H.MODEL_ID
                                       AND SB.ITEM_ID     = H.ITEM_ID
                                       AND SB.YYYYMMDD    = H.YYYYMMDD)
                   ) Y
             WHERE Y.COMPANY_ID(+)  = X.COMPANY_ID
               AND Y.DIVISION_ID(+) = X.DIVISION_ID
               AND Y.PLANT_ID(+)    = X.PLANT_ID
               AND Y.SCM_SITE_ID(+) = X.SCM_SITE_ID
               AND Y.MODEL_ID(+)    = X.MODEL_ID
               AND Y.ITEM_ID(+)     = X.ITEM_ID
               AND Y.YYYYMMDD(+)    = X.YYYYMMDD
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
             2-3. SSP_ANL_SHIP_PLAN_EE 생성(당일)
            -------------------------------------------------------------------------------------------------------------
            -- MEASURE TYPE = R -->
            -------------------------------------------------------------------------------------------------------------*/
            DELETE FROM SSP_ANL_SHIP_PLAN_EE
             WHERE PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD
               AND COMPANY_ID          = V_C_COMPANY_ID;

            /* 원본: T LEFT JOIN LR (조립->전극) LEFT JOIN E ON CASE WHEN T.MEASURE_TYPE='R' THEN LR.x ELSE T.y END = E.z
               -> T·LR 를 인라인뷰로 먼저 외부조인해 E 조인키(CASE 식)를 계산한 뒤 E 를 (+) 조인 (결과 동일) */
            INSERT INTO SSP_ANL_SHIP_PLAN_EE
                 ( PLAN_START_YYYYMMDD
                 , COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , QTY_TO_PCM
                 , QTY_TO_CELL
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ELECTRODE_TYPE
                 , ETD_DATE
                 , ETA_DATE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 )
            SELECT V_PLAN_START_YYYYMMDD   /* PLAN_START_YYYYMMDD */
                 , T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 /* ,T.NPC_ITEM_ID */
                 , T.MEASURE_TYPE
                 , T.MEASURE
                 , T.YYYYMMDD
                 , ROUND(T.QTY, 0)                                     AS QTY
                 , ROUND(CEIL(T.QTY * NVL(E.CONVERT_TO_PCM, 1)), 0)    AS QTY_TO_PCM
                 , ROUND(CEIL(T.QTY * NVL(E.CONVERT_TO_CELL, 1)), 0)   AS QTY_TO_CELL
                 , T.FROM_DIVISION_ID
                 , T.FROM_SITE
                 , T.TO_DIVISION_ID
                 , T.TO_SITE
                 , T.BOD_ID
                 /* ,E.ELECTRODE_TYPE */
                 , (SELECT MAX(F.ELECTRODE_TYPE)
                      FROM SCM_MST_FINAL_ITEM_V F
                     WHERE F.ITEM_ID = T.ITEM_ID) AS ELECTRODE_TYPE
                 , T.ETD_DATE
                 , T.ETA_DATE
                 , V_BATCH_USER        /* CREATED_BY */
                 , SYSDATE             /* CREATION_DATE */
                 , V_BATCH_USER        /* LAST_UPDATED_BY */
                 , SYSDATE             /* T.LAST_UPDATE_DATE */
                 , NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
              FROM (SELECT IT.COMPANY_ID
                         , IT.DIVISION_ID
                         , IT.PLANT_ID
                         , IT.SCM_SITE_ID
                         , IT.MODEL_ID
                         , IT.ITEM_ID
                         , IT.MEASURE_TYPE
                         , IT.MEASURE
                         , IT.YYYYMMDD
                         , IT.QTY
                         , IT.FROM_DIVISION_ID
                         , IT.FROM_SITE
                         , IT.TO_DIVISION_ID
                         , IT.TO_SITE
                         , IT.BOD_ID
                         , IT.ETD_DATE
                         , IT.ETA_DATE
                         , CASE WHEN IT.MEASURE_TYPE = 'R' THEN LR.SEGMENT3   ELSE IT.DIVISION_ID END AS E_DIVISION_ID
                         , CASE WHEN IT.MEASURE_TYPE = 'R' THEN LR.ATTRIBUTE2 ELSE IT.SCM_SITE_ID END AS E_SCM_SITE_ID
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE IT
                         , SCM_ADM_LOOKUP_MASTER_DETAIL LR   /* 조립->전극 */
                     WHERE LR.SEGMENT1(+)    = IT.DIVISION_ID   /* 조립 DIVISION */
                       AND LR.SEGMENT2(+)    = IT.PLANT_ID      /* 조립 PLANT_ID */
                       AND LR.ATTRIBUTE1(+)  = IT.SCM_SITE_ID   /* 조립 SCM_SITE_ID */
                       AND LR.LOOKUP_TYPE(+) = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND IT.COMPANY_ID     = V_C_COMPANY_ID) T
                 , SSP_MST_SITE_ITEM_EE_V E
             WHERE E.DIVISION_ID(+) = T.E_DIVISION_ID
               AND E.SCM_SITE_ID(+) = T.E_SCM_SITE_ID
               AND E.ITEM_ID(+)     = T.ITEM_ID;

            /*-------------------------------------------------------------------------------------------------------------
              3. MEASURE별 Data생성 (CUTOFF용)
            ---------------------------------------------------------------------------------------------------------------
                <대상 MEASURE >
                    (O) 3-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                    (O) 3-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                    (O) 3-1-3. [R_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                    (O) 3-1-4. [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                    (O) 3-1-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)

                    (X) 3-1-6. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)
                    (X) 3-1-7. [R_SHIP_REQ_ETA] Shipment Request (ETA)
                    (X) 3-1-8. [R_SHIP_PLAN_ETD] Shipment Plan(Out)
                    (X) 3-1-9. [R_INV_SHIP_REQ] Inventory(Ship Req)
                    (X) 3-1-10.[R_INV_SHIP_PLAN] Inventory(Ship Plan)

                    (O) 3-2-1. [P_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                    (O) 3-2-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                    (O) 3-2-3. [P_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                    (O) 3-2-4. [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                    (X) 3-2-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)

                    (O) 3-2-6. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)  <-- 기생성
                    (X) 3-2-7. [P_SHIP_REQ_ETD] Shipment Request (ETD)
                    (O) 3-2-8. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)              <-- 기생성
                    (X) 3-2-9. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)
                    (X) 3-2-10.[P_INV_SIM] Inventory(Simualtion)
                    (X) 3-2-11.[P_INV_CONFIRM] Inventory(Confirm)

                3-0. CUTOFF용 전일 대상 추출 ITEM

                3-1. 기생성 정보 추출 (전날 기 생성된 정보)

                    (O) 3-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                    (O) 3-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                    (O) 3-1-3. [R_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                    (O) 3-1-4. [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                    (O) 3-1-6. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)  <-- 기생성

                    (O) 3-2-1. [P_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                    (O) 3-2-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                    (O) 3-2-3. [P_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                    (O) 3-2-4. [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                    (O) 3-2-6. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)  <-- 기생성
                    (O) 3-2-8. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)              <-- 기생성

                3-2. Request용 Measure생성(MEASURE_TYPE = R) 실시간,계산용 MEASURE
                    (O) 3-2-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                    (O) 3-2-7. [R_SHIP_REQ_ETA] Shipment Request (ETA)
                    (O) 3-2-8. [R_SHIP_PLAN_ETD] Shipment Plan(Out)
                    (O) 3-2-9. [R_INV_SHIP_REQ] Inventory(Ship Req)
                    (O) 3-2-10.[R_INV_SHIP_PLAN] Inventory(Ship Plan)

                3-3. Plan용 Measure생성(MEASURE_TYPE = P) 실시간,계산용 MEASURE

                    (0) 3-3-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                    (O) 3-3-7. [P_SHIP_REQ_ETD] Shipment Request (ETD)
                    (O) 3-3-9. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)
                    (O) 3-3-10.[P_INV_SIM] Inventory(Simualtion)
                    (O) 3-3-11.[P_INV_CONFIRM] Inventory(Confirm)
            --------------------------------------------------------------------------------------------------------------*/
            /* temp 테이블 생성 : SSP_ANL_SHIP_PLAN_EE insert 용도 (CUTOFF) */
            DELETE FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF;

            /*-------------------------------------------------------------------------------------------------------------
            3-0. CUTOFF용 전일 대상 추출
               #TMP_PLAN_ITEM_CUTOFF
            --------------------------------------------------------------------------------------------------------------*/
            /* Cutoff 용 이전 version */

            /* 계획 구간 Start End 일자 (plan_start_yyyymmdd-1 ~ 8주) (원본: 루프 안 DECLARE = '' 후 SET) */
            V_CUTOFF_PLAN_START_YYYYMMDD := TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');
            V_CUTOFF_PLAN_END_YYYYMMDD   := TO_CHAR(TO_DATE(V_CUTOFF_PLAN_START_YYYYMMDD, 'YYYYMMDD') + 56, 'YYYYMMDD');

            /* 실적구간 Start End 일자 (plan_start_yyyymmdd-1의 전주월요일  ~ 계획구간 start일자-1) */
            V_RESULT_CUTOFF_START_YYYYMMDD := NULL;
            V_RESULT_CUTOFF_END_YYYYMMDD   := NULL;

            /* plan_start_yyyymmdd-1의 전주월요일 (원본 SELECT @v = ..  -> MAX, 0행이면 NULL) */
            SELECT MAX(C.BASIS_YYYYMMDD)
              INTO V_RESULT_CUTOFF_START_YYYYMMDD
              FROM SCM_SYS_CALENDAR_M C
             WHERE C.ISO_YYYYWW = (SELECT MIN(IA.ISO_YYYYWW) AS ISO_YYYYWW
                                     FROM SCM_SYS_CALENDAR_M IA
                                    WHERE IA.BASIS_YYYYMMDD >= TO_CHAR(TO_DATE(V_CUTOFF_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 7, 'YYYYMMDD')
                                      AND IA.BASIS_YYYYMMDD <= V_CUTOFF_PLAN_START_YYYYMMDD)
               AND C.DAYOFWEEK = 'MON';

            V_RESULT_CUTOFF_END_YYYYMMDD := TO_CHAR(TO_DATE(V_CUTOFF_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1, 'YYYYMMDD');

            /* Cutoff 용 이전 FP 기준 정보 추출 */
            DELETE FROM GT_SPEE_PLAN_ITEM_CUTOFF;

            INSERT INTO GT_SPEE_PLAN_ITEM_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE )
            SELECT DISTINCT
                   T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , T.MEASURE_TYPE
              FROM SSP_ANL_SHIP_PLAN_EE T
             WHERE T.PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD
               AND T.COMPANY_ID          = V_C_COMPANY_ID;

            /*-----------------------------------------------------------------------------------------------------------
             3-1.  기생성 정보 추출 (전날 기 생성된 정보)
            -------------------------------------------------------------------------------------------------------------
                (O) 3-1-1. [R_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                (O) 3-1-2. [R_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                (O) 3-1-3. [R_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                (O) 3-1-4. [R_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                (O) 3-1-6. [R_SCP_SHIP_PLAN_ETA] SCP Target (Shipping Target ETA)  <-- 기생성

                (O) 3-2-1. [P_SCP_PROD_PLAN] SCP Target (Coater)                   <-- 기생성
                (O) 3-2-2. [P_FP_NPC_ASSY_PLAN] Assy Plan(Notching)                <-- 기생성
                (O) 3-2-3. [P_FP_COATER_PLAN] Coater Plan                          <-- 기생성
                (O) 3-2-4. [P_FP_COATER_POST_PLAN] Coater Plan+ Post Yield         <-- 기생성
                (O) 3-2-6. [P_SCP_SHIP_PLAN_ETD] SCP Target (Shipping Target ETD)  <-- 기생성
                (O) 3-2-8. [P_SHIP_PLAN_SIMU_ETD] Shipment Plan (ETD)              <-- 기생성
            -------------------------------------------------------------------------------------------------------------*/
            /* 기 생성 된 measure 추출 */
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT P.COMPANY_ID
                 , P.DIVISION_ID
                 , P.PLANT_ID
                 , P.SCM_SITE_ID
                 , P.MODEL_ID
                 , P.ITEM_ID
                 , P.MEASURE_TYPE
                 , P.MEASURE
                 , P.YYYYMMDD
                 , P.QTY
                 , P.FROM_DIVISION_ID
                 , P.FROM_SITE
                 , P.TO_DIVISION_ID
                 , P.TO_SITE
                 , P.BOD_ID
                 , P.ETD_DATE
                 , P.ETA_DATE
              FROM SSP_ANL_SHIP_PLAN_EE P
             WHERE P.PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD
               AND P.COMPANY_ID          = V_C_COMPANY_ID
               AND P.MEASURE IN ( 'R_SCP_PROD_PLAN'
                                , 'P_SCP_PROD_PLAN'
                                , 'R_FP_NPC_ASSY_PLAN'
                                , 'P_FP_NPC_ASSY_PLAN'
                                , 'R_FP_COATER_PLAN'
                                , 'P_FP_COATER_PLAN'
                                , 'R_FP_COATER_POST_PLAN'
                                , 'P_FP_COATER_POST_PLAN'
                                , 'R_SCP_SHIP_PLAN_ETA'
                                , 'P_SCP_SHIP_PLAN_ETD'
                                , 'P_SHIP_PLAN_SIMU_ETD' );

            /*-----------------------------------------------------------------------------------------------------------
             3-2. Request용 Measure생성(MEASURE_TYPE = R)
            -------------------------------------------------------------------------------------------------------------
                (O) 3-2-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                (O) 3-2-7. [R_SHIP_REQ_ETA] Shipment Request (ETA)
                (O) 3-2-8. [R_SHIP_PLAN_ETD] Shipment Plan(Out)
                (O) 3-2-9. [R_INV_SHIP_REQ] Inventory(Ship Req)
                (O) 3-2-10.[R_INV_SHIP_PLAN] Inventory(Ship Plan)
            -------------------------------------------------------------------------------------------------------------*/
            /*-----------------------------------------------------------------------------------------------------------
              3-2-5. [R_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                     Intransit + Ship Confirm + Ship Req
                     조립기준 도착 INTRANSIT
                     조립기준 TO_SITE : SSP_ANL_SHIP_CONFIRM
                     조립기준 TO_SITE : SSP_ANL_SHIP_REQ_EE (확정구간이후)
              원본 CONVERT(NVARCHAR(8), V.ETA_DATE, 112) : ETA_DATE 는 DATE (res/B05) -> TO_CHAR(.., 'YYYYMMDD')
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , 'R'                  AS MEASURE_TYPE
                 , 'R_INTRANSIT_ETA'    AS MEASURE
                 , X.YYYYMMDD           AS YYYYMMDD
                 , SUM(X.QTY)           AS QTY
                 , '-'                  AS FROM_DIVISION_ID
                 , '-'                  AS FROM_SITE
                 , '-'                  AS TO_DIVISION_ID
                 , '-'                  AS TO_SITE
                 , '-'                  AS BOD_ID
                 , '-'                  AS ETD_DATE
                 , '-'                  AS ETA_DATE
              FROM (SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , CASE WHEN TO_CHAR(V.ETA_DATE, 'YYYYMMDD') < V_CUTOFF_PLAN_START_YYYYMMDD THEN V_CUTOFF_PLAN_START_YYYYMMDD
                                ELSE TO_CHAR(V.ETA_DATE, 'YYYYMMDD') END AS YYYYMMDD
                         , NVL(V.INTRANSIT_QTY, 0)                       AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SSP_DNM_FP_MRP_INTRANSIT_SN V   /* SSP_DNM_FP_MRP_INTRANSIT_SN  V WITH(NOLOCK) */
                     WHERE V.COMPANY_ID      = M.COMPANY_ID
                       AND V.DIVISION_ID     = M.DIVISION_ID
                       AND V.PLANT_ID        = M.PLANT_ID
                       AND V.ITEM_ID         = M.ITEM_ID
                       AND V.INTRANSIT_QTY   > 0
                       AND M.MEASURE_TYPE    = 'R'

                     UNION ALL
                    /* Shipment Plan(In)-- CONFIRM */
                    SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , NVL(C.ETA_DATE, V_CUTOFF_PLAN_START_YYYYMMDD) AS YYYYMMDD
                         , NVL(C.QTY, 0)                                 AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SSP_ANL_SHIP_CONFIRM C
                     WHERE C.TO_SITE(+)      = M.SCM_SITE_ID
                       AND C.ITEM_ID(+)      = M.ITEM_ID
                       AND C.CHANGE_TYPE(+)  = 'C'
                       AND C.ETA_DATE(+)    >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND C.ETA_DATE(+)     < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND M.MEASURE_TYPE    = 'R'

                     UNION ALL

                    SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , NVL(R.ETA_DATE, V_CUTOFF_PLAN_START_YYYYMMDD) AS YYYYMMDD
                         , NVL(R.QTY, 0)                                 AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SSP_ANL_SHIP_REQ_EE R
                     WHERE R.TO_DIVISION_ID(+) = M.DIVISION_ID
                       AND R.TO_SITE(+)        = M.SCM_SITE_ID
                       AND R.ITEM_ID(+)        = M.ITEM_ID
                       AND R.CONFIRM_FLAG(+)  <> 'Y'  /* CONFIRM된 REQUEST 제외 */
                       AND R.ETA_DATE(+)      >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND R.ETA_DATE(+)       < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND M.MEASURE_TYPE      = 'R'
                       /*  2020-07-17   kimbk           Receipt(Intransit)+Shipment Plan(In)의 Plan in 값을 Shipment Plan의 Simulation값으로 표시
                           Division = '40' and From Site = 'A011-E' and To Site = '' 인 정보만 적용
                           기존 REQ 정보에서 위 정보는 제외 처리 함 */
                       AND NOT EXISTS (SELECT 1
                                         FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                        WHERE 1 = 1
                                          AND R.FROM_DIVISION_ID = B.SEGMENT2
                                          AND R.FROM_COMPANY_ID  = B.SEGMENT1
                                          AND R.FROM_SITE        = B.SEGMENT3
                                          AND R.TO_DIVISION_ID   = B.SEGMENT5
                                          AND R.TO_COMPANY_ID    = B.SEGMENT4
                                          AND R.TO_SITE          = B.ATTRIBUTE1
                                          AND B.LOOKUP_TYPE      = 'ELECTRODE_SHIP_FROM_TO'
                                          AND B.VALID_YN         = 'Y'
                                          AND B.SEGMENT2         = '40'
                                          AND B.SEGMENT5         = '40'
                                          AND B.SEGMENT1         = V_C100     /* 'C100' */
                                          AND B.SEGMENT3         = V_A011E    /* 'A011-E' */
                                          AND B.SEGMENT4         = V_G180     /* 'G180' */
                                          AND B.ATTRIBUTE1       = V_G182A)   /* 'G182-A' */

                     UNION ALL

                    /*  2020-07-17   kimbk           Receipt(Intransit)+Shipment Plan(In)의 Plan in 값을 Shipment Plan의 Simulation값으로 표시
                        Division = '40' and From Site = 'A011-E' and To Site = '' 인 정보만 적용
                        원본 LEFT OUTER JOIN (서브쿼리 B) ON .. AND B.ETA_DATE >= <함수식(B)> AND B.ETA_DATE < ..
                        -> B 만 참조하는 ON 조건은 B 사전 필터로 내림 */
                    SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , NVL(B.ETA_DATE, V_CUTOFF_PLAN_START_YYYYMMDD) AS YYYYMMDD
                         , NVL(B.QTY, 0)                                 AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , (SELECT SB.*
                              FROM (SELECT IB.SEGMENT5                                            AS TO_DIVISION_ID
                                         , FN_GET_SSP_SITE_INFO(IB.SEGMENT5, IB.ATTRIBUTE1, 'PLANT_ID') AS PLANT
                                         , IB.SEGMENT4                                            AS TO_COMPANY_ID
                                         , IB.ATTRIBUTE1                                          AS SCM_SITE_ID
                                         , NVL(IE.ELECTRODE_TYPE, '-')                            AS ELECTRODE_TYPE
                                         , IE.CELL_TYPE                                           AS CELL_TYPE
                                         , IE.MODEL_ID                                            AS MODEL_ID
                                         , IA.ITEM_ID
                                         , '-'                                                    AS FROM_SITE
                                         , '-'                                                    AS BOD_ID
                                         , 'R_INTRANSIT_ETA'                                      AS MEASURE
                                         /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                                         /* , CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](B.SEGMENT2 ,B.SEGMENT3) , CONVERT(DATETIME, A.YYYYMMDD,112)) ,112) AS ETA_DATE */
                                         , TO_CHAR(TO_DATE(IA.YYYYMMDD, 'YYYYMMDD')
                                                   + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, IB.SEGMENT2, IB.SEGMENT3, IA.YYYYMMDD), 'YYYYMMDD') AS ETA_DATE
                                         , IA.QTY                                                 AS QTY
                                         , IA.QTY * NVL(IE.CONVERT_TO_PCM, 1)                     AS QTY_TO_PCM
                                         , IA.QTY * NVL(IE.CONVERT_TO_CELL, 1)                    AS QTY_TO_CELL
                                         , '-'                                                    AS LAST_UPDATED_BY
                                         , IA.LAST_UPDATE_DATE
                                      FROM SSP_ANL_SHIP_PLAN_EE IA
                                         , SCM_ADM_LOOKUP_MASTER_DETAIL IB
                                         , SSP_MST_SITE_ITEM_EE_V IE
                                     WHERE IA.DIVISION_ID         = IB.SEGMENT2
                                       AND IA.COMPANY_ID          = IB.SEGMENT1
                                       AND IA.SCM_SITE_ID         = IB.SEGMENT3
                                       AND IE.DIVISION_ID(+)      = IA.DIVISION_ID
                                       AND IE.SCM_SITE_ID(+)      = IA.SCM_SITE_ID
                                       AND IE.ITEM_ID(+)          = IA.ITEM_ID
                                       AND IB.LOOKUP_TYPE         = 'ELECTRODE_SHIP_FROM_TO'
                                       AND IB.VALID_YN            = 'Y'
                                       AND IB.SEGMENT2            = '40'
                                       AND IB.SEGMENT5            = '40'
                                       AND IB.SEGMENT1            = V_C100     /* 'C100' */
                                       AND IB.SEGMENT3            = V_A011E    /* 'A011-E' */
                                       AND IB.SEGMENT4            = V_G180     /* 'G180' */
                                       AND IB.ATTRIBUTE1          = V_G182A    /* 'G182-A' */
                                       AND IA.MEASURE             = 'P_SHIP_PLAN_SIMU_ETD'
                                       AND IA.PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD
                                       /* AND   A.YYYYMMDD >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](B.SEGMENT2 ,B.SEGMENT3) , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112) -- @P_PLAN_START_YYYYMMDD */
                                       /* AND   A.YYYYMMDD <= @v_cutoff_plan_end_yyyymmdd -- @P_PLAN_END_YYYYMMDD */
                                   ) SB
                             WHERE 1 = 1
                               /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                               /* AND B.ETA_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](B.TO_DIVISION_ID ,B.SCM_SITE_ID) , CONVERT(DATETIME, @v_plan_start_yyyymmdd ,112)) ,112) -- @P_PLAN_START_YYYYMMDD */
                               AND SB.ETA_DATE >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                          + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, SB.TO_DIVISION_ID, SB.SCM_SITE_ID, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                               AND SB.ETA_DATE  < V_CUTOFF_PLAN_END_YYYYMMDD
                           ) B
                     WHERE B.TO_DIVISION_ID(+) = M.DIVISION_ID
                       AND B.SCM_SITE_ID(+)    = M.SCM_SITE_ID
                       AND B.ITEM_ID(+)        = M.ITEM_ID
                       AND M.MEASURE_TYPE      = 'R'
                   ) X
             WHERE X.COMPANY_ID = V_C_COMPANY_ID
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
              3-2-7. [R_SHIP_REQ_ETA] Shipment Request (ETA) :
                     SSP_ANL_SHIP_REQ_EE
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , 'R'                  AS MEASURE_TYPE
                 , 'R_SHIP_REQ_ETA'     AS MEASURE
                 , R.ETA_DATE           AS YYYYMMDD
                 , SUM(R.QTY)           AS QTY
                 , R.FROM_DIVISION_ID   AS FROM_DIVISION_ID
                 , R.FROM_SITE          AS FROM_SITE
                 , R.TO_DIVISION_ID     AS TO_DIVISION_ID
                 , R.TO_SITE            AS TO_SITE
                 , R.BOD_ID             AS BOD_ID
                 , R.ETD_DATE           AS ETD_DATE
                 , R.ETA_DATE           AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                 , SSP_ANL_SHIP_REQ_EE R
             WHERE R.TO_DIVISION_ID = T.DIVISION_ID
               AND R.TO_SITE        = T.SCM_SITE_ID
               AND R.ITEM_ID        = T.ITEM_ID
               AND R.ETA_DATE      >= V_RESULT_CUTOFF_START_YYYYMMDD
               AND R.ETA_DATE       < V_CUTOFF_PLAN_END_YYYYMMDD
               AND T.MEASURE_TYPE   = 'R'
               AND T.COMPANY_ID     = V_C_COMPANY_ID
             GROUP BY T.COMPANY_ID
                    , T.DIVISION_ID
                    , T.PLANT_ID
                    , T.SCM_SITE_ID
                    , T.MODEL_ID
                    , T.ITEM_ID
                    , R.FROM_DIVISION_ID
                    , R.FROM_SITE
                    , R.TO_DIVISION_ID
                    , R.TO_SITE
                    , R.BOD_ID
                    , R.ETA_DATE
                    , R.ETD_DATE;

            /*-----------------------------------------------------------------------------------------------------------
              3-2-8. [R_SHIP_PLAN_ETD] Shipment Plan(Out) : 출하실적 + 출하 확정 + 출하요청
                     기준SITE의 전극 SITE = FROM_SITE
                     과거구간 : OWMS 재고
                     확정구간 : 출하확정
                     확정구간 이후 : 출하확정 + 출하요청
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , 'R'                  AS MEASURE_TYPE
                 , 'R_SHIP_PLAN_ETD'    AS MEASURE
                 , X.YYYYMMDD           AS YYYYMMDD
                 , SUM(X.QTY)           AS QTY
                 , X.FROM_DIVISION_ID   AS FROM_DIVISION_ID
                 , X.FROM_SITE          AS FROM_SITE
                 , X.TO_DIVISION_ID     AS TO_DIVISION_ID
                 , X.TO_SITE            AS TO_SITE
                 , X.BOD_ID             AS BOD_ID
                 , X.ETD_DATE           AS ETD_DATE
                 , X.ETA_DATE           AS ETA_DATE
              FROM (
                    /* 출하 실적(OWMS) : 과거 실적구간 */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID          AS MODEL_ID
                         , V.ITEM_ID           AS ITEM_ID
                         , V.YYYYMMDD          AS YYYYMMDD
                         , V.QTY               AS QTY
                         , V.DIVISION_ID       AS FROM_DIVISION_ID
                         , V.FROM_SITE         AS FROM_SITE
                         , '-'                 AS TO_DIVISION_ID
                         , '-'                 AS TO_SITE
                         , '-'                 AS BOD_ID
                         , '-'                 AS ETD_DATE
                         , '-'                 AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SSP_DNM_SHIP_RESULT_OWMS_V V
                     WHERE L.SEGMENT1      = T.DIVISION_ID    /* 조립 DIVISION */
                       AND L.SEGMENT2      = T.PLANT_ID       /* 조립 PLANT_ID */
                       AND L.ATTRIBUTE1    = T.SCM_SITE_ID    /* 조립 SCM_SITE_ID */
                       AND V.DIVISION_ID   = L.SEGMENT3       /* 전극 DIVISION */
                       AND V.FROM_SITE     = L.ATTRIBUTE2     /* 전극 SCM_SITE_ID */
                       AND V.ITEM_ID       = T.ITEM_ID
                       AND L.LOOKUP_TYPE   = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN      = 'Y'
                       AND T.MEASURE_TYPE  = 'R'
                       AND V.YYYYMMDD     >= V_RESULT_CUTOFF_START_YYYYMMDD  /* @v_cutoff_plan_start_yyyymmdd -- ETD */
                       AND V.YYYYMMDD     <= V_RESULT_CUTOFF_END_YYYYMMDD
                       AND T.COMPANY_ID    = V_C_COMPANY_ID

                     UNION ALL

                    /* 출하 확정( @v_cutoff_plan_start_yyyymmdd ~ 전체 ) */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID                  AS MODEL_ID
                         , T.ITEM_ID
                         , C.YYYYMMDD                  AS YYYYMMDD
                         , C.QTY                       AS QTY
                         , C.ORIGIN_FROM_DIVISION_ID   AS FROM_DIVISION_ID
                         , C.FROM_SITE                 AS FROM_SITE
                         , C.ORIGIN_TO_DIVISION_ID     AS TO_DIVISION_ID
                         , C.TO_SITE                   AS TO_SITE
                         , C.BOD_ID                    AS BOD_ID
                         , C.ETD_DATE                  AS ETD_DATE
                         , C.ETA_DATE                  AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SSP_ANL_SHIP_CONFIRM C
                     WHERE L.SEGMENT1      = T.DIVISION_ID    /* 조립 DIVISION */
                       AND L.SEGMENT2      = T.PLANT_ID       /* 조립 PLANT_ID */
                       AND L.ATTRIBUTE1    = T.SCM_SITE_ID    /* 조립 SCM_SITE_ID */
                       AND C.DIVISION_ID   = L.SEGMENT3       /* 전극 DIVISION */
                       AND C.FROM_SITE     = L.ATTRIBUTE2     /* 전극 SCM_SITE_ID */
                       AND C.ITEM_ID       = T.ITEM_ID
                       AND L.LOOKUP_TYPE   = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN      = 'Y'
                       AND C.CHANGE_TYPE   = 'C'
                       AND T.MEASURE_TYPE  = 'R'
                       AND C.YYYYMMDD     >= V_CUTOFF_PLAN_START_YYYYMMDD  /* @v_cutoff_plan_start_yyyymmdd -- ETD */
                       AND C.YYYYMMDD      < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND T.COMPANY_ID    = V_C_COMPANY_ID

                     UNION ALL

                    /* 출하요청 ( 확정 구간 이후 ) */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID
                         , T.ITEM_ID
                         , R.ETD_DATE          AS YYYYMMDD
                         , R.QTY               AS QTY
                         , R.FROM_DIVISION_ID  AS FROM_DIVISION_ID
                         , R.FROM_SITE         AS FROM_SITE
                         , R.TO_DIVISION_ID    AS TO_DIVISION_ID
                         , R.TO_SITE           AS TO_SITE
                         , R.BOD_ID            AS BOD_ID
                         , R.ETD_DATE          AS ETD_DATE
                         , R.ETA_DATE          AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L
                         , SSP_ANL_SHIP_REQ_EE R
                     WHERE L.SEGMENT1          = T.DIVISION_ID    /* 조립 DIVISION */
                       AND L.SEGMENT2          = T.PLANT_ID       /* 조립 PLANT_ID */
                       AND L.ATTRIBUTE1        = T.SCM_SITE_ID    /* 조립 SCM_SITE_ID */
                       AND R.FROM_DIVISION_ID  = L.SEGMENT3       /* 전극 DIVISION */
                       AND R.FROM_PLANT_ID     = L.SEGMENT4       /* 전극 PLANT_ID */
                       AND R.FROM_SITE         = L.ATTRIBUTE2     /* 전극 SCM_SITE_ID */
                       AND R.ITEM_ID           = T.ITEM_ID
                       AND L.LOOKUP_TYPE       = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN          = 'Y'
                       AND T.MEASURE_TYPE      = 'R'
                       /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                       /* AND R.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID ,R.FROM_SITE) , CONVERT(DATETIME, @v_cutoff_plan_start_yyyymmdd ,112)) ,112) */
                       AND R.ETD_DATE         >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1
                                                         + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                       AND R.ETD_DATE          < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND T.COMPANY_ID        = V_C_COMPANY_ID
                   ) X
             WHERE 1 = 1
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.YYYYMMDD
                    , X.FROM_DIVISION_ID
                    , X.FROM_SITE
                    , X.TO_DIVISION_ID
                    , X.TO_SITE
                    , X.BOD_ID
                    , X.ETD_DATE
                    , X.ETA_DATE;

            /*-----------------------------------------------------------------------------------------------------------
              3-2-4. [R_INV_SHIP_REQ] Inventory(Ship Req) 계산
              R_INV_SHIP_REQ(당일) = BOH - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일)
              R_INV_SHIP_REQ(익일) = R_INV_SHIP_REQ(당일) + C_FP_COATER_PLAN(당일) - C_FP_NPC_ASSY_PLAN(익일) - R_SHIP_PLAN_ETD(익일) + R_SHIP_REQ_ETA(익일)
            -----------------------------------------------------------------------------------------------------------*/
            /* Cutoff 용 이전 BOH 정보 추출 */
            DELETE FROM GT_SPEE_BOH_CUTOFF_EE;

            INSERT INTO GT_SPEE_BOH_CUTOFF_EE
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , TOT_BOH_QTY
                 , CUTOFF_DATE
                 , MEASURE_TYPE )
            SELECT A.COMPANY_ID
                 , A.DIVISION_ID
                 , A.PLANT_ID
                 , A.SCM_SITE_ID
                 , A.MODEL_ID
                 , A.ITEM_ID
                 , A.TOT_BOH_QTY
                 , A.CUTOFF_DATE
                 , A.MEASURE_TYPE
              FROM SSP_ANL_BOH_CUTOFF_EE A
             WHERE A.CUTOFF_DATE = V_CUTOFF_PLAN_START_YYYYMMDD
               AND A.COMPANY_ID  = V_C_COMPANY_ID;

            /* 원본 WITH .. INSERT INTO .. SELECT (CTE 가 INSERT 앞) -> Oracle INSERT INTO .. WITH .. SELECT
               Z 의 달력 외부조인은 ON 에 상수 조건만 있어 (+) 로 쓰면 외부 곱집합이 됨 -> ANSI LEFT OUTER JOIN 유지 (같은 쿼리 블록에 (+) 섞지 않음) */
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
              WITH R_INV_SHIP_REQ AS (   /* R_INV_SHIP_REQ(당일) = BOH - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
                            SELECT X.COMPANY_ID
                                 , X.DIVISION_ID
                                 , X.PLANT_ID
                                 , X.SCM_SITE_ID
                                 , X.MODEL_ID
                                 , X.ITEM_ID
                                 , SUM(X.QTY) AS QTY
                              FROM (
                                    /* BOH */
                                    SELECT B.COMPANY_ID
                                         , B.DIVISION_ID
                                         , B.PLANT_ID
                                         , B.SCM_SITE_ID
                                         , B.MODEL_ID
                                         , B.ITEM_ID
                                         , B.TOT_BOH_QTY AS QTY
                                      FROM GT_SPEE_BOH_CUTOFF_EE B
                                     WHERE B.MEASURE_TYPE = 'R'
                                       AND B.CUTOFF_DATE  = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND B.COMPANY_ID   = V_C_COMPANY_ID

                                     UNION ALL
                                    /* - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , NVL(SUM(CASE WHEN T.MEASURE = 'R_FP_NPC_ASSY_PLAN' THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'R_SHIP_PLAN_ETD'    THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'R_SHIP_REQ_ETA'     THEN NVL(T.QTY, 0)
                                                        ELSE 0 END), 0) AS QTY
                                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                     WHERE T.MEASURE_TYPE = 'R'
                                       AND T.YYYYMMDD     = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND T.MEASURE IN ('R_FP_NPC_ASSY_PLAN', 'R_SHIP_PLAN_ETD', 'R_SHIP_REQ_ETA')
                                       AND T.COMPANY_ID   = V_C_COMPANY_ID
                                     GROUP BY T.COMPANY_ID
                                            , T.DIVISION_ID
                                            , T.PLANT_ID
                                            , T.SCM_SITE_ID
                                            , T.MODEL_ID
                                            , T.ITEM_ID
                                   ) X
                             GROUP BY X.COMPANY_ID
                                    , X.DIVISION_ID
                                    , X.PLANT_ID
                                    , X.SCM_SITE_ID
                                    , X.MODEL_ID
                                    , X.ITEM_ID
                            )
                 , Z AS (
                            SELECT DISTINCT
                                   T.COMPANY_ID
                                 , T.DIVISION_ID
                                 , T.PLANT_ID
                                 , T.SCM_SITE_ID
                                 , T.MODEL_ID
                                 , T.ITEM_ID
                                 , C.YYYYMMDD
                              FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                   LEFT OUTER JOIN (SELECT IC.BASIS_YYYYMMDD AS YYYYMMDD
                                                      FROM SCM_SYS_CALENDAR_M IC
                                                     WHERE IC.BASIS_YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                                                       AND IC.BASIS_YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD) C
                                ON C.YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                               AND C.YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD
                             WHERE T.MEASURE_TYPE = 'R'
                               AND T.COMPANY_ID   = V_C_COMPANY_ID
                               AND T.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                             GROUP BY T.COMPANY_ID
                                    , T.DIVISION_ID
                                    , T.PLANT_ID
                                    , T.SCM_SITE_ID
                                    , T.MODEL_ID
                                    , T.ITEM_ID
                                    , C.YYYYMMDD
                        )
            /* R_INV_SHIP_REQ(익일) = R_INV_SHIP_REQ(전일) - C_FP_COATER_PLAN(전일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
            SELECT Z.COMPANY_ID
                 , Z.DIVISION_ID
                 , Z.PLANT_ID
                 , Z.SCM_SITE_ID
                 , Z.MODEL_ID
                 , Z.ITEM_ID
                 , 'R'               AS MEASURE_TYPE
                 , 'R_INV_SHIP_REQ'  AS MEASURE
                 , Z.YYYYMMDD
                 /* ---------------------------------------------------- */
                 /* R_INV_SHIP_REQ(전일) */
                 , NVL(B.QTY, 0)
                   +
                   /* + C_FP_COATER_PLAN(전일) */
                   (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'R_FP_COATER_PLAN' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SA
                     WHERE 1 = 1
                       AND SA.MEASURE_TYPE = 'R'
                       AND SA.COMPANY_ID   = Z.COMPANY_ID
                       AND SA.DIVISION_ID  = Z.DIVISION_ID
                       AND SA.PLANT_ID     = Z.PLANT_ID
                       AND SA.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SA.MODEL_ID     = Z.MODEL_ID
                       AND SA.ITEM_ID      = Z.ITEM_ID
                       AND SA.MEASURE     IN ('R_FP_COATER_PLAN')
                       AND SA.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD     < Z.YYYYMMDD)
                   +
                   /* C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
                   (SELECT NVL(SUM(CASE WHEN SB.MEASURE = 'R_FP_NPC_ASSY_PLAN' THEN NVL(SB.QTY, 0) * -1
                                        WHEN SB.MEASURE = 'R_SHIP_PLAN_ETD'    THEN NVL(SB.QTY, 0) * -1
                                        WHEN SB.MEASURE = 'R_SHIP_REQ_ETA'     THEN NVL(SB.QTY, 0)
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SB
                     WHERE 1 = 1
                       AND SB.MEASURE_TYPE = 'R'
                       AND SB.COMPANY_ID   = Z.COMPANY_ID
                       AND SB.DIVISION_ID  = Z.DIVISION_ID
                       AND SB.PLANT_ID     = Z.PLANT_ID
                       AND SB.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SB.MODEL_ID     = Z.MODEL_ID
                       AND SB.ITEM_ID      = Z.ITEM_ID
                       AND SB.MEASURE     IN ('R_FP_NPC_ASSY_PLAN', 'R_SHIP_PLAN_ETD', 'R_SHIP_REQ_ETA')
                       AND SB.YYYYMMDD     > V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SB.YYYYMMDD    <= Z.YYYYMMDD)
                 , '-'  AS FROM_DIVISION_ID
                 , '-'  AS FROM_SITE
                 , '-'  AS TO_DIVISION_ID
                 , '-'  AS TO_SITE
                 , '-'  AS BOD_ID
                 , '-'  AS ETD_DATE
                 , '-'  AS ETA_DATE
              /* -------------------------------------------------------------------------------------------------------------------------------------- */
              FROM Z
                 , R_INV_SHIP_REQ B
             WHERE B.COMPANY_ID(+)  = Z.COMPANY_ID
               AND B.DIVISION_ID(+) = Z.DIVISION_ID
               AND B.PLANT_ID(+)    = Z.PLANT_ID
               AND B.SCM_SITE_ID(+) = Z.SCM_SITE_ID
               AND B.MODEL_ID(+)    = Z.MODEL_ID
               AND B.ITEM_ID(+)     = Z.ITEM_ID
             ORDER BY Z.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
              3-2-5. [R_INV_SHIP_PLAN] Inventory(Ship Plan) 계산
              R_INV_SHIP_PLAN(당일) = BOH + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일)
              R_INV_SHIP_PLAN(익일) = R_INV_SHIP_PLAN(전일)  + C_FP_COATER_PLAN(전일) + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 /* ,NPC_ITEM_ID */
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
              WITH R_INV_SHIP_PLAN AS (   /* R_INV_SHIP_PLAN(당일) = BOH + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
                            SELECT X.COMPANY_ID
                                 , X.DIVISION_ID
                                 , X.PLANT_ID
                                 , X.SCM_SITE_ID
                                 , X.MODEL_ID
                                 , X.ITEM_ID
                                 , SUM(X.QTY) AS QTY
                              FROM (
                                    /* BOH */
                                    SELECT B.COMPANY_ID
                                         , B.DIVISION_ID
                                         , B.PLANT_ID
                                         , B.SCM_SITE_ID
                                         , B.MODEL_ID
                                         , B.ITEM_ID
                                         , B.TOT_BOH_QTY AS QTY
                                      FROM GT_SPEE_BOH_CUTOFF_EE B
                                     WHERE B.MEASURE_TYPE = 'R'
                                       AND B.CUTOFF_DATE  = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND B.COMPANY_ID   = V_C_COMPANY_ID

                                     UNION ALL
                                    /* + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) + R_SHIP_REQ_ETA(당일) */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , NVL(SUM(CASE WHEN T.MEASURE = 'R_INTRANSIT_ETA'    THEN NVL(T.QTY, 0)
                                                        WHEN T.MEASURE = 'R_FP_NPC_ASSY_PLAN' THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'R_SHIP_PLAN_ETD'    THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'R_SHIP_REQ_ETA'     THEN NVL(T.QTY, 0)
                                                        ELSE 0 END), 0) AS QTY
                                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                     WHERE T.MEASURE_TYPE = 'R'
                                       AND T.YYYYMMDD     = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND T.MEASURE IN ('R_INTRANSIT_ETA', 'R_FP_NPC_ASSY_PLAN', 'R_SHIP_PLAN_ETD', 'R_SHIP_REQ_ETA')
                                       AND T.COMPANY_ID   = V_C_COMPANY_ID
                                     GROUP BY T.COMPANY_ID
                                            , T.DIVISION_ID
                                            , T.PLANT_ID
                                            , T.SCM_SITE_ID
                                            , T.MODEL_ID
                                            , T.ITEM_ID
                                   ) X
                             GROUP BY X.COMPANY_ID
                                    , X.DIVISION_ID
                                    , X.PLANT_ID
                                    , X.SCM_SITE_ID
                                    , X.MODEL_ID
                                    , X.ITEM_ID
                            )
                 , Z AS (
                            SELECT DISTINCT
                                   T.COMPANY_ID
                                 , T.DIVISION_ID
                                 , T.PLANT_ID
                                 , T.SCM_SITE_ID
                                 , T.MODEL_ID
                                 , T.ITEM_ID
                                 , C.YYYYMMDD
                              FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                   LEFT OUTER JOIN (SELECT IC.BASIS_YYYYMMDD AS YYYYMMDD
                                                      FROM SCM_SYS_CALENDAR_M IC
                                                     WHERE IC.BASIS_YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                                                       AND IC.BASIS_YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD) C
                                ON C.YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                               AND C.YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD
                             WHERE 1 = 1
                               AND T.MEASURE_TYPE = 'R'
                               AND T.COMPANY_ID   = V_C_COMPANY_ID
                               AND T.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                             GROUP BY T.COMPANY_ID
                                    , T.DIVISION_ID
                                    , T.PLANT_ID
                                    , T.SCM_SITE_ID
                                    , T.MODEL_ID
                                    , T.ITEM_ID
                                    , C.YYYYMMDD
                        )
            /* R_INV_SHIP_PLAN(익일) = R_INV_SHIP_PLAN(전일)  + C_FP_COATER_PLAN(전일) + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) */
            SELECT Z.COMPANY_ID
                 , Z.DIVISION_ID
                 , Z.PLANT_ID
                 , Z.SCM_SITE_ID
                 , Z.MODEL_ID
                 , Z.ITEM_ID
                 , 'R'                AS MEASURE_TYPE
                 , 'R_INV_SHIP_PLAN'  AS MEASURE
                 , Z.YYYYMMDD
                 /* ---------------------------------------------------- */
                 /* R_INV_SHIP_PLAN(전일) */
                 , NVL(B.QTY, 0)
                   +
                   /* + C_FP_COATER_PLAN(전일) */
                   (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'R_FP_COATER_PLAN' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SA
                     WHERE 1 = 1
                       AND SA.MEASURE_TYPE = 'R'
                       AND SA.COMPANY_ID   = Z.COMPANY_ID
                       AND SA.DIVISION_ID  = Z.DIVISION_ID
                       AND SA.PLANT_ID     = Z.PLANT_ID
                       AND SA.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SA.MODEL_ID     = Z.MODEL_ID
                       AND SA.ITEM_ID      = Z.ITEM_ID
                       /* AND ISNULL(T.NPC_ITEM_ID,'') = ISNULL(Z.NPC_ITEM_ID,'') */
                       AND SA.MEASURE     IN ('R_FP_COATER_PLAN')
                       AND SA.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD     < Z.YYYYMMDD)
                   +
                   /* + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - R_SHIP_PLAN_ETD(당일) */
                   (SELECT NVL(SUM(CASE WHEN SB.MEASURE = 'R_INTRANSIT_ETA'    THEN NVL(SB.QTY, 0)
                                        WHEN SB.MEASURE = 'R_FP_NPC_ASSY_PLAN' THEN NVL(SB.QTY, 0) * -1
                                        WHEN SB.MEASURE = 'R_SHIP_PLAN_ETD'    THEN NVL(SB.QTY, 0) * -1
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SB
                     WHERE 1 = 1
                       AND SB.MEASURE_TYPE = 'R'
                       AND SB.COMPANY_ID   = Z.COMPANY_ID
                       AND SB.DIVISION_ID  = Z.DIVISION_ID
                       AND SB.PLANT_ID     = Z.PLANT_ID
                       AND SB.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SB.MODEL_ID     = Z.MODEL_ID
                       AND SB.ITEM_ID      = Z.ITEM_ID
                       AND SB.MEASURE     IN ('R_INTRANSIT_ETA', 'R_FP_NPC_ASSY_PLAN', 'R_SHIP_PLAN_ETD')
                       AND SB.YYYYMMDD     > V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SB.YYYYMMDD    <= Z.YYYYMMDD)
                 , '-'  AS FROM_DIVISION_ID
                 , '-'  AS FROM_SITE
                 , '-'  AS TO_DIVISION_ID
                 , '-'  AS TO_SITE
                 , '-'  AS BOD_ID
                 , '-'  AS ETD_DATE
                 , '-'  AS ETA_DATE
              /* -------------------------------------------------------------------------------------------------------------------------------------- */
              FROM Z
                 , R_INV_SHIP_PLAN B
             WHERE B.COMPANY_ID(+)  = Z.COMPANY_ID
               AND B.DIVISION_ID(+) = Z.DIVISION_ID
               AND B.PLANT_ID(+)    = Z.PLANT_ID
               AND B.SCM_SITE_ID(+) = Z.SCM_SITE_ID
               AND B.MODEL_ID(+)    = Z.MODEL_ID
               AND B.ITEM_ID(+)     = Z.ITEM_ID
             ORDER BY Z.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
             3-3. Plan용 Measure생성(MEASURE_TYPE = P)
            -------------------------------------------------------------------------------------------------------------
                (0) 3-3-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                (O) 3-3-7. [P_SHIP_REQ_ETD] Shipment Request (ETD)
                (O) 3-3-9. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD)
                (O) 3-3-10.[P_INV_SIM] Inventory(Simualtion)
                (O) 3-3-11.[P_INV_CONFIRM] Inventory(Confirm)
            -------------------------------------------------------------------------------------------------------------*/

            /*-----------------------------------------------------------------------------------------------------------
              3-3-5. [P_INTRANSIT_ETA] Receipt(Intransit)+Shipment Plan(In)
                     Intransit + Ship Confirm + Ship Req
                     전극-> 조립 변경
                     조립기준 도착 INTRANSIT
                     조립기준 TO_SITE : SSP_ANL_SHIP_CONFIRM
                     조립기준 TO_SITE : SSP_ANL_SHIP_REQ_EE (확정구간이후)
              C·R 외부조인은 L(매핑)·M 두 테이블과 연결 -> (+) 다중 외부조인 (Oracle 12c 이상 허용, 개발서버 19c)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , 'P'                  AS MEASURE_TYPE
                 , 'P_INTRANSIT_ETA'    AS MEASURE
                 , X.YYYYMMDD           AS YYYYMMDD
                 , SUM(X.QTY)           AS QTY
                 , '-'                  AS FROM_DIVISION_ID
                 , '-'                  AS FROM_SITE
                 , '-'                  AS TO_DIVISION_ID
                 , '-'                  AS TO_SITE
                 , '-'                  AS BOD_ID
                 , '-'                  AS ETD_DATE
                 , '-'                  AS ETA_DATE
              FROM (SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , CASE WHEN TO_CHAR(V.ETA_DATE, 'YYYYMMDD') < V_CUTOFF_PLAN_START_YYYYMMDD THEN V_CUTOFF_PLAN_START_YYYYMMDD
                                ELSE TO_CHAR(V.ETA_DATE, 'YYYYMMDD') END AS YYYYMMDD
                         , NVL(V.INTRANSIT_QTY, 0)                       AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L    /* SEGMENT1:A_DIVISION_ID  ,SEGMENT2 : A_PLANT_ID */
                         , SSP_DNM_FP_MRP_INTRANSIT_SN V
                     WHERE L.SEGMENT3        = M.DIVISION_ID   /* 전극 DIVISION */
                       AND L.SEGMENT4        = M.PLANT_ID      /* 전극 PLANT_ID */
                       AND L.ATTRIBUTE2      = M.SCM_SITE_ID   /* 전극 SCM_SITE_ID */
                       AND V.DIVISION_ID     = L.SEGMENT1      /* 조립 DIVISION */
                       AND V.PLANT_ID        = L.SEGMENT2      /* 조립 PLANT_ID */
                       AND V.ITEM_ID         = M.ITEM_ID
                       AND L.LOOKUP_TYPE     = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN        = 'Y'             /* 전극-> 조립 */
                       AND V.INTRANSIT_QTY   > 0
                       AND M.MEASURE_TYPE    = 'P'

                     UNION ALL

                    /* Shipment Plan(In) */
                    SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , NVL(C.ETA_DATE, V_CUTOFF_PLAN_START_YYYYMMDD) AS YYYYMMDD
                         , NVL(C.QTY, 0)                                 AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L    /* SEGMENT1:A_DIVISION_ID  ,SEGMENT2 : A_PLANT_ID , ATTRIBUTE1 : A_SCM_SITE_ID */
                         , SSP_ANL_SHIP_CONFIRM C
                     WHERE L.SEGMENT3                   = M.DIVISION_ID   /* 전극 DIVISION */
                       AND L.SEGMENT4                   = M.PLANT_ID      /* 전극 PLANT_ID */
                       AND L.ATTRIBUTE2                 = M.SCM_SITE_ID   /* 전극 SCM_SITE_ID */
                       AND C.ORIGIN_TO_DIVISION_ID(+)   = L.SEGMENT1      /* S.DIVISION_ID */
                       AND C.TO_SITE(+)                 = L.ATTRIBUTE1    /* S.SCM_SITE_ID */
                       AND C.ITEM_ID(+)                 = M.ITEM_ID
                       AND L.LOOKUP_TYPE                = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN                   = 'Y'             /* 전극-> 조립 */
                       AND C.CHANGE_TYPE(+)             = 'C'
                       AND C.ETA_DATE(+)               >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND C.ETA_DATE(+)                < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND M.MEASURE_TYPE               = 'P'

                     UNION ALL

                    /* Shipment Request(In) */
                    SELECT M.COMPANY_ID
                         , M.DIVISION_ID
                         , M.PLANT_ID
                         , M.SCM_SITE_ID
                         , M.MODEL_ID
                         , M.ITEM_ID
                         , NVL(R.ETA_DATE, V_CUTOFF_PLAN_START_YYYYMMDD) AS YYYYMMDD
                         , NVL(R.QTY, 0)                                 AS QTY
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF M
                         , SCM_ADM_LOOKUP_MASTER_DETAIL L    /* SEGMENT1:A_DIVISION_ID  ,SEGMENT2 : A_PLANT_ID */
                         , SSP_ANL_SHIP_REQ_EE R
                     WHERE L.SEGMENT3            = M.DIVISION_ID   /* 전극 DIVISION */
                       AND L.SEGMENT4            = M.PLANT_ID      /* 전극 PLANT_ID */
                       AND L.ATTRIBUTE2          = M.SCM_SITE_ID   /* 전극 SCM_SITE_ID */
                       AND R.TO_DIVISION_ID(+)   = L.SEGMENT1      /* S.DIVISION_ID */
                       AND R.TO_SITE(+)          = L.ATTRIBUTE1    /* S.SCM_SITE_ID */
                       AND R.ITEM_ID(+)          = M.ITEM_ID
                       AND L.LOOKUP_TYPE         = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       AND L.VALID_YN            = 'Y'             /* 전극-> 조립 */
                       AND R.ETA_DATE(+)        >= V_CUTOFF_PLAN_START_YYYYMMDD  /* CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID ,R.FROM_SITE) , CONVERT(DATETIME, @v_cutoff_plan_start_yyyymmdd ,112)) ,112) */
                       AND R.ETA_DATE(+)         < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND R.CONFIRM_FLAG(+)    <> 'Y'  /*  CONFIRM된 REQUEST 제외 */
                       AND M.MEASURE_TYPE        = 'P'
                   ) X
             WHERE X.COMPANY_ID = V_C_COMPANY_ID
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
              3-3-7. [P_SHIP_REQ_ETD] Shipment Request (ETD)
                      #TMP_PLAN_ITEM_CUTOFF.SCM_SITE_ID = 출하요청의 FROM_SITE
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , 'P'                  AS MEASURE_TYPE
                 , 'P_SHIP_REQ_ETD'     AS MEASURE
                 , R.ETD_DATE           AS YYYYMMDD
                 , SUM(R.QTY)           AS QTY
                 , R.FROM_DIVISION_ID   AS FROM_DIVISION_ID
                 , R.FROM_SITE          AS FROM_SITE
                 , R.TO_DIVISION_ID     AS TO_DIVISION_ID
                 , R.TO_SITE            AS TO_SITE
                 , R.BOD_ID             AS BOD_ID
                 , R.ETD_DATE           AS ETD_DATE
                 , R.ETA_DATE           AS ETA_DATE
              FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                 , SSP_ANL_SHIP_REQ_EE R
             WHERE R.FROM_DIVISION_ID = T.DIVISION_ID
               AND R.FROM_SITE        = T.SCM_SITE_ID
               AND R.ITEM_ID          = T.ITEM_ID
               AND R.ETA_DATE        >= V_RESULT_CUTOFF_START_YYYYMMDD  /* @v_cutoff_plan_start_yyyymmdd */
               AND R.ETA_DATE         < V_CUTOFF_PLAN_END_YYYYMMDD
               AND T.MEASURE_TYPE     = 'P'
               AND T.COMPANY_ID       = V_C_COMPANY_ID
             GROUP BY T.COMPANY_ID
                    , T.DIVISION_ID
                    , T.PLANT_ID
                    , T.SCM_SITE_ID
                    , T.MODEL_ID
                    , T.ITEM_ID
                    , R.FROM_DIVISION_ID
                    , R.FROM_SITE
                    , R.TO_DIVISION_ID
                    , R.TO_SITE
                    , R.BOD_ID
                    , R.ETA_DATE
                    , R.ETD_DATE;

            /*-----------------------------------------------------------------------------------------------------------
              3-3-4. [P_SHIP_CONFIRM_ETD] Shipment Plan Confirm(ETD) : 출하실적 + 출하 확정 + 출하요청
                      #TMP_PLAN_ITEM_CUTOFF.SCM_SITE_ID  = 출하확정의 FROM_SITE
                     과거구간 : OWMS 재고
                     확정구간 : 출하확정
                     확정구간 이후 : 출하확정 + 출하요청
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
            SELECT X.COMPANY_ID
                 , X.DIVISION_ID
                 , X.PLANT_ID
                 , X.SCM_SITE_ID
                 , X.MODEL_ID
                 , X.ITEM_ID
                 , 'P'                    AS MEASURE_TYPE
                 , 'P_SHIP_CONFIRM_ETD'   AS MEASURE
                 , X.YYYYMMDD             AS YYYYMMDD
                 , SUM(X.QTY)             AS QTY
                 , X.FROM_DIVISION_ID     AS FROM_DIVISION_ID
                 , X.FROM_SITE            AS FROM_SITE
                 , X.TO_DIVISION_ID       AS TO_DIVISION_ID
                 , X.TO_SITE              AS TO_SITE
                 , X.BOD_ID               AS BOD_ID
                 , X.ETD_DATE             AS ETD_DATE
                 , X.ETA_DATE             AS ETA_DATE
              FROM (
                    /* 출하 실적(OWMS) : 실적구간 */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID          AS MODEL_ID
                         , T.ITEM_ID           AS ITEM_ID
                         , V.YYYYMMDD          AS YYYYMMDD
                         , V.QTY               AS QTY
                         , V.DIVISION_ID       AS FROM_DIVISION_ID
                         , V.FROM_SITE         AS FROM_SITE
                         , '-'                 AS TO_DIVISION_ID
                         , '-'                 AS TO_SITE
                         , '-'                 AS BOD_ID
                         , '-'                 AS ETD_DATE
                         , '-'                 AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SSP_DNM_SHIP_RESULT_OWMS_V V
                     WHERE V.DIVISION_ID   = T.DIVISION_ID
                       AND V.FROM_SITE     = T.SCM_SITE_ID
                       AND V.ITEM_ID       = T.ITEM_ID
                       AND V.YYYYMMDD     >= V_RESULT_CUTOFF_START_YYYYMMDD  /* @v_cutoff_plan_start_yyyymmdd -- ETD */
                       AND V.YYYYMMDD     <= V_RESULT_CUTOFF_END_YYYYMMDD
                       AND T.MEASURE_TYPE  = 'P'
                       AND T.COMPANY_ID    = V_C_COMPANY_ID

                     UNION ALL

                    /* 출하 확정( @v_cutoff_plan_start_yyyymmdd ~ 전체 ) */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID                AS MODEL_ID
                         , T.ITEM_ID                 AS ITEM_ID
                         , C.YYYYMMDD                AS YYYYMMDD
                         , C.QTY                     AS QTY
                         , C.DIVISION_ID             AS FROM_DIVISION_ID
                         , C.FROM_SITE               AS FROM_SITE
                         , C.ORIGIN_TO_DIVISION_ID   AS TO_DIVISION_ID
                         , C.TO_SITE                 AS TO_SITE
                         , C.BOD_ID                  AS BOD_ID
                         , C.ETD_DATE                AS ETD_DATE
                         , C.ETA_DATE                AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SSP_ANL_SHIP_CONFIRM C
                     WHERE C.DIVISION_ID   = T.DIVISION_ID
                       AND C.FROM_SITE     = T.SCM_SITE_ID
                       AND C.ITEM_ID       = T.ITEM_ID
                       AND C.CHANGE_TYPE   = 'C'
                       AND C.YYYYMMDD     >= V_CUTOFF_PLAN_START_YYYYMMDD  /* @v_cutoff_plan_start_yyyymmdd -- ETD */
                       AND C.YYYYMMDD      < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND T.MEASURE_TYPE  = 'P'
                       AND T.COMPANY_ID    = V_C_COMPANY_ID

                     UNION ALL

                    /* 출하요청 ( 확정구간 이후 ~ ) */
                    SELECT T.COMPANY_ID
                         , T.DIVISION_ID
                         , T.PLANT_ID
                         , T.SCM_SITE_ID
                         , T.MODEL_ID          AS MODEL_ID
                         , T.ITEM_ID           AS ITEM_ID
                         , R.ETD_DATE          AS YYYYMMDD
                         , R.QTY               AS QTY
                         , R.FROM_DIVISION_ID  AS FROM_DIVISION_ID
                         , R.FROM_SITE         AS FROM_SITE
                         , R.TO_DIVISION_ID    AS TO_DIVISION_ID
                         , R.TO_SITE           AS TO_SITE
                         , R.BOD_ID            AS BOD_ID
                         , R.ETD_DATE          AS ETD_DATE
                         , R.ETA_DATE          AS ETA_DATE
                      FROM GT_SPEE_PLAN_ITEM_CUTOFF T
                         , SSP_ANL_SHIP_REQ_EE R
                     WHERE R.FROM_DIVISION_ID = T.DIVISION_ID
                       AND R.FROM_SITE        = T.SCM_SITE_ID
                       AND R.ITEM_ID          = T.ITEM_ID
                       /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
                       /* AND R.ETD_DATE >= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID ,R.FROM_SITE) , CONVERT(DATETIME, @v_cutoff_plan_start_yyyymmdd ,112)) ,112) */
                       AND R.ETD_DATE        >= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1
                                                        + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD')
                       AND R.ETD_DATE         < V_CUTOFF_PLAN_END_YYYYMMDD
                       AND T.MEASURE_TYPE     = 'P'
                       AND T.COMPANY_ID       = V_C_COMPANY_ID
                   ) X
             WHERE 1 = 1
             GROUP BY X.COMPANY_ID
                    , X.DIVISION_ID
                    , X.PLANT_ID
                    , X.SCM_SITE_ID
                    , X.MODEL_ID
                    , X.ITEM_ID
                    , X.YYYYMMDD
                    , X.FROM_DIVISION_ID
                    , X.FROM_SITE
                    , X.TO_DIVISION_ID
                    , X.TO_SITE
                    , X.BOD_ID
                    , X.ETD_DATE
                    , X.ETA_DATE;

            /*-----------------------------------------------------------------------------------------------------------
              3-3-5. [P_INV_SIM] Inventory(Simualtion)
              P_INV_SIM(당일) = BOH + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일)
              P_INV_SIM(익일) = P_INV_SIM(전일) +  P_FP_COATER_PLAN(전일) +  P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
              WITH P_INV_SIM AS (   /* BOH + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일) */
                            SELECT X.COMPANY_ID
                                 , X.DIVISION_ID
                                 , X.PLANT_ID
                                 , X.SCM_SITE_ID
                                 , X.MODEL_ID
                                 , X.ITEM_ID
                                 , SUM(X.QTY) AS QTY
                              FROM (
                                    /* BOH */
                                    SELECT B.COMPANY_ID
                                         , B.DIVISION_ID
                                         , B.PLANT_ID
                                         , B.SCM_SITE_ID
                                         , B.MODEL_ID
                                         , B.ITEM_ID
                                         , B.TOT_BOH_QTY AS QTY
                                      FROM GT_SPEE_BOH_CUTOFF_EE B
                                     WHERE B.MEASURE_TYPE = 'P'
                                       AND B.CUTOFF_DATE  = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND B.COMPANY_ID   = V_C_COMPANY_ID

                                     UNION ALL
                                    /* + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일) */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , NVL(SUM(CASE WHEN T.MEASURE = 'P_INTRANSIT_ETA'      THEN NVL(T.QTY, 0)
                                                        WHEN T.MEASURE = 'P_FP_NPC_ASSY_PLAN'   THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'P_SHIP_PLAN_SIMU_ETD' THEN NVL(T.QTY, 0) * -1
                                                        ELSE 0 END), 0) AS QTY
                                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                     WHERE T.MEASURE_TYPE = 'P'
                                       AND T.YYYYMMDD     = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND T.MEASURE IN ('P_INTRANSIT_ETA', 'P_FP_NPC_ASSY_PLAN', 'P_SHIP_PLAN_SIMU_ETD')
                                       AND T.COMPANY_ID   = V_C_COMPANY_ID
                                     GROUP BY T.COMPANY_ID
                                            , T.DIVISION_ID
                                            , T.PLANT_ID
                                            , T.SCM_SITE_ID
                                            , T.MODEL_ID
                                            , T.ITEM_ID
                                   ) X
                             GROUP BY X.COMPANY_ID
                                    , X.DIVISION_ID
                                    , X.PLANT_ID
                                    , X.SCM_SITE_ID
                                    , X.MODEL_ID
                                    , X.ITEM_ID
                            )
                 , Z AS (
                            SELECT DISTINCT
                                   T.COMPANY_ID
                                 , T.DIVISION_ID
                                 , T.PLANT_ID
                                 , T.SCM_SITE_ID
                                 , T.MODEL_ID
                                 , T.ITEM_ID
                                 , C.YYYYMMDD
                              FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                   LEFT OUTER JOIN (SELECT IC.BASIS_YYYYMMDD AS YYYYMMDD
                                                      FROM SCM_SYS_CALENDAR_M IC
                                                     WHERE IC.BASIS_YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                                                       AND IC.BASIS_YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD) C
                                ON C.YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                               AND C.YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD
                             WHERE 1 = 1
                               AND T.MEASURE_TYPE = 'P'
                               AND T.COMPANY_ID   = V_C_COMPANY_ID
                               AND T.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                             GROUP BY T.COMPANY_ID
                                    , T.DIVISION_ID
                                    , T.PLANT_ID
                                    , T.SCM_SITE_ID
                                    , T.MODEL_ID
                                    , T.ITEM_ID
                                    , C.YYYYMMDD
                        )
            /* P_INV_SIM(익일) = P_INV_SIM(전일) +  P_FP_COATER_PLAN(전일) +  P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일) */
            SELECT Z.COMPANY_ID
                 , Z.DIVISION_ID
                 , Z.PLANT_ID
                 , Z.SCM_SITE_ID
                 , Z.MODEL_ID
                 , Z.ITEM_ID
                 , 'P'          AS MEASURE_TYPE
                 , 'P_INV_SIM'  AS MEASURE
                 , Z.YYYYMMDD
                 /* ---------------------------------------------------- */
                 /* P_INV_SIM(전일) */
                 , NVL(B.QTY, 0)
                   +
                   /* + C_FP_COATER_PLAN(전일) */
                   (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'P_FP_COATER_PLAN' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SA
                     WHERE 1 = 1
                       AND SA.MEASURE_TYPE = 'P'
                       AND SA.COMPANY_ID   = Z.COMPANY_ID
                       AND SA.DIVISION_ID  = Z.DIVISION_ID
                       AND SA.PLANT_ID     = Z.PLANT_ID
                       AND SA.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SA.MODEL_ID     = Z.MODEL_ID
                       AND SA.ITEM_ID      = Z.ITEM_ID
                       /* AND ISNULL(T.NPC_ITEM_ID,'') = ISNULL(Z.NPC_ITEM_ID,'') */
                       AND SA.MEASURE     IN ('P_FP_COATER_PLAN')
                       AND SA.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD     < Z.YYYYMMDD)
                   +
                   /* P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_PLAN_SIMU_ETD(당일) */
                   (SELECT NVL(SUM(CASE WHEN SB.MEASURE = 'P_INTRANSIT_ETA'      THEN NVL(SB.QTY, 0)
                                        WHEN SB.MEASURE = 'P_FP_NPC_ASSY_PLAN'   THEN NVL(SB.QTY, 0) * -1
                                        WHEN SB.MEASURE = 'P_SHIP_PLAN_SIMU_ETD' THEN NVL(SB.QTY, 0) * -1
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SB
                     WHERE 1 = 1
                       AND SB.MEASURE_TYPE = 'P'
                       AND SB.COMPANY_ID   = Z.COMPANY_ID
                       AND SB.DIVISION_ID  = Z.DIVISION_ID
                       AND SB.PLANT_ID     = Z.PLANT_ID
                       AND SB.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SB.MODEL_ID     = Z.MODEL_ID
                       AND SB.ITEM_ID      = Z.ITEM_ID
                       AND SB.MEASURE     IN ('P_INTRANSIT_ETA', 'P_FP_NPC_ASSY_PLAN', 'P_SHIP_PLAN_SIMU_ETD')
                       AND SB.YYYYMMDD     > V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SB.YYYYMMDD    <= Z.YYYYMMDD)
                 , '-'  AS FROM_DIVISION_ID
                 , '-'  AS FROM_SITE
                 , '-'  AS TO_DIVISION_ID
                 , '-'  AS TO_SITE
                 , '-'  AS BOD_ID
                 , '-'  AS ETD_DATE
                 , '-'  AS ETA_DATE
              /* -------------------------------------------------------------------------------------------------------------------------------------- */
              FROM Z
                 , P_INV_SIM B
             WHERE B.COMPANY_ID(+)  = Z.COMPANY_ID
               AND B.DIVISION_ID(+) = Z.DIVISION_ID
               AND B.PLANT_ID(+)    = Z.PLANT_ID
               AND B.SCM_SITE_ID(+) = Z.SCM_SITE_ID
               AND B.MODEL_ID(+)    = Z.MODEL_ID
               AND B.ITEM_ID(+)     = Z.ITEM_ID
             ORDER BY Z.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
              3-3-6. [P_INV_CONFIRM] Inventory(Confirm)
              P_INV_CONFIRM(당일) = BOH + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일)
              P_INV_CONFIRM(익일) = P_INV_CONFIRM(전일) + P_FP_COATER_PLAN(전일) + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일)
            -----------------------------------------------------------------------------------------------------------*/
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF
                 ( COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ETD_DATE
                 , ETA_DATE )
              WITH P_INV_CONFIRM AS (   /* BOH + C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일) */
                            SELECT X.COMPANY_ID
                                 , X.DIVISION_ID
                                 , X.PLANT_ID
                                 , X.SCM_SITE_ID
                                 , X.MODEL_ID
                                 , X.ITEM_ID
                                 , SUM(X.QTY) AS QTY
                              FROM (
                                    /* BOH */
                                    SELECT B.COMPANY_ID
                                         , B.DIVISION_ID
                                         , B.PLANT_ID
                                         , B.SCM_SITE_ID
                                         , B.MODEL_ID
                                         , B.ITEM_ID
                                         , B.TOT_BOH_QTY AS QTY
                                      FROM GT_SPEE_BOH_CUTOFF_EE B
                                     WHERE B.MEASURE_TYPE = 'P'
                                       AND B.CUTOFF_DATE  = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND B.COMPANY_ID   = V_C_COMPANY_ID

                                     UNION ALL
                                    /* + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일) */
                                    SELECT T.COMPANY_ID
                                         , T.DIVISION_ID
                                         , T.PLANT_ID
                                         , T.SCM_SITE_ID
                                         , T.MODEL_ID
                                         , T.ITEM_ID
                                         , NVL(SUM(CASE WHEN T.MEASURE = 'P_INTRANSIT_ETA'    THEN NVL(T.QTY, 0)
                                                        WHEN T.MEASURE = 'P_FP_NPC_ASSY_PLAN' THEN NVL(T.QTY, 0) * -1
                                                        WHEN T.MEASURE = 'P_SHIP_CONFIRM_ETD' THEN NVL(T.QTY, 0) * -1
                                                        ELSE 0 END), 0) AS QTY
                                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                     WHERE T.MEASURE_TYPE = 'P'
                                       AND T.YYYYMMDD     = V_CUTOFF_PLAN_START_YYYYMMDD
                                       AND T.MEASURE IN ('P_INTRANSIT_ETA', 'P_FP_NPC_ASSY_PLAN', 'P_SHIP_CONFIRM_ETD')
                                       AND T.COMPANY_ID   = V_C_COMPANY_ID
                                     GROUP BY T.COMPANY_ID
                                            , T.DIVISION_ID
                                            , T.PLANT_ID
                                            , T.SCM_SITE_ID
                                            , T.MODEL_ID
                                            , T.ITEM_ID
                                   ) X
                             GROUP BY X.COMPANY_ID
                                    , X.DIVISION_ID
                                    , X.PLANT_ID
                                    , X.SCM_SITE_ID
                                    , X.MODEL_ID
                                    , X.ITEM_ID
                            )
                 , Z AS (
                            SELECT DISTINCT
                                   T.COMPANY_ID
                                 , T.DIVISION_ID
                                 , T.PLANT_ID
                                 , T.SCM_SITE_ID
                                 , T.MODEL_ID
                                 , T.ITEM_ID
                                 , C.YYYYMMDD
                              FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF T
                                   LEFT OUTER JOIN (SELECT IC.BASIS_YYYYMMDD AS YYYYMMDD
                                                      FROM SCM_SYS_CALENDAR_M IC
                                                     WHERE IC.BASIS_YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                                                       AND IC.BASIS_YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD) C
                                ON C.YYYYMMDD >= V_CUTOFF_PLAN_START_YYYYMMDD
                               AND C.YYYYMMDD <  V_CUTOFF_PLAN_END_YYYYMMDD
                             WHERE 1 = 1
                               AND T.MEASURE_TYPE = 'P'
                               AND T.COMPANY_ID   = V_C_COMPANY_ID
                               AND T.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                             GROUP BY T.COMPANY_ID
                                    , T.DIVISION_ID
                                    , T.PLANT_ID
                                    , T.SCM_SITE_ID
                                    , T.MODEL_ID
                                    , T.ITEM_ID
                                    , C.YYYYMMDD
                        )
            /* P_INV_CONFIRM(익일) = P_INV_CONFIRM(전일) + P_FP_COATER_PLAN(전일) + P_INTRANSIT_ETA(당일) - P_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일) */
            SELECT Z.COMPANY_ID
                 , Z.DIVISION_ID
                 , Z.PLANT_ID
                 , Z.SCM_SITE_ID
                 , Z.MODEL_ID
                 , Z.ITEM_ID
                 , 'P'              AS MEASURE_TYPE
                 , 'P_INV_CONFIRM'  AS MEASURE
                 , Z.YYYYMMDD
                 /* ---------------------------------------------------- */
                 /* P_INV_CONFIRM(전일) */
                 , NVL(B.QTY, 0)
                   +
                   /* + C_FP_COATER_PLAN(전일) */
                   (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'P_FP_COATER_PLAN' THEN NVL(SA.QTY, 0)
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SA
                     WHERE 1 = 1
                       AND SA.MEASURE_TYPE = 'P'
                       AND SA.COMPANY_ID   = Z.COMPANY_ID
                       AND SA.DIVISION_ID  = Z.DIVISION_ID
                       AND SA.PLANT_ID     = Z.PLANT_ID
                       AND SA.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SA.MODEL_ID     = Z.MODEL_ID
                       AND SA.ITEM_ID      = Z.ITEM_ID
                       AND SA.MEASURE     IN ('P_FP_COATER_PLAN')
                       AND SA.YYYYMMDD    >= V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SA.YYYYMMDD     < Z.YYYYMMDD)
                   +
                   /* C_INTRANSIT_ETA(당일) - C_FP_NPC_ASSY_PLAN(당일) - P_SHIP_CONFIRM_ETD(당일) */
                   (SELECT NVL(SUM(CASE WHEN SB.MEASURE = 'P_INTRANSIT_ETA'    THEN NVL(SB.QTY, 0)
                                        WHEN SB.MEASURE = 'P_FP_NPC_ASSY_PLAN' THEN NVL(SB.QTY, 0) * -1
                                        WHEN SB.MEASURE = 'P_SHIP_CONFIRM_ETD' THEN NVL(SB.QTY, 0) * -1
                                        ELSE 0.0 END), 0)
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF SB
                     WHERE 1 = 1
                       AND SB.MEASURE_TYPE = 'P'
                       AND SB.COMPANY_ID   = Z.COMPANY_ID
                       AND SB.DIVISION_ID  = Z.DIVISION_ID
                       AND SB.PLANT_ID     = Z.PLANT_ID
                       AND SB.SCM_SITE_ID  = Z.SCM_SITE_ID
                       AND SB.MODEL_ID     = Z.MODEL_ID
                       AND SB.ITEM_ID      = Z.ITEM_ID
                       AND SB.MEASURE     IN ('P_INTRANSIT_ETA', 'P_FP_NPC_ASSY_PLAN', 'P_SHIP_CONFIRM_ETD')
                       AND SB.YYYYMMDD     > V_CUTOFF_PLAN_START_YYYYMMDD
                       AND SB.YYYYMMDD    <= Z.YYYYMMDD)
                 , '-'  AS FROM_DIVISION_ID
                 , '-'  AS FROM_SITE
                 , '-'  AS TO_DIVISION_ID
                 , '-'  AS TO_SITE
                 , '-'  AS BOD_ID
                 , '-'  AS ETD_DATE
                 , '-'  AS ETA_DATE
              /* -------------------------------------------------------------------------------------------------------------------------------------- */
              FROM Z
                 , P_INV_CONFIRM B
             WHERE B.COMPANY_ID(+)  = Z.COMPANY_ID
               AND B.DIVISION_ID(+) = Z.DIVISION_ID
               AND B.PLANT_ID(+)    = Z.PLANT_ID
               AND B.SCM_SITE_ID(+) = Z.SCM_SITE_ID
               AND B.MODEL_ID(+)    = Z.MODEL_ID
               AND B.ITEM_ID(+)     = Z.ITEM_ID
             ORDER BY Z.YYYYMMDD;

            /*-----------------------------------------------------------------------------------------------------------
             3-4. SSP_ANL_SHIP_PLAN_EE 생성(CUTOFF)
            -----------------------------------------------------------------------------------------------------------*/
            DELETE FROM SSP_ANL_SHIP_PLAN_EE
             WHERE PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD
               AND COMPANY_ID          = V_C_COMPANY_ID;

            /* 2-3 과 같은 방식 : T·LR 인라인뷰에서 E 조인키(CASE 식) 계산 후 E (+) 조인. 원본은 이 문장에서 ROUND 없이 CEILING */
            INSERT INTO SSP_ANL_SHIP_PLAN_EE
                 ( PLAN_START_YYYYMMDD
                 , COMPANY_ID
                 , DIVISION_ID
                 , PLANT_ID
                 , SCM_SITE_ID
                 , MODEL_ID
                 , ITEM_ID
                 , MEASURE_TYPE
                 , MEASURE
                 , YYYYMMDD
                 , QTY
                 , QTY_TO_PCM
                 , QTY_TO_CELL
                 , FROM_DIVISION_ID
                 , FROM_SITE
                 , TO_DIVISION_ID
                 , TO_SITE
                 , BOD_ID
                 , ELECTRODE_TYPE
                 , ETD_DATE
                 , ETA_DATE
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10 )
            SELECT V_CUTOFF_PLAN_START_YYYYMMDD   /* PLAN_START_YYYYMMDD */
                 , T.COMPANY_ID
                 , T.DIVISION_ID
                 , T.PLANT_ID
                 , T.SCM_SITE_ID
                 , T.MODEL_ID
                 , T.ITEM_ID
                 , T.MEASURE_TYPE
                 , T.MEASURE
                 , T.YYYYMMDD
                 , ROUND(T.QTY, 0)                           AS QTY
                 , CEIL(T.QTY * NVL(E.CONVERT_TO_PCM, 1))    AS QTY_TO_PCM
                 , CEIL(T.QTY * NVL(E.CONVERT_TO_CELL, 1))   AS QTY_TO_CELL
                 , T.FROM_DIVISION_ID
                 , T.FROM_SITE
                 , T.TO_DIVISION_ID
                 , T.TO_SITE
                 , T.BOD_ID
                 , (SELECT MAX(F.ELECTRODE_TYPE)
                      FROM SCM_MST_FINAL_ITEM_V F
                     WHERE F.ITEM_ID = T.ITEM_ID) AS ELECTRODE_TYPE
                 , T.ETD_DATE
                 , T.ETA_DATE
                 , V_BATCH_USER        /* CREATED_BY */
                 , SYSDATE             /* CREATION_DATE */
                 , V_BATCH_USER        /* LAST_UPDATED_BY */
                 , SYSDATE             /* T.LAST_UPDATE_DATE */
                 , NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
              FROM (SELECT IT.COMPANY_ID
                         , IT.DIVISION_ID
                         , IT.PLANT_ID
                         , IT.SCM_SITE_ID
                         , IT.MODEL_ID
                         , IT.ITEM_ID
                         , IT.MEASURE_TYPE
                         , IT.MEASURE
                         , IT.YYYYMMDD
                         , IT.QTY
                         , IT.FROM_DIVISION_ID
                         , IT.FROM_SITE
                         , IT.TO_DIVISION_ID
                         , IT.TO_SITE
                         , IT.BOD_ID
                         , IT.ETD_DATE
                         , IT.ETA_DATE
                         , CASE WHEN IT.MEASURE_TYPE = 'R' THEN LR.SEGMENT3   ELSE IT.DIVISION_ID END AS E_DIVISION_ID
                         , CASE WHEN IT.MEASURE_TYPE = 'R' THEN LR.ATTRIBUTE2 ELSE IT.SCM_SITE_ID END AS E_SCM_SITE_ID
                      FROM GT_SPEE_SSP_ANL_SHIP_PLAN_EE_CUTOFF IT
                         , SCM_ADM_LOOKUP_MASTER_DETAIL LR   /* R */
                     WHERE LR.SEGMENT1(+)    = IT.DIVISION_ID   /* 조립 DIVISION */
                       AND LR.SEGMENT2(+)    = IT.PLANT_ID      /* 조립 PLANT_ID */
                       AND LR.ATTRIBUTE1(+)  = IT.SCM_SITE_ID   /* 조립 SCM_SITE_ID */
                       AND LR.LOOKUP_TYPE(+) = 'ELECTRODE_ASSY_PLANT_MAPPING'
                       /* AND LR.VALID_YN    = 'Y' */
                       AND IT.COMPANY_ID     = V_C_COMPANY_ID) T
                 , SSP_MST_SITE_ITEM_EE_V E
             WHERE E.DIVISION_ID(+) = T.E_DIVISION_ID
               AND E.SCM_SITE_ID(+) = T.E_SCM_SITE_ID
               AND E.ITEM_ID(+)     = T.ITEM_ID;

            /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE(CURRENT_PLAN_DATE_YN) */
            UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE
               SET CURRENT_PLAN_DATE_YN = 'Y'
                 , LAST_UPDATE_DATE     = SYSDATE
                 , LAST_UPDATED_BY      = V_BATCH_USER
             WHERE COMPANY_ID          = V_C_COMPANY_ID
               AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;

            /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE (PLAN_CUTOFF_CREATE_YN) */
            UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE
               SET PLAN_CUTOFF_CREATE_YN   = 'Y'
                 , PLAN_CUTOFF_CREATE_DATE = SYSDATE
                 , LAST_UPDATE_DATE        = SYSDATE
                 , LAST_UPDATED_BY         = V_BATCH_USER
             WHERE COMPANY_ID          = V_C_COMPANY_ID
               AND PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD;

            /*-------------------------------------------------------------------------------------------------------------
            4. 확정 데이터 생성 및 ERP 전송
            --------------------------------------------------------------------------------------------------------------
            4-1. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_H 생성
            4-2. ERP 전송 데이터 생성
            4-3. SSP_ANL_SHIP_REQ_EE  CONFIRM_ID,FLAG UPDATE
            -------------------------------------------------------------------------------------------------------------*/

            /*-----------------------------------------------------------------------------------------------------------
              4-1. SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_H 생성
            -----------------------------------------------------------------------------------------------------------*/
            DELETE FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE;

            /* 원본 'C'+ CONVERT(VARCHAR(8), GETDATE(), 112) + RIGHT('000000' + CONVERT(NVARCHAR, NEXT VALUE FOR SEQ1_SSP_ANL_SHIP_CONFIRM_ID),6)
               -> 'C' || TO_CHAR(SYSDATE,'YYYYMMDD') || SUBSTR('000000' || seq.NEXTVAL, -6)
               원본 CASE WHEN L.ATTRIBUTE2 = '' THEN NULL : MSSQL 은 '' = ' ' -> 공백만 있는 값도 NULL (로컬 실측 공백 10건 : res/B11_2) */
            INSERT INTO GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE
                 ( CONFIRM_ID
                 , SHIPMENT_STATUS
                 , DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , PLANNED_QTY
                 , QTY
                 , BOD_ID
                 , ROUTE_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , FCST_ETD_DATE
                 , FCST_ETA_DATE
                 , ETD_DATE
                 , ETA_DATE
                 , INCOTERMS
                 , TRANSPORT_MODE
                 , D_COUNTRY
                 , D_PORT_CODE
                 , A_COUNTRY
                 , A_PORT_CODE
                 , CUSTOMER_LT
                 , TO_COUNTRY
                 , TO_CITY
                 , FROM_SITE_TYPE
                 , FROM_SITE_PLANT_ID
                 , FROM_SITE_VENDOR_ID
                 , FROM_SITE_SOLDTO_CODE
                 , FROM_SITE_SHIPTO_CODE
                 , FROM_SITE_COMPANY_ID
                 , TO_SITE_TYPE
                 , TO_SITE_PLANT_ID
                 , TO_SITE_VENDOR_ID
                 , TO_SITE_SOLDTO_CODE
                 , TO_SITE_SHIPTO_CODE
                 , TO_SITE_COMPANY_ID
                 , CONFIRM_TYPE
                 , COUNTRY
                 , COMPANY_ID
                 , VMI_YN
                 , ELECTRODE_YN
                 , ELECTRODE_TYPE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , BEFORE_QTY
                 , REMARKS
                 , CHECK_NEED_YN
                 , REQUESTOR
                 , REQUEST_ID
                 , PACKAGE_TYPE_CODE
                 , FACTORY_ID
                 , SALES_COMPANY_ID
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , PACKAGE_QTY
                 , DOM_EXP
                 , ERP_ATTR1
                 , ERP_ATTR2
                 , ERP_ATTR3
                 , ERP_ATTR4
                 , ERP_ATTR5 )
            SELECT 'C' || TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_SSP_ANL_SHIP_CONFIRM_ID.NEXTVAL), -6) AS CONFIRM_ID
                 , 'C'                              AS SHIPMENT_STATUS
                 , R.FROM_DIVISION_ID               AS DIVISION_ID
                 , V_CUTOFF_PLAN_START_YYYYMMDD     AS PLAN_START_YYYYMMDD
                 , 'SP'                             AS PLAN_TYPE
                 , 1                                AS SEQ
                 , R.ITEM_ID
                 , R.FROM_SITE
                 , R.TO_SITE
                 , R.ETD_DATE                       AS YYYYMMDD
                 , R.QTY                            AS PLANNED_QTY
                 , R.QTY                            AS QTY
                 , R.BOD_ID
                 , B.ROUTE_ID
                 , 'E'                              AS BIZ_TYPE
                 , '-'                              AS PROJECT_CODE
                 , '-'                              AS FCST_TYPE
                 , R.ETD_DATE                       AS FCST_ETD_DATE
                 , R.ETA_DATE                       AS FCST_ETA_DATE
                 , R.ETD_DATE
                 , R.ETA_DATE
                 /* ,B.INCOTERMS */
                 , B.SSP_INCOTERMS                  AS INCOTERMS
                 , B.TRANSPORT_MODE
                 , B.D_COUNTRY
                 , B.D_PORT_CODE
                 , B.A_COUNTRY
                 , B.A_PORT_CODE
                 , B.LT_TOTAL_ORIGIN                AS CUSTOMER_LT
                 , B.TO_COUNTRY
                 , B.TO_CITY
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'SITE_TYPE')      AS FROM_SITE_TYPE
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'PLANT_ID')       AS FROM_SITE_PLANT_ID
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'VENDOR_ID')      AS FROM_SITE_VENDOR_ID
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'SOLDTO_CODE')    AS FROM_SITE_SOLDTO_CODE
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'SHIPTO_CODE')    AS FROM_SITE_SHIPTO_CODE
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'COMPANY_ID')     AS FROM_SITE_COMPANY_ID
                 , FN_GET_SSP_SITE_INFO_EXCEPTION(R.TO_DIVISION_ID, R.FROM_SITE, R.TO_SITE, 'SITE_TYPE')   AS TO_SITE_TYPE        /* [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용 */
                 , FN_GET_SSP_SITE_INFO(R.TO_DIVISION_ID, R.TO_SITE, 'PLANT_ID')           AS TO_SITE_PLANT_ID
                 , FN_GET_SSP_SITE_INFO(R.TO_DIVISION_ID, R.TO_SITE, 'VENDOR_ID')          AS TO_SITE_VENDOR_ID
                 , FN_GET_SSP_SITE_INFO(R.TO_DIVISION_ID, R.TO_SITE, 'SOLDTO_CODE')        AS TO_SITE_SOLDTO_CODE
                 , FN_GET_SSP_SITE_INFO(R.TO_DIVISION_ID, R.TO_SITE, 'SHIPTO_CODE')        AS TO_SITE_SHIPTO_CODE
                 , FN_GET_SSP_SITE_INFO_EXCEPTION(R.TO_DIVISION_ID, R.FROM_SITE, R.TO_SITE, 'COMPANY_ID')  AS TO_SITE_COMPANY_ID  /* [E20250821-001308]-- TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용 */
                 , 'N'                              AS CONFIRM_TYPE   /* 신규확정 */
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'COUNTRY')        AS COUNTRY      /* FROM SITE의 COUNTRY */
                 , FN_GET_SSP_SITE_INFO(R.FROM_DIVISION_ID, R.FROM_SITE, 'COMPANY_ID')     AS COMPANY_ID   /* FROM SITE의 COMPANY_ID */
                 , FN_GET_SSP_SITE_INFO(R.TO_DIVISION_ID, R.TO_SITE, 'VMI_YN')             AS VMI_YN       /* TO SITE */
                 , 'Y'                              AS ELECTRODE_YN
                 , E.ELECTRODE_TYPE                 AS ELECTRODE_TYPE
                 , R.FROM_DIVISION_ID               AS ORIGIN_FROM_DIVISION_ID
                 , R.TO_DIVISION_ID                 AS ORIGIN_TO_DIVISION_ID
                 , NULL                             AS BEFORE_QTY
                 , NULL                             AS REMARKS
                 , 'Y'                              AS CHECK_NEED_YN
                 , CASE WHEN R.LAST_UPDATED_BY = 'SCP FN Plan' THEN V_BATCH_USER ELSE R.LAST_UPDATED_BY END AS REQUESTOR
                 , R.REQUEST_ID
                 , E.PACKAGE_TYPE_CODE
                 , E.FACTORY_ID
                 , CASE WHEN TRIM(L.ATTRIBUTE2) IS NULL THEN NULL ELSE L.ATTRIBUTE2 END   /* SALES_COMPANY_ID */
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , CEIL(CASE WHEN E.PACKAGE_TYPE_CODE = 'BX' THEN CEIL(R.QTY * NVL(E.CONVERT_TO_PC_ROLL_LENGTH, 1)) * NVL(E.BOX_PER_CUT, 1)
                             WHEN E.PACKAGE_TYPE_CODE = 'SC' THEN CEIL(R.QTY * NVL(E.CONVERT_TO_PC_ROLL_LENGTH, 1)) * NVL(E.STEELCRATE_PER_CUT, 1)
                             WHEN E.PACKAGE_TYPE_CODE = 'SR' THEN CEIL(R.QTY * NVL(E.CONVERT_TO_PC_ROLL_LENGTH, 1)) * NVL(E.STEELRACK_PER_CUT, 1)
                             ELSE NVL(R.QTY, 0) END)      AS PACKAGE_QTY
                 , E.DOM_EXP_TYPE                   AS DOM_EXP
                 , NULL                             AS ERP_ATTR1
                 , NULL                             AS ERP_ATTR2
                 , NULL                             AS ERP_ATTR3
                 , NULL                             AS ERP_ATTR4
                 , NULL                             AS ERP_ATTR5
              FROM SSP_ANL_SHIP_REQ_EE R
                 , SCM_MST_SITE FS
                 , SCP_MST_BOD_N_V B
                 , SSP_MST_SITE_ITEM_EE_V E
                 , SCM_ADM_LOOKUP_MASTER_DETAIL L
             WHERE FS.DIVISION_ID     = R.FROM_DIVISION_ID
               AND FS.SCM_SITE_ID     = R.FROM_SITE
               AND B.DIVISION_ID      = R.FROM_DIVISION_ID
               AND B.BOD_ID           = R.BOD_ID
               AND E.DIVISION_ID(+)   = R.FROM_DIVISION_ID
               AND E.SCM_SITE_ID(+)   = R.FROM_SITE
               AND E.ITEM_ID(+)       = R.ITEM_ID
               AND L.SEGMENT2(+)      = R.FROM_DIVISION_ID
               AND L.SEGMENT3(+)      = R.FROM_SITE
               AND L.SEGMENT5(+)      = R.TO_DIVISION_ID
               AND L.ATTRIBUTE1(+)    = R.TO_SITE
               AND L.LOOKUP_TYPE(+)   = 'ELECTRODE_SHIP_FROM_TO'
               AND L.VALID_YN(+)      = 'Y'
               AND FS.COMPANY_ID      = V_C_COMPANY_ID   /* FROM_SITE의 COMPANY */
               /* 확정구간 조회 일수 펑션 수정([FN_GET_SSP_ANL_SHIP_FROZEN -> FN_GET_ANL_SHIP_FROZEN_DAY_CNT]), HSBANG, 2024.05.16 */
               /* AND    [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE) > 0 -- 확정일자 0이상인것만 */
               AND FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD) > 0   /* 확정일자 0이상인것만 */
               AND NVL(R.CONFIRM_FLAG, 'N') = 'N'
               AND R.QTY              > 0
               /* AND    R.ETD_DATE <= CONVERT(VARCHAR, DATEADD(D, [DBO].[FN_GET_SSP_ANL_SHIP_FROZEN](R.FROM_DIVISION_ID,R.FROM_SITE) , CONVERT(DATETIME, @v_cutoff_plan_start_yyyymmdd ,112)) ,112) */
               AND R.ETD_DATE        <= TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') - 1
                                                + FN_GET_ANL_SHIP_FROZEN_DAY_CNT(V_APP_TYPE, R.FROM_DIVISION_ID, R.FROM_SITE, V_PLAN_START_YYYYMMDD), 'YYYYMMDD');

            INSERT INTO SSP_ANL_SHIP_CONFIRM
                 ( CONFIRM_ID
                 , CHANGE_TYPE
                 , SHIPMENT_STATUS
                 , DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , PLANNED_QTY
                 , QTY
                 , BOD_ID
                 , ROUTE_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , FCST_ETD_DATE
                 , FCST_ETA_DATE
                 , ETD_DATE
                 , ETA_DATE
                 , INCOTERMS
                 , TRANSPORT_MODE
                 , D_COUNTRY
                 , D_PORT_CODE
                 , A_COUNTRY
                 , A_PORT_CODE
                 , CUSTOMER_LT
                 , TO_COUNTRY
                 , TO_CITY
                 , FROM_SITE_TYPE
                 , FROM_SITE_PLANT_ID
                 , FROM_SITE_VENDOR_ID
                 , FROM_SITE_SOLDTO_CODE
                 , FROM_SITE_SHIPTO_CODE
                 , FROM_SITE_COMPANY_ID
                 , TO_SITE_TYPE
                 , TO_SITE_PLANT_ID
                 , TO_SITE_VENDOR_ID
                 , TO_SITE_SOLDTO_CODE
                 , TO_SITE_SHIPTO_CODE
                 , TO_SITE_COMPANY_ID
                 , CHANGE_REQ_NO
                 , ERP_SO_NO
                 , ERP_SO_ITEM_NO
                 , ERP_DO_NO
                 , ERP_STATUS
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ELECTRODE_YN
                 , ELECTRODE_TYPE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , BEFORE_QTY
                 , REMARKS
                 , CHECK_NEED_YN
                 , REQUESTOR
                 , PACKAGE_TYPE_CODE
                 , FACTORY_ID
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , PACKAGE_QTY
                 , DOM_EXP
                 , ERP_ATTR1
                 , ERP_ATTR2
                 , ERP_ATTR3
                 , ERP_ATTR4
                 , ERP_ATTR5 )
            SELECT T.CONFIRM_ID
                 , 'C'   /* 확정:C , 계획 : P */
                 , T.SHIPMENT_STATUS
                 , T.DIVISION_ID
                 , T.PLAN_START_YYYYMMDD
                 , T.PLAN_TYPE
                 , T.SEQ
                 , T.ITEM_ID
                 , T.FROM_SITE
                 , T.TO_SITE
                 , T.YYYYMMDD
                 , T.PLANNED_QTY
                 , T.QTY
                 , T.BOD_ID
                 , T.ROUTE_ID
                 , T.BIZ_TYPE
                 , T.PROJECT_CODE
                 , T.FCST_TYPE
                 , T.FCST_ETD_DATE
                 , T.FCST_ETA_DATE
                 , T.ETD_DATE
                 , T.ETA_DATE
                 , T.INCOTERMS
                 , T.TRANSPORT_MODE
                 , T.D_COUNTRY
                 , T.D_PORT_CODE
                 , T.A_COUNTRY
                 , T.A_PORT_CODE
                 , T.CUSTOMER_LT
                 , T.TO_COUNTRY
                 , T.TO_CITY
                 , T.FROM_SITE_TYPE
                 , T.FROM_SITE_PLANT_ID
                 , T.FROM_SITE_VENDOR_ID
                 , T.FROM_SITE_SOLDTO_CODE
                 , T.FROM_SITE_SHIPTO_CODE
                 , T.FROM_SITE_COMPANY_ID
                 , T.TO_SITE_TYPE
                 , T.TO_SITE_PLANT_ID
                 , T.TO_SITE_VENDOR_ID
                 , T.TO_SITE_SOLDTO_CODE
                 , T.TO_SITE_SHIPTO_CODE
                 , T.TO_SITE_COMPANY_ID
                 , NULL           /* CHANGE_REQ_NO */
                 , NULL           /* ERP_SO_NO */
                 , NULL           /* ERP_SO_ITEM_NO */
                 , NULL           /* ERP_DO_NO */
                 , NULL           /* ERP_STATUS */
                 , V_BATCH_USER   /* CREATED_BY */
                 , SYSDATE        /* CREATION_DATE */
                 , V_BATCH_USER   /* LAST_UPDATED_BY */
                 , SYSDATE        /* LAST_UPDATE_DATE */
                 , T.ELECTRODE_YN
                 , T.ELECTRODE_TYPE
                 , T.ORIGIN_FROM_DIVISION_ID
                 , T.ORIGIN_TO_DIVISION_ID
                 , T.BEFORE_QTY
                 , T.REMARKS
                 , T.CHECK_NEED_YN
                 , T.REQUESTOR
                 , T.PACKAGE_TYPE_CODE
                 , T.FACTORY_ID
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , T.PACKAGE_QTY
                 , T.DOM_EXP
                 , T.ERP_ATTR1
                 , T.ERP_ATTR2
                 , T.ERP_ATTR3
                 , T.ERP_ATTR4
                 , T.ERP_ATTR5
              FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE T
             WHERE T.CONFIRM_TYPE = 'N';  /* 신규 확정건인 경우 */

            INSERT INTO SSP_ANL_SHIP_CONFIRM_H
                 ( HISTORY_SEQ
                 , CONFIRM_ID
                 , CHANGE_TYPE
                 , SHIPMENT_STATUS
                 , DIVISION_ID
                 , PLAN_START_YYYYMMDD
                 , PLAN_TYPE
                 , SEQ
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , PLANNED_QTY
                 , QTY
                 , BOD_ID
                 , ROUTE_ID
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , FCST_ETD_DATE
                 , FCST_ETA_DATE
                 , ETD_DATE
                 , ETA_DATE
                 , INCOTERMS
                 , TRANSPORT_MODE
                 , D_COUNTRY
                 , D_PORT_CODE
                 , A_COUNTRY
                 , A_PORT_CODE
                 , CUSTOMER_LT
                 , TO_COUNTRY
                 , TO_CITY
                 , FROM_SITE_TYPE
                 , FROM_SITE_PLANT_ID
                 , FROM_SITE_VENDOR_ID
                 , FROM_SITE_SOLDTO_CODE
                 , FROM_SITE_SHIPTO_CODE
                 , FROM_SITE_COMPANY_ID
                 , TO_SITE_TYPE
                 , TO_SITE_PLANT_ID
                 , TO_SITE_VENDOR_ID
                 , TO_SITE_SOLDTO_CODE
                 , TO_SITE_SHIPTO_CODE
                 , TO_SITE_COMPANY_ID
                 , CHANGE_REQ_NO
                 , ERP_SO_NO
                 , ERP_SO_ITEM_NO
                 , ERP_DO_NO
                 , ERP_STATUS
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , HISTORY_CREATION_DATE
                 , ELECTRODE_YN
                 , ELECTRODE_TYPE
                 , ORIGIN_FROM_DIVISION_ID
                 , ORIGIN_TO_DIVISION_ID
                 , BEFORE_QTY
                 , REMARKS
                 , CHECK_NEED_YN
                 , REQUESTOR
                 , PACKAGE_TYPE_CODE
                 , FACTORY_ID
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , PACKAGE_QTY
                 , DOM_EXP
                 , ERP_ATTR1
                 , ERP_ATTR2
                 , ERP_ATTR3
                 , ERP_ATTR4
                 , ERP_ATTR5 )
            SELECT SEQ1_SSP_ANL_SHIP_CONFIRM_H.NEXTVAL   /* HISTORY_SEQ */
                 , T.CONFIRM_ID
                 , 'C'
                 , T.SHIPMENT_STATUS
                 , T.DIVISION_ID
                 , T.PLAN_START_YYYYMMDD
                 , T.PLAN_TYPE
                 , T.SEQ
                 , T.ITEM_ID
                 , T.FROM_SITE
                 , T.TO_SITE
                 , T.YYYYMMDD
                 , T.PLANNED_QTY
                 , T.QTY
                 , T.BOD_ID
                 , T.ROUTE_ID
                 , T.BIZ_TYPE
                 , T.PROJECT_CODE
                 , T.FCST_TYPE
                 , T.FCST_ETD_DATE
                 , T.FCST_ETA_DATE
                 , T.ETD_DATE
                 , T.ETA_DATE
                 , T.INCOTERMS
                 , T.TRANSPORT_MODE
                 , T.D_COUNTRY
                 , T.D_PORT_CODE
                 , T.A_COUNTRY
                 , T.A_PORT_CODE
                 , T.CUSTOMER_LT
                 , T.TO_COUNTRY
                 , T.TO_CITY
                 , T.FROM_SITE_TYPE
                 , T.FROM_SITE_PLANT_ID
                 , T.FROM_SITE_VENDOR_ID
                 , T.FROM_SITE_SOLDTO_CODE
                 , T.FROM_SITE_SHIPTO_CODE
                 , T.FROM_SITE_COMPANY_ID
                 , T.TO_SITE_TYPE
                 , T.TO_SITE_PLANT_ID
                 , T.TO_SITE_VENDOR_ID
                 , T.TO_SITE_SOLDTO_CODE
                 , T.TO_SITE_SHIPTO_CODE
                 , T.TO_SITE_COMPANY_ID
                 , NULL           /* CHANGE_REQ_NO */
                 , NULL           /* ERP_SO_NO */
                 , NULL           /* ERP_SO_ITEM_NO */
                 , NULL           /* ERP_DO_NO */
                 , NULL           /* ERP_STATUS */
                 , V_BATCH_USER   /* CREATED_BY */
                 , SYSDATE        /* CREATION_DATE */
                 , V_BATCH_USER   /* LAST_UPDATED_BY */
                 , SYSDATE        /* LAST_UPDATE_DATE */
                 , SYSDATE        /* HISTORY_CREATION_DATE */
                 , T.ELECTRODE_YN
                 , T.ELECTRODE_TYPE
                 , T.ORIGIN_FROM_DIVISION_ID
                 , T.ORIGIN_TO_DIVISION_ID
                 , T.BEFORE_QTY
                 , T.REMARKS
                 , T.CHECK_NEED_YN
                 , T.REQUESTOR
                 , T.PACKAGE_TYPE_CODE
                 , T.FACTORY_ID
                 /*----------------------------------------------------------------------------------------
                     2020.06.30 : KBK
                     I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                 ------------------------------------------------------------------------------------------*/
                 , T.PACKAGE_QTY
                 , T.DOM_EXP
                 , T.ERP_ATTR1
                 , T.ERP_ATTR2
                 , T.ERP_ATTR3
                 , T.ERP_ATTR4
                 , T.ERP_ATTR5
              FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE T
             WHERE T.CONFIRM_TYPE = 'N';  /* 신규 확정건인 경우 */

            /*-----------------------------------------------------------------------------------------------------------
             4-2. ERP 전송 데이터 생성
            -------------------------------------------------------------------------------------------------------------
              INSERT XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
              UPDATE SSP_ANL_SHIP_REQ_EE : COMFIRM_ID, CONFIRM_FLAG UPDATE
              UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE : CONFIRM_CREATE_YN, CONFIRM_CREATE_DATE
            -------------------------------------------------------------------------------------------------------------*/
            /* CURSOR 선언 (선언부 CUR_ERP_S) - 원본 DECLARE @idx_01 INT SET @idx_01 = 0 */
            V_IDX_01 := 0;

            OPEN CUR_ERP_S(V_C_COMPANY_ID);
            LOOP
                FETCH CUR_ERP_S INTO V_ERP_COMPANY_ID, V_ERP_YYYYMMDD;
                EXIT WHEN CUR_ERP_S%NOTFOUND;

                /* Idx 1씩 증가 */
                V_IDX_01 := V_IDX_01 + 1;

                /* IFSEQNO 생성
                --SELECT @v_infseqno = CONVERT(CHAR(8),GETDATE(),112) + RIGHT( '00000'+ CONVERT(VARCHAR,ISNULL(MAX(RIGHT(IFSEQNO,6)),0)+1 ) ,6)
                --  FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN  WITH(NOLOCK)
                -- WHERE IFSEQNO LIKE CONVERT(CHAR(8),GETDATE(),112) +'%' ; */
                V_INFSEQNO := TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_XIF_ERP_IFSEQNO.NEXTVAL), -6);

                INSERT INTO XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
                     ( IFSEQNO
                     , CONFIRM_ID
                     , SHIPMENT_STATUS
                     , LAST_CONFIRM_DATE
                     , VERSION_TYPE
                     , SALES_COMPANY_ID
                     , DIVISION_ID
                     , ITEM_ID
                     , FROM_SITE
                     , TO_SITE
                     , YYYYMMDD
                     , QTY
                     , BOD_ID
                     , ROUTE_ID
                     , OPERATION_GROUP
                     , BIZ_TYPE
                     , PROJECT_CODE
                     , FCST_TYPE
                     , FCST_ETD_DATE
                     , FCST_ETA_DATE
                     , ETD_DATE
                     , ETA_DATE
                     , INCOTERMS
                     , INCOTERMS2
                     , TRANSPORT_MODE
                     , D_COUNTRY
                     , D_PORT_CODE
                     , A_COUNTRY
                     , A_PORT_CODE
                     , CUSTOMER_LT
                     , TO_COUNTRY
                     , TO_CITY
                     , FROM_SITE_TYPE
                     , FROM_SITE_PLANT_ID
                     , FROM_SITE_VENDOR_ID
                     , FROM_SITE_SOLDTO_CODE
                     , FROM_SITE_SHIPTO_CODE
                     , FROM_SITE_COMPANY_ID
                     , TO_SITE_TYPE
                     , TO_SITE_PLANT_ID
                     , TO_SITE_VENDOR_ID
                     , TO_SITE_SOLDTO_CODE
                     , TO_SITE_SHIPTO_CODE
                     , TO_SITE_COMPANY_ID
                     , BUILDING
                     , REMARK
                     , CUSTOMER_REQ
                     , CHANGE_CODE
                     , CHANGE_CODE_NAME
                     , REQUESTOR
                     , TRANSFER_FLAG
                     , TRANSFER_DATE
                     , CREATED_BY
                     , CREATION_DATE
                     , LAST_UPDATED_BY
                     , LAST_UPDATE_DATE
                     , ATTRIBUTE1
                     , ATTRIBUTE2
                     , ATTRIBUTE3
                     , ATTRIBUTE4
                     , ATTRIBUTE5
                     , ATTRIBUTE6
                     , ATTRIBUTE7
                     , ATTRIBUTE8
                     , ATTRIBUTE9
                     , ATTRIBUTE10
                     /*----------------------------------------------------------------------------------------
                         2020.06.30 : KBK
                         I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                     ------------------------------------------------------------------------------------------*/
                     , PACKAGE_TYPE
                     , FACTORY_ID
                     , PACKAGE_QTY
                     , DOM_EXP
                     , ERP_ATTR1
                     , ERP_ATTR2
                     , ERP_ATTR3
                     , ERP_ATTR4
                     , ERP_ATTR5 )
                SELECT V_INFSEQNO       AS IFSEQNO
                     , A.CONFIRM_ID
                     , 'A'              /* I_PLGB  A: 확정 */
                     , V_ERP_YYYYMMDD   AS LAST_CONFIRM_DATE   /* I_DATE  확정구간 마지막 일자 */
                     , 'B'              /* VERSION_TYPE  -- B:NEW/A:OLD */
                     , NVL(X1.NEW_VALUE1, A.SALES_COMPANY_ID)          AS SALES_COMPANY_ID   /* SALES_COMPANY_ID  전극일 경우만 LOOKUP(ELECTRODE_SHIP_FROM_TO) 의 SALES_COMPANY_ID 에 등록된 경우 값 전송 */
                     , A.DIVISION_ID
                     , A.ITEM_ID
                     , NVL(X2.NEW_VALUE1, A.FROM_SITE)                 AS FROM_SITE
                     , NVL(X3.NEW_VALUE1, A.TO_SITE)                   AS TO_SITE
                     , A.YYYYMMDD
                     , A.QTY
                     , A.BOD_ID
                     , A.ROUTE_ID
                     , A.OPERATION_GROUP
                     , A.BIZ_TYPE
                     , 'TBD'            /* PROJECT_CODE --전극경우 PROJECT_CODE가 없음 default TBD로 전송( */
                     , A.FCST_TYPE
                     , A.FCST_ETD_DATE
                     , A.FCST_ETA_DATE
                     , A.ETD_DATE
                     , A.ETA_DATE
                     , A.INCOTERMS
                     , NULL             AS INCOTERMS2
                     , A.TRANSPORT_MODE
                     , A.D_COUNTRY
                     , A.D_PORT_CODE
                     , A.A_COUNTRY
                     , A.A_PORT_CODE
                     , A.CUSTOMER_LT
                     , A.TO_COUNTRY
                     , A.TO_CITY
                     , A.FROM_SITE_TYPE
                     , NVL(X4.NEW_VALUE1, A.FROM_SITE_PLANT_ID)        AS FROM_SITE_PLANT_ID
                     , NVL(X5.NEW_VALUE1, A.FROM_SITE_VENDOR_ID)       AS FROM_SITE_VENDOR_ID
                     , NVL(X6.NEW_VALUE1, A.FROM_SITE_SOLDTO_CODE)     AS FROM_SITE_SOLDTO_CODE
                     , NVL(X7.NEW_VALUE1, A.FROM_SITE_SHIPTO_CODE)     AS FROM_SITE_SHIPTO_CODE
                     , NVL(X8.NEW_VALUE1, A.FROM_SITE_COMPANY_ID)      AS FROM_SITE_COMPANY_ID
                     , A.TO_SITE_TYPE
                     , NVL(X9.NEW_VALUE1, A.TO_SITE_PLANT_ID)          AS TO_SITE_PLANT_ID
                     , NVL(X10.NEW_VALUE1, A.TO_SITE_VENDOR_ID)        AS TO_SITE_VENDOR_ID
                     , NVL(X11.NEW_VALUE1, A.TO_SITE_SOLDTO_CODE)      AS TO_SITE_SOLDTO_CODE
                     , NVL(X12.NEW_VALUE1, A.TO_SITE_SHIPTO_CODE)      AS TO_SITE_SHIPTO_CODE
                     , NVL(X13.NEW_VALUE1, A.TO_SITE_COMPANY_ID)       AS TO_SITE_COMPANY_ID
                     , NULL             AS BUILDING
                     , NULL             AS REMARK
                     , NULL             AS CUSTOMER_REQ
                     , NULL             AS CHANGE_CODE
                     , NULL             AS CHANGE_CODE_NAME
                     , A.REQUESTOR      /* REQUESTOR */
                     , 'N'              /* TRANSFER_FLAG */
                     , SYSDATE          /* TRANSFER_DATE */
                     , V_BATCH_USER     /* CREATED_BY */
                     , SYSDATE          /* CREATION_DATE */
                     , V_BATCH_USER     /* LAST_UPDATED_BY */
                     , SYSDATE          /* LAST_UPDATE_DATE */
                     , NULL             /* ATTRIBUTE1 */
                     , NULL             /* ATTRIBUTE2 */
                     , NULL             /* ATTRIBUTE3 */
                     , NULL             /* ATTRIBUTE4 */
                     , NULL             /* ATTRIBUTE5 */
                     , NULL             /* ATTRIBUTE6 */
                     , NULL             /* ATTRIBUTE7 */
                     , NULL             /* ATTRIBUTE8 */
                     , NULL             /* ATTRIBUTE9 */
                     , A.ELECTRODE_YN   /* ATTRIBUTE10 */
                     /*----------------------------------------------------------------------------------------
                         2020.06.30 : KBK
                         I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                     ------------------------------------------------------------------------------------------*/
                     , A.PACKAGE_TYPE
                     , A.FACTORY_ID
                     , A.PACKAGE_QTY
                     , A.DOM_EXP
                     , A.ERP_ATTR1
                     , A.ERP_ATTR2
                     , A.ERP_ATTR3
                     , A.TO_SITE_PLANT_ID AS ERP_ATTR4   /* ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23) */
                     , A.ERP_ATTR5
                  FROM (SELECT C.CONFIRM_ID
                             , C.SALES_COMPANY_ID   /* SALES_COMPANY_ID  전극일 경우만 LOOKUP(ELECTRODE_SHIP_FROM_TO) 의 SALES_COMPANY_ID 에 등록된 경우 값 전송 */
                             , D.ATTRIBUTE3         AS DIVISION_ID
                             , C.ITEM_ID
                             , C.FROM_SITE
                             , C.TO_SITE
                             , C.YYYYMMDD
                             , C.QTY
                             , C.BOD_ID
                             , C.ROUTE_ID
                             , C.BIZ_TYPE           AS OPERATION_GROUP
                             , C.BIZ_TYPE
                             , C.FCST_TYPE
                             , C.FCST_ETD_DATE
                             , C.FCST_ETA_DATE
                             , C.ETD_DATE
                             , C.ETA_DATE
                             /* 원본 ELSE INCOTERMS (별칭 없음 - #TMP_SSP_ANL_SHIP_CONFIRM_EE 컬럼) -> C.INCOTERMS */
                             , CASE WHEN C.VMI_YN = 'Y' THEN NVL(FN_GET_SSP_MKT_FCST_INCOTERMS(CASE WHEN C.DIVISION_ID = 'EE' THEN C.ORIGIN_FROM_DIVISION_ID
                                                                                                    ELSE C.DIVISION_ID
                                                                                               END
                                                                                             , C.FROM_SITE, C.TO_SITE, C.ITEM_ID
                                                                                             , C.PROJECT_CODE
                                                                                             , C.FCST_TYPE
                                                                                             , C.YYYYMMDD), C.INCOTERMS)
                                    ELSE C.INCOTERMS
                               END                  AS INCOTERMS
                             , C.TRANSPORT_MODE
                             , C.D_COUNTRY
                             , C.D_PORT_CODE
                             , C.A_COUNTRY
                             , C.A_PORT_CODE
                             , C.CUSTOMER_LT
                             , C.TO_COUNTRY
                             , C.TO_CITY
                             , C.FROM_SITE_TYPE
                             , C.FROM_SITE_PLANT_ID
                             , C.FROM_SITE_VENDOR_ID
                             , C.FROM_SITE_SOLDTO_CODE
                             , C.FROM_SITE_SHIPTO_CODE
                             , C.FROM_SITE_COMPANY_ID
                             , C.TO_SITE_TYPE
                             , C.TO_SITE_PLANT_ID
                             , C.TO_SITE_VENDOR_ID
                             , C.TO_SITE_SOLDTO_CODE
                             , C.TO_SITE_SHIPTO_CODE
                             , C.TO_SITE_COMPANY_ID
                             , C.REQUESTOR          /* REQUESTOR */
                             , C.ELECTRODE_YN       /* ATTRIBUTE10 */
                             /*----------------------------------------------------------------------------------------
                                 2020.06.30 : KBK
                                 I/F 추가요청으로 인하여 컬럼 추가 전극에서만 사용. DDL 표준을 맞추기 위하여 추가함
                             ------------------------------------------------------------------------------------------*/
                             , C.PACKAGE_TYPE_CODE  AS PACKAGE_TYPE
                             , C.FACTORY_ID
                             , C.PACKAGE_QTY
                             , C.DOM_EXP
                             , C.ERP_ATTR1
                             , C.ERP_ATTR2
                             , C.ERP_ATTR3
                             , C.ERP_ATTR4
                             , C.ERP_ATTR5
                          FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE C
                             , SCM_MST_DIVISION D
                         WHERE C.ORIGIN_FROM_DIVISION_ID = D.DIVISION_ID
                           AND C.CONFIRM_TYPE            = 'N'   /* 신규 확정건인 경우 */
                           AND NVL(C.QTY, 0)            <> 0     /* 0은IF 제외 */
                           AND C.COMPANY_ID              = V_ERP_COMPANY_ID
                       ) A
                     , NERP_CONV_MASTER X1
                     , NERP_CONV_MASTER X2
                     , NERP_CONV_MASTER X3
                     , NERP_CONV_MASTER X4
                     , NERP_CONV_MASTER X5
                     , NERP_CONV_MASTER X6
                     , NERP_CONV_MASTER X7
                     , NERP_CONV_MASTER X8
                     , NERP_CONV_MASTER X9
                     , NERP_CONV_MASTER X10
                     , NERP_CONV_MASTER X11
                     , NERP_CONV_MASTER X12
                     , NERP_CONV_MASTER X13
                 WHERE X1.OLD_VALUE1(+)  = A.SALES_COMPANY_ID
                   AND X2.OLD_VALUE1(+)  = A.FROM_SITE
                   AND X3.OLD_VALUE1(+)  = A.TO_SITE
                   AND X4.OLD_VALUE1(+)  = A.FROM_SITE_PLANT_ID
                   AND X5.OLD_VALUE1(+)  = A.FROM_SITE_VENDOR_ID
                   AND X6.OLD_VALUE1(+)  = A.FROM_SITE_SOLDTO_CODE
                   AND X7.OLD_VALUE1(+)  = A.FROM_SITE_SHIPTO_CODE
                   AND X8.OLD_VALUE1(+)  = A.FROM_SITE_COMPANY_ID
                   AND X9.OLD_VALUE1(+)  = A.TO_SITE_PLANT_ID
                   AND X10.OLD_VALUE1(+) = A.TO_SITE_VENDOR_ID
                   AND X11.OLD_VALUE1(+) = A.TO_SITE_SOLDTO_CODE
                   AND X12.OLD_VALUE1(+) = A.TO_SITE_SHIPTO_CODE
                   AND X13.OLD_VALUE1(+) = A.TO_SITE_COMPANY_ID
                   AND X1.CODETYPE(+)    = 'COMPANY_ID'
                   AND X2.CODETYPE(+)    = 'SCP_SITE_ID'
                   AND X3.CODETYPE(+)    = 'SCP_SITE_ID'
                   AND X4.CODETYPE(+)    = 'PLANT_ID'
                   AND X5.CODETYPE(+)    = 'VENDOR_ID'
                   AND X6.CODETYPE(+)    = 'END_CUSTOMER_ID'
                   AND X7.CODETYPE(+)    = 'END_CUSTOMER_ID'
                   AND X8.CODETYPE(+)    = 'COMPANY_ID'
                   AND X9.CODETYPE(+)    = 'PLANT_ID'
                   AND X10.CODETYPE(+)   = 'VENDOR_ID'
                   AND X11.CODETYPE(+)   = 'END_CUSTOMER_ID'
                   AND X12.CODETYPE(+)   = 'END_CUSTOMER_ID'
                   AND X13.CODETYPE(+)   = 'COMPANY_ID';

            END LOOP;

            CLOSE CUR_ERP_S;

            /* IF data  삭제 (90일 이전 데이터 삭제) */
            DELETE FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN
             WHERE CREATION_DATE < SYSDATE - 90;

            /*-----------------------------------------------------------------------------------------------------------
             4-3. SSP_ANL_SHIP_REQ_EE  CONFIRM_ID,FLAG UPDATE
             원본 UPDATE R SET CONFIRM_ID = C.CONFIRM_ID .. FROM R JOIN #C ON C.REQUEST_ID = R.REQUEST_ID JOIN FS ..
             -> 상관 서브쿼리 UPDATE (요청 1건당 확정 1건 생성 구조. 다건이면 원본은 임의 1건, 여기서는 MAX)
            -----------------------------------------------------------------------------------------------------------*/
            UPDATE SSP_ANL_SHIP_REQ_EE R
               SET R.CONFIRM_ID   = (SELECT MAX(C.CONFIRM_ID)
                                       FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE C
                                      WHERE C.REQUEST_ID = R.REQUEST_ID)
                 , R.CONFIRM_FLAG = 'Y'
             WHERE EXISTS (SELECT 1
                             FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE C
                            WHERE C.REQUEST_ID = R.REQUEST_ID)
               AND EXISTS (SELECT 1
                             FROM SCM_MST_SITE FS
                            WHERE FS.DIVISION_ID = R.FROM_DIVISION_ID
                              AND FS.SCM_SITE_ID = R.FROM_SITE
                              AND FS.COMPANY_ID  = V_C_COMPANY_ID)   /* FROM_SITE의 COMPANY */
               AND NVL(R.CONFIRM_FLAG, 'N') = 'N'
               AND R.QTY > 0;

            /* UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE (CONFIRM_CREATE_YN) */
            UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE
               SET CONFIRM_CREATE_YN   = 'Y'
                 , CONFIRM_CREATE_DATE = SYSDATE
                 , ATTRIBUTE1          = 'CONFIRM_CREATE_YN UPDATE: ' || V_C_COMPANY_ID || ' : ' || V_CUTOFF_PLAN_START_YYYYMMDD
             WHERE COMPANY_ID          = V_C_COMPANY_ID
               AND PLAN_START_YYYYMMDD = V_CUTOFF_PLAN_START_YYYYMMDD;

            /****************************************************************************************************************
            -- 2020.07.20 전극 SITE 별 미사용 STORAGE 정보관리
            ***************************************************************************************************************/
            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL
                 ( LOOKUP_TYPE
                 , SEGMENT1
                 , SEGMENT2
                 , SEGMENT3
                 , SEGMENT4
                 , SEGMENT5
                 , DISPLAY_SEQ
                 , VALID_YN
                 , DESCRIPTION
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1 )
            SELECT DISTINCT
                   A.LOOKUP_TYPE
                 , A.SEGMENT1
                 , A.SEGMENT2
                 , A.SEGMENT3
                 , A.SEGMENT4
                 , A.SEGMENT5
                 , A.DISPLAY_SEQ
                 , A.VALID_YN
                 , A.DESCRIPTION
                 , A.CREATED_BY
                 , A.CREATION_DATE
                 , A.LAST_UPDATED_BY
                 , A.LAST_UPDATE_DATE
                 , A.ATTRIBUTE1
              FROM (
                    /* SHIPMENT PLAN' */
                    SELECT DISTINCT
                           'ELECTRODE_SHIP_STORAGE'   AS LOOKUP_TYPE
                         , X.PLANT_ID                 AS SEGMENT1   /* STORAGE_PLANT */
                         , X.FROM_SITE                AS SEGMENT2   /* STORAGE_SITE */
                         , NVL(X.STORAGE_ID, '-')     AS SEGMENT3   /* STORAGE_ID */
                         , X.JOB_TYPE                 AS SEGMENT4   /* JOB_TYPE */
                         , X.SOURCE_SYSTEM            AS SEGMENT5   /* SOURCE_SYSTEM */
                         , 0                          AS DISPLAY_SEQ
                    /*
                         ,       CASE WHEN X.JOB_TYPE = 'R' AND X.SOURCE_SYSTEM = 'oWMS' THEN 'N'
                                      WHEN X.JOB_TYPE = 'R' AND X.SOURCE_SYSTEM = 'iWMS' AND X.FROM_SITE = 'G481-A' AND X.STORAGE_ID = '100X' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'iWMS' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = 'A011-E' AND X.STORAGE_ID = '310H' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = 'A011-E' AND X.STORAGE_ID = '320W' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = 'A011-E' AND X.STORAGE_ID = '312W' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = 'A041-E' AND X.STORAGE_ID = '310N' THEN 'N'
                                      WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = 'A041-E' AND X.STORAGE_ID = '320N' THEN 'N'
                                      ELSE 'Y' END AS VALID_YN     -- 310H,320W,312W
                    */
                         /* 원본 그대로 : A041E_310N / A041E_320N 도 FROM_SITE = @v_A011E 와 비교 (원본 로직 유지) */
                         , CASE WHEN X.JOB_TYPE = 'R' AND X.SOURCE_SYSTEM = 'oWMS' THEN 'N'
                                WHEN X.JOB_TYPE = 'R' AND X.SOURCE_SYSTEM = 'iWMS' AND X.FROM_SITE = V_G481A AND X.STORAGE_ID = V_G481A_100X THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'iWMS' THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = V_A011E AND X.STORAGE_ID = V_A011E_310H THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = V_A011E AND X.STORAGE_ID = V_A011E_320W THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = V_A011E AND X.STORAGE_ID = V_A011E_312W THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = V_A011E AND X.STORAGE_ID = V_A041E_310N THEN 'N'
                                WHEN X.JOB_TYPE = 'P' AND X.SOURCE_SYSTEM = 'GMES' AND X.FROM_SITE = V_A011E AND X.STORAGE_ID = V_A041E_320N THEN 'N'
                                ELSE 'Y' END          AS VALID_YN   /* 310H,320W,312W */
                         , NULL                       AS DESCRIPTION
                         , V_PROGRAM_NAME             AS CREATED_BY
                         , SYSDATE                    AS CREATION_DATE
                         , V_PROGRAM_NAME             AS LAST_UPDATED_BY
                         , SYSDATE                    AS LAST_UPDATE_DATE
                         , X.DIVISION_ID              AS ATTRIBUTE1   /* SOURCE_DIVISION */
                      FROM (SELECT DISTINCT
                                   O.DIVISION_ID
                                 , O.PLANT_ID
                                 , O.FROM_SITE
                                 , O.STORAGE_ID      AS STORAGE_ID
                                 , 'oWMS'            AS SOURCE_SYSTEM
                                 , CASE WHEN SUBSTR(O.FROM_SITE, INSTR(O.FROM_SITE, '-') + 1, 1) = 'A' THEN 'R'
                                        ELSE 'P' END AS JOB_TYPE
                              FROM SSP_DNM_OWMS_STOCK_EE O
                             WHERE O.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                               AND O.COMPANY_ID = V_C_COMPANY_ID
                             UNION ALL
                            SELECT DISTINCT
                                   I.DIVISION_ID
                                 , I.PLANT_ID
                                 , I.FROM_SITE
                                 , I.ERP_SLOC_ID     AS STORAGE_ID
                                 , 'iWMS'            AS SOURCE_SYSTEM
                                 , CASE WHEN SUBSTR(I.FROM_SITE, INSTR(I.FROM_SITE, '-') + 1, 1) = 'A' THEN 'R'
                                        ELSE 'P' END AS JOB_TYPE
                              FROM SSP_DNM_IWMS_STOCK_EE I
                             WHERE I.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                               AND I.COMPANY_ID = V_C_COMPANY_ID
                             UNION ALL
                            SELECT DISTINCT
                                   G.DIVISION_ID
                                 , G.PLANT_ID
                                 , G.FROM_SITE
                                 , G.STORAGE_ID_ERP  AS STORAGE_ID
                                 , 'GMES'            AS SOURCE_SYSTEM
                                 , CASE WHEN SUBSTR(G.FROM_SITE, INSTR(G.FROM_SITE, '-') + 1, 1) = 'A' THEN 'R'
                                        ELSE 'P' END AS JOB_TYPE
                              FROM SSP_DNM_GMES_STOCK_EE G
                             WHERE G.YYYYMMDD   = V_PLAN_START_YYYYMMDD
                               AND G.COMPANY_ID = V_C_COMPANY_ID
                           ) X
                     WHERE 1 = 1
                   ) A
             WHERE 1 = 1
               AND NOT EXISTS (SELECT 1
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                WHERE B.LOOKUP_TYPE = A.LOOKUP_TYPE
                                  AND B.SEGMENT1    = A.SEGMENT1
                                  AND B.SEGMENT2    = A.SEGMENT2
                                  AND B.SEGMENT3    = A.SEGMENT3
                                  AND B.SEGMENT4    = A.SEGMENT4
                                  AND B.SEGMENT5    = A.SEGMENT5);

            /* oWMS JOB_TYPE = 'P' 인 정보를 JOB_TYPE = 'R' FH EMDFHR */
            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL
                 ( LOOKUP_TYPE
                 , SEGMENT1
                 , SEGMENT2
                 , SEGMENT3
                 , SEGMENT4
                 , SEGMENT5
                 , DISPLAY_SEQ
                 , VALID_YN
                 , DESCRIPTION
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1 )
            SELECT A.LOOKUP_TYPE
                 , A.SEGMENT1
                 , A.SEGMENT2
                 , A.SEGMENT3
                 , 'R'      AS SEGMENT4
                 , A.SEGMENT5
                 , A.DISPLAY_SEQ
                 , 'N'
                 , A.DESCRIPTION
                 , A.CREATED_BY
                 , A.CREATION_DATE
                 , A.LAST_UPDATED_BY
                 , A.LAST_UPDATE_DATE
                 , A.ATTRIBUTE1
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                WHERE B.LOOKUP_TYPE = A.LOOKUP_TYPE
                                  AND B.SEGMENT1    = A.SEGMENT1
                                  AND B.SEGMENT2    = A.SEGMENT2
                                  AND B.SEGMENT3    = A.SEGMENT3
                                  AND B.SEGMENT5    = A.SEGMENT5
                                  AND B.SEGMENT4    = 'R')
               AND A.LOOKUP_TYPE = 'ELECTRODE_SHIP_STORAGE'
               AND A.SEGMENT5    = 'oWMS'
               AND A.SEGMENT4    = 'P';

            INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL
                 ( LOOKUP_TYPE
                 , SEGMENT1
                 , SEGMENT2
                 , SEGMENT3
                 , SEGMENT4
                 , SEGMENT5
                 , DISPLAY_SEQ
                 , VALID_YN
                 , DESCRIPTION
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE
                 , ATTRIBUTE1 )
            SELECT A.LOOKUP_TYPE
                 , A.SEGMENT1
                 , A.SEGMENT2
                 , A.SEGMENT3
                 , 'P'      AS SEGMENT4
                 , A.SEGMENT5
                 , A.DISPLAY_SEQ
                 , 'N'
                 , A.DESCRIPTION
                 , A.CREATED_BY
                 , A.CREATION_DATE
                 , A.LAST_UPDATED_BY
                 , A.LAST_UPDATE_DATE
                 , A.ATTRIBUTE1
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
             WHERE NOT EXISTS (SELECT 1
                                 FROM SCM_ADM_LOOKUP_MASTER_DETAIL B
                                WHERE B.LOOKUP_TYPE = A.LOOKUP_TYPE
                                  AND B.SEGMENT1    = A.SEGMENT1
                                  AND B.SEGMENT2    = A.SEGMENT2
                                  AND B.SEGMENT3    = A.SEGMENT3
                                  AND B.SEGMENT5    = A.SEGMENT5
                                  AND B.SEGMENT4    = 'P')
               AND A.LOOKUP_TYPE = 'ELECTRODE_SHIP_STORAGE'
               AND A.SEGMENT5    = 'iWMS'
               AND A.SEGMENT4    = 'R';

            /*-----------------------------------------------------------------------------------------------------------
              7. SHIP_CONFIRM_ROUTE 입력 : 출하확정계획물류경로기본 SSP_ANL_SHIP_CONFIRM_ROUTE
              원본 @TAB_CONFIRM_ROUTE 적재 후 TID 루프로 EXEC -> BULK COLLECT 후 FOR 루프 (호출 순서 무관)
            -----------------------------------------------------------------------------------------------------------*/
            V_TAB_CONFIRM_ROUTE.DELETE;

            SELECT T.CONFIRM_ID
                 , T.ROUTE_ID
              BULK COLLECT INTO V_TAB_CONFIRM_ROUTE
              FROM GT_SPEE_SSP_ANL_SHIP_CONFIRM_EE T
             WHERE T.CONFIRM_TYPE = 'N';  /* 신규 확정건인 경우 */

            FOR J IN 1 .. V_TAB_CONFIRM_ROUTE.COUNT LOOP
                V_LV_CONFIRM_ID := V_TAB_CONFIRM_ROUTE(J).CONFIRM_ID;
                V_LV_ROUTE_ID   := V_TAB_CONFIRM_ROUTE(J).ROUTE_ID;

                PR_SSP_ANL_SHIP_CONFIRM_ROUTE(V_LV_CONFIRM_ID, V_LV_ROUTE_ID);
            END LOOP;

            V_INX := V_INX + 1;

        END LOOP;  /* end of while loop */

        /*-----------------------------------------------------------------------------------------------------------
          4 SMS 전송 : Daily Plan  END (51)
          50 Daily Plan Start
          51 Daily Plan End
          52 Daily Plan Error
        -----------------------------------------------------------------------------------------------------------*/
        /* 25-04-14 End 제외
        --SET @v_sms_desc = 'Electrode:'+ @v_company_id;
        --EXEC SCM_ADM_SMS_SEND_BATCH 51, @v_sms_desc; */

        /* -----------------------------------------------------------
           실행 Logic END --
           ----------------------------------------------------------- */
        COMMIT;   /* 원본 IF @@TRANCOUNT > 0 COMMIT TRAN TX_SH */

        /* TXN LOG
           원본 SET @n_log_count = @@ROWCOUNT : 직전 문장이 COMMIT TRAN 이라 0 -> 0 으로 둠
           원본 CONVERT(CHAR(8), @d_event_date, 112) : 이 시점 @d_event_date 는 START 로그 시각 */
        V_LOG_TYPE    := 'TXN';   /* ▶ 로그타입 */
        N_LOG_COUNT   := 0;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                           , P_LOG_TYPE     => V_LOG_TYPE
                           , P_LOG_COUNT    => N_LOG_COUNT
                           , P_LOG_MESSAGE  => V_LOG_MESSAGE
                           , P_DESCRIPTION  => V_DESCRIPTION
                           , P_EVENT_DATE   => D_EVENT_DATE
                           , P_USER_ID      => V_BATCH_USER);

    EXCEPTION
        /* 원본 BEGIN CATCH : ROLLBACK -> 커서 닫기 -> ERROR 로그 -> 스케줄 'E' -> SMS(52) -> RETURN -1 (예외를 다시 던지지 않음 = 원본과 같음) */
        WHEN OTHERS THEN
            ROLLBACK;   /* 원본 IF @@TRANCOUNT > 0 ROLLBACK TRAN TX_SH */

            IF CUR_ERP_S%ISOPEN THEN
                CLOSE CUR_ERP_S;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                               , P_LOG_TYPE     => V_LOG_TYPE
                               , P_LOG_COUNT    => N_LOG_COUNT
                               , P_LOG_MESSAGE  => V_LOG_MESSAGE
                               , P_DESCRIPTION  => V_DESCRIPTION
                               , P_EVENT_DATE   => D_EVENT_DATE
                               , P_USER_ID      => V_BATCH_USER);

            /* CURRENT_PLAN_DATE_YN  = 'E' -- 진행 완료(에러 미수행)
               원본은 ROLLBACK 이후 autocommit 으로 즉시 반영 -> COMMIT */
            UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE
               SET CURRENT_PLAN_DATE_YN = 'E'   /* E */
                 , LAST_UPDATE_DATE     = SYSDATE
                 , LAST_UPDATED_BY      = V_BATCH_USER
             WHERE COMPANY_ID          = V_C_COMPANY_ID
               AND PLAN_START_YYYYMMDD = V_PLAN_START_YYYYMMDD;
            COMMIT;

            /* -----------------------------------------------------------
               SMS 전송 : Daily Plan  ERROR (52)
               50 Daily Plan Start
               51 Daily Plan End
               52 Daily Plan Error
               ----------------------------------------------------------- */
            V_SMS_DESC := 'Electrode:' || V_C_COMPANY_ID;
            SCM_ADM_SMS_SEND_BATCH(52, V_SMS_DESC);

            RETURN;   /* 원본 RETURN -1 */
    END;

    /* 임시 운영반영시에 주석처리 할것.
       원본 REPLICATE('0', 2 - LEN(분)) + 분 + ':' + REPLICATE('0', 2 - LEN(초)) + 초
       (분이 3자리 이상이면 REPLICATE 음수 -> NULL -> 전체 NULL : 같은 동작) */
    V_EXEC_SEC  := ROUND((SYSDATE - V_START_TIME) * 86400);
    V_EXEC_TIME := CASE WHEN TRUNC(V_EXEC_SEC / 60) >= 100 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(V_EXEC_SEC / 60)), 2, '0') || ':' || LPAD(TO_CHAR(MOD(V_EXEC_SEC, 60)), 2, '0')
                   END;

    /* 종료 LOG (원본 + 결합 : 하나라도 NULL 이면 NULL) */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := CASE WHEN V_EXEC_TIME IS NULL OR V_COMPANY_ID IS NULL THEN NULL
                          ELSE '[' || V_PLAN_START_YYYYMMDD || '][' || V_EXEC_TIME || '][' || V_COMPANY_ID || ']'
                     END;
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    RETURN;   /* 원본 RETURN 1 */

END;