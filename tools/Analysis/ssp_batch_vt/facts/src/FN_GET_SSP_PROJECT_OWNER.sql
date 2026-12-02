FUNCTION FN_GET_SSP_PROJECT_OWNER
(
  P_DIVISION_ID     IN VARCHAR2
, P_TO_SITE         IN VARCHAR2
, P_ITEM_ID         IN VARCHAR2
, P_PROJECT_CODE    IN VARCHAR2
)
RETURN VARCHAR2
/*
 * Program ID   : FN_GET_SSP_PROJECT_OWNER
 * Description  : PROJECT OWNER
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.07.24   juhlee     Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 *
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 */
AS
  V_OWNER VARCHAR2(100 CHAR);
  V_CNT   NUMBER;
BEGIN

  SELECT COUNT(*)
    INTO V_CNT
    FROM SCM_MST_SITE_ITEM
   WHERE 1 = 1
     AND DIVISION_ID  = P_DIVISION_ID
     AND SCM_SITE_ID  = P_TO_SITE
     AND ITEM_ID      = P_ITEM_ID
     AND PROJECT_CODE = P_PROJECT_CODE
     AND VALID_YN     = 'Y';

  IF V_CNT > 0 THEN

    BEGIN
      SELECT OWNER
        INTO V_OWNER
        FROM SCM_MST_SITE_ITEM
       WHERE 1 = 1
         AND DIVISION_ID  = P_DIVISION_ID
         AND SCM_SITE_ID  = P_TO_SITE
         AND ITEM_ID      = P_ITEM_ID
         AND PROJECT_CODE = P_PROJECT_CODE
         AND VALID_YN     = 'Y'
         AND ROWNUM       = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN
        V_OWNER := NULL;
    END;

  ELSE

    BEGIN
      SELECT OWNER
        INTO V_OWNER
        FROM SCM_MST_SITE_ITEM
       WHERE 1 = 1
         AND DIVISION_ID  = P_DIVISION_ID
         AND SCM_SITE_ID  = P_TO_SITE
         AND ITEM_ID      = P_ITEM_ID
         AND VALID_YN     = 'Y'
         AND OWNER IS NOT NULL
         AND ROWNUM       = 1;
    EXCEPTION
      WHEN NO_DATA_FOUND THEN
        V_OWNER := NULL;
    END;

  END IF;

  RETURN V_OWNER;

END;