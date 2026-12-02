PROCEDURE P_SYS0004_SAVE_UI_CATEGORY_SETUP_COLUMN(
    P_DATA      IN    CLOB,
    P_USER_ID   IN    VARCHAR2,
    
    O_RESULT_CURSOR      OUT SYS_REFCURSOR
	) 

/*
*===================================================================================================
* Program ID   : P_SYS0004_SAVE_UI_CATEGORY_SETUP_COLUMN
* Description  : UI Category
* Program History
*===================================================================================================
* Date          In Charge       Description
*===================================================================================================
* 2026.03.03   park.choyi       Next SCM
*===================================================================================================
*/

  IS
		EX_BIZ_EX	EXCEPTION;
		V_ROW_CNT	NUMBER := 0;
		V_ERR_MSG 	VARCHAR2(4000);
	BEGIN
    
		MERGE INTO  SCM_MST_SHEET_COLUMNS TGT
			 USING  ( SELECT  
                      V_PROGRAM_ID                    AS PROGRAM_ID
                    , V_SHEET_NAME                    AS SHEET_NAME
                    , V_COLUMN_NAME                   AS COLUMN_NAME
                    , V_COLUMN_LABEL_NAME             AS COLUMN_LABEL_NAME
                    , N_SORT_ORDER_NO                 AS SORT_ORDER_NO
                    , V_DATA_SORT_METHOD_CODE         AS DATA_SORT_METHOD_CODE
                    , V_SMALL_CLASS_LABEL_NAME        AS SMALL_CLASS_LABEL_NAME
                    , V_LARGE_CLASS_LABEL_NAME        AS LARGE_CLASS_LABEL_NAME
                    , V_FIXED_FLAG                    AS FIXED_FLAG
                    , N_COLUMN_WIDTH                  AS COLUMN_WIDTH
                    , V_CELL_CONTROL_OBJECT_TYPE_CODE AS CELL_CONTROL_OBJECT_TYPE_CODE
                    , V_CELL_COMBO_DATA_TYPE          AS CELL_COMBO_DATA_TYPE
                    , N_DATA_SCALE_NUMBER             AS DATA_SCALE_NUMBER
                    , N_DATA_MAX_LENGTH               AS DATA_MAX_LENGTH
                    , V_HORIZONTAL_ALIGN_CODE         AS HORIZONTAL_ALIGN_CODE
                    , V_UPPERCASE_APPLY_FLAG          AS UPPERCASE_APPLY_FLAG
                    , V_VISIBLE_FLAG                  AS VISIBLE_FLAG
                    , V_DIVISION_ID                   AS DIVISION_ID
                    , V_DEFAULT_FLAG                  AS DEFAULT_FLAG
                    , V_USER_SELECTABLE_FLAG          AS USER_SELECTABLE_FLAG
                    , V_INPUT_TP_CD                   AS INPUT_TP_CD
                    , NULLIF(TRIM(V_ATTRIBUTE1), '')  AS ATTRIBUTE1
                    , NULLIF(TRIM(V_ATTRIBUTE2), '')  AS ATTRIBUTE2
                    , NULLIF(TRIM(V_ATTRIBUTE3), '')  AS ATTRIBUTE3
                    , NULLIF(TRIM(V_ATTRIBUTE4), '')  AS ATTRIBUTE4
                    , NULLIF(TRIM(V_ATTRIBUTE5), '')  AS ATTRIBUTE5
                    , NULLIF(TRIM(V_ATTRIBUTE6), '')  AS ATTRIBUTE6
                    , NULLIF(TRIM(V_ATTRIBUTE7), '')  AS ATTRIBUTE7
                    , NULLIF(TRIM(V_ATTRIBUTE8), '')  AS ATTRIBUTE8
                    , NULLIF(TRIM(V_ATTRIBUTE9), '')  AS ATTRIBUTE9
                    , NULLIF(TRIM(V_ATTRIBUTE10), '')  AS ATTRIBUTE10
                    , NVL(V_VALID_YN, 'Y')            AS VALID_YN
                    , P_USER_ID                          AS USER_ID
						FROM JSON_TABLE(P_DATA, '$[*]'
			    	 	COLUMNS (              
                    V_PROGRAM_ID                    VARCHAR2(100 CHAR) PATH '$."PROGRAM_ID"'
                  , V_SHEET_NAME                    VARCHAR2(150 CHAR) PATH '$."SHEET_NAME"'
                  , V_COLUMN_NAME                   VARCHAR2(200 CHAR) PATH '$."COLUMN_NAME"'
                  , V_COLUMN_LABEL_NAME             VARCHAR2(150 CHAR) PATH '$."COLUMN_LABEL_NAME"'
                  , N_SORT_ORDER_NO                 NUMBER(10)         PATH '$."SORT_ORDER_NO"'
                  , V_DATA_SORT_METHOD_CODE         VARCHAR2(10 CHAR)  PATH '$."DATA_SORT_METHOD_CODE"'
                  , V_SMALL_CLASS_LABEL_NAME        VARCHAR2(150 CHAR) PATH '$."SMALL_CLASS_LABEL_NAME"'
                  , V_LARGE_CLASS_LABEL_NAME        VARCHAR2(150 CHAR) PATH '$."LARGE_CLASS_LABEL_NAME"'
                  , V_FIXED_FLAG                    VARCHAR2(1 CHAR)   PATH '$."FIXED_FLAG"'
                  , N_COLUMN_WIDTH                  NUMBER(10)         PATH '$."COLUMN_WIDTH"'
                  , V_CELL_CONTROL_OBJECT_TYPE_CODE VARCHAR2(50 CHAR)  PATH '$."CELL_CONTROL_OBJECT_TYPE_CODE"'
                  , V_CELL_COMBO_DATA_TYPE          VARCHAR2(50 CHAR)  PATH '$."CELL_COMBO_DATA_TYPE"'
                  , N_DATA_SCALE_NUMBER             NUMBER(10)         PATH '$."DATA_SCALE_NUMBER"'
                  , N_DATA_MAX_LENGTH               NUMBER(10)         PATH '$."DATA_MAX_LENGTH"'
                  , V_HORIZONTAL_ALIGN_CODE         VARCHAR2(50 CHAR)  PATH '$."HORIZONTAL_ALIGN_CODE"'
                  , V_UPPERCASE_APPLY_FLAG          VARCHAR2(1 CHAR)   PATH '$."UPPERCASE_APPLY_FLAG"'
                  , V_VISIBLE_FLAG                  VARCHAR2(1 CHAR)   PATH '$."VISIBLE_FLAG"'
                  , V_DIVISION_ID                   VARCHAR2(200 CHAR) PATH '$."DIVISION_ID"'
                  , V_DEFAULT_FLAG                  VARCHAR2(1 CHAR)   PATH '$."DEFAULT_FLAG"'
                  , V_USER_SELECTABLE_FLAG          VARCHAR2(1 CHAR)   PATH '$."USER_SELECTABLE_FLAG"'
                  , V_INPUT_TP_CD                   VARCHAR2(100 CHAR) PATH '$."INPUT_TP_CD"'
                  , V_ATTRIBUTE1                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE1"'
                  , V_ATTRIBUTE2                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE2"'
                  , V_ATTRIBUTE3                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE3"'
                  , V_ATTRIBUTE4                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE4"'
                  , V_ATTRIBUTE5                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE5"'
                  , V_ATTRIBUTE6                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE6"'
                  , V_ATTRIBUTE7                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE7"'
                  , V_ATTRIBUTE8                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE8"'
                  , V_ATTRIBUTE9                    VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE9"'
                  , V_ATTRIBUTE10                   VARCHAR2(400 CHAR) PATH '$."ATTRIBUTE10"'
                  , V_VALID_YN                      VARCHAR2(1 CHAR)   PATH '$."VALID_YN"'
              
			    	 	))) SRC
		        ON  (TGT.PROGRAM_ID = SRC.PROGRAM_ID 
		             AND TGT.SHEET_NAME = SRC.SHEET_NAME
		             AND TGT.COLUMN_NAME = SRC.COLUMN_NAME)
		
		WHEN MATCHED THEN
	  			UPDATE SET
            TGT.COLUMN_LABEL_NAME             = SRC.COLUMN_LABEL_NAME
          , TGT.SORT_ORDER_NO                 = SRC.SORT_ORDER_NO
          , TGT.DATA_SORT_METHOD_CODE         = SRC.DATA_SORT_METHOD_CODE
          , TGT.SMALL_CLASS_LABEL_NAME        = SRC.SMALL_CLASS_LABEL_NAME
          , TGT.LARGE_CLASS_LABEL_NAME        = SRC.LARGE_CLASS_LABEL_NAME
          , TGT.FIXED_FLAG                    = SRC.FIXED_FLAG
          , TGT.COLUMN_WIDTH                  = SRC.COLUMN_WIDTH
          , TGT.CELL_CONTROL_OBJECT_TYPE_CODE = SRC.CELL_CONTROL_OBJECT_TYPE_CODE
          , TGT.CELL_COMBO_DATA_TYPE          = SRC.CELL_COMBO_DATA_TYPE
          , TGT.DATA_SCALE_NUMBER             = SRC.DATA_SCALE_NUMBER
          , TGT.DATA_MAX_LENGTH               = SRC.DATA_MAX_LENGTH
          , TGT.HORIZONTAL_ALIGN_CODE         = SRC.HORIZONTAL_ALIGN_CODE
          , TGT.UPPERCASE_APPLY_FLAG          = SRC.UPPERCASE_APPLY_FLAG
          , TGT.VISIBLE_FLAG                  = SRC.VISIBLE_FLAG
          , TGT.DIVISION_ID                   = SRC.DIVISION_ID
          , TGT.DEFAULT_FLAG                  = SRC.DEFAULT_FLAG
          , TGT.USER_SELECTABLE_FLAG          = SRC.USER_SELECTABLE_FLAG
          , TGT.INPUT_TP_CD                   = SRC.INPUT_TP_CD
          , TGT.ATTRIBUTE1                    = SRC.ATTRIBUTE1
          , TGT.ATTRIBUTE2                    = SRC.ATTRIBUTE2
          , TGT.ATTRIBUTE3                    = SRC.ATTRIBUTE3
          , TGT.ATTRIBUTE4                    = SRC.ATTRIBUTE4
          , TGT.ATTRIBUTE5                    = SRC.ATTRIBUTE5
          , TGT.ATTRIBUTE6                    = SRC.ATTRIBUTE6
          , TGT.ATTRIBUTE7                    = SRC.ATTRIBUTE7
          , TGT.ATTRIBUTE8                    = SRC.ATTRIBUTE8
          , TGT.ATTRIBUTE9                    = SRC.ATTRIBUTE9
          , TGT.ATTRIBUTE10                   = SRC.ATTRIBUTE10
          , TGT.VALID_YN                      = SRC.VALID_YN
          , TGT.LAST_UPDATED_BY               = SRC.USER_ID
          , TGT.LAST_UPDATE_DATE              = SYSDATE
		WHEN NOT MATCHED THEN 
      INSERT (
            PROGRAM_ID, SHEET_NAME, COLUMN_NAME, COLUMN_LABEL_NAME, SORT_ORDER_NO
          , DATA_SORT_METHOD_CODE, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME
          , FIXED_FLAG, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE
          , DATA_SCALE_NUMBER, DATA_MAX_LENGTH, HORIZONTAL_ALIGN_CODE, UPPERCASE_APPLY_FLAG
          , VISIBLE_FLAG, DIVISION_ID, DEFAULT_FLAG, USER_SELECTABLE_FLAG
          , INPUT_TP_CD, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5
          , ATTRIBUTE6, ATTRIBUTE7, ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10
          , VALID_YN, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
      )
      VALUES (
            SRC.PROGRAM_ID, SRC.SHEET_NAME, SRC.COLUMN_NAME, SRC.COLUMN_LABEL_NAME, SRC.SORT_ORDER_NO
          , SRC.DATA_SORT_METHOD_CODE, SRC.SMALL_CLASS_LABEL_NAME, SRC.LARGE_CLASS_LABEL_NAME
          , SRC.FIXED_FLAG, SRC.COLUMN_WIDTH, SRC.CELL_CONTROL_OBJECT_TYPE_CODE, SRC.CELL_COMBO_DATA_TYPE
          , SRC.DATA_SCALE_NUMBER, SRC.DATA_MAX_LENGTH, SRC.HORIZONTAL_ALIGN_CODE, SRC.UPPERCASE_APPLY_FLAG
          , SRC.VISIBLE_FLAG, SRC.DIVISION_ID, SRC.DEFAULT_FLAG, SRC.USER_SELECTABLE_FLAG
          , SRC.INPUT_TP_CD, SRC.ATTRIBUTE1, SRC.ATTRIBUTE2, SRC.ATTRIBUTE3, SRC.ATTRIBUTE4, SRC.ATTRIBUTE5
          , SRC.ATTRIBUTE6, SRC.ATTRIBUTE7, SRC.ATTRIBUTE8, SRC.ATTRIBUTE9, SRC.ATTRIBUTE10
          , SRC.VALID_YN, SRC.USER_ID, SYSDATE, SRC.USER_ID, SYSDATE
      );
      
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

END P_SYS0004_SAVE_UI_CATEGORY_SETUP_COLUMN;