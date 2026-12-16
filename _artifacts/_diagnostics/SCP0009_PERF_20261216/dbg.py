import sys, json, re, io
exec(io.open('_artifacts/_diagnostics/SCP0009_PERF_20261216/test_wkupd.py', encoding='utf-8').read().split("SNAP = ")[0].replace("mk('body_before.sql', 'PKG_SCP0009_ZA'); mk('body_after.sql', 'PKG_SCP0009_ZB')", ''))
for n, mode in ((5,'lob'),(40,'str'),(40,'lob'),(55,'str')):
    rows = t3[:n]
    rc = cur.var(oracledb.DB_TYPE_CURSOR)
    try:
        cur.callproc('PKG_SCP0009_ZA.P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON', [c.createlob(oracledb.DB_TYPE_CLOB, json.dumps(rows)) if mode=='lob' else json.dumps(rows), rc]); print(n, mode, len(json.dumps(rows)), rc.getvalue().fetchall())
    except Exception as e:
        print(n, mode, len(json.dumps(rows)), 'ERR', str(e)[:120]); print(json.dumps(rows[0])[:600])
    c.rollback()
