# 리허설 뒤 정리: FRESH-GATE(줄바꿈 빼고 TOBE 와 같음) 확인 → CRLF 원문 그대로 다시 컴파일, 리허설 보관 표 2개 삭제
import sys,pathlib,oracledb
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent; u,p,d=ora.conn_info(); c=oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=120000; k=c.cursor(); k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
def body(n): k.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME=:n AND TYPE='PACKAGE BODY' ORDER BY LINE",n=n); return ''.join(r[0] for r in k.fetchall())
for n in ('PKG_SSP0046','PKG_SSP0060'):
    t=open(H/f'{n}.BODY.TOBE.sql',encoding='utf-8',newline='').read(); cur=body(n); assert cur.replace('\r','')==t.replace('\r',''),'FRESH-GATE 실패'
    if cur!=t: k.execute('CREATE OR REPLACE '+t); print(n,'CRLF 원문으로 다시 컴파일')
    k.execute("SELECT STATUS,TO_CHAR(LAST_DDL_TIME,'YYYY-MM-DD HH24:MI:SS'),(SELECT COUNT(*) FROM ALL_ERRORS WHERE OWNER='SCM_MGR' AND NAME=:n) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND OBJECT_NAME=:n AND OBJECT_TYPE='PACKAGE BODY'",n=n); print(n,k.fetchone(),'DB==TOBE',body(n)==t)
    z='ZB_'+n[4:]+'_PERF_20261214'; k.execute(f"SELECT OBJ_NAME,SAVED_AT FROM SCM_MGR.{z}"); print(z,k.fetchall()); k.execute(f"DROP TABLE SCM_MGR.{z}")
k.execute("SELECT OBJECT_NAME FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND (OBJECT_NAME LIKE 'PKG_SSP00__\\_PT' ESCAPE '\\' OR OBJECT_NAME LIKE 'ZB_SSP00%20261214')"); print('남은 시험 객체',k.fetchall())
k.execute("SELECT COUNT(*) FROM ALL_OBJECTS WHERE OWNER='SCM_MGR' AND STATUS='INVALID'"); print('INVALID',k.fetchone())
