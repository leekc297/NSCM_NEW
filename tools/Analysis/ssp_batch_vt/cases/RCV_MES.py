# -*- coding: utf-8 -*-
"""MES 재공 수신 3종. 시험 법인 = ZZZZ(코드값과 IF_STOCK_CHECK 행을 새로 넣음), 시험 행 IF_SEQ = ZZVT001. 다른 법인은 당일 완료 표시 Y, 당일 대기 행은 PROC_FLAG 'T'"""
G = 'RCV_MES'
CASES = []
_n = [0]


def add(sp, kind, title, line, cond, force, expect, steps, **kw):
    _n[0] += 1
    CASES.append(dict(id='%s-%02d' % (G, _n[0]), sp=sp, kind=kind, title=title, line=line, cond=cond, force=force, expect=expect, steps=steps, **kw))


def ins(tab, **c):
    c = {k: v for k, v in c.items() if v is not None}
    v = [str(x)[1:] if str(x).startswith('=') else "'" + str(x) + "'" for x in c.values()]
    return ('dml', 'INSERT INTO %s (%s) VALUES (%s)' % (tab, ','.join(c), ','.join(v)))


def lk(t, s1, s2, s3, s4, s5, valid='Y', **a):
    return ins('SCM_ADM_LOOKUP_MASTER_DETAIL', LOOKUP_TYPE=t, SEGMENT1=s1, SEGMENT2=s2, SEGMENT3=s3, SEGMENT4=s4, SEGMENT5=s5, VALID_YN=valid, CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE', CREATED_BY='ZZVT', **a)


def norm(sp):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'TXN', 1, 1), ('log', sp, 'END', 1, 1), ('log', sp, 'ERROR', 0, 0)]


def err(sp, like):
    return [('raised', None), ('log', sp, 'ERROR', 1, 1, like), ('log', sp, 'END', 0, 0), ('log', sp, 'TXN', 0, 0)]


X = 'XIF_MES_WIP_LOT_R_SN'
XB = 'XIF_MES_WIP_BOXLOT_R_SN'
OLD3 = "YYYYMMDD < TO_CHAR(ADD_MONTHS(TO_DATE('{D}','YYYYMMDD'),-3),'YYYYMMDD')"
XBK = ('backup', X, "IF_RCV_DATE < TO_DATE('{D-29}','YYYYMMDD') OR (SUM_DATE='{D}' AND NVL(PROC_FLAG,'N') <> 'Y') OR IF_SEQ LIKE 'ZZVT%'")
XBBK = ('backup', XB, "IF_RCV_DATE < TO_DATE('{D-29}','YYYYMMDD') OR IF_SEQ LIKE 'ZZVT%'")
LKBK = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE IN ('IF_STOCK_CHECK','MES_POUCH_OPERATION','POUCH_WH_IN_DAY','MES_STOCK_EXCEPT_OPERATION')")
CDBK = ('backup', 'SCM_CODE_LOOKUP_VALUE', "LOOKUP_TYPE_CODE='PR_SSP_XIF_MES_WIP_LOT_40_R'")
ISOX = ('dml', "UPDATE XIF_MES_WIP_LOT_R_SN SET PROC_FLAG='T' WHERE SUM_DATE='{D}' AND PROC_FLAG='N'", 0)
FL = "SELECT LISTAGG(NVL(PROC_FLAG,'-'),'') WITHIN GROUP(ORDER BY IF_SEQ) FROM XIF_MES_WIP_LOT_R_SN WHERE IF_SEQ LIKE 'ZZVT%'"


def isol(w):
    """시험 법인 밖 법인은 당일 완료로 둠"""
    return ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT5='{D}', ATTRIBUTE1='Y' WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND %s AND SEGMENT4<>'ZZZZ' AND NOT (SEGMENT5='{D}' AND ATTRIBUTE1='Y')" % w, 0)


def x(n, cnt, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', SUM_DATE='{D}', DB_TYPE='CELL', PRODID='{IT}', MODLID='ZZVTM', COMPANY_CODE='ZZZZ', SHOPID='{SH}', AREAID='{AR}', PROCID='ZZVTP', LOTTYPE='P',
             LOTID='ZZVT%03d' % n, BOXID='ZZVTB%d' % n, LOTID_RT='ZZVT%03d' % n, WIPQTY='=10', WIPQTY2='=10', PROD_HOLD_FLAG='N', QLTY_HOLD_FLAG='N', SUM_COUNT=('=%s' % cnt) if cnt is not None else None)
    c.update(o)
    return ins(X, **c)


