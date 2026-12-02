# -*- coding: utf-8 -*-
"""출하계획 전체 취합(PLAN_ALL)과 ESS 출하확정. 시험 법인 ZZZZ, 시험 사업부 ZZZZ"""
AL, ES = 'PR_SSP_ANL_SHIP_PLAN_ALL', 'PR_SSP_ANL_ESS_SHIP_CONFIRM'
LK = 'SCM_ADM_LOOKUP_MASTER_DETAIL'


def lk(typ, s1, s2='-', s3='-', s4='-', s5='-', yn='Y', a1='NULL', seq='1'):
    return ('dml', f"INSERT INTO {LK} (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,DISPLAY_SEQ,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1) VALUES ('{typ}','{s1}','{s2}','{s3}','{s4}','{s5}',{seq},'{yn}',SYSDATE,SYSDATE,{a1})")


# ---- PLAN_ALL
RA = ('run', 'BEGIN PR_SSP_ANL_SHIP_PLAN_ALL(NULL); END;')
BL = ('backup', LK, "LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_ALL'")
BA = [BL, ('backup', 'SSP_ANL_SHIP_PLAN_ALL', "DIVISION_ID IN ('40','82','ZZ') AND PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'"), ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE', "PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'"), ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE_EE', "PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'")]
OFF = ('dml', f"UPDATE {LK} SET VALID_YN='N' WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_ALL' AND VALID_YN='Y'", 0)


def row(ee, div, seq='1', a1="'20000101'"):
    return lk('SSP_ANL_SHIP_PLAN_ALL', ee, div, 'ZZZZ', a1=a1, seq=seq)


def a1(ee, div):
    return f"SELECT ATTRIBUTE1 FROM {LK} WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_ALL' AND SEGMENT1='{ee}' AND SEGMENT2='{div}' AND SEGMENT3='ZZZZ'"


def sched(t, yn):
    return ('dml', f"INSERT INTO {t} (COMPANY_ID,PLAN_START_YYYYMMDD,CURRENT_PLAN_DATE_YN,PLAN_CUTOFF_CREATE_YN) VALUES ('ZZZZ','{{D-1}}','Y','{yn}')")


S, SE = 'SSP_MST_SHIP_PLAN_SCHEDULE', 'SSP_MST_SHIP_PLAN_SCHEDULE_EE'
CNT = "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_ALL WHERE DIVISION_ID IN ('40','82','ZZ') AND PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'"
NOLOG = [('raised', None), ('log', AL, 'START', 0, 0), ('log', AL, 'END', 0, 0), ('log', AL, 'ERROR', 0, 0)]
OKA = [('raised', None), ('log', AL, 'START', 1, 1), ('log', AL, 'END', 1, 1), ('log', AL, 'ERROR', 0, 0)]
OWN = "SELECT LISTAGG(DISTINCT CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM SSP_ANL_SHIP_PLAN_ALL WHERE DIVISION_ID='%s' AND PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ' AND CONFIRM_ID LIKE 'ZZVT%%'"


def conf(i, div, **o):
    d = dict(CONFIRM_ID=f"'{i}'", CHANGE_TYPE="'C'", SHIPMENT_STATUS="'C'", DIVISION_ID=f"'{div}'", PLAN_START_YYYYMMDD="'{D}'", PLAN_TYPE="'SP'", SEQ='1', ITEM_ID="'ZZVT'", FROM_SITE="'{FS}'", TO_SITE="'{TS}'", YYYYMMDD="'{D+2}'", QTY='1', BOD_ID="'{BOD}'", BIZ_TYPE="'A'", FROM_SITE_COMPANY_ID="'ZZZZ'", ORIGIN_FROM_DIVISION_ID=f"'{div}'", ORIGIN_TO_DIVISION_ID=f"'{div}'", ETD_DATE="'{D+2}'", ETA_DATE="'{D+3}'", PROJECT_CODE="'-'", FCST_TYPE="'MPS'")
    d.update(o)
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM ({','.join(d)}) VALUES ({','.join(d.values())})")


def bod(div):
    return [('var', 'BOD', f"SELECT MIN(B.BOD_ID) FROM SCP_MST_BOD_N_V B, SCM_MST_SITE M WHERE B.DIVISION_ID='{div}' AND M.DIVISION_ID=B.DIVISION_ID AND M.SCM_SITE_ID=B.FROM_SITE AND M.SITE_TYPE='PLANT' AND M.VALID_YN='Y' AND M.OPERATION_GROUP IN ('A','P') AND B.BOD_TYPE='SALES'"),
            ('var', 'FS', f"SELECT MIN(FROM_SITE) FROM SCP_MST_BOD WHERE BOD_ID='{{BOD}}' AND DIVISION_ID='{div}'"), ('var', 'TS', f"SELECT MIN(TO_SITE) FROM SCP_MST_BOD WHERE BOD_ID='{{BOD}}' AND DIVISION_ID='{div}'")]


def plan(i, qty='1', meas='SHIP_PLAN', biz="'A'", ymd='{D+2}'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_PLAN_C (DIVISION_ID,COMPANY_ID,PLAN_START_YYYYMMDD,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID,BIZ_TYPE,ETD_DATE,ETA_DATE,ORIGIN_FROM_DIVISION_ID,ORIGIN_TO_DIVISION_ID) VALUES ('82','ZZZZ','{{D-1}}','ZZVT','{{FS}}','{{TS}}','{meas}','{ymd}','{{BOD}}',{qty},'DAP','TRK','-','MPS','{i}',{biz},'{{D+2}}','{{D+3}}','82','82')")


CBK = ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'ZZVT%'")
PBK = ('backup', 'SSP_ANL_SHIP_PLAN_C', "PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'")


def skipcase(n, ee, div, line, cond, force, pre, extra=None):
    return dict(id=f'ALLESS-0{n}', sp=AL, kind=1, title=f'{force}이면 사업부 {div}({ee}) 취합을 건너뛰고 완료 표시를 남기지 않음', line=line, cond=cond, force=f'시험 법인 ZZZZ 행만 유효, {force}', expect='취합 0건, ATTRIBUTE1 = 20000101 유지, START와 END 1건',
                steps=BA + [OFF, row(ee, div)] + pre + [RA] + OKA + [('eq', '취합 건수', CNT, '0'), ('eq', '완료 표시', a1(ee, div), '20000101')])


# ---- ESS
NOW = ('var', 'NOW', "SELECT TO_CHAR(SYSDATE,'YYYYMMDDHH24MISS') FROM DUAL")
RE = ('run', "BEGIN PR_SSP_ANL_ESS_SHIP_CONFIRM('ZZZZ'); END;")
RT = ('var', 'RT', "SELECT MIN(ROUTE_ID) FROM SCP_MST_DISTRIBUTION_ROUTE WHERE VALID_YN='Y' AND TRANSPORT_MODE='TRK'")
BE = [NOW, RT, ('backup', LK, "LOOKUP_TYPE IN ('SSP_ANL_ESS_PLAN','TIME_ZONE') AND (SEGMENT1 LIKE 'ZZ%')"), ('backup', 'DM_PLN_MKT_FCST', "DIVISION_ID='ZZZZ'"), ('backup', 'SCM_MST_SITE', "DIVISION_ID='ZZZZ'"), ('backup', 'SCP_MST_BOD', "BOD_ID='ZZVT'"), ('backup', 'SSP_ANL_SHIP_CONFIRM', "DIVISION_ID='ZZZZ'"), ('backup', 'SSP_ANL_SHIP_CONFIRM_H', "DIVISION_ID='ZZZZ'"),
      ('backup', 'SCP_MST_SHIPMENT_LOT_SIZE', "DIVISION_ID='ZZZZ'"), ('backup', 'SSP_ANL_SHIP_CONFIRM_ROUTE', "ROUTE_ID={RT} AND CREATION_DATE>=TO_DATE('{NOW}','YYYYMMDDHH24MISS') AND CREATED_BY='ssp_batch'"), ('backup', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', "FROM_SITE LIKE 'ZZVT%'")]
PLN = lk('SSP_ANL_ESS_PLAN', 'ZZZZ', a1="'{D}'")


def site(i, typ, frozen='10', yn='Y'):
    return ('dml', f"INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,PLANT_ID,OPERATION_GROUP,SITE_DESCRIPTION,SITE_TYPE,COUNTRY,VMI_YN,VALID_YN,OSP_YN,SHIP_FROZEN,COMPANY_ID,LOGISTIC_PLANT_ID,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZZZ','{i}','ZZVT','P','ZZVT','{typ}','KR','N','{yn}','N',{frozen},'ZZZZ','ZZVT','ZZVT',SYSDATE,'ZZVT',SYSDATE)")


def bodrow(fs='ZZVT-P', yn='Y'):
    return ('dml', f"INSERT INTO SCP_MST_BOD (BOD_ID,DIVISION_ID,FROM_SITE,TO_SITE,INCOTERMS,PRIORITY,ROUTE_ID,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1,ATTRIBUTE2,ATTRIBUTE3) VALUES ('ZZVT','ZZZZ','{fs}','ZZVTS','DAP',1,{{RT}},'{yn}',SYSDATE,SYSDATE,'DAP','20200101','99991231')")


def fc(item, qty='1', meas='BNPIn', ymd='{D+1}', a9='NULL', inc='DAP', fs='ZZVT-P'):
    return ('dml', f"INSERT INTO DM_PLN_MKT_FCST (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,MEASURE,PLANT_SITE_ID,YYYYMMDD,QTY,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE9) VALUES ('ZZZZ','ZZVT','ZZVTS','{item}','E','MPS','{inc}','{meas}','{fs}','{ymd}',{qty},SYSDATE,SYSDATE,{a9})")


MST = [site('ZZVT-P', 'PLANT'), site('ZZVT0-P', 'PLANT', '0'), site('ZZVT9-P', 'PLANT', '10', 'N'), site('ZZVTS', 'SALES'), bodrow()]
EXC = [fc('ZZVT1', a9="'X'"), fc('ZZVT2', qty='0'), fc('ZZVT3', ymd='{D-1}'), fc('ZZVT4', meas='SHIP_REQ'), fc('ZZVT5', inc='FOB'), fc('ZZVT6', ymd='{D+30}'), fc('ZZVT7', fs='ZZVT0-P'), fc('ZZVT8', fs='ZZVT9-P')]
CE = "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE DIVISION_ID='ZZZZ'"
CX = "SELECT COUNT(*) FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE FROM_SITE LIKE 'ZZVT%'"


def oke(err):
    return [('raised', None), ('log', ES, 'START', 1, 1), ('log', ES, 'ERROR', err, err), ('log', ES, 'END', 1 - err, 1 - err)]


CASES = [
 dict(id='ALLESS-01', sp=AL, kind=1, title='유효 행의 ATTRIBUTE1 이 모두 전일이면 실행하지 않음', line='105-117', cond='Y.ATTRIBUTE1 != V_PLAN_START_YYYYMMDD', force='유효 행 ATTRIBUTE1 = 전일', expect='로그 0건, 취합 변화 없음',
      steps=[BL, ('dml', f"UPDATE {LK} SET ATTRIBUTE1='{{D-1}}' WHERE LOOKUP_TYPE='SSP_ANL_SHIP_PLAN_ALL' AND VALID_YN='Y'"), ('snap', '취합 건수', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_ALL WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION) AND PLAN_START_YYYYMMDD='{D-1}'"), RA] + NOLOG + [('same', '취합 건수', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_ALL WHERE DIVISION_ID IN (SELECT DIVISION_ID FROM SCM_MST_DIVISION) AND PLAN_START_YYYYMMDD='{D-1}'")]),
 dict(id='ALLESS-02', sp=AL, kind=1, title='ATTRIBUTE1 이 비어 있는 행은 대상에서 빠져 실행되지 않음', line='105-117', cond='Y.ATTRIBUTE1 != V_PLAN_START_YYYYMMDD (NULL 비교)', force='유효 행 ZZZZ 1건, ATTRIBUTE1 = NULL', expect='로그 0건, ATTRIBUTE1 빈 값 유지', defect='ATTRIBUTE1 이 NULL 인 새 법인 행은 실행 대상이 되지 않음(107)',
      steps=BA + [OFF, row('N', '82', a1='NULL'), sched(S, 'Y'), RA] + NOLOG + [('eq', '완료 표시', a1('N', '82'), ''), ('eq', '취합 건수', CNT, '0')]),
 skipcase(3, 'N', '40', '152-170', "SSP_ANL_SHIP_PLAN_40 SHIP_CONFIRM, plan+1", '당일 SHIP_CONFIRM 없음', []),
 skipcase(4, 'N', '82', '505-514', "PLAN_CUTOFF_CREATE_YN = 'Y'", 'PLAN_CUTOFF_CREATE_YN = N', [sched(S, 'N')]),
 skipcase(5, 'X', '82', '737-746', "PLAN_CUTOFF_CREATE_YN = 'Y'", 'PLAN_CUTOFF_CREATE_YN = N', [sched(S, 'N')]),
 skipcase(6, 'Y', '82', '1110-1119', "SCHEDULE_EE.PLAN_CUTOFF_CREATE_YN = 'Y'", '전극 PLAN_CUTOFF_CREATE_YN = N', [sched(SE, 'N')]),
 dict(id='ALLESS-07', sp=AL, kind=2, title='사업부 마스터에 없는 행은 ORA-01403, 앞 사업부 완료 표시도 원복', line='139-150, 1570-1590', cond='JOIN SCM_MST_DIVISION, SELECT INTO', force='1순위 N/82/ZZZZ(PLAN_CUTOFF Y), 2순위 N/ZZ/ZZZZ', expect='ERROR 로그, END 없음, TXN 1건은 남고 1순위 ATTRIBUTE1 = 20000101', defect='TXN 로그는 남지만 앞 사업부 취합과 완료 표시가 되돌아감(1573)',
      steps=BA + [OFF, row('N', '82', '1'), row('N', 'ZZ', '2'), sched(S, 'Y'), RA, ('raised', None), ('log', AL, 'START', 1, 1), ('log', AL, 'TXN', 1, 1), ('log', AL, 'ERROR', 1, 1, '%ORA-01403%'), ('log', AL, 'END', 0, 0), ('eq', '1순위 완료 표시', a1('N', '82'), '20000101'), ('eq', '취합 건수', CNT, '0')]),
 dict(id='ALLESS-08', sp=AL, kind=1, title='어느 분기에도 안 맞는 행은 완료 표시를 남기지 않아야 함', line='152-1110, 1592-1599', cond='V_COUNT_CHECK > 0', force='1순위 N/82/ZZZZ(PLAN_CUTOFF Y), 2순위 Q/82/ZZZZ', expect='2순위 ATTRIBUTE1 = 20000101', defect='V_COUNT_CHECK 를 반복마다 0 으로 되돌리지 않음(51, 1592). 앞 행 건수로 취합 없는 행이 완료 처리됨',
      steps=BA + [OFF, row('N', '82', '1'), row('Q', '82', '2'), sched(S, 'Y'), RA] + OKA + [('eq', '1순위 완료 표시', a1('N', '82'), '{D-1}'), ('eq', '2순위 완료 표시', a1('Q', '82'), '20000101')]),
 dict(id='ALLESS-09', sp=AL, kind=4, title='81, 82 계획 중 MEASURE, QTY, BIZ_TYPE, 기간 조건에 안 맞는 행 제외', line='726-733', cond="MEASURE='SHIP_PLAN', QTY>0, BIZ_TYPE<>'E', YYYYMMDD 전일~+55", force='ZZZZ 계획 6건(정상, QTY 0, MEASURE PROD_PLAN, BIZ_TYPE E, BIZ_TYPE NULL, D+60)', expect='정상 1건만 취합',
      steps=bod('82') + BA + [PBK, OFF, row('N', '82'), sched(S, 'Y'), plan('ZZVT01'), plan('ZZVT02', '0'), plan('ZZVT03', meas='PROD_PLAN'), plan('ZZVT04', biz="'E'"), plan('ZZVT05', biz='NULL'), plan('ZZVT06', ymd='{D+60}'), RA] + OKA + [('eq', '취합 시험 건', OWN % '82', 'ZZVT01'), ('eq', '완료 표시', a1('N', '82'), '{D-1}')]),
 dict(id='ALLESS-10', sp=AL, kind=4, title='소형(40) 확정 중 CHANGE_TYPE N, QTY 0, BIZ_TYPE E, BOD 없음, 기간 밖 제외', line='333-376', cond="CHANGE_TYPE<>'N', QTY>0, BIZ_TYPE<>'E', BOD, YYYYMMDD 전일~+83", force='ZZZZ 확정 6건, 시험 사업장 ZZVT40 의 SHIP_CONFIRM 1건', expect='정상 1건만 취합',
      steps=bod('40') + BA + [CBK, ('backup', 'SCM_MST_SITE', "SCM_SITE_ID='ZZVT40'"), ('backup', 'SSP_ANL_SHIP_PLAN_40', "DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE='ZZVT40'"), OFF, row('N', '40'),
             ('dml', "INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,SITE_DESCRIPTION,SITE_TYPE,OPERATION_GROUP,VMI_YN,VALID_YN,COMPANY_ID,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('40','ZZVT40','ZZVT','PLANT','A','N','Y','ZZZZ','ZZVT',SYSDATE,'ZZVT',SYSDATE)"),
             ('dml', "INSERT INTO SSP_ANL_SHIP_PLAN_40 (DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID,QTY) VALUES ('40','{D}','SP',1,'ZZVT','ZZVT40','ZZVT','SHIP_CONFIRM','{D}','ZZVT','DAP','TRK','-','MPS','-',0)"),
             conf('ZZVT01', '40', FROM_SITE="'ZZVT40'"), conf('ZZVT02', '40', FROM_SITE="'ZZVT40'", CHANGE_TYPE="'N'"), conf('ZZVT03', '40', FROM_SITE="'ZZVT40'", QTY='0'), conf('ZZVT04', '40', FROM_SITE="'ZZVT40'", BIZ_TYPE="'E'"), conf('ZZVT05', '40', FROM_SITE="'ZZVT40'", BOD_ID="'ZZVT'"), conf('ZZVT06', '40', FROM_SITE="'ZZVT40'", YYYYMMDD="'{D+90}'"), RA] + OKA + [('eq', '취합 시험 건', OWN % '40', 'ZZVT01')]),
 dict(id='ALLESS-11', sp=AL, kind=4, title='X 유형(82) 확정 중 CHANGE_TYPE 이 C 가 아님, QTY 0, BIZ_TYPE E, 기간 밖 제외', line='925-940, 1104-1105', cond="CHANGE_TYPE='C', BIZ_TYPE<>'E', QTY>0, YYYYMMDD 전일~+55", force='ZZZZ 확정 5건', expect='정상 1건만 취합',
      steps=bod('82') + BA + [CBK, OFF, row('X', '82'), sched(S, 'Y'), conf('ZZVT01', '82'), conf('ZZVT02', '82', CHANGE_TYPE="'P'"), conf('ZZVT03', '82', QTY='0'), conf('ZZVT04', '82', BIZ_TYPE="'E'"), conf('ZZVT05', '82', YYYYMMDD="'{D+60}'"), RA] + OKA + [('eq', '취합 시험 건', OWN % '82', 'ZZVT01')]),
 dict(id='ALLESS-12', sp=AL, kind=4, title='전극(Y, 40) 확정 중 CHANGE_TYPE 이 C 가 아님, QTY 0, 기간 밖, 전극 품목 마스터 없음 제외', line='1380-1396, 1542-1543', cond="CHANGE_TYPE='C', QTY>0, SSP_MST_SITE_ITEM_EE_V", force='ZZZZ 전극 확정 4건', expect='제외 건 0건',
      steps=[('var', 'EV', "SELECT DIVISION_ID||'^'||SCM_SITE_ID||'^'||ITEM_ID FROM SSP_MST_SITE_ITEM_EE_V WHERE DIVISION_ID='40' AND ROWNUM=1"), ('var', 'FS', "SELECT REGEXP_SUBSTR('{EV}','[^^]+',1,2) FROM DUAL"), ('var', 'IT', "SELECT REGEXP_SUBSTR('{EV}','[^^]+',1,3) FROM DUAL"), ('var', 'TS', "SELECT '{FS}' FROM DUAL"), ('var', 'BOD', "SELECT MIN(BOD_ID) FROM SCP_MST_BOD_N_V WHERE DIVISION_ID='40'")] + BA + [CBK, OFF, row('Y', '40'), sched(SE, 'Y')]
      + [conf('ZZVT02', '40', ITEM_ID="'{IT}'", BIZ_TYPE="'E'", CHANGE_TYPE="'P'"), conf('ZZVT03', '40', ITEM_ID="'{IT}'", BIZ_TYPE="'E'", QTY='0'), conf('ZZVT04', '40', ITEM_ID="'{IT}'", BIZ_TYPE="'E'", YYYYMMDD="'{D+60}'"), conf('ZZVT05', '40', ITEM_ID="'ZZVT'", BIZ_TYPE="'E'"), RA] + OKA + [('eq', '취합 시험 건', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_ALL WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ' AND CONFIRM_ID LIKE 'ZZVT%'", '0'), ('eq', '완료 표시', a1('Y', '40'), '{D-1}')]),
 # ESS
 dict(id='ALLESS-21', sp=ES, kind=1, title='대상 수요 조건(ATTRIBUTE9, QTY, 일자, MEASURE, BOD, 확정 구간, 사업장)에 안 맞으면 확정하지 않음', line='409-413, 419-440', cond="QTY>=1, ATTRIBUTE9 IS NULL, MEASURE='BNPIn', YYYYMMDD>=D, BOD, 확정 구간", force='ZZZZ 수요 8건(ATTRIBUTE9 X, QTY 0, 전일, MEASURE SHIP_REQ, BOD 없는 INCOTERMS, 확정 구간 밖, 구간 0 사업장, 무효 사업장)', expect='확정 0건, ERP 송신 0건, 오류 없음, 문자 0건', when='09시 제외(BOD 미등록 메일 호출 시간)',
      steps=BE + [PLN] + MST + EXC + [RE] + oke(0) + [('eq', '확정 건수', CE, '0'), ('eq', 'ERP 송신 건수', CX, '0'), ('eq', '확정 표시', "SELECT COUNT(*) FROM DM_PLN_MKT_FCST WHERE DIVISION_ID='ZZZZ' AND ATTRIBUTE9 LIKE 'C%'", '0'), ('sms', 0, 0)]),
 dict(id='ALLESS-22', sp=ES, kind=2, title='TIME_ZONE 코드 11자 이상이면 ORA-06502', line='80, 169-174, 1086-1115', cond='V_TIMEZONE VARCHAR2(10)', force='TIME_ZONE KR 행 SEGMENT1 12자 추가(VALID_YN N)', expect='ERROR 로그, END 없음, 확정 0건, 예외 밖으로 나오지 않음', defect='169-174 에 VALID_YN 조건이 없어 무효 행도 읽음',
      steps=BE + [PLN, lk('TIME_ZONE', 'Z' * 12, 'ZZVT', 'KR', '9', 'N', yn='N'), RE] + oke(1) + [('log', ES, 'ERROR', 1, 1, '%ORA-06502%'), ('eq', '확정 건수', CE, '0')]),
 dict(id='ALLESS-23', sp=ES, kind=2, title='ESS 기준일이 8자를 넘으면 앞 8자만 씀(수정 확인)', line='71, 107-112', cond='SUBSTR(MAX(ATTRIBUTE1), 1, 8)', force='SSP_ANL_ESS_PLAN ZZZZ ATTRIBUTE1 = 시험일 뒤에 1 을 붙인 9자, 수요 없음', expect='예외 없음, START 와 END 로그, ERROR 0건',
      steps=BE + [lk('SSP_ANL_ESS_PLAN', 'ZZZZ', a1="'{D}1'"), RE] + oke(0) + [('sms', 0, 0)]),
 dict(id='ALLESS-24', sp=ES, kind=2, title='ESS 기준일 공통 코드가 없으면 ORA-01400', line='107-112, 447-452, 1086', cond="VALID_YN = 'Y' 행 없음, PLAN_START_YYYYMMDD NOT NULL", force='SSP_ANL_ESS_PLAN ZZZZ VALID_YN = N, 정상 수요 1건', expect='ERROR 로그, 확정과 송신 0건, 수요 ATTRIBUTE9 빈 값',
      steps=BE + [lk('SSP_ANL_ESS_PLAN', 'ZZZZ', yn='N', a1="'{D}'")] + MST + [fc('ZZVTN'), RE] + oke(1) + [('log', ES, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', '확정 건수', CE, '0'), ('eq', 'ERP 송신 건수', CX, '0'), ('eq', '확정 표시', "SELECT COUNT(*) FROM DM_PLN_MKT_FCST WHERE DIVISION_ID='ZZZZ' AND ATTRIBUTE9 IS NOT NULL", '0')]),
 dict(id='ALLESS-25', sp=ES, kind=2, title='LOT_SIZE 0 이면 ORA-01476', line='313-324, 430', cond='CEIL(R.PLAN_QTY / NVL(L.LOT_SIZE, R.PLAN_QTY))', force='ZZZZ 정상 수요 1건, 그 키 LOT_SIZE = 0', expect='ERROR 로그, 확정과 송신 0건',
      steps=BE + [PLN] + MST + [fc('ZZVTN'), ('dml', "INSERT INTO SCP_MST_SHIPMENT_LOT_SIZE (DIVISION_ID,OPERATION_GROUP,FROM_SITE,TO_SITE,ITEM_ID,TRANSPORT_MODE,LOT_SIZE,SPLIT_YN,VALID_YN,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZZZ','P','ZZVT-P','ZZVTS','ZZVTN','TRK',0,'Y','Y','ZZVT',SYSDATE,'ZZVT',SYSDATE)"), RE] + oke(1) + [('log', ES, 'ERROR', 1, 1, '%ORA-01476%'), ('eq', '확정 건수', CE, '0'), ('eq', 'ERP 송신 건수', CX, '0')]),
 dict(id='ALLESS-26', sp=ES, kind=3, title='오류가 나면 문자 45 를 부름', line='1108-1113', cond='WHEN OTHERS, SCM_ADM_SMS_SEND_BATCH(45)', force='TIME_ZONE KR 행 SEGMENT1 12자 추가', expect='문자 배치 호출 1건',
      steps=BE + [PLN, lk('TIME_ZONE', 'Z' * 12, 'ZZVT', 'KR', '9', 'N', yn='N'), RE, ('raised', None), ('log', ES, 'ERROR', 1, 1), ('sms', 1, 1)]),
 dict(id='ALLESS-27', sp=ES, kind=3, title='BOD 없는 수요가 있고 09시이면 BOD 등록 요청 메일을 부름', line='1067-1069', cond="V_CHECK_CNT > 0 AND TO_CHAR(SYSDATE,'HH24') = '09'", force='ZZZZ 수요 1건 INCOTERMS = FOB(BOD 없음), 09시에 실행', expect='PR_SSP_MAIL_SEND_BOD_REGISTRATION START 1건, 메일 0건', when='09:00~09:59', inhouse='N', why='09시에만 성립. 2026-11-30 18시 작성', sends='메일(수신 분류 75 차단 상태)',
      steps=BE + [PLN] + MST + [fc('ZZVT5', inc='FOB'), RE] + oke(0) + [('log', 'PR_SSP_MAIL_SEND_BOD_REGISTRATION', 'START', 1, None)]),
 dict(id='ALLESS-28', sp=ES, kind=4, title='조건에 안 맞는 수요는 빠지고 정상 수요만 확정', line='409-440', cond="QTY>=1, ATTRIBUTE9 IS NULL, MEASURE='BNPIn', YYYYMMDD>=D, BOD, 확정 구간", force='ALLESS-21 의 8건과 정상 수요 1건', expect='정상 1건만 확정, 수요 ATTRIBUTE9 기록', sends='XIF_ERP_SHIP_PLAN_CONFIRM_S 1건(ERP 수신 전 원복)', when='09시 제외',
      steps=BE + [PLN] + MST + EXC + [fc('ZZVTN'), RE] + oke(0) + [('eq', '확정 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM SSP_ANL_SHIP_CONFIRM WHERE DIVISION_ID='ZZZZ'", 'ZZVTN'), ('eq', '확정 표시', "SELECT COUNT(*) FROM DM_PLN_MKT_FCST WHERE DIVISION_ID='ZZZZ' AND ITEM_ID='ZZVTN' AND ATTRIBUTE9 LIKE 'C%'", '1')]),
]
