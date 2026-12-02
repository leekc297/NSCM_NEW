PROCEDURE PR_SSP_DNM_FORMATION_POST_CELL
/***************************************************************************************************
 * Program ID   : PR_SSP_DNM_FORMATION_POST_CELL
 * Description  : SSP_FORMATION_POST_CELL_V 1시간 배치 적용
 * OutTable     :
 * Execute      : EXEC PR_SSP_DNM_FORMATION_POST_CELL
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 *   20210526   SSP Pjt.       Create
 *   2026.07.06 ZIONEX         [PJ202650304] NextSCM Migration
 ***************************************************************************************************/
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER        VARCHAR2(150 CHAR) := 'ssp_batch';

    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_DNM_FORMATION_POST_CELL';
    V_LOG_TYPE          VARCHAR2(30 CHAR);
    N_LOG_COUNT         NUMBER(19) := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID          VARCHAR2(150 CHAR) := 'SSP_DNM_FORMATION_POST_CELL'; /* ▶ 테이블 필수 */
    D_EVENT_DATE        DATE;

    N_DM_REQ_CNT        NUMBER(19) := 0;
    V_DIVISION_ID       VARCHAR2(10 CHAR);
    V_DM_REQ_NO         VARCHAR2(60 CHAR) := '';

    V_START_TIME        DATE := SYSDATE;
    V_EXEC_TIME         VARCHAR2(10 CHAR) := '';

    V_FROM_YYYYMMDD     VARCHAR2(8 CHAR);
    V_TO_YYYYMMDD       VARCHAR2(8 CHAR);

    N_INX               NUMBER(19) := 0;
    N_MAX_NUM           NUMBER(19) := 0;


    V_SQL_ERRMSG        VARCHAR2(1000 CHAR);
    V_BACKTRACE         VARCHAR2(4000 CHAR);
