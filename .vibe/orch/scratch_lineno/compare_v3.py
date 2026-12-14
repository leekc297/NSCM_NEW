import json, re, sys, collections
# compare_v2.py 와 같은 판정. 파일 2개를 인자로 받고, 줄 번호 위치 정의의 '파일명 N/M' 구분자에 '·' 를 더함. 바뀐 칸을 앞뒤로 보임
sys.stdout.reconfigure(encoding='utf-8')
b = json.load(open(sys.argv[1], encoding='utf-8')); a = json.load(open(sys.argv[2], encoding='utf-8'))
NUM = re.compile(r'\d+')
LN = re.compile(r'[A-Za-z_][\w.]*\s+\d{3,}(?:\s*[/·]\s*\d{3,})+')
lost = removed = changed = new = cells = 0
for ID in b:
    for kind in b[ID]:
        B, A = b[ID][kind], a[ID][kind]
        if len(B) != len(A): cells += 1; print('칸수', ID, kind, len(B), len(A)); continue
        for x, y in zip(B, A):
            if x == y: continue
            changed += 1
            print(ID, kind, '\n  전', x[-230:].replace('\n', ' '), '\n  뒤', y[-230:].replace('\n', ' '))
            cb, ca = collections.Counter(NUM.findall(x)), collections.Counter(NUM.findall(y))
            ln = collections.Counter(n for m in LN.finditer(x) for n in NUM.findall(m.group(0)))
            for tok, n in (cb - ca).items():
                k = min(n, ln.get(tok, 0)); removed += k; lost += n - k
            new += sum((ca - cb).values())
print('changed_cells', changed, 'removed_line_no_tokens', removed, 'business_number_lost', lost, 'new_numbers', new, 'cell_count_diff', cells)
