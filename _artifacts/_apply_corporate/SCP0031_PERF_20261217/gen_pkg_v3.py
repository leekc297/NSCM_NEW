"""SCP0031_PERF_CLOUD_20261217_V3 생성(gen_pkg_v2.py 기반).
클라우드 본문을 v2 적용본(body_after.sql)과 공백, 한글을 뺀 줄 해시로 비교하고(1줄 머리는 뺌),
같으면 v3 본문(body_v3.sql) 전체로 교체함. 다르면 바꾸지 않고 첫 차이 줄을 보임.
사용: python gen_pkg_v3.py            → 클라우드 패키지
      python gen_pkg_v3.py selftest   → 이름만 바꾼 자체 시험본(selftest_v3)
"""
import io, os, sys, re
import oracledb
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics'); import ora
_u, _p, _d = ora.conn_info(); CON = oracledb.connect(user=_u, password=_p, dsn=_d); CUR = CON.cursor()

before = io.open(D + 'body_after.sql', encoding='utf-8').read().replace('\r', '').rstrip('\n').split('\n')
after = io.open(D + 'body_v3.sql', encoding='utf-8').read().replace('\r', '').rstrip('\n')

# FRESH-GATE: 생성 직전 사내 DB 원문을 다시 읽어 사내 적용본(body_v3)과 같은지 확인
CUR.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0031' and type='PACKAGE BODY' order by line")
_db = ''.join(x[0] for x in CUR).replace('\r', '').rstrip()
assert _db == after.rstrip(), 'FRESH-GATE 불일치: 사내 DB 본문이 body_v3 와 다름'
CUR.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0031' and object_type='PACKAGE BODY'")
DDL_NOW = CUR.fetchone()[0]
print('FRESH-GATE 통과, 사내 LAST_DDL', DDL_NOW)

NORM = "REGEXP_REPLACE(CONVERT(%s, 'US7ASCII'), '\\s')"
HASHF = "DBMS_UTILITY.GET_HASH_VALUE(%s, 1, 1073741823)"


def line_hashes(lines):
    """DB 에서 클라우드 스크립트와 같은 식으로 줄 해시를 구함. 빈 줄(정규화 뒤 NULL)은 뺌."""
    t = CUR.arrayvar(str, lines, 4000)
    h = CUR.arrayvar(int, len(lines))
    CUR.execute("""DECLARE V VARCHAR2(4000); BEGIN
        FOR I IN 1 .. :NN LOOP
            V := """ + NORM % ':T(I)' + """;
            IF V IS NULL THEN :H(I) := -1; ELSE :H(I) := """ + HASHF % 'V' + """; END IF;
        END LOOP; END;""", T=t, H=h, NN=len(lines))
    out = []
    for i, x in enumerate(h.getvalue(), 1):
        if x != -1 and i > 1:
            out.append('%d:%d' % (i, x))
    return out


def lits(text, maxb=20000):
    """줄 경계로 나눠 각 조각을 q'~...~' 1개(UTF-8 20000 바이트 이하)로."""
    assert '~' not in text
    parts, cur, size = [], [], 0
    for ln in text.split('\n'):
        b = len((ln + '\n').encode('utf-8'))
        if cur and size + b > maxb:
            parts.append('\n'.join(cur) + '\n'); cur, size = [], 0
        cur.append(ln); size += b
    if cur:
        parts.append('\n'.join(cur) + '\n')
    return parts


def clob_build(var, text):
    return ''.join("    DBMS_LOB.APPEND(%s, TO_CLOB(REPLACE(q'~%s~', CHR(13))));\n" % (var, p) for p in lits(text))


def exp_build(tokens):
    """줄 해시 목록. 한 줄 50개(SQL*Plus 줄 길이 제한 4999 자 아래), 조각 20000 바이트 이하. 줄바꿈은 읽을 때 지움."""
    rows = [','.join(tokens[i:i + 50]) + ',' for i in range(0, len(tokens), 50)]
    return clob_build('V_EXP', '\n'.join(rows)) + "        V_EXP := REPLACE(REPLACE(V_EXP, CHR(13)), CHR(10));\n"


