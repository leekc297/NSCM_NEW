# -*- coding: utf-8 -*-
"""내려받기 배치 6종, 실행 관리 2종, 재고 원장, 잡 블록 1종.
FP_MGR 원천(생산 계획, 재고, 재공 이력)은 SCM_MGR 에 SELECT 권한만 있어 시험 행을 넣지 못함. SCM_MGR 쪽 조인 기준 정보(SCM_MST_SITE, SCM_MST_DIVISION)와 SCM_MST_ITEM_SN 을 바꿔 시험함"""
import csv
import os
import re
G ='DNM'
CASES = []
_n = [0]


def add(sp, kind, title, line, cond, force, expect, steps, **kw):
    _n[0] += 1
    CASES.append(dict(id='%s-%02d' % (G, _n[0]), sp=sp, kind=kind, title=title, line=line, cond=cond, force=force, expect=expect, steps=steps, **kw))


def ins(tab, **c):
    c = {k: v for k, v in c.items() if v is not None}
    v = [str(x)[1:] if str(x).startswith('=') else "'" + str(x) + "'" for x in c.values()]
    return ('dml', 'INSERT INTO %s (%s) VALUES (%s)' % (tab, ','.join(c), ','.join(v)))


def norm(sp):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'TXN', 1, 1), ('log', sp, 'END', 1, 1), ('log', sp, 'ERROR', 0, 0)]


def err(sp, like):
    return [('raised', None), ('log', sp, 'ERROR', 1, 1, like), ('log', sp, 'END', 0, 0), ('log', sp, 'TXN', 0, 0)]


NOFP = 'FP_MGR 원천 테이블에 SCM_MGR 은 SELECT 권한만 있음(DBA_TAB_PRIVS 2026-11-30)'
LONGS = "'ZZVT' || RPAD('Z',31,'Z')"

# ---------------------------------------------------------------- PR_SSP_DNM_FORMATION_POST_CELL (COMMIT 없음)
P1 = 'PR_SSP_DNM_FORMATION_POST_CELL'
R1 = ('run', 'BEGIN PR_SSP_DNM_FORMATION_POST_CELL; END;')
T1 = 'SELECT COUNT(*) FROM SSP_DNM_FORMATION_POST_CELL'
CLS = "'ES1901','ES2001','ES2002','ES2003','ES2004'"
B1 = [('backup', 'SSP_DNM_FORMATION_POST_CELL', 'DIVISION_ID IS NOT NULL'), ('backup', 'SCM_MST_ITEM_SN', "DIVISION_ID='40' AND ITEM_CLASS IN (%s,'ZZVT')" % CLS)]
add(P1, 1, '대조: 원천이 있으면 산출에 반영됨(끝에서 COMMIT 하지 않음)', '74-151', "FP.DIVISION_ID = '40' AND PLAN_DATE 당일 ~ +60일", '변경 없음. 원천(SSP_FORMATION_POST_CELL_V)에 셀 품목이 있는 행이 있을 때만 실행', '산출 건수 = 원천의 셀 품목 행 묶음 수, 세션에 COMMIT 안 된 채 끝남',
    [('backup', 'SSP_DNM_FORMATION_POST_CELL', 'DIVISION_ID IS NOT NULL'), ('var', 'N', "SELECT NULLIF(COUNT(*),0) FROM (SELECT DISTINCT CELL_ITEM_ID, SCM_SITE_ID, LINE_ID, PLAN_DATE FROM SSP_FORMATION_POST_CELL_V WHERE DIVISION_ID='40' AND CELL_ITEM_ID IS NOT NULL AND PLAN_DATE BETWEEN '{D}' AND '{D+60}')"), R1] + norm(P1) +
    [('eq', '산출 건수', T1, '{N}'), ('ge', 'COMMIT 안 된 트랜잭션 있음', "SELECT NVL2(DBMS_TRANSACTION.LOCAL_TRANSACTION_ID,1,0) FROM DUAL", 1)], mode='TXN')
add(P1, 1, '셀 품목을 찾지 못하면 원천 전부가 빠지고 산출 전체가 삭제됨', '90-102, 143', 'CELL_ITEM_ID IS NULL 삭제 / NOT EXISTS 산출 DELETE', '소형 셀 품목의 ITEM_CLASS 를 ZZVT 로 바꿈(뷰의 셀 품목 조인 탈락)', '오류 없음, 산출 0건, TXN 과 END 로그만 남음',
    B1 + [('dml', "INSERT INTO SSP_DNM_FORMATION_POST_CELL (DIVISION_ID,CELL_ITEM_ID,SCM_SITE_ID,LINE_ID,PLAN_DATE,PLAN_QTY) VALUES ('40','ZZVTITEM','ZZZZ-A','L1','{D}',1)"), ('dml', "UPDATE SCM_MST_ITEM_SN SET ITEM_CLASS='ZZVT' WHERE DIVISION_ID='40' AND ITEM_CLASS IN (%s)" % CLS), R1] + norm(P1) + [('eq', '산출 건수', T1, '0')], mode='TXN')
add(P1, 2, 'WHEN OTHERS', '176', 'WHEN OTHERS THEN 로그 후 RETURN', '', '', [], skip='강제 방법 없음', why='MERGE 대상 열은 뷰 값(PLANT_ID-A, LINE_ID, CELL_ITEM_ID)만 씀. ' + NOFP)
add(P1, 4, '셀 품목 1개만 조인에서 빠지면 그 행만 산출에서 삭제됨', '100-102, 143', 'CELL_ITEM_ID IS NULL', '산출에 있는 셀 품목 1개의 ITEM_CLASS 를 ZZVT 로 바꿈', '그 품목 행 0건, 다른 행은 남음',
    [('var', 'IT', "SELECT MIN(CELL_ITEM_ID) FROM SSP_DNM_FORMATION_POST_CELL WHERE PLAN_DATE >= '{D}'"), ('backup', 'SSP_DNM_FORMATION_POST_CELL', 'DIVISION_ID IS NOT NULL'), ('backup', 'SCM_MST_ITEM_SN', "DIVISION_ID='40' AND ITEM_ID='{IT}'"), ('dml', "UPDATE SCM_MST_ITEM_SN SET ITEM_CLASS='ZZVT' WHERE DIVISION_ID='40' AND ITEM_ID='{IT}'"), R1] + norm(P1) +
    [('eq', '품목 행', "SELECT COUNT(*) FROM SSP_DNM_FORMATION_POST_CELL WHERE CELL_ITEM_ID='{IT}'", '0')], mode='TXN')

