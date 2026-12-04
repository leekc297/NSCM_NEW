-- SOURCE-FRESH: SCM_MGR 화면 R322 객체·META (DB=X SERVER_HOST=X) FETCHED=X
/* 10_DDL — 화면 소유 테이블(GTT 구조 동기화 · 영구 테이블 생성·컬럼 속성 동기화 · SEQUENCE 없을 때만 생성)
 * 패키지 T · 생성 tools/CloudPkg/cloud_pkg.py 1.4.1 · 2026-12-03 16:43
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 * GTT: 없음 CREATE · 구조 다름 DROP 후 CREATE(+인덱스·권한, 세션 임시 데이터만이라 손실 없음) · 같음 SKIP
 * ORA-14452 = 이 GTT 를 쓰는 세션이 살아 있음 → BE 재기동 후 재실행
 * 영구 테이블: 없음 CREATE · 있으면 컬럼마다 사내 값(타입·길이·NULL)과 비교 → ADD / MODIFY(늘림·NULL 허용) / 새 컬럼 복사·이름 바꿈(줄임·타입 변경, CLOB 전환)
 *   바꾸지 못한 컬럼은 Output 에 MANUAL 줄(테이블.컬럼, 사내 값, 사유) → 그대로 전달. 컬럼 원복은 99 가 하지 않음(데이터 보존)
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

DECLARE
    c_dry   CONSTANT BOOLEAN := FALSE;   -- 리허설용(TRUE = DDL 실행 안 함)
    v_cre   PLS_INTEGER := 0;
    v_rebld PLS_INTEGER := 0;
    v_skip  PLS_INTEGER := 0;
    v_alt   PLS_INTEGER := 0;
    v_man   PLS_INTEGER := 0;
    FUNCTION cur_sig(p_tab VARCHAR2) RETURN VARCHAR2 IS
        v VARCHAR2(4000);
    BEGIN
        SELECT LISTAGG(COLUMN_NAME||'|'||DATA_TYPE||'|'||CHAR_LENGTH||'|'||DATA_PRECISION||'|'||DATA_SCALE||'|'||NULLABLE, ';')
                 WITHIN GROUP (ORDER BY COLUMN_ID) INTO v
          FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab;
        RETURN v;
    END;

    PROCEDURE run(p_sql VARCHAR2, p_tab VARCHAR2) IS
    BEGIN
        IF c_dry THEN
            RAISE_APPLICATION_ERROR(-20901, 'DRY: ' || p_tab || ' 에 DDL 필요 — ' || SUBSTR(p_sql, 1, 120));
        END IF;
        EXECUTE IMMEDIATE p_sql;
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE IN (-14452, -14450) THEN
            DBMS_OUTPUT.PUT_LINE('ERROR   ' || p_tab || ' : ' || SQLERRM || ' -> 사용 중 세션 존재, BE 재기동 후 재실행');
        ELSIF SQLCODE <> -20901 THEN
            DBMS_OUTPUT.PUT_LINE('ERROR   ' || p_tab || ' : ' || SQLERRM || ' :: ' || SUBSTR(p_sql, 1, 200));
        END IF;
        RAISE;
    END;

    PROCEDURE grant_to(p_tab VARCHAR2, p_grantee VARCHAR2, p_privs VARCHAR2) IS
    BEGIN
        IF c_dry THEN RETURN; END IF;
        EXECUTE IMMEDIATE 'GRANT ' || p_privs || ' ON ' || p_tab || ' TO ' || p_grantee;
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE IN (-1917, -1919) THEN DBMS_OUTPUT.PUT_LINE('  WARN  ' || p_grantee || ' 없음, GRANT 생략 (' || p_tab || ')');
        ELSE RAISE; END IF;
    END;

    FUNCTION exists_tab(p_tab VARCHAR2) RETURN BOOLEAN IS n PLS_INTEGER;
    BEGIN SELECT COUNT(*) INTO n FROM USER_TABLES WHERE TABLE_NAME = p_tab; RETURN n > 0; END;

    FUNCTION exists_obj(p_name VARCHAR2, p_type VARCHAR2) RETURN BOOLEAN IS n PLS_INTEGER;
    BEGIN SELECT COUNT(*) INTO n FROM USER_OBJECTS WHERE OBJECT_NAME = p_name AND OBJECT_TYPE = p_type; RETURN n > 0; END;

    /* GTT: TRUE = 새로 만들었음 */
    FUNCTION ensure_gtt(p_tab VARCHAR2, p_sig VARCHAR2, p_ddl VARCHAR2) RETURN BOOLEAN IS
        v VARCHAR2(4000);
    BEGIN
        IF NOT exists_tab(p_tab) THEN
            run(p_ddl, p_tab); v_cre := v_cre + 1;
            DBMS_OUTPUT.PUT_LINE('CREATE  ' || p_tab); RETURN TRUE;
        END IF;
        v := cur_sig(p_tab);
        IF v = p_sig THEN
            v_skip := v_skip + 1; DBMS_OUTPUT.PUT_LINE('SKIP    ' || p_tab || ' (구조 동일)'); RETURN FALSE;
        END IF;
        DBMS_OUTPUT.PUT_LINE('DIFF    ' || p_tab);
        DBMS_OUTPUT.PUT_LINE('  현재  ' || v);
        DBMS_OUTPUT.PUT_LINE('  기준  ' || p_sig);
        run('DROP TABLE ' || p_tab || ' PURGE', p_tab);
        run(p_ddl, p_tab); v_rebld := v_rebld + 1;
        DBMS_OUTPUT.PUT_LINE('REBUILD ' || p_tab); RETURN TRUE;
    END;

    PROCEDURE ensure_index(p_tab VARCHAR2, p_idx VARCHAR2, p_ddl VARCHAR2) IS n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM USER_INDEXES WHERE INDEX_NAME = p_idx;
        IF n = 0 THEN run(p_ddl, p_tab); DBMS_OUTPUT.PUT_LINE('  INDEX ' || p_idx); END IF;
    END;

    /* R322 영구 테이블 컬럼 속성 동기화 — 클라우드 값과 비교해 ADD·MODIFY, 못 하면 MANUAL 줄 */
    PROCEDURE manual(p_tab VARCHAR2, p_col VARCHAR2, p_corp VARCHAR2, p_why VARCHAR2) IS
    BEGIN
        v_man := v_man + 1;
        DBMS_OUTPUT.PUT_LINE('MANUAL  ' || p_tab || '.' || p_col || ' 사내 ' || p_corp || ' : ' || p_why);
    END;

    PROCEDURE alt(p_sql VARCHAR2, p_tab VARCHAR2, p_what VARCHAR2) IS
    BEGIN
        run(p_sql, p_tab); v_alt := v_alt + 1;
        DBMS_OUTPUT.PUT_LINE(RPAD(p_what, 8) || p_sql);
    END;

    PROCEDURE set_null(p_tab VARCHAR2, p_col VARCHAR2, p_null VARCHAR2, p_corp VARCHAR2) IS
    BEGIN
        alt('ALTER TABLE ' || p_tab || ' MODIFY (' || p_col || CASE WHEN p_null = 'N' THEN ' NOT NULL)' ELSE ' NULL)' END, p_tab, 'NULL');
    EXCEPTION WHEN OTHERS THEN
        IF SQLCODE = -20901 THEN RAISE; END IF;
        manual(p_tab, p_col, p_corp, 'NULL 여부 변경 실패 ' || SQLERRM);
    END;

    FUNCTION col_used(p_tab VARCHAR2, p_col VARCHAR2) RETURN BOOLEAN IS n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM (
            SELECT 1 FROM USER_IND_COLUMNS I WHERE I.TABLE_NAME = p_tab AND I.COLUMN_NAME = p_col
            UNION ALL
            SELECT 1 FROM USER_CONS_COLUMNS K JOIN USER_CONSTRAINTS C ON C.CONSTRAINT_NAME = K.CONSTRAINT_NAME
             WHERE K.TABLE_NAME = p_tab AND K.COLUMN_NAME = p_col
               AND (C.CONSTRAINT_TYPE IN ('P', 'U', 'R')
                    OR (C.CONSTRAINT_TYPE = 'C' AND NVL(C.SEARCH_CONDITION_VC, '~') <> '"' || p_col || '" IS NOT NULL')));
        RETURN n > 0;
    END;

    /* 바로 MODIFY 못 하는 변경(타입 변경·줄임): 새 컬럼 ADD → 값 복사 → 원 컬럼 DROP → 이름 바꿈. 값 변환 실패면 원 컬럼 유지 */
    PROCEDURE copy_col(p_tab VARCHAR2, p_col VARCHAR2, p_tdef VARCHAR2, p_dflt VARCHAR2, p_expr VARCHAR2, p_corp VARCHAR2) IS
        v_tmp VARCHAR2(128) := SUBSTR(p_col, 1, 120) || '$NEW';
        n PLS_INTEGER;
    BEGIN
        IF col_used(p_tab, p_col) THEN
            manual(p_tab, p_col, p_corp, '인덱스·제약이 쓰는 컬럼 — 복사 변경 안 함'); RETURN;
        END IF;
        SELECT COUNT(*) INTO n FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab AND COLUMN_NAME = v_tmp;
        IF n > 0 THEN
            manual(p_tab, p_col, p_corp, '임시 컬럼 ' || v_tmp || ' 이 이미 있음(앞 실행 중단) — 값 확인 뒤 삭제하고 다시 실행'); RETURN;
        END IF;
        alt('ALTER TABLE ' || p_tab || ' ADD (' || v_tmp || ' ' || p_tdef || CASE WHEN p_dflt IS NOT NULL THEN ' DEFAULT ' || p_dflt END || ')', p_tab, 'COPY');
        BEGIN
            EXECUTE IMMEDIATE 'UPDATE ' || p_tab || ' SET ' || v_tmp || ' = ' || REPLACE(p_expr, '#C', p_col);
            DBMS_OUTPUT.PUT_LINE('  COPY  ' || p_tab || '.' || p_col || ' -> ' || v_tmp || ' ' || SQL%ROWCOUNT || '행');
            COMMIT;
        EXCEPTION WHEN OTHERS THEN
            ROLLBACK;
            manual(p_tab, p_col, p_corp, '값 변환 실패 ' || SQLERRM || ' — 원 컬럼 유지');
            EXECUTE IMMEDIATE 'ALTER TABLE ' || p_tab || ' DROP COLUMN ' || v_tmp;
            RETURN;
        END;
        alt('ALTER TABLE ' || p_tab || ' DROP COLUMN ' || p_col, p_tab, 'DROP');
        alt('ALTER TABLE ' || p_tab || ' RENAME COLUMN ' || v_tmp || ' TO ' || p_col, p_tab, 'RENAME');
    END;

    /* 변경 문장을 만들지 못한 컬럼(가상·IDENTITY·미지원 타입): 클라우드에 없거나 타입·NULL 이 다르면 MANUAL */
    PROCEDURE chk_col(p_tab VARCHAR2, p_col VARCHAR2, p_dt VARCHAR2, p_null VARCHAR2, p_corp VARCHAR2, p_why VARCHAR2) IS n PLS_INTEGER;
    BEGIN
        SELECT COUNT(*) INTO n FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab AND COLUMN_NAME = p_col AND DATA_TYPE = p_dt AND NULLABLE = p_null;
        IF n = 0 THEN manual(p_tab, p_col, p_corp, p_why); END IF;
    END;

    PROCEDURE sync_col(p_tab VARCHAR2, p_col VARCHAR2, p_dt VARCHAR2, p_len NUMBER, p_cu VARCHAR2, p_prec NUMBER, p_scale NUMBER,
                       p_null VARCHAR2, p_tdef VARCHAR2, p_dflt VARCHAR2) IS
        c_chr  CONSTANT VARCHAR2(100) := ',VARCHAR2,NVARCHAR2,CHAR,NCHAR,';
        c_cast CONSTANT VARCHAR2(100) := ',VARCHAR2,NVARCHAR2,CHAR,NCHAR,NUMBER,FLOAT,DATE,';
        v_corp VARCHAR2(400) := p_tdef || CASE WHEN p_null = 'N' THEN ' NOT NULL' END;
        v_dt VARCHAR2(128); v_len NUMBER; v_cu VARCHAR2(1); v_prec NUMBER; v_scale NUMBER; v_null VARCHAR2(1);
        v_expr VARCHAR2(400); v_max NUMBER; v_sql VARCHAR2(1000);
    BEGIN
        BEGIN
            SELECT DATA_TYPE, CASE WHEN DATA_TYPE = 'RAW' THEN DATA_LENGTH ELSE CHAR_LENGTH END, CHAR_USED, DATA_PRECISION, DATA_SCALE, NULLABLE
              INTO v_dt, v_len, v_cu, v_prec, v_scale, v_null
              FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab AND COLUMN_NAME = p_col;
        EXCEPTION WHEN NO_DATA_FOUND THEN
            v_dt := NULL;
        END;
        IF v_dt IS NULL THEN
            BEGIN
                alt('ALTER TABLE ' || p_tab || ' ADD (' || p_col || ' ' || p_tdef || CASE WHEN p_dflt IS NOT NULL THEN ' DEFAULT ' || p_dflt END || ')', p_tab, 'ADD');
            EXCEPTION WHEN OTHERS THEN
                IF SQLCODE = -20901 THEN RAISE; END IF;
                manual(p_tab, p_col, v_corp, '컬럼 ADD 실패 ' || SQLERRM); RETURN;
            END;
            IF p_null = 'N' THEN set_null(p_tab, p_col, 'N', v_corp); END IF;
            RETURN;
        END IF;
        IF v_dt = p_dt THEN
            IF NVL(v_len, -1) <> NVL(p_len, -1) OR NVL(v_cu, '~') <> NVL(p_cu, '~') OR NVL(v_prec, -1) <> NVL(p_prec, -1) OR NVL(v_scale, -1) <> NVL(p_scale, -1) THEN
                v_sql := 'ALTER TABLE ' || p_tab || ' MODIFY (' || p_col || ' ' || p_tdef || ')';
                IF c_dry THEN run(v_sql, p_tab); END IF;
                BEGIN
                    EXECUTE IMMEDIATE v_sql;
                    v_alt := v_alt + 1; DBMS_OUTPUT.PUT_LINE('MODIFY  ' || v_sql);
                EXCEPTION WHEN OTHERS THEN
                    -- 줄임·정밀도 변경을 바로 못 함(ORA-01440, ORA-01441 등) → 새 컬럼 복사
                    DBMS_OUTPUT.PUT_LINE('  MODIFY 불가 ' || p_tab || '.' || p_col || ' (' || SUBSTR(SQLERRM, 1, 120) || ') -> 새 컬럼 복사');
                    copy_col(p_tab, p_col, p_tdef, p_dflt, 'CAST(#C AS ' || p_tdef || ')', v_corp);
                END;
            END IF;
        ELSE
            IF p_dt IN ('CLOB', 'NCLOB') AND (INSTR(c_chr, ',' || v_dt || ',') > 0 OR v_dt IN ('CLOB', 'NCLOB')) THEN
                v_expr := CASE p_dt WHEN 'CLOB' THEN 'TO_CLOB(#C)' ELSE 'TO_NCLOB(#C)' END;
            ELSIF INSTR(c_chr, ',' || p_dt || ',') > 0 AND v_dt IN ('CLOB', 'NCLOB') THEN
                EXECUTE IMMEDIATE 'SELECT NVL(MAX(DBMS_LOB.GETLENGTH(' || p_col || ')), 0) FROM ' || p_tab INTO v_max;
                IF v_max > p_len THEN
                    manual(p_tab, p_col, v_corp, '클라우드 값 최대 ' || v_max || '자 > 사내 길이 ' || p_len); RETURN;
                END IF;
                v_expr := 'DBMS_LOB.SUBSTR(#C, ' || p_len || ', 1)';
            ELSIF (INSTR(c_cast, ',' || p_dt || ',') > 0 OR p_dt LIKE 'TIMESTAMP%') AND (INSTR(c_cast, ',' || v_dt || ',') > 0 OR v_dt LIKE 'TIMESTAMP%') THEN
                v_expr := 'CAST(#C AS ' || p_tdef || ')';
            END IF;
            IF v_expr IS NULL THEN
                manual(p_tab, p_col, v_corp, '클라우드 ' || v_dt || ' -> 사내 ' || p_dt || ' 변환 문장 없음'); RETURN;
            END IF;
            copy_col(p_tab, p_col, p_tdef, p_dflt, v_expr, v_corp);
        END IF;
        SELECT NULLABLE INTO v_null FROM USER_TAB_COLUMNS WHERE TABLE_NAME = p_tab AND COLUMN_NAME = p_col;
        IF v_null <> p_null THEN set_null(p_tab, p_col, p_null, v_corp); END IF;
    END;

    /* 컬럼 순서를 사내와 맞춤(ADD·복사로 뒤로 간 컬럼). 한 컬럼씩 INVISIBLE → VISIBLE 로 끝으로 보냄. 사내 컬럼이 다 있을 때만 */
    PROCEDURE fix_order(p_tab VARCHAR2, p_cols SYS.ODCIVARCHAR2LIST) IS
        v_cloud SYS.ODCIVARCHAR2LIST;
        v_first PLS_INTEGER := 0;
    BEGIN
        SELECT C.COLUMN_NAME BULK COLLECT INTO v_cloud FROM USER_TAB_COLUMNS C
         WHERE C.TABLE_NAME = p_tab AND C.COLUMN_ID IS NOT NULL AND C.COLUMN_NAME IN (SELECT COLUMN_VALUE FROM TABLE(p_cols))
         ORDER BY C.COLUMN_ID;
        IF v_cloud.COUNT <> p_cols.COUNT THEN RETURN; END IF;
        FOR i IN 1 .. p_cols.COUNT LOOP
            IF v_cloud(i) <> p_cols(i) THEN v_first := i; EXIT; END IF;
        END LOOP;
        IF v_first = 0 THEN RETURN; END IF;
        FOR i IN v_first .. p_cols.COUNT LOOP
            BEGIN
                alt('ALTER TABLE ' || p_tab || ' MODIFY (' || p_cols(i) || ' INVISIBLE)', p_tab, 'ORDER');
                alt('ALTER TABLE ' || p_tab || ' MODIFY (' || p_cols(i) || ' VISIBLE)', p_tab, 'ORDER');
            EXCEPTION WHEN OTHERS THEN
                IF SQLCODE = -20901 THEN RAISE; END IF;
                BEGIN EXECUTE IMMEDIATE 'ALTER TABLE ' || p_tab || ' MODIFY (' || p_cols(i) || ' VISIBLE)'; EXCEPTION WHEN OTHERS THEN NULL; END;
                manual(p_tab, '(컬럼 순서)', p_cols(i) || ' 이후 순서', '순서 맞춤 실패 ' || SQLERRM);
                RETURN;
            END;
        END LOOP;
    END;
