import sys, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
Q=open('pivot_sql_d52.sql',encoding='utf-8').read()
i=Q.index('PIVOT'); a=Q.index('FROM (         SELECT A.KID')+6
b=Q.rfind(') A',0,i)
src=Q[a:b]
print(repr(src[-200:]))
c=cx.cursor()
t0=time.time()
c.execute("select count(*), count(distinct kid), count(distinct basis_yyyymmdd), sum(case when value is null then 1 else 0 end), sum(case when value=0 then 1 else 0 end), count(distinct kid||'|'||basis_yyyymmdd) from ("+src+")")
print('cells', c.fetchone(), round(time.time()-t0,2))
c.execute("select count(*) from (SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA)"); print('KK', c.fetchone())
c.execute("select measure, count(*) from ("+src+") group by measure"); print(c.fetchall())
