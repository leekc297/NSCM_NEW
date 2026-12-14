import sys,re,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
t=open('C:/Projects/NSCM/Doc/PERF_점검/SSP_화면별_사용자별_사용현황_ORACLE_20261214.sql',encoding='utf-8').read()
for f,to in [('TODAY','TODAY'),('',''),('20261110','20261210'),('20261210','20261210')]:
    print('==',repr(f),repr(to)); tot={}
    for s in re.split(r'(?m)^;\s*$',t):
        m=re.search(r'-- \[(U\d)\] \S+ \S+',s.split('SET VERIFY')[-1]); i=s.find('WITH PRM')
        if i<0: continue
        b=s[i:].replace('&P_FROM',f).replace('&P_TO',to); t0=time.time(); c.execute(b); r=c.fetchall()
        k=[d[0] for d in c.description].index('TOTAL_CNT'); tot=sum(x[k] for x in r)
        print(m.group(1),'rows',len(r),'total',tot,f'{time.time()-t0:.1f}s')
        if f=='20261110':
            for x in r[:2]: print('    ',x)
c.execute("select count(*),count(distinct created_by),count(distinct mnu_id) from SCM_MGR.SCM_COM_SYS_LOG where MNU_ID like 'SSP%' and CREATION_DATE>=date'2026-11-10' and CREATION_DATE<date'2026-12-11'"); print('direct',c.fetchone())
c.execute("""select g,count(*),min(h),max(h) from (select case when abs(h)<0.1 then 'same' else 'diff' end g,h from (select (cast(LOG_ST_DTM as date)-CREATION_DATE)*24 h from SCM_MGR.SCM_COM_SYS_LOG where LOG_ST_DTM is not null)) group by g"""); print('PC time vs DB time (h)',c.fetchall())
c.execute("select count(*), sum(case when CREATION_DATE is null then 1 else 0 end) from SCM_MGR.SCM_COM_SYS_LOG"); print(c.fetchone())
