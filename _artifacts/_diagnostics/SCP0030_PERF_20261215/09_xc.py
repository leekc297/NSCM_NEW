"""품목 마스터 묶음(XC) 단독 비교. 조회만"""
import sys,time,hashlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=200000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("ALTER SESSION SET STATISTICS_LEVEL=ALL")
BODY="""SELECT SC.ITEM_ID, MAX(SC.NICK_NAME) NICK_NAME, MAX(SC.EXC_YN) EXC_YN FROM (SELECT SA.DIVISION_ID, SA.ITEM_ID, MAX(SA.NICK_NAME) AS NICK_NAME
 , CASE WHEN MAX(CASE WHEN SB.CLASS_ID IS NOT NULL AND SA.ACTIVE_FLAG = 'N' THEN 1 ELSE 0 END) = 1 AND MAX(CASE WHEN SB.CLASS_ID IS NOT NULL AND SA.ACTIVE_FLAG = 'Y' THEN 1 ELSE 0 END) = 0 THEN 'Y' END AS EXC_YN
 FROM SCM_MST_ITEM_SN SA, SCM_MST_ITEM_CLASS_SN SB WHERE SA.ITEM_CLASS = SB.CLASS_ID(+) AND {X} AND SB.USE_FLAG(+) = 'Y' GROUP BY SA.DIVISION_ID, SA.ITEM_ID) SC GROUP BY SC.ITEM_ID ORDER BY 1"""
V={'A_EXISTS':"EXISTS (SELECT 1 FROM SCP_MST_BOD_ITEM SD WHERE SD.ITEM_ID = SA.ITEM_ID)",
   'B_IN_GRP':"SA.ITEM_ID IN (SELECT SD.ITEM_ID FROM SCP_MST_BOD_ITEM SD GROUP BY SD.ITEM_ID)"}
for r in range(2):
  for n,x in V.items():
    t=time.time(); k.execute(BODY.format(X=x)); rows=k.fetchall(); e=time.time()-t
    print(n,r,f'{e:.2f}s',len(rows),hashlib.md5(str(rows).encode()).hexdigest()[:8],flush=True)
    if r==1:
        k.execute("SELECT PREV_SQL_ID,PREV_CHILD_NUMBER FROM V$SESSION WHERE SID=SYS_CONTEXT('USERENV','SID')"); s,ch=k.fetchone()
        k.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:s,:c,'ALLSTATS LAST'))",s=s,c=ch)
        for (l,) in k.fetchall():
            if l.startswith('|'): print('  ',l[:150])
