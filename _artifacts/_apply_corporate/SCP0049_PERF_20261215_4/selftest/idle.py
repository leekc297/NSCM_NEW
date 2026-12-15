# P_GET_CAPA 1회 호출 뒤 커서 닫고 N초 쉼(연결 풀 대기 세션 흉내)
import sys,time; sys.path.insert(0,r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0,r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, eq_check
cx=dbconn.connect('tobe',write=True); cur=cx.cursor(); cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
kw=dict(eq_check.BASE); r=eq_check.run(cur,kw); cx.rollback(); print(time.strftime('%H:%M:%S'),'called',r['proc_s'],flush=True); time.sleep(float(sys.argv[1])); print(time.strftime('%H:%M:%S'),'end',flush=True)
