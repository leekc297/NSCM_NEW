# -*- coding: utf-8 -*-
"""SSP0045 클라우드 구간별 속도 점검 SQL 생성 (사내 ZIOUI1 비교 기준값 포함)
  python -u 20_build_section_check.py <YYYYMMDD_HHMM>
입력: 17_corp_facts.json(테이블 통계, 파라미터), 19_corp_idx.json(인덱스)
출력: Doc/PERF_점검/UI/SSP0045/UI_구간점검_SSP0045_<stamp>.sql
"""
import sys, json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
STAMP = sys.argv[1]
OUT = pathlib.Path(r'C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0045') / f'UI_구간점검_SSP0045_{STAMP}.sql'
RES = f'UI_구간점검_SSP0045_{STAMP}_RESULT.log'
facts = json.load(open(HERE / '17_corp_facts.json', encoding='utf-8'))
idx = json.load(open(HERE / '19_corp_idx.json', encoding='utf-8'))

# 사내 V$SQL 의 SQL_ID → 구간 이름 (SQL_ID 는 문장 글자로 정해져 원문이 같으면 클라우드도 같음)
SECTIONS = [
    ('g6u72w9byzuqz', '00 임시표 비우기'), ('9q77zf711scdt', '00 임시표 비우기'), ('32m2d3wvhv0m7', '00 임시표 비우기'),
    ('2hw4hyk5znb8t', '00 임시표 비우기'), ('bvaquvjry12g3', '00 임시표 비우기'), ('3km7mwgp32xgy', '00 임시표 비우기'),
    ('0pyjsf39azp48', '00 임시표 비우기'), ('7b8y330u8fmah', '00 임시표 비우기'), ('9a1ctc3da0g3j', '00 임시표 비우기'),
    ('210191ggmmsmg', '00 임시표 비우기'), ('71p4bsfqsny2r', '00 임시표 비우기'), ('ck6tzyn1y5hxw', '00 임시표 비우기'),
    ('gj0p79r5rn9dk', '01 계획 버전 조회'),
    ('aghhfgf3yv8gy', '02 FG 출하계획 대상'),
    ('0u5an7hsarxa6', '03 SCP Plan(주간)'),
    ('bp66bkgc3k22n', '04 Ship Plan(일별)'),
    ('bbqx0khp9kc69', '05 ERP 출하 실적'),
    ('7403v41jnmfjs', '06 Ship Req 출하 요청'),
    ('c9k4hy3mv01ut', '07 OWMS 출하 요청'),
    ('a2r3twp7p09a3', '08 대상 품목'),
    ('37612qsqacufg', '09 소형(40) 기준'),
    ('dqh0bwdcz2quv', '10 출하 행(1~6 분기)'),
    ('7rrfs4p2s1qh6', '10 출하 행(1~7 분기, 12-03 수정 전)'),
    ('dr1whbwxhrk4f', '11 대상 품목 있음 확인(12-03 추가)'),
    ('f558x52qdcku6', '12 특성 공정 목록(12-03 추가)'),
    ('fhtjwgccacxsz', '13 Inspection plan(12-03 분리)'),
    ('6unh3hxb4m3u6', '14 LT DAY 정리'),
    ('fc962zyb9m6f1', '15 재고'),
    ('8734qyqysfha3', '16 계산 수량'),
    ('bncmsd9a8ff45', '17 W/H BOH(Plan)'),
    ('cgpx3u3vhmaj9', '18 W/H BOH(Req)'),
    ('bswtrf38cvyky', '19 Requestor'),
    ('5yn7h9h0yan43', '20 출하 행 추가 1'),
    ('7yavxdz2qmfxh', '21 출하 행 추가 2'),
    ('7c496n4r8nk6n', '22 피벗 자료'),
    ('43sgqs9vs9kff', '23 일자 열 목록'),
    ('4rw61xqztps7f', '24 결과 조회(피벗)'),
]
lbl_case = '\n'.join(f"                   WHEN '{s}' THEN '{n}'" for s, n in SECTIONS)

tabs = [t for t in facts['tabs'] if t[6] == 'N']
corp_tab = '\n'.join(
    ("  SELECT " if i == 0 else "  UNION ALL SELECT ")
    + f"'{o}' AS OWNER, '{t}' AS TABLE_NAME, {n if n is not None else 'NULL'} AS CORP_ROWS, "
    + (f"'{a}'" if a else 'NULL') + " AS CORP_ANALYZED FROM DUAL"
    for i, (o, t, n, b, a, st, tmp) in enumerate(tabs))