def fac(div, op):
    w = "FROM SCM_MST_FACTORY_SN F, SCM_MST_SITE S WHERE F.DIVISION_ID='%s' AND F.SHOP_GROUP_ID='%s' AND S.PLANT_ID=F.PLANT_ID AND S.DIVISION_ID=F.DIVISION_ID AND S.SITE_TYPE='PLANT' AND S.OPERATION_GROUP='%s' AND S.VALID_YN='Y' AND NOT EXISTS (SELECT 1 FROM NERP_CONV_MASTER N WHERE N.CODETYPE='PLANT_ID' AND N.OLD_VALUE1=F.PLANT_ID)" % (div, op, op)
    return [('var', 'SH', 'SELECT MIN(F.PLANT_ID) ' + w), ('var', 'AR', "SELECT MIN(F.FACTORY_ID) %s AND F.PLANT_ID='{SH}'" % w)]


def item(name, div, cond):
    return ('var', name, "SELECT MIN(FI.ITEM_ID) FROM SCP_MST_FINAL_ITEM FI WHERE FI.DIVISION_ID='%s' AND FI.ITEM_ID NOT LIKE 'APC%%'%s" % (div, cond))


def ctype(op):
    return " AND EXISTS (SELECT 1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL D WHERE D.LOOKUP_TYPE='CELL_TYPE_CODE' AND D.VALID_YN='Y' AND D.SEGMENT1=FI.CELL_TYPE_GROUP_CODE AND D.SEGMENT3%s'P')" % op


# ---------------------------------------------------------------- PR_SSP_XIF_MES_WIP_LOT_40_R
S4 = 'PR_SSP_XIF_MES_WIP_LOT_40_R'
R4 = ('run', 'BEGIN PR_SSP_XIF_MES_WIP_LOT_40_R; END;')
B4 = [XBK, ('backup', 'SSP_DNM_GMES_STOCK_40', OLD3 + " OR LOT_ID LIKE 'ZZVT%' OR (YYYYMMDD='{D}' AND ATTRIBUTE5 LIKE 'ZZVTM%')"), LKBK, CDBK] + fac('40', 'A') + [item('IT', '40', ctype('<>'))]
CODE = ins('SCM_CODE_LOOKUP_VALUE', LOOKUP_TYPE_CODE=S4, SEGMENT1='ESOC_ESNJ', SEGMENT2='ZZZZ', SEGMENT3='/', SEGMENT4='/', SEGMENT5='/', SORT_ORDER='=0', ACTIVE_FLAG='Y')
I4 = [ISOX, isol("SEGMENT1='PLAN_40' AND SEGMENT2 IN ('MES_W','MES_F') AND SEGMENT3='40'"), CODE]


def lk4(seg5='20000101', a1='Y'):
    return [lk('IF_STOCK_CHECK', 'PLAN_40', w, '40', 'ZZZZ', seg5, ATTRIBUTE1=a1) for w in ('MES_W', 'MES_F')]


def j4(t, f, k):
    return [('eq', '적재 LOT 수', "SELECT COUNT(DISTINCT LOT_ID) FROM SSP_DNM_GMES_STOCK_40 WHERE LOT_ID LIKE 'ZZVT%'", t), ('eq', 'PROC_FLAG', FL, f),
            ('eq', '완료 표시', "SELECT LISTAGG(SEGMENT2||' '||SEGMENT5||ATTRIBUTE1,',') WITHIN GROUP(ORDER BY SEGMENT2) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_40' AND SEGMENT4='ZZZZ'", k)]


