# -*- coding: utf-8 -*-
"""PR_SCP_XLS_PSI_GLOBAL_SMALL 상세 점검(2026-12-04). PR_SCP_XLS_PSI_GLOBAL 2차 점검 틀 + 원문 대조(S0), 단계 로그 소요(E0-1).
1차 [D1]~[D4] 는 AWR 표본을 '진입 객체 = 이 프로시저' 로 찾아 클라우드에서 0행.
2차는 배치 로그의 오래 걸린 회차 시간대(START ~ END)와, 그 시간대에 이 프로시저 문장을 실행한 세션으로 AWR 표본을 찾음.
사용: python -u _tmp_gen_detail2_xls_psi_global.py [최소 회차 분(기본 10)]"""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import perf_check as P

NAME = 'PR_SCP_XLS_PSI_GLOBAL_SMALL'
SUB = 'PR_SCP_XLS_PSI_GLOBAL_SMALL_S'
DAYS = 14
MIN_RUN = int(sys.argv[1]) if len(sys.argv) > 1 else 10
O = P.OWNER
ORD = "DECODE(L.LOG_TYPE, 'END', 1, 'ERROR', 2, 'START', 3)"   # 앞 회차 END 와 다음 회차 START 가 같은 초에 남으므로 END 를 먼저 둠

PRM = ("WITH PRM AS (SELECT %d AS P_DAYS, %d AS P_MIN_RUN FROM DUAL)   /* 조회 일수, 대상 회차 최소 소요(분). 이 줄의 값만 바꿔 실행 */" % (DAYS, MIN_RUN))
OBJ = ("OBJ AS (\nSELECT /*+ MATERIALIZE */ O.OBJECT_ID\n  FROM ALL_OBJECTS O\n WHERE O.OWNER = '%s'\n   AND O.OBJECT_NAME IN ('%s', '%s')\n   AND O.OBJECT_TYPE = 'PROCEDURE'\n)" % (O, NAME, SUB))
RUNS = ("RUNS AS (\nSELECT /*+ MATERIALIZE */ R.START_DATE\n     , R.END_DATE\n     , R.END_TYPE\n  FROM (SELECT L.EVENT_DATE AS START_DATE\n             , L.LOG_TYPE\n"
        "             , LEAD(L.EVENT_DATE) OVER (ORDER BY L.EVENT_DATE, %s) AS END_DATE\n             , LEAD(L.LOG_TYPE)   OVER (ORDER BY L.EVENT_DATE, %s) AS END_TYPE\n"
        "          FROM SCM_SYS_LOG_BATCH L\n             , PRM\n         WHERE L.PROGRAM_NAME = '%s'\n           AND L.LOG_TYPE IN ('START', 'END', 'ERROR')\n"
        "           AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS) R\n     , PRM\n WHERE R.LOG_TYPE = 'START'\n   AND R.END_TYPE IN ('END', 'ERROR')\n"
        "   AND (R.END_DATE - R.START_DATE) * 1440 >= PRM.P_MIN_RUN\n)") % (ORD, ORD, NAME)
SNAP = ("SNAP AS (\nSELECT /*+ MATERIALIZE */ S.DBID\n     , MIN(S.SNAP_ID) AS FROM_SNAP\n  FROM DBA_HIST_SNAPSHOT S\n     , PRM\n"
        " WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)\n   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS\n GROUP BY S.DBID\n)")
