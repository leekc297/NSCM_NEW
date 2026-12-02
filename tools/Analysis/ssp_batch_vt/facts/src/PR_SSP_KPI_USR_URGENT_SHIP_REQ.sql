PROCEDURE PR_SSP_KPI_USR_URGENT_SHIP_REQ
/*
 * Program ID   : PR_SSP_KPI_USR_URGENT_SHIP_REQ
 * Description  : KPI 긴급출하요청(출하 3일 이내 신규 출하 생성 건수)
 *                매일 07:00 수행( BATCH JOB : JOB.PR_SSP_KPI_USR_URGENT_SHIP_REQ )
 * Execute      : EXEC PR_SSP_KPI_USR_URGENT_SHIP_REQ
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.05.09   AYJ            Initial Release [CSR ID:3969613] [지표정의] GSCM Portal 관련 HI 지표 산출
 * 2021.04.30   SSP Pjt.       SSP_KPI_USR_URGENT_SHIP_REQ.attribute1에 ISOYYYYWW 값 적용
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
AS
    /* LOG 용 변수 설정 */
    V_BATCH_USER   VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME VARCHAR2(150 CHAR) := 'PR_SSP_KPI_USR_URGENT_SHIP_REQ';
    V_LOG_TYPE     VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT    NUMBER := 0;
    V_LOG_MESSAGE  VARCHAR2(1000 CHAR);
    V_DESCRIPTION  VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID     VARCHAR2(150 CHAR) := 'SSP_KPI_USR_URGENT_SHIP_REQ'; /* ▶ 테이블 필수 */
    D_EVENT_DATE   DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME   DATE := SYSDATE;
    V_EXEC_TIME    VARCHAR2(10 CHAR) := ''; /* '[00:00]' */

    V_YYYYMMDD     VARCHAR2(8 CHAR) := '';
