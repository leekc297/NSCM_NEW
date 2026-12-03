import json, sys, collections
# usage: python stall_1126_events.py <events.jsonl> <from_iso> <to_iso>
path, frm, to = sys.argv[1], sys.argv[2], sys.argv[3]
rows = []
before = after = None
with open(path, encoding='utf-8') as f:
    for line in f:
        try:
            d = json.loads(line)
        except Exception:
            continue
        at = str(d.get('at', ''))
        if at < frm:
            before = d
        elif at <= to:
            rows.append(d)
        elif after is None:
            after = d
print('rows_in_window', len(rows))
print('last_before', json.dumps(before, ensure_ascii=False)[:400] if before else None)
print('first_after', json.dumps(after, ensure_ascii=False)[:400] if after else None)
cnt = collections.Counter((r.get('src'), r.get('type')) for r in rows)
for k, v in cnt.most_common(40):
    print('cnt', k, v)
for r in rows:
    print(json.dumps(r, ensure_ascii=False)[:300])
