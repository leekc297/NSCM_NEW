-- ==============================================================================================================
-- 오늘 수행한 BATCH JOB 시작 시간, 종료 시간, 소요 시간 목록, MSSQL(AS-IS)
-- 실행 : SSMS 에서 쿼리 하나씩(쿼리를 선택하고 F5). 다른 날을 볼 때는 각 쿼리 맨 위 WITH PRM 줄의 일자만 고침
-- 조회만 수행(변경 문장 없음). 같은 번호의 Oracle(TO-BE) 쿼리와 결과 칼럼, 정렬이 같음
-- 기준 : 배치 로그 SCM_SYS_LOG_BATCH 의 START 행마다 같은 프로그램의 다음 END 또는 ERROR 행을 종료로 짝 맞춤
--        다음 행이 START 이거나 없으면 종료 시간을 비우고 STATUS 에 그 사유를 적음
--        호출 1번에 START 를 2번 기록하는 프로그램은 앞 START 가 '다음 START' 로 나오고 END_DESCRIPTION 의 [분:초] 가 소요임
-- ==============================================================================================================

-- 목차
--   BJ-1  회차 목록 (프로그램, 시작, 종료, 소요, 상태)
--   BJ-2  프로그램별 합계 (회차 수, 첫 시작, 마지막 종료, 소요 합계, 최대, 오류 회차 수)
--   BJ-3  SQL Server 에이전트 잡 실행 이력 (msdb)


-- ==============================================================================================================
-- [BJ-1] 회차 목록
-- ==============================================================================================================
WITH PRM AS (SELECT CONVERT(DATETIME, CONVERT(DATE, GETDATE())) AS P_DATE, 'Y' AS P_EXCLUDE_PKG)   /* 볼 일자, 화면 PKG 제외(Y = PKG_ 로 시작하는 화면 조회 로그 뺌, N = 전부). 다른 날은 CONVERT(DATETIME, '20261211', 112) 로 바꿈 */
, L AS (
    SELECT B.PROGRAM_NAME
         , B.LOG_TYPE
         , B.EVENT_DATE
         , LEAD(B.LOG_TYPE)    OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_TYPE
         , LEAD(B.EVENT_DATE)  OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_DATE
         , LEAD(B.DESCRIPTION) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_DESC
         , LEAD(B.LOG_MESSAGE) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_MSG
      FROM dbo.SCM_SYS_LOG_BATCH B WITH (NOLOCK)
     CROSS JOIN PRM
     WHERE B.EVENT_DATE >= PRM.P_DATE
       AND B.EVENT_DATE <  DATEADD(DAY, 1, PRM.P_DATE)
       AND B.LOG_TYPE IN ('START', 'END', 'ERROR')
       AND (PRM.P_EXCLUDE_PKG = 'N' OR B.PROGRAM_NAME NOT LIKE 'PKG[_]%')
)
, R AS (
    SELECT L.PROGRAM_NAME
         , L.EVENT_DATE                                                                       AS START_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN L.NX_DATE END                         AS END_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN CONVERT(INT, ROUND(DATEDIFF(MILLISECOND, L.EVENT_DATE, L.NX_DATE) / 1000.0, 0)) END AS SEC
         , CASE L.NX_TYPE WHEN 'END'   THEN N'완료'
                          WHEN 'ERROR' THEN N'오류'
                          WHEN 'START' THEN N'다음 START(중복 기록 또는 끊김)'
                          ELSE N'종료 기록 없음(실행 중 또는 끊김)' END                        AS STATUS
         , CASE WHEN L.NX_TYPE = 'END'   THEN LEFT(L.NX_DESC, 200) END                        AS END_DESCRIPTION
         , CASE WHEN L.NX_TYPE = 'ERROR' THEN LEFT(L.NX_MSG, 300) END                         AS ERROR_MESSAGE
      FROM L
     WHERE L.LOG_TYPE = 'START'
)
SELECT ROW_NUMBER() OVER (ORDER BY R.START_DT, R.PROGRAM_NAME)                                AS SEQ
     , R.PROGRAM_NAME
     , CONVERT(CHAR(19), R.START_DT, 120)                                                    AS START_TIME
     , CONVERT(CHAR(19), R.END_DT,   120)                                                    AS END_TIME
     , R.SEC                                                                                 AS ELAPSED_SEC
     , CASE WHEN R.SEC IS NOT NULL THEN
            RIGHT('0' + CONVERT(VARCHAR(10), R.SEC / 3600), 2) + ':' + RIGHT('0' + CONVERT(VARCHAR(2), (R.SEC % 3600) / 60), 2) + ':' + RIGHT('0' + CONVERT(VARCHAR(2), R.SEC % 60), 2)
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
WITH PRM AS (SELECT CONVERT(DATETIME, CONVERT(DATE, GETDATE())) AS P_DATE, 'Y' AS P_EXCLUDE_PKG)   /* 볼 일자, 화면 PKG 제외(Y, N) */
, L AS (
    SELECT B.PROGRAM_NAME
         , B.LOG_TYPE
         , B.EVENT_DATE
         , LEAD(B.LOG_TYPE)   OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_TYPE
         , LEAD(B.EVENT_DATE) OVER (PARTITION BY B.PROGRAM_NAME ORDER BY B.EVENT_DATE, CASE B.LOG_TYPE WHEN 'START' THEN 1 WHEN 'ERROR' THEN 3 WHEN 'END' THEN 4 END) AS NX_DATE
      FROM dbo.SCM_SYS_LOG_BATCH B WITH (NOLOCK)
     CROSS JOIN PRM
     WHERE B.EVENT_DATE >= PRM.P_DATE
       AND B.EVENT_DATE <  DATEADD(DAY, 1, PRM.P_DATE)
       AND B.LOG_TYPE IN ('START', 'END', 'ERROR')
       AND (PRM.P_EXCLUDE_PKG = 'N' OR B.PROGRAM_NAME NOT LIKE 'PKG[_]%')
)
, R AS (
    SELECT L.PROGRAM_NAME
         , L.EVENT_DATE                                                                       AS START_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN L.NX_DATE END                         AS END_DT
         , CASE WHEN L.NX_TYPE IN ('END', 'ERROR') THEN CONVERT(INT, ROUND(DATEDIFF(MILLISECOND, L.EVENT_DATE, L.NX_DATE) / 1000.0, 0)) END AS SEC
         , L.NX_TYPE
      FROM L
     WHERE L.LOG_TYPE = 'START'
)
SELECT R.PROGRAM_NAME
     , COUNT(*)                                                                              AS RUN_CNT
     , SUM(CASE WHEN R.NX_TYPE = 'END'   THEN 1 ELSE 0 END)                                  AS END_CNT
     , SUM(CASE WHEN R.NX_TYPE = 'ERROR' THEN 1 ELSE 0 END)                                  AS ERROR_CNT
     , SUM(CASE WHEN R.NX_TYPE IS NULL OR R.NX_TYPE = 'START' THEN 1 ELSE 0 END)             AS NO_END_CNT
     , CONVERT(CHAR(19), MIN(R.START_DT), 120)                                               AS FIRST_START
     , CONVERT(CHAR(19), MAX(R.END_DT),   120)                                               AS LAST_END
     , SUM(R.SEC)                                                                            AS TOTAL_SEC
     , MAX(R.SEC)                                                                            AS MAX_SEC
  FROM R
 GROUP BY R.PROGRAM_NAME
 ORDER BY MIN(R.START_DT), R.PROGRAM_NAME
