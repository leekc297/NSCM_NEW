import sys,time,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=100000; k=c.cursor()
for s in ("CURRENT_SCHEMA=SCM_MGR","STATISTICS_LEVEL=ALL","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE"): k.execute("ALTER SESSION SET "+s)
def plan(t,s,**b):
    k.execute(s,b); r=k.fetchall(); print('##',t,r[:3]); k.execute("SELECT PREV_SQL_ID FROM V$SESSION WHERE SID=SYS_CONTEXT('USERENV','SID')"); q=k.fetchone()[0]
    k.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:q,NULL,'ALLSTATS LAST +PREDICATE'))",q=q); print('\n'.join(x[0][:170] for x in k.fetchall() if x[0].startswith(('|',' ')) ))
G="SELECT COUNT(*),SUM(LOT_QTY) FROM SSP_DNM_GMES_STOCK_81_82 {h}WHERE DIVISION_ID=:d AND COMPANY_ID=:c AND YYYYMMDD=:y "
S="AND FROM_SITE IN (SELECT COLUMN_VALUE FROM TABLE(SCM_MGR.T_STR_TAB('WA00-A','WA00-P')) WHERE ROWNUM<=100)"
b=dict(d='81',c='WA00',y='20261120')
plan('기존',G.format(h=''),**b); plan('수정',G.format(h='')+S,**b)
plan('범위 읽기 강제(클라우드와 같은 단계)',G.format(h='').replace('SELECT COUNT','SELECT /*+ INDEX_RS_ASC(G (DIVISION_ID COMPANY_ID FROM_SITE)) NO_INDEX_SS(G) */ COUNT').replace('81_82 ','81_82 G '),**b)
k.execute("SELECT BLEVEL,LEAF_BLOCKS,CLUSTERING_FACTOR,NUM_ROWS,LAST_ANALYZED FROM ALL_INDEXES WHERE INDEX_NAME='PK_SSP_DNM_GMES_STOCK_8X'"); print(k.fetchall())
