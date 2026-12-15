-- 20_PKG_PKG_SCP0098 (2026-12-15 17:15 · 클라우드 원문 위 8구간만 교체. 12-15 16:45 적용한 SCP0098_CLOUD_DB_MOD_20261215_1650 20_PKG_PKG_SCP0098 뒤에 실행
/* 클라우드 PKG_SCP0098 본문은 이번 변경과 무관한 곳에서 사내와 다름. 그래서 조립 결과를 사내 원문 전체와 비교하지 않고 변경 표시 건수와 길이 차로 확인함
 * 앞 변경 표시 [E20261215-SCP0098PVKEY] 2건이 있어야 진행함. 컴파일 오류면 원문으로 되돌림 */
-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 17:10:28
/* 20_PKG PKG_SCP0098 — 수정분만 적용(클라우드 원문이 사내와 다른 SPEC/BODY 만 CREATE OR REPLACE · 같으면 SKIP)
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1715 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 17:15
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

/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 16:38:24 적용본 _artifacts\_apply_corporate\SCP0098_PERF_20261215\PKG_SCP0098.BODY.AFTER6.sql
 * 변경 8개 구간 · 변경 표시 [E20261215-SCP0098FACTOR] 곱할 값 라인 x 일 1번 계산, [E20261215-SCP0098NOYM] 품목 월별 목록 쓰기 없앰, [E20261215-SCP0098DS2] 품목 기준 INSERT 표본 추정
 * 가드: [E20261215-SCP0098FACTOR] 3건이면 SKIP · [E20261215-SCP0098PVKEY] 2건이 아니거나 이번 변경 표시가 1건이라도 있으면 중단 · 구간 기준 문구가 1건이 아니면 중단 */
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
    IF cnt(v_src, '[E20261215-SCP0098FACTOR]') = 3 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — 8개 구간 이미 반영 · 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261215-SCP0098PVKEY]') <> 2 OR cnt(v_src, '[E20261215-SCP0098FACTOR]') <> 0 OR cnt(v_src, '[E20261215-SCP0098NOYM]') <> 0 OR cnt(v_src, '[E20261215-SCP0098DS2]') <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098PVKEY] ' || cnt(v_src, '[E20261215-SCP0098PVKEY]') || '건(2 기대), 이번 변경 표시 FACTOR ' || cnt(v_src, '[E20261215-SCP0098FACTOR]') || ', NOYM ' || cnt(v_src, '[E20261215-SCP0098NOYM]') || ', DS2 ' || cnt(v_src, '[E20261215-SCP0098DS2]') || '건(0 기대). 1650 판 20 파일 적용 여부 확인. 원문 무변경');
    END IF;
    v_new := v_src;

    -- 변경 1: 기준본 L746~783 → 사내 L746~752 (삭제 38줄 · 추가 7줄)
    v_o := NULL;
    v_o := v_o || q'~                        --  2026.11.27 AJS (END)
        ;

        /* #TMP_SCP0098_ITEM_LIST_YYYYMM */
        INSERT INTO GT_SCP0098_ITEM_LIST_YYYYMM
             ( DIVISION_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT A.DIVISION_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             , B.MONTH AS YYYYMM
          FROM SCM_MST_ITEM_LINE_ASSIGN_SN B
             , GT_SCP0098_ITEM_LIST A
         WHERE A.COMPANY_ID   = B.COMPANY_ID
           AND A.DIVISION_ID  = B.DIVISION_ID
           AND A.SITE_ID      = B.SITE_ID
           AND A.PLANT_ID     = B.PLANT_ID
           AND A.FACTORY_ID   = B.FACTORY_ID
           AND A.OPERATION_ID = B.OPERATION_ID
           AND A.LINE_ID      = B.LINE_ID
           AND A.ITEM_ID      = B.ITEM_ID
           AND B.MONTH        >= V_START_MONTH
           AND B.MONTH        <= V_END_MONTH
        ;

        /* #TMP_SCP0098_STD_LINE_DATA) Line List */
        INSERT INTO GT_SCP0098_STD_LINE_DATA
~';
    v_n := NULL;
    v_n := v_n || q'~                        --  2026.11.27 AJS (END)
        ;

        /* #TMP_SCP0098_ITEM_LIST_YYYYMM : [E20261215-SCP0098NOYM] 품목 기간 목록이 품목 키만 쓰므로 INSERT 없앰, 아래 GT_SCP0098_ITEM_LIST_TERM 에서 EXISTS 로 확인 */

        /* #TMP_SCP0098_STD_LINE_DATA) Line List */
        INSERT INTO GT_SCP0098_STD_LINE_DATA
~';
    hunk(1);

    -- 변경 2: 기준본 L867~897 → 사내 L836~866 (삭제 31줄 · 추가 31줄)
    v_o := NULL;
    v_o := v_o || q'~             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') */
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(NK.NICK_NAME, '-') AS ITEM_NAME   /* [E20261215-SCP0098ITEMNM] 행마다 부르던 FN_GET_ITEM_NICKNAME 을 품목 마스터 조인으로 바꿈 */
~';
    v_n := NULL;
    v_n := v_n || q'~             , COMPANY_ID
             , SITE_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , SITE_NAME
             , FACTORY_NAME
             , OPERATION_GROUP_ID
             , OPERATION_GROUP_NAME
             , LINE_NAME
             , OPERATION_NAME
             , ITEM_ID
             , ITEM_NAME
             )
        SELECT /*+ OPT_PARAM('_push_join_predicate' 'false') OPT_PARAM('optimizer_dynamic_sampling' 2) */   /* [E20261215-SCP0098DS2] 임시 표 행 수 추정(클라우드 표본 0) */
               A.DIVISION_ID
             , A.COMPANY_ID
             , A.SITE_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , NVL(B.SITE_NAME      , '-') AS SITE_NAME
             , NVL(B.FACTORY_NAME   , '-') AS FACTORY_NAME
             , B.OPERATION_GROUP_ID
             , NVL(B.OPERATION_GROUP, '-') AS OPERATION_GROUP_NAME
             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(NK.NICK_NAME, '-') AS ITEM_NAME   /* [E20261215-SCP0098ITEMNM] 행마다 부르던 FN_GET_ITEM_NICKNAME 을 품목 마스터 조인으로 바꿈 */
