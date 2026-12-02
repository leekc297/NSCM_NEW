FUNCTION FN_GET_SSP_JV_DIVISION_ID
(
    P_DIVISION_ID    IN VARCHAR2
  , P_PLANT_ID       IN VARCHAR2
)
RETURN VARCHAR2
AS
/****************************************************************************
  * FUNCTION NAME : FN_GET_SSP_JV_DIVISION_ID
  * DESCRIPTION   : JV DIVISION 정보
  * INPUT         : @p_division_id   : 소속 DIVISION (SCM_MST_DIVISION.attribute3 참조) @p_plant_id      : PLANT_ID @r_division_id   : JV DIVISION_ID
  * USAGE         : SELECT FN_GET_SSP_JV_DIVISION_ID('81', 'G671') FROM DUAL
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE            IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2022.04.01       SSP Pjt.            Create.
  * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
  ****************************************************************************/
    R_DIVISION_ID    VARCHAR2(30 CHAR);
BEGIN

    BEGIN
        SELECT MS.DIVISION_ID
          INTO R_DIVISION_ID
          FROM SCM_MST_SITE     MS
             , SCM_MST_DIVISION MD
         WHERE MS.DIVISION_ID = MD.DIVISION_ID
           AND MS.VALID_YN    = 'Y'
           AND MS.SITE_TYPE   = 'PLANT'
           AND MS.PLANT_ID    = P_PLANT_ID
           AND MD.ATTRIBUTE3  = P_DIVISION_ID
           AND ROWNUM         = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            R_DIVISION_ID := NULL;
    END;

    IF R_DIVISION_ID IS NULL THEN
        R_DIVISION_ID := P_DIVISION_ID;
    END IF;

    RETURN R_DIVISION_ID;

END;