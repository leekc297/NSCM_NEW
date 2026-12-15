import sys,oracledb,importlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for cond in ('PK81','PK81W','PK82W'):
    pk,pr,a,n=m.C[cond]; rc=[k.var(oracledb.CURSOR) for _ in range(n)]; k.callproc(pk+'.'+pr,[None if x=='' else x for x in a]+rc)
    def q(s): k.execute(s); return k.fetchall()
    print(cond,'PLAN',q("SELECT MEASURE,COUNT(*),COUNT(DISTINCT ITEM_ID||'|'||FROM_SITE||'|'||YYYYMMDD),SUM(CASE WHEN LENGTH(YYYYMMDD)<>8 OR YYYYMMDD IS NULL THEN 1 ELSE 0 END),MIN(YYYYMMDD) FROM GT_SSP0046_PLAN GROUP BY MEASURE"),'BOH',q("SELECT COUNT(*),COUNT(DISTINCT DIVISION_ID||ITEM_ID||FROM_SITE) FROM GT_SSP0046_BOH"),'MKT',q("SELECT COUNT(*) FROM GT_SSP0046_MKT"),'PIVOT',q("SELECT COUNT(*),COUNT(QTY),COUNT(DISTINCT MEASURE) FROM GT_SSP0046_PIVOT"))
    c.rollback()
