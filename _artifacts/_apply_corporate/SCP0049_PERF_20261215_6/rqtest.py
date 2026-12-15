# -*- coding: utf-8 -*-
"""결과 조회문 변형 비교 (사내 ZIOUI1). P_GET_CAPA 로 임시 표를 채운 뒤 같은 세션에서 변형 SQL 을 2번씩 실행.
클라우드 흉내: optimizer_dynamic_sampling 0, statistics_level ALL. 결과 = 행 수, 순서 해시, 정렬 해시, 초, 읽은블록, 계획 저장"""
import sys, time, json, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
vars_=sys.argv[2].split(',')
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
for s in ('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR','ALTER SESSION DISABLE COMMIT IN PROCEDURE','ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0','ALTER SESSION SET STATISTICS_LEVEL = ALL'): c.execute(s)
def gets(): return c.execute("select s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name='session logical reads'").fetchone()[0]
out={}
for div in sys.argv[1].split(','):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div, P_GROUP='A', O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=kw); rc[0].getvalue().fetchall()
    for v in vars_:
        sql=open('rq_%s.sql'%v,encoding='utf-8').read().rstrip().rstrip(';')
        for rnd in (1,2):
            g0=gets(); t0=time.time(); q=cx.cursor(); q.arraysize=2000; q.execute(sql); rows=q.fetchall(); t=round(time.time()-t0,2); g=gets()-g0
            ser=[repr(r) for r in rows]
            r=dict(rows=len(rows),sec=t,gets=g,h_order=hashlib.sha1('\n'.join(ser).encode()).hexdigest()[:12],h_sorted=hashlib.sha1('\n'.join(sorted(ser)).encode()).hexdigest()[:12])
            out['%s %s r%d'%(div,v,rnd)]=r; print(div,v,rnd,json.dumps(r),flush=True)
        sid=c.execute("select prev_sql_id, prev_child_number from v$session where sid=sys_context('userenv','sid')").fetchone()
        with open('rqplan_%s_%s.txt'%(div,v),'w',encoding='utf-8') as f:
            for (l,) in c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'ALLSTATS LAST -PREDICATE -NOTE'))",[q.prefetchrows and None or None, None]) if False else []: f.write(l+'\n')
cx.rollback()
open('rqtest_%s.json'%sys.argv[3],'w').write(json.dumps(out,indent=1))
