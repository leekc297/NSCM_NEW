FUNCTION         "FN_GET_SITE_CUSTOMER_INFO" 
(
  P_DIVISION_ID  IN VARCHAR2
, P_SCM_SITE_ID  IN VARCHAR2
, P_INFO_TYPE    IN VARCHAR2
)
RETURN VARCHAR2
AS
/*
 * Program ID   : FN_GET_SITE_CUSTOMER_INFO
 * Description  : sales site의 대표 sold to ,ship to 정보를 조회
 *                p_info_type: SOLDTO_CODE,SOLDTO_DESCRIPTION,SHIPTO_CODE,SHIPTO_DESCRIPTION
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.03.15   yydok         Initial Release
 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * 2026.11.02   ZIONEX   [PJ202650304] AS-IS 대조 조정 - 고객 코드 비교 후행 공백 무시
 */
  V_X_INFO               VARCHAR2(100 CHAR);

  V_X_SOLDTO_CODE        VARCHAR2(100 CHAR);
  V_X_SOLDTO_DESCRIPTION VARCHAR2(100 CHAR);
  V_X_SHIPTO_CODE        VARCHAR2(100 CHAR);
  V_X_SHIPTO_DESCRIPTION VARCHAR2(100 CHAR);
BEGIN

/*
select top 1 c.soldto_code,c.soldto_description,c.shipto_code,c.shipto_description
  from scm_mst_customer       c with(nolock)
      ,scm_mst_site_customer sc with(nolock)
      ,scm_mst_site           s with(nolock)
 where 1=1
   and s.division_id    = sc.division_id
   and s.scm_site_id    = sc.scm_site_id
   and sc.rep_yn        = 'Y'
   and sc.division_id   = c.division_id
   and sc.soldto_code   = c.soldto_code
   and sc.shipto_code   = c.shipto_code
   and s.division_id    = '81'
   and s.scm_site_id    = 'Audi_BE_BRU'
   ;
*/

  BEGIN
    SELECT C.SOLDTO_CODE
         , C.SOLDTO_DESCRIPTION
         , C.SHIPTO_CODE
         , C.SHIPTO_DESCRIPTION
      INTO V_X_SOLDTO_CODE
         , V_X_SOLDTO_DESCRIPTION
         , V_X_SHIPTO_CODE
         , V_X_SHIPTO_DESCRIPTION
      FROM SCM_MST_CUSTOMER      C
         , SCM_MST_SITE_CUSTOMER SC
         , SCM_MST_SITE          S
     WHERE 1 = 1
       AND S.DIVISION_ID  = SC.DIVISION_ID
       AND S.SCM_SITE_ID  = SC.SCM_SITE_ID
       AND SC.REP_YN      = 'Y'
       AND SC.DIVISION_ID = C.DIVISION_ID
       AND RTRIM(SC.SOLDTO_CODE) = RTRIM(C.SOLDTO_CODE)    --  2026.11.02 ZIONEX
       AND RTRIM(SC.SHIPTO_CODE) = RTRIM(C.SHIPTO_CODE)    --  2026.11.02 ZIONEX
       AND S.DIVISION_ID  = P_DIVISION_ID
       AND S.SCM_SITE_ID  = P_SCM_SITE_ID
       AND ROWNUM = 1;
  EXCEPTION
    WHEN NO_DATA_FOUND THEN
      NULL;
  END;

  IF P_INFO_TYPE = 'SOLDTO_CODE' THEN
    V_X_INFO := V_X_SOLDTO_CODE;
  END IF;
  IF P_INFO_TYPE = 'SOLDTO_DESCRIPTION' THEN
    V_X_INFO := V_X_SOLDTO_DESCRIPTION;
  END IF;
  IF P_INFO_TYPE = 'SHIPTO_CODE' THEN
    V_X_INFO := V_X_SHIPTO_CODE;
  END IF;
  IF P_INFO_TYPE = 'SHIPTO_DESCRIPTION' THEN
    V_X_INFO := V_X_SHIPTO_DESCRIPTION;
  END IF;

  RETURN V_X_INFO;

END FN_GET_SITE_CUSTOMER_INFO;