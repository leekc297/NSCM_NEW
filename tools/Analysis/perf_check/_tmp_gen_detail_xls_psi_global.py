# -*- coding: utf-8 -*-
"""PR_SCP_XLS_PSI_GLOBAL 단일 상세 점검 쿼리(2026-12-04 사용자 요청). perf_check batch 표준 블록 + AWR 상세 블록 [D1]~[D5].
표준 생성 흐름(gen_batch)을 그대로 쓰고 write_out 직전에 상세 블록을 붙임. [L1] 조회 일수도 P_DAYS 와 같게 맞춤."""
import os, sys, json, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import perf_check as P

NAME = 'PR_SCP_XLS_PSI_GLOBAL'
DAYS = 7
O = P.OWNER

OBJ = ("OBJ AS (\nSELECT /*+ MATERIALIZE */ O.OBJECT_ID\n  FROM ALL_OBJECTS O\n WHERE O.OWNER = '%s'\n   AND O.OBJECT_NAME = '%s'\n   AND O.OBJECT_TYPE = 'PROCEDURE'\n)" % (O, NAME))
SNAP = ("SNAP AS (\nSELECT /*+ MATERIALIZE */ S.DBID\n     , MIN(S.SNAP_ID) AS FROM_SNAP\n  FROM DBA_HIST_SNAPSHOT S\n     , PRM\n"
        " WHERE S.DBID = (SELECT D.DBID FROM V$DATABASE D)\n   AND S.BEGIN_INTERVAL_TIME >= TRUNC(SYSDATE) - PRM.P_DAYS\n GROUP BY S.DBID\n)")
H = ("H AS (\nSELECT /*+ MATERIALIZE */ A.INSTANCE_NUMBER\n     , A.SESSION_ID\n     , A.SESSION_SERIAL#\n     , A.SQL_ID\n     , A.SQL_PLAN_HASH_VALUE\n     , A.SQL_PLAN_LINE_ID\n"
     "     , NVL(A.EVENT, 'ON CPU') AS EVENT\n     , CAST(A.SAMPLE_TIME AS DATE) AS SAMPLE_DT\n  FROM DBA_HIST_ACTIVE_SESS_HISTORY A\n     , SNAP\n"
     " WHERE A.DBID = SNAP.DBID\n   AND A.SNAP_ID >= SNAP.FROM_SNAP\n   AND A.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n)")
PRM = "WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)   /* 조회 일수. 이 줄의 값만 바꿔 실행 */" % DAYS
RUN = ("RUN AS (\nSELECT H.INSTANCE_NUMBER\n     , H.SESSION_ID\n     , H.SESSION_SERIAL#\n     , MIN(H.SAMPLE_DT) AS FIRST_SAMPLE\n     , MAX(H.SAMPLE_DT) AS LAST_SAMPLE\n     , COUNT(*) AS SAMPLE_CNT\n"
       "  FROM H\n GROUP BY H.INSTANCE_NUMBER\n        , H.SESSION_ID\n        , H.SESSION_SERIAL#\n)")
TXT = ("TXT AS (\nSELECT T.SQL_ID\n     , MAX(DBMS_LOB.SUBSTR(T.SQL_TEXT, 150, 1)) AS SQL_TEXT\n  FROM DBA_HIST_SQLTEXT T\n     , SNAP\n WHERE T.DBID = SNAP.DBID\n   AND T.SQL_ID IN (SELECT H.SQL_ID FROM H)\n GROUP BY T.SQL_ID\n)")
LN = ("LN AS (\nSELECT Q.SQL_ID\n     , MAX(Q.PROGRAM_LINE#) AS SRC_LINE\n  FROM GV$SQL Q\n WHERE Q.PROGRAM_ID IN (SELECT OBJ.OBJECT_ID FROM OBJ)\n GROUP BY Q.SQL_ID\n)")
TOP = ("TOP AS (\nSELECT /*+ MATERIALIZE */ X.SQL_ID\n  FROM (SELECT H.SQL_ID, COUNT(*) AS CNT FROM H WHERE H.SQL_ID IS NOT NULL GROUP BY H.SQL_ID ORDER BY CNT DESC FETCH FIRST %d ROWS ONLY) X\n)")

