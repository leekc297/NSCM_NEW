// vm-settings.js, vm-settings-panel.js 시험. 사용: node test/t_vm_settings.js <VibeManager 폴더>
// 2026-12-07 사용자 지시 'VM 의 현재 설정은 그대로 유지하고, 설정에서 2개 중 하나를 설정. 설정도 VSCODE 설정 사용하지 않고 VM 사용자설정으로,
//   VS CODE 설정분도 VM 에서 설정 화면 별도로 관리하면서 필요 시 변경'
// 실제 ~/.vibe-manager, %APPDATA%\Code 에 쓰지 않음(임시 폴더)
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmset-'));
process.env.VM_USER_SETTINGS = path.join(tmp, 'vm', 'user-settings.json');
process.env.APPDATA = path.join(tmp, 'appdata');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

// 가짜 vscode: VS Code 에 저장된 vibeManager.* 값(사용자 language ko, 작업 영역 autoOpenWorkbench false) + 설정 update 기록 + 상단 입력창 호출 수
const updates = []; const calls = { qp: 0, ib: 0 };
const VSV = { language: { globalValue: 'ko' }, autoOpenWorkbench: { globalValue: true, workspaceValue: false }, claudeModel: {} };
const fakeVs = {
  env: { appName: 'Visual Studio Code', appRoot: 'C:/fake/vscode' }, ViewColumn: { Active: -1 }, ConfigurationTarget: { Global: 1 },
  workspace: { getConfiguration: sec => ({ inspect: k => VSV[k] || {}, get: () => undefined, update: async (k, v, t) => { updates.push([sec || '', k, v, t]); } }) },
  window: { showQuickPick: async (items) => { calls.qp++; return items[1]; }, showInputBox: async () => { calls.ib++; return 'typed'; }, createWebviewPanel: () => { throw new Error('no'); } },
  commands: { executeCommand: async () => { } }
};
const load0 = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? fakeVs : load0.call(this, r, ...a); };
const vs = require(path.join(dir, 'vm-settings'));
vs._reset(process.env.VM_USER_SETTINGS);

