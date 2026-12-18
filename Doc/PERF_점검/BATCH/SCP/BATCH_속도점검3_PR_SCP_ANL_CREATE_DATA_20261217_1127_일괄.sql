-- --------------------------------------------------------------------------------------------------------------
-- BATCH_속도점검3_PR_SCP_ANL_CREATE_DATA_20261217_1127 일괄 실행
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : C:\TRANFILE\RECEIVE\BATCH_PR_SCP_ANL_CREATE_DATA_R3_20261217_1127_RESULT.log 파일 1개를 회신
-- 블록이 오류여도 다음 블록 진행
-- --------------------------------------------------------------------------------------------------------------
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET LINESIZE 32767
SET PAGESIZE 50000
SET LONG 100000
SET LONGCHUNKSIZE 32767
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
SET COLSEP ' |~| '
WHENEVER SQLERROR CONTINUE
SPOOL C:\TRANFILE\RECEIVE\BATCH_PR_SCP_ANL_CREATE_DATA_R3_20261217_1127_RESULT.log APPEND
PROMPT
PROMPT ===== START BATCH_속도점검3_PR_SCP_ANL_CREATE_DATA_20261217_1127
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;
PROMPT
PROMPT ===== [L0] 현재 스키마 고정
WHENEVER SQLERROR EXIT FAILURE ROLLBACK
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
WHENEVER SQLERROR CONTINUE
PROMPT
PROMPT ===== END [L0]
PROMPT
PROMPT ===== [P1] 상위 SQL 6개 실행 계획(AWR DBA_HIST_SQL_PLAN)
-- --------------------------------------------------------------------------------------------------------------
-- [P1] 상위 SQL 6개 실행 계획(AWR DBA_HIST_SQL_PLAN)
-- 2dgxh7psdt9rb, 88ghm273ys8fr = 라인 부하 입력(PR_SCP_XLS_PSI_GLOBAL_SMALL 5695줄, _S 161줄)
-- curmmdnb1ryvn = PACK CHILD_ITEM_ID MERGE(PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S 2018줄)
-- ggj0cwckh4byj, aa98h358pq0vg, b4rmhypwckb2p = PR_SCP_ANL_TACT_TIME 172줄 DELETE, INSERT, 771줄 MERGE
-- AWR 에 저장되지 않은 SQL 은 행 없음. [P1B] 에서 공유 영역 계획 확인
-- --------------------------------------------------------------------------------------------------------------
SELECT P.SQL_ID
     , P.PLAN_HASH_VALUE
     , P.ID
     , LPAD(' ', P.DEPTH * 2) || P.OPERATION || ' ' || P.OPTIONS AS OPERATION
     , P.OBJECT_OWNER
     , P.OBJECT_NAME
     , P.CARDINALITY
     , P.COST
     , SUBSTR(P.ACCESS_PREDICATES, 1, 300) AS ACCESS_PRED
     , SUBSTR(P.FILTER_PREDICATES, 1, 300) AS FILTER_PRED
  FROM DBA_HIST_SQL_PLAN P
 WHERE P.SQL_ID IN ('2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p')
   AND P.DBID = (SELECT MAX(S.DBID) KEEP (DENSE_RANK LAST ORDER BY S.END_INTERVAL_TIME) FROM DBA_HIST_SNAPSHOT S)
 ORDER BY P.SQL_ID, P.PLAN_HASH_VALUE, P.ID;
PROMPT
PROMPT ===== END [P1]

PROMPT
PROMPT ===== [P1B] 상위 SQL 6개 실행 계획(공유 영역 GV$SQL_PLAN)
-- --------------------------------------------------------------------------------------------------------------
-- [P1B] 상위 SQL 6개 실행 계획(공유 영역 GV$SQL_PLAN)
-- 공유 영역에서 밀려난 SQL 은 행 없음
-- --------------------------------------------------------------------------------------------------------------
SELECT P.INST_ID
     , P.SQL_ID
     , P.CHILD_NUMBER
     , P.PLAN_HASH_VALUE
     , P.ID
     , LPAD(' ', P.DEPTH * 2) || P.OPERATION || ' ' || P.OPTIONS AS OPERATION
     , P.OBJECT_OWNER
     , P.OBJECT_NAME
     , P.CARDINALITY
     , P.COST
     , SUBSTR(P.ACCESS_PREDICATES, 1, 300) AS ACCESS_PRED
     , SUBSTR(P.FILTER_PREDICATES, 1, 300) AS FILTER_PRED
  FROM GV$SQL_PLAN P
 WHERE P.SQL_ID IN ('2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p')
 ORDER BY P.SQL_ID, P.INST_ID, P.CHILD_NUMBER, P.ID;
