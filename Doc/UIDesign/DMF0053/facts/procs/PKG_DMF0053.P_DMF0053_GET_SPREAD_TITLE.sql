PROCEDURE P_DMF0053_GET_SPREAD_TITLE
    (
        P_START_YYYYMMDD    IN  VARCHAR2,
        P_END_YYYYMMDD      IN  VARCHAR2,
        P_CREATED_BY        IN  VARCHAR2,
        P_DIVISION_ID       IN  VARCHAR2,
        P_BUCKET            IN  VARCHAR2,
        P_USER_ID           IN  VARCHAR2,
        P_MENU_ID           IN  VARCHAR2,

        O_RC1               OUT SYS_REFCURSOR,
        O_RESULT_CURSOR     OUT SYS_REFCURSOR
    )
    IS
        V_PROGRAM_ID    VARCHAR2(50) := 'DMF0053';
        V_SHEET_NAME    VARCHAR2(50) := 'CUST Fcst Waterfall';
        V_USER_COL_CNT  NUMBER       := 0;
        -- SQLERRM 은 SQL 문 안에서 직접 못 쓴다(ORA-00904). 변수에 담아 커서로 넘긴다.
        V_ERR_MSG       VARCHAR2(4000);
    BEGIN
        -- 사용자별 컬럼 설정 보유 여부
        SELECT COUNT(*)
          INTO V_USER_COL_CNT
          FROM SCM_MST_TITLESET_USER U
         WHERE U.PROGRAM_ID = V_PROGRAM_ID
           AND U.SHEET_NAME = V_SHEET_NAME
           AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C'
           AND U.USER_ID    = P_CREATED_BY;

        IF V_USER_COL_CNT > 0 THEN
            ----------------------------------------------------------------------------------------
            -- 사용자 설정이 있는 경우
            ----------------------------------------------------------------------------------------
            OPEN O_RC1 FOR
                SELECT U.PROGRAM_ID, U.SHEET_NAME, U.COLUMN_NAME, C.COLUMN_LABEL_NAME
                     , U.SORT_ORDER_NO, U.DATA_SORT_METHOD_CODE
                     , C.SMALL_CLASS_LABEL_NAME, C.LARGE_CLASS_LABEL_NAME
                     , '' AS DAY_CODE
                     , C.FIXED_FLAG, C.COLUMN_WIDTH
                     , C.CELL_CONTROL_OBJECT_TYPE_CODE, C.CELL_COMBO_DATA_TYPE
                     , C.DATA_SCALE_NUMBER, C.DATA_MAX_LENGTH, C.HORIZONTAL_ALIGN_CODE
                     , C.UPPERCASE_APPLY_FLAG, C.VISIBLE_FLAG, C.DEFAULT_FLAG
                     , C.USER_SELECTABLE_FLAG, C.VALID_YN, C.DIVISION_ID
                  FROM SCM_MST_TITLESET_USER  U
                     , SCM_MST_SHEET_COLUMNS  C
                 WHERE U.PROGRAM_ID  = C.PROGRAM_ID
                   AND U.SHEET_NAME  = C.SHEET_NAME
                   AND U.COLUMN_NAME = C.COLUMN_NAME
                   AND U.PROGRAM_ID  = V_PROGRAM_ID
                   AND U.SHEET_NAME  = V_SHEET_NAME
                   AND U.USER_ID     = P_CREATED_BY
                   AND U.USER_INQUIRY_COLUMN_TYPE_CODE = 'C'
                   AND P_DIVISION_ID IN (
                           SELECT REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL)
                             FROM DUAL
                          CONNECT BY LEVEL <= REGEXP_COUNT(C.DIVISION_ID, ',') + 1
                       )
                UNION ALL
                -- 숨김 컬럼 편입 (MEASURE) — 보정 조건. 머리글 주석 참조.
                SELECT C.PROGRAM_ID, C.SHEET_NAME, C.COLUMN_NAME, C.COLUMN_LABEL_NAME
                     , C.SORT_ORDER_NO, C.DATA_SORT_METHOD_CODE
                     , C.SMALL_CLASS_LABEL_NAME, C.LARGE_CLASS_LABEL_NAME
                     , '' AS DAY_CODE
                     , C.FIXED_FLAG, C.COLUMN_WIDTH
                     , C.CELL_CONTROL_OBJECT_TYPE_CODE, C.CELL_COMBO_DATA_TYPE
                     , C.DATA_SCALE_NUMBER, C.DATA_MAX_LENGTH, C.HORIZONTAL_ALIGN_CODE
                     , C.UPPERCASE_APPLY_FLAG, C.VISIBLE_FLAG, C.DEFAULT_FLAG
                     , C.USER_SELECTABLE_FLAG, C.VALID_YN, C.DIVISION_ID
                  FROM SCM_MST_SHEET_COLUMNS C
                 WHERE C.PROGRAM_ID   = V_PROGRAM_ID
                   AND C.SHEET_NAME   = V_SHEET_NAME
                   AND C.VISIBLE_FLAG = 'N'
