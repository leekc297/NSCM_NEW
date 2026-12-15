import sys,subprocess,os,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor()
def v(): k.execute("SELECT VISIBILITY,STATUS FROM ALL_INDEXES WHERE OWNER='SCM_MGR' AND INDEX_NAME='IDX_DM_PLN_MKT_FCST_N4'"); return k.fetchone()
def m(t): r=subprocess.run([sys.executable,'05_measure.py',t,'PK81,PK82,CE81,CE40,PK81W,PK82W','3'],capture_output=True,text=True,timeout=150); print('\n'.join(x[:80] for x in r.stdout.split('\n') if ' #3 ' in x or '오류' in x),r.stderr[-300:],flush=True)
print('전',v()); m('IDXY')
try: k.execute('ALTER INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 INVISIBLE'); print('숨김',v()); m('IDXN')
finally: k.execute('ALTER INDEX SCM_MGR.IDX_DM_PLN_MKT_FCST_N4 VISIBLE'); print('되돌림',v())
