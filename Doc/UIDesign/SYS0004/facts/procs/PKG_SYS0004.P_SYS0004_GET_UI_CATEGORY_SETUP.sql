PROCEDURE P_SYS0004_GET_UI_CATEGORY_SETUP (
    p_program_id          IN  VARCHAR2,
    p_sheet_name          IN  VARCHAR2,
    p_column_name         IN  VARCHAR2,
    p_colmum_lavel_name   IN  VARCHAR2,
    p_default_flag        IN  VARCHAR2,
    p_valid_yn            IN  VARCHAR2,
    P_USER_ID             IN    VARCHAR2,
    P_MENU_ID             IN    VARCHAR2,
    o_rc1                OUT SYS_REFCURSOR,
    o_rc2                OUT SYS_REFCURSOR,
    O_RESULT_CURSOR      OUT SYS_REFCURSOR
) 

/*
*===================================================================================================
* Program ID   : P_SYS0004_GET_UI_CATEGORY_SETUP
* Description  : UI Category
* Program History
*===================================================================================================
* Date          In Charge       Description
*===================================================================================================
* 2026.03.03   park.choyi       Next SCM
* 2026.11.12   POJ              조회 대상을 메뉴 사용 중(SCM_ADM_MNU_M.USE_YN = 'Y') 화면ID 와 공통 칸 정의 DMF000 으로 한정
*===================================================================================================
*/

AS

    V_ROW_CNT  NUMBER := 0;
    
BEGIN
  

    OPEN o_rc1 FOR

    SELECT C.PROGRAM_ID
         , M.MNU_DESC AS PROGRAM_NAME
         , C.SHEET_NAME
         , C.COLUMN_NAME
         , C.COLUMN_LABEL_NAME
         , C.SORT_ORDER_NO
         , C.DATA_SORT_METHOD_CODE
         , C.SMALL_CLASS_LABEL_NAME
         , C.LARGE_CLASS_LABEL_NAME
         , C.FIXED_FLAG
         , C.COLUMN_WIDTH
         , C.CELL_CONTROL_OBJECT_TYPE_CODE
         , C.CELL_COMBO_DATA_TYPE
         , C.DATA_SCALE_NUMBER
         , C.DATA_MAX_LENGTH
         , C.HORIZONTAL_ALIGN_CODE
         , C.UPPERCASE_APPLY_FLAG
         , C.VISIBLE_FLAG
         , CASE WHEN C.DEFAULT_FLAG = 'NLL' THEN 'NULL' ELSE C.DEFAULT_FLAG END AS DEFAULT_FLAG
         , C.VALID_YN
         , C.USER_SELECTABLE_FLAG
         , C.INPUT_TP_CD
         , C.DIVISION_ID
         , C.ATTRIBUTE1
         , C.ATTRIBUTE2
         , C.ATTRIBUTE3
         , C.ATTRIBUTE4
         , C.ATTRIBUTE5
         , C.ATTRIBUTE6
         , C.ATTRIBUTE7
         , C.ATTRIBUTE8
         , C.ATTRIBUTE9
         , C.ATTRIBUTE10
         , C.CREATED_BY
         , C.CREATION_DATE
         , C.LAST_UPDATED_BY
         , C.LAST_UPDATE_DATE
      FROM SCM_MST_SHEET_COLUMNS C
      LEFT JOIN SCM_ADM_MNU_M M
             ON C.PROGRAM_ID = M.MNU_ID
     WHERE 1=1
-- 2026.11.12 POJ 메뉴 사용 중 화면ID 만 조회 · DMF000(담당자 선택 팝업 공통 칸 정의, 메뉴 밖) 예외 (START)
       AND (EXISTS (SELECT 1
                     FROM SCM_ADM_MNU_M SA
                    WHERE SA.MNU_ID = C.PROGRAM_ID
                      AND SA.USE_YN = 'Y')
           OR C.PROGRAM_ID = 'DMF000')
