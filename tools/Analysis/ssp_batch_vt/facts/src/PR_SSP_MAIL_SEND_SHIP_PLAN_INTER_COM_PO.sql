PROCEDURE         PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO

/*
 * Program ID   : PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO
 * Description  : SSP MAIL 발송 (PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO)
                  JOB.SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO에서 호출 10분단위 호출 후 법인별 시업시간 기준 수행
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2020/07/13	juhlee			[PJ20199555]  공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
								 1. 발송 조건 :
								   - PO 미생성 된 Confirm된 Plan
								   - 현재일 ~ 현재일+3 (4일)
								   - 법인간거래 : TO_SITE가 PLANT (PACKER ,Warranty 포함)
								 2. 발송 주기
								   - Daily  법인별(TO SITE 기준) 시업시간 + 6시간 에 발송
								 3. 발송 대상(수신자)
								   - 전극 : Shipment Requestor PIC에 등록된 user
								   - 이외 : Look up 정보에 등록된 대상자 ( lookup명 :SHIP_PLAN_INTER_COM_MAIL_SEND )
											TO-SITE : ALL 설정 시 전극포함한 전체 수신
 * 2020/10/05	KIMYONGHO			'SHIP_PLAN_INTER_COM_MAIL_SEND' LOOKUP - FROM_SITE 추가
 * 2026.07.06	ZIONEX			[PJ202650304] NextSCM Migration
 *
 *  - 임시테이블 #TblSSPShip_Request_Mail -> GTT GT_SSP_SHIP_REQUEST_MAIL(ON COMMIT PRESERVE ROWS, 진입부 DELETE)
 *               (@profile_name 운영/개발 분기는 Oracle 무대응 -> 발송부 주석으로 원문 보존)
 */
AS


    /* [2026-07-23 결정] V_COMPANY_ID: LISTAGG 결과 저장 대상. 매칭 법인 다수 시 30자 초과 -> 전체배치 ORA-06502 방지 위해 4000 으로 확장(원본 NVARCHAR(30)) */
    V_COMPANY_ID              VARCHAR2(4000 CHAR) := '';

    V_MAIL_TITLE              VARCHAR2(100 CHAR);
    V_HEAD_CONT               VARCHAR2(32767 CHAR);
    V_BODY_CONT               VARCHAR2(32767 CHAR);
    V_BODY_TEXT               VARCHAR2(32767 CHAR);
    V_TO_MAIL                 VARCHAR2(32767 CHAR);
    V_TO_MAIL_BACK            VARCHAR2(32767 CHAR);

    V_TABLE_BODY              CLOB;
    V_MONTH_NAME              VARCHAR2(10 CHAR);

    V_MAIL_RECEIVER           VARCHAR2(600 CHAR);
    V_DIVISION_ID             VARCHAR2(30 CHAR);
    V_PO_NO                   VARCHAR2(50 CHAR);
    V_STATUS                  VARCHAR2(30 CHAR);
    V_ITEM_ID                 VARCHAR2(50 CHAR);
    V_NICK_NAME               VARCHAR2(100 CHAR);
    V_FROM_SITE               VARCHAR2(30 CHAR);
    V_FROM_SITE_DESCRIPTION   VARCHAR2(1000 CHAR);
    V_TO_SITE                 VARCHAR2(30 CHAR);
    V_TO_SITE_DESCRIPTION     VARCHAR2(1000 CHAR);
    V_SHIPMENT_QTY            VARCHAR2(32767 CHAR);
    V_YYYYMMDD                VARCHAR2(10 CHAR);
    V_TRANSPORT_MODE          VARCHAR2(50 CHAR);
    V_INCOTERMS               VARCHAR2(10 CHAR);
    V_LT_DAY                  VARCHAR2(10 CHAR);
    V_ETD_DATE                VARCHAR2(10 CHAR);
    V_EXP_SHIP_DATE           VARCHAR2(10 CHAR);
    V_ETA_DATE                VARCHAR2(10 CHAR);
    V_MODEL_PIC               VARCHAR2(302 CHAR);
    V_CONFIRM_ID              VARCHAR2(30 CHAR);

    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME            VARCHAR2(150 CHAR) := 'PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO';
    V_LOG_TYPE                VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT               INTEGER := 0;
    V_LOG_MESSAGE             VARCHAR2(1000 CHAR);
    V_DESCRIPTION             VARCHAR2(500 CHAR);
    D_EVENT_DATE              DATE;

    /* 계산용 변수 */
    V_RECEIVER_CNT            NUMBER := 0;	/* 총 수신자 명 */
    V_MAIL_DATA_CNT           NUMBER := 0;	/* 메일 Data 총 건수 */
    V_RECEIVER_LOOP_CNT       NUMBER := 0;	/* 수신자 비교 변수 */
    V_MAIL_DATA_LOOP_CNT      NUMBER := 0;	/* 메일 Data 비교 변수 */
    V_DATECHK                 NUMBER := 0;	/* 조정기간 Data 체크 건수 (원본 死변수 보존) */
    V_MAIL_CNT_CHK            NUMBER := 0;	/* 메일 View에 Data 있는지 체크 건수 (원본 死변수 보존) */
    V_MAILSENDCNT             NUMBER := 0;
    V_TMP_RECEIVER            VARCHAR2(32767 CHAR) := ''; /* 수신자 임시 변수 */


    V_SQLERRM                 VARCHAR2(4000 CHAR);
    V_ERROR_MESSAGE           VARCHAR2(1000 CHAR);   /* 원본 @v_error_message : 대입만 하고 사용처는 주석처리된 死변수 */

