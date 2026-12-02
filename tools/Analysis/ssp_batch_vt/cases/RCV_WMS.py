# -*- coding: utf-8 -*-
"""OWMS, IWMS, FP 수신. 시험 법인, 시험 플랜트 = ZZZZ, 시험 행 IF_SEQ = ZZVT + YYMMDD. 다른 대기 행은 PROC_FLAG 'T' 로 막음"""
G = 'RCV_WMS'
CASES = []
_n = [0]


def add(sp, kind, title, line, cond, force, expect, steps, **kw):
    _n[0] += 1
    CASES.append(dict(id='%s-%02d' % (G, _n[0]), sp=sp, kind=kind, title=title, line=line, cond=cond, force=force, expect=expect, steps=steps, **kw))


def ins(tab, **c):
    """값 앞에 = 이 있으면 식 그대로, 없으면 문자, None 이면 열을 뺌"""
    c = {k: v for k, v in c.items() if v is not None}
    v = [str(x)[1:] if str(x).startswith('=') else "'" + str(x) + "'" for x in c.values()]
    return ('dml', 'INSERT INTO %s (%s) VALUES (%s)' % (tab, ','.join(c), ','.join(v)))


def lk(t, s1, s2, s3, s4, s5, **a):
    return ins('SCM_ADM_LOOKUP_MASTER_DETAIL', LOOKUP_TYPE=t, SEGMENT1=s1, SEGMENT2=s2, SEGMENT3=s3, SEGMENT4=s4, SEGMENT5=s5, VALID_YN='Y', CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE', CREATED_BY='ZZVT', **a)


def site(sid, plant, op, div='81', valid='Y', osp='N', attr9=None):
    return ins('SCM_MST_SITE', DIVISION_ID=div, SCM_SITE_ID=sid, PLANT_ID=plant, OPERATION_GROUP=op, SITE_DESCRIPTION='ZZVT', SITE_TYPE='PLANT', VMI_YN='N', VALID_YN=valid, OSP_YN=osp, COMPANY_ID='ZZZZ', SITE_ID='ZZZZ', CREATED_BY='ZZVT', CREATION_DATE='=SYSDATE', LAST_UPDATED_BY='ZZVT', LAST_UPDATE_DATE='=SYSDATE', ATTRIBUTE9=attr9)


SITEBK = ('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE '%ZZZ%' AND CREATED_BY = 'ZZVT'")
LKBK = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE IN ('IF_STOCK_CHECK','ELECTRODE_OWMS_PLANT_MAPPING')")


def iso(tab):
    return ('dml', "UPDATE %s SET PROC_FLAG='T' WHERE NVL(PROC_FLAG,'N') IN ('N','P')" % tab, 0)


def xbk(tab, day):
    """지우는 범위 + 대기 행 + 시험 행"""
    return ('backup', tab, "IF_RCV_DATE < TO_DATE('{D-%d}','YYYYMMDD') OR NVL(PROC_FLAG,'N') <> 'Y' OR IF_SEQ LIKE 'ZZVT%%'" % day)


def fl(x):
    return "SELECT LISTAGG(PROC_FLAG,'') WITHIN GROUP(ORDER BY IF_SEQ) FROM %s WHERE IF_SEQ LIKE 'ZZVT%%'" % x


def norm(sp):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'TXN', 1, 1), ('log', sp, 'END', 1, 1), ('log', sp, 'ERROR', 0, 0)]


def err(sp, like):
    return [('raised', None), ('log', sp, 'ERROR', 1, 1, like), ('log', sp, 'END', 0, 0), ('log', sp, 'TXN', 0, 0)]


# ---------------------------------------------------------------- PR_SSP_XIF_OWMS_STOCK_R
S1 = 'PR_SSP_XIF_OWMS_STOCK_R'
X1 = 'XIF_OWMS_STOCK_R_SN'
R1 = ('run', 'BEGIN PR_SSP_XIF_OWMS_STOCK_R; END;')
B1 = [('backup', X1, "IF_RCV_DATE < TO_DATE('{D-1}','YYYYMMDD') OR NVL(PROC_FLAG,'N') <> 'Y' OR IF_SEQ LIKE 'ZZVT%' OR ATTRIBUTE5 IN ('G870', FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_R','ST_COMPANY'))"),
      ('backup', 'SSP_DNM_OWMS_STOCK', "CREATION_DATE < TO_DATE('{D-30}','YYYYMMDD') OR PALLET_ID LIKE 'ZZVT%' OR ATTRIBUTE5='ZZZZ' OR PLANT_ID IN ('ZZZZ','VP_ZZZY','VP_ZZZX')"), LKBK]
I1 = [iso(X1)]


def ow(n, cnt, master='ZZVT{d}01', **o):
    c = dict(IF_SEQ='ZZVT{d}%03d' % n, MASTER_IF_SEQ=master, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', ITEM_ID='ZZVTITEM', PALLET_ID='ZZVT%03d' % n, STOCK_QTY='=10', AVAILABLE_QTY='=10', BLOCK_QTY='=0', LONG_QTY='=0',
             PROD_GROUP='81', LOT_ID='ZZVTLOT', PLANT_ID='ZZZZ', STORAGE_ID='5000', CREATION_DATE='=SYSDATE', ATTRIBUTE5='ZZZZ', ATTRIBUTE6=cnt, ATTRIBUTE8='{D-1}')
    c.update(o)
    return ins(X1, **c)


def owlk(seg5='20000101', a1='Y', t='PLAN_AUTO'):
    return lk('IF_STOCK_CHECK', t, 'OWMS', '81_82' if t == 'PLAN_AUTO' else '40', 'ZZZZ', seg5, ATTRIBUTE1=a1)


