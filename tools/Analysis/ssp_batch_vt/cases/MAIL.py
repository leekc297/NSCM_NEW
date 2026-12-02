# -*- coding: utf-8 -*-
"""메일 6종. 시험 법인 ZZZZ, 시험 사이트 ZZVT-A, ZZVT-T, 시험 사용자 ZZSSPVT. 사내는 SMTP 호출 전에 끝나는 케이스만 실행.
클라우드 전용 케이스는 DB 이름 OCGSCMD 에서만 진행(PKG_SEND_MAIL 이 SMTP 를 부르지 않음), 수신자는 주소가 되지 않는 '@lgensol.com'"""
BN, M40, RD, NR, PO, BOD = 'PR_SSP_MAIL_SEND_BATCH_N', 'PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40', 'PR_SSP_MAIL_SEND_SHIP_REQ_DELETE', 'PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH', 'PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO', 'PR_SSP_MAIL_SEND_BOD_REGISTRATION'
WHO = "'ZZSSPVT',SYSDATE,'ZZSSPVT',SYSDATE"
NOSM = '알림 메일 SMTP 호출까지 감. 사내는 발송 시도 금지라 클라우드 개발에서만 실행'
CLOUD = ('var', 'dev', "SELECT 'Y' FROM DUAL WHERE SYS_CONTEXT('USERENV','DB_NAME') LIKE 'OCGSCMD%'")
BFAKE = "'@lgensol.com'"


def bsl(sp):
    return ('backup', 'SCM_ADM_SMS_MAIL_SEND_LOG', f"SEGMENT1='{sp}' AND CREATION_DATE>=TRUNC(SYSDATE)")


def slq(sp, t):
    return f"SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE SEGMENT1='{sp}' AND USE_TYPE_CODE='{t}' AND CREATION_DATE>=TRUNC(SYSDATE)"


BML = ('backup', 'TB_MAIL_LOG', "TO_MAIL LIKE '@lgensol.com%'")
ML = "SELECT COUNT(*) FROM TB_MAIL_LOG WHERE TO_MAIL LIKE '@lgensol.com%' AND STATUS='SUCCESS'"


def OK(sp):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', 0, 0), ('log', sp, 'END', 1, 1)]


def same(sp):
    return ('snap', '메일 이력', slq(sp, 'MAIL')), ('same', '메일 이력', slq(sp, 'MAIL'))


BU = ('backup', 'SCM_ADM_USER_M', "USER_ID='ZZSSPVT'")
USER = ('dml', f"INSERT INTO SCM_ADM_USER_M (USER_ID,USER_NM,LANG_CD,ACNT_LOK_YN,TMZ_CD,USE_YN,PERM_KEP_CNC_YN,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZSSPVT','ZZSSPVT','KO','N','AS054','Y','N',{WHO})")
CASES = []
_n = 0


def add(**k):
    global _n
    _n += 1
    CASES.append(dict(id=f'MAIL-{_n:02d}', **k))


def site(sid, div='81', typ='PLANT', og='P', frozen='3', desc=None, osp='N'):
    return ('dml', f"INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,PLANT_ID,OPERATION_GROUP,SITE_DESCRIPTION,SITE_TYPE,VMI_YN,VALID_YN,OSP_YN,SHIP_FROZEN,COMPANY_ID,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('{div}','{sid}','ZZP1','{og}',{desc or chr(39) + sid + chr(39)},'{typ}','N','Y','{osp}',{frozen},'ZZZZ',{WHO})")


def bs(div):
    return ('backup', 'SCM_MST_SITE', f"DIVISION_ID='{div}' AND SCM_SITE_ID LIKE 'ZZVT%'")


# ---- BATCH_N
BSC = ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE', "COMPANY_ID='ZZZZ'")
BRQ = ('backup', 'DM_PLN_SHIPMENT_REQ', "DIVISION_ID IN ('81','40') AND PROJECT_CODE='ZZVTP'")


def sch(day='{D}', yn='Y'):
    return ('dml', f"INSERT INTO SSP_MST_SHIP_PLAN_SCHEDULE (COMPANY_ID,PLAN_START_YYYYMMDD,ERP_STOCK_CUTOFF_YN,OWMS_STOCK_CUTOFF_YN,CURRENT_PLAN_DATE_YN) VALUES ('ZZZZ','{day}','Y','Y','{yn}')")


def req(day='{D+5}', frm='ZZVT-A', to='ZZVT-T', div='81', bod="'-'", qty='1000', who='ZZSSPVT'):
    return ('dml', f"INSERT INTO DM_PLN_SHIPMENT_REQ (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,FCST_TYPE,INCOTERMS,TRANSPORT_MODE,BOD_ID,MEASURE,PLANT_SITE_ID,SITE_TYPE,YYYYMMDD,QTY,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('{div}','ZZVTP','{to}','ZZITEM','ZZ','FOB','SEA',{bod},'SHIP_REQ','{frm}','SALES','{day}',{qty},'{who}',SYSDATE,'{who}',SYSDATE)")


RBN = ('run', f"DECLARE V VARCHAR2(4000); BEGIN {BN}('ZZZZ',V); ZZ_SSPVT.G_OUT:=V; END;")
BNB = [BSC, bs('81'), BRQ, bsl(BN)]
LONG = "RPAD('ZZVT',150,'Z')"
TGT = "SELECT COUNT(*) FROM DM_PLN_SHIPMENT_REQ R JOIN SCM_MST_SITE S ON S.DIVISION_ID=R.DIVISION_ID AND S.SCM_SITE_ID=R.PLANT_SITE_ID AND S.COMPANY_ID='ZZZZ' AND S.SHIP_FROZEN>0 AND S.OPERATION_GROUP<>'E' WHERE R.PROJECT_CODE='ZZVTP' AND R.QTY>0 AND R.YYYYMMDD BETWEEN '{D+3}' AND '{D+7}'"
add(sp=BN, kind=1, mode='TXN', title='CUTOFF 완료 일정이 없는 법인은 메일 없음', line='98-105', cond="ERP, OWMS, CURRENT_PLAN_DATE_YN = 'Y' 최대 일자", force='시험 법인 당일 일정 CURRENT_PLAN_DATE_YN N, 사이트, 음수 요청 추가', expect='START, END, 메일 이력 0건, OUT 빈 값',
    steps=BNB + [sch(yn='N'), site('ZZVT-A'), site('ZZVT-T', typ='SALES'), req(who='ZZNOUSER'), RBN] + OK(BN) + [('outlike', None), ('eq', '메일 이력', slq(BN, 'MAIL'), '0')])
