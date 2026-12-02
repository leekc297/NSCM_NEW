PROCEDURE P_DMF0014_GET_EXCEL_FORM_DATA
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
       ,P_USERINFO       VARCHAR2
       ,P_USER_ID        VARCHAR2
       ,P_MENU_ID        VARCHAR2
       ,O_RC1            OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR  OUT SYS_REFCURSOR
    )
    AS
        V_PROGRAM_NAME VARCHAR2(200) := $$PLSQL_UNIT;
        V_SQL_TEXT     CLOB;
        V_GROUP_ID     VARCHAR2(50 CHAR) := NULL;
        V_CNT_1        INTEGER := 0;
        V_DEPT_SQL     VARCHAR2(4000 CHAR) := NULL;
        V_LOG_TYPE     VARCHAR2(20) := NULL;
        N_LOG_COUNT    NUMBER := 0;
        V_LOG_MESSAGE  VARCHAR2(4000 CHAR) := NULL;
        V_DESCRIPTION  VARCHAR2(4000 CHAR) := NULL;
        D_EVENT_DATE   DATE := SYSDATE;
        V_PROC_INPUT   CLOB := NULL;
        V_SQL_CODE     VARCHAR2(100) := NULL;
        V_SQL_ERRMSG   VARCHAR2(4000 CHAR) := NULL;
        V_BACKTRACE    VARCHAR2(4000 CHAR) := NULL;
    BEGIN
        V_PROC_INPUT := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID
                                   ,'p_dept_id' VALUE P_DEPT_ID
                                   ,'p_end_customer' VALUE P_END_CUSTOMER
                                   ,'p_scm_site_id' VALUE P_SCM_SITE_ID
                                   ,'p_plant_site_id' VALUE P_PLANT_SITE_ID
                                   ,'p_project_code' VALUE P_PROJECT_CODE
                                   ,'p_item_id' VALUE P_ITEM_ID
                                   ,'p_start_yyyymmdd' VALUE P_START_YYYYMMDD
                                   ,'p_end_yyyymmdd' VALUE P_END_YYYYMMDD
                                   ,'p_bucket_type' VALUE P_BUCKET_TYPE
                                   ,'p_dom_exp' VALUE P_DOM_EXP
                                   ,'p_created_by' VALUE P_CREATED_BY);

        SELECT COUNT(1)
        INTO   V_CNT_1
        FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
        WHERE  LOOKUP_TYPE = 'GET_ADMIN_GROUP'
        AND    VALID_YN = 'Y'
        AND    SEGMENT2 = 'ALL'
        AND    (SEGMENT1 = P_USERINFO  --[AUTHUNION 2026-10-15] 보유그룹 합집합 판정 (FE groupId 유령 → USER_ID 전달 대응)
                OR SEGMENT1 IN (SELECT G.USER_GR_ID FROM SCM_ADM_USER_GR_MPG_M G
                                WHERE  G.USER_ID IN (P_USERINFO, P_USER_ID, P_CREATED_BY)
                                AND    G.USE_YN = 'Y'));

        IF NVL(V_CNT_1, 0) > 0 THEN
            V_GROUP_ID := 'ADMIN';
        ELSE
            V_GROUP_ID := P_USERINFO;
        END IF;

        --------------------------------------------------------------------------------------
        --------------------------------------------------------------------------------------
        -- [E20260827-EXCELFORM-HDRONLY] Excel Form = 데이터 없이 **헤더만** (사용자 요청 2026-08-27).
        --   종전 V7(키 조합 실데이터 전량)은 백업에 보존. 커서 컬럼명·시그니처는 FE 계약대로 유지하되
        --   식별 컬럼은 전부 NULL 인 헤더 캐리어 1행만 반환한다:
        --     PERIOD_BUCKETS     = 조회구간(P_START~P_END)·버킷타입의 버킷 일자 전량 → FE 값 컬럼 생성
        --     UPLOAD_VALID_WEEKS = 그중 division 의 DM_MST_CUSTOMER_FCST VALID_YN='Y' 버킷 → 입력가능 표식
        --   FE(CustomerFcstTemplateModal)는 SCM_SITE_ID NULL 행을 헤더 캐리어로 판정해 데이터행 0건으로 내보낸다.
        --------------------------------------------------------------------------------------
        OPEN O_RC1 FOR
            SELECT CAST(NULL AS VARCHAR2(120))  AS DIVISION_ID
                 , CAST(NULL AS VARCHAR2(240))  AS SCM_SITE_ID
                 , CAST(NULL AS VARCHAR2(240))  AS PLANT_SITE_ID
                 , CAST(NULL AS VARCHAR2(200))  AS CUSTOMER_PROJECT_CODE
                 , CAST(NULL AS VARCHAR2(400))  AS CUSTOMER_MODEL
                 , CAST(NULL AS VARCHAR2(40))   AS INCOTERMS
                 , CAST(NULL AS VARCHAR2(40))   AS FCST_TYPE
                 , CAST(NULL AS VARCHAR2(40))   AS DOM_EXP
                 , CAST(NULL AS VARCHAR2(200))  AS MEASURE_GROUP
                 , CAST(NULL AS VARCHAR2(200))  AS MEASURE
                 , CAST(NULL AS VARCHAR2(40))   AS UPLOAD_UOM
                 , CAST(NULL AS VARCHAR2(200))  AS PROJECT_CODE
                 , CAST(NULL AS VARCHAR2(200))  AS ITEM_ID
                 , CAST(NULL AS VARCHAR2(200))  AS CUSTOMER_CODE
                 , (SELECT LISTAGG(V.SBV, ',') WITHIN GROUP (ORDER BY V.SBV)
                      FROM (SELECT DISTINCT MF.SUMMARY_BUCKET_VALUE AS SBV
                              FROM DM_MST_CUSTOMER_FCST MF
                             WHERE MF.VALID_YN = 'Y'
                               AND MF.UPLOAD_BUCKET_TYPE = P_BUCKET_TYPE
                               AND (P_DIVISION_ID IS NULL OR P_DIVISION_ID = 'ALL'
                                    OR INSTR(',' || P_DIVISION_ID || ',', ',' || MF.DIVISION_ID || ',') > 0)
                               AND MF.SUMMARY_BUCKET_VALUE BETWEEN P_START_YYYYMMDD AND P_END_YYYYMMDD) V
                   ) AS UPLOAD_VALID_WEEKS
                 , (SELECT LISTAGG(BK.SBV, ',') WITHIN GROUP (ORDER BY BK.SBV)
                      FROM (SELECT DISTINCT MB.SUMMARY_BUCKET_VALUE AS SBV
                              FROM DM_MST_CUSTOMER_FCST MB
                             WHERE MB.UPLOAD_BUCKET_TYPE = P_BUCKET_TYPE
                               AND MB.SUMMARY_BUCKET_VALUE BETWEEN P_START_YYYYMMDD AND P_END_YYYYMMDD) BK
                   ) AS PERIOD_BUCKETS
              FROM DUAL;


        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS RESULT_CODE, 'SUCCESS' AS RESULT_MSG, '0' AS EVENT FROM DUAL;

        BEGIN DBMS_LOB.FREETEMPORARY(V_SQL_TEXT); EXCEPTION WHEN OTHERS THEN NULL; END;

    EXCEPTION
        WHEN OTHERS THEN
            BEGIN DBMS_LOB.FREETEMPORARY(V_SQL_TEXT); EXCEPTION WHEN OTHERS THEN NULL; END;
            V_SQL_CODE   := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG := SUBSTR(SQLERRM, 1, 4000);
            V_BACKTRACE  := SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 4000);
            BEGIN
                SCM_MGR.PR_DM_SYS_LOG_BATCH(
                    V_PROGRAM_NAME, 'ERROR', N_LOG_COUNT
                  , '########## FAIL END of procedure ##########', V_DESCRIPTION
                  , SYSDATE, P_CREATED_BY, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE);
            EXCEPTION WHEN OTHERS THEN NULL; END;
            RAISE_APPLICATION_ERROR(-20001, '[' || V_PROGRAM_NAME || '] ' || V_SQL_ERRMSG || CHR(10) || V_BACKTRACE);
    END P_DMF0014_GET_EXCEL_FORM_DATA;