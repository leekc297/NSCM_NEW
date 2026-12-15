# -*- coding: utf-8 -*-
"""SCP0098 P_GET_CAPA_MOBILITYIT 실측: 프로시저/읽기 초 + V$SQL 문장별 증가분(PROGRAM_ID=PKG_SCP0098)"""
import sys, time, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
P = dict(P_TODAY_YYYYMMDD='20261213', P_FROM_YYYYMMDD='20261201', P_TO_YYYYMMDD='20271231', P_DIVISION_ID='40',
         P_PLANT_ID='', P_LINE_ID='', P_OPERATION_ID='', P_MODEL_ID='', P_ITEM_ID='', P_NICK_NAME='', P_BUCKET='M',
         P_USER_ID='jaehun_cho', P_DEBUG_MODE='F')
cx = dbconn.connect('tobe', write=True); cur = cx.cursor(); mon = dbconn.connect('tobe').cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if len(sys.argv) > 1 and sys.argv[1] == 'ds0':
    cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
mon.execute("select object_id from all_objects where owner='SCM_MGR' and object_name=:n and object_type='PACKAGE BODY'", n=sys.argv[2])
oid = mon.fetchone()[0]
Q = "select sql_id, child_number, program_line#, executions, elapsed_time, buffer_gets, rows_processed, substr(sql_text,1,90) from v$sql where program_id=:o"
def snap():
    mon.execute(Q, o=oid); return {(r[0], r[1]): r for r in mon}
b = snap()
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(P); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
t0 = time.time(); cur.callproc(sys.argv[2]+'.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); t1 = time.time()
c = o1.getvalue(); c.arraysize = 2000; rows = c.fetchall(); t2 = time.time()
print('proc_s', round(t1-t0, 2), 'fetch_s', round(t2-t1, 2), 'rows', len(rows), 'cols', len(c.description))
a = snap()
out = []
for k, r in a.items():
    p = b.get(k)
    de = r[4] - (p[4] if p else 0); dx = r[3] - (p[3] if p else 0)
    if dx or de:
        out.append((de/1e6, dx, r[5] - (p[5] if p else 0), r[6] - (p[6] if p else 0), r[2], r[0], r[7]))
out.sort(reverse=True)
for o in out[:25]:
    print('%8.2fs exe=%-5d bg=%-10d rows=%-8d line=%-5s %s %s' % o)
cx.rollback()
