import re
src=open('Doc/PERF_점검/UI/SCP0049/UI_속도점검_SCP0049_20261215_1450_5차.sql',encoding='utf-8').read()
L=src.split('\n')
def block(tag):
    s=[i for i,l in enumerate(L) if l.startswith('PROMPT ===== [%s]'%tag)][0]-1
    e=[i for i,l in enumerate(L) if l=='PROMPT ===== END [%s]'%tag][0]
    return s,e
b1=block('B1'); d40=block('D40A'); d81=block('D81A')
d81txt='\n'.join(L[d81[0]:d81[1]+1])
# plan print for top 6 statements
PLAN='''    /* 오래 걸린 문장 6개 실행 계획(단계별 실제 행, 시간, 읽은블록) */
    FOR K IN 1 .. LEAST(6, V_N) LOOP
        DECLARE V_MAXI PLS_INTEGER := 0; V_MAXE NUMBER := -1;
        BEGIN
            FOR I IN 1 .. V_N LOOP
                IF V_T(I).D_ELA > V_MAXE AND NOT V_DONE.EXISTS(I) THEN V_MAXE := V_T(I).D_ELA; V_MAXI := I; END IF;
            END LOOP;
            EXIT WHEN V_MAXI = 0 OR V_MAXE < 50000;
            V_DONE(V_MAXI) := 1;
            DBMS_OUTPUT.PUT_LINE('[D81A] ===== 계획 ' || K || ' PKG줄 ' || V_T(V_MAXI).LINE || ' ' || V_T(V_MAXI).K || ' 소요 ' || TRIM(SEC(V_MAXE)) || '초');
            FOR P IN (SELECT PLAN_TABLE_OUTPUT AS T FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(V_T(V_MAXI).SQL_ID, V_T(V_MAXI).CHILD, 'ALLSTATS LAST -PREDICATE -NOTE'))) LOOP
                IF P.T LIKE '|%' OR P.T LIKE 'Plan hash%' THEN DBMS_OUTPUT.PUT_LINE('[D81A] ' || SUBSTR(P.T, 1, 250)); END IF;
            END LOOP;
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] 계획 조회 못함 ' || SQLERRM);
        END;
    END LOOP;
    ROLLBACK;
EXCEPTION'''
assert d81txt.count('    ROLLBACK;\nEXCEPTION')==1
d81txt=d81txt.replace('    ROLLBACK;\nEXCEPTION',PLAN,1)
d81txt=d81txt.replace('    V_ACC    NUMBER;\n','    V_ACC    NUMBER;\n    TYPE T_DONE IS TABLE OF PLS_INTEGER INDEX BY PLS_INTEGER;\n    V_DONE   T_DONE;\n',1)
assert 'V_DONE   T_DONE' in d81txt
# GT names: both original and _NX, missing table skipped
d81txt=d81txt.replace("T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_LTY', ","T_NAMES('GT_SCP0049_ALL', 'GT_SCP0049_ALL_NX', 'GT_SCP0049_LTY', 'GT_SCP0049_LTY_NX', ")
old="""        EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
        DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);"""
new="""        BEGIN
            EXECUTE IMMEDIATE 'SELECT COUNT(*) FROM ' || V_GT(I) INTO V_CNT;
            DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' ROWS = ' || V_CNT);
        EXCEPTION WHEN OTHERS THEN DBMS_OUTPUT.PUT_LINE('[D81A] ' || RPAD(V_GT(I), 28) || ' 없음');
        END;"""
assert d81txt.count(old)==1; d81txt=d81txt.replace(old,new)
d81b=d81txt.replace('[D81A]','[D81B]').replace('사업부 81 묶음 A 1회 실행','사업부 81 묶음 A 2회째 실행(바로 앞 1회째로 데워진 상태)')
d81txt=d81txt.replace('사업부 81 묶음 A 1회 실행','사업부 81 묶음 A 1회째 실행')
out=L[:b1[0]]+L[b1[1]+1:d81[0]]+[d81txt,'',d81b]+L[d81[1]+1:d40[0]]+L[d40[1]+1:]
s='\n'.join(out)
s=s.replace('UI_SCP0049_20261215_1450','UI_SCP0049_20261215_1600')
s=s.replace('-- UI_속도점검_SCP0049_20261215_1450_5차 (실제 화면 호출 구간별 병목 진단. 화면 81 약 10초, 40 약 18초 회신 뒤)','-- UI_속도점검_SCP0049_20261215_1600_6차 (사업부 81 상세 구간 진단. 1530 패키지 적용 뒤 속도 비슷하다는 회신 뒤)')
s=s.replace("--   [H1] PKG_SCP0049 상태, 변경 표시 건수(ITEMJOIN 3, DS2 1 기대), 임시 표 인덱스 목록","--   [H1] PKG_SCP0049 상태, 변경 표시 건수(DS2 1, ITEMPK 5 = 1600 패키지 40번 뒤), _NX 표 사용 줄 수, 임시 표 인덱스 목록")
s=s.replace("--   [B1] 같은 일 처리 속도(계산 반복, 품목 마스터 PK 반복 조회, 해시 집계). 사내 값과 비교\n","")
s=s.replace("--   [D81A][D40A] 사업부 81, 40 묶음 A 1회 실행. PKG 줄 순서 문장별 소요와 누적, SQL 밖 처리 시간","--   [D81A][D81B] 사업부 81 묶음 A 2번 실행(1회째, 2회째). PKG 줄 순서 문장별 소요와 누적, SQL 밖 처리 시간, 오래 걸린 문장 6개 실행 계획 단계별 시간")
oldH1="""    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMJOIN]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMJOIN] 건수 = ' || V_CNT || ' (3 기대)');"""
newH1="""    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMJOIN]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMJOIN] 건수 = ' || V_CNT || ' (1600 패키지 40번 전 3, 뒤 0)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, '[E20261215-SCP0049ITEMPK]') > 0;
    DBMS_OUTPUT.PUT_LINE('[H1] 변경 표시 [E20261215-SCP0049ITEMPK] 건수 = ' || V_CNT || ' (1600 패키지 40번 뒤 5)');
    SELECT COUNT(*) INTO V_CNT FROM ALL_SOURCE
     WHERE OWNER = 'SCM_MGR' AND NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND REGEXP_LIKE(TEXT, 'GT_SCP0049_(ALL|LTY)_NX', 'i');
    DBMS_OUTPUT.PUT_LINE('[H1] 인덱스 없는 _NX 표를 쓰는 PKG 줄 수 = ' || V_CNT || ' (1530 패키지 40번 뒤 72)');"""
assert s.count(oldH1)==1; s=s.replace(oldH1,newH1)
s=s.replace("' (30번 적용 뒤 0 기대)');","' (원래 표 2개는 남아도 됨)');")
assert '[B1]' not in s and '[D40A]' not in s and s.count('[D81B]')>10
open('Doc/PERF_점검/UI/SCP0049/UI_속도점검_SCP0049_20261215_1600_6차.sql','w',encoding='utf-8',newline='\n').write(s)
print('ok', s.count('\n'))
