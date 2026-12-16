// 조회 영역 DOM 구조 확인(manual_capture 와 같은 진입 방식)
const path=require('path');const {chromium}=require(path.join('C:/Projects/NSCM/tools/E2E/node_modules/playwright'));
(async()=>{const b=await chromium.launch({headless:true,channel:'chrome'});const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('http://127.0.0.1:5173',{waitUntil:'domcontentloaded'});
await p.evaluate(async()=>fetch('/api/user/login',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({userId:'minyonglee1'})}));
await p.goto('http://127.0.0.1:5173',{waitUntil:'domcontentloaded'});await p.waitForLoadState('networkidle').catch(()=>{});await p.waitForTimeout(3000);
for(let i=0;i<5;i++){await p.keyboard.press('Escape');await p.mouse.click(1307,192).catch(()=>{});await p.waitForTimeout(500);}
await p.locator('a',{hasText:/^Supply$/}).first().click({force:true});await p.waitForTimeout(1200);
const its=await p.locator('nav').getByText('Integration PSI',{exact:true}).all();console.log('menu',its.length);await its[0].evaluate(n=>(n.closest('a')||n).click());
await p.waitForLoadState('networkidle').catch(()=>{});await p.waitForTimeout(4000);
const out=await p.evaluate(()=>{const sb=[...document.querySelectorAll('button')].find(b=>/Search\s*\(F5\)/.test(b.textContent));let n=sb;for(let i=0;i<8&&n;i++){n=n.parentElement;if(n.querySelectorAll('input').length>=3)break;}
return {search:n?n.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'<svg/>').replace(/ class="[^"]{60,}"/g,' class="…"').slice(0,6000):'none', btns:[...document.querySelectorAll('main button, [class*=layoutContent] button')].filter(b=>b.getBoundingClientRect().height>0).map(b=>b.textContent.trim()).filter(Boolean).slice(0,40)}});
console.log(JSON.stringify(out.btns));console.log(out.search);await b.close();})();
