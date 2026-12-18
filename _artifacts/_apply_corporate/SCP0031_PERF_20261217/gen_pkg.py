import io, os
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
O = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217/A_DB/'
os.makedirs(O, exist_ok=True)
b = io.open(D + 'body_before.sql', encoding='utf-8').read().replace('\r', '').split('\n')
a = io.open(D + 'body_after.sql', encoding='utf-8').read().replace('\r', '').split('\n')
H = [((1409, 1412), (1409, 1468)), ((1467, 1678), (1523, 1682))]
bs = '\n'.join(b)
# FRESH-GATE: 생성 직전 사내 DB 원문을 다시 읽어 사내 적용본(body_after)과 같은지 확인
import sys, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics'); import ora
_u, _p, _d = ora.conn_info(); _c = oracledb.connect(user=_u, password=_p, dsn=_d).cursor()
_c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0031' and type='PACKAGE BODY' order by line")
_db = ''.join(x[0] for x in _c).replace('\r', '').rstrip()
assert _db == '\n'.join(a).rstrip(), 'FRESH-GATE 불일치: 사내 DB 본문이 body_after 와 다름'
_c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0031' and object_type='PACKAGE BODY'")
print('FRESH-GATE 통과, 사내 LAST_DDL', _c.fetchone()[0])
HK = []
for (bo, be), (ao, ae) in H:
    o = '\n'.join(b[bo:be]); n = '\n'.join(a[ao:ae])
    assert bs.count(o) == 1 and '~' not in o + n
    HK.append((o, n))
r = bs
for o, n in HK:
    r = r.replace(o, n)
assert r == '\n'.join(a)
TAG = '[E20261217-SCP0031PIVOT]'
STAMP = "-- SOURCE-FRESH: SCM_MGR.PKG_SCP0031 PACKAGE BODY LAST_DDL=2026-12-08 13:31:24 FETCHED=2026-12-17 16:50 DB=ZIOUI1\n"
SET = "SET DEFINE OFF\nSET ECHO OFF\nSET FEEDBACK OFF\nSET SQLBLANKLINES ON\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nSET TRIMSPOOL ON\nWHENEVER SQLERROR CONTINUE\n"
SRCLOAD = """    DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
    FOR R IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
    END LOOP;
    SRC := REPLACE(ORG, CHR(13));
"""
DECL = ''
for i, (o, n) in enumerate(HK, 1):
    DECL += "    V_OLD%d CLOB := REPLACE(q'~%s~', CHR(13));\n" % (i, o)
DECL_NEW = ''
for i, (o, n) in enumerate(HK, 1):
    DECL_NEW += "    V_NEW%d CLOB := REPLACE(q'~%s~', CHR(13));\n" % (i, n)
