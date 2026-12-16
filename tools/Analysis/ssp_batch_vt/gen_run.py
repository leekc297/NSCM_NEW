# -*- coding: utf-8 -*-
"""클라우드 일괄 실행과 증빙 파일(Doc/verify/_common/SSP_BATCH_VT/RUN). 종류 1~3"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vt, gen

RUN = os.path.join(vt.OUT, 'RUN')
os.makedirs(RUN, exist_ok=True)
KN = {1: ('SKIP', '건너뜀'), 2: ('ERROR', '오류'), 3: ('ALERT', '알림')}
R = gen.results()
KNOWN = {'ALLESS-08': 'AS-IS 와 같은 동작', 'SEND-25': 'AS-IS 와 같은 동작', 'SEND-27': 'AS-IS 와 같은 동작', 'SMS-52': '로그 SP 결함(수정 대상 아님)', 'SMS-53': '로그 SP 결함(수정 대상 아님)'}
ALLC = [x for g in vt.GROUPS for x in vt.load(g) if not x.get('skip') and x['kind'] in (1, 2, 3)]


def slot(x):
    w = x.get('when') or ''
    if x['id'] in ('SMS-39', 'SMS-40'):
        return '22'
    if re.fullmatch(r'(09|11|16|22)시', w):
        return w[:2]
    if w.startswith('09:00~09:59'):
        return '09'
    if x['id'] in ('KPI-16', 'KPI-17', 'KPI-18', 'KPI-19', 'KPI-20'):
        return 'MON01' if x['id'] == 'KPI-16' else 'MON'
    return ''


H = """SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 250
SET PAGESIZE 300
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
"""
# 클라우드 SPOOL 저장 폴더(R596). 클라우드에 이미 있는 작업 폴더라 HOST mkdir 없이 열림. 없는 하위 폴더는 SP2-0556 으로 실패해(2026-12-14 회신) 쓰지 않음
SPD = 'C:\\TRANFILE\\RECEIVE\\'


def w(f, s):
    with open(os.path.join(RUN, f), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(gen.wrap(s))


def cut(s, n):
    s = ' '.join(str(s or '').split())
    while len(s.encode('utf8')) > n:
        s = s[:-1]
    return s


# ---------------------------------------------------------------- 01 준비
def prepare():
    setup = open(os.path.join(vt.OUT, '00_SETUP.sql'), encoding='utf8').read()
    setup = setup[setup.index('ALTER SESSION SET CURRENT_SCHEMA'):]
    setup = setup[setup.index('\n') + 1:]
    s = '-- 1. 시험 엔진 설치, 케이스 목록 저장, 실행 전 점검, 문자와 메일 차단. 점검에 걸리면 사유를 보이고 멈춤(차단하지 않음)\n' + H + 'SPOOL ' + SPD + 'SSP_VT_01_PREPARE.log\n' + setup
    s += """
BEGIN
  EXECUTE IMMEDIATE 'CREATE TABLE ZZ_SSPVT_CASE (CASE_ID VARCHAR2(20) PRIMARY KEY, SORT_NO NUMBER, KIND_NO NUMBER, KIND VARCHAR2(10), GRP VARCHAR2(60), SP_NAME VARCHAR2(128), TITLE VARCHAR2(600), LINE_REF VARCHAR2(300), COND VARCHAR2(1000), FORCE_TXT VARCHAR2(1000), EXPECT VARCHAR2(1000), WHEN_TXT VARCHAR2(200), SLOT VARCHAR2(10), INHOUSE VARCHAR2(300))';
EXCEPTION
  WHEN OTHERS THEN IF SQLCODE <> -955 THEN RAISE; END IF;
END;
/
DELETE FROM ZZ_SSPVT_CASE;
"""
    for i, x in enumerate(sorted(ALLC, key=lambda x: (x['kind'], vt.GROUPS.index(x['group']), x['id']))):
        ih = cut(gen.rtext(x, R.get(x['id'])) + (', ' + KNOWN[x['id']] if x['id'] in KNOWN else ''), 290)
        f = [x['id'], i + 1, x['kind'], KN[x['kind']][1], gen.GNAME[x['group']], x['sp'], cut(x['title'], 590), cut(x['line'], 290), cut(x['cond'], 990), cut(x['force'], 990), cut(x['expect'], 990), cut(x.get('when'), 190), slot(x), ih]
        s += 'INSERT INTO ZZ_SSPVT_CASE VALUES (' + '\n, '.join(str(v) if isinstance(v, int) else "'" + v.replace("'", "''") + "'" for v in f) + ');\n'
    sps = sorted({x['sp'] for x in ALLC}); insp = ',\n '.join("'%s'" % p for p in sps)
    s += f"""COMMIT;
