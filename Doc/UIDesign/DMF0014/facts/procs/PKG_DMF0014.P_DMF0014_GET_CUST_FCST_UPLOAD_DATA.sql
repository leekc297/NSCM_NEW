PROCEDURE P_DMF0014_GET_CUST_FCST_UPLOAD_DATA
    (
        P_DIVISION_ID    VARCHAR2
       ,P_DEPT_ID        VARCHAR2
       ,P_END_CUSTOMER   VARCHAR2
       ,P_SCM_SITE_ID    VARCHAR2
       ,P_PLANT_SITE_ID  VARCHAR2
       ,P_PROJECT_CODE   VARCHAR2
       ,P_ITEM_ID        VARCHAR2
       ,P_START_YYYYMMDD VARCHAR2
       ,P_END_YYYYMMDD   VARCHAR2
       ,P_BUCKET_TYPE    VARCHAR2
       ,P_DOM_EXP        VARCHAR2
       ,P_CREATED_BY     VARCHAR2
       , --, p_debug OUT VARCHAR2
        P_USERINFO       VARCHAR2
       ,P_USER_ID        VARCHAR2
       ,P_MENU_ID        VARCHAR2
       ,O_RC1            OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR  OUT SYS_REFCURSOR
    )
    /*
         DMF0014_GET_CUST_FCST_UPLOAD_DATA(p_division_id='81', p_dept_id='ALL', p_end_customer='ALL', p_scm_site_id='ALL', p_plant_site_id='ALL', p_project_code = NULL);
         , p_item_id = NULL, p_start_yyyymmdd='20230904', p_end_yyyymmdd='20240310', p_bucket_type='WEEKLY', p_dom_exp='ALL', p_created_by='chano0612', p_userinfo='ADMIN'
        */
     AS

        V_PROGRAM_NAME   VARCHAR2(200) := $$PLSQL_UNIT;
        V_SQL_TEXT       CLOB;  -- [CLOB FIX 07-06] 32767->CLOB (GET DAILY 184col>32767)
        V_ITERATION      CLOB;  -- [CLOB FIX 07-06] 4000->CLOB (GET WEEKLY 27col 누적>4000 ORA-06502)
        V_COLUMN_TEXT    VARCHAR2(200 CHAR);
        V_COLUMN_NAME    VARCHAR2(50 CHAR);
        V_YYYYMMDD       VARCHAR2(8 CHAR);
        V_START_YYYYMMDD VARCHAR2(8 CHAR);
        V_GROUP_ID       VARCHAR2(50 CHAR) := NULL;
        V_CNT_1          INTEGER := 0;
        V_IN_PARA_DATA   VARCHAR2(4000);
        V_STEP           VARCHAR2(4000 CHAR) := NULL;
        V_LOG_TYPE       VARCHAR2(20) := NULL;
        N_LOG_COUNT      NUMBER := 0;
        V_LOG_MESSAGE    VARCHAR2(4000 CHAR) := NULL;
        V_DESCRIPTION    VARCHAR2(4000 CHAR) := NULL;
        D_EVENT_DATE     DATE := SYSDATE;
        V_PROC_INPUT     CLOB := NULL;
        V_SQL_CODE       VARCHAR2(100) := NULL;
        V_SQL_ERRMSG     VARCHAR2(4000 CHAR) := NULL;
        V_BACKTRACE      VARCHAR2(4000 CHAR) := NULL;
    BEGIN

        IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
            V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1) (2);
        END IF;

