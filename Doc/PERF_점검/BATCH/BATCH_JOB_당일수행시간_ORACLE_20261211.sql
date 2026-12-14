-- ==============================================================================================================
-- 오늘 수행한 BATCH JOB 시작 시간, 종료 시간, 소요 시간 목록, Oracle(TO-BE)
-- 실행 : DBeaver 에서 쿼리 하나씩(커서를 쿼리 안에 두고 Ctrl+Enter). 다른 날을 볼 때는 각 쿼리 맨 위 WITH PRM 줄의 일자만 고침
-- 조회만 수행(변경 문장 없음). 같은 번호의 MSSQL(AS-IS) 쿼리와 결과 칼럼, 정렬이 같음
-- 기준 : 배치 로그 SCM_SYS_LOG_BATCH 의 START 행마다 같은 프로그램의 다음 END 또는 ERROR 행을 종료로 짝 맞춤
--        다음 행이 START 이거나 없으면 종료 시간을 비우고 STATUS 에 그 사유를 적음
--        PR_SCP_XLS_PSI_GLOBAL_S, PR_SCP_RPT_GLOBAL_PSI_STD_DIO 는 호출 1번에 START 를 2번 기록함. 앞 START 는 '다음 START' 로 나오고 END_DESCRIPTION 의 [분:초] 가 소요임
-- ==============================================================================================================

-- 목차
--   BJ-1  회차 목록 (프로그램, 시작, 종료, 소요, 상태)
--   BJ-2  프로그램별 합계 (회차 수, 첫 시작, 마지막 종료, 소요 합계, 최대, 오류 회차 수)
--   BJ-3  스케줄러 잡 실행 이력 (DBMS_SCHEDULER 로 돈 잡)


