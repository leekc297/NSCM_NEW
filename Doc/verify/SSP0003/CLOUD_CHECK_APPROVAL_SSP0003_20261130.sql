-- SSP0003 목록 Approval 빈 값 확인 쿼리 (조회만 함, 저장 문장 없음)
-- 실행 계정 SCM_MGR, 클라우드 QA 에서 전체 F5. 결과 = DBMS_OUTPUT 의 AP 줄 전체를 회신
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

DECLARE
    C_FROM CONSTANT VARCHAR2(8) := '20261125';
    C_TO   CONSTANT VARCHAR2(8) := '20261125';
    RC     SYS_REFCURSOR;
    RC2    SYS_REFCURSOR;
    H      INTEGER;
    N_COL  INTEGER;
    D      DBMS_SQL.DESC_TAB;
    V      VARCHAR2(4000);
    L      VARCHAR2(4000);
    N      PLS_INTEGER := 0;

    PROCEDURE W(P VARCHAR2) IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE('AP|' || SUBSTR(P, 1, 4000));
    END;
BEGIN
    W('0|' || SYS_CONTEXT('USERENV', 'DB_NAME') || '|' || SYS_CONTEXT('USERENV', 'CURRENT_SCHEMA') || '|' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS'));

    -- [1] 요청별 승인자 값과 사용자 등록 상태, 빈 값 사유
    FOR X IN (SELECT A.CHANGE_REQ_NO, A.DIVISION_ID, A.CHANGE_REQ_STATUS, A.APPROVAL_USER, A.APPROVAL_DEPT
                   , C.USER_ID, C.USER_NM, C.USER_ENG_NM, C.USE_YN, C.LAST_UPDATED_BY, C.LAST_UPDATE_DATE
                   , (SELECT COUNT(*) FROM SCM_ADM_USER_M U WHERE UPPER(TRIM(U.USER_ID)) = UPPER(TRIM(A.APPROVAL_USER))) AS CI_CNT
                FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
                   , SCM_ADM_USER_M C
               WHERE C.USER_ID(+) = A.APPROVAL_USER
                 AND A.VALID_YN = 'Y'
                 AND A.CHANGE_REQ_STATUS = 'Q'
                 AND A.REQUEST_TIME >= TO_DATE(C_FROM, 'YYYYMMDD')
                 AND A.REQUEST_TIME < TO_DATE(C_TO, 'YYYYMMDD') + 1
               ORDER BY A.REQUEST_TIME DESC)
    LOOP
        W('1|' || X.CHANGE_REQ_NO || '|DIV=' || X.DIVISION_ID || '|승인자=[' || X.APPROVAL_USER || ']|부서=' || X.APPROVAL_DEPT
          || '|사용자ID=[' || X.USER_ID || ']|이름=[' || X.USER_NM || ']|영문=[' || X.USER_ENG_NM || ']|USE_YN=[' || X.USE_YN || ']'
          || '|변경=' || X.LAST_UPDATED_BY || ' ' || TO_CHAR(X.LAST_UPDATE_DATE, 'YYYY-MM-DD HH24:MI:SS') || '|판정='
          || CASE WHEN X.APPROVAL_USER IS NULL THEN 'A 요청에 승인자 없음'
                  WHEN X.USER_ID IS NULL AND X.CI_CNT > 0 THEN 'B 사용자ID 대소문자 또는 공백 차이'
                  WHEN X.USER_ID IS NULL THEN 'C 사용자 미등록'
                  WHEN NVL(X.USE_YN, '-') <> 'Y' THEN 'D 사용 안 함 사용자'
                  WHEN X.USER_NM IS NULL THEN 'E 사용자 이름 없음'
                  ELSE 'F 이름 표시 대상' END);
    END LOOP;

    -- [2] chaeeunl 과 같은 이름의 사용자
    FOR X IN (SELECT U.USER_ID, U.USER_NM, U.USE_YN, U.ACNT_LOK_YN, U.DEPT_ID, U.LAST_UPDATED_BY, U.LAST_UPDATE_DATE
                FROM SCM_ADM_USER_M U
               WHERE UPPER(U.USER_ID) = 'CHAEEUNL'
                  OR UPPER(REPLACE(U.USER_ENG_NM, ' ')) = 'CHAEEUNLEE')
    LOOP
        W('2|' || X.USER_ID || '|' || X.USER_NM || '|USE_YN=' || X.USE_YN || '|잠금=' || X.ACNT_LOK_YN || '|부서=' || X.DEPT_ID
          || '|변경=' || X.LAST_UPDATED_BY || ' ' || TO_CHAR(X.LAST_UPDATE_DATE, 'YYYY-MM-DD HH24:MI:SS'));
    END LOOP;

    -- [3] 조회 프로시저 결과
    PKG_SSP0003.P_SSP0003_GET_CHG_REQ_CONFIRM('ALL', 'ALL', NULL, C_FROM, C_TO, 'Q', 'KO', NULL, 'ALL', RC, RC2);
    H := DBMS_SQL.TO_CURSOR_NUMBER(RC);
    DBMS_SQL.DESCRIBE_COLUMNS(H, N_COL, D);
    FOR I IN 1 .. N_COL LOOP
        DBMS_SQL.DEFINE_COLUMN(H, I, V, 4000);
    END LOOP;
    WHILE DBMS_SQL.FETCH_ROWS(H) > 0 LOOP
        N := N + 1;
        L := NULL;
        FOR I IN 1 .. N_COL LOOP
            IF D(I).COL_NAME IN ('CHANGE_REQ_NO', 'APPROVAL_USER', 'APPROVAL_USER_NAME', 'APPROVAL_DEPT', 'DELEGATEE_USER_NAME') THEN
                DBMS_SQL.COLUMN_VALUE(H, I, V);
                L := L || '|' || D(I).COL_NAME || '=[' || V || ']';
            END IF;
        END LOOP;
        W('3' || L);
    END LOOP;
    DBMS_SQL.CLOSE_CURSOR(H);
    W('3|조회 ' || N || '행');
    FETCH RC2 INTO L, V;
    W('3|결과 ' || L || ' ' || V);
    CLOSE RC2;

    -- [4] 패키지 변경 일시, 승인자 사용 여부 조건 줄
    FOR X IN (SELECT O.OBJECT_TYPE, O.STATUS, O.LAST_DDL_TIME
                FROM ALL_OBJECTS O
               WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0003')
    LOOP
        W('4|' || X.OBJECT_TYPE || '|' || X.STATUS || '|' || TO_CHAR(X.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS'));
    END LOOP;
    FOR X IN (SELECT S.LINE, TRIM(REPLACE(REPLACE(S.TEXT, CHR(10)), CHR(13))) AS T
                FROM ALL_SOURCE S
               WHERE S.OWNER = 'SCM_MGR' AND S.NAME = 'PKG_SSP0003' AND S.TYPE = 'PACKAGE BODY' AND S.LINE < 600
                 AND (S.TEXT LIKE '%C.USE_YN(+)%' OR S.TEXT LIKE '%USER_ID(+) = A.APPROVAL_USER%')
               ORDER BY S.LINE)
    LOOP
        W('4|' || X.LINE || '|' || X.T);
    END LOOP;

    -- [5] 2026-11-30 오전 사내 보완 2건의 클라우드 반영 여부
    SELECT COUNT(*) INTO N FROM SCM_ADM_USER_M WHERE USER_ID = 'yeji.yang';
    W('5|yeji.yang 등록 ' || N || '건');
    FOR X IN (SELECT LAST_UPDATED_BY, LAST_UPDATE_DATE
                   , CASE WHEN INSTR(SQL_DTL_CTN, 'NVL(@param1, @sesLangCd)') > 0 THEN '반영' ELSE '미반영' END AS ST
                FROM SCM_ADM_CMBO_SQL_M WHERE SQL_ID = 'Dept')
    LOOP
        W('5|Dept 콤보 ' || X.ST || '|' || X.LAST_UPDATED_BY || ' ' || TO_CHAR(X.LAST_UPDATE_DATE, 'YYYY-MM-DD HH24:MI:SS'));
    END LOOP;

    -- [6] 최근 30일 요청의 승인자 이름 상태별 건수
    FOR X IN (SELECT T.ST, COUNT(*) AS CNT
                FROM (SELECT CASE WHEN A.APPROVAL_USER IS NULL THEN 'A 요청에 승인자 없음'
                                  WHEN C.USER_ID IS NULL THEN 'B/C 사용자 미등록 또는 ID 표기 차이'
                                  WHEN NVL(C.USE_YN, '-') <> 'Y' THEN 'D 사용 안 함 사용자'
                                  WHEN C.USER_NM IS NULL THEN 'E 사용자 이름 없음'
                                  ELSE 'F 이름 표시 대상' END AS ST
                        FROM SSP_ANL_SHIP_CONFIRM_CHG_REQ A
                           , SCM_ADM_USER_M C
                       WHERE C.USER_ID(+) = A.APPROVAL_USER
                         AND A.VALID_YN = 'Y'
                         AND A.REQUEST_TIME >= TRUNC(SYSDATE) - 30) T
               GROUP BY T.ST
               ORDER BY 1)
    LOOP
        W('6|' || X.ST || '|' || X.CNT || '건');
    END LOOP;
    W('END');
END;
/
