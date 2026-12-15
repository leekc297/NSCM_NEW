# -*- coding: utf-8 -*-
import sys, io, json
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cx = dbconn.connect('tobe'); cur = cx.cursor()
cur.execute("select object_type, status, to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0098'")
print(cur.fetchall())
for t in ('PACKAGE','PACKAGE BODY'):
    cur.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0098' and type=:t order by line", t=t)
    src = ''.join(r[0] for r in cur)
    fn = 'PKG_SCP0098.%s.FRESH.sql' % ('SPEC' if t=='PACKAGE' else 'BODY')
    io.open(fn, 'w', encoding='utf-8', newline='').write(src)
    print(fn, len(src), src.count('\n'))
cur.execute("select column_name from all_tab_columns where owner='SCM_MGR' and table_name='SCM_COM_SQL_LOG' order by column_id")
print([r[0] for r in cur])
