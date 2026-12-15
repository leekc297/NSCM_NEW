import re
s=open('rq_v0.sql',encoding='utf-8').read()
SIMF='                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */\n'
NE="""AND NOT EXISTS (SELECT 1 FROM SCM_ITEM_M_SN SIM
                                               WHERE SIM.ITEM_ID     = T1.ITEM_ID
                                                 AND SIM.COMPANY_ID  = T1.COMPANY_ID
                                                 AND SIM.DIVISION_ID = T1.DIVISION_ID
                                                 AND SIM.SITE_ID     = T1.SITE_ID
                                                 AND TRIM(SIM.ACTIVE_FLAG) = 'N')"""
def v1(x):
    x=x.replace(SIMF,'')
    x=re.sub(r' *AND T1\.\w+ +?= SIM\.\w+\(\+\)\n','',x)
    x=x.replace("AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'",NE)
    assert 'SIM.' in x and '(+)' in x and x.count('NOT EXISTS')==2
    return x
UMF='     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */\n'
UMP=r' *AND XA\.\w+ +?= UM\.\w+\(\+\)\n'
def v2(x):  # scalar subqueries
    x=x.replace(UMF,''); x=re.sub(UMP,'',x)
    k="U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID"
    x=x.replace('     , UM.ITEM_CLASS\n','     , (SELECT U.ITEM_CLASS FROM SCM_ITEM_M_SN U WHERE %s) AS ITEM_CLASS\n'%k)
    x=x.replace("     , NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE\n","     , NVL(TRIM((SELECT U.CELL_TYPE FROM SCM_ITEM_M_SN U WHERE %s)), '-') AS CELL_TYPE\n"%k)
    x=x.replace("THEN UM.ITEM_UOM","THEN (SELECT U.ITEM_UOM FROM SCM_ITEM_M_SN U WHERE %s)"%k)
    assert 'UM.' not in x, [l for l in x.splitlines() if 'UM.' in l]
    return x
def v3(x):  # UM limited to items in GT
    x=x.replace(UMF,"""     , ( SELECT I.ITEM_ID, I.COMPANY_ID, I.DIVISION_ID, I.SITE_ID, I.ITEM_CLASS, I.CELL_TYPE, I.ITEM_UOM
           FROM SCM_ITEM_M_SN I
          WHERE (I.ITEM_ID, I.COMPANY_ID, I.DIVISION_ID, I.SITE_ID) IN (SELECT G.ITEM_ID, G.COMPANY_ID, G.DIVISION_ID, G.SITE_ID FROM GT_SCP0049_ALL_NX G)
       ) UM
""")
    return x
def hint(x):
    return x.replace("SELECT /*+ OPT_PARAM('optimizer_dynamic_sampling' 2) */","SELECT /*+ OPT_PARAM('optimizer_dynamic_sampling' 2) USE_NL(UM) INDEX(UM PK_SCM_ITEM_M) */",1)
V={'v0':s,'v1':v1(s),'v1v2':v2(v1(s)),'v1v3':v3(v1(s)),'v1hint':hint(v1(s))}
for k,x in V.items(): open('rq_%s.sql'%k,'w',encoding='utf-8').write(x)
print({k:len(x) for k,x in V.items()})
# v4: SIM 도 PK 하위 조회(전체 읽기 0)
def v4(x):
    x=x.replace(SIMF,'')
    x=re.sub(r' *AND T1\.\w+ +?= SIM\.\w+\(\+\)\n','',x)
    k="SIM.ITEM_ID = T1.ITEM_ID AND SIM.COMPANY_ID = T1.COMPANY_ID AND SIM.DIVISION_ID = T1.DIVISION_ID AND SIM.SITE_ID = T1.SITE_ID"
    x=x.replace("AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'","AND NVL((SELECT TRIM(SIM.ACTIVE_FLAG) FROM SCM_ITEM_M_SN SIM WHERE %s), 'Y') <> 'N'"%k)
    assert x.count('FROM SCM_ITEM_M_SN SIM WHERE')==2
    return x
open('rq_v4v2.sql','w',encoding='utf-8').write(v2(v4(s)))
print('v4 ok')
