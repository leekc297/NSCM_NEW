# -*- coding: utf-8 -*-
"""PKG_SCP0027.P_SCP0027_GET_PROJECTROUTE_ELECTRODE 속도 측정 · 사내 ZIOUI1(읽기, 회차 끝 rollback)
  python -u 03_measure.py LABEL COND [REPEAT] [ARGS|...]   환경변수 PKGN = 패키지 이름(기본 PKG_SCP0027)"""
import sys, os, time, hashlib, pathlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H = pathlib.Path(__file__).resolve().parent
PKGN = os.environ.get('PKGN', 'PKG_SCP0027'); PR = PKGN + '.P_SCP0027_GET_PROJECTROUTE_ELECTRODE'
CONDS = {'ALL8': ['81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG', '', '', '', '', '', ''], 'D3': ['81,40,82', '', '', '', '', '', '']}
label, cond = sys.argv[1:3]; rep = int(sys.argv[3]) if len(sys.argv) > 3 else 2
if len(sys.argv) > 4: CONDS[cond] = sys.argv[4].split('|')
args = CONDS[cond]
u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); c.call_timeout = 900000
cur = c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
if os.environ.get('NOFB'): cur.execute('ALTER SESSION SET "_optimizer_use_feedback"=FALSE'); print('feedback off')
if os.environ.get('KO'): cur.execute("ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'")
cur.execute("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'", n=PKGN); oid = cur.fetchone()[0]
SNAP = "SELECT PROGRAM_LINE#, SQL_ID, SUM(ELAPSED_TIME), SUM(EXECUTIONS), SUM(ROWS_PROCESSED), SUM(BUFFER_GETS) FROM V$SQL WHERE PROGRAM_ID = :o GROUP BY PROGRAM_LINE#, SQL_ID"
def snap():
    cur.execute(SNAP, o=oid); return {(r[0], r[1]): r[2:] for r in cur.fetchall()}
print(f'[{label}] {PR} {cond} ARGS={args}', flush=True)
for i in range(1, rep + 1):
    s0 = snap(); rcs = [cur.var(oracledb.CURSOR) for _ in range(3)]; rc_code = cur.var(str); rc_msg = cur.var(str)
    t0 = time.time(); cur.callproc(PR, [None if a == '' else a for a in args] + rcs + [rc_code, rc_msg]); t1 = time.time()
    outs = []
    for j, r in enumerate(rcs):
        rv = r.getvalue()
        if rv is None: outs.append(('', 0)); continue
        rows = rv.fetchall(); txt = '\n'.join(['\t'.join(x[0] for x in rv.description)] + ['\t'.join('' if v is None else str(v) for v in row) for row in rows])
        (H / f'out_{label}_{cond}_RC{j+1}.tsv').write_text(txt, encoding='utf-8'); outs.append((txt, len(rows)))
    t2 = time.time(); c.rollback()
    print(f'#{i} CALL {t1-t0:.2f}s FETCH {t2-t1:.2f}s TOTAL {t2-t0:.2f}s code={rc_code.getvalue()} ' + ' '.join(f'RC{j+1}={n} {hashlib.md5(x.encode()).hexdigest()[:10]}' for j, (x, n) in enumerate(outs)), flush=True)
    s1 = snap(); diff = []
    for k, v in s1.items():
        b = s0.get(k, (0, 0, 0, 0)); de = (v[0] or 0) - (b[0] or 0)
        if de > 0: diff.append((de / 1e6, k[0], k[1], (v[1] or 0) - (b[1] or 0), (v[2] or 0) - (b[2] or 0), (v[3] or 0) - (b[3] or 0)))
    diff.sort(reverse=True)
    for x in diff[:10]: print(f'   {x[0]:8.2f}s L{x[1]:<5} {x[2]} exec={x[3]} rows={x[4]} gets={x[5]}')
