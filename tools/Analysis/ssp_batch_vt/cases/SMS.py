# -*- coding: utf-8 -*-
"""문자 점검 2종, 문자/메일 공통 4종, 로그 SP 3종. 시험 분류 999901, 999902. 문자 적재는 발송 차단과 시험 데이터로 0건"""
IFC, CUT, SMS, SAVE, MAIL = 'PR_SSP_IF_CHECK_SMS_SEND', 'PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND', 'SCM_ADM_SMS_SEND_BATCH', 'SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG', 'SCM_ADM_MAIL_SEND'
SCP, SCM, LER = 'PR_SCP_SYS_LOG_BATCH', 'PR_SCM_SYS_LOG_BATCH', 'PR_SSP_LOG_ERROR'
OK = lambda sp: [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', 0, 0), ('log', sp, 'END', 1, 1)]
ERR = lambda sp, like: [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', 1, 1, like), ('log', sp, 'END', 0, 0)]
RUN = lambda sp: ('run', f'BEGIN {sp}; END;')
TODAY = "IF_RCV_DATE>=TRUNC(SYSDATE) AND IF_RCV_DATE<TRUNC(SYSDATE)+1"
X = {'FORM': 'XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN', 'RES': 'XIF_OWMS_SHIP_RESULT_R_SN', 'RET': 'XIF_OWMS_SHIP_RETURN_R_SN'}
BLK = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='IF_STOCK_CHECK'")


def xb(k):
    return ('backup', X[k], TODAY)


def xclear(k):
    """오늘 받은 행의 수신 시각을 23:59 로 옮겨 점검 시간대에서 뺌"""
    return ('dml', f"UPDATE {X[k]} SET IF_RCV_DATE=TRUNC(SYSDATE)+1439/1440 WHERE {TODAY}", 0)


def xrow(k, hhmm, plant='ZZP1', d='TRUNC(SYSDATE)'):
    h, m = hhmm.split(':')
    return ('dml', f"INSERT INTO {X[k]} (IF_SEQ,IF_TYPE,IF_ID,IF_RCV_DATE,PROC_FLAG,PLANT_ID) VALUES ('ZZVT{k}','Z','ZZSSPVT',{d}+{h}/24+{m}/1440,'T','{plant}')")


def co(var, site):
    return ('var', var, f"SELECT FN_GET_LOOKUP_VALUE('{IFC}','{site}') FROM DUAL")


def stk(var, ok):
    s = [('dml', f"UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT5='19000101' WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT2='OWMS' AND SEGMENT4='{{{var}}}' AND SEGMENT5='{{D}}'", 0)]
    if ok:
        s.append(('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,DESCRIPTION,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('IF_STOCK_CHECK','ZZVT','OWMS','ZZ','{{{var}}}','{{D}}','Y','OWMS STOCK',SYSDATE,SYSDATE)"))
    return s


# 시각별 점검: (종류, 원문 줄, 시험 수신 시각)
HOURS = {'09': ([('FORM', '256'), ('RES', '294'), ('RET', '313')], '06:30', [('ESOC', '352')]), '11': ([], None, [('ESNJ', '383'), ('ESNA', '408'), ('ESNB', '433')]),
         '16': ([('RES', '497'), ('RET', '515')], '14:30', [('ESWA', '554')]), '22': ([('RES', '599'), ('RET', '618')], '20:30', [('ESMI', '658')])}


def hcase(cid, h, miss, kind, title, line, cond, force, expect, n, extra=(), v12='29, 30'):
    xs, t, st = HOURS[h]
    s = [('var', 'hr', f"SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24')='{h}'")] + [co('co' + a, a) for a, _ in st] + [xb(k) for k, _ in xs] + [BLK] + list(x for x in extra if x[0] == 'backup')
    for k, _ in xs:
        s += [xclear(k)] + ([] if k in miss else [xrow(k, t)])
    for a, _ in st:
        s += stk('co' + a, a not in miss)
    s += [x for x in extra if x[0] != 'backup'] + [RUN(IFC)] + OK(IFC) + [('sms', n, n)]
    return dict(id=cid, sp=IFC, kind=kind, title=title, line=line, cond=cond, force=force, expect=expect, v12=v12, when=h + '시', steps=s)


CASES = []
_n = 0


def add(**k):
    global _n
    _n += 1
    CASES.append(dict(id=f'SMS-{_n:02d}', **k))


def addh(*a, **k):
    global _n
    _n += 1
    CASES.append(hcase(f'SMS-{_n:02d}', *a, **k))


# ---- IF_CHECK
add(sp=IFC, kind=1, title='09, 11, 16, 22시가 아니면 점검하지 않음', line='245, 371, 451, 572', cond="TO_CHAR(SYSDATE,'HH24') = '09' / '11' / '16' / '22'", when='09, 11, 16, 22시가 아닌 시각', v12='29', force='당일 OWMS 재고 수신 표시를 19000101 로 변경',
    expect='START, END 만 남고 문자 호출 0건', steps=[('var', 'hr', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24') NOT IN ('09','11','16','22')"), BLK, ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT5='19000101' WHERE LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT2='OWMS' AND SEGMENT5='{D}'", 0), RUN(IFC)] + OK(IFC) + [('sms', 0, 0)])
for h in HOURS:
    xs, t, st = HOURS[h]
    addh(h, (), 1, f'{h}시 수신 자료와 재고 표시가 다 있으면 문자 없음', ', '.join([b for _, b in xs] + [b for _, b in st]), 'N_CNT < 1 아님', f'시험 수신 행 {len(xs)}건({t or "없음"}), 재고 표시 {len(st)}건 추가', '문자 호출 0건', 0)
for h in HOURS:
    xs, t, st = HOURS[h]
    for k, ln in xs:
        addh(h, (k,), 3, f'{h}시 {X[k][:-3]} 수신 없음 → 문자', ln, 'N_CNT < 1', f'{X[k]} 당일 행을 점검 시간대 밖으로 옮김', '문자 호출 1건', 1)
    for a, ln in st:
        addh(h, (a,), 3, f'{h}시 {a} OWMS 재고 표시가 당일 아님 → 문자', ln, "IF_STOCK_CHECK SEGMENT5 = 당일 0건", f'{a} 법인 재고 표시 SEGMENT5 를 19000101 로 변경', '문자 호출 1건', 1)
BCL = ('backup', 'SCM_CODE_LOOKUP_VALUE', f"LOOKUP_TYPE_CODE='{IFC}'")
for h, a, ln in (('09', 'ESOC', '44, 352'), ('11', 'ESNJ', '45, 383'), ('16', 'ESWA', '48, 554'), ('22', 'ESMI', '46, 658')):
    addh(h, (), 3, f'{h}시 {a} 법인 코드 ACTIVE_FLAG N → 재고 표시가 있어도 문자', ln, 'FN_GET_LOOKUP_VALUE 빈 값', f"SCM_CODE_LOOKUP_VALUE {a} ACTIVE_FLAG 를 N 으로 변경", '문자 호출 1건(문구 빈 값)', 1, extra=(BCL, ('dml', f"UPDATE SCM_CODE_LOOKUP_VALUE SET ACTIVE_FLAG='N' WHERE LOOKUP_TYPE_CODE='{IFC}' AND SEGMENT1='{a}' AND ACTIVE_FLAG='Y'")))
add(sp=IFC, kind=4, title='전일 수신 행은 당일 점검에서 빠짐', line='190, 203, 216, 229, 242', cond="TO_CHAR(IF_RCV_DATE,'YYYY-MM-DD') = 당일", when='22시', force='OWMS 출하 실적, 반품 시험 행을 전일 20:30 으로 추가', expect='문자 호출 2건',
    steps=[('var', 'hr', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24')='22'"), co('coESMI', 'ESMI'), xb('RES'), xb('RET'), ('backup', X['RES'], "IF_SEQ='ZZVTRES' AND IF_RCV_DATE<TRUNC(SYSDATE)"), ('backup', X['RET'], "IF_SEQ='ZZVTRET' AND IF_RCV_DATE<TRUNC(SYSDATE)"), BLK, xclear('RES'), xclear('RET'), xrow('RES', '20:30', d='TRUNC(SYSDATE)-1'), xrow('RET', '20:30', d='TRUNC(SYSDATE)-1')] + stk('coESMI', True) + [RUN(IFC)] + OK(IFC) + [('sms', 2, 2)])
add(sp=IFC, kind=2, title='수신 PLANT_ID 40자 → ORA-12899', line='205-216, 681-714', cond='WHEN OTHERS', force='XIF_OWMS_SHIP_RESULT_R 당일 시험 행 1건을 PLANT_ID 40자로 추가', expect='ERROR 로그 1건, END 없음, 문자 호출 0건, 예외 밖으로 나오지 않음',
    steps=[('backup', X['RES'], "IF_SEQ='ZZVTRES'"), xrow('RES', '00:01', plant='Z' * 40), RUN(IFC)] + ERR(IFC, '%ORA-12899%') + [('sms', 0, 0)])
add(sp=IFC, kind=3, title='MES_ISS_WAIT_PALLET 수신 없음', line='276, 479, 581', cond='N_CNT < 1', force='-', expect='-', skip='발생 불가', why='문자 호출 줄 283, 486, 588 이 주석이라 어떤 결과도 남지 않음', steps=[])

# ---- DAILY_CUTOFF_CHECK
BD = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='DAILY_CUTOFF_DELAY_ALARM_MGNT'")
B8 = ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE', "PLAN_START_YYYYMMDD='{D}' AND COMPANY_ID='ZZZZ'")
BE = ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE_EE', "PLAN_START_YYYYMMDD='{D}' AND COMPANY_ID='ZZZZ'")
B4 = ('backup', 'SSP_ANL_SHIP_PLAN_40', "DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE='ZZVT-A'")
TV = ('var', 'hm', "SELECT TO_CHAR(SYSDATE-5/1440,'HH24:MI') FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24MI')>='0010'")
DOFF = ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET VALID_YN='N' WHERE LOOKUP_TYPE='DAILY_CUTOFF_DELAY_ALARM_MGNT' AND VALID_YN='Y'", 0)


def dl(seg1, seg3='{hm}', valid='Y', s4='-', s5='-', comp='ZZZZ'):
    return ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('DAILY_CUTOFF_DELAY_ALARM_MGNT','{seg1}','{comp}','{seg3}','{s4}','{s5}','{valid}',SYSDATE,SYSDATE)")


def sch(yn, t='SSP_MST_SHIP_PLAN_SCHEDULE'):
    return ('dml', f"INSERT INTO {t} (COMPANY_ID,PLAN_START_YYYYMMDD,CURRENT_PLAN_DATE_YN) VALUES ('ZZZZ','{{D}}',{yn})")


EE = 'SSP_MST_SHIP_PLAN_SCHEDULE_EE'
C0 = [RUN(CUT)] + OK(CUT)
W10 = '00:10 이후'
add(sp=CUT, kind=3, title='8X 당일 CUTOFF 미완료, 기준 시각 10분 안 → 문자', line='162-172, 217-218', cond="CURRENT_PLAN_DATE_YN <> 'Y', 기준 시각 < 현재, >= 현재-10분", when=W10, v12='28', force='공통 코드 PLAN_AUTO/ZZZZ 기준 시각 5분 전, 당일 일정 N 추가, 다른 행 VALID_YN N', expect='문자 호출 1건', steps=[TV, BD, B8, DOFF, dl('PLAN_AUTO'), sch("'N'")] + C0 + [('sms', 1, 1)])
add(sp=CUT, kind=3, title='EE 당일 CUTOFF 미완료, 기준 시각 10분 안 → 문자', line='190-197, 217-218', cond="CURRENT_PLAN_DATE_YN <> 'Y'", when=W10, v12='28', force='공통 코드 PLAN_EE/ZZZZ, 당일 EE 일정 N 추가', expect='문자 호출 1건', steps=[TV, BD, BE, DOFF, dl('PLAN_EE'), sch("'N'", EE)] + C0 + [('sms', 1, 1)])
add(sp=CUT, kind=3, title='소형 당일 계획 0건, 기준 시각 10분 안 → 문자', line='206-215, 217-218', cond='HAVING COUNT(F.ATTRIBUTE10) = 0', when=W10, v12='28', force='공통 코드 PLAN_40/ZZZZ 기준 시각 5분 전 추가', expect='문자 호출 1건', steps=[TV, BD, DOFF, dl('PLAN_40')] + C0 + [('sms', 1, 1)])
add(sp=CUT, kind=3, title='서머타임 기간은 기준 시각 60분 앞당겨 문자', line='150-156', cond='서머타임 시작, 종료일 사이 → SEGMENT3 - 60분', when='00:10 ~ 23:04', v12='28', force='기준 시각 현재+55분, 서머타임 시작 = 당일 00시, 종료 = 12월 마지막 날 23시', expect='문자 호출 1건',
    steps=[('var', 'hm', "SELECT TO_CHAR(SYSDATE+55/1440,'HH24:MI') FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24MI') BETWEEN '0010' AND '2304'"), ('var', 's4', "SELECT CALENDAR_MONTH||':'||CASE WHEN TO_CHAR(LAST_DAY(TO_DATE(BASIS_YYYYMMDD,'YYYYMMDD'))-7,'YYYYMMDD')<BASIS_YYYYMMDD THEN 'L' ELSE TO_CHAR(TRUNC((TO_NUMBER(DATE_SHORT2_NAME)-1)/7)+1) END||':'||DAYOFWEEK||':00' FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD='{D}'"),
           ('var', 's5', "SELECT CALENDAR_MONTH||':L:'||DAYOFWEEK||':23' FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD=TO_CHAR(SYSDATE,'YYYY')||'1231' AND LENGTH(CALENDAR_MONTH||':L:'||DAYOFWEEK)=8"), BD, B8, DOFF, dl('PLAN_AUTO', s4='{s4}', s5='{s5}'), sch("'N'")] + C0 + [('sms', 1, 1)])
add(sp=CUT, kind=1, title='기준 시각이 10분 범위 밖이면 문자 없음', line='217-218', cond='CUTOFF_TIME >= 현재 - 10분', when='01:00 이후', v12='28', force='기준 시각 30분 전, 당일 일정 N', expect='문자 호출 0건', steps=[('var', 'hm', "SELECT TO_CHAR(SYSDATE-30/1440,'HH24:MI') FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24')>='01'"), BD, B8, BE, DOFF, dl('PLAN_AUTO'), dl('PLAN_EE'), dl('PLAN_40'), sch("'N'"), sch("'N'", EE)] + C0 + [('sms', 0, 0)])
add(sp=CUT, kind=1, title='CUTOFF 완료(Y), 소형 당일 계획이 있으면 문자 없음', line='170, 195, 215', cond="CURRENT_PLAN_DATE_YN = 'Y', COUNT(F.ATTRIBUTE10) > 0", when=W10, v12='28', force='8X, EE 일정 Y, 소형 당일 SHIP_CONFIRM 1건', expect='문자 호출 0건',
    steps=[TV, BD, B8, BE, B4, DOFF, dl('PLAN_AUTO'), dl('PLAN_EE'), dl('PLAN_40'), sch("'Y'"), sch("'Y'", EE), ('dml', "INSERT INTO SSP_ANL_SHIP_PLAN_40 (DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID,ATTRIBUTE10) VALUES ('40','{D}','SP',1,'ZZITEM','ZZVT-A','ZZVT-T','SHIP_CONFIRM','{D}','-',1,'-','-','-','-','-','ZZZZ')")] + C0 + [('sms', 0, 0)])
add(sp=CUT, kind=1, title='알림 공통 코드가 없거나 VALID_YN N 이면 문자 없음', line='165-171, 193-196, 209-211', cond="LOOKUP_TYPE='DAILY_CUTOFF_DELAY_ALARM_MGNT', VALID_YN='Y'", when=W10, v12='28', force='공통 코드 3행 VALID_YN N, 일정 N', expect='문자 호출 0건', steps=[TV, BD, B8, BE, DOFF, dl('PLAN_AUTO', valid='N'), dl('PLAN_EE', valid='N'), dl('PLAN_40', valid='N'), sch("'N'"), sch("'N'", EE)] + C0 + [('sms', 0, 0)])
add(sp=CUT, kind=4, title='CURRENT_PLAN_DATE_YN 빈 값은 알림에서 빠짐', line='170, 195', cond="NULL != 'Y'", when=W10, force='8X 일정 빈 값, EE 일정 N', expect='문자 호출 1건(EE 만)', steps=[TV, BD, B8, BE, DOFF, dl('PLAN_AUTO'), dl('PLAN_EE'), sch('NULL'), sch("'N'", EE)] + C0 + [('sms', 1, 1)])
add(sp=CUT, kind=2, title='서머타임 시각 문자열 → ORA-01722', line='153, 255-293', cond='WHEN OTHERS', force='PLAN_AUTO/ZZZZ SEGMENT4 를 당일 요일 회차와 시각 XX 로 추가, 당일 일정 N', expect='ERROR 로그 1건, END 없음, 문자 호출 0건, 예외 밖으로 나오지 않음',
    steps=[('var', 's4', "SELECT CALENDAR_MONTH||':'||CASE WHEN TO_CHAR(LAST_DAY(TO_DATE(BASIS_YYYYMMDD,'YYYYMMDD'))-7,'YYYYMMDD')<BASIS_YYYYMMDD THEN 'L' ELSE TO_CHAR(TRUNC((TO_NUMBER(DATE_SHORT2_NAME)-1)/7)+1) END||':'||DAYOFWEEK||':XX' FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD='{D}'"), BD, B8, DOFF, dl('PLAN_AUTO', seg3='00:00', s4='{s4}', s5='{s4}'), sch("'N'"), RUN(CUT)] + ERR(CUT, '%ORA-01722%') + [('sms', 0, 0)])

# ---- SMS_SEND_BATCH
CAT = [('backup', t, 'CATEGORY_ID IN (999901,999902)') for t in ('SCM_ADM_RECIPIENT_LIST', 'SCM_ADM_RECIPIENT_MESSAGE', 'SCM_ADM_RECIPIENT_SMS_ASSIGN', 'SCM_ADM_SMS_MAIL_SEND_LOG')] + [('backup', 'XIF_IFS_SMS_DATA_SN', "TR_PHONE='00000000000'")]
BSP = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='SPEED_CALL_CATEGORY_ID' AND SEGMENT1='999902'")


def lst(cat='999901', valid='Y', ut='SMS'):
    return ('dml', f"INSERT INTO SCM_ADM_RECIPIENT_LIST (USE_TYPE_CODE,CATEGORY_ID,SUB_MODULE_CODE,MODULE_CODE,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('{ut}',{cat},'SSP','SSP','{valid}',SYSDATE,SYSDATE)")


def msg(cat='999901', m="'ZZSSPVT'"):
    return ('dml', f"INSERT INTO SCM_ADM_RECIPIENT_MESSAGE (CATEGORY_ID,USE_TYPE_CODE,LANGUAGE_CODE,MESSAGE_CONTENT,CREATION_DATE,LAST_UPDATE_DATE) VALUES ({cat},'SMS','KO',{m},SYSDATE,SYSDATE)")


def asg(cat='999901'):
    return ('dml', f"INSERT INTO SCM_ADM_RECIPIENT_SMS_ASSIGN (CATEGORY_ID,SMS_GROUP_NAME,SMS_PHONE,CREATION_DATE,LAST_UPDATE_DATE) VALUES ({cat},'ZZSSPVT','00000000000',SYSDATE,SYSDATE)")


def speed(valid):
    return ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,ATTRIBUTE1,ATTRIBUTE2,ATTRIBUTE3,ATTRIBUTE4,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('SPEED_CALL_CATEGORY_ID','999902','-','-','-','-','{valid}','ZZSSPVT','00000000000','SMS',RPAD('Z',40,'Z'),SYSDATE,SYSDATE)")


SQ = "SELECT COUNT(*) FROM XIF_IFS_SMS_DATA_SN WHERE TR_PHONE='00000000000'"
SL = "SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE CATEGORY_ID IN (999901,999902) AND USE_TYPE_CODE='%s'"
R1 = ('run', "BEGIN SCM_ADM_SMS_SEND_BATCH(999901,'[ZZSSPVT]'); END;")
R2 = ('run', "BEGIN SCM_ADM_SMS_SEND_BATCH(999902,'[ZZSSPVT]'); END;")
NOQ = [('eq', '문자 적재', SQ, '0')]
DAYV = ('var', 'dt', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'D') NOT IN ('1','7') AND TO_NUMBER(TO_CHAR(SYSDATE,'HH24')) BETWEEN 9 AND 18")
NGTV = ('var', 'dt', "SELECT 'Y' FROM DUAL WHERE TO_CHAR(SYSDATE,'D') IN ('1','7') OR TO_NUMBER(TO_CHAR(SYSDATE,'HH24')) NOT BETWEEN 9 AND 18")
add(sp=SMS, kind=1, title='분류 VALID_YN N → 발송 대상 0건', line='68-74', cond="a.VALID_YN = 'Y'", force='시험 분류 999901 VALID_YN N, 문구 1건, 가짜 번호 1건 추가', expect='문자 적재 0건, 발송 이력 0건, START, END', steps=CAT + [lst(valid='N'), msg(), asg(), R1] + OK(SMS) + NOQ + [('eq', '발송 이력', SL.replace('%s', 'SMS'), '0')])
add(sp=SMS, kind=1, title='문구 행 없음 → 발송 대상 0건', line='69', cond='INNER JOIN SCM_ADM_RECIPIENT_MESSAGE', force='시험 분류 VALID_YN Y, 가짜 번호 1건, 문구 없음', expect='문자 적재 0건, START, END', steps=CAT + [lst(), asg(), R1] + OK(SMS) + NOQ)
add(sp=SMS, kind=1, title='수신 번호 행 없음 → 발송 대상 0건', line='71', cond='INNER JOIN SCM_ADM_RECIPIENT_SMS_ASSIGN', force='시험 분류 VALID_YN Y, 문구 1건, 번호 없음', expect='문자 적재 0건, START, END', steps=CAT + [lst(), msg(), R1] + OK(SMS) + NOQ)
add(sp=SMS, kind=1, title='평일 09~18시는 Speed Call 을 읽지 않음', line='142', cond='V_WEEKDAY IN (1,7) OR V_LHOUR < 9 OR V_LHOUR > 18', when='평일 09~18시', force='Speed Call 999902 를 읽으면 오류가 나는 행(MODULE_CODE 40자)으로 추가', expect='ERROR 0건, 문자 적재 0건, END', steps=[DAYV] + CAT + [BSP, speed('Y'), R2] + OK(SMS) + NOQ)
add(sp=SMS, kind=2, title='야간, 주말은 Speed Call 을 읽음 → MODULE_CODE 40자 ORA-06502', line='142, 154, 206', cond='V_LHOUR > 18, v_module_code 30자', when='평일 19~08시, 주말', force='Speed Call 999902 행 추가(ATTRIBUTE4 40자)', expect='ERROR 로그 1건, 발송 이력 ERROR 1건, 문자 적재 0건, 예외 밖으로 나오지 않음', steps=[NGTV] + CAT + [BSP, speed('Y'), R2] + ERR(SMS, '%ORA-06502%') + NOQ + [('eq', '발송 이력 ERROR', SL.replace('%s', 'ERROR'), '1')])
add(sp=SMS, kind=1, title='Speed Call VALID_YN N → 야간에도 추가 발송 없음', line='149-152', cond="AMD.VALID_YN = 'Y'", when='평일 19~08시, 주말', force='Speed Call 999902 행 VALID_YN N 으로 추가', expect='ERROR 0건, 문자 적재 0건, END', steps=[NGTV] + CAT + [BSP, speed('N'), R2] + OK(SMS) + NOQ)
add(sp=SMS, kind=2, title='USE_TYPE_CODE 11자 → ORA-12899, 호출한 쪽은 정상으로 봄', line='76, 206-216', cond='WHEN OTHERS, GT_SASS_TBLSMSSENDBATCH.USE_TYPE_CODE 10자', force='시험 분류 USE_TYPE_CODE 11자, 문구 1건, 가짜 번호 1건', expect='ERROR 로그 1건, 발송 이력 ERROR 1건, START 와 END 없음, 문자 적재 0건',
    steps=CAT + [lst(ut='ZZZZZZZZZZZ'), msg(), asg(), R1, ('raised', None), ('log', SMS, 'START', 0, 0), ('log', SMS, 'ERROR', 1, 1, '%ORA-12899%'), ('log', SMS, 'END', 0, 0)] + NOQ + [('eq', '발송 이력 ERROR', SL.replace('%s', 'ERROR'), '1')])
add(sp=SMS, kind=2, title='문자 본문이 TR_MSG 자릿수 초과 → ORA-12899', line='104-107, 206-216', cond='WHEN OTHERS, TR_MSG 80자', force='시험 분류 문구 3000자, 가짜 번호 1건', expect='ERROR 로그 1건, 발송 이력 ERROR 1건, 문자 적재 0건', steps=CAT + [lst(), msg(m="RPAD('Z',3000,'Z')"), asg(), R1] + ERR(SMS, '%ORA-12899%') + NOQ + [('eq', '발송 이력 ERROR', SL.replace('%s', 'ERROR'), '1')])
add(sp=SMS, kind=2, title='분류 번호 빈 값 → ORA-00936, 발송 이력도 저장 안 됨', line='73-76, 206-215', cond='WHEN OTHERS', force='P_CATEGORY_ID NULL 로 호출', expect='ERROR 로그 1건, 발송 이력 저장 SP 도 ERROR 1건, 예외 밖으로 나오지 않음',
    steps=CAT + [('run', "BEGIN SCM_ADM_SMS_SEND_BATCH(NULL,'[ZZSSPVT]'); END;"), ('raised', None), ('log', SMS, 'ERROR', 1, 1, '%ORA-00936%'), ('log', SAVE, 'ERROR', 1, 1, '%ORA-01400%'), ('log', SMS, 'END', 0, 0)] + NOQ)
# ---- SAVE_LOG
BSL = ('backup', 'SCM_ADM_SMS_MAIL_SEND_LOG', 'CATEGORY_ID IN (999901,999902)')
add(sp=SAVE, kind=2, title='SEGMENT2 101자 → ORA-12899, 이력 저장 안 됨', line='131-140', cond='WHEN OTHERS, SEGMENT2 100자', force='SEGMENT2 101자로 호출', expect='ERROR 로그 1건, 이력 0건, END 1건, 예외 밖으로 나오지 않음',
    steps=[BSL, ('run', "BEGIN SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('SMS',999901,'ZZSSPVT',RPAD('Z',101,'Z')); END;"), ('raised', None), ('log', SAVE, 'START', 1, 1), ('log', SAVE, 'ERROR', 1, 1, '%ORA-12899%'), ('log', SAVE, 'END', 1, 1), ('eq', '이력', 'SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE CATEGORY_ID=999901', '0')])
add(sp=SAVE, kind=2, title='CATEGORY_ID 빈 값 → ORA-01400, 이력 저장 안 됨', line='131-140', cond='WHEN OTHERS, CATEGORY_ID NOT NULL', force='P_CATEGORY_ID NULL 로 호출', expect='ERROR 로그 1건, 이력 0건, END 1건',
    steps=[BSL, ('run', "BEGIN SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG('SMS',NULL,'ZZSSPVT'); END;"), ('raised', None), ('log', SAVE, 'ERROR', 1, 1, '%ORA-01400%'), ('log', SAVE, 'END', 1, 1), ('eq', '이력', "SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE SEGMENT1='ZZSSPVT'", '0')])
# ---- MAIL_SEND
BML = ('backup', 'TB_MAIL_LOG', "SUBJECT LIKE '%ZZSSPVT%'")
add(sp=MAIL, kind=1, title='수신자 빈 값 → 발송 없이 FAIL 이력, END', line='55-75', cond='PKG_SEND_MAIL 수신자 NULL → RETURN', force='P_TO_MAIL NULL 로 호출', expect="TB_MAIL_LOG FAIL '수신자 없음' 1건, START, END, ERROR 0건",
    steps=[BML, ('run', "BEGIN SCM_ADM_MAIL_SEND(NULL,'ZZSSPVT',TO_CLOB('ZZ'),'Y'); END;")] + OK(MAIL) + [('eq', 'FAIL 이력', "SELECT COUNT(*) FROM TB_MAIL_LOG WHERE SUBJECT LIKE '%ZZSSPVT%' AND STATUS='FAIL' AND ERROR_MSG='수신자 없음'", '1'), ('eq', 'SUCCESS 이력', "SELECT COUNT(*) FROM TB_MAIL_LOG WHERE SUBJECT LIKE '%ZZSSPVT%' AND STATUS='SUCCESS'", '0')])
add(sp=MAIL, kind=2, title='발송 전 오류 → ERROR 로그만 남고 호출한 쪽은 정상', line='81-98', cond='WHEN OTHERS, RAISE 없음', force='P_TO_MAIL 5000자로 호출(입력값 JSON 4000 초과)', expect='ERROR 로그 1건, END 없음, 발송 이력 0건, 예외 밖으로 나오지 않음',
    steps=[BML, ('run', "BEGIN SCM_ADM_MAIL_SEND(RPAD('Z',5000,'Z'),'ZZSSPVT',TO_CLOB('ZZ'),'Y'); END;"), ('raised', None), ('log', MAIL, 'ERROR', 1, 1), ('log', MAIL, 'END', 0, 0), ('eq', '메일 이력', "SELECT COUNT(*) FROM TB_MAIL_LOG WHERE SUBJECT LIKE '%ZZSSPVT%'", '0')])
add(sp=MAIL, kind=2, title='SMTP 오류 → FAIL 이력, ERROR 로그, 호출한 쪽은 정상', line='64, 81-98', cond='UTL_SMTP 오류', force='-', expect='-', skip='강제 방법 없음', why='SMTP 호출이 필요함. 사내는 발송 시도 금지, 클라우드 개발(OCGSCMD)은 PKG_SEND_MAIL 이 SMTP 를 부르지 않음', steps=[])
# ---- 로그 SP
BL = ('backup', 'SCM_SYS_LOG_BATCH', "PROGRAM_NAME LIKE 'ZZ_SSPVT%'")
LQ = "SELECT LOG_TYPE||'/'||NVL(TO_CHAR(LOG_COUNT),'-')||'/'||NVL(SQL_ERR_CODE,'-')||'/'||CASE WHEN IN_PARA_DATA LIKE '{\"%' THEN 'JSON' ELSE '-' END FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='ZZ_SSPVT_LOG'"
add(sp=SCP, kind=2, title='LOG_COUNT 11자리 → ORA-01438, 입력값을 JSON 으로 다시 저장', line='87-147', cond='WHEN OTHERS', force='P_LOG_COUNT 99999999999 로 호출', expect="LOG_TYPE ERROR, LOG_COUNT 빈 값, IN_PARA_DATA JSON 1건, 예외 없음", steps=[BL, ('run', "BEGIN PR_SCP_SYS_LOG_BATCH('ZZ_SSPVT_LOG','START',99999999999,'M','D',SYSDATE); END;"), ('raised', None), ('eq', '저장 행', LQ, 'ERROR/-/-1438/JSON')])
add(sp=SCP, kind=2, title='P_USER_ID 200자 → ORA-12899, 150자로 잘라 ERROR 행 저장', line='80-82, 140-142', cond='첫 INSERT 는 P_USER_ID 를 자르지 않음', force='P_USER_ID 200자로 호출', expect='LOG_TYPE ERROR 1건, CREATED_BY 150자, 예외 없음', steps=[BL, ('run', "BEGIN PR_SCP_SYS_LOG_BATCH('ZZ_SSPVT_LOG','START',0,'M','D',SYSDATE,RPAD('Z',200,'Z')); END;"), ('raised', None), ('eq', '저장 행', "SELECT LOG_TYPE||'/'||LENGTH(CREATED_BY)||'/'||SQL_ERR_CODE FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='ZZ_SSPVT_LOG'", 'ERROR/150/-12899')])
add(sp=SCM, kind=2, title='LOG_COUNT 11자리 → ORA-01438, LOG_TYPE 소문자 error 로 저장', line='84-143', cond='when others', force='P_LOG_COUNT 99999999999 로 호출', expect="LOG_TYPE error(소문자), LOG_COUNT 빈 값, IN_PARA_DATA JSON 1건, 예외 없음", steps=[BL, ('run', "BEGIN PR_SCM_SYS_LOG_BATCH('ZZ_SSPVT_LOG','START',99999999999,'M','D',SYSDATE); END;"), ('raised', None), ('eq', '저장 행', LQ, 'error/-/-1438/JSON')])
add(sp=SCM, kind=2, title='한글 2000자 입력값', line='45, 85-102', cond='v_in_para_data varchar2(4000)', defect='45행 v_in_para_data varchar2(4000)이 BYTE 길이라 한글 2000자(6000 byte)에서 ORA-06502, 예외 처리 89-102행 json_object returning varchar2(4000)도 초과해 ORA-40478 이 호출한 쪽으로 나감. 로그 0건', force='P_IN_PARA_DATA 한글 2000자로 호출', expect='행 1건 저장, 예외 없음', steps=[BL, ('run', "BEGIN PR_SCM_SYS_LOG_BATCH('ZZ_SSPVT_LOG','START',0,'M','D',SYSDATE,RPAD('가',4000,'가')); END;"), ('raised', None), ('eq', '저장 행', "SELECT COUNT(*) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='ZZ_SSPVT_LOG'", '1')])
add(sp=SCP, kind=2, title='한글 2000자 입력값', line='50, 88-105', cond='V_IN_PARA_DATA VARCHAR2(4000)', defect='50행 V_IN_PARA_DATA VARCHAR2(4000)이 BYTE 길이라 한글 2000자(6000 byte)에서 ORA-06502, 예외 처리 92-105행 JSON_OBJECT RETURNING VARCHAR2(4000)도 초과해 ORA-40478 이 호출한 쪽으로 나감. 로그 0건', force='P_IN_PARA_DATA 한글 2000자로 호출', expect='행 1건 저장, 예외 없음', steps=[BL, ('run', "BEGIN PR_SCP_SYS_LOG_BATCH('ZZ_SSPVT_LOG','START',0,'M','D',SYSDATE,'ZZSSPVT',RPAD('가',4000,'가')); END;"), ('raised', None), ('eq', '저장 행', "SELECT COUNT(*) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='ZZ_SSPVT_LOG'", '1')])
add(sp=SCM, kind=2, title='PROGRAM_NAME 빈 값', line='66, 84', cond='PROGRAM_NAME NOT NULL', force='-', expect='-', skip='발생 불가', why='SCM_SYS_LOG_BATCH.PROGRAM_NAME 이 빈 값을 허용함', steps=[])
add(sp=LER, kind=2, title='PROGRAM_NAME 151자 → ORA-12899 가 호출한 쪽으로 나감', line='21-46', cond='예외 처리 없음', force='P_PROGRAM_NAME 151자로 호출', expect='ORA-12899 예외, 로그 0건', steps=[BL, ('run', "BEGIN PR_SSP_LOG_ERROR(RPAD('ZZ_SSPVT_LOG',151,'Z'),'M'); END;"), ('raised', '%ORA-12899%'), ('eq', '저장 행', "SELECT COUNT(*) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME LIKE 'ZZ_SSPVT%'", '0')])
