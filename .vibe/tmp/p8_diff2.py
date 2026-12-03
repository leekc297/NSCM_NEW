import sys, collections
sys.path.insert(0, 'tools/Harness/verify')
import chkspeed_scan as c
d = 'Doc/verify/SSP0005'
rs = c.runs_of(d); run_at, rows = rs[-1]; t0, end = c.span(run_at, rows)
recs = [x for x in c.rjl(d + '/_test_timing.jsonl') if str(x.get('at', ''))[:10] in ('2026-12-01', '2026-12-02')]
out = [x for x in recs if not (t0 <= c.local(x.get('at')) <= end)]
g = collections.defaultdict(lambda: [0, 0, 0.0, None, None, collections.Counter()])
for x in out:
    a = c.local(x.get('at')); k = (x.get('vrun'), 'before' if a < t0 else 'after')
    e = g[k]; e[0] += 1; e[1] += int(c.num((x.get('n') or {}).get('search')))
    e[2] += sum(c.num(w.get('sec')) for w in x.get('waitWhy') or [] if isinstance(w, dict) and w.get('why') == 'rows')
    e[3] = min(e[3] or a, a); e[4] = max(e[4] or a, a); e[5][x.get('status')] += 1
for k, e in sorted(g.items(), key=lambda kv: str(kv[1][3])):
    print(k, 'n', e[0], 'search', e[1], 'rows', round(e[2]), e[3], '~', e[4], dict(e[5]))
print('runs_of tail', [(a, len(r)) for a, r in rs[-3:]])
for r in rows[-4:]:
    print({k: r.get(k) for k in ('at', 'stage', 'tool', 'sec', 'rc')})
