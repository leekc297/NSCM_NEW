import sys, json, hashlib, os
sys.path.insert(0, 'tools/Harness')
import vibe_merge as vm
P = 'Doc/vm_multi_project/p3/'
rd = lambda p: open(p, 'rb').read()
h = lambda b: hashlib.sha256(b).hexdigest()
J = lambda p: json.loads(vm.strip_bom_text(rd(p)))
V = J(P + 'nscm_values.json')
E = [e for e in J(P + 'manifest.json')['files'] if e.get('mode') == 'whole' and e['file'].startswith('tools/Harness/verify/')]
print(json.dumps({k: v for k, v in E[0].items()}, ensure_ascii=False))
for e in E:
    src = rd(e['file'])
    merged = vm.merge(e, V, {'baseDir': '.'})
    if h(merged) != h(src):
        b = P + 'base/' + e['file']
        print('DIFF', e['file'], 'base_exists', os.path.exists(b), 'base==src', os.path.exists(b) and h(rd(b)) == h(src), 'len', len(merged), len(src))
names = set(os.listdir(P + 'base/tools/Harness/verify'))
print('base files', len(names), 'manifest', len(E), 'extra', sorted(names - {os.path.basename(e['file']) for e in E}))