add(sp=BN, kind=1, mode='TXN', title='음수 재고 대상은 있고 수신자 0명 → 발송 없음', line='666-693, 847', cond='MAX(RN) NULL 이면 WHILE 을 타지 않음', force='시험 법인 일정 Y, 요청자가 사용자 표에 없는 요청 1000 추가', expect='대상 요청 1건, START, END, 메일 이력 0건, OUT 빈 값',
    steps=BNB + [sch(), site('ZZVT-A'), site('ZZVT-T', typ='SALES'), req(who='ZZNOUSER'), RBN] + OK(BN) + [('outlike', None), ('eq', '대상 요청', TGT, '1'), ('eq', '메일 이력', slq(BN, 'MAIL'), '0')])
add(sp=BN, kind=3, mode='TXN', title='음수 재고 대상과 수신자 산출, 사이트명 150자로 발송 직전 멈춤', line='666-693, 861-885, 1053-1077', cond='BALANCE QTY < 0, SHIP_PLAN QTY > 0', force='시험 법인 일정 Y, 시험 사용자 요청 1000, 사이트명 150자', expect='수신자 ZZSSPVT 대상 1건 이상, ERROR 로그 1건, ERROR 이력 1건, OUT ORA-12899, END 없음, 메일 이력 0건',
    steps=BNB + [BU, USER, sch(), site('ZZVT-A', desc=LONG), site('ZZVT-T', typ='SALES'), req(), RBN, ('raised', None), ('log', BN, 'START', 1, 1), ('log', BN, 'ERROR', 1, 1, '%ORA-12899%'), ('log', BN, 'END', 0, 0), ('outlike', '%ORA-12899%'),
                 ('ge', '음수 BALANCE 수신 대상', "SELECT COUNT(*) FROM GT_SSP0021_R02 WHERE MAIL_RECEIVER='ZZSSPVT' AND MEASURE='BALANCE' AND QTY<0", 1), ('eq', '메일 이력', slq(BN, 'MAIL'), '0'), ('eq', 'ERROR 이력', slq(BN, 'ERROR'), '1')])