D = []
D.append(('D1', '회차별 소요(AWR 표본, 7일)', [
    '확인 : 회차 = 세션 1개. 1표본 = 약 10초(AWR 보관 표본). FIRST_SAMPLE ~ LAST_SAMPLE 이 [L2] 회차 시작, 종료와 맞는지 봄',
    'DBA_HIST 조회 권한, Diagnostics Pack 필요. ORA-00942 가 나면 DBA 에 실행 요청'],
    PRM + "\n, %s\n, %s\n, %s\n, %s\nSELECT RUN.INSTANCE_NUMBER\n     , RUN.SESSION_ID\n     , RUN.SESSION_SERIAL#\n     , RUN.FIRST_SAMPLE\n     , RUN.LAST_SAMPLE\n"
    "     , ROUND((RUN.LAST_SAMPLE - RUN.FIRST_SAMPLE) * 1440, 1) AS SPAN_MIN\n     , RUN.SAMPLE_CNT\n     , RUN.SAMPLE_CNT * 10 AS APPROX_SEC\n  FROM RUN\n ORDER BY RUN.FIRST_SAMPLE DESC" % (OBJ, SNAP, H, RUN)))
D.append(('D2', '회차별 SQL 소요 상위(AWR 표본, 회차마다 15개)', [
    '확인 : 오래 걸린 회차(D1 SAMPLE_CNT 큰 회차)에서 표본이 몰린 SQL_ID, 대기 이벤트. SRC_LINE 이 비어 있으면 공유 풀에서 내려간 문장이라 SQL_TEXT 로 원문 위치를 찾음',
    'EVENT 가 ON CPU 면 행별 연산, 논리 읽기 계통. db file 계열이면 디스크 읽기, 실행 계획 계통'],
    PRM + "\n, %s\n, %s\n, %s\n, %s\n, %s\n, %s\n, G AS (\nSELECT H.INSTANCE_NUMBER\n     , H.SESSION_ID\n     , H.SESSION_SERIAL#\n     , H.SQL_ID\n     , H.SQL_PLAN_HASH_VALUE\n"
    "     , MAX(H.EVENT) KEEP (DENSE_RANK LAST ORDER BY CNT_EV) AS TOP_EVENT\n     , SUM(CNT_EV) AS SAMPLE_CNT\n  FROM (SELECT H.*, COUNT(*) OVER (PARTITION BY H.INSTANCE_NUMBER, H.SESSION_ID, H.SESSION_SERIAL#, H.SQL_ID, H.SQL_PLAN_HASH_VALUE, H.EVENT) AS CNT_EV\n          FROM H) H\n"
    " GROUP BY H.INSTANCE_NUMBER\n        , H.SESSION_ID\n        , H.SESSION_SERIAL#\n        , H.SQL_ID\n        , H.SQL_PLAN_HASH_VALUE\n)\n"
    "SELECT RUN.FIRST_SAMPLE AS RUN_START\n     , RUN.SAMPLE_CNT AS RUN_SAMPLES\n     , G.SQL_ID\n     , G.SQL_PLAN_HASH_VALUE\n     , G.SAMPLE_CNT\n     , G.SAMPLE_CNT * 10 AS APPROX_SEC\n"
    "     , ROUND(G.SAMPLE_CNT * 100 / NULLIF(RUN.SAMPLE_CNT, 0), 1) AS PCT_OF_RUN\n     , G.TOP_EVENT\n     , LN.SRC_LINE\n     , TXT.SQL_TEXT\n"
    "  FROM (SELECT G.*, ROW_NUMBER() OVER (PARTITION BY G.INSTANCE_NUMBER, G.SESSION_ID, G.SESSION_SERIAL# ORDER BY G.SAMPLE_CNT DESC) AS RN FROM G) G\n"
    "  JOIN RUN\n    ON RUN.INSTANCE_NUMBER = G.INSTANCE_NUMBER\n   AND RUN.SESSION_ID      = G.SESSION_ID\n   AND RUN.SESSION_SERIAL# = G.SESSION_SERIAL#\n"
    "  LEFT JOIN LN\n    ON LN.SQL_ID = G.SQL_ID\n  LEFT JOIN TXT\n    ON TXT.SQL_ID = G.SQL_ID\n WHERE G.RN <= 15\n ORDER BY RUN.FIRST_SAMPLE DESC\n        , G.SAMPLE_CNT DESC"
    % (OBJ, SNAP, H, RUN, LN, TXT)))
