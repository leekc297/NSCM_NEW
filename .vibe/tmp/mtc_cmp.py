import sys, json
sys.path.insert(0, 'tools/Docs')
import make_testcases as M
out = {}
for i in ['SYS0020', 'SYS0016', 'SYS0019', 'SYS0021', 'DMF0004', 'SCP0096']:
    S = M.Screen(i)
    o = S.search_order()
    out[i] = {'tgt': {k: sorted(v) for k, v in S.tgt_tables.items()}, 'order': [x.get('ctl') for x in o], 'src': S.search_src}
print(json.dumps(out, ensure_ascii=False))
