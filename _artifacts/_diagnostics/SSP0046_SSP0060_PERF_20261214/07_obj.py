import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; cur=c.cursor()
T=sys.argv[1].split(',')
for t in T:
    cur.execute("SELECT OWNER,OBJECT_TYPE FROM ALL_OBJECTS WHERE OBJECT_NAME=:t AND OWNER IN('SCM_MGR','FP_MGR')",t=t); print('##',t,cur.fetchall())
    cur.execute("SELECT NUM_ROWS,BLOCKS,TO_CHAR(LAST_ANALYZED,'YYYY-MM-DD'),PARTITIONED,TEMPORARY FROM ALL_TABLES WHERE TABLE_NAME=:t AND OWNER IN('SCM_MGR','FP_MGR')",t=t); print(cur.fetchall())
    cur.execute("SELECT I.INDEX_NAME,I.VISIBILITY,I.CLUSTERING_FACTOR,I.LEAF_BLOCKS,LISTAGG(C.COLUMN_NAME,',') WITHIN GROUP(ORDER BY C.COLUMN_POSITION) FROM ALL_INDEXES I JOIN ALL_IND_COLUMNS C ON C.INDEX_OWNER=I.OWNER AND C.INDEX_NAME=I.INDEX_NAME WHERE I.TABLE_NAME=:t AND I.TABLE_OWNER IN('SCM_MGR','FP_MGR') GROUP BY I.INDEX_NAME,I.VISIBILITY,I.CLUSTERING_FACTOR,I.LEAF_BLOCKS",t=t); [print('  ',r) for r in cur.fetchall()]
    cur.execute("SELECT TEXT FROM ALL_VIEWS WHERE VIEW_NAME=:t AND OWNER IN('SCM_MGR','FP_MGR')",t=t); [print(r[0][:3500]) for r in cur.fetchall()]