SET FEEDBACK ON
PROMPT [점검 1] DB 와 시각
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS DY') AS NOW_DT FROM DUAL;
PROMPT [점검 2] 켜져 있는 잡 중 시험 대상 SP 를 부르는 것. 0건이어야 함
SELECT DISTINCT J.JOB_NAME, J.STATE FROM ALL_SCHEDULER_JOBS J, (SELECT DISTINCT SP_NAME FROM ZZ_SSPVT_CASE) C WHERE J.OWNER = 'SCM_MGR' AND J.ENABLED = 'TRUE' AND INSTR(UPPER(J.JOB_ACTION), C.SP_NAME) > 0;
PROMPT [점검 3] INVALID 프로그램. 0건이어야 함
SELECT OBJECT_NAME, OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND STATUS = 'INVALID' AND OBJECT_TYPE IN ('PROCEDURE', 'PACKAGE', 'PACKAGE BODY') AND OBJECT_NAME IN ('ZZ_SSPVT',
 {insp});
PROMPT [점검 4] 2026-11-30 SP 수정 10개 중 적용되지 않은 것. 0건이어야 함
SELECT C.SP_NAME FROM (SELECT COLUMN_VALUE AS SP_NAME FROM TABLE(SYS.ODCIVARCHAR2LIST('PR_SSP_PLN_FP_SHIP_TARGET_WA', 'PR_SSP_ANL_SHIP_PLAN_40', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF', 'PR_SSP_MAIL_SEND_BOD_REGISTRATION', 'PR_SSP_ANL_SHIP_ERP_DOC_BATCH',
 'PR_SSP_XIF_SCS_PROD_PLAN_R', 'PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R', 'PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R', 'PR_SSP_XIF_SCS_BOX_RSLT_SUM_R', 'PR_SSP_ANL_ESS_SHIP_CONFIRM'))) C
 WHERE NOT EXISTS (SELECT 1 FROM ALL_SOURCE S WHERE S.OWNER = 'SCM_MGR' AND S.NAME = C.SP_NAME AND S.TEXT LIKE ' * 2026.11.30   ZIONEX       %');
PROMPT [점검 5] 원문이 시험 작성 때와 다른 프로그램. 나오면 그 프로그램 케이스는 SRCDIFF 로 남음(멈추지 않음)
"""
    pre = open(os.path.join(vt.OUT, '02_PRECHECK.sql'), encoding='utf8').read()
    i = pre.index('WITH F AS ('); s += pre[i:pre.index(';', i) + 1] + '\n'
    s += """
WHENEVER SQLERROR EXIT FAILURE
DECLARE
  N NUMBER;
  PROCEDURE STOP_IF(P NUMBER, M VARCHAR2) IS BEGIN IF P > 0 THEN RAISE_APPLICATION_ERROR(-20900, '[중지] ' || M || ' ' || P || '건. 해결하고 이 파일을 다시 실행'); END IF; END;
BEGIN
  SELECT COUNT(*) INTO N FROM DUAL WHERE SYS_CONTEXT('USERENV', 'DB_NAME') LIKE 'OCGSCMP%'; STOP_IF(N, '운영 DB');
  SELECT COUNT(*) INTO N FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'ZZ_SSPVT'; STOP_IF(N, '시험 엔진 컴파일 오류');
  SELECT COUNT(DISTINCT J.JOB_NAME) INTO N FROM ALL_SCHEDULER_JOBS J, (SELECT DISTINCT SP_NAME FROM ZZ_SSPVT_CASE) C WHERE J.OWNER = 'SCM_MGR' AND J.ENABLED = 'TRUE' AND INSTR(UPPER(J.JOB_ACTION), C.SP_NAME) > 0; STOP_IF(N, '점검 2 켜져 있는 잡');
  SELECT COUNT(*) INTO N FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND STATUS = 'INVALID' AND OBJECT_TYPE = 'PROCEDURE' AND OBJECT_NAME IN (SELECT SP_NAME FROM ZZ_SSPVT_CASE); STOP_IF(N, '점검 3 INVALID 프로그램');
  SELECT 10 - COUNT(DISTINCT NAME) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TEXT LIKE ' * 2026.11.30   ZIONEX       %' AND NAME IN ('PR_SSP_PLN_FP_SHIP_TARGET_WA', 'PR_SSP_ANL_SHIP_PLAN_40', 'PR_SSP_ANL_SHIP_PLAN_CUTOFF', 'PR_SSP_MAIL_SEND_BOD_REGISTRATION', 'PR_SSP_ANL_SHIP_ERP_DOC_BATCH',
    'PR_SSP_XIF_SCS_PROD_PLAN_R', 'PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R', 'PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R', 'PR_SSP_XIF_SCS_BOX_RSLT_SUM_R', 'PR_SSP_ANL_ESS_SHIP_CONFIRM'); STOP_IF(N, '점검 4 SP 수정 미적용');
  ZZ_SSPVT.P_RESTORE_ALL;
  ZZ_SSPVT.P_BLOCK;
  DBMS_OUTPUT.PUT_LINE('[준비 완료] 다음 = 02_RUN_1_SKIP.sql');
