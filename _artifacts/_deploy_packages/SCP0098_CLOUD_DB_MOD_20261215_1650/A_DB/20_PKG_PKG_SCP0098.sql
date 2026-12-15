-- 20_PKG_PKG_SCP0098 (2026-12-15 16:50 · 클라우드 원문 위 11구간만 교체. 12-15 15:12 적용한 SCP0098_CLOUD_DB_MOD_20261215_1458 20_PKG_PKG_SCP0098 뒤에 실행
/* 클라우드 PKG_SCP0098 본문은 이번 변경과 무관한 곳에서 사내와 다름. 그래서 조립 결과를 사내 원문 전체와 비교하지 않고 변경 표시 건수와 길이 차로 확인함
 * 앞 변경 표시 [E20261215-SCP0098NOCALC] 4건이 있어야 진행함. 컴파일 오류면 원문으로 되돌림 */
-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 16:38:24
/* 20_PKG PKG_SCP0098 — 수정분만 적용(클라우드 원문이 사내와 다른 SPEC/BODY 만 CREATE OR REPLACE · 같으면 SKIP)
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1650 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 16:50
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

/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 14:57:24 적용본 _artifacts\_apply_corporate\SCP0098_PERF_20261215\PKG_SCP0098.BODY.AFTER3.sql
 * 변경 11개 구간 · 변경 표시 [E20261215-SCP0098ITEMNM] 품목 이름 조인, [E20261215-SCP0098DAYJOIN] 라인 x 일 기준 표, [E20261215-SCP0098PVKEY] 피벗 번호 키
 * 가드: [E20261215-SCP0098PVKEY] 2건이면 SKIP · [E20261215-SCP0098NOCALC] 4건이 아니거나 이번 변경 표시가 1건이라도 있으면 중단 · 구간 기준 문구가 1건이 아니면 중단 */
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
    IF cnt(v_src, '[E20261215-SCP0098PVKEY]') = 2 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — 11개 구간 이미 반영 · 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261215-SCP0098NOCALC]') <> 4 OR cnt(v_src, '[E20261215-SCP0098PVKEY]') <> 0 OR cnt(v_src, '[E20261215-SCP0098DAYJOIN]') <> 0 OR cnt(v_src, '[E20261215-SCP0098ITEMNM]') <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098NOCALC] ' || cnt(v_src, '[E20261215-SCP0098NOCALC]') || '건(4 기대), 이번 변경 표시 PVKEY ' || cnt(v_src, '[E20261215-SCP0098PVKEY]') || ', DAYJOIN ' || cnt(v_src, '[E20261215-SCP0098DAYJOIN]') || ', ITEMNM ' || cnt(v_src, '[E20261215-SCP0098ITEMNM]') || '건(0 기대). 1458 판 20 파일 적용 여부 확인. 원문 무변경');
    END IF;
    v_new := v_src;

    -- 변경 1: 기준본 L894~901 → 사내 L894~907 (삭제 8줄 · 추가 14줄)
    v_o := NULL;
    v_o := v_o || q'~             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(FN_GET_ITEM_NICKNAME(A.DIVISION_ID, A.ITEM_ID), '-') AS ITEM_NAME
          FROM GT_SCP0098_ITEM_LIST A
             --  2026.11.27 AJS (START)
             , ( SELECT HA.COMPANY_ID
                      , HA.DIVISION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~             , NVL(B.LINE_NAME      , '-') AS LINE_NAME
             , NVL(B.OPERATION_NAME , '-') AS OPERATION_NAME
             , A.ITEM_ID
             , NVL(NK.NICK_NAME, '-') AS ITEM_NAME   /* [E20261215-SCP0098ITEMNM] 행마다 부르던 FN_GET_ITEM_NICKNAME 을 품목 마스터 조인으로 바꿈 */
          FROM GT_SCP0098_ITEM_LIST A
             , ( SELECT S.ITEM_ID
                      , MAX(S.NICK_NAME) AS NICK_NAME
                   FROM SCM_MST_ITEM_SN S
                  WHERE S.NICK_NAME IS NOT NULL
                    AND S.ITEM_ID IN ( SELECT L.ITEM_ID FROM GT_SCP0098_ITEM_LIST L )
                  GROUP BY S.ITEM_ID ) NK
             --  2026.11.27 AJS (START)
             , ( SELECT HA.COMPANY_ID
                      , HA.DIVISION_ID
~';
    hunk(1);

    -- 변경 2: 기준본 L940~955 → 사내 L946~962 (삭제 16줄 · 추가 17줄)
    v_o := NULL;
    v_o := v_o || q'~             --  2026.11.27 AJS (END)
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
        ;

        /* #TARGET_MEASURES */
        INSERT INTO GT_SCP0098_TARGET_MEASURE
             ( MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
~';
    v_n := NULL;
    v_n := v_n || q'~             --  2026.11.27 AJS (END)
         WHERE A.COMPANY_ID   = B.COMPANY_ID(+)
           AND A.DIVISION_ID  = B.DIVISION_ID(+)
           AND A.SITE_ID      = B.SITE_ID(+)
           AND A.PLANT_ID     = B.PLANT_ID(+)
           AND A.FACTORY_ID   = B.FACTORY_ID(+)
           AND A.OPERATION_ID = B.OPERATION_ID(+)
           AND A.LINE_ID      = B.LINE_ID(+)
           AND A.ITEM_ID      = NK.ITEM_ID(+)
        ;

        /* #TARGET_MEASURES */
        INSERT INTO GT_SCP0098_TARGET_MEASURE
             ( MEASURE_UI
             , MEASURE_NAME
             , MEASURE_DB
             , COL_DIV
~';
    hunk(2);

    -- 변경 3: 기준본 L1350~1356 → 사내 L1357~1364 (삭제 7줄 · 추가 8줄)
    v_o := NULL;
    v_o := v_o || q'~        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        V_CALC_SQL := q'~        SELECT A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        V_CALC_SQL := q'~        SELECT A.KID
             , A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
~';
    hunk(3);

    -- 변경 4: 기준본 L1358~1375 → 사내 L1366~1379 (삭제 18줄 · 추가 14줄)
    v_o := NULL;
    v_o := v_o || q'~             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CAST( CASE WHEN XA.CAL_YN = 'Y'
             --  2026.11.27 AJS (END)
                     AND EXISTS ( SELECT 1
                                    FROM SCM_MST_FACTORY_SN SB
                                   WHERE SB.FACTORY_ID = A.FACTORY_ID )
                    THEN CASE WHEN A.NO_WORK = 1 THEN 0
                              WHEN A.NO_WORK_NEXTDAY = 1 THEN NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1) * NVL(A.PROD_RATE / 100, 1)
                              WHEN ( SELECT MAX(SB.SITE_ID)
                                       FROM SCM_MST_FACTORY_SN SB
                                      WHERE SB.FACTORY_ID = A.FACTORY_ID ) = 'A001'
                               --  2026.11.27 AJS (START)
                               AND XA.DAYOFWEEK = 'MON'
                               --  2026.11.27 AJS (END)
                              THEN NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1) * NVL(A.PROD_RATE / 100, 1)
                              ELSE NVL(A.VALUE, 0) * NVL(A.LOAD_RATE / 100, 1) * NVL(A.RAMP_UP, 1)
~';
    v_n := NULL;
    v_n := v_n || q'~             , A.ITEM_ID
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
~';
    hunk(4);

    -- 변경 5: 기준본 L1380~1385 → 사내 L1384~1391 (삭제 6줄 · 추가 8줄)
    v_o := NULL;
    v_o := v_o || q'~             , A.MEASURE
             , A.BASIS_YYYYMMDD
          FROM ( /* [E20261215-SCP0098CAPAYMD] 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번 하던 것을 바로 계산함 */
                 SELECT M.DIVISION_ID
                      , M.PLANT_ID
                      , M.FACTORY_ID
~';
    v_n := NULL;
    v_n := v_n || q'~             , A.MEASURE
             , A.BASIS_YYYYMMDD
          FROM ( /* [E20261215-SCP0098CAPAYMD] 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번 하던 것을 바로 계산함 */
                 /* [E20261215-SCP0098DAYJOIN] 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW 를 하나씩 붙이던 것을
                  * 라인 x 일 기준 표 D(라인 81 x 일 396 = 32,076행)에 먼저 붙이고, 품목 측정 확인을 펼치기 전 월 행에서 함 */
                 SELECT M.DIVISION_ID
                      , M.PLANT_ID
                      , M.FACTORY_ID
~';
    hunk(5);

    -- 변경 6: 기준본 L1387~1403 → 사내 L1393~1453 (삭제 17줄 · 추가 61줄)
    v_o := NULL;
    v_o := v_o || q'~                      , M.LINE_ID
                      , M.ITEM_ID
                      , M.VALUE
                      , IA.MEASURE
                      , IA.BASIS_YYYYMMDD
                      , W.NO_WORK
                      , NW.NO_WORK_NEXTDAY
                      , W.LOAD_RATE
                      , W.RAMP_UP
                      , PR.PROD_RATE
                      , CAST(NULL AS NUMBER(13,3)) AS VALUE_CALC
                   FROM GT_SCP0098_MEAS_CAPA M
                   JOIN GT_SCP0098_DAILYCAPA_DAY IA
                     ON IA.YYYYMMDD = M.YYYYMM
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
                                    , CA.FACTORY_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                      , M.LINE_ID
                      , M.ITEM_ID
                      , M.VALUE
                      , M.KID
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
                               , M.OPERATION_ID
                               , M.LINE_ID
                               , M.ITEM_ID
                               , M.VALUE
                               , M.YYYYMM
                               , KK.KID   /* [E20261215-SCP0098PVKEY] 피벗 묶음 키 7개를 번호 1개로 */
                            FROM GT_SCP0098_MEAS_CAPA M
                               , ( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK
                           WHERE KK.DIVISION_ID  = M.DIVISION_ID
                             AND KK.PLANT_ID     = M.PLANT_ID
                             AND KK.FACTORY_ID   = M.FACTORY_ID
                             AND KK.OPERATION_ID = M.OPERATION_ID
                             AND KK.LINE_ID      = M.LINE_ID
                             AND KK.ITEM_ID      = M.ITEM_ID
                             AND EXISTS ( SELECT 1
                                            FROM GT_SCP0098_ITEM_MEASURE SA
                                           WHERE SA.DIVISION_ID  = M.DIVISION_ID
                                             AND SA.PLANT_ID     = M.PLANT_ID
                                             AND SA.FACTORY_ID   = M.FACTORY_ID
                                             AND SA.OPERATION_ID = M.OPERATION_ID
                                             AND SA.LINE_ID      = M.LINE_ID
                                             AND SA.ITEM_ID      = M.ITEM_ID
                                             AND SA.MEASURE_UI   = 'DAILY_CAPA' ) ) M   /* GT_SCP0098_DAILYCAPA_DAY.MEASURE 는 INSERT 2곳 모두 'DAILY_CAPA' */
                   JOIN ( SELECT /*+ NO_MERGE */ L.DIVISION_ID
                               , L.PLANT_ID
                               , L.FACTORY_ID
                               , L.OPERATION_ID
                               , L.LINE_ID
                               , IA.YYYYMMDD
                               , IA.MEASURE
                               , IA.BASIS_YYYYMMDD
                               , W.NO_WORK
                               , NW.NO_WORK_NEXTDAY
                               , W.LOAD_RATE
                               , W.RAMP_UP
                               , PR.PROD_RATE
                               , XA.CAL_YN
                               , XA.DAYOFWEEK
                            FROM ( SELECT /*+ NO_MERGE */ DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                                     FROM GT_SCP0098_MEAS_CAPA ) L
                           CROSS JOIN GT_SCP0098_DAILYCAPA_DAY IA
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
                                    , CA.FACTORY_ID
~';
    hunk(6);

    -- 변경 7: 기준본 L1415~1425 → 사내 L1465~1475 (삭제 11줄 · 추가 11줄)
    v_o := NULL;
    v_o := v_o || q'~                                       , CA.OPERATION_ID
                                       , CA.LINE_ID
                                       , CA.BASIS_YYYYMMDD ) W
                     ON W.DIVISION_ID    = M.DIVISION_ID
                    AND W.PLANT_ID       = M.PLANT_ID
                    AND W.FACTORY_ID     = M.FACTORY_ID
                    AND W.OPERATION_ID   = M.OPERATION_ID
                    AND W.LINE_ID        = M.LINE_ID
                    AND W.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                                       , CA.OPERATION_ID
                                       , CA.LINE_ID
                                       , CA.BASIS_YYYYMMDD ) W
                     ON W.DIVISION_ID    = L.DIVISION_ID
                    AND W.PLANT_ID       = L.PLANT_ID
                    AND W.FACTORY_ID     = L.FACTORY_ID
                    AND W.OPERATION_ID   = L.OPERATION_ID
                    AND W.LINE_ID        = L.LINE_ID
                    AND W.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT CA.DIVISION_ID
                                    , CA.PLANT_ID
~';
    hunk(7);

    -- 변경 8: 기준본 L1433~1443 → 사내 L1483~1493 (삭제 11줄 · 추가 11줄)
    v_o := NULL;
    v_o := v_o || q'~                                       , CA.FACTORY_ID
                                       , CA.OPERATION_ID
                                       , CA.LINE_ID ) PR
                     ON PR.DIVISION_ID  = M.DIVISION_ID
                    AND PR.PLANT_ID     = M.PLANT_ID
                    AND PR.FACTORY_ID   = M.FACTORY_ID
                    AND PR.OPERATION_ID = M.OPERATION_ID
                    AND PR.LINE_ID      = M.LINE_ID
                   LEFT JOIN ( SELECT DISTINCT
                                      CA.DIVISION_ID
                                    , CA.PLANT_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                                       , CA.FACTORY_ID
                                       , CA.OPERATION_ID
                                       , CA.LINE_ID ) PR
                     ON PR.DIVISION_ID  = L.DIVISION_ID
                    AND PR.PLANT_ID     = L.PLANT_ID
                    AND PR.FACTORY_ID   = L.FACTORY_ID
                    AND PR.OPERATION_ID = L.OPERATION_ID
                    AND PR.LINE_ID      = L.LINE_ID
                   LEFT JOIN ( SELECT DISTINCT
                                      CA.DIVISION_ID
                                    , CA.PLANT_ID
~';
    hunk(8);

    -- 변경 9: 기준본 L1447~1461 → 사내 L1497~1509 (삭제 15줄 · 추가 13줄)
    v_o := NULL;
    v_o := v_o || q'~                                    , CA.BASIS_YYYYMMDD_NEXT
                                    , 1 AS NO_WORK_NEXTDAY
                                 FROM GT_SCP0098_MEAS_CAPA_NOWORK CA ) NW
                     ON NW.DIVISION_ID         = M.DIVISION_ID
                    AND NW.PLANT_ID            = M.PLANT_ID
                    AND NW.FACTORY_ID          = M.FACTORY_ID
                    AND NW.OPERATION_ID        = M.OPERATION_ID
                    AND NW.LINE_ID             = M.LINE_ID
                    AND NW.BASIS_YYYYMMDD_NEXT = IA.BASIS_YYYYMMDD
               ) A
             --  2026.11.27 AJS (START)
             , ( SELECT IA.BASIS_YYYYMMDD
                      , CASE WHEN EXISTS ( SELECT 1
                                             FROM SCM_SYS_CALENDAR_M SA
                                            WHERE SA.BASIS_YYYYMMDD = SUBSTR(IA.BASIS_YYYYMMDD, -8) )
~';
    v_n := NULL;
    v_n := v_n || q'~                                    , CA.BASIS_YYYYMMDD_NEXT
                                    , 1 AS NO_WORK_NEXTDAY
                                 FROM GT_SCP0098_MEAS_CAPA_NOWORK CA ) NW
                     ON NW.DIVISION_ID         = L.DIVISION_ID
                    AND NW.PLANT_ID            = L.PLANT_ID
                    AND NW.FACTORY_ID          = L.FACTORY_ID
                    AND NW.OPERATION_ID        = L.OPERATION_ID
                    AND NW.LINE_ID             = L.LINE_ID
                    AND NW.BASIS_YYYYMMDD_NEXT = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT IA.BASIS_YYYYMMDD
                      , CASE WHEN EXISTS ( SELECT 1
                                             FROM SCM_SYS_CALENDAR_M SA
                                            WHERE SA.BASIS_YYYYMMDD = SUBSTR(IA.BASIS_YYYYMMDD, -8) )
~';
    hunk(9);

    -- 변경 10: 기준본 L1468~1474 → 사내 L1516~1537 (삭제 7줄 · 추가 22줄)
    v_o := NULL;
    v_o := v_o || q'!                                 BASIS_YYYYMMDD
                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
         WHERE A.BASIS_YYYYMMDD = XA.BASIS_YYYYMMDD(+)
             --  2026.11.27 AJS (END)~';

        /* PIVOIT Column 처리 */
!';
    v_n := NULL;
    v_n := v_n || q'!                                 BASIS_YYYYMMDD
                            FROM GT_SCP0098_DAILYCAPA_DAY ) IA
               ) XA
                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                        ) D
                     ON D.DIVISION_ID  = M.DIVISION_ID
                    AND D.PLANT_ID     = M.PLANT_ID
                    AND D.FACTORY_ID   = M.FACTORY_ID
                    AND D.OPERATION_ID = M.OPERATION_ID
                    AND D.LINE_ID      = M.LINE_ID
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
    hunk(10);

    -- 변경 11: 기준본 L1607~1637 → 사내 L1670~1698 (삭제 31줄 · 추가 29줄)
    v_o := NULL;
    v_o := v_o || q'~                || '                                , L.LINE_NAME'             || CHR(10)
                || '                                , L.MEASURE_NAME'          || CHR(10)
                || '                                , L.SORT_ORDER_NO'         || CHR(10)
                || '                             FROM ( SELECT *'              || CHR(10)
                || '                                      FROM ( SELECT A.DIVISION_ID' || CHR(10)
                || '                                                  , A.PLANT_ID' || CHR(10)
                || '                                                  , A.FACTORY_ID' || CHR(10)
                || '                                                  , A.OPERATION_ID' || CHR(10)
                || '                                                  , A.LINE_ID' || CHR(10)
                || '                                                  , A.MEASURE   AS MEASURE_UI' || CHR(10)
                || '                                                  , A.ITEM_ID' || CHR(10)
                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)
                || '                                                  , A.VALUE' || CHR(10)
                || '                                               FROM ( ' || V_CALC_SQL || CHR(10)   /* [E20261215-SCP0098NOCALC] */
                || '                                                    ) A' || CHR(10)
                || '                                              WHERE EXISTS ( SELECT 1' || CHR(10)
                || '                                                               FROM GT_SCP0098_ITEM_MEASURE SA' || CHR(10)
                || '                                                              WHERE SA.DIVISION_ID  = A.DIVISION_ID' || CHR(10)
                || '                                                                AND SA.PLANT_ID     = A.PLANT_ID' || CHR(10)
                || '                                                                AND SA.FACTORY_ID   = A.FACTORY_ID' || CHR(10)
                || '                                                                AND SA.OPERATION_ID = A.OPERATION_ID' || CHR(10)
                || '                                                                AND SA.LINE_ID      = A.LINE_ID' || CHR(10)
                || '                                                                AND SA.ITEM_ID      = A.ITEM_ID' || CHR(10)
                || '                                                                AND SA.MEASURE_UI   = A.MEASURE ) )' || CHR(10)
                || '                                     PIVOT ( MAX(VALUE)'   || CHR(10)
                || '                                             FOR BASIS_YYYYMMDD IN (' || CHR(10)
                || V_PIVOT_IN
                || '                                             ) ) ) XP'     || CHR(10)
                || '                                , ( SELECT DISTINCT DIVISION_ID' || CHR(10)
                || '                                         , PLANT_ID'       || CHR(10)
                || '                                         , FACTORY_ID'     || CHR(10)