corp_idx = '\n'.join(
    ("  SELECT " if i == 0 else "  UNION ALL SELECT ")
    + f"'{o}' AS OWNER, '{t}' AS TABLE_NAME, '{n}' AS INDEX_NAME, '{cols}' AS CORP_COLS FROM DUAL"
    for i, (o, t, n, u, s, cols) in enumerate(idx))
tab_in = ', '.join(f"('{o}', '{t}')" for o, t, *_ in tabs)
prm = facts['prm']
corp_prm = '\n'.join(
    ("  SELECT " if i == 0 else "  UNION ALL SELECT ") + f"'{n}' AS NAME, '{v}' AS CORP_VALUE FROM DUAL"
    for i, (n, v) in enumerate(prm))


def block(key, title, body, check):
    return f"""
PROMPT
PROMPT ===== [{key}] {title}
-- ==============================================================================================================
-- [{key}] {title}
-- 확인 : {check}
-- ==============================================================================================================
{body.strip()}
PROMPT
PROMPT ===== END [{key}]
"""


HEAD = f"""-- ==============================================================================================================
-- UI_구간점검_SSP0045_{STAMP} : SSP0045 Shipment Request 조회 구간별 속도 점검 (클라우드 실행용)
-- 실행 : SQL*Plus @파일 또는 SQL Developer F5. SQL*Plus 는 실행 전 NLS_LANG=KOREAN_KOREA.AL32UTF8 설정
-- 결과 : 실행 폴더의 {RES} 파일 1개를 회신
-- DB 에 쓰지 않음. 조회 프로시저 PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST 는 GT 임시표만 쓰고 COMMIT 없음. 파일 끝에서 ROLLBACK
-- 소요 : [K3] 조합 6개 x 2회 + [K4] 1회. 조합, 횟수는 [K3] 첫 줄 V_LIST, V_REPEAT 값만 바꿈
-- V$SQL, V$MYSTAT, V$SESSION_EVENT, V$SQL_PLAN 조회 권한이 없으면 해당 항목만 '권한 없음' 으로 나오고 나머지는 진행
-- 사내 기준값(통계, 인덱스, 파라미터, 구간 이름) = 사내 ZIOUI1 2026-12-03 14:57 조회값
-- ==============================================================================================================
SET DEFINE OFF
SET ECHO OFF
SET FEEDBACK ON
SET TIMING ON
SET SERVEROUTPUT ON SIZE UNLIMITED
SET LINESIZE 32767
SET PAGESIZE 50000
SET TAB OFF
SET TRIMSPOOL ON
SET SQLBLANKLINES ON
SET AUTOCOMMIT OFF
SET EXITCOMMIT OFF
WHENEVER SQLERROR CONTINUE
SPOOL {RES} APPEND
PROMPT
PROMPT ===== START UI_구간점검_SSP0045_{STAMP}
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS START_DT, SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, USER AS LOGIN_USER FROM DUAL;
"""

K0 = block('K0', '현재 스키마 고정', "ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;", '오류 없이 끝남')

K1 = block('K1', '적용 판 확인', """
SELECT O.OBJECT_TYPE
     , O.STATUS
     , TO_CHAR(O.LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
     , (SELECT NVL(MAX('Y'), 'N') FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE
           AND S.TEXT LIKE '%2026.12.03 속도 : 대상 품목이 없으면 Inspection plan 조회 건너뜀%') AS APPLIED_YN
     , (SELECT COUNT(*) || ' / ' || SUM(LENGTH(REPLACE(S.TEXT, CHR(13)))) FROM ALL_SOURCE S WHERE S.OWNER = O.OWNER AND S.NAME = O.OBJECT_NAME AND S.TYPE = O.OBJECT_TYPE) AS LINES_CHARS
     , CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '2245 / 125981' END AS CORP_LINES_CHARS
  FROM ALL_OBJECTS O
 WHERE O.OWNER = 'SCM_MGR'
   AND O.OBJECT_NAME = 'PKG_SSP0045'
 ORDER BY O.OBJECT_TYPE;
SELECT COUNT(*) AS OPERATION_CHAR_CNT
  FROM SCM_ADM_LOOKUP_MASTER_DETAIL
 WHERE LOOKUP_TYPE = 'OPERATION_CHAR'
   AND VALID_YN = 'Y';
""", 'APPLIED_YN = Y, LINES_CHARS = CORP_LINES_CHARS. OPERATION_CHAR_CNT 가 10 을 넘으면 Inspection plan 이 종전 문장으로 실행됨')

