// vibe-ctx.js : 프로젝트 맥락 해석기 (VM 멀티 프로젝트 P1, 개선안 20261202133644_SELF_2, 2026-12-02)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.5절. VS Code API 를 부르지 않는다. 설정 읽기는 인자로 받는다.
//   프로젝트 고르는 순서
//     1) 환경변수 VIBE_PROJECT (프로젝트 폴더, vibe/project.json 파일 경로, 또는 프로젝트 목록의 id). 창마다 다른 프로젝트는 이 값으로 고름(결정 D6)
//     2) VS Code 설정 vibeManager.projectRoot (종전 findRoot 1순위 그대로)
//     3) 작업 폴더(없으면 현재 폴더)에서 위로 올라가며 vibe/project.json 찾기
//     4) 없으면 NSCM 종전 계산(extension.js 57~66줄 findRoot)
//   프로젝트 목록 ~/.vibe-manager/projects.json 은 VIBE_PROJECT 의 id 를 루트로 바꿀 때만 읽음. 목록의 selected 는 해석에 쓰지 않음(개선안 20261202171744_SELF)
//   layout legacy-in-repo 면 경로 계산식 = extension.js 72~84줄(VS Code 설정값이 project.json 보다 앞, rulesDir 기본 'tools/Harness/rules' = package.json 기본값과 같음)
//   resolve() 의 val(키, project.json paths 키, 기본값): rulesDir 줄의 'rules' 는 project.json paths 키 이름
//   project.json 구문 오류 = 종전 계산 + warnings 1줄
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const PROJECT_FILE = path.join('vibe', 'project.json');
const LEGACY_LAYOUT = 'legacy-in-repo';

// extension.js 253줄과 같은 식
function normDrive(p) { return typeof p === 'string' ? p.replace(/^([a-z]):/, (m, d) => d.toUpperCase() + ':') : p; }

// cfg 인자 = { get(key) } 객체, 그 객체를 돌려주는 함수, 또는 (key) => 값 함수
function cfgGetter(cfg) {
  if (!cfg) return () => undefined;
  if (typeof cfg.get === 'function') return k => cfg.get(k);
  if (typeof cfg === 'function') {
    if (cfg.length === 0) { const o = cfg(); if (o && typeof o.get === 'function') return k => o.get(k); return () => undefined; }
    return k => cfg(k);
  }
  if (typeof cfg === 'object') return k => cfg[k];
  return () => undefined;
}

// workspaceFolders = VS Code 형식 [{ uri: { fsPath } }] 또는 경로 문자열 배열
function wsPaths(workspaceFolders) {
  return (workspaceFolders || []).map(f => (typeof f === 'string' ? f : f && f.uri && f.uri.fsPath) || '').filter(Boolean);
}

function readJson(file) {
  const t = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(t);
}

// project.json 읽기. 없으면 null, 구문 오류면 { error }
function loadProject(root) {
  if (!root) return null;
  const file = path.join(root, PROJECT_FILE);
  let st; try { st = fs.statSync(file); } catch { return null; }
  if (!st.isFile()) return null;
  try { return { file, data: readJson(file) }; } catch (e) { return { file, error: e.message }; }
}

// 폴더에서 위로 올라가며 vibe/project.json 이 있는 폴더 찾기
function findUp(start) {
  if (!start) return '';
  let d = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(d, PROJECT_FILE))) return d;
    const up = path.dirname(d); if (up === d) return ''; d = up;
  }
}

// 프로젝트 목록(P2 에서 생성). 형식 = { projects: [{ id, root }] | { id: root|{root} } }. selected 는 해석에 쓰지 않음
function registryFile(home) { return path.join(home || os.homedir(), '.vibe-manager', 'projects.json'); }
function readRegistry(home) {
  const f = registryFile(home);
  if (!fs.existsSync(f)) return null;
  try { return { file: f, data: readJson(f) || {} }; } catch (e) { return { file: f, error: e.message }; }
}
function registryRoot(reg, idOrSel) {
  if (!reg || !reg.data || idOrSel == null) return '';
  if (typeof idOrSel === 'object') return idOrSel.root || idOrSel.path || '';
  const ps = reg.data.projects;
  if (Array.isArray(ps)) { const h = ps.find(p => p && p.id === idOrSel); if (h) return h.root || h.path || ''; }
  else if (ps && typeof ps === 'object' && ps[idOrSel] != null) { const h = ps[idOrSel]; return typeof h === 'string' ? h : (h.root || h.path || ''); }
  return '';
}

// VIBE_PROJECT 값 → 루트 폴더
function rootFromEnvValue(v, reg) {
  const s = String(v || '').trim(); if (!s) return '';
  if (fs.existsSync(s)) {
    const r = path.resolve(s);
    if (/\.json$/i.test(r)) { const vibe = path.dirname(r); return path.basename(vibe).toLowerCase() === 'vibe' ? path.dirname(vibe) : vibe; }
    return r;
  }
  return registryRoot(reg, s);
}

