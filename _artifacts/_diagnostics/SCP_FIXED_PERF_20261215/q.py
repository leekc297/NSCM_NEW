import sys,os
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t,c=P.connect()
cur=c
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
sql=open(sys.argv[1],encoding='utf-8').read() if os.path.exists(sys.argv[1]) else sys.argv[1]
for s in [x.strip() for x in sql.split('\n/\n') if x.strip()]:
    s=s.rstrip(';') if not s.upper().startswith(('BEGIN','DECLARE')) else s
    print('>>',s[:150].replace('\n',' '))
    try:
        cur.execute(s)
        if cur.description:
            print(' | '.join(d[0] for d in cur.description))
            for r in cur.fetchmany(int(os.environ.get('MAXR','200'))): print(' | '.join('' if v is None else str(v) for v in r))
        else: print('rows',cur.rowcount)
    except Exception as e: print('ERR',e)