F1 = "SELECT LISTAGG(PROC_FLAG,'') WITHIN GROUP(ORDER BY IF_SEQ) FROM XIF_OWMS_STOCK_R_SN WHERE IF_SEQ LIKE 'ZZVT%' AND ATTRIBUTE5='ZZZZ'"
T1 = "SELECT COUNT(*) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID LIKE 'ZZVT%'"
K1 = "SELECT LISTAGG(SEGMENT1||' '||SEGMENT5||ATTRIBUTE1,',') WITHIN GROUP(ORDER BY SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT2='OWMS' AND SEGMENT4='ZZZZ' AND SEGMENT3<>'EE'"
L2 = [owlk(), owlk(t='PLAN_40')]
KO = 'PLAN_40 20000101Y,PLAN_AUTO 20000101Y'
PUR1 = '2일 지난 인터페이스 행과 30일 지난 재고 행은 건너뛴 실행에서도 삭제됨(712, 718), 백업에 포함'


def j1(t, f, k=KO):
    return [('eq', '적재 건수', T1, t), ('eq', 'PROC_FLAG', F1, f), ('eq', '완료 표시', K1, k)]


add(S1, 1, '대조: 건수 일치, 당일 미처리이면 적재됨', '158-242, 388, 671, 681-705', 'C1.STOCK_CNT = 0 AND V_COUNT = 0', '시험 법인 ZZZZ 2행, ATTRIBUTE6 = 2', '2행 적재, PROC_FLAG YY, 완료 표시 당일 Y',
    B1 + I1 + L2 + [ow(1, 2), ow(2, 2), R1] + norm(S1) + j1('2', 'YY', 'PLAN_40 {D}Y,PLAN_AUTO {D}Y'))
add(S1, 1, '받은 건수와 보낸 건수가 다르면 그 법인을 건너뜀', '162-164, 222', 'A.IF_CNT <> B.IF_CNT THEN 1', '2행에 ATTRIBUTE6 = 3', '적재 0, PROC_FLAG NN, 완료 표시 그대로. ' + PUR1,
    B1 + I1 + L2 + [ow(1, 3), ow(2, 3), R1] + norm(S1) + j1('0', 'NN'))
add(S1, 1, '보낸 건수(ATTRIBUTE6)가 비면 건너뜀', '163', 'WHEN B.IF_CNT IS NULL THEN 1', '2행에 ATTRIBUTE6 = NULL', '적재 0, PROC_FLAG NN, 완료 표시 그대로',
    B1 + I1 + L2 + [ow(1, None), ow(2, None), R1] + norm(S1) + j1('0', 'NN'))
add(S1, 1, '한 전송 묶음의 건수가 다르면 같은 법인의 다른 묶음도 건너뜀', '159, 169, 205', 'SUM(A.CHECK_CNT), A.COMPANY_ID || SUBSTR(A.GROUP_SEQ, 5, 6)', '묶음 2개 중 1개만 ATTRIBUTE6 = 9', '두 묶음 적재 0, PROC_FLAG NN',
    B1 + I1 + L2 + [ow(1, 1), ow(2, 9, 'ZZVT{d}02'), R1] + norm(S1) + j1('0', 'NN'))
add(S1, 1, '당일 처리한 법인(IF_STOCK_CHECK 당일 Y)은 건너뜀', '210-222', "SEGMENT5 = SYSDATE AND ATTRIBUTE1 = 'Y'", 'ZZZZ PLAN_AUTO 행을 당일 Y 로 넣음', '적재 0, PROC_FLAG NN',
    B1 + I1 + [owlk('{D}'), owlk(t='PLAN_40'), ow(1, 2), ow(2, 2), R1] + norm(S1) + j1('0', 'NN', 'PLAN_40 20000101Y,PLAN_AUTO {D}Y'))
add(S1, 1, '받은 날이 당일이 아니면 대상 0건', '173-177', "TO_CHAR(A.IF_RCV_DATE) = SYSDATE AND NVL(A.PROC_FLAG,'N') = 'N'", '시험 2행 IF_RCV_DATE = 전일', '적재 0, PROC_FLAG NN, 완료 표시 그대로',
    B1 + I1 + L2 + [ow(1, 2, IF_RCV_DATE='=SYSDATE-1'), ow(2, 2, IF_RCV_DATE='=SYSDATE-1'), R1] + norm(S1) + j1('0', 'NN'))
add(S1, 1, 'MASTER_IF_SEQ 에 당일 YYMMDD 가 없으면 대상 0건', '176', "A.MASTER_IF_SEQ LIKE '%' || YYMMDD || '%'", '시험 2행 MASTER_IF_SEQ = ZZVT00000001', '적재 0, PROC_FLAG NN, 완료 표시 그대로',
    B1 + I1 + L2 + [ow(1, 2, 'ZZVT00000001'), ow(2, 2, 'ZZVT00000001'), R1] + norm(S1) + j1('0', 'NN'))
add(S1, 1, '완료 표시 행이 없으면 적재만 되고 완료 기록이 남지 않음', '224-242, 681-705', 'UPDATE ... SEGMENT4 = C1.COMPANY_ID 0건', 'IF_STOCK_CHECK 에 ZZZZ 행 없음', '2행 적재, PROC_FLAG YY, 완료 표시 행 0, 오류 없음',
    B1 + I1 + [ow(1, 2), ow(2, 2), R1] + norm(S1) + j1('2', 'YY', '(빈 값)'))
