"""사내 적용/원복. 사용: 40_apply.py apply|restore|check <이름> <ASIS> <TOBE>
apply: 현재 DB 원문 == ASIS 일 때만 TOBE 컴파일. restore: 현재 == TOBE 일 때만 ASIS 로."""
import sys,datetime
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
mode,name,asis,tobe=sys.argv[1:5]
t,c=P.connect(); c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def cur():
    c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PROCEDURE' ORDER BY LINE",n=name)
    return ''.join(r[0] for r in c.fetchall()).replace('\r','')
def norm(p): return open(p,encoding='utf-8').read().replace('\r','')
def st():
    c.execute("SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PROCEDURE'",n=name); s=c.fetchone()
    c.execute("SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n",n=name); return s, c.fetchone()[0]
now=cur(); A=norm(asis); T=norm(tobe)
print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),'before',st(),'cur==ASIS',now.rstrip()==A.rstrip(),'cur==TOBE',now.rstrip()==T.rstrip(), 'lines',now.count('\n'))
if mode=='check': sys.exit(0)
src,want=(A,T) if mode=='apply' else (T,A)
if now.rstrip()!=src.rstrip(): sys.exit('FRESH-GATE 불일치: 중단')
c.execute('CREATE OR REPLACE '+want)
after=cur()
print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),'after',st(),'cur==target',after.rstrip()==want.rstrip())
