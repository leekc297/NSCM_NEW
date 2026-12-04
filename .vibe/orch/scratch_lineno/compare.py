import json, re, os, collections
D = os.path.dirname(os.path.abspath(__file__))
b = json.load(open(os.path.join(D, 'before.json'), encoding='utf-8')); a = json.load(open(os.path.join(D, 'after.json'), encoding='utf-8'))
NUM = re.compile(r'\d+')
# 줄 번호로 보는 위치: 반영 전 글에서 측정 패턴에 든 숫자
LN = [re.compile(r'\d{2,}(?:\s*[~,·\-–]\s*\d+)*\s*줄'), re.compile(r'[A-Za-z_][\w.]*\s*:\s*\d{2,}(?:\s*[~\-–]\s*\d+)*'), re.compile(r'[A-Za-z_]\w*\s*/\s*\d{2,}(?:\s*/\s*\d+)*')]
lines = []; lost_biz = 0; removed_ln = 0
for ID in b:
    for kind in b[ID]:
        bt = '\n'.join(b[ID][kind]); at = '\n'.join(a[ID][kind])
        cb = collections.Counter(NUM.findall(bt)); ca = collections.Counter(NUM.findall(at))
        ln = collections.Counter()
        for p in LN:
            for m in p.finditer(bt): ln.update(NUM.findall(m.group(0)))
        for tok, n in (cb - ca).items():
            ln_n = min(n, ln.get(tok, 0)); removed_ln += ln_n
            if n > ln_n:
                lost_biz += n - ln_n
                i = bt.find(tok); lines.append(f'{ID} {kind} 업무숫자손실 {tok} x{n - ln_n} | ' + bt[max(0, i - 40):i + 30].replace('\n', ' '))
        for tok, n in (ca - cb).items(): lines.append(f'{ID} {kind} 새숫자 {tok} x{n}')
        if len(b[ID][kind]) != len(a[ID][kind]): lines.append(f'{ID} {kind} 칸수 {len(b[ID][kind])} -> {len(a[ID][kind])}')
open(os.path.join(D, 'compare.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('removed_line_no_tokens', removed_ln, 'business_number_lost', lost_biz, 'issues', len(lines))