for ttl, ln, cd, fo, o, like in [
    ('ATTRIBUTE6 에 문자가 있으면 ORA-01722', '186, 746-757', 'TO_NUMBER(A.ATTRIBUTE6)', 'ATTRIBUTE6 = ABC', dict(ATTRIBUTE6='ABC'), '%ORA-01722%'),
    ('ATTRIBUTE8(마감일)이 비면 ORA-01400', '389, 746-757', 'SSP_DNM_OWMS_STOCK.CUTOFF_DATE NOT NULL', 'ATTRIBUTE8 = NULL', dict(ATTRIBUTE8=None), '%ORA-01400%CUTOFF_DATE%'),
    ('ITEM_ID 가 비면 ORA-01400(보정 대상이 아닌 법인)', '75-76, 393, 746-757', 'SSP_DNM_OWMS_STOCK.ITEM_ID NOT NULL', 'ITEM_ID = NULL', dict(ITEM_ID=None), '%ORA-01400%ITEM_ID%')]:
    if '01400' not in like:
        add(S1, 2, ttl, ln, cd, fo + ' 1행', 'ERROR 로그 1건, END 없음, ROLLBACK(적재 0, PROC_FLAG N, 완료 표시 그대로)',
            B1 + I1 + L2 + [ow(1, 1, **o), R1] + err(S1, like) + j1('0', 'N'))
    else:
        add(S1, 4, ttl.replace('ORA-01400', '오류 없이 / 로 적재됨'), ln, cd + ', DEFAULT ON NULL /', fo + ' 1행', '1행 적재(빈 값이 / 로 들어감), PROC_FLAG Y, 완료 표시 당일 Y',
            B1 + I1 + L2 + [ow(1, 1, **o), R1] + norm(S1) + j1('1', 'Y', 'PLAN_40 {D}Y,PLAN_AUTO {D}Y') + [('eq', '들어간 값', "SELECT MAX(%s) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID='ZZVT001'" % ('CUTOFF_DATE' if 'ATTRIBUTE8' in o else 'ITEM_ID'), '/')])
AS = ('var', 'AS', "SELECT MIN(SEGMENT2) FROM SCM_CODE_LOOKUP_VALUE WHERE LOOKUP_TYPE_CODE='PR_SSP_PLN_SHIP_PLAN_CUTOFF' AND SEGMENT1='AS_STORAGE' AND ACTIVE_FLAG='Y'")
add(S1, 4, '보낸 건수 0 행, 무효 가상 사이트, 중복 행, ITEM_ID 보정', '78, 118, 162, 473, 533-540, 671-677', "ATTRIBUTE6 <> '0' / V.VALID_YN = 'Y' / T.IF_SEQ = S.IF_SEQ / ITEM_ID IS NULL AND ATTRIBUTE5 IN (ST_COMPANY, G870)",
    '행1 정상, 행2 ATTRIBUTE6 = 0, 행3,4 IF_SEQ 만 다른 같은 자료, 행5,6 ITEM_ID NULL(PROC_FLAG Y). 가상 사이트 2개(VALID_YN Y, N)',
    '행2 미적재 PROC_FLAG Y, 행3 은 N 으로 남음, VALID_YN N 가상 플랜트 행 없음, 행5,6 은 수량 0 으로 보정됨',
    B1 + [SITEBK, AS, ('var', 'ST', "SELECT FN_GET_LOOKUP_VALUE('PR_SSP_XIF_OWMS_STOCK_R','ST_COMPANY') FROM DUAL")] + I1 + L2 +
    [site('ZZZZ-W', 'ZZZZ', 'W'), site('VP_ZZZY-W', 'VP_ZZZY', 'W', attr9='ZZZZ-W'), site('VP_ZZZX-W', 'VP_ZZZX', 'W', valid='N', attr9='ZZZZ-W'),
     ow(1, 2, STORAGE_ID='{AS}'), ow(2, 0), ow(3, 2, 'ZZVT{d}02', PALLET_ID='ZZVT003'), ow(4, 2, 'ZZVT{d}02', PALLET_ID='ZZVT003'),
     ow(5, 1, ITEM_ID=None, ATTRIBUTE5='G870', PROC_FLAG='Y', STOCK_QTY='=7'), ow(6, 1, ITEM_ID=None, ATTRIBUTE5='{ST}', PROC_FLAG='Y', STOCK_QTY='=7'), R1] + norm(S1) +
    [('eq', 'PROC_FLAG(행1~4)', F1, 'YYNY'), ('eq', '행2 적재', "SELECT COUNT(*) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID='ZZVT002'", '0'), ('eq', '행3,4 합산 수량', "SELECT SUM(STOCK_QTY) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID='ZZVT003'", '20'),
     ('eq', '행1 플랜트', "SELECT LISTAGG(PLANT_ID,',') WITHIN GROUP(ORDER BY PLANT_ID) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID='ZZVT001'", 'VP_ZZZY,ZZZZ'),
     ('eq', '보정 행', "SELECT LISTAGG(ITEM_ID||' '||STOCK_QTY,',') WITHIN GROUP(ORDER BY IF_SEQ) FROM XIF_OWMS_STOCK_R_SN WHERE IF_SEQ IN ('ZZVT{d}005','ZZVT{d}006')", 'AMHODNBEV-A1-040 0,AMSTLV590-B1 0')])

