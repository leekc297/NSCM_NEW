import sys, time, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
c=cx.cursor()
c.execute("select sql_fulltext from v$sql where sql_id='bfkzm9gwy8419' and rownum=1"); T=c.fetchone()[0].read()
a=T.index("        SELECT A.DIVISION_ID\n             , A.PLANT_ID")
e=T.index("XA 달력 결합은 기준 표 D 로 옮김 */", a)+len("XA 달력 결합은 기준 표 D 로 옮김 */")
calc=T[a:e]
p0=T.index('PIVOT ( MAX(VALUE)'); p1=T.index(') ) ) XP', p0)
pin=T[T.index('IN (',p0)+4:p1]
Q={
 'rows_only': 'select count(*) from (%s)' % calc,
 'case_eval': 'select count(*), sum(value) from (%s)' % calc,
 'pivot_cnt': 'select count(*) from (select * from (select DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,MEASURE MEASURE_UI,ITEM_ID,BASIS_YYYYMMDD,VALUE from (%s)) pivot (max(value) for basis_yyyymmdd in (%s)))' % (calc,pin),
 'pivot_fetch': 'select * from (select DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,MEASURE MEASURE_UI,ITEM_ID,BASIS_YYYYMMDD,VALUE from (%s)) pivot (max(value) for basis_yyyymmdd in (%s))' % (calc,pin),
 'full': T,
}
for i in range(3):
    for nm,q in Q.items():
        t0=time.time(); k=cx.cursor(); k.arraysize=500; k.execute(q); n=len(k.fetchall()); print(i,nm,round(time.time()-t0,2),n,flush=True)
