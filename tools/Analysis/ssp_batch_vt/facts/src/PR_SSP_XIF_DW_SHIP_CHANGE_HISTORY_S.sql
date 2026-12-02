PROCEDURE         PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S
/*
 * Program ID   : [PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S]
 * Description  : 출하계획 변경사유 DW DATA 전송
 *                매일 07:00 수행( BATCH JOB : JOB.PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY )
 * Execute      : EXEC PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.09.09   ayj            [CSR ID:4077005] [요청] GSCM 데이터 I/F table 구축 요청의 건
 * 2022.04.01   SSP Pjt.       JV DIVISION_ID 적용
 * 2025.04.24 (실행 테이블 없음. 임시테이블 작성
 * 2026.08.04   ZIONEX         [PJ202650304]  NextSCM Migration
 * 2026.11.06   ZIONEX         [PJ202650304]  MSSQL -> Oracle 대조 조정 : 변경 여부 비교 채움값(' ' → '/')
 */
AS

    /* LOG 용 변수 설정 */
    V_BATCH_USER     VARCHAR2(150 CHAR)  := 'scp_batch';
    /* SET     @v_batch_user = @p_user_id */
    V_PROGRAM_NAME   VARCHAR2(150 CHAR)  := 'PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S';
    V_LOG_TYPE       VARCHAR2(30 CHAR);                                     /* START/END/ERROR/... */
    N_LOG_COUNT      NUMBER(10)          := 0;
    V_LOG_MESSAGE    VARCHAR2(1000 CHAR);
    V_DESCRIPTION    VARCHAR2(500 CHAR);                                    /* ▶ 상세설명 */
    V_TABLE_ID       VARCHAR2(150 CHAR)  := 'XIF_DW_SHIP_CHANGE_HISTORY_S_SN';   /* ▶ 테이블 필수 */
    D_EVENT_DATE     DATE;


    V_START_TIME     DATE;                                                  /* 원본 DATETIME */
    V_EXEC_TIME      VARCHAR2(10 CHAR);
    V_MAX_H_SEQ      NUMBER(10);