# ---------------------------------------------------------------- PR_SSP_XIF_OWMS_STOCK_REST_R
S2 = 'PR_SSP_XIF_OWMS_STOCK_REST_R'
R2 = ('run', 'BEGIN PR_SSP_XIF_OWMS_STOCK_REST_R; END;')
B2 = [('backup', X1, "NVL(PROC_FLAG,'N') <> 'Y' OR IF_SEQ LIKE 'ZZVT%'"), ('backup', 'SSP_DNM_OWMS_STOCK', "PALLET_ID LIKE 'ZZVT%' OR ATTRIBUTE5='ZZZZ' OR PLANT_ID='ZZZZ'"), ('backup', 'SSP_ANL_OWMS_STOCK_C2', "PLAN_START_YYYYMMDD='{D}' AND (COMPANY_ID='ZZZZ' OR PLANT_ID='ZZZZ')"),
      ('backup', 'SCM_CODE_LOOKUP_VALUE', "LOOKUP_TYPE_CODE='PR_SSP_XIF_OWMS_STOCK_REST_R'"), LKBK, SITEBK, AS]
I2 = [iso(X1), ('dml', "UPDATE SCM_CODE_LOOKUP_VALUE SET SEGMENT2='ZZZZ' WHERE LOOKUP_TYPE_CODE='PR_SSP_XIF_OWMS_STOCK_REST_R' AND SEGMENT1 IN ('G670','G673') AND ACTIVE_FLAG='Y'", 2), site('ZZZZ-W', 'ZZZZ', 'W')]
C2 = "SELECT COUNT(*) FROM SSP_ANL_OWMS_STOCK_C2 WHERE PLAN_START_YYYYMMDD='{D}' AND COMPANY_ID='ZZZZ'"
DONE = owlk('{D}')


def off(s):
    return ('dml', "UPDATE SCM_CODE_LOOKUP_VALUE SET ACTIVE_FLAG='N' WHERE LOOKUP_TYPE_CODE='PR_SSP_XIF_OWMS_STOCK_REST_R' AND SEGMENT1='%s' AND ACTIVE_FLAG='Y'" % s)


def or2(n, cnt, **o):
    return ow(n, cnt, **dict(dict(STORAGE_ID='{AS}'), **o))


def j2(t, f, c):
    return [('eq', '적재 건수', T1, t), ('eq', 'PROC_FLAG', F1, f), ('eq', 'C2 건수', C2, c)]


def a2(kind, title, line, cond, force, expect, st, jd, e=None, ex=()):
    add(S2, kind, title, line, cond, force, expect, B2 + I2 + st + [R2] + (err(S2, e) if e else norm(S2)) + jd + list(ex))


a2(1, '대조: 본 배치 완료 법인의 추가 자료는 적재됨', '69-74, 160-189, 296, 604', 'V_STOCK_CNT = 0 AND V_COMPANY_ID = V_G670', '코드값 G670, G673 을 ZZZZ 로 바꾸고 2행, 완료 표시 당일 Y', '2행 적재, PROC_FLAG YY, C2 2행', [DONE, or2(1, 2), or2(2, 2)], j2('2', 'YY', '2'))
a2(1, '대상 법인 코드값(G670)이 없으면 0건', '115, 129', 'A.COMPANY_ID = V_G670', 'G670 코드값 ACTIVE_FLAG = N', '적재 0, PROC_FLAG NN, C2 0', [off('G670'), DONE, or2(1, 2), or2(2, 2)], j2('0', 'NN', '0'))
a2(1, '받은 건수와 보낸 건수가 다르면 건너뜀', '69-74, 189', 'V_STOCK_CNT = 0', '2행에 ATTRIBUTE6 = 3', '적재 0, PROC_FLAG NN, C2 0', [DONE, or2(1, 3), or2(2, 3)], j2('0', 'NN', '0'))
a2(1, '받은 날이 당일이 아니면 대상 0건', '85-87', 'TO_CHAR(A.IF_RCV_DATE) = SYSDATE', '2행 IF_RCV_DATE = 전일', '적재 0, PROC_FLAG NN, C2 0', [DONE, or2(1, 2, IF_RCV_DATE='=SYSDATE-1'), or2(2, 2, IF_RCV_DATE='=SYSDATE-1')], j2('0', 'NN', '0'))
a2(1, '본 배치 미완료이고 마감일이 전일이면 건너뜀', '160-174, 189', 'V_COMPANY_ID = V_G670 OR V_CUTOFF_DATE != V_TMP_CUTOFF_DATE', '완료 표시 ATTRIBUTE1 = N, ATTRIBUTE8 = 전일', '적재 0, PROC_FLAG NN, C2 0', [owlk('{D}', 'N'), or2(1, 2), or2(2, 2)], j2('0', 'NN', '0'))
a2(1, '본 배치 미완료이고 마감일이 비면 건너뜀', '182-189', 'V_CUTOFF_DATE != V_TMP_CUTOFF_DATE', '완료 표시 N, ATTRIBUTE8 = NULL', '적재 0, PROC_FLAG N, C2 0', [owlk('{D}', 'N'), or2(1, 1, ATTRIBUTE8=None)], j2('0', 'N', '0'))
a2(1, '본 배치 미완료라도 마감일이 전일이 아니면 적재, C2 는 0건', '172, 189, 689', 'V_CUTOFF_DATE != V_TMP_CUTOFF_DATE / S.COMPANY_ID = V_COMPANY_ID', '완료 표시 N, ATTRIBUTE8 = 2일 전', '1행 적재, PROC_FLAG Y, C2 0', [owlk('{D}', 'N'), or2(1, 1, ATTRIBUTE8='{D-2}')], j2('1', 'Y', '0'))
a2(1, '당일 C2 자료가 있으면 C2 적재만 건너뜀', '591-604', 'V_S_CNT = 0', 'C2 에 시험 플랜트 1행을 미리 넣음', '재고 1행 적재, PROC_FLAG Y, C2 1행 그대로',
   [DONE, ins('SSP_ANL_OWMS_STOCK_C2', CUTOFF_DATE='{D-1}', DIVISION_ID='81', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD='{D}', FROM_SITE='ZZZZ-W', ITEM_ID='ZZVTOLD', PLANT_ID='ZZZZ'), or2(1, 1)], j2('1', 'Y', '1'),
   ex=[('eq', 'C2 품목', "SELECT MAX(ITEM_ID) FROM SSP_ANL_OWMS_STOCK_C2 WHERE PLAN_START_YYYYMMDD='{D}' AND COMPANY_ID='ZZZZ'", 'ZZVTOLD')])
