# -*- coding: utf-8 -*-
"""SCS 실적, 계획 수신 5종. 시험 업체 PACKER_CODE = ZZZZ, 시험 행 IF_SEQ = ZZVT001. 다른 대기 행은 PROC_FLAG 'T'"""
G = 'RCV_SCS'
CASES = []
_n = [0]


def add(sp, kind, title, line, cond, force, expect, steps, **kw):
    _n[0] += 1
    CASES.append(dict(id='%s-%02d' % (G, _n[0]), sp=sp, kind=kind, title=title, line=line, cond=cond, force=force, expect=expect, steps=steps, **kw))


def ins(tab, **c):
    c = {k: v for k, v in c.items() if v is not None}
    v = [str(x)[1:] if str(x).startswith('=') else "'" + str(x) + "'" for x in c.values()]
    return ('dml', 'INSERT INTO %s (%s) VALUES (%s)' % (tab, ','.join(c), ','.join(v)))


def xbk(tab):
    return ('backup', tab, "IF_RCV_DATE < TO_DATE('{D-89}','YYYYMMDD') OR NVL(PROC_FLAG,'N') <> 'Y' OR IF_SEQ LIKE 'ZZVT%'")


def iso(tab):
    return ('dml', "UPDATE %s SET PROC_FLAG='T' WHERE NVL(PROC_FLAG,'N') IN ('N','P')" % tab, 0)


def fl(x):
    return "SELECT LISTAGG(PROC_FLAG,'') WITHIN GROUP(ORDER BY IF_SEQ) FROM %s WHERE IF_SEQ LIKE 'ZZVT%%'" % x


def ok(sp, n):
    """SCS 는 TXN 대신 APPEND 로그를 남김. n = 처리 건수"""
    r = [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'END', 1, 1), ('log', sp, 'ERROR', 0, 0)]
    return r + ([('eq', 'APPEND 처리 건수', "SELECT MAX(LOG_COUNT) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='%s' AND LOG_TYPE='APPEND' AND CREATION_DATE >= (SELECT MAX(CREATION_DATE) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='%s' AND LOG_TYPE='START')" % (sp, sp), str(n))] if n is not None else [])


def er(sp, like):
    """오류여도 END 로그가 남음"""
    return [('raised', None), ('log', sp, 'ERROR', 1, 1, like), ('log', sp, 'APPEND', 0, 0), ('log', sp, 'END', 1, 1)]


LONG = 'ZZVT' + '0' * 31
PUR = '90일 지난 인터페이스 행은 건너뛴 실행에서도 삭제됨'

