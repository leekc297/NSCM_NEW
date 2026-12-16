import sys,subprocess,hashlib,os
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
env={}
for l in open(r'C:/Projects/NSCM/.env.asis',encoding='utf-8'):
    if '=' in l and not l.startswith('#'): k,v=l.strip().split('=',1); env[k]=v.strip().strip('"')
def h():
    cx=dbconn.connect('tobe'); c=cx.cursor()
    t=''.join(r[0] for r in c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line"))
    st=c.execute("select status,to_char(last_ddl_time,'HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'").fetchone()
    mk={m:t.count(m) for m in ('[E20261215-SCP0049LTYRS]','[E20261215-SCP0049HJS]','[E20261215-SCP0049LOC3]')}
    return hashlib.sha1(t.encode()).hexdigest()[:12],st,mk
if sys.argv[1]=='hash': print(h()); sys.exit()
cs=f"{env['TOBE_DB_USER']}/\"{env['TOBE_DB_PASS']}\"@//{env['TOBE_DB_HOST']}:{env['TOBE_DB_PORT']}/{env['TOBE_DB_PDB']}"
r=subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe','-S','-L',cs,'@'+sys.argv[1]],capture_output=True,timeout=int(sys.argv[2]) if len(sys.argv)>2 else 900,cwd=os.getcwd(),env={**os.environ,'NLS_LANG':'KOREAN_KOREA.AL32UTF8'})
open(sys.argv[1]+'.out','wb').write(r.stdout+r.stderr); print('rc',r.returncode); print(h())
