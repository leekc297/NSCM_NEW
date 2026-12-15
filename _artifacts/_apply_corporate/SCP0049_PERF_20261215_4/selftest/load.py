# PKG_SCP0049.P_GET_CAPA 를 N초 동안 쉬지 않고 호출(화면 사용 흉내)
import sys,time; sys.path.insert(0,r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0,r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_4')
import dbconn, eq_check
cx=dbconn.connect('tobe',write=True); cur=cx.cursor(); cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); cur.execute('ALTER SESSION DISABLE COMMIT IN PROCEDURE')
kw=dict(eq_check.BASE); kw.update(P_DIVISION_ID='40', P_GROUP='ALL'); end=time.time()+float(sys.argv[1]); n=0
while time.time()<end:
    t=time.time(); r=eq_check.run(cur,kw); cx.rollback(); n+=1; print(time.strftime('%H:%M:%S'), n, r['proc_s'], r['fetch_s'], flush=True)