BEGIN


    V_BATCH_USER := 'ssp_batch' ; /* @p_user_id */

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' SSP_KPI_USR_URGENT_SHIP_REQ INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    BEGIN


        /* 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서 */
        /*    (원본 #tmp_SSP_KPI_USR_URGENT_SHIP_REQ -> GTT GT_SSP_KPI_USR_URGENT_SHIP_REQ; DROP/CREATE -> 시작 DELETE 초기화) */
        DELETE
          FROM GT_SSP_KPI_USR_URGENT_SHIP_REQ;

        /* 0. 전일 대상 조회 (현재일 기준 전일) */
        V_YYYYMMDD := TO_CHAR(SYSDATE - 1, 'YYYYMMDD') ; /* 전일(현재일기준) */

        /* 1. SSP_KPI_USR_URGENT_SHIP_REQ :  GT_SSP_KPI_USR_URGENT_SHIP_REQ */
        INSERT
          INTO GT_SSP_KPI_USR_URGENT_SHIP_REQ
             ( YYYYMMDD
             , DIVISION_ID
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , CONFIRM_ID
             , REQUESTOR
             , REQUESTOR_DEPT
             , D_CNT
             , D1_CNT
             , D2_CNT
             , D_QTY
             , D1_QTY
             , D2_QTY )
        SELECT TO_CHAR(A.APPROVAL_TIME, 'YYYYMMDD')  AS YYYYMMDD
             /* , A.DIVISION_ID                        AS DIVISION_ID */
             , D.ATTRIBUTE3                          AS DIVISION_ID
             , B.FROM_SITE                           AS FROM_SITE
             , B.TO_SITE                             AS TO_SITE
             , B.ITEM_ID                             AS ITEM_ID
             , B.CONFIRM_ID                          AS CONFIRM_ID
             , A.REQUEST_USER                        AS REQUEST_USER
             , A.REQUEST_DEPT                        AS REQUEST_DEPT
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 0, 'YYYYMMDD') THEN 1 ELSE 0 END)          AS D_CNT
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 1, 'YYYYMMDD') THEN 1 ELSE 0 END)          AS D1_CNT
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 2, 'YYYYMMDD') THEN 1 ELSE 0 END)          AS D2_CNT
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 0, 'YYYYMMDD') THEN B.NEW_QTY ELSE 0 END)  AS D_QTY
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 1, 'YYYYMMDD') THEN B.NEW_QTY ELSE 0 END)  AS D1_QTY
             , SUM(CASE WHEN B.NEW_YYYYMMDD = TO_CHAR(A.APPROVAL_TIME + 2, 'YYYYMMDD') THEN B.NEW_QTY ELSE 0 END)  AS D2_QTY
          FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ    A
             , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE B
             , SCM_MST_DIVISION                D
         WHERE A.CHANGE_REQ_NO = B.CHANGE_REQ_NO
           AND A.DIVISION_ID   = D.DIVISION_ID
           AND A.CHANGE_REQ_STATUS = 'A'
           AND B.NEW_YN            = 'Y'
           AND B.NEW_QTY           > 0
           AND B.NEW_YYYYMMDD BETWEEN TO_CHAR(A.APPROVAL_TIME, 'YYYYMMDD') AND TO_CHAR(A.APPROVAL_TIME + 2, 'YYYYMMDD')
           AND TO_CHAR(A.APPROVAL_TIME, 'YYYYMMDD') = V_YYYYMMDD
         GROUP BY TO_CHAR(A.APPROVAL_TIME, 'YYYYMMDD')
                /* , A.DIVISION_ID */
                , D.ATTRIBUTE3
                , B.FROM_SITE
                , B.TO_SITE
                , B.ITEM_ID
                , A.REQUEST_USER
                , A.REQUEST_DEPT
                , B.CONFIRM_ID;

        /* 2. SSP_KPI_ASA_AUTO_SO_APPLY */
        DELETE
          FROM SSP_KPI_USR_URGENT_SHIP_REQ
         WHERE YYYYMMDD = V_YYYYMMDD;

        INSERT /* SSP_KPI_USR_URGENT_SHIP_REQ 적재 (GTT + 캘린더 조인) */
          INTO SSP_KPI_USR_URGENT_SHIP_REQ
             ( YYYYMMDD
             , YYYYMM
             , WEEK_NAME
             , DIVISION_ID
             , FROM_SITE
             , TO_SITE
             , ITEM_ID
             , CONFIRM_ID
             , REQUESTOR
             , REQUESTOR_DEPT
             , D_CNT
             , D1_CNT
             , D2_CNT
             , D_QTY
             , D1_QTY
             , D2_QTY
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3
             , ATTRIBUTE4
             , ATTRIBUTE5
             , ATTRIBUTE6
             , ATTRIBUTE7
             , ATTRIBUTE8
             , ATTRIBUTE9
             , ATTRIBUTE10 )
        SELECT A.YYYYMMDD
             , C.BASIS_YYYYMM      /* YYYYMM */
             , C.WEEK_NAME
             , A.DIVISION_ID
             , A.FROM_SITE
             , A.TO_SITE
             , A.ITEM_ID
             , A.CONFIRM_ID
             , A.REQUESTOR
             , A.REQUESTOR_DEPT
             , A.D_CNT
             , A.D1_CNT
             , A.D2_CNT
             , A.D_QTY
             , A.D1_QTY
             , A.D2_QTY
             , V_BATCH_USER        /* CREATED_BY */
             , SYSDATE             /* CREATION_DATE */
             , V_BATCH_USER        /* LAST_UPDATED_BY */
             , SYSDATE             /* LAST_UPDATE_DATE */
             , C.ISO_YYYYWW        /* ATTRIBUTE1 */
             , NULL                /* ATTRIBUTE2 */
             , NULL                /* ATTRIBUTE3 */
             , NULL                /* ATTRIBUTE4 */
             , NULL                /* ATTRIBUTE5 */
             , NULL                /* ATTRIBUTE6 */
             , NULL                /* ATTRIBUTE7 */
             , NULL                /* ATTRIBUTE8 */
             , NULL                /* ATTRIBUTE9 */
             , NULL                /* ATTRIBUTE10 */
          FROM GT_SSP_KPI_USR_URGENT_SHIP_REQ A
             , SCM_SYS_CALENDAR_M             C
         WHERE C.BASIS_YYYYMMDD = A.YYYYMMDD;


        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
          , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
          , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
              , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
              , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);
            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */
    /* V_EXEC_TIME := LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 24 * 60 * 60) / 60)), 2, '0') || ':' || */
    /*                LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 24 * 60 * 60), 60)), 2, '0');            */

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME, P_LOG_TYPE => V_LOG_TYPE
      , P_LOG_COUNT => N_LOG_COUNT, P_LOG_MESSAGE => V_LOG_MESSAGE, P_DESCRIPTION => V_DESCRIPTION
      , P_EVENT_DATE => D_EVENT_DATE, P_USER_ID => V_BATCH_USER);

    RETURN;
END;