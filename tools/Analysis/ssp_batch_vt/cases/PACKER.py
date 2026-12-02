# -*- coding: utf-8 -*-
"""외주 포장(40, P). 시험 사이트 = ZZPLP(PLANT, OSP Y, P), ZZSALP(SALES), BOD ZZBODP
두 SP 는 인자가 없어 실제 요청도 같이 처리함. 오류 케이스는 전부 되돌려지고, 제외 케이스는 확정 대상 실제 요청을 CONFIRM_ID = VT 로 막음"""
PP = 'PR_SSP_ANL_SHIP_PLAN_P'
CP = 'PR_SSP_ANL_SHIP_CONFIRM_P'
RPP = ('run', "BEGIN PR_SSP_ANL_SHIP_PLAN_P; END;")
RCP = ('run', "BEGIN PR_SSP_ANL_SHIP_CONFIRM_P; END;")
BW = {
 'SCM_ADM_LOOKUP_MASTER_DETAIL': "LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P' OR (LOOKUP_TYPE='TIME_ZONE' AND SEGMENT3 IN ('KR','ZZ'))",
 'SSP_ANL_SHIP_PLAN_P': "DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D-1}'",
 'SSP_ANL_SHIP_REQ_P': "DIVISION_ID='40' AND YYYYMMDD BETWEEN '{D-2}' AND '{D+60}'",
 'SCM_MST_SITE': "SCM_SITE_ID LIKE 'ZZPLP%' OR SCM_SITE_ID LIKE 'ZZSALP%'",
 'SCP_MST_BOD': "BOD_ID LIKE 'ZZBODP%'",
 'SSP_ANL_SHIP_CONFIRM': "FROM_SITE LIKE 'ZZPLP%'",
 'SSP_ANL_SHIP_CONFIRM_H': "FROM_SITE LIKE 'ZZPLP%'",
 'XIF_ERP_PACK_SHIP_PLAN_S_SN': "PACKER_CODE LIKE 'ZZPLP%'",
 'XIF_SCS_PACK_SHIP_PLAN_S_SN': "PACKER_CODE LIKE 'ZZPLP%'",
 'SCM_DNM_SCS_PROD_PLAN': "SCM_SITE_ID LIKE 'ZZPLP%'",
 'SCM_DNM_SCS_STOCK': "SCM_SITE_ID LIKE 'ZZPLP%'",
}
BASE = ['SCM_MST_SITE', 'SCP_MST_BOD']
OPP = ['SCM_ADM_LOOKUP_MASTER_DETAIL', 'SSP_ANL_SHIP_PLAN_P', 'SSP_ANL_SHIP_REQ_P']
OCP = ['SSP_ANL_SHIP_REQ_P', 'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_H', 'XIF_ERP_PACK_SHIP_PLAN_S_SN', 'XIF_SCS_PACK_SHIP_PLAN_S_SN']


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
FX = [VROUTE, VINC]


def site(sid='ZZPLP', typ='PLANT', osp='Y', valid='Y', plant='ZZPP', frozen=3):
    return ins('SCM_MST_SITE', DIVISION_ID='40', SCM_SITE_ID=sid, PLANT_ID=plant, OPERATION_GROUP='P', SITE_DESCRIPTION=sid, SITE_TYPE=typ, COUNTRY='KR', VMI_YN='N', VALID_YN=valid,
               OSP_YN=osp, SHIP_FROZEN=frozen, COMPANY_ID='ZZZZ', SITE_ID='ZZS', LOGISTIC_PLANT_ID=plant, **AUD4)


SAL = site('ZZSALP', 'SALES', 'N', plant='ZZSP', frozen=0)