// extension.js 57~66줄 findRoot 와 같은 식(projectRoot 확인 포함)
function legacyRoot(get, ws, platform, home) {
  const root = (get('projectRoot') || '').trim();
  if (root && fs.existsSync(root)) return root;
  const hit = ws.find(f => fs.existsSync(path.join(f, get('toolsDir') || 'tools/AsisFacts')));
  if (hit) return hit;
  for (const f of ws) { let d = f; for (let i = 0; i < 3; i++) { if (fs.existsSync(path.join(d, 'tools', 'AsisFacts'))) return d; d = path.dirname(d); } }
  const def = platform === 'win32' ? 'C:\\Projects\\NSCM' : path.join(home || '', 'Projects', 'NSCM');
  return fs.existsSync(def) ? def : (ws[0] ? ws[0] : '');
}

// workbench.js 320~324줄 docPaths 사본(인자로 docPaths 를 받지 못했을 때만 씀)
// 읽기 = readHarnessOf(root)(개선안 20261204204814_SELF). loadHarness 는 env, cwd 로 루트를 고르고 프로세스 안에서 기억해 resolve 가 harness.json 변경을 못 봄(개선안 20261203011055_SELF)
function docPathsLocal(root) {
  const h = readHarnessOf(root);
  const rel = (h.paths && h.paths.checklistDir) || h.checklistDir || 'Doc/UI_CHECKLIST';
  return { checklist: path.isAbsolute(rel) ? rel : path.join(root, rel) };
}

/**
 * 루트와 프로젝트 고르기
 * @returns {{ root, source, projectFile, project, warnings }}
 */
function pickRoot(o) {
  const get = cfgGetter(o.cfg); const env = o.env || process.env; const warnings = [];
  const ws = wsPaths(o.workspaceFolders); const home = o.home || os.homedir(); const platform = o.platform || process.platform;
  // 목록은 VIBE_PROJECT 가 있을 때만 읽음(id → 루트 변환용)
  const reg = env.VIBE_PROJECT ? readRegistry(o.registryHome || home) : null;
  if (reg && reg.error) warnings.push(`VM 프로젝트 목록 읽기 실패: ${reg.file} ${reg.error}`);
  const take = (root, source) => {
    const pj = loadProject(root);
    if (pj && pj.error) { warnings.push(`project.json 구문 오류, 종전 계산으로 진행: ${pj.file} ${pj.error}`); return null; }
    return { root, source, projectFile: pj ? pj.file : '', project: pj ? pj.data : null };
  };
  let hit = null;
  // 1) VIBE_PROJECT
  if (env.VIBE_PROJECT) {
    const r = rootFromEnvValue(env.VIBE_PROJECT, reg && !reg.error ? reg : null);
    if (r && fs.existsSync(r)) hit = take(r, 'env:VIBE_PROJECT');
    else warnings.push(`VIBE_PROJECT 값의 폴더 없음: ${env.VIBE_PROJECT}`);
  }
  // 2) projectRoot 설정
  if (!hit) { const pr = (get('projectRoot') || '').trim(); if (pr && fs.existsSync(pr)) hit = take(pr, 'setting:projectRoot'); }
  // 3) 위로 올라가며 vibe/project.json
  if (!hit) {
    const starts = ws.length ? ws : [o.cwd || process.cwd()];
    for (const s of starts) { const r = findUp(s); if (r) { hit = take(r, 'walkup'); if (hit) break; } }
  }
  // 4) 종전 계산
  if (!hit) {
    const r = legacyRoot(get, ws, platform, home);
    const pj = loadProject(r);
    hit = { root: r, source: 'legacy', projectFile: pj && !pj.error ? pj.file : '', project: pj && !pj.error ? pj.data : null };
  }
  hit.warnings = warnings;
  return hit;
}

// ── VS Code 설정 분류(개선안 20261204194547_SELF, 플랜 3.6절) ──
//   분류표 원본 Doc/vm_multi_project/p6/settings_class.csv(package.json vibeManager.* 35개). 여기는 프로젝트 값 13개만 적고 나머지는 도구 실행값
//   프로젝트 값 = legacy-in-repo 가 아니면 project.json 값을 먼저 읽음. legacy-in-repo(NSCM) = 종전 계산(VS Code 설정 → 기본값)
//   값 = project.json 키(paths.* 는 경로 키, 그 밖은 최상위 키)
const PROJECT_SETTINGS = {
  toolsDir: 'paths.asisTools', outDir: 'paths.asisOut', tobeDir: 'paths.fe', tobeOutDir: 'paths.tobeOut', rulesDir: 'paths.rules', gapDir: 'paths.gap',
  harnessDir: 'paths.harness', genDir: 'paths.gen', dbconnDir: 'paths.dbconn', reconDir: 'paths.recon', e2eDir: 'paths.e2e',
  excludeScreenPatterns: 'excludeScreenPatterns', envFiles: 'envFiles'
};
/** 설정 키(vibeManager. 뒤 이름 또는 전체 이름)의 분류. { cls: 'project' | 'tool', pjKey } */
function settingClass(key) {
  const k = String(key || '').replace(/^vibeManager\./, '');
  return Object.prototype.hasOwnProperty.call(PROJECT_SETTINGS, k) ? { cls: 'project', pjKey: PROJECT_SETTINGS[k] } : { cls: 'tool', pjKey: '' };
}

