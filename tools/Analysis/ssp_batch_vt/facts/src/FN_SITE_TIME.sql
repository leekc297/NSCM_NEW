FUNCTION FN_SITE_TIME
(
    P_SITE_ID  IN VARCHAR2
)
RETURN DATE
/*
 * FUNCTION NAME : FN_SITE_TIME
 * DESCRIPTION   : 사이트별 현재시각(UTC+오프셋, 서머타임 반영) 반환. A004=EU DST, 그외=US DST
 * PROGRAM HISTORY
 *--------------------------------------------------------------
 * 2026.07.06   ZIONEX  [PJ202650304]  NextSCM Migration
 */
AS

    V_SITE_TIME  DATE;
    V_SITE_ID    VARCHAR2(4000 CHAR) := P_SITE_ID;
    V_UTC        DATE;
    V_STANDARD   DATE;
    V_YEAR       VARCHAR2(4 CHAR);
    V_MAR1       DATE;
    V_NOV1       DATE;
    V_MAR25      DATE;
    V_OCT25      DATE;
    V_FROMDAY    DATE;
    V_TODAY      DATE;

BEGIN

    SELECT NVL(MAX(SITE_ID), 'A001')
      INTO V_SITE_ID
      FROM SCM_SITE_M_SN
     WHERE SITE_ID = V_SITE_ID;

    V_UTC      := CAST(SYS_EXTRACT_UTC(SYSTIMESTAMP) AS DATE);
    V_STANDARD := V_UTC;
    V_YEAR     := SUBSTR(TO_CHAR(V_UTC, 'YYYYMMDD'), 1, 4);
    V_MAR1     := TO_DATE(V_YEAR || '-03-01', 'YYYY-MM-DD');
    V_NOV1     := TO_DATE(V_YEAR || '-11-01', 'YYYY-MM-DD');
    V_MAR25    := TO_DATE(V_YEAR || '-03-25', 'YYYY-MM-DD');
    V_OCT25    := TO_DATE(V_YEAR || '-10-25', 'YYYY-MM-DD');

    IF V_SITE_ID = 'A004' THEN

        V_FROMDAY := ( CASE MOD(TRUNC(V_MAR25) - TRUNC(V_MAR25, 'IW') + 1, 7) + 1
                            WHEN 1 THEN V_MAR25 + 0
                            WHEN 2 THEN V_MAR25 + 6
                            WHEN 3 THEN V_MAR25 + 5
                            WHEN 4 THEN V_MAR25 + 4
                            WHEN 5 THEN V_MAR25 + 3
                            WHEN 6 THEN V_MAR25 + 2
                            WHEN 7 THEN V_MAR25 + 1
                       END ) + 2/24;
        V_TODAY := ( CASE MOD(TRUNC(V_OCT25) - TRUNC(V_OCT25, 'IW') + 1, 7) + 1
                          WHEN 1 THEN V_OCT25 + 0
                          WHEN 2 THEN V_OCT25 + 6
                          WHEN 3 THEN V_OCT25 + 5
                          WHEN 4 THEN V_OCT25 + 4
                          WHEN 5 THEN V_OCT25 + 3
                          WHEN 6 THEN V_OCT25 + 2
                          WHEN 7 THEN V_OCT25 + 1
                     END ) + 3/24;
    ELSE

        V_FROMDAY := ( CASE MOD(TRUNC(V_MAR1) - TRUNC(V_MAR1, 'IW') + 1, 7) + 1
                            WHEN 2 THEN V_MAR1 + 13
                            WHEN 3 THEN V_MAR1 + 12
                            WHEN 4 THEN V_MAR1 + 11
                            WHEN 5 THEN V_MAR1 + 10
                            WHEN 6 THEN V_MAR1 + 9
                            WHEN 7 THEN V_MAR1 + 8
                            WHEN 1 THEN V_MAR1 + 7
                       END ) + 7/24;
        V_TODAY := ( CASE MOD(TRUNC(V_NOV1) - TRUNC(V_NOV1, 'IW') + 1, 7) + 1
                          WHEN 2 THEN V_NOV1 + 6
                          WHEN 3 THEN V_NOV1 + 5
                          WHEN 4 THEN V_NOV1 + 4
                          WHEN 5 THEN V_NOV1 + 3
                          WHEN 6 THEN V_NOV1 + 2
                          WHEN 7 THEN V_NOV1 + 1
                          WHEN 1 THEN V_NOV1
                     END ) + 7/24;
    END IF;

    BEGIN
        SELECT CASE WHEN V_STANDARD >= V_FROMDAY AND V_STANDARD <= V_TODAY
                    THEN V_STANDARD + NVL(NVL(SUMMER_TIME, "INTERVAL"), 0) / 24
                    ELSE V_STANDARD + NVL("INTERVAL", 0) / 24
               END
          INTO V_SITE_TIME
          FROM (
                SELECT SUMMER_TIME, "INTERVAL"
                  FROM SCM_SITE_M_SN A
                 WHERE A.SITE_ID = V_SITE_ID
                 ORDER BY A."INTERVAL" DESC NULLS LAST
               )
         WHERE ROWNUM <= 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_SITE_TIME := NULL;
    END;

    RETURN V_SITE_TIME;

END;