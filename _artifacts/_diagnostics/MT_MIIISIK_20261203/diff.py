import json, sys, os, re
d = os.path.dirname(os.path.abspath(__file__))
b = json.load(open(os.path.join(d, 'before.json'), encoding='utf-8'))
a = json.load(open(os.path.join(d, 'after.json'), encoding='utf-8'))
ch = [k for k in a if k not in b or a[k] != b[k]]
gone = [k for k in b if k not in a]
bad = [k for k in ch if not re.match(r'^(미이식|이식 ?안 ?함)', a[k]['status']) or b.get(k, {}).get('status')]
print(f'before excl {sum(v["excl"] for v in b.values())} after excl {sum(v["excl"] for v in a.values())} changed {len(ch)} missing {len(gone)} not_miisik_or_prev_status {len(bad)}')
excl_off = [k for k in ch if b.get(k, {}).get('excl') and not a[k]['excl']]
print(f'excl true->false {len(excl_off)}')
for k in ch: print(k, '|', b.get(k, {}).get('status'), '->', a[k]['status'][:60], '| excl', b.get(k, {}).get('excl'), '->', a[k]['excl'])
