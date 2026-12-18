# -*- coding: utf-8 -*-
"""2026-12-17 PR_SCP_ANL_CREATE_DATA 3차 점검 쿼리(61분 회차 상위 SQL 의 클라우드 실행 계획, 통계, 건수)
  2차 회신(11:15) : 61분 회차 상위 SQL
    2dgxh7psdt9rb + 88ghm273ys8fr (GT_XPGS_LINELOAD INSERT, plan 3088545184) V$ ASH 568 + 559초
    curmmdnb1ryvn (SCP_XLS_PSI_GLOBAL_SMALL_PACK CHILD_ITEM_ID MERGE, plan 1894325347) 461초, SQLSTAT 231.9초/회
    ggj0cwckh4byj (SCP_ANL_TACT_TIME DELETE) 332초, aa98h358pq0vg (TACT_TIME INSERT) 196초, b4rmhypwckb2p (TACT_TIME MERGE) 109초
  사내 ZIOUI1 같은 문장(40/20261116/FN/2) : LINELOAD 25.3초(plan 351871107), PACK MERGE 3.0초(plan 2670741372)
  사용 : python _tmp_create_data_round3.py [--test]"""
import sys, os, io, time, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
D = os.path.join(ROOT, 'Doc', 'PERF_점검', 'BATCH', 'SCP')
LINE = '-- ' + '-' * 110
RS, RE = '2026-12-16 20:20:15', '2026-12-16 21:21:15'
SQLS = ['2dgxh7psdt9rb', '88ghm273ys8fr', 'curmmdnb1ryvn', 'ggj0cwckh4byj', 'aa98h358pq0vg', 'b4rmhypwckb2p']
SQL_IN = ', '.join("'%s'" % s for s in SQLS)
TABS = ['SCP_ANL_PRODUCTION_PLAN', 'SCP_ANL_TACT_TIME', 'SCM_SYS_CALENDAR_M', 'SCM_WORK_CALENDAR_M',
        'GT_XPGS_LINE_WORKINGTIME_BY_LOSS', 'GT_XPGS_LINELOAD', 'SCP_XLS_PSI_GLOBAL_SMALL_PACK',
        'SCM_ITEM_M', 'SCM_MST_DIVISION', 'SCM_MST_ITEM_CLASS_M', 'SCM_MST_MODEL_BOM']   # 뒤 4개 = SCM_MST_MODEL_FINAL_ITEM_BOM_V 기초 테이블(사내 의존 관계)
TAB_IN = ', '.join("'%s'" % s for s in TABS)

P1 = """SELECT P.SQL_ID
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
 WHERE P.SQL_ID IN (%s)
   AND P.DBID = (SELECT MAX(S.DBID) KEEP (DENSE_RANK LAST ORDER BY S.END_INTERVAL_TIME) FROM DBA_HIST_SNAPSHOT S)
 ORDER BY P.SQL_ID, P.PLAN_HASH_VALUE, P.ID""" % SQL_IN

P1B = """SELECT P.INST_ID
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
 WHERE P.SQL_ID IN (%s)
 ORDER BY P.SQL_ID, P.INST_ID, P.CHILD_NUMBER, P.ID""" % SQL_IN

P2 = """SELECT A.SQL_ID
     , A.SQL_PLAN_HASH_VALUE                                         AS PLAN_HASH
     , A.SQL_PLAN_LINE_ID                                            AS PLAN_LINE
     , A.SQL_PLAN_OPERATION || ' ' || A.SQL_PLAN_OPTIONS             AS OPERATION
     , O.OBJECT_NAME                                                 AS CUR_OBJECT
     , NVL(A.EVENT, 'ON CPU')                                        AS EVENT
     , COUNT(*)                                                      AS SAMPLE_SEC
     , ROUND(RATIO_TO_REPORT(COUNT(*)) OVER (PARTITION BY A.SQL_ID) * 100, 1) AS PCT_IN_SQL
  FROM GV$ACTIVE_SESSION_HISTORY A
     , DBA_OBJECTS O
 WHERE A.SQL_ID IN (%s)
   AND A.SAMPLE_TIME BETWEEN TIMESTAMP '%s' AND TIMESTAMP '%s'
   AND O.OBJECT_ID(+) = A.CURRENT_OBJ#
 GROUP BY A.SQL_ID, A.SQL_PLAN_HASH_VALUE, A.SQL_PLAN_LINE_ID, A.SQL_PLAN_OPERATION, A.SQL_PLAN_OPTIONS, O.OBJECT_NAME, NVL(A.EVENT, 'ON CPU')
HAVING COUNT(*) >= 3
 ORDER BY A.SQL_ID, SAMPLE_SEC DESC""" % (SQL_IN, RS, RE)

