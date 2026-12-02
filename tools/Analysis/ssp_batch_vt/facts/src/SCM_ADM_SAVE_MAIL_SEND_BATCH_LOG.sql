PROCEDURE SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG
(
      V_USE_TYPE_CODE   IN  VARCHAR2
    , P_CATEGORY_ID     IN  INTEGER
    , P_SEGMENT1        IN  VARCHAR2
    , P_SEGMENT2        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT3        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT4        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT5        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT6        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT7        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT8        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT9        IN  VARCHAR2  DEFAULT NULL
    , P_SEGMENT10       IN  VARCHAR2  DEFAULT NULL
    , P_SEND_PGM        IN  VARCHAR2  DEFAULT NULL
    , P_RECEIVER_ID     IN  VARCHAR2  DEFAULT NULL
)
/*
 * Program ID   : SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG
 * Description  : MAIL 발송 BATCH LOG 저장
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018/03/07   ygkim   Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026.08.03   ZIONEX   [PJ202650304]  NextSCM Migration
 *
 */
AS
/* ------------------------------------------------------------------------------------------------
 * 변환(MSSQL -> Oracle) 재변환 메모 : MAIL 발송 BATCH LOG 저장
 *
 *   - 결과셋 반환 SELECT 2건은 Oracle 무대응(시그니처 고정으로 OUT 커서 추가 금지) -> 원본 보존만.
 *
 *      (Pilot 배포본은 END 로그가 아예 없어 FN_GET_CHECK_LOG_RUN_TIME 의 START-END 매칭 소요시간이
 * ------------------------------------------------------------------------------------------------ */

    PRAGMA AUTONOMOUS_TRANSACTION;

    V_PROGRAM_NAME       VARCHAR2(150 CHAR) := $$PLSQL_UNIT;
    V_LOG_TYPE           VARCHAR2(30 CHAR);          /* START/END/ERROR/... */
    N_LOG_COUNT          INTEGER := 0;
    V_LOG_MESSAGE        VARCHAR2(1000 CHAR);
    V_DESCRIPTION        VARCHAR2(500 CHAR);
    D_EVENT_DATE         DATE;
    V_DISPATCH_SERIAL_NO INTEGER;
    V_IN_PARA_DATA       CLOB;
BEGIN


    /* LOG 용 변수 설정 */

    IF UTL_CALL_STACK.SUBPROGRAM(1).COUNT > 1 THEN
        V_PROGRAM_NAME := $$PLSQL_UNIT||'.'||UTL_CALL_STACK.SUBPROGRAM(1)(2);
    END IF;

    V_IN_PARA_DATA := JSON_OBJECT('v_use_type_code' VALUE V_USE_TYPE_CODE
                                , 'p_category_id' VALUE P_CATEGORY_ID
                                , 'p_segment1' VALUE P_SEGMENT1
                                , 'p_segment2' VALUE P_SEGMENT2
                                , 'p_segment3' VALUE P_SEGMENT3
                                , 'p_segment4' VALUE P_SEGMENT4
                                , 'p_segment5' VALUE P_SEGMENT5
                                , 'p_segment6' VALUE P_SEGMENT6
                                , 'p_segment7' VALUE P_SEGMENT7
                                , 'p_segment8' VALUE P_SEGMENT8
                                , 'p_segment9' VALUE P_SEGMENT9
                                , 'p_segment10' VALUE P_SEGMENT10
                                , 'p_send_pgm' VALUE P_SEND_PGM
                                , 'p_receiver_id' VALUE P_RECEIVER_ID);

    BEGIN

        /* 시작 LOG */
        V_LOG_TYPE    := 'START';
        V_LOG_MESSAGE := '########## Start of procedure ##########';
        V_DESCRIPTION := P_CATEGORY_ID;
        D_EVENT_DATE  := SYSDATE;
        PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

        BEGIN
            V_DISPATCH_SERIAL_NO := SEQ1_SCM_ADM_SMS_MAIL_SEND_LOG.NEXTVAL;

            INSERT INTO SCM_ADM_SMS_MAIL_SEND_LOG
                 ( DISPATCH_SERIAL_NO
                 , USE_TYPE_CODE
                 , CATEGORY_ID
                 , SEGMENT1
                 , SEGMENT2
                 , SEGMENT3
                 , SEGMENT4
                 , SEGMENT5
                 , SEGMENT6
                 , SEGMENT7
                 , SEGMENT8
                 , SEGMENT9
                 , SEGMENT10
                 , SEND_DATE
                 , SEND_MAIL_ERROR_LOG_DESC
                 , RECEIVE_USER_ID
                 , CREATED_BY
                 , CREATION_DATE
                 , LAST_UPDATED_BY
                 , LAST_UPDATE_DATE )
            VALUES ( V_DISPATCH_SERIAL_NO
                 , V_USE_TYPE_CODE
                 , P_CATEGORY_ID
                 , P_SEGMENT1
                 , P_SEGMENT2
                 , P_SEGMENT3
                 , P_SEGMENT4
                 , P_SEGMENT5
                 , P_SEGMENT6
                 , P_SEGMENT7
                 , P_SEGMENT8
                 , P_SEGMENT9
                 , P_SEGMENT10
                 , SYSDATE
                 , P_SEND_PGM
                 , P_RECEIVER_ID
                 , 'SYSTEM'
                 , SYSDATE
                 , 'SYSTEM'
                 , SYSDATE );
        END;
        /* 결과코드, 결과 카운트 반환 */
            /* SELECT  'S' AS result_code ; */

        COMMIT;


    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;

            PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, 'ERROR', 0, SQLERRM, NULL, SYSDATE
                                , P_IN_PARA_DATA  => V_IN_PARA_DATA
                                , P_SQL_ERR_CODE  => SQLCODE
                                , P_SQL_ERR_MSG   => SQLERRM
                                , P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);


            /* error코드, errror 메시지 반환 */
            /*                 SELECT 'F' AS result_code;
                 SELECT '[' + Convert(NVARCHAR(10), ERROR_NUMBER()) + ']' + ERROR_MESSAGE();  */
    END;

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := P_CATEGORY_ID;
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);


END;