# -*- coding: utf-8 -*-
"""ERP 수신 3종. 시험 행 = CONFIRM_ID ZZVT%, IFSEQNO ZZVT%, PR_NO ZZVT%. 실제 대기 행은 'T' 로 막고 원복"""
DOC, PO, PIN = 'PR_SSP_ANL_SHIP_ERP_DOC_BATCH', 'PR_SSP_ANL_SHIP_ERP_PO_BATCH', 'PR_SSP_ANL_SHIP_ERP_PO_IN_BATCH'


def R(sp):
    return ('run', f'BEGIN {sp}; END;')


def ok(sp, err=0):
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', err, err), ('log', sp, 'END', 1 - err, 1 - err)]


# ---- DOC
MX = ('var', 'MX', "SELECT NVL(MAX(IFSEQNO),'0') FROM XIF_ERP_SHIP_DOC_R_SN WHERE IFSEQNO NOT LIKE 'ZZ%'")
DBK = [MX, ('backup', 'XIF_ERP_SHIP_DOC_R_SN', "IFSEQNO <= '{MX}' OR IFSEQNO LIKE 'ZZVT%'"), ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'ZZVT%'"), ('backup', 'SSP_ANL_SHIP_ERP_DO', "CONFIRM_ID LIKE 'ZZVT%'"),
       ('dml', "UPDATE XIF_ERP_SHIP_DOC_R_SN SET TRANSFER_FLAG='T' WHERE TRANSFER_FLAG IN ('N','P') AND IFSEQNO <= '{MX}'", 0)]


def conf(i):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM (CONFIRM_ID,CHANGE_TYPE,SHIPMENT_STATUS,DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,QTY,ERP_STATUS) VALUES ('{i}','C','C','ZZ','{{D}}','SP',1,'ZZVT','ZZVT','ZZVT','{{D}}',1,'X')")


def doc(n, cid, typ, flag='N'):
    return ('dml', f"INSERT INTO XIF_ERP_SHIP_DOC_R_SN (IFSEQNO,CONFIRM_ID,DOC_TYPE,DOC_NO,ITEM_NO,DO_NO,TRANSFER_FLAG,TRANSFER_DATE,CREATION_DATE) VALUES ('ZZVT{n}','{cid}','{typ}','9900000001','000010','8800000001','{flag}',SYSDATE,SYSDATE)")


def st(i):
    return f"SELECT ERP_STATUS||'/'||ERP_SO_NO||'/'||ERP_DO_NO FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='{i}'"


def fl(n):
    return f"SELECT TRANSFER_FLAG FROM XIF_ERP_SHIP_DOC_R_SN WHERE IFSEQNO='ZZVT{n}'"


def dodo(i, no, yn):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_ERP_DO (CONFIRM_ID,SO_NO,SO_ITEM_NO,DO_NO,DO_ITEM_NO,DO_VALID_YN,CREATION_DATE,LAST_UPDATE_DATE) VALUES ('{i}','S','1','{no}','1','{yn}',SYSDATE,SYSDATE)")


# ---- PO, PO_IN
NOW = ('var', 'NOW', "SELECT TO_CHAR(SYSDATE,'YYYYMMDDHH24MISS') FROM DUAL")
W = "IF_RCV_DATE IS NULL OR IF_RCV_DATE <= TO_DATE('{NOW}','YYYYMMDDHH24MISS') OR PR_NO LIKE 'ZZVT%'"


def pbk(x, t):
    return [NOW, ('backup', x, W), ('backup', t, "PR_NO LIKE 'ZZVT%'"), ('dml', f"UPDATE {x} SET PROC_FLAG='T' WHERE NVL(PROC_FLAG,'N') IN ('N','P') AND ({W})", 0)]


PBK, IBK = pbk('XIF_ERP_PO_INFO_R_SN', 'SSP_ANL_ESS_PO'), pbk('XIF_ERP_PO_INFO_IN_R_SN', 'SSP_ANL_ESS_PO_IN')


def po(n, pr, flag='N', cdt="TO_CHAR(SYSDATE,'YYYYMMDD')", ymd="TO_CHAR(SYSDATE,'YYYYMMDD')", item="'ZZVT-ITEM'", a5="'-'", ven="'ZZV'"):
    return ('dml', f"INSERT INTO XIF_ERP_PO_INFO_R_SN (IF_SEQ,IF_TYPE,IF_ID,IF_RCV_DATE,PROC_FLAG,PR_NO,PO_NO,PO_ITEM_SEQ,PO_ITEM_ID,PO_YYYYMMDD,PO_QTY,PO_CREATE_DATE,PO_UPDATE_DATE,ATTRIBUTE5,VENDOE_CODE) VALUES ('ZZVT{n}','I','ZZVT',SYSDATE,'{flag}','{pr}','ZZVT-PO',1,{item},{ymd},10,{cdt},TO_CHAR(SYSDATE,'YYYYMMDD'),{a5},{ven})")