-- 2026.11.13 POJ 예외 기록 입력값 — 다중 선택 6칸은 앞 100자 + 「...(이하 생략 · 선택 N건)」 표시(VARCHAR2(4000) 초과로 조회 자체가 ORA-06502) (START)
        -- V_IN_PARA_DATA := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID
                                     -- ,'p_dept_id' VALUE P_DEPT_ID
                                     -- ,'p_end_customer' VALUE P_END_CUSTOMER
                                     -- ,'p_scm_site_id' VALUE P_SCM_SITE_ID
                                     -- ,'p_plant_site_id' VALUE P_PLANT_SITE_ID
                                     -- ,'p_project_code' VALUE P_PROJECT_CODE
                                     -- ,'p_item_id' VALUE P_ITEM_ID
                                     -- ,'p_start_yyyymmdd' VALUE P_START_YYYYMMDD
                                     -- ,'p_end_yyyymmdd' VALUE P_END_YYYYMMDD
                                     -- ,'p_bucket_type' VALUE P_BUCKET_TYPE
                                     -- ,'p_dom_exp' VALUE P_DOM_EXP
                                     -- ,'p_created_by' VALUE P_CREATED_BY);
        V_IN_PARA_DATA := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID
                                     ,'p_dept_id' VALUE SUBSTR(P_DEPT_ID, 1, 100) || CASE WHEN LENGTH(P_DEPT_ID) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_DEPT_ID, ',') + 1) || '건)' END
                                     ,'p_end_customer' VALUE SUBSTR(P_END_CUSTOMER, 1, 100) || CASE WHEN LENGTH(P_END_CUSTOMER) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_END_CUSTOMER, ',') + 1) || '건)' END
                                     ,'p_scm_site_id' VALUE SUBSTR(P_SCM_SITE_ID, 1, 100) || CASE WHEN LENGTH(P_SCM_SITE_ID) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_SCM_SITE_ID, ',') + 1) || '건)' END
                                     ,'p_plant_site_id' VALUE SUBSTR(P_PLANT_SITE_ID, 1, 100) || CASE WHEN LENGTH(P_PLANT_SITE_ID) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_PLANT_SITE_ID, ',') + 1) || '건)' END
                                     ,'p_project_code' VALUE SUBSTR(P_PROJECT_CODE, 1, 100) || CASE WHEN LENGTH(P_PROJECT_CODE) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_PROJECT_CODE, ',') + 1) || '건)' END
                                     ,'p_item_id' VALUE SUBSTR(P_ITEM_ID, 1, 100) || CASE WHEN LENGTH(P_ITEM_ID) > 100 THEN '...(이하 생략 · 선택 ' || TO_CHAR(REGEXP_COUNT(P_ITEM_ID, ',') + 1) || '건)' END
                                     ,'p_start_yyyymmdd' VALUE P_START_YYYYMMDD
                                     ,'p_end_yyyymmdd' VALUE P_END_YYYYMMDD
                                     ,'p_bucket_type' VALUE P_BUCKET_TYPE
                                     ,'p_dom_exp' VALUE P_DOM_EXP
                                     ,'p_created_by' VALUE P_CREATED_BY);
-- 2026.11.13 POJ 예외 기록 입력값 — 다중 선택 6칸은 앞 100자 + 「...(이하 생략 · 선택 N건)」 표시(VARCHAR2(4000) 초과로 조회 자체가 ORA-06502) (END)
-- 2026.11.13 POJ 다중 선택 조회조건 6칸을 쉼표로 나눠 임시 테이블 GT_DMF0014_PARAM_TOKEN 에 한 번 담음(조회문은 이 테이블을 읽음) (START)
        DELETE
          FROM GT_DMF0014_PARAM_TOKEN;

        INSERT
          INTO GT_DMF0014_PARAM_TOKEN
             ( PARAM_NM
             , TOKEN
             )
        SELECT 'P_DEPT_ID'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_DEPT_ID, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_DEPT_ID, 'ALL') <> 'ALL'
         UNION ALL
        SELECT 'P_END_CUSTOMER'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_END_CUSTOMER, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_END_CUSTOMER, 'ALL') <> 'ALL'
         UNION ALL
        SELECT 'P_SCM_SITE_ID'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_SCM_SITE_ID, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_SCM_SITE_ID, 'ALL') <> 'ALL'
         UNION ALL
        SELECT 'P_PLANT_SITE_ID'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_PLANT_SITE_ID, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_PLANT_SITE_ID, 'ALL') <> 'ALL'
         UNION ALL
        SELECT 'P_PROJECT_CODE'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_PROJECT_CODE, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_PROJECT_CODE, 'ALL') <> 'ALL'
         UNION ALL
        SELECT 'P_ITEM_ID'
             , COLUMN_VALUE
          FROM TABLE(STRING_SPLIT(REPLACE(REPLACE(REPLACE(P_ITEM_ID, CHR(13), ''), CHR(10), ','), '!', ''), ','))
         WHERE NVL(P_ITEM_ID, 'ALL') <> 'ALL';
