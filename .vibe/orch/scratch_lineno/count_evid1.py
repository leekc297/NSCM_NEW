import json, re, sys, os
from collections import Counter
D = os.path.dirname(os.path.abspath(__file__))
P = re.compile(r'근거:\s*\d{3,}\s*(?=$|[,;)\n])')
a = json.load(open(os.path.join(D, sys.argv[1]), encoding='utf-8'))
n = 0
for ID, r in a.items():
    for k, cs in r.items():
        for t in cs:
            for m in P.finditer(t):
                n += 1
                print(ID, k, '|', t[max(0, m.start() - 20):m.end() + 15].replace('\n', ' '))
print('count', n)
if len(sys.argv) > 2:
    b = json.load(open(os.path.join(D, sys.argv[2]), encoding='utf-8'))
    ch = 0; lost = []
    for ID in a:
        for k in a[ID]:
            x = a[ID][k]; y = b.get(ID, {}).get(k, [])
            if len(x) != len(y):
                print('LEN DIFF', ID, k, len(x), len(y)); continue
            for s, t in zip(x, y):
                if s != t:
                    ch += 1
                    d = Counter(re.findall(r'\d+', t)) - Counter(re.findall(r'\d+', s))
                    lost += list(d.elements())
                    print('CHG', ID, k, '|', t[:200].replace('\n', ' '), '=>', s[:200].replace('\n', ' '))
    print('changed', ch, 'lost', sorted(set(lost)), lost)
