import sys,io; sys.path.insert(0,'tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor(); c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line")
t=''.join(r[0] for r in c).rstrip()
d='_artifacts/_apply_corporate/SCP0049_PERF_20261215_4/'
b=io.open(d+'PKG_SCP0049_BODY.BEFORE.sql',encoding='utf-8').read()[len('CREATE OR REPLACE '):].rstrip().rstrip('/').rstrip()
a=io.open(d+'PKG_SCP0049_BODY.AFTER.sql',encoding='utf-8').read()[len('CREATE OR REPLACE '):].rstrip().rstrip('/').rstrip()
print('== BEFORE' if t==b else '== AFTER' if t==a else '!= 둘 다 아님', len(t))