K0 = 'MES_F 20000101Y,MES_W 20000101Y'
K1 = 'MES_F {D}Y,MES_W {D}Y'
add(S4, 1, '대조: 건수 일치, 당일 미처리이면 적재됨', '110-191, 601, 894-914', 'REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0', '시험 법인 ZZZZ 원통 품목 2행, SUM_COUNT = 2', '2 LOT 적재, PROC_FLAG YY, MES_W, MES_F 완료 표시 당일 Y', B4 + I4 + lk4() + [x(1, 2), x(2, 2), R4] + norm(S4) + j4('2', 'YY', K1))
add(S4, 1, '받은 건수와 보낸 건수가 다르면 건너뜀', '118-120, 191', 'RCV_CNT <> SND_CNT THEN 1', '2행에 SUM_COUNT = 3', '적재 0, PROC_FLAG NN, 완료 표시 그대로. 30일 지난 인터페이스 행, 3개월 지난 재고 행은 삭제됨(921-928)', B4 + I4 + lk4() + [x(1, 3), x(2, 3), R4] + norm(S4) + j4('0', 'NN', K0))
add(S4, 1, '보낸 건수(SUM_COUNT)가 비면 건너뜀', '119, 191', 'SND_CNT IS NULL THEN 1', '1행 SUM_COUNT = NULL', '적재 0, PROC_FLAG N', B4 + I4 + lk4() + [x(1, None), R4] + norm(S4) + j4('0', 'N', K0))
add(S4, 1, '한 IF_ID 에 보낸 건수가 2가지면 건너뜀', '165-168, 191', 'GROUP BY COMPANY_CODE, IF_ID, SUM_COUNT', '같은 IF_ID 2행 SUM_COUNT = 2 와 1', '적재 0, PROC_FLAG NN', B4 + I4 + lk4() + [x(1, 2), x(2, 1), R4] + norm(S4) + j4('0', 'NN', K0))
add(S4, 1, '당일 처리한 법인은 건너뜀', '153-162', "A.COMPANY_CODE NOT IN (SEGMENT5 = 당일 AND ATTRIBUTE1 = 'Y')", 'ZZZZ MES_W, MES_F 행을 당일 Y 로 넣음', '적재 0, PROC_FLAG NN', B4 + I4 + lk4('{D}') + [x(1, 2), x(2, 2), R4] + norm(S4) + j4('0', 'NN', K1))
add(S4, 1, '집계일(SUM_DATE)이 당일이 아니면 대상 0건', '147', 'A.SUM_DATE = V_SUM_DATE', '시험 2행 SUM_DATE = 전일', '적재 0, PROC_FLAG NN', B4 + I4 + lk4() + [x(1, 2, SUM_DATE='{D-1}'), x(2, 2, SUM_DATE='{D-1}'), R4] + norm(S4) + j4('0', 'NN', K0))
add(S4, 1, '대상 법인 코드값(ESOC_ESNJ)에 없으면 대상 0건', '164', "FN_LIST_LOOKUP_VALUE('PR_SSP_XIF_MES_WIP_LOT_40_R','ESOC_ESNJ')", 'ZZZZ 코드값 ACTIVE_FLAG = N', '적재 0, PROC_FLAG NN', B4 + I4 + [('dml', "UPDATE SCM_CODE_LOOKUP_VALUE SET ACTIVE_FLAG='N' WHERE LOOKUP_TYPE_CODE='PR_SSP_XIF_MES_WIP_LOT_40_R' AND SEGMENT1='ESOC_ESNJ' AND SEGMENT2='ZZZZ'")] + lk4() + [x(1, 2), x(2, 2), R4] + norm(S4) + j4('0', 'NN', K0))
add(S4, 1, '공장 기준 정보에 없는 동, 대상이 아닌 DB_TYPE 이면 대상 0건', '145-148', 'B.FACTORY_ID = A.AREAID / A.DB_TYPE IN (CELL, FORM, PACK)', '행1 AREAID = ZZ, 행2 DB_TYPE = ELTR', '적재 0, PROC_FLAG NN', B4 + I4 + lk4() + [x(1, 1, AREAID='ZZ'), x(2, 1, DB_TYPE='ELTR', IF_ID='ZZVT_I2'), R4] + norm(S4) + j4('0', 'NN', K0))
add(S4, 2, 'LOTID_RT 가 비면 ORA-01400', '617, 812, 950-965', 'SSP_DNM_GMES_STOCK_40.LOT_ID NOT NULL', 'LOTID_RT = NULL 1행', 'ERROR 로그, END 없음, ROLLBACK(적재 0, PROC_FLAG N)', B4 + I4 + lk4() + [x(1, 1, LOTID_RT=None), R4] + err(S4, '%ORA-01400%LOT_ID%') + j4('0', 'N', K0))
add(S4, 2, '같은 품목, LOT 에 MODLID 가 2개면 ORA-00001', '668, 807-812, 950-965', 'GROUP BY X.MODLID / ON 에 MODLID 없음', '같은 LOTID_RT 2행에 MODLID 만 다름', 'ERROR 로그, END 없음, ROLLBACK', B4 + I4 + lk4() + [x(1, 2), x(2, 2, LOTID_RT='ZZVT001', MODLID='ZZVTM2'), R4] + err(S4, '%ORA-00001%') + j4('0', 'NN', K0))
add(S4, 4, '품목, 공정, 건수 조건에 걸리는 행 미적재와 공통 코드 자동 추가', '343-362, 495-505, 588-592, 642-659, 722-736', "PRODID NOT LIKE 'APC%' / PROC_FLAG = 'N' / SUM_COUNT <> 0 / PROCID NOT IN MES_STOCK_EXCEPT_OPERATION / MES_POUCH_OPERATION VALID_YN = 'Y' / FINAL_ITEM 조인",
    '행1 정상, 행2 APC 품목, 행3 PROC_FLAG NULL, 행4 SUM_COUNT 0, 행5 제외 공정, 행6 FINAL_ITEM 없는 품목, 행7 파우치(공정 VALID_YN N), 행8 파우치(공정 코드 없음)', '행1, 행8 만 적재. PROC_FLAG YN-YYYYY. 행8 공정이 System Auto Create 로 추가됨',
    B4 + [item('IP', '40', " AND FI.CELL_TYPE_GROUP_CODE='P'"), ('var', 'OP', "SELECT MIN(O.OPERATION_ID) FROM SCM_MST_OPERATION_SN O WHERE O.OPERATION_NAME IS NOT NULL AND NOT EXISTS (SELECT 1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL B WHERE B.LOOKUP_TYPE='MES_POUCH_OPERATION' AND B.SEGMENT2=O.OPERATION_ID) AND NOT EXISTS (SELECT 1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL B WHERE B.LOOKUP_TYPE='MES_STOCK_EXCEPT_OPERATION' AND B.SEGMENT1=O.OPERATION_ID) AND (SELECT COUNT(DISTINCT P.OPERATION_NAME) FROM SCM_MST_OPERATION_SN P WHERE P.OPERATION_ID=O.OPERATION_ID)=1")] + I4 + lk4() +
    [lk('MES_STOCK_EXCEPT_OPERATION', 'ZZVTX', '-', '-', '-', '-'), lk('MES_POUCH_OPERATION', 'P', 'ZZVTN', '-', '-', '-', valid='N'),
     x(1, 1, IF_ID='ZZ1'), x(2, 1, IF_ID='ZZ2', PRODID='APCZZVT'), x(3, 1, IF_ID='ZZ3', PROC_FLAG=None), x(4, 0, IF_ID='ZZ4'), x(5, 1, IF_ID='ZZ5', PROCID='ZZVTX'), x(6, 1, IF_ID='ZZ6', PRODID='ZZVTITEM'),
     x(7, 1, IF_ID='ZZ7', PRODID='{IP}', PROCID='ZZVTN'), x(8, 1, IF_ID='ZZ8', PRODID='{IP}', PROCID='{OP}'), R4] + norm(S4) + j4('2', 'YN-YYYYY', K1) +
    [('eq', '적재 LOT', "SELECT LISTAGG(DISTINCT LOT_ID,',') WITHIN GROUP(ORDER BY LOT_ID) FROM SSP_DNM_GMES_STOCK_40 WHERE LOT_ID LIKE 'ZZVT%'", 'ZZVT001,ZZVT008'), ('eq', '자동 추가 공정', "SELECT COUNT(*) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='MES_POUCH_OPERATION' AND SEGMENT2='{OP}' AND DESCRIPTION='System Auto Create'", '1')])

