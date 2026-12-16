import sys, re, os, datetime
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
D=r'C:/Projects/NSCM/_artifacts/_deploy_packages/'
TAG='1945'
P=D+f'SCP0049_CLOUD_DB_MOD_20261215_{TAG}/A_DB/'; os.makedirs(P,exist_ok=True)
T='C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/s16/'
cx=dbconn.connect('tobe'); c=cx.cursor()
ldl=c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'").fetchone()[0]
now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
STAMP=f"-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL={ldl}) FETCHED={now}"
def rd(p): return open(D+p,encoding='utf-8').read().replace('\r\n','\n')
def must(t,a,b,n=1):
    k=t.count(a); assert k==n,(a[:80],k); return t.replace(a,b)
DECL_ADD="""    v_q     PLS_INTEGER;
    v_q1    PLS_INTEGER;
    v_ca    PLS_INTEGER;
    v_o2    VARCHAR2(32767);
    v_r2    VARCHAR2(32767);
    v_sub   VARCHAR2(4000);
    /* [1945 보완] 바꿀 곳을 못 찾으면 원문 줄을 log 에 남김(다음 판 보완용) */
    PROCEDURE show(p_old VARCHAR2) IS
        a VARCHAR2(400) := TRIM(SUBSTR(p_old, 1, INSTR(p_old || CHR(10), CHR(10)) - 1));
        n PLS_INTEGER := 0;
    BEGIN
        DBMS_OUTPUT.PUT_LINE('  [원문 확인] 찾는 첫 줄 = ' || a);
        FOR h IN (SELECT LINE FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND INSTR(TEXT, a) > 0 ORDER BY LINE) LOOP
            n := n + 1;
            EXIT WHEN n > 6;
            FOR s IN (SELECT LINE, TEXT FROM USER_SOURCE WHERE NAME = 'PKG_SCP0049' AND TYPE = 'PACKAGE BODY' AND LINE BETWEEN h.LINE - 3 AND h.LINE + 20 ORDER BY LINE) LOOP
                DBMS_OUTPUT.PUT_LINE('  [원문 ' || s.LINE || '] [' || RTRIM(s.TEXT, CHR(13) || CHR(10)) || ']');
            END LOOP;
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('  [원문 확인] 첫 줄 나온 곳 ' || n || '곳');
    END;
"""
OLDG="""        FOR a IN (SELECT A.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM V$ACCESS A JOIN V$SESSION S ON S.SID = A.SID
                   WHERE A.OWNER = 'SCM_MGR' AND A.OBJECT = 'PKG_SCP0049' AND A.SID <> TO_NUMBER(SYS_CONTEXT('USERENV', 'SID'))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60) LOOP"""
NEWG="""        /* [1945 보완] PKG_SCP0049 를 지금 실행 중인 세션만 봄(진입 객체, 실행 중 객체, 지금 SQL 을 낸 객체). 예전 = 한 번 불렀던 세션 전부(V$ACCESS) */
        FOR a IN (SELECT S.INST_ID, S.SID, S.USERNAME, S.MACHINE, S.PROGRAM, S.STATUS, S.LAST_CALL_ET
                    FROM GV$SESSION S
                   WHERE NOT (S.INST_ID = TO_NUMBER(SYS_CONTEXT('USERENV', 'INSTANCE')) AND S.SID = TO_NUMBER(SYS_CONTEXT('USERENV', 'SID')))
                     AND S.STATUS = 'ACTIVE' AND S.LAST_CALL_ET >= 60
                     AND (S.PLSQL_ENTRY_OBJECT_ID IN (SELECT OBJECT_ID FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049')
                       OR S.PLSQL_OBJECT_ID IN (SELECT OBJECT_ID FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049')
                       OR EXISTS (SELECT 1 FROM GV$SQL Q
                                   WHERE Q.INST_ID = S.INST_ID AND Q.SQL_ID = S.SQL_ID AND Q.CHILD_NUMBER = S.SQL_CHILD_NUMBER
                                     AND Q.PROGRAM_ID IN (SELECT OBJECT_ID FROM USER_OBJECTS WHERE OBJECT_NAME = 'PKG_SCP0049')))) LOOP"""
