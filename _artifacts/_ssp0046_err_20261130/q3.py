import oracledb
exec(open('_artifacts/_ssp0046_err_20261130/q1.py',encoding='utf-8').read().split("q('who'")[0])
cx.call_timeout=120000
for pk in('PKG_SSP0046','PKG_DMF0045'):
    for ty in('PACKAGE','PACKAGE BODY'):
        cu.execute("select text from dba_source where owner='SCM_MGR' and name=:n and type=:t order by line",n=pk,t=ty)
        open(f'_artifacts/_ssp0046_err_20261130/{pk}.{ty.replace(" ","_")}.sql','w',encoding='utf-8').write(''.join(r[0] or '' for r in cu))
q('sqllog',"select log_seq,to_char(execute_time,'mm-dd hh24:mi:ss') t,sql_id,sql_type,elapsed_ms,result_count,dbms_lob.getlength(params) len,dbms_lob.substr(params,700,1) p,dbms_lob.substr(exception,1500,1) e from scm_mgr.scm_com_sql_log where log_seq>(select max(log_seq)-60000 from scm_mgr.scm_com_sql_log) and dbms_lob.instr(dbms_lob.substr(sql_text,300,1),'SSP0046')>0 order by log_seq desc fetch first 12 rows only")
def call(p,a):
    t=time.time(); r1,r2=cu.var(oracledb.CURSOR),cu.var(oracledb.CURSOR)
    try:
        cu.callproc(p,a+[r1,r2]); e=time.time()-t
        rows=r1.getvalue().fetchall() if r1.getvalue() else None
        res=r2.getvalue().fetchall() if r2.getvalue() else None
        print('CALL',p,a,'rows',len(rows) if rows is not None else None,res,f'{e:.1f}/{time.time()-t:.1f}s')
    except Exception as x: print('CALL',p,a,'ERR',x,f'{time.time()-t:.1f}s')
    cx.rollback()
cu.execute("alter session set current_schema=SCM_MGR")
for sh in('Pack Biz','Cell Biz'):
  for d in('81','82','83'):
    call('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',[sh,d,'ALL','ALL','ALL','ALL','','','20261130','20270124',None])
call('PKG_SSP0046.P_SSP0046_GET_SPREAD_TITLE',['20261130','20270124',None,'Pack Biz','81'])
call('PKG_SSP0046.P_SSP0046_GET_SPREAD_TITLE',['20261130','20270124','minyonglee1','Pack Biz','81'])
call('PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST',['Pack Biz','81','','','','','','','20261130','20270124','minyonglee1'])
