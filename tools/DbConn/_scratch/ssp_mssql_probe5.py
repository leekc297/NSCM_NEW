import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
c = dbconn.connect('asis'); c.timeout = 25
cur = c.cursor()
def q(sql, *a):
    try:
        cur.execute(sql, a); return cur.fetchall()
    except Exception as e:
        return 'ERR '+str(e)[:80]
print('lookup pk', q("select c.name from sys.indexes i join sys.index_columns ic on ic.object_id=i.object_id and ic.index_id=i.index_id join sys.columns c on c.object_id=ic.object_id and c.column_id=ic.column_id where i.object_id=object_id('dbo.SCM_ADM_LOOKUP_MASTER_DETAIL') and i.is_primary_key=1 order by ic.key_ordinal"))
print('lookup cols', [r[0] for r in q("select name from sys.columns where object_id=object_id('dbo.SCM_ADM_LOOKUP_MASTER_DETAIL') order by column_id")])
print('IF_STOCK_CHECK', q("select SEGMENT1, SEGMENT2, SEGMENT3, count(*), min(SEGMENT5), max(SEGMENT5) from SCM_ADM_LOOKUP_MASTER_DETAIL where LOOKUP_TYPE='IF_STOCK_CHECK' group by SEGMENT1, SEGMENT2, SEGMENT3"))
print('AUTO_PLAN_CALL_FLAG', q("select count(*), min(ATTRIBUTE1), max(ATTRIBUTE1), max(ACTIVE_FLAG) from LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE where LOOKUP_TYPE_CODE='AUTO_PLAN_CALL_FLAG'"))
print('MST_PLAN', q("select PLAN_CYCLE, max(PLAN_NAME), count(distinct DIVISION_ID) from SCM_MST_PLAN where PLAN_NAME >= '20261101' group by PLAN_CYCLE"))
print('log cols', [r[0] for r in q("select name from sys.columns where object_id=object_id('dbo.SCM_SYS_LOG_BATCH') order by column_id")])
print('log idx', q("select i.name, c.name from sys.indexes i join sys.index_columns ic on ic.object_id=i.object_id and ic.index_id=i.index_id join sys.columns c on c.object_id=ic.object_id and c.column_id=ic.column_id where i.object_id=object_id('dbo.SCM_SYS_LOG_BATCH') and ic.key_ordinal=1"))
print('perm', q("select HAS_PERMS_BY_NAME('LGCE_FPDEV_TR.dbo.SCM_STOCK_H','OBJECT','INSERT'), HAS_PERMS_BY_NAME('LGCE_FPDEV_TR.dbo.SCM_SYS_LOOKUP_VALUE','OBJECT','UPDATE'), SUSER_SNAME(), USER_NAME()"))
for t,dc,k in [('SSP_DNM_GMES_STOCK_40','YYYYMMDD','COMPANY_ID'),('SSP_DNM_OWMS_STOCK','CUTOFF_DATE','ATTRIBUTE5'),('SSP_DNM_GMES_STOCK_EE','YYYYMMDD','COMPANY_ID'),('SSP_DNM_OWMS_STOCK_EE','YYYYMMDD','COMPANY_ID'),('SSP_DNM_IWMS_STOCK_EE','YYYYMMDD','COMPANY_ID'),('SCM_DNM_SCS_STOCK','CUTOFF_DATE','DIVISION_ID')]:
    print(t, q(f"select DIVISION_ID, {k}, max({dc}) from {t} where {dc} >= '20260901' group by DIVISION_ID, {k} order by 1,2"))
print('STOCK_H', q("select COMPANY_ID, max(CUTOFF_DATE) from LGCE_FPDEV_TR.dbo.SCM_STOCK_H where CUTOFF_DATE >= '2026-09-01' group by COMPANY_ID order by 1"))
