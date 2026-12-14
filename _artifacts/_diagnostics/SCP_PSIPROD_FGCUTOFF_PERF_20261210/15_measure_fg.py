"""FG_CUTOFF 시험 사본 1회 실행 → 문장별 소요(V$SQL) + 결과 FG_C(사업부, 계획 시작일) 행 수, 해시 → ROLLBACK.
사용: python 15_measure_fg.py <라벨> <B|T> <사업부> <계획 시작일>"""
import sys, os, time, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
LABEL, K, DIV, ST = sys.argv[1:5]
PROC = 'PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF_%s1210' % K
log = open(os.path.join(D, '15_fg_%s.log' % LABEL), 'w', encoding='utf-8')
def w(s):
    line = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s); print(line, flush=True); log.write(line + '\n'); log.flush()
t, c = P.connect(); t.call_timeout = 2400 * 1000
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE('PERF1210_'||:l,'FGC'); DBMS_SESSION.SET_IDENTIFIER('PERF1210_'||:l); END;", l=LABEL)
c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:p AND OBJECT_TYPE='PROCEDURE'", p=PROC); oid = c.fetchone()[0]
def mystat():
    c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical reads','redo size')"); return dict(c.fetchall())
c.execute("SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED, DISK_READS FROM V$SQL WHERE PROGRAM_ID=:o", o=oid); pre = {(r[0], r[1]): r[2:] for r in c.fetchall()}
s0 = mystat()
w('proc=%s div=%s start=%s' % (PROC, DIV, ST))
t0 = time.time()
c.execute("BEGIN %s(P_DIVISION_ID => :d, P_TEST_START => :s); END;" % PROC, d=DIV, s=ST)
el = time.time() - t0; s1 = mystat()
w('elapsed=%.1f %s' % (el, {k: s1[k]-s0[k] for k in s1}))
c.execute("SELECT SQL_ID, CHILD_NUMBER, PLAN_HASH_VALUE, PROGRAM_LINE#, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED, DISK_READS FROM V$SQL WHERE PROGRAM_ID=:o", o=oid)
for sid, ch, ph, ln, e, g, rp, dr in sorted(c.fetchall(), key=lambda x: -x[4]):
    p = pre.get((sid, ch), (0, 0, 0, 0))
    if e - p[0] > 0: w('  stmt line=%s sec=%.2f sql=%s plan=%s gets=%s rows=%s disk=%s' % (ln, (e-p[0])/1e6, sid, ph, g-p[1], rp-p[2], dr-p[3]))
c.execute("""SELECT COUNT(*), SUM(ORA_HASH(DIVISION_ID||'|'||VERSION_NO||'|'||PLAN_START_YYYYMMDD||'|'||PLAN_TYPE||'|'||SEQ||'|'||BIZ_TYPE||'|'||PROJECT_CODE||'|'||ITEM_ID||'|'||TO_SITE||'|'||INCOTERMS||'|'||FROM_SITE||'|'||BOD_ID||'|'||MEASURE||'|'||YYYYMMDD||'|'||QTY||'|'||BIZ_TYPE_NAME||'|'||NICK_NAME||'|'||TO_SITE_NAME||'|'||FROM_SITE_NAME||'|'||ELECTRODE_TYPE)), SUM(QTY)
   FROM SCP_ANL_SHIPMENT_PLAN_FG_C WHERE DIVISION_ID = :d AND VERSION_NO = 'SP_W_' || :s""", d=DIV, s=ST)
w('result rows,hash,qty=%s' % (c.fetchone(),))
t0 = time.time(); t.rollback(); w('rollback done %.1f' % (time.time()-t0))
