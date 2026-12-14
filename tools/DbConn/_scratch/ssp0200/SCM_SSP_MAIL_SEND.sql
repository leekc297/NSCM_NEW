PROCEDURE         SCM_SSP_MAIL_SEND
(
    P_REQUEST_NO     IN  VARCHAR2
   , P_REQUEST_STATUS IN  VARCHAR2
)
/*
 * Program ID   : SCM_SSP_MAIL_SEND
 * Description  : SSP MAIL 발송
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/03/06   ygkim   Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2018/05/29   ygkim   SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG 저장 시 에러나는 부분 수정
 * 2018/06/24   AYJ     [CSR ID:4017012] Shipment Request 자동 메일 개선 요청의 건
 * 2019/07/16   mcTheJ  [CSR ID:4044806] Model PIC 담당자 위임 기능 추가 - 위임자 메일 추가
 * 2019/07/16   mcTheJ  [CSR ID:4044806] Model PIC 담당자 위임 기능 추가 - 위임자 메일 내용 변경
 * 2024/01/15   jilee   ERP D/O 생성건 자가 반려 수정건
 * 2024/04/19   jilee   ERP 오류 회신 추가, Valid 추가
 * 2024/04/24   hsbang  Partial Approved(P) 추가, CATEGORY 추가
 * 2026.07.06   ZIONEX  [PJ202650304]  NextSCM Migration
 * 2026.11.02   ZIONEX  [PJ202650304]  MKT Owner · Nick Name 대소문자
 */
AS
    V_TO_MAIL               VARCHAR2(4000 CHAR);
    V_CATEGORY_ID           NUMBER;
    V_APPROVAL_ID           VARCHAR2(4000 CHAR);
    V_REQUEST_ID            VARCHAR2(4000 CHAR);
    V_MAIL_TITLE            VARCHAR2(4000 CHAR);
    V_BODY_CONTENTS         CLOB;

    V_BODY_TEXT             CLOB;
    V_HEAD_CONT             CLOB;
    V_A_BODY_CONTENTS       CLOB;
    TABLE_BODY              CLOB;
    P_HTML_YN               VARCHAR2(1 CHAR);

    V_DIVISION_ID           VARCHAR2(30 CHAR);
    V_ITEM_ID               VARCHAR2(50 CHAR);
    V_NICK_NAME             VARCHAR2(50 CHAR);
    V_FROM_SITE             VARCHAR2(30 CHAR);
    V_FROM_SITE_DESCRIPTION VARCHAR2(4000 CHAR);
    V_TO_SITE               VARCHAR2(30 CHAR);
    V_TO_SITE_DESCRIPTION   VARCHAR2(4000 CHAR);
    V_MTK_OWNER             VARCHAR2(4000 CHAR);
    V_INCOTERMS             VARCHAR2(10 CHAR);
    V_YYYYMMDD              VARCHAR2(10 CHAR);
    V_QTY                   VARCHAR2(4000 CHAR);
    V_TRANSPORT_MODE        VARCHAR2(50 CHAR);
    V_NEW_YYYYMMDD          VARCHAR2(10 CHAR);
    V_NEW_QTY               VARCHAR2(4000 CHAR);
    V_NEW_TRANSPORT_MODE    VARCHAR2(50 CHAR);
    V_LAST_UPDATE_DATE      VARCHAR2(50 CHAR);
    V_LAST_UPDATE_BY        VARCHAR2(4000 CHAR);

    V_CONFIRM_ID            VARCHAR2(50 CHAR);
    V_ERP_DO_NO             VARCHAR2(50 CHAR);
    V_VALID_YN              VARCHAR2(10 CHAR);

    /* LOG 용 변수 설정 */
    V_PROGRAM_NAME          VARCHAR2(150 CHAR) := 'SCM_SSP_MAIL_SEND';
    V_LOG_TYPE              VARCHAR2(30 CHAR); /* START/END/ERROR/... */
    N_LOG_COUNT             NUMBER := 0;
    V_LOG_MESSAGE           VARCHAR2(1000 CHAR);
    V_DESCRIPTION           VARCHAR2(500 CHAR);
    D_EVENT_DATE            DATE;

    /* 계산용 변수 */
    CHK                     NUMBER := 0; /* 쿼리결과 총 건수 */

    /* DECLARE @i INT=1 (LOOP용) */
    MAILCHKCNT              NUMBER := 0;


    V_DELEGATEE             VARCHAR2(4000 CHAR);


    V_ERROR_MESSAGE         VARCHAR2(1000 CHAR);