# ---------------------------------------------------------------- PROD_PLAN_R, STOCK_RSLT_SUM_R
for sp, x, t, mcol, base, ln in [
    ('PR_SSP_XIF_SCS_PROD_PLAN_R', 'XIF_SCS_PROD_PLAN_R_SN', 'SCM_DNM_SCS_PROD_PLAN', 'PACK_MODEL_CODE', dict(LINE_ID='L1', PLAN_VERSION='{D}', PLAN_OPERATION='P1', PLAN_TYPE='T1', SHIFT='S1', PROD_DATE='{D}', PROD_QTY='=10'), ['41-52, 80, 200', '41-52', '205', '54, 213-224', '120-122', '80-135, 213-224']),
    ('PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R', 'XIF_SCS_STOCK_RSLT_SUM_R_SN', 'SCM_DNM_SCS_STOCK', 'MODEL_CODE', dict(STOCK_DATE='{D}', CELL_PACK='C', STOCK_QTY='=10', ATTR_05='1'), ['40-53, 79, 184', '40-50', '189', '53, 199-211', '113-115', '79-124, 199-211'])]:
    R = ('run', 'BEGIN %s; END;' % sp)
    B = [xbk(x), ('backup', t, "SCM_SITE_ID='ZZZZ' OR PACKER_CODE='ZZZZ' OR %s LIKE 'ZZVT%%'" % mcol)]

    def mk(n, **o):
        c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', PACKER_CODE='ZZZZ', DIVISION_ID='40', **base)
        c[mcol] = 'ZZVTM%d' % n
        c.update(o)
        return ins(x, **c)

    def J(a, f):
        return [('eq', '적재 건수', "SELECT COUNT(*) FROM %s WHERE SCM_SITE_ID='ZZZZ'" % t, a), ('eq', 'PROC_FLAG', fl(x), f)]
    add(sp, 1, '대조: 대기 행은 적재됨', ln[0], "NVL(PROC_FLAG,'N') = 'N'", '시험 2행 PROC_FLAG = N', '2행 적재, PROC_FLAG YY, APPEND 처리 건수 2', B + [iso(x), mk(1), mk(2), R] + ok(sp, 2) + J('2', 'YY'))
    add(sp, 1, '대기 행이 없으면 대상 0건', ln[1], "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = Y', '적재 0, APPEND 처리 건수 0. %s(%s)' % (PUR, ln[2]), B + [iso(x), mk(1, PROC_FLAG='Y'), R] + ok(sp, 0) + J('0', 'Y'))
    add(sp, 2, 'IF_SEQ 35자도 오류 없이 처리(수정 확인)', ln[3], 'V_IF_SEQ VARCHAR2(50 CHAR) := IF_SEQ', 'IF_SEQ 35자 1행과 정상 1행', 'ERROR 로그 0건, 2행 적재, PROC_FLAG YY', B + [iso(x), mk(1), mk(2, IF_SEQ=LONG), R] + ok(sp, 2) + J('2', 'YY'))
    add(sp, 2, '같은 IF_SEQ 안에 같은 키 2행이면 ORA-30926', ln[5], 'MERGE ON 키가 원천에서 유일하지 않음', '산출에 같은 키 1행을 미리 넣고 같은 IF_SEQ, 같은 키 2행(수량 다름)', 'ERROR 와 END 로그, ROLLBACK(수량 그대로, PROC_FLAG NN)',
        B + [iso(x), ins(t, DIVISION_ID='40', CUTOFF_DATE='{D}', SCM_SITE_ID='ZZZZ', PACKER_CODE='ZZZZ', **dict({k: v for k, v in base.items() if not k.endswith('QTY') and k != 'ATTR_05'}, **{mcol: 'ZZVTM1', ('PROD_QTY' if 'PLAN' in sp else 'STOCK_QTY'): '=1'})),
             mk(1), mk(1, **{('PROD_QTY' if 'PLAN' in sp else 'STOCK_QTY'): '=20'}), R] + er(sp, '%ORA-30926%') + J('1', 'NN') + [('eq', '산출 수량', "SELECT SUM(%s) FROM %s WHERE SCM_SITE_ID='ZZZZ'" % ('PROD_QTY' if 'PLAN' in sp else 'STOCK_QTY', t), '1')])
    add(sp, 4, '사업부, 업체, 모델이 빈 행 미적재, 남은 P 행은 처리됨', ln[4] + ', 41-52', "DIVISION_ID, SCM_SITE_ID, %s IS NOT NULL / PROC_FLAG = 'P'" % mcol, '행1 %s = NULL, 행2 DIVISION_ID = NULL, 행3 PACKER_CODE = NULL, 행4 PROC_FLAG = P' % mcol, '행4 만 적재, PROC_FLAG YYYY',
        B + [iso(x), mk(1, **{mcol: None}), mk(2, DIVISION_ID=None), mk(3, PACKER_CODE=None), mk(4, PROC_FLAG='P'), R] + ok(sp, 1) + J('1', 'YYYY'))

# ---------------------------------------------------------------- SHIP_RSLT_SUM_R
SS = 'PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R'
XS = 'XIF_SCS_SHIP_RSLT_SUM_R_SN'
TS = 'SCM_DNM_SCS_SHIP_RESULT'
RS = ('run', 'BEGIN PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R; END;')
BS = [xbk(XS), ('backup', TS, "SCM_SITE_ID='ZZZZ' OR PACK_MODEL_CODE LIKE 'ZZVT%'")]
OLD = '=SYSDATE-10/1440'


def ms(n, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE=OLD, PROC_FLAG='N', PACKER_CODE='ZZZZ', DIVISION_ID='40', SHIP_DATE='{D}', TO_SITE='ZZVTSITE', PACK_MODEL_CODE='ZZVTM%d' % n, SHIP_QTY='=10', ATTR_01='1', ATTR_05='ZZVTC%d' % n)
    c.update(o)
    return ins(XS, **c)


def js(a, f):
    return [('eq', '적재 건수', "SELECT COUNT(*) FROM SCM_DNM_SCS_SHIP_RESULT WHERE SCM_SITE_ID='ZZZZ'", a), ('eq', 'PROC_FLAG', fl(XS), f)]


add(SS, 1, '대조: 받은 지 5분 지난 대기 행은 적재됨', '238-251, 256, 373', "NVL(PROC_FLAG,'N') = 'N' AND IF_RCV_DATE <= SYSDATE - 5/1440", '시험 2행 IF_RCV_DATE = 10분 전', '2행 적재, PROC_FLAG YY, APPEND 처리 건수 2', BS + [iso(XS), ms(1), ms(2), RS] + ok(SS, 2) + js('2', 'YY'))
add(SS, 1, '받은 지 5분이 안 된 행은 건너뜀', '239', 'IF_RCV_DATE <= SYSDATE - 5/1440', '시험 1행 IF_RCV_DATE = SYSDATE', '적재 0, PROC_FLAG N, APPEND 처리 건수 0', BS + [iso(XS), ms(1, IF_RCV_DATE='=SYSDATE'), RS] + ok(SS, 0) + js('0', 'N'))
add(SS, 1, '대기 행이 없으면 대상 0건', '238', "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = Y', '적재 0, APPEND 처리 건수 0. %s(382)' % PUR, BS + [iso(XS), ms(1, PROC_FLAG='Y'), RS] + ok(SS, 0) + js('0', 'Y'))
add(SS, 1, '확정 번호(ATTR_05)가 비면 적재되지 않고 N 으로 남음', '244-249', 'T.ATTR_05 = S.ATTR_05', '행1 ATTR_05 = NULL, 행2 정상', '행2 만 적재, PROC_FLAG NY. 행1 은 다음 실행에서도 N', BS + [iso(XS), ms(1, ATTR_05=None), ms(2), RS] + ok(SS, 1) + js('1', 'NY'))
add(SS, 1, '같은 키의 이전 IF_SEQ 행은 적재되지 않고 N 으로 남음', '233, 251, 376', 'R.RANK = 1', '같은 키 2행(IF_SEQ 001 수량 5, 002 수량 7)', '수량 7 로 1행 적재, PROC_FLAG NY', BS + [iso(XS), ms(1, SHIP_QTY='=5', PACK_MODEL_CODE='ZZVTM', ATTR_05='ZZVTC'), ms(2, SHIP_QTY='=7', PACK_MODEL_CODE='ZZVTM', ATTR_05='ZZVTC'), RS] + ok(SS, 1) + js('1', 'NY') + [('eq', '적재 수량', "SELECT SUM(SHIP_QTY) FROM SCM_DNM_SCS_SHIP_RESULT WHERE SCM_SITE_ID='ZZZZ'", '7')])
add(SS, 2, 'ATTR_04 가 150자를 넘으면 ORA-12899', '283, 333, 391-404', 'SCM_DNM_SCS_SHIP_RESULT.ATTRIBUTE4 VARCHAR2(150)', '행1 정상, 행2 ATTR_04 151자', 'ERROR 와 END 로그. ROLLBACK 문이 없으나 MERGE 문장 단위로 되돌아가 적재 0, PROC_FLAG NN', BS + [iso(XS), ms(1), ms(2, ATTR_04="=RPAD('Z',151,'Z')"), RS] + er(SS, '%ORA-12899%') + js('0', 'NN'))
add(SS, 4, '업체, 사업부, 출하일, 도착지, 모델이 빈 행 미적재', '244-248, 288-292', 'S.PACKER_CODE, DIVISION_ID, SHIP_DATE, TO_SITE, PACK_MODEL_CODE 동등 비교', '행1~5 에서 각각 1개 열을 NULL, 행6 정상', '행6 만 적재, PROC_FLAG NNNNNY',
    BS + [iso(XS), ms(1, PACKER_CODE=None), ms(2, DIVISION_ID=None), ms(3, SHIP_DATE=None), ms(4, TO_SITE=None), ms(5, PACK_MODEL_CODE=None), ms(6), RS] + ok(SS, 1) + js('1', 'NNNNNY'))

# ---------------------------------------------------------------- ASSY_RSLT_SUM_R, BOX_RSLT_SUM_R
SA = 'PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R'
SB = 'PR_SSP_XIF_SCS_BOX_RSLT_SUM_R'
XA = 'XIF_SCS_ASSY_RSLT_SUM_R_SN'
XB = 'XIF_SCM_SCS_BOX_RESULT_R_SN'
RA = ('run', 'BEGIN PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R; END;')
RB = ('run', 'BEGIN PR_SSP_XIF_SCS_BOX_RSLT_SUM_R; END;')
TP = ('backup', 'SCM_DNM_SCS_PROD_RESULT', "SCM_SITE_ID='ZZZZ' OR PACK_MODEL_CODE LIKE 'ZZVT%'")
LKBK = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='SCS_ASSY_PACKER'")
BA = [xbk(XA), xbk(XB), TP, LKBK]
IA = [iso(XA), iso(XB)]
LKZ = ins('SCM_ADM_LOOKUP_MASTER_DETAIL', LOOKUP_TYPE='SCS_ASSY_PACKER', SEGMENT1='40', SEGMENT2='ZZZZ', SEGMENT3='-', SEGMENT4='-', SEGMENT5='-', VALID_YN='Y', CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE')


def ma(n, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', PACKER_CODE='ZZZZ', DIVISION_ID='40', PACK_MODEL_CODE='ZZVTM%d' % n, LINE_ID='L1', PROD_DATE='{D}', PROD_QTY='=10', DEFECT_QTY='=0')
    c.update(o)
    return ins(XA, **c)


def mb(n, **o):
    c = dict(IF_SEQ='ZZVT%03d' % n, IF_TYPE='I', IF_ID='ZZVT_IF', IF_RCV_DATE='=SYSDATE', PROC_FLAG='N', PACKER_CODE='ZZZZ', DIVISION_ID='82', BOXING_DATE='{D}', PACK_MODEL_CODE='ZZVTB%d' % n, PACK_QTY='=10', ATTR_01='L1')
    c.update(o)
    return ins(XB, **c)


def jp(a, f, x):
    return [('eq', '적재 모델', "SELECT LISTAGG(PACK_MODEL_CODE,',') WITHIN GROUP(ORDER BY PACK_MODEL_CODE) FROM SCM_DNM_SCS_PROD_RESULT WHERE SCM_SITE_ID='ZZZZ'", a or '(빈 값)'), ('eq', 'PROC_FLAG', fl(x), f)]


APB = ('log', SA, 'APPEND', 2, 2)
add(SA, 1, '대조: 조립 업체(SCS_ASSY_PACKER) 대기 행은 적재되고 BOX 실행', '48-98, 143, 411, 430', 'SCS_ASSY_PACKER SEGMENT1, SEGMENT2 일치', '공통 코드 40, ZZZZ 추가, 시험 1행', '1행 적재, PROC_FLAG Y, BOX START 1건, APPEND 2건', BA + IA + [LKZ, ma(1), RA] + ok(SA, None) + [APB, ('log', SB, 'END', 1, 1)] + jp('ZZVTM1', 'Y', XA))
add(SA, 1, '대기 행이 없으면 대상 0건', '48-50', "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = Y', '적재 0. %s(416)' % PUR, BA + IA + [LKZ, ma(1, PROC_FLAG='Y'), RA] + ok(SA, 0) + [APB] + jp('', 'Y', XA))
add(SA, 2, 'IF_SEQ 35자도 오류 없이 처리(수정 확인)', '100, 430, 440-450', 'V_IF_SEQ VARCHAR2(50 CHAR) := REC.IF_SEQ', 'IF_SEQ 35자 1행과 정상 1행', 'ERROR 로그 0건, 2행 적재, PROC_FLAG YY', BA + IA + [LKZ, ma(1), ma(2, IF_SEQ=LONG), RA] + ok(SA, None) + jp('ZZVTM1,ZZVTM2', 'YY', XA))
add(SA, 2, 'BOX 오류가 나도 ASSY 는 정상 로그로 끝남', '430-437', 'PR_SSP_XIF_SCS_BOX_RSLT_SUM_R 안에서 오류를 먹음', 'BOX 시험 행 ATTR_01 31자(산출 LINE_ID 30자 초과), ASSY 정상 1행', 'BOX ERROR 1건, ASSY ERROR 0, APPEND 2건(Box 포함), ASSY 1행 적재, BOX PROC_FLAG N', BA + IA + [LKZ, ma(1), mb(2, ATTR_01='L' * 31), RA] + ok(SA, None) + [('log', SB, 'ERROR', 1, 1, '%ORA-12899%'), ('log', SA, 'APPEND', 1, 1, '%(Box)%')] + jp('ZZVTM1', 'Y', XA) + [('eq', 'BOX PROC_FLAG', fl(XB), 'N')])
add(SA, 4, '조립 업체가 아닌 행, 빈 값 행 미적재, 82 사업부 20220517 이전 행은 적재', '92-95, 178-180, 250-251, 340-342', "SCS_ASSY_PACKER / PACK_MODEL_CODE IS NOT NULL / DIVISION_ID = '82' AND PROD_DATE < '20220517'", '행1 정상, 행2 PACK_MODEL_CODE = NULL, 행3 DIVISION_ID = 41(코드 없음), 행4 82 PROD_DATE = 20220101, 행5 82 당일', '행1, 행4 만 적재, PROC_FLAG YYYYY',
    BA + IA + [LKZ, ma(1), ma(2, PACK_MODEL_CODE=None), ma(3, DIVISION_ID='41'), ma(4, DIVISION_ID='82', PROD_DATE='20220101'), ma(5, DIVISION_ID='82'), RA] + ok(SA, None) + jp('ZZVTM1,ZZVTM4', 'YYYYY', XA))

BB = [xbk(XB), TP, LKBK]
add(SB, 1, '대조: 대기 행은 적재됨', '48-51, 163, 271', "NVL(PROC_FLAG,'N') = 'N' AND BOXING_DATE >= '20220517'", '시험 1행', '1행 적재, PROC_FLAG Y, APPEND 처리 건수 1', BB + [iso(XB), mb(1), RB] + ok(SB, 1) + jp('ZZVTB1', 'Y', XB))
add(SB, 1, '대기 행이 없으면 대상 0건', '50', "NVL(PROC_FLAG,'N') = 'N'", '시험 1행 PROC_FLAG = Y', '적재 0, APPEND 처리 건수 0. %s(276)' % PUR, BB + [iso(XB), mb(1, PROC_FLAG='Y'), RB] + ok(SB, 0) + jp('', 'Y', XB))
add(SB, 1, '포장일이 20220517 이전이거나 비면 건너뜀', '51', "BOXING_DATE >= V_BOXING_DATE", '행1 BOXING_DATE = 20220516, 행2 NULL', '적재 0, PROC_FLAG NN', BB + [iso(XB), mb(1, BOXING_DATE='20220516'), mb(2, BOXING_DATE=None), RB] + ok(SB, 0) + jp('', 'NN', XB))
add(SB, 2, 'IF_SEQ 35자도 오류 없이 처리(수정 확인)', '119, 284-295', 'V_IF_SEQ VARCHAR2(50 CHAR) := REC.IF_SEQ', 'IF_SEQ 35자 1행과 정상 1행', 'ERROR 로그 0건, 2행 적재, PROC_FLAG YY', BB + [iso(XB), mb(1), mb(2, IF_SEQ=LONG), RB] + ok(SB, 2) + jp('ZZVTB1,ZZVTB2', 'YY', XB))
add(SB, 4, '조립 업체 행, 빈 값 행 미적재', '105-110, 199-201', 'NOT EXISTS SCS_ASSY_PACKER / PACK_MODEL_CODE IS NOT NULL', '행1 정상, 행2 DIVISION_ID = 40(조립 업체 코드 있음), 행3 PACK_MODEL_CODE = NULL', '행1 만 적재, PROC_FLAG YYY', BB + [iso(XB), LKZ, mb(1), mb(2, DIVISION_ID='40'), mb(3, PACK_MODEL_CODE=None), RB] + ok(SB, 1) + jp('ZZVTB1', 'YYY', XB))
