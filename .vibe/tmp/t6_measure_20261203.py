# -*- coding: utf-8 -*-
import json, os, sys
sys.path.insert(0, 'tools/Harness/verify')
import toolhealth_scan as th
smp = {'name': "import sys\ndef main():\n    write_json(sys.argv[1], {})\n",
       'attr': "import sys, scan_io\ndef main():\n    scan_io.write_json(sys.argv[1], {})\n"}
for k, v in smp.items():
    print('t6_check', k, th.t6_check(v))
src = open('tools/Harness/verify/gen_candidate_scan.py', encoding='utf-8').read()
print('t6_check gen_candidate_scan.py', th.t6_check(src))
if len(sys.argv) > 1:
    r = json.load(open(sys.argv[1], encoding='utf-8'))
    keys = sorted(k for c in r.get('clusters', []) for k in ([c.get('key')] if c.get('key') else c.get('keys', [])) if str(k).startswith('T6'))
    print('totals', r.get('totals'))
    print('T6 keys', len(keys))
    for k in keys:
        print(' ', k)
