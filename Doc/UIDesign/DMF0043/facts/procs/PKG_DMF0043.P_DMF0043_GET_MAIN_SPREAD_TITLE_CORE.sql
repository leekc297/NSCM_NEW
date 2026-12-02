PROCEDURE P_DMF0043_GET_MAIN_SPREAD_TITLE_CORE
    (
        P_DIVISION_ID   VARCHAR2
       ,P_YYYY          VARCHAR2
       ,P_CREATED_BY    VARCHAR2
       ,P_USER_ID       VARCHAR2
       ,P_MENU_ID       VARCHAR2
       ,O_RC1           OUT SYS_REFCURSOR
       ,O_RC2           OUT SYS_REFCURSOR
       ,O_RC3           OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    /****************************************************************************************************/
        /* Program ID  : DMF0043_GET_SPREAD_TITLE                                                             */
        /* Description : Procedure 작성 가이드                                                              */
        /* Usage       : Procedure 작성 시 참조하세요!                                                      */
        /* Parameter   :                                                                                    */
        /*                                                                                                  */
        /*--------------------------------------------------------------------------------------------------*/
        /* Date        In Charge    Description                                                             */
        /*--------------------------------------------------------------------------------------------------*/
        /* 2019/06/20     JYE   기여율 해더                    */
        /****************************************************************************************************/
     AS
/**/
        V_PROGRAM_ID   VARCHAR2(4000 CHAR) := 'DMF0043';
        V_SHEET_NAME   VARCHAR2(4000 CHAR) := 'ContributeMain';
        V_CODELIST     VARCHAR2(1000 CHAR) := NULL;
        V_NAMELIST     VARCHAR2(1000 CHAR) := NULL;
        V_NSQL         VARCHAR2(4000 CHAR) := NULL;
        V_I            INTEGER := 0;
        V_USER_COL_CNT INTEGER := 0;
        V_IN_PARA_DATA VARCHAR2(4000);
        V_LOG_TYPE     VARCHAR2(20) := NULL;
        N_LOG_COUNT    NUMBER := 0;
        V_PROGRAM_NAME VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
        V_LOG_MESSAGE  VARCHAR2(4000 CHAR) := NULL;
        V_DESCRIPTION  VARCHAR2(4000 CHAR) := NULL;
        D_EVENT_DATE   DATE := SYSDATE;
        V_PROC_INPUT   CLOB := NULL;
        V_SQL_CODE     VARCHAR2(100) := NULL;
        V_SQL_ERRMSG   VARCHAR2(4000 CHAR) := NULL;
        V_BACKTRACE    VARCHAR2(4000 CHAR) := NULL;
    BEGIN
/**/
        IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
            V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1) (2);
        END IF;
/**/
        V_IN_PARA_DATA := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID, 'p_yyyy' VALUE P_YYYY, 'p_created_by' VALUE P_CREATED_BY);
/**/
        INSERT /*+ NO_PARALLEL */
        INTO GT_GMST_TEMP_2
            SELECT L.SEGMENT1 AS CODE, L.SEGMENT2 NAME, DISPLAY_SEQ DISPLAY_SEQ
            FROM   SCM_ADM_LOOKUP_MASTER_DETAIL L
            WHERE  1 = 1
            AND    L.LOOKUP_TYPE = 'DM_OS_CORP_CD'
            AND    L.VALID_YN = 'Y'
            AND    L.SEGMENT4 = 'N'
            ORDER  BY DISPLAY_SEQ;
/**/
        --INSERT /*+ NO_PARALLEL */ INTO GT_GMST_TEMP_2 VALUES ('RBU_0099', '구분', 99)
        INSERT /*+ NO_PARALLEL */
        INTO GT_GMST_TEMP2_2
            SELECT -- 연도만
             P_YYYY || '  ' AS YYYYMM, 'Y' AS FLAG, CODE, NAME, DISPLAY_SEQ
            FROM   GT_GMST_TEMP_2;
        --ORDER BY DISPLAY_SEQ;
