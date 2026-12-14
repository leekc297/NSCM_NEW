import sys, re
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
text = open(sys.argv[1], encoding='utf-8').read()
batches = [b for b in re.split(r'^\s*GO\s*$', text, flags=re.M)]
c = dbconn.connect('asis'); cur = c.cursor()
for i, b in enumerate(batches, 1):
    body = re.sub(r'/\*.*?\*/', '', b, flags=re.S).strip()
    if not body or not re.match(r'(SELECT|WITH)\b', body, re.I): continue
    cur.execute(body.rstrip(';'))
    cols = [d[0] for d in cur.description]; rows = cur.fetchall()
    print(f'--- batch {i} rows {len(rows)}'); print(' | '.join(cols))
    for r in rows[:30]: print(' | '.join('' if v is None else str(v) for v in r))
