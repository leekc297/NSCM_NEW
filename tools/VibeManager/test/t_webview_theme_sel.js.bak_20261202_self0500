// 사용자 지적 U12(History 선택 영역 흰 배경), U26(파일 탭 Ctrl+A 범위) 정적 검사(2026-11-27 S-Y)
//   U12: 웹뷰 색 체계(color-scheme)는 VS Code 본문 테마 클래스로 정함. 'light dark'(OS 설정을 따름)는 VS Code 테마와 어긋나 날짜 선택, 목록 펼침이 흰색으로 남음
//   U26: 파일 탭 단추로 화면을 바꾸면 그 탭이 Ctrl+A 대상(showTab 이 SEL_T 를 정함)
//   사용: node test/t_webview_theme_sel.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const RULE = 'body.vscode-dark,body.vscode-high-contrast{color-scheme:dark}body.vscode-light,body.vscode-high-contrast-light{color-scheme:light}';
for (const f of ['orchestra.js', 'workbench.js', 'history.js', 'flow-panel.js', 'menu-view.js', 'prompt-panel.js']) { // 같은 방식 반영(11-27): 웹뷰 6개 전부
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  chk(`U12 ${f}: 테마 클래스로 color-scheme 지정`, s.includes(RULE));
  chk(`U12 ${f}: 'color-scheme:light dark'(OS 설정 따름) 없음`, !/color-scheme\s*:\s*light dark/.test(s));
}
{ const s = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
  chk('U12 History 영역, 기간, 찾기 칸 = 입력칸 테마 색', /\.hs-f select,\.hs-f input\[type=date\],\.hs-f input:not\(\[type\]\)\{[^}]*background:var\(--vscode-input-background\)/.test(s)); }
{ const s = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  const i = s.indexOf('function showTab(t){'); const body = i >= 0 ? s.slice(i, s.indexOf('\n}', i)) : '';
  chk('U26 showTab 이 파일 탭(t:) 의 TABS 항목을 SEL_T 로 정함', /SEL_T=T0\|\|null/.test(body) && /TABS\[t\.slice\(2\)\]/.test(body), body.slice(0, 200));
  chk('U26 SEL_T 정하기가 showDynTab 보다 앞', body.indexOf('SEL_T=T0') >= 0 && body.indexOf('SEL_T=T0') < body.indexOf('showDynTab(t)'));
  chk('U26 Ctrl+A 처리 = kitSelAll(selFile) 유지', /kitSelAll\(selFile\)/.test(s)); }
