# 시험본 대조: WA1120 정렬 비교, 같은 세션 교차 A → COMMIT → B → COMMIT → A (연결 풀에서 이어 쓰는 상황), 상세 추가 조건
import sys,oracledb,importlib,hashlib
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
m=importlib.import_module('05_measure'); u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; cur=c.cursor(); cur.arraysize=1000
for s in ("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR","ALTER SESSION SET NLS_LANGUAGE='KOREAN' NLS_TERRITORY='KOREA'"): cur.execute(s)
def run(n,suf,over=None,srt=False):
    pk,pr,args,k=m.C[n]; pk=pk.replace('_PT','')+suf; rc=[cur.var(oracledb.CURSOR) for _ in range(k)]
    if isinstance(args,dict):
        a=dict(args); a.update(over or {}); cur.callproc(pk+'.'+pr,keyword_parameters=dict({x:(y or None) for x,y in a.items()},O_RC1=rc[0]))
    else: cur.callproc(pk+'.'+pr,[None if x=='' else x for x in args]+rc)
    o=[]
    for r in rc:
        q=r.getvalue(); rows=[repr(x) for x in q.fetchall()]; rows=sorted(rows) if srt else rows; o.append((len(rows),hashlib.md5('\n'.join(rows).encode()).hexdigest()[:10]))
    c.commit(); return o
bad=0
def cmp(t,a,b):
    global bad; ok=a==b; bad+=not ok; print('일치' if ok else '불일치',t,a,b,flush=True)
cmp('WA1120 정렬',run('WA1120','',srt=True),run('WA1120','_PT',srt=True))
for seq in (('PK81','PK82','CE40','PK81'),('WA1203','MI82','GM82','WA1203'),('PK81','CE82','PKHM','PK82')):
    A=[run(x,'',srt=True) for x in seq]; B=[run(x,'_PT',srt=True) for x in seq]; cmp('교차 '+'>'.join(seq),A,B)
print({k:v for k,v in m.C['DTMI82'][2].items()})
for t,n,ov in (('REAL_FLAG N','DTMI82',{'P_REAL_FLAG':'N'}),('REAL_FLAG N WA','DTWA1203',{'P_REAL_FLAG':'N'}),('EE','DTWA1009',{'P_DIVISION_ID':'EE'}),('40 CE','DTMI82',{'P_DIVISION_ID':'40','P_COMPANY_ID':'CE00'}),('81 CE','DTWA1009',{'P_COMPANY_ID':'CE00'}),('82 WA','DTWA1009',{'P_DIVISION_ID':'82'}),('81 MI','DTMI82',{'P_DIVISION_ID':'81'})): cmp(t,run(n,'',ov),run(n,'_PT',ov))
print('불일치',bad)
