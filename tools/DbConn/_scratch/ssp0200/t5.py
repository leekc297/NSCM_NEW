import re,time,sys; from lib200 import *
s=open(sys.argv[1],encoding='utf8').read(); c=conn(); k=c.cursor()
for st in re.findall(r"^(?:WITH|SELECT).*?^;",s,re.S|re.M):
    st=st[:-1]; b=':V_DAY' in st
    for day in (('20261211','20261106') if b else (None,)):
        t=time.time(); k.execute(st,{'V_DAY':day} if b else {}); r=k.fetchall(); print(day,round(time.time()-t,2),'s',len(r),[d[0] for d in k.description]); print(*r[:4],sep='\n')
k.execute("select trigger_name from all_triggers where table_name='XIF_ERP_SHIP_PLAN_CONFIRM_S'"); print('트리거',k.fetchall())
k.execute("select count(*) from dba_scheduler_jobs where owner in ('INF_MGR','SCM_MGR') and enabled='TRUE'"); print('잡',k.fetchall())
