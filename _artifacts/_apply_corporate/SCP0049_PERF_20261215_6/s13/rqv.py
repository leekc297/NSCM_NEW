import sys,time,hashlib; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
div=sys.argv[1]; grp=sys.argv[2]
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
kw=dict(BASE); kw.update(P_DIVISION_ID=div,P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); rc[0].getvalue().fetchall()
sql=c.execute("select sql_fulltext from v$sqlarea where sql_id='43jr5f15xbhv2'").fetchone()
if not sql:
    sql=c.execute("select sql_fulltext from v$sqlarea where sql_text like '%SCP0049DS2%XA.DIVISION_ID%' and sql_text not like '%v$sqlarea%' order by last_active_time desc fetch first 1 rows only").fetchone()
base=sql[0].read(); open('rq_base.sql','w',encoding='utf-8').write(base)
OLD="""        ( SELECT A.USER_NAME
              , A.USER_ID
              , A.DEPT_ID
              , B.DEPT_NAME_KO
              , B.DEPT_NAME_EN
              , B.DEPT_NAME_CN
           FROM SCM_MST_SSO_USER_INFO A
              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
       ) C"""
import re
i=base.find('FROM SCM_MST_SSO_USER_INFO A'); print('found',i)
seg=base[base.rfind('( SELECT A.USER_NAME',0,i):base.find(') C',i)+3]
v1=base.replace(seg, seg.replace('WHERE A.DEPT_ID = B.DEPT_ID','WHERE A.DEPT_ID = B.DEPT_ID\n            AND A.USER_ID IN (SELECT M2.USER_ID_1 FROM SCM_MASTER_MANAGER_M_SN M2 WHERE M2.USER_ID_1 IS NOT NULL)'))
assert v1!=base
vars={'v0':base,'v1':v1}
def run(s):
    q=cx.cursor(); q.arraysize=1000; q.prefetchrows=1000
    t=time.time(); q.execute(s); rows=q.fetchall(); el=time.time()-t
    h=hashlib.md5(repr(rows).encode()).hexdigest()[:10]; hs=hashlib.md5(repr(sorted(rows,key=repr)).encode()).hexdigest()[:10]
    return el,len(rows),h,hs
for k in range(3):
    for n,s in vars.items():
        el,nr,h,hs=run(s); print(div,grp,n,'%.2fs'%el,nr,h,hs,flush=True)
cx.rollback()
