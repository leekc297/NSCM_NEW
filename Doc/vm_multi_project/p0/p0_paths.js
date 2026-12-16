#!/usr/bin/env node
// p0_paths.js : VS Code 없이 Vibe_Manager paths() 값 계산 (개선안 20261202115657_SELF, 2026-12-02)
//
// 인용 원문 = tools/VibeManager/extension.js
//   22~53줄  CLAUDE_MIN, cmpVer, claudeVersionOf, claudeCandidates, resolveClaude (claudeCommand 기본값일 때 CLI 자동 선택)
//   56~66줄  cfg, findRoot
//   71~85줄  pathsCompute (반환 키 33개). 2026-12-16 20261213224222_SELF: 모델 키 claudeModel, claudeModelSet, planModel 을 vibe-ctx.js 259줄 식으로 맞춤
//   253줄    normDrive
//   tools/VibeManager/workbench.js 320~324줄 docPaths (checklistDir)
//
// VS Code API 대체
//   cfg().get(key)          = 워크스페이스 .vscode/settings.json → 사용자 %APPDATA%/Code/User/settings.json → package.json contributes.configuration 기본값
//   workspaceFolders        = --ws <폴더> 인자(여러 번), 없으면 현재 폴더 1개
//   ctx.extensionPath       = ~/.vscode/extensions/<publisher>.<name>-<version> (없으면 tools/VibeManager)
//   ctx.globalState(버전 캐시), log, showWarningMessage = 쓰지 않음
//
// 사용: node p0_paths.js [--root <NSCM 루트>] [--ws <폴더>] [--no-claude-version] [--sources]
//   출력 = JSON. --sources 면 { values, sources } 로 키마다 값 출처를 같이 냄
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const argv = process.argv.slice(2);
const argVal = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const argAll = n => argv.reduce((a, x, i) => (x === n && argv[i + 1] ? a.concat(argv[i + 1]) : a), []);
const NO_CLAUDE_VER = argv.includes('--no-claude-version');
const WITH_SOURCES = argv.includes('--sources');

// 저장소 루트 = 이 파일 기준 3단계 위(Doc/vm_multi_project/p0)
const REPO = path.resolve(__dirname, '..', '..', '..');
const VM_DIR = path.join(REPO, 'tools', 'VibeManager');

// ── 설정 읽기 (VS Code getConfiguration 대체) ──
function readJsonc(file) {
  let t; try { t = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); } catch { return null; }
  // 문자열 밖의 // 주석, /* */ 주석, 끝 쉼표 제거
  let o = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { o += ch; if (ch === '\\') { o += t[++i] || ''; } else if (ch === '"') q = false; continue; }
    if (ch === '"') { q = true; o += ch; continue; }
    if (ch === '/' && t[i + 1] === '/') { while (i < t.length && t[i] !== '\n') i++; o += '\n'; continue; }
    if (ch === '/' && t[i + 1] === '*') { i += 2; while (i < t.length && !(t[i] === '*' && t[i + 1] === '/')) i++; i++; continue; }
    o += ch;
  }
  o = o.replace(/,(\s*[}\]])/g, '$1');
  try { return JSON.parse(o); } catch { return null; }
}
const pkg = JSON.parse(fs.readFileSync(path.join(VM_DIR, 'package.json'), 'utf8').replace(/^\uFEFF/, ''));
const pkgProps = (Array.isArray(pkg.contributes.configuration) ? pkg.contributes.configuration : [pkg.contributes.configuration]).reduce((a, x) => Object.assign(a, x.properties || {}), {});
const userSettingsFile = path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'Code', 'User', 'settings.json');
const userSettings = readJsonc(userSettingsFile) || {};
const wsList = argAll('--ws').length ? argAll('--ws').map(p => path.resolve(p)) : [process.cwd()];
const wsSettingsList = wsList.map(f => ({ file: path.join(f, '.vscode', 'settings.json'), data: readJsonc(path.join(f, '.vscode', 'settings.json')) || {} }));
const cfgSource = {};
function cfg() {
  return {
    get(key) {
      const k = 'vibeManager.' + key;
      for (const w of wsSettingsList) if (Object.prototype.hasOwnProperty.call(w.data, k)) { cfgSource[key] = 'workspace:' + w.file; return w.data[k]; }
      if (Object.prototype.hasOwnProperty.call(userSettings, k)) { cfgSource[key] = 'user:' + userSettingsFile; return userSettings[k]; }
      if (pkgProps[k] && Object.prototype.hasOwnProperty.call(pkgProps[k], 'default')) { cfgSource[key] = 'package.json default'; return pkgProps[k].default; }
      cfgSource[key] = 'unset'; return undefined;
    }
  };
}
const vscode = { workspace: { workspaceFolders: wsList.map(f => ({ uri: { fsPath: f } })) } };

