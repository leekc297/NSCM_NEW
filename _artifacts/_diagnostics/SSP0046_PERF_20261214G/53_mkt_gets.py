import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=100000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def q(s,**b): k.execute(s,**b); return k.fetchall()
S="SELECT SQL_ID,MAX(PROGRAM_LINE#),SUM(BUFFER_GETS),SUM(ELAPSED_TIME)/1E6,SUM(DISK_READS),SUM(EXECUTIONS) FROM V$SQL WHERE SQL_ID='6wrda77ybg5z3' GROUP BY SQL_ID"
def m(t):
    for sh,div in(('Pack Biz','81'),('Pack Biz','82'),('Cell Biz','40')):
        k.callproc('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',[sh,div,'ALL','ALL','ALL',None,None,'ALL','20261214','20270207','minyonglee1']+[k.var(oracledb.CURSOR) for _ in range(2)]); c.rollback()
        a={r[0]:r[2:] for r in q(S)}
        k.callproc('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',[sh,div,'ALL','ALL','ALL',None,None,'ALL','20261214','20270207','minyonglee1']+[k.var(oracledb.CURSOR) for _ in range(2)]); c.rollback()
        for r in q(S):
            o=a.get(r[0],(0,0,0,0))
            if r[5]>o[3]: print(t,sh,div,r[0],r[1],'줄 읽기',r[2]-o[0],f'{float(r[3])-float(o[1]):.3f}초 디스크',r[4]-o[2])
            if t=='N4없음' and sh=='Pack Biz' and div=='81' and r[5]>o[3]:
                print('\n'.join('    '+x[0][:110] for x in q("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:a,:n,'BASIC'))",a=r[0],n=q("SELECT MAX(CHILD_NUMBER) KEEP(DENSE_RANK LAST ORDER BY LAST_ACTIVE_TIME) FROM V$SQL WHERE SQL_ID='6wrda77ybg5z3'")[0][0]) if 'MKT_FCST' in x[0] and '|' in x[0]))
m('N4있음')
try: k.execute('ALTER INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 INVISIBLE'); m('N4없음')
finally: k.execute('ALTER INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 VISIBLE'); print(q("SELECT VISIBILITY,STATUS FROM ALL_INDEXES WHERE OWNER='SCM_MGR' AND INDEX_NAME='IDX_DM_PLN_MKT_FCST_N4'"))
print(q("SELECT BLOCKS,NUM_ROWS FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='DM_PLN_MKT_FCST'"))
