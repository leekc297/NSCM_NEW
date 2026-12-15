# -*- coding: utf-8 -*-
import sys, time, json, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
D=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/s10/'
vars_=sys.argv[2].split(',')
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
for s in ('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR','ALTER SESSION DISABLE COMMIT IN PROCEDURE','ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0','ALTER SESSION SET STATISTICS_LEVEL = ALL'): c.execute(s)
def gets(): return c.execute("select s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name='session logical reads'").fetchone()[0]
out={}
for div in sys.argv[1].split(','):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div, P_GROUP='ALL', O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=kw); rc[0].getvalue().fetchall()
    print(div,'GT_TACT',c.execute('select count(*), count(distinct division_id) from GT_SCP0049_STD_ITEM_TACT').fetchone(),flush=True)
    for v in vars_:
        sql=open(D+'rq_%s.sql'%v,encoding='utf-8').read().rstrip().rstrip(';')
        for rnd in (1,2,3):
            g0=gets(); t0=time.time(); q=cx.cursor(); q.arraysize=5000; q.execute(sql); rows=q.fetchall(); t=round(time.time()-t0,2); g=gets()-g0
            ser=[repr(r) for r in rows]
            r=dict(rows=len(rows),sec=t,gets=g,h_sorted=hashlib.sha1('\n'.join(sorted(ser)).encode()).hexdigest()[:12])
            out['%s %s r%d'%(div,v,rnd)]=r; print(div,v,rnd,json.dumps(r),flush=True)
        sid,ch=c.execute("select prev_sql_id, prev_child_number from v$session where sid=sys_context('userenv','sid')").fetchone()
        # prev_sql is gets(); find by text instead
        sid=c.execute("select sql_id from v$sql where sql_fulltext like :1 and rownum=1 order by last_active_time desc",[sql[:20]+'%']).fetchone()
        with open(D+'planALL2_%s_%s.txt'%(div,v),'w',encoding='utf-8') as f:
            if sid:
                for (l,) in c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,null,'ALLSTATS LAST -NOTE'))",[sid[0]]): f.write(l+'\n')
cx.rollback()
open(D+'tt_%s.json'%sys.argv[3],'w').write(json.dumps(out,indent=1))
