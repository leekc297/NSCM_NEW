import os
os.chdir(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0049_CLOUD_DB_MOD_20261215_1530/A_DB')
s=open('40_PKG_SCP0049_NOIX_TABLE.sql',encoding='utf-8').read()
b=s[s.index('/* 2단계'):s.index('/* 확인.')]
R=[('/* 2단계 : PKG_SCP0049 가 _NX 표를 쓰게 바꿈 */','/* PKG_SCP0049 가 원래 임시 표 GT_SCP0049_ALL, GT_SCP0049_LTY 를 다시 쓰게 바꿈 */'),
("""    IF v_old = 0 AND v_nx > 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. 이미 _NX 표 사용. 원문 무변경');""","""    IF v_nx = 0 THEN
        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0049. _NX 표 이름 없음(이미 원래 표 사용). 원문 무변경');"""),
("""    IF v_nx > 0 OR v_old = 0 THEN
        RAISE_APPLICATION_ERROR(-20034, '중단. 원래 이름 ' || v_old || '건, _NX 이름 ' || v_nx || '건(원래 1건 이상, _NX 0건 기대). 원문 무변경');""","""    IF v_old > 0 THEN
        RAISE_APPLICATION_ERROR(-20034, '중단. 원래 이름 ' || v_old || '건, _NX 이름 ' || v_nx || '건(원래 0건 기대). 원문 무변경');"""),
("v_cnt := REGEXP_COUNT(v_new, c_old, 1, 'i');","v_cnt := REGEXP_COUNT(v_new, c_nx, 1, 'i');"),
("REGEXP_REPLACE(v_new, c_old, '\\1\\2_NX\\4', 1, 0, 'i');","REGEXP_REPLACE(v_new, c_nx, '\\1GT_SCP0049_\\2\\3', 1, 0, 'i');"),
("""    IF REGEXP_COUNT(v_new, c_old, 1, 'i') <> 0
       OR REGEXP_COUNT(v_new, c_nx, 1, 'i') < v_old
       OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) + 3 * v_rep
       OR REGEXP_COUNT(v_new, 'GT_SCP0049_LTY_RESULT', 1, 'i') <> REGEXP_COUNT(v_src, 'GT_SCP0049_LTY_RESULT', 1, 'i') THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(남은 원래 이름 0, 길이 차 ' || (3 * v_rep) || ', LTY_RESULT 수 같음 기대). 원문 무변경');""","""    IF REGEXP_COUNT(v_new, c_nx, 1, 'i') <> 0
       OR DBMS_LOB.GETLENGTH(v_new) <> DBMS_LOB.GETLENGTH(v_src) - 3 * v_rep THEN
        RAISE_APPLICATION_ERROR(-20012, '중단. 조립 결과 확인 실패(남은 _NX 이름 0, 길이 차 -' || (3 * v_rep) || ' 기대). 원문 무변경');"""),
("곳 _NX 로 바꿈","곳 원래 표로 되돌림")]
for a,c in R:
    assert b.count(a)==1, a[:60]
    b=b.replace(a,c)
head='''-- 99_ROLLBACK_NOIX (2026-12-15 15:30 · 40번 되돌리기. PKG_SCP0049 가 GT_SCP0049_ALL, GT_SCP0049_LTY 를 다시 씀)
/* GT_SCP0049_ALL_NX, GT_SCP0049_LTY_NX 표는 남겨 둠. 지우려면 맨 아래 주석 2줄을 풀어 실행
 * 실행 계정 = SCM_MGR (전체 F5 · 반복 실행 안전)
 */
SET DEFINE OFF
SET SERVEROUTPUT ON SIZE UNLIMITED

'''
tail='''SELECT OBJECT_NAME, OBJECT_TYPE, STATUS, TO_CHAR(LAST_DDL_TIME, 'YYYY-MM-DD HH24:MI:SS') AS LAST_DDL
  FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049' ORDER BY OBJECT_TYPE;
SELECT TYPE, LINE, POSITION, TEXT FROM USER_ERRORS WHERE NAME = 'PKG_SCP0049' ORDER BY TYPE, SEQUENCE;
-- DROP TABLE GT_SCP0049_ALL_NX;
-- DROP TABLE GT_SCP0049_LTY_NX;
'''
open('99_ROLLBACK_NOIX.sql','w',encoding='utf-8',newline='\n').write(head+b+tail)
D=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/selftest/'
os.makedirs(D,exist_ok=True)
def corp(x):
    x=x.replace("SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR ","")
    for v in ('USER_TABLES','USER_TAB_COLUMNS','USER_OBJECTS','USER_ERRORS'):
        x=x.replace(v+' WHERE ', v.replace('USER_','ALL_')+" WHERE OWNER = 'SCM_MGR' AND ")
        x=x.replace(v+' T WHERE ', v.replace('USER_','ALL_')+" T WHERE OWNER = 'SCM_MGR' AND ")
    x=x.replace("USER_INDEXES WHERE ","ALL_INDEXES WHERE TABLE_OWNER = 'SCM_MGR' AND ")
    x=x.replace("USER_SOURCE WHERE ","ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND ")
    x=x.replace("USER_TAB_PRIVS_MADE WHERE ","ALL_TAB_PRIVS WHERE TABLE_SCHEMA = 'SCM_MGR' AND ")
    return x
for f in ('40_PKG_SCP0049_NOIX_TABLE.sql','99_ROLLBACK_NOIX.sql'):
    open(D+f,'w',encoding='utf-8',newline='\n').write(corp(open(f,encoding='utf-8').read()))
print('ok')
