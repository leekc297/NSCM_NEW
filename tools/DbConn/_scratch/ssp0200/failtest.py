import sys,re,time,json,oracledb; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
cn=dbconn.connect('tobe'); c=cn.cursor()
c.execute("SELECT COUNT(*),MAX(CREATION_DATE) FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE>=TRUNC(SYSDATE)"); b0=c.fetchone()
c.execute("SELECT SYSDATE FROM DUAL"); day=c.fetchone()[0].strftime('%Y%m%d')
G=dict(divisionId='81',fromSite='WA00-A',toSite='Porsche_SK_DNV',projectCode40='A21PE1001',projectCode='A21PE1001',fcstType='MPS',itemId='ACEH1161I-A1-700',shipmentDate='20261221',shipmentQty='1',incoterms='FCA',transportMode='TRK')
T=[('Site',dict(toSite='ZZZ')),('Trans',dict(transportMode='ZZZ')),('Inco',dict(incoterms='ZZZ')),('기간',dict(shipmentDate='20000101')),('Model',dict(itemId='ZZZ')),('Project',dict(projectCode='ZZZ'))]
LQ="SELECT ROWID,LOG_TYPE,LOG_MESSAGE,DESCRIPTION,EVENT_DATE FROM SCM_MGR.SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='SSP0200_SAVE_SHIPMENT_CONFIRM_NEW' AND EVENT_DATE>=TRUNC(SYSDATE)"
c.execute(LQ); L0={r[0] for r in c}
c.execute("SELECT COUNT(*) FROM SCM_MGR.SCM_MST_SITE_ITEM WHERE DIVISION_ID='81' AND PROJECT_CODE LIKE '%ZZZ%'"); assert c.fetchone()[0]==0
K=['divisionId','fromSite','toSite','projectCode40','projectCode','fcstType','itemId','shipmentDate','shipmentQty','incoterms','transportMode']
c.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
for i,(n,d) in enumerate(T):
    v={**G,**d}; a=c.connection.cursor(); r1=a.var(oracledb.DB_TYPE_CURSOR); r2=a.var(oracledb.DB_TYPE_CURSOR)
    t=time.time(); c.callproc('PKG_SSP0200.P_SSP0200_SAVE_SHIPMENT_CONFIRM_NEW',['I']+[v[k] for k in K]+['']*14+['minyonglee1','AS054','','','',r1,r2])
    print(n,'돌려준 값',r1.getvalue().fetchall(),round(time.time()-t,1),'초')
    js='["x",'+json.dumps({**v,'activeFlag':'I'},separators=(',',':'))+']'
    c.execute("INSERT INTO SCM_COM_SYS_LOG(SYS_LOG_ID,LOG_TP_CD,SYS_LOG_MSG_CTN,MNU_ID,MNU_BTN_CD,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE,LOG_ST_DTM,TRNM_ST_DTM,DB_TRNM_ST_DTM,DB_TRNM_END_DTM,TRNM_END_DTM,LOG_END_DTM) VALUES(:1,'BUTTON',:2,'SSP0200','SAVE',:3,SYSDATE,'T',SYSDATE,SYSTIMESTAMP,SYSTIMESTAMP,SYSTIMESTAMP,SYSTIMESTAMP,SYSTIMESTAMP,SYSTIMESTAMP)",[f'ZTEST{i}',js,n]); time.sleep(2.2)
s=open('C:/Projects/NSCM/Doc/PERF_점검/SSP0200_신규저장_거절사유_확인_ORACLE_20261214.sql',encoding='utf8').read(); body=s[s.index('\n/\n')+3:]
for q in [x for x in re.split(r'\n;\n',body) if 'SELECT' in x]:
    q=re.sub(r'(?m)^(--|PROMPT).*$','',q); c.execute(q,{'V_DAY':day}); r=c.fetchall(); print(len(r),'행')
    for x in r: print(' | '.join('' if y is None else str(y)[:60] for y in x))
cn.rollback()
c.execute("SELECT COUNT(*),MAX(CREATION_DATE) FROM SCM_MGR.SSP_ANL_SHIP_CONFIRM WHERE CREATION_DATE>=TRUNC(SYSDATE)"); print('확정 전후',b0,c.fetchone())
c.execute("SELECT COUNT(*) FROM SCM_MGR.SCM_COM_SYS_LOG WHERE SYS_LOG_ID LIKE 'ZTEST%'"); print('시험 호출 로그 남은 행',c.fetchone())

c.execute(LQ); N=[r for r in c if r[0] not in L0]; print('시험이 남긴 배치 로그',len(N)); [print('  ',r[1:]) for r in N]
if len(N)==2*len(T):
    c.executemany("DELETE FROM SCM_MGR.SCM_SYS_LOG_BATCH WHERE ROWID=:1",[(r[0],) for r in N]); cn.commit()
    c.execute(LQ); print('삭제 뒤 남은 시험 로그',len([r for r in c if r[0] not in L0]))
else: print('건수가 달라 지우지 않음')
