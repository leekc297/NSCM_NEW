PROCEDURE         "PR_SSP_MAIL_SEND_SHIP_REQ_DELETE" (
    P_COMPANY_ID1  IN  VARCHAR2
  , P_LOG_MESSGE   OUT VARCHAR2
)
/*
 * Program ID   : PR_SSP_MAIL_SEND_SHIP_REQ_DELETE
 * Description  : SSP MAIL 발송 (PR_SSP_MAIL_SEND_SHIP_REQ_DELETE)
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2019/10/01	mcTheJ			Initial Release [PJ20189106} 전지.GSCM 고도화 이행 PROJECT
 * 2026.07.06	ZIONEX			[PJ202650304] NextSCM Migration
--Exec PR_SSP_MAIL_SEND_SHIP_REQ_DELETE 'C100', '';
 */
AS
    V_MAIL_TITLE             VARCHAR2(200 CHAR);
    V_HEAD_CONT              VARCHAR2(4000 CHAR);
    V_BODY_TEXT              VARCHAR2(4000 CHAR);
    V_TABLE_BODY             CLOB;
    V_BODY_CONT              VARCHAR2(4000 CHAR);
    V_TO_MAIL                VARCHAR2(4000 CHAR);
    V_PROGRAM_NAME           VARCHAR2(150 CHAR) := 'PR_SSP_MAIL_SEND_SHIP_REQ_DELETE';
    V_LOG_TYPE               VARCHAR2(30 CHAR);
    N_LOG_COUNT              NUMBER := 0;
    V_LOG_MESSAGE            VARCHAR2(1000 CHAR);
    V_DESCRIPTION            VARCHAR2(500 CHAR);
    D_EVENT_DATE             DATE;
    V_MAILSENDCNT            NUMBER := 0;
    V_ERROR_MESSAGE          VARCHAR2(1000 CHAR);

    V_DIVISION_ID            VARCHAR2(120 CHAR);
    V_FROM_SITE_DESCRIPTION  VARCHAR2(4000 CHAR);
    V_ITEM_ID                VARCHAR2(200 CHAR);
    V_NICK_NAME              VARCHAR2(4000 CHAR);
