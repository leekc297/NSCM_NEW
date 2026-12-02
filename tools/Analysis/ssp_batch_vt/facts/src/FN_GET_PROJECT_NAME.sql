FUNCTION           "FN_GET_PROJECT_NAME" 
(
    P_DIVISION_ID   IN VARCHAR2
  , P_PROJECT_CODE  IN VARCHAR2
)
RETURN VARCHAR2
AS
/****************************************************************************
  * PROJECT       : LG CHEM SCP PRJ.
  * FUNCTION NAME : FN_GET_PROJECT_NAME
  * DESCRIPTION   : PROJECT NAME RETURN
  * INPUT         : P_DIVISION_ID,P_PROJECT_CODE
  * OUTPUT        : NICK NAME
  * PROGRAM HISTORY
  *--------------------------------------------------------------
    DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2018-01-30   YYDOK        INITIAL
  * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
  ****************************************************************************/
    V_X_PROJECT_NAME  VARCHAR2(100 CHAR);
BEGIN

    BEGIN
        SELECT PROJECT_NAME
          INTO V_X_PROJECT_NAME
          FROM SCM_MST_PROJECT
         WHERE DIVISION_ID  = P_DIVISION_ID
           AND PROJECT_CODE = P_PROJECT_CODE
           AND ROWNUM       = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_X_PROJECT_NAME := NULL;
    END;

    RETURN V_X_PROJECT_NAME;

END;