def gen(pkg, zb, outdir, spool_pfx, title):
    os.makedirs(outdir, exist_ok=True)
    ren = (lambda s: re.sub(r'\bPKG_SCP0031\b', pkg, s)) if pkg != 'PKG_SCP0031' else (lambda s: s)
    b_lines = [ren(x) for x in before]
    a_text = ren(after)
    exp = line_hashes(b_lines)
    n_after = len(a_text.split('\n'))
    print(pkg, '사내 원문 줄', len(b_lines), '비교 줄(빈 줄 뺌)', len(exp), '적용본 줄', n_after)
    TAG = '[E20261217-SCP0031RANK]'
    STAMP = "-- SOURCE-FRESH: SCM_MGR.PKG_SCP0031 PACKAGE BODY LAST_DDL=%s FETCHED=2026-12-17 DB=ZIOUI1 (적용본 1829줄, 비교 기준 v2 적용본 1826줄 LAST_DDL 2026-12-17 17:19:54)\n" % DDL_NOW
    SET = "SET DEFINE OFF\nSET ECHO OFF\nSET FEEDBACK OFF\nSET SQLBLANKLINES ON\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nSET TRIMSPOOL ON\nWHENEVER SQLERROR CONTINUE\n"
    HDR = r"""'^\s*PACKAGE\s+BODY\s+("?SCM_MGR"?\s*\.\s*)?"?%s"?'""" % pkg
    COMMON_DECL = """    ORG CLOB;
    V_EXP CLOB;
    V_BODY CLOB;
    N NUMBER;
    V VARCHAR2(4000);
    TYPE T_N IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    TYPE T_S IS TABLE OF VARCHAR2(4000) INDEX BY PLS_INTEGER;
    E_LN T_N; E_H T_N; C_LN T_N; C_H T_N; C_TX T_S;
    NE PLS_INTEGER := 0; NC PLS_INTEGER := 0; K PLS_INTEGER := 0;
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
    -- 사내 원문 줄 해시(빈 줄 뺌)와 클라우드 본문 줄 해시를 차례로 비교. K = 첫 차이 위치, 0 = 같음
    PROCEDURE CMP IS
        P PLS_INTEGER := 1; Q PLS_INTEGER; T VARCHAR2(40);
    BEGIN
        DBMS_LOB.CREATETEMPORARY(V_EXP, TRUE);
""" + exp_build(exp) + """        LOOP
            Q := DBMS_LOB.INSTR(V_EXP, ',', P);
            EXIT WHEN NVL(Q, 0) = 0;
            T := DBMS_LOB.SUBSTR(V_EXP, Q - P, P);
            NE := NE + 1;
            E_LN(NE) := TO_NUMBER(SUBSTR(T, 1, INSTR(T, ':') - 1));
            E_H(NE) := TO_NUMBER(SUBSTR(T, INSTR(T, ':') + 1));
            P := Q + 1;
        END LOOP;
        DBMS_LOB.CREATETEMPORARY(ORG, TRUE);
        FOR R IN (SELECT LINE, TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '""" + pkg + """' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
            DBMS_LOB.WRITEAPPEND(ORG, LENGTH(R.TEXT), R.TEXT);
            V := CASE WHEN R.LINE = 1 THEN NULL ELSE """ + NORM % 'R.TEXT' + """ END;
            IF V IS NOT NULL THEN
                NC := NC + 1; C_LN(NC) := R.LINE; C_H(NC) := """ + HASHF % 'V' + """; C_TX(NC) := SUBSTR(R.TEXT, 1, 300);
            END IF;
        END LOOP;
        FOR I IN 1 .. GREATEST(NE, NC) LOOP
            IF I > NE OR I > NC THEN K := I; EXIT; END IF;
            IF E_H(I) <> C_H(I) THEN K := I; EXIT; END IF;
        END LOOP;
    END;
    PROCEDURE SHOW_DIFF(P_TAG VARCHAR2) IS
    BEGIN
        W('VQ|' || P_TAG || '|v2 적용본과 비교|다름|첫 차이 클라우드 ' || CASE WHEN K <= NC THEN TO_CHAR(C_LN(K)) || '줄' ELSE '본문 끝' END
          || '|v2 적용본 ' || CASE WHEN K <= NE THEN TO_CHAR(E_LN(K)) || '줄' ELSE '본문 끝' END
          || '|비교 줄 클라우드 ' || NC || ', 사내 ' || NE);
        FOR I IN K .. LEAST(K + 4, NC) LOOP
            W('VQ|' || P_TAG || '|클라우드 ' || C_LN(I) || '줄|' || REPLACE(REPLACE(C_TX(I), CHR(10)), CHR(13)));
        END LOOP;
    END;
"""
    MARK = "    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '%s' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '%s') > 0;\n" % (pkg, TAG)
    HEAD = lambda t: "    W('VQ|HEAD|SCP0031|%s|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|스키마 ' || SYS_CONTEXT('USERENV','CURRENT_SCHEMA') || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));\n" % t
    STATUS = """    FOR R IN (SELECT OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '%s' ORDER BY 1) LOOP
        W('VQ|%%s|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
""" % pkg

    p00 = ("-- SCP0031_PERF_CLOUD_20261217_V3 00_PRECHECK v3 (조회만 함, DB 에 쓰지 않음)\n" + STAMP +
           "-- 클라우드 PKG_SCP0031 본문을 v2 적용본과 줄 단위로 비교(공백, 한글, 1줄 머리 뺌). 같으면 10_PATCH 가 적용됨\n" + SET +
           "SPOOL %s_00_PRECHECK_20261217_V3.log\nDECLARE\n" % spool_pfx + COMMON_DECL + "BEGIN\n" + HEAD('PERF_V3_00') +
           STATUS.replace('%s', 'P1') + MARK +
           "    W('VQ|P2|이번 변경 표시 줄|' || N || '줄|0줄 = v3 적용 전, 2줄 = v3 적용됨');\n"
           "    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '%s' AND TYPE = 'PACKAGE BODY';\n" % pkg +
           "    W('VQ|P2|BODY 줄|' || N || '줄|v2 1826줄, v3 1829줄');\n"
           "    CMP;\n"
           "    IF K = 0 THEN W('VQ|P3|v2 적용본과 비교|같음|비교 줄 ' || NC || '|10_PATCH 적용 가능');\n"
           "    ELSE SHOW_DIFF('P3'); END IF;\n"
           "    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));\nEND;\n/\nSPOOL OFF\n")

    p10 = ("-- SCP0031_PERF_CLOUD_20261217_V3 10_PATCH v3\n" + STAMP + """-- PKG_SCP0031 메인 조회(P_SCP0031_GET_GLOBAL_PSI): 품목, Nick Name 조건이 빈 조회에서 세트 표(GT_SCP0031_RANK, GT_SCP0031_ITEM) 만들기를 건너뜀
-- 세트 표는 품목, Nick Name 조건이 있는 분기에서만 읽음. 사내 조건 3건 결과 해시 일치
-- 클라우드 본문을 v2 적용본과 줄 단위로 비교(공백, 한글, 1줄 머리 뺌). 같으면 v3 전체(1829줄)로 교체
-- 이미 적용됨(변경 표시 2줄)이면 건너뜀. 다르면 ORA-20012 로 멈추고 바꾼 객체 0개, 첫 차이 줄 5줄을 보임. 컴파일 오류면 원문으로 되돌리고 ORA-20013
""" + SET + "SPOOL %s_10_PATCH_20261217_V3.log\nDECLARE\n" % spool_pfx + COMMON_DECL + "BEGIN\n" + HEAD('PERF_V3_10') + MARK +
           """    IF N > 0 THEN
        W('VQ|D1|[건너뜀] 이미 적용됨(변경 표시 ' || N || '줄). 바꾼 객체 0개');
    ELSE
        CMP;
        IF K <> 0 THEN
            SHOW_DIFF('D1');
            RAISE_APPLICATION_ERROR(-20012, '클라우드 본문이 v2 적용본과 다름. 바꾼 객체 0개. VQ|D1 줄 전체를 회신');
        END IF;
        W('VQ|D1|v2 적용본과 비교|같음|비교 줄 ' || NC);
        SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '""" + zb + """';
        IF N = 0 THEN
            EXECUTE IMMEDIATE 'CREATE TABLE SCM_MGR.""" + zb + """ (OBJ_NAME VARCHAR2(128) PRIMARY KEY, LAST_DDL DATE, SAVED_AT DATE, SRC CLOB)';
        END IF;
        EXECUTE IMMEDIATE 'INSERT INTO SCM_MGR.""" + zb + """ (OBJ_NAME, LAST_DDL, SAVED_AT, SRC)
            SELECT ''""" + pkg + """'', (SELECT LAST_DDL_TIME FROM ALL_OBJECTS WHERE OWNER = ''SCM_MGR'' AND OBJECT_TYPE = ''PACKAGE BODY'' AND OBJECT_NAME = ''""" + pkg + """''), SYSDATE, :1
              FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM SCM_MGR.""" + zb + """ WHERE OBJ_NAME = ''""" + pkg + """'')' USING ORG;
        COMMIT;
        W('VQ|D1|보관|SCM_MGR.""" + zb + """');
        DBMS_LOB.CREATETEMPORARY(V_BODY, TRUE);
""" + clob_build('V_BODY', a_text) + """        V_BODY := REGEXP_REPLACE(V_BODY, """ + HDR + """, 'PACKAGE BODY SCM_MGR.""" + pkg + """', 1, 1, 'i');
        ORG := REGEXP_REPLACE(ORG, """ + HDR + """, 'PACKAGE BODY SCM_MGR.""" + pkg + """', 1, 1, 'i');
        BEGIN
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || V_BODY;
            W('VQ|D1|[적용] """ + pkg + """ PACKAGE BODY 전체 교체(""" + str(n_after) + """줄)');
        EXCEPTION WHEN OTHERS THEN
            IF SQLCODE <> -24344 THEN RAISE; END IF;
            EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || ORG;
            RAISE_APPLICATION_ERROR(-20013, '컴파일 오류, 원문으로 되돌림. 이 줄을 회신');
        END;
    END IF;
""" + STATUS.replace('%s', 'D2') +
           "    SELECT COUNT(*) INTO N FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = '%s';\n" % pkg +
           "    W('VQ|D2|컴파일 오류|' || N || '건|0건이어야 함');\n" + MARK +
           "    W('VQ|D2|이번 변경 표시 줄|' || N || '줄|2줄이어야 함');\n"
           "    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '%s' AND TYPE = 'PACKAGE BODY';\n" % pkg +
           "    W('VQ|D2|BODY 줄|' || N || '줄|%d줄이어야 함');\n" % n_after +
           "    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));\nEND;\n/\nSPOOL OFF\n")

    p90 = ("-- SCP0031_PERF_CLOUD_20261217_V3 90_VERIFY v3 (조회만 함, DB 에 쓰지 않음. 화면과 같이 임시 표만 채움)\n"
           "-- 10_PATCH 전에 1번, 뒤에 1번 실행. 사업부 81, 82 별 화면 최근 호출 조건으로 메인 조회를 1번씩 실행해 시간, 행 수, 결과 해시를 보임\n"
           "-- 조회 조건 = 화면 호출 기록(SCM_COM_SQL_LOG)의 사업부별 가장 최근 값. 기록이 없는 사업부는 건너뜀\n" + SET.replace("SET SQLBLANKLINES ON\n", "") +
           "SPOOL %s_90_VERIFY_20261217_V3.log APPEND\n" % spool_pfx + """DECLARE
    N NUMBER; T0 NUMBER; P NUMBER;
    R1 SYS_REFCURSOR; R2 SYS_REFCURSOR;
    TYPE T_ARG IS TABLE OF VARCHAR2(400) INDEX BY PLS_INTEGER;
    A T_ARG;
    TYPE T_DIV IS TABLE OF VARCHAR2(20);
    V_DIV T_DIV := T_DIV('81', '82');
    V_TXT VARCHAR2(4000); V_ET VARCHAR2(20);
    PROCEDURE W(P_TXT VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(SUBSTR(P_TXT, 1, 32000)); END;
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
""" + HEAD('PERF_V3_90') + STATUS.replace('%s', 'V1') + MARK +
           """    W('VQ|V1|이번 변경 표시 줄|' || N || '줄|0줄 = v3 적용 전 측정, 2줄 = v3 적용 뒤 측정');
    FOR I IN 1 .. V_DIV.COUNT LOOP
        V_TXT := NULL;
        BEGIN
            SELECT TXT, ET INTO V_TXT, V_ET FROM (
                SELECT DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1) TXT, TO_CHAR(EXECUTE_TIME, 'MM-DD HH24:MI:SS') ET
                  FROM SCM_MGR.SCM_COM_SQL_LOG
                 WHERE LOG_SEQ > (SELECT MAX(LOG_SEQ) FROM SCM_MGR.SCM_COM_SQL_LOG) - 300000
                   AND SQL_ID = 'com.lgcns.nscm.callProc'
                   AND DBMS_LOB.INSTR(SQL_TEXT, 'P_SCP0031_GET_GLOBAL_PSI') > 0
                   AND REGEXP_SUBSTR(DBMS_LOB.SUBSTR(SQL_TEXT, 600, 1), '''([^'']*)''', 1, 3, NULL, 1) = V_DIV(I)
                 ORDER BY LOG_SEQ DESC) WHERE ROWNUM = 1;
        EXCEPTION WHEN NO_DATA_FOUND THEN NULL;
        END;
        IF V_TXT IS NULL THEN
            W('VQ|V2|사업부 ' || V_DIV(I) || '|화면 호출 기록 없음|건너뜀');
        ELSE
            A.DELETE;
            FOR J IN 1 .. 16 LOOP A(J) := REGEXP_SUBSTR(V_TXT, '''([^'']*)''', 1, J, NULL, 1); END LOOP;
            W('VQ|V2|사업부 ' || V_DIV(I) || '|조건|화면 호출 ' || V_ET || '|기간 ' || A(1) || '~' || A(2) || '|계획 ' || A(8) || ' ' || A(9) || ' 차수 ' || A(10) || '|' || A(14));
            BEGIN
                T0 := DBMS_UTILITY.GET_TIME;
                SCM_MGR.""" + pkg + """.P_SCP0031_GET_GLOBAL_PSI(A(1), A(2), A(3), A(4), A(5), A(6), A(7), A(8), A(9), A(10), A(11), A(12), 'VQ_CHECK', A(14), A(15), A(16), R1, R2);
                P := (DBMS_UTILITY.GET_TIME - T0) / 100;
                CLOSE R2;
                DECLARE NR NUMBER; HS NUMBER; FS NUMBER;
                BEGIN
                    F(R1, NR, HS, FS);
                    W('VQ|V2|사업부 ' || V_DIV(I) || '|프로시저 ' || TO_CHAR(P, 'FM9990.00') || '초|결과 받기 ' || TO_CHAR(FS, 'FM9990.00') || '초|' || NR || '행|해시 ' || HS);
                END;
            EXCEPTION WHEN OTHERS THEN W('VQ|V2|사업부 ' || V_DIV(I) || '|오류|' || SQLERRM);
            END;
        END IF;
    END LOOP;
    FOR R IN (SELECT * FROM (SELECT Q.PROGRAM_LINE# LN, Q.SQL_ID, Q.CHILD_NUMBER CH, Q.EXECUTIONS EX,
                                    ROUND(Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) SEC, ROUND(Q.USER_IO_WAIT_TIME / GREATEST(Q.EXECUTIONS, 1) / 1E6, 2) IO,
                                    ROUND(Q.DISK_READS / GREATEST(Q.EXECUTIONS, 1)) RD, ROUND(Q.BUFFER_GETS / GREATEST(Q.EXECUTIONS, 1)) BUF,
                                    CASE WHEN Q.SQL_TEXT LIKE 'WITH XGID%' THEN '변경 후 결과 문장' WHEN Q.SQL_TEXT LIKE 'SELECT CASE WHEN A.BOD_ID%' THEN '변경 전 결과 문장' ELSE '-' END KND
                               FROM V$SQL Q, ALL_OBJECTS O
                              WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = '""" + pkg + """' AND O.OBJECT_TYPE = 'PACKAGE BODY'
                                AND Q.PROGRAM_ID = O.OBJECT_ID AND Q.EXECUTIONS > 0 AND Q.LAST_ACTIVE_TIME > SYSDATE - 1 / 48
                              ORDER BY Q.ELAPSED_TIME / GREATEST(Q.EXECUTIONS, 1) DESC) WHERE ROWNUM <= 8) LOOP
        W('VQ|V3|' || R.LN || '줄|' || R.KND || '|' || R.SQL_ID || ' #' || R.CH || '|실행 ' || R.EX || '|1번 ' || R.SEC || '초|디스크 대기 ' || R.IO || '초|디스크 블록 ' || R.RD || '|버퍼 ' || R.BUF);
    END LOOP;
    ROLLBACK;
    W('VQ|END|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
END;
/
SPOOL OFF
""")

    p99 = ("-- SCP0031_PERF_CLOUD_20261217_V3 99_ROLLBACK v3\n"
           "-- 보관 표 %s 의 원문으로 %s PACKAGE BODY 를 되돌림. 보관 원문이 없으면 아무것도 바꾸지 않음\n" % (zb, pkg) + SET.replace("SET SQLBLANKLINES ON\n", "") +
           "SPOOL %s_99_ROLLBACK_20261217_V3.log\n" % spool_pfx + """DECLARE
    N NUMBER := 0;
    V_SRC CLOB;
BEGIN
    DBMS_OUTPUT.PUT_LINE('VQ|HEAD|SCP0031|PERF_V3_99|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));
    SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '""" + zb + """';
    IF N = 0 THEN DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌릴 것 없음] 보관 표 없음'); RETURN; END IF;
    BEGIN
        EXECUTE IMMEDIATE 'SELECT SRC FROM SCM_MGR.""" + zb + """ WHERE OBJ_NAME = ''""" + pkg + """''' INTO V_SRC;
    EXCEPTION WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌릴 것 없음] 보관 원문 없음'); RETURN;
    END;
    V_SRC := REGEXP_REPLACE(V_SRC, """ + HDR + """, 'PACKAGE BODY SCM_MGR.""" + pkg + """', 1, 1, 'i');
    EXECUTE IMMEDIATE TO_CLOB('CREATE OR REPLACE ') || V_SRC;
    DBMS_OUTPUT.PUT_LINE('VQ|B1|[되돌림] """ + pkg + """ PACKAGE BODY');
    FOR R IN (SELECT STATUS, TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '""" + pkg + """' AND OBJECT_TYPE = 'PACKAGE BODY') LOOP
        DBMS_OUTPUT.PUT_LINE('VQ|B2|' || R.STATUS || '|LAST_DDL ' || R.DDL);
    END LOOP;
    SELECT COUNT(*) INTO N FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = '""" + pkg + """' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '""" + TAG + """') > 0;
    DBMS_OUTPUT.PUT_LINE('VQ|B2|이번 변경 표시 줄|' || N || '줄|0줄이어야 함');
END;
/
SPOOL OFF
""")
    for name, body in [('00_PRECHECK', p00), ('10_PATCH', p10), ('90_VERIFY', p90), ('99_ROLLBACK', p99)]:
        io.open(outdir + name + '.sql', 'w', encoding='utf-8', newline='\r\n').write(body)
        print('작성', outdir + name + '.sql', len(body.encode('utf-8')), '바이트')


if 'selftest' in sys.argv:
    gen('PKG_SCP0031_T', 'ZB_SCP0031_PERFT3_20261217', D + 'selftest_v3/', 'T_SCP0031_PERF', 'T')
else:
    gen('PKG_SCP0031', 'ZB_SCP0031_PERF3_20261217',
        r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0031_PERF_CLOUD_20261217_V3/A_DB/', 'SCP0031_PERF', '')