def pin(n, pr, flag='N', docno="'ZZD1'", item="'ZZVT-ITEM'"):
    return ('dml', f"INSERT INTO XIF_ERP_PO_INFO_IN_R_SN (IF_SEQ,IF_TYPE,IF_ID,IF_RCV_DATE,PROC_FLAG,PR_NO,PO_NO,PO_ITEM_SEQ,PO_ITEM_ID,PO_ITEM_DOC_NO,PO_ITEM_IN_DATE,PO_ITEM_IN_QTY) VALUES ('ZZVT{n}','I','ZZVT',SYSDATE,'{flag}','{pr}','ZZVT-PO',1,{item},{docno},TO_CHAR(SYSDATE,'YYYYMMDD'),5)")


def pf(x, n):
    return f"SELECT PROC_FLAG FROM {x} WHERE IF_SEQ='ZZVT{n}'"


def pc(t, pr):
    return f"SELECT COUNT(*) FROM {t} WHERE PR_NO='{pr}'"


XP, XI, TP, TI = 'XIF_ERP_PO_INFO_R_SN', 'XIF_ERP_PO_INFO_IN_R_SN', 'SSP_ANL_ESS_PO', 'SSP_ANL_ESS_PO_IN'
DOCS = "SELECT LISTAGG(PO_ITEM_DOC_NO,',') WITHIN GROUP(ORDER BY PO_ITEM_DOC_NO) FROM SSP_ANL_ESS_PO_IN WHERE PR_NO='ZZVT1'"


def pinrow(d):
    return ('dml', f"INSERT INTO SSP_ANL_ESS_PO_IN (PR_NO,PO_NO,PO_ITEM_ID,PO_ITEM_DOC_NO) VALUES ('ZZVT1','ZZVT-PO','ZZVT-ITEM','{d}')")


