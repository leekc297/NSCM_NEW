-- ==============================================================================================================
-- SSP KPI 배치 7종 실행, Oracle(클라우드), 실행일 20261203(THU)
-- 대상(AS-IS 운영 JOB 7개, TO-BE 프로그램 상태는 사내 ZIOUI1 2026-12-03 18:37:48 조회) :
--   [R1] PR_SSP_KPI_USR_URGENT_SHIP_REQ · 운영 매일 07:00 · 2026-11-17 17:17:14 VALID
--   [R2] PR_SSP_KPI_BR_BOD_REGISTRATION · 운영 매일 07:10 · 2026-11-17 17:17:14 VALID
--   [R3] PR_SSP_KPI_SHIPMENT_PSI_DW · 운영 매주 월 06:00 · 2026-11-17 17:17:14 VALID
--   [R4] PR_SSP_KPI_ASR_AUTO_SO_RATE · 운영 매주 일, 월 07:00 · 2026-11-17 17:17:14 VALID
--   [R5] PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY · 운영 매주 월 11:00 · 2026-11-17 17:17:14 VALID
--   [R6] PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY · 운영 매주 월 11:20 · 2026-11-17 17:17:14 VALID
--   [R7] PR_SSP_KPI_SPA_OTD1 · 운영 매주 월 01:00~21:45 15분마다 · 2026-11-17 17:17:14 VALID
-- 7개 SP 인자 없음. 기준 일자는 실행 시각(SYSDATE) 이라 실행일 당일에 실행
-- 서로 결과를 넘기지 않음. 필요한 블록만 골라 실행. 운영 순서는 [R1]~[R7] 순서(월요일 06:00 PSI → 07:00 ASR → 11:00 DIA → 11:20 SPA)
-- 순서 : [K0] [K1] 확인 → 필요한 [R#] 실행 → [K0] 다시 실행 → [L1] [L2] 확인
-- 실행 : DBeaver = 쿼리 · 블록 안에 커서를 두고 Ctrl+Enter(블록 아래 / 줄은 실행하지 않음). SQL Developer · SQLcl = 블록과 / 줄까지 선택해 실행
--        파일 전체 실행(F5, Alt+X)은 하지 않음. [R1]~[R7] 이 한꺼번에 돌아감
-- 주의 : [R#] 은 프로그램 안에서 COMMIT 함. 되돌릴 수 없음
-- 실행문 = TO-BE JOB 실행문(사내 ZIOUI1 2026-12-03 18:37:48 조회). [R2] 는 실행일 행이 있으면 멈추는 확인을 앞에 덧붙임
-- 생성 2026-12-03 18:37 · tools/Analysis/ssp_it_precheck/gen_kpi_all_sql.py
-- ==============================================================================================================

-- ==============================================================================================================
-- [K0] KPI 테이블별 실행 대상 구간 건수(실행 전, 실행 뒤 같은 쿼리 다시 실행)
-- 확인 : NO = 아래 실행 블록 번호. RANGE_FROM ~ RANGE_TO = 실행일 기준 SP 가 지우고 다시 넣는 구간
-- R2 의 RANGE_CNT 가 1 이상이면 [R2] 를 실행하지 않음(실행하면 [R2] 블록이 멈춤)
-- 실행 뒤 다시 돌려 RANGE_LAST_CREATED 가 실행 시각으로 바뀌었는지 확인
-- ==============================================================================================================
WITH PRM AS (SELECT '20261203' AS P_DAY FROM DUAL)   /* 실행일. 이 줄의 값만 바꿔 실행 */
, D AS (
    SELECT PRM.P_DAY AS D0
         , TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 1, 'YYYYMMDD') AS D1
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') - 7, 'YYYYMMDD') AS PW_FROM
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') - 1, 'YYYYMMDD') AS PW_TO
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW'), 'YYYYMMDD') AS CW_FROM
         , TO_CHAR(TRUNC(TO_DATE(PRM.P_DAY, 'YYYYMMDD'), 'IW') + 6, 'YYYYMMDD') AS CW_TO
      FROM PRM
)
SELECT 'R1' AS NO, 'USR_URGENT_SHIP_REQ' AS PROGRAM_NAME, 'SSP_KPI_USR_URGENT_SHIP_REQ' AS TABLE_NAME, D.D1 AS RANGE_FROM, D.D1 AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_USR_URGENT_SHIP_REQ T WHERE T.YYYYMMDD BETWEEN D.D1 AND D.D1) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_USR_URGENT_SHIP_REQ T WHERE T.YYYYMMDD BETWEEN D.D1 AND D.D1) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_USR_URGENT_SHIP_REQ T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R2' AS NO, 'BR_BOD_REGISTRATION' AS PROGRAM_NAME, 'SSP_KPI_BR_BOD_REGISTRATION' AS TABLE_NAME, D.D0 AS RANGE_FROM, D.D0 AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_BR_BOD_REGISTRATION T WHERE T.YYYYMMDD BETWEEN D.D0 AND D.D0) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_BR_BOD_REGISTRATION T WHERE T.YYYYMMDD BETWEEN D.D0 AND D.D0) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_BR_BOD_REGISTRATION T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R3' AS NO, 'SHIPMENT_PSI_DW' AS PROGRAM_NAME, 'SSP_KPI_SHIPMENT_PSI' AS TABLE_NAME, D.D0 AS RANGE_FROM, D.D0 AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SHIPMENT_PSI T WHERE T.SUM_YYYYMMDD BETWEEN D.D0 AND D.D0) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SHIPMENT_PSI T WHERE T.SUM_YYYYMMDD BETWEEN D.D0 AND D.D0) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.SUM_YYYYMMDD) FROM SSP_KPI_SHIPMENT_PSI T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R4' AS NO, 'ASR_AUTO_SO_RATE' AS PROGRAM_NAME, 'SSP_KPI_ASR_AUTO_SO_RATE' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_ASR_AUTO_SO_RATE T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_ASR_AUTO_SO_RATE T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_ASR_AUTO_SO_RATE T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R4' AS NO, 'ASR_AUTO_SO_RATE' AS PROGRAM_NAME, 'SSP_KPI_ASR_AUTO_SO_RATE_DW' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_ASR_AUTO_SO_RATE_DW T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_ASR_AUTO_SO_RATE_DW T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_ASR_AUTO_SO_RATE_DW T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R5' AS NO, 'DIA_DELIVERY_INSTRUCTION_ACCURACY' AS PROGRAM_NAME, 'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R6' AS NO, 'SPA_SHIPPING_PLAN_ACCURACY' AS PROGRAM_NAME, 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R6' AS NO, 'SPA_SHIPPING_PLAN_ACCURACY' AS PROGRAM_NAME, 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C(RESULT)' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO AND T.VERSION_TYPE = 'RESULT') AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO AND T.VERSION_TYPE = 'RESULT') AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R6' AS NO, 'SPA_SHIPPING_PLAN_ACCURACY' AS PROGRAM_NAME, 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C(PLAN)' AS TABLE_NAME, D.CW_FROM AS RANGE_FROM, D.CW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T WHERE T.YYYYMMDD BETWEEN D.CW_FROM AND D.CW_TO AND T.VERSION_TYPE = 'PLAN') AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T WHERE T.YYYYMMDD BETWEEN D.CW_FROM AND D.CW_TO AND T.VERSION_TYPE = 'PLAN') AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R7' AS NO, 'SPA_OTD1' AS PROGRAM_NAME, 'SSP_KPI_SPA_OTD1' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1 T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_OTD1 T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO) AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_OTD1 T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R7' AS NO, 'SPA_OTD1' AS PROGRAM_NAME, 'SSP_KPI_SPA_OTD1_C(RESULT)' AS TABLE_NAME, D.PW_FROM AS RANGE_FROM, D.PW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1_C T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO AND T.VERSION_TYPE = 'RESULT') AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_OTD1_C T WHERE T.YYYYMMDD BETWEEN D.PW_FROM AND D.PW_TO AND T.VERSION_TYPE = 'RESULT') AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_OTD1_C T) AS TABLE_LAST_DAY
  FROM D
 UNION ALL
