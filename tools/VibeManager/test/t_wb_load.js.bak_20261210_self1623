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
