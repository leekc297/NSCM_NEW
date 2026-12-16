-- UI_적용점검_SCP0098_20261215_1945 (클라우드 PKG_SCP0098 에 1354, 1458, 1650, 1715, 1945 판 중 어디까지 들어갔는지 확인)
-- 실행 : SCM_MGR 접속, 전체 F5(SQL Developer, DBeaver) 또는 SQL*Plus @파일. 조회만 함(DB 에 쓰지 않음)
-- 결과 : 실행 폴더의 UI_SCP0098_20261215_1945_RESULT.log 1개를 회신. SPOOL 을 못 쓰는 도구는 Output 창의 VQ 줄 전체를 회신
-- 사내 기준 = ZIOUI1 PKG_SCP0098 BODY LAST_DDL 2026-12-15 19:37:52 (1945 판까지 반영), 조회 2026-12-15 19:45
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK OFF
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET TRIMSPOOL ON
WHENEVER SQLERROR CONTINUE
SPOOL UI_SCP0098_20261215_1945_RESULT.log APPEND
ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
DECLARE
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    TYPE T_STR IS TABLE OF VARCHAR2(200) INDEX BY PLS_INTEGER;
    -- 변경 표시 9종 (줄 단위 건수)
    MK      T_STR;
    CUR     T_NUM;
    -- 단계 6개 x 표시 9종 기대 건수 (사내 BEFORE, AFTER, AFTER3, AFTER6, AFTER7, AFTER8 원문에서 셈)
    TYPE T_MAT IS TABLE OF T_NUM INDEX BY PLS_INTEGER;
    EXPV    T_MAT;
    STG     T_STR;
    NXT     T_STR;
    LENV    T_NUM;
    YMV     T_NUM;
    DSV     T_NUM;
    N_YM    NUMBER;
    N_DS    NUMBER;
    N_LEN   NUMBER;
    N_LINE  NUMBER;
    N_HIT   PLS_INTEGER := 0;
    N_BAD   PLS_INTEGER := 0;
    OK      BOOLEAN;
    V_ST    VARCHAR2(30);
    V_DDL   VARCHAR2(30);
    V_TMP   VARCHAR2(4000);
    PROCEDURE W(P VARCHAR2) IS BEGIN DBMS_OUTPUT.PUT_LINE(P); END;
    FUNCTION CNT_LINE(P_PAT VARCHAR2) RETURN NUMBER IS
        N NUMBER;
    BEGIN
        SELECT COUNT(*) INTO N FROM ALL_SOURCE S
         WHERE S.OWNER = 'SCM_MGR' AND S.NAME = 'PKG_SCP0098' AND S.TYPE = 'PACKAGE BODY'
           AND INSTR(UPPER(S.TEXT), UPPER(P_PAT)) > 0;
        RETURN N;
    END;
    PROCEDURE SETV(P_I PLS_INTEGER, A1 NUMBER, A2 NUMBER, A3 NUMBER, A4 NUMBER, A5 NUMBER, A6 NUMBER, A7 NUMBER, A8 NUMBER, A9 NUMBER) IS
    BEGIN
        EXPV(P_I)(1) := A1; EXPV(P_I)(2) := A2; EXPV(P_I)(3) := A3; EXPV(P_I)(4) := A4;
        EXPV(P_I)(5) := A5; EXPV(P_I)(6) := A6; EXPV(P_I)(7) := A7; EXPV(P_I)(8) := A8; EXPV(P_I)(9) := A9;
    END;