SQLSET = ("SQLSET AS (\nSELECT /*+ MATERIALIZE */ DISTINCT Q.SQL_ID\n  FROM GV$SQL Q\n WHERE Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n)")
A = ("A AS (\nSELECT /*+ MATERIALIZE */ RUNS.START_DATE AS RUN_START\n     , A.INSTANCE_NUMBER\n     , A.SESSION_ID\n     , A.SESSION_SERIAL#\n     , A.SQL_ID\n"
     "     , A.SQL_PLAN_HASH_VALUE\n     , A.SQL_PLAN_LINE_ID\n     , NVL(A.EVENT, 'ON CPU') AS EVENT\n     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT\n"
     "     , A.PLSQL_ENTRY_OBJECT_ID\n     , A.PLSQL_OBJECT_ID\n     , A.MODULE\n     , A.ACTION\n     , A.PROGRAM\n  FROM DBA_HIST_ACTIVE_SESS_HISTORY A\n     , SNAP\n     , RUNS\n"
     " WHERE A.DBID = SNAP.DBID\n   AND A.SNAP_ID >= SNAP.FROM_SNAP\n   AND A.SAMPLE_TIME BETWEEN CAST(RUNS.START_DATE AS TIMESTAMP) AND CAST(RUNS.END_DATE AS TIMESTAMP)\n)")
SESS = ("SESS AS (\nSELECT /*+ MATERIALIZE */ DISTINCT A.RUN_START\n     , A.INSTANCE_NUMBER\n     , A.SESSION_ID\n     , A.SESSION_SERIAL#\n  FROM A\n"
        " WHERE A.SQL_ID IN (SELECT SQLSET.SQL_ID FROM SQLSET)\n    OR A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n    OR A.PLSQL_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n)")
H = ("H AS (\nSELECT /*+ MATERIALIZE */ A.*\n  FROM A\n  JOIN SESS\n    ON SESS.RUN_START       = A.RUN_START\n   AND SESS.INSTANCE_NUMBER = A.INSTANCE_NUMBER\n"
     "   AND SESS.SESSION_ID      = A.SESSION_ID\n   AND SESS.SESSION_SERIAL# = A.SESSION_SERIAL#\n)")
BASE = PRM + '\n, ' + '\n, '.join([OBJ, RUNS, SNAP, SQLSET, A, SESS, H])
TXT = ("TXT AS (\nSELECT T.SQL_ID\n     , MAX(DBMS_LOB.SUBSTR(T.SQL_TEXT, 150, 1)) AS SQL_TEXT\n  FROM DBA_HIST_SQLTEXT T\n     , SNAP\n WHERE T.DBID = SNAP.DBID\n   AND T.SQL_ID IN (SELECT H.SQL_ID FROM H)\n GROUP BY T.SQL_ID\n)")
LN = ("LN AS (\nSELECT Q.SQL_ID\n     , MAX(Q.PROGRAM_LINE#) AS SRC_LINE\n     , MAX((SELECT O.OBJECT_NAME FROM ALL_OBJECTS O WHERE O.OBJECT_ID = Q.PROGRAM_ID)) AS SRC_OBJECT\n  FROM GV$SQL Q\n"
      " WHERE Q.SQL_ID IN (SELECT H.SQL_ID FROM H)\n   AND Q.PROGRAM_ID > 0\n GROUP BY Q.SQL_ID\n)")
TOP = ("TOP AS (\nSELECT /*+ MATERIALIZE */ X.SQL_ID\n  FROM (SELECT H.SQL_ID, COUNT(*) AS CNT FROM H WHERE H.SQL_ID IS NOT NULL GROUP BY H.SQL_ID ORDER BY CNT DESC FETCH FIRST %d ROWS ONLY) X\n)")

E = []
E.append(('E0', '대상 회차(배치 로그 START ~ END, 최소 소요 이상)', [
    '확인 : 아래 E1 ~ E4 가 보는 회차. 0행이면 조회 일수 안에 P_MIN_RUN 분 넘게 걸린 회차 없음'],
    PRM + '\n, ' + RUNS + "\nSELECT RUNS.START_DATE\n     , RUNS.END_DATE\n     , RUNS.END_TYPE\n     , ROUND((RUNS.END_DATE - RUNS.START_DATE) * 1440, 1) AS ELAPSED_MIN\n  FROM RUNS\n ORDER BY RUNS.START_DATE DESC"))
