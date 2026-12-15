# -*- coding: utf-8 -*-
"""scr.py + 세션 temp_undo_enabled 지정(argv[2]=TRUE/FALSE) + 호출별 redo, undo 양(V$MYSTAT)"""
import sys, time, json, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET TEMP_UNDO_ENABLED = '+sys.argv[2])
c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
pv=c.execute("select value from v$parameter where name='temp_undo_enabled'").fetchone()[0]
Q="""select substr(sql_text,1,45) t, sum(elapsed_time) e, sum(executions) x from v$sql
 where parsing_schema_name in ('SYSTEM','SCM_MGR') and (sql_text like 'DELETE FROM GT_SCP0049%' or sql_text like 'INSERT INTO GT_SCP0049_ALL_NX%' or sql_text like 'INSERT INTO GT_SCP0049_LTY_NX%') group by substr(sql_text,1,45)"""
S="""select n.name, m.value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name in ('redo size','undo change vector size','temp space allocated (bytes)')"""
def snap(): return {t:(e,x) for t,e,x in c.execute(Q)}
def st(): return dict(c.execute(S).fetchall())
out=[]
for i in range(4):
    s0=snap(); m0=st(); rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    t0=time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); tp=time.time()-t0
    n=len(rc[0].getvalue().fetchall()); tf=time.time()-t0-tp; cx.commit(); s1=snap(); m1=st()
    d={t:round((s1[t][0]-s0.get(t,(0,0))[0])/1e6,3) for t in s1 if s1[t][1]-s0.get(t,(0,0))[1]>0}
    r=dict(mode=sys.argv[2],param=pv,call=i+1,rows=n,proc=round(tp,2),fetch=round(tf,2),
           redo_mb=round((m1['redo size']-m0['redo size'])/1048576,1),undo_mb=round((m1['undo change vector size']-m0['undo change vector size'])/1048576,1),
           stmt={k:v for k,v in sorted(d.items()) if v>=0.005})
    out.append(r); print(json.dumps(r,ensure_ascii=False),flush=True)
open(sys.argv[1],'w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1))
