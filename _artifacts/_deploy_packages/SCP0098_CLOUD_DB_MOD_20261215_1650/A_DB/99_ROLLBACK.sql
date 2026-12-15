-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 16:38:24
/* 99_ROLLBACK — 05_BACKUP(ZB_SCP0098_202612151650_*) 기준으로 되돌림: META 행 → GTT 구조 → PKG/코드 원문
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1650 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 16:50
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 * 05_BACKUP 없이 적용했다면 실행하지 말 것(백업 표 없음 → 중단). 권한·시노님은 되돌리지 않음(무해).
 * 실행 계정 확인(R324): 로그인 계정·CURRENT_SCHEMA 가 SCM_MGR 아니거나 필요 권한(CREATE PROCEDURE)이 없으면 STOP 줄 출력 후 변경 전에 멈춤
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
/* 실행 계정·권한 확인 */
DECLARE
    g_user   VARCHAR2(128) := SYS_CONTEXT('USERENV', 'SESSION_USER');
    g_schema VARCHAR2(128) := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
    g_miss   VARCHAR2(1000);
BEGIN
    IF g_user <> 'SCM_MGR' OR g_schema <> 'SCM_MGR' THEN
        DBMS_OUTPUT.PUT_LINE('STOP    실행 계정 ' || g_user || ' · CURRENT_SCHEMA ' || g_schema || ' — SCM_MGR 이 아님');
        DBMS_OUTPUT.PUT_LINE('        조치: SCM_MGR 계정으로 접속해 이 파일을 다시 실행(CURRENT_SCHEMA 만 다르면 ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR 실행 뒤)');
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || g_user || ' / CURRENT_SCHEMA ' || g_schema || ' 가 SCM_MGR 아님 — 변경 전에 멈춤');
    END IF;
    SELECT LISTAGG(R.P, ', ') WITHIN GROUP (ORDER BY R.P) INTO g_miss
      FROM (SELECT 'CREATE PROCEDURE' P FROM DUAL) R
     WHERE NOT EXISTS (SELECT 1 FROM SESSION_PRIVS S WHERE S.PRIVILEGE IN (R.P, REPLACE(R.P, 'CREATE ', 'CREATE ANY ')));
    IF g_miss IS NOT NULL THEN
        DBMS_OUTPUT.PUT_LINE('STOP    권한 없음: ' || g_miss || ' (실행 계정 ' || g_user || ')');
        DBMS_OUTPUT.PUT_LINE('        조치: DBA 가 GRANT ' || g_miss || ' TO SCM_MGR 실행 뒤 이 파일을 다시 실행');
        RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
    END IF;
    IF g_user = 'SCM_MGR' AND g_schema = 'SCM_MGR' AND g_miss IS NULL THEN DBMS_OUTPUT.PUT_LINE('OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE'); END IF;
END;
/

DECLARE
    c_dry CONSTANT BOOLEAN := FALSE;   -- 리허설용(TRUE = 실제 변경 없이 점검만, 끝에 ROLLBACK)
    v CLOB;
    n PLS_INTEGER;
    FUNCTION has(p_tab VARCHAR2) RETURN BOOLEAN IS k PLS_INTEGER;
    BEGIN SELECT COUNT(*) INTO k FROM USER_TABLES WHERE TABLE_NAME = p_tab; RETURN k > 0; END;
    FUNCTION cur_sig(p_tab VARCHAR2) RETURN VARCHAR2 IS
        v VARCHAR2(4000);
    BEGIN
        SELECT LISTAGG(COLUMN_NAME||'|'||DATA_TYPE||'|'||CHAR_LENGTH||'|'||DATA_PRECISION||'|'||DATA_SCALE||'|'||NULLABLE, ';')
                 WITHIN GROUP (ORDER BY COLUMN_ID) INTO v
          FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab;
        RETURN v;
    END;
    PROCEDURE ddl(p_sql CLOB, p_what VARCHAR2) IS
    BEGIN
        IF c_dry THEN DBMS_OUTPUT.PUT_LINE('DRY     ' || p_what || ' (' || DBMS_LOB.GETLENGTH(p_sql) || '자)'); RETURN; END IF;
        EXECUTE IMMEDIATE p_sql; DBMS_OUTPUT.PUT_LINE('DONE    ' || p_what);
    END;