BEGIN


    V_TO_MAIL       := NULL;
    V_CATEGORY_ID   := 0;
    V_APPROVAL_ID   := NULL;
    V_REQUEST_ID    := NULL;
    V_MAIL_TITLE    := NULL;
    V_BODY_CONTENTS := NULL;

    /* 임시테이블 생성(출하 계획 승인) → GTT 초기화(DELETE) */
    DELETE
      FROM GT_SSP_APPROVED_MAILSEND;

    IF P_REQUEST_STATUS = 'Q' THEN /* 출하 계획 요청 */
        V_CATEGORY_ID := 14;
    ELSIF P_REQUEST_STATUS = 'A' THEN /* 출하 계획 승인 */
        V_CATEGORY_ID := 15;
    ELSIF P_REQUEST_STATUS = 'R' THEN /* 출하 계획 반려 */
        V_CATEGORY_ID := 16;
    ELSIF P_REQUEST_STATUS = 'S' THEN /* 출하 계획 자가반려 */
        V_CATEGORY_ID := 13;
    ELSIF P_REQUEST_STATUS = 'O' THEN /* 출하 계획 D/O 반려 */
        V_CATEGORY_ID := 11;
    ELSIF P_REQUEST_STATUS = 'E' THEN /* 출하 계획 ERP 반려 */
        V_CATEGORY_ID := 9;
    ELSIF P_REQUEST_STATUS = 'P' THEN /* 출하 계획 부분 승인 (2024.04.24, P 추가) */
        V_CATEGORY_ID := 10;
    END IF;

    /********************************************************************************
    * Mail Setup 메뉴에 등록된 메일 정보 조회
    ******************************************************************************* */
    FOR R IN (
        SELECT C.APPROVAL_USER                              AS APPROVAL_USER
             , C.REQUEST_USER                               AS REQUEST_USER
             , C.MAIL_TITLE || '[' || C.CHANGE_REQ_NO || ']' AS MAIL_TITLE
             , C.BODY_CONTENTS                              AS BODY_CONTENTS
          FROM (
                SELECT *
                  FROM (
                        SELECT A.APPROVAL_USER
                             , A.REQUEST_USER
                             , A.CHANGE_REQ_NO
                             , A.CHANGE_REQ_STATUS
                             , 'KO' AS LANGUAGE
                          FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
                             , SCM_ADM_USER_M U
                         WHERE UPPER(A.REQUEST_USER) = UPPER(U.USER_ID)
                           AND U.USE_YN = 'Y'
                       ) A
                     , (

                        SELECT A.USE_TYPE_CODE
                             , C.USER_ID
                             , E.USER_NM     AS USER_NAME
                             , E.USER_EML        AS EMAIL_ADDR
                             , E.USER_HPHN AS MOBILE_PHONE
                             , B.LANGUAGE_CODE
                             , B.MAIL_TITLE
                             , D.SEGMENT3     AS HEADER_CONTENTS
                             , CASE A.USE_TYPE_CODE WHEN 'MAIL' THEN REPLACE(B.MESSAGE_CONTENT, CHR(10), '<br><br>')
                                                    WHEN 'SMS' THEN B.MESSAGE_CONTENT END AS BODY_CONTENTS
                             , D.SEGMENT3     AS FOOT_CONTENTS
                             , A.SQL_LONG_TEXT
                          FROM SCM_ADM_RECIPIENT_LIST A
                          INNER JOIN SCM_ADM_RECIPIENT_MESSAGE B ON A.CATEGORY_ID = B.CATEGORY_ID
                          LEFT OUTER JOIN SCM_ADM_RECIPIENT_ASSIGN C ON B.CATEGORY_ID = C.CATEGORY_ID
                          INNER JOIN SCM_ADM_LOOKUP_MASTER_DETAIL D ON D.SEGMENT1 = B.LANGUAGE_CODE AND D.LOOKUP_TYPE = 'MAIL_HEADER_FOOT' AND D.VALID_YN = 'Y'
                          LEFT OUTER JOIN SCM_ADM_USER_M E ON B.LANGUAGE_CODE = E.LANG_CD AND UPPER(C.USER_ID) = UPPER(E.USER_ID)
                         WHERE A.CATEGORY_ID = V_CATEGORY_ID
                           AND A.VALID_YN = 'Y'
                       ) B
                 WHERE A.LANGUAGE = B.LANGUAGE_CODE
               ) C
         WHERE 1 = 1
           AND C.CHANGE_REQ_NO = P_REQUEST_NO
           AND C.CHANGE_REQ_STATUS = P_REQUEST_STATUS
    ) LOOP
        V_APPROVAL_ID   := R.APPROVAL_USER;
        V_REQUEST_ID    := R.REQUEST_USER;
        V_MAIL_TITLE    := R.MAIL_TITLE;
        V_BODY_CONTENTS := R.BODY_CONTENTS;
    END LOOP;

    /********************************************************************************
    * 출하 계획 요청 건 상세 내용
    ********************************************************************************/
    INSERT
      INTO GT_SSP_APPROVED_MAILSEND
         ( DIVISION_ID
         , ITEM_ID
         , NICK_NAME
         , FROM_SITE
         , FROM_SITE_DESCRIPTION
         , TO_SITE
         , TO_SITE_DESCRIPTION
         , MTK_OWNER
         , INCOTERMS
         , YYYYMMDD
         , QTY
         , TRANSPORT_MODE
         , NEW_YYYYMMDD
         , NEW_QTY
         , NEW_TRANSPORT_MODE
         , CONFIRM_ID
         , ERP_DO_NO
         , VALID
         , LAST_UPDATE_DATE
         , LAST_UPDATED_BY
         , "ROWNUM" )
    SELECT T0.DIVISION_ID
         , T0.ITEM_ID
         , T0.NICK_NAME
         , T0.FROM_SITE
         , T0.FROM_SITE_DESCRIPTION
         , T0.TO_SITE
         , T0.TO_SITE_DESCRIPTION
         , T0.MTK_OWNER
         , T0.INCOTERMS
         , T0.YYYYMMDD
         , T0.QTY
         , T0.TRANSPORT_MODE
         , T0.NEW_YYYYMMDD
         , T0.NEW_QTY
         , T0.NEW_TRANSPORT_MODE
         , T0.CONFIRM_ID
         , T0.ERP_DO_NO
         , T0.VALID
         , TO_CHAR(T0.LAST_UPDATE_DATE, 'YYYY-MM-DD HH24:MI:SS".000"') AS LAST_UPDATE_DATE
         /* [2026-10-07] NULL 전파를 원본과 맞춘다 (소급 교정 · 사용자 결정 「3번 = 전부」).
          * 원본 MSSQL : [dbo].[FN_GET_USER_NAME](X) + '(' + X + ')'
          *   그 함수는 스칼라 서브쿼리(`set @retVal = (select USER_NAME … where USER_ID = @str1 …)`)라
          *   **없는 ID 면 NULL** 을 돌려주고, `+` 가 NULL 을 전파해 **컬럼 전체가 NULL** 이 된다.
          * Oracle 은 `||` 라 이름만 빠지고 '(ID)' 가 남았다 — 2026-10-07 HSD 실측 :
          *   FN_GET_USER_NAME('ZZXNOUSER') = NULL · 식 결과 = '(ZZXNOUSER)'
          * 행 12(APPROVAL_NAME)·행 16(뷰 REQUESTOR)과 같은 형태로 맞춘다.
          * ★함수를 두 번 참조하게 된다 — Oracle 에 `||` 를 NULL 전파로 만드는 내장 수단이 없다.
          *   이 건은 발송 대상 행만 처리하므로 영향이 작다고 보지만, 성능이 문제되면
          *   인라인 뷰로 한 번만 계산하도록 바꿀 수 있다(구조 변경이라 별도 판단). */
         , CASE WHEN FN_GET_USER_NAME(T0.LAST_UPDATED_BY) IS NULL OR T0.LAST_UPDATED_BY IS NULL THEN NULL ELSE FN_GET_USER_NAME(T0.LAST_UPDATED_BY) || '(' || T0.LAST_UPDATED_BY || ')' END  AS LAST_UPDATED_BY
         , ROW_NUMBER() OVER (ORDER BY FN_ASIS_SORT_KEY(T0.DIVISION_ID), FN_ASIS_SORT_KEY(T0.ITEM_ID) , FN_ASIS_SORT_KEY(T0.FROM_SITE), FN_ASIS_SORT_KEY(T0.TO_SITE), FN_ASIS_SORT_KEY(T0.YYYYMMDD), FN_ASIS_SORT_KEY(T0.TRANSPORT_MODE) NULLS FIRST
                                     , FN_ASIS_SORT_KEY(T0.NICK_NAME) NULLS FIRST, FN_ASIS_SORT_KEY(SUBSTR(T0.FROM_SITE_DESCRIPTION, 1, 500)) NULLS FIRST
                                     , FN_ASIS_SORT_KEY(SUBSTR(T0.TO_SITE_DESCRIPTION, 1, 500)) NULLS FIRST, FN_ASIS_SORT_KEY(SUBSTR(T0.MTK_OWNER, 1, 500)) NULLS FIRST
                                     , FN_ASIS_SORT_KEY(T0.INCOTERMS) NULLS FIRST, FN_ASIS_SORT_KEY(T0.QTY) NULLS FIRST, FN_ASIS_SORT_KEY(T0.NEW_YYYYMMDD) NULLS FIRST
                                     , FN_ASIS_SORT_KEY(T0.NEW_QTY) NULLS FIRST, FN_ASIS_SORT_KEY(T0.NEW_TRANSPORT_MODE) NULLS FIRST, FN_ASIS_SORT_KEY(T0.CONFIRM_ID) NULLS FIRST
                                     , FN_ASIS_SORT_KEY(T0.ERP_DO_NO) NULLS FIRST, FN_ASIS_SORT_KEY(T0.VALID) NULLS FIRST) AS "ROWNUM"
      FROM (

            SELECT D.DIVISION_ID
                 , D.ITEM_ID
                 , NVL(FN_GET_ITEM_NICKNAME(D.DIVISION_ID, D.ITEM_ID), FN_GET_ITEM_NICKNAME(D.DIVISION_ID, UPPER(D.ITEM_ID))) AS NICK_NAME  /*  2026.11.02 ZIONEX */
                 , D.FROM_SITE
                 , FN_GET_SCM_SITE_DESCRIPTION( D.DIVISION_ID , D.FROM_SITE )  AS FROM_SITE_DESCRIPTION
                 , D.TO_SITE
                 , FN_GET_SCM_SITE_DESCRIPTION( D.DIVISION_ID , D.TO_SITE )    AS TO_SITE_DESCRIPTION
                 , DBMS_LOB.SUBSTR(FN_GET_SSP_MKT_OWNER_NAME(S.OWNER, ',', 'KO'), 4000, 1) AS MTK_OWNER
                 , D.INCOTERMS
                 , SUBSTR(D.YYYYMMDD,1,4) || '-' || SUBSTR(D.YYYYMMDD,5,2) || '-' || SUBSTR(D.YYYYMMDD,7,2) AS YYYYMMDD
                 , REPLACE(REPLACE(TO_CHAR(D.QTY, 'FM999,999,999,999,990.00'), '.00', ''), CHR(10), ' ') AS QTY
                 , D.TRANSPORT_MODE
                 , SUBSTR(D.NEW_YYYYMMDD,1,4) || '-' || SUBSTR(D.NEW_YYYYMMDD,5,2) || '-' || SUBSTR(D.NEW_YYYYMMDD,7,2) AS NEW_YYYYMMDD
                 , REPLACE(REPLACE(TO_CHAR(D.NEW_QTY, 'FM999,999,999,999,990.00'), '.00', ''), CHR(10), ' ') AS NEW_QTY
                 , D.NEW_TRANSPORT_MODE
                 , D.PROJECT_CODE
                 , H.APPROVAL_DEPT
                 , CASE WHEN P_REQUEST_STATUS = 'A' THEN H.APPROVAL_TIME
                        WHEN P_REQUEST_STATUS = 'R' THEN H.APPROVAL_TIME
                    ELSE H.LAST_UPDATE_DATE END AS LAST_UPDATE_DATE
                 , CASE WHEN P_REQUEST_STATUS = 'A' THEN CASE WHEN H.DELEGATEE_USER IS NULL THEN H.APPROVAL_USER ELSE H.DELEGATEE_USER END
                        WHEN P_REQUEST_STATUS = 'R' THEN CASE WHEN H.DELEGATEE_USER IS NULL THEN H.APPROVAL_USER ELSE H.DELEGATEE_USER END
                    ELSE H.LAST_UPDATED_BY END AS LAST_UPDATED_BY
                 , NVL(C.CONFIRM_ID, '-') AS CONFIRM_ID
                 , NVL(C.ERP_DO_NO, '-')  AS ERP_DO_NO
                 , D.VALID_YN AS VALID
              FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ H
              JOIN SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE D
                ON H.CHANGE_REQ_NO = D.CHANGE_REQ_NO
                   /* jilee Valid 해제 */
                   /* AND D.VALID_YN = 'Y' */
              LEFT OUTER JOIN  SCM_MST_SITE_ITEM S
                ON  S.DIVISION_ID  = CASE WHEN D.DIVISION_ID = 'EE' THEN D.ORIGIN_TO_DIVISION_ID ELSE D.DIVISION_ID END
               AND  UPPER(S.SCM_SITE_ID)  = UPPER(D.TO_SITE)
               AND  UPPER(S.ITEM_ID)      = UPPER(D.ITEM_ID)  /*  2026.11.02 ZIONEX */
               AND  UPPER(S.PROJECT_CODE) = UPPER(D.PROJECT_CODE)  /*  2026.11.02 ZIONEX */
              LEFT OUTER JOIN SSP_ANL_SHIP_CONFIRM C
                ON C.CONFIRM_ID = D.CONFIRM_ID
             WHERE  1 = 1
               AND    H.CHANGE_REQ_STATUS = P_REQUEST_STATUS
               AND    H.CHANGE_REQ_NO =  P_REQUEST_NO
           ) T0
     GROUP BY T0.DIVISION_ID
            , T0.ITEM_ID
            , T0.NICK_NAME
            , T0.FROM_SITE
            , T0.FROM_SITE_DESCRIPTION
            , T0.TO_SITE
            , T0.TO_SITE_DESCRIPTION
            , T0.MTK_OWNER
            , T0.INCOTERMS
            , T0.YYYYMMDD
            , T0.QTY
            , T0.TRANSPORT_MODE
            , T0.NEW_YYYYMMDD
            , T0.NEW_QTY
            , T0.NEW_TRANSPORT_MODE
            , T0.CONFIRM_ID
            , T0.ERP_DO_NO
            , T0.VALID
            , T0.LAST_UPDATE_DATE
            , T0.LAST_UPDATED_BY
     ORDER BY T0.DIVISION_ID
            , UPPER(REPLACE(REPLACE(T0.ITEM_ID, '-', ''), '_', '/'))  /*  2026.11.02 ZIONEX */
            , UPPER(REPLACE(REPLACE(T0.FROM_SITE, '-', ''), '_', '/'))  /*  2026.11.02 ZIONEX */
            , UPPER(REPLACE(REPLACE(T0.TO_SITE, '-', ''), '_', '/'))  /*  2026.11.02 ZIONEX */
            , T0.YYYYMMDD
            , T0.TRANSPORT_MODE;

    SELECT COUNT(*)
      INTO CHK
      FROM GT_SSP_APPROVED_MAILSEND;

    /********************************************************************************
    * 출하 계획 요청 건 상세 내용 테이블 만들기
    ********************************************************************************/
    V_HEAD_CONT := '';
    V_HEAD_CONT := V_HEAD_CONT || '<tr>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'Div' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'Model' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'Nick Name' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'From Site' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'To Site' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'MKT Owner' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th rowspan=''2''>' || 'Incoterms' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th colspan=''3''>' || 'Old' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th colspan=''3''>' || 'New' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th colspan=''3''>' || 'Common' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '</tr>';
    V_HEAD_CONT := V_HEAD_CONT || '<tr>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''90px''>' || 'Shipment Date' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''90px''>' || 'Shipment Qty' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''80px''>' || 'Trans Mode' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''90px''>' || 'Shipment Date' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''90px''>' || 'Shipment Qty' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''80px''>' || 'Trans Mode' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''80px''>' || 'Confirm Id' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''80px''>' || 'Delivery Order' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '<th width=''80px''>' || 'Approved List' || '</th>';
    V_HEAD_CONT := V_HEAD_CONT || '</tr>';

    V_A_BODY_CONTENTS := '';
    V_BODY_TEXT := '';

    MAILCHKCNT := MAILCHKCNT + 1; /* 한 행 FETCH시 마다 +1 */

    /* 첫 행 FETCH (0행이면 이전값 유지 : FOR 루프로 등가 구현) */
    FOR R IN (
        SELECT DIVISION_ID
             , ITEM_ID
             , NICK_NAME
             , FROM_SITE
             , FROM_SITE_DESCRIPTION
             , TO_SITE
             , TO_SITE_DESCRIPTION
             , MTK_OWNER
             , INCOTERMS
             , YYYYMMDD
             , QTY
             , TRANSPORT_MODE
             , NEW_YYYYMMDD
             , NEW_QTY
             , NEW_TRANSPORT_MODE
             , CONFIRM_ID
             , ERP_DO_NO
             , VALID
             , LAST_UPDATE_DATE
             , LAST_UPDATED_BY
          FROM GT_SSP_APPROVED_MAILSEND
         WHERE "ROWNUM" = MAILCHKCNT
    ) LOOP
        V_DIVISION_ID           := R.DIVISION_ID;
        V_ITEM_ID               := R.ITEM_ID;
        V_NICK_NAME             := R.NICK_NAME;
        V_FROM_SITE             := R.FROM_SITE;
        V_FROM_SITE_DESCRIPTION := R.FROM_SITE_DESCRIPTION;
        V_TO_SITE               := R.TO_SITE;
        V_TO_SITE_DESCRIPTION   := R.TO_SITE_DESCRIPTION;
        V_MTK_OWNER             := R.MTK_OWNER;
        V_INCOTERMS             := R.INCOTERMS;
        V_YYYYMMDD              := R.YYYYMMDD;
        V_QTY                   := R.QTY;
        V_TRANSPORT_MODE        := R.TRANSPORT_MODE;
        V_NEW_YYYYMMDD          := R.NEW_YYYYMMDD;
        V_NEW_QTY               := R.NEW_QTY;
        V_NEW_TRANSPORT_MODE    := R.NEW_TRANSPORT_MODE;
        V_CONFIRM_ID            := R.CONFIRM_ID;
        V_ERP_DO_NO             := R.ERP_DO_NO;
        V_VALID_YN              := R.VALID;
        V_LAST_UPDATE_DATE      := R.LAST_UPDATE_DATE;
        V_LAST_UPDATE_BY        := R.LAST_UPDATED_BY;
    END LOOP;

    /* WHILE @@FETCH_STATUS = 0 */
    WHILE MAILCHKCNT <= CHK + 1
    LOOP

        IF MAILCHKCNT = 1 THEN
            V_BODY_TEXT := CASE WHEN V_LAST_UPDATE_BY IS NULL OR V_LAST_UPDATE_DATE IS NULL THEN NULL ELSE V_BODY_TEXT || 'Last updated by : ' || V_LAST_UPDATE_BY || '    Last update Date : ' || V_LAST_UPDATE_DATE || '</br>' END;
        END IF;

        IF (MAILCHKCNT = CHK + 1) THEN

            TABLE_BODY := '';
            TABLE_BODY := ' <html>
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
                        '<b>' || REPLACE(V_BODY_CONTENTS, CHR(10), '<br>') || '</b>' || '</br>' || '</br>' ||
                        '<b>' || REPLACE(V_BODY_TEXT, CHR(10), '<br>') || '</b>' ||
