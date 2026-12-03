import json, sys
P = 'C:/Projects/NSCM/Doc/verify/SSP0005/_test_timing.jsonl'
out = open(sys.argv[1], 'w', encoding='utf-8')
n = 0
for ln in open(P, encoding='utf-8'):
    try:
        o = json.loads(ln)
    except Exception:
        continue
    if o.get('run') != '2026-11-19T17:16:57.323Z':
        continue
    n += 1
    ms = o.get('ms') or {}
    big = {k: v for k, v in (o.get('parts') or {}).items() if isinstance(v, (int, float)) and v >= 60000}
    sites = {k: v for k, v in (o.get('sites') or {}).items() if (v if isinstance(v, (int, float)) else 0) >= 60000 or 'search' in k}
    if ms.get('search', 0) >= 100000 or big:
        out.write(json.dumps({'title': o.get('title', '')[:60], 'status': o.get('status'), 'ms': ms, 'n': o.get('n'), 'big_parts': big, 'sites': sites, 'reqs': o.get('reqs'), 'keys': list(o.keys())}, ensure_ascii=False) + '\n')
out.write(f'records {n}\n')
out.close()
