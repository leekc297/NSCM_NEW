import sys,oracledb,importlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics/SSP0060_PERF_20261214C"); import ora
m=importlib.import_module('05_measure')
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=40000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def ex():
    k.execute("SELECT EXECUTIONS,FETCHES,PARSE_CALLS,ROWS_PROCESSED FROM V$SQL WHERE SQL_ID='8zawunaf2a0wh'"); return k.fetchall()
pk,pr,a,n=m.C['XWA1202I']; rc=[k.var(oracledb.CURSOR) for _ in range(n)]
print(ex()); k.callproc('PKG_SSP0060.'+pr,[None if x=='' else x for x in a]+rc); print('call 뒤',ex())
for r in rc: r.getvalue().fetchall(); print('fetch 뒤',ex())
c.rollback()
k.execute("SELECT LINE,TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0060' AND TYPE='PACKAGE BODY' AND UPPER(TEXT) LIKE '%ITEM_TAB(P_%' ORDER BY LINE"); print(*k.fetchall(),sep='\n')
k.execute("SELECT NAME,LINE FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND TEXT LIKE '%OR UPPER(A.NICK_NAME) LIKE%UPPER(B.COLUMN_VALUE)%' AND NAME<>'PKG_SSP0060' AND ROWNUM<=10"); print(k.fetchall())
