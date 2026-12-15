import sys, io, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
src = io.open(sys.argv[1], encoding='utf-8').read()
blk = src[src.index('DECLARE'):src.index('\n/\n')]
cx = dbconn.connect('tobe'); c = cx.cursor()
c.execute("ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR")
c.callproc('dbms_output.enable', [None])
c.execute(blk)
l = c.var(str); st = c.var(int)
while True:
    c.callproc('dbms_output.get_line', (l, st))
    if st.getvalue() != 0: break
    print(l.getvalue())
