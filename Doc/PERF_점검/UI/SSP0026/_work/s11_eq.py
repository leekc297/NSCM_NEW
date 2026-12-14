import sys,time,hashlib; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
c.execute("select user_id, count(*) from scm_mst_titleset_user where program_id='SSP0026' and sheet_name='Pack Biz' group by user_id order by 2 desc"); tu=c.fetchall(); print('titleset users', tu[:5])
tsu = tu[0][0] if tu else 'minyonglee1'
cases=[
 ['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1'],
 ['pack','40','ALL','ALL','ALL','ALL','','','20261123','20270120','attackgo'],
 ['pack','40','ALL','ALL','ALL','ALL','','MCCH114030','20261116','20270114','chahg'],
 ['pack','40','ALL','ALL','ALL','ALL','','MPCLGE5PIN2G','20261116','20270113','chahg'],
 ['pack','40','ALL','ALL','ALL','ALL','','MCCM349215A1-111,MCCH114030L1','20261201','20270331','chahg'],
 ['pack','40','ALL','ALL','ALL','ALL','','','20261201','20270331',tsu],
 ['pack','81','ALL','ALL','ALL','ALL','','','20261201','20270131','minyonglee1'],
 ['pack','82','ALL','ALL','ALL','ALL','','','20261201','20270131','minyonglee1'],
]
def gets():
    c.execute("select value from v$mystat m join v$statname n on n.statistic#=m.statistic# where n.name='session logical reads'"); return c.fetchone()[0]
bad=0
for a in cases:
    args=[x if x!='' else None for x in a]+[None]
    r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
    c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2])
    r2.getvalue().fetchall()
    c.execute("select sql_id from v$sql where sql_text like 'SELECT DISTINCT TTT.* FROM (%' and program_id=0 and parsing_schema_name='SCM_MGR' and sql_fulltext like '%GT_0026_PIVOT%IA.SHIP_FROZEN%' order by last_active_time desc fetch first 1 rows only")
    sid=c.fetchone()[0]
    c.execute("select sql_fulltext from v$sql where sql_id=:s and rownum=1",s=sid); sql=c.fetchone()[0].read()
    c.execute("select count(*) from scm_mst_titleset_user where program_id='SSP0026' and sheet_name='Pack Biz' and user_id=:u",u=a[10]); cnt=c.fetchone()[0]
    b=dict(B_DIV=a[1].upper(),B_PGM='SSP0026',B_SHT='Pack Biz',B_CNT1=cnt,B_PGM2='SSP0026',B_SHT2='Pack Biz',B_USR=a[10],B_CNT2=cnt,B_CNT3=cnt)
    out=[]
    tag='/* T%d */ ' % int(time.time()*1000)
    for nm,q in (('orig',tag+sql),('fix',tag+sql.replace('SELECT T0.DIVISION_ID','SELECT /*+ NO_PUSH_PRED(IA) */ T0.DIVISION_ID',1))):
        g0=gets(); t0=time.time(); c.execute(q,**b); rows=c.fetchall(); e=time.time()-t0; g=gets()-g0
        out.append((nm,e,g,len(rows),hashlib.md5(repr(rows).encode()).hexdigest()))
    c.execute('select count(*) from GT_0026_PIVOT'); pv=c.fetchone()[0]
    same = out[0][3:]==out[1][3:]; bad += (not same)
    print(a[1],a[7] or '-',a[8],a[9],a[10],'cnt=%d pivot=%d'%(cnt,pv),' | '.join('%s %.2fs gets=%d rows=%d'%x[:4] for x in out),'SAME' if same else 'DIFF')
    t.rollback()
print('DIFF cases', bad)
