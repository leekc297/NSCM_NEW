import csv, collections, sys, re
rep, csvp = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(csvp, encoding='utf-8-sig')))
F = collections.defaultdict(set)
for r in rows:
    f = r['폴더']
    F[(f, 'ALL')].add(r['파일'])
    k = r['값 종류']
    key = {'화면 ID 규칙': 'SCR', 'DB 이름': 'DB', '경로': 'ABS', '계정': 'ACC'}.get(k)
    if k == '폴더 이름':
        key = r['세부']
    F[(f, key)].add(r['파일'])
cols = ['ALL', 'FEBE', 'GSCM', 'ABS', 'DB', 'SCR', 'ACC']
text = open(rep, encoding='utf-8').read()
ok = bad = 0
tot = [0] * 7
folders = sorted({r['폴더'] for r in rows})
for line in text.splitlines():
    m = re.match(r'^\| (tools/\w+|\.claude/hooks|합계\(csv\)) \|(.*)\|$', line)
    if not m:
        continue
    cells = [c.strip() for c in m.group(2).split('|')]
    if len(cells) != 7:
        continue
    vals = [int(c.split('→')[-1].strip().replace(',', '')) for c in cells]
    name = m.group(1)
    for i, c in enumerate(cols):
        if name == '합계(csv)':
            exp = len({r['파일'] for r in rows}) if c == 'ALL' else sum(len(F[(f, c)]) for f in folders)
        else:
            exp = len(F[(name, c)])
        if vals[i] == exp:
            ok += 1
        else:
            bad += 1
            print('MISMATCH', name, c, 'report', vals[i], 'csv', exp)
print('rows checked cells: ok', ok, 'bad', bad)
