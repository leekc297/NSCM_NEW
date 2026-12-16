# 주간 저장 UPDATE 이동 전후 사본 대조(사내 ZIOUI1). 사본 PKG_SCP0009_ZA(종전), PKG_SCP0009_ZB(수정). 실행마다 ROLLBACK
import sys, io, re, json, time, hashlib
sys.path.insert(0, '_artifacts/_diagnostics'); sys.stdout.reconfigure(encoding='utf-8')
import ora, oracledb
D = '_artifacts/_diagnostics/SCP0009_PERF_20261216/'
u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 1800000
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
spec = io.open(D + 'spec_before.sql', encoding='utf-8').read()
def mk(body_file, name):
    b = io.open(D + body_file, encoding='utf-8').read()
    i0 = b.index('PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY\n'); i1 = b.index('END P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY;')
    seg = b[i0:i1]; ex = seg.rindex('    EXCEPTION\n        WHEN OTHERS THEN')
    head = seg[:ex]; n = head.count('\n            COMMIT;')
    assert n == 2, n
    seg = head.replace('\n            COMMIT;', '\n            NULL; /* TEST NO COMMIT */') + seg[ex:]
    b = b[:i0] + seg + b[i1:]
    for s in (spec, b):
        s2 = re.sub(r'\bPKG_SCP0009\b', name, s, count=0)
        cur.execute('CREATE OR REPLACE ' + s2.strip())
    cur.execute("SELECT OBJECT_TYPE, STATUS FROM USER_OBJECTS WHERE OBJECT_NAME = :n", n=name)
    st = cur.fetchall(); print(name, st, flush=True)
    cur.execute("SELECT LINE, TEXT FROM USER_ERRORS WHERE NAME = :n", n=name); e = cur.fetchall()
    assert not e, e[:5]
cur.execute("SELECT USER FROM DUAL"); print('user', cur.fetchone())
mk('body_before.sql', 'PKG_SCP0009_ZA'); mk('body_after.sql', 'PKG_SCP0009_ZB')

calls = json.load(open(D + 'calls_save.json', encoding='utf-8'))
t1 = [r for x in calls for r in json.loads(x['args'][0]) if r['bucketType'] == 'WEEKLY' and r['planType'] == 'MA' and r['seq'] == '1']
# 큰 입력: 원장 조합 40개 x 주차 5개
cur.execute("""SELECT * FROM (SELECT DISTINCT BIZ_TYPE, PROJECT_CODE, ITEM_ID, TO_SITE, INCOTERMS, FROM_SITE, BOD_ID, NVL(ORIGIN_FROM_DIVISION_ID,'81'), NVL(ORIGIN_TO_DIVISION_ID,'81')
                FROM SCP_ANL_SHIPMENT_PLAN_FG WHERE PLAN_START_YYYYMMDD_DATE = DATE '2026-11-16' AND PLAN_START_YYYYMMDD = '20261116'
                 AND DIVISION_ID = '81' AND PLAN_TYPE = 'MA' AND SEQ = 1 AND MEASURE = 'SHIP_PLAN_AMEND' ORDER BY 3, 2, 4) WHERE ROWNUM <= 40""")
combos = cur.fetchall()
weeks = ['20261149', '20261250', '20261251', '20261252', '20270101']
tmpl = t1[0]
t3 = []
for k, cb in enumerate(combos):
    for j, w in enumerate(weeks):
        r = dict(tmpl); r.update(bizType=cb[0], projectCode=cb[1], itemId=cb[2], toSite=cb[3], incoterms=cb[4], fromSite=cb[5], bodId=str(cb[6]),
                                 originFromDivisionId=cb[7], originToDivisionId=cb[8], yyyymmdd=w, qty=str((k * 7 + j * 3) % 50 + 1))
        t3.append(r)
t2 = [dict(r) for r in t1]; t2[-1]['lastUpdatedBy'] = 'other_user'
cases = [('T1 로그 입력 11행', t1), ('T2 수정자 2개(종전 경로)', t2), ('T3 원장 조합 40x주차 5 = 200행', t3)]
import os
if os.getenv('ONLY_T3'): cases = cases[2:]

SNAP = """SELECT DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, BIZ_TYPE, PROJECT_CODE, ITEM_ID, TO_SITE, INCOTERMS, FROM_SITE, BOD_ID, MEASURE, YYYYMMDD, QTY, LAST_UPDATED_BY,
                 TO_CHAR(LAST_UPDATE_DATE, 'YYYYMMDDHH24MISS')
            FROM SCP_ANL_SHIPMENT_PLAN_FG WHERE PLAN_START_YYYYMMDD_DATE = DATE '2026-11-16' AND DIVISION_ID = '81' AND PLAN_TYPE = 'MA'
             AND (LAST_UPDATE_DATE >= SYSDATE - 1/24 OR LAST_UPDATED_BY IN ('minyonglee1', 'other_user')) ORDER BY 1,2,3,4,5,6,7,8,9,10,11,12,13"""
SNAPF = """SELECT FIX_ID, DIVISION_ID, BIZ_TYPE, ITEM_ID, TO_SITE, FROM_SITE, BOD_ID, YYYYMMDD, PROJECT_CODE, QTY, LAST_UPDATED_BY FROM SCP_ANL_SHIPMENT_PLAN_FIX
             WHERE LAST_UPDATE_DATE >= SYSDATE - 1/24 ORDER BY 1,2,3,4,5,6,7,8"""
def run(pkg, rows):
    cur.execute("SELECT COUNT(*) FROM SCP_ANL_SHIPMENT_PLAN_FG WHERE PLAN_START_YYYYMMDD_DATE = DATE '2026-11-16' AND DIVISION_ID='81' AND LAST_UPDATE_DATE >= SYSDATE - 1/24")
    pre = cur.fetchone()[0]
    rc = cur.var(oracledb.DB_TYPE_CURSOR); t = time.time()
    js = json.dumps(rows, ensure_ascii=False); ch = [js[i:i + 8000] for i in range(0, len(js), 8000)]
    blk = 'DECLARE L CLOB; BEGIN DBMS_LOB.CREATETEMPORARY(L, TRUE); ' + ' '.join("DBMS_LOB.WRITEAPPEND(L, LENGTH(:c%d), :c%d);" % (i, i) for i in range(len(ch))) + ' ' + pkg + '.P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON(L, :rc); END;'
    bv = {'c%d' % i: x for i, x in enumerate(ch)}; bv['rc'] = rc
    cur.execute(blk, bv)
    el = time.time() - t; res = rc.getvalue().fetchall()
    cur.execute(SNAP); fg = [r[:15] for r in cur.fetchall()]
    cur.execute(SNAPF); fx = cur.fetchall()
    cur.execute("""SELECT COUNT(*), COUNT(DISTINCT TO_CHAR(LAST_UPDATE_DATE,'YYYYMMDDHH24MISS')) FROM SCP_ANL_SHIPMENT_PLAN_FG
                    WHERE PLAN_START_YYYYMMDD_DATE = DATE '2026-11-16' AND DIVISION_ID='81' AND LAST_UPDATE_DATE >= SYSDATE - 1/24""")
    upd = cur.fetchone()
    c.rollback()
    h = lambda x: hashlib.sha1(json.dumps(x, default=str).encode()).hexdigest()[:12]
    return dict(sec=round(el, 2), res=res, pre=pre, fg=len(fg), fgh=h(fg), fx=len(fx), fxh=h(fx), upd=upd)
ok = True
out = []
for name, rows in cases:
    a = run('PKG_SCP0009_ZA', rows); b = run('PKG_SCP0009_ZB', rows)
    same = a['fgh'] == b['fgh'] and a['fxh'] == b['fxh'] and str(a['res'][0][:2]) == str(b['res'][0][:2])
    ok &= same
    print(name, '| 종전', a, '| 수정', b, '| 같음' if same else '| 다름', flush=True)
    out.append(dict(case=name, before=a, after=b, same=same))
json.dump(out, open(D + 'test_wkupd.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
for n in ('PKG_SCP0009_ZA', 'PKG_SCP0009_ZB'):
    cur.execute('DROP PACKAGE ' + n)
print('사본 삭제', '결과', 'PASS' if ok else 'FAIL')
