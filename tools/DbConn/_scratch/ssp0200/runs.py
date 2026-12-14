import sys,re,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn,oracledb
cn=dbconn.connect('tobe'); c=cn.cursor(); day=sys.argv[1]
s=open('C:/Projects/NSCM/Doc/PERF_점검/SSP0200_신규저장_거절사유_확인_ORACLE_20261214.sql',encoding='utf8').read()
pl=s[s.index('BEGIN\n'):s.index('\n/\n')].replace('&P_DATE',day); v1=c.var(str);v2=c.var(int); t=time.time(); c.execute(pl,V_DAY=v1); print('준비',round(time.time()-t,1),v1.getvalue())
if len(sys.argv)>2:
    c.execute("SELECT COLUMN_NAME FROM ALL_TAB_COLUMNS WHERE OWNER='SCM_MGR' AND TABLE_NAME='SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'"); cols=[x[0] for x in c]
    sel=','.join("'R20261214543449'" if x=='CHANGE_REQ_NO' else "'C20261109218938'" if x=='CONFIRM_ID' else x for x in cols)
    c.execute(f"INSERT INTO SCM_MGR.SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE({','.join(cols)}) SELECT {sel} FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE WHERE CHANGE_REQ_NO='R20261207543420' AND ROWNUM=1"); print('시험 행(커밋 안 함)',c.rowcount)
body=s[s.index('\n/\n')+3:]
for q in [x for x in re.split(r'\n;\n',body) if 'SELECT' in x]:
    q=re.sub(r'(?m)^(--|PROMPT).*$','',q); t=time.time(); b={k:(v1 if k=='V_DAY' else v2).getvalue() for k in ('V_DAY',) if ':'+k in q}; c.execute(q,b); r=c.fetchall(); print('\n',round(time.time()-t,1),'초',len(r),'행',[d[0] for d in c.description])
    for x in r[:45]: print(' | '.join('' if v is None else str(v)[:60] for v in x))
cn.rollback()
