-- ==============================================================================================================
-- BATCHJOB 속도 비교 쿼리 · Oracle(클라우드) · 조회만 수행
-- 대상 : PR_SCP_ANL_CREATE_DATA 개선 전 61분 회차(2026-12-16 20:20:15) ↔ 개선 뒤 재수행 회차
-- 실행 : 개선 패키지 2개(SCP_CREATE_DATA_PERF_CLOUD_20261217, SCP_ANL_PSI_GLOBAL_SMALL_PERF_CLOUD_20261217) 적용,
--        22_RERUN_CREATE_DATA.sql 재수행이 끝난 뒤 DBeaver 에서 쿼리 하나씩(Ctrl+Enter) 또는 SQL Developer F5
-- 회차 고르기 : 각 쿼리 첫 줄 PRM 의 P_RUN_BASE(개선 전), P_RUN_NEW(개선 뒤). P_RUN_NEW 가 NULL 이면 P_NEW_FROM 이후 끝난 회차 중 가장 최근
-- [V3] 은 DBA_HIST 권한 + Diagnostics Pack 필요. ORA-00942 면 그 쿼리만 건너뛰고 나머지 결과 회신
-- SCM_SYS_LOG_BATCH 는 인덱스가 없음. [V1] [V2] 는 전체 읽기
-- --------------------------------------------------------------------------------------------------------------
-- 개선한 곳 (사내 ZIOUI1 적용, 표식 = 프로시저 주석)
--  패키지 1 SCP_CREATE_DATA_PERF_CLOUD_20261217
--   [E20261217-LLHASH]  PR_SCP_XLS_PSI_GLOBAL_SMALL 5709줄, _S 175줄 : 형교환 근무 달력(SCM_WORK_CALENDAR_M_SN) 외부 조인 해시 조인 지정
--                       (클라우드 계획 재현 357.0초 → 사내 1.7초)
--   [E20261217-PKHASH]  PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S 2018줄 : BOM 집계 뷰(IA) 해시 조인, 조건 밀어넣기 막음(재현 210.1초 → 2.5초)
--   [E20261217-DS2]     PR_SCP_ANL_TACT_TIME 첫 줄 : 세션 동적 표본 2
--   [E20261217-TACTDIF] PR_SCP_ANL_TACT_TIME 1 ~ 4절 : 당월 이후 행 전체 삭제, 재입력 → 임시 표 계산 뒤 바뀐 행만 삭제, 갱신, 입력
--                       (사내 사본 280.8초 → 108.0 ~ 116.3초, redo 9,292,755,516 → 590,945,688)
--  패키지 2 SCP_ANL_PSI_GLOBAL_SMALL_PERF_CLOUD_20261217 v2, PR_SCP_ANL_PSI_GLOBAL_SMALL 9곳, 표식 [E20261217-GSMALL]
--   S1  620줄  Cell BOM 적재 : SCM_MODEL_COMP_TEMP 전체 읽기 → Parent 품목 기준 IDX2 색인 경로
--   S2  2124줄 재고일수 : GT_APGS_TBL_DIO 부등호 자기 조인 → 정렬 한 번
--   S3  2253줄 ATTRIBUTE9 MERGE 삭제, SMALL2 입력에서 계산
--   S4  2292, 2296, 2312줄 ATTRIBUTE10 UPDATE 3개 삭제, SMALL2 입력 CASE 로 계산
--   S5  1840줄 TRANSPORT_MODE_LINE MERGE : 뷰 먼저 읽고 해시 조인
--   S6  1580줄 FROM_BOH_QTY UPDATE : GT 행마다 GT_APGS_BOH 읽던 것 → 해시 조인 MERGE 1번
--   S7  1137줄 Activation 후 공정 Cell 수요 INSERT : IA 해시 조인 지정
--   (사내 클라우드 설정 계획 1470 116.9초 → 50.3초, 계획 1460 v1 136.4초 → 26.7초, 결과 해시 같음)
--  [V2] 의 1.개선 대상 행이 위 프로시저 5개
-- ==============================================================================================================

