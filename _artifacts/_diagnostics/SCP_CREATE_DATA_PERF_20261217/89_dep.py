# -*- coding: utf-8 -*-
"""GT 참조 객체(조회만)"""
import sys
sys.path.insert(0, 'C:/Projects/NSCM/tools/Analysis/perf_check')
import perf_check as P
t, c = P.connect()
c.execute("SELECT REFERENCED_NAME, NAME, TYPE FROM ALL_DEPENDENCIES WHERE REFERENCED_OWNER='SCM_MGR' AND REFERENCED_NAME IN ('GT_APGS_PSI_GLOBAL_SMALL','GT_APGS_PSI_GLOBAL_SMALL2') ORDER BY 1,2")
for r in c.fetchall(): print(r)
c.execute("SELECT TABLE_NAME, DURATION, PCT_FREE FROM ALL_TABLES WHERE OWNER='SCM_MGR' AND TABLE_NAME IN ('GT_APGS_PSI_GLOBAL_SMALL','GT_APGS_PSI_GLOBAL_SMALL2')")
for r in c.fetchall(): print(r)
