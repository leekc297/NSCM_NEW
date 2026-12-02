FUNCTION           "FN_GET_SCM_SITE_ID_PLANT" 
(
    P_PLANT_ID              IN VARCHAR2
  , P_OPERATION_GROUP_ID    IN VARCHAR2
)
RETURN VARCHAR2
RESULT_CACHE
/*
 * PROJECT       : LG CHEM SCP PRJ.
 * FUNCTION NAME : FN_GET_SCM_SITE_ID_PLANT
 * DESCRIPTION   : SCM_SITE_ID  RETURN
 * INPUT         : P_PLANT_ID,P_OPERATION_GROUP_ID
 * OUTPUT        : UOM
 * PROGRAM HISTORY
 *--------------------------------------------------------------
   DATE      IN CHARGE           DESCRIPTION
 *--------------------------------------------------------------
 * 2018-03-13   JJKIM        INITIAL
 * 2026-07-03   ZIONEX  [PJ202650304]  NextSCM Migration
 *
 */
AS

    V_X_OP_GROUP VARCHAR2(100 CHAR) := NULL;

BEGIN

    BEGIN
        SELECT I.SCM_SITE_ID
          INTO V_X_OP_GROUP
          FROM SCM_MST_SITE I
         WHERE 1 = 1
           AND I.PLANT_ID        = P_PLANT_ID
           AND I.OPERATION_GROUP = P_OPERATION_GROUP_ID
           AND I.SITE_TYPE       = 'PLANT'
           AND I.VALID_YN        = 'Y'
           AND ROWNUM <= 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_X_OP_GROUP := NULL;
    END;

    RETURN V_X_OP_GROUP; /* ISNULL(@X_OP_GROUP,'') */

END;