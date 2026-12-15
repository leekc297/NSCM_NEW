import re
L=open('s8/src_fresh8.txt',encoding='utf-8').read().split('\n')
body='\n'.join(l[6:] for l in L[3010:3087])  # lines 3011..3087
body=body.replace('V_START_MONTH',"'202612'").replace('V_END_MONTH',"'202712'").rstrip().rstrip(';')
open('s8/rq_t0.sql','w',encoding='utf-8').write(body)
sel1=body.split('UNION ALL')[0]
# 공통 조인 1번 + 2행 생성
inner=sel1[sel1.index('FROM SCM_MST_TACT_TIME_SN'):].replace('-- TACT TIME 공정 인 경우 DAILY CAPA 도 보여주기 위한 처리','').rstrip()
cols="SELECT TE.DIVISION_ID, TE.COMPANY_ID, TE.SITE_ID, TE.PLANT_ID, TE.FACTORY_ID, TE.LINE_ID, TE.ELECTRODE_TYPE, TE.OPERATION_ID, TE.ITEM_ID, TE.MONTH, TE.DAILY_CAPA, TE.TACT_TIME, LV.ATTRIBUTE1\n"
outer="""SELECT X.DIVISION_ID, X.COMPANY_ID, X.SITE_ID, X.PLANT_ID, X.FACTORY_ID, X.LINE_ID, X.ELECTRODE_TYPE, X.OPERATION_ID
     , CASE WHEN G.N = 1 THEN 'LA002' WHEN X.ATTRIBUTE1 = 'TACT TIME' THEN 'LA999' ELSE 'LA998' END
     , X.ITEM_ID, 0, NULL, X.MONTH, NULL
     , CASE WHEN G.N = 1 THEN CASE WHEN X.ATTRIBUTE1 = 'DAILY CAPA' THEN X.DAILY_CAPA WHEN X.ATTRIBUTE1 = 'TACT TIME' THEN X.TACT_TIME END
            ELSE CASE WHEN X.ATTRIBUTE1 = 'TACT TIME' THEN X.DAILY_CAPA WHEN X.ATTRIBUTE1 = 'DAILY CAPA' THEN X.TACT_TIME END END
  FROM ( %s ) X
     , ( SELECT 1 N FROM DUAL UNION ALL SELECT 2 N FROM DUAL ) G"""
open('s8/rq_t1.sql','w',encoding='utf-8').write(outer%(cols+inner))
inner2=inner+"\n               AND TE.DIVISION_ID IN ( SELECT D.DIVISION_ID FROM GT_SCP0049_STD_ITEM_TACT D )"
open('s8/rq_t2.sql','w',encoding='utf-8').write(outer%(cols+inner2))