OLDMSG="DBMS_OUTPUT.PUT_LINE('  60초 넘게 실행 중인 세션 SID ' || a.SID ||"
NEWMSG="DBMS_OUTPUT.PUT_LINE('  60초 넘게 PKG_SCP0049 실행 중인 세션 INST ' || a.INST_ID || ' SID ' || a.SID ||"
def common(t):
    t=must(t,"    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS", DECL_ADD+"    FUNCTION cnt(c CLOB, t VARCHAR2) RETURN PLS_INTEGER IS")
    t=must(t,OLDG,NEWG); t=must(t,OLDMSG,NEWMSG)
    n=t.count("    IF v_cnt <> 1 THEN\n        RAISE_APPLICATION_ERROR(-20011,")
    t=t.replace("    IF v_cnt <> 1 THEN\n        RAISE_APPLICATION_ERROR(-20011,","    IF v_cnt <> 1 THEN\n        show(v_old);\n        RAISE_APPLICATION_ERROR(-20011,")
    return t,n
LP_OLD="""    v_cnt := cnt(v_new, v_old);
    IF v_cnt <> 1 THEN
        show(v_old);
        RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 Line Priority 월별 적재 문장 ' || v_cnt || '곳(1 기대). 원문 무변경');
    END IF;
    v_p := DBMS_LOB.INSTR(v_new, v_old);
    v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
"""
def lp_new(apply):
    filt = """            v_sub := DBMS_LOB.SUBSTR(v_new, 3000, v_p);
            v_sub := SUBSTR(v_sub, 1, INSTR(v_sub || ' FROM ', ' FROM '));
            IF REGEXP_LIKE(v_sub, 'LE\\.MONTH\\s+/\\* YYYYMM \\*/') AND INSTR(v_sub, '''LA001''') > 0
               AND INSTR(DBMS_LOB.SUBSTR(v_new, 900, GREATEST(v_p - 900, 1)), 'INSERT INTO GT_SCP0049_LTY_NX') > 0 THEN
                v_cnt := v_cnt + 1;
                IF v_q1 = 0 THEN v_q1 := v_p; END IF;
                IF INSTR(DBMS_LOB.SUBSTR(v_new, 1200, GREATEST(v_p - 1200, 1)), 'YIELD 월별 데이터') > 0 THEN
                    v_ca := v_ca + 1;
                    v_q := v_p;
                END IF;
            END IF;""" if apply else """            v_cnt := v_cnt + 1;
            v_q := v_p;"""
    sel = """
        /* 같은 모양 월별 적재가 P_GET_CAPA 안에 2곳(사내 2953줄, 5999줄). 바꿀 곳 = 앞 주석 'YIELD 월별 데이터' 가 있는 곳, 주석이 없으면 앞쪽 1곳 */
        DBMS_OUTPUT.PUT_LINE('  Line Priority 월별 적재: 앞 주석 있는 곳 ' || v_ca || '곳');
        IF v_ca = 1 THEN
            v_cnt := 1;
        ELSIF v_ca = 0 AND v_cnt >= 1 THEN
            v_q := v_q1;
            v_cnt := 1;
        END IF;""" if apply else ''
    return f"""    v_cnt := cnt(v_new, v_old);
    IF v_cnt = 1 THEN
        v_p := DBMS_LOB.INSTR(v_new, v_old);
        v_new := SUBSTR(v_new, 1, v_p - 1) || v_rep || SUBSTR(v_new, v_p + LENGTH(v_old));
    ELSE
        /* [1945 보완] 클라우드 원문에는 사내 원문 주석 '여기부터' 가 없어 문장 전체가 맞지 않음(1930 회신 -20011).
           바꾸는 줄은 마지막 SELECT 줄 1줄뿐이라 그 줄만 찾아 바꿈.{' 같은 줄이 여러 곳이면 Line Priority 월별(LA001, LE.MONTH YYYYMM, 앞에 GT_SCP0049_LTY_NX 적재) 1곳만 고름' if apply else ''} */
        v_o2 := SUBSTR(v_old, INSTR(v_old, CHR(10), -1, 2) + 1);
        v_r2 := SUBSTR(v_rep, INSTR(v_rep, CHR(10), -1, 2) + 1);
        v_cnt := 0;
        v_q := 0;
        v_q1 := 0;
        v_ca := 0;
        v_p := 1;
        LOOP
            v_p := DBMS_LOB.INSTR(v_new, v_o2, v_p);
            EXIT WHEN NVL(v_p, 0) = 0;
{filt}
            v_p := v_p + LENGTH(v_o2);
        END LOOP;
        DBMS_OUTPUT.PUT_LINE('  Line Priority 월별 적재: 문장 전체 일치 0곳, SELECT 줄로 찾은 곳 ' || v_cnt || '곳');{sel}
        IF v_cnt <> 1 THEN
            show(v_old);
            RAISE_APPLICATION_ERROR(-20011, '중단. 바꿀 Line Priority 월별 적재 SELECT 줄 ' || v_cnt || '곳(1 기대). 원문 무변경');
        END IF;
        v_new := SUBSTR(v_new, 1, v_q - 1) || v_r2 || SUBSTR(v_new, v_q + LENGTH(v_o2));
        DBMS_OUTPUT.PUT_LINE('  Line Priority 월별 적재: 바꾼 줄 ' || (LENGTH(SUBSTR(v_new, 1, v_q)) - LENGTH(REPLACE(SUBSTR(v_new, 1, v_q), CHR(10))) + 1));
    END IF;
"""
def hdr(t,name,desc):
    L=t.split('\n'); assert L[1].startswith('-- SOURCE-FRESH')
    L[0]=f"-- {name} (2026-12-15 19:45 · {desc})"; L[1]=STAMP; return '\n'.join(L)
