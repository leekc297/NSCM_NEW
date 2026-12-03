# -*- coding: utf-8 -*-
"""PR_SSP_PLN_SHIP_PLAN_CUTOFF 당일 실행 속도 측정 · 사내 ZIOUI1
세션 CLIENT_IDENTIFIER='PERF_NOMAIL'(02_mail_guard.py 적용 상태에서 SMTP 생략) + MODULE 'PERF1203_CUTOFF'
결과: 전체 소요, 배치 로그(SCM_SYS_LOG_BATCH) 시각, 같은 세션 ASH 의 SQL_ID·PL/SQL 단위별 샘플 수(초)
  python 03_measure.py [라벨]
"""
import sys, time, datetime
import oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics")
import ora

LABEL = sys.argv[1] if len(sys.argv) > 1 else 'RUN'


def now():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


u, p, d = ora.conn_info()
c = oracledb.connect(user=u, password=p, dsn=d)
c.call_timeout = 0
cur = c.cursor()
cur.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
cur.execute("BEGIN DBMS_SESSION.SET_IDENTIFIER('PERF_NOMAIL'); DBMS_APPLICATION_INFO.SET_MODULE('PERF1203_CUTOFF', :a); END;", a=LABEL)
cur.execute("SELECT SYS_CONTEXT('USERENV','DB_NAME'), SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER'), SYS_CONTEXT('USERENV','SID'), TO_CHAR(SYSDATE,'YYYYMMDD') FROM DUAL")
db, ident, sid, today = cur.fetchone()
assert db == 'ZIOUI1' and ident == 'PERF_NOMAIL', (db, ident)
cur.execute("SELECT SERIAL# FROM V$SESSION WHERE SID=:s", s=sid)
serial = cur.fetchone()[0]
cur.execute("SELECT GUARD FROM (SELECT COUNT(*) GUARD FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SEND_MAIL' AND TYPE='PACKAGE BODY' AND TEXT LIKE '%PERF_NOMAIL%')")
guard = cur.fetchone()[0]
assert guard == 4, f'메일 차단본 미적용({guard}) — 측정 중단'
cur.execute("SELECT COMPANY_ID FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD=:t AND CURRENT_PLAN_DATE_YN='N' ORDER BY 1", t=today)
targets = [r[0] for r in cur.fetchall()]
print(f'[{LABEL}] DB={db} SID={sid},{serial} today={today} 대상 법인 {len(targets)}: {targets}', flush=True)

cur.execute("SELECT SYSTIMESTAMP FROM DUAL")
t_start = cur.fetchone()[0]
print('START', now(), flush=True)
t0 = time.time()
err = None
try:
    cur.execute("BEGIN PR_SSP_PLN_SHIP_PLAN_CUTOFF; END;")
except Exception as e:
    err = str(e)
el = time.time() - t0
print(f'END {now()} elapsed {el:.1f}s', 'ERROR ' + err[:1500] if err else 'OK', flush=True)

cur.execute("SELECT SYSTIMESTAMP FROM DUAL")
t_end = cur.fetchone()[0]

q = lambda sql, **b: (cur.execute(sql, **b), cur.fetchall())[1]
print('\n== 스케줄 결과', flush=True)
for r in q("SELECT COMPANY_ID, ERP_STOCK_CUTOFF_YN||OWMS_STOCK_CUTOFF_YN||CURRENT_PLAN_DATE_YN, TO_CHAR(LAST_UPDATE_DATE,'HH24:MI:SS') FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD=:t ORDER BY 1", t=today):
    print(' ', r)
print('\n== 배치 로그(측정 구간)', flush=True)
for r in q("SELECT TO_CHAR(EVENT_DATE,'HH24:MI:SS'), PROGRAM_NAME, LOG_TYPE, SUBSTR(LOG_MESSAGE,1,90), SUBSTR(DESCRIPTION,1,120) FROM SCM_SYS_LOG_BATCH WHERE EVENT_DATE >= CAST(:a AS DATE) AND EVENT_DATE <= CAST(:b AS DATE) + 1/86400 ORDER BY EVENT_DATE, ROWID", a=t_start, b=t_end):
    print(' ', r)
print('\n== 메일 로그(측정 구간)', flush=True)
for r in q("SELECT STATUS, SUBSTR(SUBJECT,1,80), COUNT(*) FROM TB_MAIL_LOG WHERE SEND_DATE >= CAST(:a AS DATE) GROUP BY STATUS, SUBSTR(SUBJECT,1,80)", a=t_start):
    print(' ', r)
print('\n== ASH 세션 샘플(초) PL/SQL 진입점·현재 단위별', flush=True)
for r in q("""SELECT NVL(pe.OBJECT_NAME,'-')||'.'||NVL(pe.PROCEDURE_NAME,'-') ENTRY, NVL(po.OBJECT_NAME,'-') CUR_UNIT, COUNT(*) SEC
               FROM V$ACTIVE_SESSION_HISTORY h
               LEFT JOIN DBA_PROCEDURES pe ON pe.OBJECT_ID=h.PLSQL_ENTRY_OBJECT_ID AND pe.SUBPROGRAM_ID=h.PLSQL_ENTRY_SUBPROGRAM_ID
               LEFT JOIN DBA_OBJECTS po ON po.OBJECT_ID=h.PLSQL_OBJECT_ID
              WHERE h.SESSION_ID=:s AND h.SESSION_SERIAL#=:r AND h.SAMPLE_TIME BETWEEN :a AND :b
              GROUP BY NVL(pe.OBJECT_NAME,'-')||'.'||NVL(pe.PROCEDURE_NAME,'-'), NVL(po.OBJECT_NAME,'-') ORDER BY 3 DESC""", s=sid, r=serial, a=t_start, b=t_end):
    print(' ', r)
print('\n== ASH 세션 샘플(초) SQL_ID 별 상위 40', flush=True)
rows = q("""SELECT h.SQL_ID, COUNT(*) SEC, MIN(h.SQL_PLAN_HASH_VALUE) PHV,
                   (SELECT o.OBJECT_NAME FROM DBA_OBJECTS o WHERE o.OBJECT_ID = MAX(h.PLSQL_OBJECT_ID)) UNIT,
                   (SELECT SUBSTR(REPLACE(REPLACE(s.SQL_TEXT,CHR(10),' '),CHR(13),' '),1,160) FROM V$SQL s WHERE s.SQL_ID=h.SQL_ID AND ROWNUM=1) TXT
              FROM V$ACTIVE_SESSION_HISTORY h
             WHERE h.SESSION_ID=:s AND h.SESSION_SERIAL#=:r AND h.SAMPLE_TIME BETWEEN :a AND :b
             GROUP BY h.SQL_ID ORDER BY 2 DESC FETCH FIRST 40 ROWS ONLY""", s=sid, r=serial, a=t_start, b=t_end)
for r in rows:
    print(' ', r)
print('\n== ASH 총 샘플', q("SELECT COUNT(*) FROM V$ACTIVE_SESSION_HISTORY WHERE SESSION_ID=:s AND SESSION_SERIAL#=:r AND SAMPLE_TIME BETWEEN :a AND :b", s=sid, r=serial, a=t_start, b=t_end), flush=True)
print('DONE', now(), flush=True)
