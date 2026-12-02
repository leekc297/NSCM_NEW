FUNCTION           "FN_GET_SSP_ETA_DATE" 
(
    P_DIVISION_ID    IN  VARCHAR2
  , P_BOD_ID         IN  VARCHAR2,
    P_YYYYMMDD       IN  VARCHAR2   /* 출하일 */
)
RETURN VARCHAR2
/*
 * Program ID   : FN_GET_SSP_ETA_DATE
 * Description  : 출하일 기준 항차고려한 ETA DATE 산출
 *
 *
 * Program History
 *===================================================================================================
 *   Date       In Charge      Description
 *===================================================================================================
 * 2019.10.29   juhlee         Initial Release [PJ20189106] 전지.GSCM 고도화 이행
 * 2020.04.17   juhlee         [PJ20199555] 공급 대응력 향상을 위한 자재재공 수급 점검 체계 개선
 *                                          전극 SITE 출발의 경우 INCORTERMS 조건 없이 순수 ROUTE 기준으로 계산될수 있게 수정
 * 2021.01.19   KIMBK          전극 처리 로직과 동일하게 변경
 * 2021.09.01   SSP Pjt.       SCP_MST_BOD_N_V 적용
 * 2026.07.06   ZIONEX         [PJ202650304] NextSCM Migration
 */
IS
    V_ETA_DATE        VARCHAR2(8 CHAR);
    V_ETA_DATE_ORG    VARCHAR2(8 CHAR);
    V_CHECK           PLS_INTEGER;
    V_LT_TOTAL        PLS_INTEGER;
    V_ORIGIN_YN       VARCHAR2(1 CHAR);
    V_OPERATION_GROUP VARCHAR2(3 CHAR);
    V_SEGMENT3        VARCHAR2(3 CHAR);