BEGIN
    /* ZT_R322_T : 영구 테이블 8 cols — 없으면 생성, 있으면 컬럼마다 사내 값과 비교해 ADD·MODIFY(R322) */
    IF NOT exists_tab('ZT_R322_T') THEN
        run(q'~CREATE TABLE ZT_R322_T (D DATE)~', 'ZT_R322_T'); v_cre := v_cre + 1; DBMS_OUTPUT.PUT_LINE('CREATE  ZT_R322_T');
    ELSE
        DBMS_OUTPUT.PUT_LINE('EXISTS  ZT_R322_T (컬럼 속성 비교)');
        sync_col('ZT_R322_T', 'D', 'DATE', 0, NULL, CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'Y', 'DATE', NULL);
        sync_col('ZT_R322_T', 'A', 'VARCHAR2', 50, 'B', CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'N', 'VARCHAR2(50)', NULL);
        sync_col('ZT_R322_T', 'B', 'NUMBER', 0, NULL, 3, 0, 'Y', 'NUMBER(3,0)', NULL);
        sync_col('ZT_R322_T', 'C', 'CLOB', 0, NULL, CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'Y', 'CLOB', NULL);
        sync_col('ZT_R322_T', 'X', 'VARCHAR2', 20, 'B', CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'Y', 'VARCHAR2(20)', NULL);
        sync_col('ZT_R322_T', 'W', 'VARCHAR2', 10, 'B', CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'Y', 'VARCHAR2(10)', NULL);
        sync_col('ZT_R322_T', 'E', 'NUMBER', 0, NULL, CAST(NULL AS NUMBER), CAST(NULL AS NUMBER), 'N', 'NUMBER', '0');
        chk_col('ZT_R322_T', 'L', 'LONG', 'Y', 'LONG', '데이터 타입 LONG — 변경 문장 미지원');
        fix_order('ZT_R322_T', SYS.ODCIVARCHAR2LIST('D', 'A', 'B', 'C', 'X', 'W', 'E', 'L'));
    END IF;

    DBMS_OUTPUT.PUT_LINE('RESULT  CREATE=' || v_cre || '  REBUILD=' || v_rebld || '  SKIP=' || v_skip || '  ALTER=' || v_alt || '  MANUAL=' || v_man);
END;
/
