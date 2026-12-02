PROCEDURE PR_SSP_INT_SYSTEMEXECLOG
(
    JOBID             IN VARCHAR2
  , EXECSTARTDTTM     IN DATE
  , EXECENDDTTM       IN DATE
  , EXECRSLTCODE      IN VARCHAR2
  , ERRMSG            IN VARCHAR2
  , INQUIRYSTARTDTTM  IN DATE
  , INQUIRYENDDTTM    IN DATE
)
/***************************************************************************************************
 * Program ID   : PR_SSP_INT_SYSTEMEXECLOG
 * Description  :
 * OutTable     :
 * Execute      : EXEC PR_SSP_INT_SYSTEMEXECLOG
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.10.01   SSP Pjt.       Create.
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
****************************************************************************************************/
AS
BEGIN

    INSERT
      INTO SSP_INT_SYSTEMEXELOG
         ( JOBID
         , EXECSTARTDTTM
         , EXECENDDTTM
         , EXECRSLTCODE
         , ERRMSG
         , INQUIRYSTARTDTTM
         , INQUIRYENDDTTM
         , INSUSERID
         , INSDTTM
         , UPDUSERID
         , UPDDTTM )
    VALUES ( JOBID
           , EXECSTARTDTTM
           , EXECENDDTTM
           , EXECRSLTCODE
           , ERRMSG
           , INQUIRYSTARTDTTM
           , INQUIRYENDDTTM
           , 'ssp_batch'
           , SYSDATE
           , 'ssp_batch'
           , SYSDATE );

    DELETE
      FROM SSP_INT_SYSTEMEXELOG
     WHERE EXECENDDTTM < TRUNC(SYSDATE) - 10;

    COMMIT;

END;