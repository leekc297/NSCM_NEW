# -*- coding: utf-8 -*-
"""PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장에 OPT_PARAM 힌트(optimizer_adaptive_plans TRUE, optimizer_dynamic_sampling 2) 추가
  python -u 26_optparam.py build|apply|restore
build   : DB 원문(새로 조회)이 TOBE 와 같을 때 TOBE2 생성(줄 수 그대로, 이력 1줄 추가)
apply   : DB == TOBE 일 때만 TOBE2 컴파일
restore : DB == TOBE2 일 때만 TOBE 로 되돌림
"""
import sys, re, pathlib, datetime, importlib.util

HERE = pathlib.Path(__file__).resolve().parent
mode = sys.argv[1]
sys.argv = [sys.argv[0], 'none']
spec = importlib.util.spec_from_file_location('m11', HERE / '11_apply_tuning.py')
m11 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m11)

TOBE = HERE / 'PKG_SSP0045.BODY.TOBE.sql'
TOBE2 = HERE / 'PKG_SSP0045.BODY.TOBE2.sql'
H = "/*+ OPT_PARAM('optimizer_adaptive_plans' 'true') OPT_PARAM('optimizer_dynamic_sampling' 2) */"
HQ = H.replace("'", "''")          # 동적 SQL 문자열 안
HIST_ANCHOR = " * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST Inspection plan(SCM_DNM_PLAN_FROZEN_V) 별도 INSERT, 특성 공정 목록 변수 전달"
HIST_ADD = " * 2026.12.03   ZIONEX       속도 개선 : P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장 25곳에 실행 계획 설정 고정(optimizer_adaptive_plans TRUE, optimizer_dynamic_sampling 2)"

# (이름, 정규식, 바꿀 식, 사내 건수)
RULES = [
    ('INSERT GT', r'INSERT INTO GT_SSP0045_', 'INSERT ' + H + ' INTO GT_SSP0045_', 19),
    ('품목 목록', r'SELECT DISTINCT IA\.ITEM_ID', 'SELECT ' + H + ' DISTINCT IA.ITEM_ID', 1),
    ('계획 버전', r'SELECT (PLAN_START_YYYYMMDD\r?\n\s+, PLAN_TYPE\r?\n\s+, PLAN_SEQ\r?\n\s+INTO)', 'SELECT ' + H + r' \1', 1),
    ('대상 품목 건수', r'SELECT COUNT\(\*\) INTO V_FILTER_CNT', 'SELECT ' + H + ' COUNT(*) INTO V_FILTER_CNT', 1),
    ('특성 공정', r'SELECT COUNT\(\*\)(\r?\n\s+, MAX\(CASE WHEN RN =  1)', 'SELECT ' + H + r' COUNT(*)\1', 1),
    ('LT DAY', r'UPDATE GT_SSP0045_SHIP_ROW', 'UPDATE ' + H + ' GT_SSP0045_SHIP_ROW', 1),
    ('결과 조회', r"'SELECT P\.DIVISION_ID'", "'SELECT " + HQ + " P.DIVISION_ID'", 1),
]


def build(src):
    a = src.index('PROCEDURE P_SSP0045_GET_SHIPMENT_REQUEST')
    b = src.index('END P_SSP0045_GET_SHIPMENT_REQUEST;')
    body = src[a:b]
    for name, pat, rep, want in RULES:
        n = len(re.findall(pat, body))
        assert n == want, f'{name} {n}건, 기대 {want}건'
        body = re.sub(pat, lambda mo, r=rep: mo.expand(r), body)
    out = src[:a] + body + src[b:]
    i = out.index(HIST_ANCHOR)
    j = out.index('\n', i) + 1
    eol = '\r\n' if out[j - 2] == '\r' else '\n'
    out = out[:j] + HIST_ADD + eol + out[j:]
    return out


c, cur = m11.conn()
now = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
db = m11.db_src(cur)
if mode == 'build':
    assert db == m11.rd(TOBE), 'DB 원문이 TOBE 와 다름'
    out = build(db)
    TOBE2.write_text(out, encoding='utf-8', newline='')
    print(now, 'BUILD', m11.ddl_time(cur), 'TOBE lines', db.count('\n'), 'TOBE2 lines', out.count('\n'), 'hint', out.count(H) + out.count(HQ))
elif mode in ('apply', 'restore'):
    want_now, target = (TOBE, TOBE2) if mode == 'apply' else (TOBE2, TOBE)
    if db != m11.rd(want_now):
        print(now, 'FRESH-GATE 불일치, 중단', m11.ddl_time(cur))
        sys.exit(3)
    print(now, 'FRESH-GATE 통과', m11.ddl_time(cur))
    m11.compile_body(cur, m11.rd(target))
    errs, st = m11.check(cur)
    same = m11.db_src(cur) == m11.rd(target)
    print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), mode.upper(), 'status', st, 'errors', errs, 'DB==target', same, m11.ddl_time(cur))
    sys.exit(0 if (not errs and same and all(s == 'VALID' for _, s in st)) else 4)