D.append(('D3', 'SQL 별 구간 통계(AWR SQLSTAT, 표본 상위 10개 SQL)', [
    '확인 : 같은 SQL_ID 의 구간별 실행 수, 소요, 읽기, 처리 행 수. PLAN_HASH_VALUE 가 구간마다 다르면 실행 계획이 바뀐 것',
    'ELAPSED_SEC 는 AWR 구간(보통 1시간) 합계. 회차와 구간이 겹치는 행만 봄'],
    PRM + "\n, %s\n, %s\n, %s\n, %s\nSELECT Q.SQL_ID\n     , Q.PLAN_HASH_VALUE\n     , S.BEGIN_INTERVAL_TIME\n     , S.END_INTERVAL_TIME\n     , Q.INSTANCE_NUMBER\n     , Q.EXECUTIONS_DELTA\n"
    "     , ROUND(Q.ELAPSED_TIME_DELTA / 1000000, 1) AS ELAPSED_SEC\n     , ROUND(Q.CPU_TIME_DELTA / 1000000, 1) AS CPU_SEC\n     , ROUND(Q.IOWAIT_DELTA / 1000000, 1) AS IOWAIT_SEC\n"
    "     , Q.BUFFER_GETS_DELTA\n     , Q.DISK_READS_DELTA\n     , Q.ROWS_PROCESSED_DELTA\n     , Q.OPTIMIZER_COST\n  FROM DBA_HIST_SQLSTAT Q\n  JOIN DBA_HIST_SNAPSHOT S\n"
    "    ON S.DBID            = Q.DBID\n   AND S.SNAP_ID         = Q.SNAP_ID\n   AND S.INSTANCE_NUMBER = Q.INSTANCE_NUMBER\n     , SNAP\n WHERE Q.DBID = SNAP.DBID\n   AND Q.SNAP_ID >= SNAP.FROM_SNAP\n"
    "   AND Q.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)\n   AND Q.ELAPSED_TIME_DELTA > 0\n ORDER BY Q.SQL_ID\n        , S.BEGIN_INTERVAL_TIME DESC" % (OBJ, SNAP, H, TOP % 10)))
D.append(('D4', '실행 계획 줄별 표본(표본 상위 5개 SQL)', [
    '확인 : 계획 줄(ID)마다 OPERATION, 대상 객체, 예상 행 수(CARDINALITY), 표본 수. 표본이 몰린 줄이 병목 위치',
    '계획은 AWR 보관분(DBA_HIST_SQL_PLAN). 표본이 1개 이상 나온 계획 줄만 봄. 전체 계획이 필요하면 회신 뒤 SQL_ID 를 지정해 따로 봄'],
    PRM + "\n, %s\n, %s\n, %s\n, %s\n, HP AS (\nSELECT H.SQL_ID\n     , H.SQL_PLAN_HASH_VALUE\n     , H.SQL_PLAN_LINE_ID\n     , COUNT(*) AS SAMPLE_CNT\n"
    "     , MAX(H.EVENT) KEEP (DENSE_RANK LAST ORDER BY H.SAMPLE_DT) AS LAST_EVENT\n  FROM H\n WHERE H.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)\n GROUP BY H.SQL_ID\n        , H.SQL_PLAN_HASH_VALUE\n        , H.SQL_PLAN_LINE_ID\n)\n"
    "SELECT PL.SQL_ID\n     , PL.PLAN_HASH_VALUE\n     , PL.ID\n     , LPAD(' ', PL.DEPTH) || PL.OPERATION || ' ' || PL.OPTIONS AS OPERATION\n     , PL.OBJECT_NAME\n     , PL.CARDINALITY\n     , PL.COST\n"
    "     , HP.SAMPLE_CNT\n     , HP.LAST_EVENT\n     , SUBSTR(PL.ACCESS_PREDICATES, 1, 150) AS ACCESS_PRED\n     , SUBSTR(PL.FILTER_PREDICATES, 1, 150) AS FILTER_PRED\n  FROM DBA_HIST_SQL_PLAN PL\n"
    "  JOIN HP\n    ON HP.SQL_ID              = PL.SQL_ID\n   AND HP.SQL_PLAN_HASH_VALUE = PL.PLAN_HASH_VALUE\n   AND HP.SQL_PLAN_LINE_ID    = PL.ID\n     , SNAP\n"
    " WHERE PL.DBID = SNAP.DBID\n   AND PL.SQL_ID IN (SELECT TOP.SQL_ID FROM TOP)\n"
    " ORDER BY PL.SQL_ID\n        , PL.PLAN_HASH_VALUE\n        , PL.ID" % (OBJ, SNAP, H, TOP % 5)))
