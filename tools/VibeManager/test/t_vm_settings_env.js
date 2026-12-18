// VM 설정 화면 '환경설정' 탭, 사이드바 환경설정 정리 시험. 사용: node test/t_vm_settings_env.js <VibeManager 폴더>
// 2026-12-07 사용자 지시 '환경설정에 있는 목록도 전부 설정으로 기능 넣어주시고, 환경설정 아래에 설정 기능하나만 남겨주세요',
//   '하네스.JSON 파일은 룰, HOOK, 하네스 에', 'SOURCE BACKUP 은 설정과 별도로 메뉴기능 유지, 실행 기록도 환경설정 항목 아님. 실제 설정항목만 설정으로',
//   '설정 시 현재 설정에 대해서 명확하게 인식될 수 있도록 표기'
// 실제 harness.json 에 쓰지 않음(임시 폴더, 스크립트 실행은 가짜 execFile)
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os');
process.env.VM_USER_SETTINGS = path.join(os.tmpdir(), `vmenv-us-${process.pid}.json`); // 실제 ~/.vibe-manager/user-settings.json 을 읽지도 쓰지도 않음
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vmenv-'));

// 1. quick.json 구성
const q = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8').replace(/^﻿/, ''));
const G = t => q.groups.find(t);
const env = G(g => g.title === '환경설정'), sg = G(g => g.area === 'settings'), hg = G(g => g.area === 'harness'), git = G(g => /^Git/.test(g.title)), ov = G(g => g.title === 'Module'); // 2026-12-08 'VM 모듈' → 'Module' // 2026-12-07 'Overview & Reports' → 'VM 모듈'
// 2026-12-07 사용자 '새 AI 터미널 도 메뉴 삭제. VMO, VMW, VMU, VMA 까지 4개의 메뉴만', 'Overview & Reports 라는 이름을 하위의 메뉴에 맞춰서 변경'
chk('Module(예전 VM 모듈, Overview & Reports) = VMO, VMW, VMU, VMA 4개, 영문 Module, 하위 = 약어 - VibeManager 풀네임', ov && ov.title_en === 'Module' && ov.items.map(x => x.label.replace(/^\S+ /, '')).join() === 'VMO - VibeManagerOrchestra,VMW - VibeManagerWork,VMU - VibeManagerUI,VMA - VibeManagerAgent' && ov.items.map(x => x.command).join() === 'vibeManager.openOrchestra,vibeManager.openJobs,vibeManager.openWorkbench,vibeManager.openWorkbenchFree' && !q.groups.some(g => /^Overview/.test(g.title)));
chk('환경설정 그룹 = ⚙️ 설정 1개(openSettings)', env && env.items.length === 1 && env.items[0].command === 'vibeManager.openSettings' && env.area === 'common');
const steps = JSON.parse(fs.readFileSync(path.join(dir, 'steps.json'), 'utf8'));
const tasks = []; (function w(x) { if (Array.isArray(x)) x.forEach(w); else if (x && typeof x === 'object') { if (x.id && x.kind) tasks.push(x); Object.values(x).forEach(w); } })(steps);
const findTask = id => tasks.find(t => t.id === id) || null;
const isSetting = it => it.kind === 'work-mode' || (it.kind === 'task' && ((findTask(it.task) || {}).inputs || []).some(i => Array.isArray(i.options) && i.options.length));
chk('설정 항목 그룹 16개 = 값을 고르는 항목만(작업 모드 + 선택지 있는 작업, 12-07 AI 주간, 5시간 상한 2개 더함, 12-10 VMO Role 적용)', sg && sg.items.length === 16 && sg.items.every(isSetting), sg ? sg.items.filter(x => !isSetting(x)).map(x => x.label).join(', ') : '');
const hl = hg ? hg.items.map(x => x.label).join('|') : '';
chk('룰, Hook, 하네스 그룹 = 설정 파일 7개(harness.json 포함)', hg && hg.items.length === 7 && /harness\.json/.test(hl) && /asisfacts\.json/.test(hl) && /tobefacts\.json/.test(hl) && /e2e\.config\.json/.test(hl) && /users\.json/.test(hl) && /\.env\.asis/.test(hl) && /steps\.json/.test(hl));
// 2026-12-07 사용자 'SOURCE BACKUP - GIT CATEGORY 아래 위치 확인했습니다'
chk('⬆️ VM Source Backup = Git 메뉴 끝(공통 기능, VMO 실행 유지)', git && git.area === 'common' && git.items.length === 6 && git.items[5].label === '⬆️ VM Source Backup' && git.items[5].kind === 'git-upload');
// 2026-12-07 사용자 '실행 기록 메뉴 삭제. 이와 유사한 큰 의미없거나 중복되는 기능의 메뉴는 삭제': 실행 기록, Revision, Task History(VMU History 탭과 같음), 산출물 폴더 없음
// 2026-12-07 사용자 '계정확인 과 DB 접속 확인, 환경 점검은 없어도 될 것 같습니다. 이관 룰셋, 조회조건 기준은 진행현황으로 이동'
chk('VM 모듈에 계정 확인, DB 접속 확인, 환경 점검, 이관 룰셋, 조회조건 기준 없음', ov && !ov.items.some(x => x.task === 'S7.probe' || x.task === 'S2.probe' || x.command === 'vibeManager.checkEnv' || /10_RULES_KEEP\.md$|40_SEARCH_COND\.md$/.test(x.path || '')));
{ const pg = (q.groups || []).filter(g => g.area === 'progress'); const ref = pg.find(g => g.title === '이관 기준');
  chk('진행 현황 아래 이관 기준 = 이관 룰셋, 조회조건 기준(대조표, 리포트 다음)', pg.length === 2 && pg[0].title === '대조표, 리포트' && !!ref && ref.items.map(x => x.label).join() === '📜 이관 룰셋,📑 조회조건 기준 (SCP·SSP)'); }
