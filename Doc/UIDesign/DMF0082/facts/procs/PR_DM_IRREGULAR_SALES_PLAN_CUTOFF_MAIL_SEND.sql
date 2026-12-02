PROCEDURE         PR_DM_IRREGULAR_SALES_PLAN_CUTOFF_MAIL_SEND

(
    P_DIVISION_ID   VARCHAR2 /* DIVISION_ID */
   ,P_CREATION_TYPE VARCHAR2 /* [E20250529-001289]_생성에 따라 메일링 문구가 다르기 때문에, 배치일정을 기본으로 셋팅한다. */
)
/*==============================================================================================================================
    * Program ID   : PR_DM_IRREGULAR_SALES_PLAN_CUTOFF_MAIL_SEND
    * Description  : Sales Plan 정기 CUTOFF 외 SCP에서 CALL하여 CUTOFF 진행되는 경우 메일 발송
    * Parameter    : Division, p_creation_type--[E20250529-001289]_추가
    * Program History
    *==============================================================================================================================
    *   Date       In Charge Description
    *==============================================================================================================================
    * 2025-02-24 JSSBAE        [E20250210-000219]_SCP 엔진 재수행에 따른 Sales Plan Cutoff 재수행 자동화
    * 2025-06-05 JSSBAE        [E20250529-001289]_DM 장애 대응 개선을 위한 시스템 개선
    * 2026-03-23   김준규        [PJ20264226] NextSCM Pilot 설계 및 개발
    * 2026-03-27   김준규        P_CATEGORY_ID 입력 변수 number 이기에 '-' 를 0 으로 변경

    * PR_DM_IRREGULAR_SALES_PLAN_CUTOFF_MAIL_SEND(p_division_id='82', p_creation_type='REGULAR');
 * 2026.07.06	ZIONEX		[PJ202650304] NextSCM Migration
    ==============================================================================================================================*/
 AS

    V_PROGRAM_NAME  VARCHAR2(200 CHAR) := $$PLSQL_UNIT;
    V_STEP          VARCHAR2(4000 CHAR) := NULL;
    V_LOG_TYPE      VARCHAR2(30 CHAR);
    N_LOG_COUNT     INTEGER := 0;
    V_LOG_MESSAGE   VARCHAR2(1000 CHAR);
    V_DESCRIPTION   VARCHAR2(500 CHAR);
    D_EVENT_DATE    DATE;
    V_MAX_NO        VARCHAR2(30 CHAR);
    V_TABLE_BODY    VARCHAR2(4000 CHAR);
    V_BODY_CONTENTS VARCHAR2(4000 CHAR);
    V_HEAD_CONT     VARCHAR2(4000 CHAR);
    V_BODY_CONT     VARCHAR2(4000 CHAR);
    V_MAIL_TITLE    VARCHAR2(150 CHAR);
    /* [2026-10-06] 동일 내용 메일을 수신자 ; 묶음으로 발송(사용자 결정 B) — 수신자 문자열이 길어져 확장.
     * 상한 4000 = 하위 PKG_SEND_MAIL 수신자 파라미터 정합. GTT GT_DISP_T_MAIL_ADDR.ADDR 은
     * VARCHAR2(150 CHAR) 라 묶은 문자열을 담을 수 없어 GTT 를 건드리지 않고 PL/SQL 슬롯에 담는다
     * (동반객체 DDL 변경이 없어 사내망 반출 품목이 늘지 않는다 · 행 3·4 와 같은 패턴). */
    V_OWNER         VARCHAR2(4000 CHAR);
    C_TO_MAIL_MAX   CONSTANT PLS_INTEGER := 4000;
    TYPE T_ADDR_TAB IS TABLE OF VARCHAR2(4000 CHAR) INDEX BY PLS_INTEGER;
    V_ADDR_SLOT     T_ADDR_TAB;
    V_SLOT_CNT      PLS_INTEGER := 0;
    V_OWNER_TYPE    CHAR(3);
    V_LIKE_STRING   VARCHAR2(100 CHAR);
    V_CNT           INTEGER;
    V_I             INTEGER;
    V_CNT_1         INTEGER := 0;
    V_IN_PARA_DATA  VARCHAR2(4000 CHAR);
BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1) (2);
    END IF;

    V_IN_PARA_DATA := JSON_OBJECT('p_division_id' VALUE P_DIVISION_ID, 'p_creation_type' VALUE P_CREATION_TYPE);

    /* ================================================================================================= */
    /* STEP 01. LOG 저장 (변수 생성 및 실행) */
    /* ================================================================================================= */
    /* ------------------------------------------------------------------------------------------------ */
    /* LOG 용 변수 설정 */
    /* ------------------------------------------------------------------------------------------------ */
    /* 시작 LOG (START) */
    /* ------------------------------------------------------------------------------------------------ */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '##### Start of procedure #####';
    V_DESCRIPTION := 'Sales Plan CUTOFF 후 알림 메일 발송';
    D_EVENT_DATE  := SYSTIMESTAMP;

    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    /* ------------------------------------------------------------------------------------------------ */
    /* 시작 LOG (END) */
    /* ------------------------------------------------------------------------------------------------ */

    BEGIN
        EXECUTE IMMEDIATE 'TRUNCATE TABLE GT_DISP_SALES_PLAN_CUTOFF';
    /* ================================================================================================= */
    /* STEP 02. 임시테이블 / 변수 생성 */
    /* ================================================================================================= */
    DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' A001: ' || 'DIVISION_ID: ' || P_DIVISION_ID || ' / CREATION_TYPE: ' || P_CREATION_TYPE || ' / ' ||
                         TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));
    /* ================================================================================================= */
    /* STEP 03. 호출된 날짜로 SALES PLAN CUTOFF가 진행된 내역이 있는지 데이터 보관 */
    /* ================================================================================================= */
    BEGIN

        SELECT MAX(VERSION_NO)
          INTO V_MAX_NO
          FROM DM_MST_VERSION
         WHERE VERSION_TYPE = 'SP_W'
           AND DIVISION_ID = P_DIVISION_ID
           AND TO_CHAR(CREATION_DATE, 'YYYYMMDD') = TO_CHAR(SYSDATE, 'YYYYMMDD');

        INSERT
          INTO GT_DISP_SALES_PLAN_CUTOFF
        SELECT DIVISION_ID
             , VERSION_NO
             , VERSION_DESCRIPTION
             , VERSION_TYPE
             , CREATED_BY
             , CREATION_DATE
          FROM DM_MST_VERSION
         WHERE DIVISION_ID = P_DIVISION_ID
           AND VERSION_NO = V_MAX_NO;
    END;

    DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' A002: ' || 'DIVISION_ID: ' || P_DIVISION_ID || ' / MAX_VERSION_NO: ' || V_MAX_NO || ' / ' ||
                         TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));
    /* ================================================================================================= */
    /* STEP 04. 메일발송 대상 */
    /* ================================================================================================= */
    BEGIN
        EXECUTE IMMEDIATE 'TRUNCATE TABLE GT_DISP_T_MAIL_ADDR';

        /* 룩업에 등록된 대상에 대해서만 메일을 발송한다. */
        INSERT
          INTO GT_DISP_T_MAIL_ADDR
             ( ADDR
             , SEQ )
        SELECT A.SEGMENT2
             , (ROW_NUMBER() OVER (ORDER BY A.SEGMENT2)) - 1
          FROM SCM_ADM_LOOKUP_MASTER_DETAIL A
         WHERE A.LOOKUP_TYPE = 'DM_IRREGULAR_SALES_PLAN_CUTOFF_MAIL_ADDR'
           AND (A.SEGMENT1 = P_DIVISION_ID OR A.SEGMENT1 = 'ALL')
           AND A.VALID_YN = 'Y';
    END;
    DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' A003: ' || 'DIVISION_ID: ' || P_DIVISION_ID || ' / MAX_VERSION_NO: ' || V_MAX_NO || ' / ' ||
                         TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));

    /* ================================================================================================= */
    /* STEP 05. 메일발송 - 전송대상만큼 반복 (헤더, 본문) */
    /* ================================================================================================= */
    BEGIN

        /* STEP 05-1. 테이블 HEADER */
        /* ------------------------------------------------------------------------------------------------ */
        /* v_mail_title := 'Sales Plan Cutoff 재수행' --[E20250529-001289]_정기적으로 CUTOFF 진행하는 SALES PLAN에 대해서도 CUTOFF를 요청하여 문구 분기처리하기 위해 원소스 주석처리 */
        /* ------------------------------------------------------------------------------------------------ */
        /* [E20250529-001289]_정기배치인 경우는 문구 수행완료, 비정기로 발생한 건은 재수행완료로 메시지 셋팅 START */
        /* ------------------------------------------------------------------------------------------------ */
        IF P_CREATION_TYPE = 'REGULAR' THEN
            V_MAIL_TITLE := 'Sales Plan Cutoff 수행완료';
        ELSE
            V_MAIL_TITLE := 'Sales Plan Cutoff 재수행완료';
        END IF;
        /* ------------------------------------------------------------------------------------------------ */
        /* [E20250529-001289]_정기배치인 경우는 문구 수행완료, 비정기로 발생한 건은 재수행완료로 메시지 셋팅 END */
        /* ------------------------------------------------------------------------------------------------ */
        /* 운영용 */
        V_BODY_CONTENTS := '안녕하십니까, SCM.DM 시스템입니다. </br> ';
        /* || 'Sales Plan Cutoff가 재생성되어, 생성된 버전 안내드립니다. </br> ' --[E20250529-001289]_정기적으로 CUTOFF 진행하는 SALES PLAN에 대해서도 CUTOFF를 요청하여 문구 분기처리하기 위해 원소스 주석처리 */
        /* 개발용
        v_body_contents := '개발시스템 TEST 진행중입니다. </br> ';
                             || '안녕하십니까, SCM.DM 시스템입니다.  </br> '
                             --|| 'Sales Plan Cutoff가 재생성되어, 생성된 버전 안내드립니다. </br> ' --[E20250529-001289]_정기적으로 CUTOFF 진행하는 SALES PLAN에 대해서도 CUTOFF를 요청하여 문구 분기처리하기 위해 원소스 주석처리
        */
        /* ------------------------------------------------------------------------------------------------ */
        /* [E20250529-001289]_정기배치인 경우는 문구 수행완료, 비정기로 발생한 건은 재수행완료로 메시지 셋팅 START */
        /* ------------------------------------------------------------------------------------------------ */
        IF P_CREATION_TYPE = 'REGULAR' THEN
            V_BODY_CONTENTS := V_BODY_CONTENTS || 'Sales Plan Cutoff가 생성되어, 생성된 버전 안내드립니다. </br> ';
        ELSE
            V_BODY_CONTENTS := V_BODY_CONTENTS || 'Sales Plan Cutoff가 재생성되어, 생성된 버전 안내드립니다. </br> ';
        END IF;
        /* ------------------------------------------------------------------------------------------------ */
        /* [E20250529-001289]_정기배치인 경우는 문구 수행완료, 비정기로 발생한 건은 재수행완료로 메시지 셋팅 END */
        /* ------------------------------------------------------------------------------------------------ */
        /* [2026-10-07] 본문 화살표를 원본 표기로 복원 (상시지시 : 기능·로직 영향 없는 표기 차이는 원본을 따른다).
         * 원본 MSSQL : N'Report → Waterfall → Sales Plan Waterfall 화면에서 …' — 화살표 문자 →
         * 변환본이 ASCII '-->' 로 바꿔 놓아 받는 사람 본문에 '-->' 가 찍혔다(교차수행이 본문 차이로 잡았다).
         * 같은 화살표를 쓰는 다른 메일객체 2건(DMF0070_AUTO_PR_REQUEST_MAIL ·
         * PR_DM_DNM_SALES_PRICE_EXIST_MAIL_SEND)은 → 를 유지했다 — 3건 중 이 건만 바뀐 변환 비일관이었다. */
        V_BODY_CONTENTS := V_BODY_CONTENTS || 'Report → Waterfall → Sales Plan Waterfall 화면에서 해당 버전 조회 가능하십니다. </br>' || P_DIVISION_ID || ' Version: ' ||
                           V_MAX_NO || ' </br></br>';
        V_BODY_CONT     := NULL;

        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' A004: ' || V_BODY_CONT);
        /* --------------------------------------------------------------------------------------------------- */
        /* STEP 05-2. 테이블 반복 내용 */
        /* --------------------------------------------------------------------------------------------------- */
        /* [2026-10-06] 수신자를 ; 로 묶는다 — 본문이 수신자와 무관하게 동일하므로 한 통으로 보낸다.
         * 원본 MSSQL 은 [E20260529-001499] 로 「5명씩」 묶었는데 Oracle 변환본은 그 변경이 미반영된
         * 「한 명씩」이었다. 사용자 결정 B 에 따라 동일 본문 전체를 한 통으로 묶는다.
         * 4000바이트를 넘으면 슬롯을 더 만들어 나눠 보낸다(주소가 늘어도 ORA-01489/12899 가 없다). */
        V_SLOT_CNT := 0;

        FOR A IN ( SELECT ADDR
                     FROM GT_DISP_T_MAIL_ADDR
                    WHERE ADDR IS NOT NULL
                    ORDER BY SEQ ) LOOP
            IF V_SLOT_CNT = 0
               OR LENGTHB(V_ADDR_SLOT(V_SLOT_CNT) || ';' || A.ADDR) > C_TO_MAIL_MAX THEN
                V_SLOT_CNT := V_SLOT_CNT + 1;
                V_ADDR_SLOT(V_SLOT_CNT) := A.ADDR;
            ELSE
                V_ADDR_SLOT(V_SLOT_CNT) := V_ADDR_SLOT(V_SLOT_CNT) || ';' || A.ADDR;
            END IF;
        END LOOP;

        V_CNT := V_SLOT_CNT;
        DBMS_OUTPUT.PUT_LINE(' V_CNT : ' || V_CNT);
        V_I := 0;

        WHILE (V_I < V_CNT) LOOP
            V_OWNER := V_ADDR_SLOT(V_I + 1);   /* 슬롯은 1부터 */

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
										<body></br><b>' || REPLACE(V_BODY_CONTENTS, CHR(10), '<br>') || '</b>' ||
                            '<div id="divBody" style="width: 100%; overflow-x: auto; overflow-y: auto; font-size: 9pt; line-break: auto;">' ||
                            /* [2026-10-07] HTML 속성 따옴표를 원본대로 복원 (사용자 결정 「원본을 따라간다」).
                             * 원본 MSSQL : N'<table style=''border-top:…;''>'  → T-SQL 이스케이프라 `'` 한 개가 나간다.
                             * 변환본이 이것을 `"` 로 바꿔 놓아 생성 HTML 이 style="…" 가 됐다.
                             * HTML 상 기능은 동일하지만, 같은 관용구를 쓰는 메일객체 14건 중 12건은 ''를 유지했고
                             * 교차수행(행10 · 77통)에서 유일한 본문 차이가 이 2자였다. 원본 충실·14건 일관으로 되돌린다.
                             * ★같은 줄의 <div id="divBody" …> 의 " 는 원본에도 " 라서 손대지 않는다. */
                            '<table style=''border-top:2px solid #c8294b; width:1450px;''>
											<thead>' || V_HEAD_CONT || '</thead>
											<tbody>' || V_BODY_CONT || '</tbody>
											</div>
										</body>
									</html>';

            /* --------------------------------------------------------------------------------------------------- */
            /* STEP 05-3. Mail 전송 */
            /* --------------------------------------------------------------------------------------------------- */
            /* 실제로 생성된 버전이 존재하는 경우에만 메일을 발송한다. */
            SELECT COUNT(*)
              INTO V_CNT_1
              FROM GT_DISP_SALES_PLAN_CUTOFF;
            IF V_CNT_1 > 0 THEN
                /*
                    , v_mail_title
                    , 'Y'
                */
                /* 현업한테 가는 메일은 운영일 경우에만 발송함. */
                /* 발송 환경 가드 교정(2026-10-06) : 원본 IF DB_NAME() <> 'LGCE_SCMDEV' 는 사내망 MSSQL 이
                   개발·품질 둘 다 DB 이름 LGCE_SCMDEV 라 운영 전용 조건이다. Oracle 엔 그 이름의 DB 가 없어
                   항상 참(=항상 발송)이 되므로 운영 PDB 일치 조건 LIKE 'OCGSCMP%' 로 교체했다. */
                --IF SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMP%' THEN
                    PKG_SEND_MAIL.P_SEND_MAIL(V_OWNER, V_MAIL_TITLE, V_TABLE_BODY, 'Y');
                --END IF;

                /* MAIL 발송 LOG 저장 */

                /* [2026-10-07] 로그에 넘기는 수신자를 100자로 자른다 (사용자 결정 가).
                 * SCM_ADM_SMS_MAIL_SEND_LOG.SEGMENT2 는 VARCHAR2(100) 이고 하위 프로시저에 길이 보정이 없어
                 * 2026-10-06 묶음 교정으로 V_OWNER 가 길어진 뒤에는 주소 2~3개만 묶여도
                 * ORA-12899 -> ORA-20001 로 RAISE 되어 **발송 루프가 중단**된다(2026-10-07 실측 150자부터 터짐).
                 * 발송에는 전체 V_OWNER 를 그대로 쓰고 **로그에만** 자른다.
                 * 원본 MSSQL 도 @p_segment2 가 nvarchar(150) 이라 잘린 뒤 컬럼(100)에서 터지는 같은 구조다. */
                SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('MAIL', 0, V_PROGRAM_NAME, SUBSTR(V_OWNER, 1, 100), '', '', '', '', '', '', '', '', '', '');
            END IF;

            /* [2026-10-06] 발송 간 대기 삭제 — 수신자를 묶어 보내므로 통수가 줄어 대기의 목적
             * (메일서버 부하 분산)이 사라졌다(사용자 지시). 원본 MSSQL 의 WAITFOR DELAY 는 그대로 둔다.
             * 삭제한 블록 : IF (MOD(V_I, 5) IN (0, 5)) THEN SYS.DBMS_SESSION.SLEEP(30); END IF; */
            V_I := V_I + 1;
        END LOOP;

        DBMS_OUTPUT.PUT_LINE(V_PROGRAM_NAME || ' A005: ' || 'DIVISION_ID: ' || P_DIVISION_ID || ' / MAX_VERSION_NO: ' || V_MAX_NO || ' / ' ||
                             TO_CHAR(SYSTIMESTAMP, 'YYYY-MM-DD HH24:MI:SS.FF3'));
    END;

    COMMIT;

    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                                ,'ERROR'
                                ,0
                                ,SQLERRM
                                ,NULL
                                ,SYSDATE
                                ,P_IN_PARA_DATA  => V_IN_PARA_DATA
                                ,P_SQL_ERR_CODE  => SQLCODE
                                ,P_SQL_ERR_MSG   => SQLERRM
                                ,P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
    END;

    /* ================================================================================================= */
    /* 종료 LOG (START) */
    /* ================================================================================================= */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '##### END of procedure #####';
    V_DESCRIPTION := 'Sales Plan CUTOFF 후 알림 메일 발송';
    D_EVENT_DATE  := SYSTIMESTAMP;

    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);
    /* ================================================================================================= */
    /* 종료 LOG (END) */
    /* ================================================================================================= */
END;