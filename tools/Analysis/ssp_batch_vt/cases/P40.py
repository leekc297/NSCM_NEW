# -*- coding: utf-8 -*-
"""소형 셀(40). 시험 법인 = 가짜 법인 ZZZZ, 사이트 ZZPL4(40, PLANT, A). PLAN_40, CONFIRM_BATCH_40 은 법인 사이트만 처리하므로 실제 법인 자료는 바뀌지 않음
BALANCE 는 인자가 없어 전일 시험 계획 버전(ZZVT41)을 최신 버전으로 만들어 격리. 전일 실제 버전이 있으면 그 행도 같이 백업"""
PL = 'PR_SSP_ANL_SHIP_PLAN_40'
BA = 'PR_SSP_ANL_SHIP_PLAN_40_BALANCE'
CB = 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_40'
RPL = ('run', "BEGIN PR_SSP_ANL_SHIP_PLAN_40('40','ZZZZ'); END;")
RBA = ('run', "BEGIN PR_SSP_ANL_SHIP_PLAN_40_BALANCE; END;")
RCB = ('run', "BEGIN PR_SSP_ANL_SHIP_CONFIRM_BATCH_40('40','ZZZZ'); END;")
BW = {
 'SSP_ANL_SHIP_PLAN_40': "DIVISION_ID='40' AND PLAN_START_YYYYMMDD IN ('{D}','{D-1}')",
 'SCM_MST_PLAN': "DIVISION_ID='40' AND PLAN_CYCLE='DAILY' AND (PLAN_ID LIKE 'ZZVT%' OR PLAN_NAME IN ('{D}','VT{D}'))",
 'SCM_MST_PLAN_DETAIL': "DIVISION_ID='40' AND (PLAN_ID LIKE 'ZZVT%' OR PLAN_ID='/')",
 'SCM_ADM_LOOKUP_MASTER_DETAIL': "LOOKUP_TYPE IN ('CELL_SHIP_FROM_TO','POUCH_WH_IN_DAY') OR (LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT4='ZZZZ') OR (LOOKUP_TYPE='TIME_ZONE' AND SEGMENT1='ZZZZZZZZZZZZ')",
 'SSP_ANL_OWMS_STOCK_C': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_ANL_TCO_STOCK_C': "SCM_SITE_ID LIKE 'ZZPL4%'",
 'SSP_ANL_HOLD_STOCK': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_ANL_FORMATION_C': "PLANT_SITE_ID LIKE 'ZZPL4%'",
 'SSP_ANL_MES_FCS_STOCK_40_C': "DIVISION_ID='40' AND PLAN_START_YYYYMMDD IN ('{D}','{D-1}') AND FROM_SITE LIKE 'ZZPL4%'",
 'SCM_MST_SITE': "SCM_SITE_ID LIKE 'ZZPL4%' OR SCM_SITE_ID LIKE 'ZZSAL4%'",
 'SCP_MST_BOD': "BOD_ID LIKE 'ZZBOD4%'",
 'SCP_MST_FINAL_ITEM': "DIVISION_ID='40' AND ITEM_ID LIKE 'ZZ%'",
 'SCM_MST_ITEM_SN': "COMPANY_ID='ZZZZ'",
 'DM_PLN_SHIPMENT_REQ': "PLANT_SITE_ID LIKE 'ZZPL4%'",
 'SCP_MST_SHIPMENT_LOT_SIZE': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_DNM_OWMS_STOCK': "ITEM_ID LIKE 'ZZM%'",
 'SSP_DNM_STOCK_C': "COMPANY_ID='ZZZZ'",
 'SSP_DNM_GMES_STOCK_40': "COMPANY_ID='ZZZZ'",
 'SSP_ANL_SHIP_CONFIRM': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_ANL_SHIP_CONFIRM_H': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_ANL_SHIP_CONFIRM_ROUTE': "CONFIRM_ID LIKE 'C{D}%'",
 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_ANL_SHIP_PLAN_PACK_REQ': "FROM_SITE LIKE 'ZZPL4%'",
 'SSP_MST_MODEL_USER': "FROM_SITE LIKE 'ZZPL4%'",
 'SCP_ANL_SHIPMENT_PLAN_SEMI': "DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE LIKE 'ZZPL4%'",
}
OPL = ['SSP_ANL_SHIP_PLAN_40', 'SCM_MST_PLAN', 'SCM_MST_PLAN_DETAIL', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'SSP_ANL_OWMS_STOCK_C', 'SSP_ANL_TCO_STOCK_C', 'SSP_ANL_HOLD_STOCK', 'SSP_ANL_FORMATION_C', 'SSP_ANL_MES_FCS_STOCK_40_C']
OCB = ['SSP_ANL_SHIP_PLAN_40', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'DM_PLN_SHIPMENT_REQ', 'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_H', 'SSP_ANL_SHIP_CONFIRM_ROUTE', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN']


def bk(*t):
    out = []
    for x in t:
        for y in (x if isinstance(x, list) else [x]):
            if ('backup', y, BW[y]) not in out:
                out.append(('backup', y, BW[y]))
    return out


def lit(v):
    if v is None:
        return 'NULL'
    if isinstance(v, (int, float)):
        return str(v)
    return v[1:] if v.startswith('=') else "'" + v + "'"


def ins(t, **k):
    return ('dml', 'INSERT INTO %s (%s) VALUES (%s)' % (t, ','.join(k), ','.join(lit(v) for v in k.values())))


AUD4 = dict(CREATED_BY='VT', CREATION_DATE='=SYSDATE', LAST_UPDATED_BY='VT', LAST_UPDATE_DATE='=SYSDATE')
VROUTE = ('var', 'ROUTE', "SELECT TO_CHAR(MIN(ROUTE_ID)) FROM SCP_MST_DISTRIBUTION_ROUTE WHERE VALID_YN='Y' AND TRANSPORT_MODE='SEA'")
VINC = ('var', 'INC', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='INCOTERMS' AND VALID_YN='Y'")
VMOD = ('var', 'MOD', "SELECT MAX(MODELING_ID) FROM SCM_MST_MODELING WHERE DIVISION_ID='40' AND PLAN_CYCLE='DAILY'")
VCELL = ('var', 'CELL', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='CELL_TYPE_CODE' AND VALID_YN='Y' AND SEGMENT3='P' AND LENGTH(SEGMENT1)=1")
VLY = ('var', 'LY', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='LOT_ID_YEAR' AND VALID_YN='Y' AND SEGMENT2=SUBSTR('{D+1}',1,4)")
VLM = ('var', 'LM', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='LOT_ID_MONTH' AND VALID_YN='Y' AND SEGMENT2=SUBSTR('{D+1}',5,2)")
VDD = ('var', 'DD', "SELECT SUBSTR('{D+1}',7,2) FROM DUAL")


def site(sid='ZZPL4', typ='PLANT', op='A', comp='ZZZZ', frozen=3, valid='Y', plant='ZZP4'):
    return ins('SCM_MST_SITE', DIVISION_ID='40', SCM_SITE_ID=sid, PLANT_ID=plant, OPERATION_GROUP=op, SITE_DESCRIPTION=sid, SITE_TYPE=typ, COUNTRY='KR', VMI_YN='N', VALID_YN=valid,
               OSP_YN='N', SHIP_FROZEN=frozen, COMPANY_ID=comp, SITE_ID='ZZS', LOGISTIC_PLANT_ID=plant, **AUD4)


SAL = site('ZZSAL4', 'SALES', 'P', 'ZZZY', 0, plant='ZZSB')


def bod(bid='ZZBOD4', fr='ZZPL4'):
    return ins('SCP_MST_BOD', BOD_ID=bid, DIVISION_ID='40', FROM_SITE=fr, TO_SITE='ZZSAL4', INCOTERMS='{INC}', PRIORITY=1, ROUTE_ID="=TO_NUMBER('{ROUTE}')", VALID_YN='Y', CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE')


def fitem(i, cell='C', tco='N'):
    return ins('SCP_MST_FINAL_ITEM', DIVISION_ID='40', ITEM_ID=i, OPERATION_GROUP='A', CELL_TYPE_GROUP_CODE=cell, TCO_CELL_YN=tco, CREATED_BY='VT', CREATION_DATE='=SYSDATE')


def item(i, op='A'):
    return ins('SCM_MST_ITEM_SN', COMPANY_ID='ZZZZ', DIVISION_ID='40', SITE_ID='ZZS', ITEM_ID=i, SCP_OPERATION_GROUP=op, INSERT_TIME='=SYSDATE', UPDATE_TIME='=SYSDATE')


def req(i, day, qty, fr='ZZPL4', b='ZZBOD4', meas='SHIP_REQ', a10=None):
    return ins('DM_PLN_SHIPMENT_REQ', DIVISION_ID='40', PROJECT_CODE='-', SCM_SITE_ID='ZZSAL4', ITEM_ID=i, FCST_TYPE='ZF', INCOTERMS='{INC}', TRANSPORT_MODE='SEA', BOD_ID=b, MEASURE=meas,
               PLANT_SITE_ID=fr, SITE_TYPE='SALES', YYYYMMDD=day, QTY=qty, ATTRIBUTE10=a10, **AUD4)


def conf(cid, i, day, qty, ch='C', biz='A'):
    return ins('SSP_ANL_SHIP_CONFIRM', CONFIRM_ID=cid, CHANGE_TYPE=ch, SHIPMENT_STATUS='C', DIVISION_ID='40', PLAN_START_YYYYMMDD='{D-5}', PLAN_TYPE='SP', SEQ=1, ITEM_ID=i, FROM_SITE='ZZPL4', TO_SITE='ZZSAL4',
               YYYYMMDD=day, QTY=qty, PLANNED_QTY=qty, BOD_ID='ZZBOD4', ROUTE_ID="=TO_NUMBER('{ROUTE}')", BIZ_TYPE=biz, PROJECT_CODE='-', FCST_TYPE='ZF', INCOTERMS='{INC}', TRANSPORT_MODE='SEA',
               ETD_DATE=day, ETA_DATE=day, FCST_ETD_DATE=day, FCST_ETA_DATE=day, FROM_SITE_COMPANY_ID='ZZZZ', TO_SITE_COMPANY_ID='ZZZY', **AUD4)


def p40(i, meas, day, qty, start='{D-1}', a10=None, to='-'):
    return ins('SSP_ANL_SHIP_PLAN_40', DIVISION_ID='40', PLAN_START_YYYYMMDD=start, PLAN_TYPE='SP', SEQ=1, ITEM_ID=i, FROM_SITE='ZZPL4', TO_SITE=to, MEASURE=meas, YYYYMMDD=day, BOD_ID='-', QTY=qty,
               INCOTERMS='-', TRANSPORT_MODE='-', PROJECT_CODE='-', FCST_TYPE='-', CONFIRM_ID='-', ATTRIBUTE10=a10, **AUD4)


def look(t, s1, s2='-', s3='-', s4='-', s5='-', a1=None, valid='Y'):
    return ins('SCM_ADM_LOOKUP_MASTER_DETAIL', LOOKUP_TYPE=t, SEGMENT1=s1, SEGMENT2=s2, SEGMENT3=s3, SEGMENT4=s4, SEGMENT5=s5, ATTRIBUTE1=a1, VALID_YN=valid, CREATED_BY='VT', CREATION_DATE='=SYSDATE', LAST_UPDATED_BY='VT', LAST_UPDATE_DATE='=SYSDATE')


def mplan(pid='ZZVT40', name='{D}'):
    return ins('SCM_MST_PLAN', DIVISION_ID='40', PLAN_CYCLE='DAILY', PLAN_ID=pid, PLAN_NAME=name, HORIZON_START_DATE=name, HORIZON_END_DATE='{D+90}', **AUD4)


def mdet(pid, status):
    return ins('SCM_MST_PLAN_DETAIL', MODELING_ID='{MOD}', DIVISION_ID='40', PLAN_ID=pid, PLAN_SEQ=1, PLAN_TYPE='SP', PLAN_STATUS=status, RUN_TYPE='PROD', BASE_SEQ=1, DISPLAY_YN='Y', UI_DISPLAY_YN='Y', CONFIRM_FLAG='Y', ACTIVE_FLAG='Y', **AUD4)


def gmes(lot, qty, av='Y', day='{D}', a4=None, qrel=None, i='ZZM1'):
    return ins('SSP_DNM_GMES_STOCK_40', DIVISION_ID='40', COMPANY_ID='ZZZZ', FROM_SITE='ZZPL4', YYYYMMDD=day, AVAILABLE_YN=av, ITEM_ID=i, LOT_ID=lot, LOT_QTY=qty, QMS_HOLD_RELEASE=qrel, ATTRIBUTE4=a4)


def owms(day, pal, i='ZZM1'):
    return ins('SSP_DNM_OWMS_STOCK', CUTOFF_DATE=day, DIVISION_ID='40', ITEM_ID=i, PALLET_ID=pal, STOCK_QTY=7, AVAILABLE_QTY=7, BLOCK_QTY=0, LONG_QTY=0, PROD_GROUP='40', LOT_ID='ZZLOT', PLANT_ID='ZZP4', GRADE='-', PACKING_STATUS='-',
               STOCK_STATUS='-', STORAGE_ID='ZZST', CUSTOMER_CODE='-', LOT_DATE='{D}', SOC='-', CAPACITY_GRADE='-', ORIGIN_FROM_DIVISION_ID='40', **AUD4)


def owmsc(pal, qty, start='{D}', i='ZZM1'):
    return ins('SSP_ANL_OWMS_STOCK_C', DIVISION_ID='40', PLAN_START_YYYYMMDD=start, PLAN_TYPE='SP', SEQ=1, FROM_SITE='ZZPL4', ITEM_ID=i, PALLET_ID=pal, STOCK_QTY=qty, AVAILABLE_QTY=qty, PROD_GROUP='40', LOT_ID='ZZLOT', PLANT_ID='ZZP4',
               GRADE='-', PACKING_STATUS='-', STOCK_STATUS='-', STORAGE_ID='ZZST', CUSTOMER_CODE='-', LOT_DATE='{D}', SOC='-', CAPACITY_GRADE='-', ORIGIN_FROM_DIVISION_ID='40')


def stockc(days, qty, i='ZZM1'):
    return ins('SSP_DNM_STOCK_C', COMPANY_ID='ZZZZ', DIVISION_ID='40', PLANT_ID='ZZP4', STORAGE_ID='B100', CUTOFF_DATE='=SYSDATE-%d' % days, STOCK_TYPE='INVENTORY', ITEM_ID=i, SCM_SITE_ID='ZZPL4', SITE_ID='ZZS', SSP_QTY=qty)


def mfc(i, lot, qty, av='Y', ch='N'):
    return ins('SSP_ANL_MES_FCS_STOCK_40_C', DIVISION_ID='40', PLAN_START_YYYYMMDD='{D-1}', PLAN_TYPE='SP', SEQ=1, FROM_SITE='ZZPL4', ITEM_ID=i, LOT_ID=lot, LOT_QTY_MES=qty, AVAILABLE_YN=av, SUM_DATE='{D-1}', CHANGE_STATUS=ch)


def semi(i, to):
    return ins('SCP_ANL_SHIPMENT_PLAN_SEMI', DIVISION_ID='40', PLAN_START_YYYYMMDD='{D}', PLAN_TYPE='ZZ', SEQ=1, OPERATION_GROUP='A', ITEM_ID=i, FROM_SITE='ZZPL4', TO_SITE=to, BOD_ID=to, MEASURE='SHIP_PLAN', YYYYMMDD='{D+1}', QTY=1,
               ORIGIN_FROM_DIVISION_ID='40', ORIGIN_TO_DIVISION_ID='40', **AUD4)


TCOERR = [site(), item('ZZM' + '9' * 57), stockc(1, 5, 'ZZM' + '9' * 57)]
LOT0 = ins('SCP_MST_SHIPMENT_LOT_SIZE', DIVISION_ID='40', OPERATION_GROUP='A', FROM_SITE='ZZPL4', TO_SITE='ZZSAL4', ITEM_ID='ZZM1', TRANSPORT_MODE='SEA', LOT_SIZE=0, VALID_YN='Y', SPLIT_YN='Y', **AUD4)
TZ = look('TIME_ZONE', 'ZZZZZZZZZZZZ', 'VT', 'KR', valid='N')
FXC = [VROUTE, VINC]
CBF = ['SCM_MST_SITE', 'SCP_MST_BOD']
S40 = "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}'"
DET = "SELECT COUNT(*) FROM SCM_MST_PLAN_DETAIL WHERE DIVISION_ID='40' AND CREATION_DATE>=TO_DATE('{D}','YYYYMMDD')"
BAL = "SELECT COUNT(*)||'/'||TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40'"


def q40(i, meas, day=None, start='{D-1}'):
    return "SELECT TO_CHAR(SUM(QTY)) FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='%s' AND FROM_SITE='ZZPL4' AND ITEM_ID='%s' AND MEASURE='%s'%s" % (start, i, meas, " AND YYYYMMDD='%s'" % day if day else '')


def a10(i):
    return "SELECT NVL(MAX(CASE WHEN ATTRIBUTE10 LIKE 'C{D}%' THEN 'C' ELSE ATTRIBUTE10 END),'-') FROM DM_PLN_SHIPMENT_REQ WHERE DIVISION_ID='40' AND PLANT_SITE_ID LIKE 'ZZPL4%' AND ITEM_ID='" + i + "'"


CASES = [
 # 1 건너뜀
 dict(id='P40-01', sp=PL, kind=1, title='당일 계획이 이미 있으면 바로 끝남', line='194-201, 232-233', cond='V_PLAN_CNT > 0', force="당일 SHIP_CONFIRM 행(ATTRIBUTE10 = ZZZZ) 1건 추가", expect='START 로그 없음, 당일 계획 건수와 계획 상세 변화 없음',
      steps=bk(OPL) + [p40('ZZM1', 'SHIP_CONFIRM', '{D}', 1, '{D}', 'ZZZZ'), mplan(), ('snap', '당일 계획 상세', DET), ('snap', '당일 계획 건수', S40), RPL, ('raised', None), ('log', PL, 'START', 0, 0), ('log', PL, 'ERROR', 0, 0), ('same', '당일 계획 건수', S40), ('same', '당일 계획 상세', DET)]),
 dict(id='P40-02', sp=PL, kind=1, title='I/F 재고 점검(IF_STOCK_CHECK PLAN_40)을 통과하지 못하면 바로 끝남', line='204-226, 232-233', cond="V_STOCK_CNT > 0 (통과 = SEGMENT5 당일 AND ATTRIBUTE1 = 'Y')", force='ZZZZ 점검 2행 중 1행 ATTRIBUTE1 = N', expect='START 로그 없음, 당일 계획 건수와 계획 상세 변화 없음',
      steps=bk(OPL) + [look('IF_STOCK_CHECK', 'PLAN_40', 'MES_F', '40', 'ZZZZ', '{D}', 'Y'), look('IF_STOCK_CHECK', 'PLAN_40', 'OWMS', '40', 'ZZZZ', '{D}', 'N'), mplan(), ('snap', '당일 계획 상세', DET), ('snap', '당일 계획 건수', S40), RPL, ('raised', None),
          ('log', PL, 'START', 0, 0), ('log', PL, 'ERROR', 0, 0), ('same', '당일 계획 건수', S40), ('same', '당일 계획 상세', DET)]),
 dict(id='P40-03', sp=CB, kind=1, title='당일 계획이 이미 있으면 확정하지 않고 바로 끝남', line='91-101', cond='PLAN_CNT > 0', force='당일 SHIP_CONFIRM 행(ATTRIBUTE10 = ZZZZ) 1건과 확정 대상 요청 1건 추가', expect='START 로그 없음, 요청 ATTRIBUTE10 빈 값, 확정 0건',
      steps=FXC + bk(OCB, CBF) + [site(), SAL, bod(), req('ZZM1', '{D+2}', 10), p40('ZZM9', 'SHIP_CONFIRM', '{D}', 1, '{D}', 'ZZZZ'), RCB, ('raised', None), ('log', CB, 'START', 0, 0), ('eq', '요청 확정 번호', a10('ZZM1'), '-'),
          ('eq', '확정 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE='ZZPL4'", '0')]),
 dict(id='P40-04', sp=BA, kind=1, title='확정된 계획 버전이 없으면 갱신 0건으로 정상 종료', line='85-106', cond="SSP_PLAN_VERSION_V PLAN_TYPE = 'SP' AND CONFIRM_FLAG = 'Y' AND PLAN_START < 당일", force='40 사업부 SP 계획 상세 CONFIRM_FLAG 를 전부 N', expect='START, TXN, END 로그, ERROR 없음, SHIP_PLAN_40 변화 없음',
      steps=[('backup', 'SCM_MST_PLAN_DETAIL', "DIVISION_ID='40' AND PLAN_TYPE='SP'")] + [('snap', '계획 건수와 마지막 변경', BAL), ('dml', "UPDATE SCM_MST_PLAN_DETAIL SET CONFIRM_FLAG='N' WHERE DIVISION_ID='40' AND PLAN_TYPE='SP' AND CONFIRM_FLAG='Y'"),
          ('eq', '남은 버전 0', "SELECT COUNT(*) FROM SSP_PLAN_VERSION_V WHERE DIVISION_ID='40' AND PLAN_TYPE='SP' AND CONFIRM_FLAG='Y'", '0'), RBA, ('raised', None), ('log', BA, 'START', 1, 1), ('log', BA, 'TXN', 1, 1), ('log', BA, 'END', 1, 1), ('log', BA, 'ERROR', 0, 0), ('same', '계획 건수와 마지막 변경', BAL)]),
 dict(id='P40-05', sp=PL, kind=1, title='당일 OWMS, TCO 재고 사본이 있으면 다시 만들지 않음', line='478-493, 615-629', cond='V_OWMS_COUNT = 0, V_TCO_COUNT = 0', force='사본 각 1건(수량 3)을 먼저 넣고 원천 재고 추가', expect='사본 수량 3 그대로, 원천 재고 미반영, 정상 종료',
      steps=FXC + [VMOD] + bk(OPL, CBF, 'SCP_MST_FINAL_ITEM', 'SCM_MST_ITEM_SN', 'DM_PLN_SHIPMENT_REQ', 'SSP_DNM_OWMS_STOCK', 'SSP_DNM_STOCK_C') + [site(), SAL, bod(), fitem('ZZM1'), item('ZZM1'), req('ZZM1', '{D+5}', 100), mplan(), owmsc('ZZKEEP', 3), owms('{D-1}', 'ZZNEW'),
          ins('SSP_ANL_TCO_STOCK_C', DIVISION_ID='40', PLAN_START_YYYYMMDD='{D}', PLAN_TYPE='SP', SEQ=1, SCM_SITE_ID='ZZPL4', ITEM_ID='ZZM1', QTY=3), stockc(1, 9), RPL, ('raised', None), ('log', PL, 'ERROR', 0, 0), ('log', PL, 'END', 1, 1),
          ('eq', 'OWMS 사본', "SELECT LISTAGG(PALLET_ID||STOCK_QTY,',') WITHIN GROUP(ORDER BY PALLET_ID) FROM SSP_ANL_OWMS_STOCK_C WHERE FROM_SITE='ZZPL4'", 'ZZKEEP3'), ('eq', 'TCO 사본', "SELECT SUM(QTY) FROM SSP_ANL_TCO_STOCK_C WHERE SCM_SITE_ID='ZZPL4'", '3'),
          ('eq', '계획 상태', "SELECT MAX(PLAN_STATUS) FROM SCM_MST_PLAN_DETAIL WHERE PLAN_ID='ZZVT40'", '1'), ('eq', '출하요청', q40('ZZM1', 'SHIP_REQ', start='{D}'), '100')]),

 # 2 오류
 dict(id='P40-11', sp=PL, kind=2, title='당일 일 계획(SCM_MST_PLAN)이 없음', line='256-291, 3481-3489, 3523', cond='V_PLAN_ID NULL', force='당일 DAILY 계획 PLAN_NAME 을 VT 로 바꿈', expect='계획 상세 적재 오류로 ERROR 로그, 문자 52, 계획 상세와 계획 생성 없음(AS-IS PLAN_ID NOT NULL)',
      steps=FXC + bk(OPL, CBF, 'SCP_MST_FINAL_ITEM', 'DM_PLN_SHIPMENT_REQ') + [('dml', "UPDATE SCM_MST_PLAN SET PLAN_NAME='VT{D}' WHERE DIVISION_ID='40' AND PLAN_CYCLE='DAILY' AND PLAN_NAME='{D}'", 0), site(), SAL, bod(), fitem('ZZM1'), req('ZZM1', '{D+5}', 100), RPL, ('raised', None), ('log', PL, 'START', 1, 1), ('log', PL, 'ERROR', 1, 1, '%ORA-20001%PLAN_ID%'), ('log', PL, 'END', 0, 0), ('sms', 1, 1),
          ('eq', '빈 PLAN_ID 계획 상세', "SELECT COUNT(*) FROM SCM_MST_PLAN_DETAIL WHERE DIVISION_ID='40' AND PLAN_ID='/'", '0'), ('eq', '출하요청 계획', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE='ZZPL4'", '0')]),
 dict(id='P40-12', sp=PL, kind=2, title='TCO 재고 품목 코드 60자(첫 실행, 계획 상세 없음)', line='644-688, 3523-3554', cond='WHEN OTHERS', force='SSP_DNM_STOCK_C 품목 60자 1건', expect='ORA-12899 ERROR 로그, 이번에 만든 계획 상세도 되돌려져 PLAN_STATUS -1 기록 0건, 문자 52',
      steps=bk(OPL, 'SCM_MST_SITE', 'SCM_MST_ITEM_SN', 'SSP_DNM_STOCK_C') + TCOERR + [mplan(), RPL, ('raised', None), ('log', PL, 'ERROR', 1, 1, '%ORA-12899%'), ('log', PL, 'END', 0, 0), ('sms', 1, 1), ('eq', '계획 상세 0건', "SELECT COUNT(*) FROM SCM_MST_PLAN_DETAIL WHERE PLAN_ID='ZZVT40'", '0')]),
 dict(id='P40-13', sp=PL, kind=2, title='MES 재고 ATTRIBUTE4 가 숫자가 아님', line='1026, 3523-3554', cond='TO_NUMBER(A.ATTRIBUTE4)', force="SSP_DNM_GMES_STOCK_40.ATTRIBUTE4 = 'X' 1건, 계획 상세 1건을 먼저 둠", expect='ORA-01722 ERROR 로그, 되돌림, 계획 상세 PLAN_STATUS = -1, 문자 52',
      steps=[VMOD] + bk(OPL, 'SCM_MST_SITE', 'SSP_DNM_GMES_STOCK_40') + [site(), gmes('ZZLOT001', 10, a4='X'), mplan(), mdet('ZZVT40', '0'), RPL, ('raised', None), ('log', PL, 'ERROR', 1, 1, '%ORA-01722%'), ('log', PL, 'END', 0, 0), ('sms', 1, 1),
          ('eq', '계획 상태', "SELECT MAX(PLAN_STATUS) FROM SCM_MST_PLAN_DETAIL WHERE PLAN_ID='ZZVT40'", '-1')]),
 dict(id='P40-14', sp=BA, kind=2, title='POUCH_WH_IN_DAY 일수가 숫자가 아님', line='524, 762-785', cond='TO_NUMBER(D.SEGMENT2)', force="시험 계획 버전 전일, 입고 1건, 공통 코드 POUCH_WH_IN_DAY ZZP SEGMENT2 = 'X'", expect='ORA-01722 ERROR 로그, 되돌림, 문자 없음',
      steps=[VMOD, VCELL] + bk('SSP_ANL_SHIP_PLAN_40', 'SCM_MST_PLAN', 'SCM_MST_PLAN_DETAIL', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'SCP_MST_FINAL_ITEM') + [mplan('ZZVT41', '{D-1}'), mdet('ZZVT41', '1'), fitem('ZZP001', '{CELL}'), p40('ZZP001', 'WH_IN', '{D}', 10), p40('ZZP001', 'WH_STOCK', '{D}', 1),
          look('POUCH_WH_IN_DAY', 'ZZP', 'X'), RBA, ('raised', None), ('log', BA, 'START', 1, 1), ('log', BA, 'ERROR', 1, 1, '%ORA-01722%'), ('log', BA, 'END', 0, 0), ('sms', 0, 0), ('eq', '재고 그대로', q40('ZZP001', 'WH_STOCK', '{D}'), '1')]),
 dict(id='P40-15', sp=CB, kind=2, title='TIME_ZONE 코드 12자', line='198, 1440-1462', cond='WHEN OTHERS', force='공통 코드 TIME_ZONE KR 에 SEGMENT1 12자 행 추가, 확정 대상 1건, 앞 확정과 같은 키 1건', expect='ORA-06502 ERROR 로그, 앞 UPDATE 까지 되돌림, 예외와 문자 없음',
      steps=FXC + bk(OCB, CBF) + [site(), SAL, bod(), req('ZZM1', '{D+2}', 10), req('ZZM2', '{D+2}', 10), conf('ZZC41', 'ZZM2', '{D+2}', 10), TZ, RCB, ('raised', None), ('log', CB, 'ERROR', 1, 1, '%ORA-06502%'), ('log', CB, 'END', 0, 0), ('sms', 0, 0),
          ('eq', '요청 확정 번호', a10('ZZM1') , '-'), ('eq', '앞 확정 반영 되돌림', a10('ZZM2'), '-')]),
 dict(id='P40-16', sp=CB, kind=2, title='LOT_SIZE = 0', line='439, 1440', cond='CEIL(R.QTY/NVL(L.LOT_SIZE, R.QTY))', force='확정 대상 키 LOT_SIZE = 0, SPLIT_YN = Y', expect='ORA-01476 ERROR 로그, 되돌림',
      steps=FXC + bk(OCB, CBF, 'SCP_MST_SHIPMENT_LOT_SIZE') + [site(), SAL, bod(), req('ZZM1', '{D+2}', 10), LOT0, RCB, ('raised', None), ('log', CB, 'ERROR', 1, 1, '%ORA-01476%'), ('log', CB, 'END', 0, 0), ('eq', '요청 확정 번호', a10('ZZM1'), '-')]),

 # 3 알림
 dict(id='P40-31', sp=PL, kind=3, title='오류 시 문자 52 호출', line='3561-3562', cond='WHEN OTHERS', force='SSP_DNM_STOCK_C 품목 60자 1건', expect='문자 배치 1회', sends='문자 52. 수신자 차단으로 적재 0건',
      steps=bk(OPL, 'SCM_MST_SITE', 'SCM_MST_ITEM_SN', 'SSP_DNM_STOCK_C') + TCOERR + [mplan(), RPL, ('raised', None), ('log', PL, 'ERROR', 1, 1), ('sms', 1, 1)]),
 dict(id='P40-32', sp=CB, kind=3, title='오류 시 문자 45 호출은 주석', line='1459-1460', cond='WHEN OTHERS', force='확정 대상 키 LOT_SIZE = 0', expect='ERROR 로그 1건, 문자 배치 0회',
      steps=FXC + bk(OCB, CBF, 'SCP_MST_SHIPMENT_LOT_SIZE') + [site(), SAL, bod(), req('ZZM1', '{D+2}', 10), LOT0, RCB, ('raised', None), ('log', CB, 'ERROR', 1, 1), ('sms', 0, 0)]),

 # 4 제외
 dict(id='P40-61', sp=PL, kind=4, title='계획에서 빠지는 요청, 확정, 품목, 재고', line='525-539, 669, 1048, 1318-1328, 1353, 1466-1471, 1510-1518, 2132, 2363-2372, 2429-2442, 3465',
      cond='QTY, 기간, MEASURE, OPERATION_GROUP, CHANGE_TYPE, BIZ_TYPE, ATTRIBUTE10, 확정구간, VALID_YN, LOT_QTY, FINAL_ITEM', force='정상 행과 조건을 벗어난 행을 같이 넣음. OWMS 원천은 3일 전 1건, TCO 원천은 6일 전 1건',
      expect='정상 행만 SSP_ANL_SHIP_PLAN_40 에 남음. OWMS 는 마지막 CUTOFF 로 대체, TCO 0건',
      steps=FXC + [VMOD, VLY, VLM, VDD] + bk(OPL, CBF, 'SCP_MST_FINAL_ITEM', 'SCM_MST_ITEM_SN', 'DM_PLN_SHIPMENT_REQ', 'SSP_DNM_OWMS_STOCK', 'SSP_DNM_STOCK_C', 'SSP_DNM_GMES_STOCK_40', 'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_PLAN_PACK_REQ', 'SSP_MST_MODEL_USER') + [
          site(), site('ZZPL4E', op='E', plant='ZZPE'), SAL, bod(), bod('ZZBOD4E', 'ZZPL4E'), fitem('ZZM1'), fitem('ZZM2'), fitem('ZZM3'), fitem('ZZM4'), item('ZZM1'), mplan(),
          req('ZZM1', '{D+5}', 100), req('ZZM1', '{D+6}', 9, a10='X'), req('ZZM1', '{D+2}', 4), req('ZZM1', '{D+7}', 0), req('ZZM1', '{D-2}', 1000), req('ZZM1', '{D+85}', 2000), req('ZZM1', '{D+8}', 3000, meas='ZZM'),
          req('ZZM4', '{D+5}', 100, fr='ZZPL4E', b='ZZBOD4E', a10='X'), req('ZZM9', '{D+5}', 100),
          conf('ZZC41', 'ZZM1', '{D}', 30), conf('ZZC42', 'ZZM1', '{D+1}', 70, 'N'), conf('ZZC43', 'ZZM1', '{D+1}', 5, 'C', 'E'), conf('ZZC44', 'ZZM1', '{D+1}', 0), conf('ZZC45', 'ZZM1', '{D-2}', 11)] + [
          ins('SSP_ANL_SHIP_PLAN_PACK_REQ', DIVISION_ID='40', MODEL_TYPE='ZZ', MODEL_ID='ZZM1', FROM_SITE='ZZPL4', TO_SITE='ZZSAL4', SHIPTO_CODE='-', YYYYMMDD=d, BOD_ID='ZZBOD4', QTY=n, INCOTERMS='{INC}', TRANSPORT_MODE='SEA', REMARK='-') for d, n in (('{D+9}', 6), ('{D+10}', 0))] + [
          ins('SSP_MST_MODEL_USER', DIVISION_ID='40', FROM_SITE='ZZPL4', ITEM_ID=i, USER_ID='VT', VALID_YN=v) for i, v in (('ZZM2', 'Y'), ('ZZM3', 'N'))] + [
          owms('{D-3}', 'ZZOLD'), stockc(6, 9), gmes('ZZZ{LY}{LM}{DD}A', 11, 'N', qrel='{D+3}'), gmes('ZZZ{LY}{LM}{DD}B', 5, 'N'), gmes('ZZZ{LY}{LM}{DD}C', 0, 'N', qrel='{D+3}'), gmes('ZZZ{LY}{LM}{DD}D', 8), gmes('ZZZ{LY}{LM}{DD}E', 16, 'N', '{D-1}'),
          RPL, ('raised', None), ('log', PL, 'ERROR', 0, 0), ('log', PL, 'END', 1, 1),
          ('eq', '출하요청', q40('ZZM1', 'SHIP_REQ', start='{D}'), '119'), ('eq', '출하확정', q40('ZZM1', 'SHIP_CONFIRM', start='{D}'), '130'), ('eq', '보류', q40('ZZM1', 'MES_FCS_HOLD', start='{D}'), '16'), ('eq', '보류 해제', q40('ZZM1', 'MES_FCS_RELEASE', start='{D}'), '11'),
          ('eq', '나온 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM (SELECT DISTINCT ITEM_ID FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE LIKE 'ZZPL4%')", 'ZZM1,ZZM2'),
          ('eq', 'OWMS 대체', "SELECT LISTAGG(PALLET_ID,',') WITHIN GROUP(ORDER BY PALLET_ID) FROM SSP_ANL_OWMS_STOCK_C WHERE FROM_SITE='ZZPL4' AND PLAN_START_YYYYMMDD='{D}'", 'ZZOLD'), ('eq', 'TCO 0건', "SELECT COUNT(*) FROM SSP_ANL_TCO_STOCK_C WHERE SCM_SITE_ID='ZZPL4'", '0')]),
 dict(id='P40-62', sp=PL, kind=4, title='이미 있는 공통 코드는 자동으로 다시 만들지 않음', line='369-388, 440-466', cond='NOT EXISTS CELL_SHIP_FROM_TO, POUCH_WH_IN_DAY', force='반제품 출하계획 2건. 한 도착지는 공통 코드(VALID_YN N)를 먼저 둠. 품목 앞 3자리 ZZP 는 새로, ZZQ 는 먼저 둠',
      expect='새 조합만 추가됨. 먼저 둔 공통 코드는 그대로',
      steps=[VMOD, VCELL] + bk(OPL, 'SCM_MST_SITE', 'SCP_MST_FINAL_ITEM', 'SCP_ANL_SHIPMENT_PLAN_SEMI') + [site(), site('ZZPL4P', op='P', comp='ZZZY', plant='ZZPP'), site('ZZPL4Q', op='P', comp='ZZZX', plant='ZZPQ'), fitem('ZZP001', '{CELL}'), fitem('ZZQ001', '{CELL}'), semi('ZZP001', 'ZZPL4P'), semi('ZZQ001', 'ZZPL4Q'),
          look('CELL_SHIP_FROM_TO', 'ZZZZ', '40', 'ZZPL4', 'ZZZX', 'ZZPL4Q', '40', 'N'), look('POUCH_WH_IN_DAY', 'ZZQ', '9'), mplan(), RPL, ('raised', None), ('log', PL, 'ERROR', 0, 0),
          ('eq', '셀 출하 코드', "SELECT LISTAGG(SEGMENT4||VALID_YN,',') WITHIN GROUP(ORDER BY SEGMENT4) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='CELL_SHIP_FROM_TO' AND SEGMENT3='ZZPL4'", 'ZZZXN,ZZZYY'),
          ('eq', '입고 일수 코드', "SELECT LISTAGG(SEGMENT1||SEGMENT2,',') WITHIN GROUP(ORDER BY SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='POUCH_WH_IN_DAY' AND SEGMENT1 IN ('ZZP','ZZQ')", 'ZZP2,ZZQ9')]),
 dict(id='P40-63', sp=BA, kind=4, title='재고 갱신에서 빠지는 LOT 과 수량 0 행 삭제', line='220-226, 333-339, 441-448, 730', cond="AVAILABLE_YN <> 'N', CHANGE_STATUS <> 'D', TCO_CELL_YN = 'Y', QTY = 0", force='시험 계획 버전 전일에 사용 가능 LOT 100, 사용 불가 LOT 7, 삭제 LOT 9, OWMS 5, 보류 3, TCO 품목 1건',
      expect='재고 114 = 100 + 5 + 입고 20 - 확정 8 - 보류 3, 잔량 97, 검사 재공 25, TCO 품목 검사 재공과 수량 0 행은 삭제',
      steps=[VMOD, VCELL] + bk('SSP_ANL_SHIP_PLAN_40', 'SCM_MST_PLAN', 'SCM_MST_PLAN_DETAIL', 'SCP_MST_FINAL_ITEM', 'SSP_ANL_MES_FCS_STOCK_40_C', 'SSP_ANL_OWMS_STOCK_C', 'SSP_ANL_HOLD_STOCK') + [mplan('ZZVT41', '{D-1}'), mdet('ZZVT41', '1'), fitem('ZZP001', '{CELL}'), fitem('ZZT001', 'C', 'Y'),
          mfc('ZZP001', 'ZZL1', 100), mfc('ZZP001', 'ZZL2', 7, 'N'), mfc('ZZP001', 'ZZL3', 9, 'Y', 'D'), owmsc('ZZPAL', 5, '{D-1}', 'ZZP001'),
          ins('SSP_ANL_HOLD_STOCK', HOLD_ID='ZZH41', PLAN_START_YYYYMMDD='{D-1}', PLAN_TYPE='SP', SEQ=1, DIVISION_ID='40', FROM_SITE='ZZPL4', ITEM_ID='ZZP001', HOLD_YYYYMMDD='{D}', RELEASE_YYYYMMDD='{D}', HOLD_QTY=3),
          p40('ZZP001', 'WH_IN', '{D-1}', 20), p40('ZZP001', 'SHIP_CONFIRM', '{D-1}', 8), p40('ZZP001', 'SHIP_CONFIRM', '{D}', 17), p40('ZZP001', 'WH_STOCK', '{D}', 1), p40('ZZP001', 'BALANCE', '{D}', 1), p40('ZZP001', 'INCO_WIP', '{D-1}', 40), p40('ZZP001', 'INCO_WIP', '{D}', 5),
          p40('ZZP001', 'INSP_WIP', '{D}', 1), p40('ZZP001', 'SHIP_REQ', '{D}', 0), p40('ZZT001', 'INCO_WIP', '{D}', 5), p40('ZZT001', 'INSP_WIP', '{D}', 1),
          RBA, ('raised', None), ('log', BA, 'ERROR', 0, 0), ('log', BA, 'END', 1, 1), ('eq', '재고', q40('ZZP001', 'WH_STOCK', '{D}'), '114'), ('eq', '잔량', q40('ZZP001', 'BALANCE', '{D}'), '97'), ('eq', '검사 재공', q40('ZZP001', 'INSP_WIP', '{D}'), '25'),
          ('eq', '수량 0 행 삭제', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D-1}' AND FROM_SITE='ZZPL4' AND (MEASURE='SHIP_REQ' OR (ITEM_ID='ZZT001' AND MEASURE='INSP_WIP'))", '0')]),
 dict(id='P40-64', sp=CB, kind=4, title='확정에서 빠지는 출하요청', line='138-178, 407-416, 441-492, 755, 1182-1206', cond='BOD 뷰, 사이트 VALID_YN, MEASURE, QTY >= 1, ATTRIBUTE10, 확정일, 잔량 음수, BIZ_TYPE E, 앞 확정', force='정상 1건과 조건을 벗어난 9건', expect='정상 1건만 확정. 앞 확정이 있는 요청은 그 번호만 받음',
      steps=FXC + bk(OCB, CBF) + [site(), site('ZZPL4N', valid='N', plant='ZZPN'), site('ZZPL4-E', plant='ZZPE'), SAL, bod(), bod('ZZBOD4N', 'ZZPL4N'), bod('ZZBOD4E', 'ZZPL4-E'),
          req('ZZM1', '{D+2}', 10), req('ZZM2', '{D+2}', 0.5), req('ZZM3', '{D+2}', 10, a10='X'), req('ZZM4', '{D+3}', 10), req('ZZM5', '{D+2}', 10, meas='ZZM'), req('ZZM6', '{D+2}', 10, b='ZZNOBOD'),
          req('ZZM7', '{D}', 10, fr='ZZPL4N', b='ZZBOD4N'), req('ZZM8', '{D+2}', 10), p40('ZZM8', 'BALANCE', '{D+2}', 5), req('ZZM9', '{D+2}', 10, fr='ZZPL4-E', b='ZZBOD4E'), req('ZZMA', '{D+2}', 10), conf('ZZC41', 'ZZMA', '{D+2}', 10),
          RCB, ('raised', None), ('log', CB, 'ERROR', 0, 0), ('log', CB, 'END', 1, 1),
          ('eq', '확정된 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZPL4%' AND PLAN_START_YYYYMMDD='{D}'", 'ZZM1'),
          ('eq', 'ERP 전송', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE FROM_SITE LIKE 'ZZPL4%'", 'ZZM1')] + [
          ('eq', n, a10(i), x) for n, i, x in (('정상', 'ZZM1', 'C'), ('수량 1 미만', 'ZZM2', '-'), ('이미 확정', 'ZZM3', 'X'), ('확정일 아님', 'ZZM4', '-'), ('MEASURE 다름', 'ZZM5', '-'), ('BOD 없음', 'ZZM6', '-'), ('사이트 무효', 'ZZM7', '-'), ('잔량 음수', 'ZZM8', '-'),
                                              ('BIZ_TYPE E 는 번호만 붙음', 'ZZM9', 'C'), ('앞 확정', 'ZZMA', 'ZZC41'))]),
]
