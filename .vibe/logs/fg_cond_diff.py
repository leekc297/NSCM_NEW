import csv, os, glob, json
snap = json.load(open('.vibe/logs/fg_regen_after.json', encoding='utf-8'))['snapshot']
tot, per = 0, {}
for d in sorted(glob.glob(os.path.join(snap, '*'))):
    sid = os.path.basename(d)
    p0, p1 = os.path.join(d, 'lock_rules.csv'), os.path.join('Doc/asisfacts/screens', sid, 'lock_rules.csv')
    if not os.path.exists(p0):
        continue
    r0 = list(csv.DictReader(open(p0, encoding='utf-8-sig')))
    r1 = list(csv.DictReader(open(p1, encoding='utf-8-sig')))
    if len(r0) != len(r1):
        print('ROWS', sid, len(r0), len(r1))
    n = sum(1 for a, b in zip(r0, r1) if a.get('cond') != b.get('cond'))
    if n:
        per[sid] = n; tot += n
print('snapshot', snap, 'screens', len(glob.glob(os.path.join(snap, '*'))))
print('cond 바뀐 문장', tot, per)