D.append(('D5', '사용 테이블 통계(행 수, 통계 일자, 인덱스 수)', [
    '확인 : 원천 테이블 행 수(NUM_ROWS), 통계 일자(LAST_ANALYZED), 임시 테이블 여부(TEMPORARY). 사내 행 수와 대조',
    '동의어로 부르는 테이블은 동의어가 가리키는 테이블로 바꿔 봄'],
    "WITH DEP AS (\nSELECT D.REFERENCED_OWNER AS OWNER\n     , D.REFERENCED_NAME  AS NAME\n     , D.REFERENCED_TYPE  AS TYPE\n  FROM ALL_DEPENDENCIES D\n"
    " WHERE D.OWNER = '%s'\n   AND D.NAME  = '%s'\n   AND D.TYPE  = 'PROCEDURE'\n   AND D.REFERENCED_TYPE IN ('TABLE', 'VIEW', 'SYNONYM')\n)\n"
    ", TAB AS (\nSELECT DEP.TYPE AS REF_TYPE\n     , DEP.NAME AS REF_NAME\n     , NVL(S.TABLE_OWNER, DEP.OWNER) AS T_OWNER\n     , NVL(S.TABLE_NAME, DEP.NAME) AS T_NAME\n  FROM DEP\n"
    "  LEFT JOIN ALL_SYNONYMS S\n    ON DEP.TYPE         = 'SYNONYM'\n   AND S.OWNER         = DEP.OWNER\n   AND S.SYNONYM_NAME  = DEP.NAME\n)\n"
    "SELECT TAB.REF_TYPE\n     , TAB.REF_NAME\n     , TAB.T_OWNER\n     , TAB.T_NAME\n     , T.NUM_ROWS\n     , T.BLOCKS\n     , T.LAST_ANALYZED\n     , T.TEMPORARY\n     , T.PARTITIONED\n"
    "     , (SELECT COUNT(*) FROM ALL_INDEXES I WHERE I.TABLE_OWNER = TAB.T_OWNER AND I.TABLE_NAME = TAB.T_NAME) AS INDEX_CNT\n  FROM TAB\n"
    "  LEFT JOIN ALL_TABLES T\n    ON T.OWNER      = TAB.T_OWNER\n   AND T.TABLE_NAME = TAB.T_NAME\n ORDER BY T.NUM_ROWS DESC NULLS LAST\n        , TAB.REF_NAME" % (O, NAME)))

_orig = P.write_out
def write_out(dirp, base, head, parts, stmts, meta):
    base2 = base.replace('BATCH_속도점검_', 'BATCH_상세점검_')
    head = head.replace(base, base2).replace('-- BATCHJOB 속도 점검 쿼리', '-- BATCHJOB 상세 점검 쿼리(1개 대상)')
    head += '\n'.join(['-- 상세 블록 [D1] ~ [D5] = AWR(DBA_HIST) 기록으로 지난 회차의 SQL 별 소요, 실행 계획 줄, 사용 테이블 통계를 봄. DBA_HIST 조회 권한, Diagnostics Pack 필요',
                       '-- 사내 원문 기준 단계 주석 0개, 로그는 START, END 만 남김. 단계별 소요는 [D2] SQL 별 표본으로 봄', P.LINE, '', ''])
    fix = lambda s: s.replace('WITH PRM AS (SELECT 3 AS P_DAYS FROM DUAL)', 'WITH PRM AS (SELECT %d AS P_DAYS FROM DUAL)' % DAYS)
    parts = [fix(p).replace(base, base2) for p in parts] + [P.block(k, t, n, s) for k, t, n, s in D]
    stmts = [dict(x, sql=fix(x['sql'])) for x in stmts] + [dict(key=k, sql=s, plsql=False) for k, t, n, s in D]
    return _orig(dirp, base2, head, parts, stmts, meta)
P.write_out = write_out

if __name__ == '__main__':
    sys.exit(P.gen_batch('SCP'))