P2B = P2.replace('GV$ACTIVE_SESSION_HISTORY', 'DBA_HIST_ACTIVE_SESS_HISTORY').replace(
    'COUNT(*)                                                      AS SAMPLE_SEC',
    'COUNT(*) * 10                                                 AS SAMPLE_SEC').replace('HAVING COUNT(*) >= 3', 'HAVING COUNT(*) >= 1')

P3 = """SELECT T.OWNER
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
   AND T.TABLE_NAME IN (%s)
 ORDER BY T.TABLE_NAME, T.OWNER""" % TAB_IN

P4 = """SELECT I.TABLE_OWNER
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
 WHERE I.TABLE_NAME IN (%s)
 ORDER BY I.TABLE_NAME, I.INDEX_NAME""" % TAB_IN

P5 = """SELECT 'A.SCP_ANL_PRODUCTION_PLAN 40/20261214/FN/1 PROD_PLAN_AMEND' AS ITEM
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
 WHERE DIVISION_ID = '40' AND YYYYMMDD >= '20261201'"""

P6 = """SELECT S.INST_ID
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
 WHERE S.SQL_ID IN (%s)
 ORDER BY S.SQL_ID, S.INST_ID, S.CHILD_NUMBER""" % SQL_IN

P7 = """SELECT P.NAME
     , P.VALUE
     , P.ISDEFAULT
  FROM V$PARAMETER P
 WHERE P.NAME IN ('optimizer_features_enable', 'optimizer_mode', 'optimizer_adaptive_plans', 'optimizer_adaptive_statistics',
                  'optimizer_dynamic_sampling', 'optimizer_index_cost_adj', 'cursor_sharing', 'optimizer_use_sql_plan_baselines',
                  'parallel_degree_policy', 'statistics_level', 'compatible')
 ORDER BY P.NAME"""

BLOCKS = [
    ('P1', '[P1] 상위 SQL 6개 실행 계획(AWR DBA_HIST_SQL_PLAN)',
     ['2dgxh7psdt9rb, 88ghm273ys8fr = 라인 부하 입력(PR_SCP_XLS_PSI_GLOBAL_SMALL 5695줄, _S 161줄)',
      'curmmdnb1ryvn = PACK CHILD_ITEM_ID MERGE(PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S 2018줄)',
      'ggj0cwckh4byj, aa98h358pq0vg, b4rmhypwckb2p = PR_SCP_ANL_TACT_TIME 172줄 DELETE, INSERT, 771줄 MERGE',
      'AWR 에 저장되지 않은 SQL 은 행 없음. [P1B] 에서 공유 영역 계획 확인'], P1),
    ('P1B', '[P1B] 상위 SQL 6개 실행 계획(공유 영역 GV$SQL_PLAN)', ['공유 영역에서 밀려난 SQL 은 행 없음'], P1B),
    ('P2', '[P2] 61분 회차 상위 SQL 계획 줄별 소요(V$ ASH, 1초 표본)',
     ['어느 계획 줄(PLAN_LINE)에서 시간을 썼는지 [P1] 의 ID 와 맞춰 봄', '3초 미만 줄은 뺌'], P2),
    ('P2B', '[P2B] 61분 회차 상위 SQL 계획 줄별 소요(AWR ASH, 10초 표본)', ['[P2] 가 0행일 때 봄. 2차 회신 R3, R4 는 표본이 2배로 잡혀 시간보다 비율로 봄'], P2B),
    ('P3', '[P3] 관련 테이블 통계', ['사내 ZIOUI1 값 : SCP_ANL_PRODUCTION_PLAN 122,407,445행(11-24), SCP_ANL_TACT_TIME 8,653,857행(12-15), SCM_SYS_CALENDAR_M 15,340행, SCP_XLS_PSI_GLOBAL_SMALL_PACK 1,449,111행(12-15), FP_MGR.SCM_WORK_CALENDAR_M 1,105,096행',
                                    'SCM_MST_MODEL_FINAL_ITEM_BOM_V 기초 테이블 SCM_ITEM_M, SCM_MST_DIVISION, SCM_MST_ITEM_CLASS_M, SCM_MST_MODEL_BOM 포함(사내 의존 관계 기준)'], P3),
    ('P4', '[P4] 관련 테이블 인덱스', ['사내와 인덱스 구성 비교용'], P4),
    ('P5', '[P5] 61분 회차 문장이 읽는 건수',
     ['사내 ZIOUI1 값(40/20261116/FN/2) : 생산계획 148,740행, XC031 0행, TACT_TIME 40 20261201 이후 3,718,503행',
      'SCM_WORK_CALENDAR_M 두 줄은 인덱스 앞 열을 건너뛰어 읽음(사내 13.3초)'], P5),
    ('P6', '[P6] 상위 SQL 공유 영역 실행 정보(프로파일, 기준 계획, 적응 계획)', ['공유 영역에서 밀려난 SQL 은 행 없음'], P6),
    ('P7', '[P7] 옵티마이저 설정', ['사내 ZIOUI1 값 : optimizer_features_enable 23.1.0, optimizer_adaptive_plans TRUE, optimizer_adaptive_statistics FALSE, optimizer_dynamic_sampling 2'], P7),
]


