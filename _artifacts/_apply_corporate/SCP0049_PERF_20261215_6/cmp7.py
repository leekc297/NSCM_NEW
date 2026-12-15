import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
t=''.join(r[0] for r in dbconn.connect('tobe').cursor().execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line"))
d=r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6/'
print('== FRESH7(이번 전)' if t==open(d+'PKG_SCP0049_BODY.FRESH7.txt',encoding='utf-8').read() else '== EXPECT(40번 뒤)' if t==open(d+'PKG_SCP0049_BODY.EXPECT_ITEMPK.txt',encoding='utf-8').read() else '!= 둘 다 아님')
