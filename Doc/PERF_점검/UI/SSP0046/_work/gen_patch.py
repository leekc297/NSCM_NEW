import sys,io,time,datetime; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn
APPLY = len(sys.argv)>1 and sys.argv[1]=='apply'
t=dbconn.connect('tobe'); t.call_timeout=120000; c=t.cursor()
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0046' and object_type='PACKAGE BODY'")
ddl=c.fetchone()[0]; print('LAST_DDL',ddl)
c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SSP0046' and type='PACKAGE BODY' order by line")
src=''.join(r[0] for r in c.fetchall())
assert src==io.open('body_before.sql',encoding='utf-8',newline='').read(), 'DB source differs from body_before.sql'
NL='\r\n'
st=src.index(NL+'PROCEDURE P_SSP0046_GET_SHIPMENT_REQUEST'); en=src.index(NL+'PROCEDURE P_SSP0046_GET_SPREAD_TITLE'); seg=src[st:en]
def rep(seg,old,new):
    old=old.replace('\n',NL); new=new.replace('\n',NL)
    assert seg.count(old)==1, ('anchor count',seg.count(old),old[:60]); return seg.replace(old,new)
a1="    V_CREATED_BY                VARCHAR2(50 CHAR)   := P_CREATED_BY;\n"
seg=rep(seg,a1,a1+"    V_MKT_FROM_YYYYMMDD         VARCHAR2(8 CHAR);   /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] : MKT_FCST 도착일 범위 */\n    V_MKT_TO_YYYYMMDD           VARCHAR2(8 CHAR);\n")
a2="    /* AS 고객향 DM MKT_FCST 적용"
seg=rep(seg,a2,"""    /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT]                                         */
    /*   출발일(FN_GET_SSP_ETD_DATE)은 도착일 - 리드타임(최대 6일 더 앞) 이므로                     */
    /*   리드타임 최소/최대로 도착일 범위를 먼저 좁혀 MKT_FCST 전체 기간 읽기를 없앤다.             */
    SELECT TO_CHAR(TO_DATE(V_FROM_YYYYMMDD, 'YYYYMMDD') + LEAST(0, NVL(MIN(LEAST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)), 'YYYYMMDD')
         , TO_CHAR(TO_DATE(V_TO_YYYYMMDD, 'YYYYMMDD') + GREATEST(0, NVL(MAX(GREATEST(NVL(LT_TOTAL, 0), NVL(LT_TOTAL_ORIGIN, 0))), 0)) + 6, 'YYYYMMDD')
      INTO V_MKT_FROM_YYYYMMDD
         , V_MKT_TO_YYYYMMDD
      FROM SCP_MST_BOD_N_V
     WHERE DIVISION_ID = V_DIVISION_ID;

"""+a2)
a3="       AND A.MEASURE           = 'MKT_FCST'\n"
seg=rep(seg,a3,a3+"       AND A.YYYYMMDD          >= V_MKT_FROM_YYYYMMDD                         /* 2026.12.09 ZIONEX 조회 속도 [E20261209-SSP0046MKT] */\n       AND A.YYYYMMDD          <= V_MKT_TO_YYYYMMDD\n")
new=src[:st]+seg+src[en:]
io.open('body_after.sql','w',encoding='utf-8',newline='').write(new)
now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
for fn,body in (('../PKG_SSP0046_속도개선_20261209_적용.sql',new),('../PKG_SSP0046_속도개선_20261209_원복.sql',src)):
    io.open(fn,'w',encoding='utf-8',newline='').write('-- SOURCE-FRESH: SCM_MGR.PKG_SSP0046 PACKAGE BODY LAST_DDL=%s FETCHED=%s DB=ZIOUI1\r\nCREATE OR REPLACE '%(ddl,now)+body.rstrip()+'\r\n/\r\n')
print('added lines', len(new.splitlines())-len(src.splitlines()))
if APPLY:
    t0=time.time(); c.execute('CREATE OR REPLACE '+new); print('compiled %.2fs'%(time.time()-t0))
    c.execute("select line,position,text from all_errors where owner='SCM_MGR' and name='PKG_SSP0046'"); print('errors',c.fetchall())
    c.execute("select object_type,status,to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SSP0046'"); print(c.fetchall())