BEGIN
    DECLARE
        g_user   VARCHAR2(128) := SYS_CONTEXT('USERENV', 'SESSION_USER');
        g_schema VARCHAR2(128) := SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA');
        g_miss   VARCHAR2(1000);
    BEGIN
        IF g_user <> 'SCM_MGR' OR g_schema <> 'SCM_MGR' THEN
            DBMS_OUTPUT.PUT_LINE('STOP    실행 계정 ' || g_user || ' · CURRENT_SCHEMA ' || g_schema || ' — SCM_MGR 이 아님');
            DBMS_OUTPUT.PUT_LINE('        조치: SCM_MGR 계정으로 접속해 이 파일을 다시 실행(CURRENT_SCHEMA 만 다르면 ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR 실행 뒤)');
            RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || g_user || ' / CURRENT_SCHEMA ' || g_schema || ' 가 SCM_MGR 아님 — 변경 전에 멈춤');
        END IF;
        SELECT LISTAGG(R.P, ', ') WITHIN GROUP (ORDER BY R.P) INTO g_miss
          FROM (SELECT 'CREATE PROCEDURE' P FROM DUAL) R
         WHERE NOT EXISTS (SELECT 1 FROM SESSION_PRIVS S WHERE S.PRIVILEGE IN (R.P, REPLACE(R.P, 'CREATE ', 'CREATE ANY ')));
        IF g_miss IS NOT NULL THEN
            DBMS_OUTPUT.PUT_LINE('STOP    권한 없음: ' || g_miss || ' (실행 계정 ' || g_user || ')');
            DBMS_OUTPUT.PUT_LINE('        조치: DBA 가 GRANT ' || g_miss || ' TO SCM_MGR 실행 뒤 이 파일을 다시 실행');
            RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
        END IF;
    END;
    IF NOT has('ZB_SCP0098_202612151650_OBJ') THEN RAISE_APPLICATION_ERROR(-20990, '05_BACKUP 표 ZB_SCP0098_202612151650_OBJ 없음 — 되돌릴 기준 없음'); END IF;
    /* 1) META 행 — 패키지 키 범위만 지우고 백업 행을 다시 넣음 */
    IF c_dry THEN ROLLBACK; DBMS_OUTPUT.PUT_LINE('DRY     META ROLLBACK'); ELSE COMMIT; END IF;
    /* 3) 코드 — 백업 때 없던 객체 DROP, 있던 객체는 백업 원문으로 CREATE OR REPLACE (스펙 → 본문 순) */
    SELECT COUNT(*) INTO n FROM ZB_SCP0098_202612151650_OBJ WHERE NAME = 'PKG_SCP0098' AND OBJECT_TYPE IS NOT NULL;
    IF n = 0 THEN
        SELECT COUNT(*) INTO n FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0098' AND OBJECT_TYPE = 'PACKAGE';
        IF n > 0 THEN ddl('DROP PACKAGE PKG_SCP0098', 'DROP PKG_SCP0098 (백업 시 없었음)'); END IF;
    ELSE
        v := NULL;
        FOR r IN (SELECT TEXT FROM ZB_SCP0098_202612151650_SRC WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE' ORDER BY LINE) LOOP v := v || r.TEXT; END LOOP;
        IF v IS NOT NULL THEN ddl('CREATE OR REPLACE ' || v, 'RESTORE PACKAGE PKG_SCP0098'); END IF;
        v := NULL;
        FOR r IN (SELECT TEXT FROM ZB_SCP0098_202612151650_SRC WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP v := v || r.TEXT; END LOOP;
        IF v IS NOT NULL THEN ddl('CREATE OR REPLACE ' || v, 'RESTORE PACKAGE BODY PKG_SCP0098'); END IF;
    END IF;
    DBMS_OUTPUT.PUT_LINE('ROLLBACK 완료' || CASE WHEN c_dry THEN ' (DRY)' END);
END;
/

SELECT OBJECT_NAME, OBJECT_TYPE, STATUS FROM USER_OBJECTS WHERE OBJECT_NAME IN ('PKG_SCP0098') ORDER BY 1, 2;
