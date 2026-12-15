# PKG_SCP0049 를 쓰는 한 호출을 N초 이어 감(오래 걸리는 화면 조회 흉내)
import sys,time; sys.path.insert(0,r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe',write=True); cur=cx.cursor(); cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
print(time.strftime('%H:%M:%S'),'start',flush=True)
cur.execute("""DECLARE r1 SYS_REFCURSOR; r2 SYS_REFCURSOR; r3 SYS_REFCURSOR; r4 SYS_REFCURSOR;
BEGIN PKG_SCP0049.P_GET_DAY_RANGE(P_CREATED_BY=>'minyonglee1', P_MONTH=>1, O_RC=>r1, O_RESULT_CURSOR=>r2); DBMS_SESSION.SLEEP(:s); END;""", s=int(sys.argv[1]))
print(time.strftime('%H:%M:%S'),'end',flush=True)
