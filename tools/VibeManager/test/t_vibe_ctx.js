// t_vibe_ctx.js : 맥락 해석기 vibe-ctx.js 시험 (VM 멀티 프로젝트 P1, 개선안 20261202133646_SELF_2, 2026-12-02)
//   사용: node test/t_vibe_ctx.js [VibeManager 폴더]
//   종전 계산 = extension.js findRoot(57~66줄) + pathsLegacy(80~94줄) 사본. VS Code API 대신 설정 객체·작업 폴더 배열을 인자로 받음
//   설정 = package.json contributes.configuration 기본값(사용자·워크스페이스 설정은 읽지 않음, 시험 결과가 PC 설정에 따라 바뀌지 않게)
//   실제 ~/.vibe-manager/projects.json, 환경변수 VIBE_PROJECT 는 읽지 않음(registryHome = 임시 폴더, env = 사례마다 지정)
//   Claude CLI 는 찾지 않음(resolveClaude = 고정 값). 임시 폴더는 끝에 지움
//   사례
//     C1 NSCM 저장소 + vibe/project.json legacy-in-repo = 종전 35키와 같음
//     C2 project.json 없음 = 종전 계산
//     C3 VIBE_PROJECT 가 가리키는 임시 폴더 우선(projectRoot 설정, VM 프로젝트 목록보다 앞)
//     C4 하위 폴더에서 위로 올라가 project.json 찾기
//     C5 projectRoot 설정이 있으면 설정 우선(위로 올라가기보다 앞)
//     C6 project.json 구문 오류 = 종전 계산 + 경고
//     C7 목록 파일(projects.json)의 lastSelected·selected 는 해석에 쓰지 않음. 목록은 VIBE_PROJECT id → 루트 변환에만 씀(개선안 20261202171744_SELF)
//     L1 경량 함수(projectRoot, toolsRoot, harnessFile, loadHarness, screenIdRule) NSCM 값 = 종전 경로
//     L2 경량 함수 VIBE_PROJECT, 위로 찾기, 다른 layout, 정규식 오류
//     H1 NSCM loadHarness = harness.json 1개 그대로 / H2 non-legacy = 기본값 파일 + vibe/harness.json 키 단위 덮어쓰기
//     H4 readHarnessOf, docPathsLocal = H1, H2 와 같은 값(루트 지정, 기억 안 함)
//     H5 harness.json 경로 키의 상대 값 = 프로젝트 루트 기준 절대 경로, 그 밖의 값은 그대로
//     P1 경량 5함수 JS 값 = Python tools/Harness/vibe_ctx.py 값(7사례)
//     T1 resolve 1,000회 소요와 종전 계산 1,000회 소요 출력(TIME 줄)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const VM = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const REPO = path.resolve(VM, '..', '..');
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };

let vc;
try { vc = require(path.join(VM, 'vibe-ctx.js')); } catch (e) { console.log('LOAD_FAIL vibe-ctx.js ' + e.message); process.exit(1); }

// ── 설정: package.json 기본값 + 사례별 덮어쓰기 ──
const pkg = JSON.parse(fs.readFileSync(path.join(VM, 'package.json'), 'utf8').replace(/^\uFEFF/, ''));
const pkgProps = [].concat(pkg.contributes.configuration).reduce((a, x) => Object.assign(a, (x && x.properties) || {}), {});
function mkCfg(over) {
  over = over || {};
  return { get(key) { if (Object.prototype.hasOwnProperty.call(over, key)) return over[key]; const p = pkgProps['vibeManager.' + key]; return p && Object.prototype.hasOwnProperty.call(p, 'default') ? p.default : undefined; } };
}
const EXT = path.join(os.tmpdir(), 'vm_ext_stub');
const CLAUDE_STUB = { file: 'claude-stub', ver: '' };
const resolveClaude = () => CLAUDE_STUB;

// ── 종전 계산(extension.js 57~66, 80~94줄, workbench.js 320~324줄 docPaths) ──
function normDrive(p) { return typeof p === 'string' ? p.replace(/^([a-z]):/, (m, d) => d.toUpperCase() + ':') : p; }
function docPaths(root) {
  let h = {}; try { h = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^\uFEFF/, '')) || {}; } catch { }
  const rel = (h.paths && h.paths.checklistDir) || h.checklistDir || 'Doc/UI_CHECKLIST';
  return { checklist: path.isAbsolute(rel) ? rel : path.join(root, rel) };
}
function legacyPaths(c, wsList) {
  const ws = wsList.map(f => ({ uri: { fsPath: f } }));
  const findRoot = () => {
    let root = (c.get('projectRoot') || '').trim();
    if (root && fs.existsSync(root)) return root;
    const hit = ws.find(f => fs.existsSync(path.join(f.uri.fsPath, c.get('toolsDir') || 'tools/AsisFacts')));
    if (hit) return hit.uri.fsPath;
    for (const f of ws) { let d = f.uri.fsPath; for (let i = 0; i < 3; i++) { if (fs.existsSync(path.join(d, 'tools', 'AsisFacts'))) return d; d = path.dirname(d); } }
    const def = process.platform === 'win32' ? 'C:\\Projects\\NSCM' : path.join(process.env.HOME || '', 'Projects', 'NSCM');
    return fs.existsSync(def) ? def : (ws[0] ? ws[0].uri.fsPath : '');
  };
  const root = normDrive(findRoot());
  const abs = p => (!p ? '' : path.isAbsolute(p) ? p : path.join(root, p));
  return {
    root, toolsDir: abs(c.get('toolsDir') || 'tools/AsisFacts'), harnessDir: abs(c.get('harnessDir') || 'tools/Harness'),
    outDir: abs(c.get('outDir') || 'Doc/asisfacts'), tobeDir: abs(c.get('tobeDir') || 'nscm-fe'), tobeOutDir: abs(c.get('tobeOutDir') || 'Doc/tobefacts'),
    rulesDir: abs(c.get('rulesDir') || 'tools/Harness/rules'), gapDir: abs(c.get('gapDir') || 'Doc/gap'), genDir: abs(c.get('genDir') || 'Doc/gen'),
    vibeDir: path.join(root, '.vibe'), extDir: EXT, promptsDir: path.join(abs(c.get('harnessDir') || 'tools/Harness'), 'prompts'),
    dbconnDir: abs(c.get('dbconnDir') || 'tools/DbConn'), reconDir: abs(c.get('reconDir') || 'tools/Recon'), e2eDir: abs(c.get('e2eDir') || 'tools/E2E'), dbOutDir: abs('Doc/db'), reconOutDir: abs('Doc/recon'), e2eOutDir: abs('Doc/e2e'), goldenDir: abs('Doc/golden'), checklistDir: (() => { try { return docPaths(root).checklist; } catch { return abs('Doc/UI_CHECKLIST'); } })(),
    python: c.get('pythonCommand') || 'python', powershell: c.get('powershell') || 'powershell', node: c.get('nodeCommand') || 'node', claude: (() => { const s = (c.get('claudeCommand') || '').trim(); return s && s !== 'claude' ? s : resolveClaude().file; })(), claudeModelSet: c.get('claudeModel') || '', planModel: c.get('planModel') || '', modelList: Array.isArray(c.get('modelList')) ? c.get('modelList') : [], get claudeModel() { return require(path.join(__dirname, '..', 'model-list')).defaultModel(this); }, /* 2026-12-08 */ permissionMode: c.get('defaultPermissionMode') || 'bypassPermissions',
    language: (c.get('language') === 'ko' ? 'ko' : 'en'),
    claudeDelay: Number(c.get('claudeStartupDelayMs') || 6000), agentDriver: c.get('agentDriver') || 'claude-cli', agentModel: require(path.join(__dirname, '..', 'model-list')).defaultModel({ claudeModelSet: c.get('agentModel'), modelList: c.get('modelList') }),
    excludeScreens: (c.get('excludeScreenPatterns') || []).map(s => new RegExp(s)), envFiles: c.get('envFiles') || [],
    verifyDir: abs((() => { try { return JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^\uFEFF/, '')).verifyDir || ''; } catch { return ''; } })() || 'Doc/verify'),
    beDir: abs(c.get('beDir') || 'nscm-be')
  };
}
// 비교용 직렬화(RegExp = source)
const ser = v => JSON.stringify(v, (k, x) => (x instanceof RegExp ? 're:' + x.source : x));
function diffKeys(a, b) {
  const keys = [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k => k !== 'project');
  return keys.filter(k => ser(a[k]) !== ser(b[k])).map(k => `${k}: 해석기=${ser(a[k])} 종전=${ser(b[k])}`);
}

