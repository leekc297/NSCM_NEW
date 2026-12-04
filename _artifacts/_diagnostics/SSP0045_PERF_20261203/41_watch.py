import oracledb,time
env=dict(l.strip().split('=',1) for l in open('C:/Projects/NSCM/.env.asis',encoding='utf-8') if '=' in l and not l.startswith('#'))
cx=oracledb.connect(user=env['TOBE_DB_USER'],password=env['TOBE_DB_PASS'],dsn=f"{env['TOBE_DB_HOST']}:{env['TOBE_DB_PORT']}/{env['TOBE_DB_PDB']}")
cx.call_timeout=60000;c=cx.cursor()
while True:
  s=c.execute("select sid,status,event,last_call_et from v$session where sid=51 and username='SYSTEM'").fetchall()
  j=c.execute("select count(*) from dba_tables where table_name like 'SYS_JOURNAL_1701%'").fetchone()[0]
  i=c.execute("select status,visibility from dba_indexes where index_name='IX06_FP_DAILY_PRODUCTIOIN_PLAN_H'").fetchall()
  lo=c.execute("select opname,sofar,totalwork,time_remaining from v$session_longops where sid=51 and time_remaining>0").fetchall()
  print(time.strftime('%T'),s,'journal',j,i,lo,flush=True)
  if not s or s[0][1]!='ACTIVE': break
  time.sleep(30)
