PROCEDURE P_DMF0007_GET_CUST_FCST_DATA (
   P_PLAN_WEEK       IN VARCHAR2
  ,P_DIVISION_ID     IN VARCHAR2
  --,P_DEPT_ID         IN VARCHAR2     2026.03.27 park.choyi 삭제
  ,P_END_CUSTOMER    IN VARCHAR2
  ,P_SCM_SITE_ID     IN VARCHAR2
  ,P_BUCKET_TYPE     IN VARCHAR2
  ,P_VALID_YN        IN VARCHAR2
  ,P_CREATED_BY      IN VARCHAR2
  --,P_USER_GROUP      IN VARCHAR2     2026.03.27 park.choyi 삭제
  ,P_USER_ID         IN VARCHAR2
  ,P_MENU_ID         IN VARCHAR2
  ,O_CURSOR          OUT SYS_REFCURSOR
  ,O_RESULT_CURSOR   OUT SYS_REFCURSOR
)
AS
/*============================================================================================================================
 * PROGRAM ID  : DMF0007_GET_CUST_FCST_DATA
 * DESCRIPTION  :
 * PROGRAM HISTORY
 *=============================================================================================================================
 *   DATE   IN CHARGE   DESCRIPTION
 *=============================================================================================================================
 * 2017.10.25 SONGDH      INITIAL RELEASE [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2018.05.30 JYE       복수 팀 권한 관련  수정
 * 2020.03.11 KHSONG      [C20200103-000586]_권한그룹을 LOOKUP관리
 * 2022.10.24 ROSIA27     신규 작성
 * 2023.02.28 CHANO0612   [E20230227-000456]소형사업부 RPA 업로드 시 GSCM FAIL 발생 -- EXCEL UPLOAD
 * 2025.03.27 JSSBAE      [E20250326-000842]_CUSTOMER FCST MASTER 조회 로직 수정
 * 2026.10.08 POJ         고객 · 사이트 정렬을 AS-IS 규칙으로(대소문자 · 하이픈 무시)
 *============================================================================================================================*/
    V_SQL_TEXT          CLOB;
    V_ITERATION         CLOB;
    V_SQL_CURSOR        PLS_INTEGER := NULL;
    V_EXECUTE_RET       PLS_INTEGER := 0;
    V_COLUMN_TEXT       VARCHAR2(4000  CHAR);
    V_COLUMN_NAME       VARCHAR2(20 CHAR);
    V_WEEKSTART_DATE    VARCHAR2(8 CHAR);
    V_PARAM_LIST        VARCHAR2(4000 CHAR);
    V_PLAN_WEEK         VARCHAR2(6 CHAR);
    V_START_WEEK        VARCHAR2(8 CHAR);
    V_END_WEEK          VARCHAR2(8 CHAR);
    V_START_YYYYMMDD    VARCHAR2(8 CHAR);
    V_END_YYYYMMDD      VARCHAR2(8 CHAR);
    V_BUCKET_TYPE       VARCHAR2(10 CHAR);
    V_GROUP_ID          VARCHAR2(50 CHAR) := '';
    V_ADMIN_CNT         PLS_INTEGER := 0;
    V_PROC_INPUT         VARCHAR2(4000 CHAR);
    V_BACKTRACE          VARCHAR2(4000 CHAR);
    V_SQL_CODE           VARCHAR2(100  CHAR);
    V_SQL_ERRMSG         VARCHAR2(1000 CHAR);
    n_log_count          PLS_INTEGER := 0;
    V_PROGRAM_NAME       VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;
    DBMS_LOB.CREATETEMPORARY(V_ITERATION, TRUE);
    ---------------------------------------------------------------------------------
    -- 20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (BEGIN)
    ---------------------------------------------------------------------------------
    BEGIN
        V_ADMIN_CNT := 0;
        SELECT COUNT(1)
          INTO V_ADMIN_CNT
          FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL
         WHERE LOOKUP_TYPE = 'GET_ADMIN_GROUP'
           AND VALID_YN = 'Y'
           AND SEGMENT2 = 'ALL'  -- 'ALL'인경우 DM PLANNER (W/S) 제외 / 주석처리인경우 DM PLANNER (W/S) 포함
           -- AND SEGMENT1 = P_USER_GROUP 2026.03.27 park.choyi 삭제 및 권한 로직 수정
           AND SEGMENT1 IN ( SELECT DISTINCT USER_GR_ID
                             FROM   SCM_ADM_USER_GR_UNIT_AUTH_MPG_M A
                             WHERE  USER_ID = P_USER_ID
                             AND    UNIT_TP_CD = 'D'
                             AND    UNIT_ID = P_DIVISION_ID )
          ;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_ADMIN_CNT := 0;
    END;
    IF V_ADMIN_CNT > 0 THEN
        V_GROUP_ID := 'ADMIN';
    END IF;
    ---------------------------------------------------------------------------------
    -- 20200311 KHSONG C20200103-000586 권한그룹을 LOOKUP관리 (END)
    ---------------------------------------------------------------------------------
    V_START_WEEK := '@#@#@#';
    V_END_WEEK := '@#@#@#';
    V_START_WEEK := P_PLAN_WEEK;
    V_BUCKET_TYPE := P_BUCKET_TYPE;
    SELECT C.ISO_YYYYWW
      INTO V_PLAN_WEEK
      FROM SCM_MGR.SCM_SYS_CALENDAR_M C
     WHERE C.BASIS_YYYYMMDD = TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD');
    --V_PLAN_WEEK := '202612'; --임시 TEST
    IF NVL(V_START_WEEK,'@#@#@#') = '@#@#@#' THEN
        IF V_BUCKET_TYPE = 'DAILY' THEN
            SELECT MIN(C.BASIS_YYYYMMDD)
                 , MIN(C.BASIS_YYYYMMDD)
            INTO V_START_WEEK
                 , V_START_YYYYMMDD
            FROM SCM_MGR.SCM_SYS_CALENDAR_M C
            WHERE C.ISO_YYYYWW = (SELECT C.ISO_YYYYWW
                                  FROM SCM_SYS_CALENDAR_M C
                                  WHERE C.BASIS_YYYYMMDD = TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD'));
        ELSIF V_BUCKET_TYPE = 'WEEKLY' THEN
            SELECT MIN(C.ISO_YYYYWW)
                 , MIN(C.BASIS_YYYYMMDD)
            INTO V_START_WEEK
                 , V_START_YYYYMMDD
            FROM SCM_MGR.SCM_SYS_CALENDAR_M C
            WHERE C.ISO_YYYYWW = (SELECT C.ISO_YYYYWW
                                  FROM SCM_SYS_CALENDAR_M C
                                  WHERE C.BASIS_YYYYMMDD = TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD'));
        ELSIF V_BUCKET_TYPE = 'MONTHLY' THEN
            SELECT T.BASIS_YYYYMM
                 , T.BASIS_YYYYMMDD
            INTO   V_START_WEEK
                 , V_START_YYYYMMDD
            FROM ( SELECT MIN(C.BASIS_YYYYMM) AS BASIS_YYYYMM
                        , MIN(C.BASIS_YYYYMMDD) AS BASIS_YYYYMMDD
                   FROM SCM_MGR.SCM_SYS_CALENDAR_M C
                   WHERE C.BASIS_YYYYMM = TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMM')
                  ) T;
        END IF;
    ELSE
        V_START_WEEK := P_PLAN_WEEK;
    END IF;
    IF V_BUCKET_TYPE = 'DAILY' THEN
        SELECT C.BASIS_YYYYMMDD
              ,C.BASIS_YYYYMMDD
          INTO V_END_WEEK
              ,V_END_YYYYMMDD
          FROM SCM_MGR.SCM_SYS_CALENDAR_M C
         WHERE C.BASIS_YYYYMMDD = TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 12), 'YYYYMMDD')
         ;
    ELSIF V_BUCKET_TYPE = 'WEEKLY' THEN
        SELECT T.ISO_YYYYWW
              ,T.BASIS_YYYYMMDD
          INTO V_END_WEEK
              ,V_END_YYYYMMDD
          FROM (SELECT MAX(ISO_YYYYWW)        AS ISO_YYYYWW
                      ,MAX(C.BASIS_YYYYMMDD)  AS BASIS_YYYYMMDD
                  FROM SCM_MGR.SCM_SYS_CALENDAR_M C
                 WHERE C.BASIS_YYYYMMDD = TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 30), 'YYYYMMDD')
                ) T;
    ELSIF V_BUCKET_TYPE = 'MONTHLY' THEN
        SELECT T.BASIS_YYYYMM
              ,T.BASIS_YYYYMMDD
          INTO V_END_WEEK
              ,V_END_YYYYMMDD
          FROM (SELECT MAX(BASIS_YYYYMM)      AS BASIS_YYYYMM
                     , MAX(C.BASIS_YYYYMMDD)  AS BASIS_YYYYMMDD
                  FROM SCM_MGR.SCM_SYS_CALENDAR_M C
                 WHERE C.BASIS_YYYYMM = TO_CHAR(ADD_MONTHS(CURRENT_TIMESTAMP, 30), 'YYYYMM')
               ) T;
    END IF;
    IF V_BUCKET_TYPE = 'DAILY' THEN
        FOR REC IN (SELECT 'D_' || A.BASIS_YYYYMMDD   AS COLUMN_NAME
                            , A.BASIS_YYYYMMDD    AS BASIS_YYYYMMDD
                    FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                    WHERE 1 = 1
                    AND A.BASIS_YYYYMMDD >=  V_START_WEEK
                    AND A.BASIS_YYYYMMDD <= V_END_WEEK) LOOP
            V_COLUMN_TEXT := ', MAX(CASE WHEN CF.SUMMARY_BUCKET_VALUE = ''[V_WEEKSTART_DATE]'' THEN CASE CF.VALID_YN WHEN ''Y'' THEN CF.VALID_YN ELSE '''' END ELSE '''' END) AS [V_COLUMN_NAME] ';
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_WEEKSTART_DATE]', REC.BASIS_YYYYMMDD);
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_COLUMN_NAME]', REC.COLUMN_NAME);
            DBMS_LOB.WRITEAPPEND(V_ITERATION, LENGTH(V_COLUMN_TEXT), V_COLUMN_TEXT);
        END LOOP;
    ELSIF V_BUCKET_TYPE = 'WEEKLY' THEN
        FOR REC IN (SELECT 'D_' || MIN(A.BASIS_START_DATE)  AS COLUMN_NAME
                            , MIN(A.BASIS_YYYYMMDD)   AS BASIS_YYYYMMDD
                    FROM  SCM_MGR.SCM_SYS_CALENDAR_M A
                    WHERE 1 = 1
                    AND A.ISO_YYYYWW >=  V_START_WEEK
                    AND A.ISO_YYYYWW <= V_END_WEEK
                    GROUP BY A.ISO_YYYYWW) LOOP
            V_COLUMN_TEXT := ', MAX(CASE WHEN CF.SUMMARY_BUCKET_VALUE = ''[V_WEEKSTART_DATE]'' THEN CASE CF.VALID_YN WHEN ''Y'' THEN CF.VALID_YN ELSE '''' END ELSE '''' END) AS [V_COLUMN_NAME] ';
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_WEEKSTART_DATE]', REC.BASIS_YYYYMMDD);
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_COLUMN_NAME]', REC.COLUMN_NAME);
            DBMS_LOB.WRITEAPPEND(V_ITERATION, LENGTH(V_COLUMN_TEXT), V_COLUMN_TEXT);
        END LOOP;
    ELSIF V_BUCKET_TYPE = 'MONTHLY' THEN
        FOR REC IN (SELECT 'D_' || MIN(A.BASIS_YYYYMMDD)    AS COLUMN_NAME
                            , MIN(A.BASIS_YYYYMMDD)   AS BASIS_YYYYMMDD
                    FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                    WHERE 1 = 1
                    AND A.BASIS_YYYYMM >= V_START_WEEK
                    AND A.BASIS_YYYYMM <= V_END_WEEK
                    GROUP BY A.BASIS_YYYYMM) LOOP
            V_COLUMN_TEXT := ', MAX(CASE WHEN CF.SUMMARY_BUCKET_VALUE = ''[V_WEEKSTART_DATE]'' THEN CASE CF.VALID_YN WHEN ''Y'' THEN CF.VALID_YN ELSE '''' END ELSE '''' END) AS [V_COLUMN_NAME] ';
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_WEEKSTART_DATE]', REC.BASIS_YYYYMMDD);
			      V_COLUMN_TEXT := REPLACE(V_COLUMN_TEXT,'[V_COLUMN_NAME]', REC.COLUMN_NAME);
            DBMS_LOB.WRITEAPPEND(V_ITERATION, LENGTH(V_COLUMN_TEXT), V_COLUMN_TEXT);
        END LOOP;
    END IF;
    --소형사업부 추가(END CUSTOMER 체크 안함)
    IF P_DIVISION_ID = '40' --E20230227-000456소형사업부 RPA 업로드 시 GSCM FAIL 발생 -- EXCEL UPLOAD
    THEN
        V_SQL_TEXT := '
            WITH MASTER AS
                    ( SELECT CF.PLAN_WEEK, CF.DIVISION_ID/*, S.DEPT_ID*/, CF.CUSTOMER_CODE, CF.SCM_SITE_ID
                                , CF.SUMMARY_BUCKET_TYPE, CF.MEASURE_GROUP, CF.MEASURE, CF.EDI_FCST_YN, CF.CUSTOMER_PSI
                                , CF.UPLOAD_UOM, CF.UPLOAD_BUCKET_TYPE
                                /*--, CF.VALID_YN*/
                                , CF.MASTER_VALID_YN, C.BASIS_YYYYMMDD AS SUMMARY_BUCKET_VALUE
                        FROM (  SELECT T1.PLAN_WEEK, T1.DIVISION_ID, T1.CUSTOMER_CODE, T1.SCM_SITE_ID, T1.SUMMARY_BUCKET_TYPE
                                        , T1.MEASURE_GROUP, T1.MEASURE, T1.EDI_FCST_YN, T1.CUSTOMER_PSI, T1.UPLOAD_UOM
                                        , T1.UPLOAD_BUCKET_TYPE, T1.MASTER_VALID_YN, T2.VALID_YN, T2.SUMMARY_BUCKET_VALUE
                                FROM ( SELECT PLAN_WEEK, DIVISION_ID , CUSTOMER_CODE, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                                            , MEASURE_GROUP, MEASURE, EDI_FCST_YN, CUSTOMER_PSI, UPLOAD_UOM
                                            , UPLOAD_BUCKET_TYPE, MAX(VALID_YN) AS MASTER_VALID_YN
                                       FROM SCM_MGR.DM_MST_CUSTOMER_FCST CF
                                       WHERE 1 = 1
                                       AND  MEASURE_GROUP = ''CUST_FCST''
                                       AND  PLAN_WEEK     = ''[P_PLAN_WEEK]''
                                       AND  SUMMARY_BUCKET_VALUE BETWEEN ''20000101'' AND ''[V_END_YYYYMMDD]''
                                       [P_DIVISION_ID]
                                       /*--[P_END_CUSTOMER]*/
                                       [P_SCM_SITE_ID]
                                       /*--[P_BUCKET_TYPE]--E20250326-000842_조건은 UPLOAD BUCKET 기준으로 변경*/
                                       GROUP BY PLAN_WEEK, DIVISION_ID, CUSTOMER_CODE, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                                              , MEASURE_GROUP, MEASURE, EDI_FCST_YN, CUSTOMER_PSI, UPLOAD_UOM
                                              , UPLOAD_BUCKET_TYPE
                                        ) T1
                                LEFT JOIN SCM_MGR.DM_MST_CUSTOMER_FCST T2
                                       ON  T1.PLAN_WEEK       = T2.PLAN_WEEK
                                      AND T1.DIVISION_ID      = T2.DIVISION_ID
                                      AND T1.CUSTOMER_CODE      = T2.CUSTOMER_CODE
                                      AND T1.SCM_SITE_ID      = T2.SCM_SITE_ID
                                      AND T1.SUMMARY_BUCKET_TYPE  = T2.SUMMARY_BUCKET_TYPE
                                      AND T1.MEASURE_GROUP      = T2.MEASURE_GROUP
                                      AND T1.MEASURE        = T2.MEASURE
                                      AND T1.EDI_FCST_YN      = T2.EDI_FCST_YN
                                      AND T1.CUSTOMER_PSI     = T2.CUSTOMER_PSI
                                      AND T1.UPLOAD_UOM       = T2.UPLOAD_UOM
                                      AND T1.UPLOAD_BUCKET_TYPE   = T2.UPLOAD_BUCKET_TYPE
                                      AND T2.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]''
                                WHERE  1 = 1
                                ) CF
                        LEFT JOIN SCM_MGR.SCM_SYS_CALENDAR_M C
                               ON (C.BASIS_YYYYMMDD = CF.SUMMARY_BUCKET_VALUE
                              AND C.BASIS_YYYYMMDD BETWEEN ''20000101'' AND ''[V_END_YYYYMMDD]'')
                        ,(SELECT A.DIVISION_ID, A.SCM_SITE_ID/*, B.DEPT_ID*/, A.END_CUSTOMER
                            FROM SCM_MGR.SCM_MST_SITE A
                                 LEFT OUTER JOIN SCM_MGR.SCM_MST_SITE_ITEM B
                                      ON A.DIVISION_ID = B.DIVISION_ID
                                     AND A.SCM_SITE_ID = B.SCM_SITE_ID
                           WHERE 1 = 1
                           GROUP BY A.DIVISION_ID, A.SCM_SITE_ID/*, B.DEPT_ID*/, A.END_CUSTOMER
                          ) S
                        WHERE  1 = 1
                        AND CF.DIVISION_ID      = S.DIVISION_ID
                        /*--AND CF.CUSTOMER_CODE  = S.END_CUSTOMER*/
                        AND CF.SCM_SITE_ID      = S.SCM_SITE_ID
                        /*--[P_DEPT_ID]*/
                        AND CF.UPLOAD_BUCKET_TYPE = ''[V_BUCKET_TYPE]'' /*E20250326-000842_CUSTOMER FCST MASTER 조회 로직 수정*/
                    )
            SELECT M.PLAN_WEEK, M.DIVISION_ID/*, M.DEPT_ID*/, M.CUSTOMER_CODE, M.SCM_SITE_ID
                 , CASE M.UPLOAD_BUCKET_TYPE WHEN ''DAILY'' THEN 1
                                             WHEN ''WEEKLY'' THEN 2
                                             WHEN ''MONTHLY'' THEN 3 END AS UPLOAD_ORDER
                 , M.SUMMARY_BUCKET_TYPE, M.MEASURE_GROUP, M.MEASURE, M.EDI_FCST_YN, M.CUSTOMER_PSI
                 , M.UPLOAD_UOM, M.UPLOAD_BUCKET_TYPE
                 /*-- , M.VALID_YN */
                 , M.MASTER_VALID_YN AS VALID_YN
                 --, CASE WHEN ((FN_GET_DEPT_LIST(''[P_CREATED_BY]'', M.DEPT_ID) = ''Y'') OR ''[V_GROUP_ID]'' =''ADMIN'')
                 --       THEN ''Y'' ELSE ''N'' END AS EDIT_FLAG
                 [V_ITERATION]
                 ,EDY.EDIT_YN
            FROM MASTER M
                 INNER JOIN TABLE(SCM_MGR.PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(''[P_USER_ID]'', ''[P_MENU_ID]'')) EDY
                    ON EDY.UNIT_ID = M.DIVISION_ID
            LEFT OUTER JOIN SCM_MGR.DM_MST_CUSTOMER_FCST CF
                         ON (M.PLAN_WEEK      = CF.PLAN_WEEK
                        AND M.DIVISION_ID     = CF.DIVISION_ID
                        AND M.CUSTOMER_CODE     = CF.CUSTOMER_CODE
                        AND M.SCM_SITE_ID     = CF.SCM_SITE_ID
                        AND M.SUMMARY_BUCKET_TYPE = CF.SUMMARY_BUCKET_TYPE
                        AND M.MEASURE_GROUP     = CF.MEASURE_GROUP
                        AND M.MEASURE       = CF.MEASURE
                        AND M.SUMMARY_BUCKET_VALUE  = CF.SUMMARY_BUCKET_VALUE
                        AND M.EDI_FCST_YN     = CF.EDI_FCST_YN
                        AND M.CUSTOMER_PSI      = CF.CUSTOMER_PSI
                        AND M.UPLOAD_UOM      = CF.UPLOAD_UOM
                        AND M.UPLOAD_BUCKET_TYPE  = CF.UPLOAD_BUCKET_TYPE
                        [P_DIVISION_ID]
                        /*--  [P_END_CUSTOMER]*/
                        [P_SCM_SITE_ID]
                        /*--[P_BUCKET_TYPE] --E20250326-000842_조건은 UPLOAD BUCKET 기준으로 변경*/
                        /*-- AND CF.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]''*/
                        )
            WHERE  1 = 1
            [P_VALID_YN]
            /*--AND    CF.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]''*/
            GROUP BY M.PLAN_WEEK, M.DIVISION_ID/*, M.DEPT_ID*/, M.CUSTOMER_CODE, M.SCM_SITE_ID
                   , M.SUMMARY_BUCKET_TYPE, M.MEASURE, M.MEASURE_GROUP, M.EDI_FCST_YN, M.CUSTOMER_PSI
                   , M.UPLOAD_UOM, M.UPLOAD_BUCKET_TYPE
                   /*-- , M.VALID_YN*/
                   , M.MASTER_VALID_YN
                   , CASE M.UPLOAD_BUCKET_TYPE WHEN ''DAILY'' THEN 1
                                               WHEN ''WEEKLY'' THEN 2
                                               WHEN ''MONTHLY'' THEN 3 END
                   ,EDY.EDIT_YN
            -- ORDER BY DIVISION_ID/*, DEPT_ID*/, CUSTOMER_CODE, SCM_SITE_ID, UPLOAD_ORDER, MEASURE_GROUP, MEASURE    -- 2026.10.08 POJ 원본
            ORDER BY DIVISION_ID/*, DEPT_ID*/, UPPER(TRANSLATE(CUSTOMER_CODE, ''_-'', ''/'')), CUSTOMER_CODE, UPPER(TRANSLATE(SCM_SITE_ID, ''_-'', ''/'')), SCM_SITE_ID, UPLOAD_ORDER, MEASURE_GROUP, MEASURE    -- 2026.10.08 POJ 고객 · 사이트 AS-IS 정렬 규칙
            ';
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_PLAN_WEEK]',       V_PLAN_WEEK);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_START_YYYYMMDD]',  V_START_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_END_YYYYMMDD]',    V_END_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_DIVISION_ID]',     FN_SCM_GET_WHERE_SQL('CF.DIVISION_ID'     , 'IN', P_DIVISION_ID));
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_DEPT_ID]',       FN_SCM_GET_WHERE_SQL('S.DEPT_ID'        , 'IN', P_DEPT_ID));
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_END_CUSTOMER]',    FN_SCM_GET_WHERE_SQL('CF.CUSTOMER_CODE'     , 'IN', P_END_CUSTOMER));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_SCM_SITE_ID]',     FN_SCM_GET_WHERE_SQL('CF.SCM_SITE_ID'     , 'IN', P_SCM_SITE_ID));
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_BUCKET_TYPE]',     FN_SCM_GET_WHERE_SQL('CF.SUMMARY_BUCKET_TYPE' , 'EQ', P_BUCKET_TYPE));  --[E20250326-000842]_조건은 UPLOAD BUCKET 기준으로 변경
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_VALID_YN]',        FN_SCM_GET_WHERE_SQL('M.MASTER_VALID_YN'  , 'EQ', P_VALID_YN));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_CREATED_BY]',      P_CREATED_BY);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_GROUP_ID]',        V_GROUP_ID);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_BUCKET_TYPE]',     V_BUCKET_TYPE);  /*[E20250326-000842]_CUSTOMER FCST MASTER 조회 로직 수정*/
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_USER_ID]',    P_USER_ID);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_MENU_ID]',    P_MENU_ID);
        V_SQL_TEXT := PKG_DMF0007.F_FN_REPLACE_CLOB(V_SQL_TEXT,'[V_ITERATION]', V_ITERATION);
    ELSE
        V_SQL_TEXT := '
            WITH MASTER AS
                    ( SELECT CF.PLAN_WEEK, CF.DIVISION_ID/*, S.DEPT_ID*/, CF.CUSTOMER_CODE, CF.SCM_SITE_ID
                                , CF.SUMMARY_BUCKET_TYPE, CF.MEASURE_GROUP, CF.MEASURE, CF.EDI_FCST_YN, CF.CUSTOMER_PSI
                                , CF.UPLOAD_UOM, CF.UPLOAD_BUCKET_TYPE
                                /* --, CF.VALID_YN*/
                                , CF.MASTER_VALID_YN, C.BASIS_YYYYMMDD AS SUMMARY_BUCKET_VALUE
                        FROM (  SELECT T1.PLAN_WEEK, T1.DIVISION_ID, T1.CUSTOMER_CODE, T1.SCM_SITE_ID, T1.SUMMARY_BUCKET_TYPE
                                        , T1.MEASURE_GROUP, T1.MEASURE, T1.EDI_FCST_YN, T1.CUSTOMER_PSI, T1.UPLOAD_UOM
                                        , T1.UPLOAD_BUCKET_TYPE, T1.MASTER_VALID_YN, T2.VALID_YN, T2.SUMMARY_BUCKET_VALUE
                                FROM ( SELECT PLAN_WEEK, DIVISION_ID, CUSTOMER_CODE, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                                            , MEASURE_GROUP, MEASURE, EDI_FCST_YN, CUSTOMER_PSI, UPLOAD_UOM
                                            , UPLOAD_BUCKET_TYPE , MAX(VALID_YN) AS MASTER_VALID_YN
                                       FROM SCM_MGR.DM_MST_CUSTOMER_FCST CF
                                       WHERE 1 = 1
                                       AND MEASURE_GROUP = ''CUST_FCST''
                                       AND PLAN_WEEK     = ''[P_PLAN_WEEK]''
                                       AND SUMMARY_BUCKET_VALUE BETWEEN ''20000101'' AND ''[V_END_YYYYMMDD]''
                                       [P_DIVISION_ID]
                                       [P_END_CUSTOMER]
                                       [P_SCM_SITE_ID]
                                       /*--[P_BUCKET_TYPE] --E20250326-000842_조건은 UPLOAD BUCKET 기준으로 변경*/
                                       GROUP BY PLAN_WEEK, DIVISION_ID, CUSTOMER_CODE, SCM_SITE_ID, SUMMARY_BUCKET_TYPE
                                              , MEASURE_GROUP, MEASURE, EDI_FCST_YN, CUSTOMER_PSI , UPLOAD_UOM
                                              , UPLOAD_BUCKET_TYPE
                                    ) T1
                                LEFT JOIN SCM_MGR.DM_MST_CUSTOMER_FCST T2
                                       ON T1.PLAN_WEEK        = T2.PLAN_WEEK
                                      AND T1.DIVISION_ID      = T2.DIVISION_ID
                                      AND T1.CUSTOMER_CODE      = T2.CUSTOMER_CODE
                                      AND T1.SCM_SITE_ID      = T2.SCM_SITE_ID
                                      AND T1.SUMMARY_BUCKET_TYPE  = T2.SUMMARY_BUCKET_TYPE
                                      AND T1.MEASURE_GROUP      = T2.MEASURE_GROUP
                                      AND T1.MEASURE        = T2.MEASURE
                                      AND T1.EDI_FCST_YN      = T2.EDI_FCST_YN
                                      AND T1.CUSTOMER_PSI     = T2.CUSTOMER_PSI
                                      AND T1.UPLOAD_UOM       = T2.UPLOAD_UOM
                                      AND T1.UPLOAD_BUCKET_TYPE   = T2.UPLOAD_BUCKET_TYPE
                                      AND T2.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]''
                                WHERE  1 = 1
                                ) CF
                        LEFT JOIN SCM_MGR.SCM_SYS_CALENDAR_M C
                               ON (C.BASIS_YYYYMMDD = CF.SUMMARY_BUCKET_VALUE
                              AND C.BASIS_YYYYMMDD BETWEEN ''20000101'' AND ''[V_END_YYYYMMDD]'')
                        ,(SELECT A.DIVISION_ID, A.SCM_SITE_ID/*, B.DEPT_ID*/, A.END_CUSTOMER
                            FROM SCM_MGR.SCM_MST_SITE A
                                 LEFT OUTER JOIN SCM_MGR.SCM_MST_SITE_ITEM B
                                      ON A.DIVISION_ID = B.DIVISION_ID
                                     AND A.SCM_SITE_ID = B.SCM_SITE_ID
                           WHERE 1 = 1
                           GROUP BY A.DIVISION_ID, A.SCM_SITE_ID/*, B.DEPT_ID*/, A.END_CUSTOMER
                          ) S
                        WHERE  1 = 1
                        AND CF.DIVISION_ID   = S.DIVISION_ID
                        AND CF.CUSTOMER_CODE = S.END_CUSTOMER
                        AND CF.SCM_SITE_ID   = S.SCM_SITE_ID
                        /*[P_DEPT_ID] 2026.03.27 park.choyi 삭제*/
                        AND CF.UPLOAD_BUCKET_TYPE  = ''[V_BUCKET_TYPE]''/*E20250326-000842_CUSTOMER FCST MASTER 조회 로직 수정*/
                    )
            SELECT M.PLAN_WEEK, M.DIVISION_ID/*, M.DEPT_ID*/, M.CUSTOMER_CODE, M.SCM_SITE_ID
                 , CASE M.UPLOAD_BUCKET_TYPE WHEN ''DAILY'' THEN 1
                                             WHEN ''WEEKLY'' THEN 2
                                             WHEN ''MONTHLY'' THEN 3 END AS UPLOAD_ORDER
                 , M.SUMMARY_BUCKET_TYPE, M.MEASURE_GROUP, M.MEASURE, M.EDI_FCST_YN, M.CUSTOMER_PSI
                 , M.UPLOAD_UOM, M.UPLOAD_BUCKET_TYPE
                 /*-- , M.VALID_YN */
                 , M.MASTER_VALID_YN AS VALID_YN
                 --, CASE WHEN ((FN_GET_DEPT_LIST(''[P_CREATED_BY]'', M.DEPT_ID) = ''Y'') OR ''[V_GROUP_ID]'' =''ADMIN'')
                 --       THEN ''Y'' ELSE ''N'' END AS EDIT_FLAG
                 [V_ITERATION]
                 ,EDY.EDIT_YN
            FROM MASTER M
                 INNER JOIN TABLE(SCM_MGR.PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(''[P_USER_ID]'', ''[P_MENU_ID]'')) EDY
                    ON EDY.UNIT_ID = M.DIVISION_ID
            LEFT OUTER JOIN SCM_MGR.DM_MST_CUSTOMER_FCST CF
                         ON (M.PLAN_WEEK      = CF.PLAN_WEEK
                        AND M.DIVISION_ID     = CF.DIVISION_ID
                        AND M.CUSTOMER_CODE     = CF.CUSTOMER_CODE
                        AND M.SCM_SITE_ID     = CF.SCM_SITE_ID
                        AND M.SUMMARY_BUCKET_TYPE = CF.SUMMARY_BUCKET_TYPE
                        AND M.MEASURE_GROUP     = CF.MEASURE_GROUP
                        AND M.MEASURE       = CF.MEASURE
                        AND M.SUMMARY_BUCKET_VALUE  = CF.SUMMARY_BUCKET_VALUE
                        AND M.EDI_FCST_YN     = CF.EDI_FCST_YN
                        AND M.CUSTOMER_PSI      = CF.CUSTOMER_PSI
                        AND M.UPLOAD_UOM      = CF.UPLOAD_UOM
                        AND M.UPLOAD_BUCKET_TYPE  = CF.UPLOAD_BUCKET_TYPE
                        [P_DIVISION_ID]
                        [P_END_CUSTOMER]
                        [P_SCM_SITE_ID]
                        /*--[P_BUCKET_TYPE]'' --E20250326-000842_조건은 UPLOAD BUCKET 기준으로 변경*/
                        /*-- AND CF.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]'' */
                            )
            WHERE  1 = 1
            [P_VALID_YN]
            /*--AND    CF.SUMMARY_BUCKET_VALUE BETWEEN ''[V_START_YYYYMMDD]'' AND ''[V_END_YYYYMMDD]'' */
            GROUP BY M.PLAN_WEEK, M.DIVISION_ID/*, M.DEPT_ID*/, M.CUSTOMER_CODE, M.SCM_SITE_ID
                   , M.SUMMARY_BUCKET_TYPE, M.MEASURE, M.MEASURE_GROUP, M.EDI_FCST_YN, M.CUSTOMER_PSI
                   , M.UPLOAD_UOM, M.UPLOAD_BUCKET_TYPE
                   /*-- , M.VALID_YN  */
                   , M.MASTER_VALID_YN
                   , CASE M.UPLOAD_BUCKET_TYPE WHEN ''DAILY'' THEN 1
                                               WHEN ''WEEKLY'' THEN 2
                                               WHEN ''MONTHLY'' THEN 3 END
                   ,EDY.EDIT_YN
            -- ORDER BY DIVISION_ID/*, DEPT_ID*/, CUSTOMER_CODE, SCM_SITE_ID, UPLOAD_ORDER, MEASURE_GROUP, MEASURE    -- 2026.10.08 POJ 원본
            ORDER BY DIVISION_ID/*, DEPT_ID*/, UPPER(TRANSLATE(CUSTOMER_CODE, ''_-'', ''/'')), CUSTOMER_CODE, UPPER(TRANSLATE(SCM_SITE_ID, ''_-'', ''/'')), SCM_SITE_ID, UPLOAD_ORDER, MEASURE_GROUP, MEASURE    -- 2026.10.08 POJ 고객 · 사이트 AS-IS 정렬 규칙
            ';
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_PLAN_WEEK]',       V_PLAN_WEEK);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_START_YYYYMMDD]',  V_START_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_END_YYYYMMDD]',    V_END_YYYYMMDD);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_DIVISION_ID]',     FN_SCM_GET_WHERE_SQL('CF.DIVISION_ID'     , 'IN', P_DIVISION_ID));
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_DEPT_ID]',         FN_SCM_GET_WHERE_SQL('S.DEPT_ID'          , 'IN', P_DEPT_ID));  2026.03.27 park.choyi 삭제
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_END_CUSTOMER]',    FN_SCM_GET_WHERE_SQL('CF.CUSTOMER_CODE'   , 'IN', P_END_CUSTOMER));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_SCM_SITE_ID]',     FN_SCM_GET_WHERE_SQL('CF.SCM_SITE_ID'     , 'IN', P_SCM_SITE_ID));
        --V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_BUCKET_TYPE]',     FN_SCM_GET_WHERE_SQL('CF.SUMMARY_BUCKET_TYPE' , 'EQ', P_BUCKET_TYPE));  --[E20250326-000842]_조건은 UPLOAD BUCKET 기준으로 변경
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_VALID_YN]',        FN_SCM_GET_WHERE_SQL('M.MASTER_VALID_YN'  , 'EQ', P_VALID_YN));
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_CREATED_BY]',      P_CREATED_BY);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_GROUP_ID]',        V_GROUP_ID);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[V_BUCKET_TYPE]',     V_BUCKET_TYPE);  /*[E20250326-000842]_CUSTOMER FCST MASTER 조회 로직 수정*/
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_USER_ID]',    P_USER_ID);
        V_SQL_TEXT := REPLACE(V_SQL_TEXT,'[P_MENU_ID]',    P_MENU_ID);
        V_SQL_TEXT := PKG_DMF0007.F_FN_REPLACE_CLOB(V_SQL_TEXT,'[V_ITERATION]', V_ITERATION);
    END IF;
    --EXEC SP_EXECUTESQL @v_sql_text; --, @p_param_list,
    --                              --@p_plan_week, @p_division_code, @p_customer_id, @p_fcst_sit_id, @p_measure, @p_edi_fcst_yn, @p_valid_yn;
    --EXECUTE IMMEDIATE v_sql_text;
    -- DBMS_OUTPUT.PUT_LINE('V_ITERATION LENGTH=' || DBMS_LOB.GETLENGTH(V_ITERATION));
    -- DBMS_OUTPUT.PUT_LINE('V_SQL_TEXT  LENGTH=' || DBMS_LOB.GETLENGTH(V_SQL_TEXT));
    PKG_DMF0007.P_PR_PRINT_CLOB('V_SQL_TEXT', V_SQL_TEXT);
    V_SQL_CURSOR := DBMS_SQL.OPEN_CURSOR;
    DBMS_SQL.PARSE(V_SQL_CURSOR, V_SQL_TEXT, DBMS_SQL.NATIVE);
    V_EXECUTE_RET := DBMS_SQL.EXECUTE(V_SQL_CURSOR);
    O_CURSOR := DBMS_SQL.TO_REFCURSOR(V_SQL_CURSOR);
    V_SQL_CURSOR := NULL;
    IF DBMS_LOB.ISTEMPORARY(V_SQL_TEXT) = 1 THEN
        DBMS_LOB.FREETEMPORARY(V_SQL_TEXT);
    END IF;
    IF DBMS_LOB.ISTEMPORARY(V_ITERATION) = 1 THEN
        DBMS_LOB.FREETEMPORARY(V_ITERATION);
    END IF;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, CASE WHEN 1 = 2 THEN '-' ELSE NULL END AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        IF DBMS_SQL.IS_OPEN(V_SQL_CURSOR) THEN
            DBMS_SQL.CLOSE_CURSOR(V_SQL_CURSOR);
        END IF;
        IF DBMS_LOB.ISTEMPORARY(V_SQL_TEXT) = 1 THEN
            DBMS_LOB.FREETEMPORARY(V_SQL_TEXT);
        END IF;
        IF DBMS_LOB.ISTEMPORARY(V_ITERATION) = 1 THEN
            DBMS_LOB.FREETEMPORARY(V_ITERATION);
        END IF;
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT(
             'P_PLAN_WEEK'       VALUE P_PLAN_WEEK
            ,'P_DIVISION_ID'     VALUE P_DIVISION_ID
            --,'P_DEPT_ID'         VALUE P_DEPT_ID     2026.03.27 park.choyi 삭제
            ,'P_END_CUSTOMER'    VALUE P_END_CUSTOMER
            ,'P_SCM_SITE_ID'     VALUE P_SCM_SITE_ID
            ,'P_BUCKET_TYPE'     VALUE P_BUCKET_TYPE
            ,'P_VALID_YN'        VALUE P_VALID_YN
            ,'P_CREATED_BY'      VALUE P_CREATED_BY
            --,'P_USER_GROUP'      VALUE P_USER_GROUP   2026.03.27 park.choyi 삭제
            ,'P_USER_ID'         VALUE P_USER_ID
            ,'P_MENU_ID'         VALUE P_MENU_ID
        );
        V_BACKTRACE := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
        BEGIN SCM_MGR.PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'ERROR', n_log_count, 'EXCEPTION', '', SYSDATE, V_PROC_INPUT, V_SQL_CODE, V_SQL_ERRMSG, V_BACKTRACE); END;
        RAISE_APPLICATION_ERROR(-20001,
            '[' || V_PROGRAM_NAME || '] SQLCODE=' || V_SQL_CODE ||
            ' / SQLERRM=' || V_SQL_ERRMSG ||
            ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
            ' / PARAMS=' || V_PROC_INPUT
        );
        RAISE;
END P_DMF0007_GET_CUST_FCST_DATA;