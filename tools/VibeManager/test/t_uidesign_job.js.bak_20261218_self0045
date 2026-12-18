// job-runner.js 시험 — 임시 폴더에서 업무 1개를 화면 여러 개에 순차 실행(가짜 vscode · node 작업). 실제 Claude·서버 불필요
//   사용: node test/t_job_runner.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'job-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', llmReview: false }));
// 작업: 화면 ID 가 fail.txt 에 있으면 실패(exit 6), 아니면 산출물 생성. slow.txt 에 있으면 1.5초 걸림
// 2026-11-23 사용자 매뉴얼 업무: 모듈 단위(unit module) + 업무 입력(jobInputs) + 입력 파일(inputsFile) 시험
const umJs = W('tools/t/um.js', "const fs=require('fs');const id=process.argv[2];fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/'+id+'_TOBE.txt','x');");
const item = { label: '설계서 시험', kind: 'chain', chainId: 'uidesign', batch: true, subIds: true, inputsFile: 'Doc/UIDesign/${id}/_inputs.json', outputs: ['out/${id}_TOBE*.txt'],
  jobInputs: [{ name: 'author', label: '작성자' }, { name: 'date', label: '작성일', type: 'date' }, { name: 'captures', label: 'UI 캡처', type: 'file', multi: true, optional: true }],
  steps: [{ task: 'T.um', title: '화면 처리' }] };
const plain = { label: '하위 ID 없는 업무', kind: 'chain', chainId: 'x', batch: true, steps: [{ task: 'T.um', title: '화면 처리' }] };
W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [item, plain] }] }));
const tasks = { 'T.um': { id: 'T.um', title: '모듈 처리', kind: 'node', script: umJs, args: ['${input:id}'], cwd: root } };
const p = { root, vibeDir, extDir: dir, genDir: path.join(root, 'Doc', 'gen'), outDir: path.join(root, 'Doc', 'asisfacts'), tobeDir: path.join(root, 'nscm-fe'), promptsDir: path.join(root, 'prompts'), node: 'node', python: 'python', powershell: 'powershell', claude: 'claude', claudeModel: '', language: 'ko', quickFile: path.join(vibeDir, 'quick.json') };
const api = { ctx: { workspaceState: { get: () => undefined, update: () => { } }, extensionPath: dir }, paths: () => p, loadSteps: () => ({}), findTask: id => tasks[id] || null,
  collectInputs: async (task, preset) => Object.assign({}, p, { inputs: Object.assign({}, preset || {}) }),
  subst: (text, vars) => String(text == null ? '' : text).replace(/\$\{(input:)?([A-Za-z0-9_]+)\}/g, (m, isIn, n) => isIn ? (vars.inputs && vars.inputs[n] != null ? vars.inputs[n] : '') : (vars[n] != null ? String(vars[n]) : m)),
  buildArgs: (task, vars) => (task.args || []).map(a => api.subst(a, vars)).filter(x => x !== ''), openPath: () => { }, pageDirOf: () => '', menuSections: () => [], claudeEnv: () => ({}), runTaskById: async () => 0, record: () => { }, afterTask: () => { } };
