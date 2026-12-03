import csv, re
CODE_RE = re.compile(r'\.(py|js|ts|mjs|cjs|ps1|psm1|sh)$', re.I)
with open('Doc/vm_multi_project/p0/asset_class.csv', encoding='utf-8-sig', newline='') as f:
    src = {(r['file'], r['item_id']) for r in csv.DictReader(f) if r['class'] == 'BASE-TPL' and CODE_RE.search(r['file'])}
with open('Doc/vm_multi_project/p3/tpl_code_deferred.csv', encoding='utf-8-sig', newline='') as f:
    out = list(csv.DictReader(f))
keys = [(r['파일'], r['항목']) for r in out]
print('src', len(src), 'out', len(out), 'dup', len(keys) - len(set(keys)))
print('missing', sorted(src - set(keys)))
print('extra', sorted(set(keys) - src))
print('files', len({k[0] for k in keys}))
print('stage_empty', sum(1 for r in out if r['넘길 단계'] not in ('P4', 'P5')))
print('pos_empty', sum(1 for r in out if not r['NSCM 값 위치(줄)']))
ok = len(src) == len(out) == 121 and set(keys) == src and len({k[0] for k in keys}) == 119
print('RESULT', 'PASS' if ok else 'FAIL')
