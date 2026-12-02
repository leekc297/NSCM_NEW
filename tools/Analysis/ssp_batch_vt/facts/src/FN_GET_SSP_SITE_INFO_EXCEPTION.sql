FUNCTION FN_GET_SSP_SITE_INFO_EXCEPTION
(
    P_DIVISION_ID       VARCHAR2
   ,P_FROM_SCM_SITE_ID  VARCHAR2
   ,P_TO_SCM_SITE_ID    VARCHAR2
   ,P_RETURN_TYPE       VARCHAR2
)
RETURN VARCHAR2
IS
/****************************************************************************
  * FUNCTION NAME : FN_GET_SSP_SITE_INFO_EXCEPTION
  * DESCRIPTION   : FN_GET_SSP_SITE_INFO에서 FROM 정보를 참고하여야 하는 경우의 예외 처리
  * 일반적으로 FN_GET_SSP_SITE_INFO 함수를 이용해서 TO_COMPANY_ID 정보를 획득한다.
  * [E20250821-001308] --
  * 2025/07/08 자동차.마케팅,마케팅1.Ford티에서 WA법인 기준으로 설정된 Ford_MX_CTN 출하사이트에 대해서
  *            From Site가 MI인 경우 MI법인으로 From Site가 WA인 경우 WA법인으로 출하하도록 수정요청
  * 2025/08/18 COMPANY_ID 구현
  * 2025/08/19 같은 룩업에서 SITE_TYPE 예외 추가를 요청함
  * 예외는 lookup type ssp_site_info_exception에 정의한다
  * PROGRAM HISTORY
  *--------------------------------------------------------------
  *  DATE      IN CHARGE           DESCRIPTION
  *--------------------------------------------------------------
  * 2025.0818   chkim.68     FN_GET_SSP_SITE_INFO의 COMPANY 대체 예외 적용
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
  ****************************************************************************/
    V_PLANT_ID          VARCHAR2(100) := '';
    V_EXCEPTION_VALUE   VARCHAR2(100) := NULL;
BEGIN

    /* company_id 타입 아닌 경우는 from_site 무시하고 fn_get_ssp_site_info를 그대로 사용한다 */
    IF P_RETURN_TYPE <> 'COMPANY_ID' THEN
        IF P_RETURN_TYPE <> 'SITE_TYPE' THEN
            RETURN FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_TO_SCM_SITE_ID, P_RETURN_TYPE);
        END IF;
    END IF;

    /* to_site에 대한 예외가 존재하 */
    V_PLANT_ID := FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_FROM_SCM_SITE_ID, 'PLANT_ID');

    IF P_TO_SCM_SITE_ID IS NULL THEN
        RETURN FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_TO_SCM_SITE_ID, P_RETURN_TYPE);
    END IF;

    IF P_RETURN_TYPE = 'COMPANY_ID' THEN

        BEGIN
            /* 등록값이 소문자라 AS-IS(대소문자 무시)와 같은 결과가 되도록 UPPER 비교 */
            SELECT SEGMENT5
              INTO V_EXCEPTION_VALUE
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE UPPER(TRIM(LOOKUP_TYPE)) = 'SSP_SITE_INFO_EXCEPTION'
               AND (SEGMENT4 = V_PLANT_ID
                OR SEGMENT4 = '-')
               AND UPPER(TRIM(SEGMENT1)) = 'COMPANY_ID'
               AND SEGMENT2 = P_DIVISION_ID
               AND SEGMENT3 = P_TO_SCM_SITE_ID
               AND UPPER(TRIM(VALID_YN)) = 'Y'
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_EXCEPTION_VALUE := NULL;
        END;

        IF V_EXCEPTION_VALUE IS NULL THEN
            RETURN FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_TO_SCM_SITE_ID, P_RETURN_TYPE);
        END IF;

        RETURN V_EXCEPTION_VALUE;

    END IF;

    IF P_RETURN_TYPE = 'SITE_TYPE' THEN

        BEGIN
            SELECT SEGMENT5
              INTO V_EXCEPTION_VALUE
              FROM SCM_ADM_LOOKUP_MASTER_DETAIL
             WHERE UPPER(TRIM(LOOKUP_TYPE)) = 'SSP_SITE_INFO_EXCEPTION'
               AND (SEGMENT4 = V_PLANT_ID
                OR SEGMENT4 = '-')
               AND UPPER(TRIM(SEGMENT1)) = 'SITE_TYPE'
               AND SEGMENT2 = P_DIVISION_ID
               AND SEGMENT3 = P_TO_SCM_SITE_ID
               AND UPPER(TRIM(VALID_YN)) = 'Y'
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_EXCEPTION_VALUE := NULL;
        END;

        IF V_EXCEPTION_VALUE IS NULL THEN
            RETURN FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_TO_SCM_SITE_ID, P_RETURN_TYPE);
        END IF;

        RETURN V_EXCEPTION_VALUE;

    END IF;

    RETURN FN_GET_SSP_SITE_INFO(P_DIVISION_ID, P_TO_SCM_SITE_ID, P_RETURN_TYPE);

END FN_GET_SSP_SITE_INFO_EXCEPTION;