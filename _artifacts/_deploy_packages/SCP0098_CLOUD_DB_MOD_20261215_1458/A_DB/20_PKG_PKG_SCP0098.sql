-- 20_PKG_PKG_SCP0098 (2026-12-15 15:00 · 클라우드 원문 위 7구간만 교체. 12-15 14:23 적용한 SCP0098_CLOUD_DB_MOD_20261215_1354 20_PKG_PKG_SCP0098_V2 뒤에 실행)
/* 클라우드 PKG_SCP0098 본문은 이번 변경과 무관한 곳에서 사내와 다름. 그래서 조립 결과를 사내 원문 전체와 비교하지 않고 변경 표시 건수와 길이 차로 확인함
 * 앞 변경 표시 [E20261215-SCP0098CAPAYMD] 1건이 있어야 진행함. 컴파일 오류면 원문으로 되돌림 */
-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 14:58:07
/* 20_PKG PKG_SCP0098 — 수정분만 적용(클라우드 원문이 사내와 다른 SPEC/BODY 만 CREATE OR REPLACE · 같으면 SKIP)
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1458 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 14:58
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 * 결과 = DBMS_OUTPUT(DBeaver Output 창) 의 SKIP(같음·미적용) / APPLY(교체) / ERROR 줄로 확인
 * 되돌리기 = 05_BACKUP 을 먼저 실행해 두면 99_ROLLBACK 이 이 객체를 실행 전 원문으로 복원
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

/* PACKAGE PKG_SCP0098 — 변경 없음(기준본 = LAST_DDL 2026-11-17 17:17:12 < 기준 시각 2026-12-15 14:00:00 — 이번 수정분 아님) · 적용하지 않고 클라우드 원문이 사내와 같은지만 확인 */
DECLARE
    c_dry   CONSTANT BOOLEAN := FALSE;
    v_src   CLOB;
    FUNCTION hv(c CLOB) RETURN NUMBER IS
        n NUMBER := 0; p INTEGER := 1; i INTEGER := 0; l INTEGER := NVL(DBMS_LOB.GETLENGTH(c), 0);
    BEGIN
        WHILE p <= l LOOP
            i := i + 1;
            n := n + DBMS_UTILITY.GET_HASH_VALUE(i || '~' || DBMS_LOB.SUBSTR(c, 1000, p), 1, 1073741824);
            p := p + 1000;
        END LOOP;
        RETURN n;
    END;
BEGIN
    DBMS_LOB.CREATETEMPORARY(v_src, TRUE);
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_src, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    v_src := REPLACE(v_src, CHR(13) || CHR(10), CHR(10));
    IF hv(v_src) = 1616379503 AND NVL(DBMS_LOB.GETLENGTH(v_src), 0) = 3184 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE PKG_SCP0098 — 변경 없음 · 클라우드 원문 = 사내');
    ELSE
        DBMS_OUTPUT.PUT_LINE('> WARN  PACKAGE PKG_SCP0098 — 변경 없음이지만 클라우드 원문이 사내와 다름(적용 안 함 · 필요하면 전체 메뉴 패키지)');
    END IF;
END;
/

/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 적용 백업 _artifacts\_apply_corporate\SCP0098_PERF_20261215\PKG_SCP0098.BODY.BEFORE2.sql
 * 변경 7개 구간: 기준본 L356~361 → 사내 L356~362 (삭제 0줄 · 추가 1줄) / 기준본 L1347~1364 → 사내 L1348~1356 (삭제 12줄 · 추가 3줄) / 기준본 L1366~1372 → 사내 L1358~1364 (삭제 1줄 · 추가 1줄) / 기준본 L1383~1389 → 사내 L1375~1381 (삭제 1줄 · 추가 1줄) / 기준본 L1477~1484 → 사내 L1469~1475 (삭제 2줄 · 추가 1줄) / 기준본 L1532~1540 → 사내 L1523~1531 (삭제 1줄 · 추가 1줄) / 기준본 L1626~1632 → 사내 L1617~1624 (삭제 1줄 · 추가 2줄)
 * 가드: 변경 표시 [E20261215-SCP0098NOCALC] 4건이면 SKIP · 앞 변경 표시 [E20261215-SCP0098CAPAYMD] 1건 아니면 중단 · 구간 기준 문구가 1건이 아니면 중단(원문 무변경) · 조립 뒤 변경 표시 4건, 길이 차 274 아니면 중단 · 컴파일 오류면 원문 자동 복원 */