chk('VM 모듈에 실행 기록, Revision, Task History, 산출물 폴더 없음', ov && !ov.items.some(x => ['vibeManager.openTaskLog', 'vibeManager.openHistory', 'vibeManager.openTaskHistory', 'vibeManager.openOutputFolder'].includes(x.command)));
const labels = q.groups.flatMap(g => g.items.map(x => x.label)); const dup = labels.filter((l, i) => labels.indexOf(l) !== i);
chk('메뉴 항목 이름 중복 없음', dup.length === 0, dup.join(', '));
chk('뺀 항목(환경 요약 env.json, 환경 노트)은 룰 > 이관 룰셋(VibeManager/rules)에 있음', !labels.some(l => /env\.json|환경 노트|VS Code 설정 \(vibeManager\)/.test(l)) && (!fs.existsSync(path.join(dir, 'rules')) || (fs.existsSync(path.join(dir, 'rules', 'env.json')) && fs.existsSync(path.join(dir, 'rules', '00_ENV.md')))));

// 2. 사이드바·VMO 메뉴 코드
const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'), wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'), pn = fs.readFileSync(path.join(dir, 'vm-settings-panel.js'), 'utf8');
chk('최상위 메뉴에서 설정 항목, 설정 파일 그룹 숨김', /groups = groups\.filter\(g => g\.area !== 'settings' && g\.area !== 'harness'( && g\.area !== 'progress')?\);/.test(ext)); // 12-07 area 'progress' = 진행 현황 아래
chk('사이드바 환경설정 = 그룹 항목(⚙️ 설정)만, 현재 설정값 묶음 없음', /if \(s\.kind === 'cat' && s\.key === 'env' && s\.group\) return items;/.test(ext));
{ const ms = ext.slice(ext.indexOf('function menuSections()'), ext.indexOf('// 1.7.4: 한 행에 아이콘 1개'));
  chk('메뉴: 룰, Hook, 하네스 = 최상위 없음, 환경설정 아래 하위 묶음(2026-12-07)', !/out\.push\(\{ key: 'harness'/.test(ms) && /if \(s\.kind === 'cat' && s\.key === 'env'\) \{ const hd = new vscode\.TreeItem\(`🧩 \$\{T\('harness'\)\}`, vscode\.TreeItemCollapsibleState\.Collapsed\); hd\._prov = 'harness'; hd\._root = true; items\.push\(hd\); \}/.test(ext)); }
{ const ms = ext.slice(ext.indexOf('function menuSections()'), ext.indexOf('// 1.7.4: 한 행에 아이콘 1개'));
  chk('메뉴: 진행 현황 = NSCM 전환 단계, 완료 정의 2개 하위(2026-12-07)', /progress: \['Progress', '진행 현황'\]/.test(ext) && /out\.push\(\{ key: 'progress', kind: 'cats', title: T\('progress'\), icon: '🚦', subs: \[\n\s+\{ key: 'steps', kind: 'cat'[^\n]+\n\s+\{ key: 'dod', kind: 'cat'/.test(ms) && (ms.match(/key: 'steps'/g) || []).length === 1 && (ms.match(/key: 'dod'/g) || []).length === 1
    && /if \(s\.kind === 'cats'\) return \(s\.subs \|\| \[\]\)\.map\(x => \{ const it = new vscode\.TreeItem\(`\$\{x\.icon\} \$\{x\.title\}`, vscode\.TreeItemCollapsibleState\.Collapsed\); it\.section = x; return it; \}\)/.test(ext)
    && /'🚦': 'chartline'/.test(fs.readFileSync(path.join(dir, 'menu-view.js'), 'utf8'))); }
chk('룰, Hook, 하네스 = 설정 파일 묶음(cfg, quick.json area harness)', /cfg: \['설정 파일 \(하네스, AS-IS, TO-BE, E2E, DB 접속, 단계 정의\)'/.test(ext) && /if \(el\.group === 'cfg'\) \{ const g = workbench\.quickByKind\(promptPanel\.loadQuick\(p\.extDir, p\.root\)\.groups, projectKind\(p\.root\)\)\.find\(x => x\.area === 'harness'\)/.test(ext) && /String\(it\.path \|\| ''\)\.replace\(\/\\\$\\\{root\\\}\/g, p\.root\)/.test(ext));
chk('VMO 공통 메뉴 = area common 만(설정 항목 그룹 안 보임), 환경설정 = ⚙️ 설정 + 스킬 표', /groups = quickByKind\(promptPanel\.loadQuick\(p\.extDir, p\.root\)\.groups, projectKind\(p\.root\)\)\.filter\(g => g\.area === 'common'\)/.test(wb) && /g\.title === '환경설정' \? \[SKILL_ITEM\]/.test(wb));
chk('설정 화면 탭 = 환경설정(처음) · VM 설정 · VS Code 설정', /<button data-t="env" class="on">환경설정<\/button><button data-t="vm">VM 설정<\/button><button data-t="code">VS Code 설정<\/button>/.test(pn));
chk('현재 값 표시 = 현재 값 배지 + 지금 값 단추 ✓, 같은 값 다시 누르면 실행 안 함', /현재 값 <b>/.test(pn) && /\(on\?'✓ ':''\)/.test(pn) && /aria-pressed/.test(pn) && /if\(b\.classList\.contains\('cur'\)\)return;/.test(pn));
chk('작업 모드 바꾸면 열린 VM 창 표시 맞춤(broadcastWorkMode)', /module\.exports\.broadcastWorkMode = p =>/.test(wb) && /api\.broadcastWorkMode\(api\.paths\(\)\)/.test(pn));
chk('작업 이력 자동 수집 바꾸면 열린 VMO 이력 탭 맞춤(broadcastHistory)', /module\.exports\.broadcastHistory = \(\) =>[^\n]*w\.postHist\(\)/.test(wb) && /row\.key === 'orch\.historyAuto' \|\| row\.key === 'orch\.historyAutoMin'\) && r\.ok\)[^\n]*api\.broadcastHistory \|\| require\('\.\/workbench'\)\.broadcastHistory/.test(pn));
chk('현재 설정값(루트, Claude CLI, 설정 파일 값) = envSnapshot, 비밀 키 ••••••', /function envSnapshot\(\) \{/.test(ext) && /SECRET\.test\(k\) \? '••••••'/.test(ext.slice(ext.indexOf('function envSnapshot'))));

// 3. rows(): 임시 harness.json 값 읽기
const hdir = path.join(tmp, 'Harness'); fs.mkdirSync(path.join(hdir, 'verify'), { recursive: true });
fs.mkdirSync(path.join(tmp, 'vibe'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'vibe', 'project.json'), JSON.stringify({ id: 'T', asis: false })); // AS-IS 없는 프로젝트(chain-runner.projectHasAsis)
fs.writeFileSync(path.join(hdir, 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', llmReview: false, dedupGeneral: true, e2eView: 'record', orch: { rerunAfterFix: 'none', agentEnabled: false } }));
const realFlag = path.resolve(dir, '..', 'Harness', 'verify', 'set_harness_flag.py');
fs.writeFileSync(path.join(hdir, 'verify', 'set_harness_flag.py'), fs.existsSync(realFlag) ? fs.readFileSync(realFlag, 'utf8') : "DEFAULTS = {\n    'snapAutoApprove': ('x', False),\n    'dedupScreen': ('x', True),\n}\n");
for (const f of ['set_scope.py', 'set_llm_review.py', 'set_role_use.py']) fs.writeFileSync(path.join(hdir, 'verify', f), '# 가짜\n');
const subst = (s, vars) => String(s).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m));
const buildArgs = (t, vars) => { const a = []; for (const x of t.args || []) { const v = subst(x, vars); if (!v) continue; if (t.splitArgs && /\$\{input:/.test(x)) a.push(...v.split(/\s+/).filter(Boolean)); else a.push(v); } return a; };
const recs = []; const api = { paths: () => ({ root: tmp, extDir: dir, harnessDir: hdir, python: 'python', language: 'ko' }), findTask, subst, buildArgs, record: (k, n) => recs.push([k, n]) };
const E = require(path.join(dir, 'vm-settings-env'));
const rows = E.rows(api); const by = re => rows.find(r => re.test(r.label)) || {};
chk('AS-IS 없는 프로젝트 = AS-IS 실측 화면 항목 숨김(15개 + VMO 사용할 Role 1개, 12-10 VMO Role 적용, 12-12 추천 프롬프트 AI, 12-13 작업 이력 자동 수집과 주기 더함)', rows.length === 19 && new Set(rows.map(r => r.i)).size === 19 && !rows.some(r => /AS-IS 실측/.test(r.label)), String(rows.length));
chk('작업 모드 = harness.json repairScope DB_FE → UI/DB MODE', by(/작업 모드/).value === 'DB_FE' && by(/작업 모드/).valueLabel === 'UI/DB MODE' && by(/작업 모드/).isDef === false);
chk('AI 검토 false → OFF, 표시 끄기', by(/^🧠 AI 검토/).value === 'OFF' && /^끄기/.test(by(/^🧠 AI 검토/).valueLabel));
chk('키 없음 = 작업 기본값 + 기본값 표시(snapAutoApprove → OFF)', by(/스냅샷 자동 승인/).value === 'OFF' && by(/스냅샷 자동 승인/).isDef === true);
chk('orch 값 읽기(rerunAfterFix none → NONE, agentEnabled false → OFF)', by(/보완 뒤 재수행/).value === 'NONE' && by(/에이전트 자동 진단/).value === 'OFF');
chk('TO-BE 실측 화면 e2eView record → 녹화', by(/TO-BE 실측/).value === 'record' && by(/TO-BE 실측/).valueLabel === '녹화');
chk('분류 = 작업 모드 / CheckList, AI 검토 / VMO / 실측 화면', by(/작업 모드/).cat === '작업 모드' && by(/공용 결함/).cat === 'CheckList, AI 검토' && by(/개선안 이어 진행 대상/).cat === 'VMO' && by(/TO-BE 실측/).cat === '실측 화면' && rows.every(r => E.CATS.includes(r.cat) && r.cat !== '그 밖'));
// 개선안 20261214140323_SELF: 설정 항목 kinds = 그 프로젝트 종류에서만 보임(workbench.quickByKind 와 같은 기준)
{ const qk = JSON.parse(JSON.stringify(q)); qk.groups.find(g => g.area === 'settings').items.push({ label: '표본 신규 전용', kind: 'work-mode', kinds: ['greenfield'] });
  fs.mkdirSync(path.join(tmp, '.vibe'), { recursive: true }); const qf = path.join(tmp, '.vibe', 'quick.json'); fs.writeFileSync(qf, JSON.stringify(qk)); const pjf = path.join(tmp, 'vibe', 'project.json'); const pj0 = fs.readFileSync(pjf, 'utf8');
  const nConv = E.rows(api).filter(r => r.label === '표본 신규 전용').length;
  fs.writeFileSync(pjf, JSON.stringify({ id: 'T', asis: false, kind: 'greenfield' })); const nGreen = E.rows(api).filter(r => r.label === '표본 신규 전용').length;
  fs.writeFileSync(pjf, pj0); fs.rmSync(qf);
  chk('설정 항목 kinds 거르기: conversion 프로젝트 0건, greenfield 프로젝트 1건', nConv === 0 && nGreen === 1, JSON.stringify({ nConv, nGreen }));
  chk('프롬프트 패널 html = 같은 거르기를 부름', /SE\.quickByKind\(q0\.groups, SE\.projectKind\(p\.root\)\)/.test(fs.readFileSync(path.join(dir, 'prompt-panel.js'), 'utf8'))); }
chk('단추 글 = 우리말(켜기, 끄기), STATUS 없음', by(/공용 결함/).options.map(o => o.label).join() === '켜기(기본),끄기' && rows.every(r => !r.options.some(o => o.value === 'STATUS')), by(/공용 결함/).options.map(o => o.label).join());

// 4. runOption: 가짜 execFile 로 인자 확인
const runs = [];
api._execFile = (file, args, opts, cb) => { runs.push({ file, args, cwd: opts.cwd, enc: opts.env && opts.env.PYTHONIOENCODING }); setImmediate(() => cb(null, '스냅샷 자동 승인 = 끔\n', '')); };
chk('하위 프로세스 = proc-registry 경유(child_process 직접 require 없음)', /require\('\.\/proc-registry'\)\.cp\('vm-settings-env'\)\.execFile/.test(fs.readFileSync(path.join(dir, 'vm-settings-env.js'), 'utf8')));
(async () => {
  try {
    const r1 = await E.runOption(api, by(/스냅샷 자동 승인/), 'OFF');
    chk('값 바꾸기 = 메뉴와 같은 스크립트·인자(set_harness_flag.py snapAutoApprove OFF)', r1.ok && runs[0] && path.basename(runs[0].args[0]) === 'set_harness_flag.py' && runs[0].args.slice(1).join(' ') === 'snapAutoApprove OFF' && runs[0].enc === 'utf-8', JSON.stringify(runs[0]));
    const r2 = await E.runOption(api, by(/작업 모드/), 'DB_ONLY');
    chk('작업 모드 = set_scope.py DB_ONLY', r2.ok && path.basename(runs[1].args[0]) === 'set_scope.py' && runs[1].args[1] === 'DB_ONLY');
    { // 개선안 20261217230704_SELF_2: non-legacy 프로젝트 = 값 파일 <root>/vibe/harness.json, 스크립트 = p.harnessDir/verify
      const nr = fs.mkdtempSync(path.join(os.tmpdir(), 'vmenv-nl-')); const nh = path.join(nr, 'tools', 'Harness');
      fs.mkdirSync(path.join(nh, 'verify'), { recursive: true }); fs.mkdirSync(path.join(nr, 'vibe'), { recursive: true });
      fs.writeFileSync(path.join(nh, 'verify', 'set_scope.py'), '# 가짜\n'); fs.writeFileSync(path.join(nr, 'vibe', 'harness.json'), '{"repairScope":"DB_FE"}');
      const pj = { layout: 'project', paths: {} }; fs.writeFileSync(path.join(nr, 'vibe', 'project.json'), JSON.stringify(pj));
      const api2 = Object.assign({}, api, { paths: () => ({ root: nr, project: pj, harnessDir: nh, python: 'python', language: 'ko' }), _execFile: api._execFile });
      const n0 = runs.length; const m0 = recs.length; const rn = await E.runOption(api2, by(/작업 모드/), 'DB_ONLY'); const ran = runs[n0] || {};
      chk('non-legacy 작업 모드 = <harnessDir>/verify/set_scope.py(값 파일 폴더 vibe 아님)', rn.ok && path.normalize(ran.args[0]) === path.join(nh, 'verify', 'set_scope.py') && require(path.join(dir, 'vibe-ctx')).harnessFileOf(api2.paths()) === path.join(nr, 'vibe', 'harness.json'), JSON.stringify(rn) + ' ' + JSON.stringify(ran));
      runs.splice(n0); recs.splice(m0); try { fs.rmSync(nr, { recursive: true, force: true }); } catch { /* 정리 실패 무시 */ }
    }
    const r3 = await E.runOption(api, by(/공용 결함/), 'STATUS');
    chk('선택지 밖 값 = 실행 안 함', !r3.ok && runs.length === 2);
    chk('실행 기록 남김', recs.length === 2 && /설정 화면/.test(recs[0][1]));
    // 2026-12-08 사용자 지시 '설정에서 사용할 Role 을 멀티로 선택'
    const ru = by(/VMO 사용할 Role/); chk('VMO 사용할 Role = 여러 개 고름, Role 8개(4GL 포함), 키 없음 = 전부(기본), VMO 묶음', ru.multi === true && ru.kind === 'role-use' && ru.options.length === 8 && ru.options.map(o => o.value).join() === 'pm,consultant,dba,dbeng,security,solution,fe,4gl' && ru.value === ru.options.map(o => o.value).join(',') && ru.isDef === true && ru.cat === 'VMO' && /전부/.test(ru.valueLabel) && ru.key === 'orch.roleUse', JSON.stringify(ru).slice(0, 300));
    const hj0 = fs.readFileSync(path.join(hdir, 'harness.json'), 'utf8'); fs.writeFileSync(path.join(hdir, 'harness.json'), JSON.stringify(Object.assign(JSON.parse(hj0), { orch: { roleUse: ['fe', 'dba', 'xx'] } })));
    const ru2 = E.rows(api).find(r => r.kind === 'role-use'); chk('orch.roleUse 읽기 = ROLES 순서, 모르는 키 뺌, 영문 이름', ru2.value === 'dba,fe' && ru2.values.join() === 'dba,fe' && ru2.valueLabel === 'DBA, FE Engineer' && ru2.isDef === false, JSON.stringify([ru2.value, ru2.valueLabel]));
    fs.writeFileSync(path.join(hdir, 'harness.json'), hj0); const n0 = runs.length;
    const q1 = await E.runOption(api, ru, 'fe,consultant'); chk('고른 Role 저장 = set_role_use.py ROLES 순서 쉼표 목록', q1.ok && path.basename(runs[n0].args[0]) === 'set_role_use.py' && runs[n0].args[1] === 'consultant,fe', JSON.stringify(runs[n0]));
    await E.runOption(api, ru, ru.options.map(o => o.value).join(',')); chk('전부 고름 = ALL(키 지움)', runs[n0 + 1].args[1] === 'ALL');
    const q3 = await E.runOption(api, ru, ''); const q4 = await E.runOption(api, ru, 'dba,xx'); chk('0개, 모르는 키 = 실행 안 함', !q3.ok && /1개 이상/.test(q3.out) && !q4.ok && runs.length === n0 + 2);
    // 2026-12-12 개선안 20261212020219_SELF(R499): 추천 프롬프트 AI 켜기, 끄기
    const NP = require(path.join(dir, 'next-prompt')); const hf = path.join(hdir, 'harness.json'); const np = () => E.rows(api).find(r => r.key === 'orch.nextPromptAi') || {}; const n1 = runs.length;
    chk('추천 프롬프트 AI = VMO 묶음, 키 없음 = 켜기(기본값), 단추 켜기, 끄기', np().cat === 'VMO' && np().value === 'ON' && np().valueLabel === '켜기' && np().isDef === true && np().options.map(o => o.label).join() === '켜기(기본),끄기' && NP.enabled(api.paths()) === true);
    const o1 = await E.runOption(api, np(), 'OFF'); const j1 = JSON.parse(fs.readFileSync(hf, 'utf8')); const off = j1.orch.nextPromptAi; delete j1.orch.nextPromptAi;
    chk('추천 프롬프트 AI 끄기 저장 = false, 다른 값 그대로, next-prompt.js 꺼짐', o1.ok && off === false && JSON.stringify(j1) === JSON.stringify(JSON.parse(hj0)) && np().value === 'OFF' && np().valueLabel === '끄기' && np().isDef === false && NP.enabled(api.paths()) === false, JSON.stringify(o1));
    const o2 = await E.runOption(api, np(), 'ON'); chk('추천 프롬프트 AI 켜기 저장 = true, 하위 프로세스 없음', o2.ok && np().value === 'ON' && np().isDef === false && NP.enabled(api.paths()) === true && runs.length === n1, JSON.stringify(o2));
    const o3 = await E.runOption(api, np(), 'xx'); chk('추천 프롬프트 AI 선택지 밖 값 = 저장 안 함', !o3.ok && np().value === 'ON');
    const src = '{\n  "note": 1,\n  "orch": {\n    "a": { "b": 1 },\n    "c": true\n  }\n}\n'; const add = E.orchFlagText(src, 'nextPromptAi', false);
    chk('추천 프롬프트 AI 원문 = 그 줄만 더함, 빈 orch 에 넣음, orch 없음 = null', add === src.replace('    "a"', '    "nextPromptAi": false,\n    "a"') && JSON.parse(E.orchFlagText('{"orch": {}}', 'nextPromptAi', false)).orch.nextPromptAi === false && E.orchFlagText('{"x": 1}', 'nextPromptAi', false) === null, add);
    fs.writeFileSync(hf, hj0);
    // 2026-12-13 개선안 20261212020217_SELF(R499): 작업 이력 자동 수집 켜기, 끄기와 주기. 이력 탭 체크 상자(orch-history autoCfg)와 같은 값
    const OH = require(path.join(dir, 'orch-history')); OH.init({ paths: () => Object.assign({ vibeDir: path.join(tmp, '.vibe') }, api.paths()), sessionDirs: [], writeMd: false, timer: false });
    const ha = () => E.rows(api).find(r => r.key === 'orch.historyAuto') || {}; const hm = () => E.rows(api).find(r => r.key === 'orch.historyAutoMin') || {}; const n2 = runs.length;
    chk('이력 자동 수집 = VMO 묶음, 키 없음 = 끄기, 60분(기본값), autoCfg 와 같음', ha().cat === 'VMO' && hm().cat === 'VMO' && ha().value === 'OFF' && ha().isDef === true && hm().value === '60' && hm().isDef === true && OH.autoCfg().on === false && OH.autoCfg().min === 60);
    const a1 = await E.runOption(api, ha(), 'ON'); chk('이력 자동 수집 켜기 = 이력 탭 값도 켬', a1.ok && ha().value === 'ON' && ha().isDef === false && OH.status().auto.on === true, JSON.stringify(a1));
    const a2 = await E.runOption(api, hm(), '30'); const a3 = await E.runOption(api, hm(), '120'); chk('이력 수집 주기 저장 = 새 키, 있는 숫자 바꿈, autoCfg 120분', a2.ok && a3.ok && hm().value === '120' && hm().valueLabel === '120분' && OH.autoCfg().min === 120, JSON.stringify([a2, a3]));
    OH.setAuto(false); chk('이력 탭에서 끄면 설정 화면도 끄기', ha().value === 'OFF' && ha().isDef === false);
    const a4 = await E.runOption(api, hm(), '7'); const j2 = JSON.parse(fs.readFileSync(hf, 'utf8')); delete j2.orch.historyAuto; delete j2.orch.historyAutoMin;
    chk('선택지 밖 주기 = 저장 안 함, 다른 값 그대로, 하위 프로세스 없음', !a4.ok && hm().value === '120' && JSON.stringify(j2) === JSON.stringify(JSON.parse(hj0)) && runs.length === n2);
    fs.writeFileSync(hf, hj0.replace('"orch":{', '"orch":{"historyAutoMin":45,')); chk('목록에 없는 지금 주기(45분)도 선택지에 나옴', hm().value === '45' && hm().options.some(o => o.value === '45'));
    fs.writeFileSync(hf, hj0);
  } finally { delete api._execFile; }
  // 5. 설정 화면 파일 열기 = VMU 안 띄우고 편집기에 바로(2026-12-07 사용자 '설정에서 파일 오픈 시 VMU 기동 없이 파일 오픈')
  {
    const Module = require('module'); const load0 = Module._load; const cmds = []; const shown = [];
    const fakeVs = { Uri: { file: f => ({ fsPath: f }) }, ViewColumn: { Active: -1 }, window: { showWarningMessage() { }, showTextDocument: async (d, o) => { shown.push([d.uri.fsPath, o.preview]); } }, workspace: { openTextDocument: async u => ({ uri: u }) }, commands: { executeCommand: async (c) => { cmds.push(c); } } };
    Module._load = function (r, ...a) { return r === 'vscode' ? fakeVs : load0.call(this, r, ...a); };
    try {
      const pnm = require(path.join(dir, 'vm-settings-panel')); const f = path.join(tmp, 'Harness', 'harness.json');
      // 2026-12-07 사용자 'VM 설정에서의 파일 열기 = 이 탭 줄에 새 탭': envOpen = 설정 화면 파일 탭(ftab), 편집기·VMU 안 엶
      await pnm.onMsg({ type: 'envOpen', file: f });
      chk('설정 화면 열기 = 편집기, VMU 안 엶(파일 탭으로)', shown.length === 0 && !cmds.includes('vibeManager.openWorkbench'), JSON.stringify({ shown, cmds }));
      const t = pnm.fileTab(f, 1);
      chk('파일 탭 내용 = ftab, 이름, 줄번호 보기, 1줄 강조', t.type === 'ftab' && t.title === 'harness.json' && t.path === f && /class="codet"/.test(t.html) && /<tr id="L1" class="hl">/.test(t.html) && t.canEditor === true, JSON.stringify(t).slice(0, 200));
      const ev = path.join(tmp, '.env.asis'); fs.writeFileSync(ev, '# c\nASIS_DB_HOST=h1\nASIS_DB_PASS=sekret1\nTOBE_DB_PASS=\nGIT_TOKEN=tk9\n', 'utf8');
      const te = pnm.fileTab(ev, 0);
      chk('.env 파일 탭 = 비밀번호·토큰 값 가림(웹뷰로 안 보냄)', te.masked === 2 && !/sekret1|tk9/.test(JSON.stringify(te)) && /h1/.test(te.html), JSON.stringify(te).slice(0, 300));
      chk('폴더 = 폴더 목록 탭', /folderw/.test(pnm.fileTab(tmp, 0).html));
      chk('없는 파일 = 오류', !!pnm.fileTab(path.join(tmp, '없는파일.json')).err);
      await pnm.onMsg({ type: 'envEdit', file: f, line: 0 });
      chk('편집기로 열기 단추 = 편집기에 바로(openWorkbench 안 부름)', shown.length === 1 && shown[0][0] === f && shown[0][1] === false && !cmds.includes('vibeManager.openWorkbench'), JSON.stringify({ shown, cmds }));
      // R585: 파일 탭 상단 '탐색기' 단추 = revealFileInOS, 없는 파일 = 경고만
      const c0 = cmds.length; await pnm.onMsg({ type: 'envReveal', file: f });
      await pnm.onMsg({ type: 'envReveal', file: path.join(tmp, '없는파일.json') });
      chk('R585 탐색기 단추 = 파일 위치를 탐색기로 엶, 없는 파일은 열지 않음', cmds.slice(c0).join() === 'revealFileInOS' && /data-fx="1"[^>]*>탐색기</.test(pn) && /type:'envReveal',file:m\.path/.test(pn), JSON.stringify(cmds.slice(c0)));
      chk('설정 화면은 api.openPath(VMU 탭) 를 쓰지 않음', !/api\.openPath\(/.test(pn));
      chk('웹뷰 = 탭 줄에 파일 탭 추가, 닫기', /function openFileTab\(m\)/.test(pn) && /m\.type==='ftab'\)\{openFileTab\(m\)/.test(pn) && /function closeFileTab/.test(pn));
      const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const op = ext.slice(ext.indexOf('async function openPath('), ext.indexOf('async function openBrowser('));
      chk('extension openPath(VMU 밖 열기) = VMU 안 띄움', op.length > 100 && !/openWorkbench|workbench\.openTab/.test(op));
      const sd = ext.slice(ext.indexOf('async function showDiff('), ext.indexOf('// ───────────────────────── Agent 배치'));
      chk('showDiff = VMU 안 띄움', sd.length > 100 && !/openWorkbench|workbench\.openDiff/.test(sd));
      const oi = ext.slice(ext.indexOf("registerCommand('vibeManager.openItem'"), ext.indexOf("registerCommand('vibeManager.checkEnv'"));
      chk('트리 항목 열기 = VMU 안 띄움, 줄 전달', !/openWorkbench/.test(oi) && /openPath\(t, node\.line \|\| 0\)/.test(oi));
      const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
      chk('VMU, VMA 안 링크 = 그 창 탭(wb.openTab) 유지', /case 'tab:open': wb\.openTab\(p, m\.file/.test(wb));
    } finally { Module._load = load0; }
  }
  // 6. 개선안 20261212020221_SELF(R497): FLOW, Task History, Revision = VMU 가 없으면 VMU 를 만들지 않고 단독 패널
  {
    const Module = require('module'); const load0 = Module._load; const made = [], posted = []; let recv = null; let warn = '';
    const any = new Proxy(function () { }, { get: (t, k) => (k === 'then' || k === Symbol.toPrimitive ? undefined : any), apply: () => any, construct: () => any });
    const win = { createWebviewPanel: kind => { made.push(kind); return { webview: { html: '', postMessage: m => { posted.push(m); return Promise.resolve(true); }, onDidReceiveMessage: f => { recv = f; } }, reveal() { }, onDidDispose() { } }; }, showWarningMessage: async () => warn };
    const fakeVs = new Proxy({}, { get: (t, k) => (k === 'window' ? new Proxy(win, { get: (o, n) => o[n] || any }) : k === 'ViewColumn' ? { One: 1 } : any) });
    Module._load = function (r, ...a) { return r === 'vscode' ? fakeVs : load0.call(this, r, ...a); };
    try {
      for (const n of ['extension', 'workbench', 'history', 'flow-panel']) delete require.cache[path.join(dir, n + '.js')];
      const T = require(path.join(dir, 'extension'))._taskHist; const wbm = require(path.join(dir, 'workbench')); const panels = wbm._done.panels;
      const src = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
      for (const c of ['openFlow', 'openTaskHistory', 'openHistory']) { const l = src.split('\n').find(x => x.includes(`registerCommand('vibeManager.${c}'`)) || ''; chk(`${c} = openWorkbench 먼저 부르지 않음, 열린 VMU 확인 뒤 단독 패널`, /showInOpenVmu\(wbApi\(\)/.test(l) && !/openWorkbench/.test(l), l.trim()); }
      { // 개선안 20261214043935_SELF: 전환 흐름 대시보드도 VMU 를 새로 띄우지 않음
        const fb = (src.match(/async function openDashboard\([^)]*\) \{[\s\S]*?\n\}/) || [''])[0]; const reg = src.split('\n').find(x => x.includes("registerCommand('vibeManager.openDashboard'")) || '';
        chk('openDashboard = openWorkbench 먼저 부르지 않음, 열린 VMU 확인 뒤 단독 패널', !!fb && !/openWorkbench/.test(fb) && /showInOpenVmu\(api,/.test(fb) && /createWebviewPanel\('vibeManager\.dashboard'/.test(fb), fb.split('\n').slice(0, 4).join(' | '));
        chk('openDashboard 명령 등록 = wbApi() 넘김', /openDashboard\(wbApi\(\)\)/.test(reg), reg.trim()); }
      const r6 = path.join(tmp, 'R6'); const vibeDir = path.join(r6, '.vibe'); const hd = path.join(vibeDir, 'history', 'SCP0028', '20261212_100000_t'); fs.mkdirSync(hd, { recursive: true });
      fs.writeFileSync(path.join(hd, 'meta.json'), JSON.stringify({ id: 'SCP0028', task: 'claude', label: '시험 실행', scope: 'none', start: '2026-12-12T10:00:00+09:00', end: '2026-12-12T10:01:00+09:00', exit: 0, afterMode: 'end' }));
      fs.writeFileSync(path.join(hd, 'console.jsonl'), [{ type: 'chat', role: 'user', text: '질문' }, { type: 'claude', state: 'start' }, { type: 'chat', role: 'thinking', text: '생각' }, { type: 'out', stream: 'task', text: '출력\n', cls: 'ok' }].map(m => JSON.stringify({ t: 1, m })).join('\n'));
      const api6 = { paths: () => ({ root: r6, vibeDir, extDir: dir }) };
      let shown = 0; const show = () => { shown++; return true; };
      chk('열린 VMU 없음 = 탭 안 열고 false, 창 안 만듦', T.showInOpenVmu(api6, show) === false && shown === 0 && made.length === 0);
      const vma = { panel: { reveal() { } }, free: true }; panels.add(vma);
      chk('VMA 창만 있음 = VMU 로 세지 않음', T.showInOpenVmu(api6, show) === false && shown === 0 && made.length === 0);
      let rev = 0; const vmu = { panel: { reveal() { rev++; } }, free: false }; panels.add(vmu);
      chk('열린 VMU 있음 = 그 창을 앞으로, 탭 열기, 새 창 없음', T.showInOpenVmu(api6, show) === true && shown === 1 && rev === 1 && made.length === 0);
      panels.delete(vma); panels.delete(vmu);
      T.open(api6); T.open(api6);
      chk('Task History 단독 패널 = 2번 열어도 1개, VMU 아님', made.join() === 'vibeManager.taskHistory', made.join());
      await recv({ type: 'draw' });
      chk('단독 패널 = 파일 변경 없는 실행(scope none)도 나옴', /시험 실행/.test(posted[posted.length - 1].html) && /data-hsrc="prompt"/.test(posted[posted.length - 1].html));
      await recv({ type: 'select', dir: hd }); chk('행 선택 = 상세, Console 다시 보기 단추', /hist-rec/.test(posted[posted.length - 1].html));
      await recv({ type: 'console', dir: hd }); const rp = posted[posted.length - 1];
      chk('Console 다시 보기 = 녹화 글(생각 줄 뺌)', rp.type === 'replay' && rp.lines.map(x => x.text).join('') === '> 질문\n출력\n', JSON.stringify(rp.lines));
      chk('이력에 연결 안 된 로그 파일 = 읽지 않음', T.lines(api6.paths(), { dir: hd, logs: [] }, path.join(dir, 'package.json'))[0].cls === 'bad');
      warn = '삭제'; await recv({ type: 'delete', dir: vibeDir }); chk('목록에 없는 폴더 삭제 요청 = 지우지 않음', fs.existsSync(hd));
      await recv({ type: 'delete', dir: hd }); chk('이력 삭제 = 그 폴더만 지움', !fs.existsSync(hd) && fs.existsSync(vibeDir));
      const js = (T.html().match(/<script>([\s\S]*)<\/script>/) || [])[1] || ''; let syn = ''; try { new Function(js); } catch (e) { syn = e.message; }
      chk('Task History 웹뷰 스크립트 구문', js.length > 500 && !syn, syn);
    } finally { Module._load = load0; }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
