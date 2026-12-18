# -*- coding: utf-8 -*-
"""사내 SCP_MST_TACT_TIME_EXCEPT 읽기 오류 블록(23번 파일)만 뺀 사본 SCM_MGR.ZT_TACT_EXCEPT 생성(시험 전용).
익스텐트 단위 ROWID 범위로 복사, 오류 범위는 반으로 나눠 블록 1개까지 좁힘"""
import sys, datetime
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check'); import perf_check as P
t,c=P.connect(); c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
print(datetime.datetime.now().strftime('%H:%M:%S'), flush=True)
c.execute("SELECT DATA_OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='SCP_MST_TACT_TIME_EXCEPT' AND OBJECT_TYPE='TABLE'"); dobj=c.fetchone()[0]
c.execute("SELECT E.RELATIVE_FNO, E.BLOCK_ID, E.BLOCKS FROM DBA_EXTENTS E WHERE E.OWNER='SCM_MGR' AND E.SEGMENT_NAME='SCP_MST_TACT_TIME_EXCEPT' ORDER BY E.FILE_ID, E.BLOCK_ID")
ext=c.fetchall(); print('extents', len(ext), 'blocks', sum(e[2] for e in ext), flush=True)
c.execute("SELECT COUNT(*) FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME='ZT_TACT_EXCEPT'")
if c.fetchone()[0]: c.execute("DROP TABLE SCM_MGR.ZT_TACT_EXCEPT PURGE")
c.execute("CREATE TABLE SCM_MGR.ZT_TACT_EXCEPT AS SELECT * FROM SCP_MST_TACT_TIME_EXCEPT WHERE 1=0")
bad=[]
def cp(rf, b0, b1):
    try:
        c.execute(f"INSERT INTO SCM_MGR.ZT_TACT_EXCEPT SELECT /*+ ROWID(E) */ * FROM SCP_MST_TACT_TIME_EXCEPT E WHERE ROWID BETWEEN DBMS_ROWID.ROWID_CREATE(1,{dobj},{rf},{b0},0) AND DBMS_ROWID.ROWID_CREATE(1,{dobj},{rf},{b1},32767)")
    except Exception as ex:
        if 'ORA-01115' not in str(ex) and 'ORA-01578' not in str(ex): raise
        if b0 == b1: bad.append((rf, b0)); return
        m=(b0+b1)//2; cp(rf,b0,m); cp(rf,m+1,b1)
for rf,b,n in ext: cp(rf,b,b+n-1)
t.commit()
print('bad blocks', bad, flush=True)
c.execute("SELECT COUNT(*), SUM(CASE WHEN DIVISION_ID='40' THEN 1 ELSE 0 END) FROM SCM_MGR.ZT_TACT_EXCEPT"); print('copy rows, 40', c.fetchone())
c.execute("SELECT COUNT(*), SUM(CASE WHEN DIVISION_ID='40' THEN 1 ELSE 0 END) FROM (SELECT /*+ INDEX_FFS(E) */ DIVISION_ID FROM SCP_MST_TACT_TIME_EXCEPT E WHERE DIVISION_ID IS NOT NULL)"); print('orig rows by index, 40', c.fetchone())
print(datetime.datetime.now().strftime('%H:%M:%S'))