const jr = require(path.join(dir, 'job-runner')); jr.init(api);
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const R = rel => fs.readFileSync(path.join(root, rel), 'utf8'); const sleep = t => new Promise(r => setTimeout(r, t));
const waitEnd = async (id, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const j = jr.get(id); if (!/^(running|pausing)$/.test(j.status)) { await sleep(150); return j; } await sleep(100); } return jr.get(id); };
(async () => {
  const bi = jr.batchItems().find(x => x.label === item.label);
  chk('화면 단위 업무에 입력 칸 3개', !!bi && bi.unit === 'screen' && bi.jobInputs.length === 3);
  let e1 = ''; try { jr.create({ itemLabel: item.label, screens: ['SYS0010'], inputs: { author: '', date: '2026-11-30' } }); } catch (e) { e1 = e.message; }
  chk('작성자 빠짐 = 만들지 않음', /입력 빠짐: 작성자/.test(e1), e1);
  const j = jr.create({ itemLabel: item.label, screens: ['SYS0010', 'DMF0043_01', '../X'], inputs: { author: '조재훈', date: '2026-11-30' } });
  chk('화면 여러 개 + 하위 화면 ID', j.screens.map(s => s.id).join() === 'SYS0010,DMF0043_01', j.screens.map(s => s.id).join());
  const inp = JSON.parse(R('Doc/UIDesign/DMF0043_01/_inputs.json'));
  chk('화면마다 입력 파일(캡처 생략 가능)', inp.author === '조재훈' && Array.isArray(inp.captures) && !inp.captures.length && JSON.parse(R('Doc/UIDesign/SYS0010/_inputs.json')).date === '2026-11-30');
  let e2 = ''; try { jr.create({ itemLabel: plain.label, screens: ['DMF0043_01'] }); } catch (e) { e2 = e.message; }
  chk('subIds 없는 업무는 하위 화면 ID 제외', /화면이 없습니다/.test(e2), e2);
  jr.start(j.id); const e = await waitEnd(j.id);
  chk('화면마다 실행, 산출물 기록', e.status === 'done' && e.screens.every(s => s.status === 'done' && s.outputs.length === 1), e.screens.map(s => s.id + ':' + s.status + ':' + (s.outputs || []).join()).join(' | '));
  // 2026-11-30 쓰지 않는 메뉴 제외, 바뀐 화면 ID(vmw_screen_rules.csv)
  W('tools/Harness/rules/vmw_screen_rules.csv', ['id,rule,to,reason,decided_at,by', 'DMF0022,exclude,,안 쓰는 메뉴,2026-11-30,사용자', 'DMF0043_02,alias,DMF0043_01,바뀐 ID,2026-11-30,사용자', ''].join(String.fromCharCode(10)));
  { const k = jr.create({ itemLabel: item.label, screens: ['DMF0022', 'SYS0010', 'DMF0043_02'], inputs: { author: 'a', date: '2026-11-30' } }); chk('작업 만들 때 제외와 ID 바꿈', k.screens.map(s => s.id).join() === 'SYS0010,DMF0043_01', k.screens.map(s => s.id).join()); }
  { const jb = { unit: 'screen', screens: [{ id: 'DMF0022', status: 'wait' }, { id: 'DMF0043_02', status: 'fail' }, { id: 'SYS0010', status: 'wait' }] }; chk('이미 만든 작업에서 건너뜀으로', jr.applyScreenRules(jb) === 2 && jb.screens.map(s => s.status).join() === 'skip,skip,wait'); }
  // 개선안 20261130124711_INC: 매뉴얼 캡처가 없는 화면 알림(실제 quick.json 의 perScreen 값을 그대로 씀)
  { const cap = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8')).groups.flatMap(g => g.items || []).find(x => x.chainId === 'uidesign').jobInputs.find(f => f.name === 'captures');
    chk('quick.json captures 입력에 perScreen', !!cap.perScreen && cap.perScreen.files.length === 6);
    const pit = Object.assign({}, item, { label: '캡처 시험', jobInputs: item.jobInputs.slice(0, 2).concat([cap]) }); W('.vibe/quick.json', JSON.stringify({ groups: [{ title: 'g', items: [item, plain, pit] }] }));
    W('Doc/UserManual/DM/captures/DMF0003.png', 'x'); W('Doc/UserManual/SCP/captures/SCP0005_2.JPEG', 'x'); W('Doc/UserManual/_DM/captures/DMF0004.png', 'x'); W('Doc/UserManual/DM/captures/DMF0005_12.png', 'x'); W('Doc/UserManual/DM/captures/SYS0018.jpg', 'x');
    W('tools/Harness/rules/ui_design_split.csv', 'id,page_key,capture_id,note\nSYS0016,"a,b",SYS0018,x\n');
    const ids = ['DMF0003', 'DMF0004', 'DMF0005', 'SCP0005', 'SCP0028', 'SYS0016']; const mk = (label, captures) => jr.create({ itemLabel: label, screens: ids, inputs: { author: 'a', date: '2026-11-30', captures } });
    const a = mk(pit.label, []); chk('캡처 없는 화면만 missingInputs(_ 폴더, 숫자 2자리 = 없음)', (a.missingInputs || []).join() === 'DMF0004,DMF0005,SCP0028', (a.missingInputs || []).join());
    chk('missingInputs 를 job.json 에 저장, 업무는 만듦', JSON.parse(R('.vibe/jobs/' + a.id + '/job.json')).missingInputs.length === 3 && a.screens.length === 6);
    const b = mk(pit.label, [W('c.png', 'x')]); chk('captures 입력이 있으면 빈 목록', Array.isArray(b.missingInputs) && !b.missingInputs.length);
    chk('perScreen 이 없는 업무는 종전과 같음', !('missingInputs' in mk(item.label, [])));
    const src = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const mt = new Function('return ' + /function missText\(job\) \{.*\}/.exec(src)[0])();
    chk('VMW 알림 글', mt(a) === ' · UI 캡처 없음 3화면: DMF0004, DMF0005, SCP0028. UI 캡처 칸에 파일을 넣지 않으면 준비 단계에서 멈춤' && mt(b) === '' && mt({}) === '' && src.includes('${missText(job)}` }); notifyStart(job);'), mt(a)); }
  // 개선안 20261130132125_INC: 사내 메뉴에 없는 화면 알림
  { const mk = (label, screens) => jr.create({ itemLabel: label, screens, inputs: { author: 'a', date: '2026-11-30' } }); const saved = j => JSON.parse(R('.vibe/jobs/' + j.id + '/job.json')).unknownScreens;
    const a0 = mk(item.label, ['SYS0010', 'DMF0048_09']); chk('menu.csv 가 없으면 빈 목록', Array.isArray(saved(a0)) && !saved(a0).length);
    W('Doc/tobefacts/db/menu.csv', '﻿mnu_id,uppr_mnu_id,mnu_desc\r\nsys0010,Admin,"Lookup, Code"\r\nDMF0043_01,Demand,Contribution Sales\r\n');
    const a1 = mk(item.label, ['SYS0010', 'DMF0048_09', 'DMF0043_01', 'SCP9999']); chk('메뉴에 없는 화면만 unknownScreens', saved(a1).join() === 'DMF0048_09,SCP9999', String(saved(a1)));
    chk('메뉴에 없는 화면도 업무에 그대로 들어감', a1.screens.map(s => s.id).join() === 'SYS0010,DMF0048_09,DMF0043_01,SCP9999');
    chk('subIds 없는 업무는 검사하지 않음', !('unknownScreens' in mk(plain.label, ['SCP9999'])));
    // 개선안 20261201195806_SELF: ui_design_split.csv meta_id 가 메뉴에 있으면 없는 화면에서 뺌(SYS0019 = SCM0016). meta_id 도 메뉴에 없으면 그대로 알림
    W('Doc/tobefacts/db/menu.csv', 'mnu_id,uppr_mnu_id,mnu_desc\r\nSYS0010,Admin,Code\r\nscm0016,Admin,Batch Log\r\n');
    W('tools/Harness/rules/ui_design_split.csv', '﻿id,page_key,asis_class_drop,sheet_drop,meta_id,asis_id,capture_id,note,decided_at\r\nDMF0043,"a,b",,,,,,"x, y",2026-11-30\r\nsys0019,,,,SCM0016,,,Batch Log,2026-11-30\r\nSYS0020,,,,SCM9998,,,SMS,2026-11-30\r\n');
    const a3 = mk(item.label, ['SYS0010', 'SYS0019', 'SYS0020', 'SYS0021']); chk('meta_id 가 메뉴에 있는 화면은 unknownScreens 에서 뺌', saved(a3).join() === 'SYS0020,SYS0021', String(saved(a3)));
    W('tools/Harness/rules/ui_design_split.csv', 'id,page_key,capture_id,note\r\nSYS0019,,SYS0018,x\r\n'); const a4 = mk(item.label, ['SYS0019']); chk('meta_id 열이 없으면 종전과 같음', saved(a4).join() === 'SYS0019', String(saved(a4)));
    W('Doc/tobefacts/db/menu.csv', 'a,b\r\n1,2\r\n'); const a2 = mk(item.label, ['SCP9999']); chk('mnu_id 열이 없는 menu.csv = 빈 목록', saved(a2).length === 0);
    const src = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); const ut = new Function('return ' + /function unknownText\(job\) \{.*\}/.exec(src)[0])();
    chk('VMW 메뉴에 없는 화면 알림 글', ut(a1) === ' · 사내 메뉴에 없는 화면 2개: DMF0048_09, SCP9999. 화면 대응표 TO-BE ID 확인' && ut(a0) === '' && ut({}) === '' && src.includes('${unknownText(job)}${missText(job)}` });'), ut(a1)); }
  // 실제 정의: quick.json 체인의 작업이 steps.json 에 있고 보완 항목이 있음
  const q = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8')); const items = q.groups.flatMap(g => g.items || []); const real = items.find(x => x.chainId === 'uidesign');
  const st = fs.readFileSync(path.join(dir, 'steps.json'), 'utf8');
  chk('quick.json 업무 = 8단계, 화면 단위, 일괄', !!real && real.batch === true && !real.unit && real.steps.length === 8);
  // 2026-12-01 자료 찾기 생성기: 준비 바로 다음, 실패해도 체인이 이어지는 선택 단계
  chk('자료 찾기(UD.lookup) = 준비 다음 선택 단계, AI 단계 앞', !!real && real.steps[0].task === 'UD.prep' && real.steps[1].task === 'UD.lookup' && real.steps[1].optional === true && !!real.steps[2].claude);
  { let lk = null; JSON.stringify(JSON.parse(st), (k, v) => { if (v && v.id === 'UD.lookup') lk = v; return v; }); chk('자료 찾기 작업 정의 = 생성기 파일, 화면 ID 입력', !!lk && lk.kind === 'python' && lk.script === '${root}/tools/Docs/ui_design_lookup.py' && lk.args.join() === '${input:ids}' && lk.inputs.some(i => i.name === 'ids')); }
  chk('체인 작업이 steps.json 에 있음', !!real && real.steps.filter(s => s.task).every(s => st.includes('"id": "' + s.task + '"')));
  chk('보완 항목이 있음', !!real && real.steps.filter(s => s.repair).every(s => items.some(x => x.label === s.repair.claudeOf && x.kind === 'claude')));
  const jh = require(path.join(dir, 'jobs')).html({ root, vibeDir, extDir: dir, language: 'ko' });
  chk('VMW 화면: 화면 업무 입력 칸 자리, 입력값 전송', jh.includes('id="jinScr"') && jh.includes('inputs:jinOut(),'));
  // 2026-11-30 실행 중 작업 줄: 다른 작업을 시작해도 먼저 돌던 작업이 보임
  chk('VMW 화면: 실행 중 작업 줄과 전환', jh.includes('id="runBar"') && jh.includes('function paintRunBar()') && /paintJob\(\); paintRunBar\(\);/.test(jh) && /type:'openJob',id:e\.dataset\.j/.test(jh));
  { const src = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8'); chk('작업 목록 = 실행 중 화면과 단계 포함(jobItems)', /function jobItems\(\)/.test(src) && !/items: jr\.list\(30\)/.test(src)); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
