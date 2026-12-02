PROCEDURE         PR_SSP_MAIL_SEND_BOD_REGISTRATION
(
    P_CATEGORY_ID   IN NUMBER
)
/*
 * Program ID   : PR_SSP_MAIL_SEND_BOD_REGISTRATION
 * Description  : MAIL 발송
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021-06-18   KIMYONGHO      신규추가
 * 2026.07.06   ZIONEX  [PJ202650304]  NextSCM Migration
 * 2026.11.30   ZIONEX       수신자 조회 열 정정(SCM_ADM_USER_M 의 USER_NM, USER_EML, USER_HPHN)
 */
AS
    V_RESULT            CLOB;
    V_RESULT2           CLOB;
    V_RESULT3           CLOB;
    V_RESULT4           CLOB;
    V_RESULT5           CLOB;
    V_TO_MAIL           VARCHAR2(4000 CHAR);
    V_HEAD_CONT         VARCHAR2(32767 CHAR);
    V_BODY_CONT         VARCHAR2(32767 CHAR);
--    V_BODY_CONT_TEMP    VARCHAR2(32767 CHAR);
    V_BODY_CONT_TEMP    CLOB;
    V_TABLE_BODY        CLOB;
    V_MAIL_RECEIVER_LIST VARCHAR2(4000 CHAR);

    V_USE_TYPE_CODE     VARCHAR2(10 CHAR);
    V_SEGMENT1          VARCHAR2(100 CHAR);
    V_SEGMENT2          VARCHAR2(100 CHAR);
    V_SEGMENT3          VARCHAR2(100 CHAR);
    V_SEGMENT4          VARCHAR2(100 CHAR);
    V_SEGMENT5          VARCHAR2(100 CHAR);
    V_SEGMENT6          VARCHAR2(100 CHAR);
    V_SEGMENT7          VARCHAR2(100 CHAR);
    V_SEGMENT8          VARCHAR2(100 CHAR);
    V_SEGMENT9          VARCHAR2(100 CHAR);
    V_SEGMENT10         VARCHAR2(100 CHAR);
    V_COLUMN1           VARCHAR2(100 CHAR);
    V_COLUMN2           VARCHAR2(100 CHAR);
    V_COLUMN3           VARCHAR2(100 CHAR);
    V_COLUMN4           VARCHAR2(100 CHAR);
    V_COLUMN5           VARCHAR2(100 CHAR);
    V_COLUMN6           VARCHAR2(100 CHAR);
    V_COLUMN7           VARCHAR2(100 CHAR);
    V_COLUMN8           VARCHAR2(100 CHAR);
    V_COLUMN9           VARCHAR2(100 CHAR);
    V_COLUMN10          VARCHAR2(100 CHAR);
    V_USER_ID           VARCHAR2(150 CHAR);
    V_USER_NAME         VARCHAR2(300 CHAR);
    V_MOBILE_PHONE      VARCHAR2(60 CHAR);
    V_LANGUAGE_CODE     VARCHAR2(200 CHAR);
    V_EMAIL_ADDR        VARCHAR2(300 CHAR);
    V_FROM_MAIL         VARCHAR2(100 CHAR);
    V_FROM_PHONE        VARCHAR2(100 CHAR);
    V_PHONE_ADDR        VARCHAR2(100 CHAR);
    V_MAIL_TITLE        VARCHAR2(100 CHAR);
    V_USER_CNT          NUMBER;
    V_RANK              NUMBER;
    V_BODY_CONTENTS     CLOB;
    V_MESSAGE           CLOB;
    V_DETAIL_FLAG       VARCHAR2(1 CHAR);
    V_SQL_LONG_TEXT     VARCHAR2(4000 CHAR);
    V_CHECK             INTEGER;
    V_SQL_YN            VARCHAR2(1 CHAR);
    V_RECEIVER_TEMP     VARCHAR2(150 CHAR);

    C_TO_MAIL_MAX       CONSTANT PLS_INTEGER := 4000;
    TYPE T_SLOT_REC IS RECORD
    (
        TO_MAIL         VARCHAR2(4000 CHAR)
      , MAIL_TITLE      VARCHAR2(100 CHAR)
      , TABLE_BODY      CLOB
      , USE_TYPE_CODE   VARCHAR2(10 CHAR)
      , SEGMENT1        VARCHAR2(100 CHAR)
      , SEGMENT2        VARCHAR2(100 CHAR)
      , SEGMENT3        VARCHAR2(100 CHAR)
      , SEGMENT4        VARCHAR2(100 CHAR)
      , SEGMENT5        VARCHAR2(100 CHAR)
    );
    TYPE T_SLOT_TAB IS TABLE OF T_SLOT_REC INDEX BY PLS_INTEGER;
    TYPE T_LAST_TAB IS TABLE OF PLS_INTEGER INDEX BY VARCHAR2(32767);
    V_SLOT              T_SLOT_TAB;
    V_LAST_SLOT         T_LAST_TAB;
    V_SLOT_CNT          PLS_INTEGER := 0;
    V_SLOT_KEY          VARCHAR2(32767);
    V_GRP_KEY           VARCHAR2(100 CHAR);
    V_SLOT_NO           PLS_INTEGER;
    V_SLOT_IDX          PLS_INTEGER;
    V_SAME_BODY         BOOLEAN;

    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME      VARCHAR2(150 CHAR) := 'PR_SSP_MAIL_SEND_BOD_REGISTRATION';
    V_LOG_TYPE          VARCHAR2(30 CHAR);    /* START/END/ERROR/... */
    N_LOG_COUNT         INTEGER := 0;
    V_LOG_MESSAGE       VARCHAR2(1000 CHAR);
    V_DESCRIPTION       VARCHAR2(500 CHAR);
    D_EVENT_DATE        DATE;
    V_ERROR_MESSAGE     VARCHAR2(1000 CHAR);
