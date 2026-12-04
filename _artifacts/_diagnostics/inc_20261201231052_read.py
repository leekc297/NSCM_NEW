import json
for d in ['20261201_202530_R4_SCP0028', '20261201_215920_R4_SCP0028']:
    k = json.load(open('.vibe/orch/incidents/%s.json' % d, encoding='utf-8'))
    a = k['actions'][1]
    print('==', d, k.get('screen'))
    w = str(a.get('what'))
    i = w.find(' · 다른 작업')
    if i < 0: i = w.find(' · 허용')
    print(w[i:])
    print({x: a[x] for x in a if x not in ('what',)})
    ag = k.get('agent') or {}
    print('agent keys', list(ag.keys()) if isinstance(ag, dict) else ag)