--                   AND NVL(TRIM(C.DEFAULT_FLAG), '/') = '/'
                   AND (C.DEFAULT_FLAG = 'N' AND C.USER_SELECTABLE_FLAG = 'N')    -- 2026.10.20 POJ 숨김 칸 편입 판정을 빈 값 대체 비교에서 기본 칸 아님 · 사용자 선택 불가 플래그로 변경(FLAG 는 Y/N 만 사용)
                   AND C.VALID_YN     = 'Y'
                   AND P_DIVISION_ID IN (
                           SELECT REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL)
                             FROM DUAL
                          CONNECT BY LEVEL <= REGEXP_COUNT(C.DIVISION_ID, ',') + 1
                       )
                UNION ALL
                -- 기간 컬럼 (달력)
                SELECT V_PROGRAM_ID AS PROGRAM_ID, V_SHEET_NAME AS SHEET_NAME
                     , T.COLUMN_NAME, T.COLUMN_LABEL_NAME, T.SORT_ORDER_NO
                     , '' AS DATA_SORT_METHOD_CODE
                     , T.SMALL_CLASS_LABEL_NAME, T.LARGE_CLASS_LABEL_NAME, T.DAY_CODE
                     , '' AS FIXED_FLAG, CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 100 ELSE 65 END AS COLUMN_WIDTH   -- 2026.11.22 POJ 동적 기간 칸 폭 30% 확대(ONLY_WEEKLY 100 유지 · 그 외 50 → 65(기존 값 × 1.3), 분기 유지)
                     , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                     , '' AS CELL_COMBO_DATA_TYPE
                     , 0 AS DATA_SCALE_NUMBER, CAST(NULL AS NUMBER) AS DATA_MAX_LENGTH
                     , 'R' AS HORIZONTAL_ALIGN_CODE, 'Y' AS UPPERCASE_APPLY_FLAG
                     , 'Y' AS VISIBLE_FLAG, '' AS DEFAULT_FLAG
                     , '' AS USER_SELECTABLE_FLAG, '' AS VALID_YN, '' AS DIVISION_ID
                  FROM (
                        SELECT 'D_' || A.BASIS_YYYYMMDD AS COLUMN_NAME
                             , A.CALENDAR_DAY  AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME     AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME    AS LARGE_CLASS_LABEL_NAME
                             , A.DAYOFWEEK     AS DAY_CODE
                             , TO_NUMBER(A.BASIS_YYYYMMDD || '31') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND 1 = CASE WHEN P_BUCKET = 'DAILY' THEN 1 ELSE 2 END
                        UNION ALL
                        SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK AS COLUMN_NAME
                             , A.WEEK_NAME  AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME  AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(A.BASIS_START_DATE || '21') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET <> 'ONLY_WEEKLY'  --[GAP377 2026-10-15]
                         GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME
                                , A.BASIS_START_DATE
                        UNION ALL
                        SELECT 'M_' || A.BASIS_YYYYMM AS COLUMN_NAME
                             , A.MONTH_NAME AS COLUMN_LABEL_NAME
                             , A.MONTH_NAME AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(MIN(A.BASIS_START_DATE) || '01') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET <> 'ONLY_WEEKLY'  --[GAP377 2026-10-15]
                         GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME
                        UNION ALL
                        --[GAP377 2026-10-15] ONLY_WEEKLY: one column per ISO week (AS-IS C20220620-000567)
                        SELECT 'W_' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 1, 6) || A.ISO_WEEK AS COLUMN_NAME
                             , A.WEEK_NAME AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME AS SMALL_CLASS_LABEL_NAME
                             , SUBSTR(MIN(A.BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MIN(A.BASIS_YYYYMMDD), 7, 2)
                               || ' ~ ' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 7, 2) AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(MAX(A.BASIS_YYYYMMDD) || '21') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET = 'ONLY_WEEKLY'
                         GROUP BY A.ISO_YYYYWW, A.ISO_WEEK, A.WEEK_NAME
                       ) T
                 ORDER BY SORT_ORDER_NO;

        ELSE
            ----------------------------------------------------------------------------------------
            -- 사용자 설정이 없는 경우 — 컬럼 메타 DEFAULT_FLAG='Y'
            ----------------------------------------------------------------------------------------
            OPEN O_RC1 FOR
                SELECT C.PROGRAM_ID, C.SHEET_NAME, C.COLUMN_NAME, C.COLUMN_LABEL_NAME
                     , C.SORT_ORDER_NO, C.DATA_SORT_METHOD_CODE
                     , C.SMALL_CLASS_LABEL_NAME, C.LARGE_CLASS_LABEL_NAME
                     , '' AS DAY_CODE
                     , C.FIXED_FLAG, C.COLUMN_WIDTH
                     , C.CELL_CONTROL_OBJECT_TYPE_CODE, C.CELL_COMBO_DATA_TYPE
                     , C.DATA_SCALE_NUMBER, C.DATA_MAX_LENGTH, C.HORIZONTAL_ALIGN_CODE
                     , C.UPPERCASE_APPLY_FLAG, C.VISIBLE_FLAG, C.DEFAULT_FLAG
                     , C.USER_SELECTABLE_FLAG, C.VALID_YN, C.DIVISION_ID
                  FROM SCM_MST_SHEET_COLUMNS C
                 WHERE C.PROGRAM_ID   = V_PROGRAM_ID
                   AND C.SHEET_NAME   = V_SHEET_NAME
                   AND C.DEFAULT_FLAG = 'Y'
                   AND C.VALID_YN     = 'Y'
                   AND P_DIVISION_ID IN (
                           SELECT REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL)
                             FROM DUAL
                          CONNECT BY LEVEL <= REGEXP_COUNT(C.DIVISION_ID, ',') + 1
                       )
                UNION ALL
                -- 숨김 컬럼 편입 (MEASURE) — 보정 조건. 머리글 주석 참조.
                SELECT C.PROGRAM_ID, C.SHEET_NAME, C.COLUMN_NAME, C.COLUMN_LABEL_NAME
                     , C.SORT_ORDER_NO, C.DATA_SORT_METHOD_CODE
                     , C.SMALL_CLASS_LABEL_NAME, C.LARGE_CLASS_LABEL_NAME
                     , '' AS DAY_CODE
                     , C.FIXED_FLAG, C.COLUMN_WIDTH
                     , C.CELL_CONTROL_OBJECT_TYPE_CODE, C.CELL_COMBO_DATA_TYPE
                     , C.DATA_SCALE_NUMBER, C.DATA_MAX_LENGTH, C.HORIZONTAL_ALIGN_CODE
                     , C.UPPERCASE_APPLY_FLAG, C.VISIBLE_FLAG, C.DEFAULT_FLAG
                     , C.USER_SELECTABLE_FLAG, C.VALID_YN, C.DIVISION_ID
                  FROM SCM_MST_SHEET_COLUMNS C
                 WHERE C.PROGRAM_ID   = V_PROGRAM_ID
                   AND C.SHEET_NAME   = V_SHEET_NAME
                   AND C.VISIBLE_FLAG = 'N'
