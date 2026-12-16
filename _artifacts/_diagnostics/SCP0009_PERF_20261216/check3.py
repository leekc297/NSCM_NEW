import sys, re, time, io
sys.path.insert(0, '_artifacts/_diagnostics')
import ora, oracledb
sys.stdout.reconfigure(encoding='utf-8')
txt = io.open(sys.argv[1], encoding='utf-8').read()
info = ora.conn_info()
c = oracledb.connect(user=info[0], password=info[1], dsn=info[2]) if isinstance(info, tuple) else oracledb.connect(**info)
c.call_timeout = 120000
cur = c.cursor()
blocks = re.findall(r'PROMPT ===== \[(W\d+)\][^\n]*\n(.*?)\nPROMPT ===== END \[\1\]', txt, re.S)
fail = 0
for k, body in blocks:
    body = '\n'.join(l for l in body.split('\n') if not l.startswith('--'))
    for sql in [x.strip() for x in body.split(';\n') if x.strip()]:
      sql = sql.rstrip(';'); t = time.time()
      try:
        cur.execute(sql)
        rows = cur.fetchall() if cur.description else []
        print('[%s] %.1f초 %d행 %s' % (k, time.time() - t, len(rows), str(rows[0])[:160] if rows else ''))
      except Exception as e:
        fail += 1
        print('[%s] 오류 %s' % (k, str(e).split('\n')[0]))
print('블록 %d건 오류 %d건' % (len(blocks), fail))
