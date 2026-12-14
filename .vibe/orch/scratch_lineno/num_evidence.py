"""'근거:' 뒤 숫자만 남은 줄 번호와 '표 N/M' 을 셈, 빈 '근거:' 도 셈. 인자: 측정 JSON [비교할 반영 전 JSON]"""
import json, re, os, sys, collections
sys.stdout.reconfigure(encoding='utf-8')
D = os.path.dirname(os.path.abspath(__file__))
load = lambda f: json.load(open(os.path.join(D, f), encoding='utf-8'))
TARGET = re.compile(r'근거\s*:\s*\d{3,}(?:\s*/\s*\d{3,})+|표\s+\d{3,}(?:\s*/\s*\d{3,})+')
WIDE = re.compile(r'근거\s*:\s*\d|\d{3,}\s*/\s*\d{3,}')
EMPTY = re.compile(r'근거\s*:\s*(?=$|[,;.)\n])')
a = load(sys.argv[1]); n = collections.Counter()
for i, r in a.items():
    for k, c in r.items():
        for t in c:
            for name, p in (('target', TARGET), ('wide', WIDE), ('empty', EMPTY)):
                for m in p.finditer(t):
                    n[name] += 1; print(name, i, k, '|', repr(t[max(0, m.start() - 70):m.end() + 60]))
print('target', n['target'], 'wide', n['wide'], 'empty', n['empty'])
if len(sys.argv) > 2:
    b = load(sys.argv[2]); lost = 0; diff = 0
    for i in b:
        for k in b[i]:
            if len(b[i][k]) != len(a[i][k]): print('칸수', i, k, len(b[i][k]), len(a[i][k])); lost += 1
            for x, y in zip(b[i][k], a[i][k]):
                if x == y: continue
                diff += 1; print('-', i, k, x); print('+', i, k, y)
                num = lambda s: collections.Counter(re.findall(r'\d+', s))
                ln = collections.Counter(q for m in TARGET.finditer(x) for q in re.findall(r'\d+', m.group(0)))
                bad = (num(x) - num(y)) - ln
                if bad or num(y) - num(x): lost += 1; print('업무 숫자 차이', dict(bad), dict(num(y) - num(x)))
    print('changed_cells', diff, 'business_number_lost', lost)
