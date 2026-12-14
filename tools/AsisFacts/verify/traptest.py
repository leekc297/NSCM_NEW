# -*- coding: utf-8 -*-
"""주석/문자열/#if 함정 회귀 테스트. 사용: python traptest.py <AsisFacts outDir>"""
import csv, os, sys
out = sys.argv[1]
def rd(f): return list(csv.DictReader(open(os.path.join(out, f), encoding='utf-8-sig')))
sites = [r for r in rd('sites.csv') if r['target'] == 'FoxDataRequest' or r['site_kind'] == 'derived']
def state(r): return 'commented' if r['commented'] == '1' else ('inactive' if r['active'] == '0' else 'active')
got = {}
for r in sites:
    for v in r['values'].split(' || '):
        if 'T_' in v: got.setdefault(v.replace('DM.', ''), set()).add(state(r))
exp = {
 'T_ACTIVE_1': {'active'}, 'T_ACTIVE_2': {'active'}, 'T_ACTIVE_3': {'active'}, 'T_ACTIVE_4': {'active'},
 'T_ACTIVE_5': {'active'}, 'T_ACTIVE_6': {'active'}, 'T_ACTIVE_7': {'active'},
 'T_ACTIVE_8': {'active'},
 'T_COMMENT_1': {'commented'}, 'T_COMMENT_2': {'commented'}, 'T_COMMENT_3': {'commented'},
 # 2026-11-29 T730 인스턴스 필드(생성자 인자): 그 인스턴스의 값만. 다른 생성 지점 값이 곱해지면 unexpected 로 FAIL
 'T_IA_T_ONE': {'active'}, 'T_IA_T_CHAIN': {'active'}, 'T_IA_T_ALIAS': {'active'}, 'T_IA_T_SINK': {'active'}, 'T_IC_T_THREE': {'active'},
 'T_IF_T_FLD': {'active'}, 'T_ID_T_DIRECT': {'active'}, 'T_IB_T_TWO': {'active'}, 'T_IX_T_MULTI': {'active'}, 'T_IY_T_MULTI': {'active'},
 'T_IV_T_VIA': {'active'}, 'T_IL_T_OK': {'active'}, '{?this.definition_path}T_FACTORY': {'active'},
 'T_PA_T_LOAD': {'active'}, 'T_PB_T_LOAD': {'active'}, 'T_PA_T_HELP': {'active'}, 'T_PB_T_HELP': {'active'},
 'T_TN_T_T': {'active'}, 'T_TS_T_T': {'active'},
 # 2026-12-11 개선안 20261203090806_SELF: 종전 합집합 경로에서 생성 지점 매개변수(OpenTP pp)는 {?this.q}. 종전 {p:pp}T_T 는 unexpected 로 FAIL
 '{?this.q}T_T': {'active'},
 'T_COMMENT_4': {'commented'}, 'T_COMMENT_5': {'commented'}, 'T_INACTIVE_1': {'inactive'},
}
fail = 0
for k, v in exp.items():
    ok = got.get(k) == v
    fail += not ok
    print(('OK  ' if ok else 'FAIL'), k, 'expected', v, 'got', got.get(k))
extra = set(got) - set(exp) - {'{p:id}', '{p:p}T_VIA'}   # 호출 지점에서 풀리기 전 TEMPLATE 행
if extra: print('FAIL unexpected:', extra); fail += 1
refs = rd('foxquery_sql_refs.csv')
names = {(r['key'], r['name']) for r in refs}
for k, n, want in [('DM.T_ACTIVE_3', 'REAL_TABLE', True), ('DM.T_ACTIVE_3', 'COMMENTED_TABLE', False), ('DM.T_ACTIVE_3', 'DEAD_TABLE', False)]:
    ok = ((k, n) in names) == want; fail += not ok
    print(('OK  ' if ok else 'FAIL'), 'sql ref', n, 'expected', want)
eps = rd('foxquery_endpoints.csv')
dead = [e for e in eps if e['id'] == 'T_XML_COMMENTED']
ok = len(dead) == 1 and dead[0]['commented'] == '1'; fail += not ok
print(('OK  ' if ok else 'FAIL'), 'xml commented endpoint recorded as commented')
evs = rd('events.csv'); evset = {(e['target'].replace('this.', ''), e['event']) for e in evs if e['op'] == '+='}
for tgt, ev, want in [('btnOk', 'Click', True), ('spdMain', 'CellClick', True), ('this', 'sum_week', False), ('this', 'i', False), ('this', 'Total', False)]:
    ok = ((tgt, ev) in evset) == want; fail += not ok
    print(('OK  ' if ok else 'FAIL'), 'event', tgt + '.' + ev, 'expected', want)
print('RESULT', 'PASS' if fail == 0 else f'FAIL({fail})')
sys.exit(1 if fail else 0)
