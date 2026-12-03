"""SCP0028 11-20 18:47~19:16 중지 실행이 남긴 시험 행 조회(읽기 전용). 출력 파일 1개."""
import sys, time, datetime
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
out = open(sys.argv[1], 'w', encoding='utf-8')
c = dbconn.connect('tobe')
c.call_timeout = 60000
cur = c.cursor()
cur.execute("SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'), SYS_CONTEXT('USERENV','CURRENT_SCHEMA'), SYS_CONTEXT('USERENV','DB_NAME') FROM DUAL")
out.write('now/schema/db %s\n' % (cur.fetchone(),))
T = ['SCP_MST_SHIPMENT_LOT_SIZE', 'SCP_MST_SHIPMENT_LOT_SIZE_H']
cur.execute("SELECT TABLE_NAME, NUM_ROWS, TO_CHAR(LAST_ANALYZED,'YYYY-MM-DD') FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME IN ('%s')" % "','".join(T))
stats = cur.fetchall(); out.write('stats %s\n' % stats)
for t, n, _ in stats:
    if n is not None and n > 1000000:
        out.write(f'{t} skip: NUM_ROWS {n} > 1,000,000\n'); continue
    t0 = time.time()
    cur.execute(f"""SELECT 'UPD' K, LOWER(LAST_UPDATED_BY) U, TO_CHAR(LAST_UPDATE_DATE,'YYYY-MM-DD HH24:MI') M, COUNT(*) N
      FROM SCM_MGR.{t} WHERE LAST_UPDATE_DATE >= TO_DATE('2026-11-20 18:00','YYYY-MM-DD HH24:MI') AND LAST_UPDATE_DATE < TO_DATE('2026-11-20 20:00','YYYY-MM-DD HH24:MI')
      GROUP BY LOWER(LAST_UPDATED_BY), TO_CHAR(LAST_UPDATE_DATE,'YYYY-MM-DD HH24:MI')
      UNION ALL
      SELECT 'INS', LOWER(CREATED_BY), TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI'), COUNT(*)
      FROM SCM_MGR.{t} WHERE CREATION_DATE >= TO_DATE('2026-11-20 18:00','YYYY-MM-DD HH24:MI') AND CREATION_DATE < TO_DATE('2026-11-20 20:00','YYYY-MM-DD HH24:MI')
      GROUP BY LOWER(CREATED_BY), TO_CHAR(CREATION_DATE,'YYYY-MM-DD HH24:MI') ORDER BY 1,3""")
    rows = cur.fetchall()
    out.write(f'{t} rows {len(rows)} ({time.time()-t0:.1f}s)\n')
    for r in rows:
        out.write(f'  {r}\n')
    cur.execute(f"SELECT COUNT(*), TO_CHAR(MAX(LAST_UPDATE_DATE),'YYYY-MM-DD HH24:MI') FROM SCM_MGR.{t} WHERE LOWER(LAST_UPDATED_BY)='minyonglee1'")
    out.write(f'  minyonglee1 last-updated rows (all time) {cur.fetchone()}\n')
c.close(); out.close()