K2 = block('K2', '점검 권한 확인', """
DECLARE
    V_N NUMBER;
    PROCEDURE CHK(P_NAME VARCHAR2, P_SQL VARCHAR2) IS
    BEGIN
        EXECUTE IMMEDIATE P_SQL INTO V_N;
        DBMS_OUTPUT.PUT_LINE('[권한] ' || RPAD(P_NAME, 20) || ' 있음');
    EXCEPTION
        WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[권한] ' || RPAD(P_NAME, 20) || ' 없음 : ' || SQLERRM);
    END;
BEGIN
    CHK('V$SQL', 'SELECT COUNT(*) FROM V$SQL WHERE ROWNUM = 1');
    CHK('V$SQL_PLAN', 'SELECT COUNT(*) FROM V$SQL_PLAN WHERE ROWNUM = 1');
    CHK('V$MYSTAT', 'SELECT COUNT(*) FROM V$MYSTAT WHERE ROWNUM = 1');
    CHK('V$SESSION_EVENT', 'SELECT COUNT(*) FROM V$SESSION_EVENT WHERE ROWNUM = 1');
    CHK('V$PARAMETER', 'SELECT COUNT(*) FROM V$PARAMETER WHERE ROWNUM = 1');
END;
/
""", '권한 없음 항목은 [K3] 구간 표, 세션 통계, [K4] 계획, [K6] 이 빠짐. 이때는 DBA 계정으로 같은 파일 실행 요청')