a2(2, 'ATTRIBUTE6 에 문자가 있으면 ORA-01722', '96, 726-752', 'TO_NUMBER(A.ATTRIBUTE6)', 'ATTRIBUTE6 = ABC 1행', 'ERROR 로그, END 없음, ROLLBACK', [DONE, or2(1, 'ABC')], j2('0', 'N', '0'), '%ORA-01722%')
a2(4, 'ATTRIBUTE8(마감일)이 비어도 오류 없이 / 로 적재됨', '297', 'SSP_DNM_OWMS_STOCK.CUTOFF_DATE DEFAULT ON NULL /', '완료 표시 Y, ATTRIBUTE8 = NULL 1행', '1행 적재(CUTOFF_DATE = /), PROC_FLAG Y, C2 0', [DONE, or2(1, 1, ATTRIBUTE8=None)], j2('1', 'Y', '0'), ex=[('eq', '마감일', "SELECT MAX(CUTOFF_DATE) FROM SSP_DNM_OWMS_STOCK WHERE PALLET_ID='ZZVT001'", '/')])
a2(4, '보낸 건수 0 행 미적재, G673 코드값이 없으면 C2 0건', '383, 450, 692', "ATTRIBUTE6 <> '0' / O.PLANT_ID = V_G673", '행1 정상, 행2 ATTRIBUTE6 = 0. G673 ACTIVE_FLAG = N', '행1 만 적재, PROC_FLAG YY, C2 0', [off('G673'), DONE, or2(1, 2), or2(2, 0)], j2('1', 'YY', '0'))

# ---------------------------------------------------------------- EE 재고 2종
OLD3 = "YYYYMMDD < TO_CHAR(ADD_MONTHS(TO_DATE('{D}','YYYYMMDD'),-3),'YYYYMMDD')"


def eelk(w, seg5='20000101', a1='Y'):
    return lk('IF_STOCK_CHECK', 'PLAN_EE', w, 'EE', 'ZZZZ', seg5, ATTRIBUTE1=a1)


def j3(x, t, w, tv, fv, kv):
    return [('eq', '적재 건수', "SELECT COUNT(*) FROM %s WHERE PALLET_ID LIKE 'ZZVT%%'" % t, tv), ('eq', 'PROC_FLAG', fl(x), fv),
            ('eq', '완료 표시', "SELECT SEGMENT5||ATTRIBUTE1 FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_EE' AND SEGMENT2='%s' AND SEGMENT4='ZZZZ'" % w, kv)]


def ee(sp, x, t, w, B, I, mk, R, ln, pur):
    def J(*a):
        return j3(x, t, w, *a)
    KEEP = '20000101Y'
    add(sp, 1, '대조: 건수 일치, 당일 미처리이면 적재됨', ln[0], 'REC.STOCK_CNT = 0 AND V_COUNT = 0', 'ZZZZ 2행, ATTRIBUTE6 = 2', '2행 적재, PROC_FLAG YY, 완료 표시 당일 Y', B + I + [eelk(w), mk(1, 2), mk(2, 2), R] + norm(sp) + J('2', 'YY', '{D}Y'))
    add(sp, 1, '받은 건수와 보낸 건수가 다르면 건너뜀', ln[1], 'A.IF_CNT <> B.IF_CNT THEN 1', '2행에 ATTRIBUTE6 = 3', '적재 0, PROC_FLAG NN, 완료 표시 그대로. ' + pur, B + I + [eelk(w), mk(1, 3), mk(2, 3), R] + norm(sp) + J('0', 'NN', KEEP))
    add(sp, 1, '보낸 건수(ATTRIBUTE6)가 비면 건너뜀', ln[1], 'B.IF_CNT IS NULL THEN 1', '1행 ATTRIBUTE6 = NULL', '적재 0, PROC_FLAG N, 완료 표시 그대로', B + I + [eelk(w), mk(1, None), R] + norm(sp) + J('0', 'N', KEEP))
    add(sp, 1, '당일 처리한 법인은 건너뜀', ln[2], "SEGMENT5 = SYSDATE AND ATTRIBUTE1 = 'Y'", 'ZZZZ PLAN_EE 행을 당일 Y 로 넣음', '적재 0, PROC_FLAG NN', B + I + [eelk(w, '{D}'), mk(1, 2), mk(2, 2), R] + norm(sp) + J('0', 'NN', '{D}Y'))
    add(sp, 1, '받은 날이 당일이 아니거나 IF_SEQ 에 당일 날짜가 없으면 대상 0건', ln[3], "IF_SEQ LIKE '%YYMMDD%' AND IF_RCV_DATE = 당일", '행1 IF_RCV_DATE = 전일, 행2 IF_SEQ = ZZVT000000002', '적재 0, PROC_FLAG NN, 완료 표시 그대로',
        B + I + [eelk(w), mk(1, 1, IF_RCV_DATE='=SYSDATE-1'), mk(2, 1, IF_SEQ='ZZVT000000002'), R] + norm(sp) + J('0', 'NN', KEEP))
    for ttl, cd, fo, o, like in [('ATTRIBUTE6 에 문자가 있으면 ORA-01722', 'TO_NUMBER(A.ATTRIBUTE6)', 'ATTRIBUTE6 = ABC', dict(ATTRIBUTE6='ABC'), '%ORA-01722%'), ('ATTRIBUTE8 날짜가 잘못되면 ORA-01843', "TO_DATE(X.ATTRIBUTE8,'YYYYMMDD')", 'ATTRIBUTE8 = 20261399', dict(ATTRIBUTE8='20261399'), '%ORA-01843%'),
                                 ('ATTRIBUTE8 이 비면 ORA-01400', 'YYYYMMDD NOT NULL', 'ATTRIBUTE8 = NULL', dict(ATTRIBUTE8=None), '%ORA-01400%YYYYMMDD%'), ('PALLET_ID 가 비면 ORA-01400', 'PALLET_ID NOT NULL', 'PALLET_ID = NULL', dict(PALLET_ID=None), '%ORA-01400%PALLET_ID%')]:
        add(sp, 2, ttl, ln[4], cd, fo + ' 1행', 'ERROR 로그, END 없음, ROLLBACK', B + I + [eelk(w), mk(1, 1, **o), R] + err(sp, like) + J('0', 'N', KEEP))


