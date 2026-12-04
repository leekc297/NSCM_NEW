import csv
from collections import Counter
p = 'C:/Projects/NSCM/Doc/vm_multi_project/p0/asset_class.csv'
raw = open(p, 'rb').read()
print('bytes', len(raw), 'CRLF', raw.count(b'\r\n'), 'LF', raw.count(b'\n'), 'ctrl08', raw.count(b'\x08'))
with open(p, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))
hdr, data = rows[0], rows[1:]
print('data rows', len(data), 'bad col rows', sum(1 for r in data if len(r) != len(hdr)))
k = Counter((r[0], r[2], r[3]) for r in data)
print('dup (part,file,item_id)', sum(1 for v in k.values() if v > 1))
src = [r['rule_id'] for r in csv.DictReader(open('C:/Projects/NSCM/tools/Harness/rules/tobe_rule_registry.csv', encoding='utf-8-sig', newline=''))]
reg = [r for r in data if r[2] == 'tools/Harness/rules/tobe_rule_registry.csv']
ids = {r[3] for r in reg}
print('registry rows', len(reg), 'PROJECT', sum(1 for r in reg if r[6] == 'PROJECT'))
print('cls - src =', len(ids - set(src)), sorted(ids - set(src)))
print('src - cls =', len(set(src) - ids))
print('HR045 method tail:', [r[10][-60:] for r in reg if r[3] == 'HR045'])