;

-- ==============================================================================================================
-- [BJ-3] SQL Server 에이전트 잡 실행 이력 (잡 전체 행 STEP_ID = 0. 배치 로그에 남지 않는 잡도 나옴)
-- ==============================================================================================================
WITH PRM AS (SELECT CONVERT(DATETIME, CONVERT(DATE, GETDATE())) AS P_DATE)   /* 볼 일자 */
, H AS (
    SELECT J.name                                                                            AS JOB_NAME
         , msdb.dbo.agent_datetime(H.run_date, H.run_time)                                   AS START_DT
         , (H.run_duration / 10000) * 3600 + ((H.run_duration / 100) % 100) * 60 + (H.run_duration % 100) AS SEC
         , CASE H.run_status WHEN 0 THEN 'FAILED' WHEN 1 THEN 'SUCCEEDED' WHEN 2 THEN 'RETRY'
                             WHEN 3 THEN 'STOPPED' WHEN 4 THEN 'RUNNING' END                AS STATUS
         , H.sql_message_id                                                                  AS ERROR#
         , LEFT(H.message, 300)                                                              AS ADDITIONAL_INFO
      FROM msdb.dbo.sysjobhistory H
      JOIN msdb.dbo.sysjobs J ON J.job_id = H.job_id
     CROSS JOIN PRM
     WHERE H.step_id = 0
       AND H.run_date = CONVERT(INT, CONVERT(CHAR(8), PRM.P_DATE, 112))
)
SELECT H.JOB_NAME
     , CONVERT(CHAR(19), H.START_DT, 120)                                                    AS START_TIME
     , CONVERT(CHAR(19), DATEADD(SECOND, H.SEC, H.START_DT), 120)                            AS END_TIME
     , H.SEC                                                                                 AS ELAPSED_SEC
     , H.STATUS
     , H.ERROR#
     , H.ADDITIONAL_INFO
  FROM H
 ORDER BY H.START_DT, H.JOB_NAME
;
