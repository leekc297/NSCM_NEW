-- ==============================================================================================================
-- BATCHJOB 속도 2차 점검 쿼리 · Oracle(클라우드) · 조회만 수행
-- 대상 : PR_SCP_ANL_PSI_GLOBAL_SMALL 12-16 20:24:55 ~ 20:32:30 구간 상위 문장 2개
--        90311fpqmz041 = 원문 489행 INSERT(SCP_OPT_PLANT_ONHAND_V 'CELL_WH' 재고), 20:25:41 ~ 20:27:52
--        9df3cyf328n9r = 원문 1580행 UPDATE FROM_BOH_QTY, 20:28:22 ~ 20:29:32
-- 실행 : DBeaver 에서 쿼리 하나씩(Ctrl+Enter) 또는 SQL Developer F5
-- [T1] [T2] [T5] 는 DBA_HIST 권한 + Diagnostics Pack 필요. ORA-00942 면 그 쿼리만 건너뛰고 나머지 결과 회신
-- [T4] 는 뷰 전체 계산이라 수 분 걸릴 수 있음. 마지막에 실행
-- ==============================================================================================================

-- ==============================================================================================================
-- [T0] 현재 스키마 고정(파일 첫 쿼리)
-- ==============================================================================================================
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;

-- ==============================================================================================================
-- [T1] 두 문장의 클라우드 실행계획(AWR)
-- 확인 : 계획 단계별 Rows, 조인 방식(NESTED LOOPS, HASH JOIN), SCP_EGN_OTPT_PSI_M, GT_APGS_BOH 읽는 방식
-- ==============================================================================================================
SELECT P.PLAN_TABLE_OUTPUT
  FROM TABLE(DBMS_XPLAN.DISPLAY_AWR('90311fpqmz041', 1165020668, NULL, 'TYPICAL')) P
UNION ALL
SELECT P.PLAN_TABLE_OUTPUT
  FROM TABLE(DBMS_XPLAN.DISPLAY_AWR('9df3cyf328n9r', 2634300796, NULL, 'TYPICAL')) P;

-- ==============================================================================================================
-- [T2] 두 문장의 AWR 실행 통계(12-16 20:00 ~ 21:30 스냅샷)
-- 확인 : ELA_SEC, CPU_SEC, GETS, ROWS_CNT, PX_SERVERS(병렬 실행 수)
-- ==============================================================================================================
SELECT Q.SQL_ID
     , Q.PLAN_HASH_VALUE
     , TO_CHAR(S.BEGIN_INTERVAL_TIME, 'MM-DD HH24:MI')        AS SNAP_BEGIN
     , SUM(Q.EXECUTIONS_DELTA)                                  AS EXEC_CNT
     , ROUND(SUM(Q.ELAPSED_TIME_DELTA) / 1e6, 1)                AS ELA_SEC
     , ROUND(SUM(Q.CPU_TIME_DELTA) / 1e6, 1)                    AS CPU_SEC
     , ROUND(SUM(Q.IOWAIT_DELTA) / 1e6, 1)                      AS IO_SEC
     , SUM(Q.BUFFER_GETS_DELTA)                                 AS GETS
     , SUM(Q.DISK_READS_DELTA)                                  AS DISK_READS
     , SUM(Q.ROWS_PROCESSED_DELTA)                              AS ROWS_CNT
     , SUM(Q.PX_SERVERS_EXECS_DELTA)                            AS PX_SERVERS
  FROM DBA_HIST_SQLSTAT  Q
     , DBA_HIST_SNAPSHOT S
 WHERE S.SNAP_ID         = Q.SNAP_ID
   AND S.DBID            = Q.DBID
   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER
   AND Q.SQL_ID IN ('90311fpqmz041', '9df3cyf328n9r')
   AND S.BEGIN_INTERVAL_TIME >= TIMESTAMP '2026-12-16 20:00:00'
   AND S.BEGIN_INTERVAL_TIME <  TIMESTAMP '2026-12-16 21:30:00'
 GROUP BY Q.SQL_ID
        , Q.PLAN_HASH_VALUE
        , S.BEGIN_INTERVAL_TIME
 ORDER BY Q.SQL_ID
        , S.BEGIN_INTERVAL_TIME;

