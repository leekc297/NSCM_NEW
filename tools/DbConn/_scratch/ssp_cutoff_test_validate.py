import sys, re
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn, run_sql
path = sys.argv[1]
text = open(path, encoding='utf-8').read()
stmts = run_sql.split_script(text, {})
c = dbconn.connect('tobe'); cur = c.cursor()
ok = err = 0; calls = []
for i, s in enumerate(stmts, 1):
    st = s if isinstance(s, str) else s[1]
    sub = re.sub(r'(SCP_ANL_PRODUCTION_PLAN|SCP_ANL_SHIPMENT_PLAN_SEMI)_(TEST|BAK1211)\b', r'\1', st)
    head = sub.lstrip().split(None, 1)[0].upper()
    first = sub.strip().splitlines()[0][:70]
    try:
        if head == 'CALL':
            calls.append(first); continue
        if head == 'CREATE':
            sel = sub[sub.upper().index(' AS\nSELECT')+4:] if ' AS\nSELECT' in sub.upper() else sub[sub.upper().index('AS SELECT')+3:]
            cur.execute('EXPLAIN PLAN FOR ' + sel.rstrip().rstrip(';'))
        elif head in ('SELECT', 'WITH'):
            cur.execute('EXPLAIN PLAN FOR ' + sub.rstrip().rstrip(';'))
        elif head in ('DECLARE', 'BEGIN'):
            cur.callproc('DBMS_SQL.PARSE', [cur.callfunc('DBMS_SQL.OPEN_CURSOR', int), sub.rstrip().rstrip('/'), 1])
        else:
            print('SKIP', i, first); continue
        ok += 1; print('OK ', i, head, first)
    except Exception as e:
        err += 1; print('ERR', i, head, first, '=>', dbconn.mask(str(e))[:200])
c.rollback()
print('statements', len(stmts), 'ok', ok, 'err', err, 'calls', len(calls))
for x in calls: print('  CALL', x)
