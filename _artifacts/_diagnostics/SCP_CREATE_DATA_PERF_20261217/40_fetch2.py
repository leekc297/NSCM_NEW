# -*- coding: utf-8 -*-
"""잔여분 대상 원문 조회(ALL_SOURCE + LAST_DDL). src/<이름>.ASIS.sql 로 저장"""
import sys, pathlib, datetime
sys.path.insert(0,'C:/Projects/NSCM/tools/Analysis/perf_check'); import perf_check as P
H=pathlib.Path(__file__).resolve().parent
t,c=P.connect(); print('FETCHED', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
for n in sys.argv[1:]:
    c.execute("SELECT OBJECT_TYPE,STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE IN ('PROCEDURE','FUNCTION','VIEW')",n=n)
    for typ,st,ddl in c.fetchall():
        c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE=:t ORDER BY LINE",n=n,t=typ)
        s=''.join(r[0] for r in c.fetchall())
        if typ=='PROCEDURE':
            (H/'src'/f'{n}.ASIS.sql').write_text(s,encoding='utf-8',newline='')
        print(n,typ,st,ddl,'lines',s.count('\n')+1,'chars',len(s.replace('\r','')))
