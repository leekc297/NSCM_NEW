// workbench.js · extension.js 가 vscode 모의 모듈로 로드되는지(최상위 실행 오류 없음) 확인
const Module = require('module'); const path = require('path');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load;
Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
for (const f of ['orch-events.js', 'workbench.js', 'extension.js']) {
  try { const m = require(path.join(dir, f)); console.log('LOAD_OK', f, Object.keys(m).slice(0, 12).join(',')); }
  catch (e) { console.log('LOAD_FAIL', f, e.message); process.exitCode = 1; }
}
// 2026-12-02 VM 멀티 프로젝트 P2(개선안 20261202171751_SELF): 프로젝트 선택 명령 등록, 상태 표시줄 항목, 파일 감시 목록
{
  const fs = require('fs'); const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) process.exitCode = 1; };
  chk('P2 selectProject 등록(extension.js) + 선언(package.json)', /registerCommand\('vibeManager\.selectProject'/.test(src) && (pkg.contributes.commands || []).some(c => c.command === 'vibeManager.selectProject'));
  chk('P2 상태 표시줄 프로젝트 항목 → selectProject', /projectBar\.command = 'vibeManager\.selectProject'/.test(src) && /\$\(folder\) \$\{projName\(\)\}/.test(src));
  chk('P2 파일 감시 = 목록(fileWatchers), 전환 뒤 다시 만듦, 종료 때 해제', /fileWatchers\.push\(w\)/.test(src) && /startFileWatchers\(p\.root\)/.test(src) && /disposeFileWatchers\(\)/.test(src) && !/context\.subscriptions\.push\(w\)/.test(src));
  chk('P2 runs, lastId 키 = vm-state-key 경유', !/workspaceState\.(get|update)\('vibeManager\.lastId'/.test(src) && !/workspaceState\.(get|update)\(RUNS_KEY/.test(src));
  // 2026-12-04 P6 연결(개선안 20261204194552_SELF): 새 프로젝트 명령, 선택 목록 항목, 생성 뒤 목록 추가와 전환 묻기, 판 3.0.0
  chk('P6 newProject 등록(extension.js) + 선언(package.json)', /registerCommand\('vibeManager\.newProject', newProject\)/.test(src) && (pkg.contributes.commands || []).some(c => c.command === 'vibeManager.newProject'));
  chk("P6 선택 목록 '새 프로젝트 만들기' → newProject, '다음 판(P6)' 안내 없음", /새 프로젝트 만들기', description: '생성 마법사', create: true/.test(src) && /if \(pick\.create\) \{ newProject\(\); return; \}/.test(src) && !src.includes('다음 판(P6)'));
  // 2026-12-17 개선안 20261216005304_SELF(R595): 파일 감시 이벤트는 모아 1번만 다시 그림, 같은 HTML 이면 webview.html 다시 넣지 않음
  chk('R595 감시 이벤트 = watchRefreshSoon(400ms 모음), 이벤트마다 바로 refreshDashboard 없음', /const h = watchRefreshSoon;/.test(src) && /function watchRefreshSoon\(\) \{ if \(watchRefreshT\) clearTimeout\(watchRefreshT\); watchRefreshT = setTimeout\(/.test(src) && !/const h = \(\) => \{ tree\.refresh\(\); refreshDashboard\(\); \}/.test(src));
  chk('R595 refreshDashboard = 직전 HTML 과 같으면 넣지 않음, 새 패널과 닫힘 때 비움', /if \(raw !== lastDashHtml\) \{ lastDashHtml = raw; dashboard\.webview\.html = require\('\.\/tiptheme'\)\.inject\(raw\); \}/.test(src) && /dashboard = null; lastDashHtml = '';/.test(src));
  // 2026-12-17 개선안 20261213170837_SELF(R573): 처리한 같은 건, 비슷한 건은 새 사건 알림, 에이전트 확인 필요 알림을 다시 띄우지 않음
  chk('R573 새 사건 알림 = handledOf 있으면 띄우지 않음(60초 간격 시각도 그대로)', /if \(!isNew \|\| inc\.notice \|\| Date\.now\(\) - lastNote < 60000\) return;\s*try \{ if \(watch\.handledOf\(inc\)\) return; \} catch \{ \}[^\n]*\n\s*lastNote = Date\.now\(\);/.test(src));
  chk('R573 에이전트 notify = 저장된 최신 사건이 need-user 이고 handledOf 있으면 보내지 않음', /notify: \(inc, what\) => \{ try \{ const cur = \(inc && inc\.id && watch\.get\(inc\.id\)\) \|\| inc; if \(cur && cur\.status === 'need-user' && watch\.handledOf\(cur\)\) return; \} catch \{ \}/.test(src));
  { const w = require(path.join(dir, 'orch-watch.js')); chk('R573 유사 건 = 숫자, 날짜만 다른 제목은 같은 키', w.simKey({ rule: 'R1', title: 'SCP0028 실패 3회 2026-12-10 14:03' }) === w.simKey({ rule: 'R1', title: 'SCP0029 실패 5회 2026-12-17 04:40' })); }
  // 2026-12-14 개선안 20261204211457_SELF: project.json 없는 폴더 추가 = 마법사 열기, 1번 루트 폴더 = 고른 폴더
  chk('P6 폴더 추가에 project.json 없음 → newProject(dir), 종전 경고 없음', /'vibe', 'project\.json'\)\)\) \{ [^\n]*newProject\(dir\); return; \}/.test(src) && !src.includes('이 없어 추가하지 않았습니다'));
  {
    const fn = re => (src.match(re) || [''])[0];
    const body = fn(/function fillWizardRoot\(ctl, dir\) \{[\s\S]*?\r?\n\}/) + '\n' + fn(/function newProject\(startRoot\) \{[\s\S]*?\r?\n\}/);
    const wp = require(path.join(dir, 'vm-wizard-panel')); const warns = []; let ctl = wp.createController({});
    const win = { showWarningMessage: m => warns.push(m), showErrorMessage: m => warns.push(m) };
    const np = new Function('require', 'vscode', 'ctx', 'wizardOpts', 'afterProjectCreate', 'log', 'path', body + '\nreturn newProject;')(() => ({ open: () => ({ __ctl: ctl }) }), { window: win }, {}, () => ({}), () => { }, () => { }, path);
    const a = path.resolve('/vm_new_a'); const b = path.resolve('/vm_new_b');
    np(a); chk('P6 고른 폴더 = 마법사 루트 폴더 값', ctl.state.input.root === a && !warns.length);
    np(a); chk('P6 같은 폴더 다시 고름 = 알림 없음', ctl.state.input.root === a && !warns.length);
    np(b); chk('P6 다른 루트가 적힌 마법사 = 값 유지, 알림 1건', ctl.state.input.root === a && warns.length === 1);
    ctl = wp.createController({}); np(undefined); chk('P6 명령으로 열면 루트 폴더 빈 값', !ctl.state.input.root && warns.length === 1);
  }
  chk('P6 생성 뒤 vm-projects.add, 전환 묻기 → switchProject', /function afterProjectCreate\(/.test(src) && /VM 프로젝트 추가\(새로 만듦\)/.test(src) && /'바꾸기', '나중에'/.test(src) && /switchProject\(d\.id, reg\)/.test(src));
  chk('P6 판 3.0.0(version, 사이드바 제목 3곳)', pkg.version === '3.0.0' && !JSON.stringify(pkg.contributes).includes('2.0.1'));
  chk('P2 활성화 첫 paths() 전에 프로젝트 확정', src.indexOf('pickStartProject(context)') > 0 && src.indexOf('pickStartProject(context)') < src.indexOf("require('./proc-registry').init(paths().vibeDir)"));
}
// 2026-12-03 VM 멀티 프로젝트 묶음6(개선안 20261202234731_SELF): 기본 화면, 도메인 목록, FE 폴더 이름 = project.json 값. NSCM 메뉴 라벨 문자열은 종전과 같음
{
  const fs = require('fs'); const os = require('os');
  const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const pkg = fs.readFileSync(path.join(dir, 'package.json'), 'utf8');
  const chk = (n, c, d) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (d || '')); if (!c) process.exitCode = 1; };
  const { _projLabels } = require(path.join(dir, 'extension.js'));
  chk('묶음6 고정 값 제거(DMF0052 기본값, [SCP, SSP] 목록, nscm-fe 라벨 3곳, UI_TEST(SCP&SSP))', !/'vibeManager\.lastId'\), 'DMF0052'\)/.test(src) && !/for \(const dom of \['SCP', 'SSP'\]\)/.test(src) && !/'골격 생성 \+ nscm-fe/.test(src) && !/'Git Hook \(nscm-fe\/\.husky\)'/.test(src) && !/'typescript\(nscm-fe\)'/.test(src) && !/'UI_TEST\(SCP&SSP\)'/.test(src));
  chk('묶음6 package.json 루트 문구에 C:\\Projects\\NSCM 고정 안내 없음(welcome)', !/프로젝트 루트\(C:\\\\Projects\\\\NSCM\)/.test(pkg));
  // NSCM: 저장소 vibe/project.json(defaultScreen DMF0052, domains SCP·SSP) → 종전 라벨과 같음
  const repo = path.resolve(dir, '..', '..'); const pjf = path.join(repo, 'vibe', 'project.json');
  const pjData = fs.existsSync(pjf) ? JSON.parse(fs.readFileSync(pjf, 'utf8').replace(/^\uFEFF/, '')) : {};
  const n = _projLabels({ tobeDir: path.join(repo, (pjData.paths || {}).fe || 'nscm-fe'), project: { file: fs.existsSync(pjf) ? pjf : '', paths: pjData.paths || {} } });
  const nscmLabels = [`골격 생성 + ${n.fe} 적용 + 1차 게이트`, `Git Hook (${n.fe}/.husky)`, `typescript(${n.fe})`, `UI_TEST(${n.domains.join('&')})`, n.defaultScreen, n.domains.join(','), n.doc].join('|');
  chk('묶음6 NSCM 라벨 전후 같음', nscmLabels === '골격 생성 + nscm-fe 적용 + 1차 게이트|Git Hook (nscm-fe/.husky)|typescript(nscm-fe)|UI_TEST(SCP&SSP)|DMF0052|SCP,SSP|Doc', nscmLabels);
  // 다른 프로젝트: project.json 값을 씀
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_b6_')); const f2 = path.join(tmp, 'project.json');
  fs.writeFileSync(f2, JSON.stringify({ id: 'P2', defaultScreen: 'SAL0001', domains: ['SAL', 'PUR'], paths: { doc: 'docs', fe: 'web' } }));
  const o = _projLabels({ tobeDir: path.join(tmp, 'web'), project: { file: f2, paths: { doc: 'docs', fe: 'web' } } });
  chk('묶음6 다른 프로젝트 = project.json 값', o.defaultScreen === 'SAL0001' && o.domains.join(',') === 'SAL,PUR' && o.fe === 'web' && o.doc === 'docs', JSON.stringify(o));
  // project.json 없음 → 종전 값
  const e = _projLabels({}); chk('묶음6 project.json 없음 = 종전 값', e.defaultScreen === 'DMF0052' && e.domains.join(',') === 'SCP,SSP' && e.fe === 'nscm-fe' && e.doc === 'Doc', JSON.stringify(e));
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
}
// 개선안 20261201090237_SELF_2(R319): VMU 창 없이 도는 실행(VS Code 작업, claude 터미널)도 같은 '작업 ID|화면 ID' 는 1번만 시작. 작업 끝, 터미널 닫힘에서 키를 뺌
{
  const fs = require('fs'); const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  const chk = (n, c, d) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (d || '')); if (!c) process.exitCode = 1; };
  const { _extRun } = require(path.join(dir, 'extension.js'));
  const task = { id: 'S5.check', title: '게이트 판정' };
  const k1 = _extRun.begin(task, { inputs: { id: 'scp0028' } });
  const k2 = _extRun.begin(task, { inputs: { ids: 'SCP0028 SSP0014' } });
  const k3 = _extRun.begin(task, { inputs: { id: 'SSP0014' } });
  chk('R319 같은 작업·화면 두 번째 = 막음, 다른 화면 = 시작', k1 === 'S5.check|SCP0028' && k2 === null && k3 === 'S5.check|SSP0014', JSON.stringify([k1, k2, k3]));
  _extRun.end(k1); const k4 = _extRun.begin(task, { inputs: { id: 'SCP0028' } });
  chk('R319 끝난 뒤 = 다시 시작', k4 === 'S5.check|SCP0028', String(k4)); _extRun.end(k4); _extRun.end(k3);
  chk('R319 extension.js 연결(작업 터미널 실행, onTaskEnd, claude 터미널, 터미널 닫힘)', /const runKey = extRunBegin\(task, vars\); if \(!runKey\) return;[^\n]*\n  const so = /.test(src) && /extRunEnd\(def\.runKey\)/.test(src) && /extRunning\.set\(runKey, term\)/.test(src) && /onDidCloseTerminal\(term => \{ for \(const \[k, v\] of extRunning\) if \(v === term\) extRunEnd\(k\); \}\)/.test(src));
  // 개선안 20261214110721_SELF: 작업 터미널 실행 = ProcessExecution(프로파일 -NoExit 셸로 감싸지 않음). 스크립트가 끝나면 작업이 끝나 실행 중 키가 풀림
  {
    const body = (src.match(/function taskExecOf\(kind, p, script, args, so\) \{[\s\S]*?\r?\n\}/) || [''])[0];
    const made = []; const fake = { ProcessExecution: function (c, a, o) { made.push({ k: 'P', c, a, o }); }, ShellExecution: function () { made.push({ k: 'S' }); } };
    const f = body ? new Function('vscode', 'process', body + '\nreturn taskExecOf;')(fake, { env: { ComSpec: 'C:\\Windows\\cmd.exe' } }) : null;
    const p = { node: 'node.exe', python: 'py.exe', powershell: 'pwsh.exe' }; const so = { cwd: 'C:/x', env: { A: '1' } };
    if (f) for (const kind of ['node', 'python', 'cmd', 'ps1']) f(kind, p, 's.x', ['a1'], so);
    const want = [['node.exe', 's.x'], ['py.exe', 's.x'], ['C:\\Windows\\cmd.exe', '/c'], ['pwsh.exe', '-NoProfile']];
    chk('작업 터미널 실행 4종 = ProcessExecution, -NoExit 없음, cwd/env 전달', made.length === 4 && made.every((m, i) => m.k === 'P' && m.c === want[i][0] && m.a[0] === want[i][1] && m.a.includes('a1') && !m.a.includes('-NoExit') && m.o === so), JSON.stringify(made));
    chk('runShell 에 ShellExecution 없음, taskExecOf 사용', !/new vscode\.ShellExecution\(/.test(src) && /const exec = taskExecOf\(task\.kind, p, script, args, so\);/.test(src) && typeof _extRun.execOf === 'function');
  }
  chk('R319 VMU 창 경로는 workbench.runShell 이 검사(extension 은 그 뒤에만 검사)', src.indexOf('if (await workbench.runShell(task, vars, args)) return;') < src.indexOf('const runKey = extRunBegin(task, vars); if (!runKey) return; // 개선안 20261201090237_SELF_2(R319): VMU'));
  chk('R319 대시보드 패널 실행 단추 = 누르면 잠금, runDone 수신 때 풂', /if\(b\.disabled\)return;b\.disabled=true;/.test(src) && /m\.type==='runDone'/.test(src) && /postMessage\(\{ type: 'runDone', id: m\.id \}\)/.test(src));
  // 개선안 20261210171308_SELF: 실행 중 목록 = workbench.runningTasks 하나. 양쪽 방향 막음, 끝날 때 자기가 넣은 키만 뺌
  const wb = require(path.join(dir, 'workbench.js')); const set = wb.runningTasks, one = { inputs: { id: 'SCP0028' } }; const key = wb.taskRunKey && wb.taskRunKey(task.id, 'scp0028');
  chk('R319 workbench 가 runningTasks(Set), taskRunKey 를 내보냄', set instanceof Set && key === 'S5.check|SCP0028', String(key));
  if (set instanceof Set) {
    set.add(key); const b1 = _extRun.begin(task, one); _extRun.end(key);
    chk('R319 VMU 창에서 실행 중 = 작업 터미널 실행 막음, VMU 키는 그대로', b1 === null && set.has(key) && !_extRun.running.has(key), String(b1)); set.delete(key);
    const b2 = _extRun.begin(task, one); const held = set.has(key);
    const run = r => wb._WB.prototype.runTaskStreaming.call({ runNotice: (t, w) => { r.note = [t, w]; }, _runTaskStreaming: async () => { r.ran = true; return 0; } }, {}, 'S5.check', 'SCP0028');
    const r1 = {}, r2 = {};
    run(r1).then(() => { _extRun.end(b2); const freed = !set.has(key); return run(r2).then(() => {
      chk('R319 작업 터미널에서 실행 중 = VMU 창 실행 막음, 알림 1번', b2 === key && held && !r1.ran && !!r1.note && r1.note[1] === true, JSON.stringify(r1));
      chk('R319 작업 터미널이 끝난 뒤 = VMU 창 실행 시작, 끝나면 목록 빔', freed && r2.ran === true && !r2.note && set.size === 0, JSON.stringify([freed, r2, [...set]]));
      // 개선안 20261217084040_SELF: 확장으로 넘기는 작업은 runShell 이 키를 잡으므로 runTaskStreaming 은 잡지 않음
      const run2 = (kind, tid, r) => wb._WB.prototype.runTaskStreaming.call({ api: { findTask: () => ({ id: tid, kind }) }, runNotice: (t, w) => { r.note = [t, w]; }, _runTaskStreaming: async () => { r.ran = true; r.held = set.has(wb.taskRunKey(tid, 'SCP0028')); return 0; } }, {}, tid, 'SCP0028');
      const r3 = {}, r4 = {};
      return run2('agentBatch', 'S3.batch', r3).then(() => run2('node', 'S5.check', r4)).then(() => {
        chk('S3.batch runTaskStreaming → runShell 경로 = 키 안 잡음, node 작업 = 키 잡음, 끝나면 목록 빔', r3.ran === true && r3.held === false && !r3.note && r4.ran === true && r4.held === true && set.size === 0, JSON.stringify([r3, r4, [...set]]));
      });
    }); }).catch(e => chk('R319 양쪽 막음 시험 예외', false, e.message));
  }
}
