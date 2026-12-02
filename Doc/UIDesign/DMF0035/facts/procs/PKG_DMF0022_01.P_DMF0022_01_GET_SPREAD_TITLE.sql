PROCEDURE P_DMF0022_01_GET_SPREAD_TITLE
(
    P_START_YYYYMMDD    IN VARCHAR2,
    P_END_YYYYMMDD      IN VARCHAR2,
    P_CREATED_BY        IN VARCHAR2,
    P_DIVISION_ID       IN VARCHAR2,
    P_BUCKET            IN VARCHAR2,
    P_USER_ID           IN VARCHAR2,
    P_MENU_ID           IN VARCHAR2,
    O_RC1               OUT SYS_REFCURSOR,
    O_RESULT_CURSOR     OUT SYS_REFCURSOR
)
/*
 * Program ID  : DMF0022_GET_SPREAD_TITLE
 * Description : Procedure 작성 가이드
 * Usage       : Procedure 작성 시 참조하세요!
 * Parameter   :
 *
 *--------------------------------------------------------------------------------------------------
 * Date        In Charge    Description
 *--------------------------------------------------------------------------------------------------
 * 2018/02/05  pjs       Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 20180618   JYE  Div별로 연동
 * 2018/10/26     JYE       스프레드 해더 칼럼 통합(일반 데이터 + 날짜데이터)
 * 2021/11/15 rosia27   [PJ20209643] SALES PLAN WATERFALL 속도개선
 * 2022.07.19 kdw2819   [C20220620-000567]GSCM DM 시스템의 수작업 LOSS 및 분석 용이하기 위한 기능 개선 ( Partail week의 경우 week만 표시)
 */
AS
    i_Count         PLS_INTEGER := 0;
    v_program_id    VARCHAR2(50 CHAR) := 'DMF0035';   /* [DMF0035_01] */  --[E20260909-TYPEAXIS] SHEET_COLUMNS/SHEET_MEASURE/TITLESET 축 = PROGRAM_ID 'DMF0035' + AS-IS 실등록 시트명 (사용자 지시 2026-09-09). PKG 명은 유지.
    v_sheet_name    VARCHAR2(50 CHAR) := 'Sales Plan Waterfall';  --[E20260806-WF] SHEET_COLUMNS/TITLESET 실등록명(FE) 정합
    V_PROC_INPUT    VARCHAR2(4000 CHAR);
    V_BACKTRACE     VARCHAR2(4000 CHAR);
    V_SQL_CODE      VARCHAR2(100  CHAR);
    V_SQL_ERRMSG    VARCHAR2(1000 CHAR);
    n_log_count     PLS_INTEGER := 0;
    V_PROGRAM_NAME  VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
    V_DAILY_YN      VARCHAR2(1 CHAR) := 'N';  -- [E20261109-ALLBUCKET]
