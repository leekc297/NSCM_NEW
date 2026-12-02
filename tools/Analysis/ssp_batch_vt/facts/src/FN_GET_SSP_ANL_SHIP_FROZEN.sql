FUNCTION           "FN_GET_SSP_ANL_SHIP_FROZEN" 
(
    P_DIVISION_ID  VARCHAR2
  , P_FROM_SITE    VARCHAR2
)
RETURN NUMBER
AS
/*
 * Program ID   : FN_GET_SSP_ANL_SHIP_FROZEN
 * Description  : 출하 확정 구간 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.08.20   LJH         Initial Release
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */

    V_SHIP_FROZEN  NUMBER := 0;
BEGIN

    SELECT MAX(SHIP_FROZEN)
      INTO V_SHIP_FROZEN
      FROM SCM_MST_SITE
     WHERE DIVISION_ID = P_DIVISION_ID
       AND SCM_SITE_ID = P_FROM_SITE
       AND VALID_YN    = 'Y';

    RETURN NVL(V_SHIP_FROZEN, 0);

END;