-- 2026.11.13 POJ 다중 선택 조회조건 6칸을 쉼표로 나눠 임시 테이블 GT_DMF0014_PARAM_TOKEN 에 한 번 담음(조회문은 이 테이블을 읽음) (END)

        IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
            V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1) (2);
        END IF;

        --  v_group_id := 'ADMIN'
        -- ------------------------------------------------------------------------------
        --            20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (BEGIN)
        -- ------------------------------------------------------------------------------
        SELECT COUNT(1)
        INTO   V_CNT_1
        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
        WHERE  LOOKUP_TYPE = 'GET_ADMIN_GROUP'
        AND    VALID_YN = 'Y'
        AND    SEGMENT2 = 'ALL' -- 'ALL'인경우 DM Planner (W/S) 제외 / 주석처리인경우 DM Planner (W/S) 포함
        AND    (SEGMENT1 = P_USERINFO  --[AUTHUNION 2026-10-15] 보유그룹 합집합 판정 (FE groupId 유령 → USER_ID 전달 대응)
                OR SEGMENT1 IN (SELECT G.USER_GR_ID FROM SCM_ADM_USER_GR_MPG_M G
                                WHERE  G.USER_ID IN (P_USERINFO, P_USER_ID, P_CREATED_BY)
                                AND    G.USE_YN = 'Y'));
        IF V_CNT_1 > 0 THEN
            V_GROUP_ID := 'ADMIN';
        END IF;
        -- ------------------------------------------------------------------------------
        --            20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (END)
        -- ------------------------------------------------------------------------------
        SELECT A.BASIS_START_DATE INTO V_START_YYYYMMDD FROM SCM_SYS_CALENDAR_M A WHERE A.BASIS_YYYYMMDD = P_START_YYYYMMDD;

        V_ITERATION := NULL;

        IF P_BUCKET_TYPE = 'DAILY' THEN
            -- c_cust_fcst CURSOR FAST_FORWARD FOR
            FOR REC IN (SELECT 'D_' || BASIS_YYYYMMDD AS COLUMN_NAME, BASIS_YYYYMMDD YYYYMMDD
                        FROM   SCM_SYS_CALENDAR_M A
                        WHERE  A.BASIS_YYYYMMDD >= V_START_YYYYMMDD --TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD')
                        AND    A.BASIS_YYYYMMDD <= P_END_YYYYMMDD --TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 6), 'YYYYMMDD')
                        ORDER  BY COLUMN_NAME) LOOP

                V_COLUMN_NAME := REC.COLUMN_NAME;
                V_YYYYMMDD    := REC.YYYYMMDD;
                V_COLUMN_TEXT := ', SUM(CASE WHEN CP.YYYYMMDD = ''v_yyyymmdd'' THEN CP.QTY ELSE NULL END) AS v_column_name ';

                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_yyyymmdd', V_YYYYMMDD);
                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_column_name', V_COLUMN_NAME);

                V_ITERATION := V_ITERATION || V_COLUMN_TEXT;

            END LOOP;

        ELSIF P_BUCKET_TYPE = 'WEEKLY' THEN
            -- c_cust_fcst CURSOR FAST_FORWARD FOR
            FOR REC IN (SELECT 'D_' || MIN(A.BASIS_START_DATE) COLUMN_NAME, A.ISO_YYYYWW --A.BASIS_YYYYMM + MIN(SUBSTR('00' || TO_CHAR(TO_NUMBER(TO_CHAR(A.BASIS_START_DATE, 'IW')), 'YYYY-MM-DD'), -2)) YYYYMMDD
                        FROM   SCM_SYS_CALENDAR_M A
                        WHERE  A.BASIS_YYYYMMDD >= V_START_YYYYMMDD --TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD')
                        AND    A.BASIS_YYYYMMDD <= P_END_YYYYMMDD --TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 6), 'YYYYMMDD')
                        GROUP  BY A.ISO_YYYYWW, A.WEEK_NAME
                        ORDER  BY COLUMN_NAME) LOOP

                V_COLUMN_NAME := REC.COLUMN_NAME;
                V_YYYYMMDD    := REC.ISO_YYYYWW;

                V_COLUMN_TEXT := ', SUM(CASE WHEN SUBSTR(CP.YYYYMMDD, 1, 4) || LPAD(TO_CHAR(TO_DATE(CP.YYYYMMDD, ''YYYYMMDD''), ''IW''), 2, ''0'') = ''v_yyyymmdd'' THEN CP.QTY ELSE NULL END) AS v_column_name ';

                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_yyyymmdd', V_YYYYMMDD);
                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_column_name', V_COLUMN_NAME);

                V_ITERATION := V_ITERATION || V_COLUMN_TEXT;

            END LOOP;

        ELSIF P_BUCKET_TYPE = 'MONTHLY' THEN
            -- c_cust_fcst CURSOR FAST_FORWARD FOR
            FOR REC IN (SELECT 'D_' || MIN(A.BASIS_YYYYMM) || '01' AS COLUMN_NAME, MIN(A.BASIS_YYYYMM) YYYYMMDD
                        FROM   SCM_SYS_CALENDAR_M A
                        WHERE  A.BASIS_YYYYMMDD >= V_START_YYYYMMDD --TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD')
                        AND    A.BASIS_YYYYMMDD <= P_END_YYYYMMDD --TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 6), 'YYYYMMDD')
                        GROUP  BY A.MONTH_NAME
                        ORDER  BY COLUMN_NAME) LOOP

                V_COLUMN_NAME := REC.COLUMN_NAME;
                V_YYYYMMDD    := REC.YYYYMMDD;
                V_COLUMN_TEXT := ', SUM(CASE WHEN SUBSTR(CP.YYYYMMDD, 1, 6) = ''v_yyyymmdd'' THEN CP.QTY ELSE NULL END) AS v_column_name ';

                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_yyyymmdd', V_YYYYMMDD);
                V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT, 'v_column_name', V_COLUMN_NAME);

                V_ITERATION := V_ITERATION || V_COLUMN_TEXT;

            END LOOP;
        END IF;

        V_SQL_TEXT := ';
        SELECT CP.DIVISION_ID
             , CP.SCM_SITE_ID
             , CP.PLANT_SITE_ID
             , CP.CUSTOMER_PROJECT_CODE
             , CP.CUSTOMER_MODEL
             , CP.INCOTERMS
             , CP.FCST_TYPE
             , CP.DOM_EXP
             , CP.MEASURE_GROUP
             , CP.MEASURE
             , CP.UPLOAD_UOM
             , CP.PROJECT_CODE
             , CP.ITEM_ID
        --[PJ2024-50461] Team Mapping------------------------------------
             --, CASE WHEN ((FN_GET_DEPT_LIST(''p_created_by'', S.DEPT_ID) = ''Y'') OR ''v_group_id'' =''ADMIN'')
                --THEN ''Y'' ELSE ''N'' END AS EDIT_FLAG
             --, CASE WHEN ((FN_GET_DEPT_LIST(''p_created_by'', TEAM.DEPT_ID) = ''Y'') OR ''v_group_id'' =''ADMIN'')
             --   THEN ''Y'' ELSE ''N'' END AS EDIT_FLAG
             -- 2026-04-01 김준규 SCM_MST_SITE_ITEM 의 DEPT_ID를 사용 시작
             , CASE WHEN ((FN_GET_DEPT_LIST(''p_created_by'', ITM.DEPT_ID) = ''Y'') OR ''v_group_id'' =''ADMIN'')
                THEN ''Y'' ELSE ''N'' END AS EDIT_FLAG
             -- 2026-04-01 김준규 SCM_MST_SITE_ITEM 의 DEPT_ID를 사용 종료
        --[PJ2024-50461] Team Mapping------------------------------------
             v_iteration
             ,MAX(TEI.EDIT_YN) EDIT_YN
        FROM   DM_PLN_CUSTOMER_PSI CP
        INNER  JOIN TABLE(PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(''' || P_USER_ID || ''', ''' || P_MENU_ID || ''')) TEI
        ON     TEI.UNIT_ID = CP.DIVISION_ID
           --, SCM_MST_SITE        S
        --[PJ2024-50611] 명시적으로 INNER JOIN 처리 START
        INNER JOIN  SCM_MST_SITE        S
            ON CP.DIVISION_ID   = S.DIVISION_ID
            AND    CP.SCM_SITE_ID   = S.SCM_SITE_ID
        --[PJ2024-50611] 명시적으로 INNER JOIN 처리 END
