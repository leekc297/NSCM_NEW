import os, vt, fix6_build as B
cx,c=vt.db()
for n in B.CH:
    c.execute("select src,last_ddl from scm_mgr.ZB_SSP_FIX6_20261130 where obj_name=:1",[n]); r=c.fetchone(); o=r[0].read() if hasattr(r[0],'read') else r[0]
    c.execute("select text from all_source where owner='SCM_MGR' and type='PROCEDURE' and name=:1 order by line",[n]); t=''.join(x[0] for x in c.fetchall())
    rd=lambda d: open(os.path.join(B.D,d,n+'.sql'),encoding='utf8',newline='').read()
    print(n,'보관=착수원문',o==rd('before'),r[1],'현재=after',t==rd('after'))