BEGIN
    W('VQ|HEAD|SCP0098|APPLY_STAGE_1945|' || SYS_CONTEXT('USERENV','DB_NAME') || '|' || SYS_CONTEXT('USERENV','SERVICE_NAME') || '|' || USER || '|' || TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'));

    MK(1) := '[E20261215-SCP0098CAPAYMD]'; MK(2) := '[E20261215-SCP0098NOCALC]'; MK(3) := '[E20261215-SCP0098ITEMNM]';
    MK(4) := '[E20261215-SCP0098DAYJOIN]'; MK(5) := '[E20261215-SCP0098PVKEY]';  MK(6) := '[E20261215-SCP0098FACTOR]';
    MK(7) := '[E20261215-SCP0098NOYM]';    MK(8) := '[E20261215-SCP0098DS2]';   MK(9) := '[E20261215-SCP0098KMLD]';
    STG(1) := '0 변경 전(12-15 작업 전 원문)';           SETV(1, 0,0,0,0,0,0,0,0,0); LENV(1) := 170712; YMV(1) := 2; DSV(1) := 0;
    STG(2) := '1 1354 판(일 CAPA 1번 쓰기)';             SETV(2, 1,0,0,0,0,0,0,0,0); LENV(2) := 168893; YMV(2) := 2; DSV(2) := 0;
    STG(3) := '2 1458 판(CALC 임시 표 없앰)';            SETV(3, 1,4,0,0,0,0,0,0,0); LENV(3) := 169167; YMV(3) := 2; DSV(3) := 0;
    STG(4) := '3 1650 판(품목 별칭, 라인 x 일, 피벗 번호 키)'; SETV(4, 1,4,2,3,2,0,0,0,0); LENV(4) := 172860; YMV(4) := 2; DSV(4) := 0;
    STG(5) := '4 1715 판(곱할 값, 월별 목록 없앰, 표본 추정)'; SETV(5, 1,4,1,2,2,3,2,1,0); LENV(5) := 172778; YMV(5) := 1; DSV(5) := 1;
    STG(6) := '5 1945 판(일 칸 = 월 값 x 일 곱할 값)';   SETV(6, 1,3,1,1,2,1,2,1,7); LENV(6) := 174091; YMV(6) := 1; DSV(6) := 1;
    NXT(1) := '1354 V2 → 1458 → 1650 → 1715 → 1945 판 20 파일 차례로 실행';
    NXT(2) := '1458 → 1650 → 1715 → 1945 판 20 파일 차례로 실행';
    NXT(3) := '1650 → 1715 → 1945 판 20 파일 차례로 실행';
    NXT(4) := '1945 판 20 파일 실행';
    NXT(5) := '1945 판 20 파일 실행';
    NXT(6) := '추가 실행 없음';

    -- R1 객체 상태
    FOR R IN (SELECT O.OBJECT_TYPE, O.STATUS, TO_CHAR(O.LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS') DDL
                FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SCP0098' ORDER BY O.OBJECT_TYPE) LOOP
        W('VQ|R1|' || R.OBJECT_TYPE || '|' || R.STATUS || '|LAST_DDL ' || R.DDL);
        IF R.STATUS <> 'VALID' THEN N_BAD := N_BAD + 1; END IF;
        IF R.OBJECT_TYPE = 'PACKAGE BODY' THEN V_ST := R.STATUS; V_DDL := R.DDL; END IF;
    END LOOP;
    IF V_ST IS NULL THEN W('VQ|R1|PACKAGE BODY|없음|전체 메뉴 패키지 필요'); N_BAD := N_BAD + 1; END IF;

    -- R2 컴파일 오류
    FOR R IN (SELECT E.TYPE, E.LINE, E.POSITION, SUBSTR(E.TEXT, 1, 300) TXT FROM ALL_ERRORS E
               WHERE E.OWNER = 'SCM_MGR' AND E.NAME = 'PKG_SCP0098' ORDER BY E.TYPE, E.SEQUENCE) LOOP
        W('VQ|R2|' || R.TYPE || '|' || R.LINE || ':' || R.POSITION || '|' || REPLACE(R.TXT, CHR(10), ' '));
        N_BAD := N_BAD + 1;
    END LOOP;

    -- R3 변경 표시 건수(줄 단위)
    FOR I IN 1 .. 9 LOOP
        CUR(I) := CNT_LINE(MK(I));
        W('VQ|R3|' || MK(I) || '|' || CUR(I) || '건|1945 판 기대 ' || EXPV(6)(I) || '건');
    END LOOP;
    N_YM := CNT_LINE('INSERT INTO GT_SCP0098_ITEM_LIST_YYYYMM');
    N_DS := CNT_LINE('OPT_PARAM(''optimizer_dynamic_sampling'' 2)');
    SELECT NVL(SUM(LENGTH(S.TEXT)), 0), COUNT(*) INTO N_LEN, N_LINE FROM ALL_SOURCE S
     WHERE S.OWNER = 'SCM_MGR' AND S.NAME = 'PKG_SCP0098' AND S.TYPE = 'PACKAGE BODY';
    W('VQ|R3|INSERT INTO GT_SCP0098_ITEM_LIST_YYYYMM 줄|' || N_YM || '건|1715, 1945 판 기대 1건(LINE 프로시저 1곳만 남음)');
    W('VQ|R3|표본 추정 2 힌트 줄|' || N_DS || '건|1715, 1945 판 기대 1건');
    W('VQ|R3|본문 길이|' || N_LEN || '자 ' || N_LINE || '줄|사내 1945 판 174091자 3196줄(클라우드는 이번 변경과 무관한 곳이 달라 길이 차가 있을 수 있음, 판정에 쓰지 않음)');

    -- R4 단계 판정
    FOR S IN 1 .. 6 LOOP
        OK := TRUE;
        FOR I IN 1 .. 9 LOOP
            IF CUR(I) <> EXPV(S)(I) THEN OK := FALSE; END IF;
        END LOOP;
        IF OK AND N_YM = YMV(S) AND N_DS = DSV(S) THEN
            N_HIT := S;
        END IF;
    END LOOP;
    IF N_HIT > 0 THEN
        W('VQ|R4|단계|' || STG(N_HIT) || '|남은 실행: ' || NXT(N_HIT) || '|사내 같은 단계 길이 ' || LENV(N_HIT) || '자, 클라우드와 차 ' || (N_LEN - LENV(N_HIT)) || '자');
    ELSE
        N_BAD := N_BAD + 1;
        FOR S IN 1 .. 6 LOOP
            V_TMP := NULL;
            FOR I IN 1 .. 9 LOOP
                IF CUR(I) <> EXPV(S)(I) THEN
                    V_TMP := V_TMP || SUBSTR(MK(I), 11, LENGTH(MK(I)) - 11) || ' ' || CUR(I) || '/' || EXPV(S)(I) || ' ';
                END IF;
            END LOOP;
            IF N_YM <> YMV(S) THEN V_TMP := V_TMP || 'YYYYMM INSERT ' || N_YM || '/' || YMV(S) || ' '; END IF;
            IF N_DS <> DSV(S) THEN V_TMP := V_TMP || 'DS2 힌트 ' || N_DS || '/' || DSV(S) || ' '; END IF;
            W('VQ|R4|단계 불일치|' || STG(S) || '|다른 항목(현재/기대): ' || V_TMP);
        END LOOP;
    END IF;

    -- R5 원장 SCP_MST_CAPA PK (1945 판 일 칸 계산 전제: 품목 x 월 1행)
    SELECT LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION) INTO V_TMP
      FROM ALL_CONSTRAINTS C JOIN ALL_CONS_COLUMNS CC ON CC.OWNER = C.OWNER AND CC.CONSTRAINT_NAME = C.CONSTRAINT_NAME
     WHERE C.OWNER = 'SCM_MGR' AND C.TABLE_NAME = 'SCP_MST_CAPA' AND C.CONSTRAINT_TYPE = 'P';
    W('VQ|R5|SCP_MST_CAPA PK|' || NVL(V_TMP, '없음') || '|기대 DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM');
    IF NVL(V_TMP, '-') <> 'DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM' THEN N_BAD := N_BAD + 1; END IF;

    -- R6 백업 표(05_BACKUP 실행 흔적), 시험 패키지 남은 것
    FOR R IN (SELECT T.TABLE_NAME FROM ALL_TABLES T WHERE T.OWNER = 'SCM_MGR' AND T.TABLE_NAME LIKE 'ZB\_SCP0098\_%' ESCAPE '\' ORDER BY 1) LOOP
        W('VQ|R6|백업 표|' || R.TABLE_NAME);
    END LOOP;
    FOR R IN (SELECT O.OBJECT_NAME, O.OBJECT_TYPE FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SCP0098_T') LOOP
        W('VQ|R6|시험 패키지 남음|' || R.OBJECT_NAME || ' ' || R.OBJECT_TYPE);
    END LOOP;

    -- R7 대표 문구(표시가 맞아도 본문이 바뀌었는지 한 번 더 확인)
    W('VQ|R7|곱할 값 계산 줄(A.FACTOR)|' || CNT_LINE('* A.FACTOR') || '건|1715 판 1건, 1945 판 0건');
    W('VQ|R7|품목 라인 배정 존재 확인(NO_UNNEST)|' || CNT_LINE('/*+ NO_UNNEST */') || '건|1715, 1945 판 1건');
    W('VQ|R7|일 칸 곱(KM.M_)|' || CNT_LINE('KM.M_') || '건|1945 판 1건, 그 전 0건');
    W('VQ|R7|라인 x 일 곱할 값 피벗(PIVOT ( MAX(FACTOR))|' || CNT_LINE('PIVOT ( MAX(FACTOR)') || '건|1945 판 1건, 그 전 0건');
    W('VQ|R7|V_CALC_D 줄|' || CNT_LINE('V_CALC_D') || '건|1945 판 3건, 그 전 0건');

    W('VQ|END|이상 ' || N_BAD || '건|점검 R1~R7');
END;
/
SPOOL OFF