def bod(bid='ZZBODP', fr='ZZPLP', to='ZZSALP'):
    return ins('SCP_MST_BOD', BOD_ID=bid, DIVISION_ID='40', FROM_SITE=fr, TO_SITE=to, INCOTERMS='{INC}', PRIORITY=1, ROUTE_ID="=TO_NUMBER('{ROUTE}')", VALID_YN='Y', CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE')


def req(rid, day, qty, i='ZZK1', b='ZZBODP', cid=None, a3=None, a4=None, a5=None):
    return ins('SSP_ANL_SHIP_REQ_P', DIVISION_ID='40', ITEM_ID=i, YYYYMMDD=day, BOD_ID=b, SHIPTO_CODE='ZZSHIP', PROJECT_CODE='-', FCST_TYPE='ZF', REQUEST_ID=rid, QTY=qty, CONFIRM_ID=cid, ATTRIBUTE3=a3, ATTRIBUTE4=a4, ATTRIBUTE5=a5, **AUD4)


def conf(cid, day, qty, ch='C', fr='ZZPLP', i='ZZK1'):
    return ins('SSP_ANL_SHIP_CONFIRM', CONFIRM_ID=cid, CHANGE_TYPE=ch, SHIPMENT_STATUS='C', DIVISION_ID='40', PLAN_START_YYYYMMDD='{D-5}', PLAN_TYPE='SP', SEQ=1, ITEM_ID=i, FROM_SITE=fr, TO_SITE='ZZSALP',
               YYYYMMDD=day, QTY=qty, PLANNED_QTY=qty, BOD_ID='ZZBODP', BIZ_TYPE='P', PROJECT_CODE='-', FCST_TYPE='ZF', TO_SITE_SHIPTO_CODE='ZZSHIP', **AUD4)


def prod(cut, day, qty, op='ZO'):
    return ins('SCM_DNM_SCS_PROD_PLAN', DIVISION_ID='40', CUTOFF_DATE=cut, SCM_SITE_ID='ZZPLP', ITEM_ID='ZZK1', LINE_ID='ZL', PLAN_OPERATION=op, PLAN_TYPE='ZT', SHIFT='1', PROD_DATE=day, PROD_QTY=qty)


def stock(qty, upd):
    return ins('SCM_DNM_SCS_STOCK', DIVISION_ID='40', CUTOFF_DATE='{D-3}', SCM_SITE_ID='ZZPLP', ITEM_ID='ZZK1', STOCK_QTY=qty, LAST_UPDATE_DATE=upd)


MARK0 = ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET ATTRIBUTE1='20000101' WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P' AND SEGMENT1='40' AND VALID_YN='Y'")
MARK = "SELECT MAX(ATTRIBUTE1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P' AND SEGMENT1='40'"
PCNT = "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_P WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D-1}'"
HOLDREAL = ('dml', "UPDATE SSP_ANL_SHIP_REQ_P SET CONFIRM_ID='VT' WHERE DIVISION_ID='40' AND CONFIRM_ID IS NULL AND YYYYMMDD BETWEEN '{D}' AND '{D+60}'", 0)
DUP = FX + bk(OCP, BASE) + [site(), SAL, bod(), req('RZZ9', '{D+2}', 10), conf('RZZ9', '{D-9}', 1), RCP, ('raised', None)]


def pq(meas, w=''):
    return "SELECT NVL(SUM(QTY),0) FROM SSP_ANL_SHIP_PLAN_P WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D-1}' AND FROM_SITE='ZZPLP' AND ITEM_ID='ZZK1' AND MEASURE='" + meas + "'" + w


def cid(i):
    return "SELECT NVL(MAX(CONFIRM_ID),'-') FROM SSP_ANL_SHIP_REQ_P WHERE DIVISION_ID='40' AND ITEM_ID='" + i + "'"


CASES = [
 dict(id='PACKER-01', sp=PP, kind=1, title='당일 계획 표시(ATTRIBUTE1)가 전일 이상이면 바로 끝남', line='58-68', cond='V_PLAN_START_YYYYMMDD <= V_PLAN_CUTOFF_YYYYMMDD', force='공통 코드 SSP_ANL_SHIP_PLAN_P 40 ATTRIBUTE1 = 전일', expect='START 로그 없음, 전일 계획 건수 변화 없음',
      steps=bk(OPP) + [('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET ATTRIBUTE1='{D-1}' WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P' AND SEGMENT1='40' AND VALID_YN='Y'"), ('snap', '전일 계획 건수', PCNT), RPP, ('raised', None),
          ('log', PP, 'START', 0, 0), ('log', PP, 'ERROR', 0, 0), ('same', '전일 계획 건수', PCNT), ('eq', '표시 값', MARK, '{D-1}')]),
 dict(id='PACKER-11', sp=PP, kind=2, title='회신 수량(ATTRIBUTE5)이 숫자가 아님', line='187, 200, 807-832', cond='TO_NUMBER(R.ATTRIBUTE5)', force="요청 1건 ATTRIBUTE5 = 'X', ATTRIBUTE4 = 계획 기간 안, ATTRIBUTE3 = Y", expect='ORA-01722 ERROR 로그, 되돌림, 표시 값 그대로, 예외와 문자 없음',
      steps=FX + bk(OPP, BASE) + [site(), SAL, bod(), req('RZZ1', '{D+5}', 10, a3='Y', a4='{D+6}', a5='X'), MARK0, ('snap', '전일 계획 건수', PCNT), RPP, ('raised', None), ('log', PP, 'START', 1, 1), ('log', PP, 'ERROR', 1, 1, '%ORA-01722%'),
          ('log', PP, 'END', 0, 0), ('sms', 0, 0), ('same', '전일 계획 건수', PCNT), ('eq', '표시 값', MARK, '20000101')]),
 dict(id='PACKER-12', sp=CP, kind=2, title='이미 확정된 번호의 요청을 다시 확정', line='311, 865-891', cond='WHEN OTHERS', force='REQUEST_ID = 확정 번호인 요청 1건 CONFIRM_ID 빈 값', expect='ORA-00001 ERROR 로그, 전체 되돌림, 요청 CONFIRM_ID 빈 값, 문자 45, 예외는 밖으로 나오지 않음',
      steps=DUP + [('log', CP, 'START', 1, 1), ('log', CP, 'ERROR', 1, 1, '%ORA-00001%'), ('log', CP, 'END', 0, 0), ('sms', 1, 1), ('eq', '요청 확정 번호', cid('ZZK1'), '-'), ('eq', '전송 0건', "SELECT COUNT(*) FROM XIF_ERP_PACK_SHIP_PLAN_S_SN WHERE PACKER_CODE LIKE 'ZZPLP%'", '0')]),
 dict(id='PACKER-31', sp=CP, kind=3, title='오류 시 문자 45 호출', line='887-888', cond='WHEN OTHERS', force='이미 확정된 번호의 요청 1건', expect='문자 배치 1회', sends='문자 45. 수신자 차단으로 적재 0건',
      steps=DUP + [('log', CP, 'ERROR', 1, 1), ('sms', 1, 1)]),
 dict(id='PACKER-61', sp=PP, kind=4, title='포장 계획에서 빠지는 요청, 회신, 확정, 생산, 재고', line='147-152, 194-201, 312-323, 348-359, 425-453, 586-588', cond="BOD, 기간, ATTRIBUTE3 != 'N', 회신 수량 > 0, CHANGE_TYPE C, CONFIRM_ID R%, OSP_YN, 마지막 CUTOFF, PROD_QTY > 0, 재고 갱신 시각", force='정상 행과 조건을 벗어난 행을 같이 넣음',
      expect='요청 116, 회신 40, 확정 139(확정 30 + 확정구간 뒤 요청 109), 생산 10, 기초재고 50',
      steps=FX + bk(OPP, BASE, 'SSP_ANL_SHIP_CONFIRM', 'SCM_DNM_SCS_PROD_PLAN', 'SCM_DNM_SCS_STOCK') + [site(), site('ZZPLPN', osp='N', plant='ZZPQ'), SAL, bod(),
          req('RZZ1', '{D+5}', 100, a3='Y', a4='{D+6}', a5='40'), req('RZZ2', '{D+1}', 7, a3='N', a4='{D+6}', a5='50'), req('RZZ3', '{D+8}', 9, a4='{D+7}', a5='60'), req('RZZ4', '{D+55}', 100, 'ZZK2'), req('RZZ5', '{D+5}', 100, 'ZZK3', 'ZZNOBOD'),
          conf('RZZC1', '{D}', 30), conf('RZZC2', '{D}', 70, 'N'), conf('ZZC3', '{D}', 80), conf('RZZC4', '{D}', 90, fr='ZZPLPN'), conf('RZZC5', '{D-4}', 60),
          prod('{D-1}', '{D+3}', 10), prod('{D-2}', '{D+3}', 99), prod('{D-1}', '{D+4}', 0, 'ZP'), stock(50, "=TO_DATE('{D-2}','YYYYMMDD')"), stock(500, '=SYSDATE'), MARK0, RPP, ('raised', None), ('log', PP, 'ERROR', 0, 0), ('log', PP, 'END', 1, 1),
          ('eq', '요청', pq('SHIP_REQ'), '116'), ('eq', '회신', pq('SHIP_RTF'), '40'), ('eq', '확정', pq('SHIP_CONFIRM'), '139'), ('eq', '생산', pq('PROD_PLAN'), '10'), ('eq', '기초재고', pq('WH_STOCK', " AND YYYYMMDD='{D-2}'"), '50'),
          ('eq', '빠진 품목 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_P WHERE PLAN_START_YYYYMMDD='{D-1}' AND ITEM_ID IN ('ZZK2','ZZK3')", '0'), ('eq', '표시 값', MARK, '{D-1}')]),
 dict(id='PACKER-62', sp=PP, kind=4, title='공통 코드가 무효면 건너뛰지 않고 표시도 남기지 않음', line='58-67, 776-780', cond="VALID_YN = 'Y'", force='공통 코드 ATTRIBUTE1 = 전일, VALID_YN = N', expect='START, END 로그 1건씩, 표시 값 그대로',
      steps=bk(OPP) + [('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET ATTRIBUTE1='{D-1}',VALID_YN='N' WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P' AND SEGMENT1='40'"), ('snap', '표시 변경 시각', "SELECT TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P'"),
          RPP, ('raised', None), ('log', PP, 'START', 1, 1), ('log', PP, 'END', 1, 1), ('same', '표시 변경 시각', "SELECT TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_P'")]),
 dict(id='PACKER-63', sp=CP, kind=4, title='포장 확정에서 빠지는 요청', line='285-303', cond="FS PLANT/VALID/OSP Y/P, TS SALES/VALID, QTY > 0, 확정일, CONFIRM_ID IS NULL, REQUEST_ID LIKE 'R%'", force='실제 대상은 CONFIRM_ID = VT 로 막고 조건을 벗어난 8건만 넣음(XIF_ERP_PACK_SHIP_PLAN_S 는 DELETE 권한이 없어 정상 건을 넣지 않음)', expect='확정 0건, 전송 0건, 오류 없음',
      steps=FX + bk(OCP, BASE) + [HOLDREAL, site(), site('ZZPLPN', osp='N', plant='ZZPQ'), site('ZZPLPV', valid='N', plant='ZZPR'), SAL, site('ZZSALPN', 'SALES', 'N', 'N', 'ZZSQ', 0), bod(), bod('ZZBODPN', 'ZZPLPN'), bod('ZZBODPV', 'ZZPLPV'), bod('ZZBODPS', 'ZZPLP', 'ZZSALPN'),
          req('RZZ2', '{D+2}', 0, 'ZZK2'), req('RZZ3', '{D+2}', 10, 'ZZK3', cid='X'), req('ZZ4', '{D+2}', 10, 'ZZK4'), req('RZZ5', '{D+3}', 10, 'ZZK5'), req('RZZ6', '{D+2}', 10, 'ZZK6', 'ZZNOBOD'), req('RZZ7', '{D+2}', 10, 'ZZK7', 'ZZBODPN'),
          req('RZZ8', '{D}', 10, 'ZZK8', 'ZZBODPV'), req('RZZ9', '{D+2}', 10, 'ZZK9', 'ZZBODPS'), RCP, ('raised', None), ('log', CP, 'ERROR', 0, 0), ('log', CP, 'END', 1, 1),
          ('eq', '확정', "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZPLP%'", '(빈 값)'), ('eq', '요청 확정 번호', cid('ZZK5'), '-'),
          ('eq', 'ERP 전송', "SELECT COUNT(*) FROM XIF_ERP_PACK_SHIP_PLAN_S_SN WHERE PACKER_CODE LIKE 'ZZPLP%'", '0'), ('eq', 'SCS 전송', "SELECT COUNT(*) FROM XIF_SCS_PACK_SHIP_PLAN_S_SN WHERE PACKER_CODE LIKE 'ZZPLP%'", '0')]),
 dict(id='PACKER-64', sp=CP, kind=4, title='TIME_ZONE KR 공통 코드가 없어도 계속 진행', line='97', cond='NO_DATA_FOUND THEN NULL', force='TIME_ZONE KR 행 SEGMENT3 = ZZ, 실제 대상은 막음', expect='오류 없이 TXN, END 까지 진행',
      steps=bk(OCP, 'SCM_ADM_LOOKUP_MASTER_DETAIL') + [HOLDREAL, ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT3='ZZ' WHERE LOOKUP_TYPE='TIME_ZONE' AND SEGMENT3='KR'"),
          RCP, ('raised', None), ('log', CP, 'ERROR', 0, 0), ('log', CP, 'TXN', 1, 1), ('log', CP, 'END', 1, 1)]),
]
