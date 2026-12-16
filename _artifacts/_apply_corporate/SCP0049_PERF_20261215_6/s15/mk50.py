import sys, re, os, datetime
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
D=r'C:/Projects/NSCM/_artifacts/_deploy_packages/'
P=D+'SCP0049_CLOUD_DB_MOD_20261215_1930/A_DB/'; os.makedirs(P,exist_ok=True)
cx=dbconn.connect('tobe'); c=cx.cursor()
ldl=c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'").fetchone()[0]
now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
STAMP=f"-- SOURCE-FRESH: SCM_MGR 화면 SCP0049 PACKAGE BODY PKG_SCP0049 (DB=ZIOUI1 SERVER_HOST=localhost LAST_DDL={ldl}) FETCHED={now}"
def rd(p): return open(D+p,encoding='utf-8').read()
def body(p):
    t=rd(p); out=[]
    for l in t.splitlines():
        if re.match(r'^\s*SPOOL\b',l,re.I): continue
        out.append(l)
    return '\n'.join(out).rstrip()+'\n'
SETS="""SET DEFINE OFF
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
"""
APPLY=[('1/6','1700 패키지 42번 LTY_RESULT 복사 적재 제거','SCP0049_CLOUD_DB_MOD_20261215_1700/A_DB/42_PKG_SCP0049_LTYRS.sql'),
       ('2/6','1740 패키지 43번 원본 3문장 해시 방향','SCP0049_CLOUD_DB_MOD_20261215_1740/A_DB/43_PKG_SCP0049_HJS.sql'),
       ('3/6','1830 패키지 45번 수율 월별 해시 방향, 담당자 연결 범위','SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/45_PKG_SCP0049_LOC3.sql')]
CHK=[('4/6','1700 패키지 92번 통계 점검(읽기 전용)','SCP0049_CLOUD_DB_MOD_20261215_1700/A_DB/92_STATS_CHECK.sql'),
     ('5/6','1830 패키지 90번 사업부 81 상세(읽기 전용, 임시 표만 씀)','SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/90_VERIFY_81_DETAIL.sql'),
     ('6/6','1815 패키지 95번 연산 속도(읽기 전용)','SCP0049_CLOUD_DB_MOD_20261215_1815/A_DB/95_CPU_SPEED_CHECK.sql')]
RB=[('1/3','45번 되돌리기','SCP0049_CLOUD_DB_MOD_20261215_1830/A_DB/97_ROLLBACK_LOC3.sql'),
    ('2/3','43번 되돌리기','SCP0049_CLOUD_DB_MOD_20261215_1740/A_DB/96_ROLLBACK_HJS.sql'),
    ('3/3','42번 되돌리기','SCP0049_CLOUD_DB_MOD_20261215_1700/A_DB/97_ROLLBACK_LTYRS.sql')]
LOG='UI_SCP0049_20261215_1930_RESULT.log'
def build(name,title,desc,parts,log):
    s=[f"-- {name} (2026-12-15 19:30 · {title})",STAMP,"/* "+desc+" */",SETS,f"SPOOL {log}","PROMPT",f"PROMPT ===== START {name}"]
    for no,t,p in parts:
        s+=["PROMPT",f"PROMPT ##### [{no}] {t} ({p.split('/')[0][-4:]} 패키지 {os.path.basename(p)})",body(p),f"PROMPT ##### END [{no}]"]
    s+=["PROMPT",f"PROMPT ===== END {name}","SPOOL OFF",""]
    return '\n'.join(s)
A=build('50_SCP0049_ALL_IN_ONE','1700, 1740, 1830 PKG 변경과 92, 90, 95 점검을 한 번에',
 "실행 계정 SCM_MGR, 이 파일만 전체 F5 1번. 결과는 실행 폴더 "+LOG+" 1개.\n * [1/6]~[3/6] PKG_SCP0049 변경 3건을 순서대로 적용. 이미 적용된 건은 SKIP(반복 실행 안전). 컴파일 오류면 그 건의 원문 복원.\n * [4/6]~[6/6] 읽기 전용 점검. 원본 표 변경 없음.\n * 되돌리기 = 98_ROLLBACK_ALL.sql",APPLY+CHK,LOG)
R=build('98_ROLLBACK_ALL','50번 PKG 변경 3건 되돌리기(45 → 43 → 42 순서)',
 "실행 계정 SCM_MGR, 전체 F5. 변경 표시가 없는 건은 SKIP. 결과는 UI_SCP0049_20261215_1930_ROLLBACK.log",RB,'UI_SCP0049_20261215_1930_ROLLBACK.log')
open(P+'50_SCP0049_ALL_IN_ONE.sql','w',encoding='utf-8',newline='\n').write(A)
open(P+'98_ROLLBACK_ALL.sql','w',encoding='utf-8',newline='\n').write(R)
# 사내 시험본(system 접속): 계정 확인, USER_ 뷰만 바꿈
def corp(t):
    t=t.replace("SYS_CONTEXT('USERENV', 'SESSION_USER') <> 'SCM_MGR' OR ","")
    for v in ('SOURCE','OBJECTS','ERRORS','TAB_COLUMNS'):
        t=t.replace(f"FROM USER_{v} WHERE ",f"FROM ALL_{v} WHERE OWNER = 'SCM_MGR' AND ")
    return "ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n"+t
T='C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/s15/'
open(T+'c50.sql','w',encoding='utf-8',newline='\n').write(corp(A).replace('SPOOL OFF','SPOOL OFF\nEXIT'))
open(T+'c98.sql','w',encoding='utf-8',newline='\n').write(corp(R).replace('SPOOL OFF','SPOOL OFF\nEXIT'))
ap=build('c50a','적용 3건만','SKIP 확인',APPLY,'c50a.log')
open(T+'c50a.sql','w',encoding='utf-8',newline='\n').write(corp(ap).replace('SPOOL OFF','SPOOL OFF\nEXIT'))
print('LAST_DDL',ldl,'FETCHED',now)
for f in ('50_SCP0049_ALL_IN_ONE.sql','98_ROLLBACK_ALL.sql'):
    t=open(P+f,encoding='utf-8').read(); print(f,len(t.splitlines()),'lines','SPOOL',len(re.findall(r'^SPOOL',t,re.M)),'USER_SOURCE',t.count('USER_SOURCE'))
for f in ('c50.sql','c98.sql','c50a.sql'):
    t=open(T+f,encoding='utf-8').read(); print(f,'USER_',len(re.findall(r'FROM USER_',t)),'SESSION_USER<>',t.count("'SESSION_USER') <>"))
