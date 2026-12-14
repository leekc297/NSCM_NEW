"""FULL 사본 1회 실행 → 문장별 소요(V$SQL, PROGRAM_ID 기준) + 최종 적재 SELECT(원문 783 ~ 790행) 결과 해시 → ROLLBACK.
사용: python 07_measure_full.py <라벨> <프로시저명> [DS0]"""
import sys, os, time, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
LABEL, PROC = sys.argv[1], sys.argv[2]
A = dict(cyc='WEEKLY', st='20260817', pid='1457', mid='2', seq='1', pt='PR', mst='81::WEEKLY', div='81', eng='1457::PR::1')
log = open(os.path.join(D, '07_measure_%s.log' % LABEL), 'w', encoding='utf-8')
def w(s):
    line = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s); print(line, flush=True); log.write(line + '\n'); log.flush()
t, c = P.connect(); t.call_timeout = 2400 * 1000
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
if 'DS0' in sys.argv[3:]:
    c.execute("ALTER SESSION SET optimizer_dynamic_sampling = 0")
c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE('PERF1210_'||:l,'PSIP'); DBMS_SESSION.SET_IDENTIFIER('PERF1210_'||:l); END;", l=LABEL)
c.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:p AND OBJECT_TYPE='PROCEDURE'", p=PROC); oid = c.fetchone()[0]
c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical writes direct temporary tablespace')"); s0 = dict(c.fetchall())
c.execute("SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME, BUFFER_GETS FROM V$SQL WHERE PROGRAM_ID=:o", o=oid); pre = {(r[0], r[1]): (r[2], r[3]) for r in c.fetchall()}
w('proc=%s oid=%s args=%s opts=%s' % (PROC, oid, A, sys.argv[3:]))
t0 = time.time(); r = c.var(int)
c.execute("""BEGIN %s(P_PLAN_CYCLE=>:cyc, P_PLAN_START_YYYYMMDD=>:st, P_PLAN_ID=>:pid, P_MODELING_ID=>:mid, P_SEQ=>:seq,
   P_PLAN_TYPE=>:pt, P_MASTER_ID=>:mst, P_DIVISION_ID=>:div, P_ENGINE_PLAN_ID=>:eng, O_RETURN=>:r); END;""" % PROC, r=r, **A)
el = time.time() - t0
c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical writes direct temporary tablespace')"); s1 = dict(c.fetchall())
w('elapsed=%.1f ret=%s gets=%s tempwrites=%s' % (el, r.getvalue(), s1['session logical reads']-s0['session logical reads'], s1['physical writes direct temporary tablespace']-s0['physical writes direct temporary tablespace']))
c.execute("SELECT SQL_ID, CHILD_NUMBER, PLAN_HASH_VALUE, PROGRAM_LINE#, ELAPSED_TIME, BUFFER_GETS, ROWS_PROCESSED FROM V$SQL WHERE PROGRAM_ID=:o", o=oid)
rows = []
for sid, ch, ph, ln, e, g, rp in c.fetchall():
    e0, g0 = pre.get((sid, ch), (0, 0))
    if e - e0 > 0: rows.append((round((e - e0)/1e6, 2), sid, ph, ln, g - g0, rp))
for x in sorted(rows, reverse=True)[:15]: w('  stmt sec=%s sql=%s plan=%s line=%s gets=%s rows=%s' % x)
c.execute("SELECT HORIZON_END_DATE FROM SCM_MST_PLAN WHERE DIVISION_ID=:d AND PLAN_ID=:p", d=A['div'], p=A['pid'])
pet = (datetime.datetime.strptime(c.fetchone()[0], '%Y%m%d') + datetime.timedelta(days=1)).strftime('%Y%m%d')
c.execute("""SELECT COUNT(*), SUM(ORA_HASH(DIVISION_ID||'|'||PLAN_START_YYYYMMDD||'|'||PLAN_TYPE||'|'||SEQ||'|'||OPERATION_GROUP||'|'||FROM_SITE||'|'||ITEM_ID||'|'||PSI_TYPE||'|'||PV||'|'||TO_SITE||'|'||PROD_LINE||'|'||YYYYMMDD||'|'||Q||'|'||INVENTORY_TYPE||'|'||ORIGIN_FROM_DIVISION_ID||'|'||ORIGIN_TO_DIVISION_ID||'|'||ELECTRODE_TYPE||'|'||ATTRIBUTE7||'|'||ATTRIBUTE9||'|'||ATTRIBUTE10)), SUM(Q)
  FROM ( SELECT X.DIVISION_ID, X.PLAN_START_YYYYMMDD, X.PLAN_TYPE, X.SEQ, X.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, X.PSI_TYPE, NVL(X.PSI_VALUE, '-') PV,
               X.TO_SITE, X.PROD_LINE, X.YYYYMMDD, SUM(X.QTY) Q, X.INVENTORY_TYPE, X.ORIGIN_FROM_DIVISION_ID, X.ORIGIN_TO_DIVISION_ID, Y.ELECTRODE_TYPE, X.ATTRIBUTE7, X.ATTRIBUTE9, X.ATTRIBUTE10
          FROM GT_PSIP_TMP X INNER JOIN SCP_MST_FINAL_ITEM_V Y ON X.ITEM_ID = Y.ITEM_ID
         WHERE X.YYYYMMDD < :pet
         GROUP BY X.DIVISION_ID, X.PLAN_START_YYYYMMDD, X.PLAN_TYPE, X.SEQ, X.OPERATION_GROUP, X.FROM_SITE, X.ITEM_ID, X.PSI_TYPE, NVL(X.PSI_VALUE, '-'),
                  X.TO_SITE, X.PROD_LINE, X.YYYYMMDD, X.INVENTORY_TYPE, X.ORIGIN_FROM_DIVISION_ID, X.ORIGIN_TO_DIVISION_ID, Y.ELECTRODE_TYPE, X.ATTRIBUTE7, X.ATTRIBUTE9, X.ATTRIBUTE10 )""", pet=pet)
w('final rows,hash,qtysum=%s' % (c.fetchone(),))
t.rollback(); w('rollback done')
