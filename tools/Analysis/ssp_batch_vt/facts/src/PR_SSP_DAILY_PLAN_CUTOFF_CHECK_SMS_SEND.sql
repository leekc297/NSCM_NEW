PROCEDURE         PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND
/*
 * Program ID   : PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND
 * Description  : CUTOFF 실행 기준시간 초과 SMS 알림
 * OutTable     :
 * Execute      :
 * Program History
 *===================================================================================================
 *   Date       In Charge       Description
 *===================================================================================================
 * 2026.07.23   강주용     [E20260723-001370] SSP Plan 장애 발생 알람 체계 정비
 * 2026.11.29    강주용     [E20261104-001040] SSP Summer Time 적용 관련 / 기준시간 LOOKUP으로 변경
 * 2026.11.16    강주용     [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
 * 2026.11.26   ZIONEX       [E20261104-001040] · [E20261116-000163] 써머타임 적용 시간 · 기준시간 LOOKUP 반영
 */
AS
   /* LOG 용 변수 설정 */
    V_PROGRAM_NAME         VARCHAR2(150 CHAR) := 'PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND';
    V_LOG_TYPE             VARCHAR2(30 CHAR);  /* START/END/ERROR/... */
    N_LOG_COUNT            PLS_INTEGER := 0;
    V_LOG_MESSAGE          VARCHAR2(1000 CHAR);
    V_DESCRIPTION          VARCHAR2(500 CHAR);
    D_EVENT_DATE           DATE;
    V_TEXT                 VARCHAR2(200 CHAR);
    V_CODE                 VARCHAR2(10 CHAR);

    V_RS                   VARCHAR2(10 CHAR);
    V_MESSAGE              VARCHAR2(100 CHAR);

    V_COMPANY_ID           VARCHAR2(30 CHAR);
    V_DIV_TXT              VARCHAR2(30 CHAR);
    V_ERR_MSG              VARCHAR2(1000 CHAR);

     /* 원본 DECLARE CUR_DEALY CURSOR (본문 안 선언) → 선언부로 이동 : 예외부에서 %ISOPEN 으로 닫기 위함
       원본 WITH(NOLOCK) / (NOLOCK) : Oracle 은 읽기 일관성이라 대응 힌트 없음 → 제거
       원본 WITH CAL AS (...) : 배치 SQL 이라 WITH 그대로 사용(CNS 가이드 「배치는 협의 후 사용」, 11-26 문석님 확인) · 서머타임 시작(IA · IC) · 종료(IB · ID)
       원본 JOIN / LEFT OUTER JOIN ... ON → 쉼표 조인 · (+)
       원본 IIF(ISNULL(x,'') = '', ...) → CASE WHEN x IS NULL (Oracle 은 '' = NULL)
       원본 문자열 + 연결(하나라도 NULL 이면 NULL) → CASE WHEN … IS NULL THEN NULL ELSE … || … END
       원본 EOMONTH(BASIS_YYYYMMDD)                          → LAST_DAY(TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD'))
       원본 (CONVERT(INT,DATE_SHORT2_NAME)-1)/7+1 (정수 나눗셈) → TRUNC((TO_NUMBER(DATE_SHORT2_NAME) - 1) / 7) + 1
       원본 DATEADD(HOUR, n, BASIS_YYYYMMDD)                 → TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD') + n / 24
       원본 CONVERT(CHAR(5), DATEADD(MI, -60, SEGMENT3), 108) → TO_CHAR(TO_DATE(SEGMENT3, 'HH24:MI') - 60 / 1440, 'HH24:MI')
       원본 LEFT(x, 8)                                       → SUBSTR(x, 1, 8)
       원본 CONVERT(VARCHAR(4), GETDATE(), 112)              → TO_CHAR(SYSDATE, 'YYYY')
       원본 CONVERT(NVARCHAR, GETDATE(), 112)                → TO_CHAR(SYSDATE, 'YYYYMMDD')
       원본 CONVERT(CHAR(5), GETDATE(), 108)                 → TO_CHAR(SYSDATE, 'HH24:MI')
       원본 CONVERT(CHAR(5), DATEADD(MI, -10, GETDATE()), 108) → TO_CHAR(SYSDATE - 10 / 1440, 'HH24:MI') */
    CURSOR CUR_DEALY IS
        -- START [E20261104-001040] SSP Summer Time 적용 관련 / 기준시간 LOOKUP으로 변경
        WITH CAL AS (SELECT CASE WHEN CALENDAR_MONTH IS NULL OR SMT_NO IS NULL OR DAYOFWEEK IS NULL THEN NULL  /* 원본 + 연결 : 하나라도 NULL 이면 NULL */
                                 ELSE CALENDAR_MONTH || ':' || SMT_NO || ':' || DAYOFWEEK
                            END AS SMT_DT
                          , BASIS_YYYYMMDD
                       FROM (SELECT CALENDAR_MONTH
                                  , CASE WHEN TO_CHAR(LAST_DAY(TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD')) - 7, 'YYYYMMDD') < BASIS_YYYYMMDD
                                         THEN 'L'
                                         ELSE TO_CHAR(TRUNC((TO_NUMBER(DATE_SHORT2_NAME) - 1) / 7) + 1)
                                    END AS SMT_NO  --마지막 차수는 'L' (주차수 아님,요일의 회차수)
                                  , DAYOFWEEK
                                  , BASIS_YYYYMMDD
                               FROM SCM_SYS_CALENDAR_M
                              WHERE CALENDAR_YYYY = TO_CHAR(SYSDATE, 'YYYY')
                            )
        )
        SELECT XA.COMPANY_ID
             , XA.DIV_TXT
          FROM (
                    /* 원본
                    SELECT '8X' AS DIV_TXT --81/82
                         , COMPANY_ID
                         , CASE WHEN COMPANY_ID = 'WA00' THEN '16:20' --초과 기준 시간
                                WHEN COMPANY_ID = 'NJ00' THEN '10:40'
                                WHEN COMPANY_ID = 'NB00' THEN '10:40'
                                WHEN COMPANY_ID = 'HM00' THEN '09:30'
                                WHEN COMPANY_ID = 'HQ00' THEN '07:30'
                                WHEN COMPANY_ID = 'HG00' THEN '20:40'
                                WHEN COMPANY_ID = 'GM00' THEN '21:10'
                                WHEN COMPANY_ID = 'HD00' THEN '21:40'
                                WHEN COMPANY_ID = 'MI00' THEN '20:40'
                                WHEN COMPANY_ID = 'NA00' THEN '10:40'
                                WHEN COMPANY_ID = 'ST00' THEN '20:40'
                            END AS CUTOFF_TIME
                    FROM SSP_MST_SHIP_PLAN_SCHEDULE WITH(NOLOCK)
                    WHERE 1 = 1
                    AND PLAN_START_YYYYMMDD = CONVERT(NVARCHAR, GETDATE(), 112) --운영용
                    AND CURRENT_PLAN_DATE_YN != 'Y'

                    UNION ALL --전극
                    SELECT 'EE' AS DIV_TXT
                         , COMPANY_ID
                         , CASE WHEN COMPANY_ID = 'WA00' THEN '15:50' --초과 기준 시간
                                WHEN COMPANY_ID = 'NJ00' THEN '11:50'
                                WHEN COMPANY_ID = 'NB00' THEN '10:50'
                                WHEN COMPANY_ID = 'HM00' THEN '09:50'
                                WHEN COMPANY_ID = 'HQ00' THEN '07:50'
                                WHEN COMPANY_ID = 'HG00' THEN '21:00'
                                WHEN COMPANY_ID = 'GM00' THEN '20:00'
                                WHEN COMPANY_ID = 'HD00' THEN '20:50'
                                WHEN COMPANY_ID = 'MI00' THEN '20:50'
                                WHEN COMPANY_ID = 'NA00' THEN '10:50'
                                WHEN COMPANY_ID = 'ST00' THEN '20:50'
                            END AS CUTOFF_TIME
                    FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE WITH(NOLOCK)
                    WHERE 1 = 1
                    AND PLAN_START_YYYYMMDD = CONVERT(NVARCHAR, GETDATE(), 112) --운영용
                    AND CURRENT_PLAN_DATE_YN != 'Y'

                    UNION ALL --소형
                    SELECT '40' AS DIV_TXT
                         , COMPANY_ID
                         , CUTOFF_TIME
                      FROM (SELECT 'NJ00' AS COMPANY_ID
                                 , '11:10' AS CUTOFF_TIME
                                 , COUNT(ATTRIBUTE10) AS ROW_CNT
                            FROM   SSP_ANL_SHIP_PLAN_40 (NOLOCK)
                            WHERE  1 = 1
                            AND    DIVISION_ID = '40'
                            AND    PLAN_START_YYYYMMDD = CONVERT(NVARCHAR, GETDATE(), 112)
                            AND    MEASURE = 'SHIP_CONFIRM'
                            AND    ATTRIBUTE10 = 'NJ00'
                            UNION ALL
                            SELECT 'AZ00' AS COMPANY_ID
                                 , '10:40' AS CUTOFF_TIME
                                 , COUNT(ATTRIBUTE10) AS ROW_CNT
                            FROM   SSP_ANL_SHIP_PLAN_40 (NOLOCK)
                            WHERE  1 = 1
                            AND    DIVISION_ID = '40'
                            AND    PLAN_START_YYYYMMDD = CONVERT(NVARCHAR, GETDATE(), 112)
                            AND    MEASURE = 'SHIP_CONFIRM'
                            AND    ATTRIBUTE10 = 'AZ00'
                            UNION ALL
                            SELECT 'HQ00' AS COMPANY_ID
                                 , '08:10' AS CUTOFF_TIME
                                 , COUNT(ATTRIBUTE10) AS ROW_CNT
                            FROM   SSP_ANL_SHIP_PLAN_40 (NOLOCK)
                            WHERE  1 = 1
                            AND    DIVISION_ID = '40'
                            AND    PLAN_START_YYYYMMDD = CONVERT(NVARCHAR, GETDATE(), 112)
                            AND    MEASURE = 'SHIP_CONFIRM'
                            AND    ATTRIBUTE10 = 'HQ00'
                    ) A
                    WHERE ROW_CNT = 0
                    */
                    -- START [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
                    -- 원본 SELECT IIF(C.SEGMENT1 = 'PLAN_AUTO', '8X', 'EE') AS DIV_TXT
                SELECT '8X' AS DIV_TXT
                    -- END [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
                     , B.SEGMENT2 AS COMPANY_ID
                     , CASE WHEN IA.BASIS_YYYYMMDD IS NULL
                             AND IB.BASIS_YYYYMMDD IS NULL                                                     --서머타임 미적용일때
                            THEN B.SEGMENT3                                                                    -- CUTOFF기준시간
                            WHEN TO_DATE(IA.BASIS_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(SCM_ARR_SPL_VAL(B.SEGMENT4, ':', 4)) / 24 <= SYSDATE
                             AND TO_DATE(IB.BASIS_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(SCM_ARR_SPL_VAL(B.SEGMENT5, ':', 4)) / 24 >= SYSDATE  --서머타임 적용일때
                            THEN TO_CHAR(TO_DATE(B.SEGMENT3, 'HH24:MI') - 60 / 1440, 'HH24:MI')              -- CUTOFFR기준시간 -60분
                            ELSE B.SEGMENT3                                                                    -- CUTOFF기준시간
                       END AS CUTOFF_TIME
                  FROM SSP_MST_SHIP_PLAN_SCHEDULE A
                     , SCM_ADM_LOOKUP_MASTER_DETAIL B
                     , CAL IA
                     , CAL IB
                 WHERE B.SEGMENT2                = A.COMPANY_ID
                   AND IA.SMT_DT(+)              = SUBSTR(B.SEGMENT4, 1, 8)
                   AND IB.SMT_DT(+)              = SUBSTR(B.SEGMENT5, 1, 8)
                   AND B.LOOKUP_TYPE             = 'DAILY_CUTOFF_DELAY_ALARM_MGNT'
                    -- START [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
                    -- 원본 AND C.SEGMENT1 IN ('PLAN_AUTO','PLAN_EE') -- 40, 81, 82
                   AND B.SEGMENT1                = 'PLAN_AUTO' -- 81, 82
                    -- END [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
                   AND A.CURRENT_PLAN_DATE_YN   != 'Y'
                   AND B.VALID_YN                = 'Y'
                   AND A.PLAN_START_YYYYMMDD     = TO_CHAR(SYSDATE, 'YYYYMMDD') --운영용

                    -- START [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완
                 UNION ALL
                SELECT 'EE' AS DIV_TXT
                     , D.SEGMENT2 AS COMPANY_ID
                     , CASE WHEN IC.BASIS_YYYYMMDD IS NULL
                             AND ID.BASIS_YYYYMMDD IS NULL                                                     --서머타임 미적용일때
                            THEN D.SEGMENT3                                                                    -- CUTOFF기준시간
                            WHEN TO_DATE(IC.BASIS_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(SCM_ARR_SPL_VAL(D.SEGMENT4, ':', 4)) / 24 <= SYSDATE
                             AND TO_DATE(ID.BASIS_YYYYMMDD, 'YYYYMMDD') + TO_NUMBER(SCM_ARR_SPL_VAL(D.SEGMENT5, ':', 4)) / 24 >= SYSDATE  --서머타임 적용일때
                            THEN TO_CHAR(TO_DATE(D.SEGMENT3, 'HH24:MI') - 60 / 1440, 'HH24:MI')              -- CUTOFFR기준시간 -60분
                            ELSE D.SEGMENT3                                                                    -- CUTOFF기준시간
                       END AS CUTOFF_TIME
                  FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE C
                     , SCM_ADM_LOOKUP_MASTER_DETAIL D
                     , CAL IC
                     , CAL ID
                 WHERE D.SEGMENT2                = C.COMPANY_ID
                   AND IC.SMT_DT(+)              = SUBSTR(D.SEGMENT4, 1, 8)
                   AND ID.SMT_DT(+)              = SUBSTR(D.SEGMENT5, 1, 8)
                   AND D.LOOKUP_TYPE             = 'DAILY_CUTOFF_DELAY_ALARM_MGNT'
                   AND D.SEGMENT1                = 'PLAN_EE'
                   AND C.CURRENT_PLAN_DATE_YN   != 'Y'
                   AND D.VALID_YN                = 'Y'
                   AND C.PLAN_START_YYYYMMDD     = TO_CHAR(SYSDATE, 'YYYYMMDD') --운영용
                    -- END [E20261116-000163] 써머타임 적용 시간 Plan 알람 관련 추가 보완

                 UNION ALL
                SELECT '40' AS DIV_TXT
                     , E.SEGMENT2 AS COMPANY_ID
                     , E.SEGMENT3 AS CUTOFF_TIME
                  FROM SCM_ADM_LOOKUP_MASTER_DETAIL E
                     , SSP_ANL_SHIP_PLAN_40 F
                 WHERE F.ATTRIBUTE10(+)          = E.SEGMENT2
                   AND F.DIVISION_ID(+)          = '40'
                   AND F.MEASURE(+)              = 'SHIP_CONFIRM'
                   AND E.LOOKUP_TYPE             = 'DAILY_CUTOFF_DELAY_ALARM_MGNT'
                   AND E.SEGMENT1                = 'PLAN_40'
                   AND E.VALID_YN                = 'Y'
                   AND F.PLAN_START_YYYYMMDD(+)  = TO_CHAR(SYSDATE, 'YYYYMMDD')
                 GROUP BY E.SEGMENT2
                        , E.SEGMENT3
                HAVING COUNT(F.ATTRIBUTE10) = 0
               ) XA
         WHERE XA.CUTOFF_TIME <  TO_CHAR(SYSDATE, 'HH24:MI')              --현시각
           AND XA.CUTOFF_TIME >= TO_CHAR(SYSDATE - 10 / 1440, 'HH24:MI')  --현시각 10 분전
        -- END [E20261104-001040] SSP Summer Time 적용 관련 / 기준시간 LOOKUP으로 변경
        ;
BEGIN
    /* 원본 SET TRANSACTION ISOLATION LEVEL READ COMMITTED / NOCOUNT / XACT_ABORT / ANSI_WARNINGS : Oracle 대응 없음 → 제거 */

    /* 시작 LOG */
    V_LOG_TYPE    := 'START';
    V_LOG_MESSAGE := '########## Start of procedure ##########';
    V_DESCRIPTION := NULL;  /* 원본 '' : Oracle 은 '' = NULL */
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    BEGIN  /* BEGIN TRY */

        V_RS      := NULL;  /* 원본 set @rs = '' (이후 미사용) */
        V_MESSAGE := NULL;  /* 원본 set @message = '' (이후 미사용) */

        OPEN CUR_DEALY;

        LOOP
            FETCH CUR_DEALY
             INTO V_COMPANY_ID
                , V_DIV_TXT;
            EXIT WHEN CUR_DEALY%NOTFOUND;  /* WHILE(@@FETCH_STATUS = 0) */

            V_TEXT := '[' || V_DIV_TXT || ' CUTOFF DELAY - ' || V_COMPANY_ID || ']';
            V_CODE := '106';

            /* PRINT '==============================================='; */
            /* 원본 @v_code NVARCHAR → @p_category_id int 암시 변환 : Oracle 은 TO_NUMBER 로 명시 */
            SCM_ADM_SMS_SEND_BATCH(TO_NUMBER(V_CODE), V_TEXT);
        END LOOP;

        CLOSE CUR_DEALY;

    EXCEPTION  /* BEGIN CATCH */
        WHEN OTHERS THEN
            V_ERR_MSG := SUBSTR(SQLERRM, 1, 1000);

            /* IF EXISTS (SELECT 1 FROM SYS.SYSCURSORS ... CURSOR_NAME = 'CUR_DEALY') CLOSE / DEALLOCATE */
            IF CUR_DEALY%ISOPEN THEN
                CLOSE CUR_DEALY;
            END IF;

            /* ERROR LOG */
            INSERT
              INTO SCM_SYS_LOG_BATCH
                 ( PROGRAM_NAME
                 , LOG_TYPE
                 , LOG_COUNT
                 , LOG_MESSAGE
                 , DESCRIPTION
                 , EVENT_DATE
                 , CREATION_DATE
                 , CREATED_BY
                 , LAST_UPDATE_DATE
                 , LAST_UPDATED_BY
                 )
            VALUES
                 ( V_PROGRAM_NAME  /* ERROR_PROCEDURE() */
                 , 'ERROR'
                 , NULL
                 , V_ERR_MSG       /* ERROR_MESSAGE() */
                 , NULL
                 , SYSDATE
                 , SYSDATE
                 , V_PROGRAM_NAME  /* ERROR_PROCEDURE() */
                 , SYSDATE
                 , V_PROGRAM_NAME  /* ERROR_PROCEDURE() */
                 );

            COMMIT;  /* 원본은 autocommit */

            /* 원본 CATCH 는 RAISERROR/THROW 없이 return -1 로 종료(예외 삼킴·종료 LOG 생략) → RAISE 없이 RETURN */
            RETURN;  /* return -1 */
    END;  /* END CATCH; */

    /* 종료 LOG */
    V_LOG_TYPE    := 'END';
    V_LOG_MESSAGE := '########## END of procedure ##########';
    V_DESCRIPTION := NULL;  /* 원본 N'' */
    D_EVENT_DATE  := SYSDATE;
    PR_SCM_SYS_LOG_BATCH(V_PROGRAM_NAME, V_LOG_TYPE, N_LOG_COUNT, V_LOG_MESSAGE, V_DESCRIPTION, D_EVENT_DATE);

    RETURN;  /* return 1 (MSSQL 반환코드 — Oracle 프로시저는 반환값 없음) */
END PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND;