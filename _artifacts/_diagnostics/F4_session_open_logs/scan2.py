import os, sys, glob, json
base = os.path.expanduser('~/.claude/projects/c--Projects-NSCM/')
CUT = '2026-11-26T07:49'   # VISION_5 반영(16:48~16:49 KST) 직후
TAG = 'UserPromptSubmit hook success: [Harness] 화면'
out = open(sys.argv[1], 'w', encoding='utf-8')
stat = {}
samples = {}
for fn in sorted(glob.glob(base + '*.jsonl')):
    first_ts = None; first_prompt = None; has = False
    with open(fn, encoding='utf-8', errors='replace') as f:
        for ln in f:
            if first_ts is None and '"timestamp":"' in ln:
                j = ln.find('"timestamp":"'); first_ts = ln[j + 13:j + 37]
            if first_prompt is None and '"type":"user"' in ln:
                try:
                    o = json.loads(ln); c = (o.get('message') or {}).get('content')
                    if isinstance(c, list):
                        c = ' '.join(b.get('text', '') for b in c if isinstance(b, dict) and b.get('type') == 'text')
                    if isinstance(c, str) and c.strip():
                        first_prompt = c
                except Exception:
                    pass
            if TAG in ln:
                has = True
    if not first_ts:
        continue
    period = 'after' if first_ts >= CUT else 'before'
    vmo = bool(first_prompt) and ('[개선안]' in first_prompt or 'vm-orchestra' in first_prompt or 'VMO 반영' in first_prompt or '사건' in first_prompt[:300])
    k = (period, 'vmo' if vmo else 'other', has)
    stat[k] = stat.get(k, 0) + 1
    if period == 'after' and has:
        samples.setdefault(k, []).append((first_ts, os.path.basename(fn)[:8], (first_prompt or '')[:120].replace('\n', ' ')))
for k in sorted(stat):
    out.write(f'{k} {stat[k]}\n')
for k, v in samples.items():
    out.write(f'\n## {k} samples {len(v)}\n')
    for s in sorted(v)[:15]:
        out.write(f'{s}\n')
out.close()
