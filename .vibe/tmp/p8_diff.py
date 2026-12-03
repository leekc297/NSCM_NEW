import sys, json, collections
sys.path.insert(0, 'tools/Harness/verify')
import chkspeed_scan as c
d = 'Doc/verify/SSP0005'
rs = c.runs_of(d); run_at, rows = rs[-1]
t0, end = c.span(run_at, rows)
print('run', run_at, 'span', t0, end, 'prev runs', [a for a, _ in rs[-6:-1]])
recs = list(c.rjl(d + '/_test_timing.jsonl'))
print('records total', len(recs))
def agg(sel, whys=None):
    n = 0; s = 0; sec = 0; byw = collections.Counter(); st = collections.Counter(); files = collections.Counter()
    for x in sel:
        n += 1; st[x.get('status')] += 1; files[x.get('file')] += 1
        nn = x.get('n') if isinstance(x.get('n'), dict) else {}
        s += int(c.num(nn.get('search')))
        for w in x.get('waitWhy') or []:
            if isinstance(w, dict):
                byw[w.get('why')] += c.num(w.get('sec'))
    return n, s, {k: round(v) for k, v in byw.items()}, dict(st), dict(files)
inwin = [x for x in recs if (lambda a: a and t0 <= a <= end)(c.local(x.get('at')))]
print('A scanner(cond_waits):', len(c.cond_waits(d, run_at, rows)), sum(x[3] for x in c.cond_waits(d, run_at, rows)), round(sum(sum(x[2].values()) for x in c.cond_waits(d, run_at, rows))))
print('B window all status:', agg(inwin))
# day-based: records whose at date in 2026-12-01..02
for lo, hi in (('2026-12-01', '2026-12-03'),):
    sel = [x for x in recs if lo <= str(x.get('at', ''))[:10] < hi]
    print('C by date', lo, hi, agg(sel)[:3])
# by vrun
vr = collections.Counter(x.get('vrun') for x in inwin); print('vrun in window', vr)
for v in vr:
    sel = [x for x in recs if x.get('vrun') == v]
    print('D vrun', v, 'all recs', agg(sel)[:4])
ats = sorted(str(x.get('at')) for x in recs)
print('first/last at', ats[:1], ats[-1:])