# ---------------------------------------------------------------- PR_SSP_XIF_MES_WIP_LOT_8X_R
S8 = 'PR_SSP_XIF_MES_WIP_LOT_8X_R'
R8 = ('run', 'BEGIN PR_SSP_XIF_MES_WIP_LOT_8X_R; END;')
B8 = [XBK, XBBK, ('backup', 'SSP_DNM_GMES_STOCK_81_82', OLD3 + " OR (YYYYMMDD='{D}' AND (LOTID LIKE 'ZZVT%' OR BOXID LIKE 'ZZVT%' OR ATTRIBUTE5 LIKE 'ZZVTM%'))"), LKBK] + fac('81', 'P') + [item('IT', '81', '')]
I8 = [ISOX, isol("SEGMENT1='PLAN_AUTO' AND SEGMENT2='MES_W' AND SEGMENT3='81_82'")]
Z8 = '20000101Y'
PUR8 = '30일 지난 인터페이스 행, 3개월 지난 재고 행은 삭제됨(708-717)'


def lk8(seg5='20000101', tok=None):
    return lk('IF_STOCK_CHECK', 'PLAN_AUTO', 'MES_W', '81_82', 'ZZZZ', seg5, ATTRIBUTE1='Y', ATTRIBUTE2=tok)


def j8(t, f, k):
    return [('eq', '적재 LOT 수', "SELECT COUNT(DISTINCT LOTID) FROM SSP_DNM_GMES_STOCK_81_82 WHERE YYYYMMDD='{D}' AND LOTID LIKE 'ZZVT%'", t), ('eq', 'PROC_FLAG', FL, f),
            ('eq', '완료 표시', "SELECT SEGMENT5||ATTRIBUTE1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_AUTO' AND SEGMENT2='MES_W' AND SEGMENT4='ZZZZ'", k)]