CNT = """    FUNCTION CNT(P_SRC CLOB, P_PAT CLOB) RETURN NUMBER IS
    BEGIN
        IF DBMS_LOB.INSTR(P_SRC, P_PAT, 1, 2) > 0 THEN RETURN 2; END IF;
        IF DBMS_LOB.INSTR(P_SRC, P_PAT, 1, 1) > 0 THEN RETURN 1; END IF;
        RETURN 0;
    END;
"""
p00 = "-- SCP0031_PERF_CLOUD_20261217 00_PRECHECK v1 (조회만 함, DB 에 쓰지 않음)\n" + STAMP + SET + \
    "SPOOL SCP0031_PERF_00_PRECHECK_20261217.log\nDECLARE\n    ORG CLOB;\n    SRC CLOB;\n    N NUMBER;\n" + DECL + \
    "    PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;\n" + CNT + """BEGIN
    W('VQ|HEAD|SCP0031|PERF_00|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' ORDER BY 1) LOOP
        W('VQ|P1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL || '|사내 BODY 2026-12-08 13:31:24');
    END LOOP;
""" + SRCLOAD + """    W('VQ|P2|바꿀 구간 1 결과 문장 머리|' || CNT(SRC, V_OLD1) || '곳|적용 전 1곳');
    W('VQ|P2|바꿀 구간 2 주/일/월 피벗 원천|' || CNT(SRC, V_OLD2) || '곳|적용 전 1곳');
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '""" + TAG + """') > 0;
    W('VQ|P2|이번 변경 표시 줄|' || N || '줄|0줄 = 적용 전, 4줄 = 적용됨');
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY';
    W('VQ|P3|BODY 줄|' || N || '줄|사내 적용 전 1822줄, 적용 뒤 1826줄');
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
"""
p10 = "-- SCP0031_PERF_CLOUD_20261217 10_PATCH v1\n" + STAMP + """-- PKG_SCP0031 메인 조회(P_SCP0031_GET_GLOBAL_PSI) 결과 문장 2구간 변경
-- 변경 전: 임시 표 행(사내 82 기준 1,694,124행)을 일/주/월 3배로 늘려(3,791,100행) 피벗하고, 같은 번호 표를 2번 만듦
-- 변경 후: 일 행은 그대로, 주/월 행은 먼저 합산해 붙임(2,022,000행). 번호 표는 WITH 로 1번만 만듦. 결과 행, 값, 순서 같음. 색인 변경 없음
-- 이미 있으면 건너뜀. 바꿀 구간이 각 1곳이 아니면 ORA-20012 로 멈추고 바꾼 객체 0개. 컴파일 오류면 원문으로 되돌리고 ORA-20013
""" + SET + "SPOOL SCP0031_PERF_10_PATCH_20261217.log\nDECLARE\n    ORG CLOB;\n    SRC CLOB;\n    N NUMBER;\n" + DECL + DECL_NEW + \
    "    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P_TXT); END;\n" + CNT + """BEGIN
    W('VQ|HEAD|SCP0031|PERF_10|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
""" + SRCLOAD + """    IF DBMS_LOB.INSTR(SRC, '""" + TAG + """') > 0 THEN
        W('VQ|D1|[건너뜀] 이미 적용됨. 바꾼 객체 0개');
    ELSE
        IF CNT(SRC, V_OLD1) <> 1 OR CNT(SRC, V_OLD2) <> 1 THEN
            RAISE_APPLICATION_ERROR(-20012, '바꿀 구간이 각 1곳이 아님. 바꾼 객체 0개. 00_PRECHECK 결과를 회신');
        END IF;
        SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP0031_PERF_20261217';
        IF N = 0 THEN
            EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.ZB_SCP0031_PERF_20261217 (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
        END IF;
        EXECUTE IMMEDIATE 'INSERT INTO SCM_MGR.ZB_SCP0031_PERF_20261217 (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
            SELECT ''PKG_SCP0031'', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = ''SCM_MGR'' AND OBJECT_TYPE = ''PACKAGE BODY'' AND OBJECT_NAME = ''PKG_SCP0031''), SYSDATE, :1
              FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.ZB_SCP0031_PERF_20261217 WHERE OBJ_NAME = ''PKG_SCP0031'')' USING ORG;
        COMMIT;
        SRC := REPLACE(SRC, V_OLD1, V_NEW1);
        SRC := REPLACE(SRC, V_OLD2, V_NEW2);
        BEGIN
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || SRC;
            W('VQ|D1|[적용] PKG_SCP0031 PACKAGE BODY 결과 문장 2구간');
        EXCEPTION WHEN OTHERS THEN
            IF SQLCODE <> -24344 THEN RAISE; END IF;
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
            RAISE_APPLICATION_ERROR(-20013, '컴파일 오류, 원문으로 되돌림. 이 줄을 회신');
        END;
    END IF;
    FOR R IN (SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY') LOOP
        W('VQ|D2|PACKAGE BODY|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
    SELECT COUNT(*) INTO N FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031';
    W('VQ|D2|컴파일 오류|' || N || '건');
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '""" + TAG + """') > 0;
    W('VQ|D2|이번 변경 표시 줄|' || N || '줄|4줄이어야 함');
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
"""
p90 = """-- SCP0031_PERF_CLOUD_20261217 90_VERIFY v1 (조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)
-- 10_PATCH 전에 1번, 뒤에 1번 실행. 메인 조회를 사업부 81, 82 로 2번씩 실행해 시간, 행 수, 결과 해시를 보이고 결과 문장 실행 통계를 보임
-- 조회 조건 = 사내 화면 조회 기록과 같음(기간 20261116~20271114, 계획 시작 20261116, 계획 유형 FN, 81 차수 3, 82 차수 1, DAILY)
-- 클라우드에 해당 계획이 없으면 V2 행 수가 0행으로 나옴. 이때 V0 줄의 최근 계획으로 아래 V_PLAN, V_SEQ81, V_SEQ82 값을 바꿔 다시 실행
""" + SET.replace("SET SQLBLANKLINES ON\n", "") + """SPOOL SCP0031_PERF_90_VERIFY_20261217.log APPEND
DECLARE
    V_FROM   VARCHAR2(8) := '20261116';
    V_TO     VARCHAR2(8) := '20271114';
    V_PLAN   VARCHAR2(8) := '20261116';
    V_TYPE   VARCHAR2(10) := 'FN';
    V_SEQ81  VARCHAR2(5) := '3';
    V_SEQ82  VARCHAR2(5) := '1';
    T0 NUMBER; P NUMBER; N NUMBER;
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    TYPE T_ARG IS TABLE OF VARCHAR2(20);
    V_ARG T_ARG := T_ARG('81', '82');
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P_TXT); END;
    PROCEDURE F(P_RC IN OUT SYS_REFCURSOR, P_ROWS OUT NUMBER, P_HASH OUT NUMBER, P_SEC OUT NUMBER) IS
        C INTEGER; CNT INTEGER; D DBMS_SQL.DESC_TAB; V VARCHAR2(4000); S VARCHAR2(32767); X NUMBER := DBMS_UTILITY.GET_TIME;
    BEGIN
        C := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        DBMS_SQL.DESCRIBE_COLUMNS(C, CNT, D);
        FOR I IN 1 .. CNT LOOP DBMS_SQL.DEFINE_COLUMN(C, I, V, 4000); END LOOP;
        P_ROWS := 0; P_HASH := 0;
        WHILE DBMS_SQL.FETCH_ROWS(C) > 0 LOOP
            S := NULL;
            FOR I IN 1 .. CNT LOOP DBMS_SQL.COLUMN_VALUE(C, I, V); S := SUBSTR(S || '|' || V, 1, 32000); END LOOP;
            P_ROWS := P_ROWS + 1;
            P_HASH := MOD(P_HASH + P_ROWS * DBMS_UTILITY.GET_HASH_VALUE(S, 0, 1073741824), 1000000000000);
        END LOOP;
        DBMS_SQL.CLOSE_CURSOR(C);
        P_SEC := (DBMS_UTILITY.GET_TIME - X) / 100;
    END;
BEGIN
    W('VQ|HEAD|SCP0031|PERF_90|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    FOR R IN (SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY') LOOP
        W('VQ|V1|PACKAGE BODY|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0031' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '""" + TAG + """') > 0;
    W('VQ|V1|이번 변경 표시 줄|' || N || '줄|0줄 = 적용 전 측정, 4줄 = 적용 뒤 측정');
    FOR I IN 1 .. V_ARG.COUNT LOOP
        FOR K IN 1 .. 2 LOOP
            BEGIN
                T0 := DBMS_UTILITY.GET_TIME;
                SCM_MGR.PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI(V_FROM, V_TO, V_ARG(I), NULL, NULL, NULL, NULL, V_PLAN, V_TYPE,
                    CASE V_ARG(I) WHEN '81' THEN V_SEQ81 ELSE V_SEQ82 END, 'SCP0031', 'Global PSI', 'VQ_CHECK', 'DAILY', 'Y', 'F', R1, R2);
                P := (DBMS_UTILITY.GET_TIME - T0) / 100;
                CLOSE R2;
                DECLARE NR NUMBER; HS NUMBER; FS NUMBER;
                BEGIN
                    F(R1, NR, HS, FS);
                    W('VQ|V2|사업부 ' || V_ARG(I) || '|' || K || '회차|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|결과 받기 ' || TO_CHAR(FS, 'FM9990.00') || '초|' || NR || '행|해시 ' || HS);
                END;
            EXCEPTION WHEN OTHERS THEN W('VQ|V2|사업부 ' || V_ARG(I) || '|' || K || '회차|오류|' || SQLERRM);
            END;
        END LOOP;
    END LOOP;
    FOR R IN (SELECT * FROM (SELECT Q.SQL_ID, Q.CHILD_NUMBER CH, Q.PLAN_HASH_VALUE PHV, Q.EXECUTIONS EX,
                                    ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) SEC, ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IO,
                                    ROUND(Q.DISK_READS / GREATEST(Q.EXECUTIONS, 1)) RD, ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF,
                                    CASE WHEN Q.SQL_TEXT LIKE 'WITH XGID%' THEN '변경 후' ELSE '변경 전' END KND
                               FROM V$SQL Q, ALL_OBJECTS O
                              WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SCP0031' AND O.OBJECT_TYPE = 'PACKAGE BODY'
                                AND Q.PROGRAM_ID = O.OBJECT_ID AND Q.EXECUTIONS > 0
                                AND (Q.SQL_TEXT LIKE 'WITH XGID%' OR Q.SQL_TEXT LIKE 'SELECT CASE WHEN A.BOD_ID%')
                              ORDER BY Q.LAST_ACTIVE_TIME DESC) WHERE ROWNUM <= 6) LOOP
        W('VQ|V3|결과 문장|' || R.KND || '|' || R.SQL_ID || ' #' || R.CH || '|PHV ' || R.PHV || '|실행 ' || R.EX || '|1번 ' || R.SEC || '초|디스크 대기 ' || R.IO || '초|디스크 블록 ' || R.RD || '|버퍼 ' || R.BUF);
    END LOOP;
    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
"""
p99 = """-- SCP0031_PERF_CLOUD_20261217 99_ROLLBACK v1
-- 보관 표 ZB_SCP0031_PERF_20261217 의 원문으로 PKG_SCP0031 PACKAGE BODY 를 되돌림. 보관 원문이 없으면 아무것도 바꾸지 않음
""" + SET.replace("SET SQLBLANKLINES ON\n", "") + """SPOOL SCP0031_PERF_99_ROLLBACK_20261217.log
DECLARE
    N NUMBER := 0;
    V_SRC CLOB;
BEGIN
    DBMS_OUTPUT.PUT_LINE('VQ|HEAD|SCP0031|PERF_99|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = 'ZB_SCP0031_PERF_20261217';
    IF N = 0 THEN DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌릴 것 없음] 보관 표 없음'); RETURN; END IF;
    BEGIN
        EXECUTE IMMEDIATE 'SELECT SRC FROM SCM_MGR.ZB_SCP0031_PERF_20261217 WHERE OBJ_NAME = ''PKG_SCP0031''' INTO V_SRC;
    EXCEPTION WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌릴 것 없음] 보관 원문 없음'); RETURN;
    END;
    EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || V_SRC;
    DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌림] PKG_SCP0031 PACKAGE BODY');
    FOR R IN (SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0031' AND OBJECT_TYPE = 'PACKAGE BODY') LOOP
        DBMS_OUTPUT.PUT_LINE('VQ|B2|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
END;
/
SPOOL OFF
"""
for nm, s in [('00_PRECHECK', p00), ('10_PATCH', p10), ('90_VERIFY', p90), ('99_ROLLBACK', p99)]:
    io.open(O + nm + '.sql', 'w', encoding='utf-8', newline='\r\n').write(s)
print('ok', [len(o) for o, n in HK], [len(n) for o, n in HK])
