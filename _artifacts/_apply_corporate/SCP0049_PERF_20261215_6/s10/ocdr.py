import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn, oracledb, time
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
for s in ["CREATE GLOBAL TEMPORARY TABLE SCM_MGR.ZZ_GTT_OCDR_TEST (N NUMBER, V VARCHAR2(100)) ON COMMIT DELETE ROWS",
          """CREATE OR REPLACE PROCEDURE SCM_MGR.ZZ_P_OCDR_TEST(O OUT SYS_REFCURSOR) AS
             BEGIN
               INSERT INTO SCM_MGR.ZZ_GTT_OCDR_TEST SELECT LEVEL, RPAD('X',100,'X') FROM DUAL CONNECT BY LEVEL <= 20000;
               OPEN O FOR SELECT N, V FROM SCM_MGR.ZZ_GTT_OCDR_TEST ORDER BY N;
             END;"""]:
    c.execute(s)
res={}
try:
  for ac in (True, False):
    cx2=dbconn.connect('tobe',write=True); cx2.autocommit=ac; q=cx2.cursor(); rc=q.var(oracledb.DB_TYPE_CURSOR)
    q.callproc('SCM_MGR.ZZ_P_OCDR_TEST',[rc])
    try:
        cur=rc.getvalue(); cur.arraysize=100; rows=cur.fetchall(); res[ac]='rows %d'%len(rows)
    except Exception as e: res[ac]='ERR '+str(e)[:120]
    try: cx2.commit()
    except Exception: pass
    n=q.execute('select count(*) from SCM_MGR.ZZ_GTT_OCDR_TEST').fetchone()[0]; res[ac]+=' / after commit rows %d'%n
    cx2.close()
finally:
  c.execute("DROP PROCEDURE SCM_MGR.ZZ_P_OCDR_TEST"); c.execute("DROP TABLE SCM_MGR.ZZ_GTT_OCDR_TEST PURGE")
  print('dropped', c.execute("select count(*) from all_objects where owner='SCM_MGR' and object_name like 'ZZ_%OCDR%'").fetchone()[0])
print('autocommit=True :',res.get(True)); print('autocommit=False:',res.get(False))
