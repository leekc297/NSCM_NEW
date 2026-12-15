"""시험 사본 생성: 원문에서 COMMIT 을 빼고 이름, 로그 프로그램명을 바꿔 컴파일. 사용: 10_mkcopy.py <원문 sql> <원 이름> <사본 이름>"""
import sys,re
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
src,orig,copy=sys.argv[1:4]
s=open(src,encoding='utf-8').read()
s=re.sub(r'^PROCEDURE\s+'+orig,'CREATE OR REPLACE PROCEDURE '+copy,s,count=1)
n_c=len(re.findall(r'^\s*COMMIT\s*;',s,flags=re.M))
s=re.sub(r'^(\s*)COMMIT\s*;',r'\1NULL; /* PERF COPY: COMMIT 제거 */',s,flags=re.M)
s=s.replace(":= '"+orig+"'",":= '"+copy+"'")
t,c=P.connect()
c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
c.execute(s)
c.execute("SELECT STATUS FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n",n=copy)
st=c.fetchone()
c.execute("SELECT LINE,TEXT FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n",n=copy)
print('commit_removed',n_c,'status',st,'errors',c.fetchall())
