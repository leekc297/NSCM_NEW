# -*- coding: utf-8 -*-
"""KPI 7종, BI. 시험 법인 ZZZZ, 시험 사이트 ZZVT-A, ZZVT-T. 산출 기간 = 전주 월요일에서 일요일"""
W1 = "TO_CHAR(TRUNC(SYSDATE,'IW')-7,'YYYYMMDD')"
W7 = "TO_CHAR(TRUNC(SYSDATE,'IW')-1,'YYYYMMDD')"
P1 = "TO_CHAR(TRUNC(SYSDATE,'IW'),'YYYYMMDD')"
P7 = "TO_CHAR(TRUNC(SYSDATE,'IW')+6,'YYYYMMDD')"
LW = f"YYYYMMDD BETWEEN {W1} AND {W7}"
PW = f"YYYYMMDD BETWEEN {P1} AND {P7}"
WHO = "'ZZSSPVT',SYSDATE,'ZZSSPVT',SYSDATE"
ASR, BR, DIA, SPA, OTD, PSI, USR = ['PR_SSP_KPI_' + x for x in ('ASR_AUTO_SO_RATE', 'BR_BOD_REGISTRATION', 'DIA_DELIVERY_INSTRUCTION_ACCURACY', 'SPA_SHIPPING_PLAN_ACCURACY', 'SPA_OTD1', 'SHIPMENT_PSI_DW', 'USR_URGENT_SHIP_REQ')]
BI = 'PR_SSP_BI_SSP_RESULT_H'
PSIL = 'PR_SSP_KPI_SHIPMENT_PSI'


def R(sp):
    return ('run', f'BEGIN {sp}; END;')


def OK(sp):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', 0, 0), ('log', sp, 'TXN', 1, 1), ('log', sp, 'END', 1, 1)]


def ERR(sp, code):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', 1, 1, f'%{code}%' if code else None) if code else ('log', sp, 'ERROR', 1, 1), ('log', sp, 'END', 0, 0), ('log', sp, 'TXN', 0, 0)]


