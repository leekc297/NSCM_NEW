import json, re, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
P = re.compile(r'근거\s*:\s*\d{3,}\s*(?=$|[,;)\n])')
n = 0
for ID, r in d.items():
    for k, cells in r.items():
        for t in cells:
            for m in P.finditer(t):
                n += 1
                print(ID, k, '|', t[max(0, m.start() - 20):m.end() + 15].replace('\n', ' '))
print('count', n)
if len(sys.argv) > 2:
    b = json.load(open(sys.argv[2], encoding='utf-8'))
    ch = 0; nums = []
    for ID in d:
        for k in d[ID]:
            x = b.get(ID, {}).get(k, []); y = d[ID][k]
            if len(x) != len(y):
                print('LEN', ID, k, len(x), len(y)); continue
            for s, t in zip(x, y):
                if s != t:
                    ch += 1
                    print('CH', ID, k, '|', s[:160].replace('\n', ' '), '=>', t[:160].replace('\n', ' '))
                    ns = re.findall(r'\d+', s); nt = re.findall(r'\d+', t)
                    for q in nt:
                        if q in ns: ns.remove(q)
                    nums += ns
    print('changed', ch, 'dropped', sorted(set(nums)), len(nums))