-- ==============================================================================================================
-- [V0] 현재 스키마 고정(파일 첫 쿼리)
-- ==============================================================================================================
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

-- ==============================================================================================================
-- [V1] 회차 2개 확인
-- 확인 : BASE 1행(2026-12-16 20:20:15, 3660초 근처), NEW 1행(재수행 회차). END_TYPE END 이면 정상 종료
-- ==============================================================================================================
WITH PRM AS (SELECT '2026-12-16 20:20:15' AS P_RUN_BASE
                  , CAST(NULL AS VARCHAR2(19)) AS P_RUN_NEW      /* 개선 뒤 회차 시작 시각. NULL 이면 P_NEW_FROM 이후 가장 최근 */
                  , '2026-12-17 00:00:00' AS P_NEW_FROM
               FROM DUAL)
, LG AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , L.LOG_MESSAGE
     , LEAD(L.EVENT_DATE)  OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)    OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
     , LEAD(L.LOG_MESSAGE) OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_MESSAGE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME = 'PR_SCP_ANL_CREATE_DATA'
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS') - 1
)
, RUNS AS (
SELECT 'BASE' AS RUN_LABEL, LG.EVENT_DATE AS RUN_START, LG.NEXT_DATE AS RUN_END, LG.NEXT_TYPE AS END_TYPE, LG.NEXT_MESSAGE AS END_MESSAGE
  FROM LG, PRM
 WHERE LG.LOG_TYPE = 'START'
   AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS')
UNION ALL
SELECT 'NEW', R.EVENT_DATE, R.NEXT_DATE, R.NEXT_TYPE, R.NEXT_MESSAGE
  FROM (SELECT LG.*
          FROM LG, PRM
         WHERE LG.LOG_TYPE = 'START'
           AND LG.NEXT_TYPE IN ('END', 'ERROR')
           AND ((PRM.P_RUN_NEW IS NOT NULL AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_NEW, 'YYYY-MM-DD HH24:MI:SS'))
             OR (PRM.P_RUN_NEW IS NULL AND LG.EVENT_DATE >= TO_DATE(PRM.P_NEW_FROM, 'YYYY-MM-DD HH24:MI:SS')))
         ORDER BY LG.EVENT_DATE DESC) R
 WHERE ROWNUM = 1
)
SELECT RUNS.RUN_LABEL
     , TO_CHAR(RUNS.RUN_START, 'YYYY-MM-DD HH24:MI:SS') AS RUN_START
     , TO_CHAR(RUNS.RUN_END, 'YYYY-MM-DD HH24:MI:SS')   AS RUN_END
     , ROUND((RUNS.RUN_END - RUNS.RUN_START) * 86400)    AS RUN_SEC
     , RUNS.END_TYPE
     , SUBSTR(RUNS.END_MESSAGE, 1, 200)                  AS END_MESSAGE
  FROM RUNS
 ORDER BY RUNS.RUN_START;

-- ==============================================================================================================
-- [V2] 하위 프로시저별 소요 비교(로그 기준)
-- 확인 : BASE_SEC(개선 전), NEW_SEC(개선 뒤), DIFF_SEC = NEW - BASE(음수면 줄어듦), DIFF_PCT
-- 0.합계 행 = 회차 전체. 개선 대상 = TACT_TIME, ANL_PSI_GLOBAL_SMALL, XLS_PSI_GLOBAL_SMALL, XLS_PSI_GLOBAL_SMALL_S, XLS_PSI_GLOBAL_SMALL_PACK_S
-- ==============================================================================================================
WITH PRM AS (SELECT '2026-12-16 20:20:15' AS P_RUN_BASE
                  , CAST(NULL AS VARCHAR2(19)) AS P_RUN_NEW
                  , '2026-12-17 00:00:00' AS P_NEW_FROM
               FROM DUAL)