-- ==============================================================================================================
-- [BJ-1] 회차 목록
-- ==============================================================================================================
WITH PRM AS (SELECT TRUNC(SYSDATE) AS P_DATE, 'Y' AS P_EXCLUDE_PKG FROM DUAL)   /* 볼 일자, 화면 PKG 제외(Y = PKG_ 로 시작하는 화면 조회 로그 뺌, N = 전부). 다른 날은 TO_DATE('20261211', 'YYYYMMDD') 로 바꿈 */
, L AS (
    SELECT B.PROGRAM_NAME
         , B.LOG_TYPE
         , B.EVENT_DATE
         , LEAD(B.LOG_TYPE)    OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_TYPE
         , LEAD(B.EVENT_DATE)  OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_DATE
         , LEAD(B.DESCRIPTION) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_DESC
         , LEAD(B.LOG_MESSAGE) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_MSG
      FROM SCM_SYS_LOG_BATCH B, PRM
     WHERE B.EVENT_DATE >= PRM.P_DATE
       AND B.EVENT_DATE <  PRM.P_DATE + 1
       AND B.LOG_TYPE IN ('START', 'END', 'ERROR')
       AND (PRM.P_EXCLUDE_PKG = 'N' OR B.PROGRAM_NAME NOT LIKE 'PKG\_%' ESCAPE '\')
)
, R AS (
    SELECT L.PROGRAM_NAME
         , L.EVENT_DATE                                                                       AS START_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN L.NX_DATE END                         AS END_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN ROUND((L.NX_DATE - L.EVENT_DATE) * 86400) END AS SEC
         , CASE L.NX_TYPE WHEN 'END'   THEN '완료'
                          WHEN 'ERROR' THEN '오류'
                          WHEN 'START' THEN '다음 START(중복 기록 또는 끊김)'
                          ELSE '종료 기록 없음(실행 중 또는 끊김)' END                         AS STATUS
         , CASE WHEN L.NX_TYPE = 'END'   THEN SUBSTR(L.NX_DESC, 1, 200) END                   AS END_DESCRIPTION
         , CASE WHEN L.NX_TYPE = 'ERROR' THEN SUBSTR(L.NX_MSG, 1, 300) END                    AS ERROR_MESSAGE
      FROM L
     WHERE L.LOG_TYPE = 'START'
)
SELECT ROW_NUMBER() OVER (ORDER BY R.START_DT, R.PROGRAM_NAME)                                AS SEQ
     , R.PROGRAM_NAME
     , TO_CHAR(R.START_DT, 'YYYY-MM-DD HH24:MI:SS')                                          AS START_TIME
     , TO_CHAR(R.END_DT,   'YYYY-MM-DD HH24:MI:SS')                                          AS END_TIME
     , R.SEC                                                                                 AS ELAPSED_SEC
     , CASE WHEN R.SEC IS NOT NULL THEN
            TO_CHAR(TRUNC(R.SEC / 3600), 'FM00') || ':' || TO_CHAR(TRUNC(MOD(R.SEC, 3600) / 60), 'FM00') || ':' || TO_CHAR(MOD(R.SEC, 60), 'FM00')
       END                                                                                   AS ELAPSED_HMS
     , R.STATUS
     , R.END_DESCRIPTION
     , R.ERROR_MESSAGE
  FROM R
 ORDER BY R.START_DT, R.PROGRAM_NAME
;

-- ==============================================================================================================
-- [BJ-2] 프로그램별 합계 (소요 합계, 최대는 종료 기록이 있는 회차만 셈)
-- ==============================================================================================================
WITH PRM AS (SELECT TRUNC(SYSDATE) AS P_DATE, 'Y' AS P_EXCLUDE_PKG FROM DUAL)   /* 볼 일자, 화면 PKG 제외(Y, N) */
, L AS (
    SELECT B.PROGRAM_NAME
         , B.LOG_TYPE
         , B.EVENT_DATE
         , LEAD(B.LOG_TYPE)   OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_TYPE
         , LEAD(B.EVENT_DATE) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, DECODE(B.LOG_TYPE, 'START', 1, 'ERROR', 3, 'END', 4)) AS NX_DATE
      FROM SCM_SYS_LOG_BATCH B, PRM
     WHERE B.EVENT_DATE >= PRM.P_DATE
       AND B.EVENT_DATE <  PRM.P_DATE + 1
       AND B.LOG_TYPE IN ('START', 'END', 'ERROR')
       AND (PRM.P_EXCLUDE_PKG = 'N' OR B.PROGRAM_NAME NOT LIKE 'PKG\_%' ESCAPE '\')
)
, R AS (
    SELECT L.PROGRAM_NAME
         , L.EVENT_DATE                                                                       AS START_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN L.NX_DATE END                         AS END_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN ROUND((L.NX_DATE - L.EVENT_DATE) * 86400) END AS SEC
         , L.NX_TYPE
      FROM L
     WHERE L.LOG_TYPE = 'START'
)
SELECT R.PROGRAM_NAME
     , COUNT(*)                                                                              AS RUN_CNT
     , SUM(CASE WHEN R.NX_TYPE = 'END'   THEN 1 ELSE 0 END)                                  AS END_CNT
     , SUM(CASE WHEN R.NX_TYPE = 'ERROR' THEN 1 ELSE 0 END)                                  AS ERROR_CNT
     , SUM(CASE WHEN R.NX_TYPE IS NULL OR R.NX_TYPE = 'START' THEN 1 ELSE 0 END)             AS NO_END_CNT
     , TO_CHAR(MIN(R.START_DT), 'YYYY-MM-DD HH24:MI:SS')                                     AS FIRST_START
     , TO_CHAR(MAX(R.END_DT),   'YYYY-MM-DD HH24:MI:SS')                                     AS LAST_END
     , SUM(R.SEC)                                                                            AS TOTAL_SEC
     , MAX(R.SEC)                                                                            AS MAX_SEC
  FROM R
 GROUP BY R.PROGRAM_NAME
 ORDER BY MIN(R.START_DT), R.PROGRAM_NAME
;

-- ==============================================================================================================
-- [BJ-3] 스케줄러 잡 실행 이력 (SCM_MGR 잡. 배치 로그에 남지 않는 잡도 나옴)
-- ==============================================================================================================
WITH PRM AS (SELECT TRUNC(SYSDATE) AS P_DATE FROM DUAL)   /* 볼 일자 */
SELECT D.JOB_NAME
     , TO_CHAR(CAST(D.ACTUAL_START_DATE AS DATE), 'YYYY-MM-DD HH24:MI:SS')                   AS START_TIME
     , TO_CHAR(CAST(D.ACTUAL_START_DATE + D.RUN_DURATION AS DATE), 'YYYY-MM-DD HH24:MI:SS')  AS END_TIME
     , EXTRACT(DAY FROM D.RUN_DURATION) * 86400 + EXTRACT(HOUR FROM D.RUN_DURATION) * 3600
       + EXTRACT(MINUTE FROM D.RUN_DURATION) * 60 + ROUND(EXTRACT(SECOND FROM D.RUN_DURATION)) AS ELAPSED_SEC
     , D.STATUS
     , D.ERROR#
     , SUBSTR(D.ADDITIONAL_INFO, 1, 300)                                                     AS ADDITIONAL_INFO
  FROM ALL_SCHEDULER_JOB_RUN_DETAILS D, PRM
 WHERE D.OWNER = 'SCM_MGR'
   AND D.ACTUAL_START_DATE >= CAST(PRM.P_DATE AS TIMESTAMP)
   AND D.ACTUAL_START_DATE <  CAST(PRM.P_DATE + 1 AS TIMESTAMP)
 ORDER BY D.ACTUAL_START_DATE, D.JOB_NAME
;
