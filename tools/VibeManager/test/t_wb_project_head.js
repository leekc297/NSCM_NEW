// VM 멀티 프로젝트 P2 개선안 20261202171747_SELF: Workbench, VMO 창의 상태 키, 머리 '프로젝트: <이름>', 'project' 메시지 처리
//   가짜 vscode 로 workbench.js 를 읽고, 웹뷰 스크립트는 jsdom 으로 돌림(jsdom = nscm-fe/node_modules, 없으면 웹뷰 항목만 SKIP)
//   사용: node test/t_wb_project_head.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const wbm = require(path.join(dir, 'workbench'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const P = { id: 'PX', name: '시험 프로젝트' };
const mkApi = (project, store) => ({ paths: () => ({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions', project }), ctx: { extensionPath: dir, workspaceState: { get: (k, d) => (k in store ? store[k] : d), update: (k, v) => { store[k] = v; } }, globalState: { get: k => store[k], update: (k, v) => { store[k] = v; } } }, loadSteps: () => [] });

// 1) 상태 키: NSCM = 종전 이름, 그 밖 = '<id>:<이름>'
const H = wbm._projHead;
chk('키 NSCM(project 없음) = 종전 이름', H.skey(mkApi(undefined, {}), 'vibeManager.lastId') === 'vibeManager.lastId');
chk('키 NSCM(id NSCM) = 종전 이름', H.skey(mkApi({ id: 'NSCM', name: 'NSCM' }, {}), 'vibe.wb.state') === 'vibe.wb.state');
chk('키 PX = PX:이름', H.skey(mkApi(P, {}), 'vibeManager.orch.logOn') === 'PX:vibeManager.orch.logOn', H.skey(mkApi(P, {}), 'vibeManager.orch.logOn'));
{
  const w = wbm.createRunner(mkApi(P, {}), { id: 'SCP0104' }); w.inst = 1; const k1 = w.stateKey(); w.inst = 3; const k3 = w.stateKey();
  chk('WB.stateKey PX 1번 창, 3번 창', k1 === 'PX:vibe.wb.state' && k3 === 'PX:vibe.wb.state.3', `${k1} ${k3}`);
  const w2 = wbm.createRunner(mkApi(undefined, {}), {}); w2.inst = 1; const n1 = w2.stateKey(); w2.inst = 2; const n2 = w2.stateKey();
  chk('WB.stateKey NSCM 종전 키', n1 === 'vibe.wb.state' && n2 === 'vibe.wb.state.2', `${n1} ${n2}`);
}

// 2) 머리 문구
chk('머리 NSCM 기본', /프로젝트: NSCM</.test(H.projHeadHtml({})), H.projHeadHtml({}));
chk('머리 이름 표시', /프로젝트: 시험 프로젝트</.test(H.projHeadHtml({ project: P })));
chk('머리 이름 이스케이프', /프로젝트: a&lt;b/.test(H.projHeadHtml({ project: { id: 'Q', name: 'a<b' } })));
{
  const html = wbm._html({ claudeSession: '' }, mkApi(P, {}).paths(), { model: '', permissionMode: 'bypassPermissions' });
  chk('VM 창 HTML #top 첫 줄에 머리', /<div id="top">\s*<div id="projHead"[^>]*>프로젝트: 시험 프로젝트<\/div>/.test(html));
  let oh = ''; try { oh = H.orchHtml(mkApi(P, {}), {}); } catch (e) { oh = 'ERR ' + e.message; }
  chk('VMO 창 HTML body 첫 줄에 머리와 처리 스크립트', /<body[^>]*><div id="projHead"[^>]*>프로젝트: 시험 프로젝트<\/div><script>/.test(oh), oh.slice(0, 80));
}

// 2-1) 2026-12-18 사용자 '버튼 추가': 사이드바 제목줄 단추, 머리 클릭 → onMsg 'selectProject' → 명령 vibeManager.selectProject
{
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const vt = ((pkg.contributes || {}).menus || {})['view/title'] || [];
  const it = vt.find(x => x.command === 'vibeManager.selectProject');
  chk('사이드바 제목줄 단추 = vibeManager.selectProject(navigation 그룹, VM 메뉴 뷰)', !!it && /^navigation@/.test(it.group || '') && /vibeManager\\\.menu/.test(it.when || ''), JSON.stringify(it));
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('onMsg selectProject → 명령 vibeManager.selectProject', /case 'selectProject': \{ vscode\.commands\.executeCommand\('vibeManager\.selectProject'\)/.test(src));
  chk('머리 = 누를 수 있음(role button, tabindex, 안내 문구)', /<div id="projHead"[^>]*role="button"[^>]*tabindex="0"[^>]*title="눌러서 VM 프로젝트 선택"/.test(H.projHeadHtml({})));
}

// 3) busyChains
{
  const before = wbm.busyChains(); wbm._liveChains.set('__t', {}); const mid = wbm.busyChains(); wbm._liveChains.delete('__t');
  chk('busyChains = liveChains 크기', mid === before + 1 && wbm.busyChains() === before, `${before} → ${mid} → ${wbm.busyChains()}`);
}

// 4) projectChanged: 창마다 새 키로 상태 다시 읽고 'project' 메시지 보냄, 패널 제목 규칙 그대로
{
  const store = { 'PX:vibe.wb.state': { id: 'scp0104' }, 'vibe.wb.state': { id: 'DMF0082' } };
  const api = mkApi(P, store); const sent = [];
  const fake = { inst: 1, api, panel: { title: 'VM-DMF0082' }, titleId: 'DMF0082', post: m => sent.push(m) };
  fake.getState = function () { return Object.assign({}, store[H.skey(this.api, 'vibe.wb.state')] || {}); };
  const ps = wbm._mirror.panels(); ps.add(fake);
  let n = -1; try { n = wbm.projectChanged(api); } finally { ps.delete(fake); }
  const m = sent.find(x => x.type === 'project');
  chk('project 메시지(id, name, 새 키 상태의 화면 ID)', !!m && m.id === 'PX' && m.name === '시험 프로젝트' && m.screenId === 'scp0104', JSON.stringify(m));
  chk('패널 제목 = VMU-<ID> 규칙 그대로(새 상태 화면 ID)', fake.panel.title === 'VMU-SCP0104' && fake.titleId === 'SCP0104', fake.panel.title);
  chk('알린 창 수 1', n === 1, String(n));
}

// 5) 웹뷰: 'project' 메시지 → 머리 갱신, 열린 탭 닫기, 화면 ID 갱신 / VMO 처리 스크립트
const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
if (!fs.existsSync(jd)) { console.log('SKIP jsdom 없음(nscm-fe/node_modules/jsdom) 웹뷰 항목'); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); }
const { JSDOM } = require(jd);
const posted = [];
const html = wbm._html({ claudeSession: '' }, mkApi(undefined, {}).paths(), { model: '', permissionMode: 'bypassPermissions' });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { w.acquireVsCodeApi = () => ({ postMessage(m) { posted.push(m); }, getState() { return {}; }, setState() { } }); w.ResizeObserver = class { observe() { } }; } });
const w = dom.window; const send = m => w.dispatchEvent(new w.MessageEvent('message', { data: m }));
const odom = new JSDOM(`<html><body>${H.projHeadHtml({})}${H.PROJ_HEAD_JS}<script>const vscode={postMessage:function(m){(window.__sent=window.__sent||[]).push(m);}};</script></body></html>`, { runScripts: 'dangerously' });
setTimeout(() => {
  try {
    const d = w.document;
    chk('VM 웹뷰 처음 머리 = 프로젝트: NSCM', (d.getElementById('projHead') || {}).textContent === '프로젝트: NSCM');
    send({ type: 'tab', key: 'flow', kind: 'flow', title: '📊 FLOW', sub: '', editable: false, canEditor: false, canOS: false });
    const before = d.querySelectorAll('#dtabs > *, #dtabsR > *').length;
    posted.length = 0;
    send({ type: 'project', id: 'PX', name: '시험 프로젝트', screenId: 'scp0104' });
    const after = d.querySelectorAll('#dtabs > *, #dtabsR > *').length;
    chk('VM 웹뷰 머리 갱신', d.getElementById('projHead').textContent === '프로젝트: 시험 프로젝트');
    chk('VM 웹뷰 열린 탭 닫음', before >= 1 && after === 0, `${before} → ${after}`);
    // 2026-12-07 사용자 'FLOW 진척의 경우 LOG 오른쪽에 표기': FLOW 단추(#flowGo) = Log 오른쪽, 누르면 FLOW 탭이 그 자리(#dtabsR)에 열리고 단추 숨김, 닫으면 단추 다시 보임
    { const go = d.getElementById('flowGo'), lg = d.querySelector('.rtabs .rtb[data-t="logs"]');
      chk('FLOW 단추 = Log 바로 오른쪽, 탭 닫힌 뒤 보임', !!go && !!lg && lg.nextElementSibling && lg.nextElementSibling.id === 'dtabsR' && d.getElementById('dtabsR').nextElementSibling === go && !go.hidden);
      go.click(); const fb = d.querySelector('#dtabsR > .rtb[data-t="t:flow"]');
      chk('FLOW 단추 누름 = FLOW 탭 열림(Log 오른쪽 자리), 단추 숨김, #flow 탭 안', !!fb && go.hidden && !d.querySelector('#dtabs > .rtb[data-t="t:flow"]') && d.getElementById('flow').closest('.dtab') !== null);
      fb.querySelector('.tx').click(); chk('FLOW 탭 닫음 = 단추 다시 보임, #flow 제자리', !go.hidden && d.getElementById('flow').parentElement.id === 'top'); }
    chk('VM 웹뷰 FLOW 영역 제자리(#top)', !!d.getElementById('flow') && d.getElementById('flow').parentElement.id === 'top');
    chk('VM 웹뷰 화면 ID 갱신', d.getElementById('idTxt').textContent === 'SCP0104', d.getElementById('idTxt').textContent);
    chk('VM 웹뷰 상태 저장 메시지 안 보냄(새 키 값 덮어쓰지 않음)', !posted.some(x => x.type === 'state') && posted.some(x => x.type === 'status'), posted.map(x => x.type).join(','));
    const ow = odom.window; ow.dispatchEvent(new ow.MessageEvent('message', { data: { type: 'project', id: 'PX', name: '시험 프로젝트' } }));
    chk('VMO 웹뷰 머리 갱신', ow.document.getElementById('projHead').textContent === '프로젝트: 시험 프로젝트');
    ow.dispatchEvent(new ow.MessageEvent('message', { data: { type: 'logOn', on: {} } }));
    chk('VMO 웹뷰 다른 메시지 무시', ow.document.getElementById('projHead').textContent === '프로젝트: 시험 프로젝트');
    // 2026-12-18 머리 클릭, Enter → selectProject 메시지(VM 창, VMO 창)
    posted.length = 0; d.getElementById('projHead').click();
    d.getElementById('projHead').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    chk('VM 웹뷰 머리 클릭, Enter = selectProject 2건', posted.filter(x => x.type === 'selectProject').length === 2, posted.map(x => x.type).join(','));
    ow.document.getElementById('projHead').click();
    chk('VMO 웹뷰 머리 클릭 = selectProject 1건', (ow.__sent || []).filter(x => x.type === 'selectProject').length === 1, JSON.stringify(ow.__sent || []));
  } catch (e) { chk('실행', false, e.stack); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}, 300);
