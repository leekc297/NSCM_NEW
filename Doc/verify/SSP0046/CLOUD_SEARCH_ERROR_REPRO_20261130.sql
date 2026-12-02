-- SSP0046 조회 SQL ERROR 확인 SQL 2 (화면과 같은 인자로 조회 SP 실행, 끝에 ROLLBACK)
-- 실행 계정 SCM_MGR, 전체 F5. 오류가 나는 클라우드(개발)에서 실행. 결과 = DBMS_OUTPUT
-- 조회 SP 는 첫 조회 사용자의 기본 측정값을 SCM_MST_TITLESET_USER 에 넣음. 화면 조회와 같은 동작이며 ROLLBACK 으로 되돌림
-- V_USER 가 NULL 이면 SSP0046 화면 로그의 마지막 사용자로 실행. 오류 난 사용자 ID 를 넣어도 됨
-- [사내] ZIOUI1 2026-11-30 10:42 실측, 사용자 minyonglee1, 기간 20261130~20270124, 오류 0건
--   머리글 Pack Biz 81 85행, Cell Biz 81 85행
--   조회 Pack Biz 81 475행 3.2초, Cell Biz 81 90행 1.1초, Pack Biz 82 820행 3.9초, Cell Biz 82 20행 0.7초
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

DECLARE
    V_USER  VARCHAR2(50) := NULL;
    V_FROM  VARCHAR2(8)  := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_TO    VARCHAR2(8)  := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
    V_ALL   VARCHAR2(10) := 'ALL';
    V_NONE  VARCHAR2(10) := NULL;

    PROCEDURE SHOW_ERR(P_STEP VARCHAR2, P_T0 NUMBER, P_ERR VARCHAR2, P_BT VARCHAR2) IS
        V_LN NUMBER;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('  오류 단계 = ' || P_STEP || ', ' || ROUND((DBMS_UTILITY.GET_TIME - P_T0) / 100, 1) || '초');
        DBMS_OUTPUT.PUT_LINE('  ' || SUBSTR(P_ERR, 1, 1500));
        DBMS_OUTPUT.PUT_LINE('  ' || SUBSTR(P_BT, 1, 1500));
        V_LN := TO_NUMBER(REGEXP_SUBSTR(P_BT, 'PKG_SSP0046", line ([0-9]+)', 1, 1, NULL, 1));
        FOR R IN (SELECT LINE, TEXT
                    FROM ALL_SOURCE
                   WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SSP0046' AND TYPE = 'PACKAGE BODY'
                     AND LINE BETWEEN V_LN - 2 AND V_LN + 3
                   ORDER BY LINE)
        LOOP
            DBMS_OUTPUT.PUT_LINE('  ' || R.LINE || ' : ' || RTRIM(SUBSTR(R.TEXT, 1, 160), CHR(10) || CHR(13)));
        END LOOP;
    END;

    PROCEDURE READ_ALL(P_RC IN OUT SYS_REFCURSOR, P_CNT OUT NUMBER) IS
        V_CUR  INTEGER;
        V_COL  INTEGER;
        V_DESC DBMS_SQL.DESC_TAB2;
        V_VAL  VARCHAR2(4000);
    BEGIN
        P_CNT := 0;
        V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(P_RC);
        DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COL, V_DESC);
        FOR I IN 1 .. V_COL
        LOOP
            DBMS_SQL.DEFINE_COLUMN(V_CUR, I, V_VAL, 4000);
        END LOOP;
        WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0
        LOOP
            P_CNT := P_CNT + 1;
        END LOOP;
        DBMS_SQL.CLOSE_CURSOR(V_CUR);
    END;

    PROCEDURE RUN_TITLE(P_SHEET VARCHAR2, P_DIV VARCHAR2) IS
        V_RC   SYS_REFCURSOR;
        V_RS   SYS_REFCURSOR;
        V_CNT  NUMBER;
        V_T0   NUMBER := DBMS_UTILITY.GET_TIME;
        V_STEP VARCHAR2(100 CHAR) := '프로시저 실행';
    BEGIN
        DBMS_OUTPUT.PUT_LINE('== 머리글 / ' || P_SHEET || ' / ' || P_DIV);
        EXECUTE IMMEDIATE 'BEGIN SCM_MGR.PKG_SSP0046.P_SSP0046_GET_SPREAD_TITLE(:1,:2,:3,:4,:5,:6,:7); END;'
            USING V_FROM, V_TO, V_USER, P_SHEET, P_DIV, OUT V_RC, OUT V_RS;
        V_STEP := '결과 읽기';
        READ_ALL(V_RC, V_CNT);
        DBMS_OUTPUT.PUT_LINE('  정상 ' || V_CNT || '행, ' || ROUND((DBMS_UTILITY.GET_TIME - V_T0) / 100, 1) || '초');
    EXCEPTION
        WHEN OTHERS THEN
            SHOW_ERR(V_STEP, V_T0, SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || DBMS_UTILITY.FORMAT_ERROR_STACK);
    END;

    PROCEDURE RUN_SEARCH(P_SHEET VARCHAR2, P_DIV VARCHAR2) IS
        V_RC   SYS_REFCURSOR;
        V_RS   SYS_REFCURSOR;
        V_CNT  NUMBER;
        V_T0   NUMBER := DBMS_UTILITY.GET_TIME;
        V_STEP VARCHAR2(100 CHAR) := '프로시저 실행';
    BEGIN
        DBMS_OUTPUT.PUT_LINE('== 조회 / ' || P_SHEET || ' / ' || P_DIV);
        EXECUTE IMMEDIATE 'BEGIN SCM_MGR.PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST(:1,:2,:3,:4,:5,:6,:7,:8,:9,:10,:11,:12,:13); END;'
            USING P_SHEET, P_DIV, V_ALL, V_ALL, V_ALL, V_ALL, V_NONE, V_NONE, V_FROM, V_TO, V_USER, OUT V_RC, OUT V_RS;
        V_STEP := '결과 읽기';
        READ_ALL(V_RC, V_CNT);
        DBMS_OUTPUT.PUT_LINE('  정상 ' || V_CNT || '행, ' || ROUND((DBMS_UTILITY.GET_TIME - V_T0) / 100, 1) || '초');
        ROLLBACK;
    EXCEPTION
        WHEN OTHERS THEN
            SHOW_ERR(V_STEP, V_T0, SQLERRM, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE || DBMS_UTILITY.FORMAT_ERROR_STACK);
            ROLLBACK;
    END;
BEGIN
    IF V_USER IS NULL THEN
        SELECT MAX(CREATED_BY) KEEP (DENSE_RANK LAST ORDER BY LOG_ST_DTM)
          INTO V_USER
          FROM SCM_MGR.SCM_COM_SYS_LOG
         WHERE MNU_ID = 'SSP0046';
    END IF;
    DBMS_OUTPUT.PUT_LINE('사용자 = ' || NVL(V_USER, '(없음)') || ', 기간 = ' || V_FROM || '~' || V_TO);
    IF V_USER IS NULL THEN
        DBMS_OUTPUT.PUT_LINE('SSP0046 화면 로그 없음. V_USER 에 사용자 ID 를 넣고 다시 실행');
        RETURN;
    END IF;
    RUN_TITLE('Pack Biz', '81');
    RUN_TITLE('Cell Biz', '81');
    RUN_SEARCH('Pack Biz', '81');
    RUN_SEARCH('Cell Biz', '81');
    RUN_SEARCH('Pack Biz', '82');
    RUN_SEARCH('Cell Biz', '82');
    ROLLBACK;
END;
/