K3 = block('K3', '구간별 소요 (조합마다 조회 실행 후 문장별 증가분)', f"""
DECLARE
    V_LIST      VARCHAR2(200) := '40P,40A,81P,81A,82P,82A';   /* 사업부 + 운영 그룹(P/A). 이 줄의 값만 바꿔 실행 */
    V_REPEAT    PLS_INTEGER   := 2;                          /* 조합마다 실행 횟수. 1회차 = 캐시 비었을 때, 2회차 = 캐시 찬 뒤 */
    V_FROM      VARCHAR2(8)   := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_TO        VARCHAR2(8)   := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
    TYPE T_REC IS RECORD (E NUMBER, CPU NUMBER, IO NUMBER, G NUMBER, D NUMBER, X NUMBER, R NUMBER, TXT VARCHAR2(200));
    TYPE T_MAP IS TABLE OF T_REC INDEX BY VARCHAR2(80);
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(80);
    M0 T_MAP; M1 T_MAP; S0 T_NUM; S1 T_NUM; W0 T_NUM; W1 T_NUM;
    V_PID       NUMBER;
    V_VSQL      BOOLEAN := TRUE;
    V_VSES      BOOLEAN := TRUE;
    V_TOK       VARCHAR2(10);
    V_DIV       VARCHAR2(10);
    V_OPG       VARCHAR2(10);
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR;
    V_CUR INTEGER; V_COLS INTEGER; V_DESC DBMS_SQL.DESC_TAB2; V_ROWS NUMBER;
    V_CODE VARCHAR2(100); V_MSG VARCHAR2(4000); V_EV VARCHAR2(100);
    T0 NUMBER; T1 NUMBER; T2 NUMBER;
    K VARCHAR2(80); V_SUM NUMBER; V_OTH NUMBER; V_D T_REC;

    FUNCTION LBL(P_SQL_ID VARCHAR2, P_TXT VARCHAR2) RETURN VARCHAR2 IS
    BEGIN
        RETURN CASE P_SQL_ID
{lbl_case}
                   ELSE '?? ' || SUBSTR(P_TXT, 1, 45)
               END;
    END;

    FUNCTION F2(P NUMBER) RETURN VARCHAR2 IS BEGIN RETURN LPAD(TO_CHAR(NVL(P, 0), 'FM9999990.00'), 9); END;

    PROCEDURE SNAP_SQL(M OUT T_MAP) IS
        C SYS_REFCURSOR; L NUMBER; SID VARCHAR2(13); PH NUMBER; REC T_REC;
    BEGIN
        IF NOT V_VSQL THEN RETURN; END IF;
        OPEN C FOR 'SELECT PROGRAM_LINE#, SQL_ID, PLAN_HASH_VALUE, SUM(ELAPSED_TIME), SUM(CPU_TIME), SUM(USER_IO_WAIT_TIME)'
                || ', SUM(BUFFER_GETS), SUM(DISK_READS), SUM(EXECUTIONS), SUM(ROWS_PROCESSED)'
                || ', MAX(SUBSTR(REGEXP_REPLACE(SQL_TEXT, ''[[:space:]]+'', '' ''), 1, 120))'
                || ' FROM V$SQL WHERE PROGRAM_ID = :1 GROUP BY PROGRAM_LINE#, SQL_ID, PLAN_HASH_VALUE' USING V_PID;
        LOOP
            FETCH C INTO L, SID, PH, REC.E, REC.CPU, REC.IO, REC.G, REC.D, REC.X, REC.R, REC.TXT;
            EXIT WHEN C%NOTFOUND;
            M(LPAD(L, 6, '0') || ' ' || SID || ' ' || PH) := REC;
        END LOOP;
        CLOSE C;
    EXCEPTION
        WHEN OTHERS THEN
            V_VSQL := FALSE;
            DBMS_OUTPUT.PUT_LINE('[K3] V$SQL 권한 없음, 구간 표 빠짐 : ' || SQLERRM);
    END;

    PROCEDURE SNAP_SES(S OUT T_NUM, W OUT T_NUM) IS
        C SYS_REFCURSOR; N VARCHAR2(80); V NUMBER;
    BEGIN
        IF NOT V_VSES THEN RETURN; END IF;
        OPEN C FOR 'SELECT N.NAME, M.VALUE FROM V$MYSTAT M JOIN V$STATNAME N ON N.STATISTIC# = M.STATISTIC#'
                || ' WHERE N.NAME IN (''CPU used by this session'', ''session logical reads'', ''physical reads'', ''physical read total bytes'''
                || ', ''sorts (disk)'', ''workarea executions - onepass'', ''workarea executions - multipass'', ''parse count (hard)'')';
        LOOP FETCH C INTO N, V; EXIT WHEN C%NOTFOUND; S(N) := V; END LOOP;
        CLOSE C;
        OPEN C FOR 'SELECT EVENT, TIME_WAITED_MICRO FROM V$SESSION_EVENT WHERE SID = SYS_CONTEXT(''USERENV'', ''SID'') AND WAIT_CLASS <> ''Idle''';
        LOOP FETCH C INTO N, V; EXIT WHEN C%NOTFOUND; W(N) := V; END LOOP;
        CLOSE C;
    EXCEPTION
        WHEN OTHERS THEN
            V_VSES := FALSE;
            DBMS_OUTPUT.PUT_LINE('[K3] V$MYSTAT / V$SESSION_EVENT 권한 없음, 세션 통계 빠짐 : ' || SQLERRM);
    END;

    FUNCTION NV(T T_NUM, P VARCHAR2) RETURN NUMBER IS BEGIN IF T.EXISTS(P) THEN RETURN T(P); END IF; RETURN 0; END;
BEGIN
    SELECT OBJECT_ID INTO V_PID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    DBMS_OUTPUT.PUT_LINE('[K3] 기간 ' || V_FROM || ' ~ ' || V_TO || ' · 같은 시각에 다른 사용자가 SSP0045 를 조회하면 그 소요도 더해짐');
    FOR I IN 1 .. REGEXP_COUNT(V_LIST, ',') + 1 LOOP
        V_TOK := TRIM(REGEXP_SUBSTR(V_LIST, '[^,]+', 1, I));
        V_DIV := SUBSTR(V_TOK, 1, LENGTH(V_TOK) - 1);
        V_OPG := SUBSTR(V_TOK, -1);
        FOR R IN 1 .. V_REPEAT LOOP
            M0.DELETE; M1.DELETE; S0.DELETE; S1.DELETE; W0.DELETE; W1.DELETE;
            SNAP_SQL(M0); SNAP_SES(S0, W0);
            T0 := DBMS_UTILITY.GET_TIME;
            BEGIN
                PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST(V_DIV, V_OPG, NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'perfchk', 'F', RC1, RC2);
                T1 := DBMS_UTILITY.GET_TIME;
                V_ROWS := 0;
                V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
                DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
                WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP V_ROWS := V_ROWS + 1; END LOOP;
                DBMS_SQL.CLOSE_CURSOR(V_CUR);
                FETCH RC2 INTO V_CODE, V_MSG, V_EV;
                CLOSE RC2;
            EXCEPTION
                WHEN OTHERS THEN
                    T1 := NVL(T1, DBMS_UTILITY.GET_TIME);
                    V_CODE := 'ERR';
                    V_MSG := SQLERRM;
            END;
            T2 := DBMS_UTILITY.GET_TIME;
            SNAP_SQL(M1); SNAP_SES(S1, W1);
            DBMS_OUTPUT.PUT_LINE(' ');
            DBMS_OUTPUT.PUT_LINE('[K3] ' || V_DIV || '/' || V_OPG || ' ' || R || '회차 · 프로시저 ' || TRIM(F2((T1 - T0) / 100))
                || '초 · 결과 읽기 ' || TRIM(F2((T2 - T1) / 100)) || '초 · 합 ' || TRIM(F2((T2 - T0) / 100))
                || '초 · 행 ' || V_ROWS || ' · CODE ' || V_CODE || ' ' || SUBSTR(V_MSG, 1, 200));
            IF V_VSQL THEN
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('구간', 38) || '     소요초     CPU초  디스크대기초   BUFFER_GETS  DISK_READS  실행  처리행  SQL_ID         PLAN_HASH');
                V_SUM := 0; V_OTH := 0;
                K := M1.FIRST;
                WHILE K IS NOT NULL LOOP
                    V_D := M1(K);
                    IF M0.EXISTS(K) THEN
                        V_D.E := V_D.E - M0(K).E; V_D.CPU := V_D.CPU - M0(K).CPU; V_D.IO := V_D.IO - M0(K).IO;
                        V_D.G := V_D.G - M0(K).G; V_D.D := V_D.D - M0(K).D; V_D.X := V_D.X - M0(K).X; V_D.R := V_D.R - M0(K).R;
                    END IF;
                    IF V_D.X > 0 OR V_D.E > 0 THEN
                        V_SUM := V_SUM + V_D.E;
                        IF V_D.E >= 10000 THEN
                            DBMS_OUTPUT.PUT_LINE('  ' || RPAD(LBL(SUBSTR(K, 8, 13), V_D.TXT), 38) || F2(V_D.E / 1E6) || ' ' || F2(V_D.CPU / 1E6) || '    ' || F2(V_D.IO / 1E6)
                                || LPAD(V_D.G, 14) || LPAD(V_D.D, 12) || LPAD(V_D.X, 6) || LPAD(V_D.R, 8) || '  ' || SUBSTR(K, 8));
                        ELSE
                            V_OTH := V_OTH + V_D.E;
                        END IF;
                    END IF;
                    K := M1.NEXT(K);
                END LOOP;
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('(0.01초 미만 문장 합)', 38) || F2(V_OTH / 1E6));
                DBMS_OUTPUT.PUT_LINE('  ' || RPAD('(문장 합)', 38) || F2(V_SUM / 1E6) || ' · 합 초와 차이 = PL/SQL 처리, 결과 전달');
            END IF;
            IF V_VSES THEN
                DBMS_OUTPUT.PUT_LINE('  세션 : CPU ' || TRIM(F2((NV(S1, 'CPU used by this session') - NV(S0, 'CPU used by this session')) / 100))
                    || '초 · logical reads ' || (NV(S1, 'session logical reads') - NV(S0, 'session logical reads'))
                    || ' · physical reads ' || (NV(S1, 'physical reads') - NV(S0, 'physical reads'))
                    || ' (' || ROUND((NV(S1, 'physical read total bytes') - NV(S0, 'physical read total bytes')) / 1048576) || ' MB)'
                    || ' · hard parse ' || (NV(S1, 'parse count (hard)') - NV(S0, 'parse count (hard)'))
                    || ' · disk sort ' || (NV(S1, 'sorts (disk)') - NV(S0, 'sorts (disk)'))
                    || ' · onepass ' || (NV(S1, 'workarea executions - onepass') - NV(S0, 'workarea executions - onepass'))
                    || ' · multipass ' || (NV(S1, 'workarea executions - multipass') - NV(S0, 'workarea executions - multipass')));
                K := W1.FIRST;
                WHILE K IS NOT NULL LOOP
                    IF W1(K) - NV(W0, K) >= 10000 THEN
                        DBMS_OUTPUT.PUT_LINE('  대기 : ' || RPAD(K, 45) || F2((W1(K) - NV(W0, K)) / 1E6) || '초');
                    END IF;
                    K := W1.NEXT(K);
                END LOOP;
            END IF;
        END LOOP;
    END LOOP;
    ROLLBACK;
END;
/
""", '조합, 회차마다 합 초와 구간별 소요초. 소요초가 큰 구간의 SQL_ID 는 [K4] 에서 계획 확인. 디스크대기초가 소요초 대부분이면 디스크 읽기 대기, CPU초가 대부분이면 읽는 양(BUFFER_GETS) 문제')

