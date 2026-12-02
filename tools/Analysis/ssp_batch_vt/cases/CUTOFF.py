# -*- coding: utf-8 -*-
"""81, 82 CUTOFF. 시험 법인 = 가짜 법인 ZZZZ. 실제 법인은 당일 행을 Y 로 막아 격리
가짜 기준정보: 사이트 ZZPLT(82, PLANT, P), ZZSAL(SALES), BOD ZZBOD, 품목 ZZITEM. 하위 SP 는 COMMIT 하지 않아 TXN 으로 직접 부름"""
SP = 'PR_SSP_PLN_SHIP_PLAN_CUTOFF'
C1 = 'PR_SSP_ANL_SHIP_PLAN_CUTOFF'
C2 = 'PR_SSP_ANL_SHIP_PLAN_CUTOFF_FP_AUTO'
C3 = 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N'
C4 = 'PR_SSP_ANL_SHIP_CONFIRM_BATCH_N_FP_AUTO'
C5 = 'PR_SSP_ANL_SHIP_CONFIRM_ROUTE'
X82 = 'PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82'
RUN = ('run', "BEGIN PR_SSP_PLN_SHIP_PLAN_CUTOFF; END;")
SCH = ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE', "PLAN_START_YYYYMMDD IN ('{D}','{D-1}')")
ISO = ('dml', "UPDATE SSP_MST_SHIP_PLAN_SCHEDULE SET CURRENT_PLAN_DATE_YN='Y' WHERE PLAN_START_YYYYMMDD='{D}' AND CURRENT_PLAN_DATE_YN<>'Y'", 0)
FAKE = ('dml', "INSERT INTO SSP_MST_SHIP_PLAN_SCHEDULE (COMPANY_ID,PLAN_START_YYYYMMDD,ERP_STOCK_CUTOFF_YN,OWMS_STOCK_CUTOFF_YN,CURRENT_PLAN_DATE_YN) VALUES ('ZZZZ','{D}','N','N','N')")
FLAG = "SELECT ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN||CURRENT_PLAN_DATE_YN FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D}'"
CNT = ('SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE PLAN_START_YYYYMMDD=\'{D-1}\'')

