# -*- coding: utf-8 -*-
"""송신, 동기화 7종. 시험 행 = CONFIRM_ID ZZVT%, CHANGE_REQ_NO ZZVT%, 법인과 사업부 ZZZZ"""
P82, DW, CC, SY, WS, FA, FW = ('PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82', 'PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S', 'PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S', 'PR_DM_SSP_SYNC', 'PR_SSP_MST_WS_CALL_BATCH', 'PR_SSP_PLN_FP_SHIP_TARGET_ALL', 'PR_SSP_PLN_FP_SHIP_TARGET_WA')
NOW = ('var', 'NOW', "SELECT TO_CHAR(SYSDATE,'YYYYMMDDHH24MISS') FROM DUAL")
TN = "TO_DATE('{NOW}','YYYYMMDDHH24MISS')"
LK = 'SCM_ADM_LOOKUP_MASTER_DETAIL'


def R(sp, a=''):
    return ('run', f'BEGIN {sp}{a}; END;')


def ok(sp, err=0, end=None):
    e = 1 - err if end is None else end
    return [('raised', None), ('log', sp, 'START', 1, 1), ('log', sp, 'ERROR', err, err), ('log', sp, 'END', e, e)]


def lk(typ, s1, s2='-', s3='-', s4='-', s5='-', yn='Y', a1='NULL'):
    return ('dml', f"INSERT INTO {LK} (LOOKUP_TYPE,SEGMENT1,SEGMENT2,SEGMENT3,SEGMENT4,SEGMENT5,VALID_YN,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1) VALUES ('{typ}','{s1}','{s2}','{s3}','{s4}','{s5}','{yn}',SYSDATE,SYSDATE,{a1})")


def conf(i, **o):
    d = dict(CONFIRM_ID=f"'{i}'", CHANGE_TYPE="'C'", SHIPMENT_STATUS="'C'", DIVISION_ID="'82'", PLAN_START_YYYYMMDD="'{D}'", PLAN_TYPE="'SP'", SEQ='1', ITEM_ID="'ZZVT'", FROM_SITE="'ZZVT'", TO_SITE="'ZZVT'", YYYYMMDD="'{D+1}'", QTY='1')
    d.update(o)
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM ({','.join(d)}) VALUES ({','.join(d.values())})")


CBK = ('backup', 'SSP_ANL_SHIP_CONFIRM', "CONFIRM_ID LIKE 'ZZVT%'")
CNTC = "SELECT COUNT(*) FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='%s'"

# ---- PACK 82 (COMMIT 하지 않음 = TXN)
R82 = ('run', "DECLARE F VARCHAR2(4000); D VARCHAR2(4000); BEGIN PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82('ZZZZ',NULL,F,D); ZZ_SSPVT.G_OUT := F||D; END;")
X82 = "SELECT COUNT(*) FROM XIF_SCS_PACK_SHIP_PLAN_S_SN WHERE IF_INS_DATE >= " + TN
H82 = "SELECT COUNT(*) FROM SCP_PLN_INTERFACE_SEND_H WHERE PLAN_START_YYYYMMDD='{D-1}' AND DIVISION_ID='82' AND PLAN_TYPE='SP' AND IF_ID='GSCM_OSCS_SCS_PACK_SHIP_PLAN'"
B82 = [NOW, ('backup', 'SSP_ANL_SHIP_PLAN_C', "PLAN_START_YYYYMMDD='{D-1}' AND COMPANY_ID='ZZZZ'"), ('backup', 'SCP_PLN_INTERFACE_SEND_H', "PLAN_START_YYYYMMDD='{D-1}' AND DIVISION_ID='82' AND PLAN_TYPE='SP'"), ('backup', 'XIF_SCS_PACK_SHIP_PLAN_S_SN', 'IF_INS_DATE >= ' + TN)]
S82 = ('var', 'SITE', "SELECT MIN(SCM_SITE_ID) FROM SCM_MST_SITE WHERE DIVISION_ID='82' AND SITE_TYPE='PLANT' AND VALID_YN='Y' AND OSP_YN='Y' AND OPERATION_GROUP='P'")


