import sys, re
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); c.timeout = 90
cur = c.cursor()
def q(sql, *a):
    cur.execute(sql, a); return cur.fetchall()
print('dbs', [r[0] for r in q("select name from sys.databases")])
for pat in ['SCM_STOCK_H', 'AUTO_PLAN_CALL_FLAG', 'IF_STOCK_CHECK']:
    rows = q("select o.name from sys.sql_modules m join sys.objects o on o.object_id=m.object_id where m.definition like ?", '%'+pat+'%')
    print(pat, [r[0] for r in rows][:30])
    for (n,) in rows[:4]:
        d = q("select definition from sys.sql_modules where object_id=object_id(?)", 'dbo.'+n)[0][0]
        for m in re.finditer(r'[^\n]*'+pat+r'[^\n]*', d):
            print('   ', n, '|', m.group(0).strip()[:160])
