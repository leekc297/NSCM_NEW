import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
c.execute("select value from v$parameter where name='nls_language'")
def snap():
    c.execute("select s.sql_id, s.child_number, s.elapsed_time, s.executions, s.buffer_gets, s.rows_processed, nvl(o.object_name,'-')||':'||s.program_line#||' '||substr(s.sql_text,1,90), s.plan_hash_value from v$sql s left join dba_objects o on o.object_id=s.program_id where s.parsing_schema_name in ('SCM_MGR','SYSTEM') and s.last_active_time > sysdate - 1/24")
    return {(r[0],r[1]):r for r in c.fetchall()}
args=sys.argv[1:] or ['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1',None]
s0=snap()
r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
t0=time.time(); c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2]); t1=time.time()
rows=r1.getvalue().fetchall(); t2=time.time()
print('PROC %.2fs FETCH %.2fs rows %d'%(t1-t0,t2-t1,len(rows)))
s1=snap(); d=[]
for k,v in s1.items():
    o=s0.get(k); e=v[2]-(o[2] if o else 0); n=v[3]-(o[3] if o else 0)
    if e>100000: d.append((e/1e6,n,v[4]-(o[4] if o else 0),v[0],v[7],v[6]))
for x in sorted(d,reverse=True)[:25]: print('%.2fs ex=%d gets=%d %s phv=%s %s'%x)
t.rollback()
