// Workbench 단계 보드: 보완(REPAIR)이 시작되면 그 단계 카드를 펼침(개선안 20261130233510_VISION_3)
//   생성한 HTML 의 flowStep 을 모의 요소로 실행해 봄. 사용: node test/t_flow_repair_open.js [VibeManager 폴더]
const Module = require('module'); const path = require('path');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
try {
  const html = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const jl = html.split(/\r?\n/); const i = jl.findIndex(x => x.startsWith('function flowStep(m){')); const k = jl.findIndex((x, j) => j > i && x.startsWith('}'));
  const src = i < 0 ? '' : jl.slice(i, k + 1).join('\n'); const pick = s => jl.find(x => x.startsWith(s)) || '';
  chk('flowStep 을 HTML 에서 찾음', !!src && k > i);
  const make = () => {
    const node = () => ({ kids: {}, textContent: '', querySelector(q) { return this.kids[q] || (this.kids[q] = node()); } });
    const s = { no: 1, name: 'S8.e2e', kind: 'task', status: 'WAIT', el: { open: false, className: '' }, sum: node(), body: node() };
    const s2 = { no: 2, name: 'S8.next', kind: 'task', status: 'WAIT', el: { open: false, className: '' }, sum: node(), body: node() };
    const step = new Function('FLOW', "const UI_BD={fs:{}};const fmtSec=x=>x+'s';const subEnd=()=>{};const e2eSum=()=>'';const e2eRender=()=>{};const flowHead=()=>{};const kitClDocStep=()=>false;" + pick('const FST=') + pick('const FSI=') + pick('function flowStepEl(') + '\n' + src + '\nreturn flowStep;')({ id: 'f', steps: [s, s2], cur: 0, active: null });
    return { s, s2, send: (status, x) => step(Object.assign({ id: 'f', no: 1, status }, x)) };
  };
  { const t = make(); t.send('RUN'); chk('RUN 수신 = 변화 없음', t.s.el.open === false); t.send('OK', { sec: 3 }); chk('OK 수신 = 변화 없음', t.s.el.open === false); }
  { const t = make(); t.send('RUN'); t.send('REPAIR', { round: 1, rounds: 2 });
    chk('REPAIR 수신 = open true', t.s.el.open === true); chk('다른 단계 카드는 변화 없음', t.s2.el.open === false);
    t.send('RUN'); chk('펼친 카드에 RUN = 펼친 상태', t.s.el.open === true); t.send('OK', { sec: 3 }); chk('펼친 카드에 OK = 펼친 상태', t.s.el.open === true); }
  { const t = make(); t.send('REPAIR', { round: 1, rounds: 2 }); t.s.el.open = false;
    t.send('REPAIR', { round: 1, rounds: 2 }); chk('같은 회차에서 접은 뒤 다시 수신 = 접힌 상태', t.s.el.open === false);
    t.send('RUN'); chk('접은 카드에 RUN = 접힌 상태', t.s.el.open === false);
    t.send('REPAIR', { round: 2, rounds: 2 }); chk('다음 회차 = 다시 펼침', t.s.el.open === true); }
  { const t = make(); t.send('REPAIR', { round: 1, rounds: 2 }); t.s.el.open = false; t.send('REPAIR', { round: 2, rounds: 2 }); chk('RUN 없이 회차만 바뀌어도 펼침', t.s.el.open === true); }
  { // 수선 1/2 뒤 같은 단계에서 게이트 항목 보완 1/2(번호가 같은 다른 회차)
    const t = make(); t.send('REPAIR', { round: 1, rounds: 2 }); t.s.el.open = false; t.send('RUN'); t.send('REPAIR', { round: 1, rounds: 2 }); chk('RUN 뒤 새로 시작한 보완 = 펼침', t.s.el.open === true); }
} catch (e) { chk('flowStep 실행', false, e.stack); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