E.append(('E0-1', '회차별 단계 소요 상위 15개(배치 로그)', [
    '확인 : 회차 안 로그 줄 사이 간격. STEP_SEC = 이 줄 시각 - 바로 앞 줄 시각. 로그는 단계를 마친 뒤 남으므로 DESCRIPTION 이 끝난 단계 이름',
    'STEP_SEC 큰 줄이 오래 걸린 단계. E2 의 SRC_LINE 과 원문 로그 위치로 문장을 맞춤'],
    PRM + '\n, ' + RUNS + "\n, LG AS (\nSELECT RUNS.START_DATE AS RUN_START\n     , L.EVENT_DATE\n     , L.LOG_TYPE\n     , SUBSTR(L.DESCRIPTION, 1, 120) AS DESCRIPTION\n"
    "     , ROUND((L.EVENT_DATE - LAG(L.EVENT_DATE) OVER (PARTITION BY RUNS.START_DATE ORDER BY L.EVENT_DATE, L.LOG_COUNT)) * 86400) AS STEP_SEC\n"
    "  FROM SCM_SYS_LOG_BATCH L\n     , RUNS\n WHERE L.PROGRAM_NAME = '%s'\n   AND L.EVENT_DATE BETWEEN RUNS.START_DATE AND RUNS.END_DATE\n)\n"
    "SELECT X.RUN_START\n     , X.EVENT_DATE\n     , X.LOG_TYPE\n     , X.STEP_SEC\n     , X.DESCRIPTION\n"
    "  FROM (SELECT LG.*, ROW_NUMBER() OVER (PARTITION BY LG.RUN_START ORDER BY LG.STEP_SEC DESC NULLS LAST) AS RN FROM LG) X\n WHERE X.RN <= 15\n"
    " ORDER BY X.RUN_START DESC\n        , X.STEP_SEC DESC NULLS LAST" % NAME))
E.append(('S0', '클라우드 원문 판(줄 수, 해시, 최종 변경)', [
    '확인 : 사내 값과 같으면 사내 원문으로 분석함. 사내 값은 파일 머리 주석에 있음'],
    "SELECT S.NAME\n     , COUNT(*) AS LINES\n     , SUM(ORA_HASH(S.TEXT)) AS ORAHASH\n"
    "     , MAX((SELECT TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS O WHERE O.OWNER = S.OWNER AND O.OBJECT_NAME = S.NAME AND O.OBJECT_TYPE = S.TYPE)) AS LAST_DDL\n"
    "  FROM ALL_SOURCE S\n WHERE S.OWNER = '%s'\n   AND S.NAME IN ('%s', '%s')\n   AND S.TYPE = 'PROCEDURE'\n GROUP BY S.OWNER\n        , S.NAME\n        , S.TYPE\n ORDER BY S.NAME" % (O, NAME, SUB)))
E.append(('E1', '회차별 세션과 호출한 프로그램(AWR 표본)', [
    '확인 : 회차마다 이 프로시저 문장을 실행한 세션. ENTRY_OBJECT = 세션이 처음 부른 PL/SQL(이 프로시저를 부른 프로그램). 1표본 = 약 10초',
    'SAMPLE_CNT * 10 이 회차 소요(E0 ELAPSED_MIN * 60)에 가까우면 회차 내내 DB 에서 일한 것. 작으면 DB 밖 대기 또는 다른 세션 작업',
    'DBA_HIST 조회 권한, Diagnostics Pack 필요. ORA-00942 가 나면 DBA 에 실행 요청'],
    BASE + "\nSELECT H.RUN_START\n     , H.INSTANCE_NUMBER\n     , H.SESSION_ID\n     , H.SESSION_SERIAL#\n"
    "     , (SELECT MAX(O.OWNER || '.' || O.OBJECT_NAME) FROM ALL_OBJECTS O WHERE O.OBJECT_ID = H.PLSQL_ENTRY_OBJECT_ID) AS ENTRY_OBJECT\n"
    "     , H.MODULE\n     , H.ACTION\n     , H.PROGRAM\n     , COUNT(*) AS SAMPLE_CNT\n     , COUNT(*) * 10 AS APPROX_SEC\n     , MIN(H.SAMPLE_DT) AS FIRST_SAMPLE\n     , MAX(H.SAMPLE_DT) AS LAST_SAMPLE\n"
    "  FROM H\n GROUP BY H.RUN_START\n        , H.INSTANCE_NUMBER\n        , H.SESSION_ID\n        , H.SESSION_SERIAL#\n        , H.PLSQL_ENTRY_OBJECT_ID\n        , H.MODULE\n        , H.ACTION\n        , H.PROGRAM\n"
    " ORDER BY H.RUN_START DESC\n        , SAMPLE_CNT DESC"))
