import subprocess, sys, os, time
D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'search.py')
jobs = {
    'w121': ['win', '2026-11-17T07:33:00Z', '2026-11-17T07:46:00Z', r'SCP0104'],
    'w098': ['win', '2026-11-15T00:00:00Z', '2026-11-16T01:30:00Z', r'vite\.cmd|--port 5173'],
    'w146': ['win', '2026-11-20T10:00:00Z', '2026-11-20T10:17:00Z', r'orchestra\.js'],
    'w241': ['win', '2026-11-26T07:25:00Z', '2026-11-26T07:35:00Z', r'run_all|t_resume|node test'],
}
sel = sys.argv[1:] or list(jobs)
t = time.time()
ps = {k: subprocess.Popen([sys.executable, '-u', S, os.path.join(D, k + '.txt')] + jobs[k]) for k in sel}
for k, p in ps.items():
    try:
        p.wait(timeout=540)
    except subprocess.TimeoutExpired:
        p.kill(); print(k, 'TIMEOUT')
    print(k, 'rc', p.returncode, round(time.time() - t, 1), 's', flush=True)