// ctx.extensionPath 대체
function extensionPath() {
  const want = `${pkg.publisher}.${pkg.name}-${pkg.version}`.toLowerCase();
  const base = path.join(os.homedir(), '.vscode', 'extensions');
  let ds = []; try { ds = fs.readdirSync(base); } catch { }
  const hit = ds.find(d => d.toLowerCase() === want);
  return hit ? path.join(base, hit) : VM_DIR;
}
const ctx = { extensionPath: extensionPath() };

// ── extension.js 22~53줄 (globalState 캐시·log·경고창 제외) ──
const CLAUDE_MIN = '2.1.280';
let claudeBin = null;
function cmpVer(a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; }
function claudeVersionOf(file) {
  if (NO_CLAUDE_VER) return null;
  try { fs.statSync(file); } catch { return null; }
  try {
    const outp = cp.execFileSync(file, ['--version'], { encoding: 'utf8', timeout: 20000, windowsHide: true, shell: /\.(cmd|bat)$/i.test(file) });
    const m = /(\d+\.\d+\.\d+)/.exec(outp || ''); return m ? m[1] : null;
  } catch { return null; }
}
function claudeCandidates() {
  const home = os.homedir(); const exe = process.platform === 'win32' ? 'claude.exe' : 'claude'; const out = [];
  for (const dir of (process.env.PATH || '').split(path.delimiter)) for (const n of process.platform === 'win32' ? ['claude.exe', 'claude.cmd'] : ['claude']) { const f = path.join(dir.replace(/"/g, ''), n); if (fs.existsSync(f)) out.push(f); }
  for (const f of [path.join(home, '.local', 'bin', exe)]) if (fs.existsSync(f)) out.push(f);
  for (const base of ['.vscode', '.vscode-insiders', '.cursor', '.windsurf'].map(d => path.join(home, d, 'extensions'))) {
    let ds = []; try { ds = fs.readdirSync(base); } catch { continue; }
    for (const d of ds) if (/^anthropic\.claude-code-/i.test(d)) { const f = path.join(base, d, 'resources', 'native-binary', exe); if (fs.existsSync(f)) out.push(f); }
  }
  return [...new Set(out.map(f => path.normalize(f)))];
}
function resolveClaude(force) {
  if (claudeBin && !force) return claudeBin;
  let best = null; const seen = [];
  for (const f of claudeCandidates()) { const v = claudeVersionOf(f); seen.push(`${f} = ${v || '?'}`); if (v && (!best || cmpVer(v, best.ver) > 0)) best = { file: f, ver: v }; }
  claudeBin = best || { file: 'claude', ver: '' }; claudeBin.seen = seen;
  return claudeBin;
}

// ── extension.js 253줄 ──
function normDrive(p) { return typeof p === 'string' ? p.replace(/^([a-z]):/, (m, d) => d.toUpperCase() + ':') : p; }

// ── extension.js 57~66줄 (--root 인자 = projectRoot 설정보다 앞) ──
function findRoot() {
  const forced = argVal('--root'); if (forced && fs.existsSync(forced)) return path.resolve(forced);
  const c = cfg(); let root = (c.get('projectRoot') || '').trim();
  if (root && fs.existsSync(root)) return root;
  const ws = vscode.workspace.workspaceFolders || [];
  const hit = ws.find(f => fs.existsSync(path.join(f.uri.fsPath, c.get('toolsDir') || 'tools/AsisFacts')));
  if (hit) return hit.uri.fsPath;
  for (const f of ws) { let d = f.uri.fsPath; for (let i = 0; i < 3; i++) { if (fs.existsSync(path.join(d, 'tools', 'AsisFacts'))) return d; d = path.dirname(d); } }
  const def = process.platform === 'win32' ? 'C:\\Projects\\NSCM' : path.join(process.env.HOME || '', 'Projects', 'NSCM');
  return fs.existsSync(def) ? def : (ws[0] ? ws[0].uri.fsPath : '');
}

// ── workbench.js 320~324줄 ──
function docPaths(root) {
  let h = {}; try { h = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^\uFEFF/, '')) || {}; } catch { }
  const rel = (h.paths && h.paths.checklistDir) || h.checklistDir || 'Doc/UI_CHECKLIST';
  return { checklist: path.isAbsolute(rel) ? rel : path.join(root, rel) };
}

// ── extension.js 71~85줄 (require('./workbench').docPaths → 위 docPaths) ──
function pathsCompute() {
  const c = cfg(); const root = normDrive(findRoot());
  const abs = p => (!p ? '' : path.isAbsolute(p) ? p : path.join(root, p));
  return {
    root, toolsDir: abs(c.get('toolsDir') || 'tools/AsisFacts'), harnessDir: abs(c.get('harnessDir') || 'tools/Harness'),
    outDir: abs(c.get('outDir') || 'Doc/asisfacts'), tobeDir: abs(c.get('tobeDir') || 'nscm-fe'), tobeOutDir: abs(c.get('tobeOutDir') || 'Doc/tobefacts'),
    rulesDir: abs(c.get('rulesDir') || 'tools/Harness/rules'), gapDir: abs(c.get('gapDir') || 'Doc/gap'), genDir: abs(c.get('genDir') || 'Doc/gen'),
    vibeDir: path.join(root, '.vibe'), extDir: ctx.extensionPath, promptsDir: path.join(abs(c.get('harnessDir') || 'tools/Harness'), 'prompts'),
    dbconnDir: abs(c.get('dbconnDir') || 'tools/DbConn'), reconDir: abs(c.get('reconDir') || 'tools/Recon'), e2eDir: abs(c.get('e2eDir') || 'tools/E2E'), dbOutDir: abs('Doc/db'), reconOutDir: abs('Doc/recon'), e2eOutDir: abs('Doc/e2e'), goldenDir: abs('Doc/golden'), checklistDir: (() => { try { return docPaths(root).checklist; } catch { return abs('Doc/UI_CHECKLIST'); } })(),
    python: c.get('pythonCommand') || 'python', powershell: c.get('powershell') || 'powershell', node: c.get('nodeCommand') || 'node', claude: (() => { const s = (c.get('claudeCommand') || '').trim(); return s && s !== 'claude' ? s : resolveClaude().file; })(), claudeModelSet: c.get('claudeModel') || '', planModel: c.get('planModel') || '', modelList: Array.isArray(c.get('modelList')) ? c.get('modelList') : [], get claudeModel() { try { return require(path.join(VM_DIR, 'model-list')).defaultModel(this); } catch { return this.claudeModelSet || ''; } }, /* 20261213224222_SELF: vibe-ctx.js 259줄과 같은 식 */ permissionMode: c.get('defaultPermissionMode') || 'bypassPermissions',
    language: (c.get('language') === 'ko' ? 'ko' : 'en'),
    claudeDelay: Number(c.get('claudeStartupDelayMs') || 6000), agentDriver: c.get('agentDriver') || 'claude-cli', agentModel: c.get('agentModel') || 'claude-opus-5-5',
    excludeScreens: (c.get('excludeScreenPatterns') || []).map(s => new RegExp(s)), envFiles: c.get('envFiles') || []
  };
}

if (require.main === module) {
  const v = pathsCompute();
  // JSON 출력용: RegExp 는 source 문자열로
  const values = Object.assign({}, v, { excludeScreens: v.excludeScreens.map(r => r.source) });
  const out = WITH_SOURCES ? { values, sources: Object.assign({ extDir: ctx.extensionPath === VM_DIR ? 'repo tools/VibeManager' : 'installed extension' }, cfgSource) } : values;
  process.stdout.write(JSON.stringify(out, null, 2) + '\n');
}
module.exports = { pathsCompute, findRoot, docPaths, normDrive, readJsonc };
