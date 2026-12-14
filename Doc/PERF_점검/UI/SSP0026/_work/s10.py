import sys,time,hashlib; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
args=['pack','40','ALL','ALL','ALL','ALL',None,None,'20261130','20270128','minyonglee1',None]
r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2])
s=open('pivot_temp_sql.txt',encoding='utf-8').read()
assert s.count("WHERE VALID_YN = 'Y'")==1
v=s.replace("WHERE VALID_YN = 'Y'","WHERE VALID_YN = 'Y' AND DIVISION_ID = :D")
def gets():
    c.execute("select value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name='session logical reads'"); return c.fetchone()[0]
def snap():
    c.execute("select * from GT_0026_PIVOT_TEMP order by 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18"); r=c.fetchall(); return len(r), hashlib.md5(repr(r).encode()).hexdigest()[:12]
for name,q,b in (('orig',s,{}),('div',v,{'D':'40'}),('orig',s,{}),('div',v,{'D':'40'})):
    c.execute('delete from GT_0026_PIVOT_TEMP'); g0=gets(); t0=time.time(); c.execute(q,**b); e=time.time()-t0; g1=gets()
    print(name,'%.2fs gets=%d'%(e,g1-g0), snap())
t.rollback()
