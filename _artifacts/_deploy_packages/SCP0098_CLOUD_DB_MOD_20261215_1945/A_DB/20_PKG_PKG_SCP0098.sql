-- 20_PKG_PKG_SCP0098 (2026-12-15 19:45 · 클라우드 원문 위 7구간만 교체. 12-15 17:53 적용한 SCP0098_CLOUD_DB_MOD_20261215_1715 20_PKG_PKG_SCP0098 뒤에 실행
/* 클라우드 PKG_SCP0098 본문은 이번 변경과 무관한 곳에서 사내와 다름. 그래서 조립 결과를 사내 원문 전체와 비교하지 않고 변경 표시 건수와 길이 차로 확인함
 * 앞 변경 표시 [E20261215-SCP0098FACTOR] 3건이 있어야 진행함. 컴파일 오류면 원문으로 되돌림 */
-- SOURCE-FRESH: SCM_MGR 화면 SCP0098 객체·META (DB=ZIOUI1 SERVER_HOST=localhost) FETCHED=2026-12-15 19:37:52
/* 20_PKG PKG_SCP0098 — 수정분만 적용(클라우드 원문이 사내와 다른 SPEC/BODY 만 CREATE OR REPLACE · 같으면 SKIP)
 * 패키지 SCP0098_CLOUD_DB_MOD_20261215_1945 · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-15 19:45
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

/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 17:10:28 적용본 _artifacts\_apply_corporate\SCP0098_PERF_20261215\PKG_SCP0098.BODY.AFTER7.sql
 * 변경 7개 구간 · 변경 표시 [E20261215-SCP0098KMLD] 결과 일 칸 = 품목 x 월 값(KM) x 라인 x 일 곱할 값(LD), 품목 x 일 769,032행 피벗 없앰
 * 가드: [E20261215-SCP0098KMLD] 7건이면 SKIP · [E20261215-SCP0098FACTOR] 3건이 아니거나 KMLD 가 1건이라도 있으면 중단 · SCP_MST_CAPA PK 7칸이 아니면 중단 · 구간 기준 문구가 1건이 아니면 중단 */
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
    IF cnt(v_src, '[E20261215-SCP0098KMLD]') = 7 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — 7개 구간 이미 반영 · 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261215-SCP0098FACTOR]') <> 3 OR cnt(v_src, '[E20261215-SCP0098KMLD]') <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098FACTOR] ' || cnt(v_src, '[E20261215-SCP0098FACTOR]') || '건(3 기대), 이번 변경 표시 KMLD ' || cnt(v_src, '[E20261215-SCP0098KMLD]') || '건(0 기대). 1715 판 20 파일 적용 여부 확인. 원문 무변경');
    END IF;
    DECLARE
        g_pk VARCHAR2(4000);
    BEGIN   /* 일 칸 = 월 값 x 일 곱할 값 계산은 GT_SCP0098_MEAS_CAPA 품목 x 월 1행 전제. 원장 SCP_MST_CAPA PK 가 7칸이어야 함 */
        SELECT LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION) INTO g_pk
          FROM ALL_CONSTRAINTS C
          JOIN ALL_CONS_COLUMNS CC ON CC.OWNER = C.OWNER AND CC.CONSTRAINT_NAME = C.CONSTRAINT_NAME
         WHERE C.OWNER = 'SCM_MGR' AND C.TABLE_NAME = 'SCP_MST_CAPA' AND C.CONSTRAINT_TYPE = 'P';
        IF NVL(g_pk, '-') <> 'DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM' THEN
            RAISE_APPLICATION_ERROR(-20015, '중단 — SCM_MGR.SCP_MST_CAPA PK ' || NVL(g_pk, '없음') || ' (DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM 기대). 원문 무변경');
        END IF;
    END;
    v_new := v_src;

    -- 변경 1: 기준본 L357~362 → 사내 L357~366 (삭제 6줄 · 추가 10줄)
    v_o := NULL;
    v_o := v_o || q'~        V_PIVOT_IN              CLOB;
        V_OEE_PIVOT             CLOB;
        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN
~';
    v_n := NULL;
    v_n := v_n || q'~        V_PIVOT_IN              CLOB;
        V_OEE_PIVOT             CLOB;
        V_CALC_SQL              CLOB;   /* [E20261215-SCP0098NOCALC] */
        V_CALC_D                CLOB;   /* [E20261215-SCP0098KMLD] 라인 x 일 곱할 값 기준 표 D */
        V_KM_IN                 CLOB;   /* [E20261215-SCP0098KMLD] 월 피벗 목록 */
        V_PV_FIELD              CLOB;   /* [E20261215-SCP0098KMLD] 일 칸 = 월 값 x 일 곱할 값 */
        V_PV_MONTH              VARCHAR2(6 CHAR);

        V_ERR_MESSAGE           VARCHAR2(4000 CHAR);
    BEGIN
