import sys, io, re, difflib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
D=r'C:/Projects/NSCM/_artifacts/_diagnostics/SCP0027_PERF_20261209/'
P=r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0027_PERF_CLOUD_20261209/A_DB/10_PATCH.sql'
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
def T(s): return re.sub(r'\bPKG_SCP0027\b','PKG_SCP0027_T',s)
def ddl(f):
    s=io.open(D+f,encoding='utf-8').read().strip().rstrip('/').strip()
    if not s.upper().startswith('CREATE'): s='CREATE OR REPLACE '+s
    return T(s)
c.execute(ddl('PKG_SCP0027.SPEC.ASIS.sql')); c.execute(ddl('PKG_SCP0027.BODY.ASIS.sql'))
def body(n):
    c.execute("select text from all_source where owner='SCM_MGR' and name=:n and type='PACKAGE BODY' order by line",n=n)
    return ''.join(r[0] for r in c).replace('\r','')
b0=body('PKG_SCP0027_T'); print('T base lines',b0.count('\n'),'chars',len(b0))
src=io.open(P,encoding='utf-8').read()
blocks=[b.strip() for b in re.split(r'\n/\s*\n',src+'\n') if 'BEGIN' in b.upper() or 'DECLARE' in b.upper()]
def strip_sqlplus(b): return '\n'.join(l for l in b.split('\n') if not re.match(r'^(SET|PROMPT|SPOOL|WHENEVER|--)',l.strip(),re.I) or l.startswith(' ')).strip().rstrip('/')
def run(tag):
    c.callproc('dbms_output.enable',[None])
    for b in blocks:
        b=strip_sqlplus(b)
        try: c.execute(T(b))
        except Exception as e: print(tag,'ERR',str(e)[:200])
    l=c.var(str); st=c.var(int)
    while True:
        c.callproc('dbms_output.get_line',(l,st))
        if st.getvalue(): break
        print(tag,l.getvalue())
run('RUN1'); run('RUN2')
b1=body('PKG_SCP0027_T')
c.execute("select status from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0027_T' and object_type='PACKAGE BODY'"); print('status',c.fetchone())
print('marker',b1.count('[E20261209-SCP0027NICK]'),'fn',len([x for x in b1.split('\n') if 'FN_GET_ITEM_NICKNAME' in x.upper() and not x.strip().startswith('--')]))
cur=T(body('PKG_SCP0027'))
d=[x for x in difflib.unified_diff(b1.split('\n'),cur.split('\n'),lineterm='',n=0) if x[:1] in '+-' and x[:3] not in ('+++','---')]
print('diff vs corporate current lines',len(d)); print('\n'.join(d)[:3000])
c.execute("delete from SCM_MGR.ZB_SCP0027_PERF_20261209 where OBJ_NAME='PKG_SCP0027_T'"); print('bk del',c.rowcount); cx.commit()
c.execute('DROP PACKAGE PKG_SCP0027_T'); print('dropped')
