// id-input.js 시험: 한글 자모 → 영문 대문자 ID 변환, askId = VM 입력 팝업(vm-popup). 사용: node test/t_id_input.js <VibeManager 폴더>
// 2026-11-23 사용자: ID 신규입력은 한글 입력 상태에서도 영문 대문자로
const path = require('path'); const vm = require('vm');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const ii = require(path.join(dir, 'id-input'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

// 1. 변환 표: 한글 상태에서 친 키 → 같은 자리 영문 대문자
for (const [a, b] of [['을0082', 'DMF0082'], ['ㄴ체0104', 'SCP0104'], ['ㄴ네0020', 'SSP0020'], ['ㅇ', 'D'], ['으', 'DM'], ['dmf0082', 'DMF0082'], ['DMF0082', 'DMF0082'], ['ㄴ체0111 ㄴ네0014, 을0042', 'SCP0111 SSP0014, DMF0042'], ['', '']])
  chk(`toId ${JSON.stringify(a)} → ${b}`, ii.toId(a) === b, ii.toId(a));

// 2. askId = VM 입력 팝업(vm-popup, 2026-12-07 상단 입력창 대신). 가짜 VM 창을 붙여 웹뷰 메시지를 흉내
const pop = require(path.join(dir, 'vm-popup'));
const sent = []; let recv = null;
const panel = { active: true, visible: true, webview: { postMessage: m => { sent.push(m); return Promise.resolve(true); }, onDidReceiveMessage: f => { recv = f; return { dispose() { } }; } }, onDidDispose: () => ({ dispose() { } }), onDidChangeViewState: () => ({ dispose() { } }) };
pop.attach(panel, 'VMU#1');
const last = t => sent.filter(m => m.type === t).pop();
const tick = () => new Promise(r => setTimeout(r, 5));
(async () => {
  const pr = ii.askId({}, { prompt: '화면 ID 입력', value: '', validateInput: v => v && !/^[A-Z]{2,4}[0-9]{2,6}$/.test(v) ? '형식' : null });
  await tick(); const o = last('vmAsk:open');
  chk('askId: VM 창에 입력 팝업(vmAsk:open, input, id 모드)', !!o && o.kind === 'input' && o.idMode === true && o.where === 'VMU#1', JSON.stringify(o || {}).slice(0, 120));
  await recv({ type: 'vmAsk:check', id: o.id, value: 'DMF0' }); chk('askId: 형식 미달이면 안내 문구', (last('vmAsk:msg') || {}).msg === '형식');
  await recv({ type: 'vmAsk:done', id: o.id, value: 'DMF0' }); chk('askId: 형식 미달 Enter = 닫지 않고 안내', !last('vmAsk:close') && (last('vmAsk:msg') || {}).msg === '형식');
  await recv({ type: 'vmAsk:done', id: o.id, value: '을0082' }); chk('askId: Enter = 한글 자판 값도 영문 대문자로 반환', (await pr) === 'DMF0082' && (last('vmAsk:close') || {}).id === o.id);
  const pr2 = ii.askId({}, { value: 'scp0104' }); await tick(); const o2 = last('vmAsk:open'); chk('askId: 시작 값도 변환', o2.value === 'SCP0104', o2.value);
  await recv({ type: 'vmAsk:done', id: o2.id, cancel: 1 }); chk('askId: 취소 = undefined', (await pr2) === undefined);
  chk('id-input: 상단 입력창(createInputBox) 호출 없음, bindQuickPick 없음', !/createInputBox|createQuickPick|showInputBox\(|showQuickPick\(/.test(require('fs').readFileSync(path.join(dir, 'id-input.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').split("require('./vm-popup').show").join('')) && !ii.bindQuickPick);
  // 3. 웹뷰 코드 구문 + 같은 변환
  const js = ii.webviewSnippet(); let fn = null;
  try { const ctx = {}; vm.createContext(ctx); vm.runInContext(js + ';this.f=toId;', ctx); fn = ctx.f; } catch (e) { chk('웹뷰 코드 구문', false, e.message); }
  chk('웹뷰 toId = 확장 toId', !!fn && fn('을0082') === 'DMF0082' && fn('ㄴ체0104 ㄴ네0020') === 'SCP0104 SSP0020');
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