BEGIN


     /* 시업시간 추출 법인별 (TO_SITE 기준 법인) */
    /* 시업시간 + 6시간 후 메일 발송 */
    /* 10분위 수행시 07:0 까지 일치여부 확인 */
    /* SEGMENT2 = 법인별 시업시간 */
    /* FN_MULTY_TIME(SEGMENT3) 법인 현재 시간 */


    /* 원본 CONVERT(CHAR(8), SEGMENT2, 8) : 원천이 문자열이라 스타일 무시 = 선두 8자 -> 사용범위(1~4자)가 8자 이내이므로 SUBSTR 직접 사용 */
    SELECT LISTAGG(TT.COMPANY_ID, ',') WITHIN GROUP (ORDER BY TT.COMPANY_ID)
    INTO   V_COMPANY_ID
    FROM (
            SELECT SEGMENT4 AS COMPANY_ID
            FROM   SCM_ADM_LOOKUP_MASTER_DETAIL
            WHERE  LOOKUP_TYPE = 'BASIS_START_TIME_PLANT'
            AND    TO_CHAR(FN_MULTY_TIME(SEGMENT3), 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD')
            /* 시업시간 + 6시간 =  법인 현재시간 */

            AND    SUBSTR('00' || TO_CHAR(TO_NUMBER(SUBSTR(SEGMENT2, 1, 2)) + 6), -2) || SUBSTR(SEGMENT2, 3, 2)
                  =  SUBSTR(TO_CHAR(FN_MULTY_TIME(SEGMENT3), 'HH24:MI:SS'), 1, 4) /* 법인 현재시간 */
            GROUP BY SEGMENT4
        ) TT;


    /* V_COMPANY_ID := 'C100'; */

    /* 시업시간과 일치하지 않으면 미수행 */
    IF V_COMPANY_ID IS  NULL
    THEN
        RETURN  ;
    END IF;


    /* 임시Table 삭제------------------------------------------------- */
    /* 원본 IF OBJECT_ID('tempdb..#TblSSPShip_Request_Mail') IS NOT NULL DROP TABLE #TblSSPShip_Request_Mail */

    DELETE FROM GT_SSP_SHIP_REQUEST_MAIL;
    /* --------------------------------------------------------------- */

    /* 메일 수신자별 Index Data Temp Table------------------------------------------------------------------ */
    INSERT INTO GT_SSP_SHIP_REQUEST_MAIL
    ( RECEIVER_NUM, DATA_NUM, MAIL_RECEIVER, COMPANY_ID, DIVISION_ID, PO_NO, STATUS
    , ITEM_ID, NICK_NAME, FROM_SITE, FROM_SITE_DESCRIPTION, TO_SITE, TO_SITE_DESCRIPTION
    , QTY, YYYYMMDD, TRANSPORT_MODE, INCOTERMS, LT_DAY, ETD_DATE, EXP_SHIP_DATE, ETA_DATE
    , MODEL_PIC_USER_NAME, CONFIRM_ID )
    SELECT
        T0.RECEIVER_NUM
    ,   T0.DATA_NUM
    ,   T0.MAIL_RECEIVER
    ,   T0.COMPANY_ID
    ,   T0.DIVISION_ID
    ,   T0.PO_NO
    ,   T0.STATUS
    ,   T0.ITEM_ID
    ,   T0.NICK_NAME
    ,   T0.FROM_SITE
    ,   T0.FROM_SITE_DESCRIPTION
    ,   T0.TO_SITE
    ,   T0.TO_SITE_DESCRIPTION
    ,   T0.QTY
    ,   T0.YYYYMMDD
    ,   T0.TRANSPORT_MODE
    ,   T0.INCOTERMS
    ,   T0.LT_DAY
    ,   T0.ETD_DATE
    ,   T0.EXP_SHIP_DATE
    ,   T0.ETA_DATE
    ,   T0.MODEL_PIC_USER_NAME
    ,   T0.CONFIRM_ID
    FROM
    (

            SELECT DISTINCT
                   DENSE_RANK() OVER (ORDER BY X.MAIL_RECEIVER) AS RECEIVER_NUM
            ,      ROW_NUMBER() OVER (PARTITION BY X.MAIL_RECEIVER ORDER BY X.MAIL_RECEIVER, X.DIVISION_ID,X.COMPANY_ID, X.TO_SITE, X.ITEM_ID,X.YYYYMMDD , X.FROM_SITE,   X.TRANSPORT_MODE , X.INCOTERMS ) AS DATA_NUM
            ,      X.MAIL_RECEIVER
            ,      X.COMPANY_ID
            ,      X.DIVISION_ID
            ,      X.PO_NO
            ,      X.STATUS
            ,      X.ITEM_ID
            ,      X.NICK_NAME
            ,      X.FROM_SITE
            ,      X.FROM_SITE_DESCRIPTION
            ,      X.TO_SITE
            ,      X.TO_SITE_DESCRIPTION
            ,      X.QTY
            ,      X.YYYYMMDD
            ,      X.TRANSPORT_MODE
            ,      X.INCOTERMS
            ,      X.LT_DAY
            ,      X.ETD_DATE
            ,      X.EXP_SHIP_DATE
            ,      X.ETA_DATE
            ,      X.MODEL_PIC_USER_NAME
            ,      X.CONFIRM_ID
            FROM (
                    /* 전극 대상 - 수신자 : Shipment Requestor PIC(SSP_MST_MODEL_USER_EE) */
                    SELECT EM.USER_ID          AS MAIL_RECEIVER
                    ,      TS.COMPANY_ID       AS COMPANY_ID /* TO Site기준 */
                    ,      C.DIVISION_ID       AS DIVISION_ID
                    ,      C.ERP_SO_NO         AS PO_NO
                    ,      'Confirm'           AS STATUS
                    ,      C.ITEM_ID
                    ,      FN_GET_ITEM_NICKNAME(C.DIVISION_ID, C.ITEM_ID) AS NICK_NAME
                    ,      C.FROM_SITE
                    ,      FS.SITE_DESCRIPTION  AS FROM_SITE_DESCRIPTION
                    ,      C.TO_SITE
                    ,      TS.SITE_DESCRIPTION  AS TO_SITE_DESCRIPTION
                    ,      C.QTY
                    ,      C.YYYYMMDD
                    ,      C.TRANSPORT_MODE
                    ,      C.INCOTERMS
                    ,      C.CUSTOMER_LT     AS LT_DAY
                    ,      C.ETD_DATE
                    ,      FN_GET_SSP_EXPECTED_SHIP_DATE(C.DIVISION_ID, C.BOD_ID, C.YYYYMMDD)     AS EXP_SHIP_DATE
                    ,      C.ETA_DATE
                    ,      AM.USER_ID     AS MODEL_PIC_USER_ID /* 모델 담당자 */

                    ,      CASE WHEN AU.USER_NM IS NULL OR AM.USER_ID IS NULL THEN NULL
                                ELSE AU.USER_NM ||'('|| AM.USER_ID ||')' END AS MODEL_PIC_USER_NAME /*  모델 담당자 */
                    ,      C.CONFIRM_ID
                    ,      C.BIZ_TYPE
                    ,      C.ORIGIN_FROM_DIVISION_ID
                    ,      C.ORIGIN_TO_DIVISION_ID

                    FROM   SSP_ANL_SHIP_CONFIRM C
                        JOIN SCM_MST_SITE FS
                          ON FS.DIVISION_ID = C.ORIGIN_FROM_DIVISION_ID
                         AND FS.SCM_SITE_ID = C.FROM_SITE

                        JOIN SCM_MST_SITE TS
                          ON TS.DIVISION_ID = C.ORIGIN_TO_DIVISION_ID
                         AND TS.SCM_SITE_ID = C.TO_SITE
                         AND TS.SITE_TYPE   = 'PLANT' /* 법인간거래 (PACKER ,Warranty 포함) */

                        JOIN SSP_MST_MODEL_USER_EE EM  /* 전극 Requestor 담당자 (전극 메일 수신자) */
                          ON EM.DIVISION_ID = C.ORIGIN_TO_DIVISION_ID
                         AND EM.TO_SITE     = C.TO_SITE
                         AND EM.ITEM_ID     = C.ITEM_ID
                         AND EM.VALID_YN    = 'Y'

                        LEFT OUTER JOIN SSP_MST_MODEL_USER AM    /* 모델 담당자 */
                          ON AM.DIVISION_ID = C.ORIGIN_FROM_DIVISION_ID
                         AND AM.FROM_SITE   = C.FROM_SITE
                         AND AM.ITEM_ID     = C.ITEM_ID
                         AND AM.VALID_YN    = 'Y'

                        LEFT OUTER JOIN SCM_ADM_USER_M AU
                          ON UPPER(AU.USER_ID) = UPPER(AM.USER_ID)
                         AND AU.USE_YN = 'Y'

                    WHERE  1=1
                    AND    C.CHANGE_TYPE ='C'
                    AND    C.QTY > 0
                    AND    C.YYYYMMDD >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                    AND    C.YYYYMMDD <= TO_CHAR(SYSDATE + 3, 'YYYYMMDD')
                    AND    NVL(C.ERP_STATUS,'B') = 'B'  /* SO/PO 미 발행 대상: null, B ( ERP STATUS : A:SO/PO 생성 , B:SO/PO 취소, C:DO생성 , D:DO취소 ) */
                    AND    C.BIZ_TYPE = 'E'

                    UNION ALL
                    /* 전극 포함 - (수신자 : lookup 등록 SHIP_PLAN_INTER_COM_MAIL_SEND ) */
                    SELECT L.SEGMENT2          AS MAIL_RECEIVER
                    ,      TS.COMPANY_ID       AS COMPANY_ID /* TO Site기준 */
                    ,      C.DIVISION_ID       AS DIVISION_ID
                    ,      C.ERP_SO_NO         AS PO_NO
                    ,      'Confirm'           AS STATUS
                    ,      C.ITEM_ID
                    ,      FN_GET_ITEM_NICKNAME(C.DIVISION_ID, C.ITEM_ID) AS NICK_NAME
                    ,      C.FROM_SITE
                    ,      FS.SITE_DESCRIPTION  AS FROM_SITE_DESCRIPTION
                    ,      C.TO_SITE
                    ,      TS.SITE_DESCRIPTION  AS TO_SITE_DESCRIPTION
                    ,      C.QTY
                    ,      C.YYYYMMDD
                    ,      C.TRANSPORT_MODE
                    ,      C.INCOTERMS
                    ,      C.CUSTOMER_LT   AS LT_DAY
                    ,      C.ETD_DATE
                    ,      FN_GET_SSP_EXPECTED_SHIP_DATE(C.DIVISION_ID, C.BOD_ID, C.YYYYMMDD)     AS EXP_SHIP_DATE
                    ,      C.ETA_DATE
                    ,      AM.USER_ID                         AS MODEL_PIC_USER_ID    /*  모델 담당자 */
                    ,      CASE WHEN AU.USER_NM IS NULL OR AM.USER_ID IS NULL THEN NULL
                                ELSE AU.USER_NM ||'('|| AM.USER_ID ||')' END  AS MODEL_PIC_USER_NAME /* 모델 담당자 */
                    ,      C.CONFIRM_ID
                    ,      C.BIZ_TYPE
                    ,      C.ORIGIN_FROM_DIVISION_ID
                    ,      C.ORIGIN_TO_DIVISION_ID

                    FROM  SSP_ANL_SHIP_CONFIRM C
                        JOIN SCM_MST_SITE FS
                          ON FS.DIVISION_ID = C.ORIGIN_FROM_DIVISION_ID
                         AND FS.SCM_SITE_ID = C.FROM_SITE

                        JOIN SCM_MST_SITE TS
                          ON TS.DIVISION_ID = C.ORIGIN_TO_DIVISION_ID
                         AND TS.SCM_SITE_ID = C.TO_SITE
                         AND TS.SITE_TYPE   = 'PLANT' /* 법인간거래 (PACKER ,Warranty 포함) */

                        JOIN SCM_ADM_LOOKUP_MASTER_DETAIL L   /* lookup 등록 메일 수신자 */
                          ON  L.LOOKUP_TYPE ='SHIP_PLAN_INTER_COM_MAIL_SEND'
                         AND  L.VALID_YN    ='Y'
                         AND  L.SEGMENT3    = CASE WHEN L.SEGMENT3 = 'ALL' THEN 'ALL' ELSE C.TO_SITE END /* ALL일경우 전체 대상 */
                         /* * 2020/10/05	KIMYONGHO			'SHIP_PLAN_INTER_COM_MAIL_SEND' LOOKUP - FROM_SITE 추가 */
                         AND  L.SEGMENT4    = CASE WHEN L.SEGMENT4 = 'ALL' THEN 'ALL' ELSE C.FROM_SITE END /* ALL일경우 전체 대상 */
                        LEFT OUTER JOIN SSP_MST_MODEL_USER AM    /* 모델 담당자 */
                          ON AM.DIVISION_ID = C.ORIGIN_FROM_DIVISION_ID
                         AND AM.FROM_SITE   = C.FROM_SITE
                         AND AM.ITEM_ID     = C.ITEM_ID
                         AND AM.VALID_YN    = 'Y'

                        LEFT OUTER JOIN SCM_ADM_USER_M AU
                          ON UPPER(AU.USER_ID) = UPPER(AM.USER_ID)
                         AND AU.USE_YN = 'Y'


                    WHERE  1=1
                    AND    C.CHANGE_TYPE ='C'
                    AND    C.QTY > 0
                    AND    C.YYYYMMDD >= TO_CHAR(SYSDATE, 'YYYYMMDD')
                    AND    C.YYYYMMDD <= TO_CHAR(SYSDATE + 3, 'YYYYMMDD')
                    AND    NVL(C.ERP_STATUS,'B') = 'B'  /* SO/PO 미 발행 대상: null, B ( ERP STATUS : A:SO/PO 생성 , B:SO/PO 취소, C:DO생성 , D:DO취소 ) */

            ) X
            WHERE 1=1
            AND   X.COMPANY_ID  IN ( SELECT TOKEN FROM TABLE(UF_FX_STRING_SPLIT(V_COMPANY_ID,',')) )
        /*	AND   X.MAIL_RECEIVER in ( 'juhlee' ,'kimkwanghee', 'kimbk1','kimyh8848') */

    ) T0;


    /* TEST */
    /* SELECT * FROM GT_SSP_SHIP_REQUEST_MAIL; */
    /* ---------------------------------------------------------------------------------- */

    /********************************************************************************
    * MAIL TITLE
    ********************************************************************************/
    V_MAIL_TITLE	 := '[Notice] Inter-company trade PO requestment';
    /********************************************************************************/

    /********************************************************************************
    * HEAD CONT
    ********************************************************************************/

    V_HEAD_CONT := '';
    V_HEAD_CONT := V_HEAD_CONT|| '<tr>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Div' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'PO No' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Status' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Model' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Nick Name' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''110px''>' || 'From Site' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''120px''>' || 'To Site' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''85px''>' || 'Shipment Qty' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''85px''>' || 'Shipment Date' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''45px''>' || 'Trans Mode' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Incoterms' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'L/T(Day)' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''85px''>' || 'ETD' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''85px''>' || 'Expected Shipping Date' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th width=''85px''>' || 'ETA' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Model PIC' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '<th>' || 'Confirm ID' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT|| '</tr>';


    /********************************************************************************/

    /********************************************************************************
    * CONT
    ********************************************************************************/
    V_BODY_TEXT	 :=
                          'The shipment Plan for inter-company trade Items have been confirm as follows
                            But, The PO has not been created yet. Please check the shipment plan and create PO.
                            Thank you
                            Best regards

							';
    V_BODY_CONT := '';
    /********************************************************************************/

    SELECT
        MAX(RECEIVER_NUM)
    INTO   V_RECEIVER_CNT
    FROM GT_SSP_SHIP_REQUEST_MAIL;


        /* 시작 LOG */
        V_LOG_TYPE := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        /* Loop 시작 */
        WHILE V_RECEIVER_CNT > V_RECEIVER_LOOP_CNT
        LOOP
--            IF V_MAILSENDCNT=10 THEN
--                DBMS_SESSION.SLEEP(5); /* FIVE seconds (원본 WAITFOR DELAY '00:00:05') */
--                V_MAILSENDCNT := 0;	/* 10건 전송시마다 5초의 딜레이를 준 후 건수 초기화 */
--            END IF;
            V_RECEIVER_LOOP_CNT := V_RECEIVER_LOOP_CNT + 1;

            V_MAIL_DATA_LOOP_CNT := 0;

            /* 원본 SELECT @v_tmp_receiver = MAIL_RECEIVER, @v_mail_data_cnt = MAX(Data_Num) ... GROUP BY MAIL_RECEIVER */

            BEGIN
                SELECT
                    MAIL_RECEIVER, MAX(DATA_NUM)
                INTO   V_TMP_RECEIVER, V_MAIL_DATA_CNT
                FROM GT_SSP_SHIP_REQUEST_MAIL
                WHERE RECEIVER_NUM = V_RECEIVER_LOOP_CNT
                GROUP BY MAIL_RECEIVER;
            EXCEPTION
                WHEN NO_DATA_FOUND THEN NULL;
            END;


            V_TO_MAIL := CASE WHEN V_TMP_RECEIVER IS NULL THEN NULL ELSE V_TMP_RECEIVER||'@lgensol.com' END;

            V_TABLE_BODY := '';
            V_TABLE_BODY := '
			<html>
				<head>
					<title>Untitled Document</title>
					<meta charset="UTF-8">
					<style>
						* {margin:0;padding:0;}
						body {font-family:Malgun Gothic, Arial, Helvetica, sans-serif;font-size:12px;line-height:1.8;color:#333333;}
						table {border-collapse:collapse;width:100%;}
						table th {background:#f5f5f5;border-bottom:1px solid #e1e1e1;}
						table td {background:#fff;border-right:1px solid #e1e1e1;border-left:1px solid #e1e1e1;border-bottom:1px solid #e1e1e1;}
						table tbody th {border-left:1px solid #e1e1e1;text-align:right;padding:6px 8px;font-size:12px}
						table tbody td {padding:6px 8px;font-size:12px}
						table thead th {text-align:center;padding:3px;border-right:1px solid #e1e1e1;border-left:1px solid #e1e1e1; border-bottom:1px solid #d1d1d1;font-size:12px}
						.hori-table table thead td {text-align:center;padding:3px;}
						.hori-table table tbody td {text-align:center;padding:3px;}
						.vertical-table, .hori-table {margin-bottom:20px;}
					</style>
				</head>
				<body>' ||'</br>'||
					'<b>' || REPLACE(V_BODY_TEXT, CHR(10), '<br>') || '</b>' ||
						'<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">' ||
							'<table style=''border-top:2px solid #c8294b; width:1600px;''>
								<thead>' || V_HEAD_CONT ||'</thead> ';

            WHILE V_MAIL_DATA_CNT > V_MAIL_DATA_LOOP_CNT
            LOOP
                V_MAIL_DATA_LOOP_CNT := V_MAIL_DATA_LOOP_CNT + 1;


                BEGIN
                    SELECT
                          MAIL_RECEIVER
                        , DIVISION_ID
                        , PO_NO
                        , STATUS
                        , ITEM_ID
                        , NICK_NAME
                        , FROM_SITE
                        , FROM_SITE_DESCRIPTION
                        , TO_SITE
                        , TO_SITE_DESCRIPTION
                        , QTY
                        , CASE WHEN YYYYMMDD IS NULL THEN NULL
                               ELSE SUBSTR(YYYYMMDD, 1, 4) || '-' || SUBSTR(YYYYMMDD, 5, 2) || '-' || SUBSTR(YYYYMMDD, 7, 2) END
                        , TRANSPORT_MODE
                        , INCOTERMS
                        , LT_DAY
                        , CASE WHEN ETD_DATE IS NULL THEN NULL
                               ELSE SUBSTR(ETD_DATE     , 1, 4) || '-' || SUBSTR(ETD_DATE     , 5, 2) || '-' || SUBSTR(ETD_DATE     , 7, 2) END
                        , CASE WHEN EXP_SHIP_DATE IS NULL THEN NULL
                               ELSE SUBSTR(EXP_SHIP_DATE, 1, 4) || '-' || SUBSTR(EXP_SHIP_DATE, 5, 2) || '-' || SUBSTR(EXP_SHIP_DATE, 7, 2) END
                        , CASE WHEN ETA_DATE IS NULL THEN NULL
                               ELSE SUBSTR(ETA_DATE     , 1, 4) || '-' || SUBSTR(ETA_DATE     , 5, 2) || '-' || SUBSTR(ETA_DATE     , 7, 2) END
                        , MODEL_PIC_USER_NAME
                        , CONFIRM_ID
                    INTO
                          V_MAIL_RECEIVER
                        , V_DIVISION_ID
                        , V_PO_NO
                        , V_STATUS
                        , V_ITEM_ID
                        , V_NICK_NAME
                        , V_FROM_SITE
                        , V_FROM_SITE_DESCRIPTION
                        , V_TO_SITE
                        , V_TO_SITE_DESCRIPTION
                        , V_SHIPMENT_QTY
                        , V_YYYYMMDD
                        , V_TRANSPORT_MODE
                        , V_INCOTERMS
                        , V_LT_DAY
                        , V_ETD_DATE
                        , V_EXP_SHIP_DATE
                        , V_ETA_DATE
                        , V_MODEL_PIC
                        , V_CONFIRM_ID
                    FROM GT_SSP_SHIP_REQUEST_MAIL
                    WHERE 1 = 1
                      AND RECEIVER_NUM = V_RECEIVER_LOOP_CNT
                      AND DATA_NUM = V_MAIL_DATA_LOOP_CNT;
                EXCEPTION
                    WHEN NO_DATA_FOUND THEN NULL;
                END;


                V_BODY_CONT := '';
                V_BODY_CONT := V_BODY_CONT|| '<tr>' || CHR(13);
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_DIVISION_ID, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_PO_NO, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_STATUS, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_ITEM_ID, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_NICK_NAME, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_FROM_SITE_DESCRIPTION, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_TO_SITE_DESCRIPTION, CHR(10),' ') || '</td>';

                V_BODY_CONT := V_BODY_CONT|| '<td align=''right''>' || REPLACE(REPLACE(TO_CHAR(TO_NUMBER(V_SHIPMENT_QTY), 'FM999,999,999,999,990.00'), '.00', ''), CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_YYYYMMDD, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_TRANSPORT_MODE, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_INCOTERMS, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''right''>'  || REPLACE(V_LT_DAY, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_ETD_DATE , CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_EXP_SHIP_DATE, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td align=''center''>' || REPLACE(V_ETA_DATE , CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_MODEL_PIC, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '<td>' || REPLACE(V_CONFIRM_ID, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT|| '</tr>';


                V_TABLE_BODY := V_TABLE_BODY ||  V_BODY_CONT || '' || CHR(13);

            END LOOP;		/* 메일 Data Loop End */
            V_TABLE_BODY := V_TABLE_BODY || '</br></tbody> </div> </body> </html>';

            /*                    @profile_name = 'GSCM_MAIL_PROD' --운영
                   --@profile_name = 'GSCM_MAIL_TEST'   -- 개발환경 */


            PKG_SEND_MAIL.P_SEND_MAIL_CLOB(V_TO_MAIL
                             ,V_MAIL_TITLE
                             ,V_TABLE_BODY
                             ,'Y'
                              );

            /* MAIL 발송 LOG 저장 */
            SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG( 'MAIL'
                            ,0
                            ,V_PROGRAM_NAME
                            ,V_MAIL_TITLE
                            ,V_DIVISION_ID
                            ,V_FROM_SITE_DESCRIPTION
                            ,V_ITEM_ID
                            ,V_NICK_NAME
                            ,''
                            ,''
                            ,''
                            ,''
                            ,'' /* p_send_pgm */
                            ,V_TO_MAIL);

            V_MAILSENDCNT := V_MAILSENDCNT + 1;
        END LOOP;			/* 수신자 Loop End */
        /* 종료 LOG */
        V_LOG_TYPE := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    /* 임시테이블 삭제(원본 DROP TABLE #TblSSPShip_Request_Mail -> Oracle GTT는 DELETE로 정리) */
    DELETE FROM GT_SSP_SHIP_REQUEST_MAIL;


EXCEPTION
    WHEN OTHERS THEN
        V_SQLERRM := SQLERRM;


        V_DESCRIPTION := SUBSTR(V_PROGRAM_NAME || 'ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500);

        INSERT INTO SCM_SYS_LOG_BATCH
        (
            PROGRAM_NAME,			LOG_TYPE,			LOG_COUNT,				LOG_MESSAGE
          , DESCRIPTION,			EVENT_DATE,			CREATION_DATE,			CREATED_BY
          , LAST_UPDATE_DATE,		LAST_UPDATED_BY
        )
        VALUES
        (
            V_PROGRAM_NAME,		    'ERROR',			NULL,					V_SQLERRM
          , V_DESCRIPTION,		    SYSDATE,			SYSDATE,				V_PROGRAM_NAME
          , SYSDATE,				V_PROGRAM_NAME
        );   /* 원본 ERROR_PROCEDURE() = 본 프로시저명, ERROR_MESSAGE() = SQLERRM */

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;

        V_ERROR_MESSAGE := SUBSTR(V_SQLERRM,1,1000);

        /* MAIL 발송 LOG 저장 */
        SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG( 'MAIL'
            ,0
            ,V_PROGRAM_NAME
            ,V_MAIL_TITLE
            ,V_DIVISION_ID
            ,V_FROM_SITE_DESCRIPTION
            ,V_ITEM_ID
            ,V_NICK_NAME
            ,''
            ,''
            ,''
            ,''
            ,'' /* p_send_pgm */
            ,V_TO_MAIL);

        IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
            COMMIT;
        END IF;
    /*	V_LOG_MESSGE := V_ERROR_MESSAGE; */
        RETURN;

END PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO;