# -*- coding: utf-8 -*-
"""SCP0049 클라우드 임시 표 인덱스 유지 비용: 보이는 인덱스 / INVISIBLE / UNUSABLE / 인덱스 없음 (사내 ZIOUI1, temp_undo FALSE = 클라우드 값)
시험 표 ZZ_GT49_* 는 끝에 삭제."""
import sys, time, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, oracledb
from eq_check import BASE
ST=['session logical reads','redo size','undo change vector size','CPU used by this session']
IXC='DIVISION_ID, COMPANY_ID, SITE_ID, PLANT_ID, FACTORY_ID, LINE_ID, ELECTRODE_TYPE, OPERATION_ID, LOSS_CODE, ITEM_ID'
def stats(c):
    return dict(c.execute("select n.name,s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name in (%s)"%','.join("'%s'"%x for x in ST)).fetchall())
T={'VISIBLE':'ZZ_GT49_V','INVISIBLE':'ZZ_GT49_I','UNUSABLE':'ZZ_GT49_U','NOIX':'ZZ_GT49_N'}
adm=dbconn.connect('tobe',write=True); a=adm.cursor(); out={}
for k,t in T.items():
    try: a.execute('DROP TABLE SCM_MGR.%s PURGE'%t)
    except Exception: pass
    a.execute('CREATE GLOBAL TEMPORARY TABLE SCM_MGR.%s ON COMMIT PRESERVE ROWS AS SELECT * FROM SCM_MGR.GT_SCP0049_ALL WHERE 1=0'%t)
    if k!='NOIX': a.execute('CREATE INDEX SCM_MGR.%s_X ON SCM_MGR.%s (%s)'%(t,t,IXC))
a.execute('ALTER INDEX SCM_MGR.ZZ_GT49_I_X INVISIBLE')
try:
    a.execute('ALTER INDEX SCM_MGR.ZZ_GT49_U_X UNUSABLE'); out['unusable_ddl']='OK'
except Exception as e: out['unusable_ddl']=str(e).split('\n')[0]
out['ix_state']=a.execute("select index_name,status,visibility from all_indexes where owner='SCM_MGR' and index_name like 'ZZ_GT49%' order by 1").fetchall()
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET TEMP_UNDO_ENABLED = FALSE'); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
out['skip_unusable']=c.execute("select value from v$parameter where name='skip_unusable_indexes'").fetchone()[0]
rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
kw=dict(BASE); kw.update(P_DIVISION_ID='40', P_GROUP='A', O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
c.callproc('PKG_SCP0049.P_GET_CAPA', keyword_parameters=kw)
src=c.execute('select count(*) from GT_SCP0049_ALL').fetchone()[0]; out['src_rows']=src
for rnd in (1,2):
  for k,t in T.items():
    r={}
    for op,sql in (('INSERT','INSERT INTO %s SELECT * FROM GT_SCP0049_ALL'%t),('DELETE','DELETE FROM %s'%t)):
        s0=stats(c); t0=time.time()
        try:
            c.execute(sql); n=c.rowcount; s1=stats(c)
            r[op]=dict(rows=n,sec=round(time.time()-t0,2),**{x:s1[x]-s0[x] for x in ST})
        except Exception as e: r[op]=str(e).split('\n')[0]
    out['R%d_%s'%(rnd,k)]=r; print(rnd,k,json.dumps(r,ensure_ascii=False),flush=True)
cx.rollback(); cx.close()
for t in T.values(): a.execute('DROP TABLE SCM_MGR.%s PURGE'%t)
out['drop']='OK'; print(json.dumps({k:out[k] for k in ('unusable_ddl','ix_state','skip_unusable','src_rows','drop')},ensure_ascii=False,default=str))
open(r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/ix_mode_test.json','w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1,default=str))
