from playwright.sync_api import sync_playwright
import json,re
FE='http://127.0.0.1:5173'; S='C:/Projects/NSCM/tools/DbConn/_scratch/ssp0200/'
LOG=[]
import socket,threading
def _pump(a,b):
    try:
        while True:
            d=a.recv(65536)
            if not d: break
            b.sendall(d)
    except OSError: pass
    for x in(a,b):
        try: x.shutdown(2)
        except OSError: pass
def _srv():
    s=socket.socket(); s.bind(('127.0.0.1',5173)); s.listen(200)
    while True:
        a,_=s.accept()
        try: b=socket.create_connection(('127.0.0.1',5174))
        except OSError: a.close(); continue
        threading.Thread(target=_pump,args=(a,b),daemon=True).start(); threading.Thread(target=_pump,args=(b,a),daemon=True).start()
threading.Thread(target=_srv,daemon=True).start()
def start(p,user='minyonglee1',hook=None):
    b=p.chromium.launch(channel='msedge',headless=True); pg=b.new_page(viewport={'width':1920,'height':1080})
    def h(route):
        r=route.request; hd=None
        if hook and hook(route,r,hd): return
        route.continue_()
    if hook: pg.route('**/call-proc',h)
    def rs(r):
        if 'call-proc' in r.url and 'SSP0200' in r.url:
            try: t=r.text()
            except Exception as e: t=str(e)
            LOG.append((r.url.split('/api/')[1],r.status,len(t),t[:260]))
    pg.on('response',rs)
    pg.goto(FE,wait_until='domcontentloaded')
    st=pg.evaluate("async(u)=>{const r=await fetch('/api/user/login',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({userId:u})});return r.status+' '+(await r.text()).slice(0,100)}",user); print('login',st)
    pg.goto(FE,wait_until='domcontentloaded'); pg.wait_for_timeout(5000)
    for k in range(4):
        pg.goto(FE+'/view/SSP0200',wait_until='domcontentloaded'); pg.wait_for_timeout(7000)
        t=pg.locator('button[class*="_tab_"]').filter(has=pg.locator('[class*="closeBtn"],[class*="_close"]'))
        if t.count(): t.last.click(); pg.wait_for_timeout(4000)
        if pg.locator('.wj-flexgrid').first.is_visible(): print('열림',k+1,pg.url); break
    for _ in range(4):
        d=pg.locator('[role=dialog]:visible').first
        if not d.count(): break
        x=d.get_by_role('button',name=re.compile('^(Close|닫기|OK|확인)$')); 
        if not x.count(): break
        x.first.click(); pg.wait_for_timeout(500)
    return b,pg
GJS="(i)=>{const h=[...document.querySelectorAll('.wj-flexgrid')].filter(e=>e.offsetParent)[i];return h['$WJ-CTRL']||(window.wijmo&&wijmo.Control.getControl(h))}"
def rows(pg,i,cols):
    return pg.evaluate("([i,cols])=>{const g=("+GJS+")(i);if(!g)return 'NOCTRL';return g.rows.filter(r=>r.dataItem).map(r=>Object.fromEntries(cols.map(c=>[c,r.dataItem[c]??r.dataItem[c.toLowerCase()]])))}",[i,cols])
def setdate(pg,n,v):
    x=pg.locator('input:visible').filter(has_not=pg.locator('x')); 
    els=[e for e in x.all() if re.match(r'^\d{4}[.\-/]\d\d[.\-/]\d\d$',e.input_value() or '')]
    e=els[n]; e.click(); e.press('Control+a'); e.type(v); e.press('Enter'); e.press('Tab'); pg.wait_for_timeout(500); return e.input_value()
def dialogs(pg): return [d.inner_text() for d in pg.locator('[role=dialog]:visible').all()]