E.append(('E2', '회차별 SQL 소요 상위 20개(AWR 표본)', [
    '확인 : 회차마다 표본이 몰린 SQL_ID, 대기 이벤트, 원문 줄(SRC_LINE). PCT_OF_RUN = 회차 표본 중 비율',
    'SRC_OBJECT 가 이 프로시저가 아니면 같은 세션에서 부른 다른 프로그램 문장. SRC_LINE 이 비어 있으면 공유 풀에서 내려간 문장이라 SQL_TEXT 로 원문 위치를 찾음',
    'EVENT 가 ON CPU 면 행별 연산, 논리 읽기 계통. db file 계열이면 디스크 읽기, 실행 계획 계통. gc 계열이면 두 인스턴스 사이 블록 이동'],
    BASE + "\n, " + LN + "\n, " + TXT + "\n, RT AS (\nSELECT H.RUN_START\n     , COUNT(*) AS RUN_SAMPLES\n  FROM H\n GROUP BY H.RUN_START\n)\n"
    ", G AS (\nSELECT X.RUN_START\n     , X.SQL_ID\n     , X.SQL_PLAN_HASH_VALUE\n     , SUM(X.CNT_EV) AS SAMPLE_CNT\n     , MAX(X.EVENT) KEEP (DENSE_RANK LAST ORDER BY X.CNT_EV) AS TOP_EVENT\n"
    "  FROM (SELECT H.RUN_START, H.SQL_ID, H.SQL_PLAN_HASH_VALUE, H.EVENT, COUNT(*) AS CNT_EV\n          FROM H\n         GROUP BY H.RUN_START, H.SQL_ID, H.SQL_PLAN_HASH_VALUE, H.EVENT) X\n"
    " GROUP BY X.RUN_START\n        , X.SQL_ID\n        , X.SQL_PLAN_HASH_VALUE\n)\n"
    "SELECT G.RUN_START\n     , RT.RUN_SAMPLES\n     , G.SQL_ID\n     , G.SQL_PLAN_HASH_VALUE\n     , G.SAMPLE_CNT\n     , G.SAMPLE_CNT * 10 AS APPROX_SEC\n"
    "     , ROUND(G.SAMPLE_CNT * 100 / NULLIF(RT.RUN_SAMPLES, 0), 1) AS PCT_OF_RUN\n     , G.TOP_EVENT\n     , LN.SRC_OBJECT\n     , LN.SRC_LINE\n     , TXT.SQL_TEXT\n"
    "  FROM (SELECT G.*, ROW_NUMBER() OVER (PARTITION BY G.RUN_START ORDER BY G.SAMPLE_CNT DESC) AS RN FROM G) G\n  JOIN RT\n    ON RT.RUN_START = G.RUN_START\n"
    "  LEFT JOIN LN\n    ON LN.SQL_ID = G.SQL_ID\n  LEFT JOIN TXT\n    ON TXT.SQL_ID = G.SQL_ID\n WHERE G.RN <= 20\n ORDER BY G.RUN_START DESC\n        , G.SAMPLE_CNT DESC"))
