"""게이트 5(4.3절 5, 12-03 확정 경로): ledger.py --out 임시 경로 2회 → 행 다중집합 비교. 지금 원장(Doc/verify/<ID>/verify_ledger.csv) 해시 전후 같음 확인."""
import csv, hashlib, subprocess, sys, os, collections, json, time, tempfile, shutil
ROOT = 'C:/Projects/NSCM'
SCR = ['SCP0005', 'DMF0042', 'SSP0014']
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rows(p):
    with open(p, encoding='utf-8-sig', newline='') as f:
        r = list(csv.reader(f))
    return r[0], collections.Counter(tuple(x) for x in r[1:]), len(r) - 1
tmp = tempfile.mkdtemp(prefix='gate5_')
res = {'started': time.strftime('%Y-%m-%d %H:%M:%S')}
try:
    for s in SCR:
        live = f'{ROOT}/Doc/verify/{s}/verify_ledger.csv'
        h0 = sha(live); outs = []
        for i in range(2):
            o = os.path.join(tmp, f'{s}_{i}.csv')
            p = subprocess.run([sys.executable, '-u', 'tools/Harness/verify/ledger.py', s, '--asis', s, '--out', o], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
            outs.append((p.returncode,) + rows(o))
        (e1, h1, c1, n1), (e2, h2, c2, n2) = outs
        res[s] = {'exit': [e1, e2], 'rows': [n1, n2], 'header_same': h1 == h2,
                  'rows_only_before': sum((c1 - c2).values()), 'rows_only_after': sum((c2 - c1).values()),
                  'live_unchanged': sha(live) == h0}
finally:
    shutil.rmtree(tmp, ignore_errors=True)
res['row_diff_total'] = sum(res[s]['rows_only_before'] + res[s]['rows_only_after'] for s in SCR)
res['ended'] = time.strftime('%Y-%m-%d %H:%M:%S')
print(json.dumps(res, ensure_ascii=False))