def hdr(title, notes):
    return '\n'.join([LINE, '-- ' + title] + ['-- ' + x for x in notes] + [LINE])


def write(base):
    head = [LINE,
            '-- BATCHJOB 속도 3차 점검 쿼리 · Oracle(클라우드) · 조회만 수행',
            '-- 대상 : PR_SCP_ANL_CREATE_DATA 61분 회차(%s ~ %s, [40::WEEKLY][1474::FN::1][61:00]) 상위 SQL' % (RS, RE),
            '-- 2차 회신(2026-12-17 11:15) 상위 SQL 2개가 사내에서 같은 문장 25.3초, 3.0초 → 클라우드 실행 계획과 건수 확인',
            '-- 실행 : DBeaver 에서 쿼리 하나씩(Ctrl+Enter). 한 번에 실행은 %s_일괄.sql(SQL*Plus, SQL Developer F5)' % base,
            '-- [P1] [P2B] 는 DBA_HIST 권한 + Diagnostics Pack, [P1B] [P2] [P6] [P7] 은 V$ 권한 필요. ORA-00942 면 DBA 에 실행 요청',
            LINE, '',
            hdr('[L0] 현재 스키마 고정(파일 첫 쿼리)', ['새 접속 창을 열면 그 창에서도 다시 실행']),
            'ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;', '']
    sql = '\n'.join(head)
    for k, t, n, s in BLOCKS:
        sql += '\n' + hdr(t, n) + '\n' + s + ';\n'
    spool = 'C:\\TRANFILE\\RECEIVE\\BATCH_PR_SCP_ANL_CREATE_DATA_R3_%s_RESULT.log' % base[-13:]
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
    """사내 ZIOUI1 : 원문 그대로 + 사내 시험 값(사내 SQL_ID 8fu1antts5c12 = 11:19 사내 LINELOAD 측정 커서, 기간 오늘)"""
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn')); import dbconn
    t = dbconn.connect('tobe'); c = t.cursor(); c.callTimeout = 300000
    c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
    today = datetime.date.today().strftime('%Y-%m-%d')
    out = []
    for k, tt, n, s in BLOCKS:
        runs = [('원문 그대로', s)]
        if k in ('P1', 'P1B', 'P6'):
            runs.append(('사내 SQL 8fu1antts5c12', s.replace(SQL_IN, "'8fu1antts5c12'")))
        if k in ('P2', 'P2B'):
            runs.append(('사내 오늘', s.replace(SQL_IN, "'8fu1antts5c12'").replace(RS, today + ' 00:00:00').replace(RE, today + ' 23:59:59')))
        for tag, q in runs:
            t0 = time.time()
            try:
                c.execute(q); rows = c.fetchall(); cols = [d[0] for d in c.description]
                line = '[%s][%s] %.1f초 %d행' % (k, tag, time.time() - t0, len(rows))
                if rows: line += ' · 첫 행 ' + str(dict(zip(cols, [str(x)[:40] for x in rows[0]])))[:300]
            except Exception as e:
                line = '[%s][%s] 오류 %s' % (k, tag, str(e).split('\n')[0][:200])
            print(line, flush=True); out.append(line)
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if '--test' in sys.argv:
        r = test()
        sys.exit(1 if any('오류' in x for x in r) else 0)
    write('BATCH_속도점검3_PR_SCP_ANL_CREATE_DATA_' + datetime.datetime.now().strftime('%Y%m%d_%H%M'))
