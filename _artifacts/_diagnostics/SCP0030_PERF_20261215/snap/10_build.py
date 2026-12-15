"""시험 표 ZT_SCP0030_SNAP(결과 미리 만들기, 정렬 번호 순 IOT), ZT_SCP0030_EXC(품목 제외) 생성. 적재 시간 측정. 사내 ZIOUI1"""
import sys,time,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=280000; k=c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
for t in ('ZT_SCP0030_SNAP','ZT_SCP0030_EXC','ZT_SCP0030_SNAP_H'):
    k.execute("SELECT COUNT(*) FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME=:t",t=t)
    if k.fetchone()[0]: k.execute(f'DROP TABLE SCM_MGR.{t} PURGE')
q=(H/'q_snap.sql').read_text(encoding='utf-8'); e=(H/'q_exc.sql').read_text(encoding='utf-8')
t0=time.time(); k.execute("CREATE TABLE SCM_MGR.ZT_SCP0030_SNAP NOLOGGING AS SELECT * FROM ("+q+") ORDER BY SORT_NO"); print(f'적재(정렬 번호 순) {time.time()-t0:.2f}s')
k.execute("SELECT COUNT(*), COUNT(DISTINCT SORT_NO) FROM SCM_MGR.ZT_SCP0030_SNAP"); print('행',k.fetchone())
t0=time.time(); k.execute("CREATE TABLE SCM_MGR.ZT_SCP0030_EXC AS "+e); print(f'제외 표 {time.time()-t0:.2f}s')
k.execute("CREATE INDEX SCM_MGR.IX_ZT_SCP0030_EXC ON SCM_MGR.ZT_SCP0030_EXC (ITEM_ID, DIVISION_ID)")
k.execute("SELECT COUNT(*) FROM SCM_MGR.ZT_SCP0030_EXC"); print('제외 행',k.fetchone())
for t in ('ZT_SCP0030_SNAP','ZT_SCP0030_EXC'): k.callproc('DBMS_STATS.GATHER_TABLE_STATS',['SCM_MGR',t])
k.execute("SELECT SEGMENT_NAME,ROUND(BYTES/1048576,1) FROM DBA_SEGMENTS WHERE OWNER='SCM_MGR' AND SEGMENT_NAME LIKE '%ZT_SCP0030%'"); print('크기MB',k.fetchall())
