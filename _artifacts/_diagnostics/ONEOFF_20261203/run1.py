import subprocess, sys, os, time
D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'search.py')
jobs = {
    's143': ['rng', '0af975be', '50512', '50700', r'덮어|apply_all|judge\.py|llm_review'],
    's146': ['rng', '0af975be', '53500', '53590', r'Invalid argument'],
    's110': ['rng', '0af975be', '24471', '32890', r'9808d603|UserName_Search|NOPATH'],
    's121': ['rng', '0af975be', '37000', '38640', r'ASIS_DIFF|v36|차등 검증'],
    's131': ['rng', '0af975be', '43000', '44688', r'INFAC_40'],
    's241': ['rng', 'd1e7f3cd', '20800', '21303', r't_resume_inner'],
    's098': ['win', '2026-11-16T00:40:00Z', '2026-11-16T01:31:00Z', r'5173|vite|taskkill|Stop-Process|server_guard'],
    's197': ['win', '2026-11-19T09:00:00Z', '2026-11-19T09:55:00Z', r'DMF0042'],
    's189': ['win', '2026-11-30T01:30:00Z', '2026-11-30T01:37:00Z', r'session_work_scan|session_work_state'],
    's143b': ['win', '2026-11-20T01:12:00Z', '2026-11-20T02:30:00Z', r'"file_path": "[^"]*(judge|run_verify|llm_review)\.py"|(judge|run_verify|llm_review)\.py[^|]{0,80}(open\(|write|sed -i)'],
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