// ── 임시 폴더 ──
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't_vibe_ctx_'));
const REG_EMPTY = path.join(TMP, 'home_empty'); fs.mkdirSync(REG_EMPTY);
const mk = (...p) => { const d = path.join(TMP, ...p); fs.mkdirSync(d, { recursive: true }); return d; };
const writePj = (root, data) => { mk(path.relative(TMP, root), 'vibe'); fs.writeFileSync(path.join(root, 'vibe', 'project.json'), typeof data === 'string' ? data : JSON.stringify(data, null, 2)); };
const PJ = id => ({ id, name: id, kind: 'conversion', layout: 'legacy-in-repo', paths: {} });
const sameRoot = (a, b) => (process.platform === 'win32' ? path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase() : path.resolve(a) === path.resolve(b));
const run = (o) => vc.resolve(Object.assign({ extensionPath: EXT, resolveClaude, env: {}, registryHome: REG_EMPTY }, o));

try {
  // C1 NSCM 저장소 + project.json legacy-in-repo
  {
    const pjFile = path.join(REPO, 'vibe', 'project.json');
    let pj = null; try { pj = JSON.parse(fs.readFileSync(pjFile, 'utf8').replace(/^\uFEFF/, '')); } catch { }
    ok(pj && pj.layout === 'legacy-in-repo', `C1 준비: ${pjFile} layout=${pj && pj.layout}`);
    const c = mkCfg(); const r = run({ cfg: c, workspaceFolders: [{ uri: { fsPath: REPO } }] }); const L = legacyPaths(c, [REPO]);
    const keys = Object.keys(r).filter(k => k !== 'project');
    ok(Object.keys(L).length === 37 && keys.length === 37, `C1 키 수 해석기 ${keys.length}, 종전 ${Object.keys(L).length} (기대 37 = 35 + verifyDir, beDir)`);
    const d = diffKeys(r, L);
    ok(d.length === 0, `C1 NSCM 저장소 35키 종전 값과 같음 (차이 ${d.length}${d.length ? ': ' + d.slice(0, 3).join(' | ') : ''})`);
    ok(r.project.source === 'walkup' && r.project.id === 'NSCM' && path.resolve(r.project.file) === path.resolve(pjFile), `C1 출처=${r.project.source} id=${r.project.id} file=${r.project.file}`);
    ok(r.project.warnings.length === 0, `C1 경고 0 (${r.project.warnings.length})`);
  }
  // C2 project.json 없음 = 종전 계산
  {
    const A = mk('c2_noproj'); mk('c2_noproj', 'tools', 'AsisFacts');
    const c = mkCfg(); const r = run({ cfg: c, workspaceFolders: [A] }); const L = legacyPaths(c, [A]);
    const d = diffKeys(r, L);
    ok(r.project.source === 'legacy' && r.root === normDrive(A), `C2 출처=${r.project.source} root=${r.root}`);
    ok(d.length === 0, `C2 project.json 없음 = 종전 계산 35키 같음 (차이 ${d.length}${d.length ? ': ' + d.slice(0, 3).join(' | ') : ''})`);
    ok(r.project.file === '' && r.project.id === 'NSCM' && r.project.layout === 'legacy-in-repo', `C2 project 기본값 file='' id=${r.project.id} layout=${r.project.layout}`);
  }
  // C3 VIBE_PROJECT 우선
  {
    const B = mk('c3_env'); writePj(B, PJ('ENVP'));
    const S = mk('c3_setting'); writePj(S, PJ('SETP'));
    const home = mk('c3_home'); mk('c3_home', '.vibe-manager');
    const G = mk('c3_reg'); writePj(G, PJ('REGP'));
    fs.writeFileSync(path.join(home, '.vibe-manager', 'projects.json'), JSON.stringify({ selected: 'REGP', projects: [{ id: 'REGP', root: G }] }));
    const r = run({ cfg: mkCfg({ projectRoot: S }), workspaceFolders: [REPO], env: { VIBE_PROJECT: B }, registryHome: home });
    ok(r.project.source === 'env:VIBE_PROJECT' && r.root === normDrive(B) && r.project.id === 'ENVP', `C3 VIBE_PROJECT 폴더 우선 출처=${r.project.source} id=${r.project.id}`);
    ok(r.harnessDir === path.join(normDrive(B), 'tools/Harness') && r.vibeDir === path.join(normDrive(B), '.vibe'), `C3 경로가 VIBE_PROJECT 폴더 기준 harnessDir=${r.harnessDir}`);
    const r2 = run({ cfg: mkCfg(), workspaceFolders: [REPO], env: { VIBE_PROJECT: path.join(B, 'vibe', 'project.json') } });
    ok(r2.root === normDrive(B) && r2.project.source === 'env:VIBE_PROJECT', `C3 VIBE_PROJECT = project.json 파일 경로도 같은 폴더 root=${r2.root}`);
    const r3 = run({ cfg: mkCfg(), workspaceFolders: [REPO], env: { VIBE_PROJECT: path.join(TMP, 'c3_none') } });
    ok(r3.project.source === 'walkup' && r3.project.warnings.some(w => /VIBE_PROJECT/.test(w)), `C3 VIBE_PROJECT 폴더 없음 = 다음 순서 + 경고 (출처=${r3.project.source}, 경고 ${r3.project.warnings.length})`);
  }
  // C4 하위 폴더에서 위로 올라가기
  {
    const W = mk('c4_walk'); writePj(W, PJ('WALK')); const deep = mk('c4_walk', 'a', 'b', 'c');
    const r = run({ cfg: mkCfg(), workspaceFolders: [deep] });
    ok(r.project.source === 'walkup' && r.root === normDrive(W) && r.project.id === 'WALK', `C4 하위 폴더 a/b/c 에서 위로 올라가 찾음 root=${r.root} 출처=${r.project.source}`);
    const r2 = run({ cfg: mkCfg(), workspaceFolders: [], cwd: deep });
    ok(r2.project.source === 'walkup' && r2.root === normDrive(W), `C4 작업 폴더 없음 = cwd 에서 위로 root=${r2.root}`);
  }
  // C5 projectRoot 설정 우선
  {
    const D = mk('c5_setting'); writePj(D, PJ('SETD'));
    const deep = path.join(TMP, 'c4_walk', 'a', 'b', 'c');
    const r = run({ cfg: mkCfg({ projectRoot: D }), workspaceFolders: [deep] });
    ok(r.project.source === 'setting:projectRoot' && r.root === normDrive(D) && r.project.id === 'SETD', `C5 projectRoot 설정이 위로 올라가기보다 앞 출처=${r.project.source} id=${r.project.id}`);
    const N = mk('c5_setting_nopj'); mk('c5_setting_nopj', 'tools', 'AsisFacts');
    const c = mkCfg({ projectRoot: N }); const r2 = run({ cfg: c, workspaceFolders: [REPO] }); const L = legacyPaths(c, [REPO]);
    const d = diffKeys(r2, L);
    ok(r2.project.source === 'setting:projectRoot' && d.length === 0, `C5 projectRoot(project.json 없음) = 종전 계산 35키 같음 (차이 ${d.length}${d.length ? ': ' + d.slice(0, 3).join(' | ') : ''})`);
  }
  // C6 project.json 구문 오류
  {
    const E = mk('c6_bad'); mk('c6_bad', 'tools', 'AsisFacts'); writePj(E, '{ "id": "BAD", ');
    const c = mkCfg(); const r = run({ cfg: c, workspaceFolders: [E] }); const L = legacyPaths(c, [E]);
    const d = diffKeys(r, L);
    ok(r.project.source === 'legacy' && r.root === normDrive(E), `C6 구문 오류 = 종전 계산 출처=${r.project.source} root=${r.root}`);
    ok(d.length === 0, `C6 35키 종전 값과 같음 (차이 ${d.length}${d.length ? ': ' + d.slice(0, 3).join(' | ') : ''})`);
    ok(r.project.warnings.length === 1 && /구문 오류/.test(r.project.warnings[0]), `C6 경고 1줄: ${r.project.warnings[0] || '(없음)'}`);
    ok(r.project.id === 'NSCM' && r.project.file === '', `C6 project 기본값(id=${r.project.id}, file='${r.project.file}')`);
    let threw = false; try { run({ cfg: mkCfg({ projectRoot: E }), workspaceFolders: [] }); } catch { threw = true; }
    ok(!threw, 'C6 projectRoot 가 구문 오류 폴더여도 예외 없음');
  }
  // C7 목록 파일 lastSelected·selected 는 해석에 쓰지 않음
  {
    const home = mk('c7_home'); mk('c7_home', '.vibe-manager');
    const G = mk('c7_reg'); writePj(G, PJ('REG7')); const S = mk('c7_setting'); writePj(S, PJ('SET7'));
    fs.writeFileSync(path.join(home, '.vibe-manager', 'projects.json'), JSON.stringify({ selected: 'REG7', lastSelected: 'REG7', projects: [{ id: 'REG7', root: G }] }));
    const r = run({ cfg: mkCfg({ projectRoot: S }), workspaceFolders: [REPO], registryHome: home });
    ok(r.project.source === 'setting:projectRoot' && r.project.id === 'SET7', `C7 목록 선택 안 씀 = projectRoot 설정 출처=${r.project.source} id=${r.project.id}`);
    const r1 = run({ cfg: mkCfg(), workspaceFolders: [REPO], registryHome: home });
    ok(r1.project.source === 'walkup' && r1.root === normDrive(REPO), `C7 목록 선택 안 씀 = 위로 찾기 출처=${r1.project.source} root=${r1.root}`);
    const r2 = run({ cfg: mkCfg({ projectRoot: S }), workspaceFolders: [REPO], registryHome: home, env: { VIBE_PROJECT: 'SET7_NONE_ID' } });
    ok(r2.project.source === 'setting:projectRoot' && r2.project.warnings.some(w => /VIBE_PROJECT/.test(w)), `C7 VIBE_PROJECT 가 목록에 없는 id = 다음 순서 + 경고(출처=${r2.project.source})`);
    const r3 = run({ cfg: mkCfg(), workspaceFolders: [REPO], registryHome: home, env: { VIBE_PROJECT: 'REG7' } });
    ok(r3.project.source === 'env:VIBE_PROJECT' && r3.project.id === 'REG7', `C7 VIBE_PROJECT = 목록 id 로 찾음 출처=${r3.project.source}`);
  }
  // C8 VS Code 설정 분류표(개선안 20261204194547_SELF, 플랜 3.6절). 분류표 행 수 = package.json 설정 수, 프로젝트 값 = 코드 PROJECT_SETTINGS
  {
    const csvFile = path.join(REPO, 'Doc', 'vm_multi_project', 'p6', 'settings_class.csv');
    let rows = []; try { rows = fs.readFileSync(csvFile, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split(',')); } catch { }
    const pkgKeys = Object.keys(pkgProps);
    const csvKeys = rows.map(r => r[0]);
    const missing = pkgKeys.filter(k => !csvKeys.includes(k)); const extra = csvKeys.filter(k => !pkgKeys.includes(k));
    ok(rows.length === pkgKeys.length && missing.length === 0 && extra.length === 0, `C8 분류표 행 ${rows.length} = package.json 설정 ${pkgKeys.length} (없음 ${missing.join(',') || 0}, 남음 ${extra.join(',') || 0})`);
    const bad = rows.filter(r => { const c = vc.settingClass(r[0]); return (r[1] === '프로젝트 값' ? 'project' : r[1] === '도구 실행값' ? 'tool' : '?') !== c.cls || (r[2] || '') !== c.pjKey; }).map(r => r[0]);
    ok(bad.length === 0 && rows.filter(r => r[1] === '프로젝트 값').length === Object.keys(vc.PROJECT_SETTINGS).length, `C8 분류표 = 코드 분류(어긋남 ${bad.length}${bad.length ? ': ' + bad.join(',') : ''}, 프로젝트 값 ${Object.keys(vc.PROJECT_SETTINGS).length})`);
    // 다른 layout = project.json 값 우선, 없으면 VS Code 설정. legacy-in-repo = VS Code 설정 그대로
    const O = mk('c8_other'); writePj(O, { id: 'O8', layout: 'tools-outside', paths: { gen: 'G8' }, excludeScreenPatterns: ['^ZZ\\d+', '('], envFiles: ['a.env', 3] });
    const c = mkCfg({ genDir: 'VSC/gen', excludeScreenPatterns: ['^VSC'], envFiles: ['vsc.json'] });
    const r = run({ cfg: c, workspaceFolders: [O] });
    ok(r.genDir === path.join(normDrive(O), 'G8') && ser(r.excludeScreens) === '["re:^ZZ\\\\d+"]' && ser(r.envFiles) === '["a.env"]', `C8 다른 layout project.json 우선 genDir=${r.genDir} excludeScreens=${ser(r.excludeScreens)} envFiles=${ser(r.envFiles)}`);
    ok(r.project.warnings.some(w => /excludeScreenPatterns 정규식 오류/.test(w)), `C8 정규식 오류 경고 ${r.project.warnings.length}줄`);
    const O2 = mk('c8_other_nokey'); writePj(O2, { id: 'O9', layout: 'tools-outside' });
    const r2 = run({ cfg: c, workspaceFolders: [O2] });
    ok(ser(r2.excludeScreens) === '["re:^VSC"]' && ser(r2.envFiles) === '["vsc.json"]', `C8 project.json 키 없음 = VS Code 설정 excludeScreens=${ser(r2.excludeScreens)} envFiles=${ser(r2.envFiles)}`);
    const Lg = mk('c8_legacy'); writePj(Lg, Object.assign(PJ('L8'), { excludeScreenPatterns: ['^ZZ'], envFiles: ['x'] }));
    const r3 = run({ cfg: c, workspaceFolders: [Lg] });
    ok(ser(r3.excludeScreens) === '["re:^VSC"]' && ser(r3.envFiles) === '["vsc.json"]' && r3.genDir === path.join(normDrive(Lg), 'VSC/gen'), `C8 legacy-in-repo = 종전 계산(VS Code 설정) excludeScreens=${ser(r3.excludeScreens)}`);
    // JS·Python resolve 대조(개선안 20261204203205_SELF). 같은 설정 값, 같은 폴더 4사례. O3 = project.json 빈 배열, 배열 아닌 값
    const O3 = mk('c8_other_empty'); writePj(O3, { id: 'O10', layout: 'tools-outside', excludeScreenPatterns: [], envFiles: 'a.env' });
    const dirs = [O, O2, Lg, O3]; const over = { genDir: 'VSC/gen', excludeScreenPatterns: ['^VSC'], envFiles: ['vsc.json'] };
    const py = `import sys, json\nsys.path.insert(0, sys.argv[1])\nimport vibe_ctx as v\nout = []\nfor d in json.loads(sys.argv[2]):\n    r = v.resolve(cfg=json.loads(sys.argv[3]), workspace_folders=[d], env={}, registry_home=sys.argv[4])\n    out.append({'excludeScreens': [x.pattern for x in r['excludeScreens']], 'envFiles': r['envFiles'], 'reWarn': len([w for w in r['project']['warnings'] if 'excludeScreenPatterns 정규식 오류' in w])})\nsys.stdout.write(json.dumps(out, ensure_ascii=False))\n`;
    const pyCmd = mkCfg().get('pythonCommand') || 'python';
    const sp = require('child_process').spawnSync(pyCmd, ['-c', py, path.join(REPO, 'tools', 'Harness'), JSON.stringify(dirs), JSON.stringify(over), REG_EMPTY], { encoding: 'utf8', timeout: 30000, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    let pyOut = null; try { pyOut = JSON.parse(sp.stdout); } catch { }
    const diffs = [];
    if (Array.isArray(pyOut)) dirs.forEach((dir, i) => {
      const j = run({ cfg: mkCfg(over), workspaceFolders: [dir] }); const p = pyOut[i] || {};
      const jv = { excludeScreens: j.excludeScreens.map(x => x.source), envFiles: j.envFiles, reWarn: j.project.warnings.filter(w => /excludeScreenPatterns 정규식 오류/.test(w)).length };
      for (const k of Object.keys(jv)) if (JSON.stringify(jv[k]) !== JSON.stringify(p[k])) diffs.push(`${path.basename(dir)} ${k}: JS=${JSON.stringify(jv[k])} Python=${JSON.stringify(p[k])}`);
    });
    ok(Array.isArray(pyOut) && pyOut.length === dirs.length && diffs.length === 0, `C8 JS·Python resolve excludeScreens, envFiles ${dirs.length}사례 차이 ${Array.isArray(pyOut) ? diffs.length : '(Python 실행 실패 ' + String(sp.stderr || (sp.error && sp.error.message) || '').split('\n').slice(-2).join(' ') + ')'}${diffs.length ? ': ' + diffs.join(' | ') : ''}`);
  }
  // C9 agentModel 설정이 비면 목록 modelList 의 최상위 Opus, 목록도 비면 opus 별칭(R492)
  {
    const am = over => run({ cfg: mkCfg(over), workspaceFolders: [REPO] }).agentModel;
    const list = [{ id: 'claude-opus-5-5' }, { id: 'claude-opus-9-1' }, { id: 'claude-sonnet-9-9' }, { id: 'opus' }];
    const v = [am({ agentModel: '', modelList: list }), am({ agentModel: '', modelList: [] }), am({ agentModel: 'sonnet', modelList: list })];
    ok(v[0] === 'claude-opus-9-1', `C9 설정 비움 = 목록 최상위 Opus ${v[0]}`);
    ok(v[1] === 'opus', `C9 설정, 목록 비움 = opus 별칭 ${v[1]}`);
    ok(v[2] === 'sonnet', `C9 설정 있으면 그 값 ${v[2]}`);
    // JS·Python resolve 대조(개선안 20261213143344_SELF). 같은 3사례
    const cases = [{ agentModel: '', modelList: list }, { agentModel: '', modelList: [] }, { agentModel: 'sonnet', modelList: list }];
    const py = `import sys, json\nsys.path.insert(0, sys.argv[1])\nimport vibe_ctx as v\nsys.stdout.write(json.dumps([v.resolve(cfg=c, workspace_folders=[sys.argv[3]], env={})['agentModel'] for c in json.loads(sys.argv[2])]))\n`;
    const sp = require('child_process').spawnSync(mkCfg().get('pythonCommand') || 'python', ['-c', py, path.join(REPO, 'tools', 'Harness'), JSON.stringify(cases), REPO], { encoding: 'utf8', timeout: 30000, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    let pv = null; try { pv = JSON.parse(sp.stdout); } catch { }
    const d = Array.isArray(pv) ? v.map((x, i) => x === pv[i] ? '' : `${i + 1}: JS=${x} Python=${pv[i]}`).filter(Boolean) : null;
    ok(d && d.length === 0, `C9 JS·Python agentModel 3사례 차이 ${d ? d.length + (d.length ? ' ' + d.join(' | ') : '') : '(Python 실행 실패 ' + String(sp.stderr || (sp.error && sp.error.message) || '').split('\n').slice(-2).join(' ') + ')'}`);
  }
  // L1 경량 함수 NSCM 값 = 종전 경로(저장소 루트, tools/Harness/harness.json)
  {
    vc.liteReset();
    const hf = path.join(REPO, 'tools', 'Harness', 'harness.json');
    // 2026-12-16 VMO 20261213154425_SELF: harness.json 경로 키가 상대 값이라 원문 대신 루트 기준으로 푼 값과 비교
    let hj = null; try { hj = vc.absHarnessPaths(JSON.parse(fs.readFileSync(hf, 'utf8').replace(/^﻿/, '')), vc.projectRoot({}, REPO, REG_EMPTY)); } catch { }
    ok(vc.projectRoot({}, REPO, REG_EMPTY) === REPO && vc.projectRoot({}, TMP, REG_EMPTY) === REPO, `L1 projectRoot = 종전 루트 글자 cwd 저장소=${vc.projectRoot({}, REPO, REG_EMPTY)}, cwd 임시 폴더=${vc.projectRoot({}, TMP, REG_EMPTY)}`);
    ok(vc.toolsRoot({}, REPO, REG_EMPTY) === path.join(REPO, 'tools') && vc.harnessFile({}, REPO, REG_EMPTY) === hf, `L1 toolsRoot=${vc.toolsRoot({}, REPO, REG_EMPTY)} harnessFile=${vc.harnessFile({}, REPO, REG_EMPTY)}`);
    const h = vc.loadHarness({}, REPO, REG_EMPTY);
    ok(hj && JSON.stringify(h) === JSON.stringify(hj) && vc.loadHarness({}, REPO, REG_EMPTY) === h, `L1 loadHarness = harness.json 내용(키 ${Object.keys(h).length}), 두 번째 호출 같은 객체`);
    const sr = vc.screenIdRule({}, REPO, REG_EMPTY);
    ok(sr instanceof RegExp && sr.test('DMF0004') && !sr.test('XYZ'), `L1 screenIdRule=${sr}`);
    const r = run({ cfg: mkCfg(), workspaceFolders: [REPO] });
    // 2026-12-03: 경량 함수는 저장소 루트를 이 파일 기준 글자 그대로 씀(종전 ROOT 와 같은 글자), resolve 는 드라이브 글자를 대문자로 바꿈.
    //   현재 폴더가 'c:\...'(소문자)이면 글자만 달라 실패했음(13:53, 13:55 run_all). 같은 경로인지만 봄
    ok(sameRoot(vc.projectRoot({}, REPO, REG_EMPTY), r.root) && sameRoot(vc.harnessFile({}, REPO, REG_EMPTY), path.join(r.harnessDir, 'harness.json')), `L1 경량 = resolve root·harnessDir (${r.root})`);
    vc.liteReset(); const p1 = vc.projectRoot(); ok(typeof p1 === 'string' && p1 === vc.projectRoot(), `L1 인자 없는 호출 기억 ${p1}`);
  }
  // L2 경량 함수 VIBE_PROJECT, 위로 찾기, 다른 layout
  const LA = mk('l2_other'); writePj(LA, { id: 'LA', layout: 'tools-outside', paths: { tools: 'tl', harness: 'hz' }, screenId: '^[A-Z]{3}\\d{4}$' });
  mk('l2_other', 'hz'); fs.writeFileSync(path.join(LA, 'hz', 'harness.json'), JSON.stringify({ a: 1, f: 1.5, paths: { checklistDir: 'X' } }));
  const LB = mk('l2_legacy'); writePj(LB, PJ('LB')); const LBdeep = mk('l2_legacy', 'a', 'b');
  const LBAD = mk('l2_badre'); writePj(LBAD, { id: 'LBAD', screenId: '(' });
  {
    ok(vc.projectRoot({ VIBE_PROJECT: LA }, REPO, REG_EMPTY) === normDrive(LA), `L2 VIBE_PROJECT 폴더 = ${vc.projectRoot({ VIBE_PROJECT: LA }, REPO, REG_EMPTY)}`);
    ok(vc.projectRoot({}, LBdeep, REG_EMPTY) === normDrive(LB), `L2 위로 찾기 a/b = ${vc.projectRoot({}, LBdeep, REG_EMPTY)}`);
    ok(vc.toolsRoot({}, LA, REG_EMPTY) === path.join(normDrive(LA), 'tl') && vc.harnessFile({}, LA, REG_EMPTY) === path.join(normDrive(LA), 'hz', 'harness.json'), `L2 다른 layout toolsRoot=${vc.toolsRoot({}, LA, REG_EMPTY)} harnessFile=${vc.harnessFile({}, LA, REG_EMPTY)}`);
    ok(vc.loadHarness({}, LA, REG_EMPTY).a === 1 && JSON.stringify(vc.loadHarness({}, LB, REG_EMPTY)) === '{}', 'L2 loadHarness 파일 있음 = 내용, 없음 = {}');
    ok(vc.screenIdRule({}, LB, REG_EMPTY) === null && vc.screenIdRule({}, LBAD, REG_EMPTY) === null && vc.screenIdRule({}, LA, REG_EMPTY).test('ABC1234'), 'L2 screenIdRule 없음 = null, 정규식 오류 = null');
  }
  // H1, H2 harness 기본값 + 프로젝트 덮어쓰기(개선안 20261204204054_SELF, 플랜 3.6절)
  const LV = mk('h2_vibe'); writePj(LV, { id: 'LV', layout: 'tools-outside', paths: { tools: 'tl' } });
  mk('h2_vibe', 'vibe'); fs.writeFileSync(path.join(LV, 'vibe', 'harness.json'), JSON.stringify({ repairScope: 'DB_FE', x: 1, llmReviewKinds: ['facts'], orch: { rerunMax: 9 } }));
  {
    // H1 NSCM(legacy-in-repo) = tools/Harness/harness.json 1개 그대로, 기본값 파일 키를 섞지 않음
    vc.liteReset();
    let hjRaw = null; try { hjRaw = JSON.parse(fs.readFileSync(path.join(REPO, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^﻿/, '')); } catch { }
    const hj = hjRaw && vc.absHarnessPaths(hjRaw, vc.projectRoot({}, REPO, REG_EMPTY));  // 2026-12-16 VMO 20261213154425_SELF: 루트 기준으로 푼 값과 비교
    const h = vc.loadHarness({}, REPO, REG_EMPTY);
    ok(hj && JSON.stringify(h) === JSON.stringify(hj) && vc.harnessFileOf(REPO) === path.join(REPO, 'tools', 'Harness', 'harness.json'), `H1 NSCM loadHarness = harness.json 1개 내용(키 ${Object.keys(h).length}), harnessFileOf 종전 경로`);
    // H2 non-legacy = 기본값 키 + vibe/harness.json 덮은 키. 객체 키(orch)는 안쪽 키 단위, 배열은 바꿈
    let dj = null; try { dj = JSON.parse(fs.readFileSync(vc.HARNESS_DEFAULT_FILE, 'utf8').replace(/^﻿/, '')); } catch { }
    const v = vc.loadHarness({}, LV, REG_EMPTY); const vf = path.join(normDrive(LV), 'vibe', 'harness.json');
    const keysOk = dj && Object.keys(dj).every(k => k in v) && Object.keys(dj.orch || {}).every(k => k in v.orch);
    ok(!!dj && keysOk && v.repairScope === 'DB_FE' && v.x === 1 && JSON.stringify(v.llmReviewKinds) === '["facts"]' && v.orch.rerunMax === 9 && v.orch.hotReload === dj.orch.hotReload
      && vc.harnessFile({}, LV, REG_EMPTY) === vf && vc.harnessFileOf(LV) === path.join(LV, 'vibe', 'harness.json') && dj.repairScope !== 'DB_FE',
      `H2 non-legacy 기본값 키 ${dj ? Object.keys(dj).length : 0}개 + 프로젝트 덮은 키 repairScope=${v.repairScope} x=${v.x} orch.rerunMax=${v.orch && v.orch.rerunMax} orch 키 ${v.orch ? Object.keys(v.orch).length : 0}, harnessFile=${vc.harnessFile({}, LV, REG_EMPTY)}`);
    // H3 harnessFileOf(resolve 결과) = harnessFile()(개선안 20261204204813_SELF). harnessDir, promptsDir 는 도구 폴더 그대로
    const rv = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: LV } }] });
    ok(vc.harnessFileOf(rv) === vc.harnessFile({}, LV, REG_EMPTY) && vc.harnessFileOf(JSON.parse(JSON.stringify(rv))) === vf, `H3 paths.harness 없음 harnessFileOf(resolve)=${vc.harnessFileOf(rv)}`);
    ok(rv.harnessDir === path.join(normDrive(LV), 'tl', 'Harness') && rv.promptsDir === path.join(rv.harnessDir, 'prompts'), `H3 도구 폴더 harnessDir=${rv.harnessDir} promptsDir=${rv.promptsDir}`);
    const LH = mk('h3_hz'); writePj(LH, { id: 'LH', layout: 'tools-outside', paths: { tools: 'tl', harness: 'hz' } });
    const rh = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: LH } }] });
    ok(vc.harnessFileOf(rh) === path.join(normDrive(LH), 'hz', 'harness.json') && vc.harnessFileOf(rh) === vc.harnessFile({}, LH, REG_EMPTY), `H3 paths.harness 있음 harnessFileOf(resolve)=${vc.harnessFileOf(rh)}`);
    const rn = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: REPO } }] });
    ok(sameRoot(vc.harnessFileOf(rn), path.join(REPO, 'tools', 'Harness', 'harness.json')), `H3 NSCM harnessFileOf(resolve) 종전 경로 ${vc.harnessFileOf(rn)}`);
    // H4 readHarnessOf(루트 글자 또는 resolve 결과) = loadHarness 와 같은 값, 기억 안 함(개선안 20261204204814_SELF)
    const rd = x => (typeof vc.readHarnessOf === 'function' ? vc.readHarnessOf(x) : null); const js = x => JSON.stringify(x);
    ok(js(rd(LV)) === js(v) && js(rd(rv)) === js(v), `H4 non-legacy readHarnessOf = 기본값 + 프로젝트 값 키 ${Object.keys(rd(rv) || {}).length}`);
    ok(js(rd(REPO)) === js(hj) && js(rd(rn)) === js(hjRaw && vc.absHarnessPaths(hjRaw, rn.root)), `H4 NSCM readHarnessOf = harness.json 1개 내용(키 ${Object.keys(rd(rn) || {}).length})`);
    ok(js(rd(LH)) === js(dj) && js(rd(LB)) === '{}', 'H4 프로젝트 파일 없음: non-legacy = 기본값, legacy = {}');
    const hzf = path.join(LH, 'hz', 'harness.json'); fs.mkdirSync(path.dirname(hzf), { recursive: true });
    const cl = o => { fs.writeFileSync(hzf, js(o)); return path.basename(vc.docPathsLocal(LH).checklist); };
    const c1 = cl({ checklistDir: 'CL1' }), c2 = cl({ paths: { checklistDir: 'CL2' } });
    ok(c1 === 'CL1' && c2 === 'CL2', `H4 docPathsLocal 프로젝트 값 우선, 파일 변경 바로 반영 ${c1} → ${c2}`);
    // 기본값 파일에 checklistDir 이 있을 때 프로젝트 값이 없으면 기본값을 씀
    const orig = fs.readFileSync; let c3 = '';
    fs.readFileSync = function (f) { return f === vc.HARNESS_DEFAULT_FILE ? js({ paths: { checklistDir: 'CLD' } }) : orig.apply(this, arguments); };
    try { c3 = cl({}); } finally { fs.readFileSync = orig; }
    ok(c3 === 'CLD', `H4 docPathsLocal 프로젝트 값 없음 = 기본값 파일 값 ${c3}`);
    // H5 경로 키의 상대 값 = 프로젝트 루트 기준 절대 경로. 절대 경로, 빈 값, 없는 키, 경로 키가 아닌 글자 = 그대로(개선안 20261213154423_SELF)
    const rootH = normDrive(LH);
    fs.writeFileSync(hzf, js({ feRoot: 'web', genOutDir: 'Doc/gen', beRoot: LB, gapDir: '', repairScope: 'DB_ONLY' }));
    vc.liteReset();
    const p1 = vc.loadHarness({}, LH, REG_EMPTY), p2 = rd(LH), p3 = rd(rh);
    const relOk = p => p.feRoot === path.join(rootH, 'web') && p.genOutDir === path.join(rootH, 'Doc', 'gen');
    const keepOk = p => p.beRoot === LB && p.gapDir === '' && !('verifyDir' in p) && p.repairScope === 'DB_ONLY';
    ok([p1, p2, p3].every(p => relOk(Object.assign({}, p, { feRoot: normDrive(p.feRoot), genOutDir: normDrive(p.genOutDir) }))), `H5 상대 경로 = 프로젝트 루트 기준 feRoot=${p1.feRoot}`);
    ok([p1, p2, p3].every(keepOk), `H5 절대 경로, 빈 값, 없는 키, 다른 키 그대로 beRoot=${p1.beRoot}`);
    vc.liteReset();
  }
  // P1 JS·Python 5함수 값 대조(tools/Harness/vibe_ctx.py)
  {
    const cases = [
      { n: 'NSCM 저장소', env: {}, cwd: REPO }, { n: 'NSCM 임시 폴더 cwd', env: {}, cwd: TMP },
      { n: 'VIBE_PROJECT 다른 layout', env: { VIBE_PROJECT: LA }, cwd: REPO }, { n: 'VIBE_PROJECT project.json 경로', env: { VIBE_PROJECT: path.join(LA, 'vibe', 'project.json') }, cwd: REPO },
      { n: '위로 찾기 legacy', env: {}, cwd: LBdeep }, { n: 'screenId 정규식 오류', env: {}, cwd: LBAD },
      { n: 'non-legacy 기본값 + vibe/harness.json', env: {}, cwd: LV }
    ];
    const py = `import sys, json\nsys.path.insert(0, sys.argv[1])\nimport vibe_ctx as v\nout = []\nfor c in json.loads(sys.argv[2]):\n    v._lite_reset()\n    e, d = c['env'], c['cwd']\n    r = v.screen_id_rule(e, d)\n    out.append({'projectRoot': v.project_root(e, d), 'toolsRoot': v.tools_root(e, d), 'harnessFile': v.harness_file(e, d), 'loadHarness': v.load_harness(e, d), 'screenIdRule': r.pattern if r is not None else None})\nsys.stdout.write(json.dumps(out, ensure_ascii=False))\n`;
    const pyCmd = mkCfg().get('pythonCommand') || 'python';
    const sp = require('child_process').spawnSync(pyCmd, ['-c', py, path.join(REPO, 'tools', 'Harness'), JSON.stringify(cases)], { encoding: 'utf8', timeout: 30000, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    let pyOut = null; try { pyOut = JSON.parse(sp.stdout); } catch { }
    ok(Array.isArray(pyOut) && pyOut.length === cases.length, `P1 Python 실행 ${pyCmd} 결과 ${pyOut ? pyOut.length : 0}/${cases.length}${pyOut ? '' : ' ' + String(sp.stderr || (sp.error && sp.error.message) || '').split('\n').slice(-2).join(' ')}`);
    const diffs = [];
    cases.forEach((c, i) => {
      vc.liteReset(); const r = vc.screenIdRule(c.env, c.cwd, REG_EMPTY);
      const js = { projectRoot: vc.projectRoot(c.env, c.cwd, REG_EMPTY), toolsRoot: vc.toolsRoot(c.env, c.cwd, REG_EMPTY), harnessFile: vc.harnessFile(c.env, c.cwd, REG_EMPTY), loadHarness: vc.loadHarness(c.env, c.cwd, REG_EMPTY), screenIdRule: r ? r.source : null };
      const p = pyOut && pyOut[i];
      for (const k of Object.keys(js)) if (!p || JSON.stringify(js[k]) !== JSON.stringify(p[k])) diffs.push(`${c.n} ${k}: JS=${JSON.stringify(js[k]).slice(0, 80)} Python=${p ? JSON.stringify(p[k]).slice(0, 80) : '(없음)'}`);
    });
    ok(pyOut && diffs.length === 0, `P1 JS·Python 5함수 ${cases.length}사례 값 차이 ${diffs.length}${diffs.length ? ': ' + diffs.slice(0, 3).join(' | ') : ''}`);
    vc.liteReset();
  }
  // K1 팩 목록 packList (개선안 20261204080747_SELF_2). NSCM 7축 없음 0, 시험 팩 5축, JS·Python pack_list 값 대조
  {
    const pl = vc.packList(run({ cfg: mkCfg(), workspaceFolders: [REPO] }));
    const miss = pl.filter(p => p.missing || p.error).map(p => p.axis);
    ok(pl.length === 7 && miss.length === 0, `K1 NSCM 팩 ${pl.length}축(기대 7), 없음·오류 ${miss.length}${miss.length ? ': ' + miss.join(', ') : ''}`);
    ok(pl.every(p => p.provides.length > 0) && pl.some(p => p.axis === 'asisLang' && p.dir === 'asis-lang'), `K1 NSCM provides 값 있음 ${pl.filter(p => p.provides.length).length}/7, 축 폴더 kebab`);
    const KP = mk('k1_pack');
    writePj(KP, { id: 'KP', layout: 'tools-outside', paths: { tools: 'tl' }, packs: { tobeFe: 'x1', asisDb: 'x2', tobeDb: 'x3', devMode: 'x4', tobeBe: 'nope' } });
    const wp = (rel, txt) => { const f = path.join(KP, 'tl', 'packs', rel, 'pack.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
    wp('tobe-fe/x1', JSON.stringify({ name: 'x1n', provides: ['a', 1, 'b'], skills: { required: ['s1'], recommended: ['s2'] }, members: [{}, {}] }));
    wp('asis-db/x2', JSON.stringify({ pack: 'x2p', skills: ['s3'], label: 'L2' }));
    wp('tobe-db/x3', '{ "name": '); wp('dev-mode/x4', '[1]');
    const kp = vc.packList(run({ cfg: mkCfg(), workspaceFolders: [], cwd: KP })); const by = Object.fromEntries(kp.map(p => [p.axis, p]));
    ok(by.tobeFe && by.tobeFe.file === path.join(normDrive(KP), 'tl', 'packs', 'tobe-fe', 'x1', 'pack.json') && by.tobeFe.name === 'x1n' && ser(by.tobeFe.provides) === '["a","b"]' && ser(by.tobeFe.skills) === '{"required":["s1"],"recommended":["s2"]}' && by.tobeFe.members === 2, `K1 다른 layout 도구 폴더, name, provides, skills, members ${ser(by.tobeFe)}`);
    ok(by.asisDb.name === 'x2p' && ser(by.asisDb.skills) === '{"required":["s3"],"recommended":[]}' && by.asisDb.label === 'L2' && by.asisDb.members === 0, `K1 pack 키 이름, skills 배열 ${ser(by.asisDb)}`);
    ok(by.tobeDb.error === '구문 오류' && !by.tobeDb.missing && by.devMode.error === '형식 오류', `K1 구문 오류 ${by.tobeDb.error}, 형식 오류 ${by.devMode.error}`);
    ok(by.tobeBe.missing === true && by.tobeBe.name === 'nope' && kp.map(p => p.axis).join(',') === 'tobeFe,asisDb,tobeDb,devMode,tobeBe', `K1 없음 표시 tobeBe missing=${by.tobeBe.missing}, 순서 ${kp.map(p => p.axis).join(',')}`);
    const C2 = path.join(TMP, 'c2_noproj');
    ok(vc.packList(run({ cfg: mkCfg(), workspaceFolders: [C2] })).length === 0, 'K1 packs 없음 = 빈 목록');
    // JS·Python 대조(같은 resolve 입력: NSCM 저장소, 시험 팩 폴더)
    const py = `import sys, json\nsys.path.insert(0, sys.argv[1])\nimport vibe_ctx as v\nout = []\nfor d in json.loads(sys.argv[2]):\n    out.append(v.pack_list(v.resolve(cfg={}, workspace_folders=[d], env={})))\nsys.stdout.write(json.dumps(out, ensure_ascii=False))\n`;
    const pyCmd = mkCfg().get('pythonCommand') || 'python';
    const sp = require('child_process').spawnSync(pyCmd, ['-c', py, path.join(REPO, 'tools', 'Harness'), JSON.stringify([REPO, KP])], { encoding: 'utf8', timeout: 30000, windowsHide: true, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }) });
    let pyOut = null; try { pyOut = JSON.parse(sp.stdout); } catch { }
    const js = [REPO, KP].map(d => vc.packList(run({ cfg: mkCfg(), workspaceFolders: [d] })));
    const diffs = [];
    if (Array.isArray(pyOut)) js.forEach((list, i) => { const pl2 = pyOut[i] || []; if (pl2.length !== list.length) diffs.push(`사례 ${i} 축 수 JS ${list.length} Python ${pl2.length}`); list.forEach((p, j) => { if (JSON.stringify(p) !== JSON.stringify(pl2[j])) diffs.push(`사례 ${i} ${p.axis}: JS=${JSON.stringify(p).slice(0, 120)} Python=${JSON.stringify(pl2[j] || null).slice(0, 120)}`); }); });
    ok(Array.isArray(pyOut) && diffs.length === 0, `K1 JS·Python 팩 목록 2사례(${js[0].length}+${js[1].length}축) 차이 ${Array.isArray(pyOut) ? diffs.length : '(Python 실행 실패 ' + String(sp.stderr || (sp.error && sp.error.message) || '').split('\n').slice(-2).join(' ') + ')'}${diffs.length ? ': ' + diffs.slice(0, 2).join(' | ') : ''}`);
  }
  // V1~V3 검증 폴더, BE 폴더(개선안 20261217230651_SELF)
  {
    const r = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: REPO } }] });
    ok(sameRoot(r.verifyDir, path.join(REPO, 'Doc', 'verify')) && sameRoot(r.beDir, path.join(REPO, 'nscm-be')), `V1 NSCM legacy verifyDir=${r.verifyDir} beDir=${r.beDir}`);
    const V = mk('v2_other'); writePj(V, { id: 'V2', layout: 'tools-outside', paths: { doc: 'docs', be: 'server' } });
    const r2 = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: V } }] });
    ok(sameRoot(r2.verifyDir, path.join(V, 'docs', 'verify')) && sameRoot(r2.beDir, path.join(V, 'server')), `V2 non-legacy paths.doc → <doc>/verify, paths.be: verifyDir=${r2.verifyDir} beDir=${r2.beDir}`);
    const V3 = mk('v3_other'); writePj(V3, { id: 'V3', layout: 'tools-outside', paths: { verify: 'chk' } });
    const r3 = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: V3 } }] });
    ok(sameRoot(r3.verifyDir, path.join(V3, 'chk')) && r3.beDir === '', `V3 non-legacy paths.verify 우선, paths.be 없음 = 빈 값: verifyDir=${r3.verifyDir} beDir='${r3.beDir}'`);
    // V4 FE 폴더(개선안 20261217235625_SELF): legacy = nscm-fe, non-legacy paths.fe 있음 = 그 값, 없음 = 빈 값
    const V4 = mk('v4_other'); writePj(V4, { id: 'V4', layout: 'tools-outside', paths: { fe: 'web' } });
    const r4 = run({ cfg: mkCfg(), workspaceFolders: [{ uri: { fsPath: V4 } }] });
    ok(sameRoot(r.tobeDir, path.join(REPO, 'nscm-fe')) && sameRoot(r4.tobeDir, path.join(V4, 'web')) && r3.tobeDir === '', `V4 tobeDir legacy=${r.tobeDir} paths.fe=${r4.tobeDir} paths.fe 없음='${r3.tobeDir}'`);
  }
  // T1 소요: resolve 1,000회 vs 종전 계산 1,000회 (NSCM 저장소, 같은 설정)
  {
    const N = 1000; const c = mkCfg(); const ws = [{ uri: { fsPath: REPO } }];
    run({ cfg: c, workspaceFolders: ws }); legacyPaths(c, [REPO]); // 첫 호출(디스크 캐시) 제외
    let t = process.hrtime.bigint(); for (let i = 0; i < N; i++) run({ cfg: c, workspaceFolders: ws }); const msR = Number(process.hrtime.bigint() - t) / 1e6;
    t = process.hrtime.bigint(); for (let i = 0; i < N; i++) legacyPaths(c, [REPO]); const msL = Number(process.hrtime.bigint() - t) / 1e6;
    console.log(`TIME resolve ${N}회 ${msR.toFixed(1)}ms (1회 ${(msR / N).toFixed(3)}ms) · 종전 계산 ${N}회 ${msL.toFixed(1)}ms (1회 ${(msL / N).toFixed(3)}ms) · 배율 ${(msR / msL).toFixed(2)} · ${new Date().toISOString()}`);
    ok(msR > 0 && msL > 0, `T1 소요 두 값 측정 resolve ${msR.toFixed(1)}ms, 종전 ${msL.toFixed(1)}ms`);
  }
} catch (e) {
  fails++; console.log('FAIL 예외 ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
} finally {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { }
}
console.log(fails ? `SOME FAIL  PASS ${passes}  FAIL ${fails}` : `ALL PASS  ${passes}`);
process.exit(fails ? 1 : 0);
