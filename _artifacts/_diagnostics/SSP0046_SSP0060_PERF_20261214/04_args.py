import sys,oracledb,json,re
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; cur=c.cursor(); cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); oracledb.defaults.fetch_lobs=False
R=[json.loads(l) for l in open('02_uilog.jsonl',encoding='utf-8')]
out={}
for pr,n in (('P_SSP0046_GET_SHIPMENT_REQUEST',8),('P_SSP0060_GET_SHIPMENT_PLAN(',10),('P_SSP0060_GET_SHIPMENT_PLAN_DETAIL',8)):
    v=[x for x in R if pr in x[5]]; v.sort(key=lambda a:-float(a[2] or 0)); pick=v[:n]+[x for x in v[n:] if x[1]>'2026-12-04 16'][:6]
    for x in pick:
        cur.execute("SELECT PARAMS,SQL_TEXT FROM SCM_COM_SQL_LOG WHERE LOG_SEQ=:a",a=x[0]); s,t=cur.fetchone()
        try:
            j=json.loads(s); a={k:w for k,w in j.items() if not k.startswith('@') and k!='procExec'}; rc={k:(len(w) if isinstance(w,list) else w) for k,w in j.items() if k.startswith('@')}
        except Exception as e: a=s[:300]; rc='parse '+str(e)
        print(pr,x[1],x[2],rc,'\n   ',a)