-- 2026.11.12 POJ 메뉴 사용 중 화면ID 만 조회 · DMF000(담당자 선택 팝업 공통 칸 정의, 메뉴 밖) 예외 (END)
       AND (p_program_id IS NULL OR UPPER(C.PROGRAM_ID) LIKE '%' || UPPER(p_program_id) || '%')               
       AND (p_sheet_name IS NULL OR UPPER(C.SHEET_NAME) LIKE '%' || UPPER(p_sheet_name) || '%')               
       AND (p_column_name IS NULL OR UPPER(C.COLUMN_NAME) LIKE '%' || UPPER(p_column_name) || '%')               
       AND (p_colmum_lavel_name IS NULL OR UPPER(C.COLUMN_LABEL_NAME) LIKE '%' || UPPER(p_colmum_lavel_name) || '%')               
       AND (p_valid_yn IS NULL OR p_valid_yn = 'ALL' OR C.VALID_YN = p_valid_yn)        
       AND C.PROGRAM_ID IS NOT NULL
     ORDER BY C.PROGRAM_ID, C.SHEET_NAME, C.SORT_ORDER_NO;

    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;
    
    OPEN o_rc2 FOR

    SELECT A.*
    FROM (
        SELECT C.PROGRAM_ID
             , C.SHEET_NAME
             , C.COLUMN_NAME
             , C.COLUMN_LABEL_NAME
             , C.SORT_ORDER_NO
             , C.SMALL_CLASS_LABEL_NAME
             , C.LARGE_CLASS_LABEL_NAME
             , CASE WHEN C.DEFAULT_FLAG = 'NLL' THEN 'NULL' ELSE C.DEFAULT_FLAG END AS DEFAULT_FLAG
             , C.USER_SELECTABLE_FLAG
             , C.INPUT_TP_CD
             , C.DIVISION_ID
             , C.VALID_YN
             , C.CREATED_BY
             , C.CREATION_DATE
             , C.LAST_UPDATED_BY
             , C.LAST_UPDATE_DATE
             , C.ATTRIBUTE1
             , C.ATTRIBUTE2
             , C.ATTRIBUTE3 AS MEASURE_COLOR
             , C.ATTRIBUTE4
             , C.ATTRIBUTE5
             , C.ATTRIBUTE6
             , B.MNU_DESC AS PROGRAM_NAME
        FROM SCM_MST_SHEET_MEASURE C
        LEFT JOIN scm_adm_mnu_m B
               ON C.PROGRAM_ID = B.MNU_ID
        WHERE 1=1
-- 2026.11.12 POJ 메뉴 사용 중 화면ID 만 조회 · DMF000(담당자 선택 팝업 공통 칸 정의, 메뉴 밖) 예외 (START)
          AND (EXISTS (SELECT 1
                        FROM SCM_ADM_MNU_M SA
                       WHERE SA.MNU_ID = C.PROGRAM_ID
                         AND SA.USE_YN = 'Y')
              OR C.PROGRAM_ID = 'DMF000')
-- 2026.11.12 POJ 메뉴 사용 중 화면ID 만 조회 · DMF000(담당자 선택 팝업 공통 칸 정의, 메뉴 밖) 예외 (END)
          AND (p_program_id IS NULL OR UPPER(C.PROGRAM_ID) LIKE '%' || UPPER(p_program_id) || '%')               
          AND (p_sheet_name IS NULL OR UPPER(C.SHEET_NAME) LIKE '%' || UPPER(p_sheet_name) || '%')               
          AND (p_column_name IS NULL OR UPPER(C.COLUMN_NAME) LIKE '%' || UPPER(p_column_name) || '%')               
          AND (p_colmum_lavel_name IS NULL OR UPPER(C.COLUMN_LABEL_NAME) LIKE '%' || UPPER(p_colmum_lavel_name) || '%')               
          AND (p_valid_yn IS NULL OR p_valid_yn = 'ALL' OR C.VALID_YN = p_valid_yn)          
    ) A
    WHERE A.PROGRAM_ID IS NOT NULL
    ORDER BY A.PROGRAM_ID, A.SHEET_NAME, A.SORT_ORDER_NO;
    
    V_ROW_CNT := V_ROW_CNT + SQL%ROWCOUNT;

    OPEN O_RESULT_CURSOR FOR
         SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(V_ROW_CNT) AS EVENT FROM DUAL;
         
EXCEPTION
    WHEN OTHERS THEN

        RAISE_APPLICATION_ERROR(-20001,
        '[' || $$PLSQL_UNIT || '] SQLCODE=' || TO_CHAR(SQLCODE) ||
        ' / SQLERRM=' || SQLERRM ||
        ' / BACKTRACE=' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE ||
        ' / PARAMS=' || '-' );


END P_SYS0004_GET_UI_CATEGORY_SETUP;