SELECT 'R7' AS NO, 'SPA_OTD1' AS PROGRAM_NAME, 'SSP_KPI_SPA_OTD1_C(PLAN)' AS TABLE_NAME, D.CW_FROM AS RANGE_FROM, D.CW_TO AS RANGE_TO
     , (SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1_C T WHERE T.YYYYMMDD BETWEEN D.CW_FROM AND D.CW_TO AND T.VERSION_TYPE = 'PLAN') AS RANGE_CNT
     , (SELECT TO_CHAR(MAX(T.CREATION_DATE), 'YYYY-MM-DD HH24:MI:SS') FROM SSP_KPI_SPA_OTD1_C T WHERE T.YYYYMMDD BETWEEN D.CW_FROM AND D.CW_TO AND T.VERSION_TYPE = 'PLAN') AS RANGE_LAST_CREATED
     , (SELECT MAX(T.YYYYMMDD) FROM SSP_KPI_SPA_OTD1_C T) AS TABLE_LAST_DAY
  FROM D
 ORDER BY 1, 3;

-- ==============================================================================================================
-- [K1] KPI JOB 7개 상태 · 실행 중 JOB
-- 확인 : ENABLED = TRUE 면 스케줄대로 자동 실행됨. RUNNING_SID 값이 있으면 실행 중이므로 같은 블록 실행하지 않음
-- ==============================================================================================================
SELECT J.JOB_NAME
     , J.ENABLED
     , J.STATE
     , J.REPEAT_INTERVAL
     , J.LAST_START_DATE
     , J.LAST_RUN_DURATION
     , J.NEXT_RUN_DATE
     , R.SESSION_ID AS RUNNING_SID
  FROM ALL_SCHEDULER_JOBS J
  LEFT JOIN ALL_SCHEDULER_RUNNING_JOBS R
    ON R.OWNER    = J.OWNER
   AND R.JOB_NAME = J.JOB_NAME
 WHERE J.OWNER = 'SCM_MGR'
   AND J.JOB_NAME IN ('JOB_PR_SSP_KPI_USR_URGENT_SHIP_REQ',
                      'JOB_PR_SSP_KPI_BR_BOD_REGISTRATION',
                      'JOB_PR_SSP_KPI_SHIPMENT_PSI_DW',
                      'JOB_PR_SSP_KPI_ASR_AUTO_SO_RATE',
                      'JOB_PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY',
                      'JOB_PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY',
                      'JOB_PR_SSP_KPI_SPA_OTD1')
 ORDER BY J.JOB_NAME;

