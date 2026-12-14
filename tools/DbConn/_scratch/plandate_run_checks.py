import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn, run_sql
text = open(sys.argv[1], encoding='utf-8').read()
stmts = run_sql.split_script(text, {})
c = dbconn.connect('tobe'); cur = c.cursor()
for i, s in enumerate(stmts, 1):
    st = (s if isinstance(s, str) else s[1]).rstrip().rstrip(';')
    head = st.lstrip().split(None, 1)[0].upper()
    if head not in ('SELECT', 'WITH'): continue
    cur.execute(st)
    cols = [d[0] for d in cur.description]
    rows = cur.fetchall()
    print(f'--- stmt {i} rows {len(rows)}'); print(' | '.join(cols))
    for r in rows[:40]: print(' | '.join('' if v is None else str(v) for v in r))
c.rollback()
