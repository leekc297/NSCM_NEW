import sys
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn
cur = dbconn.connect('tobe').cursor()
cur.execute("select table_owner, table_name from all_synonyms where owner='SCM_MGR' and synonym_name='SCM_MST_ITEM_LINE_ASSIGN_SN'"); s=cur.fetchall(); print(s, flush=True)
o,t=s[0]
cur.execute("select index_name, column_name, column_position from all_ind_columns where table_owner=:o and table_name=:t order by 1,3", o=o, t=t); print(cur.fetchall(), flush=True)
cur.execute("select text from all_source where owner='SCM_MGR' and name='FN_GET_ITEM_NICKNAME' and type='FUNCTION' order by line"); print(''.join(r[0] for r in cur))
