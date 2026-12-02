FUNCTION FN_GET_SSP_SITE_INFO
(
    P_DIVISION_ID   VARCHAR2
   ,P_SCM_SITE_ID   VARCHAR2
   ,P_RETURN_TYPE   VARCHAR2
)
RETURN VARCHAR2
IS
/****************************************************************************
  * FUNCTION NAME : FN_GET_SSP_SITE_INFO
  * DESCRIPTION   : ERP전송을 위한 SITE 정보
  * INPUT         : P_DIVISION_ID : DIVISION
                    P_SCM_SITE_ID : SCM_SITE_ID
                    P_RETURN_TYPE : SITE_TYPE, PLANT_ID, VENDOR_ID, SOLDTO_CODE, SHIPTO_CODE, COMPANY_ID , COUNTRY, VMI_YN
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2018.11.26   juhlee     Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
  ****************************************************************************/
    V_SITE_TYPE     VARCHAR2(100) := '';
    V_PLANT_ID      VARCHAR2(100) := '';
    V_VENDOR_ID     VARCHAR2(100) := '';
    V_SOLDTO_CODE   VARCHAR2(100) := '';
    V_SHIPTO_CODE   VARCHAR2(100) := '';
    V_COMPANY_ID    VARCHAR2(100) := '';
    V_COUNTRY       VARCHAR2(100) := '';
    V_VMI_YN        VARCHAR2(100) := '';
    V_RESULT        VARCHAR2(100) := '';
BEGIN

    BEGIN
        SELECT CASE WHEN A.SITE_TYPE = 'SALES' THEN 'A'                             /* Sales Site */
                    WHEN A.SITE_TYPE = 'PLANT' AND A.OSP_YN = 'N' THEN 'B'          /* Factory Site */
                    WHEN A.SITE_TYPE = 'PLANT' AND A.OSP_YN = 'Y' THEN 'C'          /* Packer */
               END
             , A.LOGISTIC_PLANT_ID
             , CASE WHEN A.SITE_TYPE = 'PLANT' AND A.OSP_YN = 'Y' THEN A.PLANT_ID END
             , B.SOLDTO_CODE
             , B.SHIPTO_CODE
             , A.COMPANY_ID
             , A.COUNTRY
             , A.VMI_YN
          INTO V_SITE_TYPE
             , V_PLANT_ID
             , V_VENDOR_ID
             , V_SOLDTO_CODE
             , V_SHIPTO_CODE
             , V_COMPANY_ID
             , V_COUNTRY
             , V_VMI_YN
          FROM SCM_MST_SITE A
             , SCM_MST_SITE_CUSTOMER B
         WHERE B.DIVISION_ID(+) = A.DIVISION_ID
           AND B.SCM_SITE_ID(+) = A.SCM_SITE_ID
           AND B.VALID_YN(+) = 'Y'
           AND B.REP_YN(+) = 'Y'
           AND A.DIVISION_ID = P_DIVISION_ID
           AND A.SCM_SITE_ID = P_SCM_SITE_ID
           AND A.VALID_YN = 'Y'
           AND ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            NULL;
    END;

    IF (P_RETURN_TYPE = 'SITE_TYPE') THEN
        V_RESULT := V_SITE_TYPE;
    ELSIF (P_RETURN_TYPE = 'PLANT_ID') THEN
        V_RESULT := V_PLANT_ID;
    ELSIF (P_RETURN_TYPE = 'VENDOR_ID') THEN
        V_RESULT := V_VENDOR_ID;
    ELSIF (P_RETURN_TYPE = 'SOLDTO_CODE') THEN
        V_RESULT := V_SOLDTO_CODE;
    ELSIF (P_RETURN_TYPE = 'SHIPTO_CODE') THEN
        V_RESULT := V_SHIPTO_CODE;
    ELSIF (P_RETURN_TYPE = 'COMPANY_ID') THEN
        V_RESULT := V_COMPANY_ID;
    ELSIF (P_RETURN_TYPE = 'COUNTRY') THEN
        V_RESULT := V_COUNTRY;
    ELSIF (P_RETURN_TYPE = 'VMI_YN') THEN
        V_RESULT := V_VMI_YN;
    ELSE
        V_RESULT := NULL;
    END IF;

    RETURN V_RESULT;

END FN_GET_SSP_SITE_INFO;