~';
    hunk(1);

    -- 변경 2: 기준본 L1338~1372 → 사내 L1342~1354 (삭제 35줄 · 추가 13줄)
    v_o := NULL;
    v_o := v_o || q'~        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        V_CALC_SQL := q'~        SELECT A.KID
             , A.DIVISION_ID
             , A.PLANT_ID
             , A.FACTORY_ID
             , A.OPERATION_ID
             , A.LINE_ID
             , A.ITEM_ID
             --  2026.11.27 AJS (START)
             --  2026.11.27 AJS (START)
             , CAST( NVL(A.VALUE, 0) * A.FACTOR   /* [E20261215-SCP0098FACTOR] 휴무, 가동률, 램프업, 생산 준비율 곱할 값은 기준 표 D 에서 라인 x 일 1번 계산 */
                     AS NUMBER(13,3) ) AS VALUE   /* 예전 GT_SCP0098_CAPA_YMD_CALC.VALUE NUMBER(13,3) 저장과 같은 반올림 */
             --  2026.11.27 AJS (END)
             , A.MEASURE
             , A.BASIS_YYYYMMDD
          FROM ( /* [E20261215-SCP0098CAPAYMD] 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번 하던 것을 바로 계산함 */
                 /* [E20261215-SCP0098DAYJOIN] 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW 를 하나씩 붙이던 것을
                  * 라인 x 일 기준 표 D(라인 81 x 일 396 = 32,076행)에 먼저 붙이고, 품목 측정 확인을 펼치기 전 월 행에서 함 */
                 SELECT M.DIVISION_ID
                      , M.PLANT_ID
                      , M.FACTORY_ID
                      , M.OPERATION_ID
                      , M.LINE_ID
                      , M.ITEM_ID
                      , M.VALUE
                      , M.KID
                      , D.MEASURE
                      , D.BASIS_YYYYMMDD
                      , D.FACTOR
                   FROM ( SELECT /*+ NO_MERGE */ M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
                               , M.OPERATION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~        ********************************************************************************/
        /* [E20261215-SCP0098NOCALC] 일 CAPA 769,032행을 GT_SCP0098_CAPA_YMD_CALC 에 넣고(다음 조회 때 DELETE) 다시 읽던 것을
         * 결과 조회문 안에서 바로 계산함. 아래 SELECT 는 예전 INSERT 의 SELECT 그대로(VALUE 만 NUMBER(13,3) 변환) */
        /* [E20261215-SCP0098KMLD] 일 칸 값 = CAST(NVL(월 CAPA, 0) x 라인 일 곱할 값 AS NUMBER(13,3)).
         * GT_SCP0098_MEAS_CAPA 는 품목 x 월 1행(ITEM_LIST_TERM 품목 x 월 DISTINCT, SCP_MST_CAPA PK 결합),
         * GT_SCP0098_DAILYCAPA_DAY.YYYYMMDD = SUBSTR(일, 1, 6) 이라 품목 x 일 769,032행을 펼쳐 피벗하지 않고 월 값과 일 곱할 값을 곱함 */
        V_CALC_SQL := q'~/* [E20261215-SCP0098CAPAYMD] 일 단위 CAPA 행을 GT_SCP0098_CAPA_YMD 에 넣고 UPDATE 5번 하던 것을 바로 계산함 */
                 /* [E20261215-SCP0098DAYJOIN] 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW 를 하나씩 붙이던 것을
                  * 라인 x 일 기준 표 D(라인 81 x 일 396 = 32,076행)에 먼저 붙이고, 품목 측정 확인을 펼치기 전 월 행에서 함 */
                 ( SELECT /*+ NO_MERGE */ M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
                               , M.OPERATION_ID
~';
    hunk(2);

    -- 변경 3: 기준본 L1391~1398 → 사내 L1373~1381 (삭제 8줄 · 추가 9줄)
    v_o := NULL;
    v_o := v_o || q'~                                             AND SA.OPERATION_ID = M.OPERATION_ID
                                             AND SA.LINE_ID      = M.LINE_ID
                                             AND SA.ITEM_ID      = M.ITEM_ID
                                             AND SA.MEASURE_UI   = 'DAILY_CAPA' ) ) M   /* GT_SCP0098_DAILYCAPA_DAY.MEASURE 는 INSERT 2곳 모두 'DAILY_CAPA' */
                   JOIN ( SELECT /*+ NO_MERGE */ L.DIVISION_ID
                               , L.PLANT_ID
                               , L.FACTORY_ID
                               , L.OPERATION_ID
~';
    v_n := NULL;
    v_n := v_n || q'!                                             AND SA.OPERATION_ID = M.OPERATION_ID
                                             AND SA.LINE_ID      = M.LINE_ID
                                             AND SA.ITEM_ID      = M.ITEM_ID
                                             AND SA.MEASURE_UI   = 'DAILY_CAPA' ) )~';

        V_CALC_D := q'~( SELECT /*+ NO_MERGE */ L.DIVISION_ID
                               , L.PLANT_ID
                               , L.FACTORY_ID
                               , L.OPERATION_ID