--                   AND NVL(TRIM(C.DEFAULT_FLAG), '/') = '/'
                   AND (C.DEFAULT_FLAG = 'N' AND C.USER_SELECTABLE_FLAG = 'N')    -- 2026.10.20 POJ 숨김 칸 편입 판정을 빈 값 대체 비교에서 기본 칸 아님 · 사용자 선택 불가 플래그로 변경(FLAG 는 Y/N 만 사용)
                   AND C.VALID_YN     = 'Y'
                   AND P_DIVISION_ID IN (
                           SELECT REGEXP_SUBSTR(C.DIVISION_ID, '[^,]+', 1, LEVEL)
                             FROM DUAL
                          CONNECT BY LEVEL <= REGEXP_COUNT(C.DIVISION_ID, ',') + 1
                       )
                UNION ALL
                -- 기간 컬럼 (달력)
                SELECT V_PROGRAM_ID AS PROGRAM_ID, V_SHEET_NAME AS SHEET_NAME
                     , T.COLUMN_NAME, T.COLUMN_LABEL_NAME, T.SORT_ORDER_NO
                     , '' AS DATA_SORT_METHOD_CODE
                     , T.SMALL_CLASS_LABEL_NAME, T.LARGE_CLASS_LABEL_NAME, T.DAY_CODE
                     , '' AS FIXED_FLAG, CASE WHEN P_BUCKET = 'ONLY_WEEKLY' THEN 100 ELSE 65 END AS COLUMN_WIDTH   -- 2026.11.22 POJ 동적 기간 칸 폭 30% 확대(ONLY_WEEKLY 100 유지 · 그 외 50 → 65(기존 값 × 1.3), 분기 유지)
                     , 'FPNumber' AS CELL_CONTROL_OBJECT_TYPE_CODE
                     , '' AS CELL_COMBO_DATA_TYPE
                     , 0 AS DATA_SCALE_NUMBER, CAST(NULL AS NUMBER) AS DATA_MAX_LENGTH
                     , 'R' AS HORIZONTAL_ALIGN_CODE, 'Y' AS UPPERCASE_APPLY_FLAG
                     , 'Y' AS VISIBLE_FLAG, '' AS DEFAULT_FLAG
                     , '' AS USER_SELECTABLE_FLAG, '' AS VALID_YN, '' AS DIVISION_ID
                  FROM (
                        SELECT 'D_' || A.BASIS_YYYYMMDD AS COLUMN_NAME
                             , A.CALENDAR_DAY  AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME     AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME    AS LARGE_CLASS_LABEL_NAME
                             , A.DAYOFWEEK     AS DAY_CODE
                             , TO_NUMBER(A.BASIS_YYYYMMDD || '31') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND 1 = CASE WHEN P_BUCKET = 'DAILY' THEN 1 ELSE 2 END
                        UNION ALL
                        SELECT 'W_' || A.BASIS_YYYYMM || A.ISO_WEEK AS COLUMN_NAME
                             , A.WEEK_NAME  AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME  AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(A.BASIS_START_DATE || '21') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET <> 'ONLY_WEEKLY'  --[GAP377 2026-10-15]
                         GROUP BY A.BASIS_YYYYMM, A.ISO_WEEK, A.WEEK_NAME, A.MONTH_NAME
                                , A.BASIS_START_DATE
                        UNION ALL
                        SELECT 'M_' || A.BASIS_YYYYMM AS COLUMN_NAME
                             , A.MONTH_NAME AS COLUMN_LABEL_NAME
                             , A.MONTH_NAME AS SMALL_CLASS_LABEL_NAME
                             , A.MONTH_NAME AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(MIN(A.BASIS_START_DATE) || '01') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET <> 'ONLY_WEEKLY'  --[GAP377 2026-10-15]
                         GROUP BY A.BASIS_YYYYMM, A.MONTH_NAME
                        UNION ALL
                        --[GAP377 2026-10-15] ONLY_WEEKLY: one column per ISO week (AS-IS C20220620-000567)
                        SELECT 'W_' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 1, 6) || A.ISO_WEEK AS COLUMN_NAME
                             , A.WEEK_NAME AS COLUMN_LABEL_NAME
                             , A.WEEK_NAME AS SMALL_CLASS_LABEL_NAME
                             , SUBSTR(MIN(A.BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MIN(A.BASIS_YYYYMMDD), 7, 2)
                               || ' ~ ' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 5, 2) || '.' || SUBSTR(MAX(A.BASIS_YYYYMMDD), 7, 2) AS LARGE_CLASS_LABEL_NAME
                             , '' AS DAY_CODE
                             , TO_NUMBER(MAX(A.BASIS_YYYYMMDD) || '21') AS SORT_ORDER_NO
                          FROM SCM_SYS_CALENDAR_M A
                         WHERE A.BASIS_YYYYMMDD >= P_START_YYYYMMDD
                           AND A.BASIS_YYYYMMDD <= P_END_YYYYMMDD
                           AND P_BUCKET = 'ONLY_WEEKLY'
                         GROUP BY A.ISO_YYYYWW, A.ISO_WEEK, A.WEEK_NAME
                       ) T
                 ORDER BY SORT_ORDER_NO;
        END IF;

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, '' AS EVENT FROM DUAL;

    EXCEPTION
        WHEN OTHERS THEN
            V_ERR_MSG := '[' || $$PLSQL_UNIT || '] ' || SQLERRM;
            -- 커서를 안 열고 나가면 BE 가 읽다 죽는다. 빈 커서라도 반드시 연다.
            IF O_RC1%ISOPEN = FALSE THEN
                OPEN O_RC1 FOR SELECT * FROM SCM_MST_SHEET_COLUMNS WHERE 1 = 0;
            END IF;
            OPEN O_RESULT_CURSOR FOR
                SELECT '1' AS CODE
                     , V_ERR_MSG AS MSG
                     , '' AS EVENT
                  FROM DUAL;
    END P_DMF0053_GET_SPREAD_TITLE;