PROCEDURE         PR_SSP_ANL_SHIP_CONFIRM_P
/*
 * Program ID   : PR_SSP_ANL_SHIP_CONFIRM_P
 * Description  :
 * OutTable     : SSP_ANL_ESS_SHIP_CONFIRM
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.10.01   SSP Pjt.       Create.
 * 2023.04.11   jilee          프로젝트 Name명 추가 전송
 * 2024.10.01   KHJ            NERP_SSP
 * 2025/08/18   chkim.68       [E20250821-001308] -- to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
 *                             FN_GET_SSP_SITE_INFO -> [FN_GET_SSP_SITE_INFO_EXCEPTION]
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 * 2026.11.06   ZIONEX         [PJ202650304] MSSQL -> Oracle 대조 조정 : Model PIC(ATTRIBUTE3 · ATTR_03) 문자열 연결의 NULL 처리를 MSSQL 과 일치
 * 2026.11.12   ZIONEX         [PJ202650304] I/F ID 변경
 */
AS

    /* LOG 용 변수 설정 */
    V_BATCH_USER                 VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME               VARCHAR2(150 CHAR) := 'PR_SSP_ANL_SHIP_CONFIRM_P';
    V_LOG_TYPE                   VARCHAR2(30 CHAR);       /* START/END/ERROR/... */
    N_LOG_COUNT                  NUMBER             := 0;
    V_LOG_MESSAGE                VARCHAR2(1000 CHAR);
    V_DESCRIPTION                VARCHAR2(500 CHAR);      /* ▶ 상세설명 */
    V_TABLE_ID                   VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_CONFIRM'; /* ▶ 테이블 필수 */
    D_EVENT_DATE                 DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME                 DATE               := SYSDATE;
    V_EXEC_TIME                  VARCHAR2(10 CHAR)  := ''; /* '[00:00]'; */


    V_PLAN_START_YYYYMMDD        VARCHAR2(8 CHAR)   := '';
    V_PLAN_TYPE                  VARCHAR2(8 CHAR)   := 'SP';
    V_SEQ                        NUMBER             := 1;

    V_CONFIRM_START_DATE         VARCHAR2(8 CHAR);
    V_CONFIRM_END_DATE           VARCHAR2(8 CHAR);
    V_DIVISION_ID                VARCHAR2(30 CHAR);


    V_INFSEQNO                   VARCHAR2(14 CHAR);
    V_TIMEZONE                   VARCHAR2(10 CHAR);
    V_DAILY_CONFIRM_DATE         VARCHAR2(8 CHAR);
    V_TIME_FOR_SYSTEM            DATE;
    V_TIME_FOR_TIMEZONE          DATE;
    V_SMS_DESC                   VARCHAR2(4000 CHAR);
    V_LAST_START_YYYYMMDD        VARCHAR2(8 CHAR)   := '';
    CHECK_CNT                    NUMBER             := 0;

    /* 5. ERP 전송 채번용 */
    V_IFSEQNO                    VARCHAR2(20 CHAR);