--[PJ2024-50461] Team Mapping------------------------------------
            LEFT OUTER JOIN SCM_MST_SITE_ITEM ITM
                ON S.DIVISION_ID = ITM.DIVISION_ID
                AND S.SCM_SITE_ID = ITM.SCM_SITE_ID
                AND CP.PROJECT_CODE = ITM.PROJECT_CODE--[PJ2024-50611] 조인 추가
                AND CP.ITEM_ID = ITM.ITEM_ID--[PJ2024-50611] 조인 추가
         -- 2026-04-01 김준규 팀 변경 필요 없게 됨 시작
         --LEFT JOIN (
         --    SELECT B.USER_ID, B.USER_NAME, B.USER_NAME_EN, B.DEPT_ID, C.DEPT_NAME_KO, C.UPPER_DEPT_ID
         --    FROM SCM_MST_SSO_USER_INFO B
         --    INNER JOIN SCM_MST_SSO_DEPT_INFO C
         --    ON B.DEPT_ID = C.DEPT_ID
         --) TEAM
         --ON
         --TEAM.USER_ID   IN (SELECT value FROM TABLE(fn_splitstring(ITM.owner, '','')))
         -- 2026-04-01 김준규 팀 변경 필요 없게 됨 종료
--[PJ2024-50461] Team Mapping------------------------------------
        WHERE  1 = 1
        AND    CP.DIVISION_ID   = S.DIVISION_ID
        AND    CP.SCM_SITE_ID   = S.SCM_SITE_ID
        AND    CP.MEASURE_GROUP = ''CUST_FCST''
        p_division_id
        p_dept_id
        p_scm_site_id
        p_plant_site_id
        p_project_code
        p_item_id
        p_dom_exp
        p_end_customer
        AND    CP.YYYYMMDD BETWEEN ''p_start_yyyymmdd'' AND ''p_end_yyyymmdd''
        AND    CP.MEASURE IN (SELECT DISTINCT MEASURE
                              FROM   DM_MST_CUSTOMER_FCST X
                              WHERE  1 = 1
                              AND    X.DIVISION_ID = CP.DIVISION_ID
                              AND    X.SCM_SITE_ID = CP.SCM_SITE_ID -- 해당 SITE에 연결된 Measure만 구함.
                              AND    X.UPLOAD_BUCKET_TYPE = ''p_bucket_type''
                              AND    X.VALID_YN = ''Y''
                            )
        GROUP BY CP.DIVISION_ID
        --[PJ2024-50461] Team Mapping------------------------------------
               --, S.DEPT_ID
               --, TEAM.DEPT_ID
               , ITM.DEPT_ID
        --[PJ2024-50461] Team Mapping------------------------------------
               , CP.SCM_SITE_ID
               , CP.PLANT_SITE_ID
               , CP.CUSTOMER_PROJECT_CODE
               , CP.CUSTOMER_MODEL
               , CP.INCOTERMS
               , CP.FCST_TYPE
               , CP.DOM_EXP
               , CP.MEASURE_GROUP
               , CP.MEASURE
               , CP.UPLOAD_UOM
               , CP.PROJECT_CODE
               , CP.ITEM_ID
        ORDER BY CP.DIVISION_ID
               , CP.SCM_SITE_ID
               , CP.PLANT_SITE_ID
               , CP.CUSTOMER_PROJECT_CODE
               , CP.CUSTOMER_MODEL
       ';

