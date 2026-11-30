import json, os, sys, difflib, glob
sys.path.insert(0, 'tools/Harness/verify')
import lockfacts_scan as L
r = json.load(open('.vibe/tmp/t725_regen_after.json', encoding='utf-8'))
snap = r['snapshot']
for p in sorted(glob.glob(snap + '/*/*')):
    sid, fn = os.path.split(os.path.relpath(p, snap))
    q = os.path.join(L.SCR, sid, fn)
    a = open(p, encoding='utf-8-sig').read().splitlines(); b = open(q, encoding='utf-8-sig').read().splitlines()
    for l in difflib.unified_diff(a, b, lineterm='', n=0):
        if l[:2] not in ('--', '++', '@@'): print(sid, fn, l[:700])
