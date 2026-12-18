import io,re
g=open('C:/Projects/NSCM/tools/DbConn/_scratch/gen_ssp_usage.py',encoding='utf-8').read()
ns={}; exec(g.split("p='C:/Projects")[0],ns); CTE=ns['CTE']; S=ns['S']; L=ns['L']
H=f"""{L}
-- SSP 화면 사용현황 결과 저장 Oracle(TO-BE 클라우드). 대시보드 원본 CSV 6개를 만듦
-- 순서 : 1) SQL Developer 에서 이 파일 전체를 F5(스크립트 실행)  2) 시작일, 종료일 입력  3) 대시보드_만들기.bat 실행
-- 대상 기간 : YYYYMMDD. 종료일 포함. TODAY 를 그대로 두거나 비우면 당일
-- 저장 폴더 : 아래 OUT_DIR(클라우드 작업 폴더 C:\\TRANFILE\\RECEIVE 아래 고정). 폴더는 실행 전에 미리 만듦. 공백 없는 경로만 씀
-- 출력에 SP2-0556 이 나오면 OUT_DIR 폴더가 없어 파일이 저장되지 않은 것. 폴더를 만들거나 OUT_DIR 을 있는 폴더로 바꿔 다시 F5
-- 저장 파일 : SSP_USAGE_U0(조회 정보), U1(화면별 요약), U2(화면별 사용자), U3(사용자별 요약), U4(사용자별 화면), U5(일자, 시간별)
-- 조회 전용(SELECT). 6개 결과를 같은 시점으로 맞추려고 읽기 전용 트랜잭션으로 조회함
-- 스크립트 출력 행 수 제한에 걸려 파일이 잘리면 대시보드_만들기.bat 이 합계 차이를 알리고 멈춤. 제한 값은 SQL Developer 환경설정 > 데이터베이스 > 워크시트
-- ORA-01453 이 나오면 앞서 실행한 작업을 COMMIT 또는 ROLLBACK 한 뒤 다시 실행
{L}
SET DEFINE ON
SET VERIFY OFF
SET ECHO OFF
SET FEEDBACK OFF
SET HEADING OFF
SET PAGESIZE 0
SET LINESIZE 4000
SET TRIMSPOOL ON
SET TERMOUT ON
DEFINE OUT_DIR = 'C:\\TRANFILE\\RECEIVE\\SSP_USAGE'
ACCEPT P_FROM CHAR DEFAULT 'TODAY' PROMPT '시작일 YYYYMMDD (당일은 TODAY)'
ACCEPT P_TO CHAR DEFAULT 'TODAY' PROMPT '종료일 YYYYMMDD (당일은 TODAY)'
SET TRANSACTION READ ONLY;
"""
q=lambda c:f"""'"' || REPLACE(R.{c}, '"', '""') || '"'"""
def block(t,ti,cols,cte,body,order):
    head=','.join(['TAG']+cols)
    sel="\n       || ',' || ".join(q(c) for c in cols)
    return f"""
{L}
-- [{t}] {ti}
{L}
SPOOL &OUT_DIR\\SSP_USAGE_{t}.csv
PROMPT {head}
{cte}SELECT '"{t}",' || {sel} AS CSV_LINE
  FROM (
{body}
       ) R
{order};
SPOOL OFF
"""
def ind(s): return '\n'.join('        '+x for x in s.split('\n'))
C=['OPEN_CNT','SEARCH_CNT','SAVE_CNT','UPLOAD_CNT','ETC_CNT','TOTAL_CNT','USE_DAYS','FIRST_TIME','LAST_TIME']
cols={'U1':['PERIOD','SCREEN_ID','SCREEN_NAME','USER_CNT']+C,'U2':['SCREEN_ID','SCREEN_NAME','USER_ID','USER_NM','DEPT_ID']+C,
'U3':['PERIOD','USER_ID','USER_NM','DEPT_ID','SCREEN_CNT']+C,'U4':['USER_ID','USER_NM','DEPT_ID','SCREEN_ID','SCREEN_NAME']+C}
prm=CTE[:CTE.index(', LG AS')]
out=H+block('U0','조회 정보 (DB, 대상 기간, 저장 시각)',['DB_NAME','D_FROM','D_TO','SAVED_AT'],prm,
"        SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, TO_CHAR(PRM.D_FROM, 'YYYYMMDD') AS D_FROM\n             , TO_CHAR(PRM.D_TO, 'YYYYMMDD') AS D_TO, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS SAVED_AT\n          FROM PRM",'')
for t,ti,b in S:
    b,o=b.rsplit('\n ORDER BY ',1)
    o=re.sub(r'\bG\.MNU_ID|\bM\.MNU_ID','R.SCREEN_ID',o).replace('G.USER_ID','R.USER_ID').replace('TOTAL_CNT','R.TOTAL_CNT').replace('USER_CNT','R.USER_CNT')
    out+=block(t,ti,cols[t],CTE,ind(b),' ORDER BY '+o)
b5="""SELECT TO_CHAR(G.CREATION_DATE, 'YYYYMMDD') AS USE_DATE, TO_CHAR(G.CREATION_DATE, 'HH24') AS USE_HOUR
     , G.MNU_ID AS SCREEN_ID, G.USER_ID
"""+ns['CNT']+"""  FROM LG G
 GROUP BY TO_CHAR(G.CREATION_DATE, 'YYYYMMDD'), TO_CHAR(G.CREATION_DATE, 'HH24'), G.MNU_ID, G.USER_ID"""
out+=block('U5','일자, 시간별 화면, 사용자 사용 횟수 (대시보드 추이와 기간 조건용)',['USE_DATE','USE_HOUR','SCREEN_ID','USER_ID']+C,CTE,ind(b5),' ORDER BY R.USE_DATE, R.USE_HOUR, R.SCREEN_ID, R.USER_ID')
out=out.replace('\n;\nSPOOL OFF','\n;\nSPOOL OFF').replace(' R\n;',' R\n;')
out+="""
COMMIT;
SET HEADING ON
SET PAGESIZE 50
SET FEEDBACK ON
PROMPT 저장 끝. 대시보드_만들기.bat 을 실행
"""
p='C:/Projects/NSCM/Doc/SSP_USAGE/SSP_사용현황_결과저장_ORACLE.sql'
io.open(p,'w',encoding='utf-8',newline='\n').write(out)