END;
/
WHENEVER SQLERROR CONTINUE
SELECT 'SMS' AS KIND, COUNT(*) AS ACTIVE_CNT FROM SCM_ADM_RECIPIENT_LIST WHERE CATEGORY_ID IN (45, 52, 57, 67, 75, 106) AND VALID_YN = 'Y'
UNION ALL
SELECT 'LOOKUP', COUNT(*) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE VALID_YN = 'Y' AND LOOKUP_TYPE IN ('SPEED_CALL_CATEGORY_ID', 'WARNING_MAIL_SEND', 'WARNING_MAIL_SEND_40', 'SHIP_REQ_DEL_MAIL_SEND', 'WARNING_MAIL_SEND_SCSBOH_40', 'SHIP_PLAN_INTER_COM_MAIL_SEND');
SPOOL OFF
"""
    w('01_PREPARE.sql', s)


GUARD = """
WHENEVER SQLERROR EXIT FAILURE
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ZZ_SSPVT_LEDGER WHERE CASE_ID = 'BLOCK' AND STATUS = 'RAN';
  IF N = 0 THEN RAISE_APPLICATION_ERROR(-20900, '[중지] 문자, 메일이 차단되지 않음. 01_PREPARE.sql 먼저 실행'); END IF;
  ZZ_SSPVT.P_RESTORE_ALL;
  ZZ_SSPVT.G_RERUN := 'N';
END;
/
WHENEVER SQLERROR CONTINUE
"""
TAIL = """
PROMPT
PROMPT === 이 파일 케이스의 판정 건수
SELECT C.KIND, NVL(L.RESULT, '미실행') AS RESULT, COUNT(*) AS CNT
  FROM ZZ_SSPVT_CASE C LEFT JOIN ZZ_SSPVT_LEDGER L ON L.CASE_ID = C.CASE_ID AND L.RUN_NO = (SELECT MAX(M.RUN_NO) FROM ZZ_SSPVT_LEDGER M WHERE M.CASE_ID = C.CASE_ID)
 WHERE %s
 GROUP BY C.KIND, NVL(L.RESULT, '미실행') ORDER BY 1, 2;