!';
    hunk(3);

    -- 변경 4: 기준본 L1492~1507 → 사내 L1475~1481 (삭제 16줄 · 추가 7줄)
    v_o := NULL;
    v_o := v_o || q'!                                 FROM SCM_MST_FACTORY_SN SB
                                GROUP BY SB.FACTORY_ID ) FS
                     ON FS.FACTORY_ID = L.FACTORY_ID
                        ) D
                     ON D.DIVISION_ID  = M.DIVISION_ID
                    AND D.PLANT_ID     = M.PLANT_ID
                    AND D.FACTORY_ID   = M.FACTORY_ID
                    AND D.OPERATION_ID = M.OPERATION_ID
                    AND D.LINE_ID      = M.LINE_ID
                    AND D.YYYYMMDD     = M.YYYYMM
                    AND D.MEASURE      = 'DAILY_CAPA'
               ) A   /* [E20261215-SCP0098FACTOR] FS 공장 결합, XA 달력 결합은 기준 표 D 로 옮김 */
             --  2026.11.27 AJS (END)~';

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
!';
    v_n := NULL;
    v_n := v_n || q'!                                 FROM SCM_MST_FACTORY_SN SB
                                GROUP BY SB.FACTORY_ID ) FS
                     ON FS.FACTORY_ID = L.FACTORY_ID
                        )~';

        /* PIVOIT Column 처리 */
        V_MQRY_FIELD           := NULL;
!';
    hunk(4);

    -- 변경 5: 기준본 L1509~1514 → 사내 L1483~1491 (삭제 6줄 · 추가 9줄)
    v_o := NULL;
    v_o := v_o || q'~        V_MQRY_FIELD_PRODREADY := NULL;
        V_PIVOT_IN             := NULL;
        V_OEE_PIVOT            := NULL;

        FOR C1 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'M_' || A.BASIS_YYYYMM                AS YYYYMMDD