// ── 신규 프로젝트 단계 분기(개선안 20261205161947_SELF, 플랜 3.8.2 단계 차이, 8절 '대상 아님 분기를 맥락 해석기 한 곳에서') ──
//   신규 = kind greenfield, generative(플랜 3.4절 '둘을 합쳐 신규'). 신규에서 단계 2 AS-IS 실측 = 대상 아님. 그 밖 단계와 전환(conversion, maintenance) = 적용
//   Python tools/Harness/vibe_ctx.py stages_of, stage_applies 와 같은 키·값(단계 번호는 문자열 키 '1'~'10')
const NEW_KINDS = ['greenfield', 'generative'];
const STAGE_COUNT = 10;
const STAGE_NOT_NEW = { 2: '신규 프로젝트, 플랜 3.8.2' };
const isNewKind = kind => NEW_KINDS.includes(kind);
/** 단계 1~10 의 { applies, reason }. 대상 아님이면 applies false, reason 에 사유 */
function stagesOf(kind) {
  const o = {};
  for (let n = 1; n <= STAGE_COUNT; n++) { const why = isNewKind(kind) ? (STAGE_NOT_NEW[n] || '') : ''; o[String(n)] = { applies: !why, reason: why }; }
  return o;
}
// 화면 단위 신규 방식(개선안 20261205164437_SELF, 플랜 3.8.4). 전환 프로젝트 안 신규 화면 = project.json screens.greenfield 목록, 또는 요구 원장 screens.csv 의 확정 행 중 kind greenfield
//   확정 전 행(초안, 미해결)은 판정 기준으로 쓰지 않음(플랜 3.8.1, spec_build.py judge_use). ctx 에 root 가 없으면 screens.greenfield 목록만 봄
const STAGE_NOT_NEW_SCREEN = { 2: '전환 프로젝트의 신규 화면, 플랜 3.8.4' };
/** 요구 원장 폴더 = paths.specLedger, 없으면 <doc>/spec. pj = project.json 내용 또는 resolve().project */
function specLedgerDirOf(root, pj) {
  const ps = pjPathsOf(pj); const rel = ps.specLedger || path.join(isLegacy(pj) ? 'Doc' : (ps.doc || 'Doc'), 'spec');
  return path.isAbsolute(rel) ? rel : path.join(root, rel);
}
/** CSV 글 → 행 객체 배열(첫 행 = 열 이름). 따옴표 칸 안의 쉼표, 줄바꿈, "" 처리 */
function csvRows(text) {
  const rows = []; let row = [], cell = '', q = false;
  const t = String(text).replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch !== '"') cell += ch; else if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift() || [];
  return rows.map(r => head.reduce((o, h, i) => { o[h] = r[i] || ''; return o; }, {}));
}
const screenKey = v => String(v == null ? '' : v).trim().toUpperCase();
/** 화면 단위 신규 여부. 대소문자 구분 없음. 원장 파일 없음, 읽기 실패 = 목록만으로 판정 */
function isGreenfieldScreen(ctx, screenId) {
  const id = screenKey(screenId); const pj = ctx && isObj(ctx.project) ? ctx.project : {};
  if (!id) return false;
  if (isObj(pj.screens) && strList(pj.screens.greenfield).some(s => screenKey(s) === id)) return true;
  if (!ctx || !ctx.root) return false;
  let rows; try { rows = csvRows(fs.readFileSync(path.join(specLedgerDirOf(ctx.root, pj), 'screens.csv'), 'utf8')); } catch { return false; }
  return rows.some(r => screenKey(r.screen_id) === id && String(r.kind || '').trim() === 'greenfield' && String(r.row_status || '').trim() === '확정');
}
/** 단계 적용 여부. ctx = resolve() 결과 또는 { root, project: project.json 내용 }. 모르는 단계 = 적용
 *  screenId 를 주면 전환 프로젝트 안 신규 화면은 단계 2 대상 아님. 주지 않으면 프로젝트 kind 만 봄 */
function stageApplies(ctx, stage, screenId) {
  const pj = ctx && isObj(ctx.project) ? ctx.project : {};
  const st = isObj(pj.stages) ? pj.stages : stagesOf(pj.kind || 'conversion');
  const r = st[String(stage)] || { applies: true, reason: '' };
  const why = STAGE_NOT_NEW_SCREEN[stage];
  return r.applies && why && isGreenfieldScreen(ctx, screenId) ? { applies: false, reason: why } : r;
}
const isFile = f => { try { return fs.statSync(f).isFile(); } catch { return false; } };

/**
 * 맥락 해석
 * @param {object} o { cfg, workspaceFolders, extensionPath, docPaths, resolveClaude, env, cwd, home, platform, registryHome }
 * @returns 33키(종전 paths() 와 같은 키·값) + project
 */
