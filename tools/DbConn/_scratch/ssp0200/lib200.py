import sys,json,datetime,oracledb,pickle,os; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
CF=['C20261109218938','C20261109218939','C20261109218940','C20261109218941']; USER='minyonglee1'
TB={'SSP_ANL_SHIP_CONFIRM':'CONFIRM_ID','SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE':'CONFIRM_ID','XIF_ERP_SHIP_PLAN_CONFIRM_S_SN':'CONFIRM_ID'}
SNAP='C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/snap.pkl'
def conn():
    c=dbconn.connect('tobe'); c.cursor().execute('alter session set current_schema=SCM_MGR'); c.call_timeout=120000; return c
def state(c):
    o={}; k=c.cursor()
    for t in TB:
        k.execute(f"select * from {t} where confirm_id in {tuple(CF)} order by 1,2,3"); cols=[d[0] for d in k.description]
        o[t]=(cols,[tuple(r) for r in k.fetchall()])
    k.execute("select count(*) from SSP_ANL_SHIP_CONFIRM_CHG_REQ"); o['REQ_CNT']=k.fetchone()[0]
    return o
P="ACTIVE_FLAG CHANGE_TYPE DIVISION_ID CONFIRM_ID SHIPMENT_QTY SHIPMENT_DATE FROM_SITE NEW_BOD_ID NEW_ROUTE_ID NEW_ETD_DATE NEW_ETA_DATE NEW_INCOTERMS NEW_TRANSPORT_MODE NEW_D_CONTRY NEW_D_PORT_CODE NEW_A_COUNTRY NEW_A_PORT_CODE NEW_CUSTOMER_LT NEW_TO_COUNTRY NEW_TO_CITY EDIT_MAIN EDIT_REMARK USER_ID USER_DEPT_ID ELECTRODE_YN ELECTRODE_TYPE ORIGIN_FROM_DIVISION_ID ORIGION_TO_DIVISION_ID REMARKS REMARKS2 REMARKS3 CHANGE_REQ_NO CHANGE_REASON_CODE CHANGE_REASON_DETAIL TITLE PROGRAM_ID ERP_ATTR1 ERP_ATTR2 ERP_ATTR3".split()
def draft(c,flag,trans,user=USER,req=None,route='8025',qty='108300^360190'):
    v=dict(ACTIVE_FLAG=f'{flag}^{flag}',CHANGE_TYPE='C',DIVISION_ID='40^40',CONFIRM_ID='^'.join(CF),SHIPMENT_QTY=qty,SHIPMENT_DATE='20261119^20261119',FROM_SITE='HQ06-E^HQ06-E',NEW_BOD_ID='13717^13717',NEW_ROUTE_ID=f'{route}^{route}',NEW_ETD_DATE='20261119^20261119',NEW_ETA_DATE='20261228^20261228',NEW_INCOTERMS='FCA^FCA',NEW_TRANSPORT_MODE=trans,EDIT_MAIN='Y^Y',EDIT_REMARK='N^N',USER_ID=user,USER_DEPT_ID='',TITLE='Main^Main',PROGRAM_ID='SSP0200',CHANGE_REQ_NO=req)
    k=c.cursor(); a=k.var(oracledb.DB_TYPE_CURSOR); b=k.var(oracledb.DB_TYPE_CURSOR); kw={'P_'+p:v.get(p,'^' if p not in('USER_DEPT_ID',) else None) for p in P}; kw['O_RC1']=a; kw['O_RESULT_CURSOR']=b
    k.callproc('PKG_SSP0200.P_SSP0200_SAVE_SHIPMENT_REQUEST_DRAFTING',[],kw); return a.getvalue().fetchall(),b.getvalue().fetchall()
def bottom(c,user=USER):
    k=c.cursor(); a=k.var(oracledb.DB_TYPE_CURSOR);a2=k.var(oracledb.DB_TYPE_CURSOR);b=k.var(oracledb.DB_TYPE_CURSOR)
    kw=dict(P_DIVISION_ID='82',P_FROM_SITE='',P_TO_SITE='',P_ERP_SO_NO='',P_ITEM_ID='',P_BOD_ID='',P_INCOTERMS='',P_TRANSPORT_MODE='',P_PROJECT_CODE='',P_FCST_TYPE='',P_CONFIRM_ID='',P_FROM_YYYYMMDD='20261101',P_TO_YYYYMMDD='20261231',P_CHANGE_REQUEST_NO='',P_REQUEST_USER_ID=user,P_REQUEST_STATUS='',P_LANGUAGE='KO',P_CHANGE_TYPE='C',P_DEBUG_MODE='N',O_RC1=a,O_RC2=a2,O_RESULT_CURSOR=b)
    k.callproc('PKG_SSP0200.P_SSP0200_GET_SHIPMENT_REQUEST_DRAFTING',[],kw); r=a.getvalue(); cols=[d[0] for d in r.description]
    return [{x:dict(zip(cols,q)).get(x) for x in('CONFIRM_ID','CHANGE_REQ_NO','SHIPMENT_CONFIRM_QTY','NEW_SHIPMENT_CONFIRM_QTY','TRANSPORT_MODE','NEW_TRANSPORT_MODE')} for q in r.fetchall()]
def brief(c):
    k=c.cursor(); k.execute(f"select confirm_id,shipment_status,change_req_no,qty,last_updated_by from ssp_anl_ship_confirm where confirm_id in {tuple(CF)} order by 1"); return k.fetchall()
def restore(c):
    s=pickle.load(open(SNAP,'rb')); k=c.cursor(); cols,rows=s['SSP_ANL_SHIP_CONFIRM']
    cur=state(c); i=cols.index('CHANGE_REQ_NO'); reqs={r[i] for r in cur['SSP_ANL_SHIP_CONFIRM'][1] if r[i]}|{dict(zip(cur['SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'][0],r))['CHANGE_REQ_NO'] for r in cur['SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'][1]}
    old={dict(zip(s['SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'][0],r))['CHANGE_REQ_NO'] for r in s['SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE'][1]}
    for r in rows:
        d=dict(zip(cols,r)); st=[x for x in cols if x!='CONFIRM_ID']
        k.execute('update SSP_ANL_SHIP_CONFIRM set '+','.join(f'{x}=:b{n}' for n,x in enumerate(st))+' where CONFIRM_ID=:k',{**{f'b{n}':d[x] for n,x in enumerate(st)},'k':d['CONFIRM_ID']})
    for q in reqs-old:
        k.execute("select count(*) from SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE where change_req_no=:1 and confirm_id not in "+str(tuple(CF)),[q]); assert k.fetchone()[0]==0
        k.execute('delete SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE where change_req_no=:1',[q]); k.execute('delete SSP_ANL_SHIP_CONFIRM_CHG_REQ where change_req_no=:1',[q])
    xc,xr=s['XIF_ERP_SHIP_PLAN_CONFIRM_S_SN']; keep={repr(r) for r in xr}
    if xr==[]: k.execute(f"delete XIF_ERP_SHIP_PLAN_CONFIRM_S_SN where confirm_id in {tuple(CF)}")
    c.commit(); n=state(c); return {t:('일치' if n[t]==s[t] else '차이') for t in s}