/**/
        WHILE (V_I < 12) LOOP
            V_I := V_I + 1;
            IF (LENGTH(TO_CHAR(V_I)) >= 2) THEN
                INSERT /*+ NO_PARALLEL */
                INTO GT_GMST_TEMP2_2
                --SELECT p_yyyy || '-' || CAST(v_i AS VARCHAR) YYYYMM, 'M' AS FLAG, CODE, NAME, DISPLAY_SEQ
                    SELECT P_YYYY || TO_CHAR(V_I) YYYYMM, 'M' AS FLAG, CODE, NAME, DISPLAY_SEQ FROM GT_GMST_TEMP_2;
            ELSE
                INSERT /*+ NO_PARALLEL */
                INTO GT_GMST_TEMP2_2
                    SELECT P_YYYY || '0' || TO_CHAR(V_I) YYYYMM, 'M' AS FLAG, CODE, NAME, DISPLAY_SEQ FROM GT_GMST_TEMP_2;
            END IF;
        END LOOP;
/**/
        -- ############### OS_CORP 반복 end ###############
        SELECT COUNT(*)
        INTO   V_USER_COL_CNT
        FROM   SCM_MST_TITLESET_USER U
        WHERE  1 = 1
        AND    U.PROGRAM_ID = V_PROGRAM_ID
        AND    U.SHEET_NAME = V_SHEET_NAME
        AND    U.USER_ID = P_CREATED_BY;
/**/
        --select v_user_col_cnt
        IF V_USER_COL_CNT = 0 THEN
            OPEN O_RC3 FOR
                SELECT C.PROGRAM_ID
                      ,C.SHEET_NAME
                      ,C.COLUMN_NAME
                      ,C.COLUMN_LABEL_NAME
                      ,C.SORT_ORDER_NO
                      ,C.DATA_SORT_METHOD_CODE
                      ,C.SMALL_CLASS_LABEL_NAME
                      ,C.LARGE_CLASS_LABEL_NAME
                      ,'' AS DAY_CODE
                      ,C.FIXED_FLAG
                      ,C.COLUMN_WIDTH
                      ,C.CELL_CONTROL_OBJECT_TYPE_CODE
                      ,C.CELL_COMBO_DATA_TYPE
                      ,C.DATA_SCALE_NUMBER
                      ,C.DATA_MAX_LENGTH
                      ,C.HORIZONTAL_ALIGN_CODE
                      ,C.UPPERCASE_APPLY_FLAG
                      ,C.VISIBLE_FLAG
                      ,C.DEFAULT_FLAG
                      ,C.USER_SELECTABLE_FLAG
                      ,C.VALID_YN
                      ,C.DIVISION_ID
                      ,TEI.EDIT_YN
                FROM   SCM_MST_SHEET_COLUMNS C
                INNER  JOIN TABLE(PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) TEI
                ON     TEI.UNIT_ID = C.DIVISION_ID
                WHERE  1 = 1
                AND    C.PROGRAM_ID = V_PROGRAM_ID
                AND    C.SHEET_NAME = V_SHEET_NAME
                AND    C.DEFAULT_FLAG = 'Y'
                AND    C.VALID_YN = 'Y'
                AND    P_DIVISION_ID IN (SELECT VALUE FROM TABLE(FN_SPLITSTRING(C.DIVISION_ID, ',')))
/**/
                UNION ALL
