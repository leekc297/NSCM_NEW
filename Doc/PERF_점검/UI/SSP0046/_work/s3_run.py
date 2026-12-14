import sys,time,pickle; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
# usage: s3_run.py <tag> <sheet> <div> [from] [to]
tag,sheet,div=sys.argv[1:4]; fr=sys.argv[4] if len(sys.argv)>4 else '20261209'; to=sys.argv[5] if len(sys.argv)>5 else '20270202'
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
def snap():
    c.execute("select s.sql_id, s.child_number, s.elapsed_time, s.executions, s.buffer_gets, s.rows_processed, nvl(o.object_name,'-')||':'||s.program_line#||' '||substr(s.sql_text,1,80), s.plan_hash_value from v$sql s left join dba_objects o on o.object_id=s.program_id where s.parsing_schema_name in ('SCM_MGR','SYSTEM') and s.last_active_time > sysdate - 1/24")
    return {(r[0],r[1]):r for r in c.fetchall()}
args=[sheet,div,'ALL','ALL','ALL','ALL','','',fr,to,'minyonglee1']
s0=snap(); r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
t0=time.time(); c.callproc('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST', args+[r1,r2]); t1=time.time()
cur=r1.getvalue(); cols=[d[0] for d in cur.description]; rows=cur.fetchall(); t2=time.time()
res=r2.getvalue().fetchall()
print('%s PROC %.2fs FETCH %.2fs rows %d cols %d result %s'%(tag,t1-t0,t2-t1,len(rows),len(cols),res[:2]))
pickle.dump((cols,rows),open('rows_%s.pkl'%tag,'wb'))
s1=snap(); d=[]
for k,v in s1.items():
    o=s0.get(k); e=v[2]-(o[2] if o else 0); n=v[3]-(o[3] if o else 0)
    if e>50000: d.append((e/1e6,n,v[4]-(o[4] if o else 0),v[0],v[7],v[6]))
for x in sorted(d,reverse=True)[:25]: print('%.2fs ex=%d gets=%d %s phv=%s %s'%x)
t.rollback()