DECLARE
    c_dry   CONSTANT BOOLEAN := FALSE;
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_o     CLOB;
    v_n     CLOB;
    v_cnt   PLS_INTEGER;
    v_pos   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    FUNCTION hv(c CLOB) RETURN NUMBER IS
        n NUMBER := 0; p INTEGER := 1; i INTEGER := 0; l INTEGER := NVL(DBMS_LOB.GETLENGTH(c), 0);
    BEGIN
        WHILE p <= l LOOP
            i := i + 1;
            n := n + DBMS_UTILITY.GET_HASH_VALUE(i || '~' || DBMS_LOB.SUBSTR(c, 1000, p), 1, 1073741824);
            p := p + 1000;
        END LOOP;
        RETURN n;
    END;
    FUNCTION cnt(c CLOB, t CLOB) RETURN PLS_INTEGER IS
        n PLS_INTEGER := 0; p PLS_INTEGER := 1;
    BEGIN
        LOOP
            p := DBMS_LOB.INSTR(c, t, p);
            EXIT WHEN NVL(p, 0) = 0;
            n := n + 1; p := p + DBMS_LOB.GETLENGTH(t);
        END LOOP;
        RETURN n;
    END;
    PROCEDURE hunk(k PLS_INTEGER) IS
    BEGIN
        v_cnt := cnt(v_new, v_o);
        IF v_cnt <> 1 THEN
            RAISE_APPLICATION_ERROR(-20011, '중단 — PACKAGE BODY PKG_SCP0098 변경 ' || k || ' 기준 문구 ' || v_cnt || '건(1 기대) · 클라우드 원문이 기준본과 다름 → 전체 메뉴 패키지 사용. 원문 무변경');
        END IF;
        v_pos := DBMS_LOB.INSTR(v_new, v_o);
        v_new := SUBSTR(v_new, 1, v_pos - 1) || v_n || SUBSTR(v_new, v_pos + DBMS_LOB.GETLENGTH(v_o));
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
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단 — 클라우드에 PACKAGE BODY PKG_SCP0098 없음 → 전체 메뉴 패키지 사용. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));   -- CRLF 정규화(패치 문구는 LF 기준)
    IF cnt(v_src, '[E20261215-SCP0098NOCALC]') = 4 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — 7개 구간 이미 반영 · 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261215-SCP0098NOCALC]') <> 0 OR cnt(v_src, '[E20261215-SCP0098CAPAYMD]') <> 1 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 변경 표시 [E20261215-SCP0098NOCALC] ' || cnt(v_src, '[E20261215-SCP0098NOCALC]') || '건(0 기대), 앞 변경 표시 [E20261215-SCP0098CAPAYMD] ' || cnt(v_src, '[E20261215-SCP0098CAPAYMD]') || '건(1 기대). 원문 무변경');
    END IF;
    v_new := v_src;

    -- 변경 1: 기준본 L356~361 → 사내 L356~362 (삭제 0줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~        V_MQRY_FIELD_PRODREADY  CLOB;
        V_PIVOT_IN              CLOB;
        V_OEE_PIVOT             CLOB;

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN
~';
    v_n := NULL;
    v_n := v_n || q'~        V_MQRY_FIELD_PRODREADY  CLOB;
        V_PIVOT_IN              CLOB;
        V_OEE_PIVOT             CLOB;
        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN
~';
    hunk(1);
    -- 변경 2: 기준본 L1347~1364 → 사내 L1348~1356 (삭제 12줄 · 추가 3줄)
    v_o := NULL;
    v_o := v_o || q'~        /********************************************************************************
        * Daily Cala Value Calc
        ********************************************************************************/
        INSERT INTO GT_SCP0098_CAPA_YMD_CALC
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , VALUE
             , MEASURE
             , BASIS_YYYYMMDD
             )
        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~        /********************************************************************************
        * Daily Cala Value Calc
        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        V_CALC_SQL := q'~        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
~';
    hunk(2);
    -- 변경 3: 기준본 L1366~1372 → 사내 L1358~1364 (삭제 1줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CASE WHEN XA.CAL_YN = 'Y'
             --  2026.11.27 AJS (END)
                     AND EXISTS ( SELECT 1
                                    FROM SCM_MST_FACTORY_SN SB
~';
    v_n := NULL;
    v_n := v_n || q'~             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CAST( CASE WHEN XA.CAL_YN = 'Y'
             --  2026.11.27 AJS (END)
                     AND EXISTS ( SELECT 1
                                    FROM SCM_MST_FACTORY_SN SB
~';
    hunk(3);
    -- 변경 4: 기준본 L1383~1389 → 사내 L1375~1381 (삭제 1줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~                              ELSE NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1)
                         END
                    ELSE A.VALUE_CALC
               END AS VALUE
             --  2026.11.27 AJS (END)
             , A.MEASURE
             , A.BASIS_YYYYMMDD
~';
    v_n := NULL;
    v_n := v_n || q'~                              ELSE NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1)
                         END
                    ELSE A.VALUE_CALC
               END AS NUMBER(13,3) ) AS VALUE   /* 예전 GT_SCP0098_CAPA_YMD_CALC.VALUE NUMBER(13,3) 저장과 같은 반올림 */
             --  2026.11.27 AJS (END)
             , A.MEASURE
             , A.BASIS_YYYYMMDD
