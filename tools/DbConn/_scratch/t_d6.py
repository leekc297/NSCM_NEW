import sys,time; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
PG="""SELECT P.OBJECT_NAME, P.OBJECT_TYPE FROM ALL_OBJECTS P WHERE P.OWNER = 'SCM_MGR' AND P.OBJECT_TYPE IN ('PACKAGE','PACKAGE BODY','PROCEDURE','FUNCTION') AND P.OBJECT_NAME LIKE '%' || :S || '%'"""
T={'pg':PG,
'rf_join':f"WITH PG AS ({PG} AND ROWNUM <= 100000) SELECT DISTINCT D.REFERENCED_NAME, D.REFERENCED_TYPE FROM PG JOIN ALL_DEPENDENCIES D ON D.OWNER='SCM_MGR' AND D.NAME=PG.OBJECT_NAME AND D.TYPE=PG.OBJECT_TYPE AND D.REFERENCED_OWNER='SCM_MGR'",
'rf_like':"SELECT D.REFERENCED_NAME, D.REFERENCED_TYPE FROM ALL_DEPENDENCIES D WHERE D.OWNER='SCM_MGR' AND D.REFERENCED_OWNER='SCM_MGR' AND D.NAME LIKE '%'||:S||'%' GROUP BY D.REFERENCED_NAME, D.REFERENCED_TYPE",
'objs':"SELECT O.OBJECT_NAME,O.OBJECT_TYPE,O.STATUS,O.LAST_DDL_TIME FROM ALL_OBJECTS O WHERE O.OWNER='SCM_MGR' AND (O.STATUS<>'VALID' OR O.LAST_DDL_TIME>=TO_DATE('20261210','YYYYMMDD'))",}
for k,s in T.items():
    for scr in ('SSP0200','SCP0027'):
        c=dbconn.connect('tobe',limit=20).cursor(); t=time.time()
        try: c.execute(s,S=scr) if ':S' in s else c.execute(s); print(k,scr,len(c.fetchall()),f'{time.time()-t:.1f}s',flush=True)
        except Exception as e: print(k,scr,str(e)[:60],f'{time.time()-t:.1f}s',flush=True)
