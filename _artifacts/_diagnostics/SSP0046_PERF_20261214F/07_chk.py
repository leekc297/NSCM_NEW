import sys,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=25000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.outputtypehandler=lambda cu,m: cu.var(oracledb.DB_TYPE_LONG,arraysize=cu.arraysize) if m.type_code==oracledb.DB_TYPE_CLOB else None
def q(t,s):
    try: k.execute(s); print('##',t); [print('  ',r) for r in k.fetchmany(60)]
    except Exception as e: print('##',t,'오류',e)
q('SALES 자동생성 사이트',"SELECT DIVISION_ID,COUNT(*),SUM(CASE WHEN NVL(ATTRIBUTE2,'N')='Y' THEN 1 ELSE 0 END) FROM SCM_MST_SITE WHERE SITE_TYPE='SALES' AND VALID_YN='Y' GROUP BY DIVISION_ID")
q('PLANT',"SELECT DIVISION_ID,OPERATION_GROUP,COUNT(*) FROM SCM_MST_SITE WHERE SITE_TYPE='PLANT' AND VALID_YN='Y' GROUP BY DIVISION_ID,OPERATION_GROUP ORDER BY 1,2")
q('인덱스',"SELECT TABLE_NAME,INDEX_NAME,LISTAGG(COLUMN_NAME,',') WITHIN GROUP(ORDER BY COLUMN_POSITION) FROM ALL_IND_COLUMNS WHERE TABLE_OWNER='SCM_MGR' AND TABLE_NAME IN('DM_PLN_MKT_FCST','SSP_ANL_SHIP_CONFIRM','SCP_MST_BOD_N','SCP_MST_BOD') GROUP BY TABLE_NAME,INDEX_NAME ORDER BY 1,2")
q('객체 종류',"SELECT OBJECT_NAME,OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND (OBJECT_NAME LIKE 'SCP_MST_BOD%')")
q('의존',"SELECT REFERENCED_TYPE,REFERENCED_NAME FROM ALL_DEPENDENCIES WHERE OWNER='SCM_MGR' AND NAME='SCP_MST_BOD_N_V'")
k.execute("SELECT TEXT FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME='SCP_MST_BOD_N_V'"); t=k.fetchone()[0]; open('SCP_MST_BOD_N_V.sql','w',encoding='utf-8').write(t); print(len(t))
