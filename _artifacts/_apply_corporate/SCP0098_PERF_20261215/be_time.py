# 사내 로컬 BE(8080, 사내 ZIOUI1) 에 SCP0098 메인 조회를 일반 경로(call-proc)와 스트림 경로(call-proc-stream)로 불러 시간, 응답 크기 측정
import sys, time, json, requests
B = 'http://localhost:8080'
s = requests.Session()
for p in ('/user/login',):
    r = s.post(B + p, json={'userId': 'minyonglee1'}, timeout=30); print('login', p, r.status_code, r.text[:80])
    if r.status_code < 400: pre = p[:-len('/user/login')]; break
body = {'todayYyyymmdd': '20261213', 'fromYyyymmdd': '20261201', 'toYyyymmdd': '20271231', 'divisionId': '40', 'plantId': '', 'operationId': '', 'lineId': '', 'modelId': '', 'itemId': '', 'nickName': '', 'bucket': 'M', 'debugMode': 'F', 'userId': 'minyonglee1'}
for kind in sys.argv[1:] or ['call-proc', 'call-proc-stream', 'call-proc', 'call-proc-stream']:
    url = f'{B}{pre}/SCP0098/main/SEARCH/{kind}'
    t0 = time.time(); r = s.post(url, json=body, timeout=300); t1 = time.time()
    try: j = r.json(); n = len((j.get('result') or {}).get('o_rc') or [])
    except Exception as e: n = 'parse ' + str(e)[:60]
    print(kind, r.status_code, 'sec', round(t1 - t0, 2), 'bytes', len(r.content), 'rows', n, r.text[:120] if r.status_code >= 400 or n == 0 else '', flush=True)