# 시험 행이 들어가는 범위. 원복 조건
BW = {
 'SSP_MST_SHIP_PLAN_SCHEDULE': "PLAN_START_YYYYMMDD IN ('{D}','{D-1}') OR COMPANY_ID='ZZZZ'",
 'SCM_DNM_STOCK_PUR': "COMPANY_ID='ZZZZ'",
 'SSP_ANL_OWMS_STOCK_C2': "COMPANY_ID='ZZZZ' AND CUTOFF_DATE IN ('{D-1}','{D-2}')",
 'SSP_ANL_SHIP_PLAN_C': "COMPANY_ID='ZZZZ'",
 'SSP_ANL_HOLD_STOCK': "FROM_SITE LIKE 'ZZPL%'",
 'SSP_ANL_SHIP_CONFIRM': "FROM_SITE LIKE 'ZZPL%'",
 'SSP_ANL_SHIP_CONFIRM_H': "FROM_SITE LIKE 'ZZPL%'",
 'SSP_ANL_SHIP_CONFIRM_ROUTE': "CONFIRM_ID LIKE 'C{D}%' OR CONFIRM_ID LIKE 'ZZ%'",
 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN': "FROM_SITE LIKE 'ZZPL%' OR CREATION_DATE < TO_DATE('{D}','YYYYMMDD')-88",
 'XIF_SCS_PACK_SHIP_PLAN_S_SN': "PACKER_CODE LIKE 'ZZPL%'",
 'XIF_FP_SSP_SALES_EXFACTORY_S_SN': "PLANT_ID LIKE 'ZZPL%'",
 'SCP_PLN_INTERFACE_SEND_H': "PLAN_START_YYYYMMDD IN ('{D}','{D-1}') AND (DIVISION_ID='ZZZZ' OR IF_ID='GSCM_OSCS_SCS_PACK_SHIP_PLAN')",
 'SCM_MST_SITE': "SCM_SITE_ID LIKE 'ZZPL%' OR SCM_SITE_ID LIKE 'ZZSAL%'",
 'SCP_MST_BOD': "BOD_ID LIKE 'ZZBOD%'",
 'SCP_MST_FINAL_ITEM': "ITEM_ID LIKE 'ZZI%'",
 'SCM_MST_ITEM_SN': "ITEM_ID LIKE 'ZZI%'",
 'DM_PLN_SHIPMENT_REQ': "PLANT_SITE_ID LIKE 'ZZPL%'",
 'SCP_MST_SHIPMENT_LOT_SIZE': "FROM_SITE LIKE 'ZZPL%'",
 'SSP_DNM_FP_PLAN_FROZEN': "COMPANY_ID='ZZZZ'",
 'SSP_DNM_OWMS_STOCK': "ITEM_ID LIKE 'ZZI%'",
 'SSP_DNM_GMES_STOCK_81_82': "COMPANY_ID='ZZZZ'",
 'SCM_DNM_CELL_INHOUSE_PLAN_SN': "COMPANY_ID='ZZZZ'",
 'NERP_CONV_MASTER': "CODETYPE='SCP_SITE_ID' AND OLD_VALUE1 LIKE 'ZZPL%'",
 'SCM_MST_DIVISION': "DIVISION_ID='82'",
 'SCM_ADM_LOOKUP_MASTER_DETAIL': "(LOOKUP_TYPE='FP_AUTO_SHIP_FROM_TO' AND SEGMENT2 LIKE 'ZZPL%') OR (LOOKUP_TYPE='OWMS_STOCK_STATUS' AND SEGMENT1 LIKE 'ZZ%') OR (LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT4='ZZZZ') OR (LOOKUP_TYPE='TIME_ZONE' AND SEGMENT1='ZZZZZZZZZZZZ') OR LOOKUP_TYPE='SSP_PLN_FP_SHIP_TARGET_WA'",
 'SCM_ADM_SMS_MAIL_SEND_LOG': "SEGMENT1='PR_SSP_MAIL_SEND_BATCH_N' AND SEGMENT2='MAIN ERROR' AND SEND_DATE >= TO_DATE('{D}','YYYYMMDD')",
}
OUTS = ['SSP_MST_SHIP_PLAN_SCHEDULE', 'SCM_DNM_STOCK_PUR', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_ANL_SHIP_PLAN_C', 'SSP_ANL_HOLD_STOCK', 'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_CONFIRM_H',
        'SSP_ANL_SHIP_CONFIRM_ROUTE', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', 'XIF_SCS_PACK_SHIP_PLAN_S_SN', 'SCP_PLN_INTERFACE_SEND_H']
BASE = ['SCM_MST_SITE', 'SCP_MST_BOD', 'SCP_MST_FINAL_ITEM']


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


def site(sid='ZZPLT', typ='PLANT', op='P', comp='ZZZZ', frozen=3, valid='Y', osp='N', plant='ZZPL', hq=None):
    return ins('SCM_MST_SITE', DIVISION_ID='82', SCM_SITE_ID=sid, PLANT_ID=plant, OPERATION_GROUP=op, SITE_DESCRIPTION=sid, SITE_TYPE=typ, COUNTRY='KR', VMI_YN='N', VALID_YN=valid,
               OSP_YN=osp, SHIP_FROZEN=frozen, HQ_VENDOR_CODE=hq, COMPANY_ID=comp, SITE_ID='ZZS', LOGISTIC_PLANT_ID=plant, **AUD4)


def sal(sid='ZZSAL', hq=None):
    return site(sid, 'SALES', 'P', 'ZZZY', 0, 'Y', 'N', 'ZZSA', hq)


def bod(bid='ZZBOD', fr='ZZPLT', to='ZZSAL'):
    return ins('SCP_MST_BOD', BOD_ID=bid, DIVISION_ID='82', FROM_SITE=fr, TO_SITE=to, INCOTERMS='{INC}', PRIORITY=1, ROUTE_ID="=TO_NUMBER('{ROUTE}')", VALID_YN='Y', CREATION_DATE='=SYSDATE', LAST_UPDATE_DATE='=SYSDATE')


def fitem(i='ZZITEM', op='P'):
    return ins('SCP_MST_FINAL_ITEM', DIVISION_ID='82', ITEM_ID=i, OPERATION_GROUP=op, CREATED_BY='VT', CREATION_DATE='=SYSDATE')


def item(i='ZZITEM', op='P'):
    return ins('SCM_MST_ITEM_SN', COMPANY_ID='ZZZZ', DIVISION_ID='82', SITE_ID='ZZS', ITEM_ID=i, SCP_OPERATION_GROUP=op, INSERT_TIME='=SYSDATE', UPDATE_TIME='=SYSDATE')


def req(day, qty, i='ZZITEM', fr='ZZPLT', to='ZZSAL', b='ZZBOD', meas='SHIP_REQ', by='ZZUSER', fc='ZF'):
    return ins('DM_PLN_SHIPMENT_REQ', DIVISION_ID='82', PROJECT_CODE='-', SCM_SITE_ID=to, ITEM_ID=i, FCST_TYPE=fc, INCOTERMS='{INC}', TRANSPORT_MODE='SEA', BOD_ID=b, MEASURE=meas,
               PLANT_SITE_ID=fr, SITE_TYPE='SALES', YYYYMMDD=day, QTY=qty, CREATED_BY='VT', CREATION_DATE='=SYSDATE', LAST_UPDATED_BY=by, LAST_UPDATE_DATE='=SYSDATE')


def conf(cid, day, qty, ch='C', i='ZZITEM', fr='ZZPLT', to='ZZSAL'):
    return ins('SSP_ANL_SHIP_CONFIRM', CONFIRM_ID=cid, CHANGE_TYPE=ch, SHIPMENT_STATUS='C', DIVISION_ID='82', PLAN_START_YYYYMMDD='{D-5}', PLAN_TYPE='SP', SEQ=1, ITEM_ID=i, FROM_SITE=fr, TO_SITE=to,
               YYYYMMDD=day, QTY=qty, PLANNED_QTY=qty, BOD_ID='ZZBOD', ROUTE_ID="=TO_NUMBER('{ROUTE}')", BIZ_TYPE='P', PROJECT_CODE='-', FCST_TYPE='ZF', INCOTERMS='{INC}', TRANSPORT_MODE='SEA',
               ETD_DATE=day, ETA_DATE=day, FCST_ETD_DATE=day, FCST_ETA_DATE=day, FROM_SITE_COMPANY_ID='ZZZZ', TO_SITE_COMPANY_ID='ZZZY', REQUESTOR='ZZUSER', **AUD4)


def plan(i, day, qty, flag=None, b='ZZBOD', fr='ZZPLT', meas='SHIP_REQ', start='{D-1}', by='ZZUSER', to='ZZSAL'):
    return ins('SSP_ANL_SHIP_PLAN_C', DIVISION_ID='82', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD=start, ITEM_ID=i, FROM_SITE=fr, TO_SITE=to, MEASURE=meas, YYYYMMDD=day, BOD_ID=b, QTY=qty,
               ROUTE_ID="=TO_NUMBER('{ROUTE}')", INCOTERMS='{INC}', TRANSPORT_MODE='SEA', BIZ_TYPE='P', PROJECT_CODE='-', FCST_TYPE='ZF', CONFIRM_FLAG=flag, CONFIRM_ID='-', REQUESTOR=by, **AUD4)


def look(t, s1, s2='-', s3='-', s4='-', s5='-', a1=None, valid='Y'):
    return ins('SCM_ADM_LOOKUP_MASTER_DETAIL', LOOKUP_TYPE=t, SEGMENT1=s1, SEGMENT2=s2, SEGMENT3=s3, SEGMENT4=s4, SEGMENT5=s5, ATTRIBUTE1=a1, VALID_YN=valid, CREATED_BY='VT', CREATION_DATE='=SYSDATE', LAST_UPDATED_BY='VT', LAST_UPDATE_DATE='=SYSDATE')


def fpauto(i='ZZITEM', valid='Y', fr='ZZPLT'):
    return look('FP_AUTO_SHIP_FROM_TO', '82', fr, 'ZZSAL', i, 'ZZBOD', '0', valid)


def lot(size, i='ZZITEM', split='Y', valid='Y'):
    return ins('SCP_MST_SHIPMENT_LOT_SIZE', DIVISION_ID='82', OPERATION_GROUP='P', FROM_SITE='ZZPLT', TO_SITE='ZZSAL', ITEM_ID=i, TRANSPORT_MODE='SEA', LOT_SIZE=size, VALID_YN=valid, SPLIT_YN=split, **AUD4)


def fp(day, qty, i='ZZITEM', op='P5500'):
    return ins('SSP_DNM_FP_PLAN_FROZEN', DIVISION_ID='82', SCM_SITE_ID='ZZPLT', ITEM_ID=i, PLAN_DATE=day, OPERATION_ID=op, SITE_ID='ZZS', COMPANY_ID='ZZZZ', PLAN_QTY=qty)


def hold(hid, start='{D-1}', seq=1):
    return ins('SSP_ANL_HOLD_STOCK', HOLD_ID=hid, PLAN_START_YYYYMMDD=start, PLAN_TYPE='SP', SEQ=seq, DIVISION_ID='82', FROM_SITE='ZZPLT', ITEM_ID='ZZITEM', HOLD_YYYYMMDD='{D}', RELEASE_YYYYMMDD='{D+9}', HOLD_QTY=1, **AUD4)


def owms(day='{D-1}', i='ZZITEM', plant='ZZPL', pal='ZZPAL1'):
    return ins('SSP_DNM_OWMS_STOCK', CUTOFF_DATE=day, DIVISION_ID='82', ITEM_ID=i, PALLET_ID=pal, STOCK_QTY=7, AVAILABLE_QTY=7, PROD_GROUP='82', LOT_ID='ZZLOT', PLANT_ID=plant, GRADE='-', PACKING_STATUS='-',
               STOCK_STATUS='-', STORAGE_ID='ZZST', CUSTOMER_CODE='-', LOT_DATE='{D}', SOC='-', CAPACITY_GRADE='-', ORIGIN_FROM_DIVISION_ID='82', **AUD4)


def c2(cut, qty, st='ZZOK', pal='ZZKEEP', start='{D}'):
    return ins('SSP_ANL_OWMS_STOCK_C2', CUTOFF_DATE=cut, DIVISION_ID='82', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD=start, FROM_SITE='ZZPLT', ITEM_ID='ZZITEM', PALLET_ID=pal, AVAILABLE_QTY=qty, STOCK_STATUS=st)


ERP = ins('SCM_DNM_STOCK_PUR', COMPANY_ID='ZZZZ', DIVISION_ID='82', SCM_SITE_ID='ZZPLT', SITE_ID='ZZS', PLANT_ID='ZZPL', FACTORY_ID='*', STORAGE_ID='ZZST', CUTOFF_DATE="=TO_DATE('{D}','YYYYMMDD')", SEQ=1, STOCK_TYPE='INVENTORY',
          ITEM_ID='ZZITEM', AVAILABLE_DATE="=TO_DATE('{D}','YYYYMMDD')", QTY=1, QTY2=1, INSERT_TIME='=SYSDATE', UPDATE_TIME='=SYSDATE')
SC5 = ins('SSP_MST_SHIP_PLAN_SCHEDULE', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD='99991106', ERP_STOCK_CUTOFF_YN='Y', OWMS_STOCK_CUTOFF_YN='Y', CURRENT_PLAN_DATE_YN='Y')
SCD1 = ins('SSP_MST_SHIP_PLAN_SCHEDULE', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD='{D-1}', ERP_STOCK_CUTOFF_YN='Y', OWMS_STOCK_CUTOFF_YN='Y', CURRENT_PLAN_DATE_YN='Y')
TZ = look('TIME_ZONE', 'ZZZZZZZZZZZZ', 'VT', 'KR', valid='N')
PARENT = [ISO, FAKE, ERP]
PC = "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D-1}'"


def err(child, ora, sms=True, flag='NNN'):
    return [RUN, ('raised', '%ORA-20001%'), ('log', SP, 'ERROR', 1, 1, '%ORA-20001%ZZZZ' + child + ';%' + ora + '%'), ('log', SP, 'END', 0, 0), ('sms', 1, 1), ('eq', 'ZZZZ 진행 표시 되돌림', FLAG, flag), ('eq', 'ZZZZ 계획 없음', PC, '0')]


def child(sp):
    return ('run', "DECLARE V VARCHAR2(4000); BEGIN " + sp + "('ZZZZ','{D-1}',V); ZZ_SSPVT.G_OUT := V; END;")


def route(cid, rid):
    return ('run', "BEGIN PR_SSP_ANL_SHIP_CONFIRM_ROUTE('" + cid + "'," + rid + "); END;")


def pl(where):
    return "SELECT NVL(SUM(QTY),0) FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D-1}' AND " + where


def fl(i, meas='SHIP_REQ'):
    return "SELECT NVL(CONFIRM_FLAG,'-')||CASE WHEN CONFIRM_ID LIKE 'C%' THEN 'C' ELSE CONFIRM_ID END FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D-1}' AND MEASURE='" + meas + "' AND ITEM_ID='" + i + "'"


def cf(i):
    return "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZPL%' AND PLAN_START_YYYYMMDD='{D-1}' AND ITEM_ID='" + i + "'"


TX = ['SSP_ANL_SHIP_PLAN_C', 'SSP_ANL_SHIP_CONFIRM', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN']
FXT = [VROUTE, VINC]
FX = [site(), sal(), bod()]
FPFX = BASE + ['SCM_MST_ITEM_SN', 'SSP_DNM_FP_PLAN_FROZEN', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'SCP_MST_SHIPMENT_LOT_SIZE']

CASES = [
 dict(id='CUTOFF-01', sp=SP, kind=1, title='당일 CURRENT_PLAN_DATE_YN = Y 이면 대상 법인 0개', line='106-122',
      cond="PLAN_START_YYYYMMDD = SYSDATE AND CURRENT_PLAN_DATE_YN = 'N'", force='당일 전 법인 CURRENT_PLAN_DATE_YN = Y', expect='START, TXN, END 만 남고 진행 표시와 계획 변화 없음', v12='27',
      steps=[SCH, ('snap', '당일 진행 표시', "SELECT LISTAGG(COMPANY_ID||ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN,',') WITHIN GROUP(ORDER BY COMPANY_ID) FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD='{D}'"),
             ('snap', '전일 계획 건수', CNT), ISO, RUN, ('raised', None), ('log', SP, 'START', 1, 1), ('log', SP, 'END', 1, 1), ('log', SP, 'ERROR', 0, 0),
             ('same', '당일 진행 표시', "SELECT LISTAGG(COMPANY_ID||ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN,',') WITHIN GROUP(ORDER BY COMPANY_ID) FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD='{D}'"), ('same', '전일 계획 건수', CNT)]),
 dict(id='CUTOFF-02', sp=SP, kind=1, title='전일 ERP 재고(SCM_DNM_STOCK_V INVENTORY)가 없는 법인은 건너뜀', line='133, 166',
      cond='N_ERP_STOCK_CNT > 0', force='재고가 없는 시험 법인 ZZZZ 당일 행을 N 으로 추가', expect='ZZZZ 진행 표시 NNN 유지, 오류 없음', v12='5, 9',
      steps=[SCH, ISO, FAKE, RUN, ('raised', None), ('eq', 'ZZZZ 진행 표시', FLAG, 'NNN'), ('log', SP, 'END', 1, 1), ('log', SP, 'ERROR', 0, 0)]),
 dict(id='CUTOFF-03', sp=SP, kind=1, title='I/F 재고 점검(IF_STOCK_CHECK)을 통과하지 못한 법인은 건너뜀', line='143-166',
      cond="TOT_CNT <> PASS_CNT 이면 N_STOCK_CNT = 1 (통과 = SEGMENT5 당일 AND ATTRIBUTE1 = 'Y')", force='ZZZZ 재고 1건, IF_STOCK_CHECK PLAN_AUTO ZZZZ 2행 중 1행 ATTRIBUTE1 = N', expect='ZZZZ 진행 표시 NNN 유지, 계획 0건, 오류 없음',
      steps=bk('SSP_MST_SHIP_PLAN_SCHEDULE', 'SCM_DNM_STOCK_PUR', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'SSP_ANL_SHIP_PLAN_C') + PARENT + [
          look('IF_STOCK_CHECK', 'PLAN_AUTO', 'MES_W', '81_82', 'ZZZZ', '{D}', 'Y'), look('IF_STOCK_CHECK', 'PLAN_AUTO', 'OWMS', '81_82', 'ZZZZ', '{D}', 'N'),
          ('eq', 'ZZZZ 재고 있음', "SELECT COUNT(*) FROM SCM_DNM_STOCK_V WHERE COMPANY_ID='ZZZZ' AND STOCK_TYPE='INVENTORY' AND CUTOFF_DATE=TO_DATE('{D-1}','YYYYMMDD')", '1'),
          RUN, ('raised', None), ('eq', 'ZZZZ 진행 표시', FLAG, 'NNN'), ('eq', 'ZZZZ 계획 없음', PC, '0'), ('log', SP, 'END', 1, 1), ('log', SP, 'ERROR', 0, 0)]),
 dict(id='CUTOFF-04', sp=SP, kind=1, title='OWMS CUTOFF 가 이미 있으면 다시 만들지 않고 OWMS_STOCK_CUTOFF_YN 도 바꾸지 않음', line='207',
      cond='N_OWMS_STOCK_CNT < 1', force='ZZZZ 전일 CUTOFF 행 1건을 먼저 넣고 새 OWMS 재고 1건 추가', expect='C2 1건 그대로, 진행 표시 YNY, 계획은 생성됨', sends='메일 수신자 0명(시험 법인)',
      steps=FXT + bk(OUTS, BASE, 'DM_PLN_SHIPMENT_REQ', 'SCM_MST_ITEM_SN', 'SSP_DNM_OWMS_STOCK') + FX + [fitem(), item(), req('{D+5}', 100), owms(), c2('{D-1}', 3)] + PARENT + [SCD1, RUN, ('raised', None),
          ('eq', '진행 표시', FLAG, 'YNY'), ('eq', 'C2 그대로', "SELECT COUNT(*)||MAX(PALLET_ID) FROM SSP_ANL_OWMS_STOCK_C2 WHERE COMPANY_ID='ZZZZ' AND CUTOFF_DATE='{D-1}' AND PLAN_START_YYYYMMDD='{D}'", '1ZZKEEP'),
          ('eq', '출하요청 계획', pl("MEASURE='SHIP_REQ' AND ITEM_ID='ZZITEM'"), '100'), ('log', SP, 'END', 1, 1), ('log', SP, 'ERROR', 0, 0),
          ('eq', '확정 전 구간이라 확정 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE='ZZPLT'", '0')]),

 # 2 오류: 상위 SP 의 RAISE 지점
 dict(id='CUTOFF-11', sp=SP, kind=2, title='계획 CUTOFF 하위 SP 오류(HOLD 재고 이월 키 중복)', line='324-326, 475-508', cond='V_LOG_MESSAGE IS NOT NULL',
      force='HOLD 1건을 같은 HOLD_ID 로 전일과 당일에 넣음', expect='ORA-00001 로 중단, 전체 되돌림, ERROR 로그, 문자 57 호출, 예외 밖으로 나옴',
      steps=bk(OUTS, 'SCM_MST_SITE') + [site(), hold('ZZH1'), hold('ZZH1', '{D}')] + PARENT + err(C1, 'ORA-00001') + [('eq', 'HOLD 2건 그대로', "SELECT COUNT(*) FROM SSP_ANL_HOLD_STOCK WHERE FROM_SITE='ZZPLT'", '2')]),
 dict(id='CUTOFF-12', sp=SP, kind=2, title='FP 자동 계획 CUTOFF 하위 SP 오류(LOT_SIZE 없는 자동 출하 품목)', line='333-335', cond='V_LOG_MESSAGE IS NOT NULL',
      force='FP_AUTO_SHIP_FROM_TO 품목에 생산계획을 넣고 LOT_SIZE 를 두지 않음', expect='ORA-01476 으로 중단, 전체 되돌림, ERROR 로그, 문자 57',
      steps=FXT + bk(OUTS, FPFX) + FX + [fitem(), item(), fpauto(), fp('{D+2}', 100)] + PARENT + err(C2, 'ORA-01476')),
 dict(id='CUTOFF-13', sp=SP, kind=2, title='확정 하위 SP 오류(TIME_ZONE 코드 12자)', line='352-354', cond='V_LOG_MESSAGE IS NOT NULL',
      force='공통 코드 TIME_ZONE KR 에 SEGMENT1 12자 행(VALID_YN N)을 추가', expect='ORA-06502 로 중단, 전체 되돌림, ERROR 로그, 문자 57',
      steps=bk(OUTS, 'SCM_ADM_LOOKUP_MASTER_DETAIL') + [TZ] + PARENT + err(C3, 'ORA-06502')),
 dict(id='CUTOFF-14', sp=SP, kind=2, title='FP 자동 확정 하위 SP 오류(업체 코드 길이 초과)', line='361-363', cond='V_LOG_MESSAGE IS NOT NULL',
      force='자동 출하 도착 사이트 HQ_VENDOR_CODE 31자', expect='ORA-12899 로 중단, 전체 되돌림, ERROR 로그, 문자 57',
      steps=FXT + bk(OUTS, FPFX) + [site(), sal(hq='V' * 31), bod(), fitem(), item(), fpauto(), lot(10, split='N'), fp('{D+2}', 100)] + PARENT + err(C4, 'ORA-12899')),
 dict(id='CUTOFF-15', sp=SP, kind=2, title='음수 재고 메일 하위 SP 오류(확정 구간 날짜 초과)', line='393-395', cond='V_LOG_MESSAGE IS NOT NULL',
      force='ZZZZ 일정 99991106 을 완료로 넣고 SHIP_FROZEN 300, 출하요청 99991110 추가', expect='ORA-01841 로 중단(수신자 조회 전), 전체 되돌림, ERROR 로그, 문자 57', sends='메일 발송 전에 오류 남',
      steps=FXT + bk(OUTS, BASE, 'DM_PLN_SHIPMENT_REQ', 'SCM_ADM_SMS_MAIL_SEND_LOG') + [site(frozen=300), sal(), bod(), SC5, req('99991110', 100)] + PARENT + err('PR_SSP_MAIL_SEND_BATCH_N', 'ORA-01841')),
 dict(id='CUTOFF-16', sp=SP, kind=2, title='음수 재고 메일 하위 SP 가 예외를 그대로 냄(일정 날짜 99999999)', line='475-508', cond='WHEN OTHERS',
      force='ZZZZ 일정 99999999 를 완료로 넣음. TO_DATE 가 하위 SP 예외 처리 밖에서 실패', expect='하위 SP 이름 없이 ORA-018xx ERROR 로그, 전체 되돌림, 문자 57',
      steps=bk(OUTS) + [ins('SSP_MST_SHIP_PLAN_SCHEDULE', COMPANY_ID='ZZZZ', PLAN_START_YYYYMMDD='99999999', ERP_STOCK_CUTOFF_YN='Y', OWMS_STOCK_CUTOFF_YN='Y', CURRENT_PLAN_DATE_YN='Y')] + PARENT + [RUN, ('raised', '%ORA-20001%ORA-018%'),
          ('log', SP, 'ERROR', 1, 1, 'ORA-018%'), ('sms', 1, 1), ('eq', '진행 표시 되돌림', FLAG, 'NNN')]),
 dict(id='CUTOFF-17', sp=SP, kind=2, title='삭제 메일 하위 SP 오류', line='411-413', cond='V_LOG_MESSAGE IS NOT NULL', force='-', expect='-', skip='강제 방법 없음',
      why='발송 전 구간에 오류 낼 자료 없음. 본문 변수 V_BODY_CONT 4000자, 조회 값 최대 = 사이트명 1000자 2개와 품목, 별칭 50자 등. SITE_DESCRIPTION 은 1000자가 한도. 남은 방법은 SMTP 실패인데 사내는 실제 접속을 시도하고 클라우드 개발은 발송 구문이 비어 오류 없음', steps=[]),
 dict(id='CUTOFF-18', sp=SP, kind=2, title='OWMS CUTOFF 적재 오류(사이트 변환 값 없음)', line='252-258', cond='FN_GET_SCM_SITE_ID_PLANT 값 없음 → C2.FROM_SITE NOT NULL',
      force='ZZZZ 사이트 VALID_YN = N, 전일 OWMS 재고 1건', expect='ORA-01400 으로 중단, 전체 되돌림, ERROR 로그, 문자 57',
      steps=bk(OUTS, 'SCM_MST_SITE', 'SCM_MST_ITEM_SN', 'SSP_DNM_OWMS_STOCK') + [site(valid='N'), item(), owms()] + PARENT + [RUN, ('raised', '%ORA-20001%ORA-01400%'), ('log', SP, 'ERROR', 1, 1, '%ORA-01400%FROM_SITE%'), ('sms', 1, 1),
          ('eq', '진행 표시 되돌림', FLAG, 'NNN'), ('eq', 'C2 없음', "SELECT COUNT(*) FROM SSP_ANL_OWMS_STOCK_C2 WHERE COMPANY_ID='ZZZZ' AND CUTOFF_DATE='{D-1}'", '0')]),
 dict(id='CUTOFF-19', sp=SP, kind=2, title='82 Pack 출하계획 전송 오류는 자체 ERROR 로그만 남고 상위는 정상 종료', line='444-448', cond='V_XIF_ERRFLAG 결과 미사용',
      force='NERP 변환값(SCP_SITE_ID)을 40자로 넣어 PACKER_CODE 30자 초과', expect='전송 SP ERROR 1건, 상위 ERROR 0건, 진행 표시 YYY, 계획 생성, 전송 0건', sends='메일 수신자 0명',
      steps=FXT + bk(OUTS, BASE, 'DM_PLN_SHIPMENT_REQ', 'NERP_CONV_MASTER') + [site(osp='Y'), sal(), bod(), fitem(), req('{D+5}', 100),
          ins('NERP_CONV_MASTER', CODETYPE='SCP_SITE_ID', OLD_VALUE1='ZZPLT', OLD_VALUE2='-', OLD_VALUE3='-', OLD_VALUE4='-', NEW_VALUE1='Z' * 40, NEW_VALUE2='-', NEW_VALUE3='-', NEW_VALUE4='-', ELEMENT1='-', ELEMENT2='-', ELEMENT3='-', ELEMENT4='-')] + PARENT + [
          RUN, ('raised', None), ('log', X82, 'ERROR', 1, 1, '%ORA-12899%'), ('log', SP, 'ERROR', 0, 0), ('log', SP, 'END', 1, 1), ('eq', '진행 표시', FLAG, 'YYY'), ('eq', '출하요청 계획', pl("MEASURE='SHIP_REQ'"), '100'),
          ('eq', '전송 0건', "SELECT COUNT(*) FROM XIF_SCS_PACK_SHIP_PLAN_S_SN WHERE PACKER_CODE LIKE 'ZZ%'", '0')]),
 dict(id='CUTOFF-20', sp=SP, kind=2, title='WA 법인 FP 전송 SP 오류 시 상위 전체 되돌림', line='1304-1306 (CONFIRM_BATCH_N)', cond='V_WA_TARGET_COMPANY = V_COMPANY_ID',
      force='SSP_PLN_FP_SHIP_TARGET_WA 를 ZZZZ 로 바꾸고 품목 OPERATION_GROUP 을 비움(XIF NOT NULL 오류)', expect='WA SP ERROR 기록, 오류가 상위로 올라가 ERROR 로그, 진행 표시 NNN 으로 되돌림, 계획 0건',
      sends='메일 수신자 0명', steps=FXT + bk(OUTS, BASE, 'DM_PLN_SHIPMENT_REQ', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'XIF_FP_SSP_SALES_EXFACTORY_S_SN') + [site(), sal(), bod(), fitem(op=None), req('{D+5}', 100),
          ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET VALID_YN='N' WHERE LOOKUP_TYPE='SSP_PLN_FP_SHIP_TARGET_WA'", 0), look('SSP_PLN_FP_SHIP_TARGET_WA', 'ZZZZ')] + PARENT + [
          RUN, ('raised', '%ORA-20001%'), ('log', 'PR_SSP_PLN_FP_SHIP_TARGET_WA', 'START', 1), ('log', 'PR_SSP_PLN_FP_SHIP_TARGET_WA', 'ERROR', 1, None, '%ORA-01400%OPERATION_GROUP%'), ('log', SP, 'ERROR', 1, 1, '%ORA-01400%'),
          ('eq', '진행 표시 되돌림', FLAG, 'NNN'), ('eq', '계획 0건', PC, '0')]),
 dict(id='CUTOFF-21', sp=SP, kind=2, title='WA 법인 FP 전송 뒤 다음 하위 SP 오류 시 전체 되돌림', line='1304-1306 (CONFIRM_BATCH_N)', cond='V_WA_TARGET_COMPANY = V_COMPANY_ID',
      force='SSP_PLN_FP_SHIP_TARGET_WA 를 ZZZZ 로 바꾸고 메일 하위 SP 에서 ORA-01841', expect='ERROR 로그, 진행 표시 NNN 으로 되돌림',
      sends='메일 발송 전에 오류 남. FP 전송 이력 1행(ZZZZ)은 원복', steps=FXT + bk(OUTS, BASE, 'DM_PLN_SHIPMENT_REQ', 'SCM_ADM_LOOKUP_MASTER_DETAIL', 'XIF_FP_SSP_SALES_EXFACTORY_S_SN', 'SCM_ADM_SMS_MAIL_SEND_LOG') + [site(frozen=300), sal(), bod(), SC5, req('99991110', 100),
          ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET VALID_YN='N' WHERE LOOKUP_TYPE='SSP_PLN_FP_SHIP_TARGET_WA'", 0), look('SSP_PLN_FP_SHIP_TARGET_WA', 'ZZZZ')] + PARENT + [
          RUN, ('raised', '%ORA-20001%'), ('log', SP, 'ERROR', 1, 1, '%PR_SSP_MAIL_SEND_BATCH_N;%ORA-01841%'), ('eq', '진행 표시 되돌림', FLAG, 'NNN'), ('eq', 'FP 전송 이력 없음', "SELECT COUNT(*) FROM SCP_PLN_INTERFACE_SEND_H WHERE DIVISION_ID='ZZZZ'", '0')]),

 # 2 오류: 하위 SP 직접 호출. COMMIT 없음
 dict(id='CUTOFF-31', sp=C1, kind=2, mode='TXN', title='HOLD 재고 이월 키 중복', line='1191, 1235', cond='WHEN OTHERS → R_ERROR_MSG', force='HOLD 1건을 같은 HOLD_ID 로 전일과 당일에 넣음', expect='OUT 에 ORA-00001, 예외는 밖으로 나오지 않음',
      steps=bk('SCM_MST_SITE', 'SSP_ANL_HOLD_STOCK', 'SSP_ANL_SHIP_PLAN_C') + [site(), hold('ZZH1'), hold('ZZH1', '{D}'), child(C1), ('raised', None), ('outlike', '%ORA-00001%HOLD_STOCK%')]),
 dict(id='CUTOFF-32', sp=C2, kind=2, mode='TXN', title='LOT_SIZE = 0 인 자동 출하 품목', line='844-846, 1391', cond='WHEN OTHERS → R_ERROR_MSG', force='SCP_MST_SHIPMENT_LOT_SIZE.LOT_SIZE = 0', expect='OUT 에 ORA-01476. 846행 LOT_SIZE = 0 분기는 실행되지 않음(원본 동일 순서)',
      steps=FXT + bk(FPFX, 'SSP_ANL_SHIP_PLAN_C') + FX + [fitem(), item(), fpauto(), lot(0), fp('{D+2}', 100), child(C2), ('raised', None), ('outlike', '%ORA-01476%')]),
 dict(id='CUTOFF-33', sp=C3, kind=2, mode='TXN', title='LOT_SIZE = 0 인 출하요청 확정', line='237, 1310', cond='WHEN OTHERS → R_ERROR_MSG', force='확정 대상 1건과 LOT_SIZE = 0, SPLIT_YN = Y', expect='OUT 에 ORA-01476',
      steps=FXT + bk(BASE, TX, 'SCP_MST_SHIPMENT_LOT_SIZE') + FX + [plan('ZZITEM', '{D}', 100), lot(0), child(C3), ('raised', None), ('outlike', '%ORA-01476%')]),
 dict(id='CUTOFF-34', sp=C3, kind=2, mode='TXN', title='출하요청 요청자 101자 확정', line='94, 1310', cond='WHEN OTHERS → R_ERROR_MSG', force='확정 대상 1건 REQUESTOR 101자', expect='OUT 에 ORA-12899',
      steps=FXT + bk(BASE, TX) + FX + [plan('ZZITEM', '{D}', 100, by='U' * 101), child(C3), ('raised', None), ('outlike', '%ORA-12899%REQUESTOR%')]),
 dict(id='CUTOFF-35', sp=C4, kind=2, mode='TXN', title='TIME_ZONE 코드 12자', line='83, 1181', cond='WHEN OTHERS → R_ERROR_MSG', force='공통 코드 TIME_ZONE KR 에 SEGMENT1 12자 행 추가', expect='OUT 에 ORA-06502',
      steps=bk('SCM_ADM_LOOKUP_MASTER_DETAIL') + [TZ, child(C4), ('raised', None), ('outlike', '%ORA-06502%')]),
 dict(id='CUTOFF-36', sp=C5, kind=2, mode='TXN', title='확정 번호 21자는 오류를 남기지 않고 끝남', line='28, 226-227', cond='WHEN OTHERS THEN NULL', force='CONFIRM_ID 21자로 호출', expect='예외 없음, 로그 없음, 경로 0건',
      steps=[VROUTE] + bk('SSP_ANL_SHIP_CONFIRM_ROUTE') + [route('ZZ' + '1' * 19, '{ROUTE}'), ('raised', None), ('log', C5, 'ERROR', 0, 0), ('eq', '경로 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM_ROUTE WHERE CONFIRM_ID LIKE 'ZZ%'", '0')]),

 # 1 건너뜀: 경로
 dict(id='CUTOFF-41', sp=C5, kind=1, mode='TXN', title='ROUTE_ID 가 없으면 확정 경로를 만들지 않음', line='31', cond='V_LV_ROUTE_ID IS NOT NULL', force='ROUTE_ID NULL 로 호출. 같은 세션에서 값 있는 1건은 생성됨', expect='NULL 건 0건, 값 있는 건 1건',
      steps=[VROUTE] + bk('SSP_ANL_SHIP_CONFIRM_ROUTE') + [('run', "BEGIN PR_SSP_ANL_SHIP_CONFIRM_ROUTE('ZZR01',NULL); PR_SSP_ANL_SHIP_CONFIRM_ROUTE('ZZR02',{ROUTE}); END;"), ('raised', None),
          ('eq', '생성된 확정 번호', "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_ANL_SHIP_CONFIRM_ROUTE WHERE CONFIRM_ID LIKE 'ZZR%'", 'ZZR02')]),

 # 3 알림
 dict(id='CUTOFF-51', sp=SP, kind=3, title='오류 시 문자 57(Daily Plan Cutoff Error) 호출', line='502', cond='WHEN OTHERS', force='TIME_ZONE 코드 12자 행 추가', expect='문자 배치 1회, 법인 코드가 파라미터로 넘어감', sends='문자 57. 수신자 차단으로 적재 0건',
      steps=bk(OUTS, 'SCM_ADM_LOOKUP_MASTER_DETAIL') + [TZ] + PARENT + [RUN, ('raised', '%PARAMS=ZZZZ,%'), ('sms', 1, 1), ('log', SP, 'ERROR', 1, 1)]),

 # 4 제외
 dict(id='CUTOFF-61', sp=SP, kind=4, title='OWMS 재고 CUTOFF 에서 빠지는 재고', line='292-303', cond="S.PLANT_ID = O.PLANT_ID, OPERATION_GROUP 일치, SITE_TYPE = 'PLANT', O.CUTOFF_DATE = 전일", force='정상 1건, 전전일 1건, 공장 없음 1건, 품목 그룹 다름 1건',
      expect='C2 정상 1건만, 진행 표시 YYY. IF_STOCK_CHECK 0행은 통과', sends='메일 수신자 0명',
      steps=bk(OUTS, 'SCM_MST_SITE', 'SCM_MST_ITEM_SN', 'SSP_DNM_OWMS_STOCK') + [site(), item(), item('ZZIT2', 'A'), owms(), owms('{D-2}', pal='ZZPAL2'), owms(plant='ZZXX', pal='ZZPAL3'), owms(i='ZZIT2', pal='ZZPAL4')] + PARENT + [
          RUN, ('raised', None), ('eq', 'C2 정상 건만', "SELECT LISTAGG(PALLET_ID,',') WITHIN GROUP(ORDER BY PALLET_ID) FROM SSP_ANL_OWMS_STOCK_C2 WHERE COMPANY_ID='ZZZZ' AND CUTOFF_DATE='{D-1}'", 'ZZPAL1'), ('eq', '진행 표시', FLAG, 'YYY')]),
 dict(id='CUTOFF-62', sp=SP, kind=4, title='OWMS 재고가 전부 빠져도 OWMS_STOCK_CUTOFF_YN = Y', line='306', cond='UPDATE OWMS_STOCK_CUTOFF_YN', force='전전일 OWMS 재고 1건만 둠', expect='C2 0건, 진행 표시 YYY', sends='메일 수신자 0명',
      steps=bk(OUTS, 'SCM_MST_SITE', 'SCM_MST_ITEM_SN', 'SSP_DNM_OWMS_STOCK') + [site(), item(), owms('{D-2}')] + PARENT + [RUN, ('raised', None),
          ('eq', 'C2 0건', "SELECT COUNT(*) FROM SSP_ANL_OWMS_STOCK_C2 WHERE COMPANY_ID='ZZZZ' AND CUTOFF_DATE='{D-1}'", '0'), ('eq', '진행 표시', FLAG, 'YYY')]),
 dict(id='CUTOFF-63', sp=C1, kind=4, mode='TXN', title='계획 CUTOFF 에서 빠지는 자료', line='188-202, 297-307, 337, 416-427, 503-509, 572, 838-839, 868-870, 1120, 1167-1173',
      cond='FP_AUTO 제외, MEASURE, 기간, 법인, CHANGE_TYPE = C, 생산 공정, OWMS 상태, FINAL_ITEM, HOLD SP/1', force='정상 행과 조건을 벗어난 행을 같이 넣음', expect='정상 행만 SSP_ANL_SHIP_PLAN_C 에 남음',
      steps=FXT + bk(BASE, 'DM_PLN_SHIPMENT_REQ', 'SSP_ANL_SHIP_PLAN_C', 'SSP_ANL_SHIP_CONFIRM', 'SSP_DNM_FP_PLAN_FROZEN', 'SSP_ANL_OWMS_STOCK_C2', 'SSP_DNM_GMES_STOCK_81_82', 'SCM_DNM_CELL_INHOUSE_PLAN_SN', 'SSP_ANL_HOLD_STOCK', 'SCM_ADM_LOOKUP_MASTER_DETAIL') + FX + [
          site('ZZPLT2', comp='ZZZY', plant='ZZPM')] + [fitem(i) for i in ('ZZITEM', 'ZZIT2', 'ZZIT3', 'ZZIT5', 'ZZIT6')] + [
          req('{D+5}', 100), req('{D+1}', 7), req('{D+55}', 100, 'ZZIT2'), req('{D+5}', 100, 'ZZIT3'), req('{D+5}', 100, 'ZZIT4'), req('{D+5}', 100, 'ZZIT5', meas='ZZM'), req('{D+5}', 100, 'ZZIT6', fr='ZZPLT2'), fpauto('ZZIT3'),
          conf('ZZC01', '{D}', 30), conf('ZZC02', '{D+1}', 70, 'N'), conf('ZZC03', '{D-2}', 11),
          fp('{D+3}', 50), fp('{D+4}', 60, op='XXXX'), fp('{D+6}', 0), fp('{D+55}', 5),
          look('OWMS_STOCK_STATUS', 'ZZOK', a1='Y'), look('OWMS_STOCK_STATUS', 'ZZNG', a1='N'), c2('{D-2}', 40), c2('{D-2}', 400, 'ZZNG', 'ZZP2')] + [
          ins('SSP_DNM_GMES_STOCK_81_82', DIVISION_ID='82', COMPANY_ID='ZZZZ', FROM_SITE='ZZPLT', AVAILABLE_YN=a, YYYYMMDD='{D-1}', PLANT_ID='ZZPL', AREAID='-', BOXID=b, ITEM_ID='ZZITEM', LOTID='-', LOT_QTY=q, OQC_INSP_RESULT=o, MES_HOLD_YN=m, QMS_HOLD_YN='N')
          for a, b, q, o, m in (('Y', 'ZZB1', 5, 'Y', 'N'), ('N', 'ZZB2', 9, 'N', 'N'), ('N', 'ZZB3', 8, 'Y', 'Y'))] + [
          ins('SCM_DNM_CELL_INHOUSE_PLAN_SN', CATEGORY=ca, INSTANCE_ID='ZZ', COMPANY_ID='ZZZZ', DIVISION_ID='82', SITE_ID='ZZS', PLANT_ID='ZZPL', ITEM_ID='ZZITEM', STORAGE_ID='-', SOC_ID='-', MARKET='-', PLAN_DATE="=TO_DATE('{D+6}','YYYYMMDD')", QTY=q)
          for ca, q in (('MOVING', 12), ('ZZX', 13))] + [hold('ZZH1'), hold('ZZH2', seq=2)] + [
          child(C1), ('raised', None), ('outlike', None),
          ('eq', '출하요청 = 정상 2건', pl("MEASURE='SHIP_REQ'"), '107'), ('eq', '빠진 품목 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND ITEM_ID<>'ZZITEM'", '0'),
          ('eq', '출하계획 = 확정 30 + 확정구간 뒤 요청 100', pl("MEASURE='SHIP_PLAN'"), '130'), ('eq', '생산계획 = 정상 공정 50', pl("MEASURE='PROD_PLAN'"), '50'), ('eq', '이동 = MOVING 12', pl("MEASURE='INTN_MOVEMENT'"), '12'),
          ('eq', '기초재고 = OWMS 40 + MES 5', pl("MEASURE='WH_STOCK' AND YYYYMMDD='{D-1}'"), '45'),
          ('eq', 'HOLD 이월 = SEQ 1 만', "SELECT LISTAGG(HOLD_ID||PLAN_START_YYYYMMDD,',') WITHIN GROUP(ORDER BY HOLD_ID) FROM SSP_ANL_HOLD_STOCK WHERE FROM_SITE='ZZPLT'", 'ZZH1{D},ZZH2{D-1}')]),
 dict(id='CUTOFF-64', sp=C1, kind=4, mode='TXN', title='사업부 VALID_YN = N 이면 새 계획 없이 옛 계획만 지워짐', line='105-108, 1029', cond="VALID_YN = 'Y' AND ATTRIBUTE3 IN ('81','82')", force='SCM_MST_DIVISION 82 VALID_YN = N, 옛 계획 1건', expect='ZZZZ 전일 계획 0건',
      steps=FXT + bk(BASE, 'DM_PLN_SHIPMENT_REQ', 'SSP_ANL_SHIP_PLAN_C', 'SCM_MST_DIVISION') + FX + [fitem(), req('{D+5}', 100), plan('ZZITEM', '{D}', 9), ('dml', "UPDATE SCM_MST_DIVISION SET VALID_YN='N' WHERE DIVISION_ID='82'"),
          child(C1), ('raised', None), ('outlike', None), ('eq', '계획 0건', PC, '0')]),
 dict(id='CUTOFF-65', sp=C2, kind=4, mode='TXN', title='FP 자동 계획에서 빠지는 품목', line='244-250, 402-410, 549-565, 573-583', cond="FP_AUTO VALID_YN = 'Y', SCP_OPERATION_GROUP = 'P', 법인간 이동은 비운 임시표 EXISTS", force='정상 품목 1, 자동 출하 VALID_YN = N 품목 1, 품목 그룹 A 품목 1, MOVING 1건',
      expect='정상 품목 출하계획 100만 생성, 이동 0(244행 EXISTS 대상이 비어 있어 항상 0)',
      steps=FXT + bk(FPFX, 'SSP_ANL_SHIP_PLAN_C', 'SCM_DNM_CELL_INHOUSE_PLAN_SN') + FX + [fitem(i) for i in ('ZZITEM', 'ZZIT2', 'ZZIT3')] + [item(), item('ZZIT2'), item('ZZIT3', 'A'), fpauto(), fpauto('ZZIT2', 'N'), fpauto('ZZIT3')] + [
          lot(10, i) for i in ('ZZITEM', 'ZZIT2', 'ZZIT3')] + [fp('{D+2}', 100, i) for i in ('ZZITEM', 'ZZIT2', 'ZZIT3')] + [
          ins('SCM_DNM_CELL_INHOUSE_PLAN_SN', CATEGORY='MOVING', INSTANCE_ID='ZZ', COMPANY_ID='ZZZZ', DIVISION_ID='82', SITE_ID='ZZS', PLANT_ID='ZZPL', ITEM_ID='ZZITEM', STORAGE_ID='-', SOC_ID='-', MARKET='-', PLAN_DATE="=TO_DATE('{D+6}','YYYYMMDD')", QTY=12),
          child(C2), ('raised', None), ('outlike', None), ('eq', '출하계획 100', pl("MEASURE='SHIP_PLAN'"), '100'), ('eq', '빠진 품목 0건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND ITEM_ID<>'ZZITEM'", '0'), ('eq', '이동 0', pl("MEASURE='INTN_MOVEMENT'"), '0')]),
 dict(id='CUTOFF-66', sp=C3, kind=4, mode='TXN', title='확정에서 빠지는 출하요청', line='224-282, 1034-1088, 1235-1280', cond='BOD 뷰, MEASURE, QTY > 0, 확정구간 > 0, CONFIRM_FLAG = N, 기간, 이전 계획 확정, FP_AUTO', force='정상 1행과 조건을 벗어난 8행', expect='정상 1행만 확정. 확정구간 안에서 빠진 행은 D, 이전 계획이 Y 인 행은 Y',
      steps=FXT + bk(BASE, TX, 'SCM_ADM_LOOKUP_MASTER_DETAIL') + FX + [site('ZZPLT0', frozen=0, plant='ZZPN'), bod('ZZBOD0', 'ZZPLT0'),
          plan('ZZI1', '{D}', 10), plan('ZZI2', '{D}', 0), plan('ZZI3', '{D}', 10, 'Y'), plan('ZZI4', '{D+5}', 10), plan('ZZI5', '{D}', 10, b='ZZNOBOD'), plan('ZZI6', '{D}', 10), plan('ZZI6', '{D}', 10, 'Y', start='{D-2}'),
          plan('ZZI7', '{D}', 10), fpauto('ZZI7'), plan('ZZI8', '{D}', 10, b='ZZBOD0', fr='ZZPLT0'), plan('ZZI9', '{D}', 10, meas='SHIP_PLAN'),
          child(C3), ('raised', None), ('outlike', None), ('eq', '확정된 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZPL%' AND PLAN_START_YYYYMMDD='{D-1}'", 'ZZI1'),
          ('eq', 'ERP 전송', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE FROM_SITE='ZZPLT'", 'ZZI1'),
          ('eq', '정상', fl('ZZI1'), 'YC'), ('eq', '수량 0', fl('ZZI2'), '--'), ('eq', '이미 Y', fl('ZZI3'), 'Y-'), ('eq', '확정구간 밖', fl('ZZI4'), '--'), ('eq', 'BOD 없음', fl('ZZI5'), 'D-'), ('eq', '이전 계획 Y', fl('ZZI6'), 'Y-'),
          ('eq', 'FP_AUTO', fl('ZZI7'), 'D-'), ('eq', '확정구간 0', fl('ZZI8'), '--'), ('eq', 'MEASURE 다름', fl('ZZI9', 'SHIP_PLAN'), '--')]),
 dict(id='CUTOFF-67', sp=C4, kind=4, mode='TXN', title='FP 자동 확정에서 빠지는 출하계획', line='227-293, 1047-1151', cond='FP_AUTO VALID_YN, 품목 그룹 P, MEASURE, QTY > 0, CONFIRM_FLAG = N, 기간, 이전 계획 확정', force='정상 1행과 조건을 벗어난 7행', expect='정상 1행만 확정. 확정구간 안에서 빠진 행은 D',
      steps=FXT + bk(BASE, TX, 'SCM_MST_ITEM_SN', 'SCM_ADM_LOOKUP_MASTER_DETAIL') + FX + [item('ZZI%d' % n, 'A' if n == 3 else 'P') for n in range(1, 9)] + [fpauto('ZZI%d' % n, 'N' if n == 2 else 'Y') for n in range(1, 9)] + [
          plan('ZZI1', '{D}', 10, meas='SHIP_PLAN'), plan('ZZI2', '{D}', 10, meas='SHIP_PLAN'), plan('ZZI3', '{D}', 10, meas='SHIP_PLAN'), plan('ZZI4', '{D}', 0, meas='SHIP_PLAN'), plan('ZZI5', '{D}', 10, 'Y', meas='SHIP_PLAN'),
          plan('ZZI6', '{D}', 10, meas='SHIP_PLAN'), plan('ZZI6', '{D}', 10, 'Y', meas='SHIP_PLAN', start='{D-2}'), plan('ZZI7', '{D+5}', 10, meas='SHIP_PLAN'), plan('ZZI8', '{D}', 10),
          child(C4), ('raised', None), ('outlike', None), ('eq', '확정된 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZPL%' AND PLAN_START_YYYYMMDD='{D-1}'", 'ZZI1')] + [
          ('eq', n, fl(i, m), x) for n, i, m, x in (('정상', 'ZZI1', 'SHIP_PLAN', 'YC'), ('자동 출하 N', 'ZZI2', 'SHIP_PLAN', 'D-'), ('품목 그룹 A', 'ZZI3', 'SHIP_PLAN', 'D-'), ('수량 0', 'ZZI4', 'SHIP_PLAN', '--'), ('이미 Y', 'ZZI5', 'SHIP_PLAN', 'Y-'),
                                              ('이전 계획 Y', 'ZZI6', 'SHIP_PLAN', 'Y-'), ('확정구간 밖', 'ZZI7', 'SHIP_PLAN', '--'), ('MEASURE 다름', 'ZZI8', 'SHIP_REQ', '--'))]),
 dict(id='CUTOFF-68', sp=C5, kind=4, mode='TXN', title='경로 기준정보에 없는 ROUTE_ID', line='122, 126, 219', cond='EXISTS SCP_MST_DISTRIBUTION_ROUTE', force='없는 ROUTE_ID -9999 로 호출', expect='-9999 건 0건, 정상 건 1건',
      steps=[VROUTE] + bk('SSP_ANL_SHIP_CONFIRM_ROUTE') + [('run', "BEGIN PR_SSP_ANL_SHIP_CONFIRM_ROUTE('ZZR01',-9999); PR_SSP_ANL_SHIP_CONFIRM_ROUTE('ZZR02',{ROUTE}); END;"), ('raised', None),
          ('eq', '생성된 확정 번호', "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_ANL_SHIP_CONFIRM_ROUTE WHERE CONFIRM_ID LIKE 'ZZR%'", 'ZZR02')]),
 dict(id='CUTOFF-69', sp=C1, kind=2, mode='TXN', title='BOD 뷰에 없는 BOD 로 요청하면 오류', line='182, 1034', cond='SCP_MST_BOD_N_V 외부 조인, BOD_ID 빈 값', force='출하요청 1건 BOD_ID = ZZNOBOD', expect='OUT 에 BOD_ID IS NULL 과 행 키, 계획 저장 0건(AS-IS BOD_ID NOT NULL 오류)',
      steps=FXT + bk(BASE, 'DM_PLN_SHIPMENT_REQ', 'SSP_ANL_SHIP_PLAN_C') + FX + [fitem(), req('{D+5}', 100, b='ZZNOBOD'), child(C1), ('raised', None), ('outlike', '%ORA-20001%BOD_ID IS NULL%ZZITEM%'),
          ('eq', '저장 건수', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_C WHERE COMPANY_ID='ZZZZ' AND MEASURE='SHIP_REQ'", '0')]),
]