BEGIN

    /********************************************************************************
    * 임시테이블(GTT) 초기화 (원본 #TblMailSendBatch DROP/CREATE -> GT_MAIL_BOD_REG DELETE)
    ********************************************************************************/
    DELETE FROM GT_MAIL_BOD_REG;


--    SELECT COLUMN_VALUE
--      INTO V_RESULT
--      FROM TABLE(FN_SCM_ADM_GET_MAIL_SQL(P_CATEGORY_ID))
--     WHERE ROWNUM = 1;
    FOR R IN ( SELECT SQL_LONG_TEXT
                 FROM SCM_ADM_RECIPIENT_LIST
                WHERE CATEGORY_ID                    = P_CATEGORY_ID
                  AND DBMS_LOB.GETLENGTH(SQL_LONG_TEXT) > 0 ) LOOP
        V_RESULT := R.SQL_LONG_TEXT;
    END LOOP;

    IF V_RESULT IS NULL THEN
        SELECT COLUMN_VALUE
          INTO V_RESULT
          FROM TABLE(FN_SCM_ADM_GET_MAIL_SQL(P_CATEGORY_ID))
         WHERE ROWNUM = 1;
    END IF;

    /* EXEC @v_result; */

    /*       - a.SQL_LONG_TEXT(19c CLOB) 를 DBMS_LOB.SUBSTR(,4000,1)로 캡: 상위 SELECT DISTINCT z.* 가 */
    V_RESULT4 :=
