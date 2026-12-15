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

ck = calc
r1 = ("                            FROM GT_SCP0098_MEAS_CAPA M\n                           WHERE EXISTS",
      "                               , KK.KID\n                            FROM GT_SCP0098_MEAS_CAPA M\n                               , ( SELECT ROWNUM AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK\n                           WHERE KK.DIVISION_ID = M.DIVISION_ID AND KK.PLANT_ID = M.PLANT_ID AND KK.FACTORY_ID = M.FACTORY_ID AND KK.OPERATION_ID = M.OPERATION_ID AND KK.LINE_ID = M.LINE_ID AND KK.ITEM_ID = M.ITEM_ID\n                             AND EXISTS")
assert ck.count(r1[0])==1; ck=ck.replace(r1[0],r1[1])
r2=("                      , M.VALUE\n                      , D.MEASURE","                      , M.VALUE\n                      , M.KID\n                      , D.MEASURE")
assert ck.count(r2[0])==1; ck=ck.replace(r2[0],r2[1])
r3=("        SELECT A.DIVISION_ID\n","        SELECT A.KID, A.DIVISION_ID\n")
ck=ck.replace(r3[0],r3[1],1)
pk1='select count(*) from (select * from (select KID, BASIS_YYYYMMDD, VALUE from (%s)) pivot (max(value) for basis_yyyymmdd in (%s)))' % (ck,pin)
p7='select count(*) from (select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)))' % (src,pin)
full1='select %s from (select * from (select KID, BASIS_YYYYMMDD, VALUE from (%s)) pivot (max(value) for basis_yyyymmdd in (%s))) P, (SELECT ROWNUM AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z) KK where KK.KID=P.KID' % ('KK.DIVISION_ID,KK.PLANT_ID,KK.FACTORY_ID,KK.OPERATION_ID,KK.LINE_ID,KK.ITEM_ID,'+','.join('P.'+al for _,al in days), ck, pin)
fullo='select DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,%s from (select * from (%s) pivot (max(value) for basis_yyyymmdd in (%s)))' % (','.join(al for _,al in days), src, pin)
for i in range(2):
    for nm,q in (('p7',p7),('pk1',pk1)):
        t0=time.time(); k=cx.cursor(); k.execute(q); r=k.fetchall(); print(i,nm,round(time.time()-t0,2),r,flush=True)
    res={}
    for nm,q in (('fullo',fullo),('full1',full1)):
        t0=time.time(); k=cx.cursor(); k.arraysize=500; k.execute(q); r=sorted(k.fetchall(), key=lambda x: tuple(str(v) for v in x[:6])); res[nm]=hashlib.sha1(repr(r).encode()).hexdigest()[:10]; print(i,nm,round(time.time()-t0,2),len(r),res[nm],flush=True)
