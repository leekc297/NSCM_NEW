# -*- coding: utf-8 -*-
import json, sys, os
D = r'C:/Projects/NSCM/.vibe/orch/selfcheck/_t2_49'
tag = sys.argv[1]
st = open(os.path.join(D, f'st_{tag}.log'), encoding='utf-8', errors='replace').read().splitlines()
print('selftest lines', len(st), '| last:', st[-3:])
print('selftest FAIL lines', [l for l in st if 'FAIL' in l][:10])
d = json.load(open(os.path.join(D, f'{tag}.json'), encoding='utf-8'))
print('keys', list(d)[:20] if isinstance(d, dict) else len(d))
def walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk(v, path + '/' + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, path + f'[{i}]')
    else:
        yield path, o
hits = set()
for p, v in walk(d):
    if isinstance(v, str) and 'nowYYYYMM' in v and 'MEASU' in v and '>' in v:
        hits.add(p.split('/')[1] + ' ' + p.rsplit('/', 1)[0])
for h in sorted(hits)[:20]:
    print('HIT', h)
groups = d.get('groups') if isinstance(d, dict) else None
if isinstance(groups, list):
    print('groups total', len(groups))
    for g in groups:
        s = json.dumps(g, ensure_ascii=False)
        if 'nowYYYYMM' in s and 'MEASU' in s:
            print(json.dumps({k: g[k] for k in g if k not in ('items', 'samples')}, ensure_ascii=False)[:900])
