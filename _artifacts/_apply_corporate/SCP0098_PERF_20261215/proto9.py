# 5차 시험: 769,032행 피벗 대신 품목x월 값(KM) x 라인x일 곱할 값(LD) 으로 칸 계산
import re
Q=open('pivot_sql_d52.sql',encoding='utf-8').read()
i=Q.index('PIVOT')
days=re.findall(r"'(D_\d{8})' AS D_\d{8}", Q[i:Q.index(') ) ) PV',i)])
assert len(days)==396, len(days)
ms=Q.index('( SELECT /*+ NO_MERGE */ M.DIVISION_ID'); me=Q.index(') M   /* GT_SCP0098_DAILYCAPA_DAY.MEASURE',ms)
Msql=Q[ms:me+1]
ds=Q.index('( SELECT /*+ NO_MERGE */ L.DIVISION_ID'); de=Q.index('                        ) D\n',ds)
Dsql=Q[ds:de]+'                        )'
months=[]
for d in days:
    m=d[2:8]
    if m not in months: months.append(m)
K="DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID"
km="SELECT M.KID, "+", ".join("M."+c.strip() for c in K.split(","))+"\n"+"".join(
    f"     , MAX(CASE WHEN M.YYYYMM = '{m}' THEN NVL(M.VALUE, 0) END) AS M_{m}\n" for m in months)+\
    f"  FROM {Msql} M\n WHERE M.YYYYMM IN ( SELECT YYYYMMDD FROM GT_SCP0098_DAILYCAPA_DAY WHERE MEASURE = 'DAILY_CAPA' )\n GROUP BY M.KID, "+", ".join("M."+c.strip() for c in K.split(","))
ld="SELECT "+", ".join("D."+c.strip() for c in K.split(","))+"\n"+"".join(
    f"     , MAX(CASE WHEN D.BASIS_YYYYMMDD = '{d}' THEN D.FACTOR END) AS {d}\n" for d in days)+\
    f"  FROM {Dsql} D\n WHERE D.MEASURE = 'DAILY_CAPA'\n GROUP BY "+", ".join("D."+c.strip() for c in K.split(","))
pv="( SELECT KM.KID\n"+"".join(f"     , CAST( KM.M_{d[2:8]} * LD.{d} AS NUMBER(13,3) ) AS {d}\n" for d in days)+\
   f"  FROM ( {km} ) KM\n     , ( {ld} ) LD\n WHERE LD.DIVISION_ID = KM.DIVISION_ID AND LD.PLANT_ID = KM.PLANT_ID AND LD.FACTORY_ID = KM.FACTORY_ID AND LD.OPERATION_ID = KM.OPERATION_ID AND LD.LINE_ID = KM.LINE_ID ) PV"
a=Q.index('( SELECT *', Q.rfind('PV.*',0,i)); b=Q.index(') ) ) PV',i)+len(') ) ) PV')
T=Q[:a]+pv+Q[b:]
open('pivot_sql_proto9.sql','w',encoding='utf-8').write(T)
print(len(Q),len(T),len(months))
