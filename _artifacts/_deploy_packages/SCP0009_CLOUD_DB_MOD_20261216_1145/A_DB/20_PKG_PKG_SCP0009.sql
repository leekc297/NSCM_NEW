-- SOURCE-FRESH: SCM_MGR PKG_SCP0009 BODY (클라우드 W4 회신 LAST_DDL 2026-12-12 15:15:10, 6,572줄) · 사내 ZIOUI1 원문 FETCHED=2026-12-16 10:51:00 · 클라우드 회신 FETCHED=2026-12-16 11:30:04
/* 20_PKG_PKG_SCP0009 — 주간 저장 원장 UPDATE 반복 밖 이동 [E20261216-SCP0009WKUPD]
 * 패키지 SCP0009_CLOUD_DB_MOD_20261216_1145 · 생성 _artifacts/_diagnostics/SCP0009_PERF_20261216/gen_cloud.py · 2026-12-16
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 * 클라우드 원문 위 6개 구간만 교체(기준 문구 1건 확인). 컴파일 오류면 원문 자동 복원. 결과 = Output 창 SKIP/APPLY/ERROR 줄
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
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
        RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
    END IF;
    DBMS_OUTPUT.PUT_LINE('OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE');
END;
/
/* 실행 중인 저장 세션 확인. 저장, RTF 실행 중이면 컴파일이 잠금 대기(ORA-04021)로 멈추므로 먼저 멈춤. GV$ 조회 권한이 없으면 WARN 만 출력 */
DECLARE
    v_run PLS_INTEGER;
BEGIN
    EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM GV$SESSION S'
                   || ' WHERE S.STATUS = ''ACTIVE'''
                   || '   AND NOT (S.INST_ID = SYS_CONTEXT(''USERENV'', ''INSTANCE'') AND S.SID = SYS_CONTEXT(''USERENV'', ''SID''))'
                   || '   AND EXISTS (SELECT 1 FROM GV$SQLAREA Q WHERE Q.INST_ID = S.INST_ID AND Q.SQL_ID = S.SQL_ID'
                   || '                 AND UPPER(Q.SQL_TEXT) LIKE ''%PKG'' || ''_SCP0009.%'')'
       INTO v_run;
    IF v_run > 0 THEN
        RAISE_APPLICATION_ERROR(-20982, 'PKG_SCP0009 실행 중 세션 ' || v_run || '건 — 끝난 뒤 다시 실행. 원문 무변경');
    END IF;
    DBMS_OUTPUT.PUT_LINE('OK      PKG_SCP0009 실행 중 세션 0건');
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE = -20982 THEN RAISE; END IF;
        DBMS_OUTPUT.PUT_LINE('WARN    실행 중 세션 확인 못함(' || SQLERRM || ') — 저장, RTF 실행이 없는 시각에 실행');
END;
/
DECLARE
    v_raw CLOB;
    v_src CLOB;
    v_new CLOB;
    v_o   CLOB;
    v_n   CLOB;
    v_cnt PLS_INTEGER;
    v_pos PLS_INTEGER;
    v_st  VARCHAR2(30);
    v_err PLS_INTEGER;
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
            RAISE_APPLICATION_ERROR(-20011, '중단 — PACKAGE BODY PKG_SCP0009 변경 ' || k || ' 기준 문구 ' || v_cnt || '건(1 기대) · 클라우드 원문이 기준본과 다름. 원문 무변경');
        END IF;
        v_pos := DBMS_LOB.INSTR(v_new, v_o);
        v_new := SUBSTR(v_new, 1, v_pos - 1) || v_n || SUBSTR(v_new, v_pos + DBMS_LOB.GETLENGTH(v_o));
    END;
