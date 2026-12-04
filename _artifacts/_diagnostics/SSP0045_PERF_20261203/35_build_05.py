# -*- coding: utf-8 -*-
"""04(1645) → 05(1655): 실행 계정 확인 추가, 뷰 힌트 위치 앞뒤 글자 출력"""
import pathlib
D = pathlib.Path(r'C:/Projects/NSCM/Doc/PERF_점검/UI/SSP0045')
OLD = 'UI_구간점검04_SSP0045_82_IX06_20261203_1645'
NEW = 'UI_구간점검05_SSP0045_82_IX06_20261203_1655'
b = (D / (OLD + '.sql')).read_bytes()
nl = '\r\n' if b'\r\n' in b else '\n'
t = b.decode('utf-8').replace(OLD, NEW)

def rep(a, c):
    global t
    a = a.replace('\n', nl); c = c.replace('\n', nl)
    assert t.count(a) == 1, a[:60]
    t = t.replace(a, c)

rep("-- 실행 : SQL*Plus @파일 또는 SQL Developer F5.",
    "-- 실행 계정 : SCM_MGR (FP_MGR 로 실행하면 PKG_SSP0045 BODY 가 안 보여 [P2]~[P5] 가 빠짐. 12-03 16:48 04판 회신)\n-- 실행 : SQL*Plus @파일 또는 SQL Developer F5.")

rep("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n",
    """ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;
DECLARE
    N NUMBER;
BEGIN
    SELECT COUNT(*) INTO N FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = 'PKG_SSP0045' AND OBJECT_TYPE = 'PACKAGE BODY';
    IF N = 0 THEN
        DBMS_OUTPUT.PUT_LINE('[계정 확인] PKG_SSP0045 PACKAGE BODY 안 보임. SCM_MGR 계정으로 다시 실행 필요. [P2]~[P5] 는 빠짐');
    ELSE
        DBMS_OUTPUT.PUT_LINE('[계정 확인] PKG_SSP0045 PACKAGE BODY 보임');
    END IF;
END;
/
""")

rep("""    DBMS_OUTPUT.PUT_LINE('[Q1] 뷰 힌트 IX01 ' || CASE WHEN INSTR(V_TXT, 'INDEX(DPP IX01_FP_DAILY_PRODUCTIOIN_PLAN_H)') > 0 THEN '있음' ELSE '없음' END
        || ' · IX06 ' || CASE WHEN INSTR(V_TXT, 'IX06_FP_DAILY_PRODUCTIOIN_PLAN_H') > 0 THEN '있음' ELSE '없음' END
        || ' · 뷰 길이 ' || LENGTH(V_TXT));""",
    """    DBMS_OUTPUT.PUT_LINE('[Q1] 뷰 길이 ' || LENGTH(V_TXT) || ' · FP_DAILY_PRODUCTIOIN_PLAN_H 나오는 곳 ' || REGEXP_COUNT(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H'));
    FOR I IN 1 .. REGEXP_COUNT(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H') LOOP
        DBMS_OUTPUT.PUT_LINE('[Q1] ' || I || '번째 앞 150자 : ' || REGEXP_REPLACE(SUBSTR(V_TXT, GREATEST(INSTR(UPPER(V_TXT), 'FP_DAILY_PRODUCTIOIN_PLAN_H', 1, I) - 150, 1), 180), '[[:space:]]+', ' '));
    END LOOP;""")

(D / (NEW + '.sql')).write_bytes(t.encode('utf-8'))
print(NEW, len(t.splitlines()), 'lines', 'CRLF' if nl == '\r\n' else 'LF', '1645 잔존', t.count('1645'))