add(sp=BN, kind=3, title='음수 재고 → 메일 1건(클라우드 개발)', line='666-693, 928-1033', cond='BALANCE QTY < 0', force='공통 코드 WARNING_MAIL_SEND 수신자 @lgensol.com 1행, 음수 요청 1건', expect='메일 이력 1건, TB_MAIL_LOG SUCCESS 1건(SMTP 호출 없음)', sends='OCGSCMD 는 SMTP 를 부르지 않음. 주소 @lgensol.com@lgensol.com', inhouse='N', why=NOSM,
    steps=[CLOUD] + BNB + [BML, ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='WARNING_MAIL_SEND' AND SEGMENT1='ZZSSPVT'"), sch(), site('ZZVT-A'), site('ZZVT-T', typ='SALES'), req(who='ZZNOUSER'),
           ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('WARNING_MAIL_SEND','ZZSSPVT',{BFAKE},'ZZVT-A','-','-','Y',SYSDATE,SYSDATE)"), ('snap', 'SUCCESS', ML), RBN] + OK(BN) + [('eq', '메일 이력', slq(BN, 'MAIL'), '1'), ('changed', 'SUCCESS', ML)])
add(sp=BN, kind=2, mode='TXN', title='요청 공장 사이트 40자 → ORA-12899, OUT 메시지로 전달', line='232, 1053-1077', cond='WHEN OTHERS, GT_SSP0021_ROW.FROM_SITE 30자', force='시험 사이트 ID 40자와 요청 1건 추가', expect='ERROR 로그 1건, ERROR 이력 1건, OUT ORA-12899, END 없음',
    steps=BNB + [sch(), site('ZZVT' + 'Z' * 36), site('ZZVT-T', typ='SALES'), req(frm='ZZVT' + 'Z' * 36, who='ZZNOUSER'), RBN, ('raised', None), ('log', BN, 'ERROR', 1, 1, '%ORA-12899%'), ('log', BN, 'END', 0, 0), ('outlike', '%ORA-12899%'), ('eq', 'ERROR 이력', slq(BN, 'ERROR'), '1')])
add(sp=BN, kind=2, mode='TXN', title='일정 PLAN_START 날짜 아님 → 예외가 호출한 쪽으로 나감', line='108', cond='TO_DATE, 예외 처리 구간 밖', force='시험 법인 일정 PLAN_START 99999999 Y 추가', expect='ORA-018 예외, START 로그 0건', steps=BNB + [sch(day='99999999'), RBN, ('raised', '%ORA-018%'), ('log', BN, 'START', 0, 0)])
add(sp=BN, kind=2, mode='TXN', title='법인 코드 11자 → ORA-06502 가 호출한 쪽으로 나감', line='93', cond='V_P_COMPANY_ID 10자, 예외 처리 구간 밖', force='P_COMPANY_ID1 ZZZZZZZZZZZ 로 호출', expect='ORA-06502 예외, START 로그 0건', steps=[bsl(BN), ('run', f"DECLARE V VARCHAR2(4000); BEGIN {BN}('ZZZZZZZZZZZ',V); ZZ_SSPVT.G_OUT:=V; END;"), ('raised', '%ORA-06502%'), ('log', BN, 'START', 0, 0)])
add(sp=BN, kind=4, mode='TXN', title='SHIP_FROZEN 0, 전극 사이트, 기간 밖 요청은 대상에서 빠짐', line='430, 637-640, 664-665', cond="SHIP_FROZEN > 0, OPERATION_GROUP <> 'E', CONFIRM_DAY+1 ~ +5", force='SHIP_FROZEN 0 사이트, 전극 사이트, 기간 밖(D+20) 요청 3건과 정상 1건(사이트명 150자) 추가', expect='수신 대상 사이트 ZZVT-A 만',
    steps=BNB + [BU, USER, sch(), site('ZZVT-A', desc=LONG), site('ZZVT-F', frozen='0'), site('ZZVT-E', og='E'), site('ZZVT-L'), site('ZZVT-T', typ='SALES'), req(), req(frm='ZZVT-F'), req(frm='ZZVT-E'), req(frm='ZZVT-L', day='{D+20}'), RBN, ('outlike', '%ORA-12899%'), ('eq', '대상 사이트', "SELECT LISTAGG(DISTINCT FROM_SITE,',') WITHIN GROUP(ORDER BY FROM_SITE) FROM GT_SSP0021_R02", 'ZZVT-A')])
add(sp=BN, kind=4, mode='TXN', title='SCM_MST_SHEET_MEASURE 행이 없으면 대상 0건', line='463-465, 484', cond="PROGRAM_ID SSP0021, SHEET 'Shipment Plan'", force='SSP0021 Shipment Plan 의 PROGRAM_ID 를 ZZVT 로 변경, 음수 요청 1건', expect='START, END, 메일 이력 0건',
    steps=BNB + [('backup', 'SCM_MST_SHEET_MEASURE', "PROGRAM_ID IN ('SSP0021','ZZVT') AND SHEET_NAME='Shipment Plan'"), ('dml', "UPDATE SCM_MST_SHEET_MEASURE SET PROGRAM_ID='ZZVT' WHERE PROGRAM_ID='SSP0021' AND SHEET_NAME='Shipment Plan'"), sch(), site('ZZVT-A', desc=LONG), site('ZZVT-T', typ='SALES'), req(who='ZZNOUSER'), RBN] + OK(BN) + [('outlike', None), ('eq', '메일 이력', slq(BN, 'MAIL'), '0')])
add(sp=BN, kind=3, title='수신자 ID 빈 값 → 주소 @lgensol.com', line='933', cond="V_MAIL_RECEIVER || '@lgensol.com'", force='-', expect='-', skip='발생 불가', why='수신자 4개 경로(공통 코드 SEGMENT2 NOT NULL, UNPIVOT, REQUESTOR IS NOT NULL)에서 빈 값이 나오지 않음', steps=[])
# ---- MINUS_BALANCE_40
RM = ('run', f"DECLARE V VARCHAR2(4000); BEGIN {M40}('ZZZZ',V); ZZ_SSPVT.G_OUT:=V; END;")
BSL40 = bsl(M40)
B4 = ('backup', 'SSP_ANL_SHIP_PLAN_40', "DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE LIKE 'ZZVT%'")


def p40(meas, day, qty):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_PLAN_40 (DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,BIZ_TYPE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID) VALUES ('40','{{D}}','SP',1,'ZZITEM','ZZVT-A','-','{meas}','{day}','-',{qty},'-','-','A','-','-','-')")


M4 = [bs('40'), ('backup', 'DM_PLN_SHIPMENT_REQ', "DIVISION_ID='40'"), B4, BSL40]
BIG = ('dml', "UPDATE DM_PLN_SHIPMENT_REQ SET QTY=0 WHERE DIVISION_ID='40' AND QTY>=1000000000", 0)   # 수량 합이 10자리를 넘는 요청이 있으면 전 법인이 ORA-01438 로 멈춰 격리
S40 = [BIG, site('ZZVT-T', div='40', typ='SALES'), p40('WH_IN', '{D+1}', '1'), p40('WH_STOCK', '{D+22}', '-500')]
add(sp=M40, kind=1, mode='TXN', title='당일 발송 이력이 있으면 바로 끝남(START 로그도 없음)', line='154-164', cond="SEGMENT1=SP, SEGMENT2='40', SEGMENT3=법인, 당일 → RETURN", v12='31', force='시험 법인 당일 메일 이력 1건 추가', expect='START 로그 0건, 이력 1건 그대로', steps=[BSL40, ('dml', f"INSERT INTO SCM_ADM_SMS_MAIL_SEND_LOG (DISPATCH_SERIAL_NO,USE_TYPE_CODE,CATEGORY_ID,SEGMENT1,SEGMENT2,SEGMENT3,SEND_DATE,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) SELECT -999901,'MAIL',0,'{M40}','40','ZZZZ',SYSDATE,{WHO} FROM DUAL"), RM, ('raised', None), ('outlike', None), ('log', M40, 'START', 0, 0), ('eq', '이력', f"SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE SEGMENT1='{M40}' AND SEGMENT3='ZZZZ' AND CREATION_DATE>=TRUNC(SYSDATE)", '1')])
add(sp=M40, kind=1, mode='TXN', title='W/H BOH 음수 대상은 있고 수신자 0명 → 발송 없음', line='1456-1485, 1730', cond='MAX(RN) NULL 이면 WHILE 을 타지 않음', force='시험 사이트 당일 WH_STOCK D+22 -500, 요청자가 사용자 표에 없는 D+22 요청 추가', expect='START, END, 메일 이력 0건, OUT 빈 값',
    steps=M4 + [site('ZZVT-A', div='40', og='A')] + S40 + [req(div='40', day='{D+22}', who='ZZNOUSER'), RM] + OK(M40) + [('outlike', None), ('eq', 'WH_STOCK 음수', "SELECT COUNT(*) FROM SSP_ANL_SHIP_PLAN_40 WHERE DIVISION_ID='40' AND PLAN_START_YYYYMMDD='{D}' AND FROM_SITE='ZZVT-A' AND MEASURE='WH_STOCK' AND QTY<0", '1'), ('eq', '메일 이력', slq(M40, 'MAIL'), '0')])
add(sp=M40, kind=3, mode='TXN', title='W/H BOH 음수 대상과 수신자 산출, 사이트명 150자로 발송 직전 멈춤', line='1425, 1456-1485, 1827-1875, 2163-2224', cond='D+21 ~ D+25 SHIP_REQ > 0, WH_BOH_PLAN < 0', force='시험 사용자 요청, WH_STOCK -500, 사이트명 150자', expect='수신자 ZZSSPVT 대상 1건 이상, ERROR 로그 1건, ERROR 이력 1건, OUT ORA-12899, END 1건, 메일 이력 0건',
    steps=M4 + [BU, USER, site('ZZVT-A', div='40', og='A', desc=LONG)] + S40 + [req(div='40', day='{D+22}'), RM, ('raised', None), ('log', M40, 'START', 1, 1), ('log', M40, 'ERROR', 1, 1, '%ORA-12899%'), ('log', M40, 'END', 1, 1), ('outlike', '%ORA-12899%'),
                ('ge', '수신 대상', "SELECT COUNT(*) FROM GT_SSP0026_R02 WHERE MAIL_RECEIVER='ZZSSPVT' AND MEASURE='WH_BOH_PLAN' AND QTY<0", 1), ('eq', '메일 이력', slq(M40, 'MAIL'), '0'), ('eq', 'ERROR 이력', slq(M40, 'ERROR'), '1')])
add(sp=M40, kind=3, title='W/H BOH 음수 → 메일 1건(클라우드 개발)', line='1456-1485, 2131-2153', cond='WH_BOH_PLAN < 0', v12='31', force='공통 코드 WARNING_MAIL_SEND_40 수신자 @lgensol.com 1행, 음수 대상 1건', expect='메일 이력 1건, TB_MAIL_LOG SUCCESS 1건', sends='OCGSCMD 는 SMTP 를 부르지 않음. 주소 @lgensol.com@lgensol.com', inhouse='N', why=NOSM,
    steps=[CLOUD] + M4 + [BML, ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='WARNING_MAIL_SEND_40' AND SEGMENT2='@lgensol.com'"), site('ZZVT-A', div='40', og='A')] + S40 + [req(div='40', day='{D+22}', who='ZZNOUSER'),
           ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('WARNING_MAIL_SEND_40','SSP',{BFAKE},'ZZVT-A','ALL','ALL','Y',SYSDATE,SYSDATE)"), ('snap', 'SUCCESS', ML), RM] + OK(M40) + [('eq', '메일 이력', slq(M40, 'MAIL'), '1'), ('changed', 'SUCCESS', ML)])
add(sp=M40, kind=2, mode='TXN', title='요청 BOD_ID 40자 → ORA-12899, OUT 메시지로 전달', line='467, 2163-2224', cond='WHEN OTHERS, GT_SSP0026_ROW.BOD_ID 30자', force='소형 요청 1건을 BOD_ID 40자로 추가', expect='ERROR 로그 1건, ERROR 이력 1건, OUT ORA-12899, END 1건', steps=M4 + [BIG, site('ZZVT-A', div='40', og='A'), site('ZZVT-T', div='40', typ='SALES'), req(div='40', day='{D+22}', bod="RPAD('Z',40,'Z')", who='ZZNOUSER'), RM, ('raised', None), ('log', M40, 'ERROR', 1, 1, '%ORA-12899%'), ('log', M40, 'END', 1, 1), ('outlike', '%ORA-12899%'), ('eq', 'ERROR 이력', slq(M40, 'ERROR'), '1')])
add(sp=M40, kind=4, mode='TXN', title='확정 SP 버전이 없으면 기간이 빈 값이라 대상 0건', line='198-217, 220-230', cond="PLAN_TYPE='SP', CONFIRM_FLAG='Y' / NO_DATA_FOUND", force='소형 SP 계획 CONFIRM_FLAG N, 주간 FN PLAN_TYPE ZZ, 일정 확정 N', expect='START, END, 메일 이력 0건',
    steps=M4 + [('backup', 'SCM_MST_PLAN_DETAIL', "DIVISION_ID='40' AND PLAN_TYPE IN ('SP','FN','ZZ')"), ('backup', 'SSP_MST_SHIP_PLAN_SCHEDULE', "CONFIRM_CREATE_YN IN ('Y','Z')"), ('dml', "UPDATE SCM_MST_PLAN_DETAIL SET CONFIRM_FLAG='N' WHERE DIVISION_ID='40' AND PLAN_TYPE='SP'", 0), ('dml', "UPDATE SCM_MST_PLAN_DETAIL SET PLAN_TYPE='ZZ' WHERE DIVISION_ID='40' AND PLAN_TYPE='FN'", 0), ('dml', "UPDATE SSP_MST_SHIP_PLAN_SCHEDULE SET CONFIRM_CREATE_YN='Z' WHERE CONFIRM_CREATE_YN='Y'", 0), site('ZZVT-A', div='40', og='A', desc=LONG)] + S40 + [req(div='40', day='{D+22}', who='ZZNOUSER'), RM] + OK(M40) + [('outlike', None), ('eq', '메일 이력', slq(M40, 'MAIL'), '0')])
add(sp=M40, kind=4, mode='TXN', title='다른 법인 사이트, 당일 계획 없음, 기간 밖 요청은 대상에서 빠짐', line='249-251, 1425, 1456-1465', cond='FROM_SITE 법인 = 인자, PLAN_START 전일~당일 QTY>0, D+21 ~ D+25', force='기간 밖(D+30) 요청만 있는 시험 사이트, 시험 사용자', expect='START, END, 메일 이력 0건', steps=M4 + [BU, USER, site('ZZVT-A', div='40', og='A', desc=LONG)] + S40 + [req(div='40', day='{D+30}'), RM] + OK(M40) + [('outlike', None), ('eq', '메일 이력', slq(M40, 'MAIL'), '0')])
add(sp=M40, kind=4, mode='TXN', title='SSP0026 Cell Biz 항목 10종 미만이면 대상 0건', line='1339-1349', cond='HAVING COUNT(*) >= 10', force='SSP0026 Cell Biz CUST_MOVE, SITE_MOVE 의 PROGRAM_ID 를 ZZVT 로 변경', expect='START, END, 메일 이력 0건',
    steps=M4 + [BU, ('backup', 'SCM_MST_SHEET_MEASURE', "PROGRAM_ID IN ('SSP0026','ZZVT') AND SHEET_NAME='Cell Biz'"), USER, ('dml', "UPDATE SCM_MST_SHEET_MEASURE SET PROGRAM_ID='ZZVT' WHERE PROGRAM_ID='SSP0026' AND SHEET_NAME='Cell Biz' AND COLUMN_NAME IN ('CUST_MOVE','SITE_MOVE')", 2), site('ZZVT-A', div='40', og='A', desc=LONG)] + S40 + [req(div='40', day='{D+22}'), RM] + OK(M40) + [('outlike', None), ('eq', '메일 이력', slq(M40, 'MAIL'), '0')])
# ---- SHIP_REQ_DELETE
RRD = ('run', f"DECLARE V VARCHAR2(4000); BEGIN {RD}('ZZZZ',V); ZZ_SSPVT.G_OUT:=V; END;")
BPC = ('backup', 'SSP_ANL_SHIP_PLAN_C', "DIVISION_ID='81' AND COMPANY_ID='ZZZZ' AND PLAN_START_YYYYMMDD='{D}'")


def pc(flag, to='ZZVT-T', rq=BFAKE):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_PLAN_C (DIVISION_ID,COMPANY_ID,PLAN_START_YYYYMMDD,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID,CONFIRM_FLAG,REQUESTOR) VALUES ('81','ZZZZ','{{D}}','ZZITEM','ZZVT-A','{to}','SHIP_REQ','{{D+1}}','-',10,'FOB','SEA','ZZVTP','ZZ','-',{flag},{rq})")


RDB = [bs('81'), BPC, bsl(RD)]
RDS = [site('ZZVT-A'), site('ZZVT-T', typ='SALES')]
VQ = "SELECT COUNT(*) FROM SSP_MAIL_SHIP_REQ_DELETE_V WHERE COMPANY_ID='ZZZZ'"
add(sp=RD, kind=1, title='삭제(CONFIRM_FLAG D) 요청이 없으면 메일 없음', line='73-77, 175', cond="MEASURE='SHIP_REQ', CONFIRM_FLAG='D'", force='시험 법인 당일 SHIP_REQ 1건을 CONFIRM_FLAG Y 로 추가', expect='대상 0건, START, END, 메일 이력 변화 없음, OUT 빈 값', steps=RDB + RDS + [pc("'Y'"), ('snap', '메일 이력', slq(RD, 'MAIL')), RRD] + OK(RD) + [('outlike', None), ('eq', '대상', VQ, '0'), ('same', '메일 이력', slq(RD, 'MAIL'))])
add(sp=RD, kind=3, title='삭제 요청이 있으면 대상 조회에 나옴(다른 법인으로 호출해 발송 없음)', line='73-77, 112-128', cond="CONFIRM_FLAG='D'", force='시험 법인 당일 SHIP_REQ CONFIRM_FLAG D 1건 추가, 법인 ZZZY 로 호출', expect='대상 1건(수신자 @lgensol.com), START, END, 메일 이력 변화 없음',
    steps=RDB + RDS + [pc("'D'"), ('snap', '메일 이력', slq(RD, 'MAIL')), ('run', f"DECLARE V VARCHAR2(4000); BEGIN {RD}('ZZZY',V); ZZ_SSPVT.G_OUT:=V; END;")] + OK(RD) + [('eq', '대상 수신자', "SELECT LISTAGG(DISTINCT MAIL_RECEIVER,',') WITHIN GROUP(ORDER BY MAIL_RECEIVER) FROM SSP_MAIL_SHIP_REQ_DELETE_V WHERE COMPANY_ID='ZZZZ'", '@lgensol.com'), ('same', '메일 이력', slq(RD, 'MAIL'))])
add(sp=RD, kind=3, title='삭제 요청 → 요청자에게 메일 1건(클라우드 개발)', line='73-77, 160-170', cond="CONFIRM_FLAG='D'", force='시험 법인 당일 SHIP_REQ CONFIRM_FLAG D 1건(요청자 @lgensol.com)', expect='메일 이력 1건 증가, TB_MAIL_LOG SUCCESS 1건', sends='OCGSCMD 는 SMTP 를 부르지 않음. 주소 @lgensol.com@lgensol.com', inhouse='N', why=NOSM, steps=[CLOUD] + RDB + [BML] + RDS + [pc("'D'"), ('snap', '메일 이력', slq(RD, 'MAIL')), ('snap', 'SUCCESS', ML), RRD] + OK(RD) + [('outlike', None), ('changed', '메일 이력', slq(RD, 'MAIL')), ('changed', 'SUCCESS', ML)])
add(sp=RD, kind=4, title='SCP 수신자는 VALID_YN N 이어도 대상(법인간 거래)', line='SSP_MAIL_SHIP_REQ_DELETE_V SCP 분기', cond="SEGMENT1='SCP', VALID_YN 조건 없음", force='TO 가 PLANT 인 삭제 요청 1건, SCP 수신자 1행 VALID_YN N 추가, 법인 ZZZY 로 호출', expect='대상 조회에 수신자 ZZVTSCP 1명 이상', steps=RDB + [('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='SHIP_REQ_DEL_MAIL_SEND' AND SEGMENT2='ZZVTSCP'"), site('ZZVT-A'), site('ZZVT-P'), pc("'D'", to='ZZVT-P'), ('dml', "INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('SHIP_REQ_DEL_MAIL_SEND','SCP','ZZVTSCP','ZZVT-A','-','-','N',SYSDATE,SYSDATE)"), ('run', f"DECLARE V VARCHAR2(4000); BEGIN {RD}('ZZZY',V); ZZ_SSPVT.G_OUT:=V; END;"), ('eq', 'SCP 수신자', "SELECT COUNT(DISTINCT MAIL_RECEIVER) FROM SSP_MAIL_SHIP_REQ_DELETE_V WHERE COMPANY_ID='ZZZZ' AND MAIL_RECEIVER='ZZVTSCP'", '1')])
add(sp=RD, kind=2, title='발송 오류 → ERROR 로그, 이력은 MAIL 로 남고 OUT 메시지로 전달', line='182-217', cond='WHEN OTHERS', force='-', expect='-', skip='강제 방법 없음', why='조회와 본문 조립에서 자릿수를 넘길 열이 없고(품명 50자, 사이트명 1000자) SMTP 오류만 남음. 사내는 발송 시도 금지, OCGSCMD 는 SMTP 를 부르지 않음', steps=[])
# ---- NORECEIVE
BP = ('backup', 'SCM_MST_SITE', "DIVISION_ID='40' AND OPERATION_GROUP='P'")
POFF = ('dml', "UPDATE SCM_MST_SITE SET VALID_YN='N' WHERE DIVISION_ID='40' AND OPERATION_GROUP='P' AND VALID_YN='Y'", 0)
BNR = [BP, ('backup', 'SCM_MST_SITE_ITEM', "DIVISION_ID='40' AND PROJECT_CODE='ZZVTP'"), ('backup', 'SSP_MST_MODEL_USER', "DIVISION_ID='40' AND FROM_SITE='ZZVT-A'"), BU, ('backup', 'SCM_DNM_SCS_STOCK', "PACKER_CODE='ZZVT-A'"), bsl(NR)]
BNR2 = [x if x[1] != 'SCM_ADM_USER_M' else ('backup', 'SCM_ADM_USER_M', "USER_ID IN ('ZZSSPVT','@lgensol.com')") for x in BNR]
RNR = ('run', f'BEGIN {NR}; END;')


def nrt(desc, user="'ZZSSPVT'"):
    return [site('ZZVT-A', div='40', desc=desc), ('dml', f"INSERT INTO SCM_MST_SITE_ITEM (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,VALID_YN,BPMS_EXIST,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('40','ZZVTP','ZZVT-A','ZZITEM','Y','N',{WHO})"),
            ('dml', f"INSERT INTO SSP_MST_MODEL_USER (DIVISION_ID,FROM_SITE,ITEM_ID,USER_ID,VALID_YN) VALUES ('40','ZZVT-A','ZZITEM',{user},'Y')")]


D60 = "RPAD('ZZVT',60,'Z')"
STK = ('dml', "INSERT INTO SCM_DNM_SCS_STOCK (DIVISION_ID,CUTOFF_DATE,ITEM_ID,PACKER_CODE,CELL_PACK,STOCK_QTY) VALUES ('40','{D-1}','ZZITEM','ZZVT-A','P',5)")
add(sp=NR, kind=1, title='소형 Pack 사이트가 다 무효면 대상 0건', line='111-113, 203', cond="SITE_TYPE='PLANT', VALID_YN='Y', OPERATION_GROUP='P'", force='소형 Pack 사이트 전부 VALID_YN N', expect='START, END, 메일 이력 0건', steps=BNR + [POFF, RNR] + OK(NR) + [('eq', '메일 이력', slq(NR, 'MAIL'), '0')])
add(sp=NR, kind=1, title='전일 재고가 있으면 메일 없음', line='126-135', cond='XXX.QTY <= 0 아님', force='시험 Packer 전일 SCS 재고 5, 다른 Pack 사이트 VALID_YN N', expect='START, END, ERROR 0건, 메일 이력 0건', steps=BNR + [POFF, USER] + nrt(D60) + [STK, RNR] + OK(NR) + [('eq', '메일 이력', slq(NR, 'MAIL'), '0')])
add(sp=NR, kind=1, title='담당자 이름이 없으면 메일 없음', line='136', cond='XXX.PIC IS NOT NULL', force='시험 Packer 담당자를 사용자 표에 없는 ID 로 등록, 재고 없음', expect='START, END, ERROR 0건, 메일 이력 0건', steps=BNR + [POFF] + nrt(D60, "'ZZNOUSER'") + [RNR] + OK(NR) + [('eq', '메일 이력', slq(NR, 'MAIL'), '0')])
add(sp=NR, kind=2, title='재고 미수신 Packer 이름 60자 → ORA-12899(대상 산출까지 확인)', line='135-137, 157, 331', cond='QTY <= 0, GT_SSPNRB_MAILSEND_P.PACKER 50자', force='시험 Packer 사이트명 60자, 전일 재고 없음, 시험 사용자 담당', expect='ERROR 로그 1건(GT_SSPNRB_MAILSEND_P), ERROR 이력 1건, END 없음, 메일 이력 0건', steps=BNR + [POFF, USER] + nrt(D60) + [RNR, ('raised', None), ('log', NR, 'START', 1, 1), ('log', NR, 'ERROR', 1, 1, '%GT_SSPNRB_MAILSEND_P%'), ('log', NR, 'END', 0, 0), ('eq', 'ERROR 이력', slq(NR, 'ERROR'), '1'), ('eq', '메일 이력', slq(NR, 'MAIL'), '0')])
add(sp=NR, kind=2, title='담당자 ID 31자 → ORA-12899', line='74-137, 331', cond='WHEN OTHERS, GT_SSPNRB_RESULT_1.USER_ID 30자', force='시험 사용자 ID 31자로 등록, 재고 없음', expect='ERROR 로그 1건(GT_SSPNRB_RESULT_1), ERROR 이력 1건, END 없음, 메일 이력 0건', steps=BNR[:3] + [('backup', 'SCM_ADM_USER_M', "USER_ID=RPAD('ZZSSPVT',31,'Z')")] + BNR[4:] + [POFF, ('dml', USER[1].replace("VALUES ('ZZSSPVT'", "VALUES (RPAD('ZZSSPVT',31,'Z')"))] + nrt(D60, "RPAD('ZZSSPVT',31,'Z')") + [RNR, ('raised', None), ('log', NR, 'ERROR', 1, 1, '%GT_SSPNRB_RESULT_1%'), ('log', NR, 'END', 0, 0), ('eq', 'ERROR 이력', slq(NR, 'ERROR'), '1'), ('eq', '메일 이력', slq(NR, 'MAIL'), '0')])
add(sp=NR, kind=3, title='전일 재고 미수신 → 메일 1건(클라우드 개발)', line='126-137, 290-315', cond='XXX.QTY <= 0', force='시험 Packer 재고 없음, 담당자 @lgensol.com', expect='메일 이력 1건, TB_MAIL_LOG SUCCESS 1건', sends='OCGSCMD 는 SMTP 를 부르지 않음. 주소 @lgensol.com@lgensol.com', inhouse='N', why=NOSM, steps=[CLOUD] + BNR2 + [BML, POFF, ('dml', USER[1].replace("VALUES ('ZZSSPVT'", "VALUES ('@lgensol.com'"))] + nrt("'ZZVT-A'", BFAKE) + [('snap', 'SUCCESS', ML), RNR] + OK(NR) + [('eq', '메일 이력', slq(NR, 'MAIL'), '1'), ('changed', 'SUCCESS', ML)])
# ---- INTER_COM_PO
BB = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='BASIS_START_TIME_PLANT'")
BSND = ('backup', 'SCM_ADM_LOOKUP_MASTER_DETAIL', "LOOKUP_TYPE='SHIP_PLAN_INTER_COM_MAIL_SEND' AND SEGMENT1='ZZSSPVT'")
BCF = ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'CZZVT%'")
ISO = ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT4='ZX'||SEGMENT4 WHERE LOOKUP_TYPE='BASIS_START_TIME_PLANT'", 0)
HM = ('var', 'st', "SELECT TO_CHAR(SYSDATE-6/24,'HH24:')||SUBSTR(TO_CHAR(SYSDATE,'MI'),1,1)||'0:00' FROM DUAL WHERE TO_CHAR(SYSDATE,'HH24')>='06' AND MOD(TO_NUMBER(TO_CHAR(SYSDATE,'MI')),10)<9 AND TO_CHAR(FN_MULTY_TIME('AS054'),'YYYYMMDDHH24')=TO_CHAR(SYSDATE,'YYYYMMDDHH24')")
RPO = ('run', f'BEGIN {PO}; END;')


def bst(seg2='{st}'):
    return ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('BASIS_START_TIME_PLANT','ZZP1','{seg2}','AS054','ZZZZ','ZZZZ','Y',SYSDATE,SYSDATE)")


SND = ('dml', f"INSERT INTO SCM_ADM_LOOKUP_MASTER_DETAIL (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('SHIP_PLAN_INTER_COM_MAIL_SEND','ZZSSPVT',{BFAKE},'ZZVT-P','ALL','-','Y',SYSDATE,SYSDATE)")


def cf(no, st='NULL', qty='7', chg='C', day='{D+1}', to='ZZVT-P', lt='1'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM (CONFIRM_ID,CHANGE_TYPE,SHIPMENT_STATUS,DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,QTY,CUSTOMER_LT,ERP_STATUS,ORIGIN_FROM_DIVISION_ID,ORIGIN_TO_DIVISION_ID,BIZ_TYPE) VALUES ('CZZVT{no}','{chg}','C','81','{{D}}','SP',1,'ZZITEM','ZZVT-A','{to}','{day}',{qty},{lt},{st},'81','81','P')")


POB = [HM, BB, BCF, bs('81'), BSND, bsl(PO)]
POS = [ISO, bst(), site('ZZVT-A'), site('ZZVT-P'), site('ZZVT-T', typ='SALES')]
add(sp=PO, kind=1, title='시업 시각+6시간이 아니면 바로 끝남(START 로그도 없음)', line='98-119', cond='V_COMPANY_ID NULL → RETURN', force='시업 시간 전 행 시간대를 없는 값 ZZNONE 으로 변경', expect='START 로그 0건, 메일 이력 변화 없음', steps=[BB, bsl(PO), ('dml', "UPDATE SCM_ADM_LOOKUP_MASTER_DETAIL SET SEGMENT3='ZZNONE' WHERE LOOKUP_TYPE='BASIS_START_TIME_PLANT'"), ('snap', '메일 이력', slq(PO, 'MAIL')), RPO, ('raised', None), ('log', PO, 'START', 0, 0), ('log', PO, 'ERROR', 0, 0), ('same', '메일 이력', slq(PO, 'MAIL'))])
add(sp=PO, kind=1, title='PO 미생성 확정은 있고 수신자 0명 → 발송 없음', line='371-385', cond='MAX(RECEIVER_NUM) NULL', when='06:00 이후', force='시험 법인 시업 시각 = 현재-6시간, ERP_STATUS 빈 확정 1건, 수신자 없음', expect='대상 확정 1건, START, END, 메일 이력 변화 없음',
    steps=POB + POS + [cf('01'), ('snap', '메일 이력', slq(PO, 'MAIL')), RPO] + OK(PO) + [('eq', '대상 확정', "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID LIKE 'CZZVT%' AND CHANGE_TYPE='C' AND QTY>0 AND YYYYMMDD BETWEEN '{D}' AND '{D+3}' AND NVL(ERP_STATUS,'B')='B'", '1'), ('same', '메일 이력', slq(PO, 'MAIL'))])
add(sp=PO, kind=3, title='PO 미생성 확정과 수신자 산출, LT 11자로 발송 직전 멈춤', line='129-317, 489-495, 567-612', cond="NVL(ERP_STATUS,'B')='B', TO_SITE PLANT", when='06:00 이후', force='시험 법인 확정 1건(CUSTOMER_LT -9999999999), 공통 코드 수신자 @lgensol.com 1행', expect='수신 대상 1건, ERROR 로그 1건 ORA-06502, END 없음, 이력은 MAIL 로 1건 증가, 메일 성공 0건',
    steps=POB + POS + [SND, cf('01', lt='-9999999999'), ('snap', '메일 이력', slq(PO, 'MAIL')), RPO, ('raised', None), ('log', PO, 'START', 1, 1), ('log', PO, 'ERROR', 1, 1, '%ORA-06502%'), ('log', PO, 'END', 0, 0), ('eq', '수신 대상', "SELECT COUNT(*) FROM GT_SSP_SHIP_REQUEST_MAIL WHERE MAIL_RECEIVER='@lgensol.com' AND CONFIRM_ID='CZZVT01'", '1'), ('changed', '메일 이력', slq(PO, 'MAIL'))])
add(sp=PO, kind=3, title='PO 미생성 확정 → 메일 1건(클라우드 개발)', line='129-317, 530-550', cond="NVL(ERP_STATUS,'B')='B'", when='06:00 이후', force='시험 법인 확정 1건, 공통 코드 수신자 @lgensol.com 1행', expect='메일 이력 1건 증가, TB_MAIL_LOG SUCCESS 1건', sends='OCGSCMD 는 SMTP 를 부르지 않음. 주소 @lgensol.com@lgensol.com', inhouse='N', why=NOSM, steps=[CLOUD] + POB + [BML] + POS + [SND, cf('01'), ('snap', '메일 이력', slq(PO, 'MAIL')), ('snap', 'SUCCESS', ML), RPO] + OK(PO) + [('changed', '메일 이력', slq(PO, 'MAIL')), ('changed', 'SUCCESS', ML)])
add(sp=PO, kind=2, title='시업 시각이 숫자 아님 → ORA-01722, 예외 밖으로 나오지 않음', line='98-110, 567-612', cond='WHEN OTHERS, TO_NUMBER(SUBSTR(SEGMENT2,1,2))', force='시업 시각 XX:00:00 행 추가', expect='ERROR 로그 1건, START 없음, 이력은 MAIL 로 1건 증가', steps=[BB, bsl(PO), ISO, bst('XX:00:00'), ('snap', '메일 이력', slq(PO, 'MAIL')), RPO, ('raised', None), ('log', PO, 'START', 0, 0), ('log', PO, 'ERROR', 1, 1, '%ORA-01722%'), ('changed', '메일 이력', slq(PO, 'MAIL'))])
add(sp=PO, kind=4, title='PO 생성, 수량 0, 취소, 기간 밖, TO 가 SALES 인 확정은 빠짐', line='241-247, 305-310, 223, 286', cond="CHANGE_TYPE='C', QTY>0, 당일~+3, NVL(ERP_STATUS,'B')='B', TO SITE_TYPE PLANT", when='06:00 이후', force='확정 6건(정상 1건 LT -9999999999), 공통 코드 수신자 1행', expect='수신 대상 CZZVT01 만', steps=POB + POS + [SND, ('dml', SND[1].replace("'ZZVT-P'", "'ZZVT-T'")), cf('01', lt='-9999999999'), cf('02', st="'A'"), cf('03', qty='0'), cf('04', chg='X'), cf('05', day='{D+4}'), cf('06', to='ZZVT-T'), RPO, ('log', PO, 'ERROR', 1, 1, '%ORA-06502%'), ('eq', '수신 대상', "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM GT_SSP_SHIP_REQUEST_MAIL", 'CZZVT01')])
add(sp=PO, kind=2, title='GTT 조회 0행(NO_DATA_FOUND)', line='405, 494', cond='WHEN NO_DATA_FOUND THEN NULL', force='-', expect='-', skip='발생 불가', why='DENSE_RANK, ROW_NUMBER 로 만든 번호를 1부터 차례로 읽어 빈 번호가 없음', steps=[])
# ---- BOD_REGISTRATION
BCT = [('backup', t, 'CATEGORY_ID=999901') for t in ('SCM_ADM_RECIPIENT_LIST', 'SCM_ADM_RECIPIENT_MESSAGE', 'SCM_ADM_RECIPIENT_ASSIGN', 'SCM_ADM_SMS_MAIL_SEND_LOG')]
BCT += [BML]
Q = "SELECT ''@lgensol.com'' USER_ID,''KO'' LANGUAGE_CODE,''Z'' USER_NAME,''Z'' EMAIL_ADDR,''Z'' MOBILE_PHONE,''S1'' SEGMENT1,''S2'' SEGMENT2,''S3'' SEGMENT3,''S4'' SEGMENT4,''S5'' SEGMENT5,''C1'' COLUMN1,''C2'' COLUMN2,''C3'' COLUMN3,''C4'' COLUMN4,''C5'' COLUMN5 FROM DUAL"


def bl(sql=Q, valid='Y', ut='MAIL'):
    return ('dml', f"INSERT INTO SCM_ADM_RECIPIENT_LIST (USE_TYPE_CODE,CATEGORY_ID,SUB_MODULE_CODE,MODULE_CODE,VALID_YN,SQL_LONG_TEXT,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('{ut}',999901,'SSP','SSP','{valid}','{sql}',SYSDATE,SYSDATE)")


def bm(title="'ZZSSPVT'", ut='MAIL'):
    return ('dml', f"INSERT INTO SCM_ADM_RECIPIENT_MESSAGE (CATEGORY_ID,USE_TYPE_CODE,LANGUAGE_CODE,MAIL_TITLE,MESSAGE_CONTENT,CREATION_DATE,LAST_UPDATE_DATE) VALUES (999901,'{ut}','KO',{title},'ZZSSPVT',SYSDATE,SYSDATE)")


RB = ('run', f'BEGIN {BOD}(999901); END;')
SLB = "SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE CATEGORY_ID=999901 AND USE_TYPE_CODE='%s'"
add(sp=BOD, kind=1, title='분류 VALID_YN N → 발송 대상 0건', line='163-173, 229-242', cond="a.VALID_YN = 'Y'", force='시험 분류 999901 VALID_YN N, 문구 1건 추가', expect='START, END, 이력 0건, 예외 없음', steps=BCT + [bl(valid='N'), bm(), RB] + OK(BOD) + [('eq', '이력', SLB.replace('%s', 'MAIL'), '0')])
add(sp=BOD, kind=1, title='용도가 MAIL 이 아니면 발송 없이 이력만 저장', line='259, 264, 379-382', cond="V_USE_TYPE_CODE = 'MAIL'", force='시험 분류 USE_TYPE_CODE SMS 로 추가', expect='START, END, SMS 이력 1건, 메일 성공 이력 변화 없음', steps=BCT + [bl(ut='SMS'), bm(ut='SMS'), ('snap', 'SUCCESS', ML), RB] + OK(BOD) + [('ge', 'SMS 이력', SLB.replace('%s', 'SMS'), 1), ('same', 'SUCCESS', ML)])
add(sp=BOD, kind=3, title='BOD 미등록 대상 → 메일 1건', line='221-438', cond='GT_MAIL_BOD_REG 대상 1건 이상', force='시험 분류 SQL 이 수신자 @lgensol.com 1명을 돌려줌', expect='START, END, MAIL 이력 1건, TB_MAIL_LOG SUCCESS 1건', sends='PKG_SEND_MAIL.P_SEND_MAIL 은 UTL_MAIL 호출이 주석(200-211행)이라 실제 발송 없음', steps=[('var', 'blk', "SELECT CASE WHEN COUNT(*)=0 THEN 'Y' END FROM ALL_SOURCE WHERE OWNER=SYS_CONTEXT('USERENV','CURRENT_SCHEMA') AND NAME='PKG_SEND_MAIL' AND TYPE='PACKAGE BODY' AND UPPER(TEXT) LIKE '%UTL_MAIL.SEND(%' AND LINE NOT BETWEEN 195 AND 215")] + BCT + [bl(), bm(), ('snap', 'SUCCESS', ML), RB] + OK(BOD) + [('eq', 'MAIL 이력', SLB.replace('%s', 'MAIL'), '1'), ('changed', 'SUCCESS', ML)])
add(sp=BOD, kind=2, title='분류 SQL 이 잘못됨 → 예외가 호출한 쪽으로 나감', line='113-118, 221', cond='EXECUTE IMMEDIATE, 예외 처리 구간 밖', force='시험 분류 SQL_LONG_TEXT 를 없는 테이블 조회로 추가', expect='ORA 예외, START 로그 0건, 이력 0건', steps=BCT + [bl(sql='SELECT * FROM ZZ_SSPVT_NONE'), bm(), RB, ('raised', '%ORA-0%'), ('log', BOD, 'START', 0, 0), ('log', BOD, 'ERROR', 0, 0), ('eq', '이력', 'SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE CATEGORY_ID=999901', '0')])
add(sp=BOD, kind=1, title='분류 행 없음 → 발송 없음', line='120-125, 221', cond='V_RESULT NULL → FN_SCM_ADM_GET_MAIL_SQL 기본 SQL(FROM 없음)', force='없는 분류 999901 로 호출', expect='이력 0건, 메일 성공 이력 변화 없음. FROM 없는 SELECT 를 받지 않는 DB 버전(19c)은 ORA-00923 예외', steps=BCT + [('snap', 'SUCCESS', ML), RB, ('eq', '이력', 'SELECT COUNT(*) FROM SCM_ADM_SMS_MAIL_SEND_LOG WHERE CATEGORY_ID=999901', '0'), ('same', 'SUCCESS', ML)])
add(sp=BOD, kind=2, title='메일 제목 150자 → ORA-12899 가 호출한 쪽으로 나감', line='221', cond='GT_MAIL_BOD_REG.MAIL_TITLE 100자', force='시험 분류 문구 제목 150자', expect='ORA-12899 예외, START 로그 0건', steps=BCT + [bl(), bm(title="RPAD('Z',150,'Z')"), RB, ('raised', '%ORA-12899%'), ('log', BOD, 'START', 0, 0)])
add(sp=BOD, kind=2, title='수신자 ID 145자 → ORA-06502, ERROR 로그와 이력만 남고 예외 없음', line='266, 500-538', cond='WHEN OTHERS, V_RECEIVER_TEMP 150자', force='시험 분류 SQL 이 145자 수신자를 돌려줌', expect='START 1건, ERROR 로그 1건, ERROR 이력 1건, END 없음, 예외 없음', steps=BCT + [bl(sql=Q.replace("''@lgensol.com''", "RPAD(''Z'',145,''Z'')")), bm(), RB, ('raised', None), ('log', BOD, 'START', 1, 1), ('log', BOD, 'ERROR', 1, 1, '%ORA-06502%'), ('log', BOD, 'END', 0, 0), ('eq', 'ERROR 이력', SLB.replace('%s', 'ERROR'), '1')])
add(sp=BOD, kind=2, title='본문 32767자 초과', line='428-433', cond='P_SEND_MAIL p_body_contents VARCHAR2', force='-', expect='-', skip='발생 불가', why='본문은 대상 1행마다 새로 만들고(365-366행) 문구 4000자, 열 100자라 32767자를 넘지 않음', steps=[])