BEGIN
    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;
    V_DAILY_YN := F_DAILY_YN(P_BUCKET, P_START_YYYYMMDD, P_END_YYYYMMDD);  -- [E20261109-ALLBUCKET] 메인 SP 와 같은 규칙
    SELECT COUNT(*)
      INTO i_Count
      FROM SCM_MGR.SCM_MST_TITLESET_USER U
     WHERE U.PROGRAM_ID                      = v_program_id
       AND U.SHEET_NAME                      = v_sheet_name
       AND U.USER_ID                         = P_CREATED_BY
       AND U.USER_INQUIRY_COLUMN_TYPE_CODE   = 'C';
    -- 날짜 컬럼 인라인 뷰 (DAILY/WEEKLY/MONTHLY/ONLY_WEEKLY 조건 공통)
    -- CONVERT(CHAR(2), 31) → TO_CHAR(31, 'FM00')
    -- SUBSTRING → SUBSTR
    -- + (문자열 연결) → ||
    IF i_Count > 0 THEN
        OPEN O_RC1 FOR
            SELECT U.PROGRAM_ID
                 , U.SHEET_NAME
                 , U.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , U.SORT_ORDER_NO        --CONVERT(NVARCHAR(10), U.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , U.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , ''            AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , C.DIVISION_ID
                 , EDY.EDIT_YN
              FROM SCM_MGR.SCM_MST_TITLESET_USER  U
                 , SCM_MGR.SCM_MST_SHEET_COLUMNS  C
                   INNER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY
                        ON EDY.USER_ID = P_USER_ID
                       AND EDY.MNU_ID  = P_MENU_ID
                       AND EDY.UNIT_ID = P_DIVISION_ID  --[E20260806-WF] C.DIVISION_ID 는 콤마 목록 — 정확일치 조인은 단독값 행만 생존(고정컬럼 2개 결함)
             WHERE U.PROGRAM_ID  = C.PROGRAM_ID
               AND U.SHEET_NAME  = C.SHEET_NAME
               AND U.COLUMN_NAME = C.COLUMN_NAME
               AND U.PROGRAM_ID  = v_program_id
               AND U.SHEET_NAME  = v_sheet_name
               AND U.USER_ID     = P_CREATED_BY
               AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C'
               AND P_DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL))
                         FROM DUAL
                       CONNECT BY REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )    -- 20180620 division 추가
            UNION ALL
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO        --CONVERT(NVARCHAR(10), U.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , ''            AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , C.DIVISION_ID
                 , EDY.EDIT_YN
              FROM SCM_MGR.SCM_MST_SHEET_COLUMNS C
                   INNER JOIN SCM_MGR.SCM_ADM_USER_MNU_EDIT_AUTH_V EDY
                        ON EDY.USER_ID = P_USER_ID
                       AND EDY.MNU_ID  = P_MENU_ID
                       AND EDY.UNIT_ID = P_DIVISION_ID  --[E20260806-WF] C.DIVISION_ID 는 콤마 목록 — 정확일치 조인은 단독값 행만 생존(고정컬럼 2개 결함)
             WHERE C.PROGRAM_ID   = v_program_id
               AND C.SHEET_NAME   = v_sheet_name
               AND C.VISIBLE_FLAG = 'N'
               AND RTRIM(C.DEFAULT_FLAG, ' -') IS NULL  --[E20260806-WF] 빈값 판정: NULL/' '/'-' 동일 취급
               AND C.VALID_YN     = 'Y'
               AND P_DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL))
                         FROM DUAL
                       CONNECT BY REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )    -- 20180620 division 추가
            UNION ALL
            SELECT v_program_id   AS PROGRAM_ID
                 , v_sheet_name   AS SHEET_NAME
                 , T.COLUMN_NAME
                 , T.COLUMN_LABEL_NAME
                 , ROW_NUMBER() OVER(ORDER BY T.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , ''             AS DATA_SORT_METHOD_CODE
                 , T.SMALL_CLASS_LABEL_NAME
                 , T.LARGE_CLASS_LABEL_NAME
                 , T.DAY_CODE
                 , ''             AS FIXED_FLAG
                 , CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 100 ELSE 117 END AS COLUMN_WIDTH   -- 2026.11.22 POJ 동적 기간 칸 폭 30% 확대(ONLY_WEEKLY 100 유지 · 그 외 50 → 117(화면 표시 너비 90 × 1.3), 분기 유지)
                 , T.CELL_CONTROL_OBJECT_TYPE_CODE   --'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                 , ''             AS CELL_COMBO_DATA_TYPE
                 , 3              AS DATA_SCALE_NUMBER
                 , NULL           AS DATA_MAX_LENGTH
                 , 'R'            AS HORIZONTAL_ALIGN_CODE
                 , 'Y'            AS UPPERCASE_APPLY_FLAG
                 , 'Y'            AS VISIBLE_FLAG
                 , ''             AS DEFAULT_FLAG
                 , ''             AS USER_SELECTABLE_FLAG
                 , ''             AS VALID_YN
                 , ''             AS DIVISION_ID
                 , 'N'            AS EDIT_YN
              FROM (
                       SELECT 'D_' || A.BASIS_YYYYMMDD       AS COLUMN_NAME
                            , A.CALENDAR_DAY                  AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME                     AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                    AS LARGE_CLASS_LABEL_NAME
                            , A.DAYOFWEEK                     AS DAY_CODE
                            , A.BASIS_YYYYMMDD || TO_CHAR(31, 'FM00') AS SORT_ORDER_NO
                            , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN V_DAILY_YN = 'Y' THEN 1 ELSE 2 END  -- [E20261109-ALLBUCKET] 구: P_BUCKET = 'DAILY'
                       /*UNION ALL
                       SELECT 'DB_' || A.BASIS_YYYYMMDD  AS COLUMN_NAME
                            , A.CALENDAR_DAY            AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME               AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME              AS LARGE_CLASS_LABEL_NAME
                            , ''                        AS DAY_CODE
                            , A.BASIS_YYYYMMDD || TO_CHAR(32, 'FM00') AS SORT_ORDER_NO
                            , 'FPText' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD*/
                       UNION ALL
                       SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK  AS COLUMN_NAME
                            , A.WEEK_NAME                            AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME                            AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                           AS LARGE_CLASS_LABEL_NAME
                            , ''                                     AS DAY_CODE
                            , A.BASIS_START_DATE || TO_CHAR(21, 'FM00') AS SORT_ORDER_NO
                            , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN P_BUCKET <> 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME, A.BASIS_START_DATE
                       /*UNION ALL
                       SELECT 'WB_' || A.BASIS_YYYYMM || A.ISO_WEEK  AS COLUMN_NAME
                            , A.WEEK_NAME           AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME           AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME          AS LARGE_CLASS_LABEL_NAME
                            , ''                    AS DAY_CODE
                            , A.BASIS_START_DATE || TO_CHAR(22, 'FM00') AS SORT_ORDER_NO
                            , 'FPText' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME, A.BASIS_START_DATE*/
                       UNION ALL
                       SELECT 'M_' || A.BASIS_YYYYMM              AS COLUMN_NAME
                            , A.MONTH_NAME                         AS COLUMN_LABEL_NAME
                            , A.MONTH_NAME                         AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                         AS LARGE_CLASS_LABEL_NAME
                            , ''                                   AS DAY_CODE
                            , MIN(A.BASIS_START_DATE) || TO_CHAR(1, 'FM00') AS SORT_ORDER_NO
                            , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN P_BUCKET <> 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME
                       /*UNION ALL
                       SELECT 'MB_' || A.BASIS_YYYYMM  AS COLUMN_NAME
                            , A.MONTH_NAME             AS COLUMN_LABEL
                            , A.MONTH_NAME             AS SMALL_LABEL_NAME
                            , A.MONTH_NAME             AS LARGE_LABEL_NAME
                            , ''                       AS DAY_CODE
                            , MIN(A.BASIS_START_DATE) || TO_CHAR(11, 'FM00') AS SORT_ORDER_NO
                            , 'FPText' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME*/
                       --ORDER BY sort_order_no
                       -- 2022.07.19  kdw2819   [C20220620-000567]GSCM DM 시스템의 수작업 LOSS 및 분석 용이하기 위한 기능 개선 ( Partail week의 경우 week만 표시)
                       UNION ALL
                       SELECT 'W_' || SUBSTR(MAX(BASIS_YYYYMMDD), 1, 6) || ISO_WEEK  AS COLUMN_NAME
                            , WEEK_NAME                                                AS COLUMN_LABEL_NAME
                            , WEEK_NAME                                                AS SMALL_CLASS_LABEL_NAME
                            , SUBSTR(MIN(BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MIN(BASIS_YYYYMMDD), 7, 2)
                                  || ' ~ ' || SUBSTR(MAX(BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MAX(BASIS_YYYYMMDD), 7, 2)
                                                                                       AS LARGE_CLASS_LABEL_NAME
                            , ''                                                       AS DAY_CODE
                            , MAX(BASIS_YYYYMMDD) || TO_CHAR(21, 'FM00')              AS SORT_ORDER_NO
                            -- , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                            , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                          AND 1 = CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY ISO_YYYYWW, ISO_WEEK, WEEK_NAME
                   ) T
             ORDER BY SORT_ORDER_NO;
        DBMS_OUTPUT.PUT_LINE('-------------' || P_BUCKET);
    ELSE
        OPEN O_RC1 FOR
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO        --CONVERT(NVARCHAR(10), U.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , ''            AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , C.DIVISION_ID
                 , EDY.EDIT_YN
              FROM SCM_MGR.SCM_MST_SHEET_COLUMNS C
                   INNER JOIN TABLE(SCM_MGR.PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) EDY
                       ON EDY.UNIT_ID = P_DIVISION_ID  --[E20260806-WF] C.DIVISION_ID 는 콤마 목록 — 정확일치 조인은 단독값 행만 생존(고정컬럼 2개 결함)
             WHERE C.PROGRAM_ID   = v_program_id
               AND C.SHEET_NAME   = v_sheet_name
               AND C.DEFAULT_FLAG = 'Y'
               AND C.VALID_YN     = 'Y'
               AND P_DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL))
                         FROM DUAL
                       CONNECT BY REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )    -- 20180620 division 추가
            UNION ALL
            SELECT C.PROGRAM_ID
                 , C.SHEET_NAME
                 , C.COLUMN_NAME
                 , C.COLUMN_LABEL_NAME
                 , C.SORT_ORDER_NO        --CONVERT(NVARCHAR(10), U.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , C.DATA_SORT_METHOD_CODE
                 , C.SMALL_CLASS_LABEL_NAME
                 , C.LARGE_CLASS_LABEL_NAME
                 , ''            AS DAY_CODE
                 , C.FIXED_FLAG
                 , C.COLUMN_WIDTH
                 , C.CELL_CONTROL_OBJECT_TYPE_CODE
                 , C.CELL_COMBO_DATA_TYPE
                 , C.DATA_SCALE_NUMBER
                 , C.DATA_MAX_LENGTH
                 , C.HORIZONTAL_ALIGN_CODE
                 , C.UPPERCASE_APPLY_FLAG
                 , C.VISIBLE_FLAG
                 , C.DEFAULT_FLAG
                 , C.USER_SELECTABLE_FLAG
                 , C.VALID_YN
                 , C.DIVISION_ID
                 , EDY.EDIT_YN
              FROM SCM_MGR.SCM_MST_SHEET_COLUMNS C
                   INNER JOIN TABLE(SCM_MGR.PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) EDY
                       ON EDY.UNIT_ID = P_DIVISION_ID  --[E20260806-WF] C.DIVISION_ID 는 콤마 목록 — 정확일치 조인은 단독값 행만 생존(고정컬럼 2개 결함)
             WHERE C.PROGRAM_ID   = v_program_id
               AND C.SHEET_NAME   = v_sheet_name
               AND C.VISIBLE_FLAG = 'N'
               AND RTRIM(C.DEFAULT_FLAG, ' -') IS NULL  --[E20260806-WF] 빈값 판정: NULL/' '/'-' 동일 취급
               AND C.VALID_YN     = 'Y'
               AND P_DIVISION_ID IN (
                       SELECT TRIM(REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL))
                         FROM DUAL
                       CONNECT BY REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL) IS NOT NULL
                   )    -- 20180620 division 추가
            UNION ALL
            SELECT v_program_id   AS PROGRAM_ID
                 , v_sheet_name   AS SHEET_NAME
                 , T.COLUMN_NAME
                 , T.COLUMN_LABEL_NAME
                 , ROW_NUMBER() OVER(ORDER BY T.SORT_ORDER_NO) AS SORT_ORDER_NO
                 , ''             AS DATA_SORT_METHOD_CODE
                 , T.SMALL_CLASS_LABEL_NAME
                 , T.LARGE_CLASS_LABEL_NAME
                 , T.DAY_CODE
                 , ''             AS FIXED_FLAG
                 , CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 100 ELSE 117 END AS COLUMN_WIDTH   -- 2026.11.22 POJ 동적 기간 칸 폭 30% 확대(ONLY_WEEKLY 100 유지 · 그 외 50 → 117(화면 표시 너비 90 × 1.3), 분기 유지)
                 , 'FPNumber'     AS CELL_CONTROL_OBJECT_TYPE_CODE
                 , ''             AS CELL_COMBO_DATA_TYPE
                 , 3              AS DATA_SCALE_NUMBER
                 , NULL           AS DATA_MAX_LENGTH
                 , 'R'            AS HORIZONTAL_ALIGN_CODE
                 , 'Y'            AS UPPERCASE_APPLY_FLAG
                 , 'Y'            AS VISIBLE_FLAG
                 , ''             AS DEFAULT_FLAG
                 , ''             AS USER_SELECTABLE_FLAG
                 , ''             AS VALID_YN
                 , ''             AS DIVISION_ID
                 , 'N'            AS EDIT_YN
              FROM (
                       SELECT 'D_' || A.BASIS_YYYYMMDD       AS COLUMN_NAME
                            , A.CALENDAR_DAY                  AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME                     AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                    AS LARGE_CLASS_LABEL_NAME
                            , A.DAYOFWEEK                     AS DAY_CODE
                            , A.BASIS_YYYYMMDD || TO_CHAR(31, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN V_DAILY_YN = 'Y' THEN 1 ELSE 2 END  -- [E20261109-ALLBUCKET] 구: P_BUCKET = 'DAILY'
                       /*UNION ALL
                       SELECT 'DB_' || A.BASIS_YYYYMMDD  AS COLUMN_NAME
                            , A.CALENDAR_DAY            AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME               AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME              AS LARGE_CLASS_LABEL_NAME
                            , ''                        AS DAY_CODE
                            , A.BASIS_YYYYMMDD || TO_CHAR(32, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD*/
                       UNION ALL
                       SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK  AS COLUMN_NAME
                            , A.WEEK_NAME                            AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME                            AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                           AS LARGE_CLASS_LABEL_NAME
                            , ''                                     AS DAY_CODE
                            , A.BASIS_START_DATE || TO_CHAR(21, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN P_BUCKET <> 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME, A.BASIS_START_DATE
                       /*UNION ALL
                       SELECT 'WB_' || A.BASIS_YYYYMM || A.ISO_WEEK  AS COLUMN_NAME
                            , A.WEEK_NAME           AS COLUMN_LABEL_NAME
                            , A.WEEK_NAME           AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME          AS LARGE_CLASS_LABEL_NAME
                            , ''                    AS DAY_CODE
                            , A.BASIS_START_DATE || TO_CHAR(22, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME, A.BASIS_START_DATE*/
                       UNION ALL
                       SELECT 'M_' || A.BASIS_YYYYMM              AS COLUMN_NAME
                            , A.MONTH_NAME                         AS COLUMN_LABEL_NAME
                            , A.MONTH_NAME                         AS SMALL_CLASS_LABEL_NAME
                            , A.MONTH_NAME                         AS LARGE_CLASS_LABEL_NAME
                            , ''                                   AS DAY_CODE
                            , MIN(A.BASIS_START_DATE) || TO_CHAR(1, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD --CONVERT(CHAR(8), CURRENT_TIMESTAMP, 112)
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD   --CONVERT(CHAR(8), DATEADD(YYYY, 1, CURRENT_TIMESTAMP), 112)
                          AND 1 = CASE WHEN P_BUCKET <> 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME
                       /*UNION ALL
                       SELECT 'MB_' || A.BASIS_YYYYMM  AS COLUMN_NAME
                            , A.MONTH_NAME             AS COLUMN_LABEL
                            , A.MONTH_NAME             AS SMALL_LABEL_NAME
                            , A.MONTH_NAME             AS LARGE_LABEL_NAME
                            , ''                       AS DAY_CODE
                            , MIN(A.BASIS_START_DATE) || TO_CHAR(11, 'FM00') AS SORT_ORDER_NO
                         FROM SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                        GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME*/
                       --ORDER BY sort_order_no
                       -- 2022.07.19  kdw2819   [C20220620-000567]GSCM DM 시스템의 수작업 LOSS 및 분석 용이하기 위한 기능 개선 ( Partail week의 경우 week만 표시)
                       UNION ALL
                       SELECT 'W_' || SUBSTR(MAX(BASIS_YYYYMMDD), 1, 6) || ISO_WEEK  AS COLUMN_NAME
                            , WEEK_NAME                                                AS COLUMN_LABEL_NAME
                            , WEEK_NAME                                                AS SMALL_CLASS_LABEL_NAME
                            , SUBSTR(MIN(BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MIN(BASIS_YYYYMMDD), 7, 2)
                                  || ' ~ ' || SUBSTR(MAX(BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MAX(BASIS_YYYYMMDD), 7, 2)
                                                                                       AS LARGE_CLASS_LABEL_NAME
                            , ''                                                       AS DAY_CODE
                            , MAX(BASIS_YYYYMMDD) || TO_CHAR(21, 'FM00')              AS SORT_ORDER_NO
                         FROM SCM_MGR.SCM_SYS_CALENDAR_M A
                        WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                          AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                          AND 1 = CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 1 ELSE 2 END
                        GROUP BY ISO_YYYYWW, ISO_WEEK, WEEK_NAME
                   ) T
             ORDER BY SORT_ORDER_NO;
    END IF;
    OPEN O_RESULT_CURSOR FOR
    SELECT '0' AS CODE, 'SUCCESS' AS MSG, NULL AS EVENT FROM DUAL;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        V_SQL_CODE   := TO_CHAR(SQLCODE);
        V_SQL_ERRMSG := SQLERRM;
        V_PROC_INPUT := JSON_OBJECT(
             'P_START_YYYYMMDD' VALUE P_START_YYYYMMDD
            ,'P_END_YYYYMMDD'   VALUE P_END_YYYYMMDD
            ,'P_CREATED_BY'     VALUE P_CREATED_BY
            ,'P_DIVISION_ID'    VALUE P_DIVISION_ID
            ,'P_BUCKET'         VALUE P_BUCKET
            ,'P_USER_ID'        VALUE P_USER_ID
            ,'P_MENU_ID'        VALUE P_MENU_ID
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
END P_DMF0022_01_GET_SPREAD_TITLE;