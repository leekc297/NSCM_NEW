import json, glob, os
fs = sorted(glob.glob('.vibe/orch/events*.jsonl')) + sorted(glob.glob('.vibe/orch/events/*.jsonl'))
print(fs)
for f in fs:
    with open(f, encoding='utf-8', errors='replace') as h:
        for ln in h:
            if '2026-12-01T2' not in ln or not ('"chain.start"' in ln or '"chain.end"' in ln):
                continue
            try:
                e = json.loads(ln)
            except Exception:
                continue
            at = e.get('at', '')
            if '2026-12-01T19:30' <= at <= '2026-12-01T22:30':
                print(at, e.get('ms'), e.get('type'), e.get('screen'), e.get('chain') or e.get('chainLabel'), e.get('runId'), e.get('pid'))
