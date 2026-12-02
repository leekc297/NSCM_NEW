FUNCTION FN_GET_SSP_INT_JOBNEXTTIME
(
    I_EXECCLCVAL   IN INTEGER
  , I_EXECCLCTYPE  IN VARCHAR2
  , I_CURTIME      IN DATE
  , I_FIRSTTIME    IN DATE
)
RETURN DATE
/***************************************************************************************************
 * Program ID   : PR_SSP_INT_SYSTEMEXEC_RUNJOB
 * Description  :
 * OutTable     :
 * Execute      : EXEC PR_SSP_INT_SYSTEMEXEC_RUNJOB
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2021.10.01   SSP Pjt.       Create.
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
****************************************************************************************************/
AS
    V_NEXTTIME  DATE;
BEGIN

    IF I_EXECCLCTYPE = 'MONTH' THEN
        V_NEXTTIME := ADD_MONTHS(I_CURTIME, I_EXECCLCVAL);
    ELSIF I_EXECCLCTYPE = 'DAY' THEN

        /* = (CURTIME + VAL일)의 날짜부분 + FIRSTTIME 의 시간부분 */
        V_NEXTTIME := TRUNC(I_CURTIME + I_EXECCLCVAL) + (I_FIRSTTIME - TRUNC(I_FIRSTTIME));
    ELSIF I_EXECCLCTYPE = 'HOUR' THEN
        V_NEXTTIME := I_CURTIME + I_EXECCLCVAL / 24;
    ELSIF I_EXECCLCTYPE = 'MINUTE' THEN
        V_NEXTTIME := I_CURTIME + I_EXECCLCVAL / 1440;
    ELSE
        V_NEXTTIME := I_CURTIME;
    END IF;

    /* 초를 00초로 바꿔서 지속적인 처리시간 유지를 위함. */
    /* 분:초를 00:00초로 바꿔서 지속적인 처리시간 유지를 위함. 2014.11.21 재수정 */

    V_NEXTTIME := TRUNC(V_NEXTTIME, 'MI');

    RETURN V_NEXTTIME;

END;