def z8(**o):
    """0건 통지 행: 법인 없음, SUM_COUNT 0"""
    return x(1, 0, **dict(dict(IF_ID='ZZVA_OSCM_SCM_WIP_LOT', COMPANY_CODE=None, SHOPID=None, AREAID=None, PRODID=None, LOTID=None, LOTID_RT=None), **o))


add(S8, 1, '대조: 건수 일치, 당일 미처리이면 적재되고 완료 표시', '135-249, 354, 668, 686-700', 'REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0', '시험 법인 ZZZZ 팩 2행, SUM_COUNT = 2, ATTRIBUTE2 없음', '2 LOT 적재, PROC_FLAG YY, 완료 표시 당일 Y', B8 + I8 + [lk8(), x(1, 2), x(2, 2), R8] + norm(S8) + j8('2', 'YY', '{D}Y'))
add(S8, 1, '받은 건수와 보낸 건수가 다르면 건너뜀', '143-145, 249', 'RCV_CNT <> SND_CNT THEN 1', '2행에 SUM_COUNT = 3', '적재 0, PROC_FLAG NN, 완료 표시 그대로. ' + PUR8, B8 + I8 + [lk8(), x(1, 3), x(2, 3), R8] + norm(S8) + j8('0', 'NN', Z8))
add(S8, 1, '보낸 건수(SUM_COUNT)가 비면 건너뜀', '144, 249', 'SND_CNT IS NULL THEN 1', '1행 SUM_COUNT = NULL', '적재 0, PROC_FLAG N', B8 + I8 + [lk8(), x(1, None), R8] + norm(S8) + j8('0', 'N', Z8))
add(S8, 1, '당일 처리한 법인은 건너뜀', '177-186', "A.COMPANY_CODE NOT IN (SEGMENT5 = 당일 AND ATTRIBUTE1 = 'Y')", 'ZZZZ 행을 당일 Y 로 넣음', '적재 0, PROC_FLAG NN', B8 + I8 + [lk8('{D}'), x(1, 2), x(2, 2), R8] + norm(S8) + j8('0', 'NN', '{D}Y'))
add(S8, 1, '집계일이 당일이 아니거나 공장 기준 정보에 없으면 대상 0건', '170-172', 'A.SUM_DATE = V_SUM_DATE / B.FACTORY_ID = A.AREAID', '행1 SUM_DATE = 전일, 행2 AREAID = ZZ', '적재 0, PROC_FLAG NN', B8 + I8 + [lk8(), x(1, 1, SUM_DATE='{D-1}'), x(2, 1, AREAID='ZZ'), R8] + norm(S8) + j8('0', 'NN', Z8))
add(S8, 1, '대조: 0건 통지만 오면 적재 없이 완료 표시', '192-226, 686', "A.SUM_COUNT = 0 AND A.COMPANY_CODE IS NULL AND A.PROC_FLAG = 'N'", 'IF_ID = ZZVA_OSCM_SCM_WIP_LOT, SUM_COUNT 0 1행. ATTRIBUTE2 = ZZVA', '적재 0, PROC_FLAG N 유지, 완료 표시 당일 Y', B8 + I8 + [lk8(tok='ZZVA'), z8(), R8] + norm(S8) + j8('0', 'N', '{D}Y'))
add(S8, 1, '0건 통지 행이 처리 완료(PROC_FLAG Y)이면 완료 표시 안 함', '222', "A.PROC_FLAG = 'N'", '0건 통지 행 PROC_FLAG = Y', '적재 0, 완료 표시 그대로', B8 + I8 + [lk8(tok='ZZVA'), z8(PROC_FLAG='Y'), R8] + norm(S8) + j8('0', 'Y', Z8))
add(S8, 1, '받을 MES 묶음이 다 오지 않으면 적재만 하고 완료 표시 안 함', '686', "FN_GET_SSP_IF_GMES_STOCK_CHECK('8X',...) = 'Y'", 'ATTRIBUTE2 = ZZVT,ZZVB(ZZVB 로 시작하는 IF_ID 없음)', '2 LOT 적재, PROC_FLAG YY, 완료 표시 그대로', B8 + I8 + [lk8(tok='ZZVT,ZZVB'), x(1, 2), x(2, 2), R8] + norm(S8) + j8('2', 'YY', Z8))
add(S8, 4, 'LOTID 가 비어도 오류 없이 / 로 적재됨', '461, 612-661', 'SSP_DNM_GMES_STOCK_81_82.LOTID DEFAULT ON NULL /', '행1 정상, 행2 LOTID = NULL', '2행 적재(행2 LOTID = /), PROC_FLAG YY, 완료 표시 당일 Y', B8 + I8 + [lk8(), x(1, 2), x(2, 2, LOTID=None), R8] + norm(S8) + j8('1', 'YY', '{D}Y') + [('eq', '행2 LOTID', "SELECT MAX(LOTID) FROM SSP_DNM_GMES_STOCK_81_82 WHERE YYYYMMDD='{D}' AND BOXID='ZZVTB2'", '/')])
add(S8, 2, 'MODLID 만 다른 같은 LOT 2행이면 ORA-00001', '508-518, 740-754', 'GROUP BY X.MODLID / ON 에 MODLID 없음', '같은 BOXID, LOTID 2행에 MODLID 만 다름', 'ERROR 로그, END 없음, ROLLBACK', B8 + I8 + [lk8(), x(1, 2), x(2, 2, LOTID='ZZVT001', BOXID='ZZVTB1', MODLID='ZZVTM2'), R8] + err(S8, '%ORA-00001%') + j8('0', 'NN', Z8))
add(S8, 4, '품목, 건수, BOX LOT 조건에 걸리는 행 미적재', '332-338, 416-423, 499', "PROC_FLAG = 'N' / PRODID NOT LIKE 'APC%' / X.IF_SEQ = Y.MASTER_IF_SEQ / SUM_COUNT <> 0 / FINAL_ITEM 조인",
    '행1 정상, 행2 APC 품목, 행3 PROC_FLAG NULL, 행4 SUM_COUNT 0, 행5 FINAL_ITEM 없는 품목, 행6 조립 동(BOXLOT 행 없음)', '행1 만 적재. PROC_FLAG YN-YYY', B8 + [('var', 'SA', "SELECT MIN(F.PLANT_ID) FROM SCM_MST_FACTORY_SN F, SCM_MST_SITE S WHERE F.DIVISION_ID='81' AND F.SHOP_GROUP_ID='A' AND S.PLANT_ID=F.PLANT_ID AND S.SITE_TYPE='PLANT' AND S.OPERATION_GROUP='A'"), ('var', 'AA', "SELECT MIN(F.FACTORY_ID) FROM SCM_MST_FACTORY_SN F WHERE F.DIVISION_ID='81' AND F.SHOP_GROUP_ID='A' AND F.PLANT_ID='{SA}'")] + I8 +
    [lk8(), x(1, 1, IF_ID='ZZ1'), x(2, 1, IF_ID='ZZ2', PRODID='APCZZVT'), x(3, 1, IF_ID='ZZ3', PROC_FLAG=None), x(4, 0, IF_ID='ZZ4'), x(5, 1, IF_ID='ZZ5', PRODID='ZZVTITEM'), x(6, 1, IF_ID='ZZ6', SHOPID='{SA}', AREAID='{AA}'), R8] + norm(S8) + j8('1', 'YN-YYY', '{D}Y'))

