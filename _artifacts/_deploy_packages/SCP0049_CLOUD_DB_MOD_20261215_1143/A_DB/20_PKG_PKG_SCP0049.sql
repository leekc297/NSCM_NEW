-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 11:43:13
/* 20_PKG PKG_SCP0049 — 수정분만 적용(클라우드 원문이 사내와 다른 SPEC/BODY 만 CREATE OR REPLACE · 같으면 SKIP)
 * 패키지 SCP0049_CLOUD_DB_MOD_20261215_1143 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 11:43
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

/* PACKAGE PKG_SCP0049 — 변경 없음(기준본 = LAST_DDL 2026-11-17 17:17:12 < 기준 시각 2026-12-15 00:00:00 — 이번 수정분 아님) · 적용하지 않고 클라우드 원문이 사내와 같은지만 확인 */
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
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_src, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    v_src := REPLACE(v_src, CHR(13) || CHR(10), CHR(10));
    IF hv(v_src) = 3273972335 AND NVL(DBMS_LOB.GETLENGTH(v_src), 0) = 6850 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE PKG_SCP0049 — 변경 없음 · 클라우드 원문 = 사내');
    ELSE
        DBMS_OUTPUT.PUT_LINE('> WARN  PACKAGE PKG_SCP0049 — 변경 없음이지만 클라우드 원문이 사내와 다름(적용 안 함 · 필요하면 전체 메뉴 패키지)');
    END IF;
END;
/

