import sys,time; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
t=dbconn.connect('tobe'); t.call_timeout=60000; c=t.cursor()
if "inv" in sys.argv: c.execute("alter session set optimizer_use_invisible_indexes=TRUE")
SEL="""SELECT /*+ gather_plan_statistics */ A.DIVISION_ID, A.PROJECT_CODE, A.SCM_SITE_ID, A.ITEM_ID, A.FCST_TYPE, A.INCOTERMS, A.ATTRIBUTE10, A.YYYYMMDD, A.QTY, C.END_CUSTOMER, D.DEPT_NAME_KO
  FROM DM_PLN_MKT_FCST A %s , SCM_MST_SITE C, SCM_MST_SITE_ITEM_DEPT_V IB, SCM_MST_SSO_DEPT_INFO D
 WHERE %s
   AND A.DIVISION_ID = C.DIVISION_ID AND A.SCM_SITE_ID = C.SCM_SITE_ID AND C.SITE_TYPE = 'SALES' AND C.VALID_YN = 'Y'
   AND A.DIVISION_ID = IB.DIVISION_ID(+) AND A.SCM_SITE_ID = IB.SCM_SITE_ID(+) AND A.ITEM_ID = IB.ITEM_ID(+) AND IB.DEPT_ID = D.DEPT_ID(+)
   AND A.MEASURE = 'MKT_FCST' AND A.YYYYMMDD >= :f AND A.YYYYMMDD <= :t AND NVL(C.ATTRIBUTE2, 'N') = 'Y' AND A.QTY > 0 AND A.DIVISION_ID = :d"""
J=(", SCM_MST_SITE B","A.DIVISION_ID = B.DIVISION_ID AND A.ATTRIBUTE10 = B.SCM_SITE_ID AND B.SITE_TYPE = 'PLANT' AND B.OPERATION_GROUP = :g AND B.VALID_YN = 'Y'")
E=("","EXISTS (SELECT 1 FROM SCM_MST_SITE B WHERE B.DIVISION_ID = A.DIVISION_ID AND B.SCM_SITE_ID = A.ATTRIBUTE10 AND B.SITE_TYPE = 'PLANT' AND B.OPERATION_GROUP = :g AND B.VALID_YN = 'Y')")
for d,g,f,to in (('81','W','20261209','20270317'),('82','W','20261209','20270410'),('81','Z','20261209','20270317'),('40','Z','20261209','20270420'),('82','Z','20250601','20270801')):
  res={}
  for tag,(fr,wh) in (('join',J),('exists',E)):
    t0=time.time(); c.execute(SEL%(fr,wh),f=f,t=to,d=d,g=g); r=c.fetchall(); el=time.time()-t0
    c.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))"); p=[x[0] for x in c.fetchall()]
    tot=[l for l in p if '|   0 |' in l][0]; acc=[l[:150] for l in p if 'MKT_FCST' in l and '|' in l]
    res[tag]=sorted(map(repr,r)); print(d,g,tag,len(r),'%.2fs'%el,tot.split('|')[-5:-1] if tot else ''); [print('    ',x) for x in acc]
  print('   same rows:',res['join']==res['exists'])