K4 = block('K4', '느린 문장 실행 계획 (실제 행 수 포함)', """
ALTER SESSION SET STATISTICS_LEVEL = ALL;
DECLARE
    V_DIV       VARCHAR2(10) := '81';     /* [K3] 에서 가장 느린 조합의 사업부. 이 줄의 값만 바꿔 실행 */
    V_OPG       VARCHAR2(10) := 'A';      /* 운영 그룹 */
    V_MIN_SEC   NUMBER       := 0.5;      /* 이 초 이상 걸린 문장만 계획 출력 */
    V_FROM      VARCHAR2(8)  := TO_CHAR(SYSDATE, 'YYYYMMDD');
    V_TO        VARCHAR2(8)  := TO_CHAR(SYSDATE + 55, 'YYYYMMDD');
    TYPE T_NUM IS TABLE OF NUMBER INDEX BY VARCHAR2(40);
    E0 T_NUM; E1 T_NUM;
    V_PID NUMBER; C SYS_REFCURSOR; SID VARCHAR2(13); CH NUMBER; V NUMBER; K VARCHAR2(40); L VARCHAR2(4000);
    RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; V_CUR INTEGER; V_COLS INTEGER; V_DESC DBMS_SQL.DESC_TAB2; T0 NUMBER;
    PROCEDURE SNAP(E OUT T_NUM) IS
    BEGIN
        OPEN C FOR 'SELECT SQL_ID, CHILD_NUMBER, ELAPSED_TIME FROM V$SQL WHERE PROGRAM_ID = :1' USING V_PID;
        LOOP FETCH C INTO SID, CH, V; EXIT WHEN C%NOTFOUND; E(SID || ' ' || CH) := V; END LOOP;
        CLOSE C;
    END;
BEGIN
    SELECT OBJECT_ID INTO V_PID FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    SNAP(E0);
    T0 := DBMS_UTILITY.GET_TIME;
    PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST(V_DIV, V_OPG, NULL, NULL, V_FROM, V_TO, 'SSP0045', 'Shipment Request', 'perfchk', 'F', RC1, RC2);
    V_CUR := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
    DBMS_SQL.DESCRIBE_COLUMNS2(V_CUR, V_COLS, V_DESC);
    WHILE DBMS_SQL.FETCH_ROWS(V_CUR) > 0 LOOP NULL; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(V_CUR);
    CLOSE RC2;
    DBMS_OUTPUT.PUT_LINE('[K4] ' || V_DIV || '/' || V_OPG || ' 실행 ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9999990.00') || '초 (계획 통계 수집 중이라 [K3] 보다 느림)');
    SNAP(E1);
    K := E1.FIRST;
    WHILE K IS NOT NULL LOOP
        IF E1(K) - CASE WHEN E0.EXISTS(K) THEN E0(K) ELSE 0 END >= V_MIN_SEC * 1E6 THEN
            DBMS_OUTPUT.PUT_LINE(' ');
            DBMS_OUTPUT.PUT_LINE('[K4] SQL_ID ' || K || ' · ' || TO_CHAR((E1(K) - CASE WHEN E0.EXISTS(K) THEN E0(K) ELSE 0 END) / 1E6, 'FM9999990.00') || '초');
            OPEN C FOR 'SELECT PLAN_TABLE_OUTPUT FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(:1, :2, ''ALLSTATS LAST +PREDICATE''))'
                USING SUBSTR(K, 1, INSTR(K, ' ') - 1), TO_NUMBER(SUBSTR(K, INSTR(K, ' ') + 1));
            LOOP FETCH C INTO L; EXIT WHEN C%NOTFOUND; DBMS_OUTPUT.PUT_LINE(L); END LOOP;
            CLOSE C;
        END IF;
        K := E1.NEXT(K);
    END LOOP;
    ROLLBACK;
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('[K4] 오류 ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        ROLLBACK;
END;
/
ALTER SESSION SET STATISTICS_LEVEL = TYPICAL;
""", 'SQL_ID 마다 계획 표. A-Rows(실제 행), Buffers, A-Time 이 큰 줄이 병목 위치. E-Rows 와 A-Rows 차이가 크면 통계 문제')

