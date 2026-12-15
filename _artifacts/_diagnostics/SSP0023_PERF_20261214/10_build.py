# PKG_SSP0023 조회 속도 : 사이트 품목 뷰 문장당 1번, 출하확정 인덱스 1번 읽기, 날짜 곱하기 전 중복 제거, 상세의 출하계획, 변경요청 1번 읽기
import sys; sys.path.insert(0,r'C:/Projects/NSCM/_artifacts/_diagnostics'); from bld import Bld
b=Bld('SSP0023'); M='2026.12.14 ZIONEX 조회 속도 [E20261214-SSP0023'
C=['DIVISION_ID','COMPANY_ID','SCM_SITE_ID','ITEM_ID','ITEM_ID_NICK_NAME','ELECTRODE_TYPE','ELECTRODE_POST_OPER_LT','CONVERT_TO_PCM','CONVERT_TO_CELL']
m=b.rg('    PROCEDURE P_SSP0023_GET_SHIPMENT_PLAN\n','    END P_SSP0023_GET_SHIPMENT_PLAN;')
r=(b.a.index('        IF P_REAL_FLAG = \'Y\' THEN                                               /* 현재 기준 조회 */',m[0]),b.a.index('            INSERT INTO GT_0023_SIM\n',m[0]))
o="            SELECT XA.DIVISION_ID\n                 , XA.PLANT_ID\n"
b.rep('본 조회 WITH',o,f"""            /* {M}SITEM] 사이트 품목 뷰를 갈래마다 읽지 않고 문장에서 1번만 읽음 */
            WITH SITEM AS
                 (SELECT """+"\n                       , ".join('SV.'+x for x in C)+"""
                    FROM SSP_MST_SITE_ITEM_EE_V SV
                   WHERE SV.DIVISION_ID = P_DIVISION_ID
                     AND SV.ITEM_ID IN (SELECT SP.ITEM_ID
                                          FROM GT_0023_PLAN_ITEM SP))
"""+o,r)
n=b.a.count(', SSP_MST_SITE_ITEM_EE_V C\n',*r); print('뷰 갈래',n); b.rep('본 조회 뷰',', SSP_MST_SITE_ITEM_EE_V C\n',', SITEM C\n',r,n)
o="                                       AND XB.ETA_DATE >= P_PLAN_START_YYYYMMDD\n                                       AND XB.ETA_DATE <= V_PLAN_END_YYYYMMDD) B\n"
b.rep('출하확정 ROWID',o,o.replace(') B\n','\n')+f"""                                       /* {M}CONFIRM] 품목마다 인덱스를 다시 읽지 않고 1번 읽어 조회 품목의 행 위치를 먼저 구함 */
                                       AND XB.ROWID IN (SELECT SK.RID
                                                          FROM (SELECT SC.ROWID  AS RID
                                                                     , SC.TO_SITE
                                                                     , SC.ITEM_ID
                                                                  FROM SSP_ANL_SHIP_CONFIRM SC
                                                                 WHERE SC.DIVISION_ID IN (SELECT SD.SEGMENT1
                                                                                            FROM SCM_ADM_LOOKUP_MASTER_DETAIL SD
                                                                                           WHERE SD.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'
                                                                                             AND SD.SEGMENT3 = P_DIVISION_ID)
                                                                   AND ROWNUM >= 1) SK
                                                         WHERE SK.ITEM_ID IN (SELECT SP.ITEM_ID
                                                                                FROM GT_0023_PLAN_ITEM SP)
                                                           AND SK.TO_SITE IN (SELECT SD.ATTRIBUTE1
                                                                                FROM SCM_ADM_LOOKUP_MASTER_DETAIL SD
                                                                               WHERE SD.LOOKUP_TYPE = 'ELECTRODE_ASSY_PLANT_MAPPING'
                                                                                 AND SD.SEGMENT3 = P_DIVISION_ID))) B
""",r)
k=['COMPANY_ID','DIVISION_ID','PLANT_ID','SCM_SITE_ID','ELECTRODE_POST_OPER_LT','ELECTRODE_TYPE','MODEL_ID','ITEM_ID']
P=' '*22
r2=(r[1],b.a.index('            /* 과거 기준 조회 */',r[1]))
b.rep('재고 날짜 틀',P+"FROM GT_0023_ROWDATA XA\n"+P+"   , (SELECT BASIS_YYYYMMDD AS YYYYMMDD\n",f"{P}/* {M}INV] 날짜를 곱하기 전에 품목 키 중복을 먼저 없앰 */\n{P}FROM (SELECT DISTINCT "+f"\n{P}           , ".join('SR.'+x for x in k)+f"\n{P}        FROM GT_0023_ROWDATA SR\n{P}       WHERE SR.COMPANY_ID = P_COMPANY_ID\n{P}         AND ROWNUM >= 1) XA\n"+P+"   , (SELECT BASIS_YYYYMMDD AS YYYYMMDD\n",r2,2)
i=b.a.index('        INSERT INTO GT_0023_RESULT\n',r2[1]); r3=(i,b.a.index('        INSERT INTO GT_0023_RESULT\n',i+50))
Q=' '*26
b.rep('결과 품목 틀',Q+"FROM GT_0023_ROWDATA A\n",f"{Q}/* {M}RES] 측정값을 곱하기 전에 품목, 날짜 중복을 먼저 없앰 */\n{Q}FROM (SELECT DISTINCT "+f"\n{Q}           , ".join('SR.'+x for x in k[1:]+['YYYYMMDD'])+f"\n{Q}        FROM GT_0023_ROWDATA SR\n{Q}       WHERE ROWNUM >= 1) A\n",r3)
# 상세
d=b.rg('    PROCEDURE P_SSP0023_GET_SHIPMENT_PLAN_DETAIL\n','    END P_SSP0023_GET_SHIPMENT_PLAN_DETAIL;'); d=(d[0],b.a.index('            /* 과거기준 조회 */',d[0]))
o="            OPEN O_RC1 FOR\n                SELECT A.DIVISION_ID\n"
b.rep('상세 WITH',o,f"""            OPEN O_RC1 FOR
                /* {M}DTL] 출하계획 표를 요청 행마다 다시 읽지 않고 1번만 읽음. 사이트 품목 뷰도 1번만 읽음 */
                WITH SPLAN AS
                     (SELECT SA.DIVISION_ID
                           , SA.SCM_SITE_ID
                           , SA.ITEM_ID
                           , SA.YYYYMMDD
                           , SA.QTY
                        FROM SSP_ANL_SHIP_PLAN_EE SA
                       WHERE SA.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                         AND SA.DIVISION_ID = P_DIVISION_ID
                         AND SA.MEASURE = 'P_SHIP_PLAN_SIMU_ETD')
                   , SITEM AS
                     (SELECT SV.*
                        FROM SSP_MST_SITE_ITEM_EE_V SV
                       WHERE SV.DIVISION_ID = P_DIVISION_ID)
                SELECT A.DIVISION_ID
""",d)
b.rep('상세 뷰',', SSP_MST_SITE_ITEM_EE_V XB\n',', SITEM XB\n',d); b.rep('상세 뷰',', SSP_MST_SITE_ITEM_EE_V XC\n',', SITEM XC\n',d)
for x,p in(('XC',27),('XD',35)):
    b.rep('상세 계획',f', SSP_ANL_SHIP_PLAN_EE {x}\n',f', SPLAN {x}\n',d)
    s=' '*p; b.rep('상세 계획',f"{s}AND {x}.MEASURE(+) = 'P_SHIP_PLAN_SIMU_ETD'\n{s}AND {x}.PLAN_START_YYYYMMDD(+) = P_PLAN_START_YYYYMMDD\n",'',d)
