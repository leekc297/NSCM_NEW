import sys, time, hashlib, requests
B='http://localhost:8080'; s=requests.Session()
r=s.post(B+'/user/login', json={'userId':'minyonglee1'}, timeout=30); print('login', r.status_code)
body={'divisionId':'81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG','plantSite':'ALL','operationGroup':'','itemId':'','fromYyyymm':'','toYyyymm':'','validFlag':'ALL'}
tag=sys.argv[1]; n=int(sys.argv[2])
for i in range(n):
    t0=time.time(); r=s.post(B+'/SCP0027/Main/SEARCH/call-proc', json=body, timeout=300); t1=time.time()
    try:
        j=r.json(); res=j.get('result') or {}; cnt={k:len(v) for k,v in res.items() if isinstance(v,list)}
    except Exception as e: cnt=str(e)[:80]
    print(tag, i, r.status_code, 'sec', round(t1-t0,2), 'bytes', len(r.content), 'gzip?', r.headers.get('Content-Encoding'), cnt, hashlib.sha1(r.content).hexdigest()[:12], flush=True)
open('be_%s.json'%tag,'wb').write(r.content)
