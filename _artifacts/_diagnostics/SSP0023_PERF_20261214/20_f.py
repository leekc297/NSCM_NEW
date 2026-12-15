import sys; sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); from frag import *
L=open(r'C:/Projects/NSCM/_artifacts/_diagnostics/SSP0023_PERF_20261214/PKG_SSP0023.BODY.ASIS.sql',encoding='utf-8').read().replace('\r','').split('\n')
B=dict(P_DIVISION_ID='40',P_COMPANY_ID='HQ00',P_FROM_SITE='',P_ITEM_ID='',P_MODEL_ID='',P_NICK_NAME='',P_REQUESTOR='',P_PLAN_START_YYYYMMDD='20261010',P_FROM_YYYYMMDD='20261010',P_TO_YYYYMMDD='20261204',P_DBL_FLAG='N',P_LANGUAGE='KO',P_NON_CHK='Y',P_MY_MODEL_CHK='N',P_DELEGATEE_CHK='N',P_PART_LEADER_CHK='N',P_TEAM_LEADER_CHK='N',P_USER_ID='x',V_APP_TYPE='SSP')
s=2464
t=L[s:]
a=next(i for i,l in enumerate(t) if 'FROM (SELECT XA.FROM_DIVISION_ID AS DIVISION_ID' in l); e=next(i for i,l in enumerate(t) if 'WHERE IA.YYYYMMDD >= IA.FROZEN_YYYYMMDD) A' in l)
q='SELECT * '+'\n'.join(t[a:e+1]).strip()[:-3]
c,k=conn(); run(k,q,B,show=300)