o="                                 WHERE SA.VALID_YN = 'Y') IA\n"
b.rep('변경요청',o,f"""                                 WHERE SA.VALID_YN = 'Y'
                                   /* {M}DTL] 변경요청 표 전체를 읽지 않고 인덱스에서 조회 기간 확정 건의 행 위치를 먼저 구함 */
                                   AND SA.ROWID IN (SELECT SK.RID
                                                      FROM (SELECT SB.ROWID  AS RID
                                                                 , SB.CONFIRM_ID
                                                              FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE SB
                                                             WHERE ROWNUM >= 1) SK
                                                     WHERE SK.CONFIRM_ID IN (SELECT SC.CONFIRM_ID
                                                                               FROM SSP_ANL_SHIP_CONFIRM SC
                                                                              WHERE SC.DIVISION_ID = P_DIVISION_ID
                                                                                AND SC.YYYYMMDD >= REPLACE(P_FROM_YYYYMMDD, '-', '')
                                                                                AND SC.YYYYMMDD <= CASE WHEN P_DBL_FLAG = 'Y' THEN REPLACE(P_FROM_YYYYMMDD, '-', '')
                                                                                                        ELSE REPLACE(P_TO_YYYYMMDD, '-', '') END
                                                                             UNION ALL
                                                                             SELECT '-'
                                                                               FROM DUAL))) IA
""",d)
# 모델 조건 : 품목마다 다시 부르던 FN_GET_ITEM_LIKE_CONDITION 을 조회 시작 때 1번만 실행
D=b.rg('    PROCEDURE P_SSP0023_GET_SHIPMENT_PLAN_DETAIL\n','    END P_SSP0023_GET_SHIPMENT_PLAN_DETAIL;')
F="TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''))"
def once(nm,rg,decl,begin):
    b.rep(nm+' 선언',decl,decl+"        V_MODEL_ITEM            T_STR_TAB := T_STR_TAB();\n",rg)
    b.rep(nm+' 목록',begin,f"""    BEGIN

        /* {M}MODEL] 모델 조건에 맞는 품목 목록은 품목마다 다시 구하지 않고 1번만 구함 */
        IF TRIM(P_MODEL_ID) IS NOT NULL AND UPPER(TRIM(P_MODEL_ID)) <> 'ALL' THEN
            SELECT COLUMN_VALUE
              BULK COLLECT INTO V_MODEL_ITEM
              FROM TABLE(FN_GET_ITEM_LIKE_CONDITION(P_MODEL_ID, ''));
        END IF;
"""+begin[len("    BEGIN\n"):],rg)
    b.rep(nm+' 조건',F,"TABLE(V_MODEL_ITEM)",rg,b.a.count(F,*rg))
once('모델 본 조회',m,"        V_EXEC                  CLOB;\n","    BEGIN\n\n        V_FROM_YYYYMMDD := REPLACE(")
once('모델 상세',D,"        V_APP_TYPE              VARCHAR2(8) := 'SSP';\n","    BEGIN\n\n        IF P_REAL_FLAG = 'Y' THEN\n")
b.done()