BEGIN
    /* MAIL TITLE */
    V_MAIL_TITLE := '[Notice]Insufficient stock for shipment request is deleted today''s shipment confirm';


    V_BODY_TEXT := 'Despite entering the shipment confirm period. We are unable to make shipment plan for shipment request due to insufficient inventory levels.
							If you need to execute the shipment, please use shipment change requset.
							Please refer to below table, the following items are deleted due to insufficient stock levels.
							Thank you.
							Best regards.

							';

    /* HEAD CONT */
    V_HEAD_CONT := '<tr>'
        || '<th>' || 'Div' || '</th>'
        || '<th width=''100px''>' || 'From Site' || '</th>'
        || '<th>' || 'Model' || '</th>'
        || '<th>' || 'Nick Name' || '</th>'
        || '<th>' || 'Requestor' || '</th>'
        || '<th>' || 'To Site*' || '</th>'
        || '<th>' || 'End Customer*' || '</th>'
        || '<th>' || 'FCST Type*' || '</th>'
        || '<th>' || 'Incoterms*' || '</th>'
        || '<th>' || 'Trans Mode*' || '</th>'
        || '<th width=''100px''>' || 'Date' || '</th>'
        || '<th width=''90px''>' || 'Qty' || '</th>'
        || '</tr>';

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    FOR RCV IN ( SELECT   MAIL_RECEIVER
                   FROM   SSP_MAIL_SHIP_REQ_DELETE_V
                  WHERE   COMPANY_ID = P_COMPANY_ID1
                  GROUP BY MAIL_RECEIVER
                  ORDER BY MAIL_RECEIVER ) LOOP


        /* [2026-10-07] 발송 간 대기 삭제 (사용자 지시 2026-10-06).
         * ★이 건은 수신자마다 본문이 달라 묶음 발송 대상이 아니다 — 묶음과 무관하게 대기 로직 자체를 삭제하라는 지시다.
         * 원본 MSSQL 의 WAITFOR DELAY 는 그대로 둔다 — 원본을 고치는 게 아니라 Oracle 발송 방식에 맞춘 것이다.
         * 삭제한 블록 : IF V_MAILSENDCNT = 10 THEN DBMS_SESSION.SLEEP(5); V_MAILSENDCNT := 0; END IF; */

        V_TO_MAIL := RCV.MAIL_RECEIVER || '@lgensol.com';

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
				<body>' || '</br>' ||
            '<b>' || REPLACE(NVL(V_BODY_TEXT, ' '), CHR(10), '<br>') || '</b>' ||
            '<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">' ||
            '<table style=''border-top:2px solid #c8294b; width:1200px;''>
								<thead>' || NVL(V_HEAD_CONT, ' ') || '</thead> ';

        FOR D IN ( SELECT   DIVISION_ID
                          , FROM_SITE_DESCRIPTION
                          , ITEM_ID
                          , NICK_NAME
                          , REQUESTOR
                          , TO_SITE_DESCRIPTION
                          , END_CUSTOMER
                          , FCST_TYPE
                          , INCOTERMS
                          , TRANSPORT_MODE
                          , SUBSTR(YYYYMMDD, 1, 4) || '-' || SUBSTR(YYYYMMDD, 5, 2) || '-' || SUBSTR(YYYYMMDD, 7, 2) AS YMD_FMT
                          , QTY
                     FROM   SSP_MAIL_SHIP_REQ_DELETE_V
                    WHERE   1 = 1
                      AND   COMPANY_ID    = P_COMPANY_ID1
                      AND   MAIL_RECEIVER = RCV.MAIL_RECEIVER
                    ORDER BY DIVISION_ID, FROM_SITE, ITEM_ID, REQUESTOR, TO_SITE, END_CUSTOMER, FCST_TYPE, INCOTERMS, TRANSPORT_MODE, YYYYMMDD ) LOOP

            V_BODY_CONT := '<tr>' || CHR(13)
                || '<td>' || REPLACE(NVL(D.DIVISION_ID, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.FROM_SITE_DESCRIPTION, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.ITEM_ID, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.NICK_NAME, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.REQUESTOR, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.TO_SITE_DESCRIPTION, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.END_CUSTOMER, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.FCST_TYPE, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.INCOTERMS, ' '), CHR(10), ' ') || '</td>'
                || '<td>' || REPLACE(NVL(D.TRANSPORT_MODE, ' '), CHR(10), ' ') || '</td>'
                || '<td align=''center''>' || REPLACE(NVL(D.YMD_FMT, ' '), CHR(10), ' ') || '</td>'
                /* [2026-10-07] 포맷마스크 자리수 확장 (사용자 승인).
                 * TO_CHAR 는 값이 마스크 자리수를 넘으면 오류가 아니라 '###...###' 을 돌려준다.
                 * 원본 MSSQL 은 CONVERT(VARCHAR, MONEY, 1) 로 제한이 없어(MONEY 상한 15자리) 큰 값에서 출력이 갈렸다.
                 * 마스크를 넓혀도 12자리 이하 결과는 그대로다(FM 이 선행 0·공백을 지운다) — 회귀 위험 없음. */
                || '<td align=''right''>' || REPLACE(NVL(REPLACE(TO_CHAR(D.QTY, 'FM999,999,999,999,990.00'), '.00', ''), ' '), CHR(10), ' ') || '</td>'
                || '</tr>';

            V_TABLE_BODY := V_TABLE_BODY || NVL(V_BODY_CONT, ' ') || CHR(13);

            V_DIVISION_ID           := D.DIVISION_ID;
            V_FROM_SITE_DESCRIPTION := D.FROM_SITE_DESCRIPTION;
            V_ITEM_ID               := D.ITEM_ID;
            V_NICK_NAME             := D.NICK_NAME;
        END LOOP;

        V_TABLE_BODY := V_TABLE_BODY || '</br></tbody> </div> </body> </html>';


        --PKG_SEND_MAIL.P_SEND_MAIL(V_TO_MAIL, V_MAIL_TITLE, DBMS_LOB.SUBSTR(V_TABLE_BODY, 32767, 1), 'Y');
        PKG_SEND_MAIL.P_SEND_MAIL_CLOB(V_TO_MAIL, V_MAIL_TITLE, V_TABLE_BODY, 'Y');

        /* MAIL 발송 LOG 저장 */
        /* [2026-10-07] P_CATEGORY_ID 를 NULL -> 0 으로 교정.
         *  SCM_ADM_SMS_MAIL_SEND_LOG.CATEGORY_ID 는 NUMBER NOT NULL 이고 하위 프로시저에 NVL 보정이 없어
         *  NULL 이면 ORA-01400 -> ORA-20001 로 RAISE 되고, 이 호출이 발송 바로 뒤에 있어
         *  첫 수신자만 메일을 받고 수신자 루프가 중단된다(2026-10-07 실측).
         *  원본 MSSQL 은 '-' 를 넘기는데 Oracle 파라미터가 NUMBER 라 0 으로 전달한다
         *  - 행 2·5·8·9·11·15 가 모두 0 을 쓰고 있어 그것과 맞춘다. */
        SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('MAIL', 0, V_PROGRAM_NAME, V_MAIL_TITLE, V_DIVISION_ID, V_FROM_SITE_DESCRIPTION, V_ITEM_ID, V_NICK_NAME, NULL, NULL, NULL, NULL, NULL, V_TO_MAIL);

        V_MAILSENDCNT := V_MAILSENDCNT + 1;
    END LOOP;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

EXCEPTION
    WHEN OTHERS THEN
        V_ERROR_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

        V_DESCRIPTION := V_PROGRAM_NAME || 'ERROR_LINE : ' || SUBSTR(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 400);

        INSERT INTO SCM_SYS_LOG_BATCH
               ( PROGRAM_NAME
               , LOG_TYPE
               , LOG_COUNT
               , LOG_MESSAGE
               , DESCRIPTION
               , EVENT_DATE
               , CREATION_DATE
               , CREATED_BY
               , LAST_UPDATE_DATE
               , LAST_UPDATED_BY )
        VALUES ( V_PROGRAM_NAME
               , 'ERROR'
               , NULL
               , V_ERROR_MESSAGE
               , V_DESCRIPTION
               , SYSDATE
               , SYSDATE
               , V_PROGRAM_NAME
               , SYSDATE
               , V_PROGRAM_NAME );
        COMMIT;

        /* MAIL 발송 LOG 저장 (원본 CATCH 두번째 블록) */
        SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('MAIL', 0, V_PROGRAM_NAME, V_MAIL_TITLE, V_DIVISION_ID, V_FROM_SITE_DESCRIPTION, V_ITEM_ID, V_NICK_NAME, NULL, NULL, NULL, NULL, NULL, V_TO_MAIL);
        COMMIT;


        P_LOG_MESSGE := V_ERROR_MESSAGE;
END PR_SSP_MAIL_SEND_SHIP_REQ_DELETE;