, LG AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE) OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)   OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME = 'PR_SCP_ANL_CREATE_DATA'
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS') - 1
)
, RUNS AS (
SELECT /*+ MATERIALIZE */ X.RUN_LABEL, X.RUN_START, X.RUN_END
  FROM (
        SELECT 'BASE' AS RUN_LABEL, LG.EVENT_DATE AS RUN_START, LG.NEXT_DATE AS RUN_END
          FROM LG, PRM
         WHERE LG.LOG_TYPE = 'START'
           AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS')
        UNION ALL
        SELECT 'NEW', R.EVENT_DATE, R.NEXT_DATE
          FROM (SELECT LG.*
                  FROM LG, PRM
                 WHERE LG.LOG_TYPE = 'START'
                   AND LG.NEXT_TYPE IN ('END', 'ERROR')
                   AND ((PRM.P_RUN_NEW IS NOT NULL AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_NEW, 'YYYY-MM-DD HH24:MI:SS'))
                     OR (PRM.P_RUN_NEW IS NULL AND LG.EVENT_DATE >= TO_DATE(PRM.P_NEW_FROM, 'YYYY-MM-DD HH24:MI:SS')))
                 ORDER BY LG.EVENT_DATE DESC) R
         WHERE ROWNUM = 1
       ) X
)
, W AS (
SELECT /*+ MATERIALIZE */ RUNS.RUN_LABEL
     , L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.EVENT_DATE
     , NVL(SUM(CASE WHEN L.LOG_TYPE IN ('END', 'ERROR') THEN 1 ELSE 0 END)
               OVER (PARTITION BY RUNS.RUN_LABEL, L.PROGRAM_NAME
                     ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)
                     ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS SEG
  FROM SCM_SYS_LOG_BATCH L
     , RUNS
 WHERE L.EVENT_DATE BETWEEN RUNS.RUN_START AND RUNS.RUN_END
   AND (L.PROGRAM_NAME = 'PR_SCP_ANL_CREATE_DATA'
        OR L.PROGRAM_NAME LIKE 'PR_SCP_ANL%'
        OR L.PROGRAM_NAME LIKE 'PR_SCP_XLS%')
)
, CALLS AS (
SELECT W.RUN_LABEL
     , W.PROGRAM_NAME
     , W.SEG
     , MIN(W.EVENT_DATE) AS CALL_START
     , MAX(CASE WHEN W.LOG_TYPE IN ('END', 'ERROR') THEN W.EVENT_DATE END) AS CALL_END
     , SUM(CASE WHEN W.LOG_TYPE = 'ERROR' THEN 1 ELSE 0 END) AS ERR_CNT
  FROM W
 GROUP BY W.RUN_LABEL
        , W.PROGRAM_NAME
        , W.SEG
)
, PG AS (
SELECT CALLS.PROGRAM_NAME
     , SUM(CASE WHEN CALLS.RUN_LABEL = 'BASE' THEN (CALLS.CALL_END - CALLS.CALL_START) * 86400 END) AS BASE_SEC
     , SUM(CASE WHEN CALLS.RUN_LABEL = 'NEW'  THEN (CALLS.CALL_END - CALLS.CALL_START) * 86400 END) AS NEW_SEC
     , SUM(CASE WHEN CALLS.RUN_LABEL = 'BASE' AND CALLS.CALL_END IS NOT NULL THEN 1 ELSE 0 END)   AS BASE_CALLS
     , SUM(CASE WHEN CALLS.RUN_LABEL = 'NEW'  AND CALLS.CALL_END IS NOT NULL THEN 1 ELSE 0 END)   AS NEW_CALLS
     , SUM(CASE WHEN CALLS.RUN_LABEL = 'NEW'  THEN CALLS.ERR_CNT ELSE 0 END)                       AS NEW_ERR_CNT
     , MIN(CASE WHEN CALLS.RUN_LABEL = 'NEW'  THEN CALLS.CALL_START END)                           AS NEW_FIRST
  FROM CALLS
 GROUP BY CALLS.PROGRAM_NAME
)
SELECT CASE WHEN PG.PROGRAM_NAME = 'PR_SCP_ANL_CREATE_DATA' THEN '0.합계'
            WHEN PG.PROGRAM_NAME IN ('PR_SCP_ANL_TACT_TIME', 'PR_SCP_ANL_PSI_GLOBAL_SMALL', 'PR_SCP_XLS_PSI_GLOBAL_SMALL',
                                     'PR_SCP_XLS_PSI_GLOBAL_SMALL_S', 'PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S') THEN '1.개선 대상'
            ELSE '2.그 밖'
       END                                                         AS GRP
     , PG.PROGRAM_NAME
     , ROUND(PG.BASE_SEC)                                          AS BASE_SEC
     , ROUND(PG.NEW_SEC)                                           AS NEW_SEC
     , ROUND(PG.NEW_SEC - PG.BASE_SEC)                             AS DIFF_SEC
     , ROUND((PG.NEW_SEC - PG.BASE_SEC) / NULLIF(PG.BASE_SEC, 0) * 100, 1) AS DIFF_PCT
     , PG.BASE_CALLS
     , PG.NEW_CALLS
     , PG.NEW_ERR_CNT
     , TO_CHAR(PG.NEW_FIRST, 'HH24:MI:SS')                         AS NEW_FIRST_LOG
  FROM PG
 ORDER BY GRP
        , NVL(PG.BASE_SEC, 0) DESC;

-- ==============================================================================================================
-- [V3] 하위 프로시저 안 문장별 소요 비교(AWR ASH 10초 표본)
-- 확인 : SPAN_SEC = 그 문장 첫 표본 ~ 끝 표본 초(회차 안 실행 구간). 표본 수는 병렬, 세션 겹침에 따라 구간보다 클 수 있어 SPAN_SEC 를 같이 봄
-- SRC_OBJECT = 문장을 부른 프로시저(표본의 PLSQL_OBJECT_ID). 개선 뒤 없어진 문장은 NEW 가 비어 있음
-- ==============================================================================================================
WITH PRM AS (SELECT '2026-12-16 20:20:15' AS P_RUN_BASE
                  , CAST(NULL AS VARCHAR2(19)) AS P_RUN_NEW
                  , '2026-12-17 00:00:00' AS P_NEW_FROM
               FROM DUAL)
, LG AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE) OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)   OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME = 'PR_SCP_ANL_CREATE_DATA'
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS') - 1
)
, RUNS AS (
SELECT /*+ MATERIALIZE */ X.RUN_LABEL, X.RUN_START, X.RUN_END
  FROM (
        SELECT 'BASE' AS RUN_LABEL, LG.EVENT_DATE AS RUN_START, LG.NEXT_DATE AS RUN_END
          FROM LG, PRM
         WHERE LG.LOG_TYPE = 'START'
           AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_BASE, 'YYYY-MM-DD HH24:MI:SS')
        UNION ALL
        SELECT 'NEW', R.EVENT_DATE, R.NEXT_DATE
          FROM (SELECT LG.*
                  FROM LG, PRM
                 WHERE LG.LOG_TYPE = 'START'
                   AND LG.NEXT_TYPE IN ('END', 'ERROR')
                   AND ((PRM.P_RUN_NEW IS NOT NULL AND LG.EVENT_DATE = TO_DATE(PRM.P_RUN_NEW, 'YYYY-MM-DD HH24:MI:SS'))
                     OR (PRM.P_RUN_NEW IS NULL AND LG.EVENT_DATE >= TO_DATE(PRM.P_NEW_FROM, 'YYYY-MM-DD HH24:MI:SS')))
                 ORDER BY LG.EVENT_DATE DESC) R
         WHERE ROWNUM = 1
       ) X
)
, ENT AS (
SELECT /*+ MATERIALIZE */ O.OBJECT_ID
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_TYPE IN ('PROCEDURE', 'FUNCTION', 'PACKAGE')
   AND (O.OBJECT_NAME = 'PR_SCP_ANL_CREATE_DATA'
        OR O.OBJECT_NAME IN (SELECT D.NAME
                               FROM ALL_DEPENDENCIES D
                              WHERE D.OWNER = 'SCM_MGR'
                                AND D.REFERENCED_OWNER = 'SCM_MGR'
                                AND D.REFERENCED_NAME = 'PR_SCP_ANL_CREATE_DATA'))
)
, AH AS (
SELECT /*+ MATERIALIZE */ RUNS.RUN_LABEL
     , A.SQL_ID
     , A.SAMPLE_TIME
     , A.EVENT
     , A.PLSQL_OBJECT_ID
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , RUNS
 WHERE A.SAMPLE_TIME BETWEEN CAST(RUNS.RUN_START AS TIMESTAMP) AND CAST(RUNS.RUN_END AS TIMESTAMP)
   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT ENT.OBJECT_ID FROM ENT)
   AND A.SQL_ID IS NOT NULL
)
, AGG AS (
SELECT /*+ MATERIALIZE */ AH.SQL_ID
     , SUM(CASE WHEN AH.RUN_LABEL = 'BASE' THEN 1 ELSE 0 END)                       AS BASE_SAMPLES
     , SUM(CASE WHEN AH.RUN_LABEL = 'NEW'  THEN 1 ELSE 0 END)                       AS NEW_SAMPLES
     , ROUND((CAST(MAX(CASE WHEN AH.RUN_LABEL = 'BASE' THEN AH.SAMPLE_TIME END) AS DATE)
            - CAST(MIN(CASE WHEN AH.RUN_LABEL = 'BASE' THEN AH.SAMPLE_TIME END) AS DATE)) * 86400) + 10 AS BASE_SPAN_SEC
     , ROUND((CAST(MAX(CASE WHEN AH.RUN_LABEL = 'NEW'  THEN AH.SAMPLE_TIME END) AS DATE)
            - CAST(MIN(CASE WHEN AH.RUN_LABEL = 'NEW'  THEN AH.SAMPLE_TIME END) AS DATE)) * 86400) + 10 AS NEW_SPAN_SEC
     , STATS_MODE(AH.PLSQL_OBJECT_ID)                                               AS PLSQL_OBJ_ID
     , STATS_MODE(NVL(AH.EVENT, 'ON CPU'))                                          AS TOP_EVENT
  FROM AH
 GROUP BY AH.SQL_ID
)
SELECT (SELECT MAX(O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = AGG.PLSQL_OBJ_ID) AS SRC_OBJECT
     , AGG.SQL_ID
     , AGG.BASE_SAMPLES
     , CASE WHEN AGG.BASE_SAMPLES > 0 THEN AGG.BASE_SPAN_SEC END   AS BASE_SPAN_SEC
     , AGG.NEW_SAMPLES
     , CASE WHEN AGG.NEW_SAMPLES > 0 THEN AGG.NEW_SPAN_SEC END     AS NEW_SPAN_SEC
     , AGG.TOP_EVENT
     , (SELECT DBMS_LOB.SUBSTR(T.SQL_TEXT, 120, 1) FROM DBA_HIST_SQLTEXT T WHERE T.SQL_ID = AGG.SQL_ID AND ROWNUM = 1) AS SQL_TEXT
  FROM AGG
 WHERE AGG.BASE_SAMPLES + AGG.NEW_SAMPLES >= 2
 ORDER BY GREATEST(AGG.BASE_SAMPLES, AGG.NEW_SAMPLES) DESC
 FETCH FIRST 60 ROWS ONLY;
