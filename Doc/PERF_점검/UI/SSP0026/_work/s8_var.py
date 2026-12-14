import sys,time,hashlib; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
args=(sys.argv[1].split('|') if len(sys.argv)>1 else ['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1',''])
args=[a if a!='' else None for a in args]
r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2])
cur=r1.getvalue()
c.execute("select prev_sql_id from v$session where sid=sys_context('userenv','sid')")
for g in ('GT_0026_ROWDATA','GT_0026_RESULT','GT_0026_PIVOT_TEMP','GT_0026_PIVOT','GT_0026_REQUESTOR'):
    c.execute('select count(*) from '+g); print(g, c.fetchone()[0])
c.execute("select sql_fulltext from v$sql where sql_id='dvszzw0p13xsu' and rownum=1"); sql=c.fetchone()[0].read()
open('final_sql.txt','w',encoding='utf-8').write(sql)
c.execute("select count(*) from scm_mst_titleset_user where program_id='SSP0026' and sheet_name='Pack Biz' and user_id=:u",u=args[10]); cnt=c.fetchone()[0]
b=dict(B_DIV=args[1].upper(),B_PGM='SSP0026',B_SHT='Pack Biz',B_CNT1=cnt,B_PGM2='SSP0026',B_SHT2='Pack Biz',B_USR=args[10],B_CNT2=cnt,B_CNT3=cnt)
def run(name, s):
    t0=time.time(); c.execute("select value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name='session logical reads'"); g0=c.fetchone()[0]
    t0=time.time(); c.execute(s, **b); rows=c.fetchall(); e=time.time()-t0
    c.execute("select value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name='session logical reads'"); g1=c.fetchone()[0]
    h=hashlib.md5(repr(rows).encode()).hexdigest()[:12]
    print('%-10s %.2fs gets=%d rows=%d hash=%s'%(name,e,g1-g0,len(rows),h)); return rows
base=run('orig', sql)
vA=sql.replace('SELECT T0.DIVISION_ID','SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID',1); run('A_nopush', vA)
vB=sql.replace('SELECT T0.DIVISION_ID','SELECT /*+ NO_OR_EXPAND */ T0.DIVISION_ID',1); run('B_noorexp', vB)
vC=sql.replace('SELECT T0.DIVISION_ID','SELECT /*+ NO_PUSH_PRED(IA) NO_PUSH_PRED(IT) */ T0.DIVISION_ID',1); run('C_both', vC)
run('orig2', sql)
t.rollback()