def pc(item, qty='1', site='{SITE}', mode='TRK', meas='SHIP_PLAN', ps='{D-1}'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_PLAN_C (DIVISION_ID,COMPANY_ID,PLAN_START_YYYYMMDD,ITEM_ID,FROM_SITE,TO_SITE,MEASURE,YYYYMMDD,BOD_ID,QTY,INCOTERMS,TRANSPORT_MODE,PROJECT_CODE,FCST_TYPE,CONFIRM_ID) VALUES ('82','ZZZZ','{ps}','{item}','{site}','ZZVT','{meas}','{{D+1}}','ZZVT',{qty},'DAP','{mode}','-','ZZVT','{item}')")


# ---- DW
BDW = [NOW, ('backup', 'XIF_DW_SHIP_CHANGE_HISTORY_S_SN', 'HISTORY_SEQ >= 0'), CBK, ('backup', 'SSP_ANL_SHIP_CONFIRM_H', "CONFIRM_ID LIKE 'ZZVT%'")]
NDW = "SELECT COUNT(*) FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN WHERE CREATION_DATE >= " + TN + " AND NVL(CONFIRM_ID,'-') <> 'ZZVTMAX'"


def dwmax(v):
    return ('dml', f"INSERT INTO XIF_DW_SHIP_CHANGE_HISTORY_S_SN (HISTORY_SEQ,CONFIRM_ID,CREATION_DATE) VALUES ({v},'ZZVTMAX',SYSDATE)")


def hist(n, i, qty='1', div="'82'"):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM_H (HISTORY_SEQ,CONFIRM_ID,CHANGE_TYPE,SHIPMENT_STATUS,DIVISION_ID,PLAN_START_YYYYMMDD,PLAN_TYPE,SEQ,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,QTY) VALUES ({{MAXH}}+{n},'{i}','C','C',{div},'{{D}}','SP',1,'ZZVT','ZZVT','ZZVT','{{D+1}}',{qty})")


def dwc(i):
    return f"SELECT COUNT(*) FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN WHERE CONFIRM_ID='{i}'"


# ---- CELL_CAR
BCC = [('var', 'MXS', "SELECT NVL(MAX(IF_SEQ),0) FROM XIF_DM_SSPM_CELL_CAR_S_SN"), ('backup', 'XIF_DM_SSPM_CELL_CAR_S_SN', 'IF_SEQ > {MXS}'), ('backup', 'SCM_MST_SITE_ITEM', "DIVISION_ID='ZZVT'")]


def si(item, a8, cpm='1', cpc='1'):
    return ('dml', f"INSERT INTO SCM_MST_SITE_ITEM (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,CELL_PER_CAR,CELL_PER_MODULE,BPMS_EXIST,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE,ATTRIBUTE8) VALUES ('ZZVT','ZZVT','ZZVT','{item}',{cpc},{cpm},'N','ZZVT',SYSDATE,'ZZVT',SYSDATE,'{a8}')")


def ccv(c, item):
    return f"SELECT NVL(TO_CHAR({c}),'없음') FROM XIF_DM_SSPM_CELL_CAR_S_SN WHERE IF_SEQ > {{MXS}} AND DIVISION_CD='ZZVT' AND ITEM_ID='{item}'"


# ---- SYNC
BSY = [('backup', LK, "LOOKUP_TYPE='DM_SSP_SYNC_OPTION'"), ('backup', 'DM_PLN_MKT_FCST', "DIVISION_ID='ZZZZ'"), ('backup', 'DM_PLN_MKT_FCST_CONFIRM', "DIVISION_ID='ZZZZ'")]
FC = ('dml', "INSERT INTO DM_PLN_MKT_FCST (DIVISION_ID,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,MEASURE,PLANT_SITE_ID,YYYYMMDD,QTY,CREATION_DATE,LAST_UPDATE_DATE,ATTRIBUTE1,ATTRIBUTE3) VALUES ('ZZZZ','ZZVT','ZZVT','ZZVT','E','MPS','DAP','MKT_FCST','#','{D+1}',100,SYSDATE,SYSDATE,'%s','%s')")
FCV = "SELECT QTY||'/'||ATTRIBUTE1||'/'||ATTRIBUTE3||'/'||LAST_UPDATED_BY FROM DM_PLN_MKT_FCST WHERE DIVISION_ID='ZZZZ' AND ITEM_ID='ZZVT'"
CFC = ('dml', "INSERT INTO DM_PLN_MKT_FCST_CONFIRM (DIVISION_ID,CONFIRM_ID,SO_NO,PROJECT_CODE,SCM_SITE_ID,ITEM_ID,DOM_EXP,FCST_TYPE,INCOTERMS,PLANT_SITE_ID,ETA,SHIP_YYYYMMDD,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZZZ','ZZVT01','X','ZZVT','ZZVT','ZZVT','E','MPS','DAP','#','{D+1}','{D+1}','ZZVT',SYSDATE,'ZZVT',SYSDATE)")
CFV = "SELECT COUNT(*) FROM DM_PLN_MKT_FCST_CONFIRM WHERE DIVISION_ID='ZZZZ'"
RSY = R(SY, "('ZZZZ')")


def fcst(a1, a3):
    return ('dml', FC[1] % (a1, a3))


def scopy(i, ch):
    """수요 확정 대상 원본 {SRC} 를 복사한 시험 확정"""
    d = dict(CONFIRM_ID=f"'{i}'", CHANGE_TYPE="'C'", SHIPMENT_STATUS="'C'", DIVISION_ID='DIVISION_ID', PLAN_START_YYYYMMDD='PLAN_START_YYYYMMDD', PLAN_TYPE='PLAN_TYPE', SEQ='SEQ', ITEM_ID='ITEM_ID', FROM_SITE='FROM_SITE', TO_SITE='TO_SITE', YYYYMMDD="'{D}'", QTY='1', BOD_ID='BOD_ID', BIZ_TYPE="'A'", PROJECT_CODE='PROJECT_CODE', FCST_TYPE='FCST_TYPE', ETA_DATE="'{D+3}'")
    d.update(ch)
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM ({','.join(d)}) SELECT {','.join(d.values())} FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='{{SRC}}'")


# ---- WS_CALL
WQ = "CREATION_DATE < TO_DATE('{D-1}','YYYYMMDD')"
BWS = [('backup', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ', f"(CHANGE_REQ_STATUS='D' AND {WQ}) OR CHANGE_REQ_NO LIKE 'ZZVT%'"), ('backup', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', "CHANGE_REQ_NO LIKE 'ZZVT%'"), CBK, ('backup', 'SSP_MST_WS_CALL', "CHANGE_REQ_NO LIKE 'ZZVT%'"), ('backup', 'XIF_ERP_SHIP_PLAN_CONFIRM_S_SN', "CONFIRM_ID LIKE 'ZZVT%'"), ('backup', LK, "LOOKUP_TYPE='CHANGE_REASON_CODE'"),
       ('dml', f"UPDATE SSP_ANL_SHIP_CONFIRM_CHG_REQ SET VALID_YN='T' WHERE CHANGE_REQ_STATUS='D' AND VALID_YN='Y' AND CHANGE_TYPE<>'P' AND {WQ}", 0)]
RIN = R(WS, "('IN','')")


def req(n, typ='N', st='D', yn='Y', cre='SYSDATE-5', rc='NULL'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM_CHG_REQ (CHANGE_REQ_NO,CHANGE_TYPE,CHANGE_REQ_STATUS,DIVISION_ID,FROM_SITE,VALID_YN,CHANGE_REASON_CODE,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVTR{n}','{typ}','{st}','82','ZZVT','{yn}',{rc},'ZZVT',{cre},'ZZVT',SYSDATE)")


def de(n, new='N', a1='NULL', yn='Y', div='82'):
    return ('dml', f"INSERT INTO SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE (CHANGE_REQ_NO,CONFIRM_ID,NEW_YN,DIVISION_ID,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,QTY,VALID_YN,ATTRIBUTE1,ORIGIN_FROM_DIVISION_ID,ORIGIN_TO_DIVISION_ID,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('ZZVTR{n}','ZZVT0{n}','{new}','{div}','ZZVT','ZZVT','ZZVT','{{D+5}}',1,'{yn}',{a1},'{div}','{div}','ZZVT',SYSDATE,'ZZVT',SYSDATE)")


def one(n, typ='N', new='N', erp='NULL', div='82', **q):
    return [conf(f'ZZVT0{n}', SHIPMENT_STATUS="'D'", CHANGE_REQ_NO=f"'ZZVTR{n}'", ERP_STATUS=erp), req(n, typ, **q), de(n, new, div=div)]


def rv(n):
    return f"SELECT VALID_YN||'/'||ATTRIBUTE1 FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ WHERE CHANGE_REQ_NO='ZZVTR{n}'"


def dv(n):
    return f"SELECT VALID_YN||'/'||ATTRIBUTE1 FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE WHERE CHANGE_REQ_NO='ZZVTR{n}'"


def cs(n):
    return f"SELECT SHIPMENT_STATUS||'/'||CHANGE_REQ_NO FROM SSP_ANL_SHIP_CONFIRM WHERE CONFIRM_ID='ZZVT0{n}'"


def wc(n):
    return f"SELECT COUNT(*) FROM SSP_MST_WS_CALL WHERE CHANGE_REQ_NO='ZZVTR{n}'"


def xc(n):
    return f"SELECT COUNT(*) FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE CONFIRM_ID='ZZVT0{n}'"


def wsrow(n, call, back='N'):
    return ('dml', f"INSERT INTO SSP_MST_WS_CALL (BATCH_ID,IFSEQNO,ERP_IF_TYPE,CHANGE_REQ_NO,WS_CALL_FLAG,BACK_PROCESS_FLAG) VALUES ('ZZVTB{n}','ZZVTI{n}','D','ZZVTR{n}','{call}','{back}')")


def xrow(n):
    return ('dml', f"INSERT INTO XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (IFSEQNO,CONFIRM_ID,SHIPMENT_STATUS,VERSION_TYPE,DIVISION_ID,ITEM_ID,FROM_SITE,TO_SITE,YYYYMMDD,TRANSFER_FLAG) VALUES ('ZZVTI{n}','ZZVT0{n}','D','ZZVT','82','ZZVT','ZZVT','ZZVT','{{D}}','T')")


def wsv(n):
    return f"SELECT WS_CALL_FLAG||'/'||BACK_PROCESS_FLAG FROM SSP_MST_WS_CALL WHERE BATCH_ID='ZZVTB{n}'"


def xv(n):
    return f"SELECT TRANSFER_FLAG FROM XIF_ERP_SHIP_PLAN_CONFIRM_S_SN WHERE IFSEQNO='ZZVTI{n}'"


def out(n):
    return R(WS, f"('OUT','ZZVTB{n}')")


# ---- FP
BSH = ('backup', 'SCP_PLN_INTERFACE_SEND_H', "PLAN_START_YYYYMMDD='{D}' AND PLAN_TYPE='SPE'")
BFW = [NOW, BSH, ('backup', 'XIF_FP_SSP_SALES_EXFACTORY_S_SN', 'IF_INS_DATE >= ' + TN), ('backup', LK, "LOOKUP_TYPE='SSP_PLN_FP_SHIP_TARGET_WA'"), CBK]
BFA = [NOW, BSH, ('backup', 'XIF_SSP_SALES_EXFACTORY_R_SN', 'IF_RCV_DATE >= ' + TN), CBK]
OFF = ('dml', f"UPDATE {LK} SET VALID_YN='N' WHERE LOOKUP_TYPE='SSP_PLN_FP_SHIP_TARGET_WA' AND VALID_YN='Y'", 0)
ZZ = lk('SSP_PLN_FP_SHIP_TARGET_WA', 'ZZZZ')
XW = 'SELECT COUNT(*) FROM XIF_FP_SSP_SALES_EXFACTORY_S_SN WHERE IF_INS_DATE >= ' + TN
XA = 'SELECT COUNT(*) FROM XIF_SSP_SALES_EXFACTORY_R_SN WHERE IF_RCV_DATE >= ' + TN
SHW = "SELECT COUNT(*) FROM SCP_PLN_INTERFACE_SEND_H WHERE PLAN_START_YYYYMMDD='{D}' AND PLAN_TYPE='SPE' AND IF_ID='OSCM_PFP0_SSP_SALES_EXFACTORY'"
SHA = "SELECT COUNT(*) FROM SCP_PLN_INTERFACE_SEND_H WHERE PLAN_START_YYYYMMDD='{D}' AND PLAN_TYPE='SPE' AND IF_ID='OSSP_OFP0_FP_SHIP_TARGET'"
ES = [('var', 'ES', "SELECT MIN(DIVISION_ID||'^'||SCM_SITE_ID) FROM SCM_MST_SITE WHERE OPERATION_GROUP='E' AND VALID_YN='Y'"), ('var', 'EDIV', "SELECT SUBSTR('{ES}',1,INSTR('{ES}','^')-1) FROM DUAL"), ('var', 'ESITE', "SELECT SUBSTR('{ES}',INSTR('{ES}','^')+1) FROM DUAL")]


def ec(i, item, **o):
    d = dict(DIVISION_ID="'{EDIV}'", ITEM_ID=f"'{item}'", FROM_SITE="'{ESITE}'", TO_SITE="'{ESITE}'", ORIGIN_FROM_DIVISION_ID="'{EDIV}'", ORIGIN_TO_DIVISION_ID="'{EDIV}'", BIZ_TYPE="'E'", FROM_SITE_COMPANY_ID="'ZZZZ'", FROM_SITE_PLANT_ID="'P1'", TO_SITE_PLANT_ID="'P2'", ETD_DATE="'{D+1}'", ETA_DATE="'{D+2}'")
    d.update(o)
    return conf(i, **d)


SRC = [('var', 'BOD', "SELECT MIN(B.BOD_ID) FROM SCP_MST_BOD_N_V B WHERE B.DIVISION_ID='82' AND B.BOD_VALID_YN='Y'"), ('var', 'FS', "SELECT MIN(FROM_SITE) FROM SCP_MST_BOD WHERE BOD_ID='{BOD}' AND DIVISION_ID='82'"), ('var', 'TS', "SELECT MIN(TO_SITE) FROM SCP_MST_BOD WHERE BOD_ID='{BOD}' AND DIVISION_ID='82'"), ('var', 'ITEM', "SELECT MIN(ITEM_ID) FROM SCP_MST_FINAL_ITEM WHERE DIVISION_ID='82'")]


def ac(i, ft, **o):
    d = dict(ITEM_ID="'{ITEM}'", FROM_SITE="'{FS}'", TO_SITE="'{TS}'", BOD_ID="'{BOD}'", BIZ_TYPE="'A'", FCST_TYPE=f"'{ft}'", TRANSPORT_MODE="'TRK'", INCOTERMS="'DAP'")
    d.update(o)
    return conf(i, **d)


def xo(ft):
    return XA + f" AND ORDER_TYPE='{ft}'"


CASES = [
 # PACK 82
 dict(id='SEND-01', sp=P82, kind=1, mode='TXN', title='법인에 전일 SHIP_PLAN 이 없으면 송신 0건, 송신 이력만 1건', line='214-217, 237', cond="PLAN_START_YYYYMMDD = D-1 AND MEASURE = 'SHIP_PLAN' AND QTY > 0 AND COMPANY_ID", force='계획이 없는 법인 ZZZZ 로 실행', expect='송신 0건, SEND_H 1건 늘어남, OUT 빈 값', note='0건이어도 SEND_H 가 늘어남',
      steps=B82 + [('snap', '이력 건수', H82), R82] + ok(P82) + [('outlike', None), ('eq', '송신 건수', X82, '0'), ('changed', '이력 건수', H82), ('eq', 'TXN 로그 건수', f"SELECT MAX(LOG_COUNT) KEEP (DENSE_RANK LAST ORDER BY CREATION_DATE) FROM SCM_SYS_LOG_BATCH WHERE PROGRAM_NAME='{P82}' AND LOG_TYPE='TXN' AND CREATION_DATE>=" + TN, '0')]),
 dict(id='SEND-02', sp=P82, kind=1, mode='TXN', title='QTY 0, MEASURE 다름, 기준일 다름인 계획은 송신하지 않음', line='214-216', cond="QTY > 0, MEASURE = 'SHIP_PLAN', PLAN_START = D-1", force='ZZZZ 계획 3건(QTY 0, MEASURE PROD_PLAN, 기준일 D)', expect='송신 0건, 오류 없음',
      steps=[S82] + B82[:1] + [('backup', 'SSP_ANL_SHIP_PLAN_C', "PLAN_START_YYYYMMDD IN ('{D}','{D-1}') AND COMPANY_ID='ZZZZ'")] + B82[2:] + [pc('ZZVT1', '0'), pc('ZZVT2', meas='PROD_PLAN'), pc('ZZVT3', ps='{D}'), R82] + ok(P82) + [('eq', '송신 건수', X82, '0')]),
 dict(id='SEND-03', sp=P82, kind=2, mode='TXN', title='TRANSPORT_MODE 11자 이상이면 ORA-12899, OUT 값은 비어 있음', line='62-63, 135, 278-293', cond='XIF TRANSPORT_MODE VARCHAR2(10)', force='계획 TRANSPORT_MODE = ABCDEFGHIJKL 1건', expect='ERROR 로그, END 없음, 송신 0건, SEND_H 변화 없음, OUT 빈 값', defect='오류가 나도 O_ERRFLAG, O_ERRDESC 를 채우지 않음(62-63, 278-293). 호출 SP 가 실패를 알 수 없음',
      steps=[S82] + B82 + [pc('ZZVT1', mode='ABCDEFGHIJKL'), ('snap', '이력 건수', H82), R82] + ok(P82, 1) + [('log', P82, 'ERROR', 1, 1, '%ORA-12899%'), ('outlike', None), ('eq', '송신 건수', X82, '0'), ('same', '이력 건수', H82)]),
 dict(id='SEND-04', sp=P82, kind=4, mode='TXN', title='외주 포장 사업장(OSP_YN, VALID_YN, SITE_TYPE, OPERATION_GROUP) 조건에 안 맞는 출하지 제외', line='189-196', cond="TAB.SITE_TYPE='PLANT' AND VALID_YN='Y' AND OSP_YN='Y' AND OPERATION_GROUP='P'", force='시험 사업장 4개(OSP_YN N, VALID_YN N, SITE_TYPE SALES, OPERATION_GROUP A)와 정상 사업장 1개', expect='정상 1건만 송신', sends='XIF_SCS_PACK_SHIP_PLAN_S(끝에서 ROLLBACK)',
      steps=[S82] + B82 + [('backup', 'SCM_MST_SITE', "SCM_SITE_ID LIKE 'ZZVT%'")] + [('dml', f"INSERT INTO SCM_MST_SITE (DIVISION_ID,SCM_SITE_ID,SITE_DESCRIPTION,SITE_TYPE,OPERATION_GROUP,VMI_YN,VALID_YN,OSP_YN,CREATED_BY,CREATION_DATE,LAST_UPDATED_BY,LAST_UPDATE_DATE) VALUES ('82','ZZVT{n}','ZZVT','{t}','{g}','N','{v}','{o}','ZZVT',SYSDATE,'ZZVT',SYSDATE)") for n, t, g, v, o in ((1, 'PLANT', 'P', 'Y', 'N'), (2, 'PLANT', 'P', 'N', 'Y'), (3, 'SALES', 'P', 'Y', 'Y'), (4, 'PLANT', 'A', 'Y', 'Y'), (5, 'PLANT', 'P', 'Y', 'Y'))]
      + [pc(f'ZZVT{n}', site=f'ZZVT{n}') for n in range(1, 6)] + [R82] + ok(P82) + [('eq', '송신 품목', "SELECT LISTAGG(PACK_MODEL_CODE,',') WITHIN GROUP(ORDER BY PACK_MODEL_CODE) FROM XIF_SCS_PACK_SHIP_PLAN_S_SN WHERE IF_INS_DATE >= " + TN, 'ZZVT5')]),
 # DW
 dict(id='SEND-05', sp=DW, kind=1, title='이력 번호가 이미 보낸 최대값보다 크지 않으면 송신하지 않음', line='383-385, 496', cond='H.HISTORY_SEQ > V_MAX_H_SEQ', force='대상 테이블에 HISTORY_SEQ 9999999999 1건', expect='새 송신 0건, 오류 없음', steps=BDW + [dwmax('9999999999'), R(DW)] + ok(DW) + [('eq', '새 송신 건수', NDW, '0')]),
 dict(id='SEND-06', sp=DW, kind=2, title='최대 이력 번호가 11자리이면 ORA-06502', line='33, 383-385, 532-560', cond='V_MAX_H_SEQ NUMBER(10)', force='대상 테이블에 HISTORY_SEQ 99999999999 1건', expect='ERROR 로그, END 없음, 새 송신 0건, 90일 삭제 안 됨', steps=BDW + [dwmax('99999999999'), ('snap', '대상 건수', 'SELECT COUNT(*) FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN'), R(DW)] + ok(DW, 1) + [('log', DW, 'ERROR', 1, 1, '%ORA-06502%'), ('eq', '새 송신 건수', NDW, '0'), ('same', '대상 건수', 'SELECT COUNT(*) FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN')]),
 dict(id='SEND-07', sp=DW, kind=1, title='대상 테이블이 비면 MAX 가 NULL 이라 송신 0건', line='383-385, 496', cond='MAX(HISTORY_SEQ) = NULL', force='대상 테이블 전체 비움', expect='송신 0건', skip='강제 방법 없음', why='대상 테이블 전체 DELETE 가 필요함. 규칙 6 에서 금지', defect='행이 0건이면 V_MAX_H_SEQ 가 NULL 이 되어 496 비교가 전건 거짓. 이후 실행도 송신 0건. 90일 삭제(499)로 전 행이 없어지면 발생. 사내 64,890건은 전부 90일 경과', steps=[]),
 dict(id='SEND-08', sp=DW, kind=4, title='CHANGE_TYPE 이 C 가 아닌 확정, 첫 이력 QTY 0, 사업부 마스터에 없는 확정은 송신하지 않음', line='341, 378, 495', cond="T0.CHANGE_TYPE = 'C', R.H_SEQ, H.DIVISION_ID = D.DIVISION_ID", force='시험 확정 4건(정상, CHANGE_TYPE N, 첫 이력 QTY 0, 사업부 ZZ)', expect='정상 1건만 송신', sends='XIF_DW_SHIP_CHANGE_HISTORY_S',
      steps=[('var', 'MAXH', 'SELECT GREATEST((SELECT NVL(MAX(HISTORY_SEQ),0) FROM SSP_ANL_SHIP_CONFIRM_H),(SELECT NVL(MAX(HISTORY_SEQ),0) FROM XIF_DW_SHIP_CHANGE_HISTORY_S_SN)) FROM DUAL')] + BDW + [dwmax('{MAXH}+1'), conf('ZZVT01'), conf('ZZVT02', CHANGE_TYPE="'N'"), conf('ZZVT03'), conf('ZZVT04', DIVISION_ID="'ZZ'"), hist(2, 'ZZVT01'), hist(3, 'ZZVT02'), hist(4, 'ZZVT03', '0'), hist(5, 'ZZVT04', div="'ZZ'"), R(DW)] + ok(DW)
      + [('eq', '정상', dwc('ZZVT01'), '1'), ('eq', 'CHANGE_TYPE N', dwc('ZZVT02'), '0'), ('eq', '첫 이력 QTY 0', dwc('ZZVT03'), '0'), ('eq', '사업부 없음', dwc('ZZVT04'), '0')]),
 # CELL_CAR
 dict(id='SEND-09', sp=CC, kind=2, title='ATTRIBUTE8 20자리 숫자면 KWH_CELL 자릿수 초과로 전체 원복', line='74-76, 97-105', cond='KWH_CELL NUMBER(20,10)', force='시험 품목 ATTRIBUTE8 = 99999999999999999999', expect='ERROR 로그와 END 로그, 새 송신 0건', defect='오류 뒤에도 END 로그를 남김(105-112, RETURN 없음)',
      steps=BCC + [si('ZZVT1', '9' * 20), R(CC)] + ok(CC, 1, 1) + [('log', CC, 'ERROR', 1, 1, '%ORA-01438%'), ('eq', '새 송신 건수', 'SELECT COUNT(*) FROM XIF_DM_SSPM_CELL_CAR_S_SN WHERE IF_SEQ > {MXS}', '0')]),
 dict(id='SEND-10', sp=CC, kind=4, title='ATTRIBUTE8 이 숫자가 아니면 KWH 빈 값, CELL_PER_MODULE 0 이면 MODULE_CAR 0', line='73-76', cond="REGEXP_LIKE(TRIM(ATTRIBUTE8), ...), CELL_PER_MODULE <> 0", force='시험 품목 3건(정상 ATTRIBUTE8 2, abc, CELL_PER_MODULE 0)', expect='정상 KWH 4/2, abc = 없음, MODULE_CAR 0', sends='XIF_DM_SSPM_CELL_CAR_S 에 SCM_MST_SITE_ITEM 전 행 추가',
      steps=BCC + [si('ZZVT1', '2', '2', '4'), si('ZZVT2', 'abc', '2', '4'), si('ZZVT3', '2', '0', '4'), R(CC)] + ok(CC) + [('eq', '정상 KWH_MODULE', ccv('KWH_MODULE', 'ZZVT1'), '4'), ('eq', '정상 MODULE_CAR', ccv('MODULE_CAR', 'ZZVT1'), '2'), ('eq', 'abc KWH_CELL', ccv('KWH_CELL', 'ZZVT2'), '없음'), ('eq', '0 MODULE_CAR', ccv('MODULE_CAR', 'ZZVT3'), '0')]),
 # SYNC
 dict(id='SEND-11', sp=SY, kind=1, title='DM_SSP_SYNC_OPTION 이 무효이면 동기화하지 않음', line='110-122, 125-128, 722-729', cond="VALID_YN = 'Y' 행 없음(NO_DATA_FOUND)", force='사업부 ZZZZ 행 VALID_YN = N, 수요와 확정 시험 행 각 1건', expect="START, END('LOOKUP 정보가 없습니다.'), 시험 행 변화 없음",
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '7', yn='N'), fcst('10', '20'), CFC, RSY, ('raised', None), ('log', SY, 'START', 1, 1), ('log', SY, 'END', 1, 1, '%LOOKUP%'), ('log', SY, 'ERROR', 0, 0), ('eq', '수요 행', FCV, '100/10/20/'), ('eq', '확정 행', CFV, '1')]),
 dict(id='SEND-12', sp=SY, kind=1, title='동기화 일수가 1 보다 작으면 동기화하지 않음', line='125-128, 722-729', cond='V_SYNC_DAY_CNT < 1', force='ZZZZ 행 SEGMENT2 = 0', expect="END('LOOKUP 정보가 없습니다.'), 시험 행 변화 없음",
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '0'), fcst('10', '20'), CFC, RSY, ('raised', None), ('log', SY, 'END', 1, 1, '%LOOKUP%'), ('log', SY, 'ERROR', 0, 0), ('eq', '수요 행', FCV, '100/10/20/'), ('eq', '확정 행', CFV, '1')]),
 dict(id='SEND-13', sp=SY, kind=2, title='동기화 일수가 숫자가 아니면 ERROR, END 없음', line='112-119, 698-709, 714', cond='SEGMENT2 를 숫자 변수에 대입', force='ZZZZ 행 SEGMENT2 = ABC', expect='ERROR 로그, END 없음, 시험 행 변화 없음',
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', 'ABC'), CFC, RSY] + ok(SY, 1) + [('log', SY, 'ERROR', 1, 1, '%ORA-%'), ('eq', '확정 행', CFV, '1')]),
 dict(id='SEND-14', sp=SY, kind=2, title='유효한 옵션 행이 2건이면 ORA-01422', line='112-122, 698', cond='SELECT INTO 1행', force='ZZZZ 유효 행 2건(SEGMENT3 다름)', expect='ERROR 로그, 시험 행 변화 없음',
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '7', 'A'), lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '7', 'B'), CFC, RSY] + ok(SY, 1) + [('log', SY, 'ERROR', 1, 1, '%ORA-01422%'), ('eq', '확정 행', CFV, '1')]),
 dict(id='SEND-15', sp=SY, kind=2, title='수요 행 ATTRIBUTE1 이 숫자가 아니면 ORA-01722, 앞서 지운 확정 행도 원복', line='423-434, 698', cond='CAST(A.ATTRIBUTE1 AS NUMBER)', force='ZZZZ 수요 행 ATTRIBUTE1 = abc, ATTRIBUTE3 = 1', expect='ERROR 로그, 확정 1건 유지, 수요 행 변화 없음', defect='ATTRIBUTE3 만 숫자인지 확인(434)하고 ATTRIBUTE1 은 확인 없이 숫자로 바꿈(424-425)',
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '7'), fcst('abc', '1'), CFC, RSY] + ok(SY, 1) + [('log', SY, 'ERROR', 1, 1, '%ORA-01722%'), ('eq', '확정 행', CFV, '1'), ('eq', '수요 행', FCV, '100/abc/1/')]),
 dict(id='SEND-16', sp=SY, kind=1, title='ATTRIBUTE3 이 숫자가 아닌 수요 행은 이전 동기화 값을 지우지 않음', line='431-434', cond='REGEXP_LIKE(A.ATTRIBUTE3, ...)', force='ZZZZ 수요 행 ATTRIBUTE3 = abc, 옵션 정상', expect='수요 행 변화 없음, 오류 없음',
      steps=BSY + [lk('DM_SSP_SYNC_OPTION', 'ZZZZ', '7'), fcst('10', 'abc'), RSY] + ok(SY) + [('eq', '수요 행', FCV, '100/10/abc/')]),
 dict(id='SEND-17', sp=SY, kind=4, title='확정 상태, 변경 유형, 사업 유형, 수량, FCST 유형 조건에 안 맞는 출하 확정은 수요 확정에 없음', line='199-212', cond="SHIPMENT_STATUS='C', CHANGE_TYPE='C', BIZ_TYPE='A', QTY<>0, FCST_TYPE<>'-', SITE_TYPE='SALES', BOD", force='확정 1건을 복사해 정상 1건과 조건별 1건씩(SHIPMENT_STATUS D, CHANGE_TYPE N, BIZ_TYPE P, QTY 0, FCST_TYPE -, BOD 없음)', expect='정상 1건만 DM_PLN_MKT_FCST_CONFIRM 에 있음',
      steps=[('var', 'SRC', "SELECT MAX(A.CONFIRM_ID) FROM SSP_ANL_SHIP_CONFIRM A, SCP_MST_BOD B, SCP_MST_DISTRIBUTION_ROUTE C, SCM_MST_SITE D, SCM_MST_ITEM_SN E WHERE A.DIVISION_ID='40' AND B.DIVISION_ID=A.DIVISION_ID AND B.BOD_ID=A.BOD_ID AND C.ROUTE_ID=B.ROUTE_ID AND D.DIVISION_ID=A.DIVISION_ID AND D.SCM_SITE_ID=A.TO_SITE AND D.SITE_TYPE='SALES' AND E.DIVISION_ID=A.DIVISION_ID AND E.ITEM_ID=A.ITEM_ID AND E.FORECAST_INFO_BIZ_TYPE IS NOT NULL AND A.PROJECT_CODE IS NOT NULL AND A.FCST_TYPE<>'-' AND A.YYYYMMDD<='20991231'"),
             ('backup', LK, "LOOKUP_TYPE='DM_SSP_SYNC_OPTION'"), ('backup', 'DM_PLN_MKT_FCST_CONFIRM', "DIVISION_ID='40'"), ('backup', 'DM_PLN_MKT_FCST', "DIVISION_ID='40' AND MEASURE='MKT_FCST' AND YYYYMMDD>='{D-10}'"), CBK,
             ('dml', f"UPDATE {LK} SET VALID_YN='N' WHERE LOOKUP_TYPE='DM_SSP_SYNC_OPTION' AND SEGMENT1='40'", 0), lk('DM_SSP_SYNC_OPTION', '40', '21', 'ZZVT'),
             scopy('ZZVT01', {}), scopy('ZZVT02', dict(SHIPMENT_STATUS="'D'")), scopy('ZZVT03', dict(CHANGE_TYPE="'N'")), scopy('ZZVT04', dict(BIZ_TYPE="'P'")), scopy('ZZVT05', dict(QTY='0')), scopy('ZZVT06', dict(FCST_TYPE="'-'")), scopy('ZZVT07', dict(BOD_ID="'ZZVT'")), R(SY, "('40')")] + ok(SY)
      + [('eq', '수요 확정 시험 건', "SELECT LISTAGG(CONFIRM_ID,',') WITHIN GROUP(ORDER BY CONFIRM_ID) FROM DM_PLN_MKT_FCST_CONFIRM WHERE DIVISION_ID='40' AND CONFIRM_ID LIKE 'ZZVT%'", 'ZZVT01')]),
 # WS_CALL
 dict(id='SEND-18', sp=WS, kind=1, title='초안 삭제 대상 조건(기간, 유효, 상태, 유형)에 안 맞는 요청은 바꾸지 않음', line='187-190', cond="CHANGE_REQ_STATUS='D', VALID_YN='Y', CHANGE_TYPE<>'P', CREATION_DATE <= D-2", force='시험 요청 5건(어제 생성, VALID_YN N, 상태 A, 유형 P, 정상 N)', expect='정상 요청만 Batch_Deleted 와 확정 삭제, 나머지 유지, ERP 송신 행 0건',
      steps=BWS + one(1, cre='SYSDATE-1') + one(2, yn='N') + one(3, st='A') + one(4, 'P') + one(5) + [RIN] + ok(WS)
      + [('eq', '어제 생성', rv(1), 'Y/'), ('eq', 'VALID_YN N', rv(2), 'N/'), ('eq', '상태 A', rv(3), 'Y/'), ('eq', '유형 P', rv(4), 'Y/'), ('eq', '정상', rv(5), 'N/Batch_Deleted'), ('eq', '정상 확정 삭제', CNTC % 'ZZVT05', '0'), ('eq', '제외 확정 유지', cs(1), 'D/ZZVTR1'), ('eq', 'WS 호출 행', "SELECT COUNT(*) FROM SSP_MST_WS_CALL WHERE CHANGE_REQ_NO LIKE 'ZZVT%'", '0')]),
 dict(id='SEND-19', sp=WS, kind=1, title='확정에 없는 CONFIRM_ID 의 초안은 정리되지 않음', line='185-186', cond='JOIN SSP_ANL_SHIP_CONFIRM', force='확정 행 없이 요청과 상세만 추가', expect='요청 Y 유지',
      steps=BWS + [req(1), de(1), RIN] + ok(WS) + [('eq', '요청', rv(1), 'Y/'), ('eq', '상세', dv(1), 'Y/')]),
 dict(id='SEND-20', sp=WS, kind=1, title='ERP_STATUS = C(DO 생성) 확정은 요청만 취소하고 ERP 송신 행을 만들지 않음', line='97-102, 211-218, 269-272', cond="CHANGE_TYPE='C' AND ERP_STATUS<>'C'", force='유형 C 요청, 확정 ERP_STATUS = C', expect='확정 상태 C, 요청 Batch_Deleted, 송신과 WS 호출 0건',
      steps=BWS + one(1, 'C', erp="'C'") + [RIN] + ok(WS) + [('eq', '확정', cs(1), 'C/'), ('eq', '요청', rv(1), 'N/Batch_Deleted'), ('eq', 'WS 호출 행', wc(1), '0'), ('eq', '송신 행', xc(1), '0')]),
 dict(id='SEND-21', sp=WS, kind=1, title='상세 NEW_YN = Y 이면 WS 호출 행만 생기고 ERP 송신 행 0건', line='599-600, 645', cond="D.NEW_YN = 'N' AND NVL(D.ATTRIBUTE1,'N') = 'Y'", force='유형 C 요청, 상세 NEW_YN = Y', expect='WS 호출 1건, 송신 0건', defect='송신 행 0건인 요청도 SSP_MST_WS_CALL 에 대기(N)로 등록(645-674)', sends='SSP_MST_WS_CALL 대기 행(화면 배치가 읽으면 ERP 호출)',
      steps=BWS + one(1, 'C', new='Y') + [RIN] + ok(WS) + [('eq', '확정', cs(1), 'C/'), ('eq', 'WS 호출 행', wc(1), '1'), ('eq', '송신 행', xc(1), '0')]),
 dict(id='SEND-22', sp=WS, kind=1, title='사업부 마스터에 없는 상세는 ERP 송신 행에서 빠짐', line='603-604', cond='JOIN SCM_MST_DIVISION', force='유형 C 요청, 상세 DIVISION_ID = ZZ', expect='WS 호출 1건, 송신 0건', sends='SSP_MST_WS_CALL 대기 행',
      steps=BWS + one(1, 'C', div='ZZ') + [RIN] + ok(WS) + [('eq', 'WS 호출 행', wc(1), '1'), ('eq', '송신 행', xc(1), '0')]),
 dict(id='SEND-23', sp=WS, kind=2, title='사유 코드가 2건이면 송신 행이 중복되어 ORA-00001, 전체 원복', line='578-580, 814-853', cond='PK IFSEQNO, CONFIRM_ID, VERSION_TYPE', force='CHANGE_REASON_CODE = ZZVT 2건, 그 코드를 쓰는 유형 C 요청 1건과 정상 유형 N 요청 1건', expect='ERROR 로그, END 없음, 두 요청과 확정 유지', defect='CHANGE_REASON_CODE 조인(578-580)에 VALID_YN 과 1행 제한이 없음',
      steps=BWS + [lk('CHANGE_REASON_CODE', 'ZZVT', '1'), lk('CHANGE_REASON_CODE', 'ZZVT', '2')] + one(1, 'C', rc="'ZZVT'") + one(2) + [RIN] + ok(WS, 1) + [('log', WS, 'ERROR', 1, 1, '%ORA-00001%'), ('eq', '요청 1', rv(1), 'Y/'), ('eq', '요청 2', rv(2), 'Y/'), ('eq', '확정 1', cs(1), 'D/ZZVTR1'), ('eq', '확정 2', cs(2), 'D/ZZVTR2'), ('eq', 'WS 호출 행', wc(1), '0')]),
 dict(id='SEND-24', sp=WS, kind=1, title='후처리 완료(BACK_PROCESS_FLAG Y) 행은 다시 되돌리지 않음', line='112-116', cond="W.BACK_PROCESS_FLAG = 'N' AND W.WS_CALL_FLAG <> 'N'", force='WS_CALL_FLAG = E, BACK_PROCESS_FLAG = Y', expect='확정 C 유지, 요청 N 유지',
      steps=BWS + [conf('ZZVT01'), req(1, 'C', yn='N'), de(1, yn='N'), wsrow(1, 'E', 'Y'), xrow(1), out(1)] + ok(WS) + [('eq', '확정', cs(1), 'C/'), ('eq', '요청', rv(1), 'N/')]),
 dict(id='SEND-25', sp=WS, kind=1, title='아직 호출하지 않은(WS_CALL_FLAG N) 행은 후처리 완료로 바뀌지 않아야 함', line='112-116, 756-772', cond="W.WS_CALL_FLAG <> 'N'", force='WS_CALL_FLAG = N, BACK_PROCESS_FLAG = N', expect='N/N 유지, 송신 행 플래그 T 유지', defect='756-772 UPDATE 에 WS_CALL_FLAG 조건이 없어 호출 전 행도 BACK_PROCESS_FLAG Y, TRANSFER_FLAG Y 로 바뀜',
      steps=BWS + [conf('ZZVT01'), req(1, 'C', yn='N'), de(1, yn='N'), wsrow(1, 'N'), xrow(1), out(1)] + ok(WS) + [('eq', '확정', cs(1), 'C/'), ('eq', 'WS 행', wsv(1), 'N/N'), ('eq', '송신 행 플래그', xv(1), 'T')]),
 dict(id='SEND-26', sp=WS, kind=2, title='ERP 호출 오류(WS_CALL_FLAG E)이면 요청과 확정을 초안으로 되돌림', line='710-747', cond="V_WS_CALL_FLAG = 'E'", force='WS_CALL_FLAG = E 1건, Y 1건', expect='E 건 확정 D, 요청 Y/Batch_Deleted-ERROR. Y 건 유지',
      steps=BWS + [conf('ZZVT01'), req(1, 'C', yn='N'), de(1, yn='N'), wsrow(1, 'E'), xrow(1), conf('ZZVT02'), req(2, 'C', yn='N'), de(2, yn='N'), wsrow(2, 'Y'), out(1)] + ok(WS) + [('eq', 'E 확정', cs(1), 'D/ZZVTR1'), ('eq', 'E 요청', rv(1), 'Y/Batch_Deleted-ERROR'), ('eq', 'Y 확정', cs(2), 'C/'), ('eq', 'Y 요청', rv(2), 'N/')]),
 dict(id='SEND-27', sp=WS, kind=2, title='ERP 호출 오류 행은 BACK_PROCESS_FLAG N 으로 남아야 함', line='742-746, 756-762', cond="SET BACK_PROCESS_FLAG = 'N'", force='WS_CALL_FLAG = E', expect='E/N', defect='742 에서 N 으로 둔 값을 756 이 같은 BATCH_ID 전체 Y 로 덮어씀',
      steps=BWS + [conf('ZZVT01'), req(1, 'C', yn='N'), de(1, yn='N'), wsrow(1, 'E'), xrow(1), out(1)] + ok(WS) + [('eq', 'WS 행', wsv(1), 'E/N')]),
 dict(id='SEND-28', sp=WS, kind=1, title='P_TYPE 이 IN 이 아니면 OUT 으로 처리하고 BATCH_ID 가 비면 0건', line='157, 689, 756-772', cond="P_TYPE = 'IN'", force="P_TYPE = XX, P_BATCH_ID 빈 값, 삭제 대상 초안 1건", expect='초안 유지, 오류 없음',
      steps=BWS + one(1) + [R(WS, "('XX','')")] + ok(WS) + [('eq', '요청', rv(1), 'Y/'), ('eq', '확정', cs(1), 'D/ZZVTR1')]),
 # FP
 dict(id='SEND-29', sp=FW, kind=2, title='법인 공통 코드가 없으면 NO_DATA_FOUND 를 흡수하고 송신 이력에서 ORA-01400', line='56-65, 452-471, 490-493', cond="SSP_PLN_FP_SHIP_TARGET_WA VALID_YN = 'Y'", force='공통 코드 VALID_YN = N', expect='ERROR 로그, END 없음, 송신 0건, 이력 변화 없음', defect='63-64 는 흡수했으나 SEND_H.DIVISION_ID NOT NULL 이라 실행이 오류로 끝남. 빈 값 처리가 동작하지 않음',
      steps=BFW + [('snap', '이력 건수', SHW), OFF, R(FW)] + ok(FW, 1) + [('log', FW, 'ERROR', 1, 1, '%ORA-01400%'), ('eq', '송신 건수', XW, '0'), ('same', '이력 건수', SHW)]),
 dict(id='SEND-30', sp=FW, kind=1, title='법인에 대상이 없으면 송신 0건, 이력은 추가. 이미 보낸 이력이 있으면 다음 순번', line='67-83, 195, 359, 452', cond='FROM_SITE_COMPANY_ID, C.COMPANY_ID = 법인', force='공통 코드 법인 = ZZZZ, 당일 이력 순번 7 을 추가', expect='송신 0건, ZZZZ 이력 순번 8', steps=BFW + [OFF, ZZ, ('dml', "INSERT INTO SCP_PLN_INTERFACE_SEND_H (PLAN_START_YYYYMMDD,DIVISION_ID,PLAN_TYPE,IF_ID,IFSEQNO,CREATED_BY,CREATION_DATE) VALUES ('{D}','ZZZZ','SPE','OSCM_PFP0_SSP_SALES_EXFACTORY',70007,'ZZVT',SYSDATE)"), R(FW)] + ok(FW) + [('eq', '송신 건수', XW, '0'), ('eq', '이력 순번', "SELECT MAX(IFSEQNO) FROM SCP_PLN_INTERFACE_SEND_H WHERE PLAN_START_YYYYMMDD='{D}' AND PLAN_TYPE='SPE' AND DIVISION_ID='ZZZZ'", '70008')]),
 dict(id='SEND-31', sp=FW, kind=2, title='품목 코드 41자 이상이면 ORA-12899, 송신과 이력 원복', line='369-448, 490-493', cond='XIF ITEM_ID VARCHAR2(40)', force='법인 ZZZZ 전극 확정 1건 ITEM_ID 45자', expect='ERROR 로그, END 없음, 송신 0건, 이력 변화 없음', defect='SSP_ANL_SHIP_CONFIRM.ITEM_ID 50자, XIF_FP_SSP_SALES_EXFACTORY_S.ITEM_ID 40자. 1건 초과로 전체 송신 실패',
      steps=ES + BFW + [('snap', '이력 건수', SHW), OFF, ZZ, ec('ZZVT01', 'Z' * 45), R(FW)] + ok(FW, 1) + [('log', FW, 'ERROR', 1, 1, '%ORA-12899%'), ('eq', '송신 건수', XW, '0'), ('same', '이력 건수', SHW)]),
 dict(id='SEND-32', sp=FW, kind=4, title='전극 확정 중 변경 유형, 수량, 같은 플랜트, 기간 조건에 안 맞는 행 제외', line='193-199, 228-232', cond="CHANGE_TYPE='C', QTY>=0, FROM_SITE_PLANT_ID<>TO_SITE_PLANT_ID, D-1~D+56, OPERATION_GROUP='E'", force='ZZZZ 전극 확정 6건(정상, CHANGE_TYPE N, QTY -1, 같은 플랜트, D+60, 사업장 없음)', expect='정상 1건만 송신', sends='XIF_FP_SSP_SALES_EXFACTORY_S',
      steps=ES + BFW + [OFF, ZZ, ec('ZZVT01', 'ZZVTE1'), ec('ZZVT02', 'ZZVTE2', CHANGE_TYPE="'N'"), ec('ZZVT03', 'ZZVTE3', QTY='-1'), ec('ZZVT04', 'ZZVTE4', TO_SITE_PLANT_ID="'P1'"), ec('ZZVT05', 'ZZVTE5', YYYYMMDD="'{D+60}'"), ec('ZZVT06', 'ZZVTE6', FROM_SITE="'ZZVT'"), R(FW)] + ok(FW)
      + [('eq', '송신 품목', "SELECT LISTAGG(ITEM_ID,',') WITHIN GROUP(ORDER BY ITEM_ID) FROM XIF_FP_SSP_SALES_EXFACTORY_S_SN WHERE ITEM_ID LIKE 'ZZVTE%' AND IF_INS_DATE >= " + TN, 'ZZVTE1')]),
 dict(id='SEND-33', sp=FA, kind=2, title='출하일이 날짜가 아니면 TO_DATE 오류, 송신 0건, 예외는 밖으로 나오지 않음', line='284, 479-492', cond="TO_DATE(P.YYYYMMDD, 'YYYYMMDD')", force='확정 1건 YYYYMMDD = 당월 99일', expect='ERROR 로그, END 없음, 송신 0건, 이력 변화 없음', defect='479-492 처리부에 ROLLBACK 이 없음. 호출 세션 트랜잭션이 열린 채 끝남',
      steps=SRC + BFA + [('snap', '이력 건수', SHA), ac('ZZVT01', 'ZZV1', YYYYMMDD="SUBSTR('{D}',1,6)||'99'"), R(FA)] + ok(FA, 1) + [('log', FA, 'ERROR', 1, 1, '%ORA-018%'), ('eq', '송신 건수', XA, '0'), ('same', '이력 건수', SHA)]),
 dict(id='SEND-34', sp=FA, kind=4, title='변경 유형, 수량, BOD, 품목 조건에 안 맞는 확정 제외. 전극 확정은 법인 ALL 만. 이미 보낸 날은 다음 순번', line='74-83, 183-186, 318-330, 415-425', cond="CHANGE_TYPE='C', QTY>0, BOD, SCP_MST_FINAL_ITEM, FROM_SITE_COMPANY_ID='ALL'", force='확정 5건(정상, CHANGE_TYPE N, QTY 0, BOD 없음, 품목 없음), 전극 확정 2건(법인 HQ00, ALL), 당일 이력 순번 7', expect='정상 1건과 법인 ALL 전극 1건만 송신, 이력 순번 8', defect='P_COMPANY_ID 가 ALL 로 고정(28)되어 전극 확정(183)이 송신되지 않음. AS-IS 대조 미확인', sends='XIF_SSP_SALES_EXFACTORY_R',
      steps=SRC + ES + BFA + [('dml', "INSERT INTO SCP_PLN_INTERFACE_SEND_H (PLAN_START_YYYYMMDD,DIVISION_ID,PLAN_TYPE,IF_ID,IFSEQNO,CREATED_BY,CREATION_DATE) VALUES ('{D}','ALL','SPE','OSSP_OFP0_FP_SHIP_TARGET',707,'ZZVT',SYSDATE)"),
             ac('ZZVT01', 'ZZV1'), ac('ZZVT02', 'ZZV2', CHANGE_TYPE="'N'"), ac('ZZVT03', 'ZZV3', QTY='0'), ac('ZZVT04', 'ZZV4', BOD_ID="'ZZVT'"), ac('ZZVT05', 'ZZV5', ITEM_ID="'ZZVT'"), ec('ZZVT06', 'ZZVTE1', FROM_SITE_COMPANY_ID="'HQ00'"), ec('ZZVT07', 'ZZVTE2', FROM_SITE_COMPANY_ID="'ALL'"), R(FA)] + ok(FA)
      + [('eq', '정상', xo('ZZV1'), '1'), ('eq', 'CHANGE_TYPE N', xo('ZZV2'), '0'), ('eq', 'QTY 0', xo('ZZV3'), '0'), ('eq', 'BOD 없음', xo('ZZV4'), '0'), ('eq', '품목 없음', xo('ZZV5'), '0'), ('eq', '전극 HQ00', XA + " AND ITEM_ID='ZZVTE1'", '0'), ('eq', '전극 ALL', XA + " AND ITEM_ID='ZZVTE2'", '1'), ('eq', '이력 순번', "SELECT MAX(IFSEQNO) FROM SCP_PLN_INTERFACE_SEND_H WHERE PLAN_START_YYYYMMDD='{D}' AND PLAN_TYPE='SPE' AND IF_ID='OSSP_OFP0_FP_SHIP_TARGET'", '708')]),
]