// R282 메뉴: 다시 그린 뒤 초점 되돌림. menu-view.js 의 client() 를 간이 DOM 에서 돌림
{ const src = fs.readFileSync(path.join(dir, 'menu-view.js'), 'utf8'); const i = src.indexOf('function client() {'); const code = src.slice(i, src.indexOf('\n}\n', i) + 2);
  const mk = () => {
    const doc = { focused: true, activeElement: null, on: {}, posted: [] };
    class E {
      constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.cls = new Set(); this.parent = null; this.scrollTop = 0; this.attrs = {}; this.value = '';
        const self = this; this.classList = { add: c => self.cls.add(c), contains: c => self.cls.has(c), toggle: (c, f) => { f ? self.cls.add(c) : self.cls.delete(c); } }; }
      set className(v) { this.cls.clear(); v.split(' ').forEach(c => c && this.cls.add(c)); }
      set textContent(v) { if (this.contains(doc.activeElement)) doc.activeElement = doc.body; this.kids = []; this.txt = v; }
      set innerHTML(v) { this.kids = [new E('svg')]; }
      get firstChild() { return this.kids[0]; }
      appendChild(k) { this.kids.push(k); k.parent = this; return k; }
      setAttribute(k, v) { this.attrs[k] = v; }
      contains(x) { for (; x; x = x.parent) if (x === this) return true; return false; }
      all() { return this.kids.reduce((a, k) => a.concat(k, k.all()), []); }
      querySelectorAll(q) { const p = q.split(','); return this.all().filter(e => p.some(s => s[0] === '.' ? e.cls.has(s.slice(1)) : e.tag === s)); }
      get parentElement() { return this.parent; }
      closest() { for (let x = this; x; x = x.parent) if (x.cls.has('sec') && x.cls.has('fold')) return x; return null; }
      querySelector(q) { if (q === '.sh') return this.all().find(e => e.cls.has('sh')) || null; return this.all().find(e => e.cls.has('row') && !e.hidden) || null; }
      remove() { this.parent.kids = this.parent.kids.filter(k => k !== this); }
      getBoundingClientRect() { return { top: 0 }; }
      folded() { for (let c = this, x = this.parent; x; c = x, x = x.parent) if (x.cls.has('fold') && c.cls.has('sb')) return true; return false; } // 접힌 구획 안은 초점을 받지 않음
      focus() { if (this.folded()) return; doc.activeElement = this; doc.focusCalls = (doc.focusCalls || 0) + 1; }
    }
    doc.body = new E('body'); doc.activeElement = doc.body; doc.hasFocus = () => doc.focused; doc.createElement = t => new E(t);
    for (const id of ['boot', 'sic', 'q', 'sw', 'acc']) { const e = new E('div'); e.id = id; doc.body.appendChild(e); }
    const boot = doc.body.kids[0]; Object.defineProperty(boot, 'textContent', { get: () => JSON.stringify({ s: {}, icons: {} }) });
    doc.getElementById = id => doc.body.all().find(e => e.id === id) || null;
    const win = { addEventListener: (t, f) => { doc.on[t] = f; } };
    new Function('document', 'window', 'acquireVsCodeApi', '(' + code + ')();')(doc, win, () => ({ getState: () => null, setState() { }, postMessage: m => doc.posted.push(m) }));
    return doc;
  };
  const hook = (id, desc) => ({ id, key: 'h1', name: 'h1', text: 'h1', desc, tip: '', run: true, st: 'none', act: 'toggle' });
  const view = desc => ({ data: { type: 'view', tab: 'A', stack: [], crumbs: [], sections: [{ key: 'A', title: 'A' }, { key: 'B', title: 'B' }], nodes: [{ id: 'g', key: 'G', name: 'G', text: 'G', desc: '', tip: '', st: 'open', kids: [hook('x1', desc), hook('x2', desc)] }] } });
  const btn = (d, c, n) => d.getElementById('acc').querySelectorAll('.' + c)[n];
  for (const [n, c, k] of [['구획 머리', 'ah', 1], ['안쪽 구획', 'sh', 0], ['항목', 'rb', 0], ['이름이 같은 둘째 항목의 켜기 단추', 'ab', 1]]) {
    const d = mk(); d.on.message(view('timeout 5s')); const before = btn(d, c, k); before.focus(); d.on.message(view('꺼짐')); const after = btn(d, c, k);
    chk(`R282 menu: ${n} 초점 되돌림`, after && after !== before && d.activeElement === after);
  }
  { const d = mk(); d.on.message(view('a')); btn(d, 'ah', 0).focus(); btn(d, 'ah', 0).onclick(); chk('R282 menu: 구획 접기 뒤 머리 단추 초점', d.activeElement === btn(d, 'ah', 0)); }
  { const d = mk(); d.on.message(view('a')); const q = d.getElementById('q'); q.focus(); const c0 = d.focusCalls; d.on.message(view('b')); chk('R282 menu: 메뉴 밖 초점은 그대로', d.activeElement === q && d.focusCalls === c0); }
  { const d = mk(); d.on.message(view('a')); btn(d, 'rb', 0).focus(); d.focused = false; const c0 = d.focusCalls; d.on.message(view('b')); d.on.message(view('c')); const held = d.focusCalls === c0; d.focused = true; if (d.on.focus) d.on.focus();
    chk('R282 menu: 다른 창을 쓰는 중에는 초점을 가져오지 않고 돌아올 때 되돌림', held && d.activeElement === btn(d, 'rb', 0)); }
  // 하위 항목 진입, 뒤로. 확장이 보내는 응답(view)을 손으로 돌려줌
  const dirN = k => ({ id: k, key: k, name: k, text: k, desc: '', tip: '', run: false, st: 'closed', act: '' });
  const lv = (stack, nodes) => ({ data: { type: 'view', tab: 'A', stack, crumbs: stack, sections: [{ key: 'A', title: 'A' }], nodes } });
  const sec = kids => [{ id: 'g', key: 'G', name: 'G', text: 'G', desc: '', tip: '', st: 'open', kids }]; const top = sec([dirN('D1'), dirN('D2')]);
  const at = d => d.activeElement || {};
  const enter = d => { d.on.message(lv([], top)); const b = btn(d, 'rb', 1); b.focus(); b.onclick(); d.on.message(lv(['D2'], [dirN('E1')])); };
  const goBack = (d, stack, nodes) => { const b = d.getElementById('back'); b.focus(); b.onclick(); d.on.message(lv(stack, nodes)); };
  { const d = mk(); enter(d); chk('R282 menu: 하위 항목 진입 뒤 뒤로 단추 초점', at(d).id === 'back');
    btn(d, 'rb', 0).focus(); btn(d, 'rb', 0).onclick(); d.on.message(lv(['D2', 'E1'], [hook('x', '')])); chk('R282 menu: 2단계 진입 뒤 뒤로 단추 초점', at(d).id === 'back');
    goBack(d, ['D2'], [dirN('E1')]); chk('R282 menu: 2단계에서 뒤로 간 뒤 들어갔던 항목 초점', at(d) === btn(d, 'rb', 0));
    goBack(d, [], top); chk('R282 menu: 뒤로 간 뒤 들어갔던 둘째 항목 초점', at(d) === btn(d, 'rb', 1)); }
  { const d = mk(); enter(d); d.getElementById('back').focus(); d.on.message(lv(['D2'], [dirN('E1')])); chk('R282 menu: 뒤로 단추 초점이 다시 그린 뒤에도 남음', at(d) === d.getElementById('back')); }
  { const d = mk(); enter(d); goBack(d, [], sec([dirN('D1')])); chk('R282 menu: 들어갔던 항목이 없어지면 대분류 머리 초점', at(d) === btn(d, 'ah', 0)); }
  { const d = mk(); enter(d); d.on.message(lv([], top)); btn(d, 'sh', 0).onclick(); enter(d); d.activeElement = d.getElementById('back'); goBack(d, [], top); chk('R282 menu: 들어갔던 항목이 접힌 구획 안이면 구획 머리 초점', btn(d, 'rb', 1).folded() && at(d) === btn(d, 'sh', 0)); }
  { const d = mk(); d.on.message(lv([], top)); const b = btn(d, 'rb', 1); b.focus(); b.onclick(); const q = d.getElementById('q'); q.focus(); d.on.message(lv(['D2'], [dirN('E1')])); chk('R282 menu: 응답 전에 검색 칸으로 옮긴 초점은 그대로', at(d) === q); } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
