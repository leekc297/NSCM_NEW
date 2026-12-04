import csv, os, json, sys
snap = json.load(open('.vibe/logs/fg_regen_after.json', encoding='utf-8'))['snapshot']
for sid in sys.argv[1:]:
    r0 = list(csv.DictReader(open(os.path.join(snap, sid, 'lock_rules.csv'), encoding='utf-8-sig')))
    r1 = list(csv.DictReader(open(os.path.join('Doc/asisfacts/screens', sid, 'lock_rules.csv'), encoding='utf-8-sig')))
    for a, b in zip(r0, r1):
        if a.get('cond') != b.get('cond'):
            ca, cb = a['cond'], b['cond']
            i = 0
            while i < min(len(ca), len(cb)) and ca[i] == cb[i]:
                i += 1
            print(sid, a['method'], a['line'], '| B:', ca[max(0, i - 40):][:260], '| A:', cb[max(0, i - 40):][:260])
