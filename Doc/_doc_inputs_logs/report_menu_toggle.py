# Report 4화면 캡처용 메뉴 임시 사용(on) / 원래 값 복원(off). 원래 값 = report_menu_before_20261216_2.json
import sys, json; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
from dbconn import connect
mode = sys.argv[1]; cx = connect('tobe'); c = cx.cursor(); n = 0
b = json.load(open(r'C:/Projects/NSCM/Doc/_doc_inputs_logs/report_menu_before_20261216_2.json', encoding='utf-8'))
if mode == 'on':
    c.execute("update SCM_MGR.SCM_ADM_MNU_M set use_yn='Y' where mnu_id='Report'"); n += c.rowcount
    c.execute("update SCM_MGR.SCM_ADM_USER_GR_MNU_MPG_M set use_yn='Y' where user_gr_id='ADMIN' and mnu_id in ('SCP0055','SCP0084','SCP0085','SCP0101')"); n += c.rowcount
else:
    for mid, use, by, dt in b['menu']:
        c.execute("update SCM_MGR.SCM_ADM_MNU_M set use_yn=:u, last_updated_by=:b, last_update_date=to_date(:d,'YYYY-MM-DD HH24:MI:SS') where mnu_id=:m", u=use, b=by, d=dt, m=mid); n += c.rowcount
    for gr, mid, use, by, dt in b['grp']:
        c.execute("update SCM_MGR.SCM_ADM_USER_GR_MNU_MPG_M set use_yn=:u, last_updated_by=:b, last_update_date=to_date(:d,'YYYY-MM-DD HH24:MI:SS') where user_gr_id=:g and mnu_id=:m", u=use, b=by, d=dt, g=gr, m=mid); n += c.rowcount
cx.commit()
c.execute("select mnu_id,use_yn,last_updated_by,to_char(last_update_date,'YYYY-MM-DD HH24:MI:SS') from SCM_MGR.SCM_ADM_MNU_M where mnu_id in ('Report','SCM Supply','SCP0055','SCP0084','SCP0085','SCP0101')"); m = [list(r) for r in c.fetchall()]
c.execute("select user_gr_id,mnu_id,use_yn,last_updated_by,to_char(last_update_date,'YYYY-MM-DD HH24:MI:SS') from SCM_MGR.SCM_ADM_USER_GR_MNU_MPG_M where user_gr_id='ADMIN' and mnu_id in ('Report','SCM Supply','SCP0055','SCP0084','SCP0085','SCP0101')"); g = [list(r) for r in c.fetchall()]
print(mode, 'rows', n, 'restored_same' if (sorted(m) == sorted(b['menu']) and sorted(g) == sorted(b['grp'])) else 'differs_from_original')
