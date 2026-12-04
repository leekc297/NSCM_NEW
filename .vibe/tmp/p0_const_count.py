import csv, collections, sys
p = sys.argv[1]
rows = list(csv.DictReader(open(p, encoding='utf-8-sig')))
print('rows', len(rows), 'files', len({r['파일'] for r in rows}))
kinds = collections.Counter(r['값 종류'] for r in rows)
print('kinds', dict(kinds))
sub = collections.Counter((r['값 종류'], r['세부']) for r in rows)
print('sub', dict(sub))
folders = collections.Counter(r['폴더'] for r in rows)
F = collections.defaultdict(set)
L = collections.Counter()
for r in rows:
    F[(r['폴더'], r['값 종류'])].add(r['파일'])
    L[(r['폴더'], r['값 종류'])] += 1
for f in folders:
    allf = len({r['파일'] for r in rows if r['폴더'] == f})
    parts = []
    for k in kinds:
        parts.append('%s=%d파일/%d행' % (k, len(F[(f, k)]), L[(f, k)]))
    print(f, '| 파일', allf, '| 행', folders[f], '|', ', '.join(parts))
# 세부별 파일 수(폴더 x 세부)
G = collections.defaultdict(set)
for r in rows:
    G[(r['폴더'], r['값 종류'], r['세부'])].add(r['파일'])
for key in sorted(G):
    print('detail', key, len(G[key]))