CASES = [
 dict(id='ERP-01', sp=DOC, kind=1, title='TRANSFER_FLAG = N 인 문서가 없으면 확정 상태를 바꾸지 않음', line='45-47, 56', cond="TRANSFER_FLAG = 'N'", force='시험 문서의 TRANSFER_FLAG = Y', expect='시험 확정 X 유지, 오류 없음',
      steps=DBK + [conf('ZZVT01'), doc(1, 'ZZVT01', 'A', 'Y'), R(DOC)] + ok(DOC) + [('eq', '확정 상태', st('ZZVT01'), 'X//'), ('eq', '문서 플래그', fl(1), 'Y')]),
 dict(id='ERP-02', sp=DOC, kind=1, title='DOC_TYPE 이 A, B, C, D 가 아니면 확정에 반영하지 않고 처리 완료로 표시', line='79, 93, 108-111', cond="REC.DOC_TYPE IN ('A','B') / ('C','D')", force='DOC_TYPE = Z 문서 1건, 정상 A 문서 1건', expect='Z 문서 확정 X 유지, 플래그 Y. A 문서 확정 반영',
      steps=DBK + [conf('ZZVT01'), conf('ZZVT02'), doc(1, 'ZZVT01', 'Z'), doc(2, 'ZZVT02', 'A'), R(DOC)] + ok(DOC) + [('eq', 'Z 문서 확정 상태', st('ZZVT01'), 'X//'), ('eq', 'Z 문서 플래그', fl(1), 'Y'), ('eq', 'A 문서 확정 상태', st('ZZVT02'), 'A/9900000001/')]),
 dict(id='ERP-03', sp=DOC, kind=1, title='확정에 없는 CONFIRM_ID 문서는 반영 없이 처리 완료로 표시', line='91, 105, 108-111', cond='WHERE CONFIRM_ID = REC.CONFIRM_ID', force='없는 CONFIRM_ID 문서 1건', expect='확정 0건, 플래그 Y, 오류 없음',
      steps=DBK + [doc(1, 'ZZVT99', 'A'), R(DOC)] + ok(DOC) + [('eq', '확정 건수', "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='ZZVT99'", '0'), ('eq', '문서 플래그', fl(1), 'Y')]),
 dict(id='ERP-04', sp=DOC, kind=1, title='유효한 DO 가 없으면(NO_DATA_FOUND 흡수) ERP_STATUS = 문서 유형', line='62-75', cond="DO_VALID_YN = 'Y'", force='DO_VALID_YN = N 인 DO 1건, Y 인 DO 1건', expect='N 확정 = A, Y 확정 = C',
      steps=DBK + [conf('ZZVT01'), conf('ZZVT02'), dodo('ZZVT01', 'D1', 'N'), dodo('ZZVT02', 'D2', 'Y'), doc(1, 'ZZVT01', 'A'), doc(2, 'ZZVT02', 'A'), R(DOC)] + ok(DOC)
      + [('eq', 'DO 무효 확정 상태', st('ZZVT01'), 'A/9900000001/'), ('eq', 'DO 유효 확정 상태', st('ZZVT02'), 'C/9900000001/')]),
 dict(id='ERP-05', sp=DOC, kind=2, title='DO_NO 30자도 오류 없이 처리(수정 확인)', line='34, 62-72, 134-147', cond='V_ERP_DO_NO VARCHAR2(30)', force='SSP_ANL_SHIP_ERP_DO.DO_NO 30자 1건에 D 문서, 정상 A 문서 1건', expect='ERROR 로그 0건, 두 문서 처리 완료, 확정의 DO 번호 30자 그대로 저장',
      steps=DBK + [conf('ZZVT01'), conf('ZZVT02'), dodo('ZZVT02', '123456789012345678901234567890', 'Y'), doc(1, 'ZZVT01', 'A'), doc(2, 'ZZVT02', 'D'), R(DOC)] + ok(DOC)
      + [('eq', '정상 문서 확정 상태', st('ZZVT01'), 'A/9900000001/'), ('eq', '정상 문서 플래그', fl(1), 'Y'), ('eq', '30자 문서 DO 번호', "SELECT ERP_DO_NO FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='ZZVT02'", '123456789012345678901234567890'), ('eq', '30자 문서 플래그', fl(2), 'Y')]),
 dict(id='ERP-06', sp=PO, kind=1, title='PROC_FLAG 가 N 이 아닌 PO 는 적재하지 않음', line='48-51, 57', cond="NVL(PROC_FLAG, 'N') = 'N'", force='시험 행 PROC_FLAG = Y', expect='SSP_ANL_ESS_PO 0건, 플래그 Y 유지', steps=PBK + [po(1, 'ZZVT1', 'Y'), R(PO)] + ok(PO) + [('eq', '적재 건수', pc(TP, 'ZZVT1'), '0'), ('eq', '플래그', pf(XP, 1), 'Y')]),
 dict(id='ERP-07', sp=PO, kind=2, title='PO_CREATE_DATE 형식 오류 1건이 배치 전체를 되돌림', line='219, 359-370', cond="TO_DATE(X.PO_CREATE_DATE, 'YYYYMMDD')", force='정상 행 1건, PO_CREATE_DATE = BADDATE 행 1건', expect='ERROR 로그, END 없음, 두 행 적재 0건, 플래그 N',
      steps=PBK + [po(1, 'ZZVT1'), po(2, 'ZZVT2', cdt="'BADDATE'"), R(PO)] + ok(PO, 1) + [('log', PO, 'ERROR', 1, 1, '%ORA-018%'), ('eq', '정상 행 적재', pc(TP, 'ZZVT1'), '0'), ('eq', '정상 행 플래그', pf(XP, 1), 'N'), ('eq', '오류 행 플래그', pf(XP, 2), 'N')]),
 dict(id='ERP-08', sp=PO, kind=2, title='새 PO 의 PO_YYYYMMDD 가 비면 ORA-01400', line='269-306, 359', cond='SSP_ANL_ESS_PO.YYYYMMDD NOT NULL', force='PO_YYYYMMDD = NULL', expect='ERROR 로그, 적재 0건, 플래그 N', steps=PBK + [po(1, 'ZZVT1', ymd='NULL'), R(PO)] + ok(PO, 1) + [('log', PO, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', '적재', pc(TP, 'ZZVT1'), '0'), ('eq', '플래그', pf(XP, 1), 'N')]),
 dict(id='ERP-09', sp=PO, kind=2, title='MERGE 키 PO_ITEM_ID 가 비면 ORA-01400', line='241-244, 301', cond='C.PO_ITEM_ID = N.PO_ITEM_ID', force='PO_ITEM_ID = NULL', expect='ERROR 로그, 적재 0건, 플래그 N', steps=PBK + [po(1, 'ZZVT1', item='NULL'), R(PO)] + ok(PO, 1) + [('log', PO, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', '플래그', pf(XP, 1), 'N')]),
 dict(id='ERP-10', sp=PO, kind=4, title='업체 코드 변환은 ATTRIBUTE5 가 1ST, 2ND 인 행만. 그 밖의 행은 원래 코드', line='233-236', cond="X.ATTRIBUTE5 IN ('1ST','2ND')", force='변환표에 있는 업체 코드로 ATTRIBUTE5 = 1ST 행과 3RD 행', expect='1ST 행 = 변환 코드, 3RD 행 = 원래 코드',
      steps=[('var', 'OV', "SELECT MIN(OLD_VALUE1) FROM NERP_CONV_MASTER X WHERE CODETYPE='VENDOR_ID' AND LENGTH(OLD_VALUE1)<=20 AND OLD_VALUE1<>NEW_VALUE1 AND (SELECT COUNT(*) FROM NERP_CONV_MASTER Y WHERE Y.CODETYPE='VENDOR_ID' AND Y.OLD_VALUE1=X.OLD_VALUE1)=1"),
             ('var', 'NV', "SELECT NEW_VALUE1 FROM NERP_CONV_MASTER WHERE CODETYPE='VENDOR_ID' AND OLD_VALUE1='{OV}'")] + PBK + [po(1, 'ZZVT1', a5="'1ST'", ven="'{OV}'"), po(2, 'ZZVT2', a5="'3RD'", ven="'{OV}'"), R(PO)] + ok(PO)
      + [('eq', '1ST 행 업체', "SELECT VENDOR_CODE FROM SSP_ANL_ESS_PO WHERE PR_NO='ZZVT1'", '{NV}'), ('eq', '3RD 행 업체', "SELECT VENDOR_CODE FROM SSP_ANL_ESS_PO WHERE PR_NO='ZZVT2'", '{OV}')]),
 dict(id='ERP-11', sp=PIN, kind=1, title='PROC_FLAG 가 N 이 아닌 입고는 적재하지 않음', line='46-49', cond="NVL(PROC_FLAG, 'N') = 'N'", force='시험 행 PROC_FLAG = Y', expect='SSP_ANL_ESS_PO_IN 0건, 플래그 Y 유지', steps=IBK + [pin(1, 'ZZVT1', 'Y'), R(PIN)] + ok(PIN) + [('eq', '적재 건수', pc(TI, 'ZZVT1'), '0'), ('eq', '플래그', pf(XI, 1), 'Y')]),
 dict(id='ERP-12', sp=PIN, kind=2, title='PO_ITEM_DOC_NO 가 비면 ORA-01400, 같은 실행의 정상 행도 원복', line='119-170, 206-217', cond='SSP_ANL_ESS_PO_IN.PO_ITEM_DOC_NO NOT NULL', force='정상 행 1건, PO_ITEM_DOC_NO = NULL 행 1건', expect='ERROR 로그, END 없음, 적재 0건, 플래그 N',
      steps=IBK + [pin(1, 'ZZVT1'), pin(2, 'ZZVT2', docno='NULL'), R(PIN)] + ok(PIN, 1) + [('log', PIN, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', '정상 행 적재', pc(TI, 'ZZVT1'), '0'), ('eq', '정상 행 플래그', pf(XI, 1), 'N'), ('eq', '오류 행 플래그', pf(XI, 2), 'N')]),
 dict(id='ERP-13', sp=PIN, kind=2, title='같은 PR, PO, 품목에 입고 문서 2건이 있으면 새 문서 수신이 ORA-00001', line='101-120', cond='ON PR_NO, PO_NO, PO_ITEM_ID', force='같은 키에 문서 ZZD1, ZZD2 를 두고 ZZD3 수신', expect='ERROR 로그, 기존 2건 유지, 플래그 N', defect='MERGE 조건(101-105)에 PK 컬럼 PO_ITEM_DOC_NO 가 없음. 문서 2건이면 배치 전체 원복, 1건이면 앞 문서 행을 덮어씀(ERP-14)',
      steps=IBK + [pinrow('ZZD1'), pinrow('ZZD2'), pin(1, 'ZZVT1', docno="'ZZD3'"), R(PIN)] + ok(PIN, 1) + [('log', PIN, 'ERROR', 1, 1, '%ORA-%'), ('eq', '문서 목록', DOCS, 'ZZD1,ZZD2'), ('eq', '플래그', pf(XI, 1), 'N')]),
 dict(id='ERP-14', sp=PIN, kind=1, title='둘째 입고 문서는 새 행으로 적재되지 않고 앞 문서 행을 덮어씀', line='101-120', cond='ON PR_NO, PO_NO, PO_ITEM_ID', force='문서 ZZD1 이 있는 상태에서 ZZD2 수신', expect='1건, 문서 번호 ZZD2. 현재 SP 동작 기록용', defect='입고 문서 ZZD1 이 없어짐(101-120)',
      steps=IBK + [pinrow('ZZD1'), pin(1, 'ZZVT1', docno="'ZZD2'"), R(PIN)] + ok(PIN) + [('eq', '문서 목록', DOCS, 'ZZD2')]),
]
