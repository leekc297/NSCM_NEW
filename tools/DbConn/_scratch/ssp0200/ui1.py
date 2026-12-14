from uilib import *
with sync_playwright() as p:
    b,pg=start(p); pg.screenshot(path=S+'u1.png')
    print([x.inner_text() for x in pg.get_by_role('button').all() if x.is_visible() and x.inner_text().strip()][:60]); print(*LOG,sep='\n'); b.close()
