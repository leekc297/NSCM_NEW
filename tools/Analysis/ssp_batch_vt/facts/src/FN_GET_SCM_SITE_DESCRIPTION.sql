FUNCTION           "FN_GET_SCM_SITE_DESCRIPTION" 
(
  STR1 IN VARCHAR2
, STR2 IN VARCHAR2
)
RETURN VARCHAR2
AS
/****************************************************************************
  * PROJECT       : LG CHEM SCP PRJ.
  * FUNCTION NAME : FN_GET_SCM_SITE_DESCRIPTION
  * DESCRIPTION   : SITE DESCRIPTION를 반환한다.
  *
  * INPUT         : @str1 : DIVISION_ID, @str2 : SCM_SITE_ID
  * OUTPUT        : SITE_DESCRIPTION
  * USAGE         : SELECT DBO.FN_GET_SCM_SITE_DESCRIPTION('81','A040-A')
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2017-01-17   KTH        INITIAL
  * 2018-07-05   byunghunjung EE사업부는 division 정보가 없으므로 param에서 division제외
  * 2018-07-06   ygkim      SITE_DESCRIPTION MAX로 가져오는걸로 수정(EE 사업부 추가로 인해 수정)
  * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
  ****************************************************************************/
  V_RETVAL  VARCHAR2(1000 CHAR);
BEGIN

  BEGIN
    SELECT MAX(SITE_DESCRIPTION)
      INTO V_RETVAL
      FROM SCM_MST_SITE
     WHERE 1 = 1  /* DIVISION_ID = STR1 */
       AND SCM_SITE_ID = STR2
     GROUP BY SCM_SITE_ID;
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      V_RETVAL := NULL;
  END;

  RETURN V_RETVAL;

END;