PROCEDURE P_DMF0008_STATUS_UPDATE
(
    O_RESULT_CURSOR OUT SYS_REFCURSOR
)
/*
 * Program ID   : P_DMF0008_STATUS_UPDATE
 * Description  : Status Update 버튼 — PR_DM_DNM_EDI_CALLOFF_STATUS 실행 후 결과 반환
 *                AS-IS 는 상태 갱신 프로시저가 끝에 'SUCCESS' 또는 오류 문구를 결과로 돌려줌
 *                PR_DM_DNM_EDI_CALLOFF_STATUS 는 배치(PR_DM_DNM_EDI_CALLOFF)도 인자 없이 부르므로 인자를 바꾸지 않고,
 *                이 세션 실행분의 오류 기록(SCM_SYS_LOG_BATCH)으로 성공 · 실패를 판정
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.10.14     POJ            신규 — Status Update 실행 결과 반환
 */
AS
    D_START_DATE    DATE                := SYSDATE;
    V_IN_PARA_DATA  VARCHAR2(4000 CHAR) := 'SID=' || SYS_CONTEXT('USERENV', 'SID');
    N_ERR_CNT       NUMBER              := 0;
    V_ERR_MSG       VARCHAR2(4000 CHAR) := NULL;
BEGIN
    PR_DM_DNM_EDI_CALLOFF_STATUS;
    SELECT COUNT(*)
         , MAX(LOG_MESSAGE)
      INTO N_ERR_CNT
         , V_ERR_MSG
      FROM SCM_SYS_LOG_BATCH
     WHERE PROGRAM_NAME = 'PR_DM_DNM_EDI_CALLOFF_STATUS'
       AND LOG_TYPE = 'ERROR'
       AND EVENT_DATE >= D_START_DATE
       AND IN_PARA_DATA = V_IN_PARA_DATA;
    IF N_ERR_CNT = 0 THEN
        OPEN O_RESULT_CURSOR FOR
        SELECT '0' AS CODE, 'SUCCESS' AS MSG, '' AS EVENT FROM DUAL;
    ELSE
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, NVL(V_ERR_MSG, 'ERROR') AS MSG, '' AS EVENT FROM DUAL;
    END IF;
-- [E20261104-STATUSEXC] 2026.11.04 검증엔진 GAP-138 — 래퍼 안 오류(하위 프로시저 무효 ORA-06508 · ORA-04068 등)가
--   BE SQL 오류(HTTP 500)로 올라가면 화면이 「Status Update 완료」로 표시되던 결함. 오류를 CODE -1 결과로 돌려준다(FE 가 오류 알림).
EXCEPTION
    WHEN OTHERS THEN
        V_ERR_MSG := SUBSTR(SQLERRM, 1, 4000);
        BEGIN
            PR_SCM_SYS_LOG_BATCH('P_DMF0008_STATUS_UPDATE', 'ERROR', 0, SUBSTR(V_ERR_MSG, 1, 1000)
                               , SUBSTR('ERROR_LINE : ' || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE, 1, 500), SYSDATE
                               , P_IN_PARA_DATA  => V_IN_PARA_DATA
                               , P_SQL_ERR_CODE  => TO_CHAR(SQLCODE)
                               , P_SQL_ERR_MSG   => V_ERR_MSG
                               , P_SQL_BACKTRACE => DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        EXCEPTION WHEN OTHERS THEN NULL;  -- 로그 실패가 결과 반환을 막지 않게
        END;
        OPEN O_RESULT_CURSOR FOR
        SELECT '-1' AS CODE, V_ERR_MSG AS MSG, '' AS EVENT FROM DUAL;
END P_DMF0008_STATUS_UPDATE;