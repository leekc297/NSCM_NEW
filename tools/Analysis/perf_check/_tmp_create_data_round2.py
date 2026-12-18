# -*- coding: utf-8 -*-
"""2026-12-17 PR_SCP_ANL_CREATE_DATA 2차 점검 쿼리(61분 회차 고정)
  1차 회신(11:07) : C2~C7 이 기본값으로 12-03 17:08 회차(81 MA 96.5분)를 골라 61분 회차(12-16 20:20:15, 40 FN)를 못 봄
  사용 : python _tmp_create_data_round2.py [--test]   --test = 사내 ZIOUI1 시험 값(11-12 회차, RTF 12-09 회차)으로 실행만 함"""
import sys, os, io, json, time, importlib.util, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
D = os.path.join(ROOT, 'Doc', 'PERF_점검', 'BATCH', 'SCP')
spec = importlib.util.spec_from_file_location('c1', os.path.join(HERE, '_tmp_add_create_data_blocks.py'))
c1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(c1)
LINE, TGT, CHILD_IN = c1.LINE, c1.TGT, c1.CHILD_IN
RUN_START = '2026-12-16 20:20:15'   # 1차 회신 C1 : END 2026-12-16 21:21:15, [40::WEEKLY][1474::FN::1][61:00]
FIX = "'%s'" % RUN_START
B1 = {k: (t, n, s) for k, t, n, s in c1.BLOCKS}


def fixed(sql):
    return sql.replace('CAST(NULL AS VARCHAR2(19)) AS P_RUN_START FROM DUAL)   /* 회차 고르기. NULL 을 [C1] 의 START_DATE 로 바꾸면(예 \'2026-12-16 10:16:31\') 그 회차, NULL 이면 기간 안 끝난 회차 중 가장 오래 걸린 회차 */',
                       '%s AS P_RUN_START FROM DUAL)   /* 회차 시작 시각. 61분 회차(1차 회신 C1). 다른 회차는 이 값만 바꿈 */' % FIX)


# R2 : C3 에서 같은 시간대 다른 배치 줄(1차 회신 980줄 중 다수)을 뺀 판
C3_TREE = fixed(B1['C3'][2]).replace(
    "  FROM W\n ORDER BY W.EVENT_DATE",
    "  FROM W\n WHERE W.PROGRAM_NAME = '%s'\n    OR W.PROGRAM_NAME IN (%s)\n    OR W.PROGRAM_NAME LIKE 'PR_SCP_XLS%%'\n ORDER BY W.EVENT_DATE" % (TGT, CHILD_IN.replace('\n       ', ' ')))
assert C3_TREE != fixed(B1['C3'][2])
# GAP_SEC 은 W 안에서 전체 줄 기준으로 계산돼 있어 다른 배치 줄 간격이 섞임 → 트리 줄끼리 간격으로 다시 계산
C3_TREE = C3_TREE.replace(
    ", W AS (\nSELECT L.PROGRAM_NAME",
    ", W AS (\nSELECT L.PROGRAM_NAME").replace(
    "  FROM SCM_SYS_LOG_BATCH L\n     , RUN\n WHERE L.EVENT_DATE BETWEEN RUN.RUN_START AND RUN.RUN_END\n)",
    "  FROM SCM_SYS_LOG_BATCH L\n     , RUN\n WHERE L.EVENT_DATE BETWEEN RUN.RUN_START AND RUN.RUN_END\n   AND (L.PROGRAM_NAME = '%s' OR L.PROGRAM_NAME IN (%s) OR L.PROGRAM_NAME LIKE 'PR_SCP_XLS%%')\n)" % (TGT, CHILD_IN.replace('\n       ', ' ')), 1)

