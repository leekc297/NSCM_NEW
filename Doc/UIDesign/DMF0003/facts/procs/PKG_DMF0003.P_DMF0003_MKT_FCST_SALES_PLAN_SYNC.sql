PROCEDURE P_DMF0003_MKT_FCST_SALES_PLAN_SYNC
(
    P_DIVISION_ID   IN VARCHAR2,
    P_CREATED_BY    IN VARCHAR2,
    O_RESULT_CURSOR OUT SYS_REFCURSOR
)
AS
-- 2026.10.08 POJ 금액 소수 5자리 반올림(AS-IS 와 같게)
/*
 * Program ID   : P_DMF0003_MKT_FCST_SALES_PLAN_SYNC
 * Description  : MKT_FCST & SALES_PLAN DATA SYNC
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 20230607   chano0612 고희선님 요청으로 MKT_FCST 와 SALES_PLAN 데이터 SYNC
 * 2026.03.17 kimcd     [PJ20264226] NextSCM Pilot 설계 및 개발
  */
    -- 스플릿관련 변수
    RECV_DIVISION_ID    VARCHAR2(4000 CHAR);
    V_DELIMITER         VARCHAR2(1    CHAR);
    MAX_LOOP_CNT        PLS_INTEGER   := 0;
    MST_LOOP_CNT        PLS_INTEGER   := 0;
    V_DIVISION_ID       VARCHAR2(4000 CHAR);
    V_CREATED_BY        VARCHAR2(4000 CHAR);
    -- LOG 용 변수 설정
    V_PROGRAM_NAME      VARCHAR2(200) := $$PLSQL_UNIT;
    V_LOG_TYPE          VARCHAR2(30   CHAR);  -- START/END/ERROR/...
    N_LOG_COUNT         PLS_INTEGER   := 0;
    T_LOG_COUNT         PLS_INTEGER   := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500  CHAR);
    D_EVENT_DATE        DATE;
    V_PROC_INPUT        VARCHAR2(4000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
    V_SQL_CODE          VARCHAR2(100  CHAR);
    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    -- CUTOFF 변수 설정
    V_NEXT_MON_MINUS7   VARCHAR2(8    CHAR);
BEGIN
    -- SESSION. 병렬 처리 제한
    EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL DDL';
    -- [20260723 FIX ORA-12841] PARALLEL DML 상태 변경은 활성 트랜잭션 중 불가.
    -- SAVE(div82 실시간 연동 E20230608-000891 등)가 DML 이후 본 프로시저를 호출하는 경로에서
    -- ORA-12841 발생 → 12841 만 허용(skip). PDML 은 기본 비활성이므로 기능 동일.
    BEGIN
        EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL DML';
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE != -12841 THEN RAISE; END IF;
    END;
    EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL QUERY';
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;
    -- CUTOFF 변수 설정
    RECV_DIVISION_ID := P_DIVISION_ID;
    V_DELIMITER      := '^';  -- 데이터 구분자
    --[2018-03-15][추가][사용자를 매개변수로 받아서 처리]
    --            [있는경우][매개변수로 처리]
    --            [없는경우][ROLLING 에서 처리하므로 'CUTOFF'로 처리]
    IF P_CREATED_BY IS NULL THEN  -- '' 비교 하는 로직을 IS NULL로 변경
        V_CREATED_BY := 'CUTOFF';
    ELSE
        V_CREATED_BY := P_CREATED_BY;
    END IF;
    -- 시작 LOG  (START)
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := 'P_DIVISION_ID : ' || P_DIVISION_ID || ' / ' || 'V_CREATED_BY : ' || NVL(V_CREATED_BY, 'NULL');
    D_EVENT_DATE  := SYSDATE;
    BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;
    V_LOG_MESSAGE := NULL;  /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
    -- 시작 LOG  (END)
    --EXECUTE IMMEDIATE 'ALTER SESSION SET GLOBAL_TEMP_TABLE_STATS = SESSION';
    -- 프로시저 LOOP 길이를 판단
    MAX_LOOP_CNT := SCM_MGR.SCM_ARR_SPL_CNT(P_DIVISION_ID, V_DELIMITER);
    -- SELECT @max_loop_cnt  as '@max_loop_cnt (input된 division값)';  -- 확인용 81^82^83
    -- SELECT Convert(NVARCHAR(10), @max_loop_cnt)  as '@max_loop_cnt (input된 division값)';  -- 확인용 81^82^83
--    DBMS_OUTPUT.PUT_LINE('A--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
    /*---------------------------------------------------------------*/
    WHILE LENGTH(RECV_DIVISION_ID) > 0 AND MST_LOOP_CNT < MAX_LOOP_CNT
    LOOP
        -- 각 컬럼들에 대한 스플릿처리로직 스타트
        -- Loop Count +1씩 증가시킴
        MST_LOOP_CNT := MST_LOOP_CNT + 1;
        V_DIVISION_ID := SCM_MGR.SCM_ARR_SPL_VAL(P_DIVISION_ID, V_DELIMITER, MST_LOOP_CNT);
        -- NEXT MON - 7일 기준일자 사전 계산 (함수 반복 호출 방지)
        SELECT TO_CHAR(SCM_MGR.FN_NEXT_DAY(SYSDATE, 'MON') - 7, 'YYYYMMDD')
        INTO   V_NEXT_MON_MINUS7
        FROM   DUAL;
        /*----------------------------- MULTI & SINGLE ROW START -------------------------------------------------------------*/
        /*-- max_loop_cnt:전체 Row수 , mst_loop_cnt:1씩 증가시켜서 전체 Row수 까지만 로직을 수행하도록함 --*/
        IF MST_LOOP_CNT <= MAX_LOOP_CNT THEN
            -- GTT TRUNCATE
            DELETE FROM SCM_MGR.GT_FSPS_T_PRICE;
            DELETE FROM SCM_MGR.GT_FSPS_T_MKT_FCST;
            DELETE FROM SCM_MGR.GT_FSPS_SALES_PLAN_TEMP_LOC;
           -- EXECUTE IMMEDIATE 'ALTER SESSION ENABLE PARALLEL DML';
            -- 기존 정보 삭제
            -- where yyyymmdd >= convert(varchar, dateadd(week, datediff(week, 0, dateadd( dd, -1*7,  getdate() ) ), 7) , 112)
            DELETE FROM SCM_MGR.DM_PLN_SALES_PLAN
            WHERE  YYYYMMDD    >= V_NEXT_MON_MINUS7
            AND    DIVISION_ID  = V_DIVISION_ID
            -- MKT/금형비처럼 사람이 넣은것 삭제.
            AND    ITEM_ID IN (SELECT ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN GROUP BY ITEM_ID)
            -- Sales Plan을 Unsync 하고 한번이라도 수정한 건에 대해서는 삭제 하지 않음.
            AND    NOT EXISTS (
                       SELECT A.DIVISION_ID
                       FROM   SCM_MGR.SCM_MST_SITE_ITEM A
                            , SCM_MGR.DM_PLN_SALES_PLAN  B
                       WHERE  SALES_PLAN_ADJUST_YN  = 'N'
                       AND    A.ITEM_ID             = B.ITEM_ID
                       AND    A.DIVISION_ID         = B.DIVISION_ID
                       AND    A.PROJECT_CODE        = B.PROJECT_CODE
                       AND    A.SCM_SITE_ID         = B.SCM_SITE_ID
                       AND    B.LAST_UPDATED_BY NOT IN ('SYSTEM', 'CUTOFF')
                       AND    B.YYYYMMDD           >= V_NEXT_MON_MINUS7
                       AND    A.DIVISION_ID         = DM_PLN_SALES_PLAN.DIVISION_ID
                       AND    A.PROJECT_CODE        = DM_PLN_SALES_PLAN.PROJECT_CODE
                       AND    A.SCM_SITE_ID         = DM_PLN_SALES_PLAN.SCM_SITE_ID
                       AND    A.ITEM_ID             = DM_PLN_SALES_PLAN.ITEM_ID
                   );
            N_LOG_COUNT := SQL%ROWCOUNT;
--            DBMS_OUTPUT.PUT_LINE('B--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            -- Sales Plan을 Unsync 하고 한번이라도 수정한 건에 대해서도 'MKT_FCST', 'RTF' 는 다시 계산.
            DELETE FROM SCM_MGR.DM_PLN_SALES_PLAN
            WHERE  YYYYMMDD    >= V_NEXT_MON_MINUS7
            AND    DIVISION_ID  = V_DIVISION_ID
            -- MKT/금형비처럼 사람이 넣은것 삭제.
            AND    ITEM_ID IN (SELECT ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN GROUP BY ITEM_ID)
            AND    MEASURE IN ('MKT_FCST', 'CUST_FCST', 'RTF', 'RTF_SYS_RP', 'TMM_FCST');  -- 20180417 modify skh  -- 20190709 KHSONG [CSR ID:4034895] 'RTF_SYS_RP' MEASURE 추가 -- 20200309 KHSONG TMM_FCST ADD
--            DBMS_OUTPUT.PUT_LINE('C--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            -- 2021.08.25
            /* [2026-10-01 / POJ] 판가 적재보다 먼저 적재 — 판가를 이 키로 한정하기 위함 */
            --INSERT /*+ APPEND PARALLEL(4) */ INTO SCM_MGR.GT_FSPS_T_MKT_FCST   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 직접경로·병렬 적재 힌트 제거 — 이 문장에서 enq: KO 378초 대기(실제 적재 34초). AS-IS 원문에 힌트 없음
            INSERT INTO SCM_MGR.GT_FSPS_T_MKT_FCST
            (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, PLANT_SITE_ID, QTY, CREATED_BY, CREATION_DATE)
            -- [2026-10-01 / POJ] 원본 시작 — 전수 병렬 읽기 힌트 제거 — DM_PLN_MKT_FCST 223만행 37,637블록을 전부 읽어 4,932행만 뽑았다(선택도 0.22%). IDX_DM_PLN_MKT_FCST_N1(DIVISION_ID, MEASURE, YYYYMMDD) 가 조회조건과 맞는다
            -- SELECT /*+ FULL(A) PARALLEL(A,4) */
            -- DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, PLANT_SITE_ID, QTY, CREATED_BY, CREATION_DATE
            -- [2026-10-01 / POJ] 원본 끝
            SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, YYYYMMDD, PLANT_SITE_ID, QTY, CREATED_BY, CREATION_DATE
            FROM   SCM_MGR.DM_PLN_MKT_FCST A
            WHERE  A.DIVISION_ID = V_DIVISION_ID
            -- and w.yyyymmdd >= convert(varchar, dateadd(week, datediff(week, 0, dateadd( dd, -1*7,  getdate() ) ), 7) , 112)
            AND    A.YYYYMMDD   >= V_NEXT_MON_MINUS7
            AND    A.MEASURE    IN ('MKT_FCST', 'CUST_FCST', 'TMM_FCST', 'RTF', 'RTF_SYS_RP')
            AND    A.ITEM_ID    IN (SELECT ITEM_ID FROM SCM_MGR.SCM_MST_ITEM_SN GROUP BY ITEM_ID);
            --COMMIT;
--            DBMS_OUTPUT.PUT_LINE('D--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            --EXECUTE IMMEDIATE 'ALTER SESSION ENABLE PARALLEL DML';
            --INSERT /*+ APPEND PARALLEL(4) */ INTO SCM_MGR.GT_FSPS_T_PRICE   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 직접경로·병렬 적재 힌트 제거 — 임시 테이블 적재가 객체 체크포인트(enq: KO)를 요구한다. AS-IS 원문에 힌트 없음
            INSERT INTO SCM_MGR.GT_FSPS_T_PRICE
            (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE)
            -- [2026-10-01 / POJ] 원본 시작 — 전수 병렬 읽기 힌트 제거 — SCM_MST_FUTURE_PRICE 1,146만행 188,000블록을 전부 읽어 673,899행을 뽑았다(실측 논리읽기 185,263). IDX02_SCM_MST_FUTURE_PRICE(DIVISION_ID, YYYYMMDD, …) 가 조회조건과 맞는다
            -- SELECT /*+ FULL(A) PARALLEL(A,4) */
            -- DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE
            -- [2026-10-01 / POJ] 원본 끝
            SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, YYYYMMDD, CURRENCY, MEASURE, DOM_EXP, FCST_TYPE, INCOTERMS, PRICE
            FROM   SCM_MGR.SCM_MST_FUTURE_PRICE A
            WHERE  DIVISION_ID = V_DIVISION_ID
            AND    YYYYMMDD   >= V_NEXT_MON_MINUS7
            AND    A.MEASURE  IN ('KRW', 'LOC', 'USD')
            /* [2026-10-01 / POJ] MKT_FCST 에 있는 키만 적재 — 이 임시 테이블은 아래에서 GT_FSPS_T_MKT_FCST 와 같은 8개 키 결합으로만 쓰인다. 사업부 판가 전체(82 기준 673,899행)를 매번 디스크에서 읽던 것을 65,181행으로 줄임 */
            AND    EXISTS (SELECT 1
                             FROM SCM_MGR.GT_FSPS_T_MKT_FCST W
                            WHERE W.DIVISION_ID   = A.DIVISION_ID
                              AND W.PROJECT_CODE  = A.PROJECT_CODE
                              AND W.SCM_SITE_ID   = A.SCM_SITE_ID
                              AND W.ITEM_ID       = A.ITEM_ID
                              AND W.DOM_EXP       = A.DOM_EXP
                              AND W.FCST_TYPE     = A.FCST_TYPE
                              AND W.INCOTERMS     = A.INCOTERMS
                              AND W.PLANT_SITE_ID = A.PLANT_SITE_ID);
            --COMMIT;
            -- GTT 통계 수집
            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_FSPS_T_PRICE',    ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE, METHOD_OPT => 'FOR ALL COLUMNS SIZE 1', NO_INVALIDATE => FALSE);
            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_FSPS_T_MKT_FCST', ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE, METHOD_OPT => 'FOR ALL COLUMNS SIZE 1', NO_INVALIDATE => FALSE);
--            DBMS_OUTPUT.PUT_LINE('E--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            --20191114 KHSONG SALES_PLAN 테이블 컬럼추가되어 에러발생으로 SELECT조건에 컬럼명을 추가
            --SELECT * FROM GT_FSPS_T_PRICE
--            DBMS_OUTPUT.PUT_LINE('F--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            --PRINT 'EXEC_001                                       =>  ' + CONVERT(VARCHAR(8), GETDATE(), 108)
            -- 신규 정보 추가
            -- Temp 테이블에 저장
            --20191114 KHSONG SALES_PLAN 테이블 컬럼추가되어 에러발생으로 SELECT조건에 컬럼명을 추가
            --EXECUTE IMMEDIATE 'ALTER SESSION ENABLE PARALLEL DML';
            --INSERT /*+ APPEND PARALLEL(4) */ INTO SCM_MGR.GT_FSPS_SALES_PLAN_TEMP_LOC   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 직접경로·병렬 적재 힌트 제거 — 이 문장에서 enq: KO 906초 대기(실제 적재 1.3초). AS-IS 원문에 힌트 없음
            INSERT INTO SCM_MGR.GT_FSPS_SALES_PLAN_TEMP_LOC
                (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, CURRENCY, QTY, CREATED_BY, CREATION_DATE)
            -- MKT FCST 값을 update 함.
            --SELECT /*+ FULL(W) PARALLEL(W,4) */   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 병렬 읽기 힌트 제거 — W 는 임시 테이블 GT_FSPS_T_MKT_FCST 로 인덱스가 없어 FULL 은 의미가 없고, 세션 전용 임시 테이블의 병렬 읽기는 이득 없이 체크포인트만 요구한다
            SELECT
                   DISTINCT
                   W.DIVISION_ID
                 , W.PROJECT_CODE
                 , W.SCM_SITE_ID
                 , W.ITEM_ID
                 , W.DOM_EXP
                 , W.FCST_TYPE
                 , W.INCOTERMS
                 , W.MEASURE
                 , W.PLANT_SITE_ID
                 , W.YYYYMMDD
                 , SI.CURRENCY
                 , W.QTY
                 , W.CREATED_BY
                 , W.CREATION_DATE
            FROM   SCM_MGR.GT_FSPS_T_MKT_FCST W
            JOIN   SCM_MGR.SCM_SYS_CALENDAR_M SC
                ON SC.BASIS_YYYYMMDD = W.YYYYMMDD
            LEFT OUTER JOIN SCM_MGR.GT_FSPS_T_PRICE SI
                ON  ( 1 = 1
                  AND W.DIVISION_ID   = SI.DIVISION_ID
                  AND W.PROJECT_CODE  = SI.PROJECT_CODE
                  AND W.SCM_SITE_ID   = SI.SCM_SITE_ID
                  AND W.ITEM_ID       = SI.ITEM_ID
                  AND W.DOM_EXP       = SI.DOM_EXP
                  AND W.FCST_TYPE     = SI.FCST_TYPE
                  AND W.INCOTERMS     = SI.INCOTERMS
                  AND W.PLANT_SITE_ID = SI.PLANT_SITE_ID
                  -- and w.yyyymmdd      = si.yyyymmdd
                  AND SC.BASIS_START_DATE = SI.YYYYMMDD
                )
            WHERE  W.MEASURE IN ('MKT_FCST', 'CUST_FCST', 'TMM_FCST', 'RTF', 'RTF_SYS_RP')  -- 20180417 modify skh  -- 20200309 KHSONG TMM_FCST ADD
            UNION ALL
            -- KRW 값을 계산
            --SELECT /*+ FULL(W) PARALLEL(W,4) */   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 병렬 읽기 힌트 제거 — W 는 임시 테이블 GT_FSPS_T_MKT_FCST 로 인덱스가 없어 FULL 은 의미가 없고, 세션 전용 임시 테이블의 병렬 읽기는 이득 없이 체크포인트만 요구한다
            SELECT
                   W.DIVISION_ID
                 , W.PROJECT_CODE
                 , W.SCM_SITE_ID
                 , W.ITEM_ID
                 , W.DOM_EXP
                 , W.FCST_TYPE
                 , W.INCOTERMS
                 , CASE WHEN FP.MEASURE = 'KRW' THEN 'SalesAmt_KRW'
                        WHEN FP.MEASURE = 'LOC' THEN 'SalesAmt_LOC'
                        WHEN FP.MEASURE = 'USD' THEN 'SalesAmt_USD'
                        ELSE FP.MEASURE
                   END                                                   AS MEASURE
                 , W.PLANT_SITE_ID
                 , W.YYYYMMDD
                 , FP.CURRENCY
                 -- 2026.10.08 POJ 금액 소수 5자리 반올림(AS-IS 와 같게) (START)
                 -- , CASE WHEN FP.MEASURE = 'KRW' THEN CAST(TO_NUMBER(TO_CHAR(W.QTY * NVL(FP.PRICE, 0), 'FM99999999999999999999.9999999999')) AS NUMBER(30, 10))   -- 2026.10.08 POJ 원본
                        -- WHEN FP.MEASURE = 'LOC' THEN CAST(TO_NUMBER(TO_CHAR(W.QTY * NVL(FP.PRICE, 0), 'FM99999999999999999999.9999999999')) AS NUMBER(30, 10))   -- 2026.10.08 POJ 원본
                        -- WHEN FP.MEASURE = 'USD' THEN CAST(TO_NUMBER(TO_CHAR(W.QTY * NVL(FP.PRICE, 0), 'FM99999999999999999999.9999999999')) AS NUMBER(30, 10))   -- 2026.10.08 POJ 원본
                 , CASE WHEN FP.MEASURE = 'KRW' THEN CAST(ROUND(W.QTY * NVL(FP.PRICE, 0), 5) AS NUMBER(30, 10))
                        WHEN FP.MEASURE = 'LOC' THEN CAST(ROUND(W.QTY * NVL(FP.PRICE, 0), 5) AS NUMBER(30, 10))
                        WHEN FP.MEASURE = 'USD' THEN CAST(ROUND(W.QTY * NVL(FP.PRICE, 0), 5) AS NUMBER(30, 10))
                 -- 2026.10.08 POJ 금액 소수 5자리 반올림(AS-IS 와 같게) (END)
                   END                                                   AS QTY
                 , NULL                                                  AS CREATED_BY
                 , NULL                                                  AS CREATION_DATE
            FROM   SCM_MGR.GT_FSPS_T_MKT_FCST W
            JOIN   SCM_MGR.GT_FSPS_T_PRICE     FP
                ON  (    FP.DIVISION_ID   = W.DIVISION_ID
                    AND  FP.PROJECT_CODE  = W.PROJECT_CODE
                    AND  FP.SCM_SITE_ID   = W.SCM_SITE_ID
                    AND  FP.ITEM_ID       = W.ITEM_ID
                    AND  FP.DOM_EXP       = W.DOM_EXP
                    AND  FP.FCST_TYPE     = W.FCST_TYPE
                    AND  FP.INCOTERMS     = W.INCOTERMS
                    AND  FP.PLANT_SITE_ID = W.PLANT_SITE_ID
                    AND  FP.YYYYMMDD      = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
                    --AND FP.MEASURE = 'KRW'
                    )
            WHERE  W.MEASURE = 'RTF_SYS_RP'  --[C20201208-000087] ESS 'RTF' -> 'RTF_SYS_RP' 적용
            -- Sales Plan을 Unsync 하고 한번이라도 수정한 건에 대해서는 삭제 하지 않음.
            AND    NOT EXISTS (
                       SELECT A.DIVISION_ID
                       FROM   SCM_MGR.SCM_MST_SITE_ITEM A
                            , SCM_MGR.DM_PLN_SALES_PLAN  B
                       WHERE  SALES_PLAN_ADJUST_YN  = 'N'
                       AND    A.ITEM_ID             = B.ITEM_ID
                       AND    A.DIVISION_ID         = B.DIVISION_ID
                       AND    A.PROJECT_CODE        = B.PROJECT_CODE
                       AND    A.SCM_SITE_ID         = B.SCM_SITE_ID
                       AND    B.LAST_UPDATED_BY NOT IN ('SYSTEM', 'CUTOFF')
                       AND    B.YYYYMMDD           >= V_NEXT_MON_MINUS7
                       AND    A.DIVISION_ID         = W.DIVISION_ID
                       AND    A.PROJECT_CODE        = W.PROJECT_CODE
                       AND    A.SCM_SITE_ID         = W.SCM_SITE_ID
                       AND    A.ITEM_ID             = W.ITEM_ID
                   )
            ------------------------------------------------------------------------------------------------------------------------
            -- 2020/08/06   hwi1993     [C20200803-000105] MKT FCST 금액 Measure 추가 개발 요청의 건
            ------------------------------------------------------------------------------------------------------------------------
            UNION ALL
            -- KRW 값을 계산
            --SELECT /*+ FULL(W) PARALLEL(W,4) */   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 병렬 읽기 힌트 제거 — W 는 임시 테이블 GT_FSPS_T_MKT_FCST 로 인덱스가 없어 FULL 은 의미가 없고, 세션 전용 임시 테이블의 병렬 읽기는 이득 없이 체크포인트만 요구한다
            SELECT
                   W.DIVISION_ID
                 , W.PROJECT_CODE
                 , W.SCM_SITE_ID
                 , W.ITEM_ID
                 , W.DOM_EXP
                 , W.FCST_TYPE
                 , W.INCOTERMS
                 , CASE WHEN FP.MEASURE = 'KRW' THEN 'MKT_AMT_KRW'
                        WHEN FP.MEASURE = 'LOC' THEN 'MKT_AMT_LOC'
                   END                                                   AS MEASURE
                 , W.PLANT_SITE_ID
                 , W.YYYYMMDD
                 , FP.CURRENCY
                 --,cast( STR( w.QTY * isnull (FP.PRICE , 1) , 20, 5 ) as numeric)
                 -- 2026.10.08 POJ 금액 소수 5자리 반올림(AS-IS 와 같게) (START)
                 -- , CASE WHEN FP.MEASURE = 'KRW' THEN CAST(TO_NUMBER(TO_CHAR(W.QTY * NVL(FP.PRICE, 0), 'FM99999999999999999999.9999999999')) AS NUMBER(30, 10))   -- 2026.10.08 POJ 원본
                        -- WHEN FP.MEASURE = 'LOC' THEN CAST(TO_NUMBER(TO_CHAR(W.QTY * NVL(FP.PRICE, 0), 'FM99999999999999999999.9999999999')) AS NUMBER(30, 10))   -- 2026.10.08 POJ 원본
                 , CASE WHEN FP.MEASURE = 'KRW' THEN CAST(ROUND(W.QTY * NVL(FP.PRICE, 0), 5) AS NUMBER(30, 10))
                        WHEN FP.MEASURE = 'LOC' THEN CAST(ROUND(W.QTY * NVL(FP.PRICE, 0), 5) AS NUMBER(30, 10))
                 -- 2026.10.08 POJ 금액 소수 5자리 반올림(AS-IS 와 같게) (END)
                   END                                                   AS QTY
                 , NULL                                                  AS CREATED_BY
                 , NULL                                                  AS CREATION_DATE
            FROM   SCM_MGR.GT_FSPS_T_MKT_FCST W
            JOIN   SCM_MGR.GT_FSPS_T_PRICE     FP
                ON  (    FP.DIVISION_ID   = W.DIVISION_ID
                    AND  FP.PROJECT_CODE  = W.PROJECT_CODE
                    AND  FP.SCM_SITE_ID   = W.SCM_SITE_ID
                    AND  FP.ITEM_ID       = W.ITEM_ID
                    AND  FP.DOM_EXP       = W.DOM_EXP
                    AND  FP.FCST_TYPE     = W.FCST_TYPE
                    AND  FP.INCOTERMS     = W.INCOTERMS
                    AND  FP.PLANT_SITE_ID = W.PLANT_SITE_ID
                    AND  FP.YYYYMMDD      = (SELECT BASIS_START_DATE FROM SCM_MGR.SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD = W.YYYYMMDD)
                    AND  FP.MEASURE      IN ('KRW', 'LOC')
                    )
            WHERE  W.MEASURE = 'MKT_FCST';
            --COMMIT;
--            DBMS_OUTPUT.PUT_LINE('G--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            -- GTT 통계 수집
            DBMS_STATS.GATHER_TABLE_STATS(OWNNAME => 'SCM_MGR', TABNAME => 'GT_FSPS_SALES_PLAN_TEMP_LOC', ESTIMATE_PERCENT => DBMS_STATS.AUTO_SAMPLE_SIZE, METHOD_OPT => 'FOR ALL COLUMNS SIZE 1', NO_INVALIDATE => FALSE);
            -- 확인용
            -- select * from GT_SYNC_SALES_PLAN_TEMP_LOC;
            -- 테이블의 중복제거
            DELETE FROM SCM_MGR.DM_PLN_SALES_PLAN
            WHERE  EXISTS (
                       SELECT B.DIVISION_ID
                       FROM   SCM_MGR.GT_FSPS_SALES_PLAN_TEMP_LOC B
                       WHERE  1 = 1
                       AND    DM_PLN_SALES_PLAN.DIVISION_ID   = B.DIVISION_ID
                       AND    DM_PLN_SALES_PLAN.PROJECT_CODE  = B.PROJECT_CODE
                       AND    DM_PLN_SALES_PLAN.SCM_SITE_ID   = B.SCM_SITE_ID
                       AND    DM_PLN_SALES_PLAN.ITEM_ID       = B.ITEM_ID
                       AND    DM_PLN_SALES_PLAN.DOM_EXP       = B.DOM_EXP
                       AND    DM_PLN_SALES_PLAN.FCST_TYPE     = B.FCST_TYPE
                       AND    DM_PLN_SALES_PLAN.INCOTERMS     = B.INCOTERMS
                       AND    DM_PLN_SALES_PLAN.MEASURE       = B.MEASURE
                       AND    DM_PLN_SALES_PLAN.PLANT_SITE_ID = B.PLANT_SITE_ID
                       AND    DM_PLN_SALES_PLAN.YYYYMMDD      = B.YYYYMMDD
                   );
--            DBMS_OUTPUT.PUT_LINE('H--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            --20191114 KHSONG SALES_PLAN 테이블 컬럼추가되어 에러발생으로 SELECT조건에 컬럼명을 추가
            --EXECUTE IMMEDIATE 'ALTER SESSION ENABLE PARALLEL DML';
            --INSERT /*+ APPEND PARALLEL(4) */ INTO SCM_MGR.DM_PLN_SALES_PLAN   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 직접경로·병렬 적재 힌트 제거 — 원장 직접경로 적재는 같은 트랜잭션에서 그 테이블을 다시 읽지 못하게 만든다(ORA-12838). AS-IS 원문에 힌트 없음
            INSERT INTO SCM_MGR.DM_PLN_SALES_PLAN
                (DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, CURRENCY, QTY,
                 CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE,
                 ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10)
            --SELECT /*+ FULL(T) PARALLEL(T,4) */   --*[2026-10-01] POJ 원본
            -- [2026-10-01 / POJ] 병렬 읽기 힌트 제거 — T 는 임시 테이블 GT_FSPS_SALES_PLAN_TEMP_LOC 로 인덱스가 없어 FULL 은 의미가 없다
            SELECT
                   DISTINCT
                   DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DOM_EXP, FCST_TYPE, INCOTERMS, MEASURE, PLANT_SITE_ID, YYYYMMDD, CURRENCY, QTY
                 --[E20261013-DMF0003SYNCSYS] 사용자 요청(2026-10-13): 생성자·수정자를 저장한 사용자가 아니라 'SYSTEM' 으로 기록한다.
                 --  수량 메저(MKT_FCST·CUST_FCST·TMM_FCST·RTF·RTF_SYS_RP) = 생성자·생성 시각은 원장 값 그대로, 수정자만 'SYSTEM'.
                 --  금액 메저(SalesAmt_KRW/LOC/USD·MKT_AMT_KRW/LOC) = 생성자·수정자 모두 'SYSTEM', 생성 시각 = 저장 시각.
                 --  수정 시각 = 전 메저 저장 시각. 메저 종류로 직접 구분한다 (원장 생성자가 빈 수량 행에 'SYSTEM' 이 들어가지 않게).
                 --  종전에는 82 를 한 품목만 저장해도 사업부 전체 행이 그 사용자가 수정한 것으로 남았다 (AS-IS 동일 → 의도적 변경).
--                 , NVL(CREATED_BY, V_CREATED_BY), NVL(CREATION_DATE, SYSDATE)
--                 , V_CREATED_BY, SYSDATE AS LAST_UPDATE_DATE
                 , CASE WHEN MEASURE IN ('MKT_FCST', 'CUST_FCST', 'TMM_FCST', 'RTF', 'RTF_SYS_RP') THEN CREATED_BY ELSE 'SYSTEM' END, NVL(CREATION_DATE, SYSDATE)
                 , 'SYSTEM', SYSDATE AS LAST_UPDATE_DATE
                 , NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
            FROM   SCM_MGR.GT_FSPS_SALES_PLAN_TEMP_LOC T;
            N_LOG_COUNT := SQL%ROWCOUNT;
            T_LOG_COUNT := T_LOG_COUNT + N_LOG_COUNT;
            --COMMIT;
--            DBMS_OUTPUT.PUT_LINE('I--' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
            --EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL DML';
        END IF;
        /*----------------------------- MULTI & SINGLE ROW END ---------------------------------------------------------------*/
    END LOOP;
    /*---------------------------------------------------------------*/
    -- IF @@TRANCOUNT > 0
    IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
        COMMIT;
    END IF;
    -- 종료 LOG
    IF V_LOG_MESSAGE IS NULL THEN
        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := 'P_DIVISION_ID : ' || P_DIVISION_ID || ' / ' || 'V_CREATED_BY : ' || NVL(V_CREATED_BY, 'NULL');
        D_EVENT_DATE  := SYSDATE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, T_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE); END;
    END IF;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(T_LOG_COUNT) AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        --EXECUTE IMMEDIATE 'ALTER SESSION DISABLE PARALLEL DML';
        -- ERROR LOG VALUE SAVE
        V_LOG_TYPE    := 'ERROR';
        V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
        V_DESCRIPTION := 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        D_EVENT_DATE  := SYSDATE;
        V_PROC_INPUT :=
            JSON_OBJECT(
                'P_DIVISION_ID' VALUE P_DIVISION_ID,
                'P_CREATED_BY'  VALUE P_CREATED_BY
            );
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE); END;
        RAISE_APPLICATION_ERROR(-20001,
          '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
          ' / SQLERRM=' || V_SQL_ERRMSG ||
          ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
          ' / PARAMS=' || V_PROC_INPUT
        );
END P_DMF0003_MKT_FCST_SALES_PLAN_SYNC;