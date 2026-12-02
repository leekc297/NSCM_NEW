FUNCTION           "FN_GET_SSP_DOM_EXP"
(
    P_DIVISION_ID   VARCHAR2
  , P_FROM_SITE     VARCHAR2
  , P_TO_SITE       VARCHAR2
)
RETURN VARCHAR2
AS
/*
 * Program ID   : FN_GET_SSP_DOM_EXP
 * Description  : DOM EXP 여부 FROM_SITE와 TO_SITE의 국가가 같으면 D(Domestic) , 다르면 E(Export) 반환
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.09.17   juhlee     Initial Release  [PJ20189106] 전지.GSCM 고도화 이행
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
  V_DOM_EXP   VARCHAR2(1 CHAR) := 'E';
  V_CNT       INTEGER;
BEGIN

  SELECT COUNT(DISTINCT X.COUNTRY)
    INTO V_CNT
    FROM (SELECT COUNTRY
            FROM SCM_MST_SITE FS
           WHERE FS.DIVISION_ID = P_DIVISION_ID
             AND FS.SCM_SITE_ID = P_FROM_SITE
             AND ROWNUM = 1
           UNION ALL
          SELECT COUNTRY
            FROM SCM_MST_SITE TS
           WHERE TS.DIVISION_ID = P_DIVISION_ID
             AND TS.SCM_SITE_ID = P_TO_SITE
             AND ROWNUM = 1) X;

  IF V_CNT = 1 THEN
    V_DOM_EXP := 'D';
  END IF;

  RETURN V_DOM_EXP;

END ;