BEGIN


    /* 원본 IF OBJECT_ID('tempdb..#TAB') IS NOT NULL DROP TABLE #TAB / CREATE TABLE #TAB */
    /* 원본 死주석 보존 : --DECLARE @TAB        TABLE */
    /*   → GTT GT_SDFPC_TAB(ON COMMIT PRESERVE ROWS) + 본문 시작 DELETE 초기화 */
    DELETE
      FROM GT_SDFPC_TAB;


    V_FROM_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMMDD');


    V_TO_YYYYMMDD   := TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + 60, 'YYYYMMDD');

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ': ' || V_TABLE_ID || ' INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    BEGIN

        INSERT
          INTO GT_SDFPC_TAB
             ( DIVISION_ID
             , CELL_ITEM_ID
             , SCM_SITE_ID
             , LINE_ID
             , PLAN_DATE
             , PLAN_QTY )
        SELECT FP.DIVISION_ID
             , FP.CELL_ITEM_ID
             , FP.SCM_SITE_ID
             , FP.LINE_ID
             , FP.PLAN_DATE
             , SUM(NVL(FP.PLAN_QTY, 0)) AS PLAN_QTY
          FROM SSP_FORMATION_POST_CELL_V FP
          /* FROM dbo.SCM_FORMATION_POST_CELL_V_SN FP WITH(NOLOCK) */
         WHERE FP.DIVISION_ID = '40'

           AND FP.PLAN_DATE >= V_FROM_YYYYMMDD
           AND FP.PLAN_DATE <= V_TO_YYYYMMDD
         GROUP BY FP.DIVISION_ID
             , FP.CELL_ITEM_ID
             , FP.SCM_SITE_ID
             , FP.LINE_ID
             , FP.PLAN_DATE;

        DELETE
          FROM GT_SDFPC_TAB
         WHERE CELL_ITEM_ID IS NULL;

        /* BEGIN TRAN TX_SH */
        MERGE INTO SSP_DNM_FORMATION_POST_CELL A
        USING GT_SDFPC_TAB B
           ON (    A.DIVISION_ID  = B.DIVISION_ID
               AND A.CELL_ITEM_ID = B.CELL_ITEM_ID
               AND A.SCM_SITE_ID  = B.SCM_SITE_ID
               AND A.LINE_ID      = B.LINE_ID
               AND A.PLAN_DATE    = B.PLAN_DATE
              )
        WHEN MATCHED THEN
            UPDATE
               SET A.PLAN_QTY         = B.PLAN_QTY
                 , A.LAST_UPDATED_BY  = V_BATCH_USER
                 , A.LAST_UPDATE_DATE = SYSDATE
        WHEN NOT MATCHED THEN
            INSERT
                 ( DIVISION_ID
                 , CELL_ITEM_ID
                 , SCM_SITE_ID
                 , LINE_ID
                 , PLAN_DATE
                 , PLAN_QTY
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            VALUES ( B.DIVISION_ID
                   , B.CELL_ITEM_ID
                   , B.SCM_SITE_ID
                   , B.LINE_ID
                   , B.PLAN_DATE
                   , B.PLAN_QTY
                   , V_BATCH_USER
                   , SYSDATE
                   , V_BATCH_USER
                   , SYSDATE );

        /* 원본 DELETE T FROM SSP_DNM_FORMATION_POST_CELL T LEFT OUTER JOIN #TAB S ... WHERE S.DIVISION_ID IS NULL (안티조인) → NOT EXISTS */

        DELETE
          FROM SSP_DNM_FORMATION_POST_CELL T
         WHERE NOT EXISTS (SELECT 1
                             FROM GT_SDFPC_TAB S
                            WHERE S.DIVISION_ID  = T.DIVISION_ID
                              AND S.CELL_ITEM_ID = T.CELL_ITEM_ID
                              AND S.SCM_SITE_ID  = T.SCM_SITE_ID
                              AND S.LINE_ID      = T.LINE_ID
                              AND S.PLAN_DATE    = T.PLAN_DATE);

        /* COMMIT TRAN TX_SH; */
        /* ----------------------------------------------------------- */
        /* 실행 Logic END */
        /* ----------------------------------------------------------- */

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */

        N_LOG_COUNT   := 1;
        V_LOG_MESSAGE := 'EXECUTE ' || V_PROGRAM_NAME;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                            ,P_LOG_TYPE     => V_LOG_TYPE
                            ,P_LOG_COUNT    => N_LOG_COUNT
                            ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                            ,P_DESCRIPTION  => V_DESCRIPTION
                            ,P_EVENT_DATE   => D_EVENT_DATE
                            ,P_USER_ID      => V_BATCH_USER
                            );

    EXCEPTION
        WHEN OTHERS THEN

            /* ROLLBACK TRAN TX_SH */

            /* ERROR LOG (원본 CATCH: RAISERROR/THROW 없이 흡수 후 RETURN -1 → Oracle도 흡수·RAISE 없음. */

            V_SQL_ERRMSG  := SUBSTR(SQLERRM, 1, 1000);
            V_BACKTRACE   := DBMS_UTILITY.FORMAT_ERROR_BACKTRACE;
            V_LOG_TYPE    := 'ERROR';

            V_LOG_MESSAGE := V_SQL_ERRMSG;

            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || V_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;

            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                                ,P_LOG_TYPE     => V_LOG_TYPE
                                ,P_LOG_COUNT    => N_LOG_COUNT
                                ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                                ,P_DESCRIPTION  => V_DESCRIPTION
                                ,P_EVENT_DATE   => D_EVENT_DATE
                                ,P_USER_ID      => V_BATCH_USER
                                );

            /* 원본 IF OBJECT_ID('tempdb..#TAB') IS NOT NULL DROP TABLE #TAB → GTT는 세션 유지(DROP 미이관) */


            RETURN;

    END;


    /* 임시 운영반영시에 주석처리 할것. */


    V_EXEC_TIME := CASE WHEN LENGTH(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60))) > 2 THEN NULL
                        ELSE LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                            LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0')
                   END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;

    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    /* 원본 IF OBJECT_ID('tempdb..#TAB') IS NOT NULL DROP TABLE #TAB → GTT는 세션 유지(DROP 미이관·진입부 DELETE로 초기화) */


    RETURN;
END PR_SSP_DNM_FORMATION_POST_CELL;