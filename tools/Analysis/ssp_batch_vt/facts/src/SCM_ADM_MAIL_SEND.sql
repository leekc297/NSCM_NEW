PROCEDURE           "SCM_ADM_MAIL_SEND"

(
    P_TO_MAIL       VARCHAR2
   , P_SUBJECT       VARCHAR2
   , P_BODY_CONTENTS CLOB
   , P_HTML_YN       VARCHAR2
)
/*
    * Program ID   : SCM_ADM_MAIL_SEND
    * Description  : MAIL 발송
    * Program History
    *===================================================================================================
    *   Date       In Charge      Description
    *===================================================================================================
    * 2018/02/21   ygkim   Initial Release PJ20170278 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
    * 2026/03/23   김준규   [PJ20264226] NextSCM Pilot 설계 및 개발
    *
 * 2026.07.06	ZIONEX		[PJ202650304] NextSCM Migration
    */
 AS

    V_PROGRAM_NAME VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
    V_LOG_TYPE     VARCHAR2(30 CHAR);
    N_LOG_COUNT    INTEGER := 0;
    V_LOG_MESSAGE  VARCHAR2(1000 CHAR);
    V_DESCRIPTION  VARCHAR2(500 CHAR);
    D_EVENT_DATE   DATE;
    V_TO_MAIL      VARCHAR2(4000 CHAR);
    V_IN_PARA_DATA CLOB;
    V_STEP         VARCHAR2(4000 CHAR) := NULL;
    V_SUBJECT      VARCHAR2(4000 CHAR) := NULL;

BEGIN

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT||'.' ||UTL_CALL_STACK.SUBPROGRAM(1) (2);
    END IF;

    V_IN_PARA_DATA := JSON_OBJECT('p_to_mail' VALUE P_TO_MAIL
                                 , 'p_subject' VALUE P_SUBJECT
                                 , 'p_html_yn' VALUE P_HTML_YN);

    /* LOG 용 변수 설정 */

    /* 시작 LOG */
    V_LOG_TYPE := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;
    D_EVENT_DATE := SYSTIMESTAMP;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    BEGIN

        V_TO_MAIL := NULL;
        V_TO_MAIL := P_TO_MAIL;

        IF SYS_CONTEXT('USERENV', 'DB_NAME') NOT LIKE 'OCGSCMP%' THEN
            V_SUBJECT := 'DEV Oracle 개발서버 ' ||P_SUBJECT;
        ELSE
            V_SUBJECT := P_SUBJECT;
        END IF;

        PKG_SEND_MAIL.P_SEND_MAIL_CLOB(P_TO_MAIL       => P_TO_MAIL
                                 , P_SUBJECT       => V_SUBJECT
                                 , P_BODY_CLOB     => P_BODY_CONTENTS
                                 , P_HTML_YN       => P_HTML_YN
                                 , P_SENDER        => 'scmpi@lgensol.com'
                                 , P_CC_MAIL       => NULL);

        V_LOG_TYPE := 'END';
        V_LOG_MESSAGE := '########## END of procedure ##########';
        V_DESCRIPTION := NULL;
        D_EVENT_DATE := SYSTIMESTAMP;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    END;


EXCEPTION
    WHEN OTHERS THEN
        /* [2026-10-07] EXCEPTION 절의 ROLLBACK 을 제거한다 (사용자 승인).
         * 원본 MSSQL CATCH 는 로그 INSERT 후 'IF @@TRANCOUNT > 0 COMMIT WORK;' 로 **커밋**한다 —
         * ROLLBACK 은 원본에 없고, 공통 발송 프로시저가 **호출자의 트랜잭션 경계를 침범**해
         * 앞에서 호출자가 해둔 DML 까지 되돌리는 위험이 있었다.
         * RAISE_APPLICATION_ERROR 는 유지한다(발송 실패를 호출자가 알게 하는 관측성).
         * 영향 호출자 = PKG_SSP0003 / PR_SSP_MAIL_SEND_ADJUST_SUB / PR_SSP_MAIL_SEND_DELEGATE / SCM_SSP_MAIL_SEND */

        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME
                            , 'ERROR'
                            , 0
                            , SQLERRM
                            , NULL
                            , SYSDATE
                            , P_IN_PARA_DATA  => V_IN_PARA_DATA
                            , P_SQL_ERR_CODE  => SQLCODE
                            , P_SQL_ERR_MSG   => SQLERRM
                            , P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
END;