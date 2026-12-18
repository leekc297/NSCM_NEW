// 2026-12-04 사용자 지시 'VMU 와 VMA 는 쌍둥이. VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업이라는 차이만 두고 인터페이스, UI/UX 는 공통' 시험
//   ① 완료 표시(✔) VMU 도 · ② 작업 중 추가 프롬프트 합침 VMU 도 · ③ 다시 로드 복원 VMU 도(화면 ID 저장, 복원) · ④ Console 지우기 = 복원 기록도 비움
//   사용: node test/t_wb_vmu_twin.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const vs = new Proxy({}, { get: (_, k) => {
  if (k === 'window') return { state: { focused: true }, onDidChangeWindowState: () => ({ dispose() { } }), showInformationMessage: () => Promise.resolve() };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
chk('① 완료 표시 = 창 종류 조건 없음, VMU 이름 앞에도 붙음', src.includes('function doneMark(wb) { try { if (!wb || !wb.panel || !panels.has(wb)) return false;') && src.includes("const t = (w.doneMark ? DONE_MARK : '') + (!k ? `VMU#${w.num}`"));
chk('② 응답 중 입력 = 창 종류와 상관없이 합침 지시와 함께 넣음', src.includes('else if (wb.claudeProc && wb.claudeInject && wb.claudeInject(ptxt, { pre: FREE_MERGE_PRE }))') && !src.includes('else if (wb.free && wb.claudeProc && wb.claudeInject'));
chk('③ 창 키, 복원 연결 = VMO 창만 뺌', src.includes("if (!orch) { const vr = require('./vma-restore'); wb.vmaKey =") && src.includes('if (!orch) vmaAttach(wb, panel);') && src.includes('if(VMA_KEY){try{vscode.setState('));
chk('③ VMU 화면 ID = 복원 기록(meta.id)에 저장, 화면 ID 바꾸면 다시 저장, 되살린 창이 이어받음', src.includes("if (!free && mt.id) wb._restoreId = String(mt.id);") && src.includes('if (this.vmaKey) vmaSaveMeta(this, { id: this.free ? \'\' : String((s || {}).id || \'\') });') && src.includes('wb.setState(Object.assign(wb.getState(), { id: wb._restoreId }));'));
chk('③ VS Code 다시 로드 = VMU 창 되살림(직렬화 복원 + 활성화 이벤트)', ext.includes("registerWebviewPanelSerializer('vibeManager.workbench', { deserializeWebviewPanel: async (panel, state) => { try { workbench.restoreVmu(wbApi(), panel, state || {});") && (pkg.activationEvents || []).includes('onWebviewPanel:vibeManager.workbench') && /module\.exports\.restoreVmu = \(api, panel, state\) => open\(api, \{ fresh: true, panel, vmaKey: state && state\.vmaKey \}\);/.test(src));
chk('③ 시작 때 VMU 자동 열기 = 되살린 창 뒤(1500ms), 열린 창이 있으면 그 창을 앞으로', ext.includes("setTimeout(() => { vscode.commands.executeCommand('vibeManager.openWorkbench'); }, 1500);"));
chk('④ Console 지우기 = 창 키 있으면 복원 기록도 비움(VMU 도)', src.includes("$('clear').onclick=()=>{if(VMA_KEY)vscode.postMessage({type:'vma:clear'});"));
// 실제 저장: VMU 창 meta 에 화면 ID
const wbm = require(path.join(dir, 'workbench')); const vr = require(path.join(dir, 'vma-restore'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmutwin-')); const P = { root, vibeDir: path.join(root, '.vibe') };
const k = vr.newKey(); const fake = { vmaKey: k, free: false, claudeSession: 'S1', api: { paths: () => P }, getState: () => ({ id: 'SSP0046' }) };
wbm._vma.vmaSaveMeta(fake);
const m = vr.loadMeta(P, k) || {};
chk('③ VMU meta 저장 = 화면 ID, 세션', m.id === 'SSP0046' && m.session === 'S1', JSON.stringify(m));
const k2 = vr.newKey(); wbm._vma.vmaSaveMeta({ vmaKey: k2, free: true, claudeSession: 'S2', freeTitle: '작업', api: { paths: () => P }, getState: () => ({ id: 'X' }) });
chk('③ VMA meta = 화면 ID 빈 값(종전 그대로)', (vr.loadMeta(P, k2) || {}).id === '' && vr.loadMeta(P, k2).title === '작업');
const k3 = vr.newKey(); wbm._vma.vmaSaveMeta({ vmaKey: k3, free: false, api: { paths: () => P } });
chk('③ getState 없는 창 = 오류 없이 저장', !!vr.loadMeta(P, k3));
chk('③ 창 정보 저장 = 임시 파일에 쓰고 바꿈, 임시 파일 남지 않음(개선안 20261204122137_INC)', !fs.readdirSync(vr.dirOf(P)).some(f => /\.t$/.test(f)) && /writeFileAtomic \|\| fr\.writeFileSyncRetry\)\(metaOf\(p, k\)/.test(fs.readFileSync(path.join(dir, 'vma-restore.js'), 'utf8')));
{ // 개선안 20261214005031_SELF: 새 VMU 창 = vmu.open 1줄, 2초 안 파일 열기 출처 = from, 되살린 창, VMA, VMO = 기록 없음
  const ve = wbm._vmuOpenEvent; const t0 = 1000000; const lf = { from: 'menu.file', file: 'a.md', ms: t0 - 1500 };
  const evs = [ve({}, 'vmu', t0, null), ve({ panel: {} }, 'vmu', t0, lf), ve({ free: true }, 'vma', t0, lf), ve({}, 'vmo', t0, lf)].filter(Boolean);
  chk('⑤ vmu.open = 새 VMU 창 1개만 1줄(되살린 창, VMA, VMO 0줄)', evs.length === 1 && evs[0].from === '', JSON.stringify(evs));
  chk('⑤ openPath 뒤 2초 안 VMU 창 = from menu.file', (ve({}, 'vmu', t0, lf) || {}).from === 'menu.file');
  chk('⑤ 2초 지난 파일 열기 = from 빈 값', (ve({}, 'vmu', t0 + 1000, lf) || {}).from === '');
  chk('⑤ opts.from 우선', (ve({ from: 'x' }, 'vmu', t0, lf) || {}).from === 'x');
  chk('⑤ 열기 3곳이 출처를 남기고 open() 이 기록', ext.includes("global.__vmLastFileOpen = { from: 'menu.file'") && fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8').split("from: 'settings.file'").length === 3 && src.includes("orchEv.emit('vmu.open'"));
}
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 정리 실패 무시 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
