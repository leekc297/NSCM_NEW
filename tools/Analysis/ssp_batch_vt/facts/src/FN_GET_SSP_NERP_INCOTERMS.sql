FUNCTION FN_GET_SSP_NERP_INCOTERMS
(
    P_D_OR_E         IN VARCHAR2
  , P_INCOTERMS_OLD  IN VARCHAR2
)
RETURN VARCHAR2
AS
/*
 * Program ID   : FN_GET_SSP_NERP_INCOTERMS
 * Description  : SSP_INCOTERMS
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2025.09.15   chkim.68       OLD Incoterms를 NEW Incoterms로 변경

 p_d_or_e   -> p, e
 p_incoterms_old ->

 * 2026.07.06   ZIONEX   [PJ202650304] NextSCM Migration
 * 2026.11.03   ZIONEX   [PJ202650304] C12 CODETYPE 비교값 대문자로 ('incoterms' → 'INCOTERMS')
 */
    V_NEW_VALUE  VARCHAR2(100 CHAR) := NULL;
BEGIN

    SELECT MAX(NEW_VALUE2)
      INTO V_NEW_VALUE
      FROM NERP_MASTER_DATA
     WHERE CODETYPE   = 'INCOTERMS'   /* 2026.10.27 C12 — 실제 값 대문자(양쪽 INCOTERMS 1행) */
       AND OLD_VALUE1 = P_D_OR_E
       AND OLD_VALUE2 = P_INCOTERMS_OLD;

    IF V_NEW_VALUE IS NULL THEN
        RETURN P_INCOTERMS_OLD;
    ELSE
        RETURN V_NEW_VALUE;
    END IF;

END;