(async () => {
  // 1. 설정 목록
  const sc = vs.schema(); const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const vsKeys = Object.keys(pj.contributes.configuration.properties).filter(k => k.startsWith('vibeManager.')).map(k => k.slice(12));
  // 2026-12-07 VM 만 쓰는 키 = inputMode + aiProvider, copilotModel(AI 접속 선택)
  chk(`설정 목록 = package.json vibeManager.* ${vsKeys.length}개 + inputMode, aiProvider, copilotModel, orbitAlien, orbitGalaxy(12-07)`, vsKeys.every(k => sc[k]) && Object.keys(sc).length === vsKeys.length + 5 && sc.inputMode.default === 'vm' && sc.inputMode.enum.join() === 'vm,vscode' && sc.aiProvider.default === 'claude' && sc.aiProvider.enum.join() === 'claude,copilot' && sc.copilotModel.default === '', String(Object.keys(sc).length));
  chk('파일 없으면 기본값(inputMode vm, language en)', vs.get('inputMode') === 'vm' && vs.get('language') === 'en' && !vs.exists());

  // 2. 처음 한 번 VS Code 값 옮김(현재 설정 유지)
  chk('migrate: 실제 VS Code 가 아니면(env.appRoot 없음) 안 옮기고 파일도 안 만듦', vs.migrate({ env: {}, workspace: fakeVs.workspace }).length === 0 && !vs.exists());
  const moved = vs.migrate(fakeVs);
  chk('migrate: VS Code 에 저장된 값만 옮김(language 사용자, autoOpenWorkbench 작업 영역 우선)', moved.sort().join() === 'autoOpenWorkbench,language' && vs.get('language') === 'ko' && vs.get('autoOpenWorkbench') === false, moved.join());
  chk('migrate: 파일 생성 + migratedAt', vs.exists() && !!vs.load().migratedAt);
  VSV.language = { globalValue: 'en' }; chk('migrate: 두 번째부터는 안 옮김(그 뒤 VS Code 값 무시)', vs.migrate(fakeVs).length === 0 && vs.get('language') === 'ko');

  // 3. 바꾸기, 검사, 알림
  const seen = []; const sub = vs.onChange((keys, ev) => seen.push([keys.join(), ev.affectsConfiguration('vibeManager'), ev.affectsConfiguration('vibeManager.orch'), ev.affectsConfiguration('vibeManager.language')]));
  chk('set 검사: 형식 틀리면 오류 글', vs.set('inputMode', 'x') !== '' && vs.set('claudeStartupDelayMs', '9') === '숫자' && vs.set('orch.autoOpen', 'y') !== '' && vs.set('modelList', 'a') !== '' && vs.set('없는키', 1) !== '');
  chk('set: inputMode vscode 저장', vs.set('inputMode', 'vscode') === '' && vs.get('inputMode') === 'vscode');
  vs.set('orch.visionEveryDays', 3);
  chk('바뀜 알림 = affectsConfiguration 같은 꼴', seen.length === 2 && seen[0][0] === 'inputMode' && seen[1][1] === true && seen[1][2] === true && seen[1][3] === false, JSON.stringify(seen));
  vs.set('orch.visionEveryDays', undefined); chk('기본값으로 = 사용자 설정에서 뺌', vs.get('orch.visionEveryDays') === 1 && !('orch.visionEveryDays' in vs.load().vm));
  sub.dispose();
  const disk = JSON.parse(fs.readFileSync(process.env.VM_USER_SETTINGS, 'utf8'));
  chk('파일 = { vm, vscode } (UTF-8 JSON)', disk.vm.inputMode === 'vscode' && disk.vm.language === 'ko' && typeof disk.vscode === 'object');
  chk('cfg() = { get } (vibe-ctx, extension 이 쓰는 꼴)', typeof vs.cfg().get === 'function' && vs.cfg().get('language') === 'ko' && vs.cfg().get('toolsDir') === 'tools/AsisFacts');

  // 4. 입력 방식 vscode = VS Code 상단 입력창(종전 방식)
  const pop = require(path.join(dir, 'vm-popup'));
  const r1 = await pop.showQuickPick(['a', 'b']); const r2 = await pop.showInputBox({ prompt: 'x' });
  chk('inputMode vscode: showQuickPick, showInputBox = VS Code 상단 입력창', r1 === 'b' && r2 === 'typed' && calls.qp === 1 && calls.ib === 1);
  vs.set('inputMode', 'vm');
  const fakeP = { sent: [], active: true, visible: true, webview: { postMessage(m) { fakeP.sent.push(m); return Promise.resolve(true); }, onDidReceiveMessage(f) { fakeP.recv = f; } } };
  pop.attach(fakeP, 'VMU#9'); const pr = pop.showQuickPick(['a', 'b']); await new Promise(r => setTimeout(r, 5));
  const o = fakeP.sent.find(m => m.type === 'vmAsk:open'); chk('inputMode vm: VM 입력 팝업', !!o && calls.qp === 1); await fakeP.recv({ type: 'vmAsk:done', id: o.id, index: 0 }); await pr;

  // 5. VS Code 설정 관리분
  const uf = vs.vscodeUserFile(fakeVs); fs.mkdirSync(path.dirname(uf), { recursive: true });
  fs.writeFileSync(uf, '{\n  // 주석\n  "editor.fontSize": 14,\n  "files.encoding": "utf8", /* 블록 */\n  "x.url": "http://a//b",\n  "github.token": "abc",\n  "vibeManager.language": "ko",\n  "[python]": { "files.encoding": "utf8", },\n}\n', 'utf8');
  chk('VS Code 사용자 설정 파일 = %APPDATA%\\Code\\User\\settings.json', uf === path.join(process.env.APPDATA, 'Code', 'User', 'settings.json'));
  const cur = vs.vscodeUser(fakeVs);
  chk('JSONC 읽기(주석, 끝 쉼표, 글자 안 //) + vibeManager.* 제외', cur['editor.fontSize'] === 14 && cur['x.url'] === 'http://a//b' && cur['[python]']['files.encoding'] === 'utf8' && !('vibeManager.language' in cur));
  const n = vs.vscodeSnapshot(fakeVs); const kept = vs.load().vscode;
  chk('가져오기 = 비밀 키(token 등) 빼고 보관', n === 4 && !('github.token' in kept) && kept['editor.fontSize'] === 14, String(n));
  chk('보관 값 고치기, 비밀·vibeManager 키 거절', vs.vscodeKeep('editor.fontSize', 15) === '' && vs.load().vscode['editor.fontSize'] === 15 && vs.vscodeKeep('github.token', 'x') !== '' && vs.vscodeKeep('vibeManager.language', 'en') !== '');
  const ap = await vs.vscodeApply(fakeVs, ['editor.fontSize', '[python]']);
  chk('적용 = VS Code 사용자 설정(Global)에 update', ap.ok.length === 2 && updates.some(u => u[1] === 'editor.fontSize' && u[2] === 15 && u[3] === 1) && updates.some(u => u[1] === '[python]'), JSON.stringify(updates));
  chk('VS Code 원본 파일은 VM 이 직접 고치지 않음(update API 로만)', /"editor.fontSize": 14/.test(fs.readFileSync(uf, 'utf8')));

  // 6. 설정 화면
  const P = require(path.join(dir, 'vm-settings-panel'));
  const st = P.state();
  chk('화면 상태: VM 설정 전부, 입력 방식 맨 위, VS Code 키 목록(비밀 표시만)', st.vm.length === Object.keys(sc).length && st.vm[0].key === 'inputMode' && st.code.some(r => r.key === 'github.token' && r.secret) && st.code.some(r => r.key === 'editor.fontSize' && r.kept === 15 && r.cur === 14));
  const h = P.html(); const js = h.slice(h.indexOf('<script>') + 8, h.lastIndexOf('</script>'));
  try { new Function('acquireVsCodeApi', js); chk('화면 스크립트 구문', true); } catch (e) { chk('화면 스크립트 구문', false, e.message); }
  // 2026-12-07 사용자 '보이는 형식이나 선택 방식은 동일하게': 입력 방식 등 고를 값 항목 = 환경설정 탭과 같은 현재 값 배지 + 단추(라디오, 목록 상자, 체크 상자 없음)
  chk('화면 = 탭(VM 설정, VS Code 설정), 고를 값 = 현재 값 배지 + 단추, 기본값 단추, 가져오기·적용·빼기', /data-t="vm"/.test(h) && /data-t="code"/.test(h) && /function vmOpts\(r\)/.test(h) && /data-vk="'\+esc\(r\.key\)/.test(h) && /class="nowv">현재 값 <b>'\+esc\(vmNow\(r\)\)/.test(h) && !/type="radio"|<select id=|type="checkbox"/.test(h) && /data-def=/.test(h) && /data-take=/.test(h) && /data-apply=/.test(h) && /data-drop=/.test(h));

  // 7. 연결: extension, workbench, job-runner, package.json
  const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'), wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'), jr = fs.readFileSync(path.join(dir, 'job-runner.js'), 'utf8');
  const all = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && f !== 'vm-settings.js').filter(f => /getConfiguration\(\s*['"]vibeManager['"]/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
  chk('VS Code 의 vibeManager 설정을 읽는 곳 0(vm-settings 의 처음 옮기기만)', all.length === 0, all.join(', '));
  chk('extension cfg() = vm-settings + 처음 한 번 migrate', /function cfg\(\) \{\n  const vs = require\('\.\/vm-settings'\);\n  if \(!cfgMigrated\) \{ cfgMigrated = true; try \{ const moved = vs\.migrate\(vscode\);/.test(ext) && /return vs\.cfg\(\);/.test(ext));
  chk('설정 바뀜 = vm-settings onChange(VS Code onDidChangeConfiguration 대신)', /require\('\.\/vm-settings'\)\.onChange\(\(keys, e\) => \{ if \(e\.affectsConfiguration\('vibeManager'\)\)/.test(ext) && !/onDidChangeConfiguration/.test(ext));
  chk('설정 명령 = VM 설정 화면', /registerCommand\('vibeManager\.openSettings', \(\) => require\('\.\/vm-settings-panel'\)\.open\(context, Object\.assign\(wbApi\(\), \{ envSnapshot, openPath, broadcastWorkMode/.test(ext) && !/workbench\.action\.openSettings/.test(ext));
  chk('사이드바 메뉴 모양 = setContext vibeManager.menuStyle(package.json when)', /setContext', 'vibeManager\.menuStyle'/.test(ext) && JSON.stringify(pj).includes("vibeManager.menuStyle != 'tree'") && !JSON.stringify(pj).includes('config.vibeManager'));
  chk('workbench 3곳, job-runner 1곳 = vm-settings.get', (wb.match(/require\('\.\/vm-settings'\)\.get\('(jobs\.interruptedKeepHours|freeWorkbenchName|consoleStyle)'\)/g) || []).length === 3 && /require\('\.\/vm-settings'\)\.get\('jobs\.interruptedKeepHours'\)/.test(jr));

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