S3 = 'PR_SSP_XIF_OWMS_STOCK_EE_R'
X3 = 'XIF_OWMS_STOCK_EE_R_SN'
T3 = 'SSP_DNM_OWMS_STOCK_EE'
R3 = ('run', 'BEGIN PR_SSP_XIF_OWMS_STOCK_EE_R; END;')
B3 = [xbk(X3, 29), ('backup', T3, OLD3 + " OR PALLET_ID LIKE 'ZZVT%' OR FROM_SITE='ZZZZ-E' OR ATTRIBUTE5='ZZZZ'"), LKBK, SITEBK]
I3 = [iso(X3), site('ZZZZ-E', 'ZZZZ', 'E'), lk('ELECTRODE_OWMS_PLANT_MAPPING', '81', 'ZZZZ', 'ZZZZ-E', '-', '-')]


def oe(n, cnt, **o):
    c = dict(IF_SEQ='ZZVT{d}%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', ITEM_ID='ZZVTITEM', PALLET_ID='ZZVT%03d' % n, STOCK_QTY='=10', PROD_GROUP='81', LOT_ID='ZZVTLOT', PLANT_ID='ZZZZ', CREATION_DATE='=SYSDATE', ATTRIBUTE1='ZZVTLOT', ATTRIBUTE5='ZZZZ', ATTRIBUTE6=cnt, ATTRIBUTE8='{D-1}')
    c.update(o)
    return ins(X3, **c)


ee(S3, X3, T3, 'OWMS', B3, I3, oe, R3, ['46-114, 233, 457-476', '51-55, 114', '102-114', '65-67', '238-240, 509-522'], '30일 지난 인터페이스 행, 3개월 지난 재고 행은 삭제됨(483-490)')
add(S3, 4, '보낸 건수 0 행, 매핑 없는 플랜트 행 미적재', '287-293', "X.ATTRIBUTE6 <> '0' / L.SEGMENT2 = X.PLANT_ID", '행1 정상, 행2 ATTRIBUTE6 = 0, 행3 PLANT_ID = ZZZX', '행1 만 적재, PROC_FLAG YYY, 완료 표시 당일 Y',
    B3 + I3 + [eelk('OWMS'), oe(1, 3), oe(2, 0), oe(3, 3, PLANT_ID='ZZZX'), R3] + norm(S3) + j3(X3, T3, 'OWMS', '1', 'YYY', '{D}Y') + [('eq', '적재 팔레트', "SELECT MAX(PALLET_ID) FROM SSP_DNM_OWMS_STOCK_EE WHERE PALLET_ID LIKE 'ZZVT%'", 'ZZVT001')])

S4 = 'PR_SSP_XIF_IWMS_STOCK_EE_R'
X4 = 'XIF_IWMS_STOCK_EE_R_SN'
T4 = 'SSP_DNM_IWMS_STOCK_EE'
R4 = ('run', 'BEGIN PR_SSP_XIF_IWMS_STOCK_EE_R; END;')
B4 = [xbk(X4, 99), ('backup', T4, OLD3 + " OR PALLET_ID LIKE 'ZZVT%' OR FROM_SITE='ZZZZ-A' OR ATTRIBUTE5='ZZZZ'"), LKBK, SITEBK]
I4 = [iso(X4), site('ZZZZ-A', 'ZZZZ', 'A')]


def iw(n, cnt, **o):
    c = dict(IF_SEQ='ZZVT{d}%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', ITEM_ID='ZZVTITEM', PALLET_ID='ZZVT%03d' % n, LOT_ID='ZZVTLOT%d' % n, STOCK_QTY='=10', PLANT_ID='ZZZZ', CREATION_DATE='=SYSDATE', ATTRIBUTE5='ZZZZ', ATTRIBUTE6=cnt, ATTRIBUTE8='{D-1}')
    c.update(o)
    return ins(X4, **c)


