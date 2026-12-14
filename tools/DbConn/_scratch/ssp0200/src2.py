import sys; sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
c.execute("SELECT TEXT FROM ALL_SOURCE WHERE OWNER='SCM_MGR' AND NAME='PKG_SSP0200' AND TYPE='PACKAGE BODY' ORDER BY LINE"); L=[x[0].rstrip('\n') for x in c]
open('C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/body.sql','w',encoding='utf8').write('\n'.join(L)); print(len(L))
for i,x in enumerate(L,1):
    if 'PROCEDURE' in x.upper(): print(i,x.strip()[:100])
c.execute("SELECT TO_CHAR(CREATION_DATE,'YYYYMMDD HH24:MI:SS'),CREATED_BY,SHT_NM,CALL_PGM_URL,LENGTHB(SYS_LOG_MSG_CTN),SYS_LOG_MSG_CTN FROM SCM_MGR.SCM_COM_SYS_LOG WHERE MNU_ID='SSP0200' AND MNU_BTN_CD='SAVE' AND CREATION_DATE>=DATE'2026-11-09' ORDER BY CREATION_DATE DESC FETCH FIRST 2 ROWS ONLY")
for x in c: print(x)
