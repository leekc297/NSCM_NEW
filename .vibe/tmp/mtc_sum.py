import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
for k, v in d.items():
    print(k, 'tgt', len(v['tgt']), list(v['tgt'])[:4], 'order', len(v['order']), v['src'][:40])
if len(sys.argv) > 2:
    e = json.load(open(sys.argv[2], encoding='utf-8'))
    for k in d:
        print(k, 'same' if d[k] == e[k] else 'diff')