~';
    hunk(4);
    -- 변경 5: 기준본 L1477~1484 → 사내 L1469~1475 (삭제 2줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
         WHERE A.BASIS_YYYYMMDD = XA.BASIS_YYYYMMDD(+)
             --  2026.11.27 AJS (END)
        ;

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
~';
    v_n := NULL;
    v_n := v_n || q'!                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
         WHERE A.BASIS_YYYYMMDD = XA.BASIS_YYYYMMDD(+)
             --  2026.11.27 AJS (END)~';

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
!';
    hunk(5);
    -- 변경 6: 기준본 L1532~1540 → 사내 L1523~1531 (삭제 1줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~                              || '            ELSE TO_CHAR(' || C2.YYYYMMDD || ', ''FM99999999990.000'')'   || CHR(10)
                              || '       END AS ' || C2.YYYYMMDD                                            || CHR(10);
        END LOOP;

        V_MEXEC := 'SELECT DIVISION_ID'                                              || CHR(10)
                || '     , PLANT_ID'                                                 || CHR(10)
                || '     , FACTORY_ID'                                               || CHR(10)
                || '     , OPERATION_ID'                                             || CHR(10)
                || '     , LINE_ID'                                                  || CHR(10)
~';
    v_n := NULL;
    v_n := v_n || q'~                              || '            ELSE TO_CHAR(' || C2.YYYYMMDD || ', ''FM99999999990.000'')'   || CHR(10)
                              || '       END AS ' || C2.YYYYMMDD                                            || CHR(10);
        END LOOP;

        V_MEXEC := 'SELECT /*+ OPT_PARAM(''optimizer_dynamic_sampling'' 2) */ DIVISION_ID'   /* [E20261215-SCP0098NOCALC] 임시 표 통계 없음, 클라우드 표본 추정 0 */ || CHR(10)
                || '     , PLANT_ID'                                                 || CHR(10)
                || '     , FACTORY_ID'                                               || CHR(10)
                || '     , OPERATION_ID'                                             || CHR(10)
                || '     , LINE_ID'                                                  || CHR(10)
~';
    hunk(6);
    -- 변경 7: 기준본 L1626~1632 → 사내 L1617~1624 (삭제 1줄 · 추가 2줄)
    v_o := NULL;
    v_o := v_o || q'~                || '                                                  , A.ITEM_ID' || CHR(10)
                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)
                || '                                                  , A.VALUE' || CHR(10)
                || '                                               FROM GT_SCP0098_CAPA_YMD_CALC A' || CHR(10)
                || '                                              WHERE EXISTS ( SELECT 1' || CHR(10)
                || '                                                               FROM GT_SCP0098_ITEM_MEASURE SA' || CHR(10)
                || '                                                              WHERE SA.DIVISION_ID  = A.DIVISION_ID' || CHR(10)
~';
    v_n := NULL;
    v_n := v_n || q'~                || '                                                  , A.ITEM_ID' || CHR(10)
                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)
                || '                                                  , A.VALUE' || CHR(10)
                || '                                               FROM ( ' || V_CALC_SQL || CHR(10)   /* [E20261215-SCP0098NOCALC] */
                || '                                                    ) A' || CHR(10)
                || '                                              WHERE EXISTS ( SELECT 1' || CHR(10)
                || '                                                               FROM GT_SCP0098_ITEM_MEASURE SA' || CHR(10)
                || '                                                              WHERE SA.DIVISION_ID  = A.DIVISION_ID' || CHR(10)
~';
    hunk(7);
    IF cnt(v_new, '[E20261215-SCP0098NOCALC]') <> 4 OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> 274 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 ' || cnt(v_new, '[E20261215-SCP0098NOCALC]') || '건(4 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(274 기대). 원문 무변경');
    END IF;
    IF c_dry THEN
        DBMS_OUTPUT.PUT_LINE('> DRY   PACKAGE BODY PKG_SCP0098 — 패치 7개 구간 적용 가능(변경 표시 4건, 길이 차 274)');
        RETURN;
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성(ORA-24344)도 예외로 온다 → 아래 STATUS 검사에서 판정·원문 복원
    END;
    SELECT STATUS INTO v_st FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0098' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM USER_ERRORS WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0098' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;   -- 원문 자동 복원
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0098 컴파일 실패(' || v_st || ', 오류 ' || v_err || ') → 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0098 — 패치 7개 구간 적용 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인 — VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0098' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0098' ORDER BY TYPE, SEQUENCE;
