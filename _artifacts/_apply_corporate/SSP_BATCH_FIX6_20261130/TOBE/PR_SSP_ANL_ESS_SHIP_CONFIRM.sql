PROCEDURE PR_SSP_ANL_ESS_SHIP_CONFIRM
(
      P_DIVISION_ID   IN VARCHAR2
)
/*
 * Program ID   : PR_SSP_ANL_ESS_SHIP_CONFIRM
 * Description  :
 * OutTable     : SSP_ANL_ESS_SHIP_CONFIRM
 * Execute      :
 * AS-IS        : LGCE_SCMPROD.dbo.PR_SSP_ANL_ESS_SHIP_CONFIRM  (원본 Job: JOB.PR_SSP_ANL_ESS_SHIP_CONFIRM / Step 1, 인자 NULL)
 * Job          : 미등록 (RealTime 할당 2026-10-23 협의 - Job 등록 없음. 원본 주기: 매일 종일 1시간마다)
 * Parameters   : P_DIVISION_ID  IN  VARCHAR2  사업부 (NULL 이면 '82')
 * Source Tables: DM_PLN_MKT_FCST(MEASURE='BNPIn'), SCP_MST_BOD_V, SCP_MST_BOD_N_V, SCM_MST_SITE, SCP_MST_SHIPMENT_LOT_SIZE
 *                , SSP_MST_PARTIAL_SEQ, SCM_ADM_LOOKUP_MASTER_DETAIL, NERP_CONV_MASTER
 * Target Tables: SSP_ANL_SHIP_CONFIRM, SSP_ANL_SHIP_CONFIRM_H (신규 확정 INSERT)
 *                , XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (법인별 IFSEQNO 채번 INSERT)
 *                , DM_PLN_MKT_FCST.ATTRIBUTE9 (확정 CONFIRM_ID UPDATE)
 *                , SSP_ANL_SHIP_CONFIRM_ROUTE (PR_SSP_ANL_SHIP_CONFIRM_ROUTE 호출)
 *                , 임시: GT_SSP_ANL_ESS_CONFIRM(#tmp_SSP_ANL_ESS_CONFIRM), GT_CONFIRM_ROUTE(@TAB_CONFIRM_ROUTE)
 * Logic        :
 *   0. 사업부 결정, ESS 계획 시작일(SSP_ANL_ESS_PLAN) 조회, 시작 로그
 *   1. MKT FCST(BNPIn, 오늘 이후, 미확정) 를 대상으로 출하지(빈값이면 KR012031P 매핑 사이트)·BOD 를 정하고
 *      출하 Frozen 구간 안의 건을 LOT SIZE 별로 분할하여 CONFIRM_ID 채번 후 임시테이블에 적재
 *   2. 신규 확정(BIZ_TYPE <> 'E') 을 SSP_ANL_SHIP_CONFIRM 에 INSERT
 *   3. 같은 건을 SSP_ANL_SHIP_CONFIRM_H 에 INSERT
 *   4. 법인별로 ERP I/F(XIF_ERP_SHIP_PLAN_CONFIRM_S_SN) 생성 (NERP 코드 변환)
 *   5. 원천 MKT FCST 의 ATTRIBUTE9 에 CONFIRM_ID 기록
 *   6. 확정 건별 물류경로(PR_SSP_ANL_SHIP_CONFIRM_ROUTE) 생성, COMMIT
 *   7. BOD 미등록 FCST 가 있고 09시이면 BOD 등록 요청 메일(75) 발송
 *   8. 오류 시 ROLLBACK, 오류 로그, SMS(45) 발송 후 정상 종료(원본과 같이 예외를 다시 올리지 않음)
 * Conversion   : - #tmp_SSP_ANL_ESS_CONFIRM -> GTT GT_SSP_ANL_ESS_CONFIRM (진입부 DELETE, TRUNCATE 미사용)
 *                - @TAB(테이블 변수) -> 인라인 뷰 (참조 2곳: 확정 적재·BOD 미등록 건수, 같은 시점에 조회)
 *                - @TAB_CONFIRM_ROUTE(IDENTITY) -> GTT GT_CONFIRM_ROUTE + ROWNUM TID
 *                - 빈값 비교: PLANT_SITE_ID·PROJECT_CODE '' -> (TRIM IS NULL OR IN ('-','/')) (이관 채움값 '-' + 빈값 센티넬 '/' 데이터팀 H-5, 10/30)
 *                  그 밖의 ISNULL(x,'') <> '' / x = '' -> TRIM(x) IS [NOT] NULL
 *                - TOP 1 ORDER BY PRIORITY -> NULLS FIRST + FETCH FIRST 1 ROWS ONLY (MSSQL NULL 정렬 보존)
 *                - UPDATE ... FROM JOIN -> 상관 서브쿼리(MAX) + EXISTS (분할 행 중복 매칭 시 ORA-30926 회피)
 *                - LEFT OUTER JOIN -> (+), CURSOR -> FOR 루프, @@TRANCOUNT -> DBMS_TRANSACTION.LOCAL_TRANSACTION_ID
 *                - BIZ_TYPE <> 'E' -> (BIZ_TYPE IS NULL OR BIZ_TYPE <> 'E') (MSSQL '' <> 'E' 는 TRUE)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.03.23   SSP Pjt.       Create.
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2022.08.01   SSP Pjt.       CONFIRM_ROUTE 적용
 * 2024.10.01   KHJ            NERP_SSP
 * 2025/08/18   chkim.68       [E20250821-001308] -- to_company_id를 from_site에 따라 to_company_id가 다르게 적용되는 예외를 적용 (scm_site_company_exception)
							FN_GET_SSP_SITE_INFO -> [FN_GET_SSP_SITE_INFO_EXCEPTION]
 * 2026.10.26   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 * 2026.10.30   ZIONEX       [PJ202650304] 빈 출하지·프로젝트 판정에 빈값 센티넬 '/' 추가 (PLANT_SITE_ID 141·389·397, PROJECT_CODE 892 — AS-IS '' 비교, 데이터팀 H-5)
 * 2026.11.30   ZIONEX       기준일은 8자까지만 씀(옛 시스템 변수 대입과 같게 함)
 */
IS
    /* LOG 용 변수 설정 */
    V_BATCH_USER            VARCHAR2(150 CHAR) := 'ssp_batch';
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'PR_SSP_ANL_ESS_SHIP_CONFIRM';
    V_LOG_TYPE              VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT             INTEGER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);  /* ▶ 상세설명 */
    V_TABLE_ID              VARCHAR2(150 CHAR) := 'SSP_ANL_SHIP_CONFIRM'; /* ▶ 테이블 필수 */
    D_EVENT_DATE            DATE;

    /* 임시 실행시간 확인용 */
    V_START_TIME            DATE := SYSDATE;
    V_EXEC_TIME             VARCHAR2(10 CHAR) := ''; /* '[00:00]'; */

    /* NERP 매핑코드 */
    V_KR012031              VARCHAR2(20 CHAR);

    V_PLAN_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';
    V_PLAN_TYPE             VARCHAR2(8 CHAR) := 'SP';
    V_SEQ                   INTEGER := 1;

    V_CONFIRM_START_DATE    VARCHAR2(8 CHAR);
    V_CONFIRM_END_DATE      VARCHAR2(8 CHAR);
    V_DIVISION_ID           VARCHAR2(30 CHAR) := '';

    V_INFSEQNO              VARCHAR2(14 CHAR);
    V_TIMEZONE              VARCHAR2(10 CHAR);
    V_DAILY_CONFIRM_DATE    VARCHAR2(8 CHAR);
    V_TIME_FOR_SYSTEM       DATE;
    V_TIME_FOR_TIMEZONE     DATE;
    V_SMS_DESC              VARCHAR2(4000 CHAR);
    V_LAST_START_YYYYMMDD   VARCHAR2(8 CHAR) := '';
    V_CHECK_CNT             INTEGER := 0;

    /* CURSOR CUR_ERP_S 관련 지역변수 (원본 본문 중간 선언 -> 선언부 이관) */
    V_COMPANY_ID            VARCHAR2(30 CHAR);
    V_YYYYMMDD              VARCHAR2(8 CHAR);

    /* 7. SHIP_CONFIRM_ROUTE 루프 관련 */
    V_INX                   INTEGER := 0;
    V_MAX_NUM               INTEGER := 0;
    LV_CONFIRM_ID           VARCHAR2(20 CHAR);
    LV_ROUTE_ID             NUMBER(19);
