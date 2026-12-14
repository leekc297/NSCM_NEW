from uilib import *
with sync_playwright() as p:
    b,pg=start(p); setdate(pg,0,'20261113'); pg.mouse.click(1262,209); pg.keyboard.type('1200024306'); pg.keyboard.press('Tab')
    pg.get_by_role('button',name='Search(F5)').click(); pg.wait_for_timeout(9000)
    pg.mouse.click(1458,339); pg.wait_for_timeout(500); pg.keyboard.press('F2'); pg.wait_for_timeout(500); print(dialogs(pg), pg.evaluate("()=>{const g=("+GJS+")(0);return [g.activeEditor?g.activeEditor.value:null,g.selection.row,g.columns[g.selection.col].binding]}"))
    pg.screenshot(path=S+'e1.png'); pg.keyboard.press('Control+A'); pg.keyboard.type('108300'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
    print(dialogs(pg),rows(pg,0,['SHIPMENT_CONFIRM_QTY','CRUD_TYPE'])); pg.screenshot(path=S+'e2.png'); b.close()