E.append(('E3', 'SQL 별 구간 통계(AWR SQLSTAT, 표본 상위 10개 SQL)', [
    '확인 : 같은 SQL_ID 의 구간별 실행 수, 소요, 읽기, 처리 행 수. PLAN_HASH_VALUE 가 구간마다 다르면 실행 계획이 바뀐 것',
    'ELAPSED_SEC 는 AWR 구간(보통 1시간) 합계. 회차 시간대와 겹치는 구간만 봄'],
    BASE + "\n, " + (TOP % 10) + "\nSELECT Q.SQL_ID\n     , Q.PLAN_HASH_VALUE\n     , S.BEGIN_INTERVAL_TIME\n     , S.END_INTERVAL_TIME\n     , Q.INSTANCE_NUMBER\n     , Q.EXECUTIONS_DELTA\n"
    "     , ROUND(Q.ELAPSED_TIME_DELTA / 1000000, 1) AS ELAPSED_SEC\n     , ROUND(Q.CPU_TIME_DELTA / 1000000, 1) AS CPU_SEC\n     , ROUND(Q.IOWAIT_DELTA / 1000000, 1) AS IOWAIT_SEC\n"
    "     , ROUND(Q.CLWAIT_DELTA / 1000000, 1) AS CLUSTER_WAIT_SEC\n     , Q.BUFFER_GETS_DELTA\n     , Q.DISK_READS_DELTA\n     , Q.ROWS_PROCESSED_DELTA\n     , Q.OPTIMIZER_COST\n"
    "  FROM DBA_HIST_SQLSTAT Q\n  JOIN DBA_HIST_SNAPSHOT S\n    ON S.DBID            = Q.DBID\n   AND S.SNAP_ID         = Q.SNAP_ID\n   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER\n     , SNAP\n"
    " WHERE Q.DBID = SNAP.DBID\n   AND Q.SNAP_ID >= SNAP.FROM_SNAP\n   AND Q.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)\n   AND Q.ELAPSED_TIME_DELTA > 0\n"
    "   AND EXISTS (SELECT 1 FROM RUNS WHERE CAST(S.END_INTERVAL_TIME AS DATE) >= RUNS.START_DATE AND CAST(S.BEGIN_INTERVAL_TIME AS DATE) <= RUNS.END_DATE)\n"
    " ORDER BY Q.SQL_ID\n        , S.BEGIN_INTERVAL_TIME DESC"))
