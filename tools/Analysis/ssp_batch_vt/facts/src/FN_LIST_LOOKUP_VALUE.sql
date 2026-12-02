FUNCTION           "FN_LIST_LOOKUP_VALUE" 
(
    P_PROCEDURE_KEY     IN VARCHAR2   /* using object (table name, xml query file, ) */
  , P_LOOKUP_CODE_TYPE  IN VARCHAR2   /* 사용 로직 대체 값. CUR_PLAN_COMPANY, CUR_RESULT_PLANT, STORAGE, VENDOR, CUSTOMER */
)
RETURN T_STR_TAB PIPELINED
/*
 * Program ID   : [FN_LIST_LOOKUP_VALUE]
 * Description  : hard coding 값 반환
 * Program History
 *===================================================================================================
 *   Date       In Charge		Description
 *===================================================================================================
 * 2024/12/14   chkim.68   [PJ20228272] NERP )  Lookup Value 조회 - 하드코딩 대응 및 개선
 ----------------------------------------------------------------------------------------------------
 * 2026-07-03   ZIONEX  [PJ202650304]  NextSCM Migration
 */
AS

    V_PROCEDURE_KEY     VARCHAR2(200 CHAR) := P_PROCEDURE_KEY;
    V_LOOKUP_CODE_TYPE  VARCHAR2(200 CHAR) := P_LOOKUP_CODE_TYPE;

BEGIN

    FOR R IN (
        SELECT SEGMENT2 AS CODE
          FROM SCM_CODE_LOOKUP_VALUE
         WHERE LOOKUP_TYPE_CODE = V_PROCEDURE_KEY
           AND SEGMENT1         = V_LOOKUP_CODE_TYPE
           AND ACTIVE_FLAG      = 'Y'
    ) LOOP
        PIPE ROW (R.CODE);
    END LOOP;

    RETURN;

END;