~';
    v_n := NULL;
    v_n := v_n || q'~        V_MQRY_FIELD_PRODREADY := NULL;
        V_PIVOT_IN             := NULL;
        V_OEE_PIVOT            := NULL;
        V_KM_IN                := NULL;   /* [E20261215-SCP0098KMLD] */
        V_PV_FIELD             := NULL;
        V_PV_MONTH             := NULL;

        FOR C1 IN ( SELECT YYYYMMDD
                      FROM ( SELECT 'M_' || A.BASIS_YYYYMM                AS YYYYMMDD
~';
    hunk(5);

    -- 변경 6: 기준본 L1548~1553 → 사내 L1525~1541 (삭제 6줄 · 추가 17줄)
    v_o := NULL;
    v_o := v_o || q'~            V_PIVOT_IN := V_PIVOT_IN
                       || CASE WHEN V_PIVOT_IN IS NULL THEN '                             ' ELSE '                           , ' END
                       || '''' || C2.YYYYMMDD || ''' AS ' || C2.YYYYMMDD || CHR(10);

            V_MQRY_FIELD_LAST := V_MQRY_FIELD_LAST
                              || '     , CASE WHEN MEASURE_UI = ''NO_WORK'' AND ' || C2.YYYYMMDD || ' = 1  THEN ''Y'''  || CHR(10)
~';
    v_n := NULL;
    v_n := v_n || q'~            V_PIVOT_IN := V_PIVOT_IN
                       || CASE WHEN V_PIVOT_IN IS NULL THEN '                             ' ELSE '                           , ' END
                       || '''' || C2.YYYYMMDD || ''' AS ' || C2.YYYYMMDD || CHR(10);

            /* [E20261215-SCP0098KMLD] 일은 오름차순이라 월이 바뀔 때만 월 목록에 넣음 */
            IF V_PV_MONTH IS NULL OR V_PV_MONTH != SUBSTR(C2.YYYYMMDD, 3, 6) THEN
                V_PV_MONTH := SUBSTR(C2.YYYYMMDD, 3, 6);
                V_KM_IN    := V_KM_IN
                           || CASE WHEN V_KM_IN IS NULL THEN '                             ' ELSE '                           , ' END
                           || '''' || V_PV_MONTH || ''' AS M_' || V_PV_MONTH || CHR(10);
            END IF;

            V_PV_FIELD := V_PV_FIELD
                       || '                                                  , CAST( KM.M_' || SUBSTR(C2.YYYYMMDD, 3, 6) || ' * LD.' || C2.YYYYMMDD || ' AS NUMBER(13,3) ) AS ' || C2.YYYYMMDD || CHR(10);

            V_MQRY_FIELD_LAST := V_MQRY_FIELD_LAST
                              || '     , CASE WHEN MEASURE_UI = ''NO_WORK'' AND ' || C2.YYYYMMDD || ' = 1  THEN ''Y'''  || CHR(10)
~';
    hunk(6);

    -- 변경 7: 기준본 L1649~1665 → 사내 L1637~1664 (삭제 17줄 · 추가 28줄)
    v_o := NULL;
    v_o := v_o || q'~                || '                                         , ''DAILY_CAPA'' AS MEASURE_UI' || CHR(10)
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
~';
    v_n := NULL;
    v_n := v_n || q'~                || '                                         , ''DAILY_CAPA'' AS MEASURE_UI' || CHR(10)
                || '                                         , KK.ITEM_ID' || CHR(10)
                || '                                         , PV.*' || CHR(10)
                /* [E20261215-SCP0098KMLD] 769,032행 피벗 대신 KM(품목 x 월) x LD(라인 x 일) */
                || '                                      FROM ( SELECT KM.KID' || CHR(10)
                || V_PV_FIELD
                || '                                               FROM ( SELECT *' || CHR(10)
                || '                                                        FROM ( SELECT M.KID, M.DIVISION_ID, M.PLANT_ID, M.FACTORY_ID, M.OPERATION_ID, M.LINE_ID, M.YYYYMM, NVL(M.VALUE, 0) AS VALUE' || CHR(10)
                || '                                                                 FROM ' || V_CALC_SQL || ' M' || CHR(10)
                || '                                                                WHERE M.YYYYMM IN ( SELECT YYYYMMDD FROM GT_SCP0098_DAILYCAPA_DAY WHERE MEASURE = ''DAILY_CAPA'' ) )' || CHR(10)
                || '                                                       PIVOT ( MAX(VALUE) FOR YYYYMM IN (' || CHR(10)
                || V_KM_IN
                || '                                                             ) ) ) KM' || CHR(10)
                || '                                                  , ( SELECT *' || CHR(10)
                || '                                                        FROM ( SELECT D.DIVISION_ID, D.PLANT_ID, D.FACTORY_ID, D.OPERATION_ID, D.LINE_ID, D.BASIS_YYYYMMDD, D.FACTOR' || CHR(10)
                || '                                                                 FROM ' || V_CALC_D || ' D' || CHR(10)
                || '                                                                WHERE D.MEASURE = ''DAILY_CAPA'' )' || CHR(10)
                || '                                                       PIVOT ( MAX(FACTOR) FOR BASIS_YYYYMMDD IN (' || CHR(10)
                || V_PIVOT_IN
                || '                                                             ) ) ) LD' || CHR(10)
                || '                                              WHERE LD.DIVISION_ID = KM.DIVISION_ID' || CHR(10)
                || '                                                AND LD.PLANT_ID = KM.PLANT_ID' || CHR(10)
                || '                                                AND LD.FACTORY_ID = KM.FACTORY_ID' || CHR(10)
                || '                                                AND LD.OPERATION_ID = KM.OPERATION_ID' || CHR(10)
                || '                                                AND LD.LINE_ID = KM.LINE_ID ) PV' || CHR(10)
                || '                                         , ( SELECT ROW_NUMBER() OVER (ORDER BY Z.DIVISION_ID, Z.PLANT_ID, Z.FACTORY_ID, Z.OPERATION_ID, Z.LINE_ID, Z.ITEM_ID) AS KID, Z.* FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID, ITEM_ID FROM GT_SCP0098_MEAS_CAPA ) Z ) KK' || CHR(10)
                || '                                     WHERE KK.KID = PV.KID ) XP' || CHR(10)
                || '                                , ( SELECT DISTINCT DIVISION_ID' || CHR(10)
~';
    hunk(7);
    IF cnt(v_new, '[E20261215-SCP0098KMLD]') <> 7 OR cnt(v_new, '[E20261215-SCP0098FACTOR]') <> 1 OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> 1313 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 KMLD ' || cnt(v_new, '[E20261215-SCP0098KMLD]') || '(7 기대), FACTOR ' || cnt(v_new, '[E20261215-SCP0098FACTOR]') || '(1 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(1313 기대). 원문 무변경');
    END IF;
    IF c_dry THEN
        DBMS_OUTPUT.PUT_LINE('> DRY   PACKAGE BODY PKG_SCP0098 — 패치 7개 구간 적용 가능(길이 차 1313)');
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
