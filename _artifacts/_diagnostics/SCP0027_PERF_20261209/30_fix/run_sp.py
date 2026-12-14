import sys, os, subprocess, pathlib
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent / "run"; P = pathlib.Path(r"C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0027_PERF_CLOUD_20261209/A_DB")
u,p,d = ora.conn_info(); env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
for f in sys.argv[1:]:
    r = subprocess.run([r'C:\oracle\instantclient_23_26\sqlplus.exe', '-S', '-L', f'{u}/"{p}"@{d}', "@" + str(P / f)], cwd=H, env=env, capture_output=True, timeout=300, stdin=subprocess.DEVNULL)
    out = r.stdout.decode('utf-8', 'replace'); (H/(f + ".log")).write_text(out, encoding='utf-8')
    bad = [l for l in out.splitlines() if l.startswith(('ORA-','PLS-','SP2-'))]
    print(f, 'rc', r.returncode, 'err', len(bad), bad[:3]); print(out[-1200:])