BEGIN

    /*       항상 ORA-12899 로 올린다(= As-Is 보다 엄격). 폭 초과 가능 컬럼은 아래 INSERT 주석 참조. */


    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ':' || ' XIF_DW_SHIP_CHANGE_HISTORY_S_SN INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER
                        );

    /* 임시 실행시간 확인용 */
    V_START_TIME := SYSDATE;
    V_EXEC_TIME  := '';   /* '[00:00]'; */
    /*  */

    V_MAX_H_SEQ := 0;

    /*         생성명 #tmpSSP_ANL_SHIP_CONFIRM_H (tmp 뒤 밑줄 없음) 인데, 실제로 적재·판독·DROP 되는 것은
         밑줄이 있는 #tmp_SSP_ANL_SHIP_CONFIRM_H (SELECT * INTO 로 생성)이라 이름이 서로 다르다.
         원본 전문 바이트 스캔 실측 : '#tmpSSP_ANL_SHIP_CONFIRM_H' 는 57행(IF OBJECT_ID)·59행(CREATE TABLE)
         2회뿐이고 INSERT/SELECT/DROP 참조 0회. 58행 DROP 대상 tmpSSP_ANL_SHIP_CONFIRM_H 는 '#' 이 없는

        DROP TABLE tmpSSP_ANL_SHIP_CONFIRM_H
    CREATE TABLE #tmpSSP_ANL_SHIP_CONFIRM_H(
    [HISTORY_SEQ] [bigint] NOT NULL,
    [DIVISION_ID] [nvarchar](30) NOT NULL,
    [CREATED_BY] [nvarchar](150) NULL,
    [CREATION_DATE] [datetime] NULL,
    [LAST_UPDATED_BY] [nvarchar](150) NULL,
    [LAST_UPDATE_DATE] [datetime] NULL,
    [HISTORY_CREATION_DATE] [datetime] NULL,
    */

    BEGIN


        SAVEPOINT TX_SH;

        /* ------------------------------------------------------------------------------------------------------------- */
        /*  tmp_SSP_ANL_SHIP_CONFIRM_H 데이터 생성 시작 */
        /* ------------------------------------------------------------------------------------------------------------- */
        /* 원본 SELECT * INTO #tmp_SSP_ANL_SHIP_CONFIRM_H -> GTT INSERT (CV-035/LS-042). */
        INSERT
          INTO GT_XDSCH_ANL_SHIP_CONFIRM_H
             ( DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , NICK_NAME
             , TO_SITE
             , END_CUSTOMER
             , CONFIRM_ID
             , SEQ
             , SHIPMENT_DATE
             , SHIPMENT_YYMM
             , QTY
             , TRANSPORT_MODE
             , INCOTERMS
             , CUSTOMER_LT
             , ERP_SO_NO
             , TYPE
             , CHANGE_TYPE
             , CHANGE_REASON_CODE
             , CHANGE_REASON_DETAIL
             , REQUESTOR
             , REQUESTOR_DEPT_NAME
             , REQUEST_DATE
             , APPROVAL
             , APPROVAL_DEPT_NAME
             , APPROVAL_DATE
             , REQUEST_NO
             , BUILDING
             , REMARKS
             , SHIPMENT_REQUESTOR
             , CUSTOMER_REQUIRMENT
             , SOLD_TO_PARTY
             , SHIP_TO_PARTY
             , MODEL_PIC
             , PROJECT_NAME
             , FCST_TYPE
             , MTK_OWNER
             , LAST_CHANGE_DATE
             , BEFORE_SHIPMENT_DATE
             , BEFORE_QTY
             , BEFORE_TRANSPORT_MODE
             , BEFORE_INCOTERMS
             , SHIPMENT_DATE_CHANGE
             , VARIABLE_DATE
             , QTY_CHANGE
             , VARIABLE_QTY
             , TRANS_MODE_CHANGE
             , REMARKS_CHANGE
             , LAST_SEQ
             , PLANT_ID
             , HISTORY_SEQ )
        WITH CONFIRM_LIST AS
        (
        SELECT TT0.DIVISION_ID
             , TT0.CONFIRM_ID
             , MAX(SUBMAX_SEQ) AS MAX_SEQ
             , TT0.YYYYMMDD
          FROM (SELECT A.DIVISION_ID
                     , A.CONFIRM_ID
                     , MAX(A.HISTORY_SEQ) AS SUBMAX_SEQ
                     , A.YYYYMMDD
                  FROM SSP_ANL_SHIP_CONFIRM_H A
                 WHERE 1 = 1
                 GROUP BY A.DIVISION_ID, A.CONFIRM_ID, A.YYYYMMDD) TT0
         WHERE TT0.SUBMAX_SEQ = (SELECT MAX(T.HISTORY_SEQ)
                                   FROM SSP_ANL_SHIP_CONFIRM_H T
                                  WHERE T.CONFIRM_ID = TT0.CONFIRM_ID)
         GROUP BY TT0.DIVISION_ID, TT0.CONFIRM_ID, TT0.YYYYMMDD
        )
        SELECT *
          FROM (SELECT R.DIVISION_ID
                     , R.FROM_SITE
                     , R.ITEM_ID
                     , FN_GET_ITEM_NICKNAME((CASE WHEN R.DIVISION_ID = 'EE' THEN R.ORIGIN_FROM_DIVISION_ID ELSE R.DIVISION_ID END), R.ITEM_ID) AS NICK_NAME
                     , R.TO_SITE
                     , NVL(CASE WHEN R.DIVISION_ID = '40' THEN CASE WHEN R.PROJECT_CODE IS NOT NULL AND R.PROJECT_CODE != '-' THEN R.PROJECT_CODE
                                                                   ELSE SI.PROJECT_CODE
                                                              END
                                WHEN R.DIVISION_ID = 'EE' AND R.ORIGIN_TO_DIVISION_ID = '40' THEN SI.PROJECT_CODE
                                ELSE MS.END_CUSTOMER
                           END, '-') AS END_CUSTOMER
                     , R.CONFIRM_ID
                     , R.H_SEQ AS SEQ
                     , R.SHIPMENT_DATE
                     , R.SHIPMENT_YYMM
                     , R.QTY
                     , R.TRANSPORT_MODE
                     , R.INCOTERMS
                     , R.CUSTOMER_LT
                     , R.ERP_SO_NO
                     , R.TYPE
                     , R.CHANGE_TYPE
                     , R.CHANGE_REASON_CODE
                     , R.CHANGE_REASON_DETAIL
                     , CASE WHEN U.USER_NM IS NULL
                            THEN NULL
                            ELSE U.USER_NM || '(' || R.REQUEST_USER || ')'
                            END AS REQUESTOR --  2026.11.06 ZIONEX
                     /*, CASE WHEN R.REQUEST_USER IS NULL THEN ''
                            WHEN CASE 'KO' WHEN 'KO' THEN U.USERNAME ELSE U.USERNAME_E END IS NULL THEN NULL
                            ELSE CASE 'KO' WHEN 'KO' THEN U.USERNAME ELSE U.USERNAME_E END || '(' || R.REQUEST_USER || ')'
                       END AS REQUESTOR*/ --  2026.11.06 ZIONEX
                     , CASE 'KO' WHEN 'KO' THEN DT.DEPT_NAME_KO ELSE DT.DEPT_NAME_EN END AS REQUESTOR_DEPT_NAME
                     , R.REQUEST_TIME AS REQUEST_DATE
                     , CASE WHEN U2.USER_NM IS NULL
                            THEN NULL
                            ELSE U2.USER_NM || '(' || R.APPROVAL_USER || ')'
                            END AS APPROVAL  --  2026.11.06 ZIONEX
                     /*, CASE WHEN R.APPROVAL_USER IS NULL THEN ''
                            WHEN CASE 'KO' WHEN 'KO' THEN U2.USERNAME ELSE U2.USERNAME_E END IS NULL THEN NULL
                            ELSE CASE 'KO' WHEN 'KO' THEN U2.USERNAME ELSE U2.USERNAME_E END || '(' || R.APPROVAL_USER || ')'
                       END AS APPROVAL*/ --  2026.11.06 ZIONEX
                     , CASE 'KO' WHEN 'KO' THEN DT2.DEPT_NAME_KO ELSE DT2.DEPT_NAME_EN END AS APPROVAL_DEPT_NAME
                     , R.APPROVAL_TIME AS APPROVAL_DATE
                     , NVL(R.CHANGE_REQ_NO, '-') AS REQUEST_NO
                     , R.REMARKS2 AS BUILDING
                     , R.REMARKS AS REMARKS
                     , CASE WHEN U3.USER_NM IS NULL
                            THEN NULL
                            ELSE U3.USER_NM || '(' || R.REQUESTOR || ')'
                            END AS SHIPMENT_REQUESTOR  --  2026.11.06 ZIONEX
                     /*, CASE WHEN R.REQUESTOR IS NULL THEN ''
                            WHEN CASE 'KO' WHEN 'KO' THEN U3.USERNAME ELSE U3.USERNAME_E END IS NULL THEN NULL
                            ELSE CASE 'KO' WHEN 'KO' THEN U3.USERNAME ELSE U3.USERNAME_E END || '(' || R.REQUESTOR || ')'
                       END AS SHIPMENT_REQUESTOR*/ --  2026.11.06 ZIONEX
                     , R.REMARKS3 AS CUSTOMER_REQUIRMENT
                     , (SELECT NVL(A.SOLDTO_DESCRIPTION, '-')
                          FROM SCM_MST_CUSTOMER      A
                             , SCM_MST_SITE_CUSTOMER B
                         WHERE 1 = 1
                           AND B.DIVISION_ID = A.DIVISION_ID
                           AND B.SOLDTO_CODE = A.SOLDTO_CODE
                           AND B.SHIPTO_CODE = A.SHIPTO_CODE
                           AND A.DIVISION_ID = R.DIVISION_ID
                           AND B.SCM_SITE_ID = R.TO_SITE
                           AND B.REP_YN      = 'Y'
                           AND ROWNUM        = 1) AS SOLD_TO_PARTY
                     , (SELECT NVL(A.SHIPTO_DESCRIPTION, '-')
                          FROM SCM_MST_CUSTOMER      A
                             , SCM_MST_SITE_CUSTOMER B
                         WHERE 1 = 1
                           AND B.DIVISION_ID = A.DIVISION_ID
                           AND B.SOLDTO_CODE = A.SOLDTO_CODE
                           AND B.SHIPTO_CODE = A.SHIPTO_CODE
                           AND A.DIVISION_ID = R.DIVISION_ID
                           AND B.SCM_SITE_ID = R.TO_SITE
                           AND B.REP_YN      = 'Y'
                           AND ROWNUM        = 1) AS SHIP_TO_PARTY
                     , CASE WHEN MU1.USER_NM IS NULL
                            THEN NULL
                            ELSE MU1.USER_NM || '(' || MU.USER_ID || ')'
                            END AS MODEL_PIC  --  2026.11.06 ZIONEX
                     /*, CASE WHEN MU.USER_ID IS NULL THEN ''
                            WHEN CASE 'KO' WHEN 'KO' THEN MU1.USERNAME ELSE MU1.USERNAME_E END IS NULL THEN NULL
                            ELSE CASE 'KO' WHEN 'KO' THEN MU1.USERNAME ELSE MU1.USERNAME_E END || '(' || MU.USER_ID || ')'
                       END AS MODEL_PIC*/ --  2026.11.06 ZIONEX
                     , R.PROJECT_CODE AS PROJECT_NAME
                     , R.FCST_TYPE

                     , CASE WHEN RTRIM(SI.OWNER) IS NULL THEN NULL
                            ELSE CASE 'KO' WHEN 'KO' THEN (SELECT SU.USER_NAME || '(' || SI.OWNER || ')'
                                                             FROM SCM_MST_SSO_USER_INFO SU
                                                            WHERE SU.USER_ID = SI.OWNER
                                                              AND ROWNUM     = 1)
                                           ELSE (SELECT SU.USER_NAME_EN || '(' || SI.OWNER || ')'
                                                   FROM SCM_MST_SSO_USER_INFO SU
                                                  WHERE SU.USER_ID = SI.OWNER
                                                    AND ROWNUM     = 1)
                                 END
                       END AS MTK_OWNER
                     , R.LAST_CHANGE_DATE
                     , CASE WHEN R.H_SEQ = 1 THEN NULL ELSE TO_DATE(R.BEFORE_SHIPMENT_DATE, 'YYYYMMDD') END AS BEFORE_SHIPMENT_DATE
                     , CASE WHEN R.H_SEQ = 1 THEN NULL ELSE NVL(R.BEFORE_QTY, 0) END AS BEFORE_QTY
                     , CASE WHEN R.H_SEQ = 1 THEN NULL ELSE R.BEFORE_TRANSPORT_MODE END AS BEFORE_TRANSPORT_MODE
                     , CASE WHEN R.H_SEQ = 1 THEN NULL ELSE R.BEFORE_INCOTERMS END AS BEFORE_INCOTERMS

                     , CASE WHEN NVL(R.BEFORE_SHIPMENT_DATE, '/') <> NVL(R.NEW_YYYYMMDD, '/') THEN 'Y' ELSE 'N' END AS SHIPMENT_DATE_CHANGE   --  2026.11.06 ZIONEX
                     , CASE WHEN RTRIM(R.BEFORE_SHIPMENT_DATE) IS NULL THEN '-'
                            WHEN RTRIM(R.NEW_YYYYMMDD) IS NULL THEN '-'
                            ELSE CASE WHEN NVL(R.BEFORE_SHIPMENT_DATE, '/') <> NVL(R.NEW_YYYYMMDD, '/') THEN TO_CHAR(TO_DATE(R.NEW_YYYYMMDD, 'YYYYMMDD') - TO_DATE(R.BEFORE_SHIPMENT_DATE, 'YYYYMMDD'))   --  2026.11.06 ZIONEX
                                      ELSE '-'
                                 END
                       END AS VARIABLE_DATE
                     , CASE WHEN NVL(R.BEFORE_QTY, 0) <> NVL(R.NEW_QTY, 0) THEN 'Y' ELSE 'N' END AS QTY_CHANGE
                     , ABS(NVL(R.BEFORE_QTY, 0) - NVL(R.NEW_QTY, 0)) AS VARIABLE_QTY
                     , CASE WHEN NVL(R.BEFORE_TRANSPORT_MODE, '/') <> NVL(R.NEW_TRANSPORT_MODE, '/') THEN 'Y' ELSE 'N' END AS TRANS_MODE_CHANGE   --  2026.11.06 ZIONEX
                     , CASE WHEN (R.BEFORE_SHIPMENT_DATE = R.NEW_YYYYMMDD AND R.BEFORE_QTY = R.NEW_QTY AND R.BEFORE_TRANSPORT_MODE = R.NEW_TRANSPORT_MODE) THEN 'Y' ELSE 'N' END AS REMARKS_CHANGE
                     , R.LAST_SEQ
                     , MSF.PLANT_ID
                     , R.HISTORY_SEQ
                  FROM (SELECT T0.DIVISION_ID
                             , T0.ORIGIN_FROM_DIVISION_ID
                             , T0.ORIGIN_TO_DIVISION_ID
                             , T0.FROM_SITE
                             , T0.ITEM_ID
                             , T0.TO_SITE
                             , T0.CONFIRM_ID
                             , ROW_NUMBER() OVER(PARTITION BY T2.CONFIRM_ID ORDER BY T2.HISTORY_SEQ) AS H_SEQ
                             , T1.YYYYMMDD
                             , TO_DATE(T2.YYYYMMDD, 'YYYYMMDD') AS SHIPMENT_DATE
                             , SUBSTR(T2.YYYYMMDD, 3, 4) AS SHIPMENT_YYMM
                             , NVL(T2.QTY, 0) AS QTY
                             , T2.TRANSPORT_MODE
                             , T2.INCOTERMS
                             , T2.CUSTOMER_LT
                             , T2.ERP_SO_NO
                             , CASE WHEN T2.CHANGE_REQ_NO IS NULL THEN 'New'
                                    ELSE CASE WHEN T4.NEW_YN = 'Y' THEN 'New' ELSE 'Change' END
                               END AS TYPE
                             , CASE WHEN NVL(T3.CHANGE_TYPE, 'System Create') = 'A' THEN 'Adjustment'
                                    WHEN NVL(T3.CHANGE_TYPE, 'System Create') IN ('N', 'C', 'P') THEN 'Change Request'
                                    ELSE 'System Create'
                               END AS CHANGE_TYPE
                             , T3.CHANGE_REASON_CODE
                             , T3.CHANGE_REASON_DETAIL
                             , T3.REQUEST_USER
                             , T3.REQUEST_DEPT
                             , T3.REQUEST_TIME
                             , T3.APPROVAL_USER
                             , T3.APPROVAL_DEPT
                             , T3.APPROVAL_TIME
                             , T2.CHANGE_REQ_NO
                             , T2.REMARKS2
                             , T2.REMARKS
                             , T0.REQUESTOR
                             , T2.REMARKS3
                             , T0.PROJECT_CODE
                             , T0.FCST_TYPE
                             , NVL(T3.APPROVAL_TIME, T0.CREATION_DATE) AS LAST_CHANGE_DATE
                             , T4.YYYYMMDD AS BEFORE_SHIPMENT_DATE
                             , T4.QTY AS BEFORE_QTY
                             , T4.TRANSPORT_MODE AS BEFORE_TRANSPORT_MODE
                             , T4.INCOTERMS AS BEFORE_INCOTERMS
                             , T4.NEW_YYYYMMDD
                             , T4.NEW_QTY
                             , T4.NEW_TRANSPORT_MODE
                             , CASE WHEN T2.HISTORY_SEQ = T1.MAX_SEQ THEN 'C' ELSE 'H' END AS LAST_SEQ
                             , T2.HISTORY_SEQ
                          FROM SSP_ANL_SHIP_CONFIRM            T0
                             , CONFIRM_LIST                    T1
                             , SSP_ANL_SHIP_CONFIRM_H          T2
                             , SSP_ANL_SHIP_CONFIRM_CHG_REQ    T3
                             , SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE T4
                         WHERE 1 = 1
                           AND T0.DIVISION_ID    = T1.DIVISION_ID
                           AND T0.CONFIRM_ID     = T1.CONFIRM_ID
                           AND T0.DIVISION_ID    = T2.DIVISION_ID
                           AND T0.CONFIRM_ID     = T2.CONFIRM_ID
                           AND T2.CHANGE_REQ_NO  = T3.CHANGE_REQ_NO(+)
                           AND T3.CHANGE_REQ_STATUS(+) = 'A'
                           AND T3.VALID_YN(+)    = 'Y'
                           AND T2.CHANGE_REQ_NO  = T4.CHANGE_REQ_NO(+)
                           AND T2.CONFIRM_ID     = T4.CONFIRM_ID(+)
                           AND T4.VALID_YN(+)    = 'Y'
                           AND T0.CHANGE_TYPE    = 'C'
                               /* 어제 변경된 출하계획만 조회 */
                               /* AND CONVERT(VARCHAR(8), CONVERT(DATETIME, T0.LAST_UPDATE_DATE), 112) = CONVERT(VARCHAR(8), CONVERT(DATETIME, GETDATE()), 112) - 1 */
                       ) R
                     , SCM_ADM_USER_M            U
                     , SCM_MST_SSO_DEPT_INFO DT
                     , SCM_ADM_USER_M            U2
                     , SCM_ADM_USER_M            U3
                     , SCM_MST_SSO_DEPT_INFO DT2
                     , SSP_MST_MODEL_USER    MU
                     , SCM_ADM_USER_M            MU1
                     , SCM_MST_SITE_ITEM     SI
                     , SCM_MST_SITE          MS
                     , SCM_MST_SITE          MSF
                 WHERE 1 = 1
                   AND UPPER(R.REQUEST_USER)   = UPPER(U.USER_ID(+))
                   AND U.USE_YN(+)       = 'Y'
                   AND R.REQUEST_DEPT   = DT.DEPT_ID(+)
                   AND UPPER(R.APPROVAL_USER)  = UPPER(U2.USER_ID(+))
                   AND U2.USE_YN(+)      = 'Y'
                   AND UPPER(R.REQUESTOR)      = UPPER(U3.USER_ID(+))
                   AND U3.USE_YN(+)      = 'Y'
                   AND R.APPROVAL_DEPT  = DT2.DEPT_ID(+)
                   AND MU.DIVISION_ID(+) = R.DIVISION_ID
                   AND MU.FROM_SITE(+)  = R.FROM_SITE
                   AND MU.ITEM_ID(+)    = R.ITEM_ID
                   AND MU.VALID_YN(+)   = 'Y'
                   AND UPPER(MU.USER_ID)       = UPPER(MU1.USER_ID(+))
                   AND MU1.USE_YN(+)     = 'Y'
                   AND SI.DIVISION_ID(+) = (CASE WHEN R.DIVISION_ID = 'EE' THEN R.ORIGIN_TO_DIVISION_ID ELSE R.DIVISION_ID END)
                   AND SI.SCM_SITE_ID(+) = R.TO_SITE
                   AND SI.ITEM_ID(+)    = R.ITEM_ID
                   AND SI.PROJECT_CODE(+) = R.PROJECT_CODE
                   AND MS.DIVISION_ID(+) = R.ORIGIN_TO_DIVISION_ID
                   AND MS.SCM_SITE_ID(+) = R.TO_SITE
                   AND MSF.DIVISION_ID(+) = R.ORIGIN_TO_DIVISION_ID
                   AND MSF.SCM_SITE_ID(+) = R.FROM_SITE
                   AND R.H_SEQ = (CASE WHEN R.H_SEQ = 1 AND R.QTY = 0 THEN 0 ELSE R.H_SEQ END)
               ) A;

        /* 저장되어있는 MAX(HISTORY_SEQ) 값을 구함 */
        /*           아래 'HISTORY_SEQ > V_MAX_H_SEQ' 가 전건 거짓이 되는 As-Is 동작까지 동일하다. */
        SELECT MAX(HISTORY_SEQ)
          INTO V_MAX_H_SEQ
          FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN;

        /* ------------------------------------------------------------------------------------------------------------- */
        /*  XIF_DW_SHIP_CHANGE_HISTORY_S_SN 데이터 INSERT 시작 */
        /* ------------------------------------------------------------------------------------------------------------- */
        /* XIF_DW_SHIP_CHANGE_HISTORY_S_SN 은 SCM_MGR 시노님이고 실테이블은 INF_MGR.XIF_DW_SHIP_CHANGE_HISTORY_S 다 */
        INSERT
          INTO XIF_DW_SHIP_CHANGE_HISTORY_S_SN
             ( HISTORY_SEQ
             , DIVISION_ID
             , FROM_SITE
             , ITEM_ID
             , NICK_NAME
             , TO_SITE
             , END_CUSTOMER
             , CONFIRM_ID
             , SEQ
             , SHIPMENT_DATE
             , QTY
             , TRANSPORT_MODE
             , INCOTERMS
             , BEFORE_SHIPMENT_DATE
             , BEFORE_QTY
             , BEFORE_TRANSPORT_MODE
             , BEFORE_INCOTERMS
             , CUSTOMER_LT
             , ERP_SO_NO
             , TYPE
             , CHANGE_TYPE
             , CHANGE_REASON_CODE
             , CHANGE_REASON_DETAIL
             , REQUESTOR
             , REQUESTOR_DEPT_NAME
             , REQUEST_DATE
             , APPROVAL
             , APPROVAL_DEPT_NAME
             , APPROVAL_DATE
             , REQUEST_NO
             , SOLD_TO_PARTY
             , SHIP_TO_PARTY
             , MODEL_PIC
             , PROJECT_NAME
             , FCST_TYPE
             , MTK_OWNER
             , LAST_CHANGE_DATE
             , SHIPMENT_DATE_CHANGE
             , VARIABLE_DATE
             , QTY_CHANGE
             , VARIABLE_QTY
             , TRANS_MODE_CHANGE
             , REMARKS_CHANGE
             , SHIPMENT_YYMM
             , PLANT_ID
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT H.HISTORY_SEQ
               /* ,H.DIVISION_ID */
             , D.ATTRIBUTE3 AS DIVISION_ID
             , H.FROM_SITE
             , H.ITEM_ID
             , H.NICK_NAME
             , H.TO_SITE
             , H.END_CUSTOMER
             , H.CONFIRM_ID
             , H.SEQ

             , TO_CHAR(H.SHIPMENT_DATE, 'YYYY-MM-DD')
             , H.QTY
             , H.TRANSPORT_MODE
             , H.INCOTERMS
             , TO_CHAR(H.BEFORE_SHIPMENT_DATE, 'YYYY-MM-DD')
             , H.BEFORE_QTY
             , H.BEFORE_TRANSPORT_MODE
             , H.BEFORE_INCOTERMS
             , H.CUSTOMER_LT
             , H.ERP_SO_NO
             , H.TYPE
             , H.CHANGE_TYPE
             , H.CHANGE_REASON_CODE
             , H.CHANGE_REASON_DETAIL
             , H.REQUESTOR
             , H.REQUESTOR_DEPT_NAME
             , H.REQUEST_DATE
             , H.APPROVAL
             , H.APPROVAL_DEPT_NAME
             , H.APPROVAL_DATE
             , H.REQUEST_NO
             , H.SOLD_TO_PARTY
             , H.SHIP_TO_PARTY
             , H.MODEL_PIC
             , H.PROJECT_NAME
             , H.FCST_TYPE
             , H.MTK_OWNER
             , H.LAST_CHANGE_DATE
             , H.SHIPMENT_DATE_CHANGE
             , H.VARIABLE_DATE
             , H.QTY_CHANGE
             , H.VARIABLE_QTY
             , H.TRANS_MODE_CHANGE
             , H.REMARKS_CHANGE
             , H.SHIPMENT_YYMM
             , H.PLANT_ID
             , V_BATCH_USER   /* CREATED_BY */
             , SYSDATE        /* CREATION_DATE */
             , V_BATCH_USER   /* LAST_UPDATED_BY */
             , SYSDATE        /* LAST_UPDATE_DATE */
          FROM GT_XDSCH_ANL_SHIP_CONFIRM_H H
             , SCM_MST_DIVISION            D
         WHERE H.DIVISION_ID = D.DIVISION_ID
           AND H.HISTORY_SEQ > V_MAX_H_SEQ;

        /* IF data  삭제 (90일 이전 데이터 삭제) */
        DELETE
          FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN
         WHERE CREATION_DATE < SYSDATE - 90;

        /* 원본 DROP TABLE #tmp_SSP_ANL_SHIP_CONFIRM_H (TRY 종료 직전) : */

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL
        THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE   := 'TXN';    /* ▶ 로그타입 */

        N_LOG_COUNT  := 1;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;

        V_DESCRIPTION := 'Process Complete...' || ':' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;

        PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                            , P_LOG_TYPE     => V_LOG_TYPE
                            , P_LOG_COUNT    => N_LOG_COUNT
                            , P_LOG_MESSAGE  => V_LOG_MESSAGE
                            , P_DESCRIPTION  => V_DESCRIPTION
                            , P_EVENT_DATE   => D_EVENT_DATE
                            , P_USER_ID      => V_BATCH_USER
                            );

    EXCEPTION
        WHEN OTHERS THEN

            /* 원본 DROP TABLE #tmp_SSP_ANL_SHIP_CONFIRM_H (CATCH 선두) : 위와 같은 이유로 대응 구문 없음 */


            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL
            THEN
                ROLLBACK TO SAVEPOINT TX_SH;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';

            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                                , P_LOG_TYPE     => V_LOG_TYPE
                                , P_LOG_COUNT    => N_LOG_COUNT
                                , P_LOG_MESSAGE  => V_LOG_MESSAGE
                                , P_DESCRIPTION  => V_DESCRIPTION
                                , P_EVENT_DATE   => D_EVENT_DATE
                                , P_USER_ID      => V_BATCH_USER
                                );
            /* PRINT @@ERROR */

            RETURN;
    END;

    /* 임시 운영반영시에 주석처리 할것. */

    V_EXEC_TIME  :=  LPAD(TO_CHAR(TRUNC(ROUND((SYSDATE - V_START_TIME) * 86400) / 60)), 2, '0') || ':' ||
                     LPAD(TO_CHAR(MOD(ROUND((SYSDATE - V_START_TIME) * 86400), 60)), 2, '0');


    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := '[' || V_PROGRAM_NAME || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH( P_PROGRAM_NAME => V_PROGRAM_NAME
                        , P_LOG_TYPE     => V_LOG_TYPE
                        , P_LOG_COUNT    => N_LOG_COUNT
                        , P_LOG_MESSAGE  => V_LOG_MESSAGE
                        , P_DESCRIPTION  => V_DESCRIPTION
                        , P_EVENT_DATE   => D_EVENT_DATE
                        , P_USER_ID      => V_BATCH_USER
                        );


    RETURN;

END PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S;