-- 2026.11.22 [E20261122-LONGPERIOD] REPLACE 바꿀 문자열 32K 한도(Daily 2년 ORA-22828) — 기간 칸 목록을 자리표시 위치에 잘라 붙임 (START)
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'v_iteration', V_ITERATION);
        V_SQL_TEXT := SUBSTR(V_SQL_TEXT, 1, INSTR(V_SQL_TEXT, 'v_iteration') - 1) || V_ITERATION
                   || SUBSTR(V_SQL_TEXT, INSTR(V_SQL_TEXT, 'v_iteration') + LENGTH('v_iteration'));
-- 2026.11.22 [E20261122-LONGPERIOD] (END)
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_division_id', FN_SCM_GET_WHERE_SQL('CP.DIVISION_ID', 'IN', P_DIVISION_ID));
        --[PJ2024-50461] Team Mapping------------------------------------
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_dept_id', FN_SCM_GET_WHERE_SQL('TEAM.DEPT_ID', 'IN', P_DEPT_ID));
-- 2026.11.13 POJ 조회조건을 임시 테이블 GT_DMF0014_PARAM_TOKEN 에서 읽음(값을 문장에 끼우면 전체 선택 시 ORA-06502 · 1,000개 초과 누락) (START)
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_dept_id', FN_SCM_GET_WHERE_SQL('ITM.DEPT_ID', 'IN', P_DEPT_ID));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_dept_id'
                            , CASE WHEN NVL(P_DEPT_ID, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND ITM.DEPT_ID '
                                        || CASE WHEN SUBSTR(P_DEPT_ID, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_DEPT_ID'' AND TK.TOKEN IS NOT NULL) '
                              END);
