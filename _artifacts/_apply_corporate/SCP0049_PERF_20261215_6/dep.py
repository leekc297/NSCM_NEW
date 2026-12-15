import sys,re; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for r in c.execute("select referenced_name, owner, name, type from all_dependencies where referenced_owner='SCM_MGR' and referenced_name in ('GT_SCP0049_ALL','GT_SCP0049_LTY') order by 1,2,3"): print('DEP',r)
for r in c.execute("select owner,name,type,count(*) from all_source where upper(text) like '%GT_SCP0049_ALL%' or upper(text) like '%GT_SCP0049_LTY%' group by owner,name,type"): print('SRC',r)
src=''.join(t for (t,) in c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line"))
print('ALL', len(re.findall(r'GT_SCP0049_ALL\b',src,re.I)), 'LTY', len(re.findall(r'GT_SCP0049_LTY\b',src,re.I)), 'LTY_RESULT', len(re.findall(r'GT_SCP0049_LTY_RESULT\b',src,re.I)))
