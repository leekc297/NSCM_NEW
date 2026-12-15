import sys,oracledb,re
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
for v in('SCP_OPT_SHIPMENT_PLAN_V','SCP_OPT_SHIPMENT_PLAN_PEGGING_V'):
    k.execute("SELECT TEXT FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME=:v",v=v); t=k.fetchone()[0]; print('=======',v); print(t[:9000])
for t in('GT_0026_ROWDATA','GT_0026_RESULT'): k.execute("SELECT NUM_ROWS,BLOCKS FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t",t=t); print(t,k.fetchall())
for pk in('PKG_SSP0022','PKG_SSP0023'):
    k.execute("SELECT LINE,TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' AND (REGEXP_LIKE(TEXT,'^ *PROCEDURE ') OR TEXT LIKE '%SHIPMENT_PLAN%_V%' OR TEXT LIKE '%INSERT INTO GT%') ORDER BY LINE",n=pk); print(pk); [print('  ',r[0],r[1].strip()[:110]) for r in k]