a43,n=common(rd('SCP0049_CLOUD_DB_MOD_20261215_1740/A_DB/43_PKG_SCP0049_HJS.sql')); assert n==3,n
a43=must(a43,LP_OLD,lp_new(True)); a43=hdr(a43,'43_PKG_SCP0049_HJS 1945 판','1740 판 43번 + 클라우드 원문 주석 차이 보완, 실행 중 세션 판정 보완')
r43,n=common(rd('SCP0049_CLOUD_DB_MOD_20261215_1740/A_DB/96_ROLLBACK_HJS.sql')); assert n==3,n
r43=must(r43,LP_OLD,lp_new(False)); r43=hdr(r43,'96_ROLLBACK_HJS 1945 판','43번 되돌리기, 1945 판과 같은 보완')
a45,n=common(rd('SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/45_PKG_SCP0049_LOC3.sql')); assert n==2,n
a45=hdr(a45,'45_PKG_SCP0049_LOC3 1945 판','1830 판 45번 + 실행 중 세션 판정 보완, 못 찾으면 원문 줄 출력')
r45,n=common(rd('SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/97_ROLLBACK_LOC3.sql')); assert n==2,n
r45=hdr(r45,'97_ROLLBACK_LOC3 1945 판','45번 되돌리기, 1945 판과 같은 보완')
v90=rd('SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/90_VERIFY_81_DETAIL.sql')
def body(t): return '\n'.join(l for l in t.split('\n') if not re.match(r'^\s*SPOOL\b',l,re.I)).rstrip()+'\n'
SETS="SET DEFINE OFF\nSET ECHO OFF\nSET FEEDBACK ON\nSET TIMING ON\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 32767\nSET PAGESIZE 50000\nSET TAB OFF\nSET TRIMSPOOL ON\nSET SQLBLANKLINES ON\nSET AUTOCOMMIT OFF\nSET EXITCOMMIT OFF\nWHENEVER SQLERROR CONTINUE\n"
def build(name,title,desc,parts,log):
    s=[f"-- {name} (2026-12-15 19:45 · {title})",STAMP,"/* "+desc+" */",SETS,f"SPOOL {log}","PROMPT",f"PROMPT ===== START {name}"]
    for no,t,txt in parts: s+=["PROMPT",f"PROMPT ##### [{no}] {t}",body(txt),f"PROMPT ##### END [{no}]"]
    s+=["PROMPT",f"PROMPT ===== END {name}","SPOOL OFF",""]; return '\n'.join(s)
