import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
for r in c.execute("select name,line,substr(trim(text),1,110) from all_source where owner='SCM_MGR' and name like 'PR_SCP_XLS_LINE_WORKINGTIME%' and (upper(text) like '%GT_SCP0049_ALL%' or upper(text) like '%GT_SCP0049_LTY%') order by 1,2"): print(r)
for r in c.execute("select object_name,status,last_ddl_time from all_objects where owner='SCM_MGR' and object_name like 'PR_SCP_XLS_LINE_WORKINGTIME%'"): print(r)
