import sys, time, requests
B='http://localhost:8080'; s=requests.Session()
r=s.post(B+'/user/login', json={'userId':'minyonglee1'}, timeout=30); print('login', r.status_code, flush=True)
for div in ['81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG','']:
  body={'yyyymm':'202610','divisionId':div,'plantId':'ALL','itemType':'','itemId':'','profitCenter':''}
  for i in range(2):
    t0=time.time(); r=s.post(B+'/SCP0085/main/SEARCH/call-proc', json=body, timeout=600, stream=True)
    t1=time.time(); c=r.content; t2=time.time()
    try: j=r.json(); res=j.get('result') or {}; cnt={k:len(v) for k,v in res.items() if isinstance(v,list)}
    except Exception as e: cnt=str(e)[:80]
    print(div[:6] or '(전체)', i, r.status_code, '응답시작', round(t1-t0,2), '받기끝', round(t2-t0,2), 'bytes', len(c), r.headers.get('Content-Encoding'), cnt, flush=True)