/* PACKAGE BODY PKG_SCP0049 — 수정분만 패치 · 기준본 = 사내 적용 백업 _artifacts\_apply_corporate\SCP0049_PERF_20261215\PKG_SCP0049_BODY.BEFORE.sql
 * 변경 3개 구간: 기준본 L4800~4822 → 사내 L4800~4806 (삭제 17줄 · 추가 1줄) / 기준본 L4885~4907 → 사내 L4869~4875 (삭제 17줄 · 추가 1줄) / 기준본 L4996~5020 → 사내 L4964~4970 (삭제 19줄 · 추가 1줄)
 * 가드: 이미 사내와 같으면 SKIP · 구간 기준 문구가 1건이 아니면 중단(원문 무변경) · 조립 결과 ≠ 사내 원문이면 중단 · 컴파일 오류면 원문 자동 복원 */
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
        IF v_cnt = 0 AND cnt(v_new, v_n) = 1 THEN   -- 이 구간은 클라우드에 이미 반영됨(앞 패키지 적용분) → 건너뜀 · 최종 조립 결과 = 사내 원문 검사는 그대로
            DBMS_OUTPUT.PUT_LINE('> 변경 ' || k || ' 이미 반영 · 건너뜀');
            RETURN;
        END IF;
        IF v_cnt <> 1 THEN
            RAISE_APPLICATION_ERROR(-20011, '중단 — PACKAGE BODY PKG_SCP0049 변경 ' || k || ' 기준 문구 ' || v_cnt || '건(1 기대) · 클라우드 원문이 기준본과 다름 → 전체 메뉴 패키지 사용. 원문 무변경');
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
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단 — 클라우드에 PACKAGE BODY PKG_SCP0049 없음 → 전체 메뉴 패키지 사용. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));   -- CRLF 정규화(패치 문구는 LF 기준)
    IF hv(v_src) = 638332822302 AND DBMS_LOB.GETLENGTH(v_src) = 1198894 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049 — 이미 사내와 같음 · 원문 무변경');
        RETURN;
    END IF;
    v_new := v_src;

    -- 변경 1: 기준본 L4800~4822 → 사내 L4800~4806 (삭제 17줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~                             FROM GT_SCP0049_ALL           T1
                                , GT_SCP0049_STD           ST
                                , GT_SCP0049_STD_ITEM_TACT SI
                                , ( SELECT /*+ NO_MERGE LEADING(IT) USE_NL(IM) */
                                           IM.COMPANY_ID
                                         , IM.DIVISION_ID
                                         , IM.SITE_ID
                                         , IM.ITEM_ID
                                         , IM.ACTIVE_FLAG
                                      FROM ( SELECT DISTINCT
                                                    COMPANY_ID
                                                  , DIVISION_ID
                                                  , SITE_ID
                                                  , ITEM_ID
                                               FROM GT_SCP0049_ALL ) IT
                                         , SCM_ITEM_M_SN IM
                                     WHERE IM.COMPANY_ID  = IT.COMPANY_ID
                                       AND IM.DIVISION_ID = IT.DIVISION_ID
                                       AND IM.SITE_ID     = IT.SITE_ID
                                       AND IM.ITEM_ID     = IT.ITEM_ID ) SIM
                            WHERE T1.COMPANY_ID     = ST.COMPANY_ID(+)
                              AND T1.DIVISION_ID    = ST.DIVISION_ID(+)
                              AND T1.SITE_ID        = ST.SITE_ID(+)
~';
    v_n := NULL;
    v_n := v_n || q'~                             FROM GT_SCP0049_ALL           T1
                                , GT_SCP0049_STD           ST
                                , GT_SCP0049_STD_ITEM_TACT SI
                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
                            WHERE T1.COMPANY_ID     = ST.COMPANY_ID(+)
                              AND T1.DIVISION_ID    = ST.DIVISION_ID(+)
                              AND T1.SITE_ID        = ST.SITE_ID(+)
~';
    hunk(1);
    -- 변경 2: 기준본 L4885~4907 → 사내 L4869~4875 (삭제 17줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~                                , SI.ERP_SEND_FLAG
                             FROM GT_SCP0049_ALL            T1
                                , GT_SCP0049_STD_ITEM_YIELD SI
                                , ( SELECT /*+ NO_MERGE LEADING(JT) USE_NL(JM) */
                                           JM.COMPANY_ID
                                         , JM.DIVISION_ID
                                         , JM.SITE_ID
                                         , JM.ITEM_ID
                                         , JM.ACTIVE_FLAG
                                      FROM ( SELECT DISTINCT
                                                    COMPANY_ID
                                                  , DIVISION_ID
                                                  , SITE_ID
                                                  , ITEM_ID
                                               FROM GT_SCP0049_ALL ) JT
                                         , SCM_ITEM_M_SN JM
                                     WHERE JM.COMPANY_ID  = JT.COMPANY_ID
                                       AND JM.DIVISION_ID = JT.DIVISION_ID
                                       AND JM.SITE_ID     = JT.SITE_ID
                                       AND JM.ITEM_ID     = JT.ITEM_ID ) SIM
                            WHERE T1.COMPANY_ID   = SI.COMPANY_ID(+)
                              AND T1.DIVISION_ID  = SI.DIVISION_ID(+)
                              AND T1.SITE_ID      = SI.SITE_ID(+)
~';
    v_n := NULL;
    v_n := v_n || q'~                                , SI.ERP_SEND_FLAG
                             FROM GT_SCP0049_ALL            T1
                                , GT_SCP0049_STD_ITEM_YIELD SI
                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
                            WHERE T1.COMPANY_ID   = SI.COMPANY_ID(+)
                              AND T1.DIVISION_ID  = SI.DIVISION_ID(+)
                              AND T1.SITE_ID      = SI.SITE_ID(+)
~';
    hunk(2);
    -- 변경 3: 기준본 L4996~5020 → 사내 L4964~4970 (삭제 19줄 · 추가 1줄)
    v_o := NULL;
    v_o := v_o || q'~              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
       ) C
     , ( SELECT /*+ NO_MERGE LEADING(KT) USE_NL(KM) */
                KM.COMPANY_ID
              , KM.DIVISION_ID
              , KM.SITE_ID
              , KM.ITEM_ID
              , KM.ITEM_CLASS
              , KM.CELL_TYPE
              , KM.ITEM_UOM
           FROM ( SELECT DISTINCT
                         COMPANY_ID
                       , DIVISION_ID
                       , SITE_ID
                       , ITEM_ID
                    FROM GT_SCP0049_ALL ) KT
              , SCM_ITEM_M_SN KM
          WHERE KM.COMPANY_ID  = KT.COMPANY_ID
            AND KM.DIVISION_ID = KT.DIVISION_ID
            AND KM.SITE_ID     = KT.SITE_ID
            AND KM.ITEM_ID     = KT.ITEM_ID ) UM
 WHERE XA.COMPANY_ID     = M.COMPANY_ID(+)
   AND XA.DIVISION_ID    = M.DIVISION_ID(+)
   AND XA.SITE_ID        = M.SITE_ID(+)
~';
    v_n := NULL;
    v_n := v_n || q'~              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
       ) C
     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */
 WHERE XA.COMPANY_ID     = M.COMPANY_ID(+)
   AND XA.DIVISION_ID    = M.DIVISION_ID(+)
   AND XA.SITE_ID        = M.SITE_ID(+)
~';
    hunk(3);
    IF hv(v_new) <> 638332822302 OR DBMS_LOB.GETLENGTH(v_new) <> 1198894 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0049 조립 결과가 사내 원문과 다름 → 전체 메뉴 패키지 사용. 원문 무변경');
    END IF;
    IF c_dry THEN
        DBMS_OUTPUT.PUT_LINE('> DRY   PACKAGE BODY PKG_SCP0049 — 패치 3개 구간 적용 가능(조립 결과 = 사내 원문)');
        RETURN;
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성(ORA-24344)도 예외로 온다 → 아래 STATUS 검사에서 판정·원문 복원
    END;
    SELECT STATUS INTO v_st FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;   -- 원문 자동 복원
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || ') → 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 — 패치 3개 구간 적용 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인 — VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
