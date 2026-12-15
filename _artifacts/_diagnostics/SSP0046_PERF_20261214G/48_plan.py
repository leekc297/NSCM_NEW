import sys,re
src=open('47_stmt.py',encoding='utf-8').read().split("print(q(\"SELECT OPERATION_GROUP")[0]; exec(src)
for n in('새','옛'):
    s=S[n]
    for a,b in dict(V_DIVISION_ID="'81'",V_SCP_PLAN_START_YYYYMMDD="'20260817'",V_SCP_PLAN_TYPE="'PR'",V_SCP_SEQ="1",V_BIZ_TYPE="'A'",V_FROM_YYYYMMDD="'20260101'",V_TO_YYYYMMDD="'20271231'").items(): s=re.sub(':'+a+r'\b',b,s)
    k.execute("EXPLAIN PLAN SET STATEMENT_ID='G46' FOR "+s)
    print('=====',n); print('\n'.join(r[0] for r in q("SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY('SCM_MGR.PLAN_TABLE','G46','BASIC +ROWS +COST +PREDICATE'))"))[:9000]); c.rollback()
0 and print(q("SELECT TEXT_VC FROM ALL_VIEWS WHERE OWNER='SCM_MGR' AND VIEW_NAME='SCP_MST_BOD_N_V'")[0][0][:2500])

b=dict(V_DIVISION_ID='81',V_SCP_PLAN_START_YYYYMMDD='20260817',V_SCP_PLAN_TYPE='PR',V_SCP_SEQ=1,V_BIZ_TYPE='A',V_FROM_YYYYMMDD='20260101',V_TO_YYYYMMDD='20271231')
x=re.sub(r"\(SELECT X\.SSP_INCOTERMS.*?ROWNUM\s+= 1\)","'X'",S['새'],flags=re.S); assert x!=S['새']
c.call_timeout=20000; t=time.time()
try: print('인코텀즈 조회 뺀 새 문장',len(q(x,**b)),time.time()-t)
except Exception as e: print('인코텀즈 뺀 새',str(e)[:60],time.time()-t)
