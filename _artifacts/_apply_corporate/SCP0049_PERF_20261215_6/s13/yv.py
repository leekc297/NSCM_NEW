import sys,time,hashlib; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
for ds in ('2','0'):
  c.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = '+ds)
  for div,grp in (('81','A'),('40','ALL')):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div,P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); rc[0].getvalue().fetchall()
    body="""SELECT {h} YE.DIVISION_ID, YE.COMPANY_ID, YE.SITE_ID, YE.PLANT_ID, YE.FACTORY_ID, YE.LINE_ID, YE.OPERATION_ID, YE.ITEM_ID, YE.MONTH, ROUND(YE.YIELD * 100, 2)
      FROM SCM_MST_YIELD_SN YE, GT_SCP0049_STD_ITEM_YIELD I
     WHERE YE.DIVISION_ID = I.DIVISION_ID AND YE.COMPANY_ID = I.COMPANY_ID AND YE.SITE_ID = I.SITE_ID AND YE.PLANT_ID = I.PLANT_ID
       AND YE.FACTORY_ID = I.FACTORY_ID AND YE.OPERATION_ID = I.OPERATION_ID AND YE.LINE_ID = I.LINE_ID AND YE.ITEM_ID = I.ITEM_ID
       AND YE.MONTH >= :s AND YE.MONTH <= :e"""
    for k in range(3):
      for n,h in (('old',''),('new','/*+ LEADING(I YE) USE_HASH(YE) FULL(YE) */')):
        q=cx.cursor(); q.arraysize=5000; t=time.time(); q.execute(body.format(h=h),s='202612',e='202712'); rows=q.fetchall(); el=time.time()-t
        print('ds',ds,div,grp,n,'%.3fs'%el,len(rows),hashlib.md5(repr(sorted(rows)).encode()).hexdigest()[:10],flush=True)
    cx.rollback()
