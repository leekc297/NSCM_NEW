import sys; from uilib import *; import lib200 as L
KIND=sys.argv[1]; REQ=[]
ERP={'Eno':{'E_TYPE':'E','E_MESSAGE':''},'Eid':{'E_TYPE':'E','E_MESSAGE':'C20261109218938:TEST ERROR^'},'CE':None}[KIND]
def erp(r):
    REQ.append(('ERP',r.request.post_data)); 
    r.abort() if ERP is None else r.fulfill(json={'code':'0','message':'success','result':ERP})
c=L.conn(); assert all(x[1]=='C' for x in L.brief(c))
try:
  with sync_playwright() as p:
    b,pg=start(p); pg.route('**/erpIf/**',erp)
    pg.mouse.click(555,165); pg.wait_for_timeout(800); pg.get_by_role('option',name=re.compile('^82')).first.click(); pg.wait_for_timeout(1500)
    setdate(pg,0,'20261101'); pg.mouse.click(1262,209); pg.keyboard.type('1400002089'); pg.keyboard.press('Tab')
    pg.get_by_role('button',name='Search(F5)').click(); pg.wait_for_timeout(9000)
    pg.mouse.click(1658,339); pg.wait_for_timeout(300); pg.keyboard.press('F2'); pg.wait_for_timeout(300); pg.keyboard.press('Control+A'); pg.keyboard.type('2'); pg.keyboard.press('Enter'); pg.wait_for_timeout(900)
    n=len(LOG); pg.get_by_role('button',name='Save(F7)').click(); seen=[]
    for k in range(14):
        pg.wait_for_timeout(1000); d=dialogs(pg)
        t=[x for x in pg.locator('[class*=oast]:visible,[role=alert]:visible').all_inner_texts() if x.strip()]
        if t and t not in seen: seen.append(t); print('토스트',t)
        if d: print('알림',d); pg.locator('[role=dialog]:visible').last.get_by_role('button',name='Confirm').click()
    print('DB',L.brief(c)); g=lambda i:rows(pg,i,['CONFIRM_ID','SHIPMENT_STATUS','SHIPMENT_CONFIRM_QTY','CHANGE_REQ_NO','NEW_SHIPMENT_CONFIRM_QTY'])
    print('저장 뒤 상단',g(0)); print('저장 뒤 하단',g(1)); pg.screenshot(path=S+f'u5_{KIND}.png')
    print(*REQ,sep='\n'); print(*[(x[0][8:60],x[1],x[3][:170]) for x in LOG[n:] if 'GET_' not in x[0]],sep='\n'); b.close()
finally: print('복원',L.restore(c),[x[1] for x in L.brief(c)])
