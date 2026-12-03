import json, sys
# usage: python stall_1126_hist.py <history.jsonl> <from_iso> <to_iso>
path, frm, to = sys.argv[1], sys.argv[2], sys.argv[3]
n = 0
with open(path, encoding='utf-8') as f:
    for line in f:
        try:
            d = json.loads(line)
        except Exception:
            continue
        at = str(d.get('at') or d.get('ts') or d.get('time') or '')
        if frm <= at <= to:
            n += 1
            s = json.dumps(d, ensure_ascii=False)
            print(at, len(s))
            # per-check sec and S2 info
            checks = d.get('checks') or d.get('results') or []
            if isinstance(checks, dict):
                checks = [dict(id=k, **(v if isinstance(v, dict) else {'v': v})) for k, v in checks.items()]
            for c in checks if isinstance(checks, list) else []:
                if not isinstance(c, dict):
                    continue
                info = c.get('info') or {}
                print('  ', c.get('id') or c.get('code'), 'sec=', c.get('sec'), 'ms=', c.get('ms'),
                      'slow=', json.dumps(info.get('slow'), ensure_ascii=False) if isinstance(info, dict) else None,
                      's2sec=', info.get('sec') if isinstance(info, dict) else None)
            if not checks:
                print('  keys', list(d.keys()), s[:600])
print('rows', n)
