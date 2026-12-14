import sys, re, time
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
from decimal import Decimal
def stmts(p):
    t = open(p, encoding='utf-8').read()
    parts = re.split(r'(?m)^;\s*$', t)
    out = []
    for s in parts:
        body = re.sub(r'(?m)^--[^\n]*\n?', '', s).strip()
        if body: out.append(body)
    return out
def norm(v):
    if v is None: return ''
    if isinstance(v, (int, float, Decimal)): return str(Decimal(str(v)).normalize())
    return str(v).rstrip()
res = {}
for name, p, conn in [('ORA', sys.argv[1], 'tobe'), ('MS', sys.argv[2], 'asis')]:
    c = dbconn.connect(conn); cur = c.cursor(); res[name] = []
    for i, s in enumerate(stmts(p), 1):
        t0 = time.time()
        try:
            cur.execute(s); rows = [tuple(norm(v) for v in r) for r in cur.fetchall()]
            res[name].append(rows); print(name, f'SR-{i}', 'rows', len(rows), f'{time.time()-t0:.1f}s')
        except Exception as e:
            res[name].append(None); print(name, f'SR-{i}', 'ERR', str(e)[:300])
for i, (a, b) in enumerate(zip(res['ORA'], res['MS']), 1):
    if a is None or b is None: continue
    ka = a if i not in (1,5) else [r[:-1] for r in a]   # 최종 생성 일시 칸 제외
    kb = b if i not in (1,5) else [r[:-1] for r in b]
    sa, sb = set(ka), set(kb)
    print(f'SR-{i} compare: ORA {len(a)} MS {len(b)} same {len(sa & sb)} only_ORA {len(sa-sb)} only_MS {len(sb-sa)}')
    for r in list(sa - sb)[:5]: print('   ORA only', r)
    for r in list(sb - sa)[:5]: print('   MS  only', r)
    if i in (1, 3): 
        for r in a[:20]: print('   ', r)
