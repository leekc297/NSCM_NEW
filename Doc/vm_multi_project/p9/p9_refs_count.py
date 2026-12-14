"""refs.csv 독립 건수 확인: GNU grep -P 로 같은 패턴을 세고 csv 파일:줄 과 대조
사용: python p9_refs_count.py <저장소 루트> [csv 경로]
  csv 경로가 없으면 Doc/vm_multi_project/p9/refs.csv 를 대조함. 상대 경로는 실행 폴더 기준.
"""
import csv, os, re, shutil, subprocess, sys, time

if len(sys.argv) < 2:
    print('사용: python p9_refs_count.py <저장소 루트> [csv 경로]')
    sys.exit(2)
ROOT = sys.argv[1]
CSV_ARG = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else ''  # os.chdir 전에 절대 경로로 바꿈
os.chdir(ROOT)
t0 = time.time()
GREP = shutil.which('grep') or r'C:\Program Files\Git\usr\bin\grep.exe'
COMMON = ['--exclude-dir=node_modules', '--exclude-dir=__pycache__', '--exclude-dir=.git']
Q = r'[\x27\x22]'  # 따옴표 두 종류(Windows 인자 전달에서 " 가 깨지지 않게 PCRE 16진 표기)
PAT_A = (r'parents\[\d+\]|\.\.[/\x5c]\.\.|dirname\(.*dirname\(.*dirname\(|' + Q + r'\.\.' + Q + r'\s*,\s*' + Q + r'\.\.' + Q +
         r'|require\(\s*' + Q + r'\.\.[/\x5c]|from\s+' + Q + r'\.\.[/\x5c]|sys\.path\.(insert|append)\(')
PAT_B = r"""c:[\\/]+projects[\\/]+nscm"""
INC_A = ['--include=*.' + e for e in ('py', 'js', 'ps1')]
INC_B = ['--include=*.' + e for e in ('py', 'js', 'ps1', 'psm1', 'cjs', 'mjs', 'ts', 'json', 'cmd', 'bat', 'sh')]


def run(pat, inc, ci):
    pf = os.path.join(os.environ.get('TEMP', '.'), 'p9_refs_pat_%d.txt' % len(pat))
    with open(pf, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(pat + '\n')
    args = [GREP, '-rPnI'] + (['-i'] if ci else []) + inc + COMMON + ['-f', pf, 'tools']
    p = subprocess.run(args, capture_output=True, timeout=240)
    if p.returncode > 1:
        print('stderr', p.stderr.decode('utf-8', 'replace')[:400])
    keys = []
    for ln in p.stdout.decode('utf-8', 'replace').splitlines():
        m = re.match(r'^(.*?):(\d+):', ln)
        if not m:
            continue
        f = m.group(1).replace('\\', '/')
        if re.search(r'_orig|\.bak', f, re.I):
            continue
        keys.append((f, int(m.group(2))))
    return p.returncode, keys


ra, a = run(PAT_A, INC_A, False)
rb, b = run(PAT_B, INC_B, True)
print('grep', GREP)
print('A exit=%d lines=%d files=%d' % (ra, len(a), len({k[0] for k in a})))
print('B exit=%d lines=%d files=%d' % (rb, len(b), len({k[0] for k in b})))
print('grep total=%d' % (len(a) + len(b)))
out = CSV_ARG or 'Doc/vm_multi_project/p9/refs.csv'
print('csv %s exists=%s' % (out, os.path.exists(out)))
if os.path.exists(out):
    with open(out, encoding='utf-8-sig') as fh:
        rows = list(csv.DictReader(fh))
    print('csv rows=%d' % len(rows))
    from collections import Counter
    g = Counter(a + b)
    c = Counter((r['파일'], int(r['줄'])) for r in rows)
    only_g = g - c
    only_c = c - g
    print('only grep=%d only csv=%d' % (sum(only_g.values()), sum(only_c.values())))
    for k in list(only_g)[:10]:
        print('  grep only', k)
    for k in list(only_c)[:10]:
        print('  csv only', k)
    nums = [int(r['번호']) for r in rows]
    print('번호 1..N 연속=%s' % (nums == list(range(1, len(rows) + 1))))
    print('빈 칸(가리키는 것, 바꿀 식)=%d' % sum(1 for r in rows if not r['가리키는 것'] or not r['바꿀 식']))
print('time=%s took=%.1fs' % (time.strftime('%Y-%m-%d %H:%M:%S'), time.time() - t0))