BEGIN
    /* 계정, 실행 중 세션 확인(앞 블록이 실패해도 여기서 다시 멈춤) */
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
            RAISE_APPLICATION_ERROR(-20981, '권한 없음: ' || g_miss || ' — 변경 전에 멈춤');
        END IF;
        DBMS_OUTPUT.PUT_LINE('OK      실행 계정 SCM_MGR · CURRENT_SCHEMA SCM_MGR · 권한 CREATE PROCEDURE');
    END;
    DECLARE
        v_run PLS_INTEGER;
    BEGIN
        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM GV$SESSION S'
                       || ' WHERE S.STATUS = ''ACTIVE'''
                       || '   AND NOT (S.INST_ID = SYS_CONTEXT(''USERENV'', ''INSTANCE'') AND S.SID = SYS_CONTEXT(''USERENV'', ''SID''))'
                       || '   AND EXISTS (SELECT 1 FROM GV$SQLAREA Q WHERE Q.INST_ID = S.INST_ID AND Q.SQL_ID = S.SQL_ID'
                       || '                 AND UPPER(Q.SQL_TEXT) LIKE ''%PKG'' || ''_SCP0009.%'')'
           INTO v_run;
        IF v_run > 0 THEN
            RAISE_APPLICATION_ERROR(-20982, 'PKG_SCP0009 실행 중 세션 ' || v_run || '건 — 끝난 뒤 다시 실행. 원문 무변경');
        END IF;
        DBMS_OUTPUT.PUT_LINE('OK      PKG_SCP0009 실행 중 세션 0건');
    EXCEPTION
        WHEN OTHERS THEN
            IF SQLCODE = -20982 THEN RAISE; END IF;
            DBMS_OUTPUT.PUT_LINE('WARN    실행 중 세션 확인 못함(' || SQLERRM || ') — 저장, RTF 실행이 없는 시각에 실행');
    END;
    DBMS_LOB.CREATETEMPORARY(v_raw, TRUE);
    FOR r IN (SELECT TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY' ORDER BY LINE) LOOP
        DBMS_LOB.WRITEAPPEND(v_raw, LENGTH(r.TEXT), r.TEXT);
    END LOOP;
    IF NVL(DBMS_LOB.GETLENGTH(v_raw), 0) = 0 THEN
        RAISE_APPLICATION_ERROR(-20010, '중단 — PACKAGE BODY PKG_SCP0009 없음. 원문 무변경');
    END IF;
    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));
    IF cnt(v_src, '[E20261216-SCP0009WKUPD]') = 4 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0009 — 이미 적용 상태(변경 표시 4건) · 원문 무변경');
        RETURN;
    END IF;
    IF cnt(v_src, '[E20261216-SCP0009WKUPD]') <> 0 THEN
        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0009 변경 표시 ' || cnt(v_src, '[E20261216-SCP0009WKUPD]') || '건(0 기대). 원문 무변경');
    END IF;
    v_new := v_src;

    -- 변경 1: 기준본 L5502~5507 ↔ 수정본 L5502~5510
    v_o := NULL;
    v_o := v_o || q'~        V_RTF_ERR_MESSAGE   VARCHAR2(1000 CHAR);
        V_RTF_FAIL_MSG      VARCHAR2(1000 CHAR);
        V_RTF_FAIL_CNT      PLS_INTEGER := 0;
        /* 예외처리 변수 설정 */
        V_ERR_CODE          VARCHAR2(20 CHAR);
        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
~';
    v_n := NULL;
    v_n := v_n || q'~        V_RTF_ERR_MESSAGE   VARCHAR2(1000 CHAR);
        V_RTF_FAIL_MSG      VARCHAR2(1000 CHAR);
        V_RTF_FAIL_CNT      PLS_INTEGER := 0;
        V_ONE_KEY           VARCHAR2(1 CHAR) := 'N';    /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 1개씩이면 Y */
        V_ONE_SEQ           VARCHAR2(4000 CHAR);
        V_ONE_USER          VARCHAR2(4000 CHAR);
        /* 예외처리 변수 설정 */
        V_ERR_CODE          VARCHAR2(20 CHAR);
        V_ERR_MESSAGE       VARCHAR2(4000 CHAR);
