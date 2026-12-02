import json,sys,collections
sys.stdout.reconfigure(encoding='utf-8')
d=json.load(open(sys.argv[1],encoding='utf-8'))
print(d['at'],d['totals'],d['cluster_count'],sum(d['ignored'].values()))
for c in d['clusters']:
    if c['kind'] in('L1','L3','L4','L5'):
        print(c['kind'],c['count'],c['what'][:150],c['refs'][:20])
        for s in c['samples']: print('     ',s['ref'],s['text'][:200])
