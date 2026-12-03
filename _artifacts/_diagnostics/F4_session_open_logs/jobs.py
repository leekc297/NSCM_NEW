import json, os, sys, glob
out = open(sys.argv[1], 'w', encoding='utf-8')
for d in sorted(glob.glob('.vibe/jobs/J2026113*') + glob.glob('.vibe/jobs/J202612*')):
    p = os.path.join(d, 'job.json')
    if not os.path.isfile(p):
        out.write(f'{d} no job.json\n'); continue
    j = json.load(open(p, encoding='utf-8'))
    keys = list(j.keys())
    out.write(f'\n## {d} keys={keys[:20]}\n')
    for k in ('title', 'name', 'ids', 'screens', 'screen', 'status', 'started', 'ended', 'chain'):
        if k in j:
            out.write(f'  {k}={json.dumps(j[k], ensure_ascii=False)[:300]}\n')
    fl = j.get('flow') or {}
    for s in (fl.get('steps') or []):
        out.write('  step ' + json.dumps({k: s.get(k) for k in ('id', 'title', 'label', 'args', 'sec', 'status', 'rc', 'start', 'end')}, ensure_ascii=False)[:400] + '\n')
out.close()
