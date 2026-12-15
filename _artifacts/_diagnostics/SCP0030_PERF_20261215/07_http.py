"""SCP0030 화면 경로(HTTP call-proc) 측정. 로컬 BE 8080, 사내 DB"""
import sys,time,json,requests
B="http://localhost:8080"; U="minyonglee1"; s=requests.Session()
r=s.post(f"{B}/user/login",json={"userId":U},timeout=60); print('login',r.status_code)
DV='81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG'
base={"divisionId":DV,"fromSite":"ALL","toSite":"ALL","incoterms":"ALL","transMode":"ALL","itemId":"","nickName":"","valid":"ALL"}
L=[('bodItem',base),('bodItemExcluded',dict(base,planGroupId='ALL')),('bodItem',dict(base,divisionId='81'))]
for sh,b in L[:int(sys.argv[1]) if len(sys.argv)>1 else 3]:
    t0=time.time(); EP=__import__("os").environ.get("EP","call-proc"); rr=s.post(f"{B}/SCP0030/{sh}/SEARCH/{EP}",json=b,timeout=600); t1=time.time()
    n=len(rr.content)
    try: j=rr.json(); res=j.get('result') or {}; sz={k:(len(v) if isinstance(v,list) else v) for k,v in res.items()}; note=f"code={j.get('code')} {sz}"
    except Exception: note=rr.text[:200]
    print(f'{sh} div={b["divisionId"][:10]} {t1-t0:.2f}s bytes={n:,} {note[:200]}',flush=True)