/**/
                SELECT C.PROGRAM_ID
                      ,C.SHEET_NAME
                      ,C.COLUMN_NAME
                      ,C.COLUMN_LABEL_NAME
                      ,C.SORT_ORDER_NO
                      ,C.DATA_SORT_METHOD_CODE
                      ,C.SMALL_CLASS_LABEL_NAME
                      ,C.LARGE_CLASS_LABEL_NAME
                      ,'' AS DAY_CODE
                      ,C.FIXED_FLAG
                      ,C.COLUMN_WIDTH
                      ,C.CELL_CONTROL_OBJECT_TYPE_CODE
                      ,C.CELL_COMBO_DATA_TYPE
                      ,C.DATA_SCALE_NUMBER
                      ,C.DATA_MAX_LENGTH
                      ,C.HORIZONTAL_ALIGN_CODE
                      ,C.UPPERCASE_APPLY_FLAG
                      ,C.VISIBLE_FLAG
                      ,C.DEFAULT_FLAG
                      ,C.USER_SELECTABLE_FLAG
                      ,C.VALID_YN
                      ,C.DIVISION_ID
                      ,'N' AS EDIT_YN
                FROM   SCM_MST_SHEET_COLUMNS C
                WHERE  1 = 1
                AND    C.PROGRAM_ID = V_PROGRAM_ID
                AND    C.SHEET_NAME = V_SHEET_NAME
                AND    C.VISIBLE_FLAG = 'N'
                AND    C.DEFAULT_FLAG IS NULL
                AND    C.VALID_YN = 'Y'
                AND    P_DIVISION_ID IN (SELECT VALUE FROM TABLE(FN_SPLITSTRING(C.DIVISION_ID, ',')))
/**/
                UNION ALL
/**/
                SELECT V_PROGRAM_ID AS PROGRAM_ID
                      ,V_SHEET_NAME SHEET_NAME
                      ,T.FLAG || '#' || T.YYYYMM || '#' || CODE AS COLUMN_NAME
                      ,T.NAME COLUMN_LABEL_NAME
                      ,TO_NUMBER(DISPLAY_SEQ) SORT_ORDER_NO
                      ,'' AS DATA_SORT_METHOD_CODE
                       --, T.YYYYMM SMALL_CLASS_LABEL_NAME
                      ,T.NAME SMALL_CLASS_LABEL_NAME
                      ,CASE
                           WHEN LENGTH(T.YYYYMM) = 4 THEN
                            T.YYYYMM
                           ELSE
                            SUBSTR(T.YYYYMM, 1, 4) || '-' || SUBSTR(T.YYYYMM, 5, 2)
                       END AS LARGE_CLASS_LABEL_NAME
                       --, p_yyyy LARGE_CLASS_LABEL_NAME
                      ,'' AS DAY_CODE
                      ,'' AS FIXED_FLAG
                      ,80 COLUMN_WIDTH
                      ,'' AS CELL_CONTROL_OBJECT_TYPE_CODE
                      ,'' AS CELL_COMBO_DATA_TYPE
                      ,2 AS DATA_SCALE_NUMBER
                      ,NULL AS DATA_MAX_LENGTH
                      ,'R' AS HORIZONTAL_ALIGN_CODE
                      ,'Y' AS UPPERCASE_APPLY_FLAG
                      ,'Y' AS VISIBLE_FLAG
                      ,'' AS DEFAULT_FLAG
                      ,'' AS USER_SELECTABLE_FLAG
                      ,'' AS VALID_YN
                      ,'' AS DIVISION_ID
                      ,'N' AS EDIT_YN
                FROM   (SELECT REPLACE(YYYYMM, ' ', '') YYYYMM
                              ,FLAG
                              ,CODE
                              ,NAME
                              ,TO_CHAR(REPLACE(REPLACE(YYYYMM, ' ', ''), '-', '')) || TO_CHAR(DISPLAY_SEQ) DISPLAY_SEQ
                        FROM   GT_GMST_TEMP2_2) T
                ORDER  BY SORT_ORDER_NO;
        END IF;
/**/
        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;
/**/
    EXCEPTION
        WHEN OTHERS THEN
            V_LOG_TYPE   := 'ERROR';
            V_SQL_CODE   := TO_CHAR(SQLCODE);
            V_SQL_ERRMSG := SQLERRM;
            V_BACKTRACE  := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            PR_SCM_SYS_LOG_BATCH($$PLSQL_UNIT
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
                                   ,'[' || $$PLSQL_UNIT || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
    END P_DMF0043_GET_MAIN_SPREAD_TITLE_CORE;