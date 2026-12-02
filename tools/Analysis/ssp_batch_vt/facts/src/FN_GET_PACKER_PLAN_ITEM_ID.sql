FUNCTION           "FN_GET_PACKER_PLAN_ITEM_ID" 
(
    P_DIVISION_ID  IN VARCHAR2
  , P_ITEM_ID      IN VARCHAR2
)
RETURN VARCHAR2
/*
 * Program ID   : FN_GET_PACKER_PLAN_ITEM_ID
 * Description  : 소형 대표 ITEM_ID 리턴
 * Program History
 *===================================================================================================
 *   Date        In Charge     Description
 *===================================================================================================
 * 2018.06.26    Kim Jaejung   Initial Release [PJ20170278] 전지본부 자동차 GSCM(DM/SCP) 구축 프로젝트
 * 2026-07-03   ZIONEX  [PJ202650304]  NextSCM Migration
 *
 */
AS

    V_X_ITEM_ID VARCHAR2(50 CHAR) := NULL;

BEGIN

    BEGIN
        SELECT FI.PACKER_PLAN_ITEM_ID
          INTO V_X_ITEM_ID
          FROM SCP_MST_FINAL_ITEM FI
         WHERE FI.DIVISION_ID = P_DIVISION_ID
           AND FI.ITEM_ID     = P_ITEM_ID
           AND ROWNUM <= 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_X_ITEM_ID := NULL;
    END;

    IF (V_X_ITEM_ID IS NULL) THEN
        V_X_ITEM_ID := P_ITEM_ID;
    END IF;

    RETURN V_X_ITEM_ID;

END;