function resolve(o) {
  o = o || {};
  const get = cfgGetter(o.cfg);
  const pick = pickRoot(o);
  const root = normDrive(pick.root);
  const pj = pick.project || {};
  const layout = pj.layout || LEGACY_LAYOUT;
  const pjPaths = (pj.paths && typeof pj.paths === 'object') ? pj.paths : {};
  const abs = p => (!p ? '' : path.isAbsolute(p) ? p : path.join(root, p));
  // legacy-in-repo = VS Code 설정 → 종전 기본값(extension.js 72~84줄). 다른 layout = project.json paths → 기본값
  //   (다른 layout 에 VS Code 경로 설정을 쓰지 않는 이유: get() 이 package.json 기본값 'Doc/gen' 등을 돌려줘 사용자 지정 값과 구분되지 않음. 플랜 3.6절 프로젝트 값은 project.json 으로 이동)
  const legacy = layout === LEGACY_LAYOUT;
  const val = (key, pjKey, def) => legacy ? (get(key) || def) : ((pjKey && pjPaths[pjKey]) || def);
  const docBase = legacy ? '' : (pjPaths.doc || 'Doc');
  const toolsBase = legacy ? '' : (pjPaths.tools || 'tools');
  const d = rel => (docBase ? path.join(docBase, rel) : 'Doc/' + rel);
  const t = rel => (toolsBase ? path.join(toolsBase, rel) : 'tools/' + rel);
  const harnessDir = abs(val('harnessDir', 'harness', t('Harness')));
  const docPaths = typeof o.docPaths === 'function' ? o.docPaths : docPathsLocal;
  const claudeOf = () => {
    const s = (get('claudeCommand') || '').trim(); if (s && s !== 'claude') return s;
    if (typeof o.resolveClaude === 'function') { const r = o.resolveClaude(); return r && typeof r === 'object' ? r.file : (r || 'claude'); }
    return 'claude';
  };
  const out = {
    root, toolsDir: abs(val('toolsDir', 'asisTools', t('AsisFacts'))), harnessDir,
    outDir: abs(val('outDir', 'asisOut', d('asisfacts'))), tobeDir: abs(legacy ? (get('tobeDir') || 'nscm-fe') : (pjPaths.fe || '')), /* 개선안 20261217235625_SELF: non-legacy paths.fe 없음 = 빈 값(beDir 와 같은 식) */ tobeOutDir: abs(val('tobeOutDir', 'tobeOut', d('tobefacts'))),
    rulesDir: abs(val('rulesDir', 'rules', t('Harness/rules'))), gapDir: abs(val('gapDir', 'gap', d('gap'))), genDir: abs(val('genDir', 'gen', d('gen'))),
    vibeDir: path.join(root, '.vibe'), extDir: o.extensionPath || __dirname, promptsDir: path.join(harnessDir, 'prompts'),
    dbconnDir: abs(val('dbconnDir', 'dbconn', t('DbConn'))), reconDir: abs(val('reconDir', 'recon', t('Recon'))), e2eDir: abs(val('e2eDir', 'e2e', t('E2E'))),
    dbOutDir: abs(d('db')), reconOutDir: abs(d('recon')), e2eOutDir: abs(d('e2e')), goldenDir: abs(d('golden')),
    checklistDir: (() => { try { return docPaths(root).checklist; } catch { return abs(d('UI_CHECKLIST')); } })(),
    python: get('pythonCommand') || 'python', powershell: get('powershell') || 'powershell', node: get('nodeCommand') || 'node', claude: claudeOf(), claudeModelSet: get('claudeModel') || '', planModel: get('planModel') || '', modelList: Array.isArray(get('modelList')) ? get('modelList') : [], get claudeModel() { try { return require('./model-list').defaultModel(this); } catch { return this.claudeModelSet || ''; } }, /* 2026-12-08 사용자 지시: 비어 있으면 최상위 Opus(목록 modelList 기준) */ permissionMode: get('defaultPermissionMode') || 'bypassPermissions',
    language: (get('language') === 'ko' ? 'ko' : 'en'),
    claudeDelay: Number(get('claudeStartupDelayMs') || 6000), agentDriver: get('agentDriver') || 'claude-cli', agentModel: (() => { const v = String(get('agentModel') || '').trim(); try { return require('./model-list').defaultModel({ claudeModelSet: v, modelList: get('modelList') }); } catch { return v || 'opus'; } })(), /* 비어 있으면 목록 modelList 의 최상위 Opus, 목록도 비면 opus 별칭(R492) */
    excludeScreens: (get('excludeScreenPatterns') || []).map(s => new RegExp(s)), envFiles: get('envFiles') || [],
    // 검증 폴더, BE 폴더(개선안 20261217230651_SELF). legacy = harness.json verifyDir → Doc/verify, VS Code beDir → nscm-be. 그 밖 = project.json paths.verify → <doc>/verify, paths.be → 빈 값
    verifyDir: abs(legacy ? (readObj(projHarnessFile(root, pj)).verifyDir || 'Doc/verify') : (pjPaths.verify || d('verify'))),
    beDir: abs(legacy ? (get('beDir') || 'nscm-be') : (pjPaths.be || ''))
  };
  // 프로젝트 값 중 경로가 아닌 2개(excludeScreenPatterns, envFiles). legacy-in-repo 가 아니고 project.json 에 문자열 배열이 있으면 그 값
  if (!legacy) {
    const ex = strList(pj.excludeScreenPatterns);
    if (Array.isArray(pj.excludeScreenPatterns)) {
      out.excludeScreens = [];
      for (const s of ex) { try { out.excludeScreens.push(new RegExp(s)); } catch (e) { pick.warnings.push(`project.json excludeScreenPatterns 정규식 오류: ${s} ${e.message}`); } }
    }
    if (Array.isArray(pj.envFiles)) out.envFiles = strList(pj.envFiles);
  }
  let screenIdRe = null; if (pj.screenId) { try { screenIdRe = new RegExp(pj.screenId); } catch (e) { pick.warnings.push(`project.json screenId 정규식 오류: ${e.message}`); } }
  out.project = {
    id: pj.id || 'NSCM', name: pj.name || '', kind: pj.kind || 'conversion', layout, packs: pj.packs || {}, paths: pjPaths,
    screenId: pj.screenId || '', screenIdRe, git: pj.git || {}, inherit: pj.inherit || {}, skills: pj.skills || {}, screens: isObj(pj.screens) ? pj.screens : {},
    source: pick.source, file: pick.projectFile, warnings: pick.warnings
  };
  // 기대값 원천과 TO-BE 원장(개선안 20261205161947_SELF). specDir = 원천 문서 폴더 paths.spec(없으면 <doc>/spec), expectDir = 전환 outDir(Doc/asisfacts), 신규 요구 원장 폴더 <doc>/spec(개선안 20261205180027_SELF, 결정 K1)
  //   tobeStack = vibe/tobe_stack.json(플랜 3.9절 TO-BE 구성 원장), tobeRules = vibe/rules/tobe_rule_registry.csv, 없으면 종전 <rulesDir>/tobe_rule_registry.csv
  const specDir = abs(pjPaths.spec || d('spec')); const ledgerDir = specLedgerDirOf(root, pj); // paths.specLedger 가 있으면 요구 원장 폴더 = 그 값(개선안 20261205180023_SELF)
  const tobeRulesNew = path.join(root, 'vibe', 'rules', 'tobe_rule_registry.csv');
  Object.assign(out.project, {
    specDir, expectDir: isNewKind(out.project.kind) ? ledgerDir : out.outDir, stages: stagesOf(out.project.kind),
    tobeStack: path.join(root, 'vibe', 'tobe_stack.json'), tobeRules: isFile(tobeRulesNew) ? tobeRulesNew : path.join(out.rulesDir, 'tobe_rule_registry.csv')
  });
  return out;
}

