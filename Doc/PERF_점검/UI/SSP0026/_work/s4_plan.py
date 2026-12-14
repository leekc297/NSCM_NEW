import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
c.execute("alter session set statistics_level=ALL")
args=['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1',None]
r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
t0=time.time(); c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2]); rows=r1.getvalue().fetchall(); print('total %.2f rows %d'%(time.time()-t0,len(rows)))
for sid in sys.argv[1:]:
    c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:s, null, 'ALLSTATS LAST'))", s=sid)
    for r in c.fetchall(): print(r[0])
t.rollback()