K5A = block('K5-1', '테이블 통계 (사내와 비교)', f"""
WITH CORP AS (
{corp_tab}
)
SELECT C.OWNER
     , C.TABLE_NAME
     , C.CORP_ROWS
     , S.NUM_ROWS AS CLOUD_ROWS
     , CASE WHEN C.CORP_ROWS > 0 THEN ROUND(S.NUM_ROWS / C.CORP_ROWS, 2) END AS CLOUD_VS_CORP
     , C.CORP_ANALYZED
     , TO_CHAR(S.LAST_ANALYZED, 'YYYY-MM-DD') AS CLOUD_ANALYZED
     , S.STALE_STATS AS CLOUD_STALE
     , S.STATTYPE_LOCKED AS CLOUD_LOCKED
     , CASE WHEN S.TABLE_NAME IS NULL THEN '클라우드 통계 행 없음(권한 또는 객체 없음)' END AS NOTE
  FROM CORP C
  LEFT JOIN ALL_TAB_STATISTICS S
    ON S.OWNER = C.OWNER
   AND S.TABLE_NAME = C.TABLE_NAME
   AND S.OBJECT_TYPE = 'TABLE'
 ORDER BY C.CORP_ROWS DESC NULLS LAST;
""", 'CLOUD_ANALYZED 가 비었거나 오래됨, CLOUD_STALE = YES, CLOUD_VS_CORP 가 1 과 크게 다른 큰 테이블')

