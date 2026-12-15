# -*- coding: utf-8 -*-
import re, os, sys
B=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/s8/'
P=r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0049_CLOUD_DB_MOD_20261215_1700/A_DB/'
os.makedirs(P,exist_ok=True)
old=open(B+'old_ltyrs.txt',encoding='utf-8').read(); new=open(B+'new_ltyrs.txt',encoding='utf-8').read()
assert '~' not in old+new and len(old.encode())<32000 and len(new.encode())<32000
MK='[E20261215-SCP0049LTYRS]'; assert new.count(MK)==2 and old.count(MK)==0
LDL, FET = sys.argv[1], sys.argv[2]
def lit(s):  # q 리터럴을 줄마다 나눠 || CHR(10) || 로 이음(한 줄 길이, 줄 끝 공백 보존)
    parts=s.split('\n'); assert parts[-1]==''
    return '\n        || '.join("q'~%s~' || CHR(10)"%p for p in parts[:-1])
def script(kind):
    a_old,a_new,expect_from,expect_to,tag = (old,new,0,2,'APPLY') if kind=='apply' else (new,old,2,0,'ROLLBACK')
    head = ('-- 42_PKG_SCP0049_LTYRS (2026-12-15 17:00 · 빈 값 조건 N 일 때 LTY_RESULT 복사 적재를 없애고 데이터 합치기가 LTY 표를 바로 읽게 바꿈)\n' if kind=='apply'
            else '-- 97_ROLLBACK_LTYRS (2026-12-15 17:00 · 42_PKG_SCP0049_LTYRS 되돌리기)\n')
    head += '-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=%s) FETCHED=%s\n'%(LDL,FET)
    if kind=='apply':
        head += """/* 대상 : P_GET_CAPA 의 'LTY 최종 결과 테이블 생성' ELSE 갈래(빈 값 조건 N)와 바로 뒤 '데이터 합치기' 문장의 LTY_RESULT 읽기 1곳
 * 변경 전 : 빈 값 조건 N 이면 GT_SCP0049_LTY_NX 를 GT_SCP0049_LTY_RESULT 로 그대로 복사(사업부 81 109,693행)한 뒤 데이터 합치기가 LTY_RESULT 를 읽음
 *           화면 호출마다 복사 적재가 생기고, 다음 호출 시작 때 같은 행 수를 지움
 * 변경 후 : ELSE 갈래는 NULL. 데이터 합치기는 빈 값 조건 Y 면 LTY_RESULT, 아니면 LTY 표를 읽음. 변경 표시 [E20261215-SCP0049LTYRS] 2곳
 * 두 표 칸 구성(이름, 형식, 길이, 자리수)이 다르면 바꾸지 않고 멈춤(-20018)
 * 사내 결과 : 조건 10개 결과 해시 같음. 시간은 00_README.md
 * 이번 변경 표시 2건이면 SKIP. 바꿀 문장이 1곳이 아니면 중단(1530 패키지 _NX 표 이름 바꿈이 먼저 있어야 함). 컴파일 오류면 원문 복원
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 결과 = DBMS_OUTPUT 의 SKIP / APPLY 줄
 * PKG_SCP0049 를 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(-20016)
 * 되돌리기 = 97_ROLLBACK_LTYRS.sql
 */
"""
    else:
        head += """/* 42_PKG_SCP0049_LTYRS 가 바꾼 두 곳을 원래 문장(LTY_RESULT 복사 적재, LTY_RESULT 읽기)으로 되돌림. 변경 표시 [E20261215-SCP0049LTYRS] 0건이면 SKIP
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전). 컴파일 오류면 원문 복원
 */
"""
    done_cnt = expect_to
    body = """SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_old   VARCHAR2(32767);
    v_rep   VARCHAR2(32767);
    v_p     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '%(MK)s';
    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + LENGTH(t);
        END LOOP;
        RETURN n;
    END;
BEGIN
    IF SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단. 클라우드에 PACKAGE BODY PKG_SCP0049 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_cnt := cnt(v_src, c_mk);
    IF v_cnt = %(DONE)d THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 변경 표시 ' || v_cnt || '건. 이미 %(SKIPMSG)s. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> %(FROM)d THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(%(FROM)d 또는 %(DONE)d 기대). 원문 무변경');
    END IF;
    SELECT COUNT(*) INTO v_cnt FROM (
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'GT_SCP0049_LTY_NX'
        MINUS
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'GT_SCP0049_LTY_RESULT');
    SELECT v_cnt + COUNT(*) INTO v_cnt FROM (
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'GT_SCP0049_LTY_RESULT'
        MINUS
        SELECT COLUMN_NAME, DATA_TYPE, DATA_LENGTH, DATA_PRECISION, DATA_SCALE FROM USER_TAB_COLUMNS WHERE TABLE_NAME = 'GT_SCP0049_LTY_NX');
    IF v_cnt <> 0 THEN
        RAISE_APPLICATION_ERROR(-20018, '중단. GT_SCP0049_LTY_NX 와 GT_SCP0049_LTY_RESULT 칸 구성 차이 ' || v_cnt || '건. 원문 무변경');
    END IF;
    v_old := %(OLD)s;
    v_rep := %(NEW)s;
    v_cnt := cnt(v_src, v_old);
    IF v_cnt <> 1 THEN
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 LTY 결과 적재, 데이터 합치기 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_src, v_old);
    v_new := SUBSTR(v_src, 1, v_p - 1) || v_rep || SUBSTR(v_src, v_p + LENGTH(v_old));
    IF cnt(v_new, c_mk) <> %(DONE)d OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) - LENGTH(v_old) + LENGTH(v_rep) THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(변경 표시 %(DONE)d, 길이). 원문 무변경');
    END IF;
    BEGIN
        v_cnt := 0;
        FOR a IN (SELECT A.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
                   WHERE A.OWNER = 'SCM_MGR' AND A.OBJECT = 'PKG_SCP0049' AND A.SID <> TO_NUMBER(SYS_CONTEXT('USERENV', 'SID'))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60) LOOP
            v_cnt := v_cnt + 1;
            DBMS_OUTPUT.PUT_LINE('  60초 넘게 실행 중인 세션 SID ' || a.SID || ' ' || a.USERNAME || ' ' || a.STATUS || ' ' || a.LAST_CALL_ET || '초 · ' || a.MACHINE || ' · ' || a.PROGRAM);
        END LOOP;
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('  사용 세션 확인 못함 ' || SQLERRM || '. 그대로 진행');
        v_cnt := 0;
    END;
    IF v_cnt > 0 THEN
        RAISE_APPLICATION_ERROR(-20016, '중단. PKG_SCP0049 를 60초 넘게 실행 중인 세션 ' || v_cnt || '개. 그 세션이 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴. 아래 STATUS 검사에서 판정하고 원문 복원
    END;
    SELECT STATUS INTO v_st FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> %(TAG)s PACKAGE BODY PKG_SCP0049 · 변경 표시 %(DONE)d건 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
""" % dict(MK=MK, DONE=done_cnt, FROM=expect_from, OLD=lit(a_old), NEW=lit(a_new), TAG=tag, SKIPMSG=('반영' if kind=='apply' else '되돌림'))
    return head+body
def corp(s):
    s=s.replace("SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR ","")
    s=s.replace("FROM USER_SOURCE WHERE ","FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND ")
    s=re.sub(r"FROM USER_(OBJECTS|ERRORS|TAB_COLUMNS) WHERE ",r"FROM ALL_\1 WHERE OWNER = 'SCM_MGR' AND ",s)
    assert not re.search(r'\bUSER_(SOURCE|OBJECTS|ERRORS|TAB_COLUMNS)\b',s); return s
os.makedirs(B+'selftest42',exist_ok=True)
for kind,name in (('apply','42_PKG_SCP0049_LTYRS.sql'),('rb','97_ROLLBACK_LTYRS.sql')):
    s=script(kind); open(P+name,'w',encoding='utf-8').write(s); open(B+'selftest42/'+name,'w',encoding='utf-8').write(corp(s)); print(name,len(s))