# ---------------------------------------------------------------- PR_SSP_XIF_MES_WIP_LOT_EE_R
SE = 'PR_SSP_XIF_MES_WIP_LOT_EE_R'
RE_ = ('run', 'BEGIN PR_SSP_XIF_MES_WIP_LOT_EE_R; END;')
BE = [XBK, ('backup', 'SSP_DNM_GMES_STOCK_EE', OLD3 + " OR (YYYYMMDD='{D}' AND (LOT_ID LIKE 'ZZVT%' OR ITEM_ID='APCZZVT' OR MODEL_ID LIKE 'ZZVTM%'))"), LKBK, ('backup', 'NERP_CONV_MASTER', "CODETYPE='COMPANY_ID' AND OLD_VALUE1='ZZZY'"), ('var', 'SH', "SELECT MIN(S.PLANT_ID) FROM SCM_MST_SITE S WHERE S.SITE_TYPE='PLANT' AND S.OPERATION_GROUP='E' AND S.VALID_YN='Y' AND NOT EXISTS (SELECT 1 FROM NERP_CONV_MASTER N WHERE N.CODETYPE='PLANT_ID' AND N.OLD_VALUE1=S.PLANT_ID)")]
IE_ = [ISOX, isol("SEGMENT1='PLAN_EE' AND SEGMENT2='MES' AND SEGMENT3='EE'")]
NO = dict(inhouse='N', why='사내 SSP_DNM_GMES_STOCK_EE 3개월 지난 행 8,488,647건(2026-11-30 조회)을 배치가 지움. 백업 한도 1,000,000건 초과')


