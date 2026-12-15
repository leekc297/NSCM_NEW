import sys; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
c=dbconn.connect('tobe').cursor()
src=''.join(t for (t,) in c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0049' and type='PACKAGE BODY' order by line")).replace('\r\n','\n')
ldl=c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS'), to_char(sysdate,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0049' and object_type='PACKAGE BODY'").fetchone()
open('ldl.txt','w').write('%s\t%s'%ldl); open('src.txt','w',encoding='utf-8').write(src)
MK='[E20261215-SCP0049LOC3]'
o1="""            SELECT YE.DIVISION_ID
                 , YE.COMPANY_ID
                 , YE.SITE_ID
                 , YE.PLANT_ID
                 , YE.FACTORY_ID
                 , YE.LINE_ID
                 , '-'                                     /* ELECTRODE_TYPE */   --I.ELECTRODE_TYPE
"""
n1=o1.replace("            SELECT YE.DIVISION_ID\n","            SELECT /*+ LEADING(I YE) USE_HASH(YE) FULL(YE) */ YE.DIVISION_ID  /* "+MK+" 수율 원본 해시 표를 기준 품목 쪽으로 만듦 */\n")
o2="""           FROM SCM_MST_SSO_USER_INFO A
              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
       ) C"""
n2="""           FROM SCM_MST_SSO_USER_INFO A
              , SCM_MST_SSO_DEPT_INFO B
          WHERE A.DEPT_ID = B.DEPT_ID
            AND A.USER_ID IN (SELECT M2.USER_ID_1 FROM SCM_MASTER_MANAGER_M_SN M2 WHERE M2.USER_ID_1 IS NOT NULL)   /* """+MK+""" 담당자 표에 있는 사용자만 연결(사용자 142,673행 전체 연결 제거) */
       ) C"""
for o,n in ((o1,n1),(o2,n2)): print('count',src.count(o), MK in src)
for i,(o,n) in enumerate(((o1,n1),(o2,n2)),1):
    open('old%d.txt'%i,'w',encoding='utf-8').write(o); open('new%d.txt'%i,'w',encoding='utf-8').write(n)
print(ldl)
