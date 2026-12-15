# 임시 표 사용 세션이 있을 때 인덱스 삭제가 막히는지, 막는 세션을 v$lock TO 로 찾는지 확인
import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
a = dbconn.connect('tobe', write=True).cursor()
try: a.execute('DROP TABLE SCM_MGR.ZZ_GT49_B PURGE')
except Exception: pass
a.execute('CREATE GLOBAL TEMPORARY TABLE SCM_MGR.ZZ_GT49_B (K NUMBER) ON COMMIT PRESERVE ROWS')
a.execute('CREATE INDEX SCM_MGR.ZZ_GT49_B_I1 ON SCM_MGR.ZZ_GT49_B (K)')
bx = dbconn.connect('tobe', write=True); b = bx.cursor()
b.execute('INSERT INTO SCM_MGR.ZZ_GT49_B VALUES (1)'); b.execute('DELETE FROM SCM_MGR.ZZ_GT49_B'); bx.commit()
sid = b.execute("select sys_context('userenv','sid') from dual").fetchone()[0]
print('B sid', sid, 'insert, delete, commit done')
q = """select l.sid, s.serial#, s.username, s.status, s.program from v$lock l join v$session s on s.sid = l.sid
 where l.type = 'TO' and l.id1 = (select object_id from all_objects where owner = 'SCM_MGR' and object_name = 'ZZ_GT49_B' and object_type = 'TABLE')"""
print('TO lock', a.execute(q).fetchall())
try: a.execute('DROP INDEX SCM_MGR.ZZ_GT49_B_I1'); print('DROP after delete: OK')
except Exception as e: print('DROP after delete:', str(e).split('\n')[0])
bx.close()
print('TO lock after close', a.execute(q).fetchall())
try: a.execute('DROP INDEX SCM_MGR.ZZ_GT49_B_I1'); print('DROP after close: OK')
except Exception as e: print('DROP after close:', str(e).split('\n')[0])
a.execute('DROP TABLE SCM_MGR.ZZ_GT49_B PURGE'); print('cleanup OK')