'  SELECT DISTINCT z.* '||CHR(10)||
'     ,COUNT(user_id) over ( PARTITION BY  user_id ) user_cnt '||CHR(10)||
'      ,dense_rank() over( PARTITION BY  user_id ORDER BY user_id, segment1, segment2, segment3, segment4, segment5) rank '||CHR(10)||
'  FROM ( '||CHR(10)||
'  SELECT x.use_type_code '||CHR(10)||
'      , y.user_id '||CHR(10)||
'      , y.user_name '||CHR(10)||
'      , y.email_addr '||CHR(10)||
'      , y.mobile_phone '||CHR(10)||
'      ,x.language_code '||CHR(10)||
'      ,y.segment1 '||CHR(10)||
'      ,y.segment2 '||CHR(10)||
'      ,y.segment3 '||CHR(10)||
'      ,y.segment4 '||CHR(10)||
'      ,y.segment5 '||CHR(10)||
'      ,y.column1 '||CHR(10)||
'      ,y.column2 '||CHR(10)||
'      ,y.column3 '||CHR(10)||
'      ,y.column4 '||CHR(10)||
'      ,y.column5 '||CHR(10)||
'      ,x.mail_title '||CHR(10)||
'      ,x.body_contents '||CHR(10)||
'      ,x.sql_long_text '||CHR(10)||
'  FROM ('||V_RESULT||') y, '||CHR(10)||
'      ( SELECT a.use_type_code '||CHR(10)||
'              ,c.user_id '||CHR(10)||
'              ,e.USER_NM as user_name '||CHR(10)||
'              ,e.USER_EML as email_addr '||CHR(10)||
'              ,e.USER_HPHN as mobile_phone '||CHR(10)||
'              ,b.language_code '||CHR(10)||
'              ,b.mail_title '||CHR(10)||
'              ,d.SEGMENT3       header_contents '||CHR(10)||
'              ,CASE A.USE_TYPE_CODE WHEN ''MAIL'' THEN replace(b.message_content,chr(10),''<br><br>'') '||CHR(10)||
'                                    WHEN ''SMS'' THEN b.message_content END body_contents '||CHR(10)||
'              ,d.SEGMENT3      foot_contents '||CHR(10)||
'              ,DBMS_LOB.SUBSTR(a.SQL_LONG_TEXT,4000,1) SQL_LONG_TEXT '||CHR(10)||
'          FROM SCM_ADM_RECIPIENT_LIST a '||CHR(10)||
'              INNER JOIN SCM_ADM_RECIPIENT_MESSAGE b ON a.CATEGORY_ID = B.CATEGORY_ID '||CHR(10)||
'              LEFT OUTER JOIN SCM_ADM_RECIPIENT_ASSIGN c ON B.CATEGORY_ID = C.CATEGORY_ID  '||CHR(10)||
'              INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL d ON D.SEGMENT1 = B.LANGUAGE_CODE AND D.LOOKUP_TYPE = ''MAIL_HEADER_FOOT'' AND D.VALID_YN = ''Y''  '||CHR(10)||
'              LEFT OUTER JOIN SCM_ADM_USER_M E ON B.LANGUAGE_CODE = E.LANG_CD AND UPPER(C.USER_ID) = UPPER(E.USER_ID) '||CHR(10)||
'          WHERE a.category_id   = '||TO_CHAR(P_CATEGORY_ID)||CHR(10)||
'              AND a.VALID_YN = ''Y'' '||CHR(10)||
'          ) x '||CHR(10)||
'      WHERE x.language_code = y.language_code   '||CHR(10)||
'     union all   '||CHR(10)||
'  SELECT x.use_type_code '||CHR(10)||
'      , x.user_id '||CHR(10)||
'      , x.user_name '||CHR(10)||
'      , x.email_addr '||CHR(10)||
'      , x.mobile_phone '||CHR(10)||
'      ,x.language_code '||CHR(10)||
'      ,y.segment1 '||CHR(10)||
'      ,y.segment2 '||CHR(10)||
'      ,y.segment3 '||CHR(10)||
'      ,y.segment4 '||CHR(10)||
'      ,y.segment5 '||CHR(10)||
'      ,y.column1 '||CHR(10)||
'      ,y.column2 '||CHR(10)||
'      ,y.column3 '||CHR(10)||
'      ,y.column4 '||CHR(10)||
'      ,y.column5 '||CHR(10)||
'      ,x.mail_title '||CHR(10)||
'      ,x.body_contents '||CHR(10)||
'      ,x.sql_long_text '||CHR(10)||
'  FROM ('||V_RESULT||') y, '||CHR(10)||
'      ( SELECT a.use_type_code '||CHR(10)||
'              ,c.user_id '||CHR(10)||
'              ,e.USER_NM as user_name '||CHR(10)||
'              ,e.USER_EML as email_addr '||CHR(10)||
'              ,e.USER_HPHN as mobile_phone '||CHR(10)||
'              ,b.language_code '||CHR(10)||
'              ,b.mail_title '||CHR(10)||
'              ,d.SEGMENT3       header_contents '||CHR(10)||
'              ,CASE A.USE_TYPE_CODE WHEN ''MAIL'' THEN replace(b.message_content,chr(10),''<br><br>'') '||CHR(10)||
'                                    WHEN ''SMS'' THEN b.message_content END body_contents '||CHR(10)||
'              ,d.SEGMENT3      foot_contents '||CHR(10)||
'              ,DBMS_LOB.SUBSTR(a.SQL_LONG_TEXT,4000,1) SQL_LONG_TEXT '||CHR(10)||
'          FROM SCM_ADM_RECIPIENT_LIST a '||CHR(10)||
'              INNER JOIN SCM_ADM_RECIPIENT_MESSAGE b ON a.CATEGORY_ID = B.CATEGORY_ID '||CHR(10)||
'              LEFT OUTER JOIN SCM_ADM_RECIPIENT_ASSIGN c ON B.CATEGORY_ID = C.CATEGORY_ID  '||CHR(10)||
'              INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL d ON D.SEGMENT1 = B.LANGUAGE_CODE AND D.LOOKUP_TYPE = ''MAIL_HEADER_FOOT'' AND D.VALID_YN = ''Y''  '||CHR(10)||
'              LEFT OUTER JOIN SCM_ADM_USER_M E ON B.LANGUAGE_CODE = E.LANG_CD AND UPPER(C.USER_ID) = UPPER(E.USER_ID) '||CHR(10)||
'          WHERE a.category_id   = '||TO_CHAR(P_CATEGORY_ID)||CHR(10)||
'              AND a.VALID_YN = ''Y'' '||CHR(10)||
'          ) x '||CHR(10)||
'      WHERE x.language_code = y.language_code   '||CHR(10)||
'      ) z order by user_id '||CHR(10);


    EXECUTE IMMEDIATE 'INSERT INTO GT_MAIL_BOD_REG ( USE_TYPE_CODE, USER_ID, USER_NAME, EMAIL_ADDR, MOBILE_PHONE, LANGUAGE_CODE'
        ||', SEGMENT1, SEGMENT2, SEGMENT3, SEGMENT4, SEGMENT5'
        ||', COLUMN1, COLUMN2, COLUMN3, COLUMN4, COLUMN5'
        ||', MAIL_TITLE, BODY_CONTENTS, SQL_LONG_TEXT, USER_CNT, RANK_NO ) '||V_RESULT4;

    /* SELECT * FROM #TblMailSendBatch; */
    /* return; */

    BEGIN
        /* 시작 LOG */
        V_LOG_TYPE := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        V_CHECK := 0;
        V_BODY_CONT := '';
        V_BODY_CONT_TEMP := '';
        V_RECEIVER_TEMP := '';

        FOR REC IN (SELECT * FROM GT_MAIL_BOD_REG ORDER BY USER_ID) LOOP
            V_USE_TYPE_CODE := REC.USE_TYPE_CODE;
            V_USER_ID       := REC.USER_ID;
            V_USER_NAME     := REC.USER_NAME;
            V_EMAIL_ADDR    := REC.EMAIL_ADDR;
            V_MOBILE_PHONE  := REC.MOBILE_PHONE;
            V_LANGUAGE_CODE := REC.LANGUAGE_CODE;
            V_SEGMENT1  := REC.SEGMENT1;  V_SEGMENT2  := REC.SEGMENT2;  V_SEGMENT3  := REC.SEGMENT3;
            V_SEGMENT4  := REC.SEGMENT4;  V_SEGMENT5  := REC.SEGMENT5;
            V_COLUMN1   := REC.COLUMN1;   V_COLUMN2   := REC.COLUMN2;   V_COLUMN3   := REC.COLUMN3;
            V_COLUMN4   := REC.COLUMN4;   V_COLUMN5   := REC.COLUMN5;
            V_MAIL_TITLE    := REC.MAIL_TITLE;
            V_BODY_CONTENTS := REC.BODY_CONTENTS;
            V_SQL_LONG_TEXT := REC.SQL_LONG_TEXT;
            V_USER_CNT      := REC.USER_CNT;
            V_RANK          := REC.RANK_NO;

            IF V_USE_TYPE_CODE = 'MAIL' THEN
                V_TO_MAIL := V_USER_ID||'@lgensol.com';

                /* SET @v_to_mail = 'crjung@lgespartner.com' */

                IF V_SQL_LONG_TEXT IS NOT NULL THEN

                    V_RECEIVER_TEMP := V_TO_MAIL;
                    /* SET @v_receiver_temp ='kimyh8848@lgespartner.com' */

                    V_SQL_YN := 'Y';
                    IF V_CHECK = 0 THEN
                        V_HEAD_CONT := '';
                        V_HEAD_CONT := V_HEAD_CONT|| '<tr>';

                        IF V_COLUMN1 IS NOT NULL THEN
                            V_HEAD_CONT := V_HEAD_CONT|| '<th>' || V_COLUMN1 || '</th>';
                        END IF;
                        IF V_COLUMN2 IS NOT NULL THEN
                            V_HEAD_CONT := V_HEAD_CONT|| '<th>' || V_COLUMN2 || '</th>';
                        END IF;
                        IF V_COLUMN3 IS NOT NULL THEN
                            V_HEAD_CONT := V_HEAD_CONT|| '<th>' || V_COLUMN3 || '</th>';
                        END IF;
                        IF V_COLUMN4 IS NOT NULL THEN
                            V_HEAD_CONT := V_HEAD_CONT|| '<th>' || V_COLUMN4 || '</th>';
                        END IF;
                        IF V_COLUMN5 IS NOT NULL THEN
                            V_HEAD_CONT := V_HEAD_CONT|| '<th>' || V_COLUMN5 || '</th>';
                        END IF;

                        V_HEAD_CONT := V_HEAD_CONT|| '</tr>';
                        V_CHECK := V_CHECK + 1;
                    END IF;

                    V_BODY_CONT := V_BODY_CONT|| '<tr>';

                    IF V_COLUMN1 IS NOT NULL THEN
                        V_BODY_CONT := V_BODY_CONT|| '<td align=''Center''>' || REPLACE(V_SEGMENT1, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN2 IS NOT NULL THEN
                        V_BODY_CONT := V_BODY_CONT|| '<td align=''Center''>' || REPLACE(V_SEGMENT2, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN3 IS NOT NULL THEN
                        V_BODY_CONT := V_BODY_CONT|| '<td align=''Center''>' || REPLACE(V_SEGMENT3, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN4 IS NOT NULL THEN
                        V_BODY_CONT := V_BODY_CONT|| '<td align=''Center''>' || REPLACE(V_SEGMENT4, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN5 IS NOT NULL THEN
                        V_BODY_CONT := V_BODY_CONT|| '<td align=''Center''>' || REPLACE(V_SEGMENT5, CHR(10),' ') || '</td>';
                    END IF;

                    V_BODY_CONT := V_BODY_CONT|| '</tr>';

                    IF V_COLUMN1 IS NOT NULL THEN
                        V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<td align=''Center''>' || REPLACE(V_SEGMENT1, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN2 IS NOT NULL THEN
                        V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<td align=''Center''>' || REPLACE(V_SEGMENT2, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN3 IS NOT NULL THEN
                        V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<td align=''Center''>' || REPLACE(V_SEGMENT3, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN4 IS NOT NULL THEN
                        V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<td align=''Center''>' || REPLACE(V_SEGMENT4, CHR(10),' ') || '</td>';
                    END IF;
                    IF V_COLUMN5 IS NOT NULL THEN
                        V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<td align=''Center''>' || REPLACE(V_SEGMENT5, CHR(10),' ') || '</td>';
                    END IF;

                    V_BODY_CONT_TEMP := V_BODY_CONT_TEMP|| '<tr>';

                END IF;
            END IF;

            IF LENGTH(V_HEAD_CONT) > 0 THEN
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
                            <body>' ||'</br>'||
                                    '<b>' || REPLACE(V_BODY_CONTENTS, CHR(10), '<br>') || '</b>' ||
                                    '<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">'    ||
                                '<table style=''border-top:2px solid #c8294b; width:1450px;''>
                                <thead>' || V_HEAD_CONT ||'</thead>
                                <tbody>' || V_BODY_CONT || '</tbody>
                                </div>
                            </body>
                    </html>';

                V_BODY_CONTENTS := '';
                V_CHECK := 0;
                V_BODY_CONT := '';

            END IF;


--            PKG_SEND_MAIL.P_SEND_MAIL(V_RECEIVER_TEMP, V_MAIL_TITLE, V_TABLE_BODY, 'Y');
--            PKG_SEND_MAIL.P_SEND_MAIL(V_RECEIVER_TEMP, CASE WHEN SYS_CONTEXT('USERENV', 'DB_NAME') NOT LIKE 'OCGSCMP%' THEN 'DEV Oracle 개발서버 ' || V_MAIL_TITLE ELSE V_MAIL_TITLE END, V_TABLE_BODY, 'Y');
--
--            /* MAIL 발송 LOG 저장 */
--            SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(V_USE_TYPE_CODE, P_CATEGORY_ID, V_SEGMENT1, V_SEGMENT2, V_SEGMENT3, V_SEGMENT4
--              , V_SEGMENT5, V_SEGMENT6, V_SEGMENT7, V_SEGMENT8, V_SEGMENT9, V_SEGMENT10, ' ', V_RECEIVER_TEMP);
            V_GRP_KEY := TO_CHAR(DBMS_UTILITY.GET_HASH_VALUE(NVL(V_MAIL_TITLE, ' ') || CHR(1) || NVL(DBMS_LOB.SUBSTR(V_TABLE_BODY, 1000, 1), ' '), 0, 1073741824));

            IF V_RECEIVER_TEMP IS NULL THEN
                /* MAIL 발송 LOG 저장 */
                SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(V_USE_TYPE_CODE, P_CATEGORY_ID, V_SEGMENT1, V_SEGMENT2, V_SEGMENT3, V_SEGMENT4
                  , V_SEGMENT5, V_SEGMENT6, V_SEGMENT7, V_SEGMENT8, V_SEGMENT9, V_SEGMENT10, ' ', V_RECEIVER_TEMP);
            ELSE
                V_SLOT_NO := 1;
                LOOP
                    V_SLOT_KEY := V_GRP_KEY || '|' || TO_CHAR(V_SLOT_NO);

                    IF NOT V_LAST_SLOT.EXISTS(V_SLOT_KEY) THEN
                        V_SLOT_CNT                         := V_SLOT_CNT + 1;
                        V_SLOT(V_SLOT_CNT).TO_MAIL         := V_RECEIVER_TEMP;
                        V_SLOT(V_SLOT_CNT).MAIL_TITLE      := V_MAIL_TITLE;
                        V_SLOT(V_SLOT_CNT).TABLE_BODY      := V_TABLE_BODY;
                        V_SLOT(V_SLOT_CNT).USE_TYPE_CODE   := V_USE_TYPE_CODE;
                        V_SLOT(V_SLOT_CNT).SEGMENT1        := V_SEGMENT1;
                        V_SLOT(V_SLOT_CNT).SEGMENT2        := V_SEGMENT2;
                        V_SLOT(V_SLOT_CNT).SEGMENT3        := V_SEGMENT3;
                        V_SLOT(V_SLOT_CNT).SEGMENT4        := V_SEGMENT4;
                        V_SLOT(V_SLOT_CNT).SEGMENT5        := V_SEGMENT5;
                        V_LAST_SLOT(V_SLOT_KEY)            := V_SLOT_CNT;
                        EXIT;
                    END IF;

                    V_SLOT_IDX  := V_LAST_SLOT(V_SLOT_KEY);
                    V_SAME_BODY := ( V_SLOT(V_SLOT_IDX).TABLE_BODY IS NULL AND V_TABLE_BODY IS NULL );
                    IF NOT V_SAME_BODY AND V_SLOT(V_SLOT_IDX).TABLE_BODY IS NOT NULL AND V_TABLE_BODY IS NOT NULL THEN
                        V_SAME_BODY := ( DBMS_LOB.COMPARE(V_SLOT(V_SLOT_IDX).TABLE_BODY, V_TABLE_BODY) = 0 );
                    END IF;
                    V_SAME_BODY := V_SAME_BODY
                                   AND ( V_SLOT(V_SLOT_IDX).MAIL_TITLE = V_MAIL_TITLE
                                         OR ( V_SLOT(V_SLOT_IDX).MAIL_TITLE IS NULL AND V_MAIL_TITLE IS NULL ) );

                    IF V_SAME_BODY
                       AND INSTR(';' || V_SLOT(V_SLOT_IDX).TO_MAIL || ';', ';' || V_RECEIVER_TEMP || ';') > 0 THEN
                        EXIT;
                    ELSIF V_SAME_BODY
                       AND LENGTHB(V_SLOT(V_SLOT_IDX).TO_MAIL || ';' || V_RECEIVER_TEMP) <= C_TO_MAIL_MAX THEN
                        V_SLOT(V_SLOT_IDX).TO_MAIL := V_SLOT(V_SLOT_IDX).TO_MAIL || ';' || V_RECEIVER_TEMP;
                        EXIT;
                    END IF;

                    V_SLOT_NO := V_SLOT_NO + 1;
                END LOOP;
            END IF;

        END LOOP;

        FOR I IN 1 .. V_SLOT_CNT LOOP
            PKG_SEND_MAIL.P_SEND_MAIL(V_SLOT(I).TO_MAIL
                                    , CASE WHEN SYS_CONTEXT('USERENV', 'DB_NAME') NOT LIKE 'OCGSCMP%' THEN 'DEV Oracle 개발서버 ' || V_SLOT(I).MAIL_TITLE
                                           ELSE V_SLOT(I).MAIL_TITLE
                                      END
                                    , V_SLOT(I).TABLE_BODY
                                    , 'Y');

            /* MAIL 발송 LOG 저장 */
            SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG(V_SLOT(I).USE_TYPE_CODE, P_CATEGORY_ID, V_SLOT(I).SEGMENT1, V_SLOT(I).SEGMENT2, V_SLOT(I).SEGMENT3, V_SLOT(I).SEGMENT4
              , V_SLOT(I).SEGMENT5, V_SEGMENT6, V_SEGMENT7, V_SEGMENT8, V_SEGMENT9, V_SEGMENT10, ' ', SUBSTR(V_SLOT(I).TO_MAIL, 1, 100));
        END LOOP;

        /*========================================================================
        --BEGIN
        --	IF LEN(@v_head_cont) > 0
        --		BEGIN
        --			SET @TABLE_BODY = ''
        --			SET @TABLE_BODY = ' <html>
        --						<head>
        --								<title>Untitled Document</title>
        --								<style>
        --									* {margin:0;padding:0;}
        --									body {font-family:Malgun Gothic, Arial, Helvetica, sans-serif;font-size:12px;line-height:1.8;color:#333333;}
        --									table {border-collapse:collapse;width:100%;}
        --									table th {background:#f5f5f5;border-bottom:1px solid #e1e1e1;}
        --									table td {background:#fff;border-right:1px solid #e1e1e1;border-left:1px solid #e1e1e1;border-bottom:1px solid #e1e1e1;}
        --									table tbody th {border-left:1px solid #e1e1e1;text-align:right;padding:6px 8px;font-size:12px}
        --									table tbody td {padding:6px 8px;font-size:12px}
        --									table thead th {text-align:center;padding:3px;border-right:1px solid #e1e1e1;border-left:1px solid #e1e1e1; border-bottom:1px solid #d1d1d1;font-size:12px}
        --									.hori-table table thead td {text-align:center;padding:3px;}
        --									.hori-table table tbody td {text-align:center;padding:3px;}
        --									.vertical-table, .hori-table {margin-bottom:20px;}
        --								</style>
        --								</head>
        --								<body>' +'</br>'+
        --										'<b>' + REPLACE(ISNULL(@v_body_contents, ''), CHAR(10), '<br>') + '</b>' +
        --										'<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">'    +
        --									'<table style=''border-top:2px solid #c8294b; width:1450px;''>
        --									<thead>' + ISNULL(@v_head_cont,'') +'</thead>
        --									<tbody>' + ISNULL(@v_body_cont_temp, '') + '</tbody>
        --									</div>
        --								</body>
        --						</html>';
        --			-- 메일 발송
        --			EXEC SCM_ADM_MAIL_SEND
        --						--@v_to_mail
        --				    'kimyh8848@lgespartner.com'
        --					,@v_mail_title
        --					,@TABLE_BODY
        --					,'Y'
        --					;
        --			SET @v_body_contents = ''
        --			SET @v_check = 0
        --			SET @v_body_cont_temp = ''
        --			--MAIL 발송 LOG 저장
        --			EXEC SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG @v_use_type_code
        --							,@p_category_id
        --							,@v_segment1 ... @v_segment10
        --							,'' --p_send_pgm
        --							,'kimyh8848@lgespartner.com' --@v_to_mail;
        --		END
        --END
        ======================================================================== */


        V_LOG_TYPE := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    EXCEPTION
        WHEN OTHERS THEN

            V_ERROR_MESSAGE := SUBSTR(SQLERRM, 1, 1000);

            INSERT INTO SCM_SYS_LOG_BATCH ( PROGRAM_NAME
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
                   , NULL
                   , SYSDATE
                   , SYSDATE
                   , V_PROGRAM_NAME
                   , SYSDATE
                   , V_PROGRAM_NAME );

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                COMMIT WORK;
            END IF;

            /* MAIL 발송 LOG 저장 */
            SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('ERROR', P_CATEGORY_ID, 'MAIN ERROR', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', V_ERROR_MESSAGE, ' ');

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                COMMIT WORK;
            END IF;


            DBMS_OUTPUT.PUT_LINE('F');
            DBMS_OUTPUT.PUT_LINE('[' || TO_CHAR(SQLCODE) || ']' || SQLERRM);
    END;
END;