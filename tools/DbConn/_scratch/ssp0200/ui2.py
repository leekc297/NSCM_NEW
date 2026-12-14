from uilib import *
with sync_playwright() as p:
    b,pg=start(p)
    print('date',setdate(pg,0,'20261113'))
    pg.mouse.click(1262,209); pg.keyboard.type('1200024306'); pg.keyboard.press('Tab')
    pg.get_by_role('button',name='Search(F5)').click(); pg.wait_for_timeout(25000)
    pg.screenshot(path=S+'u2.png'); print(dialogs(pg))
    print(rows(pg,0,['CONFIRM_ID','ERP_SO_NO','SHIPMENT_CONFIRM_QTY','SHIPMENT_DATE','TRANSPORT_MODE','INCOTERMS','CRUD_TYPE']))
    print(pg.evaluate("()=>{const g=("+GJS+")(0);return g?[g.isReadOnly,g.columns.filter(c=>!c.isReadOnly).map(c=>c.binding)]:Object.keys(document.querySelector('.wj-flexgrid')).slice(0,10)}"))
    print(*[l[:3] for l in LOG],sep='\n'); b.close()