PROMPT === 원복하지 않은 케이스(0건이어야 함. BLOCK 은 발송 차단)
SELECT CASE_ID, STATUS FROM ZZ_SSPVT_LEDGER WHERE STATUS IN ('RUNNING', 'RAN') AND CASE_ID <> 'BLOCK';
SPOOL OFF
"""


def runfile(f, head, cs, cond):
    s = f"-- {head}. 케이스 {len(cs)}건을 차례로 실행하고 건마다 바로 되돌림. 오류가 나도 다음 케이스로 넘어감. 오늘 PASS 한 케이스는 다시 실행하지 않음(멈췄으면 이 파일을 다시 실행)\n" + H + f'SPOOL {SPD}SSP_VT_{f[:-4]}.log\n' + GUARD
    for i, x in enumerate(cs):
        b = vt.block(x); assert b.startswith('BEGIN\n')
        b = f"BEGIN\n  IF ZZ_SSPVT.F_DONE('{x['id']}') THEN DBMS_OUTPUT.PUT_LINE('[오늘 PASS, 건너뜀] {x['id']}'); RETURN; END IF;\n" + b[6:]
        s += f"\nPROMPT ({i + 1}/{len(cs)}) {x['id']}\n" + gen.case_head(x) + b + f"\n/\nBEGIN\n  ZZ_SSPVT.P_RESTORE('{x['id']}');\nEND;\n/\n"
    w(f, s + TAIL % cond)


# ---------------------------------------------------------------- 증빙
HTML = r"""-- 증빙 HTML(%(KN)s). 화면 출력이 C:\TRANFILE\RECEIVE\SSP_VT_EVIDENCE_%(K)s_%(E)s.html 로 저장됨. 브라우저에서 열어 PDF 로 저장
""" + H.replace('SET LINESIZE 250', 'SET LINESIZE 32767').replace('SET PAGESIZE 300', 'SET PAGESIZE 0') + r"""
SET TERMOUT OFF
SPOOL C:\TRANFILE\RECEIVE\SSP_VT_EVIDENCE_%(K)s_%(E)s.html
DECLARE
  V VARCHAR2(32767); N NUMBER := 0; DB VARCHAR2(100);
  PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;
  FUNCTION E(P VARCHAR2) RETURN VARCHAR2 IS
  BEGIN RETURN REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(SUBSTR(P, 1, 1500), '&', '&' || 'amp;'), '<', '&' || 'lt;'), '>', '&' || 'gt;'), CHR(13)), CHR(10), ' '); END;
  FUNCTION ST(P VARCHAR2) RETURN VARCHAR2 IS
  BEGIN RETURN CASE P WHEN 'PASS' THEN 'PASS' WHEN 'FAIL' THEN 'FAIL' WHEN 'NODATA' THEN 'NODATA(대상 없음)' WHEN 'SRCDIFF' THEN 'SRCDIFF(원문 다름)' WHEN 'ABORT' THEN 'ABORT(중지)' ELSE NVL(P, '미실행') END; END;
  PROCEDURE TR(H VARCHAR2, P VARCHAR2) IS BEGIN W('<tr><th>' || H || '</th><td>' || E(NVL(P, '-')) || '</td></tr>'); END;
