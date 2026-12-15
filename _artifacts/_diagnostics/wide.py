"""python wide.py SSP0022|SSP0023 사업부 : 옛 본(현재 DB)과 시험 사본을 넓은 조건으로 불러 화면 결과, 적재 행 대조"""
import sys,time,hashlib; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora,oracledb
from collections import Counter
from datetime import datetime,timedelta
scr,div=sys.argv[1:3]; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=100000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
src=open(f'{scr}_PERF_20261214/05_measure.py',encoding='utf-8').read(); ns={}; i=src.index("U='minyonglee1'"); exec(src[i:src.index("if __name__")],ns)
mt='R' if scr=='SSP0022' else 'P'
k.execute("select plan_start_yyyymmdd,company_id,count(*) from SSP_ANL_SHIP_PLAN_EE where division_id=:1 and measure_type=:2 group by plan_start_yyyymmdd,company_id order by 1 desc",[div,mt]); PS=k.fetchall()
k.execute("select from_site_company_id,to_site_company_id,count(*),max(yyyymmdd) from SSP_ANL_SHIP_CONFIRM where division_id=:1 and biz_type='E' group by from_site_company_id,to_site_company_id order by 3 desc",[div]); print('확정',k.fetchall()[:8])
ds=sorted({r[0] for r in PS},reverse=True); print('기준일',len(ds),ds[:3],ds[-2:]); cos=sorted({r[1] for r in PS}); print('회사',cos)
add=lambda s,n:(datetime.strptime(s,'%Y%m%d')+timedelta(n)).strftime('%Y%m%d')
pick=sorted(set(ds[::max(1,len(ds)//7)]),reverse=True)[:8]
GT={'SSP0022':['GT_0022_SHIP_PLAN_ETD','GT_0022_INTRANSIT_ETA','GT_0022_ROWDATA','GT_0022_RESULT'],'SSP0023':['GT_0023_ROWDATA','GT_0023_RESULT']}[scr]
T=[]
def A(nm,x,**o): T.append((nm,x[0],x[1],o))
for s in pick:
    for co in cos:
        if not any(r[0]==s and r[1]==co for r in PS): continue
        if scr=='SSP0022': A(f'본 {s} {co}',ns['psi'](div,co,s,add(s,-12),add(s,55)))
        else: A(f'본 {s} {co}',ns['pln'](div,co,s,add(s,-12),add(s,55)))
s=max(ds,key=lambda z:sum(r[2] for r in PS if r[0]==z)); co=max((r for r in PS if r[0]==s),key=lambda r:r[2])[1]
k.execute("select item_id,model_id,plant_id,scm_site_id from SSP_ANL_SHIP_PLAN_EE where plan_start_yyyymmdd=:1 and company_id=:2 and division_id=:3 and measure_type=:4 group by item_id,model_id,plant_id,scm_site_id order by count(*) desc",[s,co,div,mt]); R=k.fetchall(); it,mo,pl,st=R[0]; it2=R[-1][0]
k.execute("select max(item_id_nick_name),max(cell_type_group_code),max(model_id_nick_name) from SSP_MST_SITE_ITEM_EE_V where item_id=:1",[it]); nk,ct,mn=k.fetchone(); print('품목',s,co,it,mo,pl,st,nk,ct,mn)
k.execute("select user_id from (select user_id,count(*) n from "+('SSP_MST_MODEL_USER_EE' if scr=='SSP0022' else 'SSP_MST_MODEL_USER')+" where division_id=:1 and valid_yn='Y' group by user_id order by 2 desc) where rownum<=1",[div]); us=(k.fetchone() or ['x'])[0]
fr,to=add(s,-12),add(s,55)
if scr=='SSP0022':
    f=ns['psi']; g=lambda **o:f(div,co,s,fr,to,**o)
    for nm,o in(('품목',dict(item=it)),('품목2',dict(item=it+','+it2)),('모델',dict(model=mo)),('모델일부',dict(model=mo[:6])),('닉네임',dict(nick=nk)),('공장',dict(pl=pl)),('셀',dict(ct=ct))): A(nm,g(**o))
    x=g(); y=list(x[1]); y[10]=us; y[14:19]=['N','Y','Y','Y','Y']; A('담당자',(x[0],y)); y=list(x[1]); y[13]='N'; A('과거',(x[0],y)); A('긴 기간',f(div,co,s,fr,add(s,200)))
    for z in pick[:3]: A('요청상세 '+z,ns['det'](div,co,z,add(z,-7),add(z,50))); A('재고상세 '+z,ns['stk'](div,co,z))
else:
    f=ns['pln']; g=lambda **o:f(div,co,s,fr,to,**o)
    for nm,o in(('품목',dict(item=it)),('품목2',dict(item=it+','+it2)),('모델',dict(model=mo)),('모델일부',dict(model=mo[:6])),('닉네임',dict(nick=nk)),('사이트',dict(site=st))): A(nm,g(**o))
    x=g(); y=list(x[1]); y[9]=us; y[13:18]=['N','Y','Y','Y','Y']; A('담당자',(x[0],y)); y=list(x[1]); y[12]='N'; A('과거',(x[0],y)); A('긴 기간',f(div,co,s,fr,add(s,200)))
    h=ns['det']
    for z in pick: A('상세 '+z,h(div,co,z,z,add(z,55)))
    k.execute("select yyyymmdd,from_site_company_id from SSP_ANL_SHIP_CONFIRM where division_id=:1 and biz_type='E' and yyyymmdd<'20270101' group by yyyymmdd,from_site_company_id order by count(*) desc",[div]); Q=k.fetchall()[:3]
    for z,cc in Q:
        A(f'상세 확정 {z} {cc}',h(div,cc,z,add(z,-20),add(z,20)))
        x=h(div,cc,z,z,''); y=list(x[1]); y[10]='Y'; A(f'상세 더블 {z} {cc}',(x[0],y))
    x=h(div,co,s,fr,to,item=it); A('상세 품목',x); y=list(h(div,co,s,fr,to)[1]); y[4]=mo; A('상세 모델',(x[0],y)); y=list(h(div,co,s,fr,to)[1]); y[5]=nk; A('상세 닉',(x[0],y)); y=list(h(div,co,s,fr,to)[1]); y[2]=st; A('상세 사이트',(x[0],y)); y=list(h(div,co,s,fr,to)[1]); y[15:21]=['N','Y','Y','Y','Y',us]; A('상세 담당자',(x[0],y))
nrc=2 if scr=='SSP0022' else 1
def run(pk,pr,a):
    rc=[k.var(oracledb.CURSOR) for _ in range(nrc)]; t=time.time()
    try:
        k.callproc(f'PKG_{pk}.{pr}',[x or None for x in a]+rc); o=[]
        for v in rc: v=v.getvalue(); v.arraysize=1000; o.append(([z[0] for z in v.description],v.fetchall()))
    except Exception as e: c.rollback(); return '오류 '+str(e)[:90],None,time.time()-t
    t=time.time()-t; G=[]
    if 'DETAIL' not in pr:
        for z in GT: k.execute('select * from '+z); G.append(Counter(map(str,k.fetchall())))
    c.rollback(); return o,G,t
bad=0; ta=tb=0
run(scr,*T[0][1:3]); run(scr+'_PT',*T[0][1:3])
for nm,pr,a,_ in T:
    o,G,t=run(scr,pr,a); o2,G2,t2=run(scr+'_PT',pr,a); ta+=t; tb+=t2
    if isinstance(o,str) or isinstance(o2,str): v='같은 오류' if o==o2 else '다름'
    else: v='같음' if o==o2 else '정렬 뒤 같음' if all(x[0]==y[0] and Counter(map(str,x[1]))==Counter(map(str,y[1])) for x,y in zip(o,o2)) else '다름'
    gv='' if G is None or not G else ('적재 같음' if G==G2 else '적재 다름 '+str([z for z,x,y in zip(GT,G,G2) if x!=y])); bad+=('다름' in v)+('다름' in gv)
    print(f'{div} {nm}: {v} {gv} 행 {len(o[0][1]) if not isinstance(o,str) else o} 적재 {[sum(x.values()) for x in G] if G else ""} {t:.2f} -> {t2:.2f}',flush=True)
print(f'== {scr} {div} 조건 {len(T)} 다름 {bad} 합계 {ta:.1f} -> {tb:.1f}초')
