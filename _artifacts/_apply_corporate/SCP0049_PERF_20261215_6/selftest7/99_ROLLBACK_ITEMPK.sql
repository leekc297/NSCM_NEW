-- 99_ROLLBACK_ITEMPK (2026-12-15 16:00 · 40_PKG_SCP0049_ITEMPK 되돌림. 문제 있을 때만 실행)
-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL=2026-12-15 15:33:15) FETCHED=2026-12-15 15:54:50
/* 결과 조회문 안 바뀐 10곳을 40번 전 문구로 되돌림. 변경 표시 [E20261215-SCP0049ITEMPK] 0건이면 SKIP
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
DECLARE
    v_raw   CLOB;
    v_src   CLOB;
    v_new   CLOB;
    v_r     CLOB;
    v_a     PLS_INTEGER;
    v_b     PLS_INTEGER;
    v_cnt   PLS_INTEGER;
    v_st    VARCHAR2(30);
    v_err   PLS_INTEGER;
    c_mk    CONSTANT VARCHAR2(40) := '[E20261215-SCP0049ITEMPK]';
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
    PROCEDURE rep(p_new VARCHAR2, p_old VARCHAR2, p_no PLS_INTEGER) IS
        n PLS_INTEGER := cnt(v_r, p_new);
    BEGIN
        IF n <> 1 THEN
            RAISE_APPLICATION_ERROR(-20011, '중단. 되돌릴 곳 ' || p_no || ' 문구 ' || n || '건(1 기대). 원문 무변경');
        END IF;
        v_r := REPLACE(v_r, p_new, p_old);
    END;
BEGIN
    IF SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') <> 'SCM_MGR' THEN
        RAISE_APPLICATION_ERROR(-20980, '실행 계정 ' || SYS_CONTEXT('USERENV', 'SESSION_USER') || ' / CURRENT_SCHEMA ' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || ' 가 SCM_MGR 아님. 변경 전에 멈춤');
    END IF;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    v_cnt := cnt(v_src, c_mk);
    IF v_cnt = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 40번 변경 없음. 원문 무변경');
        RETURN;
    END IF;
    IF v_cnt <> 5 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단. 변경 표시 ' || v_cnt || '건(5 기대). 원문 무변경');
    END IF;
    v_a := DBMS_LOB.INSTR(v_src, '[E20261215-SCP0049DS2]');
    v_b := DBMS_LOB.INSTR(v_src, 'OPEN O_RC FOR V_MEXEC', v_a);
    v_r := SUBSTR(v_src, v_a, v_b - v_a);
    rep(q'~     , XA.ITEM_ID~' || CHR(10) || q'~     , (SELECT U.ITEM_CLASS FROM SCM_ITEM_M_SN U WHERE U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID) AS ITEM_CLASS   /* [E20261215-SCP0049ITEMPK] */~' || CHR(10) || q'~     , NVL(TRIM((SELECT U.CELL_TYPE FROM SCM_ITEM_M_SN U WHERE U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID)), '-') AS CELL_TYPE   /* [E20261215-SCP0049ITEMPK] */~' || CHR(10) || q'~~',
        q'~     , XA.ITEM_ID~' || CHR(10) || q'~     , UM.ITEM_CLASS~' || CHR(10) || q'~     , NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE~' || CHR(10) || q'~~', 1);
    rep(q'~     , XA.BEF_WORST_RESULT~' || CHR(10) || q'~     , CASE WHEN XA.CATEGORY_ID = 'DAILY CAPA' THEN (SELECT U.ITEM_UOM FROM SCM_ITEM_M_SN U WHERE U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID) /* [E20261215-SCP0049ITEMPK] */~' || CHR(10) || q'~~',
        q'~     , XA.BEF_WORST_RESULT~' || CHR(10) || q'~     , CASE WHEN XA.CATEGORY_ID = 'DAILY CAPA' THEN UM.ITEM_UOM~' || CHR(10) || q'~~', 2);
    rep(q'~                                , GT_SCP0049_STD_ITEM_TACT SI~' || CHR(10) || q'~~',
        q'~                                , GT_SCP0049_STD_ITEM_TACT SI~' || CHR(10) || q'~                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */~' || CHR(10) || q'~~', 3);
    rep(q'~                              AND T1.ITEM_ID        = SI.ITEM_ID(+)~' || CHR(10) || q'~~',
        q'~                              AND T1.ITEM_ID        = SI.ITEM_ID(+)~' || CHR(10) || q'~                              AND T1.COMPANY_ID     = SIM.COMPANY_ID(+)~' || CHR(10) || q'~                              AND T1.DIVISION_ID    = SIM.DIVISION_ID(+)~' || CHR(10) || q'~                              AND T1.SITE_ID        = SIM.SITE_ID(+)~' || CHR(10) || q'~                              AND T1.ITEM_ID        = SIM.ITEM_ID(+)~' || CHR(10) || q'~~', 4);
    rep(q'~                              AND T1.LOSS_CODE     <> 'LA003'~' || CHR(10) || q'~                              AND NVL((SELECT TRIM(SIM.ACTIVE_FLAG) FROM SCM_ITEM_M_SN SIM WHERE SIM.ITEM_ID = T1.ITEM_ID AND SIM.COMPANY_ID = T1.COMPANY_ID AND SIM.DIVISION_ID = T1.DIVISION_ID AND SIM.SITE_ID = T1.SITE_ID), 'Y') <> 'N'   /* [E20261215-SCP0049ITEMPK] 품목 번호 조회(품목 마스터 전체 읽기 제거) */~' || CHR(10) || q'~~',
        q'~                              AND T1.LOSS_CODE     <> 'LA003'~' || CHR(10) || q'~                              AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'~' || CHR(10) || q'~~', 5);
    rep(q'~                                , GT_SCP0049_STD_ITEM_YIELD SI~' || CHR(10) || q'~~',
        q'~                                , GT_SCP0049_STD_ITEM_YIELD SI~' || CHR(10) || q'~                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */~' || CHR(10) || q'~~', 6);
    rep(q'~                              AND T1.ITEM_ID      = SI.ITEM_ID(+)~' || CHR(10) || q'~~',
        q'~                              AND T1.ITEM_ID      = SI.ITEM_ID(+)~' || CHR(10) || q'~                              AND T1.COMPANY_ID   = SIM.COMPANY_ID(+)~' || CHR(10) || q'~                              AND T1.DIVISION_ID  = SIM.DIVISION_ID(+)~' || CHR(10) || q'~                              AND T1.SITE_ID      = SIM.SITE_ID(+)~' || CHR(10) || q'~                              AND T1.ITEM_ID      = SIM.ITEM_ID(+)~' || CHR(10) || q'~~', 7);
    rep(q'~                              AND T1.LOSS_CODE    = 'LA003'~' || CHR(10) || q'~                              AND NVL((SELECT TRIM(SIM.ACTIVE_FLAG) FROM SCM_ITEM_M_SN SIM WHERE SIM.ITEM_ID = T1.ITEM_ID AND SIM.COMPANY_ID = T1.COMPANY_ID AND SIM.DIVISION_ID = T1.DIVISION_ID AND SIM.SITE_ID = T1.SITE_ID), 'Y') <> 'N'   /* [E20261215-SCP0049ITEMPK] 품목 번호 조회(품목 마스터 전체 읽기 제거) */~' || CHR(10) || q'~~',
        q'~                              AND T1.LOSS_CODE    = 'LA003'~' || CHR(10) || q'~                              AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'~' || CHR(10) || q'~~', 8);
    rep(q'~       ) C~' || CHR(10) || q'~~',
        q'~       ) C~' || CHR(10) || q'~     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */~' || CHR(10) || q'~~', 9);
    rep(q'~   AND M.USER_ID_1       = C.USER_ID(+)~' || CHR(10) || q'~~',
        q'~   AND M.USER_ID_1       = C.USER_ID(+)~' || CHR(10) || q'~   AND XA.COMPANY_ID     = UM.COMPANY_ID(+)~' || CHR(10) || q'~   AND XA.DIVISION_ID    = UM.DIVISION_ID(+)~' || CHR(10) || q'~   AND XA.SITE_ID        = UM.SITE_ID(+)~' || CHR(10) || q'~   AND XA.ITEM_ID        = UM.ITEM_ID(+)~' || CHR(10) || q'~~', 10);
    IF cnt(v_r, c_mk) <> 0 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 되돌린 뒤 변경 표시가 남음. 원문 무변경');
    END IF;
    v_new := SUBSTR(v_src, 1, v_a - 1) || v_r || SUBSTR(v_src, v_b);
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
    SELECT STATUS INTO v_st FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0049 컴파일 실패(' || v_st || ', 오류 ' || v_err || '). 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0049 · 40번 되돌림(10곳) · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인. VALID, 오류 0 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM ALL_ERRORS WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
