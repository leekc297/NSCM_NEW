import re, sys, time, oracledb
path = sys.argv[1]
env = {}
for ln in open('C:/Projects/NSCM/.env.asis', encoding='utf-8'):
    if '=' in ln and not ln.startswith('#'):
        k, v = ln.strip().split('=', 1)
        env[k] = v
cx = oracledb.connect(user=env['TOBE_DB_USER'], password=env['TOBE_DB_PASS'],
                      dsn=f"{env['TOBE_DB_HOST']}:{env['TOBE_DB_PORT']}/{env['TOBE_DB_PDB']}")
cx.call_timeout = 1200000
cur = cx.cursor()
cur.callproc('DBMS_OUTPUT.ENABLE', [None])
txt = open(path, encoding='utf-8').read()
lines = [l for l in txt.splitlines() if not re.match(r'^\s*(SET|SPOOL|PROMPT|WHENEVER)\b', l) and not l.strip().startswith('--')]
body = '\n'.join(lines)
stmts = []
buf = []
in_plsql = False
for l in body.splitlines():
    if re.match(r'^\s*(DECLARE|BEGIN)\b', l) and not ''.join(buf).strip():
        buf = []
        in_plsql = True
    if in_plsql:
        if l.strip() == '/':
            stmts.append('\n'.join(buf)); buf = []; in_plsql = False
        else:
            buf.append(l)
        continue
    buf.append(l)
    if l.rstrip().endswith(';'):
        s = '\n'.join(buf).strip().rstrip(';')
        if s:
            stmts.append(s)
        buf = []
fail = 0
for i, s in enumerate(stmts, 1):
    t = time.time()
    head = re.sub(r'\s+', ' ', s)[:60]
    try:
        cur.execute(s)
        n = 0
        first = None
        if cur.description:
            rows = cur.fetchall(); n = len(rows); first = rows[0] if rows else None
        out = []
        sv = cur.var(str); st = cur.var(int)
        while True:
            cur.callproc('DBMS_OUTPUT.GET_LINE', (sv, st))
            if st.getvalue() != 0: break
            out.append(sv.getvalue())
        print(f'[{i}] OK {time.time()-t:.1f}s rows={n} first={first} out={out} | {head}', flush=True)
    except Exception as e:
        fail += 1
        print(f'[{i}] ERROR {time.time()-t:.1f}s {str(e).splitlines()[0]} | {head}', flush=True)
print(f'stmts={len(stmts)} fail={fail}')