~';
    hunk(1);

    -- 변경 2: 기준본 L5801~5806 ↔ 수정본 L5804~5818
    v_o := NULL;
    v_o := v_o || q'~            --TimeZone set
            SELECT TO_CHAR(NVL(COUNT(*), 0))
              INTO V_MAX_LOOP_CNT
              FROM TABLE(P_SCP0009);

            FOR CUR IN (SELECT P_DIVISION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~            --TimeZone set
            SELECT TO_CHAR(NVL(COUNT(*), 0))
              INTO V_MAX_LOOP_CNT
              FROM TABLE(P_SCP0009);

            /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자 값 개수 */
            SELECT CASE WHEN COUNT(DISTINCT NVL(P_SEQ, '/')) = 1 AND COUNT(DISTINCT NVL(P_LAST_UPDATED_BY, '/')) = 1 THEN 'Y' ELSE 'N' END
                 , MAX(P_SEQ)
                 , MAX(P_LAST_UPDATED_BY)
              INTO V_ONE_KEY
                 , V_ONE_SEQ
                 , V_ONE_USER
              FROM TABLE(P_SCP0009);

            FOR CUR IN (SELECT P_DIVISION_ID
~';
    hunk(2);

    -- 변경 3: 기준본 L6211~6223 ↔ 수정본 L6223~6307
    v_o := NULL;
    v_o := v_o || q'~
                END IF;

                /* Daily Update. */
                --lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                --ORDER BY Y.LT_WEEK ;   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                   SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT B.QTY
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                              , CUR.P_LAST_UPDATED_BY
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                            AND A.YYYYMMDD                 = B.BASIS_YYYYMMDD
~';
    v_n := NULL;
    v_n := v_n || q'~
                END IF;

                /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 2개 이상일 때만 행마다 반영(종전 방식) */
                IF V_ONE_KEY = 'N' THEN
                    /* Daily Update. */
                    --lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                    --ORDER BY Y.LT_WEEK ;   
                    UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                       SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT B.QTY
                                                                                  , NVL(V_CREATION_DATE, SYSDATE)
                                                                                  , CUR.P_LAST_UPDATED_BY
                                                                               FROM GT_SCP0009_LAST_INFO B
                                                                              WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                                AND A.YYYYMMDD                 = B.BASIS_YYYYMMDD
                                                                                AND A.DIVISION_ID              = B.DIVISION_ID
                                                                                AND A.BOD_ID                   = B.BOD_ID
                                                                                AND A.PLAN_TYPE                = B.PLAN_TYPE
                                                                                AND A.PLAN_START_YYYYMMDD      = B.PLAN_START_YYYYMMDD
                                                                                AND A.PROJECT_CODE             = B.PROJECT_CODE
                                                                                AND A.ITEM_ID                  = B.ITEM_ID
                                                                                AND ROWNUM                     = 1)
                     WHERE A.SEQ     = TO_NUMBER(CUR.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                       AND A.MEASURE = 'SHIP_PLAN_AMEND'
                       AND EXISTS (SELECT 1
                                     FROM GT_SCP0009_LAST_INFO IA
                                    WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(IA.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                      AND A.YYYYMMDD                 = IA.BASIS_YYYYMMDD
                                      AND A.DIVISION_ID              = IA.DIVISION_ID
                                      AND A.BOD_ID                   = IA.BOD_ID
                                      AND A.PLAN_TYPE                = IA.PLAN_TYPE
                                      AND A.PLAN_START_YYYYMMDD      = IA.PLAN_START_YYYYMMDD
                                      AND A.PROJECT_CODE             = IA.PROJECT_CODE
                                      AND A.ITEM_ID                  = IA.ITEM_ID);

                    /* FIX수량 UPDATE */
                    --and A.BIZ_TYPE					= B.p_biz_type
                    --and A.TO_SITE					= B.p_to_site
                    --and A.FROM_SITE					= B.p_from_site
                    --and A.INCOTERMS					= B.p_incoterms
                    --AND A.ORIGIN_FROM_DIVISION_ID	= B.p_origin_from_division_id
                    --AND A.ORIGIN_TO_DIVISION_ID		= B.p_origin_to_division_id
                    --AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-')				   
                    UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
                       SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT B.QTY
                                                                                  , CUR.P_LAST_UPDATED_BY
                                                                                  , NVL(V_CREATION_DATE, SYSDATE)
                                                                               FROM GT_SCP0009_LAST_INFO B
                                                                              WHERE A.DIVISION_ID  = B.DIVISION_ID
                                                                                AND A.ITEM_ID      = B.ITEM_ID
                                                                                AND A.PROJECT_CODE = B.PROJECT_CODE
                                                                                AND A.BOD_ID       = B.BOD_ID
                                                                                AND A.YYYYMMDD     = B.BASIS_YYYYMMDD
                                                                                AND ROWNUM         = 1)
                     WHERE EXISTS (SELECT 1
                                     FROM GT_SCP0009_LAST_INFO IA
                                    WHERE A.DIVISION_ID  = IA.DIVISION_ID
                                      AND A.ITEM_ID      = IA.ITEM_ID
                                      AND A.PROJECT_CODE = IA.PROJECT_CODE
                                      AND A.BOD_ID       = IA.BOD_ID
                                      AND A.YYYYMMDD     = IA.BASIS_YYYYMMDD);
                    /* and A.BIZ_TYPE = B.p_biz_type
                       and A.TO_SITE = B.p_to_site
                       and A.FROM_SITE = B.p_from_site
                       and A.INCOTERMS = B.p_incoterms
                       AND A.ORIGIN_FROM_DIVISION_ID = B.p_origin_from_division_id
                       AND A.ORIGIN_TO_DIVISION_ID = B.p_origin_to_division_id
                       AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-') */
                END IF;

            END LOOP;

            /* [E20261216-SCP0009WKUPD] 입력 행 차수, 수정자가 1개씩이면 반복이 끝난 뒤 1번 반영.
               종전 방식은 반복마다 쌓인 GT_SCP0009_LAST_INFO 전체로 다시 고쳐 마지막 반복 결과와 같음 */
            IF V_ONE_KEY = 'Y' THEN
                /* Daily Update. */
                --lotsize 가 입력 수량보다 큰 경우 Remark = 'Y' 로 분배
                --ORDER BY Y.LT_WEEK ;   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FG A
                   SET (A.QTY, A.LAST_UPDATE_DATE, A.LAST_UPDATED_BY) = (SELECT B.QTY
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                              , V_ONE_USER
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.PLAN_START_YYYYMMDD_DATE = TO_DATE(B.PLAN_START_YYYYMMDD, 'YYYYMMDD')
                                                                            AND A.YYYYMMDD                 = B.BASIS_YYYYMMDD
~';
    hunk(3);

    -- 변경 4: 기준본 L6228~6234 ↔ 수정본 L6312~6318
    v_o := NULL;
    v_o := v_o || q'~                                                                            AND A.PROJECT_CODE             = B.PROJECT_CODE
                                                                            AND A.ITEM_ID                  = B.ITEM_ID
                                                                            AND ROWNUM                     = 1)
                 WHERE A.SEQ     = TO_NUMBER(CUR.P_SEQ DEFAULT NULL ON CONVERSION ERROR)
                   AND A.MEASURE = 'SHIP_PLAN_AMEND'
                   AND EXISTS (SELECT 1
                                 FROM GT_SCP0009_LAST_INFO IA
~';
    v_n := NULL;
    v_n := v_n || q'~                                                                            AND A.PROJECT_CODE             = B.PROJECT_CODE
                                                                            AND A.ITEM_ID                  = B.ITEM_ID
                                                                            AND ROWNUM                     = 1)
                 WHERE A.SEQ     = TO_NUMBER(V_ONE_SEQ DEFAULT NULL ON CONVERSION ERROR)
                   AND A.MEASURE = 'SHIP_PLAN_AMEND'
                   AND EXISTS (SELECT 1
                                 FROM GT_SCP0009_LAST_INFO IA
~';
    hunk(4);

    -- 변경 5: 기준본 L6251~6257 ↔ 수정본 L6335~6341
    v_o := NULL;
    v_o := v_o || q'~                --AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-')				   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
                   SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT B.QTY
                                                                              , CUR.P_LAST_UPDATED_BY
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.DIVISION_ID  = B.DIVISION_ID
~';
    v_n := NULL;
    v_n := v_n || q'~                --AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-')				   
                UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A
                   SET (A.QTY, A.LAST_UPDATED_BY, A.LAST_UPDATE_DATE) = (SELECT B.QTY
                                                                              , V_ONE_USER
                                                                              , NVL(V_CREATION_DATE, SYSDATE)
                                                                           FROM GT_SCP0009_LAST_INFO B
                                                                          WHERE A.DIVISION_ID  = B.DIVISION_ID
~';
    hunk(5);

    -- 변경 6: 기준본 L6274~6281 ↔ 수정본 L6358~6364
    v_o := NULL;
    v_o := v_o || q'~                   AND A.ORIGIN_FROM_DIVISION_ID = B.p_origin_from_division_id
                   AND A.ORIGIN_TO_DIVISION_ID = B.p_origin_to_division_id
                   AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-') */

            END LOOP;

            /* 5. FIX이력저장 */
            P_FIX_HIST_DATASET(P_SCP0009);
~';
    v_n := NULL;
    v_n := v_n || q'~                   AND A.ORIGIN_FROM_DIVISION_ID = B.p_origin_from_division_id
                   AND A.ORIGIN_TO_DIVISION_ID = B.p_origin_to_division_id
                   AND ISNULL(NULLIF(A.ELECTRODE_TYPE,''),'-') = ISNULL(NULLIF(B.p_electrode_type,''),'-') */
            END IF;

            /* 5. FIX이력저장 */
            P_FIX_HIST_DATASET(P_SCP0009);
~';
    hunk(6);
    IF cnt(v_new, '[E20261216-SCP0009WKUPD]') <> 4 OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> 6362 THEN
        RAISE_APPLICATION_ERROR(-20012, '중단 — 조립 뒤 변경 표시 ' || cnt(v_new, '[E20261216-SCP0009WKUPD]') || '(4 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '(6362 기대). 원문 무변경');
    END IF;
    BEGIN
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_new;
    EXCEPTION WHEN OTHERS THEN
        NULL;   -- 컴파일 오류 동반 생성도 예외로 옴 → 아래 STATUS 로 판정
    END;
    SELECT STATUS INTO v_st FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0009' AND OBJECT_TYPE = 'PACKAGE BODY';
    SELECT COUNT(*) INTO v_err FROM USER_ERRORS WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY';
    IF v_st <> 'VALID' OR v_err > 0 THEN
        FOR e IN (SELECT LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY' ORDER BY SEQUENCE FETCH FIRST 10 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE('  ERR L' || e.LINE || ':' || e.POSITION || ' ' || e.TEXT);
        END LOOP;
        EXECUTE IMMEDIATE 'CREATE OR REPLACE ' || v_raw;   -- 원문 자동 복원
        RAISE_APPLICATION_ERROR(-20013, 'PACKAGE BODY PKG_SCP0009 컴파일 실패(' || v_st || ', 오류 ' || v_err || ') → 원문 복원함');
    END IF;
    DBMS_OUTPUT.PUT_LINE('> APPLY PACKAGE BODY PKG_SCP0009 — 6개 구간 적용 · ' || v_st || ' · ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));
END;
/

/* 확인 — VALID, 오류 0, 변경 표시 건수 */
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0009' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0009' ORDER BY TYPE, SEQUENCE;
SELECT COUNT(*) AS TAG_LINES, 4 AS EXPECT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY' AND TEXT LIKE '%E20261216-SCP0009WKUPD%';
SELECT MAX(LINE) AS BODY_LINES, 6655 AS EXPECT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0009' AND TYPE = 'PACKAGE BODY';
