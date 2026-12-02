PROCEDURE P_DMF0049_GET_MEASURE
    (
        P_DIVISION_ID   VARCHAR2
       ,P_USER_ID       VARCHAR2
       ,P_MENU_ID       VARCHAR2
       ,O_RC1           OUT SYS_REFCURSOR
       ,O_RESULT_CURSOR OUT SYS_REFCURSOR
    )
    /*
         * Program ID   : DMF0049_GET_MEASURE
         * Description  :  Sales ETC Report 메저 가져오기
         * Program History
         *===================================================================================================
         *   Date       In Charge      Description
         *===================================================================================================
         * 2020/03/30 HWI1993   Initial Release -- dmf0044 에서 복사해서 생성
         * 2020/05/04 HWI1993   DIVISION_ID 를 WHERE 절에 추가
         * 2020/06/10 HWI1993   40이 아닌 경우 USD 추가
         * 2021/01/28 P.C.I   [C20210125-000207] 소형사업부 RTF_SYS_RP Measure 추가
           2022.04.25 HWI1993   GM JV 작업
           2026.03.14 김준규   [PJ20264226] NextSCM Pilot 설계 및 개발
        */
     AS

        V_PROGRAM_NAME VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
        V_LOG_TYPE     VARCHAR2(30 CHAR);
        N_LOG_COUNT    INTEGER := 0;
        V_LOG_MESSAGE  VARCHAR2(1000 CHAR);
        V_DESCRIPTION  VARCHAR2(500 CHAR);
        D_EVENT_DATE   DATE;
        V_IN_PARA_DATA VARCHAR2(4000);
    BEGIN

        V_IN_PARA_DATA := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID);

        IF P_DIVISION_ID = '40' THEN
            OPEN O_RC1 FOR
                SELECT COLUMN_NAME AS CODE, COLUMN_LABEL_NAME NAME, TEI.EDIT_YN
                FROM   SCM_MST_SHEET_MEASURE A
                INNER  JOIN TABLE(PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) TEI
                -- [MSRUNIT 2026-08-11] 조인 대상을 A.DIVISION_ID(콤마 목록) → 요청 division 으로.
                --   등호 비교라 목록형 행이 전부 탈락해 div40=1행 / div81·82=0행이었다(삽입 차단).
                --   TEI 조인은 권한(EDIT_YN) 획득용이고, division 필터는 아래 INSTR 라인이 담당한다.
                ON     TEI.UNIT_ID = P_DIVISION_ID
                WHERE  1 = 1
                AND    PROGRAM_ID = 'DMF0049'
                AND    SHEET_NAME IN ( 'MDF Reports','mdfReports' )
                AND    COLUMN_NAME IN ('SalesAmt_KRW', 'SalesAmt_LOC', 'RTF_SYS_RP') --[C20210125-000207] 소형사업부 RTF_SYS_RP Measure 추가
                AND    INSTR(A.DIVISION_ID, P_DIVISION_ID) > 0
                ORDER  BY SORT_ORDER_NO;
        ELSE
            OPEN O_RC1 FOR
                SELECT COLUMN_NAME AS CODE, COLUMN_LABEL_NAME NAME, TEI.EDIT_YN
                FROM   SCM_MST_SHEET_MEASURE A
                INNER  JOIN TABLE(PKG_SCM_USER_MNU.PR_SCM_EDIT_YN(P_USER_ID, P_MENU_ID)) TEI
                -- [MSRUNIT 2026-08-11] 조인 대상을 A.DIVISION_ID(콤마 목록) → 요청 division 으로.
                --   등호 비교라 목록형 행이 전부 탈락해 div40=1행 / div81·82=0행이었다(삽입 차단).
                --   TEI 조인은 권한(EDIT_YN) 획득용이고, division 필터는 아래 INSTR 라인이 담당한다.
                ON     TEI.UNIT_ID = P_DIVISION_ID
                WHERE  1 = 1
                AND    PROGRAM_ID = 'DMF0049'
                AND    SHEET_NAME IN ( 'MDF Reports','mdfReports' )
                AND    COLUMN_NAME IN ('SalesAmt_KRW', 'SalesAmt_LOC', 'SalesAmt_USD')
                AND    INSTR(A.DIVISION_ID, P_DIVISION_ID) > 0
                ORDER  BY SORT_ORDER_NO;
        END IF;

        OPEN O_RESULT_CURSOR FOR
            SELECT '0' AS CODE, 'SUCCESS' AS MSG, TO_CHAR(N_LOG_COUNT) AS EVENT FROM DUAL;
    EXCEPTION
        WHEN OTHERS THEN
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                ,V_LOG_TYPE
                                ,N_LOG_COUNT
                                ,V_LOG_MESSAGE
                                ,V_DESCRIPTION
                                ,D_EVENT_DATE
                                ,P_IN_PARA_DATA  => V_IN_PARA_DATA
                                ,P_SQL_ERR_CODE  => SQLCODE
                                ,P_SQL_ERR_MSG   => SQLERRM
                                ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
            RAISE_APPLICATION_ERROR(-20001
                                   ,'[' || $$PLSQL_UNIT || '] SQLCODE=' || SQLCODE || ' / SQLERRM=' || SQLERRM || ' / BACKTRACE=' ||
                                    DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || ' / PARAMS=' || V_IN_PARA_DATA);
    END P_DMF0049_GET_MEASURE;