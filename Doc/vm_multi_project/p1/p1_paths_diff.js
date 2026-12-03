#!/usr/bin/env node
// p1_paths_diff.js : 게이트 3 paths() 값 전후 비교 (개선안 20261202133648_SELF_2, 2026-12-02)
//
// 후 = tools/VibeManager/vibe-ctx.js resolve() 에 p0_paths.js 와 같은 cfg 대체를 넘겨 계산한 33키
//   cfg 대체 = 작업 폴더 .vscode/settings.json → 사용자 %APPDATA%/Code/User/settings.json → package.json contributes.configuration 기본값
//   extensionPath = p0_paths.js 와 같은 방식(설치 폴더, 없으면 tools/VibeManager)
//   resolveClaude = extension.js 22~53줄 사본(p0_paths.js 93~109줄과 같은 식. p0_paths.js 가 내보내지 않아 옮김)
// 비교 (1) 같은 시각 p0_paths.js pathsCompute() 종전 계산 대비 (2) Doc/vm_multi_project/p0/baseline.json paths.values 대비
//
// 사용: node p1_paths_diff.js [--ws <폴더>] [--no-claude-version] [--print]
//   결과 = 같은 폴더 paths_after.json, paths_diff.json. 종료 코드 = (1) 차이 건수 + (2) 비환경 키 차이 건수가 0 이면 0, 아니면 1
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const argv = process.argv.slice(2);
const argAll = n => argv.reduce((a, x, i) => (x === n && argv[i + 1] ? a.concat(argv[i + 1]) : a), []);
const NO_CLAUDE_VER = argv.includes('--no-claude-version');

const HERE = __dirname;
const REPO = path.resolve(HERE, '..', '..', '..');
const VM_DIR = path.join(REPO, 'tools', 'VibeManager');
const P0 = require(path.join(REPO, 'Doc', 'vm_multi_project', 'p0', 'p0_paths.js'));
const vctx = require(path.join(VM_DIR, 'vibe-ctx.js'));

// ── cfg 대체 (p0_paths.js 51~68줄과 같은 식) ──
const pkg = JSON.parse(fs.readFileSync(path.join(VM_DIR, 'package.json'), 'utf8').replace(/^﻿/, ''));
const pkgProps = (Array.isArray(pkg.contributes.configuration) ? pkg.contributes.configuration : [pkg.contributes.configuration]).reduce((a, x) => Object.assign(a, x.properties || {}), {});
const userSettingsFile = path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'Code', 'User', 'settings.json');
const userSettings = P0.readJsonc(userSettingsFile) || {};
const wsList = argAll('--ws').length ? argAll('--ws').map(p => path.resolve(p)) : [process.cwd()];
const wsSettingsList = wsList.map(f => ({ file: path.join(f, '.vscode', 'settings.json'), data: P0.readJsonc(path.join(f, '.vscode', 'settings.json')) || {} }));
const cfgSource = {};
const cfg = {
  get(key) {
    const k = 'vibeManager.' + key;
    for (const w of wsSettingsList) if (Object.prototype.hasOwnProperty.call(w.data, k)) { cfgSource[key] = 'workspace:' + w.file; return w.data[k]; }
    if (Object.prototype.hasOwnProperty.call(userSettings, k)) { cfgSource[key] = 'user:' + userSettingsFile; return userSettings[k]; }
    if (pkgProps[k] && Object.prototype.hasOwnProperty.call(pkgProps[k], 'default')) { cfgSource[key] = 'package.json default'; return pkgProps[k].default; }
    cfgSource[key] = 'unset'; return undefined;
  }
};

// ── ctx.extensionPath 대체 (p0_paths.js 72~78줄) ──
function extensionPath() {
  const want = `${pkg.publisher}.${pkg.name}-${pkg.version}`.toLowerCase();
  const base = path.join(os.homedir(), '.vscode', 'extensions');
  let ds = []; try { ds = fs.readdirSync(base); } catch { }
  const hit = ds.find(d => d.toLowerCase() === want);
  return hit ? path.join(base, hit) : VM_DIR;
}

// ── extension.js 22~53줄 사본 (p0_paths.js 82~109줄) ──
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

