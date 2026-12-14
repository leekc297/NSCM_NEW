"""557행 문장(일별 0 채우기) 변형 측정. PRE 사본으로 GT_PSIP_TMP 를 557행 직전 상태로 만든 뒤
같은 트랜잭션에서 변형 SELECT 의 행 수, 해시 합, 소요, buffer gets 를 잼. 끝나면 ROLLBACK.
사용: python 05_fill_variants.py <라벨> <변형,...>   (변형 = V0 V1 V2)"""
import sys, os, time, datetime
sys.path.insert(0, r'C:\Projects\NSCM\tools\Analysis\perf_check')
import perf_check as P
D = os.path.dirname(os.path.abspath(__file__))
LABEL = sys.argv[1]; VARS = sys.argv[2].split(',')
A = dict(cyc='WEEKLY', st='20260817', pid='1457', mid='2', seq='1', pt='PR', mst='81::WEEKLY', div='81', eng='1457::PR::1')
log = open(os.path.join(D, '05_fill_%s.log' % LABEL), 'w', encoding='utf-8')
def w(s):
    line = '%s %s' % (datetime.datetime.now().strftime('%H:%M:%S'), s); print(line, flush=True); log.write(line + '\n'); log.flush()
t, c = P.connect(); t.call_timeout = 1800 * 1000
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.execute("BEGIN DBMS_APPLICATION_INFO.SET_MODULE('PERF1210_'||:l,'PSIP'); DBMS_SESSION.SET_IDENTIFIER('PERF1210_'||:l); END;", l=LABEL)
def stat():
    c.execute("SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN ('session logical reads','physical writes direct temporary tablespace')")
    return dict(c.fetchall())
c.execute("SELECT HORIZON_END_DATE FROM SCM_MST_PLAN WHERE DIVISION_ID=:d AND PLAN_ID=:p", d=A['div'], p=A['pid'])
h = c.fetchone()[0]
pet = (datetime.datetime.strptime(h, '%Y%m%d') + datetime.timedelta(days=1)).strftime('%Y%m%d')
w('horizon=%s pet=%s args=%s' % (h, pet, A))
t0 = time.time(); r = c.var(int)
c.execute("""BEGIN PR_SCP_ANL_PSI_PRODUCTION_B1210P(P_PLAN_CYCLE=>:cyc, P_PLAN_START_YYYYMMDD=>:st, P_PLAN_ID=>:pid, P_MODELING_ID=>:mid, P_SEQ=>:seq,
   P_PLAN_TYPE=>:pt, P_MASTER_ID=>:mst, P_DIVISION_ID=>:div, P_ENGINE_PLAN_ID=>:eng, O_RETURN=>:r); END;""", r=r, **A)
w('PRE elapsed=%.1f ret=%s' % (time.time()-t0, r.getvalue()))
c.execute("SELECT COUNT(*), COUNT(DISTINCT DIVISION_ID||'|'||OPERATION_GROUP||'|'||FROM_SITE||'|'||ITEM_ID||'|'||PSI_TYPE||'|'||PSI_VALUE), SUM(CASE WHEN PSI_VALUE IS NULL THEN 1 ELSE 0 END) FROM GT_PSIP_TMP")
w('GT rows, distinct keys, null psi_value rows = %s' % (c.fetchone(),))
COLS = "DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE, YYYYMMDD"
NE = """ WHERE NOT EXISTS ( SELECT 1 FROM GT_PSIP_TMP Z
                             WHERE Z.DIVISION_ID = SUB.DIVISION_ID AND Z.PLAN_START_YYYYMMDD = SUB.PLAN_START_YYYYMMDD
                               AND Z.PLAN_TYPE = SUB.PLAN_TYPE AND Z.SEQ = SUB.SEQ AND Z.PSI_TYPE = SUB.PSI_TYPE
                               AND Z.ITEM_ID = SUB.ITEM_ID AND Z.FROM_SITE = SUB.FROM_SITE AND Z.PSI_VALUE = SUB.PSI_VALUE AND Z.YYYYMMDD = SUB.YYYYMMDD )"""
CAL = """( SELECT C.BASIS_YYYYMMDD AS YYYYMMDD FROM SCM_SYS_CALENDAR_M C
                           WHERE C.BASIS_YYYYMMDD >= :st AND C.BASIS_YYYYMMDD < :pet ) A"""
KEYW = "WHERE DIVISION_ID = :div AND PLAN_START_YYYYMMDD = :st AND PLAN_TYPE = :pt AND SEQ = :seq"
V = {
 'V0': """SELECT DISTINCT %s FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD, B.PSI_TYPE, B.PSI_VALUE
          FROM %s
             , ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE
                   FROM GT_PSIP_TMP X %s ) B ) SUB %s""",
 'V1': """SELECT DISTINCT %s FROM ( SELECT B.DIVISION_ID, B.PLAN_START_YYYYMMDD, B.PLAN_TYPE, B.SEQ, B.OPERATION_GROUP, B.FROM_SITE, B.ITEM_ID, A.YYYYMMDD, B.PSI_TYPE, B.PSI_VALUE
          FROM %s
             , ( SELECT DISTINCT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP, FROM_SITE, ITEM_ID, PSI_TYPE, PSI_VALUE
                   FROM GT_PSIP_TMP X %s AND ROWNUM > 0 ) B ) SUB %s""",
}
for k in VARS:
    sql = V[k] % (COLS, CAL, KEYW, NE)
    b = dict(st=A['st'], pet=pet, div=A['div'], pt=A['pt'], seq=A['seq'])
    c.execute("EXPLAIN PLAN SET STATEMENT_ID = '%s' FOR " % (LABEL + k) + sql, b)
    c.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY('PLAN_TABLE', :s, 'BASIC ROWS'))", s=LABEL + k)
    for (x,) in c.fetchall(): w('  plan %s %s' % (k, x))
    s0 = stat(); t0 = time.time()
    try:
        c.execute("SELECT COUNT(*), SUM(ORA_HASH(%s)) FROM (%s)" % ("||'|'||".join(COLS.split(', ')), sql), b)
        res = c.fetchone()
    except Exception as e:
        res = 'ERR %s' % e
    el = time.time() - t0; s1 = stat()
    w('%s rows,hash=%s elapsed=%.1f gets=%s tempwrites=%s' % (k, res, el, s1['session logical reads']-s0['session logical reads'], s1['physical writes direct temporary tablespace']-s0['physical writes direct temporary tablespace']))
t.rollback(); w('rollback done')
