PROCEDURE PR_SSP_LOG_ERROR
(
  P_PROGRAM_NAME    IN VARCHAR2
, P_LOG_MESSAGE     IN VARCHAR2
)
IS
/*
 * Program ID   : PR_SSP_LOG_ERROR
 * Description  : 오류 이력 기록 (옛 시스템 CATCH 의 로그 저장 + 확정 자리)
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 *                           옛 시스템은 오류 이력을 남기고 바로 확정한다. 그 확정이 부르는 쪽의
 *                           트랜잭션까지 끝내지 않도록 자율 트랜잭션으로 옮겼다.
 */
    PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN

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
           P_PROGRAM_NAME
         , 'ERROR'
         , NULL
         , SUBSTR(P_LOG_MESSAGE, 1, 1000)
         , NULL
         , SYSDATE
         , SYSDATE
         , P_PROGRAM_NAME
         , SYSDATE
         , P_PROGRAM_NAME
         );

    COMMIT;

END PR_SSP_LOG_ERROR;