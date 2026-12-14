import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=300000; c=t.cursor()
c.execute("alter session set statistics_level=ALL")
div=sys.argv[1] if len(sys.argv)>1 else '81'
r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
t0=time.time(); c.callproc('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',['Pack Biz',div,'ALL','ALL','ALL','ALL','','','20261209','20270202','minyonglee1',r1,r2]); print('proc %.2fs'%(time.time()-t0), len(r1.getvalue().fetchall()))
c.execute("select child_number from v$sql where sql_id='6mrv2pppngysq' order by last_active_time desc fetch first 1 rows only"); ch=c.fetchone()[0]
c.execute("select plan_table_output from table(dbms_xplan.display_cursor('6mrv2pppngysq',:c,'ALLSTATS LAST'))",c=ch)
for x in c.fetchall():
    l=x[0]
    if l.startswith('|') : print(l[:175])
t.rollback()
