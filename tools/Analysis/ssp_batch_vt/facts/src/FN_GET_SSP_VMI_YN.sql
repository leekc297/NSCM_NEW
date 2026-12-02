FUNCTION FN_GET_SSP_VMI_YN
(
  P_DIVISION_ID     IN VARCHAR2
, P_TO_SITE         IN VARCHAR2
)
RETURN VARCHAR2
IS
/*
 * Program ID   : FN_GET_SSP_VMI_YN
 * Description  : Sales Site의 VMI 여부
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2018.07.09   juhlee     Initial Release [PJ20182279] 전지본부 출하계획 시스템 구축 프로젝트

 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    V_VMI_YN    VARCHAR2(100 CHAR);
BEGIN

    BEGIN
        SELECT VMI_YN
          INTO V_VMI_YN
          FROM SCM_MST_SITE
         WHERE DIVISION_ID = P_DIVISION_ID
           AND SCM_SITE_ID = P_TO_SITE
           AND ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_VMI_YN := NULL;
    END;

    IF V_VMI_YN IS NULL THEN
        V_VMI_YN := 'N';
    END IF;

    RETURN V_VMI_YN;

END FN_GET_SSP_VMI_YN;