def lke(seg5='20000101', tok=None):
    return lk('IF_STOCK_CHECK', 'PLAN_EE', 'MES', 'EE', 'ZZZZ', seg5, ATTRIBUTE1='Y', ATTRIBUTE2=tok)


def xe(n, cnt, **o):
    return x(n, cnt, **dict(dict(DB_TYPE='ELTR', PRODID='APCZZVT', AREAID='ZZ'), **o))


def je(t, f, k):
    return [('eq', '적재 LOT 수', "SELECT COUNT(DISTINCT LOT_ID) FROM SSP_DNM_GMES_STOCK_EE WHERE YYYYMMDD='{D}' AND LOT_ID LIKE 'ZZVT%'", t), ('eq', 'PROC_FLAG', FL, f),
            ('eq', '완료 표시', "SELECT SEGMENT5||ATTRIBUTE1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_EE' AND SEGMENT2='MES' AND SEGMENT4='ZZZZ'", k)]


NERP = ins('NERP_CONV_MASTER', CODETYPE='COMPANY_ID', OLD_VALUE1='ZZZY', OLD_VALUE2='/', OLD_VALUE3='/', OLD_VALUE4='/', NEW_VALUE1='ZZZZ', NEW_VALUE2='/', NEW_VALUE3='/', NEW_VALUE4='/', ELEMENT1='/', ELEMENT2='/', ELEMENT3='/', ELEMENT4='/', ATTRIBUTE5='1ST')
PE = [('eq', '3개월 지난 행', "SELECT COUNT(*) FROM SSP_DNM_GMES_STOCK_EE WHERE " + OLD3, '0')]
add(SE, 1, '대조: 건수 일치, 당일 미처리이면 적재되고 완료 표시', '122-208, 375, 592, 600-613', 'REC_STOCK.STOCK_CNT = 0 AND V_COUNT = 0', '시험 법인 ZZZZ 전극 2행, SUM_COUNT = 2, ATTRIBUTE2 없음', '2 LOT 적재, PROC_FLAG YY, 완료 표시 당일 Y', BE + IE_ + [lke(), xe(1, 2), xe(2, 2), RE_] + norm(SE) + je('2', 'YY', '{D}Y'), **NO)
add(SE, 1, '받은 건수와 보낸 건수가 다르면 건너뜀', '130-132, 208', 'RCV_CNT <> SND_CNT THEN 1', '2행에 SUM_COUNT = 3', '적재 0, PROC_FLAG NN, 완료 표시 그대로. 3개월 지난 재고 행은 삭제됨(626)', BE + IE_ + [lke(), xe(1, 3), xe(2, 3), RE_] + norm(SE) + je('0', 'NN', Z8) + PE, **NO)
add(SE, 1, '보낸 건수(SUM_COUNT)가 비면 건너뜀', '131, 208', 'SND_CNT IS NULL THEN 1', '1행 SUM_COUNT = NULL', '적재 0, PROC_FLAG N', BE + IE_ + [lke(), xe(1, None), RE_] + norm(SE) + je('0', 'N', Z8), **NO)
add(SE, 1, '당일 처리한 법인은 건너뜀', '148-157', "COMPANY_CODE NOT IN (SEGMENT5 = 당일 AND ATTRIBUTE1 = 'Y')", 'ZZZZ 행을 당일 Y 로 넣음', '적재 0, PROC_FLAG NN', BE + IE_ + [lke('{D}'), xe(1, 2), xe(2, 2), RE_] + norm(SE) + je('0', 'NN', '{D}Y'), **NO)
add(SE, 1, '변환 법인 코드가 당일 완료이면 안쪽 확인에서 건너뜀', '148, 196-208', 'A.SEGMENT4 = REC_STOCK.COMPANY_ID, V_COUNT = 0', 'NERP_CONV_MASTER ZZZY → ZZZZ, 원천 COMPANY_CODE = ZZZY, ZZZZ 는 당일 Y', '적재 0, PROC_FLAG N', BE + IE_ + [NERP, lke('{D}'), xe(1, 1, COMPANY_CODE='ZZZY'), RE_] + norm(SE) + je('0', 'N', '{D}Y'), **NO)
add(SE, 1, '집계일이 당일이 아니거나 DB_TYPE 이 대상이 아니면 대상 0건', '146-147', 'SUM_DATE = V_SUM_DATE AND DB_TYPE IN (ELTR, CELL)', '행1 SUM_DATE = 전일, 행2 DB_TYPE = PACK', '적재 0, PROC_FLAG NN', BE + IE_ + [lke(), xe(1, 1, SUM_DATE='{D-1}'), xe(2, 1, DB_TYPE='PACK'), RE_] + norm(SE) + je('0', 'NN', Z8), **NO)
add(SE, 1, '0건 통지 행이 처리 완료(PROC_FLAG Y)이면 완료 표시 안 함', '163-187', "A.PROC_FLAG = 'N' AND A.SUM_COUNT = 0 AND A.COMPANY_CODE IS NULL", '0건 통지 행 PROC_FLAG = Y, ATTRIBUTE2 = ZZVA', '적재 0, 완료 표시 그대로', BE + IE_ + [lke(tok='ZZVA'), z8(DB_TYPE='ELTR', PROC_FLAG='Y'), RE_] + norm(SE) + je('0', 'Y', Z8), **NO)
add(SE, 1, '대조: 0건 통지만 오면 적재 없이 완료 표시', '163-187, 600', "A.PROC_FLAG = 'N' AND A.SUM_COUNT = 0 AND A.COMPANY_CODE IS NULL", '0건 통지 행 PROC_FLAG = N, ATTRIBUTE2 = ZZVA', '적재 0, 완료 표시 당일 Y', BE + IE_ + [lke(tok='ZZVA'), z8(DB_TYPE='ELTR'), RE_] + norm(SE) + je('0', 'N', '{D}Y'), **NO)
add(SE, 1, '받을 MES 묶음이 다 오지 않으면 적재만 하고 완료 표시 안 함', '600', "FN_GET_SSP_IF_GMES_STOCK_CHECK('EE',...) = 'Y'", 'ATTRIBUTE2 = ZZVT,ZZVB', '2 LOT 적재, PROC_FLAG YY, 완료 표시 그대로', BE + IE_ + [lke(tok='ZZVT,ZZVB'), xe(1, 2), xe(2, 2), RE_] + norm(SE) + je('2', 'YY', Z8), **NO)
for c in ('MODLID', 'LOTID'):
    add(SE, 2, c + ' 가 비면 ORA-01400', '387, 385, 649-663', 'SSP_DNM_GMES_STOCK_EE.%s NOT NULL' % ('MODEL_ID' if c == 'MODLID' else 'LOT_ID'), '행1 정상, 행2 %s = NULL' % c, 'ERROR 로그, END 없음, 행1 도 ROLLBACK', BE + IE_ + [lke(), xe(1, 2), xe(2, 2, **{c: None}), RE_] + err(SE, '%ORA-01400%') + je('0', 'NN', Z8), **NO)
