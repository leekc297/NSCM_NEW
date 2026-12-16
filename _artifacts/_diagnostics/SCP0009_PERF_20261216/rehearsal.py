# 클라우드 패키지 리허설: 사내 SCM_MGR 에 사본 PKG_SCP0009_ZC(클라우드 기준본) 생성 → 적용 → 재실행(SKIP) → 되돌림 → 삭제
import sys, io, re
sys.path.insert(0, '_artifacts/_diagnostics'); sys.stdout.reconfigure(encoding='utf-8')
import ora, oracledb
D = '_artifacts/_diagnostics/SCP0009_PERF_20261216/'
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); cur = c.cursor()
cur.callproc('DBMS_OUTPUT.ENABLE', [None])
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
def ren(s): return re.sub(r'\bPKG_SCP0009\b', 'PKG_SCP0009_ZC', s, count=1).rstrip().rsplit('END PKG_SCP0009;', 1)[0] + 'END PKG_SCP0009_ZC;'
spec = io.open(D + 'spec_before.sql', encoding='utf-8').read().strip()
spec = re.sub(r'\bPKG_SCP0009\b', 'PKG_SCP0009_ZC', spec, count=1).rsplit('END PKG_SCP0009', 1); spec = spec[0] + 'END PKG_SCP0009_ZC' + spec[1]
cb = io.open(D + 'cloud_body_before.sql', encoding='utf-8').read(); ca = io.open(D + 'cloud_body_after.sql', encoding='utf-8').read()
def out():
    v = cur.var(str); s = cur.var(int); r = []
    while True:
        cur.callproc('DBMS_OUTPUT.GET_LINE', (v, s))
        if s.getvalue() != 0: break
        r.append(v.getvalue())
    return r
def live():
    cur.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SCP0009_ZC' AND TYPE='PACKAGE BODY' ORDER BY LINE")
    return ''.join(r[0] for r in cur.fetchall())
n = lambda s: '\n'.join(x.rstrip() for x in s.replace('\r','').split('\n')).strip()
def st():
    cur.execute("SELECT OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0009_ZC' ORDER BY 1"); return cur.fetchall()
def run(f):
    sql = io.open(D + f, encoding='utf-8').read().strip()
    assert sql.endswith('/'); sql = sql[:-1].strip()
    try: cur.execute(sql); ok = 'OK'
    except Exception as e: ok = 'EXC ' + str(e).split('\n')[0]
    print(f, ok, out())
try:
    cur.execute('CREATE OR REPLACE ' + spec)
    cur.execute('CREATE OR REPLACE ' + ren(cb))
    print('사본 생성', st(), '기준본 같음', n(live()) == n(ren(cb)))
    run('rehearsal_fw.sql'); print('적용 뒤', st(), '수정본 같음', n(live()) == n(ren(ca)))
    run('rehearsal_fw.sql')
    run('rehearsal_rv.sql'); print('되돌림 뒤', st(), '기준본 같음', n(live()) == n(ren(cb)))
    run('rehearsal_rv.sql')
finally:
    for t in ('PACKAGE BODY', 'PACKAGE'):
        try: cur.execute('DROP %s PKG_SCP0009_ZC' % t)
        except Exception as e: pass
    cur.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0009_ZC'"); print('사본 남음', cur.fetchone()[0])
    cur.execute("SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SCP0009' ORDER BY OBJECT_TYPE"); print('원본 PKG_SCP0009', cur.fetchall())
