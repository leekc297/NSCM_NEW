# -*- coding: utf-8 -*-
"""묶음6 VM 시험 harness.json 언급 줄 목록(개선안 20261202234730_SELF_2, 2026-12-03). 분류 입력용.
사용: python -u scan_tests.py
"""
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
D = os.path.join(REPO, 'tools', 'VibeManager', 'test')
for f in sorted(os.listdir(D)):
    if not re.match(r't_.*\.js$', f):
        continue
    t = open(os.path.join(D, f), encoding='utf-8', errors='replace').read()
    if 'harness.json' not in t:
        continue
    tmp = bool(re.search(r'mkdtemp|os\.tmpdir|tmpdir\(\)', t))
    hits = [(i, l.strip()[:220]) for i, l in enumerate(t.split('\n'), 1) if 'harness.json' in l or "'Harness'" in l]
    print('=== %s tmp=%s hits=%d' % (f, tmp, len(hits)))
    for i, l in hits:
        print('  %d: %s' % (i, l))