BEGIN
  DB := SYS_CONTEXT('USERENV', 'DB_NAME');
  W('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>SSP BATCH VALIDATION 증빙 %(KN)s</title><style>');
  W('body{font-family:"Malgun Gothic",sans-serif;font-size:12px;margin:24px;color:#222}h1{font-size:20px}h2{font-size:15px;margin:28px 0 6px;border-top:2px solid #333;padding-top:8px}h3{font-size:12px;margin:10px 0 3px}');
  W('table{border-collapse:collapse;width:100%%;margin-bottom:6px;table-layout:fixed}th,td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top;word-break:break-all}th{background:#f0f0f0}table.k th{width:130px}');
  W('.PASS{color:#0a6b2b;font-weight:bold}.FAIL,.ABORT{color:#b00020;font-weight:bold}.NODATA,.SRCDIFF{color:#8a5a00;font-weight:bold}.c{page-break-inside:avoid}</style></head><body>');
  W('<h1>SSP BATCH JOB VALIDATION 증빙: %(K)s. %(KN)s</h1><p>DB ' || DB || ', 작성 ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') || '</p>');
  W('<h3>판정 건수</h3><table><tr><th>판정</th><th>건수</th></tr>');
  FOR R IN (SELECT NVL(L.RESULT, '미실행') AS RES, COUNT(*) AS CNT FROM ZZ_SSPVT_CASE C LEFT JOIN (%(PICK)s) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = %(K)s GROUP BY NVL(L.RESULT, '미실행') ORDER BY 1) LOOP
    W('<tr><td>' || ST(R.RES) || '</td><td>' || R.CNT || '</td></tr>');
  END LOOP;
  W('</table><h3>케이스 목록</h3><table><tr><th style="width:80px">번호</th><th style="width:230px">SP</th><th>내용</th><th style="width:120px">판정</th><th style="width:130px">실행 시각</th><th style="width:70px">원복 차이</th><th style="width:170px">사내 결과(2026-11-30)</th></tr>');
  FOR R IN (SELECT C.*, L.RUN_NO, L.RESULT, L.START_DT, (SELECT SUM(B.DIFF_CNT) FROM ZZ_SSPVT_BK B WHERE B.CASE_ID = C.CASE_ID AND B.RUN_NO = L.RUN_NO AND B.DIFF_CNT IS NOT NULL) AS DF
              FROM ZZ_SSPVT_CASE C LEFT JOIN (%(PICK)s) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = %(K)s ORDER BY C.SORT_NO) LOOP
    W('<tr><td>' || R.CASE_ID || '</td><td>' || E(R.SP_NAME) || '</td><td>' || E(R.TITLE) || '</td><td class="' || R.RESULT || '">' || ST(R.RESULT) || '</td><td>' || TO_CHAR(R.START_DT, 'YYYY-MM-DD HH24:MI:SS') || '</td><td>' || R.DF || '</td><td>' || E(R.INHOUSE) || '</td></tr>');
  END LOOP;
  W('</table>');
  FOR R IN (SELECT C.*, L.RUN_NO, L.RESULT, L.STATUS, L.RUN_ERR, L.OUT_MSG, L.NOTE, L.T0, L.START_DT, L.END_DT, L.RESTORE_DT, L.MODE_CD
              FROM ZZ_SSPVT_CASE C LEFT JOIN (%(PICK)s) L ON L.CASE_ID = C.CASE_ID WHERE C.KIND_NO = %(K)s ORDER BY C.SORT_NO) LOOP
    W('<div class="c"><h2>' || R.CASE_ID || ' ' || E(R.TITLE) || ' <span class="' || R.RESULT || '">' || ST(R.RESULT) || '</span></h2><table class="k">');
    TR('SP', R.SP_NAME); TR('조건(원문 줄)', R.COND || ' (' || R.LINE_REF || ')'); TR('데이터 변경', R.FORCE_TXT); TR('기대 결과', R.EXPECT);
    IF R.WHEN_TXT IS NOT NULL THEN TR('실행 가능 시각', R.WHEN_TXT); END IF;
    IF R.RUN_NO IS NULL THEN W('</table></div>'); CONTINUE; END IF;
    TR('실행', TO_CHAR(R.START_DT, 'YYYY-MM-DD HH24:MI:SS') || ' ~ ' || TO_CHAR(R.END_DT, 'HH24:MI:SS') || ', ' || R.RUN_NO || '회차');
    TR('배치 예외', R.RUN_ERR); IF R.OUT_MSG IS NOT NULL THEN TR('OUT 메시지', R.OUT_MSG); END IF; IF R.NOTE IS NOT NULL THEN TR('비고', R.NOTE); END IF;
    W('</table>');
    N := 0;
    FOR X IN (SELECT DT, KIND, NAME, ACTUAL FROM ZZ_SSPVT_LOG WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO AND KIND IN ('VAR', 'DML', 'RUN') ORDER BY SEQ) LOOP
      IF N = 0 THEN W('<h3>실행 순서</h3><table><tr><th style="width:70px">시각</th><th style="width:70px">구분</th><th>문장</th><th style="width:30%%">결과</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || TO_CHAR(X.DT, 'HH24:MI:SS') || '</td><td>' || CASE X.KIND WHEN 'VAR' THEN '대상' WHEN 'DML' THEN '데이터 변경' ELSE '배치 실행' END || '</td><td>' || E(X.NAME) || '</td><td>' || E(CASE WHEN X.KIND = 'DML' THEN X.ACTUAL || '건' ELSE X.ACTUAL END) || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    N := 0;
    FOR X IN (SELECT NAME, EXPECT, ACTUAL, RESULT FROM ZZ_SSPVT_LOG WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO AND KIND = 'CHECK' ORDER BY SEQ) LOOP
      IF N = 0 THEN W('<h3>확인</h3><table><tr><th>확인 항목</th><th>기대</th><th>결과</th><th style="width:60px">판정</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || E(X.NAME) || '</td><td>' || E(X.EXPECT) || '</td><td>' || E(X.ACTUAL) || '</td><td class="' || X.RESULT || '">' || X.RESULT || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    IF R.T0 IS NOT NULL THEN
      N := 0;
      FOR X IN (SELECT * FROM (SELECT CREATION_DATE, PROGRAM_NAME, LOG_TYPE, SUBSTR(LOG_MESSAGE, 1, 400) AS MSG, SUBSTR(SQL_ERR_MSG, 1, 300) AS EM FROM SCM_SYS_LOG_BATCH
                 WHERE CREATION_DATE BETWEEN R.T0 AND R.END_DT AND (PROGRAM_NAME = R.SP_NAME OR UPPER(LOG_TYPE) = 'ERROR' OR PROGRAM_NAME = 'SCM_ADM_SMS_SEND_BATCH') ORDER BY CREATION_DATE) WHERE ROWNUM <= 30) LOOP
        IF N = 0 THEN W('<h3>배치 로그 SCM_SYS_LOG_BATCH (실행 구간, 30행까지)</h3><table><tr><th style="width:70px">시각</th><th style="width:230px">프로그램</th><th style="width:60px">구분</th><th>내용</th></tr>'); END IF; N := N + 1;
        W('<tr><td>' || TO_CHAR(X.CREATION_DATE, 'HH24:MI:SS') || '</td><td>' || E(X.PROGRAM_NAME) || '</td><td>' || E(X.LOG_TYPE) || '</td><td>' || E(X.MSG || ' ' || X.EM) || '</td></tr>');
      END LOOP;
      W(CASE WHEN N > 0 THEN '</table>' ELSE '<h3>배치 로그 SCM_SYS_LOG_BATCH</h3><p>실행 구간 로그 0행</p>' END);
    END IF;
    N := 0;
    FOR X IN (SELECT TAB, CNT, DIFF_CNT FROM ZZ_SSPVT_BK WHERE CASE_ID = R.CASE_ID AND RUN_NO = R.RUN_NO ORDER BY N) LOOP
      IF N = 0 THEN W('<h3>원복 (' || NVL(TO_CHAR(R.RESTORE_DT, 'HH24:MI:SS'), '원복 전') || ')</h3><table><tr><th>테이블</th><th style="width:120px">백업 건수</th><th style="width:120px">원복 뒤 차이</th></tr>'); END IF; N := N + 1;
      W('<tr><td>' || E(X.TAB) || '</td><td>' || X.CNT || '</td><td>' || NVL(TO_CHAR(X.DIFF_CNT), '변경 없음') || '</td></tr>');
    END LOOP;
    IF N > 0 THEN W('</table>'); END IF;
    W('</div>');
  END LOOP;
  W('</body></html>');
END;
/
SPOOL OFF
SET TERMOUT ON
PROMPT 저장: SSP_VT_EVIDENCE_%(K)s_%(E)s.html
"""
# 판정이 있는 실행을 먼저, 그중 마지막 실행
PICK = "SELECT * FROM (SELECT Z.*, ROW_NUMBER() OVER (PARTITION BY Z.CASE_ID ORDER BY CASE WHEN Z.RESULT IN ('PASS', 'FAIL') THEN 0 ELSE 1 END, Z.RUN_NO DESC) AS RN FROM ZZ_SSPVT_LEDGER Z WHERE Z.CASE_ID <> 'BLOCK') WHERE RN = 1"


def main():
    for f in os.listdir(RUN):
        if f.endswith('.sql'):
            os.remove(os.path.join(RUN, f))
    prepare()
    cnt = {}
    for k, (e, n) in KN.items():
        cs = [x for x in ALLC if x['kind'] == k and not slot(x)]
        cnt[k] = len(cs)
        runfile('%02d_RUN_%d_%s.sql' % (k + 1, k, e), '%d. %s' % (k, n), cs, "C.KIND_NO = %d AND C.SLOT IS NULL" % k)
    for t, lab in (('09', '09:00 ~ 09:59'), ('11', '11:00 ~ 11:59'), ('16', '16:00 ~ 16:59'), ('22', '22:00 ~ 22:59'), ('MON', '월요일 06시 ~ 21시'), ('MON01', '월요일 01시')):
        cs = [x for x in ALLC if slot(x) == t]; cnt[t] = len(cs)
        runfile('05_RUN_TIME_%s.sql' % t, '시각 조건 케이스, 실행 시각 ' + lab, cs, "C.SLOT = '%s'" % t)
    for k, (e, n) in KN.items():
        w('06_EVIDENCE_%d_%s.sql' % (k, e), HTML % dict(K=k, E=e, KN=n, PICK=PICK))
    w('06_EVIDENCE_LIST.sql', '-- 증빙 목록(표). 결과 표를 Excel 로 내려받는 용도\n' + H + f"""SET FEEDBACK ON
PROMPT 1. 종류별 판정 건수
SELECT C.KIND_NO || '. ' || C.KIND AS KIND, NVL(L.RESULT, '미실행') AS RESULT, COUNT(*) AS CNT FROM ZZ_SSPVT_CASE C LEFT JOIN ({PICK}) L ON L.CASE_ID = C.CASE_ID GROUP BY C.KIND_NO || '. ' || C.KIND, NVL(L.RESULT, '미실행') ORDER BY 1, 2;
PROMPT 2. 케이스별 결과
SELECT C.KIND_NO || '. ' || C.KIND AS KIND, C.CASE_ID, C.GRP, C.SP_NAME, C.TITLE, C.COND, C.LINE_REF, C.FORCE_TXT, C.EXPECT, NVL(L.RESULT, '미실행') AS RESULT, TO_CHAR(L.START_DT, 'YYYY-MM-DD HH24:MI:SS') AS START_DT, L.RUN_ERR, L.OUT_MSG
     , (SELECT SUM(B.DIFF_CNT) FROM ZZ_SSPVT_BK B WHERE B.CASE_ID = C.CASE_ID AND B.RUN_NO = L.RUN_NO) AS RESTORE_DIFF, L.NOTE, C.WHEN_TXT, C.INHOUSE
  FROM ZZ_SSPVT_CASE C LEFT JOIN ({PICK}) L ON L.CASE_ID = C.CASE_ID ORDER BY C.SORT_NO;
PROMPT 3. 확인 항목별 기대와 결과
SELECT C.KIND, C.CASE_ID, G.SEQ, G.NAME, G.EXPECT, G.ACTUAL, G.RESULT FROM ZZ_SSPVT_CASE C JOIN ({PICK}) L ON L.CASE_ID = C.CASE_ID JOIN ZZ_SSPVT_LOG G ON G.CASE_ID = L.CASE_ID AND G.RUN_NO = L.RUN_NO WHERE G.KIND = 'CHECK' ORDER BY C.SORT_NO, G.SEQ;
PROMPT 4. PASS 가 아닌 케이스
SELECT C.KIND, C.CASE_ID, C.TITLE, NVL(L.RESULT, '미실행') AS RESULT, L.NOTE, C.WHEN_TXT, C.INHOUSE FROM ZZ_SSPVT_CASE C LEFT JOIN ({PICK}) L ON L.CASE_ID = C.CASE_ID WHERE NVL(L.RESULT, '-') <> 'PASS' ORDER BY C.SORT_NO;
""")
    w('07_FINISH.sql', '-- 남은 케이스 원복, 문자와 메일 차단 해제\n' + H + """
WHENEVER SQLERROR EXIT FAILURE
BEGIN
  ZZ_SSPVT.P_RESTORE_ALL;
  ZZ_SSPVT.P_UNBLOCK;
END;
/
SET FEEDBACK ON
PROMPT 원복하지 않은 것. 0건이어야 함
SELECT CASE_ID, STATUS FROM ZZ_SSPVT_LEDGER WHERE STATUS IN ('RUNNING', 'RAN');
PROMPT 원복 차이가 있는 케이스. 0건이어야 함
SELECT CASE_ID, RUN_NO, TAB, DIFF_CNT FROM ZZ_SSPVT_BK WHERE DIFF_CNT > 0;
PROMPT 전체 건수가 달라진 케이스(백업 범위 밖 행 또는 같은 시간의 다른 작업). 나오면 확인
SELECT CASE_ID, RUN_NO, SUBSTR(NOTE, 1, 200) AS NOTE FROM ZZ_SSPVT_LEDGER WHERE NOTE LIKE '%전체 건수 다름%';
""")
    w('00_RUN_ALL.sql', '-- 준비부터 종류 1, 2, 3 실행, 증빙까지 한 번에. 같은 폴더에서 실행. 문자와 메일 차단은 남으므로 시각 조건 파일까지 끝난 뒤 07_FINISH.sql 실행\n' + '\n'.join('@@' + f for f in ('01_PREPARE.sql', '02_RUN_1_SKIP.sql', '03_RUN_2_ERROR.sql', '04_RUN_3_ALERT.sql', '06_EVIDENCE_1_SKIP.sql', '06_EVIDENCE_2_ERROR.sql', '06_EVIDENCE_3_ALERT.sql')) + '\nPROMPT 끝. 문자와 메일 차단 중. 시각 조건 파일(05_RUN_TIME_*)을 실행한 뒤 증빙을 다시 만들고 07_FINISH.sql 실행\n')
    print(cnt, sum(cnt.values()), len(ALLC))


if __name__ == '__main__':
    main()
