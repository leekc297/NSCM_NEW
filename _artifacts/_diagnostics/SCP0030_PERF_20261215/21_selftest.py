"""이관 10_PATCH, 90, 95, 99 자체 검증: 시험 패키지 PKG_SCP0030_PT(적용 전 원문)에 대해 실행"""
import sys,os,subprocess,pathlib,glob,re,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; R=H/'run'; P=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0030_PERF_CLOUD_20261215/A_DB')
exe=sorted(glob.glob(r'C:\oracle\instantclient_*\sqlplus.exe'))[-1]; u,p,d=ora.conn_info(); env=dict(os.environ,NLS_LANG='KOREAN_KOREA.AL32UTF8')
c=oracledb.connect(user=u,password=p,dsn=d); k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL"); assert k.fetchone()[0]=='ZIOUI1'
rd=lambda f:open(H/f,encoding='utf-8',newline='').read()
sp=rd('PKG_SCP0030.SPEC.ASIS.sql').replace('PACKAGE PKG_SCP0030','PACKAGE PKG_SCP0030_PT',1).replace('END PKG_SCP0030;','END PKG_SCP0030_PT;')
bd=lambda f:rd(f).replace('PACKAGE BODY PKG_SCP0030','PACKAGE BODY PKG_SCP0030_PT',1).replace('END PKG_SCP0030;','END PKG_SCP0030_PT;')
k.execute('CREATE OR REPLACE '+sp); k.execute('CREATE OR REPLACE '+bd('PKG_SCP0030.BODY.ASIS.sql'))
def body(): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0030_PT' AND TYPE='PACKAGE BODY' ORDER BY LINE"); return ''.join(r[0] for r in k.fetchall())
print('PT 원문 == ASIS', body()==bd('PKG_SCP0030.BODY.ASIS.sql'))
def run(f):
    s=(P/f).read_text(encoding='utf-8').replace('PKG_SCP0030','PKG_SCP0030_PT').replace('ZB_SCP0030_PERF_20261215','ZB_SCP0030PT_TEST_20261215').replace('SCP0030_PERF_CHECK_20261215_RESULT','T95_RESULT').replace('SCP0030_CLOUD_BODY_20261215','T05_BODY')
    t=R/('T'+f); t.write_text(s.rstrip()+'\nEXIT\n',encoding='utf-8',newline='\n')
    r=subprocess.run([exe,'-S','-L',f'{u}/"{p}"@{d}','@'+t.name],cwd=R,env=env,capture_output=True,timeout=280,stdin=subprocess.DEVNULL)
    out=r.stdout.decode('utf-8','replace'); (R/(t.stem+'.log')).write_text(out,encoding='utf-8')
    bad=[l for l in out.splitlines() if l.startswith(('ORA-','PLS-','SP2-'))]
    print(f, 'rc',r.returncode,'오류줄',len(bad),bad[:3]); return out
o=run('00_PRECHECK.sql'); print([l for l in o.splitlines() if 'PACKAGE' in l])
o=run('10_PATCH.sql'); print([l for l in o.splitlines() if l.startswith('[') or '컴파일' in l])
print('적용 뒤 PT == TOBE', body()==bd('PKG_SCP0030.BODY.TOBE.sql'))
o=run('10_PATCH.sql'); print('재실행',[l for l in o.splitlines() if l.startswith('[') or '컴파일' in l])
o=run('90_VERIFY.sql'); print([l for l in o.splitlines() if l.startswith('[') or 'PACKAGE' in l or 'PKG_' in l])
o=run('95_PERF_CHECK.sql'); print([l for l in o.splitlines() if l.startswith('[')]); print('95 계획 줄',sum(1 for l in o.splitlines() if l.startswith('|')), (R/'T95_RESULT.log').exists())
o=run('99_ROLLBACK.sql'); print([l for l in o.splitlines() if l.startswith('[')])
print('원복 뒤 PT == ASIS', body()==bd('PKG_SCP0030.BODY.ASIS.sql'))
o=run('05_SOURCE_DUMP.sql'); print('05 줄',sum(1 for _ in open(R/'T05_BODY.txt',encoding='utf-8')))
k.execute('DROP TABLE SCM_MGR.ZB_SCP0030PT_TEST_20261215 PURGE'); k.execute('DROP PACKAGE SCM_MGR.PKG_SCP0030_PT'); print('시험 객체 삭제')
