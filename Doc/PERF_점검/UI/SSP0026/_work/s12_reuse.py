import sys,time,hashlib; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
sql=open('final_sql.txt',encoding='utf-8').read()
fix=sql.replace('SELECT T0.DIVISION_ID','SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID',1)
tag='/* R%d */ ' % int(time.time()*1000)
def gets():
    c.execute("select value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name='session logical reads'"); return c.fetchone()[0]
seq=[['pack','40','ALL','ALL','ALL','ALL','','MPCLGE5PIN2G','20261116','20270113','chahg'],
     ['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1'],
     ['pack','40','ALL','ALL','ALL','ALL','','','20261201','20270331','minyonglee1']]
for a in seq:
    args=[x if x!='' else None for x in a]+[None]
    r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
    c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2])
    c.execute('select count(*) from GT_0026_PIVOT'); pv=c.fetchone()[0]
    b=dict(B_DIV='40',B_PGM='SSP0026',B_SHT='Pack Biz',B_CNT1=0,B_PGM2='SSP0026',B_SHT2='Pack Biz',B_USR=a[10],B_CNT2=0,B_CNT3=0)
    res=[]
    for nm,q in (('orig',tag+sql),('fix',tag+fix)):
        g0=gets(); t0=time.time(); c.execute(q,**b); rows=c.fetchall(); res.append('%s %.2fs gets=%d rows=%d %s'%(nm,time.time()-t0,gets()-g0,len(rows),hashlib.md5(repr(rows).encode()).hexdigest()[:8]))
    print(a[7] or '-', a[8], a[9], 'pivot=%d'%pv, ' | '.join(res))
    t.rollback()
