import csv, subprocess, sys
RUN = '--run' in sys.argv


def rows(p):
    return list(csv.DictReader(open(p, encoding='utf-8-sig')))


T = [('DMF0044', ['346', '350', '358', '359', '363']), ('DMF0005', ['806']),
     ('DMF0042', ['1410', '1346', '1409', '1470', '1406', '1469', '1446']), ('DMF0021', ['1096'])]
if RUN:
    for s in sorted({s for s, _ in T} | set(a for a in sys.argv[1:] if not a.startswith('-'))):
        r = subprocess.run([sys.executable, '-u', 'tools/Harness/verify/facts_lockrules.py', s], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=300)
        print('run', s, 'exit', r.returncode, (r.stderr or '').strip()[-300:])
for s, lines in T:
    b = {(r['method'], r['line'], r.get('file', '')): r['cond'] for r in rows(f'.vibe/logs/fg_base/{s}.csv')}
    a = {(r['method'], r['line'], r.get('file', '')): r['cond'] for r in rows(f'Doc/asisfacts/screens/{s}/lock_rules.csv')}
    print(s, 'rows', len(b), '->', len(a), 'changed', sum(1 for k in a if b.get(k) != a[k]))
    for k in a:
        if k[1] in lines:
            print(' ', k[0], k[1], k[2][-40:])
            print('    B:', b.get(k))
            print('    A:', a[k])