/*                      '<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">'    || '</br>' || */
                    '<table style=''border-top:2px solid #c8294b; width:1200px;''>
                    <thead>' || V_HEAD_CONT || '</thead>
                    <tbody>' || V_A_BODY_CONTENTS || '</tbody>
                    </div>
                </body>
            </html>';
        END IF;

        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<tr>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_DIVISION_ID, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_ITEM_ID, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_NICK_NAME, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_FROM_SITE_DESCRIPTION, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_TO_SITE_DESCRIPTION, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_MTK_OWNER, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_INCOTERMS, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td align=''center''>' || REPLACE(V_YYYYMMDD, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td align=''right''>' || REPLACE(V_QTY, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_TRANSPORT_MODE, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td align=''center''>' || REPLACE(V_NEW_YYYYMMDD, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td align=''right''>' || REPLACE(V_NEW_QTY, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_NEW_TRANSPORT_MODE, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_CONFIRM_ID, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_ERP_DO_NO, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '<td>' || REPLACE(V_VALID_YN, CHR(10), ' ') || '</td>';
        V_A_BODY_CONTENTS := V_A_BODY_CONTENTS || '</tr>';

        MAILCHKCNT := MAILCHKCNT + 1;

        FOR R IN (
            SELECT DIVISION_ID
                 , ITEM_ID
                 , NICK_NAME
                 , FROM_SITE
                 , FROM_SITE_DESCRIPTION
                 , TO_SITE
                 , TO_SITE_DESCRIPTION
                 , MTK_OWNER
                 , INCOTERMS
                 , YYYYMMDD
                 , QTY
                 , TRANSPORT_MODE
                 , NEW_YYYYMMDD
                 , NEW_QTY
                 , NEW_TRANSPORT_MODE
                 , CONFIRM_ID
                 , ERP_DO_NO
                 , VALID
                 , LAST_UPDATE_DATE
                 , LAST_UPDATED_BY
              FROM GT_SSP_APPROVED_MAILSEND
             WHERE "ROWNUM" = MAILCHKCNT
        ) LOOP
            V_DIVISION_ID           := R.DIVISION_ID;
            V_ITEM_ID               := R.ITEM_ID;
            V_NICK_NAME             := R.NICK_NAME;
            V_FROM_SITE             := R.FROM_SITE;
            V_FROM_SITE_DESCRIPTION := R.FROM_SITE_DESCRIPTION;
            V_TO_SITE               := R.TO_SITE;
            V_TO_SITE_DESCRIPTION   := R.TO_SITE_DESCRIPTION;
            V_MTK_OWNER             := R.MTK_OWNER;
            V_INCOTERMS             := R.INCOTERMS;
            V_YYYYMMDD              := R.YYYYMMDD;
            V_QTY                   := R.QTY;
            V_TRANSPORT_MODE        := R.TRANSPORT_MODE;
            V_NEW_YYYYMMDD          := R.NEW_YYYYMMDD;
            V_NEW_QTY               := R.NEW_QTY;
            V_NEW_TRANSPORT_MODE    := R.NEW_TRANSPORT_MODE;
            V_CONFIRM_ID            := R.CONFIRM_ID;
            V_ERP_DO_NO             := R.ERP_DO_NO;
            V_VALID_YN              := R.VALID;
            V_LAST_UPDATE_DATE      := R.LAST_UPDATE_DATE;
            V_LAST_UPDATE_BY        := R.LAST_UPDATED_BY;
        END LOOP;

    END LOOP;


    BEGIN
        /* 시작 LOG */
        V_LOG_TYPE := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        IF P_REQUEST_STATUS = 'Q' THEN /* 출하 계획 요청 */
            V_TO_MAIL := CASE WHEN V_APPROVAL_ID IS NOT NULL THEN V_APPROVAL_ID || '@lgensol.com' END;
        ELSIF P_REQUEST_STATUS IN ('A','P') THEN /* 출하 계획 승인(2024.04.24, P 추가) */
            V_TO_MAIL := CASE WHEN V_REQUEST_ID IS NOT NULL THEN V_REQUEST_ID || '@lgensol.com' END;
        ELSIF P_REQUEST_STATUS = 'R' OR P_REQUEST_STATUS = 'O' OR P_REQUEST_STATUS = 'E' THEN /* 출하 계획 반려 */
            V_TO_MAIL := CASE WHEN V_REQUEST_ID IS NOT NULL THEN V_REQUEST_ID || '@lgensol.com' END;
        ELSIF P_REQUEST_STATUS = 'S' THEN /* 출하 계획 자가반려 */
            V_TO_MAIL := CASE WHEN V_APPROVAL_ID IS NOT NULL THEN V_APPROVAL_ID || '@lgensol.com' END;
        END IF;

        V_BODY_CONTENTS := TABLE_BODY;
        P_HTML_YN := 'Y';


        IF V_TO_MAIL IS NOT NULL THEN
        PKG_SEND_MAIL.P_SEND_MAIL_CLOB(
                V_TO_MAIL
/*                , V_MAIL_TITLE */
                , CASE WHEN SYS_CONTEXT('USERENV', 'DB_NAME') NOT LIKE 'OCGSCMP%' THEN 'DEV Oracle 개발서버 ' || V_MAIL_TITLE ELSE V_MAIL_TITLE END
                , V_BODY_CONTENTS
                , P_HTML_YN
                );
        END IF;

        /* //대리자 검색================================================================================= */
        IF P_REQUEST_STATUS = 'Q' OR P_REQUEST_STATUS = 'S' THEN /* 출하 계획 요청 or 출하 계획 자가반려 */
            V_DELEGATEE := NULL;
            BEGIN
                SELECT DELEGATEE_ID
                  INTO V_DELEGATEE
                  FROM (
                        SELECT A.DELEGATEE_ID
                          FROM SSP_MST_DELEGATE A
                         WHERE A.DIVISION_ID = V_DIVISION_ID
                           AND UPPER(A.USER_ID) = UPPER(V_APPROVAL_ID)
                           AND A.VALID_YN = 'Y'
                           AND TO_CHAR(SYSDATE, 'YYYYMMDD') BETWEEN A.FROM_DATE AND A.TO_DATE
                         GROUP BY A.DELEGATEE_ID
                       )
                 WHERE ROWNUM = 1;
            EXCEPTION WHEN NO_DATA_FOUND THEN V_DELEGATEE := NULL;
            END;
            IF V_DELEGATEE IS NOT NULL THEN
                V_TO_MAIL := V_DELEGATEE || '@lgensol.com';


                PKG_SEND_MAIL.P_SEND_MAIL_CLOB(
                        V_TO_MAIL
/*                        , V_MAIL_TITLE */
                        , CASE WHEN SYS_CONTEXT('USERENV', 'DB_NAME') NOT LIKE 'OCGSCMP%' THEN 'DEV Oracle 개발서버 ' || V_MAIL_TITLE ELSE V_MAIL_TITLE END
                        , V_BODY_CONTENTS
                        , P_HTML_YN
                        );
            END IF;
        END IF;
        /* /////////////////////////////////////////////////////////////////////////////////////////////////// */

        IF LENGTH(V_BODY_CONTENTS) > 100 THEN
            V_BODY_CONTENTS := SUBSTR(V_BODY_CONTENTS, 1, 100);
        END IF;

        /* MAIL 발송 LOG 저장 */
        SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('MAIL'
                        , V_CATEGORY_ID
                        , SUBSTR(V_MAIL_TITLE, 1, 100)
                        , V_BODY_CONTENTS
                        , ''
                        , ''
                        , ''
                        , ''
                        , ''
                        , ''
                        , ''
                        , ''
                        , '' /* p_send_pgm */
                        , SUBSTR(V_TO_MAIL, 1, 150));

        V_LOG_TYPE := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := '';
        D_EVENT_DATE := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


    EXCEPTION

        WHEN OTHERS THEN


            V_ERROR_MESSAGE := SQLERRM;
            INSERT
              INTO SCM_SYS_LOG_BATCH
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
                   , NULL
                   , SYSTIMESTAMP
                   , SYSTIMESTAMP
                   , V_PROGRAM_NAME
                   , SYSTIMESTAMP
                   , V_PROGRAM_NAME );

            IF DBMS_TRANSACTION.LOCAL_TRANSACTION_ID IS NOT NULL THEN
                COMMIT;
            END IF;

            /* error코드, error 메시지 반환 (호출부 결과셋 미소비 → DBMS_OUTPUT, H-9b) */
            DBMS_OUTPUT.PUT_LINE('F');
            DBMS_OUTPUT.PUT_LINE('[' || TO_CHAR(SQLCODE) || ']' || V_ERROR_MESSAGE);

    END;

    /* 임시테이블 삭제 → GTT 정리(DELETE) */
    DELETE
      FROM GT_SSP_APPROVED_MAILSEND;
END;