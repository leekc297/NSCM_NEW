-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 16:38:24
/* 05_BACKUP_CLOUD — 적용 전 클라우드 현재 상태 보관(표 이름 ZB_SCP0098_202612151650_*). 이미 있으면 건너뜀(첫 백업 유지)
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1650 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 16:50
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 * 99_ROLLBACK 이 이 백업으로 PKG 원문·GTT 구조·META 행을 되돌린다. 확인 끝나면 README 의 정리 SQL 로 ZB 표 삭제
 * 실행 계정 확인(R324): 로그인 계정·CURRENT_SCHEMA 가 SCM_MGR 아니거나 필요 권한(CREATE TABLE)이 없으면 STOP 줄 출력 후 변경 전에 멈춤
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
      FROM (SELECT 'CREATE TABLE' P FROM DUAL) R
     WHERE NOT EXISTS (SELECT 1 FROM SESSION_PRIVS S WHERE S.PRIVILEGE IN (R.P, REPLACE(R.P, 'CREATE ', 'CREATE ANY ')));
    IF g_miss IS NOT NULL THEN
        DBMS_OUTPUT.PUT_LINE('STOP    권한 없음: ' || g_miss || ' (실행 계정 ' || g_user || ')');
        DBMS_OUTPUT.PUT_LINE('        조치: DBA 가 GRANT ' || g_miss || ' TO SCM_MGR 실행 뒤 이 파일을 다시 실행');
        RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
    END IF;
    IF g_user = 'SCM_MGR' AND g_schema = 'SCM_MGR' AND g_miss IS NULL THEN DBMS_OUTPUT.PUT_LINE('OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE TABLE'); END IF;
END;
/

DECLARE
    v CLOB;
    PROCEDURE mk(p_tab VARCHAR2, p_sql CLOB) IS n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM USER_TABLES WHERE TABLE_NAME = p_tab;
        IF n > 0 THEN DBMS_OUTPUT.PUT_LINE('SKIP    ' || p_tab || ' (이미 백업됨 — 첫 백업 유지)'); RETURN; END IF;
        EXECUTE IMMEDIATE p_sql;
        DBMS_OUTPUT.PUT_LINE('BACKUP  ' || p_tab);
    END;
    /* 영구 테이블 행 보관(10_DDL 타입 변경·줄임이 원 컬럼을 DROP 하기 전 원래 값). 행 수가 p_max 넘으면 보관 안 함 */
    PROCEDURE mkd(p_zb VARCHAR2, p_tab VARCHAR2, p_max NUMBER) IS n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM USER_TABLES WHERE TABLE_NAME = p_zb;
        IF n > 0 THEN DBMS_OUTPUT.PUT_LINE('SKIP    ' || p_zb || ' (이미 백업됨 — 첫 백업 유지)'); RETURN; END IF;
        SELECT COUNT(*) INTO n FROM USER_TABLES WHERE TABLE_NAME = p_tab;
        IF n = 0 THEN DBMS_OUTPUT.PUT_LINE('NODATA  ' || p_tab || ' (클라우드에 없음 — 데이터 보관 대상 없음)'); RETURN; END IF;
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || p_tab INTO n;
        IF n > p_max THEN
            DBMS_OUTPUT.PUT_LINE('WARN    ' || p_tab || ' ' || n || '행 > 보관 상한 ' || p_max || '행 — 데이터 보관 안 함. 10_DDL 타입 변경 전에 따로 백업');
            RETURN;
        END IF;
        EXECUTE IMMEDIATE 'CREATE TABLE ' || p_zb || ' AS SELECT * FROM ' || p_tab;
        DBMS_OUTPUT.PUT_LINE('BACKUP  ' || p_zb || ' (' || p_tab || ' ' || n || '행)');
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('WARN    ' || p_tab || ' 데이터 보관 실패 ' || SQLERRM || ' — 10_DDL 타입 변경 전에 따로 백업');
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
          FROM (SELECT 'CREATE TABLE' P FROM DUAL) R
         WHERE NOT EXISTS (SELECT 1 FROM SESSION_PRIVS S WHERE S.PRIVILEGE IN (R.P, REPLACE(R.P, 'CREATE ', 'CREATE ANY ')));
        IF g_miss IS NOT NULL THEN
            DBMS_OUTPUT.PUT_LINE('STOP    권한 없음: ' || g_miss || ' (실행 계정 ' || g_user || ')');
            DBMS_OUTPUT.PUT_LINE('        조치: DBA 가 GRANT ' || g_miss || ' TO SCM_MGR 실행 뒤 이 파일을 다시 실행');
            RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
        END IF;
    END;
    v := NULL;
    v := v || q'~CREATE TABLE ZB_SCP0098_202612151650_OBJ AS SELECT E.NAME, O.OBJECT_TYPE, O.STATUS FROM (SELECT 'PKG_SCP0098' NAME FROM DUAL) E LEFT JOIN USER_OBJECTS O ON O.OBJECT_NAME = E.NAME AND O.OBJECT_TYPE IN ('PACKAGE','PACKAGE BODY','PROCEDURE','FUNCTION','TYPE','TYPE BODY','VIEW','TABLE','SEQUENCE')~';
    mk('ZB_SCP0098_202612151650_OBJ', v);
    v := NULL;
    v := v || q'~CREATE TABLE ZB_SCP0098_202612151650_SRC AS SELECT NAME, TYPE, LINE, TEXT FROM USER_SOURCE WHERE NAME IN ('PKG_SCP0098')~';
    mk('ZB_SCP0098_202612151650_SRC', v);
    NULL;
END;
/
