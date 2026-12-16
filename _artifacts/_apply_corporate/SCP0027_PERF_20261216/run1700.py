import sys, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
src=io.open(r'C:/Projects/NSCM/Doc/PERF_점검/UI/SCP0027/UI_속도점검_SCP0027_20261216_1700.sql',encoding='utf-8').read()
blk=src[src.index('DECLARE'):src.index('\n/\n')]
cx=dbconn.connect('tobe'); c=cx.cursor()
c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR'); c.execute('ALTER SESSION SET STATISTICS_LEVEL = ALL')
c.callproc('dbms_output.enable',[None]); c.execute(blk)
l=c.var(str); st=c.var(int)
while True:
    c.callproc('dbms_output.get_line',(l,st))
    if st.getvalue(): break
    print(l.getvalue())