-- ==============================================================================================================
-- [K2] PR_SSP_KPI_SHIPMENT_PSI_DW 입력 자료(일마감 결과) 최근 일자
-- 확인 : [R3] 은 SSP_ANL_SHIP_PLAN_40, SSP_ANL_SHIP_PLAN_C 를 읽음. 실행일 일마감이 끝난 뒤 [R3] 실행
-- ==============================================================================================================
WITH PRM AS (SELECT '20261203' AS P_DAY FROM DUAL)   /* 실행일. 이 줄의 값만 바꿔 실행 */
SELECT '40' AS SRC
     , MAX(A.PLAN_START_YYYYMMDD) AS LAST_PLAN_START
     , SUM(CASE WHEN A.PLAN_START_YYYYMMDD = PRM.P_DAY THEN 1 ELSE 0 END) AS DAY_ROWS
  FROM SSP_ANL_SHIP_PLAN_40 A
     , PRM
 WHERE A.PLAN_START_YYYYMMDD >= TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 7, 'YYYYMMDD')
 UNION ALL
SELECT 'C'
     , MAX(A.PLAN_START_YYYYMMDD)
     , SUM(CASE WHEN A.PLAN_START_YYYYMMDD = PRM.P_DAY THEN 1 ELSE 0 END)
  FROM SSP_ANL_SHIP_PLAN_C A
     , PRM
 WHERE A.PLAN_START_YYYYMMDD >= TO_CHAR(TO_DATE(PRM.P_DAY, 'YYYYMMDD') - 7, 'YYYYMMDD');

