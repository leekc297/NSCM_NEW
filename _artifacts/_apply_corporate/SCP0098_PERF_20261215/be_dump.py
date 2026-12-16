# 로컬 BE(8080) SCP0098 메인 조회 응답 원본 저장, 시간
import sys, time, hashlib, requests
B='http://localhost:8080'; s=requests.Session()
r=s.post(B+'/user/login', json={'userId':'minyonglee1'}, timeout=30); print('login', r.status_code)
body={'todayYyyymmdd':'20261213','fromYyyymmdd':'20261201','toYyyymmdd':'20271231','divisionId':'40','plantId':'','operationId':'','lineId':'','modelId':'','itemId':'','nickName':'','bucket':'M','debugMode':'F','userId':'minyonglee1'}
tag=sys.argv[1]; n=int(sys.argv[2])
for i in range(n):
    t0=time.time(); r=s.post(B+'/SCP0098/main/SEARCH/call-proc', json=body, timeout=300); t1=time.time()
    print(tag, i, r.status_code, 'sec', round(t1-t0,2), 'bytes', len(r.content), hashlib.sha1(r.content).hexdigest()[:12], flush=True)
open('be_%s.json'%tag,'wb').write(r.content)