-- 2026.11.13 POJ 조회조건을 임시 테이블 GT_DMF0014_PARAM_TOKEN 에서 읽음(값을 문장에 끼우면 전체 선택 시 ORA-06502 · 1,000개 초과 누락) (END)
        --[PJ2024-50461] Team Mapping------------------------------------
-- 2026.11.13 POJ 조회조건을 임시 테이블 GT_DMF0014_PARAM_TOKEN 에서 읽음(값을 문장에 끼우면 전체 선택 시 ORA-06502 · 1,000개 초과 누락) (START)
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_end_customer', FN_SCM_GET_WHERE_SQL('S.END_CUSTOMER', 'IN', P_END_CUSTOMER));
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_scm_site_id', FN_SCM_GET_WHERE_SQL('CP.SCM_SITE_ID', 'IN', P_SCM_SITE_ID));
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_plant_site_id', FN_SCM_GET_WHERE_SQL('CP.PLANT_SITE_ID', 'IN', P_PLANT_SITE_ID));
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_project_code', FN_SCM_GET_WHERE_SQL('CP.PROJECT_CODE', 'IN', P_PROJECT_CODE));
        -- V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_item_id', FN_SCM_GET_WHERE_SQL('CP.ITEM_ID', 'IN', P_ITEM_ID));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_end_customer'
                            , CASE WHEN NVL(P_END_CUSTOMER, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND S.END_CUSTOMER '
                                        || CASE WHEN SUBSTR(P_END_CUSTOMER, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_END_CUSTOMER'' AND TK.TOKEN IS NOT NULL) '
                              END);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_scm_site_id'
                            , CASE WHEN NVL(P_SCM_SITE_ID, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND CP.SCM_SITE_ID '
                                        || CASE WHEN SUBSTR(P_SCM_SITE_ID, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_SCM_SITE_ID'' AND TK.TOKEN IS NOT NULL) '
                              END);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_plant_site_id'
                            , CASE WHEN NVL(P_PLANT_SITE_ID, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND CP.PLANT_SITE_ID '
                                        || CASE WHEN SUBSTR(P_PLANT_SITE_ID, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_PLANT_SITE_ID'' AND TK.TOKEN IS NOT NULL) '
                              END);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_project_code'
                            , CASE WHEN NVL(P_PROJECT_CODE, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND CP.PROJECT_CODE '
                                        || CASE WHEN SUBSTR(P_PROJECT_CODE, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_PROJECT_CODE'' AND TK.TOKEN IS NOT NULL) '
                              END);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_item_id'
                            , CASE WHEN NVL(P_ITEM_ID, 'ALL') = 'ALL' THEN NULL
                                   ELSE CHR(10) || ' AND CP.ITEM_ID '
                                        || CASE WHEN SUBSTR(P_ITEM_ID, 1, 1) = '!' THEN 'NOT ' END
                                        || 'IN (SELECT TK.TOKEN FROM GT_DMF0014_PARAM_TOKEN TK WHERE TK.PARAM_NM = ''P_ITEM_ID'' AND TK.TOKEN IS NOT NULL) '
                              END);
