import sys, time, json, requests, datetime
div=sys.argv[1] if len(sys.argv)>1 else '81'; grp=sys.argv[2] if len(sys.argv)>2 else 'A'; n=int(sys.argv[3]) if len(sys.argv)>3 else 3
path=sys.argv[4] if len(sys.argv)>4 else 'call-proc'
s=requests.Session(); B='http://localhost:8080'
r=s.post(B+'/user/login',json={'userId':'minyonglee1'}); print('login',r.status_code,list(s.cookies.keys()))
body={'todayYyyymmdd':datetime.date.today().strftime('%Y%m%d'),'fromYyyymm':'202612','toYyyymm':'202712','divisionId':div,'group':grp,'plantId':'ALL','factoryId':'ALL','versionId':'Current','lineId':'ALL','operationId':'ALL','modelId':'ALL','itemId':'ALL','nickName':'ALL','bucket':'M','checkLoss':'N','checkLine':'Y','checkTact':'Y','checkYield':'Y','checkEmpty':'N','userAuth':'ADMIN','searchType':'CAPA','debugMode':'F'}
for k in range(n):
    t=time.time(); r=s.post(f'{B}/SCP0049/capa/SEARCH/{path}',json=body,stream=True,headers={'Accept-Encoding':'gzip'})
    t1=time.time(); raw=r.raw.read(decode_content=False); t2=time.time()
    import gzip
    data=gzip.decompress(raw) if r.headers.get('Content-Encoding')=='gzip' else raw
    j=json.loads(data); t3=time.time()
    res=j.get('result') or {}
    rows={k2:len(v) for k2,v in res.items() if isinstance(v,list)} if isinstance(res,dict) else res
    print(f'{k+1} status {r.status_code} code {j.get("code")} 응답 첫 바이트 {t1-t:.2f}s 내려받기 {t2-t1:.2f}s 해석 {t3-t2:.2f}s 합계 {t3-t:.2f}s 압축 {len(raw)/1048576:.1f}MB 원본 {len(data)/1048576:.1f}MB 행 {rows}',flush=True)
