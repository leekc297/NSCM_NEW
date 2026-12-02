PROCEDURE P_SYS0004_SAVE_UI_CATEGORY_SETUP_MEASURE(
    P_DATA      IN    CLOB,
    P_USER_ID   IN    VARCHAR2,
    
    O_RESULT_CURSOR      OUT SYS_REFCURSOR
  )

/*
*===================================================================================================
* Program ID   : P_SYS0004_SAVE_UI_CATEGORY_SETUP_MEASURE
* Description  : UI Category
* Program History
*===================================================================================================
* Date          In Charge       Description
*===================================================================================================
* 2026.03.35   park.choyi       Next SCM
*===================================================================================================
*/

  IS
    EX_BIZ_EX EXCEPTION;
    V_ROW_CNT NUMBER := 0;
    V_ERR_MSG   VARCHAR2(4000);
  BEGIN
  
    MERGE INTO SCM_MST_SHEET_MEASURE A
  USING (
      SELECT
            JT.PROGRAM_ID
          , JT.SHEET_NAME
          , JT.COLUMN_NAME
          , JT.COLUMN_LABEL_NAME
          , JT.SORT_ORDER_NO
          , JT.SMALL_CLASS_LABEL_NAME
          , JT.LARGE_CLASS_LABEL_NAME
          , JT.DEFAULT_FLAG
          , JT.USER_SELECTABLE_FLAG
          , JT.DIVISION_ID
          , JT.VALID_YN
          , JT.MEASURE_COLOR
          , JT.ATTRIBUTE1
          , JT.ATTRIBUTE2
          , JT.ATTRIBUTE4
          , JT.ATTRIBUTE5
          , JT.ATTRIBUTE6
          , JT.ATTRIBUTE7
          , JT.ATTRIBUTE8
          , JT.ATTRIBUTE9
          , JT.ATTRIBUTE10
          , JT.INPUT_TP_CD
          , P_USER_ID AS USER_ID
      FROM JSON_TABLE(
          P_DATA,
          '$[*]'
          COLUMNS (
                PROGRAM_ID              VARCHAR2(100) PATH '$.PROGRAM_ID'
              , SHEET_NAME              VARCHAR2(100) PATH '$.SHEET_NAME'
              , COLUMN_NAME             VARCHAR2(100) PATH '$.COLUMN_NAME'
              , COLUMN_LABEL_NAME       VARCHAR2(400) PATH '$.COLUMN_LABEL_NAME'
              , SORT_ORDER_NO           NUMBER        PATH '$.SORT_ORDER_NO'
              , SMALL_CLASS_LABEL_NAME  VARCHAR2(400) PATH '$.SMALL_CLASS_LABEL_NAME'
              , LARGE_CLASS_LABEL_NAME  VARCHAR2(400) PATH '$.LARGE_CLASS_LABEL_NAME'
              , DEFAULT_FLAG            VARCHAR2(1)   PATH '$.DEFAULT_FLAG'
              , USER_SELECTABLE_FLAG    VARCHAR2(1)   PATH '$.USER_SELECTABLE_FLAG'
              , DIVISION_ID             VARCHAR2(50)  PATH '$.DIVISION_ID'
              , VALID_YN                VARCHAR2(1)   PATH '$.VALID_YN'
              , MEASURE_COLOR           VARCHAR2(200) PATH '$.MEASURE_COLOR'
              , ATTRIBUTE1              VARCHAR2(4000) PATH '$.ATTRIBUTE1'
              , ATTRIBUTE2              VARCHAR2(4000) PATH '$.ATTRIBUTE2'
              , ATTRIBUTE4              VARCHAR2(4000) PATH '$.ATTRIBUTE4'
              , ATTRIBUTE5              VARCHAR2(4000) PATH '$.ATTRIBUTE5'
              , ATTRIBUTE6              VARCHAR2(4000) PATH '$.ATTRIBUTE6'
              , ATTRIBUTE7              VARCHAR2(4000) PATH '$.ATTRIBUTE7'
              , ATTRIBUTE8              VARCHAR2(4000) PATH '$.ATTRIBUTE8'
              , ATTRIBUTE9              VARCHAR2(4000) PATH '$.ATTRIBUTE9'
              , ATTRIBUTE10             VARCHAR2(4000) PATH '$.ATTRIBUTE10'
              , INPUT_TP_CD           VARCHAR2(100 CHAR) PATH '$."INPUT_TP_CD"'
          )
      ) JT
  ) B
  ON (
         A.PROGRAM_ID  = B.PROGRAM_ID
     AND A.SHEET_NAME  = B.SHEET_NAME
     AND A.COLUMN_NAME = B.COLUMN_NAME
  )
  WHEN MATCHED THEN
      UPDATE SET
            A.COLUMN_LABEL_NAME      = B.COLUMN_LABEL_NAME
          , A.SORT_ORDER_NO          = B.SORT_ORDER_NO
          , A.SMALL_CLASS_LABEL_NAME = B.SMALL_CLASS_LABEL_NAME
          , A.LARGE_CLASS_LABEL_NAME = B.LARGE_CLASS_LABEL_NAME
          , A.DEFAULT_FLAG           = B.DEFAULT_FLAG
          , A.USER_SELECTABLE_FLAG   = B.USER_SELECTABLE_FLAG
          , A.DIVISION_ID            = B.DIVISION_ID
          , A.VALID_YN               = B.VALID_YN
          , A.LAST_UPDATED_BY        = B.USER_ID
          , A.LAST_UPDATE_DATE       = SYSDATE
          , A.ATTRIBUTE3             = B.MEASURE_COLOR
          , A.ATTRIBUTE1             = B.ATTRIBUTE1
          , A.ATTRIBUTE2             = B.ATTRIBUTE2
          , A.ATTRIBUTE4             = B.ATTRIBUTE4
          , A.ATTRIBUTE5             = B.ATTRIBUTE5
          , A.ATTRIBUTE6             = B.ATTRIBUTE6
          , A.ATTRIBUTE7             = B.ATTRIBUTE7
          , A.ATTRIBUTE8             = B.ATTRIBUTE8
          , A.ATTRIBUTE9             = B.ATTRIBUTE9
          , A.ATTRIBUTE10            = B.ATTRIBUTE10
          , A.INPUT_TP_CD            = B.INPUT_TP_CD
  WHEN NOT MATCHED THEN
      INSERT (
            PROGRAM_ID, SHEET_NAME, COLUMN_NAME, COLUMN_LABEL_NAME, SORT_ORDER_NO
          , SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, DEFAULT_FLAG, USER_SELECTABLE_FLAG
          , DIVISION_ID, VALID_YN, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE
          , ATTRIBUTE3, ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE4, ATTRIBUTE5, ATTRIBUTE6, ATTRIBUTE7
          , ATTRIBUTE8, ATTRIBUTE9, ATTRIBUTE10, INPUT_TP_CD
      )
      VALUES (
            B.PROGRAM_ID, B.SHEET_NAME, B.COLUMN_NAME, B.COLUMN_LABEL_NAME, B.SORT_ORDER_NO
          , B.SMALL_CLASS_LABEL_NAME, B.LARGE_CLASS_LABEL_NAME, B.DEFAULT_FLAG, B.USER_SELECTABLE_FLAG
          , B.DIVISION_ID, B.VALID_YN, B.USER_ID, SYSDATE, B.USER_ID, SYSDATE
          , B.MEASURE_COLOR, B.ATTRIBUTE1, B.ATTRIBUTE2, B.ATTRIBUTE4, B.ATTRIBUTE5, B.ATTRIBUTE6, B.ATTRIBUTE7
          , B.ATTRIBUTE8, B.ATTRIBUTE9, B.ATTRIBUTE10, B.INPUT_TP_CD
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

      
END P_SYS0004_SAVE_UI_CATEGORY_SETUP_MEASURE;