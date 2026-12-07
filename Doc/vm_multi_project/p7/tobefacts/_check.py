# -*- coding: utf-8 -*-
"""tobefacts 자체 검증(v1 + 교차 확인). 사용: python -u _check.py <SAMWON 루트> <tobefacts 폴더>"""
import csv
import glob
import json
import os
import re
import sys

ROOT, D = sys.argv[1], sys.argv[2]


def rows(n):
    with open(os.path.join(D, n), encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


calls, eps, scr, sites = rows('api_calls.csv'), rows('endpoints.csv'), rows('screens.csv'), rows('sp_call_sites.csv')
res = {}

# v1-a 화면 수 = tsx 수 (glob 으로 따로 셈)
tsx = glob.glob(os.path.join(ROOT, 'packages/web/src/features/screen/*.tsx'))
res['v1a_screens_csv'] = len(scr)
res['v1a_tsx_glob'] = len(tsx)
res['v1a_pass'] = len(scr) == len(tsx)

# v1-b routes dbExecSP 호출 위치 수를 줄 단위 grep 으로 따로 셈(import 줄 제외)
grep_sites, grep_sps = 0, set()
for p in glob.glob(os.path.join(ROOT, 'packages/api/src/routes/*.ts')):
    with open(p, encoding='utf-8') as f:
        for ln in f:
            if 'dbExecSP(' in ln:
                grep_sites += ln.count('dbExecSP(')
                grep_sps.update(re.findall(r"""dbExecSP\(\s*['"]([^'"]+)['"]""", ln))
res['v1b_sites_csv'] = len(sites)
res['v1b_sites_grep'] = grep_sites
called = set(s for r in calls for s in r['sp'].split(' | ') if s)
res['v1b_called_sp'] = len(called)
res['v1b_called_not_in_routes'] = sorted(called - grep_sps)
res['v1b_pass'] = grep_sites == len(sites) == 217 and not res['v1b_called_not_in_routes']

# 교차 확인: 대응 없음 호출 중 같은 메서드, 같은 길이 경로가 있는 것(매칭기 누락 후보)
miss = [x for x in calls if x['endpoint'].startswith('(')]
near = []
for x in miss:
    s = x['url_normalized'].split('/')
    for y in eps:
        ys = y['path'].split('/')
        if y['method'] == x['method'] and len(ys) == len(s) and all(a == b or a == ':p' or b.startswith(':') for a, b in zip(s, ys)):
            near.append([x['screen'], x['line'], x['url_normalized'], y['path']])
res['miss'] = len(miss)
res['miss_matcher_suspect'] = near
res['miss_bad_source'] = [[x['screen'], x['line'], x['url_source']] for x in miss if not x['url_source'].startswith('/')]
# 교차 확인: 그리드 컬럼, 검색 필드 줄 수를 원문 줄 grep 과 비교
acc_lines = sf_lines = 0
for p in glob.glob(os.path.join(ROOT, 'packages/web/src/features/screen/*.tsx')):
    with open(p, encoding='utf-8') as f:
        for ln in f:
            acc_lines += len(re.findall(r"\.accessor\(|accessorKey:", ln))
            sf_lines += len(re.findall(r"""\{\s*name:\s*['"][^'"]+['"],\s*label:""", ln))
res['grid_columns_csv'] = len(rows('grid_columns.csv'))
res['grid_columns_grep'] = acc_lines
res['search_fields_csv'] = len(rows('search_fields.csv'))
res['search_fields_grep'] = sf_lines
res['pr_master_060_calls'] = [[x['line'], x['method'], x['url_normalized'], x['endpoint'], x['sp']] for x in calls if x['screen'] == 'PR_MASTER_060']
with open(os.path.join(D, '_check_result.json'), 'w', encoding='utf-8') as f:
    json.dump(res, f, ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False, indent=1))