add(SE, 4, '품목, 건수, 플랜트 조건, 변환 법인 코드 행 미적재', '368-372, 428-432', "PRODID LIKE 'APC%' / PROC_FLAG = 'N' / SUM_COUNT <> 0 / S.PLANT_ID = X.SHOPID / COMPANY_CODE = REC_STOCK.COMPANY_ID(원 코드와 변환 코드 비교)",
    '행1 정상, 행2 품목 ZZVTITEM, 행3 PROC_FLAG NULL, 행4 SUM_COUNT 0, 행5 SHOPID = ZZZX, 행6 COMPANY_CODE = ZZZY(변환값 ZZZZ)', '행1 만 적재. PROC_FLAG YN-YYN. 행6 은 적재되지 않은 채 법인 완료 표시가 Y', BE + IE_ +
    [NERP, lke(), xe(1, 1, IF_ID='ZZ1'), xe(2, 1, IF_ID='ZZ2', PRODID='ZZVTITEM'), xe(3, 1, IF_ID='ZZ3', PROC_FLAG=None), xe(4, 0, IF_ID='ZZ4'), xe(5, 1, IF_ID='ZZ5', SHOPID='ZZZX'), xe(6, 1, IF_ID='ZZ6', COMPANY_CODE='ZZZY'), RE_] + norm(SE) + je('1', 'YN-YYN', '{D}Y'))
