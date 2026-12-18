# -*- coding: utf-8 -*-
"""v1 적용 상태에서 v2 10_PATCH 경로 확인(사내). 원본 → v1 컴파일 → PATCH(건너뜀 7, 일치 2 기대) → 확인 → ROLLBACK → PATCH 겸 적용(sqlplus 파일 전체 실행)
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

def run(fn, label):
    runner = H / '_runner99.sql'
    runner.write_bytes(f"@\"{ADB / fn}\"\nEXIT\n".encode('utf-8'))
    t0 = datetime.datetime.now()
    r = subprocess.run([SQLPLUS, '-S', '-L', f'{u}/"{p}"@{d}', f'@{runner}'], capture_output=True, env=env, timeout=1700)
    out = (r.stdout + r.stderr).decode('utf-8', errors='replace')
    (H / f'108_{label}_{fn}.log').write_text(out, encoding='utf-8')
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


w0 = which(); print('FRESH-GATE', w0, flush=True); assert w0[0] == 'TOBE' and w0[2] == 0
r0 = run('99_ROLLBACK.sql', 'Q0'); assert r0[3][0] == 'ASIS'
c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
c.execute('CREATE OR REPLACE ' + TOBE_V1)
w1 = which(); print('v1 컴파일', w1, flush=True); assert w1[0] == 'TOBE_V1' and w1[2] == 0
q2 = run('10_PATCH.sql', 'Q2'); assert q2[0] == 0 and not q2[1] and q2[3][0] == 'TOBE' and q2[3][2] == 0
q3 = run('90_VERIFY.sql', 'Q3'); assert q3[0] == 0 and not q3[1]
q5 = run('99_ROLLBACK.sql', 'Q5'); assert q5[3][0] == 'ASIS'
q6 = run('10_PATCH.sql', 'Q6'); assert q6[3][0] == 'TOBE' and q6[3][2] == 0 and q6[2].get('일치') == 9
print('V1 PATH OK', which())