// ── 합친 룰·hook·프롬프트 목록 ──
// 계층 = P1 은 프로젝트 1계층(NSCM). CORE·PACK 계층은 P3 에서 앞에 붙고 같은 이름이면 뒤 계층이 이김
const ASSET_DIRS = [
  { key: 'Doc/_rules_v2/hooks', label: '룰 hook 문서', rel: 'Doc/_rules_v2/hooks' },
  { key: 'tools/Harness/rules', label: '하네스 규칙', from: 'harnessDir', rel: 'rules' },
  { key: 'tools/Harness/prompts', label: '프롬프트', from: 'promptsDir', rel: '' },
  { key: '.claude/hooks', label: '실행 hook', rel: '.claude/hooks' },
  { key: '.claude/rules', label: '.claude/rules', rel: '.claude/rules' }
];
const isBak = n => /\.bak/i.test(n);
function sha256(file) { return require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function listDir(dir, prefix, opt, layer) {
  let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return { files: [], subdirs: [] }; }
  ents.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const files = [], subdirs = [];
  for (const e of ents) {
    const full = path.join(dir, e.name); const name = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) { if (opt.recursive) { const s = listDir(full, name, opt, layer); subdirs.push({ name, files: s.files.concat(...s.subdirs.map(x => x.files)) }); } continue; }
    if (!e.isFile()) continue;
    const bak = isBak(e.name); if (bak && !opt.includeBak) continue;
    const rec = { name, path: full, layer, bak }; if (opt.hash) rec.sha256 = sha256(full);
    files.push(rec);
  }
  return { files, subdirs };
}
/**
 * @param ctx resolve() 결과(또는 { root, harnessDir, promptsDir })
 * @param opt { includeBak=false, hash=false, recursive=false }
 * @returns { layers: [{ name, root }], items: { key: { label, dirs, files, subdirs } } }
 */
function assetLists(ctx, opt) {
  opt = Object.assign({ includeBak: false, hash: false, recursive: false }, opt || {});
  const root = ctx.root; const layers = [{ name: (ctx.project && ctx.project.id) || 'NSCM', root }];
  const items = {};
  for (const a of ASSET_DIRS) {
    const merged = new Map(); const subMap = new Map(); const dirs = [];
    for (const L of layers) {
      const base = a.from && L.root === root && ctx[a.from] ? ctx[a.from] : null;
      const dir = base ? (a.rel ? path.join(base, a.rel) : base) : path.join(L.root, a.key);
      dirs.push(dir);
      const r = listDir(dir, '', opt, L.name);
      for (const f of r.files) merged.set(f.name, f);
      for (const s of r.subdirs) subMap.set(s.name, s);
    }
    items[a.key] = { label: a.label, dirs, files: [...merged.values()], subdirs: [...subMap.values()] };
  }
  return { layers, items };
}