LOG=f'UI_SCP0049_20261215_{TAG}_RESULT.log'
A=build('60_SCP0049_HJS_LOC3_APPLY','1930 회신 뒤 남은 PKG 변경 2건 적용과 90번 점검',
 "실행 계정 SCM_MGR, 이 파일만 전체 F5 1번. 결과는 실행 폴더 "+LOG+" 1개.\n * [1/3] 43번 원본 3문장 해시 방향(1930 회신에서 원문 주석 차이로 멈춘 건 보완) [2/3] 45번 수율 월별 해시 방향, 담당자 연결 범위 [3/3] 90번 사업부 81 상세(읽기 전용)\n * 이미 적용된 건은 SKIP. 바꿀 곳을 못 찾으면 원문을 바꾸지 않고 그 자리 원문 줄을 log 에 남김\n * 되돌리기 = 98_ROLLBACK_HJS_LOC3.sql",
 [('1/3','43번 원본 3문장 해시 방향(1945 판)',a43),('2/3','45번 수율 월별 해시 방향, 담당자 연결 범위(1945 판)',a45),('3/3','90번 사업부 81 상세(읽기 전용, 임시 표만 씀)',v90)],LOG)
R=build('98_ROLLBACK_HJS_LOC3','60번 PKG 변경 2건 되돌리기(45 → 43 순서)',"실행 계정 SCM_MGR, 전체 F5. 변경 표시가 없는 건은 SKIP. 결과는 UI_SCP0049_20261215_"+TAG+"_ROLLBACK.log",
 [('1/2','45번 되돌리기',r45),('2/2','43번 되돌리기',r43)],f'UI_SCP0049_20261215_{TAG}_ROLLBACK.log')
open(P+'60_SCP0049_HJS_LOC3_APPLY.sql','w',encoding='utf-8',newline='\n').write(A)
open(P+'98_ROLLBACK_HJS_LOC3.sql','w',encoding='utf-8',newline='\n').write(R)
def corp(t):
    t=t.replace("SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR ","")
    for v in ('SOURCE','OBJECTS','ERRORS','TAB_COLUMNS'): t=t.replace(f"FROM USER_{v} WHERE ",f"FROM ALL_{v} WHERE OWNER = 'SCM_MGR' AND ")
    return "ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"+t.replace('SPOOL OFF','SPOOL OFF\nEXIT')
open(T+'c60.sql','w',encoding='utf-8',newline='\n').write(corp(A))
open(T+'c98.sql','w',encoding='utf-8',newline='\n').write(corp(R))
ap=build('c60a','적용 2건만','SKIP 확인',[('1/2','43',a43),('2/2','45',a45)],'c60a.log')
open(T+'c60a.sql','w',encoding='utf-8',newline='\n').write(corp(ap))
# 시험 1: 클라우드 원문 흉내(주석 '여기부터' 뺌). 컴파일 없이 조립 확인만
dry=a43.replace("    v_src := REPLACE(v_raw, CHR(13) || CHR(10), CHR(10));","    v_src := REPLACE(REPLACE(v_raw, CHR(13) || CHR(10), CHR(10)), '  /* 여기부터 */', '');  /* 시험: 클라우드 원문 흉내 */")
assert dry!=a43
i=dry.index("    BEGIN\n        v_cnt := 0;\n        /* [1945 보완]")
dry=dry[:i]+"    DBMS_OUTPUT.PUT_LINE('> DRY 조립 통과 · 변경 표시 ' || cnt(v_new, c_mk) || ' · 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || ' · 바꾼 줄 ' || (LENGTH(SUBSTR(v_new, 1, v_q)) - LENGTH(REPLACE(SUBSTR(v_new, 1, v_q), CHR(10))) + 1));\n    RETURN;\n"+dry[i:]
open(T+'cdry.sql','w',encoding='utf-8',newline='\n').write(corp(build('cdry','dry','dry',[('1/1','43 dry',dry)],'cdry.log')))
# 시험 2: 일부러 못 찾게 해서 원문 줄 출력 확인
bad=a45.replace("SELECT YE.DIVISION_ID","SELECT YE.DIVISION_IDX",1)
open(T+'cbad.sql','w',encoding='utf-8',newline='\n').write(corp(build('cbad','bad','bad',[('1/1','45 bad',bad)],'cbad.log')))
print('LAST_DDL',ldl,'FETCHED',now)
for f in os.listdir(P): t=open(P+f,encoding='utf-8').read(); print(f,len(t.splitlines()),'show(',t.count('show(v_old)'),'GV$SESSION',t.count('GV$SESSION'),'V$ACCESS',t.count('V$ACCESS'))