PROMPT
PROMPT ===== END [P1B]

PROMPT
PROMPT ===== [P2] 61분 회차 상위 SQL 계획 줄별 소요(V$ ASH, 1초 표본)
-- --------------------------------------------------------------------------------------------------------------
-- [P2] 61분 회차 상위 SQL 계획 줄별 소요(V$ ASH, 1초 표본)
-- 어느 계획 줄(PLAN_LINE)에서 시간을 썼는지 [P1] 의 ID 와 맞춰 봄
-- 3초 미만 줄은 뺌
-- --------------------------------------------------------------------------------------------------------------
SELECT A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE                                         AS PLAN_HASH
     , A.SQL_PLAN_LINE_ID                                            AS PLAN_LINE
     , A.SQL_PLAN_OPERATION || ' ' || A.SQL_PLAN_OPTIONS             AS OPERATION
     , O.OBJECT_NAME                                                 AS CUR_OBJECT
     , NVL(A.EVENT, 'ON CPU')                                        AS EVENT
     , COUNT(*)                                                      AS SAMPLE_SEC
     , ROUND(RATIO_TO_REPORT(COUNT(*)) OVER (PARTITION BY A.SQL_ID) * 100, 1) AS PCT_IN_SQL
  FROM GV$ACTIVE_SESSION_HISTORY A
     , DBA_OBJECTS O
 WHERE A.SQL_ID IN ('2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p')
   AND A.SAMPLE_TIME BETWEEN TIMESTAMP '2026-12-16 20:20:15' AND TIMESTAMP '2026-12-16 21:21:15'
   AND O.OBJECT_ID(+) = A.CURRENT_OBJ#
 GROUP BY A.SQL_ID, A.SQL_PLAN_HASH_VALUE, A.SQL_PLAN_LINE_ID, A.SQL_PLAN_OPERATION, A.SQL_PLAN_OPTIONS, O.OBJECT_NAME, NVL(A.EVENT, 'ON CPU')
HAVING COUNT(*) >= 3
 ORDER BY A.SQL_ID, SAMPLE_SEC DESC;
PROMPT
PROMPT ===== END [P2]

PROMPT
PROMPT ===== [P2B] 61분 회차 상위 SQL 계획 줄별 소요(AWR ASH, 10초 표본)
-- --------------------------------------------------------------------------------------------------------------
-- [P2B] 61분 회차 상위 SQL 계획 줄별 소요(AWR ASH, 10초 표본)
-- [P2] 가 0행일 때 봄. 2차 회신 R3, R4 는 표본이 2배로 잡혀 시간보다 비율로 봄
-- --------------------------------------------------------------------------------------------------------------
SELECT A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE                                         AS PLAN_HASH
     , A.SQL_PLAN_LINE_ID                                            AS PLAN_LINE
     , A.SQL_PLAN_OPERATION || ' ' || A.SQL_PLAN_OPTIONS             AS OPERATION
     , O.OBJECT_NAME                                                 AS CUR_OBJECT
     , NVL(A.EVENT, 'ON CPU')                                        AS EVENT
     , COUNT(*) * 10                                                 AS SAMPLE_SEC
     , ROUND(RATIO_TO_REPORT(COUNT(*)) OVER (PARTITION BY A.SQL_ID) * 100, 1) AS PCT_IN_SQL
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
     , DBA_OBJECTS O
 WHERE A.SQL_ID IN ('2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p')
   AND A.SAMPLE_TIME BETWEEN TIMESTAMP '2026-12-16 20:20:15' AND TIMESTAMP '2026-12-16 21:21:15'
   AND O.OBJECT_ID(+) = A.CURRENT_OBJ#
 GROUP BY A.SQL_ID, A.SQL_PLAN_HASH_VALUE, A.SQL_PLAN_LINE_ID, A.SQL_PLAN_OPERATION, A.SQL_PLAN_OPTIONS, O.OBJECT_NAME, NVL(A.EVENT, 'ON CPU')
HAVING COUNT(*) >= 1
 ORDER BY A.SQL_ID, SAMPLE_SEC DESC;
PROMPT
PROMPT ===== END [P2B]

