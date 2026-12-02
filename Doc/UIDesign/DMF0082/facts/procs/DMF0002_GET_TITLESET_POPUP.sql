PROCEDURE         "DMF0002_GET_TITLESET_POPUP" (
    P_PROGRAM_ID  VARCHAR2,
    P_SHEET_NAME  VARCHAR2,
    P_COLUMN_TYPE VARCHAR2,
    P_USER_ID     VARCHAR2,
    P_DIVISION_ID VARCHAR2,
    P_MENU_ID     VARCHAR2,
    O_CURSOR      OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN O_CURSOR FOR
        WITH base AS (
            SELECT DISTINCT
                C.PROGRAM_ID,
                C.SHEET_NAME,
                C.COLUMN_NAME,
                C.COLUMN_LABEL_NAME,
                C.SMALL_CLASS_LABEL_NAME,
                C.LARGE_CLASS_LABEL_NAME,
                C.DATA_SORT_METHOD_CODE,
                C.COLUMN_WIDTH,
                C.SORT_ORDER_NO,
                C.VISIBLE_FLAG,
                COALESCE(C.DEFAULT_FLAG, 'N') AS DEFAULT_FLAG,
                COALESCE(C.USER_SELECTABLE_FLAG, 'Y') AS USER_SELECTABLE_FLAG
            FROM SCM_MGR.SCM_MST_SHEET_COLUMNS C
            WHERE C.PROGRAM_ID = P_PROGRAM_ID
              AND C.SHEET_NAME = P_SHEET_NAME
              AND C.VALID_YN = 'Y'
              -- [2026-11-03 수정] SSP0012 등 DIVISION_ID=NULL(공통) 컬럼이 0행이던 문제 수정.
              --   NULL division 은 divisionId 와 무관하게 항상 포함하도록 OR 조건 추가.
              -- ▼ 원본(변경 전) — 참고용으로 주석 보존:
              --   AND P_DIVISION_ID IN (
              --       SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(C.DIVISION_ID, ','))
              --   )
              -- ▲ 원본 끝. 아래가 적용본:
              AND (C.DIVISION_ID IS NULL OR P_DIVISION_ID IN (
			      SELECT TOKEN FROM TABLE(SCM_MGR.UF_FX_STRING_SPLIT(C.DIVISION_ID, ','))
			    ))
        ),
        usr AS (
            SELECT U.COLUMN_NAME, CASE WHEN U.COLUMN_NAME = 'MEASURE' THEN 9999 ELSE U.SORT_ORDER_NO END AS USER_SORT_ORDER_NO, 
                   U.SUB_TOTAL_FLAG,
                   U.COLUMN_WIDTH AS USER_COLUMN_WIDTH, U.CELL_COLOR, U.TEXT_COLOR   -- ⭐ 2026-07-27 신규
              FROM SCM_MGR.SCM_MST_TITLESET_USER U
             WHERE U.PROGRAM_ID = P_PROGRAM_ID
               AND U.SHEET_NAME = P_SHEET_NAME
               AND U.USER_ID = P_USER_ID
               AND U.USER_INQUIRY_COLUMN_TYPE_CODE = P_COLUMN_TYPE
        ),
        has_user_rows AS (
            SELECT CASE WHEN EXISTS (SELECT 1 FROM usr) THEN 'Y' ELSE 'N' END AS FLAG FROM DUAL
        )
        SELECT
            B.PROGRAM_ID,
            B.SHEET_NAME,
            B.COLUMN_NAME,
            B.COLUMN_LABEL_NAME,
            B.DATA_SORT_METHOD_CODE,
            B.SMALL_CLASS_LABEL_NAME,
            B.LARGE_CLASS_LABEL_NAME,
            B.COLUMN_WIDTH,
            B.SORT_ORDER_NO,
            COALESCE(U.SUB_TOTAL_FLAG, 'N') AS SUB_TOTAL_FLAG,
            'ASC' AS USER_SORT_METHOD_CODE,
            COALESCE(U.USER_SORT_ORDER_NO, B.SORT_ORDER_NO) AS USER_SORT_ORDER_NO,
            CASE
			    WHEN B.USER_SELECTABLE_FLAG = 'N' AND B.VISIBLE_FLAG = 'Y' THEN 'Y'
                WHEN (SELECT FLAG FROM has_user_rows) = 'Y' THEN
			        CASE WHEN U.COLUMN_NAME IS NOT NULL THEN 'Y' ELSE 'N' END
			    ELSE B.DEFAULT_FLAG
			END AS USER_FLAG,
            B.DEFAULT_FLAG,
            B.USER_SELECTABLE_FLAG,
            'N' AS TOTAL_USE_FLAG
            -- ⭐ 2026-07-27 신규: 사용자 저장값 우선, 미저장 시 SHEET_COLUMNS 폴백
            , CASE WHEN B.COLUMN_NAME = 'MEASURE' THEN B.COLUMN_WIDTH
                   ELSE COALESCE(U.USER_COLUMN_WIDTH, B.COLUMN_WIDTH) END AS USER_COLUMN_WIDTH
            , U.CELL_COLOR AS CELL_COLOR
            , U.TEXT_COLOR AS TEXT_COLOR
        FROM base B
        LEFT JOIN usr U ON U.COLUMN_NAME = B.COLUMN_NAME
        ORDER BY USER_SORT_ORDER_NO;
END DMF0002_GET_TITLESET_POPUP;