E.append(('E4', '실행 계획 줄별 표본(표본 상위 5개 SQL)', [
    '확인 : 계획 줄(ID)마다 OPERATION, 대상 객체, 예상 행 수(CARDINALITY), 표본 수. 표본이 몰린 줄이 병목 위치',
    '계획은 지금 공유 풀(GV$SQL_PLAN)에 남은 것. OPERATION 이 비어 있으면 그 계획이 공유 풀에서 내려간 것이라 회신 뒤 SQL_ID 를 지정해 AWR 계획을 따로 봄',
    'AWR 계획 뷰(DBA_HIST_SQL_PLAN)는 사내에서 전체 읽기(6.8초)라 이 블록에서 쓰지 않음. 표본이 1개 이상 나온 계획 줄만 봄'],
    BASE + "\n, " + (TOP % 5) + "\n, HP AS (\nSELECT H.SQL_ID\n     , H.SQL_PLAN_HASH_VALUE\n     , H.SQL_PLAN_LINE_ID\n     , COUNT(*) AS SAMPLE_CNT\n"
    "     , MAX(H.EVENT) KEEP (DENSE_RANK LAST ORDER BY H.SAMPLE_DT) AS LAST_EVENT\n  FROM H\n WHERE H.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)\n GROUP BY H.SQL_ID\n        , H.SQL_PLAN_HASH_VALUE\n        , H.SQL_PLAN_LINE_ID\n)\n"
    ", PL AS (\nSELECT X.*\n  FROM (SELECT P.SQL_ID\n             , P.PLAN_HASH_VALUE\n             , P.ID\n             , P.DEPTH\n             , P.OPERATION\n             , P.OPTIONS\n             , P.OBJECT_NAME\n"
    "             , P.CARDINALITY\n             , P.COST\n             , SUBSTR(P.ACCESS_PREDICATES, 1, 150) AS ACCESS_PRED\n             , SUBSTR(P.FILTER_PREDICATES, 1, 150) AS FILTER_PRED\n"
    "             , ROW_NUMBER() OVER (PARTITION BY P.SQL_ID, P.PLAN_HASH_VALUE, P.ID ORDER BY P.INST_ID, P.CHILD_NUMBER) AS RN\n          FROM GV$SQL_PLAN P\n"
    "         WHERE P.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)) X\n WHERE X.RN = 1\n)\n"
    "SELECT HP.SQL_ID\n     , HP.SQL_PLAN_HASH_VALUE\n     , HP.SQL_PLAN_LINE_ID AS ID\n     , LPAD(' ', PL.DEPTH) || PL.OPERATION || ' ' || PL.OPTIONS AS OPERATION\n     , PL.OBJECT_NAME\n     , PL.CARDINALITY\n     , PL.COST\n"
    "     , HP.SAMPLE_CNT\n     , HP.LAST_EVENT\n     , PL.ACCESS_PRED\n     , PL.FILTER_PRED\n  FROM HP\n"
    "  LEFT JOIN PL\n    ON PL.SQL_ID          = HP.SQL_ID\n   AND PL.PLAN_HASH_VALUE = HP.SQL_PLAN_HASH_VALUE\n   AND PL.ID              = HP.SQL_PLAN_LINE_ID\n"
    " ORDER BY HP.SQL_ID\n        , HP.SQL_PLAN_HASH_VALUE\n        , HP.SQL_PLAN_LINE_ID"))

if __name__ == '__main__':
    t, c = P.connect()
    c.execute("SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') FROM DUAL"); at = c.fetchone()[0]
    t.close()
    base = 'BATCH_상세점검_%s_%s' % (NAME, datetime.datetime.now().strftime('%Y%m%d_%H%M'))
    head = '\n'.join([P.LINE, '-- BATCHJOB 상세 점검 쿼리(1개 대상) · Oracle(클라우드) · 조회만 수행',
        '-- 실행 : DBeaver 에서 쿼리 하나씩(커서를 쿼리 안에 두고 Ctrl+Enter). 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
        '-- 입력 : %s · 조회 일수 %d · 대상 회차 최소 소요 %d분' % (NAME, DAYS, MIN_RUN),
        '-- 원문 기준 : 사내 ZIOUI1 %s 조회. 사내 %s 6539줄 해시 14333538595062, %s 8800줄 해시 19306654214813' % (at, NAME, SUB),
        '-- AWR 표본은 배치 로그 회차 시간대 + 이 프로시저(하위 _S 포함) 문장을 실행한 세션으로 찾음',
        '-- E1 ~ E4 는 DBA_HIST 조회 권한, Diagnostics Pack 필요. ORA-00942 가 나면 DBA 에 실행 요청', P.LINE, '', ''])
    parts = [P.block('L0', '현재 스키마 고정(파일 첫 쿼리)', P.SCHEMA_NOTES, P.SCHEMA_SQL)] + [P.block(k, ti, n, s) for k, ti, n, s in E]
    stmts = [dict(key='L0', sql=P.SCHEMA_SQL, plsql=False)] + [dict(key=k, sql=s, plsql=False) for k, ti, n, s in E]
    P.write_out(P.out_dir('perfbatch', 'SCP'), base, head, parts, stmts, dict(kind='batch', unit='SCP', targets=[NAME], objects=[NAME, SUB], jobs=[], programs=[NAME, SUB], missing=[], side=[], versions=[]))