PROMPT
PROMPT ===== [P3] 관련 테이블 통계
-- --------------------------------------------------------------------------------------------------------------
-- [P3] 관련 테이블 통계
-- 사내 ZIOUI1 값 : SCP_ANL_PRODUCTION_PLAN 122,407,445행(11-24), SCP_ANL_TACT_TIME 8,653,857행(12-15), SCM_SYS_CALENDAR_M 15,340행, SCP_XLS_PSI_GLOBAL_SMALL_PACK 1,449,111행(12-15), FP_MGR.SCM_WORK_CALENDAR_M 1,105,096행
-- SCM_MST_MODEL_FINAL_ITEM_BOM_V 기초 테이블 SCM_ITEM_M, SCM_MST_DIVISION, SCM_MST_ITEM_CLASS_M, SCM_MST_MODEL_BOM 포함(사내 의존 관계 기준)
-- --------------------------------------------------------------------------------------------------------------
SELECT T.OWNER
     , T.TABLE_NAME
     , T.TEMPORARY
     , T.PARTITIONED
     , T.NUM_ROWS
     , T.BLOCKS
     , TO_CHAR(T.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LAST_ANALYZED
     , S.STALE_STATS
     , S.STATTYPE_LOCKED
  FROM DBA_TABLES T
     , DBA_TAB_STATISTICS S
 WHERE S.OWNER(+)       = T.OWNER
   AND S.TABLE_NAME(+)  = T.TABLE_NAME
   AND S.OBJECT_TYPE(+) = 'TABLE'
   AND T.TABLE_NAME IN ('SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M', 'SCM_WORK_CALENDAR_M', 'GT_XPGS_LINE_WORKINGTIME_BY_LOSS', 'GT_XPGS_LINELOAD', 'SCP_XLS_PSI_GLOBAL_SMALL_PACK', 'SCM_ITEM_M', 'SCM_MST_DIVISION', 'SCM_MST_ITEM_CLASS_M', 'SCM_MST_MODEL_BOM')
 ORDER BY T.TABLE_NAME, T.OWNER;
PROMPT
PROMPT ===== END [P3]

PROMPT
PROMPT ===== [P4] 관련 테이블 인덱스
-- --------------------------------------------------------------------------------------------------------------
-- [P4] 관련 테이블 인덱스
-- 사내와 인덱스 구성 비교용
-- --------------------------------------------------------------------------------------------------------------
SELECT I.TABLE_OWNER
     , I.TABLE_NAME
     , I.INDEX_NAME
     , I.STATUS
     , I.NUM_ROWS
     , TO_CHAR(I.LAST_ANALYZED, 'YYYY-MM-DD HH24:MI') AS LAST_ANALYZED
     , (SELECT LISTAGG(C.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY C.COLUMN_POSITION)
          FROM DBA_IND_COLUMNS C
         WHERE C.INDEX_OWNER = I.OWNER
           AND C.INDEX_NAME  = I.INDEX_NAME)     AS COLS
  FROM DBA_INDEXES I
 WHERE I.TABLE_NAME IN ('SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M', 'SCM_WORK_CALENDAR_M', 'GT_XPGS_LINE_WORKINGTIME_BY_LOSS', 'GT_XPGS_LINELOAD', 'SCP_XLS_PSI_GLOBAL_SMALL_PACK', 'SCM_ITEM_M', 'SCM_MST_DIVISION', 'SCM_MST_ITEM_CLASS_M', 'SCM_MST_MODEL_BOM')
 ORDER BY I.TABLE_NAME, I.INDEX_NAME;
PROMPT
PROMPT ===== END [P4]

PROMPT
PROMPT ===== [P5] 61분 회차 문장이 읽는 건수
-- --------------------------------------------------------------------------------------------------------------
-- [P5] 61분 회차 문장이 읽는 건수
-- 사내 ZIOUI1 값(40/20261116/FN/2) : 생산계획 148,740행, XC031 0행, TACT_TIME 40 20261201 이후 3,718,503행
-- SCM_WORK_CALENDAR_M 두 줄은 인덱스 앞 열을 건너뛰어 읽음(사내 13.3초)
-- --------------------------------------------------------------------------------------------------------------
SELECT 'A.SCP_ANL_PRODUCTION_PLAN 40/20261214/FN/1 PROD_PLAN_AMEND' AS ITEM
     , COUNT(*) AS CNT
  FROM SCP_ANL_PRODUCTION_PLAN
 WHERE DIVISION_ID = '40' AND PLAN_START_YYYYMMDD = '20261214' AND PLAN_TYPE = 'FN' AND SEQ = 1
   AND MEASURE = 'PROD_PLAN_AMEND' AND YYYYMMDD BETWEEN '20261214' AND '20281210'
UNION ALL
SELECT 'E.SCP_ANL_TACT_TIME 40 20261214~20281210', COUNT(*)
  FROM SCP_ANL_TACT_TIME
 WHERE DIVISION_ID = '40' AND YYYYMMDD BETWEEN '20261214' AND '20281210'
UNION ALL
SELECT 'M.SCM_WORK_CALENDAR_M 40 XC031 전체', COUNT(*)
  FROM SCM_WORK_CALENDAR_M_SN
 WHERE DIVISION_ID = '40' AND LOSS_CODE = 'XC031'
UNION ALL
SELECT 'M.SCM_WORK_CALENDAR_M 40 XC031 20261214~20281210', COUNT(*)
  FROM SCM_WORK_CALENDAR_M_SN
 WHERE DIVISION_ID = '40' AND LOSS_CODE = 'XC031'
   AND WORK_DATE BETWEEN DATE '2026-12-14' AND DATE '2028-12-10'
UNION ALL
SELECT 'PACK.SCP_XLS_PSI_GLOBAL_SMALL_PACK 20261214/FN/1 전 사업부', COUNT(*)
  FROM SCP_XLS_PSI_GLOBAL_SMALL_PACK
 WHERE PLAN_START_YYYYMMDD = '20261214' AND PLAN_TYPE = 'FN' AND SEQ = 1
UNION ALL
SELECT 'TACT.DELETE 대상 40 YYYYMMDD >= 20261201', COUNT(*)
  FROM SCP_ANL_TACT_TIME
 WHERE DIVISION_ID = '40' AND YYYYMMDD >= '20261201';
PROMPT
PROMPT ===== END [P5]

PROMPT
PROMPT ===== [P6] 상위 SQL 공유 영역 실행 정보(프로파일, 기준 계획, 적응 계획)
-- --------------------------------------------------------------------------------------------------------------
-- [P6] 상위 SQL 공유 영역 실행 정보(프로파일, 기준 계획, 적응 계획)
-- 공유 영역에서 밀려난 SQL 은 행 없음
-- --------------------------------------------------------------------------------------------------------------
SELECT S.INST_ID
     , S.SQL_ID
     , S.CHILD_NUMBER
     , S.PLAN_HASH_VALUE
     , S.EXECUTIONS
     , ROUND(S.ELAPSED_TIME / 1e6, 1)  AS ELAPSED_SEC
     , S.BUFFER_GETS
     , S.ROWS_PROCESSED
     , S.OPTIMIZER_ENV_HASH_VALUE
     , S.SQL_PROFILE
     , S.SQL_PLAN_BASELINE
     , S.SQL_PATCH
     , S.IS_BIND_SENSITIVE
     , S.IS_RESOLVED_ADAPTIVE_PLAN
     , TO_CHAR(S.LAST_ACTIVE_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_ACTIVE
  FROM GV$SQL S
 WHERE S.SQL_ID IN ('2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p')
 ORDER BY S.SQL_ID, S.INST_ID, S.CHILD_NUMBER;
PROMPT
PROMPT ===== END [P6]

PROMPT
PROMPT ===== [P7] 옵티마이저 설정
-- --------------------------------------------------------------------------------------------------------------
-- [P7] 옵티마이저 설정
-- 사내 ZIOUI1 값 : optimizer_features_enable 23.1.0, optimizer_adaptive_plans TRUE, optimizer_adaptive_statistics FALSE, optimizer_dynamic_sampling 2
-- --------------------------------------------------------------------------------------------------------------
SELECT P.NAME
     , P.VALUE
     , P.ISDEFAULT
  FROM V$PARAMETER P
 WHERE P.NAME IN ('optimizer_features_enable', 'optimizer_mode', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics',
                  'optimizer_dynamic_sampling', 'optimizer_index_cost_adj', 'cursor_sharing', 'optimizer_use_sql_plan_baselines',
                  'parallel_degree_policy', 'statistics_level', 'compatible')
 ORDER BY P.NAME;
PROMPT
PROMPT ===== END [P7]

SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
PROMPT
PROMPT ===== END BATCH_속도점검3_PR_SCP_ANL_CREATE_DATA_20261217_1127
SPOOL OFF