ITEM = ('var', 'item', "SELECT MIN(ITEM_ID) FROM SCP_MST_FINAL_ITEM WHERE DIVISION_ID='81' AND OPERATION_GROUP='P'")
OT = ('var', 'ot', "SELECT MAX(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='ERP_ORDER_TYPE' AND VALID_YN='Y' AND LENGTH(SEGMENT1) BETWEEN 3 AND 10")
OTN = ('var', 'otn', "SELECT NVL(MIN(SEGMENT1),'ZZNO') FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='ERP_ORDER_TYPE' AND VALID_YN='N'")
SSN = ('var', 'ssn', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='ERP_SSP_TYPE' AND VALID_YN='N'")
XST = ('var', 'xst', "SELECT MIN(SEGMENT1) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE LOOKUP_TYPE='SSP_SHIP_RESULT_EXCEPT_STORAGE' AND VALID_YN='Y'")
BS = ('backup', 'SCM_MST_SITE', "DIVISION_ID='81' AND SCM_SITE_ID LIKE 'ZZVT%'")
BX = ('backup', 'SCM_DNM_EXFACTORY_RESULT', "COMPANY_ID='ZZZZ' AND DIVISION_ID='81' AND ORDER_NO LIKE 'ZZV%'")


def site(sid, plant="'ZZP1'", osp="'N'", logi='NULL', typ='PLANT', og='P', site_id='NULL', city='NULL', ctry='NULL'):
    return ('dml', f"INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,PLANT_ID,OPERATION_GROUP,SITE_DESCRIPTION,SITE_TYPE,VMI_YN,VALID_YN,OSP_YN,LOGISTIC_PLANT_ID,COMPANY_ID,SITE_ID,CITY,COUNTRY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('81','{sid}',{plant},'{og}','{sid}','{typ}','N','Y',{osp},{logi},'ZZZZ',{site_id},{city},{ctry},{WHO})")


def ex(no, status="'D40'", frm="'ZZVT-A'", to="'ZZVT-T'", sto='ZZST', ot='{ot}', ssp='NULL', day=W1, qty='5', conf='NULL'):
    return ('dml', f"INSERT INTO SCM_DNM_EXFACTORY_RESULT (COMPANY_ID,DIVISION_ID,SITE_ID,PLANT_ID,DOC_TYPE,DOC_SEQ,ORDER_NO,ORDER_ITEM_SEQ,DELIVERY_NO,DELIVERY_ITEM_SEQ,ITEM_ID,ORIGIN_ITEM_ID,EXFACTORY_STATUS,FROM_SCM_SITE_ID,TO_SCM_SITE_ID,ORDER_TYPE_CODE,STORAGE_ID,ORDER_CREATE_DATE,EXFACTORY_DATE,EXFACTORY_QTY,SSP_TYPE,CONFIRM_ID,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('ZZZZ','81','ZZ','ZZP1','Z','1','{no}','1','{no}','1','{{item}}','{{item}}',{status},{frm},{to},'{ot}','{sto}',{day},{day},{qty},{ssp},{conf},SYSDATE,SYSDATE)")


SITES = [site('ZZVT-A'), site('ZZVT-T', typ='SALES')]
BAD = site('ZZVT-A', plant='NULL', osp='NULL')
BT_OTD = [('backup', 'SSP_KPI_SPA_OTD1_C', f"VERSION_TYPE='RESULT' AND {LW}"), ('backup', 'SSP_KPI_SPA_OTD1', LW)]
WIN = ('var', 'win', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'YYYYMMDD')=TO_CHAR(TRUNC(SYSDATE,'IW'),'YYYYMMDD') AND TO_CHAR(SYSDATE,'HH24') BETWEEN '06' AND '21'")
WIN01 = ('var', 'win', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'YYYYMMDD')=TO_CHAR(TRUNC(SYSDATE,'IW'),'YYYYMMDD') AND TO_CHAR(SYSDATE,'HH24')='01'")
AP = [('var', 'apsite', "SELECT MAX(SEGMENT1) FROM SCM_SYS_LOOKUP_VALUE_SN WHERE LOOKUP_TYPE_CODE='AUTO_PLAN_CALL_FLAG' AND ACTIVE_FLAG='Y' AND REGEXP_LIKE(SEGMENT2,'^[0-9]{6}$') AND TO_CHAR(FN_SITE_TIME_SN(SEGMENT1),'YYYYMMDD')='{D}' AND TO_CHAR(FN_SITE_TIME_SN(SEGMENT1),'HH24MISS')>=SEGMENT2"),
      ('var', 'aphms', "SELECT MIN(SUBSTR(SEGMENT2,1,2)||':'||SUBSTR(SEGMENT2,3,2)||':'||SUBSTR(SEGMENT2,5,2)) FROM SCM_SYS_LOOKUP_VALUE_SN WHERE LOOKUP_TYPE_CODE='AUTO_PLAN_CALL_FLAG' AND ACTIVE_FLAG='Y' AND REGEXP_LIKE(SEGMENT2,'^[0-9]{6}$') AND SEGMENT1='{apsite}' AND TO_CHAR(FN_SITE_TIME_SN(SEGMENT1),'HH24MISS')>=SEGMENT2")]
BL2 = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='BASIS_START_TIME_PLANT'")
L2OFF = ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET VALID_YN='N' WHERE LOOKUP_TYPE='BASIS_START_TIME_PLANT' AND VALID_YN='Y'", 0)


def l2(valid='Y', hms='{aphms}'):
    return ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('BASIS_START_TIME_PLANT','ZZP1','{hms}','AS054','ZZZZ','ZZZZ','{valid}',SYSDATE,SYSDATE)")


OTDSITES = [site('ZZVT-A', site_id="'{apsite}'"), site('ZZVT-T', typ='SALES')]
CCNT = "SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='RESULT' AND FROM_SITE='ZZVT-A' AND " + LW


def cins(vt='RESULT', day=W1):
    return ('dml', f"INSERT INTO SSP_KPI_SPA_OTD1_C (VERSION_TYPE,CONFIRM_ID,DIVISION_ID,PLANT_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,YYYYMMDD,PLAN_QTY,RESULT_QTY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('{vt}','-','81','ZZP1','P','ZZVT-A','ZZVT-T','{{item}}',{day},0,1,{WHO})")


OINS = ('dml', f"INSERT INTO SSP_KPI_SPA_OTD1 (COMPANY_ID,DIVISION_ID,PLANT_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,YYYYMMDD,YYYYMM,YYYYWW,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZZZ','81','ZZP1','P','ZZVT-A','ZZVT-T','{{item}}',{W1},SUBSTR({W1},1,6),TO_CHAR(TRUNC(SYSDATE,'IW')-7,'IYYYIW'),{WHO})")
OTDHEAD = [WIN, ITEM, OT] + AP
OTDALL = OTDHEAD + [BS, BX, BL2] + BT_OTD
BCF = ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'CZZVT%' OR CONFIRM_ID LIKE 'ZZVTC%'")


def cf(no, day=P1, qty='7', chg='C', frm='ZZVT-A', etd='NULL', pre='CZZVT'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM (CONFIRM_ID,CHANGE_TYPE,SHIPMENT_STATUS,DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,QTY,ETD_DATE,ETA_DATE) VALUES ('{pre}{no}','{chg}','C','81','{{D}}','SP',1,'{{item}}','{frm}','ZZVT-T',{day},{qty},{etd},{etd})")


BCAL = ('backup', 'SCM_SYS_CALENDAR_M', "BASIS_DATE=TRUNC(SYSDATE)")
BCAL53 = ('backup', 'SCM_SYS_CALENDAR_M', "BASIS_DATE=TRUNC(SYSDATE)-371")
CALOFF = ('dml', "UPDATE SCM_SYS_CALENDAR_M SET BASIS_YYYYMMDD='19000101' WHERE BASIS_DATE=TRUNC(SYSDATE)")
WK53 = ('var', 'wk53', "SELECT ISO_YYYYWW FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD=TO_CHAR(SYSDATE-371,'YYYYMMDD')")
WKNOW = ('var', 'wk', "SELECT ISO_YYYYWW FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD='{D}'")
BBI = [('backup', 'SCP_BI_SSP_RESULT_H', "PLAN_WEEK IN ('{wk53}','{wk}','999952')"), ('backup', 'SCP_BI_SSP_RESULT_H_COM', "PLAN_WEEK='{wk53}'")]
BISNAP = "SELECT COUNT(*)||'/'||TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYYMMDDHH24MISS') FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK IN ('{wk}','999952','{wk53}')"
BIFS = [('var', 'fs', "SELECT MIN(S.SCM_SITE_ID) FROM SCM_MST_SITE S JOIN SCM_MST_ITEM_SN T ON T.DIVISION_ID=S.DIVISION_ID AND T.COMPANY_ID=S.COMPANY_ID WHERE S.DIVISION_ID='81' AND S.SITE_TYPE='PLANT' AND LENGTH(S.SCM_SITE_ID)<=30 AND T.ITEM_TYPE NOT IN ('Q','R') AND LENGTH(T.ITEM_ID)<=50"),
        ('var', 'item', "SELECT MIN(T.ITEM_ID) FROM SCM_MST_SITE S JOIN SCM_MST_ITEM_SN T ON T.DIVISION_ID=S.DIVISION_ID AND T.COMPANY_ID=S.COMPANY_ID WHERE S.DIVISION_ID='81' AND S.SCM_SITE_ID='{fs}' AND T.ITEM_TYPE NOT IN ('Q','R') AND LENGTH(T.ITEM_ID)<=50")]


def bit(wk):
    return ('dml', f"INSERT INTO SCP_BI_SSP_RESULT_H (TARGET_WEEK,TARGET_MONTH,KPI_MONTH,PLAN_WEEK,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVT','ZZ','ZZ','{{{wk}}}',{WHO})")


BASR = [('backup', 'SSP_KPI_ASR_AUTO_SO_RATE', LW), ('backup', 'SSP_KPI_ASR_AUTO_SO_RATE_DW', LW)]
ASRT = ('dml', f"INSERT INTO SSP_KPI_ASR_AUTO_SO_RATE (YYYYMMDD,YYYYMM,WEEK_NAME,DIVISION_ID,FROM_SITE,SSP_SO,TOT_SO) VALUES ({W1},SUBSTR({W1},1,6),'ZZ','81','ZZVT-OLD',1,1)")
DIAT = ('dml', f"INSERT INTO SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY (DIVISION_ID,PLANT_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,YYYYMMDD,YYYYMM,WEEK_NAME,DO_QTY,EXFACTORY_QTY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('81','ZZP1','P','ZZVT-OLD','ZZ','ZZ',{W1},SUBSTR({W1},1,6),'ZZ',1,1,{WHO})")
SPAT = ('dml', f"INSERT INTO SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY (DIVISION_ID,PLANT_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,YYYYMMDD,YYYYMM,WEEK_NAME,RESULT_QTY,PLAN_QTY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('81','ZZP1','P','ZZVT-OLD','ZZ','ZZ',{W1},SUBSTR({W1},1,6),'ZZ',1,1,{WHO})")
BDIA = [('backup', 'SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY', LW)]
BSPA = [('backup', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C', f"VERSION_TYPE='RESULT' AND {LW}"), ('backup', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C', f"VERSION_TYPE='PLAN' AND {PW}"), ('backup', 'SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY', LW)]
C_ASR = "SELECT COUNT(*) FROM SSP_KPI_ASR_AUTO_SO_RATE WHERE " + LW
C_DIA = "SELECT COUNT(*) FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY WHERE " + LW
C_SPA = "SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY WHERE " + LW
C_OTDR = f"SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='RESULT' AND {LW}"
C_OTDP = f"SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='PLAN' AND {PW}"
BOTDP = ('backup', 'SSP_KPI_SPA_OTD1_C', f"VERSION_TYPE='PLAN' AND {PW}")
DWQ = "SELECT LISTAGG(TOT_SO_NO,',') WITHIN GROUP(ORDER BY TOT_SO_NO) FROM SSP_KPI_ASR_AUTO_SO_RATE_DW WHERE FROM_SITE LIKE 'ZZVT%' AND " + LW
BPSI = ('backup', 'SSP_KPI_SHIPMENT_PSI', "SUM_YYYYMMDD='{D}'")
BPC = ('backup', 'SSP_ANL_SHIP_PLAN_C', "DIVISION_ID='81' AND COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD IN ('{D-2}','{D-3}')")
BPR = ('backup', 'SCM_MST_FUTURE_PRICE', "DIVISION_ID='81' AND PROJECT_CODE='ZZVTP'")
C_PSI = "SELECT COUNT(*) FROM SSP_KPI_SHIPMENT_PSI WHERE SUM_YYYYMMDD='{D}'"


def pc(day='{D}', qty='1', meas='SHIP_PLAN', frm='ZZVT-A', to='ZZVT-T', inc='FOB', ps='{D-2}'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_PLAN_C (DIVISION_ID,COMPANY_ID,PLAN_START_YYYYMMDD,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID) VALUES ('81','ZZZZ','{ps}','{{item}}','{frm}','{to}','{meas}','{day}','-',{qty},'{inc}','SEA','ZZVTP','ZZ','-')")


BRQ = [('backup', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ', "CHANGE_REQ_NO LIKE 'ZZVT%'"), ('backup', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', "CHANGE_REQ_NO LIKE 'ZZVT%'"), ('backup', 'SSP_KPI_USR_URGENT_SHIP_REQ', "YYYYMMDD='{D-1}'")]
USRT = ('dml', "INSERT INTO SSP_KPI_USR_URGENT_SHIP_REQ (YYYYMMDD,YYYYMM,WEEK_NAME,DIVISION_ID,FROM_SITE,TO_SITE) VALUES ('{D-1}',SUBSTR('{D-1}',1,6),'ZZ','81','ZZVT-OLD','Z')")
C_USRN = "SELECT COUNT(*) FROM SSP_KPI_USR_URGENT_SHIP_REQ WHERE YYYYMMDD='{D-1}'"


def rq(no, st='A', t='TRUNC(SYSDATE)-1+10/24', div='81', new='Y', day='{D}', qty='3'):
    return [('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM_CHG_REQ (CHANGE_REQ_NO,CHANGE_TYPE,CHANGE_REQ_STATUS,DIVISION_ID,FROM_SITE,APPROVAL_TIME,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVT{no}','N','{st}','{div}','ZZVT-A',{t},{WHO})"),
            ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE (CHANGE_REQ_NO,CONFIRM_ID,NEW_YN,DIVISION_ID,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,NEW_YYYYMMDD,NEW_QTY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVT{no}','CZZVT{no}','{new}','{div}','ZZITEM','ZZVT-A','ZZVT-T','{{D}}','{day}',{qty},{WHO})")]


C_USR = "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_KPI_USR_URGENT_SHIP_REQ WHERE YYYYMMDD='{D-1}' AND FROM_SITE='ZZVT-A'"
BBR = ('backup', 'SSP_KPI_BR_BOD_REGISTRATION', "YYYYMMDD='{D}'")
BRBK = [BS, ('backup', 'SCM_MST_SITE_ITEM', "DIVISION_ID='81' AND PROJECT_CODE='ZZVTP'"), ('backup', 'SCM_MST_SITE_ITEM_PRIORITY', "DIVISION_ID='81' AND PROJECT_CODE='ZZVTP'"), ('backup', 'DM_PLN_MKT_FCST', "DIVISION_ID='81' AND PROJECT_CODE='ZZVTP'"),
        ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='INCOTERMS' AND SEGMENT1='ZZI'"), ('backup', 'SCP_MST_BOD', "BOD_ID='ZZVTBOD'"), ('backup', 'SCP_MST_DISTRIBUTION_ROUTE', "ROUTE_ID=999999991"), BBR]


def brf(to, inc='FOB', frm='ZZVT-A'):
    return [('dml', f"INSERT INTO DM_PLN_MKT_FCST (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,MEASURE,PLANT_SITE_ID,YYYYMMDD,QTY,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('81','ZZVTP','{to}','{{item}}','EXP','ZZ','{inc}','MKT_FCST','-','{{D}}',1,SYSDATE,SYSDATE)"),
            ('dml', f"INSERT INTO SCM_MST_SITE_ITEM_PRIORITY (PRIORITY_SEQ,DIVISION_ID,PLANT_SITE_ID,SALES_SITE_ID,PROJECT_CODE,ITEM_ID,PRIORITY,FROM_YYYYMMDD,TO_YYYYMMDD,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) SELECT NVL(MAX(PRIORITY_SEQ),0)+1,'81','{frm}','{to}','ZZVTP','{{item}}',1,'20200101','20991231','Y',SYSDATE,SYSDATE FROM SCM_MST_SITE_ITEM_PRIORITY")]


def si(frm):
    return ('dml', f"INSERT INTO SCM_MST_SITE_ITEM (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,VALID_YN,BPMS_EXIST,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('81','ZZVTP','{frm}','{{item}}','Y','N',{WHO})")


BRCHAIN = [site('ZZVT-A', city="'ZZ1'", ctry="'ZZA'"), site('ZZVT-T', typ='SALES', city="'ZZ2'", ctry="'ZZB'"), si('ZZVT-A')] + brf('ZZVT-T')
C_BR = "SELECT COUNT(*) FROM SSP_KPI_BR_BOD_REGISTRATION WHERE YYYYMMDD='{D}' AND FROM_SITE LIKE 'ZZVT%' AND TO_SITE='%s'"
C_BRD = "SELECT COUNT(*) FROM SSP_KPI_BR_BOD_REGISTRATION WHERE YYYYMMDD='{D}'"
MON = '월요일 06~21시'

CASES = [
 # ---- ASR
 dict(id='KPI-01', sp=ASR, kind=4, title='출하 실적 1건씩 조건 위반 → 그 주문만 집계에서 빠짐', line='111-140, 154-161',
      cond="EXFACTORY_STATUS<>'D90', FROM/TO_SCM_SITE_ID NOT NULL, STORAGE_ID 제외 창고, ERP_ORDER_TYPE VALID_YN, ERP_SSP_TYPE VALID_YN, OSP_YN='Y' 81/40", force='시험 실적 9건 추가(정상 1건, 위반 8건)', expect='DW 에 정상 주문 ZZV01 만 남음',
      steps=[ITEM, OT, OTN, SSN, XST, BS, BX] + BASR + SITES + [site('ZZVT-P', osp="'Y'", logi="'ZZP1'"),
             ex('ZZV01'), ex('ZZV02', status="'D90'"), ex('ZZV03', frm='NULL'), ex('ZZV04', to='NULL'), ex('ZZV05', sto='6000'), ex('ZZV06', sto='{xst}'), ex('ZZV07', ot='{otn}'), ex('ZZV08', ssp="'{ssn}'"), ex('ZZV09', frm="'ZZVT-P'"),
             R(ASR), ('eq', 'DW 주문', DWQ, 'ZZV01')] + OK(ASR)),
 dict(id='KPI-02', sp=ASR, kind=4, title='전주 실적 0건이면 전주 산출 행을 지우고 0건 적재', line='176-178, 242-244', cond='원천 건수 점검 없이 DELETE', force='전주 산출 행 1건 추가', expect='추가한 행이 지워짐, TXN 로그 LOG_COUNT 1',
      steps=BASR + [ASRT, R(ASR), ('eq', '추가한 행', "SELECT COUNT(*) FROM SSP_KPI_ASR_AUTO_SO_RATE WHERE FROM_SITE='ZZVT-OLD'", '0')] + OK(ASR)),
 dict(id='KPI-03', sp=ASR, kind=2, title='사이트 PLANT_ID 빈 값 → ORA-01400, 산출 행 원복', line='278, 350-367', cond='WHEN OTHERS', force='시험 사이트 OSP_YN, LOGISTIC_PLANT_ID 빈 값과 전주 실적 1건 추가', expect='ERROR 로그 1건, END 없음, 전주 산출 변화 없음',
      steps=[ITEM, OT, BS, BX] + BASR + [BAD, ex('ZZV01'), ASRT, ('snap', '전주 ASR', C_ASR), R(ASR)] + ERR(ASR, 'ORA-01400') + [('same', '전주 ASR', C_ASR)]),
 # ---- BR
 dict(id='KPI-04', sp=BR, kind=4, title='BOD 없는 예측만 산출, 있는 예측, INCOTERMS N, 외주 Cell 은 빠짐', line='567-582, 593-597', cond="BO.ROUTE_ID IS NULL, INCOTERMS VALID_YN='Y', OSP_YN='Y' AND OPERATION_GROUP='A' 제외", force='시험 예측 4건과 BOD 1건, INCOTERMS ZZI(N) 추가', expect='ZZVT-T 만 산출',
      steps=[ITEM] + BRBK + [site('ZZVT-A', city="'ZZ1'", ctry="'ZZA'"), site('ZZVT-O', osp="'Y'", og='A', city="'ZZ1'", ctry="'ZZA'")] + [site(x, typ='SALES', city="'ZZ2'", ctry="'ZZB'") for x in ('ZZVT-T', 'ZZVT-U', 'ZZVT-V', 'ZZVT-W')] + [si('ZZVT-A'), si('ZZVT-O'),
             ('dml', "INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('INCOTERMS','ZZI','ZZI','-','-','-','N',SYSDATE,SYSDATE)"),
             ('dml', f"INSERT INTO SCP_MST_DISTRIBUTION_ROUTE (ROUTE_ID,FROM_COUNTRY,FROM_CITY,TO_COUNTRY,TO_CITY,TRANSPORT_MODE,VALID_YN,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES (999999991,'ZZA','ZZ1','ZZB','ZZ2','SEA','Y',{WHO})"),
             ('dml', "INSERT INTO SCP_MST_BOD (BOD_ID,DIVISION_ID,FROM_SITE,TO_SITE,INCOTERMS,PRIORITY,ROUTE_ID,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('ZZVTBOD','81','ZZVT-A','ZZVT-W','FOB',1,999999991,'Y',SYSDATE,SYSDATE)")] + brf('ZZVT-T') + brf('ZZVT-U', 'ZZI') + brf('ZZVT-V', frm='ZZVT-O') + brf('ZZVT-W') + [
             R(BR), ('eq', 'BOD 없음', C_BR.replace('%s', 'ZZVT-T'), '1'), ('eq', 'INCOTERMS N', C_BR.replace('%s', 'ZZVT-U'), '0'), ('eq', '외주 Cell', C_BR.replace('%s', 'ZZVT-V'), '0'), ('eq', 'BOD 있음', C_BR.replace('%s', 'ZZVT-W'), '0')] + OK(BR)),
 dict(id='KPI-05', sp=BR, kind=4, title='당일 달력 행 없음 → 0건 적재, 정상 종료', line='660-661', cond='C.BASIS_YYYYMMDD = A.YYYYMMDD', force='당일 달력 BASIS_YYYYMMDD 를 19000101 로 변경', expect='당일 산출 0건, TXN, END',
      steps=[BCAL, BBR, ('dml', "DELETE FROM SSP_KPI_BR_BOD_REGISTRATION WHERE YYYYMMDD='{D}'", 0), CALOFF, R(BR), ('eq', '당일 건수', C_BRD, '0')] + OK(BR)),
 dict(id='KPI-06', sp=BR, kind=4, title='같은 날 2회 실행 → 당일 행 2배', line='603', cond='INSERT 앞 DELETE 없음, PK 없음', force='BOD 없는 예측 1건 추가 후 2회 실행', expect='시험 행 2건',
      steps=[ITEM] + BRBK + BRCHAIN + [('run', f'BEGIN {BR}; {BR}; END;'), ('eq', '시험 행', C_BR.replace('%s', 'ZZVT-T'), '2'), ('raised', None), ('log', BR, 'END', 2, 2)]),
 dict(id='KPI-07', sp=BR, kind=2, title='당일 달력 WEEK_NAME 빈 값 → ORA-01400', line='634, 690-711', cond='WHEN OTHERS', force='당일 달력 WEEK_NAME 빈 값, BOD 없는 예측 1건 추가', expect='ERROR 로그 1건, END 없음, 당일 산출 변화 없음',
      steps=[ITEM, BCAL] + BRBK + [('dml', "UPDATE SCM_SYS_CALENDAR_M SET WEEK_NAME=NULL WHERE BASIS_DATE=TRUNC(SYSDATE)")] + BRCHAIN + [('snap', '당일 건수', C_BRD), R(BR)] + ERR(BR, 'ORA-01400') + [('same', '당일 건수', C_BRD)]),
 # ---- DIA
 dict(id='KPI-08', sp=DIA, kind=4, title='D10 은 DO 수량만, D90 과 제외 창고, 사이트 빈 값, 주문 유형 N 은 빠짐', line='151-160, 184-193, 204-216', cond="EXFACTORY_STATUS NOT IN ('D90','D10'), STORAGE_ID, FROM/TO NOT NULL, ERP_ORDER_TYPE VALID_YN", force='수량 5, 7(D10), 11(D90), 13(6000), 17(제외 창고), 19(FROM 없음), 23(TO 없음), 29(유형 N) 실적 8건 추가', expect='DO_QTY 12, EXFACTORY_QTY 5',
      steps=[ITEM, OT, OTN, XST, BS, BX] + BDIA + SITES + [
             ex('ZZV01'), ex('ZZV02', status="'D10'", qty='7'), ex('ZZV03', status="'D90'", qty='11'), ex('ZZV04', sto='6000', qty='13'), ex('ZZV05', sto='{xst}', qty='17'), ex('ZZV06', frm='NULL', qty='19'), ex('ZZV07', to='NULL', qty='23'), ex('ZZV08', ot='{otn}', qty='29'), R(DIA),
             ('eq', 'DO/EXFACTORY', "SELECT SUM(DO_QTY)||'/'||SUM(EXFACTORY_QTY) FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY WHERE FROM_SITE='ZZVT-A' AND " + LW, '12/5')] + OK(DIA)),
 dict(id='KPI-09', sp=DIA, kind=4, title='전주 실적 0건이면 전주 산출 행을 지우고 0건 적재', line='231-233', cond='원천 건수 점검 없이 DELETE', force='전주 산출 행 1건 추가', expect='추가한 행이 지워짐',
      steps=BDIA + [DIAT, R(DIA), ('eq', '추가한 행', "SELECT COUNT(*) FROM SSP_KPI_DIA_DELIVERY_INSTRUCTION_ACCURACY WHERE FROM_SITE='ZZVT-OLD'", '0')] + OK(DIA)),
 dict(id='KPI-10', sp=DIA, kind=2, title='사이트 PLANT_ID 빈 값 → ORA-01400, 산출 행 원복', line='133, 327-347', cond='WHEN OTHERS', force='시험 사이트 PLANT_ID 빈 값과 전주 실적 1건 추가', expect='ERROR 로그 1건, END 없음, 전주 산출 변화 없음',
      steps=[ITEM, OT, BS, BX] + BDIA + [BAD, ex('ZZV01'), DIAT, ('snap', '전주 DIA', C_DIA), R(DIA)] + ERR(DIA, 'ORA-01400') + [('same', '전주 DIA', C_DIA)]),
 # ---- SPA
 dict(id='KPI-11', sp=SPA, kind=4, title='조건 위반 실적은 RESULT 에서 빠짐', line='147-152, 247-265, 384-386', cond="상태, ERP_ORDER_TYPE, PRODUCT_STORAGE, 제외 창고, FROM/TO NOT NULL, CONFIRM_ID LIKE 'C%', CHANGE_TYPE='C'", force='정상 5, D10 7, D90 11, 6000 13, 제외 창고 17, FROM 없음 19 실적, 확정 정상 7, CHANGE_TYPE X 9, 번호 ZZVTC 9 추가', expect='RESULT_QTY 5, PLAN_QTY 7',
      steps=[ITEM, OT, XST, BS, BX, BCF] + BSPA + SITES + [
             ex('ZZV01'), ex('ZZV02', status="'D10'", qty='7'), ex('ZZV03', status="'D90'", qty='11'), ex('ZZV04', sto='6000', qty='13'), ex('ZZV05', sto='{xst}', qty='17'), ex('ZZV06', frm='NULL', qty='19'), cf('01'), cf('02', chg='X', qty='9'), cf('03', pre='ZZVTC', qty='9'), R(SPA),
             ('eq', 'RESULT', "SELECT SUM(RESULT_QTY) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C WHERE VERSION_TYPE='RESULT' AND FROM_SITE='ZZVT-A' AND " + LW, '5'), ('eq', 'PLAN', "SELECT SUM(PLAN_QTY) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C WHERE VERSION_TYPE='PLAN' AND FROM_SITE='ZZVT-A' AND " + PW, '7')] + OK(SPA)),
 dict(id='KPI-12', sp=SPA, kind=4, title='전주 산출 행 삭제, 계획과 실적 모두 0 인 행 삭제', line='102-105, 293-296, 421-423, 528-531', cond='원천 건수 점검 없이 DELETE, RESULT_QTY=0 AND PLAN_QTY=0', force='전주 산출 행 1건, 수량 0 실적 1건 추가', expect='추가한 행 0건, 수량 0 행 0건, C 테이블에는 수량 0 행 1건',
      steps=[ITEM, OT, BS, BX] + BSPA + SITES + [ex('ZZV01', qty='0'), SPAT, R(SPA), ('eq', '추가한 행', "SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY WHERE FROM_SITE='ZZVT-OLD'", '0'), ('eq', '수량 0 행', "SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY WHERE FROM_SITE='ZZVT-A' AND " + LW, '0'), ('eq', 'C 테이블 수량 0 행', "SELECT COUNT(*) FROM SSP_KPI_SPA_SHIPPING_PLAN_ACCURACY_C WHERE VERSION_TYPE='RESULT' AND FROM_SITE='ZZVT-A' AND " + LW, '1')] + OK(SPA)),
 dict(id='KPI-13', sp=SPA, kind=2, title='사이트 PLANT_ID 빈 값 → ORA-01400, 산출 행 원복', line='160, 582-602', cond='WHEN OTHERS', force='시험 사이트 PLANT_ID 빈 값과 전주 실적 1건 추가', expect='ERROR 로그 1건, END 없음, 전주 산출 변화 없음',
      steps=[ITEM, OT, BS, BX] + BSPA + [BAD, ex('ZZV01'), SPAT, ('snap', '전주 SPA', C_SPA), R(SPA)] + ERR(SPA, 'ORA-01400') + [('same', '전주 SPA', C_SPA)]),
 dict(id='KPI-14', sp=SPA, kind=4, title='PRODUCT_STORAGE 목록에 빈 값 → NOT IN 전체 제외', line='260', cond='STORAGE_ID NOT IN (FN_LIST_LOOKUP_VALUE)', force='-', expect='-', skip='발생 불가', why='SCM_CODE_LOOKUP_VALUE.SEGMENT2 NOT NULL 이라 함수가 빈 값을 내지 않음', steps=[]),
 # ---- OTD1
 dict(id='KPI-15', sp=OTD, kind=1, title='월요일 06~21시, 01시가 아니면 아무 것도 하지 않음', line='82, 186', cond="월요일 AND HH24 = '01' / BETWEEN '06' AND '21'", when='월요일 01시, 06~21시가 아닌 시각', force='시험 법인 실적과 시업 시간 추가', expect='C RESULT, PLAN 변화 없음, START, TXN, END',
      steps=[('var', 'out', "SELECT 'Y' FROM DUAL WHERE NOT (TO_CHAR(SYSDATE,'YYYYMMDD')=TO_CHAR(TRUNC(SYSDATE,'IW'),'YYYYMMDD') AND (TO_CHAR(SYSDATE,'HH24')='01' OR TO_CHAR(SYSDATE,'HH24') BETWEEN '06' AND '21'))"), ITEM, OT, BS, BX, BCF] + BT_OTD + [BOTDP] + SITES + [ex('ZZV01'), cf('01'),
             ('snap', 'C RESULT', C_OTDR), ('snap', 'C PLAN', C_OTDP), R(OTD), ('same', 'C RESULT', C_OTDR), ('same', 'C PLAN', C_OTDP)] + OK(OTD)),
 dict(id='KPI-16', sp=OTD, kind=1, title='금주 PLAN 행이 있으면 계획 생성 건너뜀', line='90', cond='N_PLAN_CNT = 0', when='월요일 01시', force='금주 PLAN 행 1건과 확정 1건 추가', expect='PLAN 건수 변화 없음',
      steps=[WIN01, ITEM, BS, BCF, BOTDP] + SITES + [cf('01'), cins('PLAN', P1), ('snap', 'PLAN 건수', C_OTDP), R(OTD), ('same', 'PLAN 건수', C_OTDP)] + OK(OTD)),
 dict(id='KPI-17', sp=OTD, kind=1, title='전주 산출이 있는 법인은 실적 생성 건너뜀', line='218-223', cond='COMPANY_ID NOT IN (전주 SSP_KPI_SPA_OTD1 법인)', when=MON, force='시험 법인 전주 산출 1건, 실적 1건, 시업 시간 추가, 다른 법인 시업 시간 VALID_YN N', expect='C RESULT 0건, 산출 1건 그대로',
      steps=OTDALL + [L2OFF] + OTDSITES + [l2(), ex('ZZV01'), OINS, R(OTD), ('eq', '시험 법인 C RESULT', CCNT, '0'), ('eq', '시험 법인 산출', "SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1 WHERE COMPANY_ID='ZZZZ'", '1')] + OK(OTD)),
 dict(id='KPI-18', sp=OTD, kind=1, title='시업 시간 VALID_YN N → 대상 법인 0개', line='204-216', cond="L2.VALID_YN='Y'", when=MON, force='시업 시간 전 행 VALID_YN N, 시험 법인 실적 1건 추가', expect='C RESULT, 산출 변화 없음',
      steps=OTDALL + [L2OFF] + OTDSITES + [l2('N'), ex('ZZV01'), ('snap', 'C RESULT', C_OTDR), R(OTD), ('same', 'C RESULT', C_OTDR), ('eq', '산출', "SELECT COUNT(*) FROM SSP_KPI_SPA_OTD1 WHERE COMPANY_ID='ZZZZ'", '0')] + OK(OTD)),
 dict(id='KPI-19', sp=OTD, kind=1, title='시업 시간이 AUTO_PLAN_CALL_FLAG 와 다르면 대상 법인 0개', line='210', cond="REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2", when=MON, force='시험 법인 시업 시간 00:00:07, 다른 법인 VALID_YN N', expect='C RESULT 0건',
      steps=OTDALL + [L2OFF] + OTDSITES + [l2(hms='00:00:07'), ex('ZZV01'), R(OTD), ('eq', '시험 법인 C RESULT', CCNT, '0')] + OK(OTD)),
 dict(id='KPI-20', sp=OTD, kind=2, title='산출은 없고 C RESULT 만 있으면 재실행 때 ORA-00001', line='228, 588-606', cond='INSERT 앞 DELETE 없음, PK_SSP_KPI_SPA_OTD1_C', when=MON, force='시험 법인 C RESULT 1건, 같은 키 실적 1건 추가', expect='ERROR 로그 1건, END 없음, C RESULT 1건 그대로',
      steps=OTDALL + [L2OFF] + OTDSITES + [l2(), ex('ZZV01'), cins(), R(OTD)] + ERR(OTD, 'ORA-00001') + [('eq', '시험 법인 C RESULT', CCNT, '1')]),
 dict(id='KPI-21', sp=OTD, kind=4, title='조건 위반 실적은 C RESULT 에서 빠짐', line='251-262, 342-361, 372', cond="상태, ERP_ORDER_TYPE, 창고, 사이트, EXFACTORY_QTY>0, OPERATION_GROUP<>'E'", when=MON, force='정상 5, D10 7, D90 11, 6000 13, 제외 창고 17, FROM 없음 19, 수량 -1, 전극 사이트 23 실적 추가', expect='RESULT_QTY 5',
      steps=OTDHEAD + [XST, BS, BX, BL2] + BT_OTD + [L2OFF] + OTDSITES + [site('ZZVT-E', og='E'), l2(), ex('ZZV01'), ex('ZZV02', status="'D10'", qty='7'), ex('ZZV03', status="'D90'", qty='11'), ex('ZZV04', sto='6000', qty='13'), ex('ZZV05', sto='{xst}', qty='17'), ex('ZZV06', frm='NULL', qty='19'), ex('ZZV07', qty='-1'), ex('ZZV08', frm="'ZZVT-E'", qty='23'),
             R(OTD), ('eq', 'RESULT 합', f"SELECT SUM(RESULT_QTY) FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='RESULT' AND FROM_SITE LIKE 'ZZVT%' AND {LW}", '5')] + OK(OTD)),
 dict(id='KPI-22', sp=OTD, kind=4, title='금주 확정 중 C 아님, 수량 0, 전극 사이트는 PLAN 에서 빠짐', line='148-151, 165', cond="CONFIRM_ID LIKE 'C%', CHANGE_TYPE='C', QTY>0, OPERATION_GROUP<>'E'", when='월요일 01시', force='확정 4건(정상 1건) 추가, 금주 PLAN 삭제', expect='PLAN 정상 1건',
      steps=[WIN01, ITEM, BS, BCF, BOTDP, ('dml', f"DELETE FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='PLAN' AND {PW}", 0)] + SITES + [site('ZZVT-E', og='E'), cf('01'), cf('02', chg='X'), cf('03', qty='0'), cf('04', frm='ZZVT-E'), R(OTD),
             ('eq', 'PLAN 확정', f"SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_KPI_SPA_OTD1_C WHERE VERSION_TYPE='PLAN' AND CONFIRM_ID LIKE 'CZZVT%' AND {PW}", 'CZZVT01')] + OK(OTD)),
 # ---- PSI
 dict(id='KPI-23', sp=PSI, kind=4, title='조건 위반 계획은 PSI 에서 빠짐', line='152-170, 200-221', cond="TO SALES, FROM PLANT, OSP_YN='N', MEASURE SHIP_PLAN, YYYYMMDD>=당일, QTY>0, PLAN_START=당일-2", force='정상 1, 수량 0, SHIP_REQ, 전일, FROM 외주, TO PLANT, PLAN_START 당일-3 계획 7건 추가', expect='ZZZZ 산출 1종',
      steps=[ITEM, BS, BPC, BPSI] + SITES + [site('ZZVT-P', osp="'Y'"), pc(), pc(qty='0', inc='CIF'), pc(meas='SHIP_REQ'), pc(day='{D-1}'), pc(frm='ZZVT-P'), pc(to='ZZVT-A'), pc(ps='{D-3}', inc='DAP'), R(PSI), ('eq', 'ZZZZ 산출', "SELECT LISTAGG(DISTINCT FROM_SITE||'/'||TO_SITE||'/'||INCOTERMS,',') WITHIN GROUP(ORDER BY 1) FROM SSP_KPI_SHIPMENT_PSI WHERE SUM_YYYYMMDD='{D}' AND COMPANY_ID='ZZZZ'", 'ZZVT-A/ZZVT-T/FOB')] + OK(PSIL)),
 dict(id='KPI-24', sp=PSI, kind=4, title='당일 산출 행을 지우고 다시 만듦, 요일 점검 없음', line='319-321', cond='SUM_YYYYMMDD = 당일 DELETE', force='당일 산출 시험 행 1건 추가', expect='추가한 행이 지워짐',
      steps=[BPSI, ('dml', "INSERT INTO SSP_KPI_SHIPMENT_PSI (SUM_YYYYMMDD,YYYYMM,START_YYYYMMDD,COMPANY_ID,PLANT_ID,DIVISION_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,YYYYMMDD) VALUES ('{D}',SUBSTR('{D}',1,6),'{D}','ZZZZ','Z','81','P','ZZVT-OLD','Z','Z','{D}')"), R(PSI), ('eq', '추가한 행', "SELECT COUNT(*) FROM SSP_KPI_SHIPMENT_PSI WHERE SUM_YYYYMMDD='{D}' AND FROM_SITE='ZZVT-OLD'", '0')] + OK(PSIL)),
 dict(id='KPI-25', sp=PSI, kind=2, title='SALES_AMT 자릿수 초과 → ORA-01438, 산출 행 원복', line='366, 416-436', cond='PLAN_QTY * PRICE > SALES_AMT 자릿수', force='계획 수량과 단가를 SALES_AMT 정수 자릿수를 넘게 추가', expect='ERROR 로그 1건, END 없음, 당일 산출 변화 없음',
      steps=[ITEM, ('var', 'lim', "SELECT TO_CHAR(DATA_PRECISION-DATA_SCALE) FROM ALL_TAB_COLUMNS WHERE OWNER=SYS_CONTEXT('USERENV','CURRENT_SCHEMA') AND TABLE_NAME='SSP_KPI_SHIPMENT_PSI' AND COLUMN_NAME='SALES_AMT'"), BS, BPC, BPSI, BPR] + SITES + [pc(qty='1000000000'),
             ('dml', f"INSERT INTO SCM_MST_FUTURE_PRICE (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,PLANT_SITE_ID,ITEM_ID,YYYYMMDD,CURRENCY,MEASURE,DOM_EXP,FCST_TYPE,INCOTERMS,PRICE,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('81','ZZVTP','ZZVT-T','ZZVT-A','{{item}}','{{D}}','KRW','KRW','EXP','ZZ','FOB',POWER(10,{{lim}}-8),{WHO})"),
             ('snap', '당일 건수', C_PSI), R(PSI)] + ERR(PSIL, 'ORA-01438') + [('same', '당일 건수', C_PSI)]),
 # ---- USR
 dict(id='KPI-26', sp=USR, kind=4, title='승인 아님, 신규 아님, 수량 0, 3일 초과, 승인일 다름은 빠짐', line='94-98', cond="CHANGE_REQ_STATUS='A', NEW_YN='Y', NEW_QTY>0, NEW_YYYYMMDD 승인일+2 이내, 승인일=전일", force='요청 6건(정상 1건) 추가', expect='CZZVT1 만 산출',
      steps=BRQ + rq('1') + rq('2', st='R') + rq('3', new='N') + rq('4', qty='0') + rq('5', day='{D+2}') + rq('6', t='TRUNC(SYSDATE)-2') + [R(USR), ('eq', '산출', C_USR, 'CZZVT1')] + OK(USR)),
 dict(id='KPI-27', sp=USR, kind=4, title='전일 요청 0건이면 전일 산출 행을 지움', line='110-112', cond='원천 건수 점검 없이 DELETE', force='전일 산출 시험 행 1건 추가', expect='추가한 행이 지워짐',
      steps=BRQ + [USRT, R(USR), ('eq', '추가한 행', "SELECT COUNT(*) FROM SSP_KPI_USR_URGENT_SHIP_REQ WHERE FROM_SITE='ZZVT-OLD'", '0')] + OK(USR)),
 dict(id='KPI-28', sp=USR, kind=2, title='사업부 ATTRIBUTE3 빈 값 → ORA-01400, 산출 행 원복', line='76, 200-214', cond='WHEN OTHERS', force='ATTRIBUTE3 빈 시험 사업부와 전일 승인 요청 1건 추가', expect='ERROR 로그 1건, END 없음, 전일 산출 변화 없음',
      steps=BRQ + [('backup', 'SCM_MST_DIVISION', "DIVISION_ID='ZZVT'"), ('dml', f"INSERT INTO SCM_MST_DIVISION (DIVISION_ID,DIVISION_NAME,VALID_YN,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVT','ZZVT','N',{WHO})")] + rq('1', div='ZZVT') + [USRT, ('snap', '전일 건수', C_USRN), R(USR)] + ERR(USR, 'ORA-01400') + [('same', '전일 건수', C_USRN)]),
 # ---- BI
 dict(id='KPI-29', sp=BI, kind=1, title='371일 전 달력 행이 없으면 보관과 삭제를 건너뜀', line='82-86, 217-224', cond='V_PLAN_WEEK_53 NULL', force='371일 전 달력 BASIS_YYYYMMDD 를 19000102 로 변경, 그 주차 시험 행 1건 추가', expect='그 주차 건수 그대로, 보관 테이블 변화 없음, END',
      steps=[WK53, WKNOW, BCAL53] + BBI + [('dml', "UPDATE SCM_SYS_CALENDAR_M SET BASIS_YYYYMMDD='19000102' WHERE BASIS_DATE=TRUNC(SYSDATE)-371"), bit('wk53'),
             ('snap', '53주 전 건수', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk53}'"), ('snap', '보관 건수', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H_COM"), R(BI), ('same', '53주 전 건수', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk53}'"), ('same', '보관 건수', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H_COM")] + OK(BI)),
 dict(id='KPI-30', sp=BI, kind=2, title='확정 ETD_DATE 99999999 → 날짜 변환 오류, 전체 원복', line='938-939, 2089-2116', cond='WHEN OTHERS', force='당일 확정 1건을 ETD_DATE, ETA_DATE 99999999 로 추가', expect='ERROR 로그 1건, END 없음, 산출 변화 없음',
      steps=[WK53, WKNOW] + BIFS + [BCF] + BBI + [cf('01', day="'{D}'", frm='{fs}', etd="'99999999'"), ('snap', '산출', BISNAP), R(BI)] + ERR(BI, 'ORA-018') + [('same', '산출', BISNAP)]),
 dict(id='KPI-31', sp=BI, kind=4, title='SSP_SHIPMENT_RESULT_TYPE P 가 N → SSP_Plan 행 전부 빠짐', line='1069-1072', cond="L.SEGMENT1=X.TYPE AND L.VALID_YN='Y'", force='SSP_SHIPMENT_RESULT_TYPE P VALID_YN N', expect='이번 주차 SSP_Plan 0건',
      steps=[WK53, WKNOW, ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='SSP_SHIPMENT_RESULT_TYPE'")] + BBI + [('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET VALID_YN='N' WHERE LOOKUP_TYPE='SSP_SHIPMENT_RESULT_TYPE' AND SEGMENT1='P'"), R(BI), ('eq', 'SSP_Plan', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk}' AND TYPE='SSP_Plan'", '0')] + OK(BI)),
 dict(id='KPI-32', sp=BI, kind=4, title='당일 달력 행이 없으면 이번 주차 삭제와 적재를 하지 않음', line='233-247', cond='C.BASIS_YYYYMMDD = 당일', force='당일 달력 BASIS_YYYYMMDD 를 19000101 로 변경, 이번 주차 시험 행 1건 추가', expect='이번 주차 건수 그대로',
      steps=[WK53, WKNOW, BCAL] + BBI + [CALOFF, bit('wk'), ('snap', '이번 주차', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk}'"), R(BI), ('same', '이번 주차', "SELECT COUNT(*) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk}'")] + OK(BI)),
 dict(id='KPI-33', sp=BI, kind=4, title='D10 실적과 CHANGE_TYPE X, 수량 0 확정은 빠짐', line='704, 767, 834-835', cond="EXFACTORY_STATUS NOT IN ('D90','D10'), CHANGE_TYPE='C', QTY>0", force='당일 확정 3건(정상 1, X 1, 수량 0 1), D10 실적 1건 추가', expect='이번 주차 CZZVT01 만 산출',
      steps=[WK53, WKNOW] + BIFS + [BCF, BX] + BBI + [cf('01', day="'{D}'", frm='{fs}'), cf('02', day="'{D}'", frm='{fs}', chg='X'), cf('03', day="'{D}'", frm='{fs}', qty='0'), ex('ZZV01', status="'D10'", frm="'{fs}'", day="'{D}'", conf="'CZZVT04'", ssp="'SP10'", ot='ZOR'), R(BI),
             ('eq', '확정', "SELECT LISTAGG(DISTINCT CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SCP_BI_SSP_RESULT_H WHERE PLAN_WEEK='{wk}' AND CONFIRM_ID LIKE 'CZZVT%'", 'CZZVT01')] + OK(BI)),
]
