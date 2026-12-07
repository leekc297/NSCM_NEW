"""사내 40 회차 재현 측정(PR_SCP_XLS_PSI_GLOBAL_SMALL). 환경 PT, SQ = 계획 종류, 순번(기본 MA 1). DS0=1 이면 세션 동적 표본 0. 실행 뒤 ROLLBACK(본 프로시저, 하위 프로시저 COMMIT 없음, 로그만 자율 트랜잭션).
사용: python 02_measure.py <라벨> [프로시저명]
- 결과 SCP_XLS_PSI_GLOBAL(81) 전 행을 정렬해 <라벨>_rows.tsv 로 저장(ROLLBACK 전)
- 세션 ASH 를 SQL_ID, 계획 줄별로 집계
"""
import sys, os, time, datetime, hashlib
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P

D = os.path.dirname(os.path.abspath(__file__))
LABEL = sys.argv[1]
PROC = sys.argv[2] if len(sys.argv) > 2 else 'PR_SCP_XLS_PSI_GLOBAL_SMALL'
PT, SQ = os.environ.get('PT', 'MA'), os.environ.get('SQ', '1')
ARGS = dict(cyc='WEEKLY', st='20261116', pid='1470', mid='1', seq=SQ, pt=PT, mst='40::WEEKLY', div='40', eng='1470::%s::%s' % (PT, SQ))
log = open(os.path.join(D, '06_measure_%s.log' % LABEL), 'w', encoding='utf-8')


def w(s):
    line = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s)
    print(line, flush=True)
    log.write(line + '\n'); log.flush()


t, c = P.connect()
t.call_timeout = 1700 * 1000   # 30분 실행 기준 안(연결에 설정해야 적용됨)
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
if os.environ.get('DS0') == '1':
    c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")   # 클라우드 계획 조건 재현
c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE('PERF1204_' || :l, 'XLS_SMALL'); DBMS_SESSION.SET_IDENTIFIER('PERF1204_' || :l); END;", l=LABEL)
c.execute("SELECT SYS_CONTEXT('USERENV','SID'), (SELECT SERIAL# FROM V$SESSION WHERE SID = SYS_CONTEXT('USERENV','SID')) FROM DUAL")
sid, ser = c.fetchone()
c.execute("SELECT NAME, VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC# = M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical reads','CPU used by this session')")
st0 = dict(c.fetchall())
w('proc=%s sid=%s serial=%s ds0=%s args=%s' % (PROC, sid, ser, os.environ.get('DS0', '0'), ARGS))
t0 = time.time(); d0 = datetime.datetime.now()
ret = c.var(int)
err = None
try:
    c.execute("""BEGIN %s(P_PLAN_CYCLE => :cyc, P_PLAN_START_YYYYMMDD => :st, P_PLAN_ID => :pid, P_MODELING_ID => :mid,
                 P_SEQ => :seq, P_PLAN_TYPE => :pt, P_MASTER_ID => :mst, P_DIVISION_ID => :div, P_ENGINE_PLAN_ID => :eng,
                 O_RETURN => :r); END;""" % PROC, r=ret, **ARGS)
except Exception as e:
    err = e
el = time.time() - t0; d1 = datetime.datetime.now()
w('elapsed_sec=%.1f return=%s err=%s' % (el, ret.getvalue(), err))
c.execute("SELECT NAME, VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC# = M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical reads','CPU used by this session')")
st1 = dict(c.fetchall())
for k in st1:
    w('stat %s = %s' % (k, st1[k] - st0.get(k, 0)))
if err is None:
    c.execute("SELECT * FROM SCP_XLS_PSI_GLOBAL_SMALL WHERE DIVISION_ID = '40' ORDER BY 1,2,3,4,5,6,7,8,9,10")
    cols = [x[0] for x in c.description]
    skip = {i for i, n in enumerate(cols) if n in ('CREATION_DATE', 'LAST_UPDATE_DATE', 'CREATED_BY', 'LAST_UPDATED_BY')}
    rows = ['\t'.join('' if v is None else str(v) for i, v in enumerate(r) if i not in skip) for r in c.fetchall()]
    rows.sort()
    open(os.path.join(D, '%s_rows.tsv' % LABEL), 'w', encoding='utf-8').write('\n'.join(rows))
    w('result rows=%d md5=%s' % (len(rows), hashlib.md5('\n'.join(rows).encode()).hexdigest()))
t.rollback()
w('rollback done')
c.execute("""SELECT H.SQL_ID, H.SQL_PLAN_HASH_VALUE, COUNT(*) CNT,
                    MAX(S.PROGRAM_ID) PID, MAX(S.PROGRAM_LINE#) LN
               FROM V$ACTIVE_SESSION_HISTORY H
               LEFT JOIN (SELECT SQL_ID, MAX(PROGRAM_ID) PROGRAM_ID, MAX(PROGRAM_LINE#) PROGRAM_LINE# FROM V$SQL GROUP BY SQL_ID) S ON S.SQL_ID = H.SQL_ID
              WHERE H.SESSION_ID = :s AND H.SESSION_SERIAL# = :r AND H.SAMPLE_TIME BETWEEN :a AND :b
              GROUP BY H.SQL_ID, H.SQL_PLAN_HASH_VALUE ORDER BY CNT DESC FETCH FIRST 15 ROWS ONLY""", s=sid, r=ser, a=d0, b=d1)
for r in c.fetchall():
    oname = ''
    if r[3]:
        c2 = t.cursor(); c2.execute("SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OBJECT_ID = :o", o=r[3]); x = c2.fetchone(); oname = x[0] if x else ''
    w('ash sql=%s plan=%s samples=%s obj=%s line=%s' % (r[0], r[1], r[2], oname, r[4]))
c.execute("""SELECT SQL_ID, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION || ' ' || SQL_PLAN_OPTIONS, COUNT(*) CNT
               FROM V$ACTIVE_SESSION_HISTORY
              WHERE SESSION_ID = :s AND SESSION_SERIAL# = :r AND SAMPLE_TIME BETWEEN :a AND :b
              GROUP BY SQL_ID, SQL_PLAN_LINE_ID, SQL_PLAN_OPERATION || ' ' || SQL_PLAN_OPTIONS ORDER BY CNT DESC FETCH FIRST 15 ROWS ONLY""", s=sid, r=ser, a=d0, b=d1)
for r in c.fetchall():
    w('ashline sql=%s id=%s op=%s samples=%s' % r)
c.execute("""SELECT SQL_ID, PLAN_HASH_VALUE, EXECUTIONS, ROUND(ELAPSED_TIME/1e6,2), BUFFER_GETS, DISK_READS, ROWS_PROCESSED, PROGRAM_LINE#
               FROM V$SQL WHERE PROGRAM_ID IN (SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME IN (:p, :p || '_S') AND OBJECT_TYPE='PROCEDURE')
                AND ELAPSED_TIME > 2e6
              ORDER BY ELAPSED_TIME DESC FETCH FIRST 15 ROWS ONLY""", p=PROC)
for r in c.fetchall():
    w('vsql %s' % (r,))
w('end')