~';
    v_n := NULL;
    v_n := v_n || q'~                || '                                , L.LINE_NAME'             || CHR(10)
                || '                                , L.MEASURE_NAME'          || CHR(10)
                || '                                , L.SORT_ORDER_NO'         || CHR(10)
                /* [E20261215-SCP0098PVKEY] 769,032행 피벗을 키 7개 대신 번호 KID 1개로 묶고, 1,942행 피벗 결과에 키를 되붙임.
                 * MEASURE_UI 는 GT_SCP0098_DAILYCAPA_DAY.MEASURE 값('DAILY_CAPA', INSERT 2곳 상수) */
                || '                             FROM ( SELECT KK.DIVISION_ID' || CHR(10)
                || '                                         , KK.PLANT_ID' || CHR(10)
                || '                                         , KK.FACTORY_ID' || CHR(10)
                || '                                         , KK.OPERATION_ID' || CHR(10)
                || '                                         , KK.LINE_ID' || CHR(10)
                || '                                         , ''DAILY_CAPA'' AS MEASURE_UI' || CHR(10)
                || '                                         , KK.ITEM_ID' || CHR(10)
                || '                                         , PV.*' || CHR(10)
                || '                                      FROM ( SELECT *'              || CHR(10)
                || '                                      FROM ( SELECT A.KID' || CHR(10)
                || '                                                  , A.BASIS_YYYYMMDD' || CHR(10)
                || '                                                  , A.VALUE' || CHR(10)
                || '                                               FROM ( ' || V_CALC_SQL || CHR(10)   /* [E20261215-SCP0098NOCALC] */
                || '                                                    ) A' || CHR(10)
                || '                                                    )' || CHR(10)   /* [E20261215-SCP0098DAYJOIN] 품목 측정 확인은 V_CALC_SQL 안 월 행으로 옮김 */
                || '                                     PIVOT ( MAX(VALUE)'   || CHR(10)
                || '                                             FOR BASIS_YYYYMMDD IN (' || CHR(10)
                || V_PIVOT_IN
                || '                                             ) ) ) PV' || CHR(10)
                || '                                         , ( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK' || CHR(10)
                || '                                     WHERE KK.KID = PV.KID ) XP' || CHR(10)
                || '                                , ( SELECT DISTINCT DIVISION_ID' || CHR(10)
                || '                                         , PLANT_ID'       || CHR(10)
                || '                                         , FACTORY_ID'     || CHR(10)
~';
    hunk(11);
    IF cnt(v_new, '[E20261215-SCP0098PVKEY]') <> 2 OR cnt(v_new, '[E20261215-SCP0098DAYJOIN]') <> 3 OR cnt(v_new, '[E20261215-SCP0098ITEMNM]') <> 2 OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> 3693 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 PVKEY ' || cnt(v_new, '[E20261215-SCP0098PVKEY]') || '(2 기대), DAYJOIN ' || cnt(v_new, '[E20261215-SCP0098DAYJOIN]') || '(3 기대), ITEMNM ' || cnt(v_new, '[E20261215-SCP0098ITEMNM]') || '(2 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(3693 기대). 원문 무변경');
    END IF;
    IF c_dry THEN
        DBMS_OUTPUT.PUT_LINE('> DRY   PACKAGE BODY PKG_SCP0098 — 패치 11개 구간 적용 가능(길이 차 3693)');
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
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0098 — 패치 11개 구간 적용 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인 — VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0098' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0098' ORDER BY TYPE, SEQUENCE;
