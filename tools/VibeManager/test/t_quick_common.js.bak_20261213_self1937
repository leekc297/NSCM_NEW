// 2026-12-07 사용자 지시 'VM SOURCE BACKUP 시 VMU 가 기동됨. VMO TASK LOG 에 보이면 됨' 시험
//   사이드바 메뉴(runQuick)의 공통 기능(quick.json area common, 예 ⬆️ Source Backup)은 VMU 창을 만들지 않고 VMO 창에서 실행
//   가짜 vscode 로 workbench.js 를 읽음. 실제 실행 대신 VMO 창의 _onQuick 호출만 셈
//   사용: node test/t_quick_common.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const wbm = require(path.join(dir, 'workbench'));
const promptPanel = require(path.join(dir, 'prompt-panel'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qcommon-')); fs.mkdirSync(path.join(root, '.vibe', 'orch'), { recursive: true });
const api = { paths: () => ({ root, vibeDir: path.join(root, '.vibe'), extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions' }), ctx: { extensionPath: dir, workspaceState: { get: (k, d) => d, update: () => Promise.resolve() } } };
const items = promptPanel.loadQuick(dir, root).groups.flatMap(g => g.items || []);
const backup = items.find(x => x.label === '⬆️ VM Source Backup');
const screenItem = items.find(x => x.needsId);

(async () => {
  try {
    chk('quickCommon 내보냄', typeof wbm.quickCommon === 'function');
    chk('quick.json 에 ⬆️ VM Source Backup 있음', !!backup);
    const vmu = wbm._mirror.panels();
    const n0 = vmu.size;
    // 1) 화면 ID 가 필요한 메뉴 = 공통 기능 아님 → false, 창 안 만듦
    const r1 = screenItem ? await wbm.quickCommon(api, screenItem) : false;
    chk(`화면 ID 메뉴(${screenItem && screenItem.label}) = VMO 로 보내지 않음`, r1 === false && vmu.size === n0, `r=${r1} VMU ${n0}→${vmu.size}`);
    // 2) Source Backup = VMO 창에서 실행, VMU 창 수 그대로
    let calls = [];
    // VMO 창을 먼저 열고 _onQuick 을 가로챔(실제 git 실행 안 함)
    const orch = wbm.open(api, { orchestra: true, background: true });
    const outs = []; orch.out = (k, t) => outs.push([k, t]);
    orch.panel = { reveal() { }, _onQuick: async m => { calls.push(m); } }; // 가짜 vscode 창은 속성 지정이 안 남아 일반 객체로 바꿈
    const r2 = await wbm.quickCommon(api, backup);
    chk('Source Backup = VMO 로 실행(true)', r2 === true, `r=${r2}`);
    chk('VMO 창 _onQuick 1번, 화면 ID 빈 값', calls.length === 1 && calls[0].item === backup && calls[0].id === '', JSON.stringify(calls.map(c => [c.item && c.item.label, c.id])));
    chk('VMU 창 새로 안 생김', vmu.size === n0, `VMU ${n0}→${vmu.size}`);
    chk('VMO Task Log 에 실행 줄', outs.some(([k, t]) => k === 'task' && t.includes('⬆️ VM Source Backup') && t.includes('VMO')), JSON.stringify(outs));
    // 3) extension.js runQuick 이 VMU 를 열기 전에 quickCommon 을 부름
    const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
    const line = ext.split(/\n/).find(l => l.includes("registerCommand('vibeManager.runQuick'")) || '';
    const a = line.indexOf('quickCommon('), b = line.indexOf("executeCommand('vibeManager.openWorkbench')");
    chk('runQuick: quickCommon 이 openWorkbench 보다 먼저', a > 0 && b > a, `quickCommon@${a} openWorkbench@${b}`);
  } catch (e) { chk('예외 없음', false, e && e.stack); }
  finally { try { fs.rmSync(root, { recursive: true, force: true }); } catch { } }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
