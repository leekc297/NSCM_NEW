import sys,oracledb,pathlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for t,f in (('PACKAGE','SPEC'),('PACKAGE BODY','BODY')):
    k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0046' AND TYPE=:t ORDER BY LINE",t=t); s=''.join(r[0] for r in k.fetchall()); open(f'PKG_SSP0046.{f}.ASIS.sql','w',encoding='utf-8',newline='').write(s)
print('직전 판과 같음',s==open('../SSP0046_SSP0060_PERF_20261214/PKG_SSP0046.BODY.TOBE.sql',encoding='utf-8',newline='').read())
def q(t,s):
    print('##',t)
    try: k.execute(s); [print('  ',x) for x in k.fetchall()[:20]]
    except Exception as e: print(e)
for t in ('SSP_ANL_SHIP_CONFIRM','DM_PLN_MKT_FCST'): q(t,f"SELECT I.INDEX_NAME,I.LEAF_BLOCKS,I.NUM_ROWS,(SELECT LISTAGG(COLUMN_NAME,',') WITHIN GROUP(ORDER BY COLUMN_POSITION) FROM ALL_IND_COLUMNS C WHERE C.INDEX_OWNER=I.OWNER AND C.INDEX_NAME=I.INDEX_NAME) FROM ALL_INDEXES I WHERE TABLE_NAME='{t}' AND TABLE_OWNER='SCM_MGR'")
q('ATTRIBUTE10 있는 행(색인 범위 81, 82 8주)',"SELECT DIVISION_ID,SUBSTR(YYYYMMDD,1,6),COUNT(*),COUNT(ATTRIBUTE10),COUNT(DISTINCT SUBSTR(ROWID,1,15)) FROM DM_PLN_MKT_FCST WHERE DIVISION_ID IN ('81','82') AND MEASURE='MKT_FCST' AND YYYYMMDD BETWEEN '20261201' AND '20270228' GROUP BY DIVISION_ID,SUBSTR(YYYYMMDD,1,6)")
q('통계',"SELECT COLUMN_NAME,NUM_DISTINCT,NUM_NULLS,(SELECT NUM_ROWS FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='DM_PLN_MKT_FCST') FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='DM_PLN_MKT_FCST' AND COLUMN_NAME IN ('ATTRIBUTE10','MEASURE','QTY')")