C8 = """WITH PRM AS (SELECT 14 AS P_DAYS, '40::' AS P_DIV FROM DUAL)   /* P_DIV = 사업부(END 메시지 앞부분). NULL 이면 전 사업부 */
, LG AS (
SELECT L.EVENT_DATE
     , L.LOG_TYPE
     , LEAD(L.EVENT_DATE)  OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DATE
     , LEAD(L.LOG_TYPE)    OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_TYPE
     , LEAD(L.DESCRIPTION) OVER (ORDER BY L.EVENT_DATE, DECODE(L.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)) AS NEXT_DESC
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.PROGRAM_NAME = '%(t)s'
   AND L.LOG_TYPE IN ('START', 'END', 'ERROR')
   AND L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
)
, RUNS AS (
SELECT /*+ MATERIALIZE */ LG.EVENT_DATE AS RUN_START
     , LG.NEXT_DATE AS RUN_END
     , SUBSTR(LG.NEXT_DESC, 1, 60) AS END_DESC
  FROM LG
     , PRM
 WHERE LG.LOG_TYPE = 'START'
   AND LG.NEXT_TYPE IN ('END', 'ERROR')
   AND (PRM.P_DIV IS NULL OR LG.NEXT_DESC LIKE '[' || PRM.P_DIV || '%%')
)
, L2 AS (
SELECT /*+ MATERIALIZE */ L.PROGRAM_NAME
     , L.LOG_TYPE
     , L.EVENT_DATE
  FROM SCM_SYS_LOG_BATCH L
     , PRM
 WHERE L.EVENT_DATE >= TRUNC(SYSDATE) - PRM.P_DAYS
   AND (L.PROGRAM_NAME IN (%(c)s) OR L.PROGRAM_NAME LIKE 'PR_SCP_XLS%%')
)
, W AS (
SELECT R.RUN_START
     , L2.PROGRAM_NAME
     , L2.LOG_TYPE
     , L2.EVENT_DATE
     , NVL(SUM(CASE WHEN L2.LOG_TYPE IN ('END', 'ERROR') THEN 1 ELSE 0 END)
               OVER (PARTITION BY R.RUN_START, L2.PROGRAM_NAME ORDER BY L2.EVENT_DATE, DECODE(L2.LOG_TYPE, 'START', 1, 'TXN', 2, 'ERROR', 3, 'END', 4)
                     ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS SEG
  FROM L2
  JOIN RUNS R
    ON L2.EVENT_DATE BETWEEN R.RUN_START AND R.RUN_END
)
, CALLS AS (
SELECT W.RUN_START
     , W.PROGRAM_NAME
     , W.SEG
     , MIN(W.EVENT_DATE) AS CALL_START
     , MAX(CASE WHEN W.LOG_TYPE IN ('END', 'ERROR') THEN W.EVENT_DATE END) AS CALL_END
  FROM W
 GROUP BY W.RUN_START
        , W.PROGRAM_NAME
        , W.SEG
)
SELECT TO_CHAR(R.RUN_START, 'YYYY-MM-DD HH24:MI:SS') AS RUN_START
     , R.END_DESC
     , ROUND((R.RUN_END - R.RUN_START) * 86400) AS RUN_SEC
     , CASE WHEN C.PROGRAM_NAME LIKE 'PR_SCP_XLS%%' AND C.PROGRAM_NAME <> 'PR_SCP_XLS_CREATE_DATA' THEN '2.XLS_CREATE_DATA 하위' ELSE '1.하위' END AS GRP
     , C.PROGRAM_NAME
     , ROUND(SUM(C.CALL_END - C.CALL_START) * 86400) AS CALL_SEC_SUM
     , ROUND(SUM(C.CALL_END - C.CALL_START) / NULLIF(R.RUN_END - R.RUN_START, 0) * 100, 1) AS PCT_OF_RUN
     , SUM(CASE WHEN C.CALL_END IS NOT NULL THEN 1 ELSE 0 END) AS CALL_CNT
     , SUM(CASE WHEN C.CALL_END IS NULL THEN 1 ELSE 0 END) AS OPEN_CNT
  FROM CALLS C
  JOIN RUNS R
    ON R.RUN_START = C.RUN_START
 GROUP BY R.RUN_START
        , R.RUN_END
        , R.END_DESC
        , C.PROGRAM_NAME
 ORDER BY R.RUN_START DESC
        , CALL_SEC_SUM DESC NULLS LAST""" % {'t': TGT, 'c': CHILD_IN.replace('\n       ', ' ')}

BLOCKS = [
 ('R1', '[R1] 61분 회차 프로그램별 소요(하위 프로시저 구간)', B1['C2'][1], fixed(B1['C2'][2])),
 ('R2', '[R2] 61분 회차 로그 줄 흐름(CREATE_DATA, 하위 프로시저 줄만)',
  ['확인 : GAP_SEC 가 큰 줄 다음 구간에서 시간이 쓰임. 같은 시간대 다른 배치 줄은 뺌(1차 회신 980줄 중 대부분)',
   'GAP_SEC = 이 묶음 안 다음 줄까지 초'], C3_TREE),
 ('R3', '[R3] 61분 회차 세션(AWR ASH)', B1['C4'][1], fixed(B1['C4'][2])),
 ('R4', '[R4] 61분 회차 SQL 별 소요와 대기(AWR ASH)', B1['C5'][1], fixed(B1['C5'][2])),
 ('R5', '[R5] 61분 회차 SQL 별 소요와 대기(V$ ASH)', B1['C6'][1], fixed(B1['C6'][2])),
 ('R6', '[R6] 61분 회차 시간대 SQL 실행 통계(AWR SQLSTAT)', B1['C7'][1], fixed(B1['C7'][2])),
 ('R7', '[R7] 사업부 40 회차별 하위 프로시저 소요 비교(14일)',
  ['확인 : 회차마다 CALL_SEC_SUM 큰 하위 프로시저가 같은지. 같은 프로시저가 회차마다 위에 있으면 그 프로시저를 줄임',
   'P_DIV 를 81:: 82:: EE:: 로 바꾸면 그 사업부. NULL 이면 전 사업부(행 수 늘어남)'], C8),
]
for k, t, n, s in BLOCKS:
    assert ('2026-12-16 20:20:15' in s) or k == 'R7', k


def hdr(title, notes):
    return '\n'.join([LINE, '-- ' + title] + ['-- ' + x for x in notes] + [LINE])