~';
    hunk(2);

    -- 변경 3: 기준본 L1215~1276 → 사내 L1184~1257 (삭제 62줄 · 추가 74줄)
    v_o := NULL;
    v_o := v_o || q'~        SELECT 'D_' || BASIS_YYYYMMDD          AS BASIS_YYYYMMDD
             , 'DAILY_CAPA'                    AS MEASURE
             , SUBSTR(BASIS_YYYYMMDD, 1, 6)    AS YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
           AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        * #TMP_SCP0098_ITEM_LIST_YYYYMM_TERM
        ********************************************************************************/
        INSERT INTO GT_SCP0098_ITEM_LIST_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT IA.DIVISION_ID
             , IA.PLANT_ID
             , IA.FACTORY_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , XA.YYYYMMDD AS YYYYMM
          FROM ( SELECT DISTINCT
                        DIVISION_ID
                      , PLANT_ID
                      , FACTORY_ID
                      , OPERATION_ID
                      , LINE_ID
                      , ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST_YYYYMM ) IA
             , ( SELECT DISTINCT YYYYMMDD
                   FROM GT_SCP0098_DAILYCAPA_DAY ) XA
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_CAPA
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , BASIS_YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , NVL(W.YYYYMM, B.YYYYMM)          AS YYYYMM
             , 'M_' || NVL(W.YYYYMM, B.YYYYMM)  AS BASIS_YYYYMM
             , CASE WHEN W.VALUE IS NOT NULL
