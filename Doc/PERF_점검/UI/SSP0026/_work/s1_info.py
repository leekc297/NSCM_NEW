import sys, os, time, re
sys.path.insert(0, 'tools/DbConn'); import dbconn
t = dbconn.connect('tobe'); t.call_timeout = 60000; c = t.cursor()
def run(sql, **k):
    t0=time.time(); c.execute(sql, **k); r=c.fetchall(); print('  [%.2fs]'%(time.time()-t0)); return r



mx = run("select max(log_seq) from scm_com_sql_log")[0][0]; print('max', mx)
hi=mx; got=[]
while hi > mx-2000000 and len(got)<60:
    lo=hi-200000
    rows=run("select log_seq, to_char(execute_time,'YYYY-MM-DD HH24:MI:SS'), elapsed_ms, dbms_lob.substr(sql_text,1500,1) from scm_com_sql_log where log_seq>:a and log_seq<=:b and sql_id='com.lgcns.nscm.callProc' and dbms_lob.substr(sql_text,200,1) like '%PKG_SSP0026%' order by log_seq desc", a=lo, b=hi)
    got+=rows; print('range',lo,hi,len(rows)); hi=lo
for r in got[:60]: print(r[0], r[1], r[2], re.sub(r'\s+',' ',r[3])[:400])