BEGIN

    V_PLAN_START_YYYYMMDD := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_DIVISION_ID         := '40';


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

        /* ---------------------------------------------------------------------------------------------------------
           0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서
           --------------------------------------------------------------------------------------------------------- */
        DELETE FROM GT_SASCP_SHIP_CONFIRM;

        /* ---------------------------------------------------------------------------------------------------------
           0-1. Time zone  , 해당 timezone에 해당하는 현재 시간
           --------------------------------------------------------------------------------------------------------- */
        BEGIN
            SELECT C.SEGMENT1
              INTO V_TIMEZONE
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL C
             WHERE 1 = 1
               AND C.LOOKUP_TYPE = 'TIME_ZONE'
               AND C.SEGMENT3    = 'KR' /* @p_country */
               AND ROWNUM = 1
            ;
        EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
        END;

        V_TIME_FOR_TIMEZONE := FN_MULTY_TIME(V_TIMEZONE);
        V_TIME_FOR_SYSTEM   := SYSDATE;


        INSERT INTO GT_SASCP_SHIP_CONFIRM (
               CONFIRM_ID
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,CONFIRM_TYPE
              ,COUNTRY
              ,COMPANY_ID
              ,VMI_YN
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3
              ,REQUESTOR
              ,CHECK_NEED_YN
              )
        SELECT REQUEST_ID AS CONFIRM_ID
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,PLANNED_QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,CONFIRM_TYPE
              ,COUNTRY
              ,COMPANY_ID
              ,VMI_YN
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3
              ,REQUESTOR
              ,CHECK_NEED_YN
          FROM (
               SELECT R.REQUEST_ID                      AS REQUEST_ID
                     ,'C'                                AS SHIPMENT_STATUS
                     ,R.DIVISION_ID                     AS DIVISION_ID
                     ,V_PLAN_START_YYYYMMDD             AS PLAN_START_YYYYMMDD
                     ,V_PLAN_TYPE                       AS PLAN_TYPE
                     ,V_SEQ                             AS SEQ
                     ,R.ITEM_ID                         AS ITEM_ID
                     ,B.FROM_SITE                       AS FROM_SITE
                     ,B.TO_SITE                         AS TO_SITE
                     ,R.YYYYMMDD                        AS YYYYMMDD
                     ,R.QTY                             AS PLANNED_QTY
                     ,R.BOD_ID                          AS BOD_ID
                     ,B.ROUTE_ID                        AS ROUTE_ID
                     ,FS.OPERATION_GROUP                AS BIZ_TYPE
                     ,R.PROJECT_CODE                    AS PROJECT_CODE
                     ,R.FCST_TYPE                       AS FCST_TYPE
                     ,R.YYYYMMDD                        AS FCST_ETD_DATE
                     ,FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)                AS FCST_ETA_DATE
                     ,R.YYYYMMDD                        AS ETD_DATE
                     ,FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)                AS ETA_DATE
                     ,NVL(B.SSP_INCOTERMS, B.INCOTERMS)                                       AS INCOTERMS
                     ,B.TRANSPORT_MODE                  AS TRANSPORT_MODE
                     ,B.D_COUNTRY                       AS D_COUNTRY
                     ,B.D_PORT_CODE                     AS D_PORT_CODE
                     ,B.A_COUNTRY                       AS A_COUNTRY
                     ,B.A_PORT_CODE                     AS A_PORT_CODE
                     ,B.LT_TOTAL                        AS CUSTOMER_LT
                     ,B.TO_COUNTRY                      AS TO_COUNTRY
                     ,B.TO_CITY                         AS TO_CITY
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SITE_TYPE')        AS FROM_SITE_TYPE
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'PLANT_ID')         AS FROM_SITE_PLANT_ID
                     ,CASE WHEN FS.HQ_VENDOR_CODE IS NOT NULL THEN FS.HQ_VENDOR_CODE
                           ELSE FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'VENDOR_ID')
                           END                          AS FROM_SITE_VENDOR_ID
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SOLDTO_CODE')      AS FROM_SITE_SOLDTO_CODE
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SHIPTO_CODE')      AS FROM_SITE_SHIPTO_CODE
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'COMPANY_ID')       AS FROM_SITE_COMPANY_ID
                     ,FN_GET_SSP_SITE_INFO_EXCEPTION(R.DIVISION_ID, FS.SCM_SITE_ID, TS.SCM_SITE_ID, 'SITE_TYPE')   AS TO_SITE_TYPE  /* [E20250821-001308] TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용 */
                     ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'PLANT_ID')         AS TO_SITE_PLANT_ID
                     ,CASE WHEN TS.HQ_VENDOR_CODE IS NOT NULL THEN TS.HQ_VENDOR_CODE
                           ELSE FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'VENDOR_ID')
                           END                          AS TO_SITE_VENDOR_ID
                     /* ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'SOLDTO_CODE')     AS TO_SITE_SOLDTO_CODE */
                     ,(SELECT SOLDTO_CODE
                         FROM (SELECT SOLDTO_CODE
                                 FROM SCM_MST_SITE_CUSTOMER
                                WHERE DIVISION_ID = R.DIVISION_ID
                                  AND SCM_SITE_ID = B.TO_SITE
                                  AND SHIPTO_CODE = R.SHIPTO_CODE
                                ORDER BY VALID_YN DESC, REP_YN DESC)
                        WHERE ROWNUM = 1)                                                     AS TO_SITE_SOLDTO_CODE
                     /* ,FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'SHIPTO_CODE')     AS TO_SITE_SHIPTO_CODE */
                     ,R.SHIPTO_CODE                                                           AS TO_SITE_SHIPTO_CODE
                     ,FN_GET_SSP_SITE_INFO_EXCEPTION(R.DIVISION_ID, FS.SCM_SITE_ID, TS.SCM_SITE_ID, 'COMPANY_ID') AS TO_SITE_COMPANY_ID /* [E20250821-001308] TO_COMPANY_ID를 FROM_SITE에 따라 다르게 적용하는 예외를 적용 */
                     ,'N'                                                                     AS CONFIRM_TYPE  /* 신규확정 */
                     ,FS.COUNTRY                                                              AS COUNTRY  /* FROM SITE의 COUNTRY */
                     ,FS.COMPANY_ID                                                           AS COMPANY_ID
                     ,TS.VMI_YN                                                               AS VMI_YN
                     ,'N'                                                                     AS ELECTRODE_YN
                     ,''                                                                      AS ELECTRODE_TYPE
                     ,R.DIVISION_ID                                                           AS ORIGIN_FROM_DIVISION_ID
                     ,R.DIVISION_ID                                                           AS ORIGIN_TO_DIVISION_ID
                     ,R.QTY                                                                   AS BEFORE_QTY
                     ,NULL                                                                    AS REMARKS3
                     ,R.CREATED_BY                                                            AS REQUESTOR
                     ,'N'                                                                     AS CHECK_NEED_YN
                 FROM SSP_ANL_SHIP_REQ_P R
                    , SCP_MST_BOD_N_V B
                    , SCM_MST_SITE FS
                    , SCM_MST_SITE TS
                WHERE B.DIVISION_ID = R.DIVISION_ID
                  AND B.BOD_ID = R.BOD_ID
                  AND FS.DIVISION_ID = R.DIVISION_ID
                  AND FS.SCM_SITE_ID = B.FROM_SITE
                  AND FS.SITE_TYPE = 'PLANT'
                  AND FS.VALID_YN = 'Y'
                  AND FS.OSP_YN = 'Y'
                  AND FS.OPERATION_GROUP = 'P'
                  AND TS.DIVISION_ID = R.DIVISION_ID
                  AND TS.SCM_SITE_ID = B.TO_SITE
                  AND TS.SITE_TYPE = 'SALES'
                  AND TS.VALID_YN = 'Y'
                  AND R.DIVISION_ID = V_DIVISION_ID
                  AND R.QTY > 0
                  AND R.YYYYMMDD = (CASE WHEN NVL(FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, B.FROM_SITE), 0) = 0 THEN V_PLAN_START_YYYYMMDD
                                         ELSE TO_CHAR(TO_DATE(V_PLAN_START_YYYYMMDD, 'YYYYMMDD') + (FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, B.FROM_SITE) - 1), 'YYYYMMDD')
                                         END)
                  AND R.CONFIRM_ID IS NULL
                  AND R.REQUEST_ID LIKE 'R%'
                ) A
          WHERE 1 = 1
            ;

        /* ---------------------------------------------------------------------------------------------------------
           2. SSP_ANL_SHIP_CONFIRM
           --------------------------------------------------------------------------------------------------------- */
        INSERT INTO SSP_ANL_SHIP_CONFIRM (
               CONFIRM_ID
              ,CHANGE_TYPE
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,CHANGE_REQ_NO
              ,ERP_SO_NO
              ,ERP_SO_ITEM_NO
              ,ERP_DO_NO
              ,ERP_STATUS
              ,CREATED_BY
              ,CREATION_DATE
              ,LAST_UPDATED_BY
              ,LAST_UPDATE_DATE
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3   /* Customer Requirement */
              ,CHECK_NEED_YN
              ,REQUESTOR
              )
        SELECT CONFIRM_ID
              ,'C' /* 확정:C , 계획 : P   CHANGE_TYPE */
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,NULL /* CHANGE_REQ_NO */
              ,NULL /* ERP_SO_NO */
              ,NULL /* ERP_SO_ITEM_NO */
              ,NULL /* ERP_DO_NO */
              ,NULL /* ERP_STATUS */
              ,V_BATCH_USER       /* CREATED_BY */
              ,V_TIME_FOR_SYSTEM  /* CREATION_DATE */
              ,V_BATCH_USER       /* LAST_UPDATED_BY */
              ,V_TIME_FOR_SYSTEM  /* LAST_UPDATE_DATE */
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3 /* Customer Requirement */
              ,CHECK_NEED_YN
              ,REQUESTOR
          FROM GT_SASCP_SHIP_CONFIRM A
         WHERE 1 = 1
           ;

        /* ---------------------------------------------------------------------------------------------------------
           4. SSP_ANL_SHIP_CONFIRM_H
           --------------------------------------------------------------------------------------------------------- */
        INSERT INTO SSP_ANL_SHIP_CONFIRM_H (
               HISTORY_SEQ
              ,CONFIRM_ID
              ,CHANGE_TYPE
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,CHANGE_REQ_NO
              ,ERP_SO_NO
              ,ERP_SO_ITEM_NO
              ,ERP_DO_NO
              ,ERP_STATUS
              ,CREATED_BY
              ,CREATION_DATE
              ,LAST_UPDATED_BY
              ,LAST_UPDATE_DATE
              ,HISTORY_CREATION_DATE
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3   /* Customer Requirement */
              ,REQUESTOR
              ,CHECK_NEED_YN
              )
        SELECT SEQ1_SSP_ANL_SHIP_CONFIRM_H.NEXTVAL  /* HISTORY_SEQ */
              ,CONFIRM_ID
              ,'C'                 /* CHANGE_TYPE */
              ,SHIPMENT_STATUS
              ,DIVISION_ID
              ,PLAN_START_YYYYMMDD
              ,PLAN_TYPE
              ,SEQ
              ,ITEM_ID
              ,FROM_SITE
              ,TO_SITE
              ,YYYYMMDD
              ,PLANNED_QTY
              ,QTY
              ,BOD_ID
              ,ROUTE_ID
              ,BIZ_TYPE
              ,PROJECT_CODE
              ,FCST_TYPE
              ,FCST_ETD_DATE
              ,FCST_ETA_DATE
              ,ETD_DATE
              ,ETA_DATE
              ,INCOTERMS
              ,TRANSPORT_MODE
              ,D_COUNTRY
              ,D_PORT_CODE
              ,A_COUNTRY
              ,A_PORT_CODE
              ,CUSTOMER_LT
              ,TO_COUNTRY
              ,TO_CITY
              ,FROM_SITE_TYPE
              ,FROM_SITE_PLANT_ID
              ,FROM_SITE_VENDOR_ID
              ,FROM_SITE_SOLDTO_CODE
              ,FROM_SITE_SHIPTO_CODE
              ,FROM_SITE_COMPANY_ID
              ,TO_SITE_TYPE
              ,TO_SITE_PLANT_ID
              ,TO_SITE_VENDOR_ID
              ,TO_SITE_SOLDTO_CODE
              ,TO_SITE_SHIPTO_CODE
              ,TO_SITE_COMPANY_ID
              ,NULL /* CHANGE_REQ_NO */
              ,NULL /* ERP_SO_NO */
              ,NULL /* ERP_SO_ITEM_NO */
              ,NULL /* ERP_DO_NO */
              ,NULL /* ERP_STATUS */
              ,V_BATCH_USER       /* CREATED_BY */
              ,V_TIME_FOR_SYSTEM  /* CREATION_DATE */
              ,V_BATCH_USER       /* LAST_UPDATED_BY */
              ,V_TIME_FOR_SYSTEM  /* LAST_UPDATE_DATE */
              ,V_TIME_FOR_SYSTEM  /* HISTORY_CREATION_DATE */
              ,ELECTRODE_YN
              ,ELECTRODE_TYPE
              ,ORIGIN_FROM_DIVISION_ID
              ,ORIGIN_TO_DIVISION_ID
              ,BEFORE_QTY
              ,REMARKS3
              ,REQUESTOR
              ,CHECK_NEED_YN
          FROM GT_SASCP_SHIP_CONFIRM
         WHERE 1 = 1
           ;

        /* ---------------------------------------------------------------------------------------------------------
           5. ERP 전송
           --------------------------------------------------------------------------------------------------------- */

        /* SET @ifseqno = CONVERT(VARCHAR,GETDATE(),12) + dbo.FN_ZERO_LPAD(CONVERT(VARCHAR,NEXT VALUE FOR dbo.SEQ1_XIF_SCS),10) */
        V_IFSEQNO := TO_CHAR(SYSTIMESTAMP, 'YYYYMMDDHH24MISS');

        INSERT INTO XIF_ERP_PACK_SHIP_PLAN_S_SN (
               IF_SEQ
              ,IF_TYPE
              ,IF_ID
              ,IF_INS_DATE
              ,IF_FLAG
              ,IF_SND_DATE
              ,IFSEQNO
              ,SSP_CNFM
              ,PACKER_CODE
              ,DIVISION_ID
              ,PACK_MODEL_CODE
              ,NICK_NAME
              ,SALES_SITE
              ,SOLD_TO
              ,SHIP_TO
              ,TRANSPORT_MODE
              ,INCOTERMS
              ,SHIP_PLAN_DATE
              ,SHIP_PLAN_QTY
              ,"COMMENT"
              ,ORDER_TYPE_DETAIL
              ,ATTRIBUTE1
              ,ATTRIBUTE2
              ,ATTRIBUTE3
              ,ATTRIBUTE4
              ,ATTRIBUTE5
              ,ATTRIBUTE6
              ,ATTRIBUTE7
              ,ATTRIBUTE8
              ,ATTRIBUTE9
              ,ATTRIBUTE10
              )
        SELECT
             'OERP' || TO_CHAR(SYSDATE, 'YYMMDD') || FN_ZERO_LPAD(TO_CHAR(SEQ1_XIF_SCS.NEXTVAL), 10)   AS IF_SEQ
            ,'I'
            ,'OSCM_OERP_PACK_SHIP_PLAN'
            ,SYSDATE
            ,'N'
            ,NULL
            ,V_IFSEQNO
            ,A.CONFIRM_ID
            ,NVL(X1.NEW_VALUE1, A.FROM_SITE)               AS PACKER_CODE
            ,A.DIVISION_ID
            ,A.ITEM_ID
            ,A.NICK_NAME
            ,NVL(X2.NEW_VALUE1, A.TO_SITE)                 AS TO_SITE
            ,NVL(X3.NEW_VALUE1, A.TO_SITE_SOLDTO_CODE)     AS TO_SITE_SOLDTO_CODE
            ,NVL(X4.NEW_VALUE1, A.TO_SITE_SHIPTO_CODE)     AS TO_SITE_SHIPTO_CODE
            ,A.TRANSPORT_MODE
            ,A.INCOTERMS
            ,A.YYYYMMDD
            ,A.QTY
            ,NULL
            ,A.ORDER_TYPE_DETAIL
            ,NULL   /* ATTRIBUTE1 */
            ,NULL   /* ATTRIBUTE2 */
            , A.ATTR_03    /* Model PIC */
            , A.ATTR_04    /* MTK_OWNER */
            ,NULL   /* ATTRIBUTE5 */
            ,NULL   /* ATTRIBUTE6 */
            ,NULL   /* ATTRIBUTE7 */
            ,NULL   /* ATTRIBUTE8 */
            ,NULL   /* ATTRIBUTE9 */
            ,NULL   /* ATTRIBUTE10 */
        FROM
        (
            SELECT
                   P.CONFIRM_ID
                  ,P.FROM_SITE
                  ,P.DIVISION_ID
                  ,P.ITEM_ID
                  ,FN_GET_ITEM_NICKNAME( P.DIVISION_ID, P.ITEM_ID)  AS NICK_NAME
                  ,P.TO_SITE
                  ,P.TO_SITE_SOLDTO_CODE
                  ,P.TO_SITE_SHIPTO_CODE
                  ,P.TRANSPORT_MODE
                  ,P.INCOTERMS
                  ,P.YYYYMMDD
                  ,P.QTY
                  ,NVL(LK.SEGMENT2, P.FCST_TYPE) AS ORDER_TYPE_DETAIL
                 , CASE WHEN U2.USER_NM IS NULL
                        THEN NULL   --  2026.11.06 ZIONEX (START)
                        ELSE U2.USER_NM || '(' || MU.USER_ID || ')'
                        END                                             AS ATTR_03    /* Model PIC */
                 , FN_GET_SSP_MKT_OWNER_NAME (SI.OWNER, '', 'KO')       AS ATTR_04    /* MTK_OWNER */
              FROM GT_SASCP_SHIP_CONFIRM P
                   LEFT OUTER JOIN SCM_MST_SITE_ITEM SI
                ON P.DIVISION_ID                    = SI.DIVISION_ID
               AND P.TO_SITE                        = SI.SCM_SITE_ID
               AND P.ITEM_ID                        = SI.ITEM_ID
               AND P.PROJECT_CODE                   = SI.PROJECT_CODE
                   LEFT OUTER JOIN SSP_MST_MODEL_USER MU
                ON P.DIVISION_ID = MU.DIVISION_ID
               AND P.FROM_SITE = MU.FROM_SITE
               AND P.ITEM_ID = MU.ITEM_ID
               AND MU.VALID_YN = 'Y'
                   LEFT OUTER JOIN SCM_ADM_USER_M U2
                ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID)
               AND U2.USE_YN = 'Y'
                   LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL LK
                ON LK.LOOKUP_TYPE = 'SALES_TYPE_CODE'
               AND LK.VALID_YN  = 'Y'
               AND P.FCST_TYPE  = LK.SEGMENT1
             WHERE 1 = 1
        ) A
            , NERP_CONV_MASTER X1
            , NERP_CONV_MASTER X2
            , NERP_CONV_MASTER X3
            , NERP_CONV_MASTER X4
        WHERE X1.CODETYPE(+) = 'SCP_SITE_ID'
          AND A.FROM_SITE = X1.OLD_VALUE1(+)
          AND X2.CODETYPE(+) = 'END_CUSTOMER_ID'
          AND A.TO_SITE = X2.OLD_VALUE1(+)
          AND X3.CODETYPE(+) = 'END_CUSTOMER_ID'
          AND A.TO_SITE_SOLDTO_CODE = X3.OLD_VALUE1(+)
          AND X4.CODETYPE(+) = 'END_CUSTOMER_ID'
          AND A.TO_SITE_SHIPTO_CODE = X4.OLD_VALUE1(+)
            ;

        INSERT INTO XIF_SCS_PACK_SHIP_PLAN_S_SN (
               IF_SEQ
             , IF_TYPE
             , IF_ID
             , IF_INS_DATE
             , IF_FLAG
             , PACKER_CODE
             , DIVISION_ID
             , PLAN_VERSION
             , PACK_MODEL_CODE
             , NICK_NAME
             , TARGET_ORDER
             , SSP_CNFM
             , SALES_SITE
             , SHIP_TO
             , SHIP_TO_NAME
             , TRANSPORT_MODE
             , INCOTERMS
             , SHIP_PLAN_DATE
             , SHIP_PLAN_QTY
             , "COMMENT"
             , ATTR_01
             , ATTR_02
             , ATTR_03
             , ATTR_04
             , ATTR_05
             , ATTR_06
             , ATTR_07
             , ATTR_08
             , ATTR_09
             , ATTR_10
             , ORDER_TYPE_DETAIL
             )
        SELECT
             'OSCM' || TO_CHAR(SYSDATE, 'YYMMDD') || FN_ZERO_LPAD(TO_CHAR(SEQ1_XIF_SCS.NEXTVAL), 10)  AS IF_SEQ
            ,'I'
            ,'GSCM_OSCS_SCS_PACK_SHIP_PLAN' -- 26.11.12 MQ I/F ID 변경 OSCM_OSCS_SCS_PACK_SHIP_PLAN -> GSCM_OSCS_SCS_PACK_SHIP_PLAN
            ,SYSDATE
            ,'N'
            , NVL(X1.NEW_VALUE1, A.PACKER_CODE) AS PACKER_CODE
            , A.DIVISION_ID     /* DIVISION */
            , A.PLAN_VERSION    /* 원본테이블의  PLAN_START_YYYYMMDD날자를 VERSION(기준일)으로 갖고간다 */
            , A.PACK_MODEL_CODE /* PACK ID */
            , A.NICK_NAME
            , 'O'
            , A.SSP_CNFM
            , A.SALES_SITE
            , A.SHIP_TO_CODE
            , A.SHIP_TO_NAME
            , A.TRANSPORT_MODE  /* 운송수단 */
            , A.INCOTERMS       /* 거래조건 */
            , A.SHIP_PLAN_DATE  /* 출하계획일 */
            , A.SHIP_PLAN_QTY   /* 출하계획수량 */
            , NULL                              AS REMARKS         /* Comment */
            , A.ATTR_01
            , A.ATTR_02
            , A.ATTR_03      /* Model PIC */
            , A.ATTR_04      /* MTK_OWNER */
            /* 230411 jilee 프로젝트 Name명 추가 */
            , A.ATTR05
            , NULL                              AS ATTR06
            , NULL                              AS ATTR07
            , NULL                              AS ATTR08
            , NULL                              AS ATTR09
            , NULL                              AS ATTR10
            , A.FCST_TYPE       /* ORDER_TYPE_DETAIL */
        FROM
        (

            SELECT
                   P.FROM_SITE                      AS PACKER_CODE
                 , P.DIVISION_ID                    AS DIVISION_ID     /* DIVISION */
                 , P.PLAN_START_YYYYMMDD            AS PLAN_VERSION    /* 원본테이블의  PLAN_START_YYYYMMDD날자를 VERSION(기준일)으로 갖고간다 */
                 , P.ITEM_ID                        AS PACK_MODEL_CODE /* PACK ID */
                 , FN_GET_ITEM_NICKNAME( P.DIVISION_ID, P.ITEM_ID)  AS NICK_NAME
                 , P.CONFIRM_ID                     AS SSP_CNFM
                 , P.TO_SITE                        AS SALES_SITE
                 , P.TO_SITE_SHIPTO_CODE            AS SHIP_TO_CODE
                 , TC.SHIPTO_DESCRIPTION            AS SHIP_TO_NAME
                 , P.TRANSPORT_MODE                 AS TRANSPORT_MODE  /* 운송수단 */
                 , P.INCOTERMS                      AS INCOTERMS       /* 거래조건 */
                 , P.YYYYMMDD                       AS SHIP_PLAN_DATE  /* 출하계획일 */
                 , P.QTY                            AS SHIP_PLAN_QTY   /* 출하계획수량 */
                 , P.DIVISION_ID || '_' || TO_CHAR(SYSDATE - 1, 'YYYYMMDD') || '_' || V_IFSEQNO   AS ATTR_01
                 , P.PROJECT_CODE                   AS ATTR_02
                 , CASE WHEN U2.USER_NM IS NULL
                        THEN NULL   --  2026.11.06 ZIONEX (START)
                        ELSE U2.USER_NM || '(' || MU.USER_ID || ')'
                        END                                             AS ATTR_03      /* Model PIC */
                 , FN_GET_SSP_MKT_OWNER_NAME (SI.OWNER, '', 'KO')       AS ATTR_04      /* MTK_OWNER */
                 /* 230411 jilee 프로젝트 Name명 추가 */
                 , NVL((SELECT M.PROJECT_NAME FROM SCM_MST_PROJECT M
                         WHERE M.DIVISION_ID = P.DIVISION_ID AND M.PROJECT_CODE = P.PROJECT_CODE AND ROWNUM = 1), NULL)
                                                    AS ATTR05
                 , NVL(LK.SEGMENT2, P.FCST_TYPE)    AS FCST_TYPE       /* ORDER_TYPE_DETAIL */
              FROM GT_SASCP_SHIP_CONFIRM P
                   LEFT OUTER JOIN SCM_MST_SITE_ITEM SI
                ON P.DIVISION_ID                    = SI.DIVISION_ID
               AND P.TO_SITE                        = SI.SCM_SITE_ID
               AND P.ITEM_ID                        = SI.ITEM_ID
               AND P.PROJECT_CODE                   = SI.PROJECT_CODE
                   LEFT OUTER JOIN SSP_MST_MODEL_USER MU
                ON P.DIVISION_ID = MU.DIVISION_ID
               AND P.FROM_SITE = MU.FROM_SITE
               AND P.ITEM_ID = MU.ITEM_ID
               AND MU.VALID_YN = 'Y'
                   LEFT OUTER JOIN SCM_ADM_USER_M U2
                ON UPPER(MU.USER_ID) = UPPER(U2.USER_ID)
               AND U2.USE_YN = 'Y'
                   LEFT OUTER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL LK
                ON LK.LOOKUP_TYPE = 'SALES_TYPE_CODE'
               AND LK.VALID_YN  = 'Y'
               AND P.FCST_TYPE  = LK.SEGMENT1
                   LEFT OUTER JOIN SCM_MST_CUSTOMER TC
                ON P.DIVISION_ID = TC.DIVISION_ID
               AND P.TO_SITE_SOLDTO_CODE = TC.SOLDTO_CODE
               AND P.TO_SITE_SHIPTO_CODE = TC.SHIPTO_CODE
               AND TC.VALID_YN = 'Y'
             WHERE 1 = 1
         ) A
            , NERP_CONV_MASTER X1
        WHERE X1.CODETYPE(+) = 'SCP_SITE_ID'
          AND A.PACKER_CODE = X1.OLD_VALUE1(+)
            ;

        UPDATE SSP_ANL_SHIP_REQ_P R
           SET R.CONFIRM_ID = (SELECT C.CONFIRM_ID
                                 FROM GT_SASCP_SHIP_CONFIRM C
                                WHERE R.REQUEST_ID    = C.CONFIRM_ID
                                  AND R.DIVISION_ID   = C.DIVISION_ID
                                  AND R.ITEM_ID       = C.ITEM_ID
                                  AND R.BOD_ID        = C.BOD_ID
                                  AND R.SHIPTO_CODE   = C.TO_SITE_SHIPTO_CODE
                                  AND R.YYYYMMDD      = C.YYYYMMDD)
         WHERE EXISTS (SELECT 1
                         FROM GT_SASCP_SHIP_CONFIRM C
                        WHERE R.REQUEST_ID    = C.CONFIRM_ID
                          AND R.DIVISION_ID   = C.DIVISION_ID
                          AND R.ITEM_ID       = C.ITEM_ID
                          AND R.BOD_ID        = C.BOD_ID
                          AND R.SHIPTO_CODE   = C.TO_SITE_SHIPTO_CODE
                          AND R.YYYYMMDD      = C.YYYYMMDD);

        /* ---------------------------------------------------------
           실행 Logic END
           --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;


        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */

        N_LOG_COUNT   := SQL%ROWCOUNT;
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...division_id:' || V_DIVISION_ID || '-' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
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
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := V_PROGRAM_NAME || '- division_id :' || V_DIVISION_ID || '-' || 'ERROR_LINE : ' || NVL(REGEXP_SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 'line ([0-9]+)', 1, 1, NULL, 1), '0');
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                                ,P_LOG_TYPE     => V_LOG_TYPE
                                ,P_LOG_COUNT    => N_LOG_COUNT
                                ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                                ,P_DESCRIPTION  => V_DESCRIPTION
                                ,P_EVENT_DATE   => D_EVENT_DATE
                                ,P_USER_ID      => V_BATCH_USER
                                );
            /* ---------------------------------------------------------
               SMS 전송 : Daily Confirm ERROR (45)
               --------------------------------------------------------- */
            V_SMS_DESC := V_DIVISION_ID || ':Packer:SSP';
            SCM_ADM_SMS_SEND_BATCH(45, V_SMS_DESC);
            /* --------------------------------------------------------- */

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
    V_DESCRIPTION := '[' || '][division_id :' || V_DIVISION_ID || '][' || V_EXEC_TIME || ']';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                        ,P_LOG_TYPE     => V_LOG_TYPE
                        ,P_LOG_COUNT    => N_LOG_COUNT
                        ,P_LOG_MESSAGE  => V_LOG_MESSAGE
                        ,P_DESCRIPTION  => V_DESCRIPTION
                        ,P_EVENT_DATE   => D_EVENT_DATE
                        ,P_USER_ID      => V_BATCH_USER
                        );

    RETURN;

END;