# ---------------------------------------------------------------- PR_SSP_DNM_FP_PLAN_FROZEN
P2 = 'PR_SSP_DNM_FP_PLAN_FROZEN'
R2 = ('run', 'BEGIN PR_SSP_DNM_FP_PLAN_FROZEN; END;')
T2 = 'SELECT COUNT(*) FROM SSP_DNM_FP_PLAN_FROZEN'
DIV7 = "DIVISION_ID IN ('81','82','81_UC','81_HM','81_ST','81_HD','81_HG')"
B2 = [('backup', 'SSP_DNM_FP_PLAN_FROZEN', 'DIVISION_ID IS NOT NULL')]
SITEBK = ('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT'")
LCL = ('var', 'OK', "SELECT MIN(SCM_SITE_ID) FROM SSP_DNM_FP_PLAN_FROZEN WHERE PLAN_DATE >= '{D}'")
add(P2, 1, '대조: 원천이 있으면 산출에 반영되고 시험 행은 삭제됨', '66-147, 152, 193', 'PLAN_DATE -2 ~ +58, PLAN_QTY > 0, VALID_YN = Y', '산출에 원천에 없는 시험 행 1건을 넣음', '시험 행 0건, 산출 1건 이상, COMMIT 됨',
    B2 + [LCL, ('dml', "INSERT INTO SSP_DNM_FP_PLAN_FROZEN (DIVISION_ID,SCM_SITE_ID,ITEM_ID,PLAN_DATE,OPERATION_ID,SITE_ID,COMPANY_ID,PLAN_QTY) VALUES ('81','ZZZZ-A','ZZVTITEM','{D}','ZZVT','ZZZZ','ZZZZ',1)"), R2] + norm(P2) +
    [('eq', '시험 행', "SELECT COUNT(*) FROM SSP_DNM_FP_PLAN_FROZEN WHERE SCM_SITE_ID='ZZZZ-A'", '0'), ('ge', '산출 건수', T2, 1)])
add(P2, 1, '유효한 사이트가 없어 원천이 0건이면 산출 전체가 삭제되고 COMMIT 됨', '122, 128-135, 193, 221', "I.VALID_YN = 'Y' / FS.VALID_YN = 'Y' / NOT EXISTS DELETE", '7개 사업부 PLANT 사이트 VALID_YN = N', '오류 없음, 산출 0건, TXN 과 END 로그만 남음',
    B2 + [SITEBK, ('dml', "UPDATE SCM_MST_SITE SET VALID_YN='N' WHERE SITE_TYPE='PLANT' AND VALID_YN='Y' AND " + DIV7), R2] + norm(P2) + [('eq', '산출 건수', T2, '0')])
add(P2, 2, '사이트 코드가 30자를 넘으면 ORA-12899', '66-90, 224-240', 'GT_SDFPF_TAB.SCM_SITE_ID VARCHAR2(30), SCM_MST_SITE.SCM_SITE_ID VARCHAR2(60)', '산출에 있는 사이트 1개의 코드를 35자로 바꿈', 'ERROR 로그, END 없음, 산출 그대로',
    B2 + [('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT'"), ('var', 'S', "SELECT MIN(F.SCM_SITE_ID) FROM SSP_DNM_FP_PLAN_FROZEN F WHERE F.PLAN_DATE >= '{D}' AND F.SCM_SITE_ID NOT LIKE 'VP%' AND EXISTS (SELECT 1 FROM SCM_MST_SITE S WHERE S.SCM_SITE_ID=F.SCM_SITE_ID AND S.SITE_TYPE='PLANT' AND S.VALID_YN='Y')"),
          ('snap', '산출 건수', T2), ('dml', "UPDATE SCM_MST_SITE SET SCM_SITE_ID=%s WHERE SCM_SITE_ID='{S}' AND SITE_TYPE='PLANT'" % LONGS), R2] + err(P2, '%ORA-12899%') + [('same', '산출 건수', T2)])
add(P2, 4, '사이트 1개가 무효이면 그 사이트 행만 산출에서 삭제됨', '122, 130, 193', "FS.VALID_YN = 'Y'", '산출에 있는 사이트 1개 VALID_YN = N', '그 사이트 0건, 다른 사이트 1건 이상',
    B2 + [('var', 'S', "SELECT MIN(SCM_SITE_ID) FROM SSP_DNM_FP_PLAN_FROZEN WHERE PLAN_DATE >= '{D}'"), ('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT' AND SCM_SITE_ID='{S}'"), ('dml', "UPDATE SCM_MST_SITE SET VALID_YN='N' WHERE SITE_TYPE='PLANT' AND SCM_SITE_ID='{S}'"), R2] + norm(P2) +
    [('eq', '사이트 행', "SELECT COUNT(*) FROM SSP_DNM_FP_PLAN_FROZEN WHERE SCM_SITE_ID='{S}'", '0'), ('ge', '다른 사이트 행', T2, 1)])

# ---------------------------------------------------------------- PR_SSP_DNM_MES_WIP_HISTORY
P3 = 'PR_SSP_DNM_MES_WIP_HISTORY'
R3 = ('run', 'BEGIN PR_SSP_DNM_MES_WIP_HISTORY; END;')
B3 = [('backup', 'SSP_DNM_MES_WIP_HISTORY', "YYYYMMDD >= '{D-4}'")]
T3 = "SELECT COUNT(*)||' '||SUM(WIPQTY2_ED)||' '||TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SSP_DNM_MES_WIP_HISTORY"
add(P3, 1, '유효한 사이트가 없으면 대상 0건(산출 변화 없음)', '76-91, 94', "S.SITE_TYPE = 'PLANT' AND S.VALID_YN = 'Y'", 'PLANT 사이트 전부 VALID_YN = N', '오류 없음, 산출 건수, 수량, 최종 수정 시각 그대로. 삭제 문 없음',
    B3 + [SITEBK, ('snap', '산출', T3), ('dml', "UPDATE SCM_MST_SITE SET VALID_YN='N' WHERE SITE_TYPE='PLANT' AND VALID_YN='Y'"), R3] + norm(P3) + [('same', '산출', T3)])
add(P3, 2, '사이트 코드가 30자를 넘으면 ORA-12899', '61-70, 149-165', 'GT_SDMWH_TAB.FROM_SITE VARCHAR2(30), SCM_MST_SITE.SCM_SITE_ID VARCHAR2(60)', '3일 안 재공 이력이 있는 플랜트의 사이트 코드를 35자로 바꿈', 'ERROR 로그, END 없음, 산출 그대로',
    B3 + [('var', 'S', "SELECT MIN(S.SCM_SITE_ID) FROM SCM_MES_WIP_HISTORY_H_SN M, SCM_MST_FACTORY_SN F, SCM_MST_SITE S WHERE M.ATTRIBUTE2=F.FACTORY_ID AND F.PLANT_ID=S.PLANT_ID AND F.SHOP_GROUP_ID=S.OPERATION_GROUP AND S.SITE_TYPE='PLANT' AND S.VALID_YN='Y' AND M.ATTRIBUTE7 IS NOT NULL AND M.PROCID='A3000' AND M.CALDATE BETWEEN TO_CHAR(SYSDATE-3,'YYYY-MM-DD')||' 00:00:00' AND TO_CHAR(SYSDATE,'YYYY-MM-DD')||' 00:00:00'"),
          ('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT'"), ('snap', '산출', T3), ('dml', "UPDATE SCM_MST_SITE SET SCM_SITE_ID=%s WHERE SCM_SITE_ID='{S}' AND SITE_TYPE='PLANT'" % LONGS), R3] + err(P3, '%ORA-12899%') + [('same', '산출', T3)])
add(P3, 4, '사이트 1개가 무효이면 그 사이트 행만 반영 안 됨', '76-82', "S.VALID_YN = 'Y'", '재공 이력이 있는 사이트 1개 VALID_YN = N. 산출의 같은 사이트 4일 자료를 먼저 지움', '그 사이트 0건',
    B3 + [('var', 'S', "SELECT MIN(FROM_SITE) FROM SSP_DNM_MES_WIP_HISTORY WHERE YYYYMMDD >= '{D-3}'"), ('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT' AND SCM_SITE_ID='{S}'"), ('dml', "DELETE FROM SSP_DNM_MES_WIP_HISTORY WHERE YYYYMMDD >= '{D-4}' AND FROM_SITE='{S}'"), ('dml', "UPDATE SCM_MST_SITE SET VALID_YN='N' WHERE SITE_TYPE='PLANT' AND SCM_SITE_ID='{S}'"), R3] + norm(P3) +
    [('eq', '사이트 행', "SELECT COUNT(*) FROM SSP_DNM_MES_WIP_HISTORY WHERE YYYYMMDD >= '{D-4}' AND FROM_SITE='{S}'", '0')])

# ---------------------------------------------------------------- PR_SSP_DNM_STOCK
P4 = 'PR_SSP_DNM_STOCK'
R4 = ('run', 'BEGIN PR_SSP_DNM_STOCK; END;')
T4 = "SELECT COUNT(*)||' '||TO_CHAR(MAX(CUTOFF_DATE),'YYYYMMDD')||' '||TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SSP_DNM_STOCK_C"
WIN = "SELECT 1 FROM SCM_DNM_STOCK_SN WHERE DIVISION_ID IN ('81','82') AND CUTOFF_DATE > TO_DATE('{D-4}','YYYYMMDD') AND CUTOFF_DATE <= TO_DATE('{D-1}','YYYYMMDD') AND STOCK_TYPE IN ('INVENTORY','WIP')"
HAS = ('var', 'OK', "SELECT 'Y' FROM DUAL WHERE EXISTS (%s)" % WIN)
B4 = [('backup', 'SSP_DNM_STOCK_C', "CUTOFF_DATE > TO_DATE('{D-4}','YYYYMMDD') OR CUTOFF_DATE < TO_DATE('{D-30}','YYYYMMDD')")]
add(P4, 1, '3일 안 재고(81, 82)가 없으면 마감일이 비고 아무것도 바뀌지 않음', '66-72, 129, 407, 431', 'MAX(CUTOFF_DATE) = NULL', '변경 없음. 3일 안 재고가 없을 때만 실행(원천 변경 권한 없음)', '오류 없음, TXN 과 END 로그, 산출 건수와 최종 수정 시각 그대로',
    [('var', 'NO', "SELECT 'N' FROM DUAL WHERE NOT EXISTS (%s)" % WIN), ('backup', 'SSP_DNM_STOCK_C', "CUTOFF_DATE > TO_DATE('{D-4}','YYYYMMDD')"), ('snap', '산출', T4), R4] + norm(P4) + [('same', '산출', T4)], when='SCM_DNM_STOCK_SN 81, 82 사업부 재고가 최근 3일에 없을 때')
add(P4, 2, '가상 사이트 코드가 30자를 넘으면 ORA-12899', '74-104, 224-293, 452-468', 'GT_SDS_TAB.SCM_SITE_ID VARCHAR2(30), SCM_MST_SITE.SCM_SITE_ID VARCHAR2(60)', '실재고가 있는 실플랜트에 연결된 가상 사이트 코드를 35자로 바꿈', 'ERROR 로그, END 없음, 산출 그대로',
    [HAS, ('var', 'S', "SELECT MIN(MP.VP_SCM_SITE_ID) FROM TABLE(FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP()) MP WHERE EXISTS (SELECT 1 FROM SSP_DNM_STOCK_C C WHERE C.CUTOFF_DATE=(SELECT MAX(CUTOFF_DATE) FROM SSP_DNM_STOCK_C) AND C.DIVISION_ID=MP.RP_DIVISION_ID AND C.PLANT_ID=MP.RP_PLANT_ID AND C.SCM_SITE_ID=MP.RP_SCM_SITE_ID)")] + B4 +
    [('backup', 'SCM_MST_SITE', "SITE_TYPE='PLANT'"), ('snap', '산출', T4), ('dml', "UPDATE SCM_MST_SITE SET SCM_SITE_ID=%s WHERE SCM_SITE_ID='{S}' AND SITE_TYPE='PLANT'" % LONGS), R4] + err(P4, '%ORA-12899%') + [('same', '산출', T4)], when='SCM_DNM_STOCK_SN 81, 82 사업부 재고가 최근 3일에 있을 때')
add(P4, 4, '사업부가 무효이면 그 사업부의 당일 마감 재고가 산출에서 삭제됨', '125-128, 405', "SCM_MST_DIVISION.VALID_YN = 'Y'", '82 사업부 VALID_YN = N', '마감일의 82 사업부 0건',
    [HAS] + B4 + [('var', 'V', "SELECT TO_CHAR(MAX(CUTOFF_DATE),'YYYYMMDD') FROM SCM_DNM_STOCK_SN WHERE DIVISION_ID IN ('81','82') AND CUTOFF_DATE > TO_DATE('{D-4}','YYYYMMDD') AND CUTOFF_DATE <= TO_DATE('{D-1}','YYYYMMDD') AND STOCK_TYPE IN ('INVENTORY','WIP')"), ('backup', 'SCM_MST_DIVISION', "DIVISION_ID='82'"), ('dml', "UPDATE SCM_MST_DIVISION SET VALID_YN='N' WHERE DIVISION_ID='82' AND VALID_YN='Y'"), R4] + norm(P4) +
    [('eq', '82 사업부 행', "SELECT COUNT(*) FROM SSP_DNM_STOCK_C WHERE CUTOFF_DATE=TO_DATE('{V}','YYYYMMDD') AND DIVISION_ID='82'", '0')], when='SCM_DNM_STOCK_SN 81, 82 사업부 재고가 최근 3일에 있을 때')

# ---------------------------------------------------------------- PR_SSP_DNM_TABLE_COMPRESS
P5 = 'PR_SSP_DNM_TABLE_COMPRESS'
R5 = ('run', 'BEGIN PR_SSP_DNM_TABLE_COMPRESS; END;')
# 2번째 표(SHIP_PLAN_EE)에 잘못된 날짜 1행을 넣어 1번째 표 처리 뒤 ORA-01843 으로 멈춤. 실자료는 옮겨지지 않음
B5 = [('backup', 'SSP_ANL_SHIP_PLAN_40', "PLAN_START_YYYYMMDD < '20110101'"), ('backup', 'SSP_ANL_SHIP_PLAN_40_COM', "PLAN_START_YYYYMMDD < '20110101'"), ('backup', 'SSP_ANL_SHIP_PLAN_EE', "PLAN_START_YYYYMMDD < '20110101'")]


def p40(d, div='40'):
    return ins('SSP_ANL_SHIP_PLAN_40', DIVISION_ID=div, PLAN_START_YYYYMMDD=d, PLAN_TYPE='SP', SEQ='=1', ITEM_ID='ZZVTITEM', FROM_SITE='ZZZZ-A', TO_SITE='ZZVT', MEASURE='ZZVT', YYYYMMDD=d, BOD_ID='ZZVT', INCOTERMS='ZZ', TRANSPORT_MODE='ZZ', PROJECT_CODE='ZZVT', FCST_TYPE='ZZ', CONFIRM_ID='ZZVT')


STOP = ins('SSP_ANL_SHIP_PLAN_EE', PLAN_START_YYYYMMDD='20001399', COMPANY_ID='ZZZZ', DIVISION_ID='EE', PLANT_ID='ZZZZ', SCM_SITE_ID='ZZZZ-E', MODEL_ID='ZZVT', ITEM_ID='ZZVTITEM', MEASURE_TYPE='Z', MEASURE='ZZVT', YYYYMMDD='{D}', FROM_DIVISION_ID='EE', FROM_SITE='ZZZZ-E', TO_DIVISION_ID='EE', TO_SITE='ZZVT', BOD_ID='ZZVT', ETD_DATE='{D}', ETA_DATE='{D}')


def j5(a, c):
    return [('eq', '원본 시험 행', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40 WHERE ITEM_ID='ZZVTITEM' AND PLAN_START_YYYYMMDD < '20110101'", a), ('eq', '보관 시험 행', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40_COM WHERE ITEM_ID='ZZVTITEM' AND PLAN_START_YYYYMMDD < '20110101'", c)]


S5 = err(P5, '%ORA-01843%')
GD = '2번째 표에 20001399 1행을 넣어 1번째 표만 처리하고 멈추게 함'
add(P5, 1, '대조: 91일 지난 40 사업부 자료는 보관 표로 옮겨짐', '61-109', 'V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD', 'SHIP_PLAN_40 에 PLAN_START 20100101 1행. ' + GD, '원본 0, 보관 1(일자별 COMMIT 이라 뒤 오류에도 남음)', B5 + [p40('20100101'), STOP, R5] + S5 + j5('0', '1'))
add(P5, 1, '달력에 없는 날짜이면 옮길 날이 0건', '73-86', 'SCM_SYS_CALENDAR_M BASIS_YYYYMMDD BETWEEN / V_INX <= V_MAX_NUM', 'SHIP_PLAN_40 에 PLAN_START 19000101 1행(달력 없음). ' + GD, '원본 1, 보관 0', B5 + [p40('19000101'), STOP, R5] + S5 + j5('1', '0'))
add(P5, 1, '40 이 아닌 사업부 행은 옮겨지지 않고 남아 이후 보관을 막음', '61-67, 100, 104', "DIVISION_ID = '40'", 'SHIP_PLAN_40 에 DIVISION_ID 81, PLAN_START 20100101 1행. ' + GD, '원본 1, 보관 0. 최소일이 20100101 로 남음', B5 + [p40('20100101', '81'), STOP, R5] + S5 + j5('1', '0') + [('eq', '최소 PLAN_START', 'SELECT MIN(PLAN_START_YYYYMMDD) FROM SSP_ANL_SHIP_PLAN_40', '20100101')])
add(P5, 1, '5개 표에 91일 지난 자료가 없으면 건너뜀', '67, 127, 188, 249, 310', 'V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD', '변경 없음. 5개 표 최소일이 모두 91일 안일 때만 실행', '보관 표 5개 건수 그대로, TXN 과 END 로그',
    [('var', 'OK', "SELECT 'Y' FROM DUAL WHERE LEAST((SELECT NVL(MIN(PLAN_START_YYYYMMDD),'9') FROM SSP_ANL_SHIP_PLAN_40),(SELECT NVL(MIN(PLAN_START_YYYYMMDD),'9') FROM SSP_ANL_SHIP_PLAN_EE),(SELECT NVL(MIN(PLAN_START_YYYYMMDD),'9') FROM SSP_ANL_SHIP_PLAN_C),(SELECT NVL(MIN(PLAN_START_YYYYMMDD),'9') FROM SSP_ANL_STOCK_EE_C),(SELECT NVL(MIN(PLAN_START_YYYYMMDD),'9') FROM SSP_ANL_SHIP_PLAN_P)) > '{D-91}'"),
     ('backup', 'SSP_ANL_OWMS_STOCK_C2', "CREATION_DATE < ADD_MONTHS(TO_DATE('{D}','YYYYMMDD'),-3)")] +
    [('snap', t, 'SELECT COUNT(*) FROM ' + t) for t in ('SSP_ANL_SHIP_PLAN_40_COM', 'SSP_ANL_SHIP_PLAN_EE_COM', 'SSP_ANL_SHIP_PLAN_C_COM', 'SSP_ANL_STOCK_EE_C_COM', 'SSP_ANL_SHIP_PLAN_P_COM')] + [R5] + norm(P5) +
    [('same', t, 'SELECT COUNT(*) FROM ' + t) for t in ('SSP_ANL_SHIP_PLAN_40_COM', 'SSP_ANL_SHIP_PLAN_EE_COM', 'SSP_ANL_SHIP_PLAN_C_COM', 'SSP_ANL_STOCK_EE_C_COM', 'SSP_ANL_SHIP_PLAN_P_COM')], when='당일 배치가 91일 지난 자료를 옮긴 뒤')
add(P5, 2, 'PLAN_START 가 잘못된 날짜이면 ORA-01843, 뒤 표는 처리 안 함', '65, 380-403', "TO_DATE(V_DATA_START_YYYYMMDD,'YYYYMMDD')", 'SHIP_PLAN_40 에 PLAN_START 20001399 1행', 'ERROR 로그, END 없음, 5개 표 보관 안 됨', B5 + [p40('20001399'), STOP, R5] + S5 + [('log', P5, 'ERROR', 1, 1, '%65%')] + j5('1', '0'))

# ---------------------------------------------------------------- PR_SSP_INT_SYSTEMEXEC_RUNJOB
P6 = 'PR_SSP_INT_SYSTEMEXEC_RUNJOB'
R6 = ('run', "BEGIN PR_SSP_INT_SYSTEMEXEC_RUNJOB('ZZ_SSPVT'); END;")
XM = 'XIF_SCS_PACK_SHIP_PLAN_MOD_R'
B6 = [('backup', 'SSP_INT_SYSTEMEXE', "JOBID LIKE 'ZZ%'"), ('backup', 'SSP_INT_SYSTEMEXELOG', "JOBID LIKE 'ZZ%' OR EXECENDDTTM < TO_DATE('{D-10}','YYYYMMDD') OR INSDTTM >= TO_DATE('{D}','YYYYMMDD')")]


def job(**o):
    c = dict(JOBID='ZZ_SSPVT', JOBDESC='ZZVT', SPNAME='OWA_UTIL.NAME_RESOLVE', EXECCLCVAL='=10', EXECCLCTYPE='MINUTE', EXECSTAT='N', NEXTEXECDTTM='=SYSDATE-1/1440', USEYN='Y', ORDER_NUM='=1', SP_GROUP='SSP', INSUSERID='ZZVT', INSDTTM='=SYSDATE', UPDUSERID='ZZVT', UPDDTTM='=SYSDATE')
    c.update(o)
    return ins('SSP_INT_SYSTEMEXE', **c)


ST6 = "SELECT EXECSTAT||' '||TO_CHAR(NEXTEXECDTTM,'YYYYMMDDHH24MISS')||' '||TO_CHAR(CUREXECDTTM,'YYYYMMDDHH24MISS')||' '||UPDUSERID FROM SSP_INT_SYSTEMEXE WHERE JOBID='ZZ_SSPVT'"
LG6 = "SELECT LISTAGG(EXECRSLTCODE||' '||ERRMSG,',') WITHIN GROUP(ORDER BY EXECLOGID) FROM SSP_INT_SYSTEMEXELOG WHERE JOBID='ZZ_SSPVT'"


def sk(title, line, cond, force, **o):
    add(P6, 1, title, line, cond, force, '실행 로그 0건, 실행 상태와 다음 실행 시각 그대로', B6 + [job(**o), ('snap', '작업 행', ST6), R6, ('raised', None), ('same', '작업 행', ST6), ('eq', '실행 로그', LG6, '(빈 값)')])


sk('사용 안 함(USEYN N) 작업은 건너뜀', '63', "USEYN = 'Y'", 'USEYN = N', USEYN='N')
sk('실행 중(EXECSTAT Y)이고 30분 안이면 건너뜀', '64-66', "EXECSTAT = 'Y' AND 30분 초과", 'EXECSTAT = Y, NEXTEXECDTTM = 10분 전', EXECSTAT='Y', NEXTEXECDTTM='=SYSDATE-10/1440')
sk('실행 상태(EXECSTAT)가 비면 건너뜀', '64-66', "CASE WHEN EXECSTAT = 'N'", 'EXECSTAT = NULL', EXECSTAT=None)
sk('실행 중이고 다음 실행 시각이 비면 건너뜀', '65', "EXECSTAT = 'Y' AND NEXTEXECDTTM 비교", 'EXECSTAT = Y, NEXTEXECDTTM = NULL', EXECSTAT='Y', NEXTEXECDTTM=None)
sk('다음 실행 시각 전이면 건너뜀', '67-69', 'NEXTEXECDTTM <= SYSDATE', 'NEXTEXECDTTM = 1일 뒤', NEXTEXECDTTM='=SYSDATE+1')
sk('SP_GROUP 이 SSP 가 아니면 건너뜀', '71', "SP_GROUP = 'SSP'", 'SP_GROUP = ZZ', SP_GROUP='ZZ')
add(P6, 1, '대조: 조건이 맞는 작업은 실행되고 다음 실행 시각이 잡힘', '63-71, 104-168', "V_EXECRSLTCODE = 'S'", 'SPNAME = PR_SSP_XIF_SCS_PACK_SHIP_PLAN_MOD_R(그 인터페이스 대기 행은 T 로 막음)', '실행 로그 S 1건, EXECSTAT N, NEXTEXECDTTM 이 현재 뒤',
    B6 + [('backup', XM, "NVL(PROC_FLAG,'N') <> 'Y'"), ('dml', "UPDATE XIF_SCS_PACK_SHIP_PLAN_MOD_R SET PROC_FLAG='T' WHERE PROC_FLAG IN ('N','P')", 0), job(SPNAME='PR_SSP_XIF_SCS_PACK_SHIP_PLAN_MOD_R'), R6, ('raised', None), ('eq', '실행 로그', LG6, 'S '),
          ('eq', '작업 행', "SELECT EXECSTAT||CASE WHEN NEXTEXECDTTM > SYSDATE THEN 'Y' ELSE 'N' END||NVL2(CUREXECDTTM,'Y','N') FROM SSP_INT_SYSTEMEXE WHERE JOBID='ZZ_SSPVT'", 'NYN')])
add(P6, 1, '대조: 실행 중이라도 다음 실행 시각을 30분 넘기면 다시 실행', '65', "(TRUNC(SYSDATE,'MI') - TRUNC(NEXTEXECDTTM,'MI')) * 1440 > 30", 'EXECSTAT = Y, NEXTEXECDTTM = 40분 전', '실행 로그 S 1건, EXECSTAT N',
    B6 + [('backup', XM, "NVL(PROC_FLAG,'N') <> 'Y'"), ('dml', "UPDATE XIF_SCS_PACK_SHIP_PLAN_MOD_R SET PROC_FLAG='T' WHERE PROC_FLAG IN ('N','P')", 0), job(SPNAME='PR_SSP_XIF_SCS_PACK_SHIP_PLAN_MOD_R', EXECSTAT='Y', NEXTEXECDTTM='=SYSDATE-40/1440'), R6, ('raised', None), ('eq', '실행 로그', LG6, 'S ')])
add(P6, 2, '실행한 SP 가 오류 표시를 돌려주면 실패로 남고 실행 중 상태가 유지됨', '126-156', "O_ERRFLAG 가 N 또는 빈 값이 아니면 'F'", 'SPNAME = OWA_UTIL.NAME_RESOLVE(2번째 OUT 에 값을 돌려주는 프로시저)', '실행 로그 F 1건, EXECSTAT Y, NEXTEXECDTTM 그대로(30분 뒤 재실행 대상)',
    B6 + [job(), R6, ('raised', None), ('eq', '실행 결과', "SELECT MAX(EXECRSLTCODE)||COUNT(*) FROM SSP_INT_SYSTEMEXELOG WHERE JOBID='ZZ_SSPVT'", 'F1'), ('eq', '작업 행', "SELECT EXECSTAT||CASE WHEN NEXTEXECDTTM < SYSDATE THEN 'N' ELSE 'Y' END FROM SSP_INT_SYSTEMEXE WHERE JOBID='ZZ_SSPVT'", 'YN')])
add(P6, 2, '없는 SP 이름이면 예외가 밖으로 나오고 로그가 남지 않음', '123', 'EXECUTE IMMEDIATE, 예외 처리 없음', 'SPNAME = NO_SUCH_SP', 'ORA-06550, 실행 로그 0건, 실행 상태는 ROLLBACK 되어 N', B6 + [job(SPNAME='NO_SUCH_SP'), ('snap', '작업 행', ST6), R6, ('raised', '%ORA-06550%NO_SUCH_SP%'), ('same', '작업 행', ST6), ('eq', '실행 로그', LG6, '(빈 값)')])
add(P6, 2, 'SP 이름이 50자를 넘으면 ORA-06502', '29, 92-102', 'C_SPNAME VARCHAR2(50 CHAR), SSP_INT_SYSTEMEXE.SPNAME VARCHAR2(100)', 'SPNAME 60자', 'ORA-06502 가 밖으로 나옴, 실행 로그 0건', B6 + [job(SPNAME='Z' * 60), ('snap', '작업 행', ST6), R6, ('raised', '%ORA-06502%'), ('same', '작업 행', ST6), ('eq', '실행 로그', LG6, '(빈 값)')])

# ---------------------------------------------------------------- PR_SSP_INT_SYSTEMEXECLOG
P7 = 'PR_SSP_INT_SYSTEMEXECLOG'
B7 = [('backup', 'SSP_INT_SYSTEMEXELOG', "JOBID LIKE 'ZZ%' OR EXECENDDTTM < TO_DATE('{D-10}','YYYYMMDD') OR INSDTTM >= TO_DATE('{D}','YYYYMMDD')")]


def rl(jid, msg):
    return ('run', "BEGIN PR_SSP_INT_SYSTEMEXECLOG(%s, SYSDATE, SYSDATE, 'S', %s, NULL, NULL); END;" % (jid, msg))


N7 = "SELECT COUNT(*) FROM SSP_INT_SYSTEMEXELOG WHERE JOBID LIKE 'ZZ%'"
OLD7 = ins('SSP_INT_SYSTEMEXELOG', JOBID='ZZOLD', EXECSTARTDTTM='=TRUNC(SYSDATE)-11', EXECENDDTTM='=TRUNC(SYSDATE)-11', EXECRSLTCODE='S')
add(P7, 1, '대조: 로그 1건이 쌓이고 10일 지난 로그는 삭제됨', '26-55', 'EXECENDDTTM < TRUNC(SYSDATE) - 10', '11일 전 로그 1건을 넣고 실행', '새 로그 1건, 11일 전 로그 0건', B7 + [OLD7, rl("'ZZ_SSPVT'", "'OK'"), ('raised', None), ('eq', '로그 건수', N7, '1')])
add(P7, 2, 'JOBID 가 비면 ORA-01400 이 밖으로 나옴', '26-49', 'SSP_INT_SYSTEMEXELOG.JOBID NOT NULL, 예외 처리 없음', '11일 전 로그 1건을 넣고 JOBID = NULL 로 실행', 'ORA-01400, 11일 전 로그 삭제 안 됨', B7 + [OLD7, rl('NULL', "'OK'"), ('raised', '%ORA-01400%JOBID%'), ('eq', '로그 건수', N7, '1')])
add(P7, 2, '오류 내용이 4000자를 넘으면 예외가 밖으로 나옴', '33', 'SSP_INT_SYSTEMEXELOG.ERRMSG VARCHAR2(4000)', 'ERRMSG 4001자로 실행', 'ORA-12899 또는 ORA-01461, 로그 0건', B7 + [OLD7, rl("'ZZ_SSPVT'", "RPAD('Z',4001,'Z')"), ('raised', '%ORA-%'), ('eq', '로그 건수', N7, '1')])

# ---------------------------------------------------------------- PR_SSP_ANL_INVENTORY_RAW (시험 사업부 ZZ)
P8 = 'PR_SSP_ANL_INVENTORY_RAW'
R8 = ('run', "BEGIN PR_SSP_ANL_INVENTORY_RAW('ZZ'); END;")
B8 = [('var', 'PS', "SELECT MAX(PLAN_START_YYYYMMDD) FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE CONFIRM_CREATE_YN='Y' AND COMPANY_ID=FN_GET_LOOKUP_VALUE('SSP_PLAN_VERSION_V','ESOC')"), ('backup', 'SCM_MST_DIVISION', "DIVISION_ID='ZZ'"), ('backup', 'SSP_ANL_OWMS_STOCK_C', "DIVISION_ID='ZZ'"), ('backup', 'SSP_ANL_INVENTORY_RAW', "DIVISION_ID='ZZ'")]
DZ = ins('SCM_MST_DIVISION', DIVISION_ID='ZZ', DIVISION_NAME='ZZVT', VALID_YN='Y', CREATION_DATE='=SYSDATE', CREATED_BY='ZZVT', LAST_UPDATE_DATE='=SYSDATE', LAST_UPDATED_BY='ZZVT', ATTRIBUTE3='ZZ')


def oc(lot='ZZVFK15', **o):
    c = dict(DIVISION_ID='ZZ', PLAN_START_YYYYMMDD='{PS}', PLAN_TYPE='SP', SEQ='=1', FROM_SITE='ZZZZ-A', ITEM_ID='ZZVTITEM', PALLET_ID='ZZVT', STOCK_QTY='=10', AVAILABLE_QTY='=10', BLOCK_QTY='=0', PROD_GROUP='ZZ', LOT_ID=lot, PLANT_ID='ZZZZ', GRADE='-', STOCK_STATUS='-', STORAGE_ID='-', CUSTOMER_CODE='-', LOT_DATE='-', SOC='-', CAPACITY_GRADE='-', ORIGIN_FROM_DIVISION_ID='ZZ')
    c.update(o)
    return ins('SSP_ANL_OWMS_STOCK_C', **c)


OLD8 = ins('SSP_ANL_INVENTORY_RAW', DIVISION_ID='ZZ', PLAN_START_YYYYMMDD='{PS}', PLAN_TYPE='SP', SEQ='=1', PLANT_ID='ZZZZ', SCM_SITE_ID='ZZZZ-A', INV_TYPE='O', ITEM_ID='ZZVTOLD')
T8 = "SELECT LISTAGG(ITEM_ID||' '||LOT_ID||' '||PROD_DATE,',') WITHIN GROUP(ORDER BY LOT_ID) FROM SSP_ANL_INVENTORY_RAW WHERE DIVISION_ID='ZZ'"
add(P8, 1, '대조: 확정 계획 회차의 OWMS 재고가 원장으로 만들어짐', '75-89, 95, 307, 313', "PLAN_TYPE = 'SP' AND CONFIRM_FLAG = 'Y'", '시험 사업부 ZZ 추가, SSP_ANL_OWMS_STOCK_C 1행(LOT ZZVFK15), 같은 계획의 이전 원장 1행', '이전 원장 삭제, 새 원장 1행(생산일 20261115)', B8 + [DZ, OLD8, oc(), R8] + norm(P8) + [('eq', '원장', T8, 'ZZVTITEM ZZVFK15 20261115')])
add(P8, 1, '확정 계획이 없는 사업부는 아무것도 바뀌지 않음', '75-89, 307', 'V_PLAN_START_YYYYMMDD = NULL', 'SCM_MST_DIVISION 에 ZZ 없음', '오류 없음, 이전 원장 1행 그대로', B8 + [OLD8, oc(), R8] + norm(P8) + [('eq', '원장', T8, 'ZZVTOLD  ')])
add(P8, 1, '재고 회차가 계획 회차와 다르면 만들 행이 없고 이전 원장만 삭제됨', '270-272, 307', 'W.SEQ = V_SEQ', 'SSP_ANL_OWMS_STOCK_C SEQ = 9', '오류 없음, 원장 0행', B8 + [DZ, OLD8, oc(SEQ='=9'), R8] + norm(P8) + [('eq', '원장', T8, '(빈 값)')])
add(P8, 2, '팔레트 번호가 30자를 넘으면 ORA-12899', '95, 245, 427-450', 'GT_SSPINVR_ANL_INVENTORY_RAW.PALLET_ID VARCHAR2(30), SSP_ANL_OWMS_STOCK_C.PALLET_ID VARCHAR2(50)', '정상 1행과 PALLET_ID 31자 1행', 'ERROR 로그, END 없음, ROLLBACK(이전 원장 그대로)', B8 + [DZ, OLD8, oc(), oc('ZZVFK16', PALLET_ID='Z' * 31), R8] + err(P8, '%ORA-12899%') + [('eq', '원장', T8, 'ZZVTOLD  ')])
add(P8, 4, 'LOT 번호 규칙에 맞지 않는 행 미생성', '290-302, 390', 'LOT_ID_YEAR, LOT_ID_MONTH 조인 / R.PROD_DATE = C.BASIS_YYYYMMDD', '정상 1행, 월 코드 Z, 연 코드 1, 일 99, 짧은 LOT', '정상 행만 원장에 있음', B8 + [DZ, oc(), oc('ZZVFZ15'), oc('ZZV1K15'), oc('ZZVFK99'), oc('ZZV'), R8] + norm(P8) + [('eq', '원장', T8, 'ZZVTITEM ZZVFK15 20261115')])

# ---------------------------------------------------------------- 잡 블록 JOB_SSP_WIP_LOT_40_NULL_LOTID_RT_UPDATE
P9 = 'JOB_SSP_WIP_LOT_40_NULL_LOTID_RT_UPDATE'
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'facts', 'jobs.csv'), encoding='utf-8-sig') as _fh:
    _act = [r['action'] for r in csv.DictReader(_fh) if r['job'] == P9][0]
# 주석의 한글이 엔진 로그 칸(NAME 600 바이트)을 넘겨 주석만 뺌. 실행 문은 잡 원문 그대로
R9 = ('run', re.sub(r'\s*/\*.*?\*/', '', _act.replace('\r', ''), flags=re.S))
X9 = 'XIF_MES_WIP_LOT_R_SN'
W9 = "FROM SCM_MST_FACTORY_SN F WHERE F.DIVISION_ID='40' AND F.SHOP_GROUP_ID='A' AND NOT EXISTS (SELECT 1 FROM NERP_CONV_MASTER N WHERE N.CODETYPE='STORAGE_ID' AND N.OLD_VALUE1=F.PLANT_ID)"
B9 = [('backup', X9, "(SUM_DATE='{D}' AND NVL(PROC_FLAG,'N') <> 'Y') OR IF_SEQ LIKE 'ZZVT%'"), ('var', 'SH', 'SELECT MIN(F.PLANT_ID) ' + W9), ('var', 'AR', "SELECT MIN(F.FACTORY_ID) %s AND F.PLANT_ID='{SH}'" % W9),
      ('dml', "UPDATE XIF_MES_WIP_LOT_R_SN SET PROC_FLAG='T' WHERE SUM_DATE='{D}' AND PROC_FLAG='N'", 0)]


def xl(n, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', SUM_DATE='{D}', DB_TYPE='CELL', PRODID='ZZVTITEM', COMPANY_CODE='HQ00', SHOPID='{SH}', AREAID='{AR}', LOTID='ZZVT%03d' % n, SUM_COUNT='=1')
    c.update(o)
    return ins(X9, **c)


T9 = "SELECT LISTAGG(IF_SEQ,',') WITHIN GROUP(ORDER BY IF_SEQ) FROM XIF_MES_WIP_LOT_R_SN WHERE IF_SEQ LIKE 'ZZVT%' AND LOTID_RT='TMP_LOTID_20260722001'"
add(P9, 1, '대조: 당일 HQ00 40 사업부 대기 행의 빈 LOTID_RT 만 임시값으로 채워짐', '1-35', "PROC_FLAG = 'N' AND LOTID_RT IS NULL AND COMPANY_CODE = 'HQ00' AND DB_TYPE IN (CELL, FORM, PACK) AND PRODID NOT LIKE 'APC%' AND DIVISION_ID = '40' AND SUM_DATE = 당일",
    '행1 조건 일치, 행2 LOTID_RT 있음, 행3 PROC_FLAG Y, 행4 법인 ZZZZ, 행5 DB_TYPE ELTR, 행6 APC 품목, 행7 SUM_DATE 전일, 행8 동 ZZ, 행9 법인 C100(변환값 HQ00)', '행1, 행9 만 TMP_LOTID_20260722001',
    B9 + [xl(1), xl(2, LOTID_RT='ZZVTRT'), xl(3, PROC_FLAG='Y'), xl(4, COMPANY_CODE='ZZZZ'), xl(5, DB_TYPE='ELTR'), xl(6, PRODID='APCZZVT'), xl(7, SUM_DATE='{D-1}'), xl(8, AREAID='ZZ'), xl(9, COMPANY_CODE='C100'), R9, ('raised', None), ('eq', '채워진 행', T9, 'ZZVT001,ZZVT009')])
add(P9, 1, '조건에 맞는 행이 없으면 변화 없음(오류 없음)', '1-35', 'XA.LOTID_RT IS NULL', '시험 1행 LOTID_RT 있음', '채워진 행 0, 예외 없음', B9 + [xl(1, LOTID_RT='ZZVTRT'), R9, ('raised', None), ('eq', '채워진 행', T9, '(빈 값)')])

# ---------------------------------------------------------------- 추가: TABLE_COMPRESS 2~4번째 표, RUNJOB 다음 실행 시각 빈 값
NM4 = ('SSP_ANL_SHIP_PLAN_40', 'SSP_ANL_SHIP_PLAN_EE', 'SSP_ANL_SHIP_PLAN_C', 'SSP_ANL_STOCK_EE_C')
B5A = [('backup', t, "PLAN_START_YYYYMMDD < '20110101'") for n in NM4 for t in (n, n + '_COM')] + [('backup', 'SSP_ANL_SHIP_PLAN_P', "PLAN_START_YYYYMMDD < '20110101'")]


def four(d40, dee, dc, dse):
    k = dict(ITEM_ID='ZZVTITEM', PLAN_START_YYYYMMDD='20100101')
    return [p40('20100101', d40),
            ins('SSP_ANL_SHIP_PLAN_EE', COMPANY_ID='ZZZZ', DIVISION_ID=dee, PLANT_ID='ZZZZ', SCM_SITE_ID='ZZZZ-E', MODEL_ID='ZZVT', MEASURE_TYPE='Z', MEASURE='ZZVT', YYYYMMDD='20100101', FROM_DIVISION_ID='EE', FROM_SITE='ZZZZ-E', TO_DIVISION_ID='EE', TO_SITE='ZZVT', BOD_ID='ZZVT', ETD_DATE='20100101', ETA_DATE='20100101', **k),
            ins('SSP_ANL_SHIP_PLAN_C', COMPANY_ID='ZZZZ', DIVISION_ID=dc, FROM_SITE='ZZZZ-A', TO_SITE='ZZVT', MEASURE='ZZVT', YYYYMMDD='20100101', BOD_ID='ZZVT', INCOTERMS='ZZ', TRANSPORT_MODE='ZZ', PROJECT_CODE='ZZVT', FCST_TYPE='ZZ', CONFIRM_ID='ZZVT', **k),
            ins('SSP_ANL_STOCK_EE_C', COMPANY_ID='ZZZZ', DIVISION_ID=dse, TYPE='Z', FROM_SITE='ZZZZ-E', PLANT_ID='ZZZZ', LOT_ID='ZZVT', PALLET_ID='ZZVT', VERSION='-', STORAGE_ID='-', OPERATION_ID='-', EXPIRATION_DATE='20100101', **k),
            ins('SSP_ANL_SHIP_PLAN_P', DIVISION_ID='81', PLAN_START_YYYYMMDD='20001399', FROM_SITE='ZZZZ-P', ITEM_ID='ZZVTITEM', MEASURE='ZZVT', YYYYMMDD='20100101', BOD_ID='ZZVT', SHIPTO_CODE='ZZVT', PROJECT_CODE='ZZVT', FCST_TYPE='ZZ')]


def j5a(a, c):
    r = []
    for n in NM4:
        r += [('eq', n, "SELECT COUNT(*) FROM %s WHERE ITEM_ID='ZZVTITEM' AND PLAN_START_YYYYMMDD='20100101'" % n, a), ('eq', n + '_COM', "SELECT COUNT(*) FROM %s_COM WHERE ITEM_ID='ZZVTITEM' AND PLAN_START_YYYYMMDD='20100101'" % n, c)]
    return r


GD5 = '5번째 표(SHIP_PLAN_P)에 20001399 1행을 넣어 4번째 표까지만 처리하고 멈추게 함'
add(P5, 1, '대조: 4개 표의 91일 지난 대상 사업부 자료는 보관 표로 옮겨짐', '67-109, 127-170, 188-232, 249-292', 'V_DATA_START_YYYYMMDD <= V_PLAN_START_YYYYMMDD', '4개 표에 PLAN_START 20100101, 대상 사업부 1행씩. ' + GD5, '원본 0, 보관 1(4개 표)', B5A + four('40', '81', '81', '81') + [R5] + S5 + j5a('0', '1'))
add(P5, 1, '4개 표의 대상이 아닌 사업부 행은 옮겨지지 않고 남음', '100, 161, 222, 283', 'DIVISION_ID IN (목록)', '4개 표에 PLAN_START 20100101, 사업부 ZZ 1행씩. ' + GD5, '원본 1, 보관 0(4개 표)', B5A + four('ZZ', 'ZZ', 'ZZ', 'ZZ') + [R5] + S5 + j5a('1', '0'))
add(P6, 1, '대조: 다음 실행 시각이 비고 대기(N)이면 실행됨', '67-69', 'NEXTEXECDTTM IS NULL THEN Y', 'NEXTEXECDTTM = NULL, EXECSTAT = N', '실행 로그 S 1건',
    B6 + [('backup', XM, "NVL(PROC_FLAG,'N') <> 'Y'"), ('dml', "UPDATE XIF_SCS_PACK_SHIP_PLAN_MOD_R SET PROC_FLAG='T' WHERE PROC_FLAG IN ('N','P')", 0), job(SPNAME='PR_SSP_XIF_SCS_PACK_SHIP_PLAN_MOD_R', NEXTEXECDTTM=None), R6, ('raised', None), ('eq', '실행 로그', LG6, 'S ')])