// JSON 비교용: RegExp → source
const plain = v => JSON.parse(JSON.stringify(Object.assign({}, v, { excludeScreens: (v.excludeScreens || []).map(r => (r instanceof RegExp ? r.source : r)) })));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ENV_KEYS = new Set(['claude', 'extDir']);
const stamp = () => { const d = new Date(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };

function envCause(key, before, after) {
  if (key === 'claude') {
    const vb = /claude-code-([\d.]+)/i.exec(String(before)), va = /claude-code-([\d.]+)/i.exec(String(after));
    return `Claude CLI 자동 선택 결과가 바뀜(설치된 Claude Code 확장 ${vb ? vb[1] : String(before)} → ${va ? va[1] : String(after)}). 계산식 차이 아님. 후보 = ${(claudeBin && claudeBin.seen || []).join(' ; ')}`;
  }
  if (key === 'extDir') return `설치된 VM 확장 폴더가 바뀜(package.json version ${pkg.version}). 계산식 차이 아님`;
  return '';
}

function main() {
  const at = stamp();
  // 전 (1): 같은 시각 p0_paths.js 종전 계산. p0 는 --root 가 없으면 projectRoot 설정 → 작업 폴더 순으로 찾음
  const before = plain(P0.pathsCompute());
  // 후: vibe-ctx.resolve
  const r = vctx.resolve({ cfg, workspaceFolders: wsList, extensionPath: extensionPath(), resolveClaude, cwd: process.cwd() });
  const project = Object.assign({}, r.project, { screenIdRe: r.project.screenIdRe ? r.project.screenIdRe.source : null });
  delete r.project;
  const after = plain(r);
  const keys = Object.keys(after);

  // 전 (2): baseline.json
  const basePath = path.join(REPO, 'Doc', 'vm_multi_project', 'p0', 'baseline.json');
  const base = JSON.parse(fs.readFileSync(basePath, 'utf8').replace(/^﻿/, ''));
  const baseVals = base.paths.values;

  const allKeys = [...new Set([...Object.keys(before), ...keys, ...Object.keys(baseVals)])];
  const rows1 = allKeys.map(k => {
    const eq = same(before[k], after[k]);
    return { key: k, before: before[k], after: after[k], same: eq, cause: eq ? '' : (k in before ? (k in after ? '계산식 차이' : 'vibe-ctx 결과에 키 없음') : '종전 계산에 키 없음') };
  });
  const rows2 = allKeys.map(k => {
    const eq = same(baseVals[k], after[k]);
    let cause = '';
    if (!eq) cause = ENV_KEYS.has(k) ? envCause(k, baseVals[k], after[k]) : (k in baseVals ? (k in after ? (same(before[k], after[k]) ? '12:15 이후 설정 또는 파일 변경(종전 계산도 같은 값)' : '계산식 차이') : 'vibe-ctx 결과에 키 없음') : 'baseline 에 키 없음');
    return { key: k, before: baseVals[k], after: after[k], same: eq, env_key: ENV_KEYS.has(k), cause };
  });
  const diff1 = rows1.filter(x => !x.same);
  const diff2 = rows2.filter(x => !x.same);
  const diff2NonEnv = diff2.filter(x => !x.env_key);

  const afterOut = {
    id: '20261202133648_SELF_2', made: at,
    command: 'node Doc/vm_multi_project/p1/p1_paths_diff.js' + (argv.length ? ' ' + argv.join(' ') : ''),
    cwd: process.cwd(), workspaceFolders: wsList, key_count: keys.length,
    values: after,
    project,
    sources: Object.assign({ extDir: after.extDir === VM_DIR ? 'repo tools/VibeManager' : 'installed extension', root: project.source }, cfgSource)
  };
  const diffOut = {
    id: '20261202133648_SELF_2', made: at,
    summary: {
      keys: keys.length,
      compare1_vs_p0_same_time: { label: '(1) 같은 시각 p0_paths.js 종전 계산 대비', same: rows1.length - diff1.length, diff: diff1.length, diff_keys: diff1.map(x => x.key) },
      compare2_vs_baseline: { label: '(2) baseline.json values(12:15) 대비', baseline: 'Doc/vm_multi_project/p0/baseline.json', same: rows2.length - diff2.length, diff: diff2.length, diff_keys: diff2.map(x => x.key), diff_env_keys: diff2.filter(x => x.env_key).map(x => x.key), diff_non_env_keys: diff2NonEnv.map(x => x.key) },
      root_source: project.source, project_file: project.file, warnings: project.warnings
    },
    compare1: rows1,
    compare2: rows2
  };
  fs.writeFileSync(path.join(HERE, 'paths_after.json'), JSON.stringify(afterOut, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(HERE, 'paths_diff.json'), JSON.stringify(diffOut, null, 2) + '\n', 'utf8');
  const line = `[p1_paths_diff ${at}] 키 ${keys.length} · (1) 종전 계산 대비 같음 ${rows1.length - diff1.length}/${rows1.length}, 차이 ${diff1.length}${diff1.length ? ' (' + diff1.map(x => x.key).join(',') + ')' : ''} · (2) baseline 대비 같음 ${rows2.length - diff2.length}/${rows2.length}, 차이 ${diff2.length}${diff2.length ? ' (' + diff2.map(x => x.key + (x.env_key ? ':환경' : '')).join(',') + ')' : ''} · 루트 출처 ${project.source}`;
  process.stdout.write(line + '\n');
  if (argv.includes('--print')) process.stdout.write(JSON.stringify(diffOut.summary, null, 2) + '\n');
  return diff1.length + diff2NonEnv.length === 0 ? 0 : 1;
}

if (require.main === module) process.exitCode = main();
module.exports = { main };
