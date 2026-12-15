# -*- coding: utf-8 -*-
"""화면 흉내: 같은 세션에서 사업부 81 묶음 A 를 4번 호출, 호출마다 결과 읽기 뒤 COMMIT(임시 표 행이 다음 호출까지 남음).
문장별 소요 = V$SQL 차이(앞 호출 행 지우기, LTY_RESULT 적재)"""
import sys, time, json, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
Q="""select substr(sql_text,1,45) t, sum(elapsed_time) e, sum(executions) x from v$sql
 where parsing_schema_name in ('SYSTEM','SCM_MGR') and (sql_text like 'DELETE FROM GT_SCP0049%' or sql_text like 'INSERT INTO GT_SCP0049_LTY_RESULT%' or sql_text like 'INSERT INTO GT_SCP0049_ALL_NX%') group by substr(sql_text,1,45)"""
def snap(): return {t:(e,x) for t,e,x in c.execute(Q)}
out=[]
for i in range(4):
    s0=snap(); rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    t0=time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); tp=time.time()-t0
    n=len(rc[0].getvalue().fetchall()); tf=time.time()-t0-tp; cx.commit(); s1=snap()
    d={t:round((s1[t][0]-s0.get(t,(0,0))[0])/1e6,3) for t in s1 if s1[t][1]-s0.get(t,(0,0))[1]>0}
    r=dict(call=i+1,rows=n,proc=round(tp,2),fetch=round(tf,2),stmt={k:v for k,v in sorted(d.items()) if v>=0.005})
    out.append(r); print(json.dumps(r,ensure_ascii=False),flush=True)
open(sys.argv[1],'w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1))
