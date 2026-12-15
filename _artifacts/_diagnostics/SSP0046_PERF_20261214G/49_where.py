# 시험 행이 있는 상태에서 새 본이 머무는 문장과 실행계획 단계별 실측 행을 다른 세션에서 봄
import re,threading,time,oracledb,sys
src=open('46_fg.py',encoding='utf-8').read(); src=src.replace('c.call_timeout=90000','c.call_timeout=25000').replace("for div in('81','82','40')","for div in('81',)").replace("k.execute(\"ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR\")","k.execute(\"ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR\"); k.execute(\"ALTER SESSION SET STATISTICS_LEVEL=ALL\"); k.execute(\"SELECT SYS_CONTEXT('USERENV','SID') FROM DUAL\"); SID=k.fetchone()[0]",1)
G={'__name__':'x'}
def run():
    try: exec(src,G)
    except Exception as e: print('끝',str(e)[:80])
t=threading.Thread(target=run); t.start()
while 'u' not in G or 'SID' not in G: time.sleep(.2)
c2=G['oracledb'].connect(user=G['u'],password=G['p'],dsn=G['d']); k2=c2.cursor(); last=None; seen={}
while t.is_alive():
    k2.execute("SELECT S.SQL_ID,S.SQL_CHILD_NUMBER,Q.PROGRAM_LINE#,SUBSTR(Q.SQL_TEXT,1,50) FROM V$SESSION S,V$SQL Q WHERE S.SID=:s AND Q.SQL_ID=S.SQL_ID AND Q.CHILD_NUMBER=S.SQL_CHILD_NUMBER",s=int(G['SID'])); r=k2.fetchone()
    if r: seen[r]=seen.get(r,0)+1; last=r
    time.sleep(1)
for r,n in sorted(seen.items(),key=lambda x:-x[1])[:4]: print(n,'회',r)
r=max(seen,key=seen.get)
k2.execute("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:a,:b,'ALLSTATS LAST -PREDICATE'))",a=r[0],b=r[1]); o=[x[0] for x in k2.fetchall()]
i=next(i for i,x in enumerate(o) if 'Plan hash' in x); print('\n'.join(x[:150] for x in o[i:] if 'FAST DUAL' not in x)[:9000])
