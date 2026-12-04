import csv, sys
from collections import Counter
base = 'C:/Projects/NSCM/'
src = base + 'tools/Harness/rules/tobe_rule_registry.csv'
cls = base + 'Doc/vm_multi_project/p0/asset_class.csv'
with open(src, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))
print('src rows', len(rows), 'cols', list(rows[0].keys())[:6])
src_ids = [r.get('rule_id') for r in rows]
print('src unique', len(set(src_ids)), 'dups', [k for k, v in Counter(src_ids).items() if v > 1])
with open(cls, encoding='utf-8-sig', newline='') as f:
    rd = csv.reader(f)
    hdr = next(rd)
    crows = [r for r in rd if len(r) > 2 and r[2] == 'tools/Harness/rules/tobe_rule_registry.csv']
print('header', hdr)
ids = [r[3] for r in crows]
print('cls rows', len(crows), 'unique', len(set(ids)), 'dups', [k for k, v in Counter(ids).items() if v > 1])
extra = sorted(set(ids) - set(src_ids))
print('cls - src =', len(extra), extra)
print('src - cls =', len(set(src_ids) - set(ids)), sorted(set(src_ids) - set(ids)))
for r in crows:
    if r[3] in extra:
        print('EXTRA ROW', r)