ee(S4, X4, T4, 'IWMS', B4, I4, iw, R4, ['40-130, 153, 305-325', '45-49, 130', '118-130', '60-62', '158-160, 354-368'], '100일 지난 인터페이스 행, 3개월 지난 재고 행은 삭제됨(330-337)')
add(S4, 2, 'LOT_ID 가 비면 ORA-01400', '161, 354-368', 'LOT_ID NOT NULL', 'LOT_ID = NULL 1행', 'ERROR 로그, END 없음, ROLLBACK', B4 + I4 + [eelk('IWMS'), iw(1, 1, LOT_ID=None), R4] + err(S4, '%ORA-01400%LOT_ID%') + j3(X4, T4, 'IWMS', '0', 'N', '20000101Y'))
add(S4, 4, '보낸 건수 0 행, 없는 플랜트, 외주 사이트 행 미적재', '102, 191-194', "ATTRIBUTE6 <> '0' / S.PLANT_ID = X.PLANT_ID / S.OSP_YN = 'N'", '행1 정상, 행2 ATTRIBUTE6 = 0, 행3 PLANT_ID = ZZZX, 행4 OSP_YN = Y 플랜트 ZZZY', '행1 만 적재. 행2 는 N 으로 남음, 행3,4 는 Y',
    B4 + I4 + [site('ZZZY-A', 'ZZZY', 'A', osp='Y'), eelk('IWMS'), iw(1, 4), iw(2, 0), iw(3, 4, PLANT_ID='ZZZX'), iw(4, 4, PLANT_ID='ZZZY'), R4] + norm(S4) + j3(X4, T4, 'IWMS', '1', 'YNYY', '{D}Y'))

# ---------------------------------------------------------------- PR_SSP_XIF_OWMS_SHIP_RESULT_R, SHIP_RETURN_R
IA = ('var', 'IA', "SELECT MIN(I.ITEM_ID) FROM SCM_MST_ITEM_SN I WHERE I.DIVISION_ID='81' AND LENGTH(I.ITEM_ID)<=20 AND I.SCP_OPERATION_GROUP='A' AND NOT EXISTS (SELECT 1 FROM SCM_MST_ITEM_SN J WHERE J.DIVISION_ID='81' AND J.ITEM_ID=I.ITEM_ID AND NVL(J.SCP_OPERATION_GROUP,'-')<>'A')")
IE = ('var', 'IE', "SELECT MIN(I.ITEM_ID) FROM SCM_MST_ITEM_SN I WHERE I.DIVISION_ID='81' AND LENGTH(I.ITEM_ID)<=20 AND I.SCP_OPERATION_GROUP='E' AND NOT EXISTS (SELECT 1 FROM SCM_MST_ITEM_SN J WHERE J.DIVISION_ID='81' AND J.ITEM_ID=I.ITEM_ID AND NVL(J.SCP_OPERATION_GROUP,'-')<>'E')")


