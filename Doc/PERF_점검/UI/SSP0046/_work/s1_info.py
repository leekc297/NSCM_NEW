import sys,io,time,re; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
def run(sql,**k):
    t0=time.time(); c.execute(sql,**k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r
for ty,fn in (('PACKAGE BODY','body_before.sql'),('PACKAGE','spec_before.sql')):
    r=run("select text from all_source where owner='SCM_MGR' and name='PKG_SSP0046' and type=:t order by line", t=ty)
    s=''.join(x[0] for x in r); io.open(fn,'w',encoding='utf-8',newline='').write(s); print(fn,len(s),len(r))
print(run("select object_type,status,to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0046'"))
print(run("select argument_name,position,data_type,in_out from all_arguments where owner='SCM_MGR' and package_name='PKG_SSP0046' and object_name='P_SSP0046_GET_SHIPMENT_REQUEST' order by position"))
mx=run("select max(log_seq) from scm_com_sql_log")[0][0]; print('max',mx)
hi=mx; got=[]
while hi>mx-3000000 and len(got)<30:
    lo=hi-300000
    got+=run("select log_seq,to_char(execute_time,'YYYY-MM-DD HH24:MI:SS'),elapsed_ms,dbms_lob.substr(sql_text,1500,1) from scm_com_sql_log where log_seq>:a and log_seq<=:b and dbms_lob.substr(sql_text,300,1) like '%P_SSP0046_GET_SHIPMENT_REQUEST%' order by log_seq desc",a=lo,b=hi); hi=lo
for r in got[:30]: print(r[0],r[1],r[2],re.sub(r'\s+',' ',r[3])[:500])
