import sys,time,hashlib,json; sys.path.insert(0,'../../../../../tools/DbConn'); import dbconn, oracledb
t=dbconn.connect('tobe'); t.call_timeout=600000; c=t.cursor()
cases=[
 ['pack','40','ALL','ALL','ALL','ALL','','MPCLGE5PIN2G','20261116','20270113','chahg'],
 ['pack','40','ALL','ALL','ALL','ALL','','','20261130','20270128','minyonglee1'],
 ['pack','40','ALL','ALL','ALL','ALL','','','20261201','20270331','minyonglee1'],
 ['pack','40','ALL','ALL','ALL','ALL','','','20261123','20270120','attackgo'],
 ['pack','40','ALL','ALL','ALL','ALL','','MCCH114030','20261116','20270114','chahg'],
 ['pack','40','ALL','ALL','ALL','ALL','','MCCM349215A1-111,MCCH114030L1','20261201','20270331','chahg'],
 ['pack','81','ALL','ALL','ALL','ALL','','','20261201','20270131','minyonglee1'],
 ['pack','82','ALL','ALL','ALL','ALL','','','20261201','20270131','minyonglee1'],
]
out=[]
for a in cases:
    args=[x if x!='' else None for x in a]+[None]
    r1=c.var(oracledb.CURSOR); r2=c.var(oracledb.CURSOR)
    t0=time.time(); c.callproc('PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK', args+[r1,r2]); t1=time.time()
    rows=r1.getvalue().fetchall(); t2=time.time(); res=r2.getvalue().fetchall()
    h=hashlib.md5(repr(rows).encode()).hexdigest(); hs=hashlib.md5(repr(sorted(rows,key=repr)).encode()).hexdigest()
    import pickle; pickle.dump(rows,open(sys.argv[1]+'.%d.pkl'%len(out),'wb'))
    out.append(dict(args=a,rows=len(rows),hash=h,shash=hs,res=[list(map(str,x)) for x in res],proc=round(t1-t0,2),fetch=round(t2-t1,2)))
    print(a[1],a[7] or '-',a[8],a[9],'proc %.2fs fetch %.2fs rows %d ord %s set %s %s'%(t1-t0,t2-t1,len(rows),h[:10],hs[:10],res))
    t.rollback()
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
