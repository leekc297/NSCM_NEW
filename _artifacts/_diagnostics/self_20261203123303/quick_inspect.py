import json, csv
q = json.load(open('C:/Projects/NSCM/tools/VibeManager/quick.json', encoding='utf-8'))
src = [(gi, ii, it.get('label')) for gi, g in enumerate(q['groups']) for ii, it in enumerate(g['items'])]
cr = [r for r in csv.DictReader(open('C:/Projects/NSCM/Doc/vm_multi_project/p0/asset_class.csv', encoding='utf-8-sig')) if r['file'] == 'tools/VibeManager/quick.json']
d = 'C:/Projects/NSCM/Doc/vm_multi_project/p3/layers/quick/'
lay = {}
for L in ['BASE', 'BASE-TPL', 'PACK', 'PROJECT']:
    for r in json.load(open(d + 'rows_%s.json' % L, encoding='utf-8'))['rows']:
        lay[r['key']] = (L, json.loads(r['text']).get('label'))
labels = [l for *_, l in src]
print('src rows', len(src), 'class rows', len(cr), 'dup labels', len(labels) - len(set(labels)))
j = 0
for n, (gi, ii, l) in enumerate(src):
    c = cr[j] if j < len(cr) else None
    if c and c['title'] == l:
        j += 1
        continue
    print('extra src row', n, gi, ii, l)
cls_by_title = {c['title']: c['class'] for c in cr}
mis = [(k, v) for k, v in lay.items() if v[0] != cls_by_title.get(v[1])]
print('layer!=class', mis)
