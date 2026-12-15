# PKG_SSP0022 조회 속도 : 사이트 품목 뷰 문장당 1번, 출하확정 인덱스 읽기, 날짜 곱하기 전 중복 제거, 결과 적재 조인 전 중복 제거
import sys; sys.path.insert(0,r'C:/Projects/NSCM/_artifacts/_diagnostics'); from bld import Bld
b=Bld('SSP0022'); M='2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0022'
def W(c,ind='        '): return f"""{ind}/* {M}SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
{ind}WITH SITEM AS
{ind}     (SELECT """+f"\n{ind}           , ".join('XA.'+x for x in c)+f"""
{ind}        FROM SSP_MST_SITE_ITEM_EE_V XA
{ind}       WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
{ind}                              FROM GT_0022_PLAN_ITEM_CUTOFF XB))
"""
C=['DIVISION_ID','COMPANY_ID','SCM_SITE_ID','ITEM_ID','ITEM_ID_NICK_NAME','MODEL_ID','MODEL_ID_NICK_NAME','ELECTRODE_TYPE','CELL_TYPE_GROUP_CODE','CELL_TYPE','CONVERT_TO_PCM','CONVERT_TO_CELL']
def view2(p,al): return f"""{p}, (SELECT XA.*
{p}      FROM SSP_MST_SITE_ITEM_EE_V XA
{p}     WHERE (XA.DIVISION_ID, XA.ITEM_ID) IN (SELECT XB.DIVISION_ID
{p}                                                , XB.ITEM_ID
{p}                                             FROM GT_0022_PLAN_ITEM_CUTOFF XB)) {al}
"""
def view1(p,al): return f"""{p}, (SELECT XA.*
{p}      FROM SSP_MST_SITE_ITEM_EE_V XA
{p}     WHERE XA.ITEM_ID IN (SELECT XB.ITEM_ID
{p}                            FROM GT_0022_PLAN_ITEM_CUTOFF XB)) {al}
"""
S13=' '*13; S21=' '*21
# 1 출하 실적, 확정, 요청(ETD)
r=b.rg('    PROCEDURE P_SSP0022_PSI_ETD\n','    END P_SSP0022_PSI_ETD;')
o="             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, LAST_UPDATE_DATE )\n"; b.rep('ETD WITH',o,o+W(C),r)
b.rep('ETD 뷰',view2(S13,'D'),S13+', SITEM D\n',r,2); b.rep('ETD 뷰',view2(S21,'D'),S21+', SITEM D\n',r)
# 2 운송중(ETA)
r=b.rg('    PROCEDURE P_SSP0022_PSI_INTRANSIT\n','    END P_SSP0022_PSI_INTRANSIT;')
b.rep('ETA WITH',o,o+W(C),r); b.rep('ETA 뷰',view2(S13,'D'),S13+', SITEM D\n',r,2); b.rep('ETA 뷰',view1(S13,'D'),S13+', SITEM D\n',r)
o="           AND E.SCM_SITE_ID = A.TO_SITE\n           AND E.ITEM_ID = A.ITEM_ID\n           AND A.ORIGIN_TO_DIVISION_ID = P_DIVISION_ID\n"
b.rep('출하확정 ROWID',o,o+f"""           /* {M}CONFIRM] 출하확정 표 전체를 읽지 않고 인덱스에서 조회 품목의 행 위치를 먼저 구해 그 행만 읽음 */
           AND A.ROWID IN (SELECT XK.RID
                             FROM (SELECT XA.ROWID      AS RID
                                        , XA.DIVISION_ID
                                        , XA.TO_SITE
                                        , XA.ITEM_ID
                                     FROM SSP_ANL_SHIP_CONFIRM XA
                                    WHERE XA.DIVISION_ID IN (SELECT XB.DIVISION_ID
                                                               FROM GT_0022_PLAN_ITEM_CUTOFF XB)
                                      AND ROWNUM >= 1) XK
                            WHERE (XK.DIVISION_ID, XK.TO_SITE, XK.ITEM_ID) IN (SELECT XB.DIVISION_ID
                                                                                    , XB.SCM_SITE_ID
                                                                                    , XB.ITEM_ID
                                                                                 FROM GT_0022_PLAN_ITEM_CUTOFF XB))
""",r)
# 3 기본 행
r=b.rg('    PROCEDURE P_SSP0022_PSI_ROWDATA\n','    END P_SSP0022_PSI_ROWDATA;')
o="             , QTY, QTY_TO_PCM, QTY_TO_CELL, LAST_UPDATED_BY, RN )\n"; b.rep('기본 행 WITH',o,o+W(C[:10]+['ELECTRODE_POST_OPER_LT']),r)
b.rep('기본 행 뷰',view1(S21,'B'),S21+', SITEM B\n',r,2); b.rep('기본 행 뷰',view2(S21,'C'),S21+', SITEM C\n',r,2)
# 4 재고(요청) : 날짜를 곱하기 전에 품목 키 중복 제거
keys=['COMPANY_ID','DIVISION_ID','PLANT_ID','SCM_SITE_ID','ELECTRODE_TYPE','CELL_TYPE','MODEL_ID','ITEM_ID']
def dk(extra=''): return """                  FROM (SELECT DISTINCT """+"\n                             , ".join('SA.'+x for x in keys)+"""
                          FROM GT_0022_ROWDATA SA
                         WHERE SA.COMPANY_ID = P_COMPANY_ID
                           AND SA.YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND ROWNUM >= 1) IA
"""
cal="""                     , (SELECT SB.BASIS_YYYYMMDD AS YYYYMMDD
                          FROM SCM_SYS_CALENDAR_M SB
                         WHERE SB.BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                           AND SB.BASIS_YYYYMMDD < P_PLAN_END_YYYYMMDD) IB
"""
cw="""                 WHERE IB.YYYYMMDD(+) >= P_PLAN_START_YYYYMMDD
                   AND IB.YYYYMMDD(+) < P_PLAN_END_YYYYMMDD
"""
tail="""                   AND IA.COMPANY_ID = P_COMPANY_ID
                   AND IA.YYYYMMDD >= P_PLAN_START_YYYYMMDD) A
"""
F="                  FROM GT_0022_ROWDATA IA\n"
r=b.rg('    PROCEDURE P_SSP0022_PSI_INV_REQ\n','    END P_SSP0022_PSI_INV_REQ;')
b.rep('재고 요청 날짜 틀',F+cal+cw+tail,f"                  /* {M}INV] 날짜를 곱하기 전에 품목 키 중복을 먼저 없앰 */\n"+dk()+cal+cw.rstrip('\n')+") A\n",r)
# 5 재고(계획) : 달력은 행 수만 늘리고 DISTINCT 로 사라지므로 읽지 않음
r=b.rg('    PROCEDURE P_SSP0022_PSI_INV_PLAN\n','    END P_SSP0022_PSI_INV_PLAN;')
b.rep('재고 계획 날짜 틀',F+cal+cw+tail,f"                  /* {M}INV] 달력 조인은 행 수만 늘리고 DISTINCT 로 없어져 뺌 */\n"+F+tail.replace('                   AND IA.COMPANY','                 WHERE IA.COMPANY'),r)
# 6 결과 적재 : 값이 없는 측정값 행을 마스터 조인 전에 1행으로 줄임
r=b.rg('    PROCEDURE P_SSP0022_PSI_RESULT\n','    END P_SSP0022_PSI_RESULT;')
old7=['FROM_SITE','TO_SITE','BOD_ID']; b.rep('결과 열',"                     , IB.FROM_SITE\n                     , IB.TO_SITE\n                     , IB.BOD_ID\n","                     , IA.FROM_SITE\n                     , IA.TO_SITE\n                     , IA.BOD_ID\n",r)
b.rep('결과 열',"                     , IB.YYYYMMDD\n                     , IB.QTY\n                     , IB.QTY_TO_PCM\n                     , IB.QTY_TO_CELL\n","                     , IA.YYYYMMDD\n                     , IA.QTY\n                     , IA.QTY_TO_PCM\n                     , IA.QTY_TO_CELL\n",r)
i=b.a.index("                  FROM (SELECT DISTINCT XA.DIVISION_ID\n",r[0]); e="                           AND XC.USER_ID(+) = P_USER_ID) IA\n                     , GT_0022_ROWDATA IB\n"; j=b.a.index(e,i)+len(e); assert j<r[1]
src=b.a[i:j]; inner=src[len("                  FROM ("):-len(") IA\n                     , GT_0022_ROWDATA IB\n")]
K=['DIVISION_ID','PLANT_ID','SCM_SITE_ID','ELECTRODE_TYPE','CELL_TYPE','MODEL_ID','ITEM_ID','MEASURE','SEQ']; V=['FROM_SITE','TO_SITE','BOD_ID','YYYYMMDD','QTY','QTY_TO_PCM','QTY_TO_CELL']
new=f"                  /* {M}RES] 값이 없는 측정값은 날짜마다 같은 행이라 마스터 조인 전에 중복을 없앰 */\n                  FROM (SELECT DISTINCT "+"\n                             , ".join(['ZA.'+x for x in K]+['ZB.'+x for x in V])+"\n                          FROM ("+inner.replace('\n','\n        ')+") ZA\n                             , GT_0022_ROWDATA ZB\n"+"".join(f"                         {'WHERE' if q==0 else '  AND'} ZB.{x}(+) = ZA.{x}\n" for q,x in enumerate(['DIVISION_ID','PLANT_ID','SCM_SITE_ID','MODEL_ID','ITEM_ID','MEASURE','YYYYMMDD']))+"                           AND ROWNUM >= 1) IA\n"
b.rep('결과 중복 제거',src,new,r)
jo="".join(f"                 {'WHERE' if q==0 else '  AND'} IB.{x}(+) = IA.{x}\n" for q,x in enumerate(['DIVISION_ID','PLANT_ID','SCM_SITE_ID','MODEL_ID','ITEM_ID','MEASURE','YYYYMMDD']))
o="                     , SCM_MST_SITE IC\n"; b.rep('결과 사이트',o,f'''                     /* {M}RES] 행마다 사이트 마스터를 다시 읽지 않게 공장 사이트만 먼저 추림 */
                     , (SELECT DISTINCT ZS.SCM_SITE_ID
                             , ZS.SHIP_FROZEN
                          FROM SCM_MST_SITE ZS
                         WHERE ZS.SITE_TYPE = 'PLANT'
                           AND ZS.OPERATION_GROUP = 'E'
                           AND ROWNUM >= 1) IC
''',r)
b.rep('결과 조인',jo+"                   AND IB.FROM_SITE = IC.SCM_SITE_ID(+)\n                   AND IC.SITE_TYPE(+) = 'PLANT'\n                   AND IC.OPERATION_GROUP(+) = 'E'\n","                 WHERE IA.FROM_SITE = IC.SCM_SITE_ID(+)\n",r)
b.rep('결과 조인',"                   AND IB.BOD_ID = IG.BOD_ID(+)\n","                   AND IA.BOD_ID = IG.BOD_ID(+)\n",r)
b.done()