K5B = block('K5-2', '인덱스 (사내와 비교)', f"""
WITH CORP AS (
{corp_idx}
)
, CLOUD AS (
SELECT I.TABLE_OWNER AS OWNER
     , I.TABLE_NAME
     , I.INDEX_NAME
     , I.STATUS
     , LISTAGG(IC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY IC.COLUMN_POSITION) AS CLOUD_COLS
  FROM ALL_INDEXES I
  JOIN ALL_IND_COLUMNS IC
    ON IC.INDEX_OWNER = I.OWNER
   AND IC.INDEX_NAME = I.INDEX_NAME
 WHERE (I.TABLE_OWNER, I.TABLE_NAME) IN ({tab_in})
 GROUP BY I.TABLE_OWNER, I.TABLE_NAME, I.INDEX_NAME, I.STATUS
)
SELECT NVL(C.OWNER, D.OWNER) AS OWNER
     , NVL(C.TABLE_NAME, D.TABLE_NAME) AS TABLE_NAME
     , NVL(C.INDEX_NAME, D.INDEX_NAME) AS INDEX_NAME
     , CASE WHEN D.INDEX_NAME IS NULL THEN '클라우드 없음'
            WHEN C.INDEX_NAME IS NULL THEN '클라우드만 있음'
            WHEN D.STATUS NOT IN ('VALID', 'N/A') THEN '클라우드 ' || D.STATUS
            WHEN REGEXP_REPLACE(C.CORP_COLS, 'SYS_NC[0-9]+\\$', 'SYS_NC') <> REGEXP_REPLACE(D.CLOUD_COLS, 'SYS_NC[0-9]+\\$', 'SYS_NC') THEN '열 다름'
            ELSE '같음' END AS RESULT
     , CAST(SUBSTR(C.CORP_COLS, 1, 200) AS VARCHAR2(200)) AS CORP_COLS
     , CAST(SUBSTR(D.CLOUD_COLS, 1, 200) AS VARCHAR2(200)) AS CLOUD_COLS
  FROM CORP C
  FULL OUTER JOIN CLOUD D
    ON D.OWNER = C.OWNER
   AND D.TABLE_NAME = C.TABLE_NAME
   AND D.INDEX_NAME = C.INDEX_NAME
 ORDER BY CASE WHEN D.INDEX_NAME IS NULL OR C.INDEX_NAME IS NULL THEN 0 ELSE 1 END, 1, 2, 3;
""", "RESULT 가 '같음' 이 아닌 행. '클라우드 없음' 이면 그 인덱스를 쓰는 구간이 느려짐")

K6 = block('K6', 'DB 설정값 (사내와 비교)', f"""
WITH CORP AS (
{corp_prm}
)
SELECT C.NAME
     , C.CORP_VALUE
     , CAST(SUBSTR(P.VALUE, 1, 40) AS VARCHAR2(40)) AS CLOUD_VALUE
     , CASE WHEN NVL(P.VALUE, '-') = C.CORP_VALUE THEN '같음' ELSE '다름' END AS RESULT
  FROM CORP C
  LEFT JOIN V$PARAMETER P
    ON P.NAME = C.NAME
 ORDER BY CASE WHEN NVL(P.VALUE, '-') = C.CORP_VALUE THEN 1 ELSE 0 END, C.NAME;
""", "RESULT = 다름 인 행. optimizer_features_enable, 메모리(sga, pga), cpu_count 차이")

