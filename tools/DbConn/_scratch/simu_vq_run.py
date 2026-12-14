import sys, re, time
sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
db, path, d = sys.argv[1], sys.argv[2], sys.argv[3]
t = open(path, encoding='utf-8').read()
if db == 'tobe':
    t = t.replace("TO_CHAR(SYSDATE, 'YYYYMMDD') AS PLAN_START FROM DUAL", f"'{d}' AS PLAN_START FROM DUAL")
    parts = re.split(r'(?m)^;\s*$', t)
else:
    t = t.replace("CONVERT(VARCHAR(8), GETDATE(), 112) AS PLAN_START)", f"'{d}' AS PLAN_START)")
    parts = re.split(r'(?m)^;\s*\nGO\s*$', t)
c = dbconn.connect(db); cur = c.cursor()
for s in parts:
    m = re.search(r'-- \[([VWX]\d)\]', s); body = re.sub(r'(?m)^--[^\n]*\n?', '', s).strip()
    if not body or not m: continue
    t0 = time.time()
    try:
        cur.execute(body); rows = cur.fetchall()
        print(m.group(1), 'rows', len(rows), f'{time.time()-t0:.1f}s', flush=True)
        for r in rows[:6]: print('   ', tuple(str(v)[:24] for v in r))
    except Exception as e:
        print(m.group(1), 'ERR', str(e)[:300], f'{time.time()-t0:.1f}s', flush=True)