// ── 팩 목록(개선안 20261204080747_SELF_2, 플랜 3.5절 '돌려주는 값: 팩 목록') ──
//   project.json packs 의 축마다 <도구 폴더>/packs/<축 이름 kebab>/<팩 이름>/pack.json 을 읽음. 도구 폴더 = legacy-in-repo 면 <root>/tools, 그 밖 = paths.tools
//   Python tools/Harness/vibe_ctx.py pack_list 와 같은 키·값(오류 문구 고정)
const axisDir = a => String(a).replace(/[A-Z]/g, m => '-' + m.toLowerCase());
function packsDirOf(ctx) {
  const root = (ctx && ctx.root) || ''; const pj = (ctx && ctx.project) || {};
  if (isLegacy(pj)) return path.join(root, 'tools', 'packs');
  const t = pjPathsOf(pj).tools || 'tools';
  return path.join(path.isAbsolute(t) ? t : path.join(root, t), 'packs');
}
const strList = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
/**
 * @param ctx resolve() 결과(root, project.packs, project.layout, project.paths)
 * @param opt { packsDir } 팩 폴더를 바꿀 때만
 * @returns [{ axis, dir, name, file, missing, error, label, provides, skills: { required, recommended }, members }]
 *   missing = pack.json 없음, error = '' | '구문 오류' | '형식 오류'(객체 아님)
 */
function packList(ctx, opt) {
  opt = opt || {};
  const base = opt.packsDir || packsDirOf(ctx);
  const packs = ctx && ctx.project && isObj(ctx.project.packs) ? ctx.project.packs : {};
  const out = [];
  for (const axis of Object.keys(packs)) {
    const v = packs[axis]; const want = typeof v === 'string' ? v : (isObj(v) && typeof v.name === 'string' ? v.name : '');
    const dir = axisDir(axis); const file = path.join(base, dir, want, 'pack.json');
    const rec = { axis, dir, name: want, file, missing: false, error: '', label: '', provides: [], skills: { required: [], recommended: [] }, members: 0 };
    let st = null; try { st = want ? fs.statSync(file) : null; } catch { st = null; }
    if (!st || !st.isFile()) { rec.missing = true; out.push(rec); continue; }
    let d; try { d = readJson(file); } catch { rec.error = '구문 오류'; out.push(rec); continue; }
    if (!isObj(d)) { rec.error = '형식 오류'; out.push(rec); continue; }
    rec.name = (typeof d.name === 'string' && d.name) || (typeof d.pack === 'string' && d.pack) || want;
    rec.label = typeof d.label === 'string' ? d.label : '';
    rec.provides = strList(d.provides);
    if (Array.isArray(d.skills)) rec.skills = { required: strList(d.skills), recommended: [] };
    else if (isObj(d.skills)) rec.skills = { required: strList(d.skills.required), recommended: strList(d.skills.recommended) };
    rec.members = Array.isArray(d.members) ? d.members.length : 0;
    out.push(rec);
  }
  return out;
}

// ── 단계별 스킬(개선안 20261204194546_SELF, 플랜 5.4 단계별 연결) ──
//   skillsFor(stage, ctx) = 팩 스킬 + project.json skills.steps[stage] + 종전 기본값(STAGE_SKILLS). 같은 이름은 한 번, 순서 = 팩 → 프로젝트 → 기본값
//   팩 스킬 = 각 팩 pack.json skills.steps[stage] + STAGE_AXES 에 적힌 축 팩의 skills(required, recommended)
//   ctx.project 가 없으면 ctx.root 의 vibe/project.json 을 읽음. 둘 다 없으면 기본값만
//   단계 이름: vmo-diagnose = VMO 사건 진단(orch-agent), consult:<역할> = VMO 컨설팅 역할(orch-consult)
const STAGE_SKILLS = {
  'vmo-diagnose': ['vmo-diagnosis-ladder', 'systematic-debugging', 'verification-before-completion'],
  'consult:db': ['db'], 'consult:ui': ['frontend-design'], 'consult:csharp': ['csharp-expert', 'winforms-expert'],
  'consult:react': ['vercel-react-best-practices'], 'consult:spring': ['java-springboot']
};
const STAGE_AXES = { 'consult:db': ['tobeDb', 'asisDb'], 'consult:csharp': ['asisLang'], 'consult:react': ['tobeFe'], 'consult:spring': ['tobeBe'] };
function ctxWithProject(ctx) {
  if (ctx && isObj(ctx.project)) return ctx;
  const root = (ctx && ctx.root) || '';
  const pj = root ? loadProject(root) : null;
  return { root, project: pj && !pj.error && isObj(pj.data) ? pj.data : {} };
}
/**
 * @param stage 단계 이름
 * @param ctx resolve() 결과 또는 { root } (paths() 결과)
 * @param opt { packsDir, packs(packList 결과 대신 쓸 배열) }
 * @returns 스킬 이름 배열
 */
function skillsFor(stage, ctx, opt) {
  opt = opt || {};
  const out = []; const add = l => { for (const s of strList(l)) if (s && !out.includes(s)) out.push(s); };
  const c = ctxWithProject(ctx);
  let packs = [];
  if (Array.isArray(opt.packs)) packs = opt.packs;
  else if (isObj(c.project.packs) && Object.keys(c.project.packs).length) { try { packs = packList(c, { packsDir: opt.packsDir }); } catch { packs = []; } }
  const axes = STAGE_AXES[stage] || [];
  for (const p of packs) {
    if (!p || p.missing || p.error) continue;
    let raw = null; try { raw = p.file ? readJson(p.file) : null; } catch { raw = null; }
    if (isObj(raw) && isObj(raw.skills) && isObj(raw.skills.steps)) add(raw.skills.steps[stage]);
  }
  for (const a of axes) for (const p of packs) {
    if (!p || p.missing || p.error || p.axis !== a) continue;
    const sk = isObj(p.skills) ? p.skills : {};
    add(sk.required); add(sk.recommended);
  }
  const pjs = isObj(c.project.skills) ? c.project.skills : {};
  if (isObj(pjs.steps)) add(pjs.steps[stage]);
  add(STAGE_SKILLS[stage]);
  return out;
}