def ship(sp, x, t, tw, base, ln, nn, extra, k4line, k4force, k4expect):
    R = ('run', 'BEGIN %s; END;' % sp)
    B = [xbk(x, 29), ('backup', t, tw), LKBK, SITEBK, IA]
    I = [iso(x), site('ZZZZ-A', 'ZZZZ', 'A')]

    def mk(n, **o):
        c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', DIVISION_ID='81', PLANT_ID='ZZZZ', ITEM_ID='{IA}', PALLET_ID='ZZVT%03d' % n, GRADE='-', CREATION_DATE='=SYSDATE', ATTRIBUTE6='1', **base)
        c.update(o)
        return ins(x, **c)

    def J(a, f):
        return [('eq', '적재 건수', 'SELECT COUNT(*) FROM %s WHERE %s' % (t, tw), a), ('eq', 'PROC_FLAG', fl(x), f)]
    add(sp, 1, '대조: 대기 행은 적재됨', ln[0], "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = N', '1행 적재, PROC_FLAG Y', B + I + [mk(1), R] + norm(sp) + J('1', 'Y'))
    add(sp, 1, '대기 행이 없으면 대상 0건', ln[1], "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = Y', '적재 0, PROC_DATE 빈 값. 30일 지난 인터페이스 행은 삭제됨(%s)' % ln[2], B + I + [mk(1, PROC_FLAG='Y'), R] + norm(sp) + J('0', 'Y') + [('eq', 'PROC_DATE 건수', "SELECT COUNT(PROC_DATE) FROM %s WHERE IF_SEQ='ZZVT001'" % x, '0')])
    for c in nn:
        add(sp, 2, c + ' 가 비면 ORA-01400', ln[3], '%s.%s NOT NULL' % (t, c), '행1 정상, 행2 %s = NULL' % c, 'ERROR 로그, END 없음, 행1 도 ROLLBACK', B + I + [mk(1), mk(2, **{c: None}), R] + err(sp, '%ORA-01400%"' + c + '"%') + J('0', 'NN'))
    add(sp, 4, '보낸 건수 0, 없는 플랜트, 무효 사이트, 매핑 없는 전극 행 미적재', k4line, "ATTRIBUTE6 <> '0' / FN_GET_SCM_SITE_ID_PLANT IS NOT NULL / L.SEGMENT2 = X.PLANT_ID", k4force, k4expect,
        B + [IE] + I + [site('ZZZY-A', 'ZZZY', 'A', valid='N'), mk(1, **extra[0]), mk(2, ATTRIBUTE6='0'), mk(3, PLANT_ID='ZZZX'), mk(4, PLANT_ID='ZZZY'), mk(5, ITEM_ID='{IE}'), mk(6, ATTRIBUTE6=None), R] + norm(sp) + J('1', 'YYYYYY') + [('eq', '적재 행', 'SELECT MAX(%s) FROM %s WHERE %s' % (extra[1], t, tw), extra[2])])


ship('PR_SSP_XIF_OWMS_SHIP_RESULT_R', 'XIF_OWMS_SHIP_RESULT_R_SN', 'SSP_DNM_SHIP_RESULT_OWMS', "DIVISION_ID='81' AND FROM_SITE='ZZZZ-A'", dict(CUSTOMER_CODE='ZZVT', PLANT_ISSUE_DATE='{D}', LOT_ID='ZZVTLOT', LOT_QTY='=10', CAPACITY_GRADE='-'),
     ['121, 284, 389', '121', '398', '123, 419-432'], ('GRADE', 'CAPACITY_GRADE', 'LOT_ID', 'PALLET_ID'), (dict(LOT_QTY='=-5'), "PALLET_ID||' '||TO_SITE||' '||LOT_QTY", 'ZZVT001 - 0'), '102, 129-136, 230-236, 284-292',
     '행1 LOT_QTY = -5, 행2 ATTRIBUTE6 = 0, 행3 PLANT_ID = ZZZX, 행4 무효 사이트 플랜트 ZZZY, 행5 전극 품목(매핑 없음), 행6 ATTRIBUTE6 = NULL', '행1 만 수량 0, TO_SITE - 로 적재. PROC_FLAG YYYYYY')
ship('PR_SSP_XIF_OWMS_SHIP_RETURN_R', 'XIF_OWMS_SHIP_RETURN_R_SN', 'SSP_DNM_SHIP_RETURN_OWMS', "PALLET_ID LIKE 'ZZVT%' OR FROM_SITE='ZZZZ-A'", dict(RECIEPT_DATE='{D}', RECIEPT_QTY='=10'),
     ['108, 211, 289', '108', '298', '110, 318-331'], ('GRADE', 'PALLET_ID'), ({}, 'PALLET_ID', 'ZZVT001'), '172-177, 211-215',
     '행1 정상, 행2 ATTRIBUTE6 = 0, 행3 PLANT_ID = ZZZX, 행4 무효 사이트 플랜트 ZZZY, 행5 전극 품목(매핑 없음), 행6 ATTRIBUTE6 = NULL', '행1 만 적재, PROC_FLAG YYYYYY')

# ---------------------------------------------------------------- PR_SSP_XIF_FP_AMEND_SHIPAVAL
S7 = 'PR_SSP_XIF_FP_AMEND_SHIPAVAL'
X7 = 'XIF_FP_AMEND_SHIPAVAL_R_SN'
R7 = ('run', 'BEGIN PR_SSP_XIF_FP_AMEND_SHIPAVAL; END;')
B7 = [xbk(X7, 13), ('backup', 'SSP_DNM_FP_AMEND_SHIPAVAL', "PLAN_DATE < TO_CHAR(ADD_MONTHS(TO_DATE('{D}','YYYYMMDD'),-1),'YYYYMMDD') OR COMPANY_ID='ZZZZ' OR FROM_SITE_ID='ZZZZ-A' OR CATEGORY_ID='ZZVT'")]
I7 = [iso(X7)]


def fpr(n, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', INSTANCE_ID='ZZVT', PLAN_ID='ZZVT', AMEND_PLAN_ID='ZZVT', COMPANY_ID='ZZZZ', DIVISION_ID='81', SITE_ID='ZZZZ', FROM_SITE_ID='ZZZZ-A', CATEGORY_ID='ZZVT', MODEL_ID='ZZVTM%d' % n, ITEM_ID='ZZVTITEM', PLAN_DATE='{D}', OUT_QTY='=10')
    c.update(o)
    return ins(X7, **c)


def j7(t, f):
    return [('eq', '적재 건수', "SELECT COUNT(*) FROM SSP_DNM_FP_AMEND_SHIPAVAL WHERE COMPANY_ID='ZZZZ'", t), ('eq', 'PROC_FLAG', fl(X7), f)]


add(S7, 1, '대조: 당일 받은 대기 행은 적재됨', '117-125, 127, 190', "PROC_FLAG = 'N' AND IF_RCV_DATE = 당일", '시험 2행', '2행 적재, PROC_FLAG YY', B7 + I7 + [fpr(1), fpr(2), R7] + norm(S7) + j7('2', 'YY'))
add(S7, 1, '대기 행이 없으면 0건(반복 안 함)', '117, 125', "PROC_FLAG = 'N' / V_INX <= V_MAX_NUM", '시험 1행 PROC_FLAG = Y', '적재 0, PROC_DATE 빈 값. 14일 지난 인터페이스 행, 1개월 지난 산출 행은 삭제됨(199-206)', B7 + I7 + [fpr(1, PROC_FLAG='Y'), R7] + norm(S7) + j7('0', 'Y') + [('eq', 'PROC_DATE 건수', "SELECT COUNT(PROC_DATE) FROM XIF_FP_AMEND_SHIPAVAL_R_SN WHERE IF_SEQ='ZZVT001'", '0')])
add(S7, 1, '받은 날이 당일이 아니면 대상 0건', '118', "TO_CHAR(IF_RCV_DATE,'YYYYMMDD') = V_SUM_DATE", '시험 1행 IF_RCV_DATE = 전일', '적재 0, PROC_FLAG N', B7 + I7 + [fpr(1, IF_RCV_DATE='=SYSDATE-1'), R7] + norm(S7) + j7('0', 'N'))
for c in ('SITE_ID', 'MODEL_ID'):
    add(S7, 2, c + ' 가 비면 ORA-01400', '127, 226-247', 'SSP_DNM_FP_AMEND_SHIPAVAL.%s NOT NULL' % c, '행1 정상, 행2 %s = NULL' % c, 'ERROR 로그, END 없음, 행1 도 ROLLBACK', B7 + I7 + [fpr(1), fpr(2, **{c: None}), R7] + err(S7, '%ORA-01400%"' + c + '"%') + j7('0', 'NN'))
