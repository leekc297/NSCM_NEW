import json, re, os, collections
# compare.py 와 같고, 줄 번호 위치 정의에 20261203141038_SELF 4개 형태('파일명 N/M', '(N 해제 / M 재등록)', '함수(N)', 'N에서')를 더함
D = os.path.dirname(os.path.abspath(__file__))
b = json.load(open(os.path.join(D, 'before.json'), encoding='utf-8')); a = json.load(open(os.path.join(D, 'after.json'), encoding='utf-8'))
NUM = re.compile(r'\d+')
LN = [re.compile(r'\d{2,}(?:\s*[~,·\-–]\s*\d+)*\s*줄'), re.compile(r'[A-Za-z_][\w.]*\s*:\s*\d{2,}(?:\s*[~\-–]\s*\d+)*'), re.compile(r'[A-Za-z_]\w*\s*/\s*\d{2,}(?:\s*/\s*\d+)*'),
      re.compile(r'[A-Za-z_][\w.]*\s+\d{3,}(?:\s*/\s*\d{3,})+(?:\s*,\s*\d{3,}(?:\s*/\s*\d{3,})+)*'),
      re.compile(r'\(\s*\d{2,}\s*해제\s*/\s*\d{2,}\s*재등록\s*\)'),
      re.compile(r'(?<=[\w\]])\(\s*\d{3,}(?:\s*[/,]\s*\d{3,})*\s*\)'),
      re.compile(r'\d{3,}에서')]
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
open(os.path.join(D, 'compare_v2.txt'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('removed_line_no_tokens', removed_ln, 'business_number_lost', lost_biz, 'issues', len(lines))