BEGIN

    /* ---- FROM SITE가 전극일 경우 INCORTERMS 조건 없이 순수 ROUTE 기준으로 계산
       SELECT @v_check   =  CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.LT_TOTAL_ORIGIN
                            ELSE  B.LT_TOTAL END
                          -
                           CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.SHIP_LT_TOTAL_ORIGIN
                            ELSE  B.SHIP_LT_TOTAL END
       ,      @v_lt_total = CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.LT_TOTAL_ORIGIN
                            ELSE  B.LT_TOTAL END
       ,      @v_origin_yn = CASE WHEN FS.OPERATION_GROUP = 'E' THEN 'Y' ELSE 'Y' END
       FROM   SCP_MST_BOD_N_V B WITH(NOLOCK)
          JOIN SCM_MST_SITE  FS WITH(NOLOCK)
            ON FS.DIVISION_ID = B.DIVISION_ID
           AND FS.SCM_SITE_ID = B.FROM_SITE
       WHERE  B.DIVISION_ID = @p_division_id
       AND    B.BOD_ID      = @p_bod_id
       ; */

    BEGIN
        SELECT CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.LT_TOTAL_ORIGIN
                    ELSE B.LT_TOTAL_ORIGIN END
               -
               CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.SHIP_LT_TOTAL_ORIGIN
                    ELSE B.SHIP_LT_TOTAL_ORIGIN END
             , CASE WHEN FS.OPERATION_GROUP = 'E' THEN B.LT_TOTAL_ORIGIN
                    ELSE B.LT_TOTAL END
             , CASE WHEN FS.OPERATION_GROUP = 'E' THEN 'Y' ELSE 'N' END
             , FS.OPERATION_GROUP   /* ETA 계산을 위한 LT CONDITION 정보 및 OPERATION GROUP 정보 추가 */
             , C.SEGMENT3
          INTO V_CHECK
             , V_LT_TOTAL
             , V_ORIGIN_YN
             , V_OPERATION_GROUP
             , V_SEGMENT3
          FROM SCP_MST_BOD_N_V              B
             , SCM_MST_SITE                 FS
             , SCM_ADM_LOOKUP_MASTER_DETAIL C
         WHERE FS.DIVISION_ID   = B.DIVISION_ID
           AND FS.SCM_SITE_ID   = B.FROM_SITE
           AND B.SSP_INCOTERMS  = C.SEGMENT1
           AND C.LOOKUP_TYPE    = 'INCOTERMS'
           AND B.DIVISION_ID    = P_DIVISION_ID
           AND B.BOD_ID         = P_BOD_ID;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            V_CHECK := NULL;
    END;


    IF V_CHECK = 0 THEN

        V_ETA_DATE := TO_CHAR(TO_DATE(P_YYYYMMDD, 'YYYYMMDD') + V_LT_TOTAL, 'YYYYMMDD');

    ELSE

        /* SELECT   @v_eta_date = MIN(CONVERT(VARCHAR,DATEADD(D, B.LT_TOTAL - B.SHIP_LT_TOTAL  ,CONVERT(DATETIME,C.BASIS_YYYYMMDD  ,112)),112))
           FROM (
                   SELECT DIVISION_ID
                   ,      BOD_ID
                   ,      FROM_SITE
                   ,      TO_SITE
                   ,      INCOTERMS
                   ,      TRANSPORT_MODE
                   ,      CASE WHEN @v_origin_yn = 'Y' THEN  LT_TOTAL_ORIGIN      ELSE  LT_TOTAL      END  AS LT_TOTAL
                   ,      CASE WHEN @v_origin_yn = 'Y' THEN  SHIP_LT_TOTAL_ORIGIN ELSE  SHIP_LT_TOTAL END  AS SHIP_LT_TOTAL
                   ,      CASE WHEN DAYOFWEEK = 'days_mon' THEN 'MON'
                               WHEN DAYOFWEEK = 'days_tue' THEN 'TUE'
                               WHEN DAYOFWEEK = 'days_wed' THEN 'WED'
                               WHEN DAYOFWEEK = 'days_thu' THEN 'THU'
                               WHEN DAYOFWEEK = 'days_fri' THEN 'FRI'
                               WHEN DAYOFWEEK = 'days_sat' THEN 'SAT'
                               WHEN DAYOFWEEK = 'days_sun' THEN 'SUN'
                          ELSE ''END AS DAYOFWEEK
                   ,      EXIST_YN
                   FROM SCP_MST_BOD_N_V WITH(NOLOCK)
                        UNPIVOT (EXIST_YN FOR DAYOFWEEK
                                           IN (DAYS_MON,DAYS_TUE,DAYS_WED,DAYS_THU,DAYS_FRI,DAYS_SAT,DAYS_SUN)
                                ) AS UNPVT
                   WHERE DIVISION_ID = @p_division_id
                   AND   BOD_ID  = @p_bod_id
               )  B
           JOIN SCM_SYS_CALENDAR_M C WITH(NOLOCK)
             ON B.DAYOFWEEK = C.DAYOFWEEK
            AND C.BASIS_YYYYMMDD >= CONVERT(VARCHAR,DATEADD(D, B.SHIP_LT_TOTAL  ,   CONVERT(DATETIME,@p_yyyymmdd ,112)),112)
            AND C.BASIS_YYYYMMDD <= CONVERT(VARCHAR,DATEADD(D, B.SHIP_LT_TOTAL + 6 ,CONVERT(DATETIME,@p_yyyymmdd ,112)),112)
            AND B.EXIST_YN ='Y'
            ; */

        V_ETA_DATE_ORG := TO_CHAR(TO_DATE(P_YYYYMMDD, 'YYYYMMDD') + (V_LT_TOTAL - V_CHECK), 'YYYYMMDD');

        BEGIN
            SELECT CASE WHEN V_OPERATION_GROUP = 'E'
                        THEN MIN(TO_CHAR(TO_DATE(C.BASIS_YYYYMMDD, 'YYYYMMDD') + (LT_TOTAL - SHIP_LT_TOTAL), 'YYYYMMDD'))
                        ELSE
                             CASE WHEN V_SEGMENT3 <> 'F'
                                  THEN MIN(TO_CHAR(TO_DATE(C.BASIS_YYYYMMDD, 'YYYYMMDD'), 'YYYYMMDD'))
                                  ELSE
                                       CASE WHEN V_ETA_DATE_ORG = MIN(TO_CHAR(TO_DATE(C.BASIS_YYYYMMDD, 'YYYYMMDD'), 'YYYYMMDD'))
                                            THEN MIN(TO_CHAR(TO_DATE(C.BASIS_YYYYMMDD, 'YYYYMMDD')
                                                     + (CASE WHEN LT_TOTAL - SHIP_LT_TOTAL = 0 THEN 0 ELSE (LT_TOTAL - SHIP_LT_TOTAL) END), 'YYYYMMDD'))
                                            ELSE MIN(TO_CHAR(TO_DATE(C.BASIS_YYYYMMDD, 'YYYYMMDD')
                                                     + (CASE WHEN LT_TOTAL - SHIP_LT_TOTAL = 0 THEN 0 ELSE (LT_TOTAL - SHIP_LT_TOTAL) - 1 END), 'YYYYMMDD'))
                                       END
                             END
                   END
              INTO V_ETA_DATE
              FROM (
                    SELECT DIVISION_ID
                         , BOD_ID
                         , FROM_SITE
                         , TO_SITE
                         , INCOTERMS
                         , TRANSPORT_MODE
                         , CASE WHEN V_ORIGIN_YN = 'Y' THEN LT_TOTAL_ORIGIN      ELSE LT_TOTAL_SSP      END AS LT_TOTAL
                         , CASE WHEN V_ORIGIN_YN = 'Y' THEN SHIP_LT_TOTAL_ORIGIN ELSE SHIP_LT_TOTAL_SSP END AS SHIP_LT_TOTAL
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
                                IN (DAYS_MON, DAYS_TUE, DAYS_WED, DAYS_THU, DAYS_FRI, DAYS_SAT, DAYS_SUN)
                            )
                     WHERE DIVISION_ID = P_DIVISION_ID
                       AND BOD_ID       = P_BOD_ID
                   ) B
                 , SCM_SYS_CALENDAR_M C
                 , SCM_MST_SITE       FS
             WHERE B.DAYOFWEEK      = C.DAYOFWEEK
               AND FS.DIVISION_ID   = B.DIVISION_ID
               AND FS.SCM_SITE_ID   = B.FROM_SITE
               AND B.EXIST_YN       = 'Y'
               AND C.BASIS_YYYYMMDD >= TO_CHAR(TO_DATE(P_YYYYMMDD, 'YYYYMMDD') + B.SHIP_LT_TOTAL, 'YYYYMMDD')       /* YYYYMMDD + SHIP_LT_TOTAL */
               AND C.BASIS_YYYYMMDD <= TO_CHAR(TO_DATE(P_YYYYMMDD, 'YYYYMMDD') + B.SHIP_LT_TOTAL + 6, 'YYYYMMDD')   /* YYYYMMDD + SHIP_LT_TOTAL + 7 */
             GROUP BY FS.OPERATION_GROUP;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                V_ETA_DATE := NULL;
        END;

    END IF;


    IF V_ETA_DATE IS NULL THEN

        V_ETA_DATE := P_YYYYMMDD;

    END IF;


    RETURN V_ETA_DATE;

END FN_GET_SSP_ETA_DATE;