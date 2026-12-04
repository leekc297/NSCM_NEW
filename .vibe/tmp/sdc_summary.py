import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
for s, sh in d['sheets'].items():
    t = sh['tried']
    comps = sorted({str(r['cond'].get('companyId')) for r in t})
    divs = sorted({str(r['div']) for r in t})
    print(s, 'runs', len(t), 'companyId', len(comps), comps, 'div', divs, 'rows>0', sum(1 for r in t if (r['tobe_rows'] or 0) > 0))
