import sys; from uilib import *; import lib200 as L
REQ=[]
def hook(route,r,hd):
    u=r.url
    if 'ERP' in u.upper() and 'IF' in u.upper() and 'GET' not in u.upper(): REQ.append(('차단',u)); route.abort(); return True
    if 'SAVE_SHIPMENT_REQUEST_DRAFTING' in u:
        d=json.loads(r.post_data); t=d.get('newTransportMode'); d['newTransportMode']=t.split('^')[0]+'^ZZZ'; REQ.append((u.split('/api/')[1],d.get('confirmId'),d.get('shipmentQty'),t,'->',d['newTransportMode'])); route.continue_(post_data=json.dumps(d)); return True
c=L.conn(); assert all(x[1]=='C' for x in L.brief(c))
try:
  with sync_playwright() as p:
    b,pg=start(p,hook=hook); pg.route('**/erp*/**',lambda r:(REQ.append(('차단',r.request.url)),r.abort()))
    pg.mouse.click(555,165); pg.wait_for_timeout(800); pg.get_by_role('option',name=re.compile('^82')).first.click(); pg.wait_for_timeout(1500)
    setdate(pg,0,'20261101'); pg.mouse.click(1262,209); pg.keyboard.type('1400002089'); pg.keyboard.press('Tab')
    pg.get_by_role('button',name='Search(F5)').click(); pg.wait_for_timeout(10000); print('조회',rows(pg,0,['CONFIRM_ID','SHIPMENT_CONFIRM_QTY','ERP_STATUS','SHIPMENT_STATUS']))
    for y,v in((359,'6'),(339,'2')):
        pg.mouse.click(1658,y); pg.wait_for_timeout(300); pg.keyboard.press('F2'); pg.wait_for_timeout(300); pg.keyboard.press('Control+A'); pg.keyboard.type(v); pg.keyboard.press('Enter'); pg.wait_for_timeout(900)
    pg.screenshot(path=S+'u3_in.png'); print('입력',rows(pg,0,['CONFIRM_ID','SHIPMENT_CONFIRM_QTY','CRUD_TYPE'])); n=len(LOG)
    pg.get_by_role('button',name='Save(F7)').click()
    for k in range(12):
        pg.wait_for_timeout(2000); d=dialogs(pg)
        if d:
            print('알림',k,d); pg.screenshot(path=S+f'u3_d{k}.png')
            x=pg.locator('[role=dialog]:visible').last.get_by_role('button',name=re.compile('^(OK|확인|Yes|예|Confirm)$')); 
            if x.count(): x.first.click()
            else: print('버튼없음',pg.locator('[role=dialog]:visible').last.inner_html()[:300]); break
    print('저장 직후 상단',rows(pg,0,['CONFIRM_ID','SHIPMENT_CONFIRM_QTY','SHIPMENT_STATUS','CRUD_TYPE'])); print('저장 직후 하단',rows(pg,1,['CONFIRM_ID','CHANGE_REQ_NO','NEW_SHIPMENT_CONFIRM_QTY']))
    pg.screenshot(path=S+'u3_after.png'); print('DB',L.brief(c))
    pg.get_by_role('button',name='Search(F5)').click(); pg.wait_for_timeout(9000); print('재조회 알림',dialogs(pg)); pg.locator('[role=dialog]:visible').last.get_by_role('button',name='Confirm').click(); pg.wait_for_timeout(10000)
    print('재조회 상단',rows(pg,0,['CONFIRM_ID','SHIPMENT_CONFIRM_QTY','SHIPMENT_STATUS'])); print('재조회 하단',rows(pg,1,['CONFIRM_ID','CHANGE_REQ_NO','NEW_SHIPMENT_CONFIRM_QTY']))
    pg.screenshot(path=S+'u3_search.png')
    g=lambda: rows(pg,1,['CONFIRM_ID','CHANGE_REQ_NO','NEW_SHIPMENT_CONFIRM_QTY'])
    pg.mouse.click(1658,359); pg.keyboard.press('F2'); pg.wait_for_timeout(300); pg.keyboard.press('Control+A'); pg.keyboard.type('5'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
    print('하단 초안 있을 때 상단 입력',rows(pg,0,['CONFIRM_ID','SHIPMENT_CONFIRM_QTY','CRUD_TYPE'])[1])
    MODE='S7'
    pg.route('**/DELETE_SHIPMENT_REQUEST_DRAFTING/call-proc',lambda r:r.fulfill(json={'code':'0','message':'success','result':{'o_rc1':[{'RESULT_CODE':'S'}],'O_RESULT_CURSOR':[{'CODE':'0','MSG':'SUCCESS'}]}}))
    pg.route('**/sub/SEARCH/call-proc',lambda r:r.fulfill(status=500,json={'code':'-1','message':'TEST'}))
    pg.get_by_role('button',name='Cancel',exact=True).click()
    for k in range(6):
        pg.wait_for_timeout(2000); d=dialogs(pg)
        if d:
            print('취소 알림',d); pg.locator('[role=dialog]:visible').last.get_by_role('button',name='Confirm').click()
    print('취소 성공 회신 + 하단 재조회 500 뒤 하단',g()); pg.screenshot(path=S+'u3_s7.png')
    print(*REQ,sep='\n'); print(*LOG[n:],sep='\n'); b.close()
finally: print('복원',L.restore(c),L.brief(c))