~';
    v_n := NULL;
    v_n := v_n || q'~        SELECT 'D_' || BASIS_YYYYMMDD          AS BASIS_YYYYMMDD
             , 'DAILY_CAPA'                    AS MEASURE
             , SUBSTR(BASIS_YYYYMMDD, 1, 6)    AS YYYYMMDD
          FROM SCM_SYS_CALENDAR_M
         WHERE BASIS_YYYYMMDD >= P_FROM_YYYYMMDD
           AND BASIS_YYYYMMDD <= P_TO_YYYYMMDD
        ;

        /********************************************************************************
        * #TMP_SCP0098_ITEM_LIST_YYYYMM_TERM
        ********************************************************************************/
        INSERT INTO GT_SCP0098_ITEM_LIST_TERM
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             )
        SELECT IA.DIVISION_ID
             , IA.PLANT_ID
             , IA.FACTORY_ID
             , IA.OPERATION_ID
             , IA.LINE_ID
             , IA.ITEM_ID
             , XA.YYYYMMDD AS YYYYMM
          FROM ( SELECT DISTINCT   /* [E20261215-SCP0098NOYM] 예전 GT_SCP0098_ITEM_LIST_YYYYMM(품목 x 배정 월) 의 품목 키와 같음 */
                        A.DIVISION_ID
                      , A.PLANT_ID
                      , A.FACTORY_ID
                      , A.OPERATION_ID
                      , A.LINE_ID
                      , A.ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST A
                  WHERE EXISTS ( SELECT /*+ NO_UNNEST */ 1   /* 품목 목록 1,960행마다 배정 원장 PK 범위 확인(풀면 PK 465K 전체 읽기) */
                                   FROM SCM_MST_ITEM_LINE_ASSIGN_SN B
                                  WHERE B.COMPANY_ID   = A.COMPANY_ID
                                    AND B.DIVISION_ID  = A.DIVISION_ID
                                    AND B.SITE_ID      = A.SITE_ID
                                    AND B.PLANT_ID     = A.PLANT_ID
                                    AND B.FACTORY_ID   = A.FACTORY_ID
                                    AND B.OPERATION_ID = A.OPERATION_ID
                                    AND B.LINE_ID      = A.LINE_ID
                                    AND B.ITEM_ID      = A.ITEM_ID
                                    AND B.MONTH        >= V_START_MONTH
                                    AND B.MONTH        <= V_END_MONTH ) ) IA
             , ( SELECT DISTINCT YYYYMMDD
                   FROM GT_SCP0098_DAILYCAPA_DAY ) XA
        ;

        /********************************************************************************
        * #TMP_MEASURE_CAPA
        ********************************************************************************/
        INSERT INTO GT_SCP0098_MEAS_CAPA
             ( DIVISION_ID
             , PLANT_ID
             , FACTORY_ID
             , OPERATION_ID
             , LINE_ID
             , ITEM_ID
             , YYYYMM
             , BASIS_YYYYMM
             , VALUE
             )
        SELECT B.DIVISION_ID
             , B.PLANT_ID
             , B.FACTORY_ID
             , B.OPERATION_ID
             , B.LINE_ID
             , B.ITEM_ID
             , NVL(W.YYYYMM, B.YYYYMM)          AS YYYYMM
             , 'M_' || NVL(W.YYYYMM, B.YYYYMM)  AS BASIS_YYYYMM
             , CASE WHEN W.VALUE IS NOT NULL
~';
    hunk(3);

    -- 변경 4: 기준본 L1366~1385 → 사내 L1347~1354 (삭제 20줄 · 추가 8줄)
    v_o := NULL;
    v_o := v_o || q'~             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CAST( CASE WHEN A.CAL_YN = 'Y'
             --  2026.11.27 AJS (END)
                     AND FS.FACTORY_ID IS NOT NULL   /* [E20261215-SCP0098ITEMNM] 행마다 하던 공장 확인을 조인으로 바꿈 */
                    THEN CASE WHEN A.NO_WORK = 1 THEN 0
                              WHEN A.NO_WORK_NEXTDAY = 1 THEN NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1) * NVL(A.PROD_RATE / 100, 1)
                              WHEN FS.SITE_ID = 'A001'
                               --  2026.11.27 AJS (START)
                               AND A.DAYOFWEEK = 'MON'
                               --  2026.11.27 AJS (END)
                              THEN NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1) * NVL(A.PROD_RATE / 100, 1)
                              ELSE NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1)
                         END
                    ELSE A.VALUE_CALC
               END AS NUMBER(13,3) ) AS VALUE   /* 예전 GT_SCP0098_CAPA_YMD_CALC.VALUE NUMBER(13,3) 저장과 같은 반올림 */
             --  2026.11.27 AJS (END)
             , A.MEASURE
             , A.BASIS_YYYYMMDD
~';
    v_n := NULL;
    v_n := v_n || q'~             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CAST( NVL(A.VALUE, 0) * A.FACTOR   /* [E20261215-SCP0098FACTOR] 휴무, 가동률, 램프업, 생산 준비율 곱할 값은 기준 표 D 에서 라인 x 일 1번 계산 */
                     AS NUMBER(13,3) ) AS VALUE   /* 예전 GT_SCP0098_CAPA_YMD_CALC.VALUE NUMBER(13,3) 저장과 같은 반올림 */
             --  2026.11.27 AJS (END)
             , A.MEASURE
             , A.BASIS_YYYYMMDD
