FUNCTION           "FN_GET_ITEM_NICKNAME" 
(
    P_DIVISION_ID  IN VARCHAR2
  , P_ITEM_ID      IN VARCHAR2
)
RETURN VARCHAR2
RESULT_CACHE
/****************************************************************************
  * PROJECT       : LG CHEM SCP PRJ.
  * FUNCTION NAME : FN_GET_ITEM_NICKNAME
  * DESCRIPTION   : NICK NAME RETURN
  * INPUT         : P_DIVISION_ID,P_ITEM_ID
  * OUTPUT        : NICK NAME
  * PROGRAM HISTORY
  *--------------------------------------------------------------
    DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2018-01-17   YYDOK        INITIAL
  * 2018-07-15   byunghunjung EE사업부는 division 정보가 없으므로 param에서 division제외
  * 2021-05-17   khj79           nick name null 인 item 추가되어 조건 추가
  * 2026-07-03   ZIONEX  [PJ202650304]  NextSCM Migration
  ****************************************************************************/
AS

    V_X_NICK_NAME VARCHAR2(100 CHAR) := '';

BEGIN

    SELECT NICK_NAME
      INTO V_X_NICK_NAME
      FROM SCM_MST_ITEM_SN
     WHERE 1 = 1
       /* AND DIVISION_ID = P_DIVISION_ID */
       AND ITEM_ID = P_ITEM_ID
       AND NICK_NAME IS NOT NULL
       AND ROWNUM <= 1;

    RETURN V_X_NICK_NAME;

EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN V_X_NICK_NAME;

END;