def write(base):
    head = [LINE,
            '-- BATCHJOB 속도 2차 점검 쿼리 · Oracle(클라우드) · 조회만 수행',
            '-- 대상 : PR_SCP_ANL_CREATE_DATA 61분 회차(2026-12-16 20:20:15 ~ 21:21:15, [40::WEEKLY][1474::FN::1][61:00])',
            '-- 1차 회신(2026-12-17 11:07) 에서 C2 ~ C7 이 12-03 17:08 회차(81 MA 96.5분)를 골라 이번에 회차를 고정함',
            '-- 실행 : DBeaver 에서 쿼리 하나씩(Ctrl+Enter). 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
            '-- [R3] [R4] [R6] 은 DBA_HIST 권한 + Diagnostics Pack, [R5] 는 V$ 권한 필요. ORA-00942 면 DBA 에 실행 요청',
            '-- SCM_SYS_LOG_BATCH 는 인덱스가 없음. [R1] [R2] [R7] 은 전체 읽기(1차 회신 C3 1.96초)',
            LINE, '',
            hdr('[L0] 현재 스키마 고정(파일 첫 쿼리)', ['새 접속 창을 열면 그 창에서도 다시 실행']),
            'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;', '']
    sql = '\n'.join(head)
    for k, t, n, s in BLOCKS:
        sql += '\n' + hdr(t, n) + '\n' + s + ';\n'
    spool = 'C:\\TRANFILE\\RECEIVE\\BATCH_PR_SCP_ANL_CREATE_DATA_R2_%s_RESULT.log' % base[-13:]
    bat = '\n'.join([LINE, '-- %s 일괄 실행' % base,
                     '-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정',
                     '-- 결과 : %s 파일 1개를 회신' % spool, '-- 블록이 오류여도 다음 블록 진행', LINE,
                     'SET DEFINE OFF', 'SET ECHO OFF', 'SET FEEDBACK ON', 'SET TIMING ON', 'SET LINESIZE 32767',
                     'SET PAGESIZE 50000', 'SET LONG 100000', 'SET LONGCHUNKSIZE 32767', 'SET TAB OFF', 'SET TRIMSPOOL ON',
                     'SET SQLBLANKLINES ON', 'SET AUTOCOMMIT OFF', 'SET EXITCOMMIT OFF', "SET COLSEP ' |~| '",
                     'WHENEVER SQLERROR CONTINUE', 'SPOOL %s APPEND' % spool,
                     'PROMPT', 'PROMPT ===== START %s' % base,
                     "SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM DUAL;",
                     'PROMPT', 'PROMPT ===== [L0] 현재 스키마 고정', 'WHENEVER SQLERROR EXIT FAILURE ROLLBACK',
                     'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;', 'WHENEVER SQLERROR CONTINUE',
                     'PROMPT', 'PROMPT ===== END [L0]', ''])
    for k, t, n, s in BLOCKS:
        bat += 'PROMPT\nPROMPT ===== %s\n%s\n%s;\nPROMPT\nPROMPT ===== END [%s]\n\n' % (t, hdr(t, n), s, k)
    bat += "SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;\nPROMPT\nPROMPT ===== END %s\nSPOOL OFF\n" % base
    io.open(os.path.join(D, base + '.sql'), 'w', encoding='utf-8', newline='\n').write(sql)
    io.open(os.path.join(D, base + '_일괄.sql'), 'w', encoding='utf-8', newline='\n').write(bat)
    print('[OUT]', base + '.sql', base + '_일괄.sql')


def test():
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn')); import dbconn
    t = dbconn.connect('tobe'); c = t.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
    out = []
    for k, tt, n, s in BLOCKS:
        runs = [('원문 그대로', s)]
        if k in ('R1', 'R2'):
            runs.append(('11-12 14:49:40 회차', s.replace(FIX, "'2026-11-12 14:49:40'").replace('14 AS P_DAYS', '40 AS P_DAYS')))
        elif k == 'R7':
            runs.append(('40일, 81::', s.replace('14 AS P_DAYS', '40 AS P_DAYS').replace("'40::' AS P_DIV", "'81::' AS P_DIV")))
        else:
            runs.append(('RTF 12-09 16:50:22', s.replace("'%s'" % TGT, "'PR_SCP_ANL_RTF_SIMULATION_FIXED'").replace(FIX, "'2026-12-09 16:50:22'")))
        for tag, q in runs:
            t0 = time.time()
            try:
                c.execute(q); rows = c.fetchall(); cols = [d[0] for d in c.description]
                line = '[%s][%s] %.1f초 %d행' % (k, tag, time.time() - t0, len(rows))
                if rows: line += ' · 첫 행 ' + str(dict(zip(cols, [str(x)[:40] for x in rows[0]])))[:400]
            except Exception as e:
                line = '[%s][%s] 오류 %s' % (k, tag, str(e).split('\n')[0][:200])
            print(line, flush=True); out.append(line)
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if '--test' in sys.argv:
        r = test()
        sys.exit(1 if any('오류' in x for x in r) else 0)
    write('BATCH_속도점검2_PR_SCP_ANL_CREATE_DATA_' + datetime.datetime.now().strftime('%Y%m%d_%H%M'))
