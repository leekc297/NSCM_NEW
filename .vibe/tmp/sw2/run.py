import subprocess, sys, time, os
root = r'C:/Projects/NSCM'
tag = sys.argv[1]
cmds = {
    'st': ['tools/Harness/verify/facts_lockrules.py', '--selftest'],
    'scan': ['tools/Harness/verify/lockfacts_scan.py'],
    'eng': ['tools/Harness/verify/engine_selfcheck.py'],
    'regen': ['tools/Harness/verify/lockfacts_scan.py', '--regen-compare', '--out', '.vibe/tmp/sw2/regen.json'],
}
for k in sys.argv[2:]:
    t0 = time.time()
    p = subprocess.run([sys.executable, '-u'] + cmds[k], cwd=root, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=1800)
    out = os.path.join(root, '.vibe/tmp/sw2', f'{k}_{tag}.txt')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(p.stdout + '\n--STDERR--\n' + p.stderr)
    print(k, 'rc=', p.returncode, 'sec=', round(time.time() - t0, 1), time.strftime('%Y-%m-%d %H:%M:%S'), 'lines=', len(p.stdout.splitlines()))
