FUNCTION FN_GET_ANL_SHIP_FROZEN_DAY_CNT
(
    P_APP_TYPE              VARCHAR2
   ,P_DIVISION_ID           VARCHAR2
   ,P_FROM_SITE             VARCHAR2
   ,P_PLAN_START_YYYYMMDD   VARCHAR2
)
RETURN NUMBER
IS
/*
 * Program ID   : FN_GET_ANL_SHIP_FROZEN_DAY_CNT
 * Description  : 시스템별 출하 확정 구간 조회
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2024.05.02   hsbang20         Initial Release
 * 2026.09.22   ZIONEX       [PJ202650304] MSSQL -> Oracle 전환
 */
    V_SHIP_FROZEN   NUMBER := 0;
    V_WEEK_DAY      NUMBER := 0;
BEGIN

    IF (P_APP_TYPE = 'SCP') THEN

        BEGIN
            SELECT SHIP_FROZEN
              INTO V_SHIP_FROZEN
              FROM SCM_MST_SITE
             WHERE DIVISION_ID = P_DIVISION_ID
               AND SCM_SITE_ID = P_FROM_SITE
               AND VALID_YN = 'Y'
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_SHIP_FROZEN := NULL;
        END;

    ELSE /* SSP */

        /* 원문 DATEPART(WEEKDAY) 의 월=0 … 일=6 환산 : 기준일 - 그 주 월요일 */
        V_WEEK_DAY := TRUNC(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'))
                    - TRUNC(TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD'), 'IW');

        BEGIN
            SELECT CASE WHEN SUBSTR(ATTRIBUTE6, 1, 1) = 'W' THEN (TO_NUMBER(SUBSTR(ATTRIBUTE6, -1)) + 1) * 7 - V_WEEK_DAY
                        ELSE TO_NUMBER(SHIP_FROZEN)
                   END
              INTO V_SHIP_FROZEN
              FROM SCM_MST_SITE
             WHERE DIVISION_ID = P_DIVISION_ID
               AND SCM_SITE_ID = P_FROM_SITE
               AND VALID_YN = 'Y'
               AND ROWNUM = 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_SHIP_FROZEN := NULL;
        END;

    END IF;

    RETURN NVL(V_SHIP_FROZEN, 0);

END FN_GET_ANL_SHIP_FROZEN_DAY_CNT;