// ── 경량 진입 함수(VS Code 설정 안 읽음, 한 프로세스 안 기억, 개선안 20261202234719_SELF_2) ──
//   Python tools/Harness/vibe_ctx.py project_root, tools_root, harness_file, load_harness, screen_id_rule 과 같은 식
//   순서 = VIBE_PROJECT → cwd 에서 위로 찾기 → 이 파일 폴더에서 위로 찾기 → 저장소 루트(이 파일 기준 ../..)
//   인자 env, cwd 를 주지 않으면 process.env, 현재 폴더 기준으로 기억. registryHome = VIBE_PROJECT id 변환용 목록 폴더(기본 홈)
const REPO = path.resolve(__dirname, '..', '..');
const LITE = new Map();
function liteReset() { LITE.clear(); }
function sameDir(a, b) { const n = p => { const r = path.resolve(p); return process.platform === 'win32' ? r.toLowerCase() : r; }; return n(a) === n(b); }
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
function litePick(env, cwd, registryHome) {
  const useCache = env == null && cwd == null && registryHome == null;
  env = env == null ? process.env : env;
  if (!cwd) { try { cwd = process.cwd(); } catch { cwd = REPO; } }
  const key = 'pick\0' + (env.VIBE_PROJECT || '') + '\0' + cwd;
  if (useCache && LITE.has(key)) return LITE.get(key);
  let hit = null;
  const v = env.VIBE_PROJECT;
  if (v) {
    const reg = readRegistry(registryHome);
    const r = rootFromEnvValue(v, reg && !reg.error ? reg : null);
    if (r && fs.existsSync(r)) hit = [r, 'env:VIBE_PROJECT'];
  }
  if (!hit) for (const s of [cwd, __dirname]) { const r = findUp(s); if (r) { hit = [r, 'walkup']; break; } }
  if (!hit) hit = [REPO, 'legacy'];
  const root = sameDir(hit[0], REPO) ? REPO : normDrive(hit[0]);
  const pj = loadProject(root);
  const out = { root, source: hit[1], project: pj && isObj(pj.data) ? pj.data : {} };
  if (useCache) LITE.set(key, out);
  return out;
}
const pjPathsOf = pj => (isObj(pj.paths) ? pj.paths : {});
const isLegacy = pj => (pj.layout || LEGACY_LAYOUT) === LEGACY_LAYOUT;
/** 프로젝트 루트. NSCM = 저장소 루트와 같은 글자 */
function projectRoot(env, cwd, registryHome) { return litePick(env, cwd, registryHome).root; }
/** 도구 폴더. legacy-in-repo = <root>/tools, 그 밖 = project.json paths.tools */
function toolsRoot(env, cwd, registryHome) {
  const p = litePick(env, cwd, registryHome);
  const rel = isLegacy(p.project) ? 'tools' : (pjPathsOf(p.project).tools || 'tools');
  return path.isAbsolute(rel) ? rel : path.join(p.root, rel);
}
/** 프로젝트 harness.json 경로(개선안 20261204204054_SELF, 플랜 3.6절). legacy-in-repo = <root>/tools/Harness/harness.json(종전 그대로).
 *  그 밖 = project.json paths.harness/harness.json, 없으면 <root>/vibe/harness.json(마법사가 쓰는 위치, templates/project/vibe/harness.json.tpl) */
function projHarnessFile(root, data) {
  if (isLegacy(data)) return path.join(root, 'tools', 'Harness', 'harness.json');
  const hd = pjPathsOf(data).harness;
  if (!hd) return path.join(root, 'vibe', 'harness.json');
  return path.join(path.isAbsolute(hd) ? hd : path.join(root, hd), 'harness.json');
}
/** harness.json 경로(프로젝트 값 파일). legacy-in-repo 가 아니면 project.json paths.harness, 없으면 vibe/harness.json */
function harnessFile(env, cwd, registryHome) {
  const p = litePick(env, cwd, registryHome);
  return projHarnessFile(p.root, p.project);
}
/** harness.json 경로(기억 안 함, 개선안 20261202234730_SELF). x = paths() 결과(harnessDir 우선) 또는 루트 폴더 문자열.
 *  harnessDir 없으면 루트의 project.json 기준: legacy-in-repo = <root>/tools/Harness, 그 밖 = paths.harness → <root>/vibe. 루트 없으면 harnessFile()
 *  resolve() 결과(project 있음)가 legacy-in-repo 가 아니면 harnessFile() 과 같은 식. harnessDir 기본값은 도구 폴더(verify, hooks, prompts)라 값 파일 위치로 쓰지 않음(개선안 20261204204813_SELF) */
