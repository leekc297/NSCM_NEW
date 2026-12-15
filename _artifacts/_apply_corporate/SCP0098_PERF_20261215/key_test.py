import sys, time, io, re, hashlib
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
days=re.findall(r"'(D_\d{8})' AS (D_\d{8})", pin)
K='DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,MEASURE_UI,ITEM_ID'
src='select DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,MEASURE MEASURE_UI,ITEM_ID,BASIS_YYYYMMDD,VALUE from (%s)' % calc
one='select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)) order by %s' % (src,pin,K)
s1=', '.join("MAX(CASE WHEN SUBSTR(BASIS_YYYYMMDD,9,2) = '%02d' THEN VALUE END) AS DD%02d" % (d,d) for d in range(1,32))
s2=', '.join("MAX(CASE WHEN YM = '%s' THEN DD%s END) AS %s" % (al[2:8], al[8:10], al) for _,al in days)
two='select %s, %s from (select %s, SUBSTR(BASIS_YYYYMMDD,3,6) YM, %s from (%s) group by %s, SUBSTR(BASIS_YYYYMMDD,3,6)) group by %s order by %s' % (K,s2,K,s1,src,K,K,K)
# 2단계 대안: 1단계도 PIVOT 사용
pin31=', '.join("'%02d' AS DD%02d" % (d,d) for d in range(1,32))
two_p='select %s, %s from (select * from (select %s, SUBSTR(BASIS_YYYYMMDD,3,6) YM, SUBSTR(BASIS_YYYYMMDD,9,2) DD, VALUE from (%s)) pivot (max(value) for DD in (%s))) group by %s order by %s' % (K,s2,K,src,pin31,K,K)

# 숫자 키: M 쪽 키에 번호를 붙여 피벗한 뒤 키 되붙임
kid = calc.replace("FROM GT_SCP0098_MEAS_CAPA M\n", "FROM GT_SCP0098_MEAS_CAPA M\n",1)
srcn='select KID, BASIS_YYYYMMDD, VALUE from (select DENSE_RANK() OVER (ORDER BY DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,MEASURE,ITEM_ID) KID, BASIS_YYYYMMDD, VALUE from (%s))' % calc
pk='select count(*) from (select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)))' % (srcn,pin)
p7='select count(*) from (select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)))' % (src,pin)
p2='select count(*) from (select * from (select ITEM_ID, LINE_ID, BASIS_YYYYMMDD, VALUE from (%s)) pivot (max(value) for basis_yyyymmdd in (%s)))' % (calc,pin)
p31='select count(*) from (select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)))' % (src, ','.join(pin.split(',')[:31]))
for i in range(2):
    for nm,q in (('p7',p7),('p2',p2),('pk_rank',pk),('p7_31cols',p31)):
        t0=time.time(); k=cx.cursor(); k.execute(q); r=k.fetchall(); print(i,nm,round(time.time()-t0,2),r,flush=True)
