# -*- coding: utf-8 -*-
"""cloud_pkg R324 실행 계정 확인 자기 시험(VMO 20261201112954_SELF) — 사내 SCM_MGR 읽기 + 리허설(dry)"""
import os, sys, datetime, tempfile, shutil
ROOT = r'C:/Projects/NSCM'
sys.path.insert(0, os.path.join(ROOT, 'tools', 'CloudPkg'))
import cloud_pkg as cp  # noqa: E402
import patchgen  # noqa: E402

res = []
def ok(name, cond, info=''):
    res.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(info) if info else ''), flush=True)

c = cp.owner_conn(); cur = c.cur

def run_block(sql):
    cur.callproc('DBMS_OUTPUT.ENABLE', [None])
    err = None
    try:
        cur.execute(sql)
    except Exception as e:
        err = str(e).splitlines()[0]
    lines = []
    lv = cur.var(str); st = cur.var(int)
    while True:
        cur.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
        if st.getvalue() != 0:
            break
        lines.append(lv.getvalue() or '')
    return err, lines

ALL = ['CREATE TABLE', 'CREATE PROCEDURE', 'CREATE SEQUENCE', 'CREATE TYPE', 'CREATE VIEW']
e, l = run_block(cp.acct_guard(ALL, indent='', ok=True))
ok('1 SCM_MGR 정상 = 오류 없음·OK 줄', e is None and any(x.startswith('OK') for x in l), (e, l))
e, l = run_block(cp.acct_guard(['CREATE FAKEPRIV'], indent=''))
ok('2 없는 권한 = ORA-20981·STOP 줄', e and 'ORA-20981' in e and any('권한 없음' in x for x in l), (e, l))
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SYSTEM')
e, l = run_block(cp.acct_guard(ALL, indent=''))
ok('3 CURRENT_SCHEMA 다름 = ORA-20980·조치 줄', e and 'ORA-20980' in e and any('조치' in x for x in l), (e, l))
e, l = run_block(cp.acct_guard([], indent='', stop=False, ok=True))
ok('4 읽기 전용(00·90) = 오류 없음·WARN 줄', e is None and any(x.startswith('WARN') for x in l), (e, l))
cur.execute(f"SELECT COUNT(*) FROM (SELECT 1 X FROM DUAL) S0 WHERE {cp.GUARD_PRED}")
ok('5 30 META 조건 = 다른 스키마에서 0행', cur.fetchone()[0] == 0)
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
cur.execute(f"SELECT COUNT(*) FROM (SELECT 1 X FROM DUAL) S0 WHERE {cp.GUARD_PRED}")
ok('6 30 META 조건 = SCM_MGR 에서 1행', cur.fetchone()[0] == 1)

# 리허설 — 실제 생성기 함수로 파일을 만들고 rehearse() 실행
NAME = sys.argv[1] if len(sys.argv) > 1 else 'PKG_SSP0046'
cur.execute("SELECT TEXT FROM USER_SOURCE WHERE NAME = :n AND TYPE = 'PACKAGE' ORDER BY LINE", n=NAME)
src = ''.join(r[0] for r in cur.fetchall())
cur.execute("SELECT NVL(SUM(ORA_HASH(LINE || '~' || TEXT)), 0), COUNT(*) FROM USER_SOURCE WHERE NAME = :n AND TYPE = 'PACKAGE'", n=NAME)
h, n = cur.fetchone()
hh, ll = patchgen.expect_hash(cur, patchgen.norm(src))
line = next(x for x in patchgen.norm(src).split('\n') if x.strip() and patchgen.norm(src).count(x) == 1)
ctx = dict(ID='R324TEST', db='ZIOUI1', host='-', fetched='-', pkg='R324TEST', built=datetime.datetime.now(), tag='R324T', scope='full')
D = dict(code={(NAME, 'PACKAGE'): src}, srchash={(NAME, 'PACKAGE'): (h, n)},
         objects=[{'OBJECT_NAME': NAME, 'OBJECT_TYPE': 'PACKAGE', 'LAST_DDL': None}],
         grants=[], synonyms=[], tables={}, names=[NAME], deps=[], views={}, meta=[])
tmp = tempfile.mkdtemp(prefix='r324_'); os.makedirs(os.path.join(tmp, 'A_DB'))
W = lambda f, t: open(os.path.join(tmp, 'A_DB', f), 'w', encoding='utf-8', newline='\n').write(t)
W('00_PRECHECK_CLOUD.sql', cp.build_00(ctx, D, []))
b05, r99 = cp.build_05_99(ctx, D, [(NAME, 'PACKAGE')], [], [])
W('05_BACKUP_CLOUD.sql', b05)
b20, _ = cp.build_20(ctx, D, NAME, ['PACKAGE'])
W(f'20_PKG_{NAME}.sql', b20)
ctx2 = dict(ctx, scope='delta')
D2 = dict(D, patch={(NAME, 'PACKAGE'): {'kind': 'patch', 'hunks': [(line, line, 'R324 시험')], 'h': hh, 'l': ll, 'label': 'selftest'}})
b21, w21 = cp.build_20(ctx2, D2, NAME, ['PACKAGE'])
W(f'20_PKG_{NAME}_PATCH.sql', b21)
ok('7 patchgen 블록 안 확인 삽입', b21.count("RAISE_APPLICATION_ERROR(-20980") >= 2 and not w21, w21)
g40, _ = cp.build_40(ctx, D, set())
W('40_GRANT_R324TEST.sql', g40)
W('90_VERIFY.sql', cp.build_90(ctx, D, [(NAME, 'PACKAGE')], [], []))
W('99_ROLLBACK.sql', r99)
ok('8 05·20·40·99 블록 안 확인 삽입', all(x.count('-20980') >= 2 for x in (b05, b20, g40, r99)))
c.cx.close()
out = cp.rehearse(None, tmp, ctx, None)
for r in out:
    print('  REH', r['file'], 'stmts', r['stmts'], 'fail', r['fail'], '|', ' / '.join(r['notes'][:4])[:300], flush=True)
ok('9 rehearse() 실패 0', sum(r['fail'] for r in out) == 0)
ok('10 rehearse 각 파일 OK 줄', all(any(x.startswith('> OK') or x.startswith('> WARN') for x in r['notes']) for r in out if r['file'].endswith('.sql')))
shutil.rmtree(tmp)
print('RESULT', sum(1 for _, b in res if b), '/', len(res), flush=True)