-- 2026.11.13 POJ 조회조건을 임시 테이블 GT_DMF0014_PARAM_TOKEN 에서 읽음(값을 문장에 끼우면 전체 선택 시 ORA-06502 · 1,000개 초과 누락) (END)
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_dom_exp', FN_SCM_GET_WHERE_SQL('CP.DOM_EXP', 'IN', P_DOM_EXP));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_start_yyyymmdd', V_START_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_end_yyyymmdd', P_END_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_bucket_type', P_BUCKET_TYPE);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'p_created_by', P_CREATED_BY);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT, 'v_group_id', V_GROUP_ID);

        --p_debug := v_sql_text;
        --RETURN p_debug;
        --SELECT v_sql_text;

        -- [PJ202650304] 2026-07-04 PTT(ORA$PTT_RESULT) 제거 — definer-rights 롤 비활성 ORA-01031 회피
        --   (SCM_MGR CREATE TABLE 권한은 롤 경유뿐 → CREATE PRIVATE TEMPORARY TABLE 실패. PTT 는
        --    빈 CTAS(WHERE 1=2)→INSERT→'SELECT *' 단순 재방출 구조였으므로 동적 SQL 직접 OPEN 등가 치환
        --    — DMF0048 PTT fix 선례. 본 멤버(L5680~)는 GTT/트랜잭션 미사용 순수 SELECT 실측)
        OPEN O_RC1 FOR REPLACE(V_SQL_TEXT, ';', '');

        --p_plan_week, p_division_code, p_customer_id, p_fcst_sit_id, p_measure, p_edi_fcst_yn, p_valid_yn;
        --xml확인할경우
        --SELECT TO_CLOB(v_sql_text)
        --FROM DUAL;
        COMMIT;
        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            V_LOG_TYPE   := 'ERROR';
            V_SQL_CODE   := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG := SQLERRM;
            V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                ,V_LOG_TYPE
                                ,N_LOG_COUNT
                                ,V_LOG_MESSAGE
                                ,V_DESCRIPTION
                                ,D_EVENT_DATE
                                ,V_PROC_INPUT
                                ,V_SQL_CODE
                                ,V_SQL_ERRMSG
                                ,V_BACKTRACE);
            RAISE_APPLICATION_ERROR(-20001
                                   ,'[' || V_PROGRAM_NAME || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
    END P_DMF0014_GET_CUST_FCST_UPLOAD_DATA;