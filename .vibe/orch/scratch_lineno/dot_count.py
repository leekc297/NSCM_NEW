import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
P = re.compile(r'\d+\s*·\s*\d+')
T = re.compile(r'[A-Za-z_][\w.]*\s+\d{3,}(?:\s*[/·]\s*\d{3,})*\s*·\s*\d{3,}')
d = json.load(open(sys.argv[1], encoding='utf-8')); n = k = 0
for i, r in d.items():
    for kind, cs in r.items():
        for t in cs:
            for m in P.finditer(t):
                k += 1; print('any', i, kind, '|', t[max(0, m.start()-50):m.end()+40].replace('\n', ' '))
            for m in T.finditer(t):
                n += 1; print('TARGET', i, kind, '|', m.group(0))
print('target', n, 'any', k)
