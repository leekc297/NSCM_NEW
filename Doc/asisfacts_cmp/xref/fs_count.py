# -*- coding: utf-8 -*-
"""facts_scan 결과 JSON 에서 지정 key 건수와 UNRESOLVED 합계를 출력(개선안 20261128095642_SELF 검증용)
  python fs_count.py <facts_scan out json> [key ...]"""
import json, sys

d = json.load(open(sys.argv[1], encoding='utf-8'))
print('totals', json.dumps(d.get('totals'), ensure_ascii=False))
keys = sys.argv[2:] or ['U|89e96eee']
for c in d.get('clusters', []):
    k = c.get('key') or c.get('id') or ''
    if any(x in json.dumps(c, ensure_ascii=False) for x in keys):
        print(json.dumps({kk: c[kk] for kk in c if kk not in ('rows', 'samples', 'items')}, ensure_ascii=False)[:800])
