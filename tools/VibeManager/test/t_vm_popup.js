// vm-popup.js 시험. 사용: node test/t_vm_popup.js <VibeManager 폴더>
// 2026-12-07 사용자 지시 'VM 의 모든 명령이나 실행 시 VSCODE 상단 명령어 입력창을 통해서 입력받는 것을 자체의 팝업으로 대체. VSCODE 상단 명령어 입력창은 VM 에서는 사용하지 않음'
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const pop = require(path.join(dir, 'vm-popup'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

// 1. VM 소스(설치 대상 .js, 시험·백업 제외)에 상단 입력창 호출이 없음
const TOP = /\bwindow\s*\.\s*(showQuickPick|showInputBox|createQuickPick|createInputBox)\s*\(/;
const files = fs.readdirSync(dir).filter(f => /\.js$/.test(f));
// 예외 = vm-popup.js 의 vscodePick, vscodeInput(VM 설정 inputMode 'vscode' 일 때만 부름, 2026-12-07 사용자 '설정에서 2개 중 하나')
const cut = (f, s) => f !== 'vm-popup.js' ? s : s.replace(/function vscodePick\([\s\S]*?\n\}\nfunction vscodeInput\([\s\S]*?\n\}\n/, '');
const bad = files.filter(f => TOP.test(cut(f, strip(fs.readFileSync(path.join(dir, f), 'utf8')))));
const pops = strip(fs.readFileSync(path.join(dir, 'vm-popup.js'), 'utf8'));
chk('상단 입력창은 vm-popup 의 vscodePick, vscodeInput 안에서만, inputMode vscode 일 때만', /function useVscode\(\) \{ try \{ return require\('\.\/vm-settings'\)\.get\('inputMode'\) === 'vscode'/.test(pops) && /if \(useVscode\(\)\) return vscodePick\(list, o\);/.test(pops) && /if \(useVscode\(\)\) return vscodeInput\(o\);/.test(pops) && cut('vm-popup.js', pops) !== pops);
chk(`상단 입력창(showQuickPick, showInputBox, createQuickPick, createInputBox) 호출 0곳 (${files.length}개 파일)`, bad.length === 0, bad.join(', '));
const use = files.reduce((n, f) => n + (fs.readFileSync(path.join(dir, f), 'utf8').match(/require\('\.\/vm-popup'\)\.show(QuickPick|InputBox)\(/g) || []).length, 0);
// prompt-panel 의 입력을 runQuick 으로 넘기면 workbench 쪽 호출로 셈
chk('VM 입력 팝업으로 바꾼 곳 25곳(extension 10, workbench 14, id-input askId 1. prompt-panel git-merge 브랜치 입력은 2026-12-17 workbench 로 옮김)', use >= 25, String(use));

// 2. 팝업을 띄울 VM 창: VMU, VMA, VMO(workbench), VMW(jobs) 에 CSS·JS 넣고 등록
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'), jobs = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
chk('VMU, VMA, VMO 창 = vm-popup inject + attach', /require\('\.\/decide-popup'\)\.inject\(require\('\.\/vm-popup'\)\.inject\(orch/.test(wb) && /require\('\.\/vm-popup'\)\.detach\(panel\)/.test(wb) && /require\('\.\/vm-popup'\)\.attach\(panel, orch \? 'VMO' : free \? 'VMA' : `VMU#\$\{wb\.inst\}`\)/.test(wb));
chk('VMW 창 = vm-popup inject + attach + 닫을 때 detach', /require\('\.\/vm-popup'\)\.inject\(html\(p0\)\)\); require\('\.\/vm-popup'\)\.attach\(panel, 'VMW'\)/.test(jobs) && /require\('\.\/vm-popup'\)\.detach\(panel\)/.test(jobs));
chk('화면 ID 확정(confirmScreenIdOrPick) = 팝업 + 입력값 바로 지정(typed)', /typed: \{ re: ID_RE, id: true, label: '✅ \{v\} 로 지정'/.test(wb) && !/createQuickPick/.test(strip(wb)));
const html = pop.inject('<html><head></head><body><script nonce="abc">const vscode=acquireVsCodeApi();</script></body></html>');
chk('inject: </body> 앞 1번, nonce 같이', (html.match(/id="vmAskCss"/g) || []).length === 1 && /<script id="vmAskJs" nonce="abc">/.test(html) && pop.inject(html) === html);
try { new Function(pop.clientJs()); chk('웹뷰 코드 구문', true); } catch (e) { chk('웹뷰 코드 구문', false, e.message); }

// 3. 확장 쪽 동작(가짜 VM 창)
const mk = (active) => { const p = { sent: [], recv: null, active, visible: true, disp: [], webview: { postMessage(m) { p.sent.push(m); return Promise.resolve(true); }, onDidReceiveMessage(f) { p.recv = f; return { dispose() { } }; } }, onDidDispose(f) { p.disp.push(f); }, dispose() { pop.detach(p); }, onDidChangeViewState() { }, reveal() { p.revealed = true; } }; return p; };
const A = mk(false), B = mk(true); pop.attach(A, 'VMW'); pop.attach(B, 'VMU#2');
const last = (p, t) => p.sent.filter(m => m.type === t).pop();
const tick = () => new Promise(r => setTimeout(r, 5));
(async () => {
  const items = [{ label: '$(checklist) 게이트 판정', description: 'a' }, { label: '구분', kind: -1 }, { label: '최종', description: 'b', x: 1 }];
  const pr = pop.showQuickPick(items, { title: 'T', placeHolder: 'P' }); await tick();
  const o = last(B, 'vmAsk:open');
  chk('앞에 있는 VM 창(active)에 띄움, 다른 창에는 안 보냄', !!o && !last(A, 'vmAsk:open') && o.where === 'VMU#2');
  chk('항목 = label, description, 구분선(kind -1 → sep)', o.items.length === 3 && o.items[1].sep === 1 && o.items[0].description === 'a');
  await B.recv({ type: 'vmAsk:done', id: o.id, index: 2 }); const r = await pr;
  chk('고른 항목 = 넘긴 객체 그대로(추가 속성 유지)', r === items[2] && r.x === 1);
  chk('고르면 팝업 닫음(vmAsk:close)', (last(B, 'vmAsk:close') || {}).id === o.id);
  const ps = pop.showQuickPick(['가', '나', '다']); await tick(); const os = last(B, 'vmAsk:open'); await B.recv({ type: 'vmAsk:done', id: os.id, index: 1 });
  chk('글자 항목 = 글자로 반환', (await ps) === '나');
  const pm = pop.showQuickPick([{ label: 'a' }, { label: 'b', picked: true }, { label: 'c' }], { canPickMany: true }); await tick(); const om = last(B, 'vmAsk:open');
  chk('여러 개 고르기 = many, picked 전달', om.many === true && om.items[1].picked === true);
  await B.recv({ type: 'vmAsk:done', id: om.id, many: [0, 2] }); const rm = await pm; chk('여러 개 = 배열 반환', Array.isArray(rm) && rm.length === 2 && rm[0].label === 'a' && rm[1].label === 'c');
  const pt = pop.showQuickPick([{ label: 'keep' }], { typed: { re: /^[A-Z]{2,4}[0-9]{2,6}$/, id: true, label: '✅ {v} 로 지정', make: v => ({ _action: 'typed', _id: v }) } }); await tick(); const ot = last(B, 'vmAsk:open');
  chk('입력값 바로 지정 = 정규식 원문, id 모드 전달', ot.typed && ot.typed.re === '^[A-Z]{2,4}[0-9]{2,6}$' && ot.idMode === true);
  await B.recv({ type: 'vmAsk:done', id: ot.id, typed: 'SCP0084' }); const rt = await pt; chk('바로 지정 = make 결과', rt && rt._action === 'typed' && rt._id === 'SCP0084');
  const pf = pop.showQuickPick(['x'], { free: true }); await tick(); const of = last(B, 'vmAsk:open'); await B.recv({ type: 'vmAsk:done', id: of.id, free: 'main2' });
  chk('목록에 없는 값 직접 입력(free)', of.free === true && (await pf) === 'main2');
  const pc = pop.showQuickPick(['x']); await tick(); const oc = last(B, 'vmAsk:open'); await B.recv({ type: 'vmAsk:done', id: oc.id, cancel: 1 });
  chk('취소 = undefined', (await pc) === undefined);
  const pi = pop.showInputBox({ prompt: '브랜치', value: 'main', validateInput: v => v.includes(' ') ? '공백 안 됨' : null }); await tick(); const oi = last(B, 'vmAsk:open');
  chk('입력 = kind input, 시작 값', oi.kind === 'input' && oi.value === 'main' && oi.prompt === '브랜치');
  await B.recv({ type: 'vmAsk:done', id: oi.id, value: 'a b' }); chk('검사 오류 = 닫지 않고 오류 글', (last(B, 'vmAsk:msg') || {}).msg === '공백 안 됨' && (last(B, 'vmAsk:close') || {}).id !== oi.id);
  await B.recv({ type: 'vmAsk:done', id: oi.id, value: 'feat/x' }); chk('검사 통과 = 값 반환', (await pi) === 'feat/x');
  const pp = pop.showInputBox({ password: true }); await tick(); const op = last(B, 'vmAsk:open'); chk('password 옵션 전달', op.password === true);
  B.dispose(); chk('창이 닫히면 기다리던 입력 = undefined', (await pp) === undefined);
  B.active = false; const pa = pop.showQuickPick(['z']); await tick(); chk('앞 창이 없으면 보이는 VM 창(마지막 등록)으로', !!last(A, 'vmAsk:open') && A.revealed === true);
  await A.recv({ type: 'vmAsk:done', id: last(A, 'vmAsk:open').id, index: 0 }); chk('그 창에서 고른 값', (await pa) === 'z');
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