K7 = block('K7', '화면 조회 이력 (12-03 적용 전후)', """
WITH PRM AS (SELECT 14 AS P_DAYS, 500000 AS P_LOG_ROWS FROM DUAL)   /* 조회 일수, 최근 로그 행 수 범위. 이 줄의 값만 바꿔 실행 */
, RNG AS (SELECT MAX(X.LOG_SEQ) - MAX(PRM.P_LOG_ROWS) AS FROM_SEQ FROM SCM_COM_SQL_LOG X, PRM)
, APPLY AS (SELECT MAX(O.LAST_DDL_TIME) AS APPLY_TIME FROM ALL_OBJECTS O WHERE O.OWNER = 'SCM_MGR' AND O.OBJECT_NAME = 'PKG_SSP0045' AND O.OBJECT_TYPE = 'PACKAGE BODY')
, L AS (
SELECT REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1), 'PKG_SSP0045\\.[A-Z0-9_]+', 1, 1, 'i') AS PROC_NAME
     , CAST(SUBSTR(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1), '''([^'']*)''', 1, 1, NULL, 1), 1, 5) AS VARCHAR2(5)) AS DIVISION_ID
     , CAST(SUBSTR(REGEXP_SUBSTR(DBMS_LOB.SUBSTR(L.SQL_TEXT, 300, 1), '''([^'']*)''', 1, 2, NULL, 1), 1, 3) AS VARCHAR2(3)) AS OPG
     , CASE WHEN CAST(L.EXECUTE_TIME AS DATE) >= APPLY.APPLY_TIME THEN '2 적용 후' ELSE '1 적용 전' END AS GBN
     , L.ELAPSED_MS
     , L.RESULT_COUNT
     , L.EXECUTE_TIME
  FROM SCM_COM_SQL_LOG L
     , RNG
     , PRM
     , APPLY
 WHERE L.LOG_SEQ > RNG.FROM_SEQ
   AND L.SQL_ID = 'com.lgcns.nscm.callProc'
   AND L.EXECUTE_TIME >= SYSTIMESTAMP - NUMTODSINTERVAL(PRM.P_DAYS, 'DAY')
   AND DBMS_LOB.SUBSTR(L.SQL_TEXT, 200, 1) LIKE '%PKG\\_SSP0045%' ESCAPE '\\'
)
SELECT CAST(SUBSTR(L.PROC_NAME, 13, 45) AS VARCHAR2(45)) AS PROC_NAME
     , CASE WHEN UPPER(L.PROC_NAME) LIKE '%GET_SHIPMENT_REQUEST' THEN L.DIVISION_ID END AS DIV
     , CASE WHEN UPPER(L.PROC_NAME) LIKE '%GET_SHIPMENT_REQUEST' THEN L.OPG END AS OPG
     , L.GBN
     , COUNT(*) AS CALL_CNT
     , ROUND(AVG(L.ELAPSED_MS)) AS AVG_MS
     , ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY L.ELAPSED_MS)) AS MED_MS
     , MAX(L.ELAPSED_MS) AS MAX_MS
     , ROUND(AVG(L.RESULT_COUNT)) AS AVG_ROWS
     , TO_CHAR(MIN(L.EXECUTE_TIME), 'YYYY-MM-DD HH24:MI') AS FIRST_TIME
     , TO_CHAR(MAX(L.EXECUTE_TIME), 'YYYY-MM-DD HH24:MI') AS LAST_TIME
  FROM L
 GROUP BY L.PROC_NAME
        , CASE WHEN UPPER(L.PROC_NAME) LIKE '%GET_SHIPMENT_REQUEST' THEN L.DIVISION_ID END
        , CASE WHEN UPPER(L.PROC_NAME) LIKE '%GET_SHIPMENT_REQUEST' THEN L.OPG END
        , L.GBN
 ORDER BY 1, 2, 3, 4;
""", '같은 프로시저, 사업부, 운영 그룹에서 1 적용 전 과 2 적용 후 의 MED_MS, MAX_MS 비교. 적용 시각 = PKG_SSP0045 본문 최종 컴파일 시각')

TAIL = f"""
ROLLBACK;
PROMPT
PROMPT ===== END UI_구간점검_SSP0045_{STAMP}
SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS END_DT FROM DUAL;
SPOOL OFF
"""

txt = HEAD + K0 + K1 + K2 + K7 + K6 + K5A + K5B + K3 + K4 + TAIL
assert '\t' not in txt
OUT.write_text(txt.replace('\n', '\r\n'), encoding='utf-8', newline='')
print('WROTE', OUT, txt.count('\n'), 'lines')
