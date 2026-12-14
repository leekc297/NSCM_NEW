import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
base="""SELECT /*+ gather_plan_statistics %s */ COUNT(*), SUM(A.QTY)
  FROM DM_PLN_MKT_FCST A, SCM_MST_SITE B, SCM_MST_SITE C
 WHERE A.DIVISION_ID = B.DIVISION_ID AND A.ATTRIBUTE10 = B.SCM_SITE_ID AND B.SITE_TYPE='PLANT' AND B.OPERATION_GROUP='W' AND B.VALID_YN='Y'
   AND A.DIVISION_ID = C.DIVISION_ID AND A.SCM_SITE_ID = C.SCM_SITE_ID AND C.SITE_TYPE='SALES' AND C.VALID_YN='Y'
   AND A.MEASURE='MKT_FCST' AND A.YYYYMMDD >= :f AND A.YYYYMMDD <= :t AND NVL(C.ATTRIBUTE2,'N')='Y' AND A.QTY>0 AND A.DIVISION_ID=:d"""
for tag,h in (('default',''),('N1','INDEX(A IDX_DM_PLN_MKT_FCST_N1)')):
  for d in ('81','82'):
    t0=time.time(); c.execute(base%h,f='20261209',t='20270317',d=d); r=c.fetchall(); el=time.time()-t0
    c.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))"); p=[x[0] for x in c.fetchall()]
    top=[l for l in p if '|   0 |' in l or '|   1 |' in l or 'MKT_FCST' in l]
    print(tag,d,r,'%.2fs'%el); [print('   ',l[:170]) for l in top]
