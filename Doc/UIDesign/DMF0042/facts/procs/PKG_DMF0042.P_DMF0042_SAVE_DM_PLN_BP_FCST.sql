PROCEDURE P_DMF0042_SAVE_DM_PLN_BP_FCST
    (
        P_ACTIVE_FLAG   VARCHAR2
      , P_DIVISION_ID   VARCHAR2
      , P_PROJECT_CODE  VARCHAR2
      , P_PROJECT_NAME  VARCHAR2
      , P_SCM_SITE_ID   VARCHAR2
      , P_PLANT_SITE_ID VARCHAR2
      , P_ITEM_ID       VARCHAR2
        --, p_DOM_EXP         VARCHAR2
      , P_FCST_TYPE VARCHAR2
      , P_INCOTERMS VARCHAR2 -- PJ20200138 Incoterms 삭제
        -- -----------------------------------------------------------------------------------------------
        -- PJ20200138 item_use, unit_energy 추가 (START)
      , P_ITEM_USE    VARCHAR2
      , P_UNIT_ENERGY VARCHAR2
        -- PJ20200138 item_use, unit_energy 추가 (END)
        -- -----------------------------------------------------------------------------------------------
      , P_MEASURE  VARCHAR2
      , P_YYYYMM   VARCHAR2
      , P_QTY      VARCHAR2
      , P_CURRENCY VARCHAR2
        -- -----------------------------------------------------------------------------------------------
        -- 20190830 파라미터추가 (START)
      , P_DEPT_ID        VARCHAR2
      , P_END_CUSTOMER   VARCHAR2
      , P_BIZ_TYPE       VARCHAR2
      , P_CELL_PROD_SITE VARCHAR2
        --, p_CELL_PER_PACK            VARCHAR2
        --, p_CELL_PER_MODULE          VARCHAR2
        --, p_MODULE_PER_PACK          VARCHAR2
        -- 20190830 파라미터추가 (END)
        -- -----------------------------------------------------------------------------------------------
      , P_CREATED_BY      VARCHAR2
      , P_LAST_UPDATED_BY VARCHAR2
      , O_RESULT_CURSOR   OUT SYS_REFCURSOR
    )
    /*===============================================================================================================================
        * Program ID   : DMF0042_SAVE_DM_PLN_BP_FCST
        * Description  : Business Plan ('DM_PLN_BP_FCST' TABLE INSERT/UPDATE/DELETE)
        * Program History
        *===============================================================================================================================
        *   Date       In Charge      Description
        *===============================================================================================================================
        * 2019-04-11 KHSONG      Initial Release PJ20189106 전지본부 GSCM(DM) 고도화 프로젝트
        * 2019-04-26         DM_PLN_BP_FCST 테이블에 SalesAmt_KRW, SalesAmt_LOC, SalesAmt_USD 값을 계산하여 INSERT INTO 처리
        * 2019-08-30 JSYOUN      81, 82 사업부에 따른 변경
        * 2019-09-16 KHSONG      ADDED COLUMN
        * 2020-01-06 KHSONG      수정
        * 2020-04-08 P.C.I     PJ20200138 전지 공급 대응력 향상을 위한 RTF 적확도 개선 - Incoterms 삭제, item_use, unit_energy 추가
        * 2020-06-10 hwi1993     대량데이터 저장시 오류 수정 ( 대량관련 오류는 없고, loc 메저가 저장되지 않는 현상 수정함 )
        * 2020-07-31 hwi1993     NUMBER CONVERT 오류 수정
        * 2020-09-04 hwi1993     [c20200722-000060] biz plan active YN
        * 2021-07-23 hwi1993     incoterms 추가 등 ( 중장기계획 과제 관련 )
        * 2021-08-06 hwi1993     MKT FCST 메저 추가
        * 2022-06-21 rosia27     [C20220609-000168]GSCM Business Plan 신규 키컬럼 추가 및 체크박스 옵션 추가 요청의 건
        * 2024-08-01 JSSBAE      [E20240731-000845]_[공급 SCM PI팀] Business Plan 저장 관련 소스 수정 요청
        * 2025-07-15 JSSBAE      [E20250522-001188]_ Business Plan UI 데이터 저장 시 Trim 처리
        * 2026/03/15 김준규        [PJ20264226] NextSCM Pilot 설계 및 개발
        ===============================================================================================================================*/
     AS

        N_ACTIVE_FLAG     VARCHAR2(4000 CHAR);
        V_ACTIVE_FLAG     VARCHAR2(4000 CHAR);
        V_DIVISION_ID     VARCHAR2(4000 CHAR);
        V_PROJECT_CODE    VARCHAR2(4000 CHAR);
        V_PROJECT_NAME    VARCHAR2(4000 CHAR);
        V_SCM_SITE_ID     VARCHAR2(4000 CHAR);
        V_PLANT_SITE_ID   VARCHAR2(4000 CHAR);
        V_ITEM_ID         VARCHAR2(4000 CHAR);
        V_FCST_TYPE       VARCHAR2(4000 CHAR);
        V_INCOTERMS       VARCHAR2(4000 CHAR);
        V_ITEM_USE        VARCHAR2(4000 CHAR);
        V_UNIT_ENERGY     VARCHAR2(4000 CHAR);
        V_MEASURE         VARCHAR2(4000 CHAR);
        V_YYYYMM          VARCHAR2(4000 CHAR);
        V_CURRENCY        VARCHAR2(4000 CHAR);
        V_QTY             VARCHAR2(4000 CHAR);
        V_DEPT_ID         VARCHAR2(4000 CHAR);
        V_END_CUSTOMER    VARCHAR2(4000 CHAR);
        V_BIZ_TYPE        VARCHAR2(4000 CHAR);
        V_CELL_PROD_SITE  VARCHAR2(4000 CHAR);
        V_CREATED_BY      VARCHAR2(4000 CHAR);
        V_LAST_UPDATED_BY VARCHAR2(4000 CHAR);
        --
        /* 원본 : NP_ACTIVE_FLAG ~ VP_LAST_UPDATED_BY 22개가 VARCHAR2(4000 CHAR) */
        /* 400 줄 저장에서 VP_SCM_SITE_ID 가 4,400 자가 되어 여기서 실패했다 */
        NP_ACTIVE_FLAG     VARCHAR2(32767);
        VP_ACTIVE_FLAG     VARCHAR2(32767);
        VP_DIVISION_ID     VARCHAR2(32767);
        VP_PROJECT_CODE    VARCHAR2(32767);
        VP_PROJECT_NAME    VARCHAR2(32767);
        VP_SCM_SITE_ID     VARCHAR2(32767);
        VP_PLANT_SITE_ID   VARCHAR2(32767);
        VP_ITEM_ID         VARCHAR2(32767);
        VP_FCST_TYPE       VARCHAR2(32767);
        VP_INCOTERMS       VARCHAR2(32767);
        VP_ITEM_USE        VARCHAR2(32767);
        VP_UNIT_ENERGY     VARCHAR2(32767);
        VP_MEASURE         VARCHAR2(32767);
        VP_YYYYMM          VARCHAR2(32767);
        VP_CURRENCY        VARCHAR2(32767);
        VP_QTY             VARCHAR2(32767);
        VP_DEPT_ID         VARCHAR2(32767);
        VP_END_CUSTOMER    VARCHAR2(32767);
        VP_BIZ_TYPE        VARCHAR2(32767);
        VP_CELL_PROD_SITE  VARCHAR2(32767);
        VP_CREATED_BY      VARCHAR2(32767);
        VP_LAST_UPDATED_BY VARCHAR2(32767);
        --
        V_PROGRAM_NAME          VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
        V_LOG_TYPE              VARCHAR2(30 CHAR);
        N_LOG_COUNT             INTEGER := 0;
        V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
        V_DESCRIPTION           VARCHAR2(500 CHAR);
        D_EVENT_DATE            DATE;
        N_DEL_COUNT             INTEGER := 0;
        N_INSERT_COUNT          INTEGER := 0;
        N_HISTORY_SEQ           INTEGER;
        V_INDEX_INCOTERMS       INTEGER;
        V_INDEX_INCOTERMS_LOCAL INTEGER; -- PJ20200138 Incoterms 삭제
        V_INDEX_ACTIVE_FLAG     INTEGER;
        V_INDEX_DIVISION_ID     INTEGER;
        V_INDEX_PROJECT_CODE    INTEGER;
        V_INDEX_PROJECT_NAME    INTEGER;
        V_INDEX_SCM_SITE_ID     INTEGER;
        V_INDEX_PLANT_SITE_ID   INTEGER;
        V_INDEX_ITEM_ID         INTEGER;
        V_INDEX_FCST_TYPE       INTEGER;
        V_INDEX_ITEM_USE        INTEGER;
        V_INDEX_UNIT_ENERGY     INTEGER;
        V_INDEX_MEASURE         INTEGER;
        V_INDEX_YYYYMM          INTEGER;
        V_INDEX_CURRENCY        INTEGER;
        V_INDEX_QTY             INTEGER;
        V_INDEX_DEPT_ID         INTEGER;
        V_INDEX_END_CUSTOMER    INTEGER;
        V_INDEX_BIZ_TYPE        INTEGER;
        V_INDEX_CELL_PROD_SITE  INTEGER;
        V_INDEX_CREATED_BY      INTEGER;
        V_INDEX_LAST_UPDATED_BY INTEGER;
        V_CNT_1                 INTEGER := 0;
        V_CNT_2                 INTEGER := 0;
        V_CNT_3                 INTEGER := 0;
        V_CNT_4                 INTEGER := 0;
        V_CNT_5                 INTEGER := 0;
        V_CNT_6                 INTEGER := 0;
        /* 원본 : V_IN_PARA_DATA VARCHAR2(4000); */
        V_IN_PARA_DATA          VARCHAR2(32767);
        V_CNT_DIV81             INTEGER := 0;
        -- 선언부에 추가
        V_RC1_SUB SYS_REFCURSOR;
        V_RC2_SUB SYS_REFCURSOR;
        V_RESULT_CURSOR_SUB SYS_REFCURSOR;
        V_DUMMY        VARCHAR2(4000 CHAR) := NULL;
    BEGIN
        --[E20260806-DS2] GT/GTT 사용 SP 표준 — 클라우드 optimizer_dynamic_sampling=0 방어 (2026-08-06 사용자 지시)
        EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';

        /* 원본 : JSON_OBJECT('p_active_flag' VALUE P_ACTIVE_FLAG, ... ) 파라미터 원문을 그대로 담았다 */
        /* 100 줄 저장에서 4000 자를 넘어 이 자리에서 ORA-06502 로 죽었다 */
        /* 로그 테이블은 앞 2000 자만 보관한다(PR_SCM_SYS_LOG_BATCH c_in_para_len) */
        V_IN_PARA_DATA := JSON_OBJECT('row_count' VALUE TO_CHAR(REGEXP_COUNT(NVL(P_DIVISION_ID, ' '), '\^') + 1)
                                     ,'p_active_flag' VALUE SUBSTR(P_ACTIVE_FLAG, 1, 100)
                                     ,'p_DIVISION_ID' VALUE SUBSTR(P_DIVISION_ID, 1, 100)
                                     ,'p_PROJECT_CODE' VALUE SUBSTR(P_PROJECT_CODE, 1, 100)
                                     ,'p_PROJECT_NAME' VALUE SUBSTR(P_PROJECT_NAME, 1, 100)
                                     ,'p_SCM_SITE_ID' VALUE SUBSTR(P_SCM_SITE_ID, 1, 100)
                                     ,'p_PLANT_SITE_ID' VALUE SUBSTR(P_PLANT_SITE_ID, 1, 100)
                                     ,'p_ITEM_ID' VALUE SUBSTR(P_ITEM_ID, 1, 100)
                                     ,'p_DOM_EXP' VALUE NULL
                                     ,'p_FCST_TYPE' VALUE SUBSTR(P_FCST_TYPE, 1, 100)
                                     ,'p_INCOTERMS' VALUE SUBSTR(P_INCOTERMS, 1, 100)
                                     ,'p_ITEM_USE' VALUE SUBSTR(P_ITEM_USE, 1, 100)
                                     ,'p_UNIT_ENERGY' VALUE SUBSTR(P_UNIT_ENERGY, 1, 100)
                                     ,'p_MEASURE' VALUE SUBSTR(P_MEASURE, 1, 100)
                                     ,'p_YYYYMM' VALUE SUBSTR(P_YYYYMM, 1, 100)
                                     ,'p_QTY' VALUE SUBSTR(P_QTY, 1, 100)
                                     ,'p_CURRENCY' VALUE SUBSTR(P_CURRENCY, 1, 100)
                                     ,'p_DEPT_ID' VALUE SUBSTR(P_DEPT_ID, 1, 100)
                                     ,'p_END_CUSTOMER' VALUE SUBSTR(P_END_CUSTOMER, 1, 100)
                                     ,'p_BIZ_TYPE' VALUE SUBSTR(P_BIZ_TYPE, 1, 100)
                                     ,'p_CELL_PROD_SITE' VALUE SUBSTR(P_CELL_PROD_SITE, 1, 100)
                                     ,'p_CREATED_BY' VALUE SUBSTR(P_CREATED_BY, 1, 100)
                                     ,'p_LAST_UPDATED_BY' VALUE SUBSTR(P_LAST_UPDATED_BY, 1, 100)
                                      RETURNING VARCHAR2(32767));

        --======================================================
        -- 스플릿관련 변수
        --======================================================
        -- -----------------------------------------------------------------------------------------------
        -- PJ20200138 item_use, unit_energy 추가 (START)
        -- -----------------------------------------------------------------------------------------------
        -- 20190830 변수 추가 (START)
        --    v_CELL_PER_MODULE VARCHAR2(4000 CHAR);
        --    v_MODULE_PER_PACK VARCHAR2(4000 CHAR);
        -- 20190830 변수 추가 (END)
        -- -----------------------------------------------------------------------------------------------
        -- LOG 용 변수 설정
        --======================================================
        -- SEQUENCE
        --======================================================
        -- 마지막 데이터 처리를 위한 구분자 추가
        --======================================================
        NP_ACTIVE_FLAG   := RTRIM(P_ACTIVE_FLAG) || '^';
        VP_DIVISION_ID   := RTRIM(P_DIVISION_ID) || '^';
        VP_PROJECT_CODE  := RTRIM(P_PROJECT_CODE) || '^';
        VP_PROJECT_NAME  := RTRIM(P_PROJECT_NAME) || '^';
        VP_SCM_SITE_ID   := RTRIM(P_SCM_SITE_ID) || '^';
        VP_PLANT_SITE_ID := RTRIM(P_PLANT_SITE_ID) || '^';
        VP_ITEM_ID       := RTRIM(P_ITEM_ID) || '^';
        --p_DOM_EXP := RTRIM(p_DOM_EXP         ) || '^';
        VP_FCST_TYPE := RTRIM(P_FCST_TYPE) || '^';
        VP_INCOTERMS := RTRIM(P_INCOTERMS) || '^'; -- PJ20200138 Incoterms 삭제
        -- -----------------------------------------------------------------------------------------------
        -- PJ20200138 item_use, unit_energy 추가 (START)
        VP_ITEM_USE    := RTRIM(P_ITEM_USE) || '^';
        VP_UNIT_ENERGY := RTRIM(P_UNIT_ENERGY) || '^';
        -- PJ20200138 item_use, unit_energy 추가 (END)
        -- -----------------------------------------------------------------------------------------------
        VP_MEASURE  := RTRIM(P_MEASURE) || '^';
        VP_YYYYMM   := RTRIM(P_YYYYMM) || '^';
        VP_CURRENCY := RTRIM(P_CURRENCY) || '^';
        VP_QTY      := RTRIM(P_QTY) || '^';
        -- -----------------------------------------------------------------------------------------------
        -- 20190830 변수 추가 (START)
        VP_DEPT_ID        := RTRIM(P_DEPT_ID) || '^';
        VP_END_CUSTOMER   := RTRIM(P_END_CUSTOMER) || '^';
        VP_BIZ_TYPE       := RTRIM(P_BIZ_TYPE) || '^';
        VP_CELL_PROD_SITE := RTRIM(P_CELL_PROD_SITE) || '^';
        --p_CELL_PER_PACK := RTRIM(p_CELL_PER_PACK   ) || '^';
        --p_CELL_PER_MODULE := RTRIM(p_CELL_PER_MODULE ) || '^';
        --p_MODULE_PER_PACK := RTRIM(p_MODULE_PER_PACK ) || '^';
        -- 20190830 변수 추가 (END)
        -- -----------------------------------------------------------------------------------------------
        VP_CREATED_BY      := RTRIM(P_CREATED_BY) || '^';
        VP_LAST_UPDATED_BY := RTRIM(P_LAST_UPDATED_BY) || '^';

        --======================================================
        -- TEMP TABLE DROP
        --======================================================
        -- -----------------------------------------------------------------------------------------------
        -- [E20250522-001188]_속도 개선을 위해 해당 테이블의 원테이블로 조회하여 TEMP로 사용함 (START)
        -- [E20250522-001188]_속도 개선을 위해 해당 테이블의 원테이블로 조회하여 TEMP로 사용함 (END)
        -- -----------------------------------------------------------------------------------------------
        --======================================================
        -- TEMP TABLE CREATE
        --======================================================
        DELETE FROM GT_SDPB2_BP_FCST_4;
        DELETE FROM GT_SDPB2_DM_PLN_BP_FCST_X_4;
        DELETE FROM GT_SDPB_DM_MST_ITEM_SINGLE_ORI;
        DELETE FROM GT_SDPB_DM_MST_ITEM_SINGLE_A_V;
        DELETE FROM GT_SDPB_DM_MST_ITEM_SINGLE_B_V;
        DELETE FROM GT_SDPB_DM_MST_ITEM_SINGLE_V;

        --======================================================
        -- 시작 LOG  (START)
        --======================================================
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := NULL;
        D_EVENT_DATE  := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, P_IN_PARA_DATA => V_IN_PARA_DATA);
        V_LOG_MESSAGE := NULL; /*-- <- 변수 재사용을 위하여 초기화해야함 --*/
        --======================================================
        -- 시작 LOG  (END)
        --======================================================
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A001-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));

        /* 원본 : 이 검사가 없어 값을 담다가 ORA-06502 로 끝났다 */
        IF GREATEST(NVL(LENGTH(P_ACTIVE_FLAG), 0), NVL(LENGTH(P_DIVISION_ID), 0)
                   ,NVL(LENGTH(P_PROJECT_CODE), 0), NVL(LENGTH(P_PROJECT_NAME), 0)
                   ,NVL(LENGTH(P_SCM_SITE_ID), 0), NVL(LENGTH(P_PLANT_SITE_ID), 0)
                   ,NVL(LENGTH(P_ITEM_ID), 0), NVL(LENGTH(P_FCST_TYPE), 0)
                   ,NVL(LENGTH(P_INCOTERMS), 0), NVL(LENGTH(P_ITEM_USE), 0)
                   ,NVL(LENGTH(P_UNIT_ENERGY), 0), NVL(LENGTH(P_MEASURE), 0)
                   ,NVL(LENGTH(P_YYYYMM), 0), NVL(LENGTH(P_QTY), 0)
                   ,NVL(LENGTH(P_CURRENCY), 0), NVL(LENGTH(P_DEPT_ID), 0)
                   ,NVL(LENGTH(P_END_CUSTOMER), 0), NVL(LENGTH(P_BIZ_TYPE), 0)
                   ,NVL(LENGTH(P_CELL_PROD_SITE), 0), NVL(LENGTH(P_CREATED_BY), 0)
                   ,NVL(LENGTH(P_LAST_UPDATED_BY), 0)) > 32766 THEN
            V_LOG_TYPE    := 'INVALID';
            V_LOG_MESSAGE := '한 번에 저장할 수 있는 양을 넘었습니다. 줄 수를 나누어 저장해 주십시오.';
            D_EVENT_DATE  := SYSTIMESTAMP;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, P_IN_PARA_DATA => V_IN_PARA_DATA);
            OPEN O_RESULT_CURSOR FOR
            SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_LOG_MESSAGE AS EVENT FROM DUAL;
            GOTO END_PROC;
        END IF;

        --======================================================
        -- 트랜잭션 (START)
        --======================================================
        -- -----------------------------------------------------------------------------------------
        -- BEGIN TRY (Oracle: EXCEPTION 블록으로 대체)
        -- -----------------------------------------------------------------------------------------
        WHILE LENGTH(VP_DIVISION_ID) > 0 LOOP
            -- 상단으로 이동 v_index_INCOTERMS_local       INTEGER;  -- PJ20200138 Incoterms 삭제

            -- -----------------------------------------------------------------------------------------------
            -- PJ20200138 item_use, unit_energy 추가 (START)
            -- -----------------------------------------------------------------------------------------------
            -- 20190830 추가 (START)
            --    v_index_CELL_PER_MODULE INTEGER;
            --    v_index_MODULE_PER_PACK INTEGER;
            -- 20190830 추가 (END)
            -- -----------------------------------------------------------------------------------------------
            V_INDEX_ACTIVE_FLAG   := INSTR(NP_ACTIVE_FLAG, '^');
            V_INDEX_DIVISION_ID   := INSTR(VP_DIVISION_ID, '^');
            V_INDEX_PROJECT_CODE  := INSTR(VP_PROJECT_CODE, '^');
            V_INDEX_PROJECT_NAME  := INSTR(VP_PROJECT_NAME, '^');
            V_INDEX_SCM_SITE_ID   := INSTR(VP_SCM_SITE_ID, '^');
            V_INDEX_PLANT_SITE_ID := INSTR(VP_PLANT_SITE_ID, '^');
            V_INDEX_ITEM_ID       := INSTR(VP_ITEM_ID, '^');
            --v_index_DOM_EXP := INSTR(vp_DOM_EXP, '^')
            V_INDEX_FCST_TYPE       := INSTR(VP_FCST_TYPE, '^');
            V_INDEX_INCOTERMS_LOCAL := INSTR(VP_INCOTERMS, '^'); -- PJ20200138 Incoterms 삭제
            -- -----------------------------------------------------------------------------------------------
            -- PJ20200138 item_use, unit_energy 추가 (START)
            V_INDEX_ITEM_USE    := INSTR(VP_ITEM_USE, '^');
            V_INDEX_UNIT_ENERGY := INSTR(VP_UNIT_ENERGY, '^');
            -- PJ20200138 item_use, unit_energy 추가 (END)
            -- -----------------------------------------------------------------------------------------------
            V_INDEX_MEASURE  := INSTR(VP_MEASURE, '^');
            V_INDEX_YYYYMM   := INSTR(VP_YYYYMM, '^');
            V_INDEX_CURRENCY := INSTR(VP_CURRENCY, '^');
            V_INDEX_QTY      := INSTR(VP_QTY, '^');
            -- -----------------------------------------------------------------------------------------------
            -- 20190830 추가 (START)
            V_INDEX_DEPT_ID        := INSTR(VP_DEPT_ID, '^');
            V_INDEX_END_CUSTOMER   := INSTR(VP_END_CUSTOMER, '^');
            V_INDEX_BIZ_TYPE       := INSTR(VP_BIZ_TYPE, '^');
            V_INDEX_CELL_PROD_SITE := INSTR(VP_CELL_PROD_SITE, '^');
            --v_index_CELL_PER_PACK := INSTR(vp_CELL_PER_PACK, '^');
            --v_index_CELL_PER_MODULE := INSTR(vp_CELL_PER_MODULE, '^');
            --v_index_MODULE_PER_PACK := INSTR(vp_MODULE_PER_PACK, '^');
            -- 20190830 추가 (END)
            -- -----------------------------------------------------------------------------------------------
            V_INDEX_CREATED_BY      := INSTR(VP_CREATED_BY, '^');
            V_INDEX_LAST_UPDATED_BY := INSTR(VP_LAST_UPDATED_BY, '^');
            V_INDEX_INCOTERMS       := V_INDEX_INCOTERMS_LOCAL;

            IF V_INDEX_DIVISION_ID > 0 THEN
                -- 추출: vp_XXX에서 '^' 앞 값 → v_XXX
                V_ACTIVE_FLAG  := SUBSTR(NP_ACTIVE_FLAG, 1, V_INDEX_ACTIVE_FLAG - 1);
                NP_ACTIVE_FLAG := SUBSTR(NP_ACTIVE_FLAG, V_INDEX_ACTIVE_FLAG + 1);

                V_DIVISION_ID  := SUBSTR(VP_DIVISION_ID, 1, V_INDEX_DIVISION_ID - 1);
                VP_DIVISION_ID := SUBSTR(VP_DIVISION_ID, V_INDEX_DIVISION_ID + 1);

                V_PROJECT_CODE  := SUBSTR(VP_PROJECT_CODE, 1, V_INDEX_PROJECT_CODE - 1);
                VP_PROJECT_CODE := SUBSTR(VP_PROJECT_CODE, V_INDEX_PROJECT_CODE + 1);

                V_PROJECT_NAME  := SUBSTR(VP_PROJECT_NAME, 1, V_INDEX_PROJECT_NAME - 1);
                VP_PROJECT_NAME := SUBSTR(VP_PROJECT_NAME, V_INDEX_PROJECT_NAME + 1);

                V_SCM_SITE_ID  := SUBSTR(VP_SCM_SITE_ID, 1, V_INDEX_SCM_SITE_ID - 1);
                VP_SCM_SITE_ID := SUBSTR(VP_SCM_SITE_ID, V_INDEX_SCM_SITE_ID + 1);

                V_PLANT_SITE_ID  := SUBSTR(VP_PLANT_SITE_ID, 1, V_INDEX_PLANT_SITE_ID - 1);
                VP_PLANT_SITE_ID := SUBSTR(VP_PLANT_SITE_ID, V_INDEX_PLANT_SITE_ID + 1);

                V_ITEM_ID  := SUBSTR(VP_ITEM_ID, 1, V_INDEX_ITEM_ID - 1);
                VP_ITEM_ID := SUBSTR(VP_ITEM_ID, V_INDEX_ITEM_ID + 1);

                --v_DOM_EXP := SUBSTR(vp_DOM_EXP, 1, v_index_DOM_EXP - 1);
                --p_DOM_EXP := SUBSTR(vp_DOM_EXP , LENGTH(v_DOM_EXP  || '^') + 1, LENGTH(p_DOM_EXP ))
                --vp_DOM_EXP := SUBSTR(vp_DOM_EXP, v_index_DOM_EXP + 1);

                V_FCST_TYPE  := SUBSTR(VP_FCST_TYPE, 1, V_INDEX_FCST_TYPE - 1);
                VP_FCST_TYPE := SUBSTR(VP_FCST_TYPE, V_INDEX_FCST_TYPE + 1);

                V_INCOTERMS  := SUBSTR(VP_INCOTERMS, 1, V_INDEX_INCOTERMS - 1); -- [PJ20200138] Incoterms 삭제
                VP_INCOTERMS := SUBSTR(VP_INCOTERMS, V_INDEX_INCOTERMS + 1);
                -- -----------------------------------------------------------------------------------------------
                -- [PJ20200138] item_use, unit_energy 추가 (START)
                V_ITEM_USE  := SUBSTR(VP_ITEM_USE, 1, V_INDEX_ITEM_USE - 1);
                VP_ITEM_USE := SUBSTR(VP_ITEM_USE, V_INDEX_ITEM_USE + 1);

                V_UNIT_ENERGY  := SUBSTR(VP_UNIT_ENERGY, 1, V_INDEX_UNIT_ENERGY - 1);
                VP_UNIT_ENERGY := SUBSTR(VP_UNIT_ENERGY, V_INDEX_UNIT_ENERGY + 1);
                -- [PJ20200138] item_use, unit_energy 추가 (END)
                -- -----------------------------------------------------------------------------------------------
                V_MEASURE  := SUBSTR(VP_MEASURE, 1, V_INDEX_MEASURE - 1);
                VP_MEASURE := SUBSTR(VP_MEASURE, V_INDEX_MEASURE + 1);

                V_YYYYMM  := SUBSTR(VP_YYYYMM, 1, V_INDEX_YYYYMM - 1);
                VP_YYYYMM := SUBSTR(VP_YYYYMM, V_INDEX_YYYYMM + 1);

                V_CURRENCY  := SUBSTR(VP_CURRENCY, 1, V_INDEX_CURRENCY - 1);
                VP_CURRENCY := SUBSTR(VP_CURRENCY, V_INDEX_CURRENCY + 1);
                -- -----------------------------------------------------------------------------------------------
                -- 20180319 skh added (START)
                IF VP_CURRENCY IS NULL THEN
                    VP_CURRENCY := NULL;
                END IF;
                -- 20180319 skh added (END)
                -- -----------------------------------------------------------------------------------------------
                V_QTY  := SUBSTR(VP_QTY, 1, V_INDEX_QTY - 1);
                VP_QTY := SUBSTR(VP_QTY, V_INDEX_QTY + 1);
                -- -----------------------------------------------------------------------------------------------
                -- 20190830 추가 (START)
                V_DEPT_ID  := SUBSTR(VP_DEPT_ID, 1, V_INDEX_DEPT_ID - 1);
                VP_DEPT_ID := SUBSTR(VP_DEPT_ID, V_INDEX_DEPT_ID + 1);

                V_END_CUSTOMER  := SUBSTR(VP_END_CUSTOMER, 1, V_INDEX_END_CUSTOMER - 1);
                VP_END_CUSTOMER := SUBSTR(VP_END_CUSTOMER, V_INDEX_END_CUSTOMER + 1);

                V_BIZ_TYPE  := SUBSTR(VP_BIZ_TYPE, 1, V_INDEX_BIZ_TYPE - 1);
                VP_BIZ_TYPE := SUBSTR(VP_BIZ_TYPE, V_INDEX_BIZ_TYPE + 1);

                V_CELL_PROD_SITE  := SUBSTR(VP_CELL_PROD_SITE, 1, V_INDEX_CELL_PROD_SITE - 1);
                VP_CELL_PROD_SITE := SUBSTR(VP_CELL_PROD_SITE, V_INDEX_CELL_PROD_SITE + 1);
                -- -----------------------------------------------------------------------------------------------
                --[E20240731-000845]_[공급 SCM PI팀] Business Plan 저장 관련 소스 수정 요청 (START)
                -- 화면에서 코드를 넘기는 것으로 변경했으므로, 더이상 필요없는 작업이므로 주석처리해서 막음
                /*
                -- 룩업 Code 로 바꿔준다.
                SELECT NVL(SEGMENT1, NULL)
                INTO v_CELL_PROD_SITE
                FROM SCM_ADM_LOOKUP_MASTER_DETAIL
                WHERE lookup_type = 'dm_cell_prod_site'
                  AND ATTRIBUTE1 = v_CELL_PROD_SITE;
                */
                --[E20240731-000845]_[공급 SCM PI팀] Business Plan 저장 관련 소스 수정 요청 (END)
                -- -----------------------------------------------------------------------------------------------
                /*v_CELL_PER_PACK := SUBSTR(vp_CELL_PER , 0, v_index_CELL_PER_PACK )
                p_CELL_PER_PACK := SUBSTR(vp_CELL_PER_PACK , LENGTH(v_CELL_PER_PACK  || '^') + 1, LENGTH(p_CELL_PER_PACK ));

                v_CELL_PER_MODULE := SUBSTR(vp_CELL_PER_MODULE , 0, v_index_CELL_PER_MODULE );
                p_CELL_PER_MODULE := SUBSTR(vp_CELL_PER_MODULE , LENGTH(v_CELL_PER_MODULE  || '^') + 1, LENGTH(p_CELL_PER_MODULE ));

                v_MODULE_PER_PACK := SUBSTR(vp_MODULE_PER_PACK , 0, v_index_MODULE_PER_PACK );
                p_MODULE_PER_PACK := SUBSTR(vp_MODULE_PER_PACK , LENGTH(v_MODULE_PER_PACK  || '^') + 1, LENGTH(p_MODULE_PER_PACK ))*/
                -- 20190830 추가 (END)
                -- -----------------------------------------------------------------------------------------------
                V_CREATED_BY  := SUBSTR(VP_CREATED_BY, 1, V_INDEX_CREATED_BY - 1);
                VP_CREATED_BY := SUBSTR(VP_CREATED_BY, V_INDEX_CREATED_BY + 1);

                V_LAST_UPDATED_BY  := SUBSTR(VP_LAST_UPDATED_BY, 1, V_INDEX_LAST_UPDATED_BY - 1);
                VP_LAST_UPDATED_BY := SUBSTR(VP_LAST_UPDATED_BY, V_INDEX_LAST_UPDATED_BY + 1);

                -- -----------------------------------------------------------------------------------------------
                -- [E20250522-001188]_Business Plan UI 데이터 저장 시 Trim 처리 (START)
                -- ITEM의 경우 중간의 공백이 없으므로 RTRM, LTRM으로 지워지지 않는 건들이 있고, 특수 문자가 안지워지는 건도 있어서 어떻게든 지우겠다는 의지
                V_ACTIVE_FLAG   := RTRIM(LTRIM(V_ACTIVE_FLAG));
                V_DIVISION_ID   := RTRIM(LTRIM(V_DIVISION_ID));
                V_PROJECT_CODE  := RTRIM(LTRIM(V_PROJECT_CODE));
                V_PROJECT_NAME  := RTRIM(LTRIM(V_PROJECT_NAME));
                V_SCM_SITE_ID   := RTRIM(LTRIM(V_SCM_SITE_ID));
                V_PLANT_SITE_ID := RTRIM(LTRIM(V_PLANT_SITE_ID));
                --CHAR(13): Carriage return / CHAR(10): Line feed / CHAR(9): TAB
                V_ITEM_ID         := REPLACE(REPLACE(REPLACE(REPLACE(RTRIM(LTRIM(V_ITEM_ID)), CHR(13), ''), CHR(10), ''), CHR(9), ''), ' ', '');
                V_FCST_TYPE       := RTRIM(LTRIM(V_FCST_TYPE));
                V_INCOTERMS       := RTRIM(LTRIM(V_INCOTERMS));
                V_ITEM_USE        := RTRIM(LTRIM(V_ITEM_USE));
                V_UNIT_ENERGY     := RTRIM(LTRIM(V_UNIT_ENERGY));
                V_MEASURE         := RTRIM(LTRIM(V_MEASURE));
                V_YYYYMM          := RTRIM(LTRIM(V_YYYYMM));
                V_CURRENCY        := RTRIM(LTRIM(V_CURRENCY));
                V_QTY             := RTRIM(LTRIM(V_QTY));
                V_DEPT_ID         := RTRIM(LTRIM(V_DEPT_ID));
                V_END_CUSTOMER    := RTRIM(LTRIM(V_END_CUSTOMER));
                V_BIZ_TYPE        := RTRIM(LTRIM(V_BIZ_TYPE));
                V_CELL_PROD_SITE  := RTRIM(LTRIM(V_CELL_PROD_SITE));
                V_CREATED_BY      := RTRIM(LTRIM(V_CREATED_BY));
                V_LAST_UPDATED_BY := RTRIM(LTRIM(V_LAST_UPDATED_BY));
                -- [E20250522-001188]_Business Plan UI 데이터 저장 시 Trim 처리 (END)
                -- -----------------------------------------------------------------------------------------------
                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_BP_FCST_4
                    (ACTIVE_FLAG
                    , DIVISION_ID
                    , PROJECT_CODE
                    , PROJECT_NAME
                    , SCM_SITE_ID
                    , PLANT_SITE_ID
                    ,ITEM_ID --,DOM_EXP
                    , FCST_TYPE
                    ,INCOTERMS -- PJ20200138 Incoterms 삭제
                     -- -----------------------------------------------------------------------------------------------
                     -- PJ20200138 item_use, unit_energy 추가 (START)
                    , ITEM_USE
                    , UNIT_ENERGY
                     -- PJ20200138 item_use, unit_energy 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , MEASURE
                    , YYYYMM
                    , CURRENCY
                    , QTY
                     -- -----------------------------------------------------------------------------------------------
                     -- 20190830 추가 (START)
                    , DEPT_ID
                    , END_CUSTOMER
                    , BIZ_TYPE
                    ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                     -- 20190830 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , CREATED_BY
                    , LAST_UPDATED_BY)
                VALUES
                    (V_ACTIVE_FLAG
                    , V_DIVISION_ID
                    , V_PROJECT_CODE
                    , V_PROJECT_NAME
                    , V_SCM_SITE_ID
                    , V_PLANT_SITE_ID
                    ,V_ITEM_ID --,v_DOM_EXP
                    , V_FCST_TYPE
                    ,V_INCOTERMS -- PJ20200138 Incoterms 삭제
                     -- -----------------------------------------------------------------------------------------------
                     -- PJ20200138 item_use, unit_energy 추가 (START)
                    , V_ITEM_USE
                    ,(CASE WHEN V_UNIT_ENERGY IS NULL THEN 0 ELSE TO_NUMBER(V_UNIT_ENERGY) END)
                     -- PJ20200138 item_use, unit_energy 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , V_MEASURE
                    , V_YYYYMM
                    , V_CURRENCY
                    , V_QTY
                     -- -----------------------------------------------------------------------------------------------
                     -- 20190830 추가 (START)
                    /*,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_DEPT_ID END
                    ,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_END_CUSTOMER END
                    ,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_BIZ_TYPE END*/
                    -- 2026-03-29 not null 컬럼이기에 무조건 입력값을 넣어야 된다.
                    , V_DEPT_ID
                    , V_END_CUSTOMER
                    , V_BIZ_TYPE
                    ,V_CELL_PROD_SITE --,v_CELL_PER_PACK--,v_CELL_PER_MODULE--,v_MODULE_PER_PACK
                     -- 20190830 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , V_CREATED_BY
                    ,V_LAST_UPDATED_BY);
                -- ----------------------------------------
            ELSE
                -- ----------------------------------------
                -- 마지막 데이터: 잔여값 할당 후 루프 종료
                V_DIVISION_ID  := VP_DIVISION_ID;
                VP_DIVISION_ID := NULL; -- ★ 루프 종료 조건

                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_BP_FCST_4
                    (ACTIVE_FLAG
                    , DIVISION_ID
                    , PROJECT_CODE
                    , PROJECT_NAME
                    , SCM_SITE_ID
                    , PLANT_SITE_ID
                    ,ITEM_ID --,DOM_EXP
                    , FCST_TYPE
                    ,INCOTERMS -- PJ20200138 Incoterms 삭제
                     -- -----------------------------------------------------------------------------------------------
                     -- PJ20200138 item_use, unit_energy 추가 (START)
                    , ITEM_USE
                    , UNIT_ENERGY
                     -- PJ20200138 item_use, unit_energy 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , MEASURE
                    , YYYYMM
                    , CURRENCY
                    , QTY
                     -- -----------------------------------------------------------------------------------------------
                     -- 20190830 추가 (START)
                    , DEPT_ID
                    , END_CUSTOMER
                    , BIZ_TYPE
                    ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                     -- 20190830 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , CREATED_BY
                    , LAST_UPDATED_BY)
                VALUES
                    (V_ACTIVE_FLAG
                    , V_DIVISION_ID
                    , V_PROJECT_CODE
                    , V_PROJECT_NAME
                    , V_SCM_SITE_ID
                    , V_PLANT_SITE_ID
                    ,V_ITEM_ID --,v_DOM_EXP
                    , V_FCST_TYPE
                    ,V_INCOTERMS -- PJ20200138 Incoterms 삭제
                     -- -----------------------------------------------------------------------------------------------
                     -- PJ20200138 item_use, unit_energy 추가 (START)
                    , V_ITEM_USE
                    ,(CASE WHEN V_UNIT_ENERGY IS NULL THEN 0 ELSE TO_NUMBER(V_UNIT_ENERGY) END)
                     -- PJ20200138 item_use, unit_energy 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , V_MEASURE
                    , V_YYYYMM
                    , V_CURRENCY
                    , V_QTY
                     -- -----------------------------------------------------------------------------------------------
                     -- 20190830 추가 (START)
                    /*,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_DEPT_ID END
                    ,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_END_CUSTOMER END
                    ,CASE WHEN V_DIVISION_ID = '40' THEN NULL ELSE V_BIZ_TYPE END*/
                    -- 2026-03-29 not null 컬럼이기에 무조건 입력값을 넣어야 된다.
                    , V_DEPT_ID
                    , V_END_CUSTOMER
                    , V_BIZ_TYPE
                    ,V_CELL_PROD_SITE --,v_CELL_PER_PACK--,v_CELL_PER_MODULE--,v_MODULE_PER_PACK
                     -- 20190830 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , V_CREATED_BY
                    ,V_LAST_UPDATED_BY);

            END IF;

        END LOOP;

        /* 원본 : 이 UPDATE 가 없었다. DM_PLN_BP_FCST 는 PK 16컬럼이 전부 NOT NULL 인데 */
        /* 화면이 40 에서 쓰지 않는 칸을 빈 값으로 보내 ORA-01400 이 났다 */
        UPDATE GT_SDPB2_BP_FCST_4
           SET DEPT_ID        = CASE WHEN DIVISION_ID = '40' THEN '/'
                                     ELSE NVL(TRIM(DEPT_ID), '/') END
             , END_CUSTOMER   = CASE WHEN DIVISION_ID = '40' THEN '/'
                                     ELSE NVL(TRIM(END_CUSTOMER), '/') END
             , PLANT_SITE_ID  = NVL(TRIM(PLANT_SITE_ID), '/')
              /* 2026.09.30 KBJ 40 은 BIZ_TYPE 을 '-' 로 고정 (AS-IS 40 은 NULL 저장, 4246~4249줄 주석 참고) */
             /* 원본 : BIZ_TYPE = NVL(TRIM(BIZ_TYPE), '-') */
             /* 화면 Biz.Type(40) 칸은 아이템 마스터 값이라 켠 사용자가 저장하면 'CELL' 등이 키로 들어가 새 행이 생겼다 */
             , BIZ_TYPE       = CASE WHEN DIVISION_ID = '40' THEN '/' ELSE NVL(TRIM(BIZ_TYPE), '/') END
             , ITEM_USE       = NVL(TRIM(ITEM_USE), '/')
             , PROJECT_NAME   = NVL(PROJECT_NAME, ' ')
             , FCST_TYPE      = NVL(NULLIF(RTRIM(FCST_TYPE),''), '/')
             , INCOTERMS      = NVL(NULLIF(RTRIM(INCOTERMS),''), '/')
             , CURRENCY       = NVL(NULLIF(RTRIM(CURRENCY),''), '/')
             , CELL_PROD_SITE = NVL(NULLIF(RTRIM(CELL_PROD_SITE),''), '/')
             , UNIT_ENERGY    = NVL(UNIT_ENERGY, 0);

        /* 원본 : 이 INSERT 가 없었다. 화면이 수량만 보내면 단가가 없어 금액이 만들어지지 않았다 */
        INSERT /*+ NO_PARALLEL */
          INTO GT_SDPB2_BP_FCST_4
             ( ACTIVE_FLAG
             , DIVISION_ID
             , PROJECT_CODE
             , PROJECT_NAME
             , SCM_SITE_ID
             , PLANT_SITE_ID
             , ITEM_ID
             , FCST_TYPE
             , INCOTERMS
             , ITEM_USE
             , UNIT_ENERGY
             , MEASURE
             , YYYYMM
             , CURRENCY
             , QTY
             , DEPT_ID
             , END_CUSTOMER
             , BIZ_TYPE
             , CELL_PROD_SITE
             , CREATED_BY
             , LAST_UPDATED_BY )
        SELECT 'M'                                    /* 보완한 행이므로 수정으로 둔다 */
             , A.DIVISION_ID
             , A.PROJECT_CODE
             , NVL(A.PROJECT_NAME, ' ')
             , A.SCM_SITE_ID
             , A.PLANT_SITE_ID
             , A.ITEM_ID
             , A.FCST_TYPE
             , A.INCOTERMS
             , A.ITEM_USE
             , A.UNIT_ENERGY
             , A.MEASURE
             , A.YYYYMM
             , A.CURRENCY
             , A.QTY
             , A.DEPT_ID
             , A.END_CUSTOMER
             , A.BIZ_TYPE
             , A.CELL_PROD_SITE
             , MAX(B.CREATED_BY)
             , MAX(B.LAST_UPDATED_BY)
          FROM DM_PLN_BP_FCST A
             , GT_SDPB2_BP_FCST_4 B
         WHERE A.DIVISION_ID = B.DIVISION_ID
           AND A.PROJECT_CODE = B.PROJECT_CODE
           AND A.SCM_SITE_ID = B.SCM_SITE_ID
           AND A.PLANT_SITE_ID = B.PLANT_SITE_ID
           AND A.ITEM_ID = B.ITEM_ID
           AND A.YYYYMM = B.YYYYMM
           AND A.CURRENCY = B.CURRENCY
           AND A.FCST_TYPE = B.FCST_TYPE
           AND A.INCOTERMS = B.INCOTERMS
           AND A.ITEM_USE = B.ITEM_USE
           AND A.UNIT_ENERGY = B.UNIT_ENERGY
           AND A.CELL_PROD_SITE = B.CELL_PROD_SITE
           AND A.DEPT_ID = B.DEPT_ID
           AND A.END_CUSTOMER = B.END_CUSTOMER
           AND A.BIZ_TYPE = B.BIZ_TYPE
           AND NOT EXISTS (SELECT 1                   /* 화면이 이미 단가를 보냈으면 보완하지 않는다 */
                             FROM GT_SDPB2_BP_FCST_4 C
                            WHERE C.DIVISION_ID = A.DIVISION_ID
                              AND C.PROJECT_CODE = A.PROJECT_CODE
                              AND C.SCM_SITE_ID = A.SCM_SITE_ID
                              AND C.PLANT_SITE_ID = A.PLANT_SITE_ID
                              AND C.ITEM_ID = A.ITEM_ID
                              AND C.YYYYMM = A.YYYYMM
                              AND C.CURRENCY = A.CURRENCY
                              AND C.FCST_TYPE = A.FCST_TYPE
                              AND C.INCOTERMS = A.INCOTERMS
                              AND C.ITEM_USE = A.ITEM_USE
                              AND C.UNIT_ENERGY = A.UNIT_ENERGY
                              AND C.CELL_PROD_SITE = A.CELL_PROD_SITE
                              AND C.DEPT_ID = A.DEPT_ID
                              AND C.END_CUSTOMER = A.END_CUSTOMER
                              AND C.BIZ_TYPE = A.BIZ_TYPE
                              AND C.MEASURE = 'LOC')
           AND B.MEASURE = 'Business_Plan'
           AND A.MEASURE = 'LOC'
         GROUP BY A.DIVISION_ID
                , A.PROJECT_CODE
                , A.PROJECT_NAME
                , A.SCM_SITE_ID
                , A.PLANT_SITE_ID
                , A.ITEM_ID
                , A.FCST_TYPE
                , A.INCOTERMS
                , A.ITEM_USE
                , A.UNIT_ENERGY
                , A.MEASURE
                , A.YYYYMM
                , A.CURRENCY
                , A.QTY
                , A.DEPT_ID
                , A.END_CUSTOMER
                , A.BIZ_TYPE
                , A.CELL_PROD_SITE;


        /*[E20260930-DMF0042SETZERO] ② 수량(Business_Plan)만 온 신규 키·월 → LOC 0 생성 — 사용자 결정 2026-09-30 "세트 첫 행이 오면 세트 전체를 0 으로 일괄 생성, 이후 실제 값이 오면 수정".
           GTT 에 Business_Plan(I/M) 가 있는 키·월에 LOC 가 GTT 에도 원장에도 없으면 LOC = 0 행을 GTT 에 만든다
           ('D' 행 제외 · 원장에 이미 있으면 그대로 둔다 = 실제 값 보존). 뒤의 원장 삽입·SalesAmt 파생은 무수정 */
        INSERT /*+ NO_PARALLEL */
          INTO GT_SDPB2_BP_FCST_4
             ( ACTIVE_FLAG, DIVISION_ID, PROJECT_CODE, PROJECT_NAME, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, FCST_TYPE, INCOTERMS, ITEM_USE, UNIT_ENERGY, MEASURE, YYYYMM, CURRENCY, QTY, DEPT_ID, END_CUSTOMER, BIZ_TYPE, CELL_PROD_SITE, CREATED_BY, LAST_UPDATED_BY )
        SELECT MAX(B.ACTIVE_FLAG), B.DIVISION_ID, B.PROJECT_CODE, MAX(B.PROJECT_NAME), B.SCM_SITE_ID, B.PLANT_SITE_ID, B.ITEM_ID
             , B.FCST_TYPE, B.INCOTERMS, B.ITEM_USE, B.UNIT_ENERGY, 'LOC', B.YYYYMM, B.CURRENCY, 0
             , B.DEPT_ID, B.END_CUSTOMER, B.BIZ_TYPE, B.CELL_PROD_SITE, MAX(B.CREATED_BY), MAX(B.LAST_UPDATED_BY)
          FROM GT_SDPB2_BP_FCST_4 B
         WHERE B.MEASURE = 'Business_Plan'
           AND B.ACTIVE_FLAG IN ('I', 'M')
           AND NOT EXISTS (SELECT 1 FROM GT_SDPB2_BP_FCST_4 C
                           WHERE C.MEASURE = 'LOC'
                          AND C.DIVISION_ID = B.DIVISION_ID
                          AND C.PROJECT_CODE = B.PROJECT_CODE
                          AND C.SCM_SITE_ID = B.SCM_SITE_ID
                          AND C.PLANT_SITE_ID = B.PLANT_SITE_ID
                          AND C.ITEM_ID = B.ITEM_ID
                          AND C.FCST_TYPE = B.FCST_TYPE
                          AND C.INCOTERMS = B.INCOTERMS
                          AND C.ITEM_USE = B.ITEM_USE
                          AND C.UNIT_ENERGY = B.UNIT_ENERGY
                          AND C.YYYYMM = B.YYYYMM
                          AND C.CURRENCY = B.CURRENCY
                          AND C.DEPT_ID = B.DEPT_ID
                          AND C.END_CUSTOMER = B.END_CUSTOMER
                          AND C.BIZ_TYPE = B.BIZ_TYPE
                          AND C.CELL_PROD_SITE = B.CELL_PROD_SITE)
           AND NOT EXISTS (SELECT 1 FROM DM_PLN_BP_FCST A
                           WHERE A.MEASURE = 'LOC'
                          AND A.DIVISION_ID = B.DIVISION_ID
                          AND A.PROJECT_CODE = B.PROJECT_CODE
                          AND A.SCM_SITE_ID = B.SCM_SITE_ID
                          AND A.PLANT_SITE_ID = B.PLANT_SITE_ID
                          AND A.ITEM_ID = B.ITEM_ID
                          AND A.FCST_TYPE = B.FCST_TYPE
                          AND A.INCOTERMS = B.INCOTERMS
                          AND A.ITEM_USE = B.ITEM_USE
                          AND A.UNIT_ENERGY = B.UNIT_ENERGY
                          AND A.YYYYMM = B.YYYYMM
                          AND A.CURRENCY = B.CURRENCY
                          AND A.DEPT_ID = B.DEPT_ID
                          AND A.END_CUSTOMER = B.END_CUSTOMER
                          AND A.BIZ_TYPE = B.BIZ_TYPE
                          AND A.CELL_PROD_SITE = B.CELL_PROD_SITE)
         GROUP BY B.DIVISION_ID, B.PROJECT_CODE, B.SCM_SITE_ID, B.PLANT_SITE_ID, B.ITEM_ID, B.FCST_TYPE, B.INCOTERMS, B.ITEM_USE
                , B.UNIT_ENERGY, B.YYYYMM, B.CURRENCY, B.DEPT_ID, B.END_CUSTOMER, B.BIZ_TYPE, B.CELL_PROD_SITE;

        /*[E20260930-DMF0042SETZERO] ④ 단가(LOC)만 온 신규 키·월 → Business_Plan 0 생성 — 사용자 결정 2026-09-30 "세트 첫 행이 오면 세트 전체를 0 으로 일괄 생성, 이후 실제 값이 오면 수정".
           GTT 에 LOC(I/M) 가 있는 키·월에 Business_Plan 가 GTT 에도 원장에도 없으면 Business_Plan = 0 행을 GTT 에 만든다
           ('D' 행 제외 · 원장에 이미 있으면 그대로 둔다 = 실제 값 보존). 뒤의 원장 삽입·SalesAmt 파생은 무수정 */
        INSERT /*+ NO_PARALLEL */
          INTO GT_SDPB2_BP_FCST_4
             ( ACTIVE_FLAG, DIVISION_ID, PROJECT_CODE, PROJECT_NAME, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID, FCST_TYPE, INCOTERMS, ITEM_USE, UNIT_ENERGY, MEASURE, YYYYMM, CURRENCY, QTY, DEPT_ID, END_CUSTOMER, BIZ_TYPE, CELL_PROD_SITE, CREATED_BY, LAST_UPDATED_BY )
        SELECT MAX(B.ACTIVE_FLAG), B.DIVISION_ID, B.PROJECT_CODE, MAX(B.PROJECT_NAME), B.SCM_SITE_ID, B.PLANT_SITE_ID, B.ITEM_ID
             , B.FCST_TYPE, B.INCOTERMS, B.ITEM_USE, B.UNIT_ENERGY, 'Business_Plan', B.YYYYMM, B.CURRENCY, 0
             , B.DEPT_ID, B.END_CUSTOMER, B.BIZ_TYPE, B.CELL_PROD_SITE, MAX(B.CREATED_BY), MAX(B.LAST_UPDATED_BY)
          FROM GT_SDPB2_BP_FCST_4 B
         WHERE B.MEASURE = 'LOC'
           AND B.ACTIVE_FLAG IN ('I', 'M')
           AND NOT EXISTS (SELECT 1 FROM GT_SDPB2_BP_FCST_4 C
                           WHERE C.MEASURE = 'Business_Plan'
                          AND C.DIVISION_ID = B.DIVISION_ID
                          AND C.PROJECT_CODE = B.PROJECT_CODE
                          AND C.SCM_SITE_ID = B.SCM_SITE_ID
                          AND C.PLANT_SITE_ID = B.PLANT_SITE_ID
                          AND C.ITEM_ID = B.ITEM_ID
                          AND C.FCST_TYPE = B.FCST_TYPE
                          AND C.INCOTERMS = B.INCOTERMS
                          AND C.ITEM_USE = B.ITEM_USE
                          AND C.UNIT_ENERGY = B.UNIT_ENERGY
                          AND C.YYYYMM = B.YYYYMM
                          AND C.CURRENCY = B.CURRENCY
                          AND C.DEPT_ID = B.DEPT_ID
                          AND C.END_CUSTOMER = B.END_CUSTOMER
                          AND C.BIZ_TYPE = B.BIZ_TYPE
                          AND C.CELL_PROD_SITE = B.CELL_PROD_SITE)
           AND NOT EXISTS (SELECT 1 FROM DM_PLN_BP_FCST A
                           WHERE A.MEASURE = 'Business_Plan'
                          AND A.DIVISION_ID = B.DIVISION_ID
                          AND A.PROJECT_CODE = B.PROJECT_CODE
                          AND A.SCM_SITE_ID = B.SCM_SITE_ID
                          AND A.PLANT_SITE_ID = B.PLANT_SITE_ID
                          AND A.ITEM_ID = B.ITEM_ID
                          AND A.FCST_TYPE = B.FCST_TYPE
                          AND A.INCOTERMS = B.INCOTERMS
                          AND A.ITEM_USE = B.ITEM_USE
                          AND A.UNIT_ENERGY = B.UNIT_ENERGY
                          AND A.YYYYMM = B.YYYYMM
                          AND A.CURRENCY = B.CURRENCY
                          AND A.DEPT_ID = B.DEPT_ID
                          AND A.END_CUSTOMER = B.END_CUSTOMER
                          AND A.BIZ_TYPE = B.BIZ_TYPE
                          AND A.CELL_PROD_SITE = B.CELL_PROD_SITE)
         GROUP BY B.DIVISION_ID, B.PROJECT_CODE, B.SCM_SITE_ID, B.PLANT_SITE_ID, B.ITEM_ID, B.FCST_TYPE, B.INCOTERMS, B.ITEM_USE
                , B.UNIT_ENERGY, B.YYYYMM, B.CURRENCY, B.DEPT_ID, B.END_CUSTOMER, B.BIZ_TYPE, B.CELL_PROD_SITE;

        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A002-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        -- -----------------------------------------------------------------------------------------------
        -- [E20250522-001188]_속도 개선을 위해 DM_MST_ITEM_SINGLE_V를 TEMP로 생성함 (START)
        /* 원본 : 사업부와 무관하게 늘 만들었다. 40 은 아이템 118,319 건을 담고 세 번 집계했는데 */
        /* 읽는 곳은 뒤의 CAR_QTY INSERT 한 군데뿐이고 거기엔 DIVISION_ID='81' 이 붙어 있다 */
        BEGIN
            SELECT 1
            INTO   V_CNT_DIV81
            FROM   GT_SDPB2_BP_FCST_4
            WHERE  DIVISION_ID = '81'
            AND    ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_CNT_DIV81 := 0;
        END;

        IF V_CNT_DIV81 > 0 THEN
        BEGIN
            --> SCM_MST_ITEM_SN 테이블을 TEMP로 넣는다.
            /* 원본 : WHERE DIVISION_ID = V_DIVISION_ID (쪼개기 반복문이 마지막으로 스쳐 간 값) */
            /* AND ACTIVE_FLAG = 'Y' (81 품목 66,557 건을 통째로 담았다) */
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPB_DM_MST_ITEM_SINGLE_ORI
                SELECT *
                FROM   SCM_MST_ITEM_SN
                WHERE  DIVISION_ID = '81'
                AND    ACTIVE_FLAG = 'Y'
                /* 원본 : 이 조건이 없었다 */
                AND    SUBSTR(ITEM_ID, 1, 12) IN (SELECT DISTINCT SUBSTR(ITEM_ID, 1, 12)
                                                    FROM   GT_SDPB2_BP_FCST_4
                                                   WHERE  DIVISION_ID = '81');

            --멈춤 현상이 발생하므로, 아예 모두 나눠서 INSERT INTO 한다.
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPB_DM_MST_ITEM_SINGLE_A_V
                SELECT T1.DIVISION_ID
                      , T1.ITEM_ID
                      , MAX(T1.ITEM_NAME) ITEM_NAME
                      , MAX(T1.ITEM_CLASS) ITEM_CLASS
                      , MAX(T1.ITEM_CLASS_NAME) ITEM_CLASS_NAME
                      , MAX(T1.NICK_NAME) NICK_NAME
                      , CASE MIN(CASE
                                WHEN T1.ITEM_TYPE = 'P' THEN
                                 1
                                WHEN T1.ITEM_TYPE = 'H' THEN
                                 2
                                WHEN T1.ITEM_TYPE = 'Q' THEN
                                 3
                                ELSE
                                 4
                            END)
                           WHEN 1 THEN
                            'P'
                           WHEN 2 THEN
                            'H'
                           WHEN 3 THEN
                            'Q'
                           ELSE
                            'R'
                       END AS ITEM_TYPE
                      , MAX(T1.MATERIAL_CLASS_NAME) MATERIAL_CLASS_NAME
                      , MAX(T1.ITEM_UOM) ITEM_UOM
                      , MAX(T1.SPEC) SPEC
                      , MAX(T1.MDM_PROJECT_NAME) MDM_PROJECT_NAME
                      , MAX(T1.MIN_CAPACITY) MIN_CAPACITY
                      , MAX(T1.ACTIVE_FLAG) ACTIVE_FLAG
                      , MAX(T1.ENERGE) ENERGE
                      , MAX(T1.CELL_QUANTITY) CELL_QUANTITY
                      , MAX(T1.SCP_EXTRA_SPEC) SCP_EXTRA_SPEC
                FROM   GT_SDPB_DM_MST_ITEM_SINGLE_ORI T1
                WHERE  1 = 1
                GROUP  BY T1.DIVISION_ID, T1.ITEM_ID;

            --멈춤 현상이 발생하므로, 아예 모두 나눠서 INSERT INTO 한다.
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPB_DM_MST_ITEM_SINGLE_B_V
                SELECT DIVISION_ID
                      ,SUBSTR(ITEM_ID, 1, 12) ITEM_ID
                      , MAX(FORECAST_INFO_BIZ_TYPE) FORECAST_INFO_BIZ_TYPE
                      , MAX(FORECAST_INFO_PRODUCT_GROUP) FORECAST_INFO_PRODUCT_GROUP
                      , MAX(FORECAST_INFO_CELL_MODEL) FORECAST_INFO_CELL_MODEL
                      , MAX(FORECAST_INFO_CELL_PACK_COUNT) FORECAST_INFO_CELL_PACK_COUNT
                      , MAX(FORECAST_INFO_SPEC) FORECAST_INFO_SPEC
                      , MAX(FORECAST_INFOR_VERSION) FORECAST_INFOR_VERSION
                      , MAX(CELL_TYPE) CELL_TYPE
                FROM   GT_SDPB_DM_MST_ITEM_SINGLE_ORI T2
                GROUP  BY DIVISION_ID, SUBSTR(ITEM_ID, 1, 12);

            --TEMP 테이블에 넣은 데이터를 JOIN 한다.
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPB_DM_MST_ITEM_SINGLE_V
                SELECT DIVISION_ID
                      , ITEM_ID
                      , ITEM_NAME
                      , ITEM_CLASS
                      , ITEM_CLASS_NAME
                      , NICK_NAME
                      , ITEM_TYPE
                      , MATERIAL_CLASS_NAME
                      , ITEM_UOM
                      , SPEC
                      , MDM_PROJECT_NAME
                      , MIN_CAPACITY
                      , FORECAST_INFO_BIZ_TYPE
                      , FORECAST_INFO_PRODUCT_GROUP
                      , FORECAST_INFO_CELL_MODEL
                      , FORECAST_INFO_CELL_PACK_COUNT
                      , FORECAST_INFO_SPEC
                      , FORECAST_INFOR_VERSION
                      , ACTIVE_FLAG
                      , CELL_TYPE
                      , ENERGE
                      , CELL_QUANTITY
                      , SCP_EXTRA_SPEC
                FROM   (SELECT T1.DIVISION_ID
                              , T1.ITEM_ID
                              , T1.ITEM_NAME
                              , T1.ITEM_CLASS
                              , T1.ITEM_CLASS_NAME
                              , T1.NICK_NAME
                              , T1.ITEM_TYPE
                              , T1.MATERIAL_CLASS_NAME
                              , T1.ITEM_UOM
                              , T1.SPEC
                              , T1.MDM_PROJECT_NAME
                              , T1.MIN_CAPACITY
                              , T2.FORECAST_INFO_BIZ_TYPE
                              , T2.FORECAST_INFO_PRODUCT_GROUP
                              , T2.FORECAST_INFO_CELL_MODEL
                              , T2.FORECAST_INFO_CELL_PACK_COUNT
                              , T2.FORECAST_INFO_SPEC
                              , T2.FORECAST_INFOR_VERSION
                              , T1.ACTIVE_FLAG
                              , T2.CELL_TYPE
                              , T1.ENERGE
                              , T1.CELL_QUANTITY
                              , T1.SCP_EXTRA_SPEC
                        FROM   GT_SDPB_DM_MST_ITEM_SINGLE_A_V T1
                        INNER  JOIN GT_SDPB_DM_MST_ITEM_SINGLE_B_V T2
                        ON     T1.DIVISION_ID = T2.DIVISION_ID
                        AND    SUBSTR(T1.ITEM_ID, 1, 12) = T2.ITEM_ID
                        WHERE  1 = 1) T2
                /* 원본 : WHERE DIVISION_ID = P_DIVISION_ID */
                /* P_DIVISION_ID 는 화면이 보낸 원문이라 두 줄만 저장해도 '81^81' 이 되어 늘 0 행이었다 */
                WHERE  DIVISION_ID = '81'
                GROUP  BY DIVISION_ID
                         , ITEM_ID
                         , ITEM_NAME
                         , ITEM_CLASS
                         , ITEM_CLASS_NAME
                         , NICK_NAME
                         , ITEM_TYPE
                         , MATERIAL_CLASS_NAME
                         , ITEM_UOM
                         , SPEC
                         , MDM_PROJECT_NAME
                         , MIN_CAPACITY
                         , FORECAST_INFO_BIZ_TYPE
                         , FORECAST_INFO_PRODUCT_GROUP
                         , FORECAST_INFO_CELL_MODEL
                         , FORECAST_INFO_CELL_PACK_COUNT
                         , FORECAST_INFO_SPEC
                         , FORECAST_INFOR_VERSION
                         , ACTIVE_FLAG
                         , CELL_TYPE
                         , ENERGE
                         , CELL_QUANTITY
                         ,SCP_EXTRA_SPEC;
        END;
        END IF;
        -- [E20250522-001188]_속도 개선을 위해 DM_MST_ITEM_SINGLE_V를 TEMP로 생성함 (END)
        -- -----------------------------------------------------------------------------------------------
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A003-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        --INPUT된 active_flag='D' 인것 삭제수행 (START)
        --======================================================
        BEGIN
            SELECT COUNT(1) INTO N_DEL_COUNT FROM GT_SDPB2_BP_FCST_4 WHERE ACTIVE_FLAG = 'D';
            DELETE FROM DM_PLN_BP_FCST A
            WHERE  EXISTS
                   (SELECT 1
                    FROM   GT_SDPB2_BP_FCST_4 B
                    WHERE  1 = 1
                    AND    B.ACTIVE_FLAG = 'D'
                    -- [20260805 hook #119] B(GT)=FE 빈값이 NULL 로 적재 — 원장 A 는 전 키 NOT NULL('-' 정규화)
                    --   raw 비교 시 NULL 행 매칭 전멸 → 'D' 삭제·중복제거가 무시됨. B 측만 NVL 정규화.
                    AND    A.DIVISION_ID = NVL(B.DIVISION_ID, '/')
                    AND    A.PROJECT_CODE = NVL(B.PROJECT_CODE, '/')
                          --AND A.PROJECT_NAME = B.PROJECT_NAME
                    AND    A.SCM_SITE_ID = NVL(B.SCM_SITE_ID, '/')
                    AND    A.PLANT_SITE_ID = NVL(B.PLANT_SITE_ID, '/')
                    AND    A.ITEM_ID = NVL(B.ITEM_ID, '/')
                    AND    A.CELL_PROD_SITE = NVL(B.CELL_PROD_SITE, '/')
                    AND    A.FCST_TYPE = NVL(B.FCST_TYPE, '/')
                    AND    A.INCOTERMS = NVL(B.INCOTERMS, '/') -- PJ20200138 Incoterms 삭제
                          -- -----------------------------------------------------------------------------------------------
                          -- PJ20200138 item_use, unit_energy 추가 (START)
                    AND    A.ITEM_USE = NVL(B.ITEM_USE, '/')
                    AND    A.UNIT_ENERGY = NVL(B.UNIT_ENERGY, 0)
                          -- PJ20200138 item_use, unit_energy 추가 (END)
                          -- -----------------------------------------------------------------------------------------------
                    AND    A.MEASURE = NVL(B.MEASURE, '/')
                    AND    A.YYYYMM = NVL(B.YYYYMM, '/')
                          -- -----------------------------------------------------------------------------------------------
                          -- 20190830 추가 (START)
                    AND    A.DEPT_ID = NVL(B.DEPT_ID, '/')
                    AND    A.END_CUSTOMER = NVL(B.END_CUSTOMER, '/')
                    AND    A.BIZ_TYPE = NVL(B.BIZ_TYPE, '/')
                    AND    A.CURRENCY = NVL(B.CURRENCY, '/')
                    -- 20190830 추가 (END)
                    -- -----------------------------------------------------------------------------------------------
                    );

            -- -----------------------------------------------------------------------------------------------
            -- 삭제완료건 TEMP TABLE에서 제거
            -- -----------------------------------------------------------------------------------------------
            DELETE FROM GT_SDPB2_BP_FCST_4 WHERE ACTIVE_FLAG = 'D';
        END;
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A004-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        --INPUT된 active_flag='D' 인것 삭제수행 (END)
        --======================================================
        --======================================================
        -- 2021.7.23 키 업데이트용으로 들어온 데이터 처리 (START)
        --======================================================
        BEGIN
            SELECT COUNT(1)
            INTO   V_CNT_1
            FROM   DM_PLN_BP_FCST A
            JOIN   (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DEPT_ID, END_CUSTOMER, BIZ_TYPE, CURRENCY, ITEM_USE, UNIT_ENERGY, CELL_PROD_SITE
                    FROM   (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, CURRENCY, UNIT_ENERGY, CELL_PROD_SITE, MEASURE, FCST_TYPE, INCOTERMS
                                  , DECODE(DEPT_ID, '-', '/', DEPT_ID) DEPT_ID, DECODE(END_CUSTOMER, '-', '/', END_CUSTOMER) END_CUSTOMER
                                  , DECODE(BIZ_TYPE, '-', '/', BIZ_TYPE) BIZ_TYPE, DECODE(ITEM_USE, '-', '/', ITEM_USE) ITEM_USE
                            FROM   GT_SDPB2_BP_FCST_4) /* 2026.10.15 GAP257 [E20261015-GAP257] 원본 : FROM GT_SDPB2_BP_FCST_4 */
                    WHERE  MEASURE = 'Business_Plan'
                    GROUP  BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, DEPT_ID, END_CUSTOMER, BIZ_TYPE, CURRENCY, ITEM_USE, UNIT_ENERGY, CELL_PROD_SITE) B
            ON     A.DIVISION_ID = B.DIVISION_ID
            AND    A.PROJECT_CODE = B.PROJECT_CODE
            AND    A.SCM_SITE_ID = B.SCM_SITE_ID
            AND    A.ITEM_ID = B.ITEM_ID
            AND    DECODE(A.DEPT_ID, '-', '/', A.DEPT_ID) = B.DEPT_ID
            AND    DECODE(A.END_CUSTOMER, '-', '/', A.END_CUSTOMER) = B.END_CUSTOMER
            AND    DECODE(A.BIZ_TYPE, '-', '/', A.BIZ_TYPE) = B.BIZ_TYPE
            AND    A.CURRENCY = B.CURRENCY
            AND    DECODE(A.ITEM_USE, '-', '/', A.ITEM_USE) = B.ITEM_USE
            AND    A.UNIT_ENERGY = B.UNIT_ENERGY
            AND    A.CELL_PROD_SITE = B.CELL_PROD_SITE
            /* 2026.10.15 GAP257 [E20261015-GAP257] 빈값 = 이관 '-' · 신규 '/' 공존(과도기) */
            /* 원본 : WHERE A.FCST_TYPE IS NULL OR A.INCOTERMS IS NULL (NOT NULL+DEFAULT ON NULL '/' 라 항상 거짓 → 블록 미동작) */
            WHERE  A.FCST_TYPE IN ('-', '/')
            OR     A.INCOTERMS IN ('-', '/');
            /* 2026.10.15 GAP257 [E20261015-GAP257] AS-IS 의 40 조건 복원 */
            /* 원본 : IF V_CNT_1 > 0 THEN (AS-IS = IF EXISTS(...) AND @v_DIVISION_ID = '40') */
            IF V_CNT_1 > 0 AND V_DIVISION_ID = '40' THEN
                /* 2026.10.15 GAP257 [E20261015-GAP257] ON 센티널 키 4종 '-'/'/' 동치 — 원본 : A.DEPT_ID = B.DEPT_ID ... (raw 비교) */
                MERGE INTO DM_PLN_BP_FCST A
                USING (SELECT DIVISION_ID
                             , PROJECT_CODE
                             , SCM_SITE_ID
                             , ITEM_ID
                             , DEPT_ID
                             , END_CUSTOMER
                             , BIZ_TYPE
                             , CURRENCY
                             , ITEM_USE
                             , UNIT_ENERGY
                             ,MAX(FCST_TYPE) FCST_TYPE --, MAX(DOM_EXP) DOM_EXP
                             , MAX(INCOTERMS) INCOTERMS
                             , CELL_PROD_SITE
                       FROM   (SELECT DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, CURRENCY, UNIT_ENERGY, CELL_PROD_SITE, MEASURE, FCST_TYPE, INCOTERMS
                                  , DECODE(DEPT_ID, '-', '/', DEPT_ID) DEPT_ID, DECODE(END_CUSTOMER, '-', '/', END_CUSTOMER) END_CUSTOMER
                                  , DECODE(BIZ_TYPE, '-', '/', BIZ_TYPE) BIZ_TYPE, DECODE(ITEM_USE, '-', '/', ITEM_USE) ITEM_USE
                            FROM   GT_SDPB2_BP_FCST_4) /* 2026.10.15 GAP257 [E20261015-GAP257] 원본 : FROM GT_SDPB2_BP_FCST_4 */
                       WHERE  MEASURE = 'Business_Plan'
                       GROUP  BY DIVISION_ID
                                , PROJECT_CODE
                                , SCM_SITE_ID
                                , ITEM_ID
                                , DEPT_ID
                                , END_CUSTOMER
                                , BIZ_TYPE
                                , CURRENCY
                                , ITEM_USE
                                , UNIT_ENERGY
                                , CELL_PROD_SITE) B
                ON (A.DIVISION_ID = B.DIVISION_ID AND A.PROJECT_CODE = B.PROJECT_CODE AND A.SCM_SITE_ID = B.SCM_SITE_ID AND A.ITEM_ID = B.ITEM_ID AND DECODE(A.DEPT_ID, '-', '/', A.DEPT_ID) = B.DEPT_ID AND DECODE(A.END_CUSTOMER, '-', '/', A.END_CUSTOMER) = B.END_CUSTOMER AND DECODE(A.BIZ_TYPE, '-', '/', A.BIZ_TYPE) = B.BIZ_TYPE AND A.CURRENCY = B.CURRENCY AND DECODE(A.ITEM_USE, '-', '/', A.ITEM_USE) = B.ITEM_USE AND A.UNIT_ENERGY = B.UNIT_ENERGY AND A.CELL_PROD_SITE = B.CELL_PROD_SITE)
                WHEN MATCHED THEN
                    UPDATE
                    SET    FCST_TYPE = NVL(NULLIF(RTRIM(B.FCST_TYPE),''), '/')
                           --, DOM_EXP = B.DOM_EXP
                          ,INCOTERMS = NVL(NULLIF(RTRIM(B.INCOTERMS),''), '/');
                GOTO END_PKUPDATE;
            END IF;
        END;
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A005-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        -- INPUT된 Business_Plan MEASURE INSERT (START)
        --======================================================
        -- INSERT INTO 전 중복값 삭제
        BEGIN
            DELETE FROM DM_PLN_BP_FCST A
            WHERE  A.MEASURE IN ('Business_Plan', 'LOC', 'CAR_QTY', 'MKT_FCST')
            -- [20260805 hook #119] B(GT) 빈값=NULL → raw 비교 전멸 = 기존행 미삭제 → 아래 INSERT
            --   NOT EXISTS 에 걸려 재수정이 조용히 무시(SUCCESS·미반영). B 측만 NVL 정규화.
            AND    EXISTS (SELECT 1
                    FROM   GT_SDPB2_BP_FCST_4 B
                    WHERE  A.DIVISION_ID = NVL(B.DIVISION_ID, '/')
                    AND    A.PROJECT_CODE = NVL(B.PROJECT_CODE, '/')
                    AND    A.SCM_SITE_ID = NVL(B.SCM_SITE_ID, '/')
                    AND    A.PLANT_SITE_ID = NVL(B.PLANT_SITE_ID, '/')
                    AND    A.ITEM_ID = NVL(B.ITEM_ID, '/')
                    AND    A.CELL_PROD_SITE = NVL(B.CELL_PROD_SITE, '/')
                    AND    A.FCST_TYPE = NVL(B.FCST_TYPE, '/')
                    AND    A.ITEM_USE = NVL(B.ITEM_USE, '/')
                    AND    A.UNIT_ENERGY = NVL(B.UNIT_ENERGY, 0)
                    AND    A.MEASURE = NVL(B.MEASURE, '/')
                    AND    A.YYYYMM = NVL(B.YYYYMM, '/')
                    AND    A.DEPT_ID = NVL(B.DEPT_ID, '/')
                    AND    A.END_CUSTOMER = NVL(B.END_CUSTOMER, '/')
                    AND    A.BIZ_TYPE = NVL(B.BIZ_TYPE, '/')
                    AND    A.CURRENCY = NVL(B.CURRENCY, '/')
                    AND    A.INCOTERMS = NVL(B.INCOTERMS, '/'));
        END;
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A006-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        BEGIN
            INSERT INTO DM_PLN_BP_FCST
                (DIVISION_ID
                , PROJECT_CODE
                , PROJECT_NAME
                , SCM_SITE_ID
                , PLANT_SITE_ID
                , ITEM_ID
                , YYYYMM
                , CURRENCY
                , MEASURE
                , DOM_EXP
                , FCST_TYPE
                 -- -----------------------------------------------------------------------------------------------
                 -- PJ20200138 item_use, unit_energy 추가 (START)
                , ITEM_USE
                , UNIT_ENERGY
                 -- PJ20200138 item_use, unit_energy 추가 (END)
                 -- -----------------------------------------------------------------------------------------------
                , CELL_PROD_SITE
                , INCOTERMS
                ,QTY -- PJ20200138 Incoterms 삭제
                , CREATED_BY
                , CREATION_DATE
                , LAST_UPDATED_BY
                , LAST_UPDATE_DATE
                 -- -----------------------------------------------------------------------------------------------
                 -- 20190830 추가 (START)
                , DEPT_ID
                , END_CUSTOMER
                ,BIZ_TYPE --,CELL_PER_PACK,CELL_PER_MODULE,MODULE_PER_PACK
                 -- 20190830 추가 (END)
                 -- -----------------------------------------------------------------------------------------------
                 )
                SELECT NVL(NULLIF(RTRIM(DIVISION_ID),''), '/')
                      ,NVL(NULLIF(RTRIM(PROJECT_CODE),''), '/')
                      , PROJECT_NAME
                      ,NVL(NULLIF(RTRIM(SCM_SITE_ID),''), '/')
                      ,NVL(NULLIF(RTRIM(PLANT_SITE_ID),''), '/')
                      ,NVL(NULLIF(RTRIM(ITEM_ID),''), '/')
                      ,NVL(NULLIF(RTRIM(YYYYMM),''), '/')
                      ,NVL(NULLIF(RTRIM(CURRENCY),''), '/')
                      ,NVL(NULLIF(RTRIM(MEASURE),''), '/')
                      , DOM_EXP
                      ,NVL(NULLIF(RTRIM(FCST_TYPE),''), '/')
                       -- -----------------------------------------------------------------------------------------------
                       -- PJ20200138 item_use, unit_energy 추가 (START)
                      , ITEM_USE
                      , UNIT_ENERGY
                       -- PJ20200138 item_use, unit_energy 추가 (END)
                       -- -----------------------------------------------------------------------------------------------
                      ,NVL(NULLIF(RTRIM(CELL_PROD_SITE),''), '/')
                      ,NVL(NULLIF(RTRIM(INCOTERMS),''), '/')
                      ,QTY -- PJ20200138 Incoterms 삭제
                      , CREATED_BY
                      , CREATION_DATE
                      , LAST_UPDATED_BY
                      , LAST_UPDATE_DATE
                       -- -----------------------------------------------------------------------------------------------
                       -- 20190830 추가 (START)
                      , DEPT_ID
                      ,NVL(NULLIF(RTRIM(END_CUSTOMER),''), '/')
                      , BIZ_TYPE
                FROM   (SELECT DIVISION_ID
                              , PROJECT_CODE
                              , PROJECT_NAME
                              , SCM_SITE_ID
                              ,NVL(PLANT_SITE_ID, '/') AS PLANT_SITE_ID
                              , ITEM_ID
                              , YYYYMM
                              , CURRENCY
                              , MEASURE
                              , NULL AS DOM_EXP
                              , FCST_TYPE
                               -- -----------------------------------------------------------------------------------------------
                               -- PJ20200138 item_use, unit_energy 추가 (START)
                              ,NVL(ITEM_USE, '/') AS ITEM_USE
                              , UNIT_ENERGY
                               -- PJ20200138 item_use, unit_energy 추가 (END)
                               -- -----------------------------------------------------------------------------------------------
                              , CELL_PROD_SITE
                              , INCOTERMS
                              ,QTY -- PJ20200138 Incoterms 삭제
                              , CREATED_BY
                              , SYSDATE         CREATION_DATE
                              , LAST_UPDATED_BY
                              , SYSDATE         LAST_UPDATE_DATE
                               -- -----------------------------------------------------------------------------------------------
                               -- 20190830 추가 (START)
                              ,NVL(DEPT_ID, '/') AS DEPT_ID
                              ,NVL(END_CUSTOMER, '/') AS END_CUSTOMER
                              ,NVL(BIZ_TYPE, '/') AS BIZ_TYPE --,CELL_PER_PACK,CELL_PER_MODULE,MODULE_PER_PACK
                               --UNIQUE ERROR 2026-03-19 김준규 추가
                              ,ROW_NUMBER() OVER(PARTITION BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, FCST_TYPE, MEASURE, PLANT_SITE_ID, DEPT_ID, END_CUSTOMER, BIZ_TYPE, YYYYMM, CURRENCY, ITEM_USE, UNIT_ENERGY, INCOTERMS, CELL_PROD_SITE ORDER BY YYYYMM DESC) RNUM
                        -- 20190830 추가 (END)
                        -- -----------------------------------------------------------------------------------------------
                        FROM   GT_SDPB2_BP_FCST_4
                        WHERE  MEASURE IN ('Business_Plan', 'MKT_FCST', 'LOC')) X
                WHERE  RNUM = 1
                      --UNIQUE ERROR 2026-03-19 김준규 추가
                AND    NOT EXISTS (SELECT 1
                        FROM   DM_PLN_BP_FCST DPBF
                        WHERE  1 = 1
                        AND    X.DIVISION_ID = DPBF.DIVISION_ID
                        AND    X.PROJECT_CODE = DPBF.PROJECT_CODE
                        AND    X.SCM_SITE_ID = DPBF.SCM_SITE_ID
                        AND    X.ITEM_ID = DPBF.ITEM_ID
                        AND    X.FCST_TYPE = DPBF.FCST_TYPE
                        AND    X.MEASURE = DPBF.MEASURE
                        AND    X.PLANT_SITE_ID = DPBF.PLANT_SITE_ID
                        AND    X.DEPT_ID = DPBF.DEPT_ID
                        AND    X.END_CUSTOMER = DPBF.END_CUSTOMER
                        AND    X.BIZ_TYPE = DPBF.BIZ_TYPE
                        AND    X.YYYYMM = DPBF.YYYYMM
                        AND    X.CURRENCY = DPBF.CURRENCY
                        AND    X.ITEM_USE = DPBF.ITEM_USE
                        AND    X.UNIT_ENERGY = DPBF.UNIT_ENERGY
                        AND    X.INCOTERMS = DPBF.INCOTERMS
                        AND    X.CELL_PROD_SITE = DPBF.CELL_PROD_SITE)

                ;

            -- -----------------------------------------------------------------------------------------------
            -- 20190830 81사업부 CAR_QTY 저장
            -- -----------------------------------------------------------------------------------------------
            INSERT /*+ NO_PARALLEL */
            INTO GT_SDPB2_BP_FCST_4
                (DIVISION_ID
                , PROJECT_CODE
                , PROJECT_NAME
                , SCM_SITE_ID
                , PLANT_SITE_ID
                , ITEM_ID
                , YYYYMM
                , CURRENCY
                , MEASURE
                , FCST_TYPE
                ,INCOTERMS -- PJ20200138 Incoterms 삭제
                 -- -----------------------------------------------------------------------------------------------
                 -- PJ20200138 item_use, unit_energy 추가 (START)
                , ITEM_USE
                , UNIT_ENERGY
                 -- PJ20200138 item_use, unit_energy 추가 (END)
                 -- -----------------------------------------------------------------------------------------------
                , CELL_PROD_SITE
                , QTY
                , CREATED_BY
                , LAST_UPDATED_BY
                 -- -----------------------------------------------------------------------------------------------
                 -- 20190830 추가 (START)
                , DEPT_ID
                , END_CUSTOMER
                ,BIZ_TYPE --,CELL_PER_PACK,CELL_PER_MODULE,MODULE_PER_PACK
                 -- 20190830 추가 (END)
                 -- -----------------------------------------------------------------------------------------------
                 )
                SELECT F.DIVISION_ID
                      , F.PROJECT_CODE
                      , F.PROJECT_NAME
                      , F.SCM_SITE_ID
                      , F.PLANT_SITE_ID
                      , F.ITEM_ID
                      , F.YYYYMM
                      , F.CURRENCY
                      ,'CAR_QTY' AS MEASURE
                      , FCST_TYPE
                      ,INCOTERMS -- PJ20200138 Incoterms 삭제
                       -- -----------------------------------------------------------------------------------------------
                       -- PJ20200138 item_use, unit_energy 추가 (START)
                      , ITEM_USE
                      ,NVL(TO_NUMBER(UNIT_ENERGY), 0)
                       -- PJ20200138 item_use, unit_energy 추가 (END)
                       -- -----------------------------------------------------------------------------------------------
                      , CELL_PROD_SITE
                       /*,CASE WHEN BIZ_TYPE = 'CELL' THEN NVL(TO_NUMBER(QTY),0) / CASE WHEN TO_NUMBER(CELL_PER_PACK) = 0 THEN 1 END -- 20190906 ZERO값 발생하는 오류로 CASE문 추가
                         WHEN BIZ_TYPE = 'MODULE' THEN NVL(TO_NUMBER(QTY),0) / CASE WHEN TO_NUMBER(MODULE_PER_PACK) = 0 THEN 1 END  -- 20190906 ZERO값 발생하는 오류로 CASE문 추가
                         WHEN BIZ_TYPE = 'PACK' THEN QTY
                       END AS QTY         */
                      , CASE
                           WHEN INSTR(I.ITEM_CLASS_NAME, 'Cell') > 0 AND NVL(SI.CELL_PER_CAR, 0) > 0 THEN
                            NVL(TO_NUMBER(F.QTY), 0) / CASE
                                WHEN SI.CELL_PER_CAR = 0 THEN
                                 1
                                ELSE
                                 SI.CELL_PER_CAR
                            END
                           WHEN INSTR(I.ITEM_CLASS_NAME, 'Module') > 0 AND NVL(SI.CELL_PER_CAR / SI.CELL_PER_MODULE, 0) > 0 THEN
                            NVL(TO_NUMBER(F.QTY), 0) / CASE
                                WHEN SI.CELL_PER_CAR / SI.CELL_PER_MODULE = 0 THEN
                                 1
                                ELSE
                                 SI.CELL_PER_CAR / SI.CELL_PER_MODULE
                            END
                           WHEN INSTR(I.ITEM_CLASS_NAME, 'Pack') > 0 THEN
                            NVL(TO_NUMBER(F.QTY), 0)
                           ELSE
                            0
                       END AS QTY
                      , F.CREATED_BY
                      , F.LAST_UPDATED_BY
                       -- -----------------------------------------------------------------------------------------------
                       -- 20190830 추가 (START)
                      , F.DEPT_ID
                      , END_CUSTOMER
                      ,BIZ_TYPE --,CELL_PER_PACK,CELL_PER_MODULE,MODULE_PER_PACK
                -- 20190830 추가 (END)
                -- -----------------------------------------------------------------------------------------------
                FROM   GT_SDPB2_BP_FCST_4 F
                -- -----------------------------------------------------------------------------------------------
                -- [E20250522-001188]_DM_MST_ITEM_SINGLE_V 대신 TEMP로 생성한 테이블을 사용 원소스 주석처리 (START)
                --LEFT JOIN DM_MST_ITEM_SINGLE_V I
                LEFT   JOIN GT_SDPB_DM_MST_ITEM_SINGLE_V I
                -- [E20250522-001188]_DM_MST_ITEM_SINGLE_V 대신 TEMP로 생성한 테이블을 사용 원소스 주석처리 (END)
                -- -----------------------------------------------------------------------------------------------
                ON     F.DIVISION_ID = I.DIVISION_ID
                AND    F.ITEM_ID = I.ITEM_ID
                LEFT   JOIN SCM_MST_SITE_ITEM SI
                ON     F.DIVISION_ID = SI.DIVISION_ID
                AND    F.PROJECT_CODE = SI.PROJECT_CODE
                AND    F.SCM_SITE_ID = SI.SCM_SITE_ID
                AND    F.ITEM_ID = SI.ITEM_ID
                WHERE  MEASURE = 'Business_Plan'
                AND    F.DIVISION_ID = '81'
                AND    SI.VALID_YN = 'Y';
        END;
        --======================================================
        -- INPUT된 Business_Plan MEASURE INSERT (END)
        --======================================================
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A007-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        -- FUTURE PRICE 계산 Procedure 호출 (START)
        --======================================================
        -- TEMP TABLE 을 전달함 GT_SDPB2_BP_FCST_4
        BEGIN
            PKG_DMF0042.P_DMF0042_SAVE_DM_PLN_BP_FCST_PRICE_CONV('CALL', NULL, V_RC1_SUB, V_RC2_SUB,V_RESULT_CURSOR_SUB);
        END;
        --======================================================
        -- FUTURE PRICE 계산 Procedure 호출 (END)
        --======================================================
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A008-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        --GT_SDPB2_BP_FCST_4 테이블에 split후 INSERT (END)
        --======================================================
        BEGIN
            -- -----------------------------------------------------------------------------------------------
            -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 (START)
            SELECT COUNT(1) INTO V_CNT_2 FROM GT_SDPB2_BP_FCST_4 WHERE DIVISION_ID <> '40';
            IF V_CNT_2 > 0 THEN
                SELECT COUNT(1)
                INTO   V_CNT_3
                FROM   GT_SDPB2_BP_FCST_4
                WHERE  (SELECT COUNT(1) FROM SCM_MST_PROJECT WHERE PROJECT_CODE = PROJECT_CODE) = 0
                AND    PROJECT_CODE <> 'N' --20180423 SKH validation 조건에서 제외시킴
                AND    DIVISION_ID <> '40'; -- 20180614 KHSOMG 40 DIVISION 조건 추가
                IF V_CNT_3 > 0 THEN
                    V_LOG_TYPE := 'INVALID';
                    SELECT '[' || PROJECT_CODE || ']' || ' Invalid Project Code !'
                    INTO   V_LOG_MESSAGE
                    FROM   GT_SDPB2_BP_FCST_4
                    WHERE  PROJECT_CODE NOT IN (SELECT PROJECT_CODE FROM SCM_MST_PROJECT) FETCH FIRST 1 ROWS ONLY;
            		ROLLBACK; -- 20260930 KBJ 저장시 검사로직 위의 삭제와 수정은 들어가고 검사로직 이후는 에러로 적용안되는 상황 수정
                    OPEN O_RESULT_CURSOR FOR
                    SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_LOG_MESSAGE AS EVENT FROM DUAL;
                    GOTO END_PROC;
                END IF;
            END IF;
            -- PROJECT_CODE 잘못들어왔을때 강제 에러발생시킴 (END)
            -- -----------------------------------------------------------------------------------------------
            -- -----------------------------------------------------------------------------------------------
            -- SITE/SITE ITEM 잘못들어왔을때 강제 에러발생시킴 (START) [c20200722-000060]
            SELECT COUNT(1) INTO V_CNT_4 FROM GT_SDPB2_BP_FCST_4 WHERE DIVISION_ID = '40';
            IF V_CNT_4 > 0 THEN
                SELECT COUNT(1)
                INTO   V_CNT_5
                FROM   GT_SDPB2_BP_FCST_4 A
                LEFT   OUTER JOIN SCM_MST_SITE B
                ON     A.DIVISION_ID = B.DIVISION_ID
                AND    A.SCM_SITE_ID = B.SCM_SITE_ID
                AND    B.VALID_YN = 'Y'
                WHERE  B.DIVISION_ID IS NULL;
                IF V_CNT_5 > 0 THEN
                    V_LOG_TYPE := 'INVALID';
                    SELECT '[' || A.SCM_SITE_ID || ']' || ' Invalid Sales Site !'
                    INTO   V_LOG_MESSAGE
                    FROM   GT_SDPB2_BP_FCST_4 A
                    LEFT   OUTER JOIN SCM_MST_SITE B
                    ON     A.DIVISION_ID = B.DIVISION_ID
                    AND    A.SCM_SITE_ID = B.SCM_SITE_ID
                    AND    B.VALID_YN = 'Y'
                    WHERE  B.DIVISION_ID IS NULL FETCH FIRST 1 ROWS ONLY;
            		ROLLBACK; -- 20260930 KBJ 저장시 검사로직 위의 삭제와 수정은 들어가고 검사로직 이후는 에러로 적용안되는 상황 수정
                    OPEN O_RESULT_CURSOR FOR
                    SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_LOG_MESSAGE AS EVENT FROM DUAL;
                    GOTO END_PROC;
                END IF;

                SELECT COUNT(1)
                INTO   V_CNT_6
                FROM   GT_SDPB2_BP_FCST_4 A
                LEFT   OUTER JOIN SCM_MST_SITE_ITEM B
                ON     A.DIVISION_ID = B.DIVISION_ID
                AND    A.SCM_SITE_ID = B.SCM_SITE_ID
                AND    A.PROJECT_CODE = B.PROJECT_CODE
                AND    A.ITEM_ID = B.ITEM_ID
                AND    B.VALID_YN = 'Y'
                WHERE  B.DIVISION_ID IS NULL;
                IF V_CNT_6 > 0 THEN
                    V_LOG_TYPE := 'INVALID';
                    SELECT '[' || RTRIM(A.SCM_SITE_ID) || '/ ' || RTRIM(A.PROJECT_CODE) || '/ ' || RTRIM(A.ITEM_ID) || ']' ||
                           ' Invalid Sales Site/Project Code/Item !'
                    INTO   V_LOG_MESSAGE
                    FROM   GT_SDPB2_BP_FCST_4 A
                    LEFT   OUTER JOIN SCM_MST_SITE_ITEM B
                    ON     A.DIVISION_ID = B.DIVISION_ID
                    AND    A.SCM_SITE_ID = B.SCM_SITE_ID
                    AND    A.PROJECT_CODE = B.PROJECT_CODE
                    AND    A.ITEM_ID = B.ITEM_ID
                    AND    B.VALID_YN = 'Y'
                    WHERE  B.DIVISION_ID IS NULL FETCH FIRST 1 ROWS ONLY;
                	ROLLBACK; -- 20260930 KBJ 저장시 검사로직 위의 삭제와 수정은 들어가고 검사로직 이후는 에러로 적용안되는 상황 수정
                    OPEN O_RESULT_CURSOR FOR
                    SELECT '-1' AS CODE, 'ERR_RTN: - Validation Check' AS MSG, V_LOG_MESSAGE AS EVENT FROM DUAL;
                    GOTO END_PROC;
                END IF;
            END IF;
            -- SITE/SITE ITEM 잘못들어왔을때 강제 에러발생시킴 (END) [c20200722-000060]
            -- -----------------------------------------------------------------------------------------------
            BEGIN
                --======================================================
                -- LOC INSERT (START)
                --======================================================
                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_BP_FCST_4
                    SELECT ACTIVE_FLAG
                          , TMP.DIVISION_ID
                          , TMP.PROJECT_CODE
                          , TMP.PROJECT_NAME
                          , TMP.SCM_SITE_ID
                          , TMP.PLANT_SITE_ID
                          ,TMP.ITEM_ID --,TMP.DOM_EXP
                          , TMP.FCST_TYPE
                          ,TMP.INCOTERMS -- PJ20200138 Incoterms 삭제
                           -- -----------------------------------------------------------------------------------------------
                           -- PJ20200138 item_use, unit_energy 추가 (START)
                          , TMP.ITEM_USE
                          , TMP.UNIT_ENERGY
                           -- PJ20200138 item_use, unit_energy 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          ,'SalesAmt_LOC' MEASURE
                          , TMP.YYYYMM
                          , TMP.CURRENCY
                          ,NVL(FCST.QTY * TMP.QTY, 0)
                           --( SELECT EXCHANGE_PRICE FROM DM_BP_EXCHANGE_RATE  WHERE DIVISION_ID = TMP.DIVISION_ID
                           --  AND YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01' AND UNIT_CURRENCY = TMP.CURRENCY GROUP BY EXCHANGE_PRICE),0)
                           --AS QTY
                           --, ( SELECT CASE WHEN TMP.CURRENCY = 'KRW' THEN TMP.QTY
                           --       ELSE CASE WHEN TMP.CURRENCY = 'USD' THEN NVL(TMP.QTY * ( SELECT EXCHANGE_PRICE FROM DM_BP_EXCHANGE_RATE  WHERE DIVISION_ID = TMP.DIVISION_ID
                           --                                     AND YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01' AND UNIT_CURRENCY = 'USD' GROUP BY EXCHANGE_PRICE),0)
                           --          ELSE CASE WHEN TMP.CURRENCY NOT IN ('KRW','USD') THEN NVL(TMP.QTY * ( SELECT EXCHANGE_PRICE FROM DM_BP_EXCHANGE_RATE  WHERE DIVISION_ID = TMP.DIVISION_ID
                           --                                             AND YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01' AND UNIT_CURRENCY = TMP.CURRENCY GROUP BY EXCHANGE_PRICE),0)
                           --           END
                           --          END
                           --       END )
                           -- -----------------------------------------------------------------------------------------------
                           -- 20190830 추가 (START)
                          , TMP.DEPT_ID
                          , TMP.END_CUSTOMER
                          , TMP.BIZ_TYPE
                          , TMP.CELL_PROD_SITE
                           -- 20190830 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , TMP.CREATED_BY
                          , TMP.LAST_UPDATED_BY
                    FROM   GT_SDPB2_BP_FCST_4 TMP
                    INNER  JOIN DM_PLN_BP_FCST FCST
                    ON     TMP.DIVISION_ID = FCST.DIVISION_ID
                    AND    TMP.PROJECT_CODE = FCST.PROJECT_CODE
                          -- -----------------------------------------------------------------------------------------------
                          -- 20200106 KHSONG 수정 (START)
                          --AND TMP.PROJECT_NAME     = FCST.PROJECT_NAME  -- 주석처리
                    AND    TMP.SCM_SITE_ID = FCST.SCM_SITE_ID -- ADDED
                          -- 20200106 KHSONG 수정 (END)
                          -- -----------------------------------------------------------------------------------------------
                    AND    TMP.PLANT_SITE_ID = FCST.PLANT_SITE_ID
                    AND    TMP.ITEM_ID = FCST.ITEM_ID
                    AND    TMP.CELL_PROD_SITE = FCST.CELL_PROD_SITE
                    AND    TMP.FCST_TYPE = FCST.FCST_TYPE
                    AND    TMP.INCOTERMS = FCST.INCOTERMS -- PJ20200138 Incoterms 삭제
                    AND    TMP.YYYYMM = FCST.YYYYMM
                    AND    TMP.CURRENCY = FCST.CURRENCY
                    AND    FCST.MEASURE IN ('Business_Plan', 'MKT_FCST')
                          -- -----------------------------------------------------------------------------------------------
                          -- 20190830 추가 (START)
                    AND    TMP.DEPT_ID = FCST.DEPT_ID
                    AND    TMP.END_CUSTOMER = FCST.END_CUSTOMER
                    AND    TMP.BIZ_TYPE = FCST.BIZ_TYPE
                          -- 20190830 추가 (END)
                          -- -----------------------------------------------------------------------------------------------
                          -- -----------------------------------------------------------------------------------------------
                          -- PJ20200138 item_use, unit_energy 추가 (START)
                    AND    TMP.ITEM_USE = FCST.ITEM_USE
                    AND    TMP.UNIT_ENERGY = FCST.UNIT_ENERGY
                    -- PJ20200138 item_use, unit_energy 추가 (END)
                    -- -----------------------------------------------------------------------------------------------
                    WHERE  1 = 1
                    AND    TMP.MEASURE = 'LOC';
                --======================================================
                -- LOC INSERT (END)
                --======================================================
                --======================================================
                -- KRW INSERT (START)
                --======================================================
                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_BP_FCST_4
                    SELECT ACTIVE_FLAG
                          , DIVISION_ID
                          , PROJECT_CODE
                          , PROJECT_NAME
                          , SCM_SITE_ID
                          , PLANT_SITE_ID
                          ,ITEM_ID --,DOM_EXP
                          , FCST_TYPE
                          ,INCOTERMS -- PJ20200138 Incoterms 삭제
                           -- -----------------------------------------------------------------------------------------------
                           -- PJ20200138 item_use, unit_energy 추가 (START)
                          , ITEM_USE
                          , UNIT_ENERGY
                           -- PJ20200138 item_use, unit_energy 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          ,'SalesAmt_KRW' AS MEASURE
                          , YYYYMM
                          , CURRENCY
                          , NVL((SELECT CASE
                                          WHEN TMP.CURRENCY = 'KRW' THEN
                                           TMP.QTY
                                          ELSE
                                           CASE
                                               WHEN TMP.CURRENCY = 'USD' THEN
                                                NVL(TMP.QTY * (SELECT EXCHANGE_PRICE
                                                               FROM   DM_BP_EXCHANGE_RATE
                                                               WHERE  DIVISION_ID = TMP.DIVISION_ID
                                                               AND    YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01'
                                                               AND    UNIT_CURRENCY = 'USD'
                                                               GROUP  BY EXCHANGE_PRICE)
                                                   ,0)
                                               ELSE
                                                CASE
                                                    WHEN TMP.CURRENCY NOT IN ('KRW', 'USD') THEN
                                                     NVL(TMP.QTY * (SELECT EXCHANGE_PRICE
                                                                    FROM   DM_BP_EXCHANGE_RATE
                                                                    WHERE  DIVISION_ID = TMP.DIVISION_ID
                                                                    AND    YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01'
                                                                    AND    UNIT_CURRENCY = TMP.CURRENCY
                                                                    GROUP  BY EXCHANGE_PRICE)
                                                        ,0)
                                                END
                                           END
                                      END
                               FROM   DUAL)
                              ,0)
                           -- -----------------------------------------------------------------------------------------------
                           -- 20190830 추가 (START)
                          , DEPT_ID
                          , END_CUSTOMER
                          , BIZ_TYPE
                          , CELL_PROD_SITE
                           -- 20190830 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , CREATED_BY
                          , LAST_UPDATED_BY
                    FROM   GT_SDPB2_BP_FCST_4 TMP
                    WHERE  TMP.MEASURE = 'SalesAmt_LOC';
                --======================================================
                -- KRW INSERT (END)
                --======================================================
                --======================================================
                -- USD INSERT (START)
                --======================================================
                -- 20190906
                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_BP_FCST_4
                    SELECT ACTIVE_FLAG
                          , DIVISION_ID
                          , PROJECT_CODE
                          , PROJECT_NAME
                          , SCM_SITE_ID
                          , PLANT_SITE_ID
                          ,ITEM_ID --,DOM_EXP
                          , FCST_TYPE
                          ,INCOTERMS -- PJ20200138 Incoterms 삭제
                           -- -----------------------------------------------------------------------------------------------
                           -- PJ20200138 item_use, unit_energy 추가 (START)
                          , ITEM_USE
                          , UNIT_ENERGY
                           -- PJ20200138 item_use, unit_energy 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          ,'SalesAmt_USD' AS MEASURE
                          , YYYYMM
                          , CURRENCY
                          , NVL((SELECT CASE
                                          WHEN TMP.CURRENCY = 'KRW' THEN
                                           NVL(TMP.QTY / (SELECT EXCHANGE_PRICE
                                                          FROM   DM_BP_EXCHANGE_RATE
                                                          WHERE  DIVISION_ID = TMP.DIVISION_ID
                                                          AND    YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01'
                                                          AND    UNIT_CURRENCY = 'USD'
                                                          GROUP  BY EXCHANGE_PRICE)
                                              ,0)
                                          ELSE
                                           CASE
                                               WHEN TMP.CURRENCY = 'USD' THEN
                                                TMP.QTY
                                               ELSE
                                                CASE
                                                    WHEN TMP.CURRENCY NOT IN ('KRW', 'USD') -- KRW산출후 / USD
                                                     THEN
                                                     NVL(TMP.QTY * (SELECT EXCHANGE_PRICE
                                                                    FROM   DM_BP_EXCHANGE_RATE
                                                                    WHERE  DIVISION_ID = TMP.DIVISION_ID
                                                                    AND    YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01'
                                                                    AND    UNIT_CURRENCY = TMP.CURRENCY
                                                                    GROUP  BY EXCHANGE_PRICE)
                                                        ,0) / (SELECT EXCHANGE_PRICE
                                                               FROM   DM_BP_EXCHANGE_RATE
                                                               WHERE  DIVISION_ID = TMP.DIVISION_ID
                                                               AND    YYYYMMDD = SUBSTR(TMP.YYYYMM, 1, 6) || '01'
                                                               AND    UNIT_CURRENCY = 'USD'
                                                               GROUP  BY EXCHANGE_PRICE)
                                                END
                                           END
                                      END
                               FROM   DUAL)
                              ,0)
                           -- -----------------------------------------------------------------------------------------------
                           -- 20190830 추가 (START)
                          , DEPT_ID
                          , END_CUSTOMER
                          , BIZ_TYPE
                          , CELL_PROD_SITE
                           -- 20190830 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , CREATED_BY
                          , LAST_UPDATED_BY
                    FROM   GT_SDPB2_BP_FCST_4 TMP
                    WHERE  TMP.MEASURE = 'SalesAmt_LOC';
            END;
            DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A008-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));

            BEGIN
                SELECT COUNT(1) INTO N_INSERT_COUNT FROM GT_SDPB2_BP_FCST_4 WHERE MEASURE = 'SalesAmt_LOC';
            END;

            BEGIN
                INSERT /*+ NO_PARALLEL */
                INTO GT_SDPB2_DM_PLN_BP_FCST_X_4
                    (DIVISION_ID
                    , PROJECT_CODE
                    , PROJECT_NAME
                    , SCM_SITE_ID
                    , PLANT_SITE_ID
                    ,ITEM_ID --,DOM_EXP
                    , FCST_TYPE
                    ,INCOTERMS -- PJ20200138 Incoterms 삭제
                     -- -----------------------------------------------------------------------------------------------
                     -- PJ20200138 item_use, unit_energy 추가 (START)
                    , ITEM_USE
                    , UNIT_ENERGY
                     -- PJ20200138 item_use, unit_energy 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , MEASURE
                    , YYYYMM
                    , CURRENCY
                    , QTY
                     -- -----------------------------------------------------------------------------------------------
                     -- 20190830 추가 (START)
                    , DEPT_ID
                    , END_CUSTOMER
                    , BIZ_TYPE
                    ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                     -- 20190830 추가 (END)
                     -- -----------------------------------------------------------------------------------------------
                    , CREATED_BY
                    , LAST_UPDATED_BY)
                    SELECT DIVISION_ID
                          , PROJECT_CODE
                          , PROJECT_NAME
                          , SCM_SITE_ID
                          , PLANT_SITE_ID
                          ,ITEM_ID --,DOM_EXP
                          , FCST_TYPE
                          ,INCOTERMS -- PJ20200138 Incoterms 삭제
                           -- -----------------------------------------------------------------------------------------------
                           -- PJ20200138 item_use, unit_energy 추가 (START)
                          , ITEM_USE
                          , UNIT_ENERGY
                           -- PJ20200138 item_use, unit_energy 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , MEASURE
                          , YYYYMM
                          , CURRENCY
                          ,NVL(QTY, 0)
                           -- -----------------------------------------------------------------------------------------------
                           -- 20190830 추가 (START)
                          , DEPT_ID
                          , END_CUSTOMER
                          , BIZ_TYPE
                          ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                           -- 20190830 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , CREATED_BY
                          , LAST_UPDATED_BY
                    FROM   GT_SDPB2_BP_FCST_4
                    WHERE  1 = 1;

                -- ----------------------------------------------------------------
                /* [2018-03-19][CURSOR를 이용해 HISTORY TABLE ADD
                  방법1 : PROCEDURE CALL
                  방법2 : 바로입력
                */
                -- ----------------------------------------------------------------
                -- 커서를 이용해 DIVISION_ID 만큼 LOOP
                -- SAVE_DM_PLN_BP_FCST_CUR CURSOR FAST_FORWARD FOR
                --OPEN O_RC9 FOR
                --SELECT DIVISION_ID, PROJECT_CODE, PROJECT_NAME, SCM_SITE_ID, PLANT_SITE_ID, ITEM_ID--,DOM_EXP
                --    , FCST_TYPE, INCOTERMS -- PJ20200138 Incoterms 삭제
                --    -- -----------------------------------------------------------------------------------------------
                --    -- PJ20200138 item_use, unit_energy 추가 (START)
                --    , ITEM_USE, UNIT_ENERGY
                --    -- PJ20200138 item_use, unit_energy 추가 (END)
                --    -- -----------------------------------------------------------------------------------------------
                --    , MEASURE, YYYYMM, CURRENCY, QTY
                --    -- -----------------------------------------------------------------------------------------------
                --    -- 20190830 추가 (START)
                --    , DEPT_ID, END_CUSTOMER, BIZ_TYPE, CELL_PROD_SITE--,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                --    -- 20190830 추가 (END)
                --    -- -----------------------------------------------------------------------------------------------
                --    , CREATED_BY, LAST_UPDATED_BY
                --FROM GT_SDPB2_BP_FCST_4
                --WHERE 1=1;

                FOR CUR_REC IN (SELECT DIVISION_ID
                                      , PROJECT_CODE
                                      , PROJECT_NAME
                                      , SCM_SITE_ID
                                      , PLANT_SITE_ID
                                      ,ITEM_ID --,DOM_EXP
                                      , FCST_TYPE
                                      ,INCOTERMS -- PJ20200138 Incoterms 삭제
                                       -- -----------------------------------------------------------------------------------------------
                                       -- PJ20200138 item_use, unit_energy 추가 (START)
                                      , ITEM_USE
                                      , UNIT_ENERGY
                                       -- PJ20200138 item_use, unit_energy 추가 (END)
                                       -- -----------------------------------------------------------------------------------------------
                                      , MEASURE
                                      , YYYYMM
                                      , CURRENCY
                                      , QTY
                                       -- -----------------------------------------------------------------------------------------------
                                       -- 20190830 추가 (START)
                                      , DEPT_ID
                                      , END_CUSTOMER
                                      , BIZ_TYPE
                                      ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                                       -- 20190830 추가 (END)
                                       -- -----------------------------------------------------------------------------------------------
                                      , CREATED_BY
                                      , LAST_UPDATED_BY
                                FROM   (SELECT DIVISION_ID
                                              , PROJECT_CODE
                                              , PROJECT_NAME
                                              , SCM_SITE_ID
                                              , PLANT_SITE_ID
                                              ,ITEM_ID --,DOM_EXP
                                              , FCST_TYPE
                                              ,INCOTERMS -- PJ20200138 Incoterms 삭제
                                               -- -----------------------------------------------------------------------------------------------
                                               -- PJ20200138 item_use, unit_energy 추가 (START)
                                              , ITEM_USE
                                              , UNIT_ENERGY
                                               -- PJ20200138 item_use, unit_energy 추가 (END)
                                               -- -----------------------------------------------------------------------------------------------
                                              , MEASURE
                                              , YYYYMM
                                              , CURRENCY
                                              , QTY
                                               -- -----------------------------------------------------------------------------------------------
                                               -- 20190830 추가 (START)
                                              , DEPT_ID
                                              , END_CUSTOMER
                                              , BIZ_TYPE
                                              ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                                               -- 20190830 추가 (END)
                                               -- -----------------------------------------------------------------------------------------------
                                              , CREATED_BY
                                              , LAST_UPDATED_BY
                                               --UNIQUE ERROR 2026-03-19 김준규 추가
                                              ,ROW_NUMBER() OVER(PARTITION BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, FCST_TYPE, MEASURE, PLANT_SITE_ID, DEPT_ID, END_CUSTOMER, BIZ_TYPE, YYYYMM, CURRENCY, ITEM_USE, UNIT_ENERGY, INCOTERMS, CELL_PROD_SITE ORDER BY YYYYMM DESC) RNUM
                                        FROM   GT_SDPB2_BP_FCST_4
                                        WHERE  1 = 1) X
                                WHERE  RNUM = 1
                                      --UNIQUE ERROR 2026-03-19 김준규 추가
                                /* 2026-09-30 KBJ 기존 계획 수정 이력 남지않는 현상 수정
                                /*AND    NOT EXISTS (SELECT 1
                                        FROM   DM_PLN_BP_FCST_H DPBF
                                        WHERE  1 = 1
                                        AND    X.DIVISION_ID = DPBF.DIVISION_ID
                                        AND    X.PROJECT_CODE = DPBF.PROJECT_CODE
                                        AND    X.SCM_SITE_ID = DPBF.SCM_SITE_ID
                                        AND    X.ITEM_ID = DPBF.ITEM_ID
                                        AND    X.FCST_TYPE = DPBF.FCST_TYPE
                                        AND    X.MEASURE = DPBF.MEASURE
                                        AND    X.PLANT_SITE_ID = DPBF.PLANT_SITE_ID
                                        AND    X.DEPT_ID = DPBF.DEPT_ID
                                        AND    X.END_CUSTOMER = DPBF.END_CUSTOMER
                                        AND    X.BIZ_TYPE = DPBF.BIZ_TYPE
                                        AND    X.YYYYMM = DPBF.YYYYMM
                                        AND    X.CURRENCY = DPBF.CURRENCY
                                        AND    X.ITEM_USE = DPBF.ITEM_USE
                                        AND    X.UNIT_ENERGY = DPBF.UNIT_ENERGY
                                        AND    X.INCOTERMS = DPBF.INCOTERMS
                                        AND    X.CELL_PROD_SITE = DPBF.CELL_PROD_SITE)*/
                                ) LOOP
                    V_DIVISION_ID     := CUR_REC.DIVISION_ID;
                    V_PROJECT_CODE    := CUR_REC.PROJECT_CODE;
                    V_PROJECT_NAME    := CUR_REC.PROJECT_NAME;
                    V_SCM_SITE_ID     := CUR_REC.SCM_SITE_ID;
                    V_PLANT_SITE_ID   := CUR_REC.PLANT_SITE_ID;
                    V_ITEM_ID         := CUR_REC.ITEM_ID;
                    V_FCST_TYPE       := CUR_REC.FCST_TYPE;
                    V_INCOTERMS       := CUR_REC.INCOTERMS;
                    V_ITEM_USE        := CUR_REC.ITEM_USE;
                    V_UNIT_ENERGY     := CUR_REC.UNIT_ENERGY;
                    V_MEASURE         := CUR_REC.MEASURE;
                    V_YYYYMM          := CUR_REC.YYYYMM;
                    V_CURRENCY        := CUR_REC.CURRENCY;
                    V_QTY             := CUR_REC.QTY;
                    V_DEPT_ID         := CUR_REC.DEPT_ID;
                    V_END_CUSTOMER    := CUR_REC.END_CUSTOMER;
                    V_BIZ_TYPE        := CUR_REC.BIZ_TYPE;
                    V_CELL_PROD_SITE  := CUR_REC.CELL_PROD_SITE;
                    V_CREATED_BY      := CUR_REC.CREATED_BY;
                    V_LAST_UPDATED_BY := CUR_REC.LAST_UPDATED_BY;
                    SELECT SEQ1_DM_PLN_BP_FCST_H.NEXTVAL INTO N_HISTORY_SEQ FROM DUAL;
                    --======================================================
                    -- HISTORY INSERT (START)
                    --======================================================
                    INSERT INTO DM_PLN_BP_FCST_H
                        (HISTORY_SEQ
                        , ACTIVE_FLAG
                        , DIVISION_ID
                        , PROJECT_CODE
                        , PROJECT_NAME
                        , SCM_SITE_ID
                        , PLANT_SITE_ID
                        , ITEM_ID
                        , DOM_EXP
                        , FCST_TYPE
                         -- -----------------------------------------------------------------------------------------------
                         -- PJ20200138 item_use, unit_energy 추가 (START)
                        , ITEM_USE
                        , UNIT_ENERGY
                         -- PJ20200138 item_use, unit_energy 추가 (END)
                         -- -----------------------------------------------------------------------------------------------
                        , INCOTERMS
                        , MEASURE
                        , YYYYMM
                        , CURRENCY
                        ,QTY -- PJ20200138 Incoterms 삭제
                        , CREATED_BY
                        , CREATION_DATE
                        , LAST_UPDATED_BY
                        , LAST_UPDATE_DATE
                         -- -----------------------------------------------------------------------------------------------
                         -- 20190830 추가 (START)
                        , DEPT_ID
                        , END_CUSTOMER
                        , BIZ_TYPE
                        ,CELL_PROD_SITE --,CELL_PER_PACK,CELL_PER_MODULE,MODULE_PER_PACK
                         -- 20190830 추가 (END)
                         -- -----------------------------------------------------------------------------------------------
                         )
                    VALUES
                        (N_HISTORY_SEQ
                        , V_ACTIVE_FLAG
                        , V_DIVISION_ID
                        , V_PROJECT_CODE
                        , V_PROJECT_NAME
                        , V_SCM_SITE_ID
                        ,NVL(NULLIF(RTRIM(V_PLANT_SITE_ID),''), '/')
                        , V_ITEM_ID
                        ,''
                        , V_FCST_TYPE
                         -- -----------------------------------------------------------------------------------------------
                         -- PJ20200138 item_use, unit_energy 추가 (START)
                        ,NVL(V_ITEM_USE, '-')
                        , V_UNIT_ENERGY
                         -- PJ20200138 item_use, unit_energy 추가 (END)
                         -- -----------------------------------------------------------------------------------------------
                        , V_INCOTERMS
                        , V_MEASURE
                        , V_YYYYMM
                        , V_CURRENCY
                        ,NVL(V_QTY, 0) -- PJ20200138 Incoterms 삭제
                        , V_CREATED_BY
                        , SYSDATE
                        , V_LAST_UPDATED_BY
                        , SYSDATE
                         -- -----------------------------------------------------------------------------------------------
                         -- 20190830 추가 (START)
                        ,NVL(NULLIF(RTRIM(V_DEPT_ID),''), '/')
                        ,NVL(NULLIF(RTRIM(V_END_CUSTOMER),''), '/')
                        ,NVL(NULLIF(RTRIM(V_BIZ_TYPE),''), '/')
                        ,NVL(NULLIF(RTRIM(V_CELL_PROD_SITE),''), '/') --,v_CELL_PER_PACK,v_CELL_PER_MODULE,v_MODULE_PER_PACK
                         -- 20190830 추가 (END)
                         -- -----------------------------------------------------------------------------------------------
                         );
                    --======================================================
                -- HISTORY INSERT (END)
                --======================================================
                --FETCH SAVE_DM_PLN_BP_FCST_CUR INTO v_DIVISION_ID, v_PROJECT_CODE, v_PROJECT_NAME, v_SCM_SITE_ID, v_PLANT_SITE_ID, v_ITEM_ID--,v_DOM_EXP
                --                     , v_FCST_TYPE, v_INCOTERMS -- PJ20200138 Incoterms 삭제
                --                     -- -----------------------------------------------------------------------------------------------
                --                     -- PJ20200138 item_use, unit_energy 추가 (START)
                --                     , v_ITEM_USE, v_UNIT_ENERGY
                --                     -- PJ20200138 item_use, unit_energy 추가 (END)
                --                     -- -----------------------------------------------------------------------------------------------
                --                     , v_MEASURE, v_YYYYMM, v_CURRENCY, v_QTY
                --                     -- -----------------------------------------------------------------------------------------------
                --                     -- 20190830 추가 (START)
                --                     , v_DEPT_ID, v_END_CUSTOMER, v_BIZ_TYPE, v_CELL_PROD_SITE--,v_CELL_PER_PACK--,v_CELL_PER_MODULE--,v_MODULE_PER_PACK
                --                     -- 20190830 추가 (END)
                --                     -- -----------------------------------------------------------------------------------------------
                --                     , v_CREATED_BY, v_LAST_UPDATED_BY
                END LOOP;

                --CLOSE SAVE_DM_PLN_BP_FCST_CUR
                --DEALLOCATE SAVE_DM_PLN_BP_FCST_CUR
            END;
            --======================================================
            -- INPUT된 Business_Plan MEASURE INSERT (END)
            --======================================================
        END;
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A009-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));

        --======================================================
        -- DELETE (START)
        --======================================================

        DELETE FROM DM_PLN_BP_FCST
        WHERE  (SELECT COUNT(1)
                FROM   GT_SDPB2_DM_PLN_BP_FCST_X_4
                WHERE  1 = 1
                AND    DM_PLN_BP_FCST.DIVISION_ID = DIVISION_ID
                AND    DM_PLN_BP_FCST.PROJECT_CODE = PROJECT_CODE
                      --AND DM_PLN_BP_FCST.PROJECT_NAME = PROJECT_NAME
                AND    DM_PLN_BP_FCST.SCM_SITE_ID = SCM_SITE_ID
                AND    DM_PLN_BP_FCST.PLANT_SITE_ID = PLANT_SITE_ID
                AND    DM_PLN_BP_FCST.ITEM_ID = ITEM_ID
                AND    DM_PLN_BP_FCST.CELL_PROD_SITE = CELL_PROD_SITE
                AND    DM_PLN_BP_FCST.FCST_TYPE = FCST_TYPE
                AND    DM_PLN_BP_FCST.INCOTERMS = INCOTERMS -- PJ20200138 Incoterms 삭제
                      -- -----------------------------------------------------------------------------------------------
                      -- PJ20200138 item_use, unit_energy 추가 (START)
                AND    DM_PLN_BP_FCST.ITEM_USE = ITEM_USE
                AND    DM_PLN_BP_FCST.UNIT_ENERGY = UNIT_ENERGY
                      -- PJ20200138 item_use, unit_energy 추가 (END)
                      -- -----------------------------------------------------------------------------------------------
                AND    DM_PLN_BP_FCST.MEASURE = MEASURE
                AND    DM_PLN_BP_FCST.YYYYMM = YYYYMM
                      -- -----------------------------------------------------------------------------------------------
                      -- 20190830 추가 (START)
                AND    DM_PLN_BP_FCST.DEPT_ID = DEPT_ID
                AND    DM_PLN_BP_FCST.END_CUSTOMER = END_CUSTOMER
                AND    DM_PLN_BP_FCST.BIZ_TYPE = BIZ_TYPE
                      -- 20190830 추가 (END)
                      -- -----------------------------------------------------------------------------------------------
                AND    DM_PLN_BP_FCST.CURRENCY = CURRENCY -- 20190916 KHSONG ADDED
                ) > 0;
        --======================================================
        --======================================================
        -- DELETE (END)
        --======================================================
        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A010-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        INSERT INTO DM_PLN_BP_FCST
            (DIVISION_ID
            , PROJECT_CODE
            , PROJECT_NAME
            , SCM_SITE_ID
            , PLANT_SITE_ID
            , ITEM_ID
            , DOM_EXP
            , FCST_TYPE
            ,INCOTERMS -- PJ20200138 Incoterms 삭제
             -- -----------------------------------------------------------------------------------------------
             -- PJ20200138 item_use, unit_energy 추가 (START)
            , ITEM_USE
            , UNIT_ENERGY
             -- PJ20200138 item_use, unit_energy 추가 (END)
             -- -----------------------------------------------------------------------------------------------
            , MEASURE
            , YYYYMM
            , CURRENCY
            , QTY
             -- -----------------------------------------------------------------------------------------------
             -- 20190830 추가 (START)
            , DEPT_ID
            , END_CUSTOMER
            , BIZ_TYPE
            ,CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
             -- 20190830 추가 (END)
             -- -----------------------------------------------------------------------------------------------
            , CREATED_BY
            , CREATION_DATE
            , LAST_UPDATED_BY
            , LAST_UPDATE_DATE)
            SELECT NVL(NULLIF(RTRIM(DIVISION_ID),''), '/')
                  ,NVL(NULLIF(RTRIM(PROJECT_CODE),''), '/')
                  , PROJECT_NAME
                  ,NVL(NULLIF(RTRIM(SCM_SITE_ID),''), '/')
                  ,NVL(NULLIF(RTRIM(PLANT_SITE_ID),''), '/') AS PLANT_SITE_ID
                  ,NVL(NULLIF(RTRIM(ITEM_ID),''), '/')
                  ,'' AS DOM_EXP
                  ,NVL(NULLIF(RTRIM(FCST_TYPE),''), '/')
                  ,NVL(NULLIF(RTRIM(INCOTERMS),''), '/') -- PJ20200138 Incoterms 삭제
                   -- -----------------------------------------------------------------------------------------------
                   -- PJ20200138 item_use, unit_energy 추가 (START)
                  ,NVL(NULLIF(RTRIM(ITEM_USE),''), '/') AS ITEM_USE
                  , UNIT_ENERGY
                   -- PJ20200138 item_use, unit_energy 추가 (END)
                   -- -----------------------------------------------------------------------------------------------
                  ,NVL(NULLIF(RTRIM(MEASURE),''), '/')
                  ,NVL(NULLIF(RTRIM(YYYYMM),''), '/')
                  ,NVL(NULLIF(RTRIM(CURRENCY),''), '/')
                  , QTY
                   -- -----------------------------------------------------------------------------------------------
                   -- 20190830 추가 (START)
                  ,NVL(NULLIF(RTRIM(DEPT_ID),''), '/') AS DEPT_ID
                  ,NVL(NULLIF(RTRIM(END_CUSTOMER),''), '/') AS END_CUSTOMER
                  ,NVL(NULLIF(RTRIM(BIZ_TYPE),''), '/') AS BIZ_TYPE
                  ,NVL(NULLIF(RTRIM(CELL_PROD_SITE),''), '/') AS CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                   -- 20190830 추가 (END)
                   -- -----------------------------------------------------------------------------------------------
                  , CREATED_BY
                  , CREATION_DATE
                  , LAST_UPDATED_BY
                  , LAST_UPDATE_DATE
            FROM   (SELECT DIVISION_ID
                          , PROJECT_CODE
                          , PROJECT_NAME
                          , SCM_SITE_ID
                          ,NVL(PLANT_SITE_ID, '/') AS PLANT_SITE_ID
                          , ITEM_ID
                          ,'' AS DOM_EXP
                          , FCST_TYPE
                          ,INCOTERMS -- PJ20200138 Incoterms 삭제
                           -- -----------------------------------------------------------------------------------------------
                           -- PJ20200138 item_use, unit_energy 추가 (START)
                          ,NVL(ITEM_USE, '/') AS ITEM_USE
                          , UNIT_ENERGY
                           -- PJ20200138 item_use, unit_energy 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , MEASURE
                          , YYYYMM
                          , CURRENCY
                          , QTY
                           -- -----------------------------------------------------------------------------------------------
                           -- 20190830 추가 (START)
                          ,NVL(DEPT_ID, '/') AS DEPT_ID
                          ,NVL(END_CUSTOMER, '/') AS END_CUSTOMER
                          ,NVL(BIZ_TYPE, '/') AS BIZ_TYPE
                          ,NVL(CELL_PROD_SITE, '/') AS CELL_PROD_SITE --,CELL_PER_PACK--,CELL_PER_MODULE--,MODULE_PER_PACK
                           -- 20190830 추가 (END)
                           -- -----------------------------------------------------------------------------------------------
                          , CREATED_BY
                          , SYSDATE         AS CREATION_DATE
                          , LAST_UPDATED_BY
                          , SYSDATE         AS LAST_UPDATE_DATE
                           --UNIQUE ERROR 2026-03-19 김준규 추가
                          ,ROW_NUMBER() OVER(PARTITION BY DIVISION_ID, PROJECT_CODE, SCM_SITE_ID, ITEM_ID, FCST_TYPE, MEASURE, PLANT_SITE_ID, DEPT_ID, END_CUSTOMER, BIZ_TYPE, YYYYMM, CURRENCY, ITEM_USE, UNIT_ENERGY, INCOTERMS, CELL_PROD_SITE ORDER BY YYYYMM DESC) RNUM
                    FROM   GT_SDPB2_DM_PLN_BP_FCST_X_4
                    WHERE  1 = 1) X
            WHERE  RNUM = 1
                  --UNIQUE ERROR 2026-03-19 김준규 추가
            AND    NOT EXISTS (SELECT 1
                    FROM   DM_PLN_BP_FCST DPBF
                    WHERE  1 = 1
                    AND    X.DIVISION_ID = DPBF.DIVISION_ID
                    AND    X.PROJECT_CODE = DPBF.PROJECT_CODE
                    AND    X.SCM_SITE_ID = DPBF.SCM_SITE_ID
                    AND    X.ITEM_ID = DPBF.ITEM_ID
                    AND    X.FCST_TYPE = DPBF.FCST_TYPE
                    AND    X.MEASURE = DPBF.MEASURE
                    AND    X.PLANT_SITE_ID = DPBF.PLANT_SITE_ID
                    AND    X.DEPT_ID = DPBF.DEPT_ID
                    AND    X.END_CUSTOMER = DPBF.END_CUSTOMER
                    AND    X.BIZ_TYPE = DPBF.BIZ_TYPE
                    AND    X.YYYYMM = DPBF.YYYYMM
                    AND    X.CURRENCY = DPBF.CURRENCY
                    AND    X.ITEM_USE = DPBF.ITEM_USE
                    AND    X.UNIT_ENERGY = DPBF.UNIT_ENERGY
                    AND    X.INCOTERMS = DPBF.INCOTERMS
                    AND    X.CELL_PROD_SITE = DPBF.CELL_PROD_SITE)

            ;

        -- PK UPDATE 를 위해서 들어온경우 UPDATE 처리 후 바로 빠짐
        <<END_PKUPDATE>>
        NULL;

        <<END_PROC>>
        NULL;

        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' : A011-- :' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
        --======================================================
        -- 트랜잭션 (COMMIT)
        --======================================================
        COMMIT;
        -- -----------------------------------------------------------------------------------------
        -- END TRY
        -- -----------------------------------------------------------------------------------------
        -- 수행결과 성공여부 DISPLAY
        IF V_LOG_TYPE IS NULL OR V_LOG_TYPE NOT IN ('ERROR', 'INVALID') THEN
            --======================================================
            -- 종료 LOG (START)
            --======================================================
            V_LOG_TYPE    := 'END';
            V_LOG_MESSAGE := '########## END of procedure ##########';
            V_DESCRIPTION := 'delete_count= ' || TO_CHAR(N_DEL_COUNT) || ' / insert_count= ' || TO_CHAR(N_INSERT_COUNT);
            D_EVENT_DATE  := SYSTIMESTAMP;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE, P_IN_PARA_DATA => V_IN_PARA_DATA);

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

        END IF;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            -- -----------------------------------------------------------------------------------------
            -- ROLLBACK
            --======================================================
            -- 트랜잭션 (END)
            --======================================================
            -- ERROR LOG VALUE SAVE
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := 'ERROR_LINE : ' || TO_CHAR(NULL);
            D_EVENT_DATE  := SYSTIMESTAMP;
            V_LOG_MESSAGE := '[' || TO_CHAR(SQLCODE) || ']' || SQLERRM; /*-- 에러메시지 DISPLAY --*/
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                , V_LOG_TYPE
                                , N_LOG_COUNT
                                , V_LOG_MESSAGE
                                , V_DESCRIPTION
                                , D_EVENT_DATE
                                ,P_IN_PARA_DATA  => V_IN_PARA_DATA
                                ,P_SQL_ERR_CODE  => SQLCODE
                                ,P_SQL_ERR_MSG   => SQLERRM
                                ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
            -- -----------------------------------------------------------------------------------------
            -- END CATCH
            -- -----------------------------------------------------------------------------------------
            /* 원본 : RAISE_APPLICATION_ERROR(-20001, '[' || ... || ' / PARAMS=' || V_IN_PARA_DATA); */
            RAISE_APPLICATION_ERROR(-20001
                                   ,SUBSTR('[' || $$PLSQL_UNIT || '.' || 'P_DMF0042_SAVE_DM_PLN_BP_FCST' || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM ||
                                    ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA, 1, 1900));
    END P_DMF0042_SAVE_DM_PLN_BP_FCST;