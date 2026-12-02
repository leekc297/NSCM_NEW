FUNCTION FN_GET_SSP_EXPECTED_SHIP_DATE
(
    P_DIVISION_ID   IN VARCHAR2
  , P_BOD_ID        IN VARCHAR2
  , P_YYYYMMDD      IN VARCHAR2   /* 출하일 */
)
RETURN VARCHAR2
IS
    /*
     * Program ID   : FN_GET_SSP_EXPECTED_SHIP_DATE
     * Description  : 출하일 기준 항차고려한 출항예정일
     *
     *
     * Program History
     *===================================================================================================
     *   Date       In Charge      Description
     *===================================================================================================
     * 2019.10.29   juhlee         Initial Release [CRS?]
     * 2021.01.19   KIMBK          FN_GET_SSP_ETA_DATE 의 전극 처리 로직과 동일하게 변경
     * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
     */
    V_EXPECTED_SHIP_DATE  VARCHAR2(8 CHAR);
    V_CHECK               NUMBER;
    V_LT_TOTAL            NUMBER;
    V_BASE_DATE           DATE;
BEGIN

    /* 이관 채움값('-') 이 섞일 수 있어 8자리 숫자가 아니면 계산하지 않는다 */
    IF P_YYYYMMDD IS NULL OR NOT REGEXP_LIKE(P_YYYYMMDD, '^[0-9]{8}$') THEN
        RETURN P_YYYYMMDD;
    END IF;

    V_BASE_DATE := TO_DATE(P_YYYYMMDD, 'YYYYMMDD');

    BEGIN
        SELECT LT_TOTAL_ORIGIN - SHIP_LT_TOTAL_ORIGIN
             , LT_TOTAL_SSP
          INTO V_CHECK
             , V_LT_TOTAL
          FROM SCP_MST_BOD_N_V
         WHERE DIVISION_ID = P_DIVISION_ID
           AND BOD_ID      = P_BOD_ID
           AND ROWNUM      = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_CHECK    := NULL;
            V_LT_TOTAL := NULL;
    END;

    IF V_CHECK = 0 THEN

        V_EXPECTED_SHIP_DATE := TO_CHAR(V_BASE_DATE + V_LT_TOTAL, 'YYYYMMDD');

    ELSIF V_CHECK IS NOT NULL THEN

        SELECT MIN(C.BASIS_YYYYMMDD)
          INTO V_EXPECTED_SHIP_DATE
          FROM (
                SELECT DIVISION_ID
                     , BOD_ID
                     , FROM_SITE
                     , TO_SITE
                     , INCOTERMS
                     , TRANSPORT_MODE
                     , LT_TOTAL
                     , SHIP_LT_TOTAL
                     , CASE WHEN DAYOFWEEK = 'DAYS_MON' THEN 'MON'
                            WHEN DAYOFWEEK = 'DAYS_TUE' THEN 'TUE'
                            WHEN DAYOFWEEK = 'DAYS_WED' THEN 'WED'
                            WHEN DAYOFWEEK = 'DAYS_THU' THEN 'THU'
                            WHEN DAYOFWEEK = 'DAYS_FRI' THEN 'FRI'
                            WHEN DAYOFWEEK = 'DAYS_SAT' THEN 'SAT'
                            WHEN DAYOFWEEK = 'DAYS_SUN' THEN 'SUN'
                            ELSE '' END AS DAYOFWEEK
                     , EXIST_YN
                  FROM SCP_MST_BOD_N_V
                 UNPIVOT (EXIST_YN FOR DAYOFWEEK
                          IN (DAYS_MON, DAYS_TUE, DAYS_WED, DAYS_THU, DAYS_FRI, DAYS_SAT, DAYS_SUN))
                 WHERE DIVISION_ID = P_DIVISION_ID
                   AND BOD_ID      = P_BOD_ID
               ) B
             , SCM_SYS_CALENDAR_M C
         WHERE B.DAYOFWEEK       = C.DAYOFWEEK
           AND C.BASIS_YYYYMMDD >= TO_CHAR(V_BASE_DATE + B.SHIP_LT_TOTAL, 'YYYYMMDD')      /* YYYYMMDD + SHIP_LT_TOTAL */
           AND C.BASIS_YYYYMMDD <= TO_CHAR(V_BASE_DATE + B.SHIP_LT_TOTAL + 6, 'YYYYMMDD')  /* YYYYMMDD + SHIP_LT_TOTAL + 7 */
           AND B.EXIST_YN        = 'Y';

    END IF;

    IF V_EXPECTED_SHIP_DATE IS NULL THEN
        V_EXPECTED_SHIP_DATE := P_YYYYMMDD;
    END IF;

    RETURN V_EXPECTED_SHIP_DATE;

END FN_GET_SSP_EXPECTED_SHIP_DATE;