-- ==============================================================================================================
-- [R1] PR_SSP_KPI_USR_URGENT_SHIP_REQ 실행
-- JOB : JOB_PR_SSP_KPI_USR_URGENT_SHIP_REQ(운영 매일 07:00) · 집계일 = 실행일 - 1(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_USR_URGENT_SHIP_REQ
-- 다시 실행 : 집계일 행을 지우고 다시 넣음
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_USR_URGENT_SHIP_REQ (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_USR_URGENT_SHIP_REQ;
END;

/

-- ==============================================================================================================
-- [R2] PR_SSP_KPI_BR_BOD_REGISTRATION 실행
-- JOB : JOB_PR_SSP_KPI_BR_BOD_REGISTRATION(운영 매일 07:10) · 집계일 = 실행일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_BR_BOD_REGISTRATION
-- 다시 실행 : 지우지 않고 INSERT 만 함. PK 없음. 같은 날 두 번 실행하면 행이 두 벌. 실행 전 확인을 덧붙임
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- ==============================================================================================================
DECLARE
  N_CNT NUMBER;
BEGIN
  /* 실행 전 확인(원문에 없음) : 실행일 행이 이미 있으면 멈춤. 원문은 INSERT 만 하고 PK 가 없어 다시 실행하면 같은 행이 한 번 더 들어감 */
  SELECT COUNT(*) INTO N_CNT FROM SSP_KPI_BR_BOD_REGISTRATION WHERE YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD');
  IF N_CNT > 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'SSP_KPI_BR_BOD_REGISTRATION 실행일 행 ' || N_CNT || '건 있음. 다시 실행하지 않음');
  END IF;
  /* step 2 : PR_SSP_KPI_BR_BOD_REGISTRATION (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_BR_BOD_REGISTRATION;
END;

/

-- ==============================================================================================================
-- [R3] PR_SSP_KPI_SHIPMENT_PSI_DW 실행
-- JOB : JOB_PR_SSP_KPI_SHIPMENT_PSI_DW(운영 매주 월 06:00) · 집계일 SUM_YYYYMMDD = 실행일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_SHIPMENT_PSI
-- 다시 실행 : 같은 집계일 행을 지우고 다시 넣음. 월요일이 아닌 날 실행하면 월요일이 아닌 집계일 행이 생기고 다음 회차 시작일 판정에 쓰임
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- 실행 전 [K2] 로 실행일 일마감 결과 확인
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_SHIPMENT_PSI_DW (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_SHIPMENT_PSI_DW;
END;

/

-- ==============================================================================================================
-- [R4] PR_SSP_KPI_ASR_AUTO_SO_RATE 실행
-- JOB : JOB_PR_SSP_KPI_ASR_AUTO_SO_RATE(운영 매주 일, 월 07:00) · 실행일이 속한 주의 전주 월~일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_ASR_AUTO_SO_RATE, SSP_KPI_ASR_AUTO_SO_RATE_DW
-- 다시 실행 : 전주 월~일 행을 지우고 다시 넣음
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_ASR_AUTO_SO_RATE (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_ASR_AUTO_SO_RATE;
END;

/

-- ==============================================================================================================
-- [R5] PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY 실행
-- JOB : JOB_PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY(운영 매주 월 11:00) · 실행일이 속한 주의 전주 월~일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY
-- 다시 실행 : 전주 월~일 행을 지우고 다시 넣음
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY;
END;

/

-- ==============================================================================================================
-- [R6] PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY 실행
-- JOB : JOB_PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY(운영 매주 월 11:20) · 실적 = 전주 월~일, 계획 = 이번 주 월~일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY, SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C
-- 다시 실행 : 구간 행을 지우고 다시 넣음. 이번 주 계획(VERSION_TYPE PLAN)은 실행 시점 확정 수량으로 바뀌고 다음 주 실행 때 계획 수량으로 쓰임
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY;
END;

/

-- ==============================================================================================================
-- [R7] PR_SSP_KPI_SPA_OTD1 실행
-- JOB : JOB_PR_SSP_KPI_SPA_OTD1(운영 매주 월 01:00~21:45 15분마다) · 계획 = 이번 주 월~일, 실적 = 전주 월~일(실행 시각 SYSDATE 기준, 날짜 인자 없음)
-- 쓰는 테이블 : SSP_KPI_SPA_OTD1, SSP_KPI_SPA_OTD1_C
-- 다시 실행 : 월요일 01시(계획), 월요일 06~21시(실적)에만 처리함. 그 밖의 시각에는 로그만 남기고 행을 만들지 않음. 계획은 이번 주 행이 있으면 건너뜀, 실적은 이미 들어간 법인을 건너뜀
-- 변경 문장. 프로그램 안에서 COMMIT 함
-- 실행일 20261203(THU) 은 월요일이 아님. 이 날 실행하면 행이 생기지 않음
-- ==============================================================================================================
BEGIN
  /* step 2 : PR_SSP_KPI_SPA_OTD1 (성공 시 작업 종료(성공) / 실패 시 작업 종료(실패)) */
  PR_SSP_KPI_SPA_OTD1;
END;

/

-- ==============================================================================================================
-- [L1] KPI 프로그램 실행 로그(실행일)
-- 확인 : START 뒤 END. ERROR 면 LOG_MESSAGE, SQL_ERR_MSG 회신. END 의 DESCRIPTION = 소요 시간
-- ==============================================================================================================
WITH PRM AS (SELECT '20261203' AS P_DAY FROM DUAL)   /* 실행일. 이 줄의 값만 바꿔 실행 */
SELECT L.EVENT_DATE
     , L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.LOG_COUNT
     , SUBSTR(L.LOG_MESSAGE, 1, 200) AS LOG_MESSAGE
     , SUBSTR(L.DESCRIPTION, 1, 300) AS DESCRIPTION
     , L.SQL_ERR_CODE
     , SUBSTR(L.SQL_ERR_MSG, 1, 300) AS SQL_ERR_MSG
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.EVENT_DATE >= TO_DATE(PRM.P_DAY, 'YYYYMMDD')
   AND L.EVENT_DATE <  TO_DATE(PRM.P_DAY, 'YYYYMMDD') + 1
   AND L.PROGRAM_NAME IN ('PR_SSP_KPI_USR_URGENT_SHIP_REQ',
                         'PR_SSP_KPI_BR_BOD_REGISTRATION',
                         'PR_SSP_KPI_SHIPMENT_PSI_DW',
                         'PR_SSP_KPI_ASR_AUTO_SO_RATE',
                         'PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY',
                         'PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY',
                         'PR_SSP_KPI_SPA_OTD1')
 ORDER BY L.EVENT_DATE DESC;

-- ==============================================================================================================
-- [L2] KPI 프로그램 수행시간(실행일, 시작, 종료, 소요시간, 상태)
-- 확인 : 실행 1회마다 1행. 상태 = OK 면 정상, ERROR 면 [L1] 의 LOG_MESSAGE, SQL_ERR_MSG 회신
-- 소요시간 = 같은 프로그램의 START 와 그 뒤 END(또는 ERROR) 를 짝지은 시간(분 : 초). END, ERROR 가 없으면 상태 = 종료 로그 없음
-- ==============================================================================================================
WITH PRM AS (SELECT '20261203' AS P_DAY FROM DUAL)   /* 실행일. 이 줄의 값만 바꿔 실행 */
, LOG0 AS (
    SELECT L.PROGRAM_NAME
         , L.LOG_TYPE
         , L.EVENT_DATE
         , COUNT(CASE WHEN L.LOG_TYPE = 'START' THEN 1 END)
             OVER (PARTITION BY L.PROGRAM_NAME
                       ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 2)
                        ROWS UNBOUNDED PRECEDING) AS EXEC_NO
      FROM SCM_SYS_LOG_BATCH L
         , PRM
     WHERE L.EVENT_DATE >= TO_DATE(PRM.P_DAY, 'YYYYMMDD')
       AND L.EVENT_DATE <  TO_DATE(PRM.P_DAY, 'YYYYMMDD') + 1
       AND L.PROGRAM_NAME IN ('PR_SSP_KPI_USR_URGENT_SHIP_REQ', 'PR_SSP_KPI_BR_BOD_REGISTRATION', 'PR_SSP_KPI_SHIPMENT_PSI_DW', 'PR_SSP_KPI_ASR_AUTO_SO_RATE', 'PR_SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY', 'PR_SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY', 'PR_SSP_KPI_SPA_OTD1')
       AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
)
, RUN AS (
    SELECT PROGRAM_NAME
         , EXEC_NO
         , MIN(CASE WHEN LOG_TYPE = 'START' THEN EVENT_DATE END) AS START_DT
         , MAX(CASE WHEN LOG_TYPE <> 'START' THEN EVENT_DATE END) AS END_DT
         , MAX(CASE WHEN LOG_TYPE = 'ERROR' THEN 'ERROR' END) AS ERR
      FROM LOG0
     WHERE EXEC_NO > 0
     GROUP BY PROGRAM_NAME
            , EXEC_NO
)
, SEQ AS (
    SELECT R.*
         , ROUND((END_DT - START_DT) * 86400) AS SEC
      FROM RUN R
)
SELECT PROGRAM_NAME
     , TO_CHAR(START_DT, 'YYYY-MM-DD HH24:MI:SS') AS "시작"
     , TO_CHAR(END_DT, 'YYYY-MM-DD HH24:MI:SS') AS "종료"
     , CASE WHEN SEC IS NOT NULL THEN TO_CHAR(TRUNC(SEC / 60), 'FM9900') || ':' || TO_CHAR(MOD(SEC, 60), 'FM00') END AS "소요시간"
     , CASE WHEN ERR IS NOT NULL THEN ERR
            WHEN END_DT IS NULL THEN '종료 로그 없음'
            ELSE 'OK' END AS "상태"
  FROM SEQ
 ORDER BY START_DT
        , PROGRAM_NAME;