-- ==============================================================================================================
-- [T3] 엔진 결과 건수(사업부 40, 시작일 20261116)
-- 확인 : PLAN_ID 별 행 수. 사내는 이 계획 데이터가 없어 489행 비용을 재현하지 못함
-- ==============================================================================================================
SELECT 'SCP_EGN_OTPT_PSI_M'  AS TABLE_NAME
     , M.PLAN_ID
     , COUNT(*)              AS ROW_CNT
  FROM SCP_EGN_OTPT_PSI_M M
 WHERE M.DIVISION_ID         = '40'
   AND M.PLAN_START_YYYYMMDD = '20261116'
 GROUP BY M.PLAN_ID
UNION ALL
SELECT 'SCP_EGN_OTPT_PSI_M(전체)'
     , NULL
     , COUNT(*)
  FROM SCP_EGN_OTPT_PSI_M M
UNION ALL
SELECT 'SCP_EGN_OTPT_INV_M'
     , I.PLAN_ID
     , COUNT(*)
  FROM SCP_EGN_OTPT_INV_M I
 WHERE I.DIVISION_ID         = '40'
   AND I.PLAN_START_YYYYMMDD = '20261116'
 GROUP BY I.PLAN_ID
 ORDER BY 1
        , 2;

-- ==============================================================================================================
-- [T5] 61분 회차 SMALL 구간 표본의 세션 수(AWR ASH)
-- 확인 : 1차 점검 [S3] 표본 90개(900초)가 구간 455초보다 큼. 병렬 실행(QC_SESSION_ID)인지 다른 세션이 섞였는지 확인
-- ==============================================================================================================
SELECT A.SESSION_ID
     , A.SESSION_SERIAL#
     , A.QC_SESSION_ID
     , A.PROGRAM
     , COUNT(*)                                   AS SAMPLE_CNT
     , TO_CHAR(MIN(A.SAMPLE_TIME), 'HH24:MI:SS')  AS FIRST_SAMPLE
     , TO_CHAR(MAX(A.SAMPLE_TIME), 'HH24:MI:SS')  AS LAST_SAMPLE
  FROM DBA_HIST_ACTIVE_SESS_HISTORY A
 WHERE A.SAMPLE_TIME BETWEEN TIMESTAMP '2026-12-16 20:24:55' AND TIMESTAMP '2026-12-16 20:32:30'
   AND A.SQL_ID IN ('90311fpqmz041', '9df3cyf328n9r', 'buht14ubbf8us', 'bwyh46fqpn3pc')
 GROUP BY A.SESSION_ID
        , A.SESSION_SERIAL#
        , A.QC_SESSION_ID
        , A.PROGRAM
 ORDER BY SAMPLE_CNT DESC;

-- ==============================================================================================================
-- [T4] 489행 조건으로 뷰 행 수와 걸린 시간(조회만, 마지막에 실행)
-- 확인 : ROW_CNT, DBeaver 경과 시간. 1분 넘게 걸리면 취소하고 결과 없이 회신해도 됨
-- ==============================================================================================================
SELECT COUNT(*)                     AS ROW_CNT
     , SUM(NVL(A.PSI_EOH_QTY, 0))   AS EOH_SUM
  FROM SCP_OPT_PLANT_ONHAND_V A
 WHERE A.OPERATION_GROUP      = 'A'
   AND A.STOCK_TYPE          IN ('A_MOVE_WH', 'A_OUT_WH')
   AND A.DIVISION_ID          = '40'
   AND A.PLAN_START_YYYYMMDD  = '20261116'
   AND A.PLAN_TYPE            = 'FN'
   AND A.SEQ                  = 1;