function harnessFileOf(x) { return harnessAt(x).file; }
// { file, legacy, root }. legacy 면 기본값 파일을 합치지 않음. root = 상대 경로 값을 푸는 기준
function harnessAt(x) {
  const at = (root, data) => ({ file: projHarnessFile(root, data), legacy: isLegacy(data), root });
  if (x && typeof x === 'object' && x.root && isObj(x.project) && !isLegacy(x.project)) return at(x.root, x.project);
  if (x && typeof x === 'object' && x.harnessDir) return { file: path.join(x.harnessDir, 'harness.json'), legacy: true, root: x.root || litePick().root };
  const root = typeof x === 'string' ? x : ((x && x.root) || '');
  if (!root) { const p = litePick(); return at(p.root, p.project); }
  const pj = loadProject(root); const data = pj && !pj.error && isObj(pj.data) ? pj.data : {};
  return at(root, data);
}
// CORE 기본값 파일. legacy-in-repo(NSCM)는 읽지 않음
const HARNESS_DEFAULT_FILE = path.join(__dirname, 'templates', 'project', 'harness.default.json');
/** 키 단위 덮어쓰기. 둘 다 객체인 키는 안쪽 키까지 덮고, 그 밖(값, 배열)은 프로젝트 값으로 바꿈. 입력은 바꾸지 않음 */
function mergeHarness(base, over) {
  const out = Object.assign({}, base);
  for (const k of Object.keys(over)) out[k] = isObj(out[k]) && isObj(over[k]) ? mergeHarness(out[k], over[k]) : over[k];
  return out;
}
const readObj = f => { try { const h = readJson(f); return isObj(h) ? h : {}; } catch { return {}; } };
// harness.json 최상위 경로 키. 값이 상대 경로면 프로젝트 루트 기준 절대 경로로 풀어 돌려줌. 절대 경로, 빈 값, 없는 키는 그대로(개선안 20261213154423_SELF)
//   파일을 이 모듈 없이 직접 읽는 도구(check.js, gen.js, judge.py 등)는 풀지 못하므로 그 도구를 바꾸기 전에는 harness.json 값을 절대 경로로 둠
const HARNESS_PATH_KEYS = ['feRoot', 'beRoot', 'asisOutDir', 'asisSrcRoot', 'tobeOutDir', 'genOutDir', 'analysisRoot', 'gapDir', 'rulesDir', 'tobePkgDir', 'dbconnDir', 'vibeRulesDir', 'verifyDir'];
function absHarnessPaths(h, root) {
  const out = Object.assign({}, h);
  for (const k of HARNESS_PATH_KEYS) if (typeof out[k] === 'string' && out[k] && !path.isAbsolute(out[k])) out[k] = path.join(root, out[k]);
  return out;
}
const readMerged = (f, legacy, root) => absHarnessPaths(legacy ? readObj(f) : mergeHarness(readObj(HARNESS_DEFAULT_FILE), readObj(f)), root);
/** harness.json 내용(기억 안 함, 부를 때마다 읽음, 개선안 20261204204814_SELF). x = harnessFileOf 와 같음. 합치는 방법 = loadHarness 와 같음.
 *  값을 읽는 곳은 readJson(harnessFileOf(x)) 대신 이 함수를 씀. 파일에 쓰는 곳은 harnessFileOf 로 프로젝트 파일만 고침 */
function readHarnessOf(x) { const a = harnessAt(x); return readMerged(a.file, a.legacy, a.root); }
/** harness.json 내용. 없거나 구문 오류 = {}. 파일 경로 기준으로 기억.
 *  legacy-in-repo = 프로젝트 파일 1개(종전 그대로). 그 밖 = 기본값 파일 위에 프로젝트 파일을 키 단위로 덮음 */
function loadHarness(env, cwd, registryHome) {
  const p = litePick(env, cwd, registryHome);
  const f = projHarnessFile(p.root, p.project); const legacy = isLegacy(p.project);
  const k = 'harness\0' + (legacy ? '' : 'merge\0') + f;
  if (LITE.has(k)) return LITE.get(k);
  const h = readMerged(f, legacy, p.root);
  LITE.set(k, h);
  return h;
}
/** project.json screenId 정규식. 없거나 정규식 오류 = null */
function screenIdRule(env, cwd, registryHome) {
  const s = litePick(env, cwd, registryHome).project.screenId;
  if (!s) return null;
  const k = 'screenId\0' + s;
  if (!LITE.has(k)) { let re = null; try { re = new RegExp(s); } catch { re = null; } LITE.set(k, re); }
  return LITE.get(k);
}

module.exports = { resolve, pickRoot, assetLists, loadProject, findUp, legacyRoot, normDrive, docPathsLocal, registryFile, PROJECT_FILE, LEGACY_LAYOUT, ASSET_DIRS,
  projectRoot, toolsRoot, harnessFile, harnessFileOf, readHarnessOf, loadHarness, mergeHarness, HARNESS_DEFAULT_FILE, HARNESS_PATH_KEYS, absHarnessPaths, screenIdRule, liteReset, packList, packsDirOf, skillsFor, STAGE_SKILLS, STAGE_AXES, PROJECT_SETTINGS, settingClass,
  NEW_KINDS, stagesOf, stageApplies, isGreenfieldScreen, specLedgerDirOf };