BEGIN
    V_KR012031 := FN_GET_LOOKUP_VALUE('PR_SSP_ANL_ESS_SHIP_CONFIRM', 'KR012031P');

    IF P_DIVISION_ID IS NULL THEN
        V_DIVISION_ID := '82';
    ELSE
        V_DIVISION_ID := P_DIVISION_ID;
    END IF;

    /* 원본 SELECT @v = col : 0행이면 변수 유지('')/복수행이면 임의 행. Oracle 은 MAX INTO (0행 -> NULL, 기본값 '' 도 NULL 로 동일) */
    SELECT SUBSTR(MAX(X.ATTRIBUTE1), 1, 8)
      INTO V_PLAN_START_YYYYMMDD
      FROM SCM_ADM_LOOKUP_MASTER_DETAIL X
     WHERE X.LOOKUP_TYPE = 'SSP_ANL_ESS_PLAN'
       AND X.VALID_YN    = 'Y'
       AND X.SEGMENT1    = V_DIVISION_ID;

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := V_PROGRAM_NAME || ': ' || V_TABLE_ID || ' INSERT LOGIC';
    D_EVENT_DATE  := SYSDATE;
    PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    BEGIN

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 0. temp 테이블 생성 : 생성후 마지막에 한번에 입력하기 위해서 */
        /*    #tmp_SSP_ANL_ESS_CONFIRM -> GTT GT_SSP_ANL_ESS_CONFIRM (진입부 DELETE, 암묵 커밋 방지로 TRUNCATE 미사용) */
        /* ----------------------------------------------------------------------------------------------------------- */
        DELETE FROM GT_SSP_ANL_ESS_CONFIRM;

        /* 원본 @TAB 적재(INSERT INTO @TAB) 는 아래 1. 의 인라인 뷰 R 로 옮김.            */
        /* @TAB 의 두 번째 사용처(메일 전송 전 BOD_ID IS NULL 건수) 는 같은 시점에 미리 센다. */
        SELECT COUNT(*)
          INTO V_CHECK_CNT
          FROM (SELECT (SELECT SA.BOD_ID
                          FROM SCP_MST_BOD_V SA
                         WHERE SA.DIVISION_ID  = A.DIVISION_ID
                           AND SA.FROM_SITE    = CASE WHEN TRIM(A.PLANT_SITE_ID) IS NULL OR A.PLANT_SITE_ID IN ('-', '/') THEN V_KR012031 /* 'KR012031-P' */
                                                      ELSE A.PLANT_SITE_ID
                                                 END
                           AND SA.TO_SITE      = A.SCM_SITE_ID
                           AND SA.INCOTERMS    = A.INCOTERMS
                           AND SA.BOD_VALID_YN = 'Y'
                         ORDER BY SA.PRIORITY ASC NULLS FIRST
                         FETCH FIRST 1 ROWS ONLY) AS BOD_ID
                  FROM DM_PLN_MKT_FCST A
                 WHERE A.QTY         >= 1
                   AND A.ATTRIBUTE9  IS NULL
                   AND A.MEASURE     = 'BNPIn'
                   AND A.YYYYMMDD    >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                   AND A.DIVISION_ID = V_DIVISION_ID) XA
         WHERE XA.BOD_ID IS NULL;

        /* --------------------------------------------------------- */
        /* SMS 전송 : Daily Confirm  START (44) */
        /* --------------------------------------------------------- */
        /* 수행시간이 짧아 시작 문자는 제외 */
        /* SET @v_sms_desc = @p_division_id + '::SSP'; */
        /* EXEC SCM_ADM_SMS_SEND_BATCH 44, @v_sms_desc; */

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 0-1. Time zone  , 해당 timezone에 해당하는 현재 시간 */
        /* ----------------------------------------------------------------------------------------------------------- */
        /* 원본 SELECT @v = col : 0행 -> 변수 유지/복수행 -> 임의. NO_DATA_FOUND 회피 위해 MAX INTO (res/O06_2: KR 1행) */
        SELECT MAX(C.SEGMENT1)
          INTO V_TIMEZONE
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL C
         WHERE 1 = 1
           AND C.LOOKUP_TYPE = 'TIME_ZONE'
           AND C.SEGMENT3    = 'KR'; /* @p_country */

        V_TIME_FOR_TIMEZONE := FN_MULTY_TIME(V_TIMEZONE);
        V_TIME_FOR_SYSTEM   := SYSDATE;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 1. SHIP_CONFIRM 입력 : 출하확정(신규) GT_SSP_ANL_ESS_CONFIRM */
        /*    신규확정일 경우 CONFIRM_ID 채번 */
        /* ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO GT_SSP_ANL_ESS_CONFIRM (
               CONFIRM_ID
             , SHIPMENT_STATUS
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , YYYYMMDD
             , PLANNED_QTY
             , QTY
             , BOD_ID
             , ROUTE_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , INCOTERMS
             , TRANSPORT_MODE
             , D_COUNTRY
             , D_PORT_CODE
             , A_COUNTRY
             , A_PORT_CODE
             , CUSTOMER_LT
             , TO_COUNTRY
             , TO_CITY
             , FROM_SITE_TYPE
             , FROM_SITE_PLANT_ID
             , FROM_SITE_VENDOR_ID
             , FROM_SITE_SOLDTO_CODE
             , FROM_SITE_SHIPTO_CODE
             , FROM_SITE_COMPANY_ID
             , TO_SITE_TYPE
             , TO_SITE_PLANT_ID
             , TO_SITE_VENDOR_ID
             , TO_SITE_SOLDTO_CODE
             , TO_SITE_SHIPTO_CODE
             , TO_SITE_COMPANY_ID
             , CONFIRM_TYPE
             , COUNTRY
             , COMPANY_ID
             , VMI_YN
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , BEFORE_QTY
             , REMARKS3
             , REQUESTOR
             , CHECK_NEED_YN
             , ATTRIBUTE10
             , REQUEST_ID
             , ORG_PLANT_SITE_ID
             , DOM_EXP
             , DM_INCOTERMS
               )
        SELECT 'C' || TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_SSP_ANL_SHIP_CONFIRM_ID.NEXTVAL), -6) AS CONFIRM_ID
             , XA.SHIPMENT_STATUS
             , XA.DIVISION_ID
             , XA.PLAN_START_YYYYMMDD
             , XA.PLAN_TYPE
             , XA.SEQ
             , XA.ITEM_ID
             , XA.FROM_SITE
             , XA.TO_SITE
             , XA.YYYYMMDD
             , XA.PLANNED_QTY
             , XA.QTY
             , XA.BOD_ID
             , XA.ROUTE_ID
             , XA.BIZ_TYPE
             , XA.PROJECT_CODE
             , XA.FCST_TYPE
             , XA.FCST_ETD_DATE
             , XA.FCST_ETA_DATE
             , XA.ETD_DATE
             , XA.ETA_DATE
             , XA.INCOTERMS
             , XA.TRANSPORT_MODE
             , XA.D_COUNTRY
             , XA.D_PORT_CODE
             , XA.A_COUNTRY
             , XA.A_PORT_CODE
             , XA.CUSTOMER_LT
             , XA.TO_COUNTRY
             , XA.TO_CITY
             , XA.FROM_SITE_TYPE
             , XA.FROM_SITE_PLANT_ID
             , XA.FROM_SITE_VENDOR_ID
             , XA.FROM_SITE_SOLDTO_CODE
             , XA.FROM_SITE_SHIPTO_CODE
             , XA.FROM_SITE_COMPANY_ID
             , XA.TO_SITE_TYPE
             , XA.TO_SITE_PLANT_ID
             , XA.TO_SITE_VENDOR_ID
             , XA.TO_SITE_SOLDTO_CODE
             , XA.TO_SITE_SHIPTO_CODE
             , XA.TO_SITE_COMPANY_ID
             , XA.CONFIRM_TYPE
             , XA.COUNTRY
             , XA.COMPANY_ID
             , XA.VMI_YN
             , XA.ELECTRODE_YN
             , XA.ELECTRODE_TYPE
             , XA.ORIGIN_FROM_DIVISION_ID
             , XA.ORIGIN_TO_DIVISION_ID
             , XA.BEFORE_QTY
             , XA.REMARKS3
             , XA.REQUESTOR
             , XA.CHECK_NEED_YN
             , XA.ATTRIBUTE10
             , XA.REQUEST_ID
             , XA.ORG_PLANT_SITE_ID
             , XA.DOM_EXP
             , XA.DM_INCOTERMS
          FROM (SELECT 'C'                                   AS SHIPMENT_STATUS
                     , R.DIVISION_ID                         AS DIVISION_ID
                     , V_PLAN_START_YYYYMMDD                 AS PLAN_START_YYYYMMDD
                     , V_PLAN_TYPE                           AS PLAN_TYPE
                     , V_SEQ                                 AS SEQ
                     , R.ITEM_ID                             AS ITEM_ID
                     , R.PLANT_SITE_ID                       AS FROM_SITE
                     , R.SCM_SITE_ID                         AS TO_SITE
                     , R.YYYYMMDD                            AS YYYYMMDD
                       /* LOT SIZE별로 분할 생성 */
                     , CASE WHEN R.PLAN_QTY <= NVL(L.LOT_SIZE, R.PLAN_QTY) THEN R.PLAN_QTY
                            ELSE
                                CASE WHEN R.PLAN_QTY / (NVL(L.LOT_SIZE, R.PLAN_QTY) * C.SEQ) >= 1 THEN NVL(L.LOT_SIZE, R.PLAN_QTY)
                                     ELSE MOD(R.PLAN_QTY, (NVL(L.LOT_SIZE, R.PLAN_QTY) * (C.SEQ - 1)))
                                END
                       END                                   AS PLANNED_QTY
                     , CASE WHEN R.PLAN_QTY <= NVL(L.LOT_SIZE, R.PLAN_QTY) THEN R.PLAN_QTY
                            ELSE
                                CASE WHEN R.PLAN_QTY / (NVL(L.LOT_SIZE, R.PLAN_QTY) * C.SEQ) >= 1 THEN NVL(L.LOT_SIZE, R.PLAN_QTY)
                                     ELSE MOD(R.PLAN_QTY, (NVL(L.LOT_SIZE, R.PLAN_QTY) * (C.SEQ - 1)))
                                END
                       END                                   AS QTY
                     , R.BOD_ID                              AS BOD_ID
                     , B.ROUTE_ID                            AS ROUTE_ID
                     , SUBSTR(R.PLANT_SITE_ID, INSTR(R.PLANT_SITE_ID, '-') + 1, 1)                     AS BIZ_TYPE
                     , R.PROJECT_CODE                        AS PROJECT_CODE
                     , R.FCST_TYPE                           AS FCST_TYPE
                     , R.YYYYMMDD                            AS FCST_ETD_DATE
                     , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)                        AS FCST_ETA_DATE
                     , R.YYYYMMDD                            AS ETD_DATE
                     , FN_GET_SSP_ETA_DATE(R.DIVISION_ID, B.BOD_ID, R.YYYYMMDD)                        AS ETA_DATE
                     , NVL(B.SSP_INCOTERMS, R.INCOTERMS)                                               AS INCOTERMS
                     , B.TRANSPORT_MODE                      AS TRANSPORT_MODE
                     , B.D_COUNTRY                           AS D_COUNTRY
                     , B.D_PORT_CODE                         AS D_PORT_CODE
                     , B.A_COUNTRY                           AS A_COUNTRY
                     , B.A_PORT_CODE                         AS A_PORT_CODE
                     , B.LT_TOTAL                            AS CUSTOMER_LT
                     , B.TO_COUNTRY                          AS TO_COUNTRY
                     , B.TO_CITY                             AS TO_CITY
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SITE_TYPE')                AS FROM_SITE_TYPE
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'PLANT_ID')                 AS FROM_SITE_PLANT_ID
                     , CASE WHEN TRIM(FS.HQ_VENDOR_CODE) IS NOT NULL THEN FS.HQ_VENDOR_CODE
                            ELSE FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'VENDOR_ID')
                       END                                   AS FROM_SITE_VENDOR_ID
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SOLDTO_CODE')              AS FROM_SITE_SOLDTO_CODE
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'SHIPTO_CODE')              AS FROM_SITE_SHIPTO_CODE
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, FS.SCM_SITE_ID, 'COMPANY_ID')               AS FROM_SITE_COMPANY_ID
                     , FN_GET_SSP_SITE_INFO_EXCEPTION(R.DIVISION_ID, FS.SCM_SITE_ID, TS.SCM_SITE_ID, 'SITE_TYPE')  AS TO_SITE_TYPE       /* [E20250821-001308] - TO_COMPANY_ID 를  FROM_SITE에 따라 다르게 적용되는 예외 */
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'PLANT_ID')                 AS TO_SITE_PLANT_ID
                     , CASE WHEN TRIM(TS.HQ_VENDOR_CODE) IS NOT NULL THEN TS.HQ_VENDOR_CODE
                            ELSE FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'VENDOR_ID')
                       END                                   AS TO_SITE_VENDOR_ID
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'SOLDTO_CODE')              AS TO_SITE_SOLDTO_CODE
                     , FN_GET_SSP_SITE_INFO(R.DIVISION_ID, TS.SCM_SITE_ID, 'SHIPTO_CODE')              AS TO_SITE_SHIPTO_CODE
                     , FN_GET_SSP_SITE_INFO_EXCEPTION(R.DIVISION_ID, FS.SCM_SITE_ID, TS.SCM_SITE_ID, 'COMPANY_ID') AS TO_SITE_COMPANY_ID /* [E20250821-001308]- TO_COMPANY_ID 를  FROM_SITE에 따라 다르게 적용되는 예외 */
                     , 'N'                                   AS CONFIRM_TYPE  /* 신규확정 */
                     , FS.COUNTRY                            AS COUNTRY       /* FROM SITE의 COUNTRY */
                     , FS.COMPANY_ID                         AS COMPANY_ID
                     , TS.VMI_YN                             AS VMI_YN
                     , 'N'                                   AS ELECTRODE_YN
                     , ''                                    AS ELECTRODE_TYPE
                     , R.DIVISION_ID                         AS ORIGIN_FROM_DIVISION_ID
                     , R.DIVISION_ID                         AS ORIGIN_TO_DIVISION_ID
                     , CASE WHEN R.PLAN_QTY <= NVL(L.LOT_SIZE, R.PLAN_QTY) THEN R.PLAN_QTY
                            ELSE
                                CASE WHEN R.PLAN_QTY / (NVL(L.LOT_SIZE, R.PLAN_QTY) * C.SEQ) >= 1 THEN NVL(L.LOT_SIZE, R.PLAN_QTY)
                                     ELSE MOD(R.PLAN_QTY, (NVL(L.LOT_SIZE, R.PLAN_QTY) * (C.SEQ - 1)))
                                END
                       END                                   AS BEFORE_QTY
                     , NULL                                  AS REMARKS3
                     , R.CREATED_BY                          AS REQUESTOR
                     , 'N'                                   AS CHECK_NEED_YN
                     , '-'                                   AS ATTRIBUTE10
                     , '-'                                   AS REQUEST_ID
                     , R.ORG_PLANT_SITE_ID                   AS ORG_PLANT_SITE_ID
                     , R.DOM_EXP                             AS DOM_EXP
                     , R.INCOTERMS                           AS DM_INCOTERMS
                  FROM (SELECT /* 원본 @TAB : MKT FCST BNPIn 대상, 출하지 빈값이면 KR012031P 매핑 사이트, 우선순위 1위 BOD */
                               IA.DIVISION_ID
                             , IA.PROJECT_CODE
                             , IA.SCM_SITE_ID
                             , IA.ITEM_ID
                             , IA.DOM_EXP
                             , IA.FCST_TYPE
                             , IA.INCOTERMS
                             , IA.MEASURE
                             , CASE WHEN TRIM(IA.PLANT_SITE_ID) IS NULL OR IA.PLANT_SITE_ID IN ('-', '/') THEN V_KR012031 /* 'KR012031-P' */
                                    ELSE IA.PLANT_SITE_ID
                               END                           AS PLANT_SITE_ID
                             , IA.YYYYMMDD
                             , IA.QTY                        AS PLAN_QTY
                             , (SELECT SA.BOD_ID
                                  FROM SCP_MST_BOD_V SA
                                 WHERE SA.DIVISION_ID  = IA.DIVISION_ID
                                   AND SA.FROM_SITE    = CASE WHEN TRIM(IA.PLANT_SITE_ID) IS NULL OR IA.PLANT_SITE_ID IN ('-', '/') THEN V_KR012031 /* 'KR012031-P' */
                                                              ELSE IA.PLANT_SITE_ID
                                                         END
                                   AND SA.TO_SITE      = IA.SCM_SITE_ID
                                   AND SA.INCOTERMS    = IA.INCOTERMS
                                   AND SA.BOD_VALID_YN = 'Y'
                                 ORDER BY SA.PRIORITY ASC NULLS FIRST
                                 FETCH FIRST 1 ROWS ONLY)    AS BOD_ID
                             , IA.CREATED_BY
                             , IA.PLANT_SITE_ID              AS ORG_PLANT_SITE_ID
                          FROM DM_PLN_MKT_FCST IA
                         WHERE IA.QTY         >= 1
                           AND IA.ATTRIBUTE9  IS NULL
                           AND IA.MEASURE     = 'BNPIn'
                           AND IA.YYYYMMDD    >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                           AND IA.DIVISION_ID = V_DIVISION_ID) R
                     , SCP_MST_BOD_N_V           B
                     , SCM_MST_SITE              FS
                     , SCM_MST_SITE              TS
                     , SCP_MST_SHIPMENT_LOT_SIZE L
                     , SSP_MST_PARTIAL_SEQ       C   /* LOT SIZE별 행 생성을 위한 기초테이블 */
                 WHERE B.DIVISION_ID         = R.DIVISION_ID
                   AND B.BOD_ID              = R.BOD_ID
                   AND FS.DIVISION_ID        = R.DIVISION_ID
                   AND FS.SCM_SITE_ID        = R.PLANT_SITE_ID
                   AND TS.DIVISION_ID(+)     = R.DIVISION_ID
                   AND TS.SCM_SITE_ID(+)     = R.SCM_SITE_ID
                   AND L.DIVISION_ID(+)      = R.DIVISION_ID
                   AND L.FROM_SITE(+)        = R.PLANT_SITE_ID
                   AND L.TO_SITE(+)          = R.SCM_SITE_ID
                   AND L.ITEM_ID(+)          = R.ITEM_ID
                   AND L.TRANSPORT_MODE(+)   = B.TRANSPORT_MODE
                   AND C.SEQ                 <= CEIL(R.PLAN_QTY / NVL(L.LOT_SIZE, R.PLAN_QTY))
                   AND FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, R.PLANT_SITE_ID) > 0
                   AND R.YYYYMMDD            < TO_CHAR(SYSDATE + FN_GET_SSP_ANL_SHIP_FROZEN(R.DIVISION_ID, R.PLANT_SITE_ID), 'YYYYMMDD')
                   AND FS.VALID_YN           = 'Y'
                   AND TS.VALID_YN(+)        = 'Y'
                   AND L.VALID_YN(+)         = 'Y'
                   AND L.SPLIT_YN(+)         = 'Y'   /* 분할대상인것만 분할(2018.12.18) */
                   AND R.PLAN_QTY            >= 1
                   AND R.BOD_ID              IS NOT NULL
                   AND R.YYYYMMDD            >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                   AND R.DIVISION_ID         = V_DIVISION_ID) XA
         WHERE 1 = 1;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 2. SHIP_CONFIRM 입력 : 출하확정 SSP_ANL_SHIP_CONFIRM */
        /* 신규 건만 생성 */
        /* ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO SSP_ANL_SHIP_CONFIRM (
               CONFIRM_ID
             , CHANGE_TYPE
             , SHIPMENT_STATUS
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , YYYYMMDD
             , PLANNED_QTY
             , QTY
             , BOD_ID
             , ROUTE_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , INCOTERMS
             , TRANSPORT_MODE
             , D_COUNTRY
             , D_PORT_CODE
             , A_COUNTRY
             , A_PORT_CODE
             , CUSTOMER_LT
             , TO_COUNTRY
             , TO_CITY
             , FROM_SITE_TYPE
             , FROM_SITE_PLANT_ID
             , FROM_SITE_VENDOR_ID
             , FROM_SITE_SOLDTO_CODE
             , FROM_SITE_SHIPTO_CODE
             , FROM_SITE_COMPANY_ID
             , TO_SITE_TYPE
             , TO_SITE_PLANT_ID
             , TO_SITE_VENDOR_ID
             , TO_SITE_SOLDTO_CODE
             , TO_SITE_SHIPTO_CODE
             , TO_SITE_COMPANY_ID
             , CHANGE_REQ_NO
             , ERP_SO_NO
             , ERP_SO_ITEM_NO
             , ERP_DO_NO
             , ERP_STATUS
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , BEFORE_QTY
             , REMARKS3        /* Customer Requirement */
             , CHECK_NEED_YN
             , REQUESTOR
             , ATTRIBUTE9      /* CONFIRM_TYPE (N : CELL, Z : PACK) */
             , ATTRIBUTE10     /* REQ_DET_ID */
               )
        SELECT CONFIRM_ID
             , 'C'                    /* 확정:C , 계획 : P   -- CHANGE_TYPE */
             , SHIPMENT_STATUS
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , YYYYMMDD
             , PLANNED_QTY
             , QTY
             , BOD_ID
             , ROUTE_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , INCOTERMS
             , TRANSPORT_MODE
             , D_COUNTRY
             , D_PORT_CODE
             , A_COUNTRY
             , A_PORT_CODE
             , CUSTOMER_LT
             , TO_COUNTRY
             , TO_CITY
             , FROM_SITE_TYPE
             , FROM_SITE_PLANT_ID
             , FROM_SITE_VENDOR_ID
             , FROM_SITE_SOLDTO_CODE
             , FROM_SITE_SHIPTO_CODE
             , FROM_SITE_COMPANY_ID
             , TO_SITE_TYPE
             , TO_SITE_PLANT_ID
             , TO_SITE_VENDOR_ID
             , TO_SITE_SOLDTO_CODE
             , TO_SITE_SHIPTO_CODE
             , TO_SITE_COMPANY_ID
             , NULL                   /* CHANGE_REQ_NO */
             , NULL                   /* ERP_SO_NO */
             , NULL                   /* ERP_SO_ITEM_NO */
             , NULL                   /* ERP_DO_NO */
             , NULL                   /* ERP_STATUS */
             , V_BATCH_USER           /* CREATED_BY */
             , V_TIME_FOR_SYSTEM      /* CREATION_DATE */
             , V_BATCH_USER           /* LAST_UPDATED_BY */
             , V_TIME_FOR_SYSTEM      /* LAST_UPDATE_DATE */
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , BEFORE_QTY
             , REMARKS3               /* Customer Requirement */
             , CHECK_NEED_YN
             , REQUESTOR
             , CONFIRM_TYPE           /* ATTRIBUTE9 */
             , ATTRIBUTE10            /* REQ_DET_ID */
          FROM GT_SSP_ANL_ESS_CONFIRM
         WHERE 1 = 1
           AND (BIZ_TYPE IS NULL OR BIZ_TYPE <> 'E')
           AND CONFIRM_TYPE = 'N'
           AND DIVISION_ID  = V_DIVISION_ID;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 4. SHIP_CONFIRM HISTORY 입력 : 출하확정 SSP_ANL_SHIP_CONFIRM_H */
        /* 신규 건만 생성 */
        /* ----------------------------------------------------------------------------------------------------------- */
        INSERT INTO SSP_ANL_SHIP_CONFIRM_H (
               HISTORY_SEQ
             , CONFIRM_ID
             , CHANGE_TYPE
             , SHIPMENT_STATUS
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , YYYYMMDD
             , PLANNED_QTY
             , QTY
             , BOD_ID
             , ROUTE_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , INCOTERMS
             , TRANSPORT_MODE
             , D_COUNTRY
             , D_PORT_CODE
             , A_COUNTRY
             , A_PORT_CODE
             , CUSTOMER_LT
             , TO_COUNTRY
             , TO_CITY
             , FROM_SITE_TYPE
             , FROM_SITE_PLANT_ID
             , FROM_SITE_VENDOR_ID
             , FROM_SITE_SOLDTO_CODE
             , FROM_SITE_SHIPTO_CODE
             , FROM_SITE_COMPANY_ID
             , TO_SITE_TYPE
             , TO_SITE_PLANT_ID
             , TO_SITE_VENDOR_ID
             , TO_SITE_SOLDTO_CODE
             , TO_SITE_SHIPTO_CODE
             , TO_SITE_COMPANY_ID
             , CHANGE_REQ_NO
             , ERP_SO_NO
             , ERP_SO_ITEM_NO
             , ERP_DO_NO
             , ERP_STATUS
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE
             , HISTORY_CREATION_DATE
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , BEFORE_QTY
             , REMARKS3        /* Customer Requirement */
             , REQUESTOR
             , CHECK_NEED_YN
             , ATTRIBUTE9      /* CONFIRM_TYPE (N : CELL, Z : PACK) */
             , ATTRIBUTE10     /* REQ_DET_ID */
               )
        SELECT SEQ1_SSP_ANL_SHIP_CONFIRM_H.NEXTVAL  /* HISTORY_SEQ */
             , CONFIRM_ID
             , 'C'                    /* CHANGE_TYPE */
             , SHIPMENT_STATUS
             , DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , ITEM_ID
             , FROM_SITE
             , TO_SITE
             , YYYYMMDD
             , PLANNED_QTY
             , QTY
             , BOD_ID
             , ROUTE_ID
             , BIZ_TYPE
             , PROJECT_CODE
             , FCST_TYPE
             , FCST_ETD_DATE
             , FCST_ETA_DATE
             , ETD_DATE
             , ETA_DATE
             , INCOTERMS
             , TRANSPORT_MODE
             , D_COUNTRY
             , D_PORT_CODE
             , A_COUNTRY
             , A_PORT_CODE
             , CUSTOMER_LT
             , TO_COUNTRY
             , TO_CITY
             , FROM_SITE_TYPE
             , FROM_SITE_PLANT_ID
             , FROM_SITE_VENDOR_ID
             , FROM_SITE_SOLDTO_CODE
             , FROM_SITE_SHIPTO_CODE
             , FROM_SITE_COMPANY_ID
             , TO_SITE_TYPE
             , TO_SITE_PLANT_ID
             , TO_SITE_VENDOR_ID
             , TO_SITE_SOLDTO_CODE
             , TO_SITE_SHIPTO_CODE
             , TO_SITE_COMPANY_ID
             , NULL                   /* CHANGE_REQ_NO */
             , NULL                   /* ERP_SO_NO */
             , NULL                   /* ERP_SO_ITEM_NO */
             , NULL                   /* ERP_DO_NO */
             , NULL                   /* ERP_STATUS */
             , V_BATCH_USER           /* CREATED_BY */
             , V_TIME_FOR_SYSTEM      /* CREATION_DATE */
             , V_BATCH_USER           /* LAST_UPDATED_BY */
             , V_TIME_FOR_SYSTEM      /* LAST_UPDATE_DATE */
             , V_TIME_FOR_SYSTEM      /* HISTORY_CREATION_DATE */
             , ELECTRODE_YN
             , ELECTRODE_TYPE
             , ORIGIN_FROM_DIVISION_ID
             , ORIGIN_TO_DIVISION_ID
             , BEFORE_QTY
             , REMARKS3
             , REQUESTOR
             , CHECK_NEED_YN
             , CONFIRM_TYPE           /* ATTRIBUTE9 */
             , ATTRIBUTE10            /* REQ_DET_ID */
          FROM GT_SSP_ANL_ESS_CONFIRM
         WHERE 1 = 1
           AND (BIZ_TYPE IS NULL OR BIZ_TYPE <> 'E')
           AND CONFIRM_TYPE = 'N'
           AND DIVISION_ID  = V_DIVISION_ID;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 5. ERP 전송을 위한 I/F 데이터 생성 XIF_ERP_SHIP_PLAN_CONFIRM_S_SN -- SHIPMENT_STATUS : A: 확정 */
        /* 신규 건만 전송 */
        /* I/F는 법인별로 처리 분리하여 처리 */
        /* 원본 CURSOR CUR_ERP_S -> 커서 FOR 루프 (예외 시 자동 CLOSE, 원본 CATCH 의 CLOSE/DEALLOCATE 불필요) */
        /* ----------------------------------------------------------------------------------------------------------- */
        FOR CUR_ERP_S IN (SELECT C.COMPANY_ID
                               , MAX(C.YYYYMMDD) AS YYYYMMDD
                            FROM GT_SSP_ANL_ESS_CONFIRM C
                           WHERE 1 = 1
                             AND C.CONFIRM_TYPE = 'N'  /* 신규건만 전송 */
                           GROUP BY C.COMPANY_ID)
        LOOP
            V_COMPANY_ID := CUR_ERP_S.COMPANY_ID;
            V_YYYYMMDD   := CUR_ERP_S.YYYYMMDD;

            /* IFSEQNO 생성 */
            /* SELECT @v_infseqno = CONVERT(CHAR(8),GETDATE(),112) + RIGHT( '00000'+ CONVERT(VARCHAR,ISNULL(MAX(RIGHT(IFSEQNO,6)),0)+1 ) ,6) */
            /*   FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN */
            /*  WHERE IFSEQNO LIKE CONVERT(CHAR(8),GETDATE(),112) +'%' ; */
            V_INFSEQNO := TO_CHAR(SYSDATE, 'YYYYMMDD') || SUBSTR('000000' || TO_CHAR(SEQ1_XIF_ERP_IFSEQNO.NEXTVAL), -6);

            INSERT INTO XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (
                   IFSEQNO
                 , CONFIRM_ID
                 , SHIPMENT_STATUS
                 , LAST_CONFIRM_DATE
                 , VERSION_TYPE
                 , SALES_COMPANY_ID
                 , DIVISION_ID
                 , ITEM_ID
                 , FROM_SITE
                 , TO_SITE
                 , YYYYMMDD
                 , QTY
                 , BOD_ID
                 , ROUTE_ID
                 , OPERATION_GROUP
                 , BIZ_TYPE
                 , PROJECT_CODE
                 , FCST_TYPE
                 , FCST_ETD_DATE
                 , FCST_ETA_DATE
                 , ETD_DATE
                 , ETA_DATE
                 , INCOTERMS
                 , INCOTERMS2
                 , TRANSPORT_MODE
                 , D_COUNTRY
                 , D_PORT_CODE
                 , A_COUNTRY
                 , A_PORT_CODE
                 , CUSTOMER_LT
                 , TO_COUNTRY
                 , TO_CITY
                 , FROM_SITE_TYPE
                 , FROM_SITE_PLANT_ID
                 , FROM_SITE_VENDOR_ID
                 , FROM_SITE_SOLDTO_CODE
                 , FROM_SITE_SHIPTO_CODE
                 , FROM_SITE_COMPANY_ID
                 , TO_SITE_TYPE
                 , TO_SITE_PLANT_ID
                 , TO_SITE_VENDOR_ID
                 , TO_SITE_SOLDTO_CODE
                 , TO_SITE_SHIPTO_CODE
                 , TO_SITE_COMPANY_ID
                 , BUILDING
                 , REMARK
                 , CUSTOMER_REQ
                 , CHANGE_CODE
                 , CHANGE_CODE_NAME
                 , REQUESTOR
                 , TRANSFER_FLAG
                 , TRANSFER_DATE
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
                 , ATTRIBUTE10
                 , ERP_ATTR4      /* ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23) */
                   )
            SELECT V_INFSEQNO                                      AS IFSEQNO
                 , A.CONFIRM_ID
                 , 'A'                                             /* I_PLGB  A: 확정 */
                 , V_YYYYMMDD                                      AS LAST_CONFIRM_DATE /* I_DATE  확정구간 마지막 일자 */
                 , 'B'                                             /* VERSION_TYPE  -- B:NEW/A:OLD */
                 , NVL(X1.NEW_VALUE1, A.SALES_COMPANY_ID)          AS SALES_COMPANY_ID
                 , A.DIVISION_ID
                 , A.ITEM_ID
                 , NVL(X2.NEW_VALUE1, A.FROM_SITE)                 AS FROM_SITE
                 , NVL(X3.NEW_VALUE1, A.TO_SITE)                   AS TO_SITE
                 , A.YYYYMMDD
                 , A.QTY
                 , A.BOD_ID
                 , A.ROUTE_ID
                 , A.BIZ_TYPE                                      /* OPERATION_GROUP */
                 , A.BIZ_TYPE
                 , A.PROJECT_CODE
                 , A.FCST_TYPE
                 , A.FCST_ETD_DATE
                 , A.FCST_ETA_DATE
                 , A.ETD_DATE
                 , A.ETA_DATE
                 , FN_GET_SSP_NERP_INCOTERMS('I', A.INCOTERMS)     AS INCOTERMS
                 , NULL                                            AS INCOTERMS2
                 , A.TRANSPORT_MODE
                 , A.D_COUNTRY
                 , A.D_PORT_CODE
                 , A.A_COUNTRY
                 , A.A_PORT_CODE
                 , A.CUSTOMER_LT
                 , A.TO_COUNTRY
                 , A.TO_CITY
                 , A.FROM_SITE_TYPE
                 , NVL(X4.NEW_VALUE1, A.FROM_SITE_PLANT_ID)        AS FROM_SITE_PLANT_ID
                 , NVL(X5.NEW_VALUE1, A.FROM_SITE_VENDOR_ID)       AS FROM_SITE_VENDOR_ID
                 , NVL(X6.NEW_VALUE1, A.FROM_SITE_SOLDTO_CODE)     AS FROM_SITE_SOLDTO_CODE
                 , NVL(X7.NEW_VALUE1, A.FROM_SITE_SHIPTO_CODE)     AS FROM_SITE_SHIPTO_CODE
                 , NVL(X8.NEW_VALUE1, A.FROM_SITE_COMPANY_ID)      AS FROM_SITE_COMPANY_ID
                 , A.TO_SITE_TYPE
                 , NVL(X9.NEW_VALUE1, A.TO_SITE_PLANT_ID)          AS TO_SITE_PLANT_ID
                 , NVL(X10.NEW_VALUE1, A.TO_SITE_VENDOR_ID)        AS TO_SITE_VENDOR_ID
                 , NVL(X11.NEW_VALUE1, A.TO_SITE_SOLDTO_CODE)      AS TO_SITE_SOLDTO_CODE
                 , NVL(X12.NEW_VALUE1, A.TO_SITE_SHIPTO_CODE)      AS TO_SITE_SHIPTO_CODE
                 , NVL(X13.NEW_VALUE1, A.TO_SITE_COMPANY_ID)       AS TO_SITE_COMPANY_ID
                 , NULL                                            /* BUILDING */
                 , NULL                                            /* REMARK */
                 , A.CUSTOMER_REQ                                  /* CUSTOMER_REQ */
                 , NULL                                            /* CHANGE_CODE */
                 , NULL                                            /* CHANGE_CODE_NAME */
                 , A.REQUESTOR
                 , 'N'                                             /* TRANSFER_FLAG */
                 , V_TIME_FOR_SYSTEM                               /* TRANSFER_DATE */
                 , V_BATCH_USER                                    /* CREATED_BY */
                 , V_TIME_FOR_SYSTEM                               /* CREATION_DATE */
                 , V_BATCH_USER                                    /* LAST_UPDATED_BY */
                 , V_TIME_FOR_SYSTEM                               /* LAST_UPDATE_DATE */
                 , NULL                                            /* ATTRIBUTE1 */
                 , NULL                                            /* ATTRIBUTE2 */
                 , NULL                                            /* ATTRIBUTE3 */
                 , NULL                                            /* ATTRIBUTE4 */
                 , NULL                                            /* ATTRIBUTE5 */
                 , NULL                                            /* ATTRIBUTE6 */
                 , NULL                                            /* ATTRIBUTE7 */
                 , NULL                                            /* ATTRIBUTE8 */
                 , NULL                                            /* ATTRIBUTE9 */
                 , A.ELECTRODE_YN                                  /* ATTRIBUTE10 */
                 , A.TO_SITE_PLANT_ID                              AS ERP_ATTR4 /* ERP_ATTR4-- NERP에서 원본 정보 참고용 (2025-04-23) */
              FROM (SELECT IA.CONFIRM_ID
                         , CASE WHEN TRIM(IB.ATTRIBUTE2) IS NULL THEN NULL
                                ELSE IB.ATTRIBUTE2
                           END                                     AS SALES_COMPANY_ID
                         , CASE WHEN IA.DIVISION_ID = 'EE' THEN IA.ORIGIN_FROM_DIVISION_ID
                                ELSE IA.DIVISION_ID
                           END                                     AS DIVISION_ID
                         , IA.ITEM_ID
                         , IA.FROM_SITE
                         , IA.TO_SITE
                         , IA.YYYYMMDD
                         , IA.QTY
                         , IA.BOD_ID
                         , IA.ROUTE_ID
                           /* ,A.BIZ_TYPE	-- OPERATION_GROUP */
                         , IA.BIZ_TYPE
                         , CASE WHEN TRIM(IA.PROJECT_CODE) IS NULL OR IA.PROJECT_CODE IN ('-', '/') THEN 'TBD'
                                ELSE IA.PROJECT_CODE
                           END                                     AS PROJECT_CODE
                         , IA.FCST_TYPE
                         , IA.FCST_ETD_DATE
                         , IA.FCST_ETA_DATE
                         , IA.ETD_DATE
                         , IA.ETA_DATE
                         , IA.INCOTERMS
                         , IA.TRANSPORT_MODE
                         , IA.D_COUNTRY
                         , IA.D_PORT_CODE
                         , IA.A_COUNTRY
                         , IA.A_PORT_CODE
                         , IA.CUSTOMER_LT
                         , IA.TO_COUNTRY
                         , IA.TO_CITY
                         , IA.FROM_SITE_TYPE
                         , IA.FROM_SITE_PLANT_ID
                         , IA.FROM_SITE_VENDOR_ID
                         , IA.FROM_SITE_SOLDTO_CODE
                         , IA.FROM_SITE_SHIPTO_CODE
                         , IA.FROM_SITE_COMPANY_ID
                         , IA.TO_SITE_TYPE
                         , IA.TO_SITE_PLANT_ID
                         , IA.TO_SITE_VENDOR_ID
                         , IA.TO_SITE_SOLDTO_CODE
                         , IA.TO_SITE_SHIPTO_CODE
                         , IA.TO_SITE_COMPANY_ID
                         , IA.REMARKS3                             AS CUSTOMER_REQ
                         , IA.REQUESTOR
                         , IA.ELECTRODE_YN                         /* ATTRIBUTE10 */
                      FROM GT_SSP_ANL_ESS_CONFIRM       IA
                         , SCM_ADM_LOOKUP_MASTER_DETAIL IB
                     WHERE IB.SEGMENT1(+)    = IA.FROM_SITE_COMPANY_ID
                       AND IB.SEGMENT3(+)    = IA.FROM_SITE
                       AND IB.SEGMENT4(+)    = IA.TO_SITE_COMPANY_ID
                       AND IB.SEGMENT5(+)    = IA.TO_SITE
                       AND IB.LOOKUP_TYPE(+) = 'CELL_SHIP_FROM_TO'
                       AND IB.VALID_YN(+)    = 'Y'
                       AND (IA.BIZ_TYPE IS NULL OR IA.BIZ_TYPE <> 'E')
                       AND IA.CONFIRM_TYPE   = 'N'   /* 신규 확정건인 경우 */
                       AND IA.QTY            >= 1    /* 0은IF 제외 */
                       AND IA.DIVISION_ID    = V_DIVISION_ID
                       AND IA.COMPANY_ID     = V_COMPANY_ID) A
                 , NERP_CONV_MASTER X1
                 , NERP_CONV_MASTER X2
                 , NERP_CONV_MASTER X3
                 , NERP_CONV_MASTER X4
                 , NERP_CONV_MASTER X5
                 , NERP_CONV_MASTER X6
                 , NERP_CONV_MASTER X7
                 , NERP_CONV_MASTER X8
                 , NERP_CONV_MASTER X9
                 , NERP_CONV_MASTER X10
                 , NERP_CONV_MASTER X11
                 , NERP_CONV_MASTER X12
                 , NERP_CONV_MASTER X13
             WHERE X1.OLD_VALUE1(+)  = A.SALES_COMPANY_ID
               AND X2.OLD_VALUE1(+)  = A.FROM_SITE
               AND X3.OLD_VALUE1(+)  = A.TO_SITE
               AND X4.OLD_VALUE1(+)  = A.FROM_SITE_PLANT_ID
               AND X5.OLD_VALUE1(+)  = A.FROM_SITE_VENDOR_ID
               AND X6.OLD_VALUE1(+)  = A.FROM_SITE_SOLDTO_CODE
               AND X7.OLD_VALUE1(+)  = A.FROM_SITE_SHIPTO_CODE
               AND X8.OLD_VALUE1(+)  = A.FROM_SITE_COMPANY_ID
               AND X9.OLD_VALUE1(+)  = A.TO_SITE_PLANT_ID
               AND X10.OLD_VALUE1(+) = A.TO_SITE_VENDOR_ID
               AND X11.OLD_VALUE1(+) = A.TO_SITE_SOLDTO_CODE
               AND X12.OLD_VALUE1(+) = A.TO_SITE_SHIPTO_CODE
               AND X13.OLD_VALUE1(+) = A.TO_SITE_COMPANY_ID
               AND X1.CODETYPE(+)    = 'COMPANY_ID'
               AND X2.CODETYPE(+)    = 'SCP_SITE_ID'
               AND X3.CODETYPE(+)    = 'SCP_SITE_ID'
               AND X4.CODETYPE(+)    = 'PLANT_ID'
               AND X5.CODETYPE(+)    = 'VENDOR_ID'
               AND X6.CODETYPE(+)    = 'END_CUSTOMER_ID'
               AND X7.CODETYPE(+)    = 'END_CUSTOMER_ID'
               AND X8.CODETYPE(+)    = 'COMPANY_ID'
               AND X9.CODETYPE(+)    = 'PLANT_ID'
               AND X10.CODETYPE(+)   = 'VENDOR_ID'
               AND X11.CODETYPE(+)   = 'END_CUSTOMER_ID'
               AND X12.CODETYPE(+)   = 'END_CUSTOMER_ID'
               AND X13.CODETYPE(+)   = 'COMPANY_ID';

        END LOOP;

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 원천 MKT FCST 에 CONFIRM_ID 기록 (원본 UPDATE R ... FROM DM_PLN_MKT_FCST R JOIN #tmp C)              */
        /* LOT 분할로 같은 키에 C 가 여러 행이면 MSSQL 은 임의 1행, Oracle 은 MAX(CONFIRM_ID)                     */
        /* 원본은 #tmp 전체(사업부·CONFIRM_TYPE·BIZ_TYPE 조건 없음) 와 조인 -> 그대로 유지                         */
        /* ----------------------------------------------------------------------------------------------------------- */
        UPDATE DM_PLN_MKT_FCST R
           SET R.ATTRIBUTE9 = (SELECT MAX(C.CONFIRM_ID)
                                 FROM GT_SSP_ANL_ESS_CONFIRM C
                                WHERE C.DIVISION_ID       = R.DIVISION_ID
                                  AND C.PROJECT_CODE      = R.PROJECT_CODE
                                  AND C.TO_SITE           = R.SCM_SITE_ID
                                  AND C.ITEM_ID           = R.ITEM_ID
                                  AND C.DOM_EXP           = R.DOM_EXP
                                  AND C.FCST_TYPE         = R.FCST_TYPE
                                  AND C.DM_INCOTERMS      = R.INCOTERMS
                                  AND C.ORG_PLANT_SITE_ID = R.PLANT_SITE_ID
                                  AND C.YYYYMMDD          = R.YYYYMMDD)
         WHERE EXISTS (SELECT 1
                         FROM GT_SSP_ANL_ESS_CONFIRM C
                        WHERE C.DIVISION_ID       = R.DIVISION_ID
                          AND C.PROJECT_CODE      = R.PROJECT_CODE
                          AND C.TO_SITE           = R.SCM_SITE_ID
                          AND C.ITEM_ID           = R.ITEM_ID
                          AND C.DOM_EXP           = R.DOM_EXP
                          AND C.FCST_TYPE         = R.FCST_TYPE
                          AND C.DM_INCOTERMS      = R.INCOTERMS
                          AND C.ORG_PLANT_SITE_ID = R.PLANT_SITE_ID
                          AND C.YYYYMMDD          = R.YYYYMMDD)
           AND R.MEASURE = 'BNPIn';

        /* ----------------------------------------------------------------------------------------------------------- */
        /* 7. SHIP_CONFIRM_ROUTE 입력 : 출하확정계획물류경로기본 SSP_ANL_SHIP_CONFIRM_ROUTE */
        /* 원본 @TAB_CONFIRM_ROUTE(IDENTITY TID) -> GT_CONFIRM_ROUTE (TID = ROWNUM) */
        /* ----------------------------------------------------------------------------------------------------------- */
        DELETE FROM GT_CONFIRM_ROUTE;

        INSERT INTO GT_CONFIRM_ROUTE (
               TID
             , CONFIRM_ID
             , ROUTE_ID
               )
        SELECT ROWNUM
             , CONFIRM_ID
             , ROUTE_ID
          FROM GT_SSP_ANL_ESS_CONFIRM
         WHERE 1 = 1
           AND (BIZ_TYPE IS NULL OR BIZ_TYPE <> 'E')
           AND CONFIRM_TYPE = 'N'
           AND DIVISION_ID  = V_DIVISION_ID;

        SELECT 1
             , COUNT(*)
          INTO V_INX
             , V_MAX_NUM
          FROM GT_CONFIRM_ROUTE;

        WHILE V_INX <= V_MAX_NUM LOOP

            SELECT CONFIRM_ID
                 , ROUTE_ID
              INTO LV_CONFIRM_ID
                 , LV_ROUTE_ID
              FROM GT_CONFIRM_ROUTE
             WHERE TID = V_INX;

            PR_SSP_ANL_SHIP_CONFIRM_ROUTE(LV_CONFIRM_ID, LV_ROUTE_ID);

            V_INX := V_INX + 1;
        END LOOP;

        /* --------------------------------------------------------- */
        /* 실행 Logic END -- */
        /* --------------------------------------------------------- */
        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;

            /* ----------------------------------------------------------- */
            /* -- SMS 전송 : Daily Confirm END (46) */
            /* ----------------------------------------------------------- */
            /* SET @v_sms_desc = @v_division_id + ':Merchandise:SSP'; */
            /* EXEC SCM_ADM_SMS_SEND_BATCH 46, @v_sms_desc; */
        END IF;

        /* ----------------------------------------------------------- */
        /* -- 메일 전송 : Daily Confirm END (46) */
        /* ----------------------------------------------------------- */
        /* V_CHECK_CNT 는 0. 단계에서 원본 @TAB 기준으로 미리 셈 */
        IF V_CHECK_CNT > 0 AND TO_CHAR(SYSDATE, 'HH24') = '09' THEN
            PR_SSP_MAIL_SEND_BOD_REGISTRATION(75);
        END IF;

        /* TXN LOG */
        V_LOG_TYPE    := 'TXN';    /* ▶ 로그타입 */
        N_LOG_COUNT   := 1;        /* 원본 @@ROWCOUNT (직전 SELECT @check_cnt = 1행) */
        V_LOG_MESSAGE := 'INSERT INTO ' || V_TABLE_ID;
        V_DESCRIPTION := 'Process Complete...division_id:' || V_DIVISION_ID || '-' || TO_CHAR(D_EVENT_DATE, 'YYYYMMDD');
        D_EVENT_DATE  := SYSDATE;
        PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME => V_PROGRAM_NAME
                           , P_LOG_TYPE     => V_LOG_TYPE
                           , P_LOG_COUNT    => N_LOG_COUNT
                           , P_LOG_MESSAGE  => V_LOG_MESSAGE
                           , P_DESCRIPTION  => V_DESCRIPTION
                           , P_EVENT_DATE   => D_EVENT_DATE
                           , P_USER_ID      => V_BATCH_USER);

    EXCEPTION
        WHEN OTHERS THEN
            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                ROLLBACK;
            END IF;

            /* ERROR LOG */
            V_LOG_TYPE    := 'ERROR';
            V_LOG_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
            V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || '- division_id :' || V_DIVISION_ID || '-' || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);
            D_EVENT_DATE  := SYSDATE;
            PR_SCP_SYS_LOG_BATCH(P_PROGRAM_NAME    => V_PROGRAM_NAME
                               , P_LOG_TYPE        => V_LOG_TYPE
                               , P_LOG_COUNT       => N_LOG_COUNT
                               , P_LOG_MESSAGE     => V_LOG_MESSAGE
                               , P_DESCRIPTION     => V_DESCRIPTION
                               , P_EVENT_DATE      => D_EVENT_DATE
                               , P_USER_ID         => V_BATCH_USER
                               , P_IN_PARA_DATA    => 'P_DIVISION_ID=' || P_DIVISION_ID
                               , P_SQL_ERR_CODE    => TO_CHAR(SQLCODE)
                               , P_SQL_ERR_MSG     => SUBSTR(SQLERRM, 1, 1000)
                               , P_SQL_BACKTRACE   => SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 1000));

            /* --------------------------------------------------------- */
            /* SMS 전송 : Daily Confirm ERROR (45) */
            /* --------------------------------------------------------- */
            V_SMS_DESC := V_DIVISION_ID || ':Merchandise:SSP';
            SCM_ADM_SMS_SEND_BATCH(45, V_SMS_DESC);
            /* --------------------------------------------------------- */

            RETURN; /* 원본 return -1 (예외를 올리지 않고 종료) */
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
                       , P_LOG_TYPE     => V_LOG_TYPE
                       , P_LOG_COUNT    => N_LOG_COUNT
                       , P_LOG_MESSAGE  => V_LOG_MESSAGE
                       , P_DESCRIPTION  => V_DESCRIPTION
                       , P_EVENT_DATE   => D_EVENT_DATE
                       , P_USER_ID      => V_BATCH_USER);

    RETURN; /* 원본 return 1 */

END PR_SSP_ANL_ESS_SHIP_CONFIRM;