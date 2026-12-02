# -*- coding: utf-8 -*-
"""83 전극 출하계획. 시험 법인 ZZZZ, 시험 사업장 ZZVT%. 실제 법인은 당일 행을 Y 로 막아 격리.
AUTO_PLAN_CALL_FLAG(FP_MGR)는 SCM_MGR 에 SELECT 권한만 있어 당일 행을 만들 수 없음. 당일 행이 없으면 '대상 없음'"""
SP = 'PR_SSP_ANL_SHIP_PLAN_EE'
LK = 'SCM_ADM_LOOKUP_MASTER_DETAIL'
RUN = ('run', f'BEGIN {SP}; END;')
NOW = ('var', 'NOW', "SELECT TO_CHAR(SYSDATE,'YYYYMMDDHH24MISS') FROM DUAL")
TN = "TO_DATE('{NOW}','YYYYMMDDHH24MISS')"
SCH = ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE_EE', "PLAN_START_YYYYMMDD IN ('{D}','{D-1}')")
ISO = ('dml', "UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE SET CURRENT_PLAN_DATE_YN='Y' WHERE PLAN_START_YYYYMMDD='{D}' AND CURRENT_PLAN_DATE_YN<>'Y'", 0)
LST = "SELECT LISTAGG(COMPANY_ID||CURRENT_PLAN_DATE_YN||TO_CHAR(LAST_UPDATE_DATE,'YYMMDDHH24MISS'),',') WITHIN GROUP(ORDER BY COMPANY_ID) FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE WHERE PLAN_START_YYYYMMDD='{D}'"
NOLOG = [('raised', None), ('log', SP, 'START', 0, 0), ('log', SP, 'END', 0, 0), ('log', SP, 'ERROR', 0, 0)]
OK = [('raised', None), ('log', SP, 'START', 1, 1), ('log', SP, 'END', 1, 1), ('log', SP, 'ERROR', 0, 0)]
ERR = [('raised', None), ('log', SP, 'START', 1, 1), ('log', SP, 'END', 0, 0)]
ZF = "SELECT CURRENT_PLAN_DATE_YN FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D}'"
NOFP = '사내: AUTO_PLAN_CALL_FLAG 당일 행 없음(최신 2026-11-21), FP_MGR.SCM_SYS_LOOKUP_VALUE 쓰기 권한 없음'
# 시험 법인을 대상으로 만드는 값과 백업
V = [NOW, ('var', 'FLAG', "SELECT MIN(SEGMENT1||'^'||SEGMENT2) FROM SCM_SYS_LOOKUP_VALUE WHERE LOOKUP_TYPE_CODE='AUTO_PLAN_CALL_FLAG' AND ACTIVE_FLAG='Y' AND ATTRIBUTE1='{D}'"), ('var', 'SID', "SELECT SUBSTR('{FLAG}',1,INSTR('{FLAG}','^')-1) FROM DUAL"), ('var', 'TM', "SELECT SUBSTR('{FLAG}',INSTR('{FLAG}','^')+1) FROM DUAL")]
FN = ('var', 'FN', "SELECT MAX(PLAN_START_YYYYMMDD) FROM SCP_PLAN_VERSION_V WHERE DIVISION_ID='EE' AND PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN'")
LKT = "LOOKUP_TYPE IN ('BASIS_START_TIME_PLANT','IF_STOCK_CHECK','ELECTRODE_ASSY_PLANT_MAPPING','ELECTRODE_SHIP_STORAGE','ELECTRODE_SHIP_FROM_TO','ELECTRODE_SHIP_REQ_AUTO_CREATE','ELECTRODE_SHIP_REQ_OW_PERIOD')"
B = [SCH, ('backup', LK, LKT), ('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE 'ZZVT%'"), ('backup', 'SSP_DNM_OWMS_STOCK_EE', "YYYYMMDD IN ('{D}','{D-1}') AND COMPANY_ID IN ('ZZZZ','ZZZY')"), ('backup', 'SSP_ANL_STOCK_EE_C', "COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D}'"), ('backup', 'SSP_ANL_BOH_CUTOFF_EE', "COMPANY_ID='ZZZZ'"),
     ('backup', 'SSP_ANL_SHIP_PLAN_EE', "PLAN_START_YYYYMMDD IN ('{D}','{D-1}') AND COMPANY_ID='ZZZZ'"), ('backup', 'SSP_ANL_SHIP_REQ_EE', "FROM_COMPANY_ID > ' '"), ('backup', 'SSP_ANL_SHIP_REQ_EE_H', 'HISTORY_CREATION_DATE >= ' + TN), ('backup', 'SCP_PLN_INTERFACE_YN', "DIVISION_ID='EE'"), ('backup', 'SCP_MST_BOD', "BOD_ID LIKE 'ZZVT%'"),
     ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'ZZVT%' OR FROM_SITE LIKE 'ZZVT%'"), ('backup', 'SSP_ANL_SHIP_CONFIRM_H', "FROM_SITE LIKE 'ZZVT%'"), ('backup', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', "FROM_SITE LIKE 'ZZVT%' OR CREATION_DATE < TO_DATE('{D-89}','YYYYMMDD')")]


def lk(typ, s1, s2='-', s3='-', s4='-', s5='-', yn='Y', a1='NULL', a2='NULL'):
    return ('dml', f"INSERT INTO {LK} (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1,ATTRIBUTE2) VALUES ('{typ}','{s1}','{s2}','{s3}','{s4}','{s5}','{yn}',SYSDATE,SYSDATE,{a1},{a2})")


def site(i, sid, frozen='0'):
    return ('dml', f"INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,PLANT_ID,OPERATION_GROUP,SITE_DESCRIPTION,SITE_TYPE,COUNTRY,VMI_YN,VALID_YN,OSP_YN,SHIP_FROZEN,COMPANY_ID,SITE_ID,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('40','{i}','ZZVT','E','ZZVT','PLANT','KR','N','Y','N',{frozen},'ZZZZ','{sid}','ZZVT',SYSDATE,'ZZVT',SYSDATE)")


SCHROW = ('dml', "INSERT INTO SSP_MST_SHIP_PLAN_SCHEDULE_EE (COMPANY_ID,PLAN_START_YYYYMMDD,CURRENT_PLAN_DATE_YN) VALUES ('ZZZZ','{D}','N')")
STK = lk('IF_STOCK_CHECK', 'PLAN_EE', 'OWMS', 'EE', 'ZZZZ', '{D}')
TIME = lk('BASIS_START_TIME_PLANT', 'ZZVT', '{TM}', '-', 'ZZZZ')
TGT = [ISO, SCHROW, site('ZZVT-E', '{SID}'), TIME, STK]
# 출하요청 재생성 블록을 막음(FP_TARGET_YN = N)
BLK = [('dml', "UPDATE SCP_PLN_INTERFACE_YN SET FP_TARGET_YN='N' WHERE DIVISION_ID='EE' AND PLAN_START_YYYYMMDD='{FN}'", 0), ('dml', "INSERT INTO SCP_PLN_INTERFACE_YN (DIVISION_ID,PLAN_START_YYYYMMDD,FP_TARGET_YN,MRP_TARGET_YN) SELECT 'EE','{FN}','N','N' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCP_PLN_INTERFACE_YN WHERE DIVISION_ID='EE' AND PLAN_START_YYYYMMDD='{FN}')", 0)]
# 출하요청 재생성 블록에 들어가게 함
UNB = [('dml', "UPDATE SCP_PLN_INTERFACE_YN SET FP_TARGET_YN='Y' WHERE DIVISION_ID='EE' AND PLAN_START_YYYYMMDD='{FN}'", 0), ('dml', "UPDATE SSP_ANL_SHIP_REQ_EE SET SCP_PLAN_START_YYYYMMDD='19000101' WHERE SCP_PLAN_START_YYYYMMDD='{FN}' AND FROM_COMPANY_ID > ' '", 0)]


def req(rid, item='ZZVT', qty='1', etd='{D+1}', flag='N', bod='ZZVT', fs='ZZVT-E', ps='NULL'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_REQ_EE (FROM_COMPANY_ID,FROM_DIVISION_ID,FROM_PLANT_ID,FROM_SITE,TO_COMPANY_ID,TO_DIVISION_ID,TO_PLANT_ID,TO_SITE,MODEL_ID,ITEM_ID,BOD_ID,ETD_DATE,ETA_DATE,QTY,REQUEST_ID,CONFIRM_FLAG,SCP_PLAN_START_YYYYMMDD,SCP_PLAN_TYPE,SCP_PLAN_SEQ) VALUES ('ZZZZ','40','ZZVT','{fs}','ZZZZ','40','ZZVT','ZZVT-A','ZZVT','{item}','{bod}','{etd}','{{D+9}}',{qty},'{rid}','{flag}',{ps},'FN',1)")


def ow(lot, stg, qty='10', st="'10'", comp='ZZZZ', ymd='{D}', plant="'{PL}'"):
    return ('dml', f"INSERT INTO SSP_DNM_OWMS_STOCK_EE (DIVISION_ID,COMPANY_ID,FROM_SITE,YYYYMMDD,ITEM_ID,PALLET_ID,STOCK_QTY,LOT_ID,PLANT_ID,STOCK_STATUS,STORAGE_ID,ELECTRODE_VERSION) VALUES ('40','{comp}','ZZVT-E','{ymd}','{{IT}}','ZZP','{qty}','{lot}',{plant},{st},'{stg}','1')")


OWX = ('dml', "INSERT INTO SSP_DNM_OWMS_STOCK_EE (DIVISION_ID,COMPANY_ID,FROM_SITE,YYYYMMDD,ITEM_ID,PALLET_ID,STOCK_QTY,LOT_ID,PLANT_ID) VALUES ('40','ZZZZ','ZZVT-E','{D}','ZZVT','ZZP',1,'ZZL',NULL)")
EV = [('var', 'EV', "SELECT DIVISION_ID||'^'||PLANT_ID||'^'||ITEM_ID FROM SSP_MST_SITE_ITEM_EE_V WHERE DIVISION_ID='40' AND PLANT_ID IS NOT NULL AND ROWNUM=1"), ('var', 'PL', "SELECT REGEXP_SUBSTR('{EV}','[^^]+',1,2) FROM DUAL"), ('var', 'IT', "SELECT REGEXP_SUBSTR('{EV}','[^^]+',1,3) FROM DUAL")]
RQC = "SELECT COUNT(*)||'/'||SUM(QTY)||'/'||MAX(CREATION_DATE) FROM SSP_ANL_SHIP_REQ_EE WHERE FROM_COMPANY_ID<>'ZZZZ'"
CAP = "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE FROM_SITE LIKE 'ZZVT%' AND CONFIRM_ID NOT LIKE 'ZZVT%'"
CAX = "SELECT COUNT(*) FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE FROM_SITE LIKE 'ZZVT%'"


def conf(i, **o):
    d = dict(CONFIRM_ID=f"'{i}'", CHANGE_TYPE="'C'", SHIPMENT_STATUS="'C'", DIVISION_ID="'40'", PLAN_START_YYYYMMDD="'{D}'", PLAN_TYPE="'SP'", SEQ='1', ITEM_ID="'ZZVT'", FROM_SITE="'ZZVT-E'", TO_SITE="'ZZVT-A'", YYYYMMDD="'{D+1}'", QTY='1')
    d.update(o)
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM ({','.join(d)}) VALUES ({','.join(d.values())})")


def pq(day):
    return f"SELECT NVL(SUM(QTY),0) FROM SSP_ANL_SHIP_PLAN_EE WHERE PLAN_START_YYYYMMDD='{{D}}' AND COMPANY_ID='ZZZZ' AND SCM_SITE_ID='ZZVT-E' AND ITEM_ID='ZZVT' AND MEASURE='P_SHIP_PLAN_SIMU_ETD' AND YYYYMMDD='{day}'"


CASES = [
 dict(id='EE-01', sp=SP, kind=1, title='당일 CURRENT_PLAN_DATE_YN 이 N 인 법인이 없으면 실행하지 않음', line='254-272, 314', cond="E.CURRENT_PLAN_DATE_YN = 'N'", force='당일 전 법인 CURRENT_PLAN_DATE_YN = Y', expect='로그 0건, 진행 표시 변화 없음',
      steps=[SCH, ISO, ('snap', '진행 표시', LST), RUN] + NOLOG + [('same', '진행 표시', LST), ('sms', 0, 0)]),
 dict(id='EE-02', sp=SP, kind=1, title='진행 중(P), 오류(E) 법인은 다시 실행하지 않음', line='254-272, 314, 347, 6156', cond="E.CURRENT_PLAN_DATE_YN = 'N'", force='당일 법인 절반 P, 절반 E', expect='로그 0건, 진행 표시 P, E 유지',
      steps=[SCH, ('dml', "UPDATE SSP_MST_SHIP_PLAN_SCHEDULE_EE SET CURRENT_PLAN_DATE_YN=CASE WHEN COMPANY_ID<'HQ' THEN 'P' ELSE 'E' END WHERE PLAN_START_YYYYMMDD='{D}'"), ('snap', '진행 표시', LST), RUN] + NOLOG + [('same', '진행 표시', LST)]),
 dict(id='EE-03', sp=SP, kind=1, title='재고 수신 확인 행이 0건이면 법인 전체를 건너뜀', line='284-316', cond="IF_STOCK_CHECK PLAN_EE, EE, VALID_YN = 'Y'", force='PLAN_EE 행 VALID_YN = N', expect='로그 0건, 진행 표시 변화 없음',
      steps=[SCH, ('backup', LK, "LOOKUP_TYPE='IF_STOCK_CHECK'"), ('dml', f"UPDATE {LK} SET VALID_YN='N' WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT1='PLAN_EE' AND VALID_YN='Y'"), ('snap', '진행 표시', LST), RUN] + NOLOG + [('same', '진행 표시', LST)]),
 dict(id='EE-04', sp=SP, kind=1, title='FP 실적 수신 표시(AUTO_PLAN_CALL_FLAG)가 없는 공장의 법인은 건너뜀', line='257-271', cond="L.LOOKUP_TYPE_CODE = 'AUTO_PLAN_CALL_FLAG', ATTRIBUTE1 = D", force='시험 법인 ZZZZ, 공장 SITE_ID = ZZZZ(FP 표시 없음)', expect='로그 0건, ZZZZ N 유지',
      steps=[SCH, ('backup', LK, "LOOKUP_TYPE IN ('BASIS_START_TIME_PLANT','IF_STOCK_CHECK')"), ('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE 'ZZVT%'"), ISO, SCHROW, site('ZZVT-E', 'ZZZZ'), lk('BASIS_START_TIME_PLANT', 'ZZVT', '08:00:00', '-', 'ZZZZ'), STK, RUN] + NOLOG + [('eq', 'ZZZZ 진행 표시', ZF, 'N')]),
 dict(id='EE-05', sp=SP, kind=1, title='시업 시각이 FP 표시 시각과 다르면 건너뜀', line='263-264', cond="REPLACE(L2.SEGMENT2, ':', '') = L.SEGMENT2", force='시험 법인 ZZZZ 시업 시각 99:99:99', expect='로그 0건, ZZZZ N 유지', note=NOFP,
      steps=V + [SCH, ('backup', LK, "LOOKUP_TYPE IN ('BASIS_START_TIME_PLANT','IF_STOCK_CHECK')"), ('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE 'ZZVT%'"), ISO, SCHROW, site('ZZVT-E', '{SID}'), lk('BASIS_START_TIME_PLANT', 'ZZVT', '99:99:99', '-', 'ZZZZ'), STK, RUN] + NOLOG + [('eq', 'ZZZZ 진행 표시', ZF, 'N')]),
 dict(id='EE-06', sp=SP, kind=1, title='재고 수신 확인 1건이라도 당일이 아니면 그 법인을 건너뜀', line='284-316', cond='X.CNT = Y.CNT (SEGMENT5 = D)', force='ZZZZ 확인 행 2건 중 1건 SEGMENT5 = 전일', expect='로그 0건, ZZZZ N 유지', note=NOFP,
      steps=V + [SCH, ('backup', LK, "LOOKUP_TYPE IN ('BASIS_START_TIME_PLANT','IF_STOCK_CHECK')"), ('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE 'ZZVT%'")] + TGT + [lk('IF_STOCK_CHECK', 'PLAN_EE', 'IWMS', 'EE', 'ZZZZ', '{D-1}'), RUN] + NOLOG + [('eq', 'ZZZZ 진행 표시', ZF, 'N')]),
 dict(id='EE-07', sp=SP, kind=2, title='재고 PLANT_ID 가 비면 ORA-01400, 전체 원복 뒤 법인 표시 E', line='808-874, 6134-6173', cond='SSP_ANL_STOCK_EE_C.PLANT_ID NOT NULL', force='시험 법인 ZZZZ oWMS 재고 1건 PLANT_ID = NULL', expect='ERROR 로그, END 없음, ZZZZ E, 재고 0건, 다시 실행하면 건너뜀', note=NOFP,
      steps=V + B + TGT + [OWX, RUN] + ERR + [('log', SP, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', 'ZZZZ 진행 표시', ZF, 'E'), ('eq', '재고 건수', "SELECT COUNT(*) FROM SSP_ANL_STOCK_EE_C WHERE COMPANY_ID='ZZZZ'", '0')]),
 dict(id='EE-08', sp=SP, kind=2, title='출하요청 덮어쓰기 기간(SEGMENT5)이 숫자가 아니면 ORA-01722', line='1759, 1842-1857, 6134', cond='TO_NUMBER(L.SEGMENT5)', force='ELECTRODE_SHIP_REQ_OW_PERIOD ZZZZ 행 SEGMENT5 = X, ZZZZ 출하요청 1건, 재생성 블록 진입', expect='ERROR 로그, ZZZZ E, 다른 법인 출하요청 변화 없음', note=NOFP,
      steps=V + [FN] + B + TGT + UNB + [lk('ELECTRODE_SHIP_REQ_OW_PERIOD', 'ZZZZ', '40', 'ZZVT', 'ZZVT-E', 'X'), req('ZZVT01', etd='{D+30}'), ('snap', '출하요청', RQC), RUN] + ERR + [('log', SP, 'ERROR', 1, 1, '%ORA-01722%'), ('eq', 'ZZZZ 진행 표시', ZF, 'E'), ('same', '출하요청', RQC)]),
 dict(id='EE-09', sp=SP, kind=3, title='오류가 나면 문자 52 를 부름', line='6163-6172', cond='SCM_ADM_SMS_SEND_BATCH(52)', force='시험 법인 ZZZZ oWMS 재고 1건 PLANT_ID = NULL', expect='문자 배치 호출 1건', note=NOFP,
      steps=V + B + TGT + [OWX, RUN] + ERR + [('log', SP, 'ERROR', 1, 1), ('sms', 1, 1)]),
 dict(id='EE-10', sp=SP, kind=1, title='FP_TARGET_YN = N 인 주간 계획이면 출하요청을 다시 만들지 않음', line='1739-1759', cond='V_SCP_BLOCK_COUNT = 0', force='SCP_PLN_INTERFACE_YN EE 최신 FN 계획 FP_TARGET_YN = N, 그 계획 요청 키를 19000101 로 바꿈', expect='다른 법인 출하요청 변화 없음, ZZZZ Y', note=NOFP,
      steps=V + [FN] + B + TGT + UNB + BLK + [('snap', '출하요청', RQC), RUN] + OK + [('same', '출하요청', RQC), ('eq', 'ZZZZ 진행 표시', ZF, 'Y')]),
 dict(id='EE-11', sp=SP, kind=1, title='같은 FN 계획으로 만든 출하요청이 있으면 다시 만들지 않음', line='1726-1734, 1759', cond='V_FN_PLAN_CNT = 0', force='ZZZZ 출하요청 1건에 최신 FN 계획 키, 확정 표시 Y', expect='다른 법인 출하요청 변화 없음, ZZZZ Y', note=NOFP,
      steps=V + [FN, ('var', 'FS', "SELECT MAX(PLAN_SEQ) KEEP (DENSE_RANK LAST ORDER BY PLAN_START_YYYYMMDD, PLAN_TYPE_ORDER NULLS FIRST, PLAN_SEQ) FROM SCP_PLAN_VERSION_V WHERE DIVISION_ID='EE' AND PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN'")] + B + TGT + UNB + [req('ZZVT01', flag='Y', ps="'{FN}'"), ('dml', "UPDATE SSP_ANL_SHIP_REQ_EE SET SCP_PLAN_SEQ={FS} WHERE REQUEST_ID='ZZVT01'"), ('snap', '출하요청', RQC), RUN] + OK + [('same', '출하요청', RQC), ('eq', 'ZZZZ 진행 표시', ZF, 'Y')]),
 dict(id='EE-12', sp=SP, kind=1, title='주간 FN 계획이 없으면(NO_DATA_FOUND 흡수) 오류 없이 끝남', line='1274-1304', cond="PLAN_CYCLE='WEEKLY' AND PLAN_TYPE='FN' 0행", force='EE FN 계획 UI_DISPLAY_YN = N', expect='ERROR 0건, ZZZZ Y, FN 자동 요청 추가 0건', note=NOFP + '. 재생성 블록에 들어가므로 구간 안 출하요청은 지워지고 새로 만들지 않음(1842, 2156). 건수는 info 로 남김',
      steps=V + B + [('backup', 'SCM_MST_PLAN_DETAIL', "DIVISION_ID='EE' AND PLAN_TYPE='FN'")] + TGT + [('dml', "UPDATE SCM_MST_PLAN_DETAIL SET UI_DISPLAY_YN='N' WHERE DIVISION_ID='EE' AND PLAN_TYPE='FN'"), ('info', '실행 전 출하요청', RQC), RUN] + OK + [('eq', 'ZZZZ 진행 표시', ZF, 'Y'), ('info', '실행 뒤 출하요청', RQC), ('eq', '추가된 FN 요청', 'SELECT COUNT(*) FROM SSP_ANL_SHIP_REQ_EE WHERE CREATION_DATE >= ' + TN, '0')]),
 dict(id='EE-13', sp=SP, kind=4, title='당일, 해당 법인 재고만 적재하고 수량 0, 보류, 출하 창고 아닌 재고는 전극 기초재고에서 제외', line='771-773, 928-931, 1002-1018', cond='YYYYMMDD, COMPANY_ID, TOT_QTY=0, AVAILABLE_YN, ELECTRODE_SHIP_STORAGE VALID_YN', force='ZZZZ oWMS 재고 7건(정상, 창고 미등록, 창고 무효, 보류 40, 수량 0, 다른 법인, 전일)', expect='재고 4건(수량 0, 다른 법인, 전일 제외), 기초재고 10', note=NOFP,
      steps=V + [FN] + EV + B + TGT + BLK + [lk('ELECTRODE_ASSY_PLANT_MAPPING', '40', 'ZZAP', '40', '{PL}', '-', a1="'ZZVT-A'", a2="'ZZVT-E'"), lk('ELECTRODE_SHIP_STORAGE', '{PL}', 'ZZVT-E', 'S1', 'P', 'oWMS'), lk('ELECTRODE_SHIP_STORAGE', '{PL}', 'ZZVT-E', 'S3', 'P', 'oWMS', yn='N'),
             ow('ZZ1', 'S1'), ow('ZZ2', 'S2'), ow('ZZ3', 'S3'), ow('ZZ4', 'S1', st="'40'"), ow('ZZ5', 'S1', '0'), ow('ZZ6', 'S1', comp='ZZZY'), ow('ZZ7', 'S1', ymd='{D-1}'), RUN] + OK
      + [('eq', '재고 LOT', "SELECT LISTAGG(DISTINCT LOT_ID,',') WITHIN GROUP(ORDER BY LOT_ID) FROM SSP_ANL_STOCK_EE_C WHERE COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D}' AND TYPE='E'", 'ZZ1,ZZ2,ZZ3,ZZ4'), ('eq', '전극 기초재고', "SELECT MIN(TOT_BOH_QTY)||'/'||MAX(TOT_BOH_QTY) FROM SSP_ANL_BOH_CUTOFF_EE WHERE COMPANY_ID='ZZZZ' AND CUTOFF_DATE='{D}' AND MEASURE_TYPE='P' AND ITEM_ID='{IT}'", '10/10')]),
 dict(id='EE-14', sp=SP, kind=4, title='확정 표시 Y, 수량 0, 확정 구간 밖, BOD 없음, 확정 구간 0 출하지의 요청은 확정하지 않고 ERP 송신 0건', line='5219-5239, 5389-5390, 5556-5559', cond="BOD, 확정 구간 > 0, CONFIRM_FLAG='N', QTY>0, ETD_DATE", force='ZZZZ 출하요청 5건(확정 표시 Y, 수량 0, D+40, BOD 없음, 구간 0 출하지). 구간 5 출하지 ZZVT5-E', expect='확정 0건, ERP 송신 0건, CONFIRM_ID 빈 값', note=NOFP + '. 정상 요청은 ERP 송신 행을 만들어 넣지 않음',
      steps=V + [FN] + B + TGT + BLK + [site('ZZVT5-E', 'ZZZZ', '5'), site('ZZVT-A', 'ZZZZ', '5'), ('dml', "INSERT INTO SCP_MST_BOD (BOD_ID,DIVISION_ID,FROM_SITE,TO_SITE,INCOTERMS,PRIORITY,ROUTE_ID,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1,ATTRIBUTE2,ATTRIBUTE3) SELECT 'ZZVT','40','ZZVT5-E','ZZVT-A','DAP',1,MIN(ROUTE_ID),'Y',SYSDATE,SYSDATE,'DAP','20200101','99991231' FROM SCP_MST_DISTRIBUTION_ROUTE WHERE VALID_YN='Y'"),
             req('ZZVT01', 'ZZVT1', flag='Y', fs='ZZVT5-E'), req('ZZVT02', 'ZZVT2', qty='0', fs='ZZVT5-E'), req('ZZVT03', 'ZZVT3', etd='{D+40}', fs='ZZVT5-E'), req('ZZVT04', 'ZZVT4', bod='ZZVTX', fs='ZZVT5-E'), req('ZZVT05', 'ZZVT5', fs='ZZVT-E'), RUN] + OK
      + [('eq', '확정 건수', CAP, '0'), ('eq', 'ERP 송신 건수', CAX, '0'), ('eq', '요청 확정 번호', "SELECT COUNT(CONFIRM_ID) FROM SSP_ANL_SHIP_REQ_EE WHERE REQUEST_ID LIKE 'ZZVT%'", '0')]),
 dict(id='EE-15', sp=SP, kind=4, title='출하 확정은 CHANGE_TYPE C, 출하요청은 확정 표시 Y 가 아닌 것만 출하계획 수량에 들어감', line='3078-3087, 3108-3123', cond="C.CHANGE_TYPE='C', SA.CONFIRM_FLAG<>'Y'", force='ZZZZ 확정 2건(C 5개, N 7개), 요청 2건(표시 N 3개, 표시 Y 9개)', expect='D+1 = 5, D+2 = 0, D+3 = 3, D+4 = 0', note=NOFP,
      steps=V + [FN] + B + TGT + BLK + [conf('ZZVT01', QTY='5'), conf('ZZVT02', QTY='7', CHANGE_TYPE="'N'", YYYYMMDD="'{D+2}'"), req('ZZVT01', qty='3', etd='{D+3}'), req('ZZVT02', qty='9', etd='{D+4}', flag='Y'), RUN] + OK + [('eq', '확정 C', pq('{D+1}'), '5'), ('eq', '확정 N', pq('{D+2}'), '0'), ('eq', '요청 표시 N', pq('{D+3}'), '3'), ('eq', '요청 표시 Y', pq('{D+4}'), '0')]),
 dict(id='EE-16', sp=SP, kind=4, title='출하 경로 무효(ELECTRODE_SHIP_FROM_TO), 자동 생성 안 함(AUTO_CREATE N) 도착지는 자동 출하요청에서 제외', line='1651-1661, 2081-2087', cond="VALID_YN='Y' 경로, AUTO_CREATE VALID_YN='N' 삭제", force='유효 경로 중 자동 요청이 있는 도착지 1곳의 AUTO_CREATE = N, 다른 경로 1건 VALID_YN = N', expect='두 대상의 새 자동 요청 0건', note=NOFP,
      steps=V + [FN, ('var', 'R1', "SELECT MIN(TO_DIVISION_ID||'^'||TO_SITE) FROM SSP_ANL_SHIP_REQ_EE WHERE LAST_UPDATED_BY='SCP FN Plan'"), ('var', 'T1D', "SELECT REGEXP_SUBSTR('{R1}','[^^]+',1,1) FROM DUAL"), ('var', 'T1', "SELECT REGEXP_SUBSTR('{R1}','[^^]+',1,2) FROM DUAL"), ('var', 'R2', "SELECT MAX(FROM_SITE||'^'||TO_SITE) FROM SSP_ANL_SHIP_REQ_EE WHERE LAST_UPDATED_BY='SCP FN Plan' AND TO_SITE<>'{T1}'"), ('var', 'F2', "SELECT REGEXP_SUBSTR('{R2}','[^^]+',1,1) FROM DUAL"), ('var', 'T2', "SELECT REGEXP_SUBSTR('{R2}','[^^]+',1,2) FROM DUAL")]
      + B + TGT + UNB + [('dml', f"DELETE FROM {LK} WHERE LOOKUP_TYPE='ELECTRODE_SHIP_REQ_AUTO_CREATE' AND SEGMENT1='{{T1D}}' AND SEGMENT2='{{T1}}'", 0), lk('ELECTRODE_SHIP_REQ_AUTO_CREATE', '{T1D}', '{T1}', yn='N'), ('dml', f"UPDATE {LK} SET VALID_YN='N' WHERE LOOKUP_TYPE='ELECTRODE_SHIP_FROM_TO' AND SEGMENT3='{{F2}}' AND ATTRIBUTE1='{{T2}}'"), RUN] + OK
      + [('eq', 'AUTO_CREATE N 도착지 새 요청', "SELECT COUNT(*) FROM SSP_ANL_SHIP_REQ_EE WHERE TO_DIVISION_ID='{T1D}' AND TO_SITE='{T1}' AND CREATION_DATE >= " + TN, '0'), ('eq', '무효 경로 새 요청', "SELECT COUNT(*) FROM SSP_ANL_SHIP_REQ_EE WHERE FROM_SITE='{F2}' AND TO_SITE='{T2}' AND CREATION_DATE >= " + TN, '0'), ('info', '새 자동 요청', 'SELECT COUNT(*) FROM SSP_ANL_SHIP_REQ_EE WHERE CREATION_DATE >= ' + TN)]),
]
