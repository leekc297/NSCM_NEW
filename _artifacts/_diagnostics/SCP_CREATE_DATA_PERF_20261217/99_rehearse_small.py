# -*- coding: utf-8 -*-
"""SMALL 클라우드 패키지 사내 리허설 겸 적용(sqlplus 파일 전체 실행)
  FRESH-GATE : 시작 전 사내 원문 = src ASIS 확인(다르면 중단)
  순서 : 00_PRECHECK → 10_PATCH → 90_VERIFY → 10_PATCH 재실행 → 99_ROLLBACK → 10_PATCH(최종 적용)
  단계마다 사내 원문이 ASIS, TOBE 중 무엇과 같은지 출력"""
import sys, os, pathlib, subprocess, datetime, re
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
sys.path.insert(0, r'C:/Projects/NSCM/tools/Analysis/perf_check')
import ora
import perf_check as P
H = pathlib.Path(__file__).resolve().parent
ADB = pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP_ANL_PSI_GLOBAL_SMALL_PERF_CLOUD_20261217/A_DB')
SQLPLUS = r'C:\oracle\instantclient_23_26\sqlplus.exe'
N = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'
u, p, d = ora.conn_info()
env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
ASIS = (H / 'src' / f'{N}.ASIS.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
TOBE = (H / 'src' / f'{N}.TOBE.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
TOBE_V1 = (H / 'src' / f'{N}.TOBE_V1.sql').read_text(encoding='utf-8').replace('\r', '').rstrip()
t, c = P.connect()

def which():
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE", n=N)
    db = ''.join(r[0] or '' for r in c.fetchall()).replace('\r', '').rstrip()
    c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'", n=N)
    st = c.fetchone()
    c.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n", n=N)
    return ('TOBE' if db == TOBE else 'ASIS' if db == ASIS else 'TOBE_V1' if db == TOBE_V1 else 'OTHER'), st, c.fetchone()[0]

w0 = which()
assert w0[0] in ('ASIS', 'TOBE_V1'), f'FRESH-GATE 불일치 : 사내 원문 {w0}, 중단'
print('FRESH-GATE 사내 원문', w0, flush=True)

def run(fn, label):
    runner = H / '_runner99.sql'
    runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=1700)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
    (H / f'99_{label}_{fn}.log').write_text(out, encoding='utf-8')
    sec = (datetime.datetime.now() - t0).total_seconds()
    bad = [l for l in out.splitlines() if l.startswith(('ORA-', 'PLS-', 'SP2-', 'ERROR'))]
    tags = {}
    for l in out.splitlines():
        m = re.match(r'^\[([^\]]+)\]', l)
        if m: tags[m.group(1)] = tags.get(m.group(1), 0) + 1
    w = which()
    print(f'=== {label} {fn} {t0:%H:%M:%S} {sec:.1f}초 rc={r.returncode} 오류줄 {len(bad)} 표시 {tags} → 사내 원문 {w}', flush=True)
    for l in bad[:5]: print('   ', l)
    runner.unlink()
    return r.returncode, bad, tags, w

if w0[0] == 'TOBE_V1':
    r0 = run('99_ROLLBACK.sql', 'R0'); assert r0[0] == 0 and r0[3][0] == 'ASIS'
r1 = run('00_PRECHECK.sql', 'R1')
r2 = run('10_PATCH.sql', 'R2'); assert r2[0] == 0 and not r2[1] and r2[3][0] == 'TOBE' and r2[3][2] == 0 and r2[2].get('일치') == 9 and r2[2].get('적용') == 1
r3 = run('90_VERIFY.sql', 'R3'); assert r3[0] == 0 and not r3[1]
r4 = run('10_PATCH.sql', 'R4'); assert r4[0] == 0 and r4[3][0] == 'TOBE' and r4[2].get('건너뜀', 0) >= 9
r5 = run('99_ROLLBACK.sql', 'R5'); assert r5[0] == 0 and r5[3][0] == 'ASIS'
r6 = run('10_PATCH.sql', 'R6'); assert r6[0] == 0 and not r6[1] and r6[3][0] == 'TOBE' and r6[3][2] == 0
print('REHEARSAL OK, 최종 사내 원문', r6[3], flush=True)
