# Cell Biz 과거 일자 : 순서 영향(캐시)을 빼려고 시험 사본 먼저, 사내본 나중, 다시 시험 사본. 느린 문장 표시
import importlib,sys,oracledb,time
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=60000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
Q="SELECT PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE,SUM(ELAPSED_TIME),SUM(BUFFER_GETS),SUM(DISK_READS) FROM V$SQL WHERE PROGRAM_ID IN(SELECT OBJECT_ID FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME LIKE 'PKG_SSP0046%') GROUP BY PROGRAM_LINE#,SQL_ID,PLAN_HASH_VALUE"
def sn(): k.execute(Q); return {r[:3]:r[3:] for r in k.fetchall()}
for div,fr,to in(('81','20261120','20270114'),('81','20261112','20270106'),('82','20261120','20270114'),('40','20261120','20270114')):
    for pk in('PKG_SSP0046_PT','PKG_SSP0046','PKG_SSP0046_PT'):
        s=sn(); rc=[k.var(oracledb.CURSOR) for _ in range(2)]; t=time.time(); k.callproc(pk+'.P_SSP0046_GET_SHIPMENT_REQUEST',['Cell Biz',div,'ALL','ALL','ALL',None,None,'ALL',fr,to,'minyonglee1']+rc); tc=time.time()-t; [x.getvalue().fetchall() for x in rc]; e=time.time()-t; c.rollback(); n=sn()
        D=sorted([((v[0]-s.get(q,(0,0,0))[0])/1e6,q,v[1]-s.get(q,(0,0,0))[1],v[2]-s.get(q,(0,0,0))[2]) for q,v in n.items()],reverse=True)[:2]
        print(div,fr,pk,f'호출 {tc:.2f} 전체 {e:.2f}',[(f'{x[0]:.2f}초 L{x[1][0]} 읽기 {x[2]} 디스크 {x[3]}') for x in D],flush=True)
