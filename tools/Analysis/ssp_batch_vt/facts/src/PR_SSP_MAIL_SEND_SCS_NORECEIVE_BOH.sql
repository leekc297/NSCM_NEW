PROCEDURE         PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH
/*
 * Program ID   : PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH
 * Description  : PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021/12/02   SHINMYUNGSU	   최초 작성  PR_SSP_MAIL_SEND_SCS_NOTRECEIVE_BOH
 * 2026.07.06   ZIONEX      [PJ202650304] NextSCM Migration
 */
/* @p_language					NVARCHAR(MAX) */
AS


    P_LANGUAGE          VARCHAR2(4000 CHAR) := 'KO';
    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH';
    V_LOG_TYPE          VARCHAR2(30 CHAR);   /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);
    D_EVENT_DATE        DATE;

   /********************************************************************************
	* 임시테이블만들기
	********************************************************************************/
    V_CUTOFF_DATE       VARCHAR2(4000 CHAR) := '';
    V_DIVISION_ID       VARCHAR2(4000 CHAR) := '40';
    V_OPERATION_GROUP   VARCHAR2(4000 CHAR) := 'P';
    V_DIS_CUTOFF_DATE   VARCHAR2(4000 CHAR);
    V_DEAD_LINE         VARCHAR2(4000 CHAR);

    /* 메일관련 변수들 */
    V_SEND_CNT          NUMBER;              /* 메일보내는 루프 카운드 */
    V_SEND_TMPCNT       NUMBER;              /* 메일보내는 루프 카운드 tmp */
    /* NVARCHAR(MAX) HTML 누적 → CLOB (폭 초과 ORA-06502 방지) */
    V_HEAD_CONT         CLOB;
    V_BODY_CONT         CLOB;
    V_MAIL_TITLE        VARCHAR2(100 CHAR);
    V_BODY_CONTENTS     VARCHAR2(4000 CHAR);

    V_PACKER            VARCHAR2(100 CHAR);
    V_PACKER_CODE       VARCHAR2(100 CHAR);
    V_MODEL_PIC         VARCHAR2(4000 CHAR);
    V_MAIL_RECEIVER     VARCHAR2(100 CHAR);
    V_TO_MAIL           VARCHAR2(400 CHAR);
    V_TABLE_BODY        CLOB;

    /* BEGIN CATCH 내 지역선언 @v_error_message (SQLERRM 정적SQL 직접삽입 금지 → 지역변수) */
    V_ERROR_MESSAGE     VARCHAR2(1000 CHAR);
