# 최근에 읽지 않은 일자로 첫 조회를 재서 문장별, 표별 디스크 읽기를 나눔(사내)
import sys,time,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor()
for s in ("CURRENT_SCHEMA=SCM_MGR","NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'","OPTIMIZER_DYNAMIC_SAMPLING=0","OPTIMIZER_ADAPTIVE_PLANS=FALSE"): k.execute("ALTER SESSION SET "+s)
k.execute("SELECT COUNT(*) FROM GV$INSTANCE"); print('인스턴스',k.fetchone())
def q(s,**b): k.execute(s,b); return k.fetchall()
oid=q("SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME='PKG_SSP0060' AND OBJECT_TYPE='PACKAGE BODY'")[0][0]
sq=lambda:{(r[0],r[1],r[2]):r[3:] for r in q("SELECT PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE,SUM(ELAPSED_TIME),SUM(USER_IO_WAIT_TIME),SUM(DISK_READS),SUM(BUFFER_GETS),SUM(CPU_TIME) FROM V$SQL WHERE PROGRAM_ID=:o GROUP BY PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE",o=oid)}
sg=lambda:dict(((r[0]),r[1]) for r in q("SELECT OBJECT_NAME,SUM(VALUE) FROM V$SEGMENT_STATISTICS WHERE OWNER IN('SCM_MGR','FP_MGR') AND STATISTIC_NAME='physical reads' GROUP BY OBJECT_NAME"))
st=lambda:dict(q("SELECT N.NAME,M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC#=M.STATISTIC# WHERE N.NAME IN('physical reads','user I/O wait time','session logical reads','CPU used by this session','parse time elapsed','parse count (hard)')"))
for day,to in (('20260910','20260924'),('20260916','20260930'),('20261022','20261105')):
    a,b,s=sq(),sg(),st(); rc=[k.var(oracledb.CURSOR),k.var(oracledb.CURSOR)]; t=time.time()
    k.callproc('PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN',['81','WA00',None,day,day,to,None,None,'minyonglee1','SSP0060','Shipment Plan','Y']+rc); t1=time.time(); n=[len(r.getvalue().fetchall()) for r in rc]; t2=time.time(); c.rollback()
    s2=st(); print(f'== {day} CALL {t1-t:.2f} FETCH {t2-t1:.2f} 행 {n}',{x:s2[x]-s[x] for x in s2},flush=True)
    a2,b2=sq(),sg(); z=lambda v:(v or 0)
    D=sorted(((z(v[0])-z(a.get(x,(0,)*5)[0])),x,[z(v[i])-z(a.get(x,(0,)*5)[i]) for i in range(1,5)]) for x,v in a2.items())[::-1][:8]
    for e,x,w in D: print('  L%d %s phv=%s %.2fs io %.2fs disk %d gets %d cpu %.2fs'%(*x,e/1e6,w[0]/1e6,w[1],w[2],w[3]/1e6))
    print('  표별 디스크',sorted(((b2[x]-b.get(x,0),x) for x in b2 if b2[x]-b.get(x,0)>20),reverse=True)[:12])
    print('  OWMS 일자 블록',q("SELECT COUNT(*),COUNT(DISTINCT SUBSTR(ROWID,1,15)) FROM SSP_ANL_OWMS_STOCK_C2 WHERE CUTOFF_DATE=TO_CHAR(TO_DATE(:d,'YYYYMMDD')-1,'YYYYMMDD') AND DIVISION_ID='81' AND COMPANY_ID='WA00'",d=day),'MES',q("SELECT COUNT(*),COUNT(DISTINCT SUBSTR(ROWID,1,15)) FROM SSP_DNM_GMES_STOCK_81_82 WHERE YYYYMMDD=:d AND DIVISION_ID='81' AND COMPANY_ID='WA00' AND FROM_SITE IN('WA00-A','WA00-P')",d=day),flush=True)
