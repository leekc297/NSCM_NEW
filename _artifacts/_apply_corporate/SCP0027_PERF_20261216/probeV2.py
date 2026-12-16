import sys, io, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
D=sys.argv[1]
A=io.open('branchA.sql',encoding='utf-8').read().replace('FN_GET_BUCKET_YYYYMMDD(-1)',"'%s'"%D)
def rep(s,a,b):
    assert s.count(a)==1,(a); return s.replace(a,b)
V1=rep(A,"LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */","LEADING(IA XA XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) */")
V1=rep(V1,", XD.OPERATION_GROUP_ID",", 'E' AS OPERATION_GROUP_ID")
V1=rep(V1,"                             , SCM_MST_FINAL_ITEM_V XD\n","")
V1=rep(V1,"                           AND XA.DIVISION_ID        = XD.DIVISION_ID\n                           AND XA.CHILD_ITEM_ID      = XD.ITEM_ID\n","")
V1=rep(V1,"                           AND XD.OPERATION_GROUP_ID = 'E'","                           AND EXISTS (SELECT 1 FROM SCM_MST_FINAL_ITEM_V XD WHERE XD.DIVISION_ID = XA.DIVISION_ID AND XD.ITEM_ID = XA.CHILD_ITEM_ID AND XD.OPERATION_GROUP_ID = 'E')")
io.open('branchA_V1.sql','w',encoding='utf-8').write(V1)
V2=rep(A,"LEADING(IA XA XD XB XC) USE_NL(XA XB XC) INDEX(XA IX03_SCM_MST_MODEL_BOM) USE_HASH(XD) */","LEADING(IA XA XB XC XD) USE_NL(XA XB XC XD) INDEX(XA IX03_SCM_MST_MODEL_BOM) PUSH_PRED(XD) */")
for r in range(2):
    for k,q in (('O',A),('V2',V2)):
        t=time.time(); c.execute('SELECT * FROM ('+q+') ORDER BY 1,2,3,4'); rows=c.fetchall()
        print(D,r,k,len(rows),hashlib.sha1(repr(rows).encode()).hexdigest()[:10],round(time.time()-t,2),flush=True)