~';
    hunk(4);

    -- 변경 5: 기준본 L1396~1409 → 사내 L1365~1371 (삭제 14줄 · 추가 7줄)
    v_o := NULL;
    v_o := v_o || q'~                      , M.KID
                      , D.MEASURE
                      , D.BASIS_YYYYMMDD
                      , D.NO_WORK
                      , D.NO_WORK_NEXTDAY
                      , D.LOAD_RATE
                      , D.RAMP_UP
                      , D.PROD_RATE
                      , D.CAL_YN
                      , D.DAYOFWEEK
                      , CAST(NULL AS NUMBER(13,3)) AS VALUE_CALC
                   FROM ( SELECT /*+ NO_MERGE */ M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                      , M.KID
                      , D.MEASURE
                      , D.BASIS_YYYYMMDD
                      , D.FACTOR
                   FROM ( SELECT /*+ NO_MERGE */ M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
~';
    hunk(5);

    -- 변경 6: 기준본 L1443~1450 → 사내 L1405~1420 (삭제 8줄 · 추가 16줄)
    v_o := NULL;
    v_o := v_o || q'~                               , W.LOAD_RATE
                               , W.RAMP_UP
                               , PR.PROD_RATE
                               , XA.CAL_YN
                               , XA.DAYOFWEEK
                            FROM ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                                     FROM GT_SCP0098_MEAS_CAPA ) L
                           CROSS JOIN GT_SCP0098_DAILYCAPA_DAY IA
~';
    v_n := NULL;
    v_n := v_n || q'~                               , W.LOAD_RATE
                               , W.RAMP_UP
                               , PR.PROD_RATE
                               , CASE WHEN XA.CAL_YN = 'Y'
                                       AND FS.FACTORY_ID IS NOT NULL
                                      THEN CASE WHEN W.NO_WORK = 1 THEN 0
                                                WHEN NW.NO_WORK_NEXTDAY = 1 THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                WHEN FS.SITE_ID = 'A001'
                                                 AND XA.DAYOFWEEK = 'MON'
                                                THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                ELSE NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1)
                                           END
                                 END AS FACTOR   /* [E20261215-SCP0098FACTOR] 예전 바깥 CASE 와 같은 분기, 값 곱하기만 바깥에서 함 */
                            FROM ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                                     FROM GT_SCP0098_MEAS_CAPA ) L
                           CROSS JOIN GT_SCP0098_DAILYCAPA_DAY IA
~';
    hunk(6);

    -- 변경 7: 기준본 L1517~1522 → 사내 L1487~1497 (삭제 6줄 · 추가 11줄)
    v_o := NULL;
    v_o := v_o || q'~                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                        ) D
                     ON D.DIVISION_ID  = M.DIVISION_ID
                    AND D.PLANT_ID     = M.PLANT_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT SB.FACTORY_ID
                                    , MAX(SB.SITE_ID) AS SITE_ID
                                 FROM SCM_MST_FACTORY_SN SB
                                GROUP BY SB.FACTORY_ID ) FS
                     ON FS.FACTORY_ID = L.FACTORY_ID
                        ) D
                     ON D.DIVISION_ID  = M.DIVISION_ID
                    AND D.PLANT_ID     = M.PLANT_ID
~';
    hunk(7);

    -- 변경 8: 기준본 L1525~1537 → 사내 L1500~1506 (삭제 13줄 · 추가 7줄)
    v_o := NULL;
    v_o := v_o || q'!                    AND D.LINE_ID      = M.LINE_ID
                    AND D.YYYYMMDD     = M.YYYYMM
                    AND D.MEASURE      = 'DAILY_CAPA'
               ) A
             --  2026.11.27 AJS (START)
             , ( SELECT SB.FACTORY_ID
                      , MAX(SB.SITE_ID) AS SITE_ID
                   FROM SCM_MST_FACTORY_SN SB
                  GROUP BY SB.FACTORY_ID ) FS
         WHERE A.FACTORY_ID     = FS.FACTORY_ID(+)   /* [E20261215-SCP0098DAYJOIN] XA 달력 결합은 기준 표 D 로 옮김 */
             --  2026.11.27 AJS (END)~';

        /* PIVOIT Column 처리 */
!';
    v_n := NULL;
    v_n := v_n || q'!                    AND D.LINE_ID      = M.LINE_ID
                    AND D.YYYYMMDD     = M.YYYYMM
                    AND D.MEASURE      = 'DAILY_CAPA'
               ) A   /* [E20261215-SCP0098FACTOR] FS 공장 결합, XA 달력 결합은 기준 표 D 로 옮김 */
             --  2026.11.27 AJS (END)~';

        /* PIVOIT Column 처리 */
!';
    hunk(8);
    IF cnt(v_new, '[E20261215-SCP0098FACTOR]') <> 3 OR cnt(v_new, '[E20261215-SCP0098NOYM]') <> 2 OR cnt(v_new, '[E20261215-SCP0098DS2]') <> 1 OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> -82 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 FACTOR ' || cnt(v_new, '[E20261215-SCP0098FACTOR]') || '(3 기대), NOYM ' || cnt(v_new, '[E20261215-SCP0098NOYM]') || '(2 기대), DS2 ' || cnt(v_new, '[E20261215-SCP0098DS2]') || '(1 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(-82 기대). 원문 무변경');
    END IF;
    IF c_dry THEN
        DBMS_OUTPUT.PUT_LINE('> DRY   PACKAGE BODY PKG_SCP0098 — 패치 8개 구간 적용 가능(길이 차 -82)');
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
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0098 — 패치 8개 구간 적용 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인 — VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0098' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0098' ORDER BY TYPE, SEQUENCE;