BEGIN
    V_CUTOFF_DATE     := TO_CHAR(SYSDATE - 1, 'YYYYMMDD');
    V_DIS_CUTOFF_DATE := TO_CHAR(FN_CHAR_TO_DATE(V_CUTOFF_DATE), 'YYYY-MM-DD');
    V_DEAD_LINE       := TO_CHAR(FN_CHAR_TO_DATE(TO_CHAR(SYSDATE, 'YYYYMMDD')), 'YYYY-MM-DD') || ' 16:00 KR Time';


    DELETE FROM GT_SSPNRB_RESULT_1;
    DELETE FROM GT_SSPNRB_RESULT_2;
    DELETE FROM GT_SSPNRB_MAILSEND_P;
    DELETE FROM GT_SSPNRB_MAILSEND;

    BEGIN

    /*//시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
        /*//LOG END */

        /* 원본 데이터를 만든다... */
        INSERT INTO GT_SSPNRB_RESULT_1
        (
          PACKER
        , PACKER_CODE
        , MODEL_PIC
        , USER_ID
        )
        SELECT
            XXX.SITE_DESCRIPTION
           , XXX.FROM_SITE
           , XXX.PIC
           , XXX.USER_ID
        FROM
        (
            SELECT   NVL(FN_GET_SCM_SITE_DESCRIPTION('40', MODEL_PIC.FROM_SITE), MODEL_PIC.FROM_SITE) AS SITE_DESCRIPTION
                   , MODEL_PIC.FROM_SITE
                   , MODEL_PIC.MODEL
                   , MODEL_PIC.PIC
                   , MODEL_PIC.USER_ID
                   , NVL(SCS_STOCK.QTY, 0) AS QTY
            FROM
            (
                SELECT FROM_SITE
                      ,ITEM_ID AS MODEL

                      ,CASE WHEN P_LANGUAGE = 'KO'
                            THEN CASE WHEN U.USER_NM   IS NULL OR A.USER_ID IS NULL THEN NULL
                                      ELSE U.USER_NM   || '(' || A.USER_ID || ')' END
                            ELSE CASE WHEN U.USER_ENG_NM IS NULL OR A.USER_ID IS NULL THEN NULL
                                      ELSE U.USER_ENG_NM || '(' || A.USER_ID || ')' END
                       END AS PIC
                      ,A.USER_ID
                 FROM(
                        SELECT SI.SCM_SITE_ID FROM_SITE
                              ,SI.ITEM_ID
                              ,MU.USER_ID
                              /* ,MU.VALID_YN */
                        FROM SCM_MST_SITE_ITEM SI
                            JOIN SCM_MST_SITE  FS ON FS.DIVISION_ID = V_DIVISION_ID AND FS.OPERATION_GROUP = V_OPERATION_GROUP
                                                              AND FS.DIVISION_ID = SI.DIVISION_ID AND  FS.SCM_SITE_ID = SI.SCM_SITE_ID AND  FS.SITE_TYPE  = 'PLANT' AND FS.VALID_YN = 'Y'
                            LEFT OUTER JOIN SSP_MST_MODEL_USER MU ON MU.DIVISION_ID = SI.DIVISION_ID AND MU.FROM_SITE = SI.SCM_SITE_ID AND MU.ITEM_ID = SI.ITEM_ID
                        WHERE 1=1
                        GROUP BY FS.OPERATION_GROUP, SI.SCM_SITE_ID, SI.ITEM_ID, MU.USER_ID
                        /* GROUP BY SI.DIVISION_ID, FS.OPERATION_GROUP, SI.SCM_SITE_ID, SI.ITEM_ID, MU.USER_ID, MU.PART_LEADER, MU.TEAM_LEADER, MU.VALID_YN */
                 ) A
                LEFT OUTER JOIN SCM_ADM_USER_M U ON UPPER(U.USER_ID) = UPPER(A.USER_ID)
                /* WHERE a.VALID_YN = 'Y' */
            ) MODEL_PIC
            LEFT OUTER JOIN
            (
                SELECT PACKER_CODE, SUM(STOCK_QTY) AS QTY
                  FROM SCM_DNM_SCS_STOCK
                 WHERE 1 = 1
                   AND CUTOFF_DATE = V_CUTOFF_DATE
                   AND DIVISION_ID = V_DIVISION_ID
                   AND CELL_PACK = V_OPERATION_GROUP
                 GROUP BY PACKER_CODE
            ) SCS_STOCK
               ON MODEL_PIC.FROM_SITE = SCS_STOCK.PACKER_CODE
        ) XXX
        WHERE 1 = 1
          AND XXX.QTY <= 0
          AND XXX.PIC IS NOT NULL
        GROUP BY XXX.SITE_DESCRIPTION, XXX.FROM_SITE, XXX.PIC, XXX.USER_ID;

        /* 세로데이터를 가로로 만든다(MODEL_PIC)
           MSSQL STUFF((SELECT ','+MODEL_PIC ... FOR XML PATH('')),1,1,'') → Oracle LISTAGG(raw, XML 이스케이프 미재현) */
        INSERT INTO GT_SSPNRB_RESULT_2
        (
            PACKER
          , PACKER_CODE
          , MAIL_RECEIVER
          , MODEL_PIC
        )
        SELECT A.PACKER, A.PACKER_CODE, A.MAIL_RECEIVER, A.MODEL_PIC FROM
        (
            SELECT PACKER, PACKER_CODE, USER_ID AS MAIL_RECEIVER, (SELECT LISTAGG(T.MODEL_PIC, ',') WITHIN GROUP (ORDER BY T.MODEL_PIC)
                                    FROM GT_SSPNRB_RESULT_1 T WHERE T.PACKER = A.PACKER AND T.PACKER_CODE = A.PACKER_CODE
                                    ) AS MODEL_PIC FROM GT_SSPNRB_RESULT_1 A
        ) A GROUP BY A.PACKER, A.PACKER_CODE, A.MAIL_RECEIVER, A.MODEL_PIC;


        /* LOOK UP 테이블을 조인하여 최종 메일보낼 데이터를 만든다. */
        INSERT INTO GT_SSPNRB_MAILSEND_P
        (
            PACKER
          , PACKER_CODE
  		  , MODEL_PIC
          , MAIL_RECEIVER
        )
        SELECT PACKER, PACKER_CODE, MODEL_PIC, MAIL_RECEIVER FROM
        (
            SELECT PACKER, PACKER_CODE, MODEL_PIC, MAIL_RECEIVER FROM GT_SSPNRB_RESULT_2

            UNION ALL

            SELECT A.PACKER, A.PACKER_CODE, A.MODEL_PIC, M.SEGMENT2 AS MAIL_RECEIVER FROM SCM_ADM_LOOKUP_MASTER_DETAIL M , GT_SSPNRB_RESULT_2 A
            WHERE  M.LOOKUP_TYPE ='WARNING_MAIL_SEND_SCSBOH_40'
                AND  M.VALID_YN    ='Y'
                AND  M.SEGMENT1    ='SSP'
             GROUP BY A.PACKER, A.PACKER_CODE, A.MODEL_PIC, M.SEGMENT2
        ) A
        WHERE 1 = 1
        ;

        /* GT_SSPNRB_MAILSEND_P 에서 메일을 보내기 위해 DENSE_RANK()를 만든다.  MAIL_RECEIVER 별로 */
        INSERT INTO GT_SSPNRB_MAILSEND
        (
            RECEIVER_NUM
          , PACKER
          , PACKER_CODE
  		  , MODEL_PIC
          , MAIL_RECEIVER
        )
        SELECT DENSE_RANK() OVER (ORDER BY MAIL_RECEIVER) AS RECEIVER_NUM, PACKER, PACKER_CODE, MODEL_PIC, MAIL_RECEIVER
         FROM GT_SSPNRB_MAILSEND_P ORDER BY MAIL_RECEIVER, PACKER, MODEL_PIC;

        /* SELECT * FROM #TMP_RESULT_TABLE_1; */
        /* SELECT * FROM #TMP_MAILSEND_TABLE ORDER BY RECEIVER_NUM; */

        /* 루프를 돌면서 메일을 보내면 된다. */
        V_SEND_TMPCNT := 0;

        SELECT
            MAX(RECEIVER_NUM)
          INTO V_SEND_CNT
        FROM GT_SSPNRB_MAILSEND
        WHERE 1 = 1 ;

        WHILE V_SEND_TMPCNT < V_SEND_CNT
        LOOP
            /********************************************************************************
            * HEAD CONT
            ********************************************************************************/
            V_HEAD_CONT := '';
            V_HEAD_CONT := V_HEAD_CONT || '<tr>';

            V_HEAD_CONT := V_HEAD_CONT || '<th>' || 'Cut off date' || '</th>';
            V_HEAD_CONT := V_HEAD_CONT || '<th>' || 'Packer' || '</th>';
            V_HEAD_CONT := V_HEAD_CONT || '<th>' || 'Packer code' || '</th>';
            V_HEAD_CONT := V_HEAD_CONT || '<th>' || 'Model PIC' || '</th>';
            V_HEAD_CONT := V_HEAD_CONT || '<th>' || 'Dead line' || '</th>';

            V_HEAD_CONT := V_HEAD_CONT || '</tr>';

            V_MAIL_TITLE := '[SSP_Stock_Warning] Yesterday BOH has not been received.';
            V_BODY_CONTENTS := 'The BOH(Beginning On Hand) of the previous day has not been received until now. Encourage Packer to upload daily inventory. If stock is not received, it is not possible to change SSP shipping plan.
								';
            V_BODY_CONT := '';

            V_SEND_TMPCNT := V_SEND_TMPCNT + 1;

            SELECT
                MAX(MAIL_RECEIVER)
              INTO V_MAIL_RECEIVER
            FROM GT_SSPNRB_MAILSEND
            WHERE 1 = 1
              AND RECEIVER_NUM = V_SEND_TMPCNT		 /* V_SEND_TMPCNT 메일받는사람수 */
            ;

            V_TO_MAIL := V_MAIL_RECEIVER || '@lgensol.com';
            /* SET @v_to_mail = 'corewhite11@lgespartner.com';  -- 테스트용 */
            /* ================================================================ */


            FOR R_SEND IN (
                SELECT
                    PACKER
                  , PACKER_CODE
                  , MODEL_PIC
                  , MAIL_RECEIVER
                FROM GT_SSPNRB_MAILSEND
                WHERE 1 = 1
                  AND RECEIVER_NUM = V_SEND_TMPCNT
                ORDER BY PACKER, PACKER_CODE, MODEL_PIC, MAIL_RECEIVER
            )
            LOOP
                V_PACKER        := R_SEND.PACKER;
                V_PACKER_CODE   := R_SEND.PACKER_CODE;
                V_MODEL_PIC     := R_SEND.MODEL_PIC;
                V_MAIL_RECEIVER := R_SEND.MAIL_RECEIVER;

                V_BODY_CONT := V_BODY_CONT || '<tr>';

                V_BODY_CONT := V_BODY_CONT || '<td align=''center''>' || REPLACE(V_DIS_CUTOFF_DATE, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT || '<td align=''center''>' || REPLACE(V_PACKER, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT || '<td align=''center''>' || REPLACE(V_PACKER_CODE, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT || '<td align=''left''>' || REPLACE(V_MODEL_PIC, CHR(10),' ') || '</td>';
                V_BODY_CONT := V_BODY_CONT || '<td align=''left''>' || REPLACE(V_DEAD_LINE, CHR(10),' ') || '</td>';

                V_BODY_CONT := V_BODY_CONT || '</tr>';

            END LOOP;

            V_TABLE_BODY := '';
            V_TABLE_BODY := ' <html>
								<head>
										<title>Untitled Document</title>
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
												'<b>' || REPLACE(V_BODY_CONTENTS, CHR(10), '<br>') || '</b>' ||
												'<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">'    ||
											'<table style=''border-top:2px solid #c8294b; width:1150px;''>
											<thead>' || V_HEAD_CONT ||'</thead>
											<tbody>' || V_BODY_CONT || '</tbody>
											</div>
										</body>
								</html>';

                /*//메일 발송	일단 맊음	나중에 풀어야 된다. */
            SCM_ADM_MAIL_SEND(
                  V_TO_MAIL		/* 'corewhite11@lgespartner.com' -- @v_to_mail */
                , V_MAIL_TITLE
                , DBMS_LOB.SUBSTR(V_TABLE_BODY, 32767, 1)
                , 'Y'
            );

            SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('MAIL'
                            ,0
                            ,V_PROGRAM_NAME
                            ,V_MAIL_TITLE
                            ,V_DIVISION_ID
                            ,V_OPERATION_GROUP
                            ,V_MODEL_PIC
                            ,V_MAIL_RECEIVER
                            ,''
                            ,''
                            ,''
                            ,''
                            ,''
                            ,V_TO_MAIL);
                        /*//END : 메일 발송 */

            /* SELECT @v_to_mail, @v_mail_title, @v_body_cont, @TABLE_BODY; */
        END LOOP;

        V_LOG_TYPE    := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    EXCEPTION
        WHEN OTHERS THEN
        /* MSSQL : IF EXISTS (SELECT 1 FROM SYS.SYSCURSORS WHERE CURSOR_NAME = 'CUR_SEND') → CLOSE/DEALLOCATE CUR_SEND */


            ROLLBACK;

            DBMS_OUTPUT.PUT_LINE('STEP ERROR');

            BEGIN
                V_ERROR_MESSAGE := SUBSTR(SQLERRM, 1, 1000);
                DBMS_OUTPUT.PUT_LINE(V_ERROR_MESSAGE);   /* print @v_error_message */

                INSERT INTO SCM_SYS_LOG_BATCH
                (
                    PROGRAM_NAME
                    , LOG_TYPE
                    , LOG_COUNT
                    , LOG_MESSAGE
                    , DESCRIPTION
                    , EVENT_DATE
                    , CREATION_DATE
                    , CREATED_BY
                    , LAST_UPDATE_DATE
                    , LAST_UPDATED_BY
                )
                VALUES
                (
                    V_PROGRAM_NAME
                    , 'ERROR'
                    , NULL
                    , V_ERROR_MESSAGE   /* ERROR_MESSAGE() */
                    , NULL
                    , SYSDATE
                    , SYSDATE
                    , V_PROGRAM_NAME
                    , SYSDATE
                    , V_PROGRAM_NAME
                );

                /* MAIL 발송 LOG 저장 */
                SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(
                    'ERROR'
                    , 0
                    , V_PROGRAM_NAME
                    , 'MAIN ERROR'
                    , ''
                    , ''
                    , ''
                    , ''
                    , ''
                    , ''
                    , ''
                    , ''
                    , V_ERROR_MESSAGE /* p_send_pgm */
                    , ''
                );
            END;

            /* error코드, errror 메시지 반환
               원본 naked SELECT 2건(result_code='F' / '['||ERROR_NUMBER()||']'||ERROR_MESSAGE()) */
            DBMS_OUTPUT.PUT_LINE('F');
            DBMS_OUTPUT.PUT_LINE('[' || TO_CHAR(SQLCODE) || ']' || SQLERRM);

            /* set @p_log_messge = @v_error_message; */

            /* return -1; */


    END;


    DELETE FROM GT_SSPNRB_RESULT_1;
    DELETE FROM GT_SSPNRB_RESULT_2;
    DELETE FROM GT_SSPNRB_MAILSEND_P;
    DELETE FROM GT_SSPNRB_MAILSEND;


    COMMIT;

    /* return 1; : MSSQL 반환코드(호출부 미사용) → Oracle 프로시저 반환값 없음 */
    RETURN;
END PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH;