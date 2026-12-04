"""사내 ZIOUI1 IX06 효과 측정. 단계: base | create | inv | view_ix06 | visible | restore_view
사용: python -u 41_corp_ix06.py <단계>"""
import sys, time, re, oracledb
D = 'C:/Projects/NSCM/_artifacts/_diagnostics/SSP0045_PERF_20261203/'
env = dict(l.strip().split('=', 1) for l in open('C:/Projects/NSCM/.env.asis', encoding='utf-8') if '=' in l and not l.startswith('#'))
cx = oracledb.connect(user=env['TOBE_DB_USER'], password=env['TOBE_DB_PASS'],
                      dsn=f"{env['TOBE_DB_HOST']}:{env['TOBE_DB_PORT']}/{env['TOBE_DB_PDB']}")
cx.call_timeout = 0 if sys.argv[1] == "create" else 600000
c = cx.cursor()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
OPS = [r[0] for r in c.execute("SELECT SEGMENT1 FROM SCM_MGR.SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE = 'OPERATION_CHAR' AND VALID_YN = 'Y' ORDER BY SEGMENT1")]
print('특성 공정', len(OPS))
OP = (OPS + [None] * 10)[:10]
SQL = ("SELECT COUNT(*), SUM(FP.PLAN_QTY), SUM(FP.PLAN_IN_QTY) FROM SCM_MGR.SCM_DNM_PLAN_FROZEN_V FP"
       " WHERE FP.DIVISION_ID = :D AND FP.PLAN_DATE >= TRUNC(SYSDATE) AND FP.PLAN_DATE <= TRUNC(SYSDATE) + 55"
       " AND FP.PLAN_QTY > 0 AND FP.PLAN_IN_QTY > 0 AND FP.DIVISION_ID <> '40'"
       " AND FP.OPERATION_ID IN (:O1, :O2, :O3, :O4, :O5, :O6, :O7, :O8, :O9, :O10)")


def stat(n):
    return c.execute("SELECT M.VALUE FROM V$MYSTAT M JOIN V$STATNAME S ON S.STATISTIC# = M.STATISTIC# WHERE S.NAME = :1", [n]).fetchone()[0]


def run(tag):
    g0, r0, t0 = stat('session logical reads'), stat('physical reads'), time.time()
    row = c.execute(SQL + f" /* SSP0045_IX06_{tag} */", ['82'] + OP).fetchone()
    g1, r1 = stat('session logical reads'), stat('physical reads')
    print(f'[{tag}] rows={row[0]} qty={row[1]} in_qty={row[2]} sec={time.time()-t0:.2f} gets={g1-g0} disk={r1-r0}', flush=True)
    sid = c.execute(f"SELECT SQL_ID, CHILD_NUMBER FROM V$SQL WHERE SQL_TEXT LIKE '%SSP0045_IX06_{tag} */%' AND SQL_TEXT NOT LIKE '%V$SQL%' ORDER BY LAST_ACTIVE_TIME DESC FETCH FIRST 1 ROWS ONLY").fetchone()
    if sid:
        idx = c.execute("SELECT DISTINCT OBJECT_NAME FROM V$SQL_PLAN WHERE SQL_ID = :1 AND CHILD_NUMBER = :2 AND OBJECT_NAME LIKE '%FP_DAILY_PRODUCTIOIN_PLAN_H%'", list(sid)).fetchall()
        print(f'    plan {sid} FP 계획 표 사용: {[i[0] for i in idx]}', flush=True)


step = sys.argv[1]
if step == 'base':
    run('BASE_1'); run('BASE_2')
elif step == 'create':
    t = time.time()
    c.execute("CREATE INDEX FP_MGR.IX06_FP_DAILY_PRODUCTIOIN_PLAN_H ON FP_MGR.FP_DAILY_PRODUCTIOIN_PLAN_H (OPERATION_ID, SITE_ID, PLANT_ID, PLAN_DATE) ONLINE INVISIBLE")
    print(f'create {time.time()-t:.1f}s')
    print(c.execute("SELECT ROUND(SUM(BYTES)/1048576) FROM DBA_SEGMENTS WHERE OWNER='FP_MGR' AND SEGMENT_NAME='IX06_FP_DAILY_PRODUCTIOIN_PLAN_H'").fetchone())
elif step == 'inv':
    c.execute("ALTER SESSION SET OPTIMIZER_USE_INVISIBLE_INDEXES = TRUE")
    run('INV_1'); run('INV_2')
elif step == 'view_ix06':
    # 기준 원문 = 지금 DB 원문(DBA_VIEWS). DBMS_METADATA DDL 도 보관
    txt = c.execute("SELECT TEXT FROM DBA_VIEWS WHERE OWNER='FP_MGR' AND VIEW_NAME='IF_FP_RELEASE_PLAN_V'").fetchone()[0]
    ddl = c.execute("SELECT DBMS_METADATA.GET_DDL('VIEW','IF_FP_RELEASE_PLAN_V','FP_MGR') FROM DUAL").fetchone()[0].read()
    open(D + '41_IF_FP_RELEASE_PLAN_V_BEFORE_DDL.sql', 'w', encoding='utf-8', newline='').write(ddl)
    # FRESH-GATE: 바꾸기 직전 다시 읽어 같은지 확인
    assert c.execute("SELECT TEXT FROM DBA_VIEWS WHERE OWNER='FP_MGR' AND VIEW_NAME='IF_FP_RELEASE_PLAN_V'").fetchone()[0] == txt
    open(D + '41_IF_FP_RELEASE_PLAN_V_BEFORE.txt', 'w', encoding='utf-8', newline='').write(txt)
    a = 'INDEX(DPP IX01_FP_DAILY_PRODUCTIOIN_PLAN_H)'
    assert txt.count(a) == 1, txt.count(a)
    c.execute("CREATE OR REPLACE VIEW FP_MGR.IF_FP_RELEASE_PLAN_V AS " + txt.replace(a, 'INDEX(DPP IX06_FP_DAILY_PRODUCTIOIN_PLAN_H)'))
    c.execute("ALTER SESSION SET OPTIMIZER_USE_INVISIBLE_INDEXES = TRUE")
    run('VIEW06_1'); run('VIEW06_2')
elif step == 'restore_view':
    txt = open(D + '41_IF_FP_RELEASE_PLAN_V_BEFORE.txt', encoding='utf-8', newline='').read()
    # FRESH-GATE: 지금 DB 원문이 보관본에서 힌트 1곳만 바꾼 판인지 확인한 뒤 되돌림
    cur_txt = c.execute("SELECT TEXT FROM DBA_VIEWS WHERE OWNER='FP_MGR' AND VIEW_NAME='IF_FP_RELEASE_PLAN_V'").fetchone()[0]
    assert cur_txt == txt.replace('INDEX(DPP IX01_FP_DAILY_PRODUCTIOIN_PLAN_H)', 'INDEX(DPP IX06_FP_DAILY_PRODUCTIOIN_PLAN_H)'), 'DB 원문이 바뀜. 되돌리지 않음'
    c.execute("CREATE OR REPLACE VIEW FP_MGR.IF_FP_RELEASE_PLAN_V AS " + txt)
    print('restored', c.execute("SELECT STATUS FROM DBA_OBJECTS WHERE OWNER='FP_MGR' AND OBJECT_NAME='IF_FP_RELEASE_PLAN_V'").fetchone())
elif step == 'drop':
    c.execute("DROP INDEX FP_MGR.IX06_FP_DAILY_PRODUCTIOIN_PLAN_H ONLINE"); print('dropped')
print(c.execute("SELECT OBJECT_NAME, STATUS FROM DBA_OBJECTS WHERE STATUS <> 'VALID' AND OWNER IN ('FP_MGR','SCM_MGR') AND OBJECT_NAME IN ('IF_FP_RELEASE_PLAN_V','SCM_DNM_PLAN_FROZEN_V','PKG_SSP0045')").fetchall())
