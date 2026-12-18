import json, re, sys, collections
# compare_v3.py 와 같은 판정. 줄 번호 위치 정의에 20261212202707_SELF 의 4형태('(N·M)', '(N·M행)', '(:N·M)', '파일명 N(인자 K), N·M')를 더함. 20261218091134_SELF 의 2형태('근거: N/M', '표 N/M')를 더함
sys.stdout.reconfigure(encoding='utf-8')
b = json.load(open(sys.argv[1], encoding='utf-8')); a = json.load(open(sys.argv[2], encoding='utf-8'))
NUM = re.compile(r'\d+')
LN = re.compile(r'[A-Za-z_][\w.]*\s+\d{3,}(?:\s*[/·]\s*\d{3,})+'
                r'|\(\s*:?\s*\d{3,}(?:\s*·\s*\d{3,})+\s*행?\s*\)'
                r'|[A-Za-z_][\w.]*\s+\d{3,}\(인자\s*\d+\)\s*,\s*\d{3,}(?:\s*·\s*\d{3,})+'
                r'|근거\s*:\s*\d{3,}(?:\s*/\s*\d{3,})+'
                r'|표\s+\d{3,}(?:\s*/\s*\d{3,})+')
ARG = re.compile(r'\(인자\s*(\d+)\)')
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
            ln = collections.Counter()
            for m in LN.finditer(x):
                s = ARG.sub('', m.group(0))  # '인자 K' 는 업무 숫자로 셈
                ln.update(NUM.findall(s))
            for tok, n in (cb - ca).items():
                k = min(n, ln.get(tok, 0)); removed += k; lost += n - k
            new += sum((ca - cb).values())
print('changed_cells', changed, 'removed_line_no_tokens', removed, 'business_number_lost', lost, 'new_numbers', new, 'cell_count_diff', cells)
