# -*- coding: utf-8 -*-
"""클라우드 재현: 원래 임시 표에 클라우드와 같은 인덱스(시험 이름 ZZ49_IXA, ZZ49_IXL)를 붙이고
PKG 가 원래 표를 쓸 때(ROLLBACK) / _NX 표를 쓸 때(40번) P_GET_CAPA 시간. temp_undo FALSE, 표본 추정 0 (클라우드 값)
사용법: python repro.py <tag>"""
import sys, time, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
ST=['session logical reads','redo size','undo change vector size']
def stats(c): return dict(c.execute("select n.name,s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name in (%s)"%','.join("'%s'"%x for x in ST)).fetchall())
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET TEMP_UNDO_ENABLED = FALSE'); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE'); c.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
out={}
for div in ('81','40','81','40'):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div, P_GROUP='A', O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    s0=stats(c); t0=time.time(); c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=kw); t1=time.time()
    x=rc[0].getvalue(); x.arraysize=2000; n=len(x.fetchall()); t2=time.time(); s1=stats(c)
    r=dict(div=div,rows=n,proc=round(t1-t0,2),fetch=round(t2-t1,2),**{k:s1[k]-s0[k] for k in ST})
    print(sys.argv[1], json.dumps(r,ensure_ascii=False), flush=True)
    out.setdefault(sys.argv[1],[]).append(r)
cx.commit(); cx.close()
open('repro_%s.json'%sys.argv[1],'w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1))
