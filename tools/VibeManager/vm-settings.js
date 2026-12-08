'use strict';
// 2026-12-07 사용자 지시 'VM 의 현재 설정은 그대로 유지하고, 설정에서 아래의 2개 중 하나를 설정할 수 있도록. 설정의 경우에도 VSCODE 설정 사용하지 않고,
//   VM에서 설정의 모든 것을 별도관리 할 수 있도록 사용자설정으로, VS CODE 설정분도 VM 에서 설정 화면 별도로 관리하면서 필요 시 변경할 수 있도록'
//   VM 사용자 설정 = ~/.vibe-manager/user-settings.json (VS Code 설정 파일과 따로). 형식 { version, migratedAt, vm: { 키: 값 }, vscode: { 키: 값 }, vscodeAt }
//   vm     = VM 설정. 키 = package.json contributes.configuration 의 vibeManager.* 에서 'vibeManager.' 를 뺀 것 + VM 만 쓰는 키(EXTRA).
//            처음 켤 때 VS Code 에 저장된 vibeManager.* 값(사용자, 작업 영역)을 그대로 옮겨 현재 설정을 유지(migrate). 그 뒤로 VM 은 이 파일만 읽음.
//   vscode = VS Code 설정 관리분. VM 설정 화면에서 VS Code 사용자 설정을 가져와(snapshot) 보관하고, 고쳐서 VS Code 에 적용(apply).
//   inputMode = 'vm'(기본, VM 입력 팝업) | 'vscode'(VS Code 상단 입력창). vm-popup 이 읽음.
const fs = require('fs'); const path = require('path'); const os = require('os');

const EXTRA = {
  inputMode: { type: 'string', enum: ['vm', 'vscode'], default: 'vm', group: '입력',
    enumLabels: ['VM 입력 팝업(VM 창 안)', 'VS Code 상단 입력창'],
    description: '값 입력, 목록 선택을 받는 곳. vm = VM 창 안 팝업(VMU, VMA, VMO, VMW 중 앞에 있는 창, 없으면 VM 입력 창). vscode = VS Code 상단 명령어 입력창(종전 방식)' },
  // 2026-12-07 사용자 지시 'claude 에 연결할지? copilot 에 연결할지? 에 대한 설정' → '지금 만들기'. copilot-lm.js 가 읽음
  aiProvider: { type: 'string', enum: ['claude', 'copilot'], default: 'claude', group: 'AI 접속',
    enumLabels: ['Claude Code(claude.exe, Anthropic 서버 접속)', 'Copilot(VS Code 채팅 모델, GitHub 서버 접속)'],
    description: 'VMU, VMA 채팅 프롬프트를 보낼 곳. claude = Claude Code(파일 읽기, 수정, 명령 실행 가능). copilot = VS Code 언어 모델 기능(vscode.lm)으로 Copilot 채팅 모델에 보냄. 보안망에서 Anthropic 서버가 막히고 Copilot 채팅은 될 때 씀. Copilot 은 도구 없이 답만 함(첨부 파일 내용은 함께 보냄). 체인, VMW, VMO 의 AI 단계는 파일 수정이 필요해 이 값과 관계없이 Claude Code 를 씀' },
  copilotModel: { type: 'string', default: '', group: 'AI 접속',
    description: 'Copilot 으로 보낼 때 쓸 모델 id 또는 family(예 claude-sonnet-4). 빈 값 = Copilot 모델 중 이름에 claude 가 든 첫 모델, 없으면 첫 모델. VM 설정 화면 \'Copilot 모델 목록\' 단추로 이 PC 에서 고를 수 있는 목록을 봄' }
};
// 2026-12-07 사용자 지시 '올빗모드에서 외계인 표기 여부도 설정에 추가, 최초 은하를 복합은하로 할지도 설정에서 선택'. orch-orbit.js 가 읽음(window.JV_CFG)
EXTRA.orbitAlien = { type: 'boolean', default: false, group: 'VMO PULSE',
  description: 'PULSE 모드에서 객체 사이를 뛰어다니는 캐릭터(VM 로봇) 표시. 끔(기본) = 안 보임. 바꾸면 열린 VMO 창에 바로 적용' };
EXTRA.orbitGalaxy = { type: 'string', enum: ['both', 'obj', 'menu'], default: 'both', group: 'VMO PULSE',
  enumLabels: ['복합 은하(기능 항목 + 메뉴 궤도, 기본)', '항목 은하만(기능 항목)', '메뉴 은하만(메뉴 궤도)'],
  description: 'PULSE 모드를 처음 열 때 보이는 은하. 가운데 V 아이콘 더블클릭으로 바꾸는 순환(복합 → 항목 → 메뉴)은 그대로. 바꾸면 열린 VMO 창의 은하도 바로 바뀜(12-07 사용자 \'은하의 최초 설정을 변경했을 때도, 현재의 설정이 바로 변경되도록\')' };
const SECRET = /(token|password|passwd|secret|apikey|api_key|credential)/i;

let FILE = process.env.VM_USER_SETTINGS || path.join(os.homedir(), '.vibe-manager', 'user-settings.json');
let schemaMemo = null, data = null; const subs = [];

/** 설정 목록: package.json 의 vibeManager.* + EXTRA. { 키: { type, default, enum, description, group } } */
function schema() {
  if (schemaMemo) return schemaMemo;
  const out = {};
  try {
    const pj = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
    const c = pj.contributes && pj.contributes.configuration; const list = Array.isArray(c) ? c : [c];
    for (const x of list) for (const [k, v] of Object.entries((x && x.properties) || {})) {
      if (!k.startsWith('vibeManager.')) continue; const key = k.slice('vibeManager.'.length);
      out[key] = { type: v.type, default: v.default, enum: v.enum, enumLabels: v.enumDescriptions, description: v.description || v.markdownDescription || '', group: groupOf(key) };
    }
  } catch { /* package.json 없음(시험) */ }
  for (const [k, v] of Object.entries(EXTRA)) out[k] = v;
  schemaMemo = out; return out;
}
function groupOf(k) {
  if (/^orch\./.test(k)) return 'VMO';
  if (/^jobs\./.test(k)) return 'VMW';
  if (/claude|agent|model|Permission/i.test(k)) return 'Claude';
  if (/Dir$|^projectRoot$|^envFiles$|^excludeScreenPatterns$/.test(k)) return '폴더, 경로';
  if (/Command$|^powershell$/.test(k)) return '실행 파일';
  return '화면, 표시';
}

function load() {
  if (data) return data;
  try { data = JSON.parse(fs.readFileSync(FILE, 'utf8').replace(/^﻿/, '')); } catch { data = null; }
  if (!data || typeof data !== 'object') data = { version: 1, vm: {}, vscode: {} };
  if (!data.vm || typeof data.vm !== 'object') data.vm = {};
  if (!data.vscode || typeof data.vscode !== 'object') data.vscode = {};
  return data;
}
function save() {
  const d = load(); fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(d, null, 2) + '\n', 'utf8'); fs.renameSync(tmp, FILE);
}
function exists() { try { return fs.statSync(FILE).isFile(); } catch { return false; } }

/** 처음 켤 때 한 번: VS Code 에 저장된 vibeManager.* 값을 VM 사용자 설정으로 옮김(현재 설정 유지). 반환 = 옮긴 키 목록 */
function migrate(vscode) {
  // 실제 VS Code(env.appRoot 있음)에서만 옮기고 파일을 만듦. 시험의 가짜 vscode 로 실제 ~/.vibe-manager 를 만들면 다음 실행 때 옮기기를 건너뛰어 현재 설정을 잃음(2026-12-07 14:14 시험 실행에서 생김, 지움)
  if (!vscode || !vscode.env || typeof vscode.env.appRoot !== 'string' || !vscode.env.appRoot) return [];
  const d = load(); if (d.migratedAt) return [];
  const moved = [];
  try {
    const c = vscode.workspace.getConfiguration('vibeManager');
    for (const key of Object.keys(schema())) {
      if (EXTRA[key]) continue; let ins = null; try { ins = c.inspect(key); } catch { ins = null; }
      if (!ins) continue;
      const v = ins.workspaceFolderValue !== undefined ? ins.workspaceFolderValue : ins.workspaceValue !== undefined ? ins.workspaceValue : ins.globalValue;
      if (v !== undefined && d.vm[key] === undefined) { d.vm[key] = v; moved.push(key); }
    }
  } catch { /* VS Code 밖 */ }
  d.migratedAt = new Date().toISOString(); d.migrated = moved; save();
  return moved;
}

/** VM 설정 값. 사용자 설정 → 기본값 */
function get(key, def) {
  const d = load(); if (Object.prototype.hasOwnProperty.call(d.vm, key)) return d.vm[key];
  const s = schema()[key]; if (s && s.default !== undefined) return s.default;
  return def;
}
/** vibe-ctx, extension 의 cfg() 자리: { get(k, def) } */
function cfg() { return { get, has: k => Object.prototype.hasOwnProperty.call(load().vm, k), inspect: k => ({ key: k, defaultValue: (schema()[k] || {}).default, globalValue: load().vm[k] }) }; }

function check(key, v) {
  const s = schema()[key]; if (!s) return `모르는 설정: ${key}`;
  if (v === undefined) return '';
  if (s.type === 'boolean' && typeof v !== 'boolean') return 'true 또는 false';
  if (s.type === 'number' && (typeof v !== 'number' || !isFinite(v))) return '숫자';
  if (s.type === 'string' && typeof v !== 'string') return '글자';
  if (s.type === 'array' && !Array.isArray(v)) return '목록(JSON 배열)';
  if (s.enum && !s.enum.includes(v)) return `${s.enum.join(', ')} 중 하나`;
  return '';
}
/** 값 바꾸기. v === undefined = 기본값으로(사용자 설정에서 뺌). 반환 = 오류 글('' = 성공) */
function set(key, v) {
  const e = check(key, v); if (e) return e;
  const d = load(); const before = d.vm[key];
  if (v === undefined) delete d.vm[key]; else d.vm[key] = v;
  save(); if (JSON.stringify(before) !== JSON.stringify(v)) fire([key]);
  return '';
}
/** 바뀜 알림. f(keys, ev) — ev.affectsConfiguration('vibeManager.x') 를 VS Code 이벤트처럼 씀 */
function onChange(f) { subs.push(f); return { dispose() { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); } }; }
function fire(keys) {
  const ev = { keys, affectsConfiguration: s => s === 'vibeManager' || keys.some(k => `vibeManager.${k}` === s || `vibeManager.${k}`.startsWith(s + '.')) };
  for (const f of subs.slice()) { try { f(keys, ev); } catch { /* 듣는 쪽 오류 */ } }
}

// ── VS Code 설정 관리분 ──
/** VS Code 사용자 설정 파일 경로(Windows %APPDATA%\Code\User\settings.json 등) */
function vscodeUserFile(vscode) {
  const app = (vscode && vscode.env && vscode.env.appName) || 'Visual Studio Code';
  const dirName = /insiders/i.test(app) ? 'Code - Insiders' : /oss/i.test(app) ? 'Code - OSS' : 'Code';
  const base = process.platform === 'win32' ? (process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')) : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support') : (process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'));
  return path.join(base, dirName, 'User', 'settings.json');
}
/** JSONC(주석, 끝 쉼표) 읽기 */
function parseJsonc(s) {
  let out = '', i = 0, str = false;
  while (i < s.length) {
    const c = s[i], n = s[i + 1];
    if (str) { out += c; if (c === '\\') { out += n || ''; i += 2; continue; } if (c === '"') str = false; i++; continue; }
    if (c === '"') { str = true; out += c; i++; continue; }
    if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i += 2; continue; }
    out += c; i++;
  }
  return JSON.parse(out.replace(/^﻿/, '').replace(/,(\s*[}\]])/g, '$1'));
}
/** VS Code 사용자 설정 목록(vibeManager.* 제외). 비밀 값(SECRET)은 값 대신 숨김 표시 */
function vscodeUser(vscode) {
  let raw = {}; try { raw = parseJsonc(fs.readFileSync(vscodeUserFile(vscode), 'utf8')); } catch { raw = {}; }
  const out = {};
  for (const [k, v] of Object.entries(raw)) { if (k.startsWith('vibeManager.')) continue; out[k] = v; }
  return out;
}
function isSecret(k) { return SECRET.test(k); }
/** VS Code 사용자 설정을 VM 에 보관(비밀 키 제외). 반환 = 보관한 키 수 */
function vscodeSnapshot(vscode) {
  const cur = vscodeUser(vscode); const d = load(); let n = 0;
  for (const [k, v] of Object.entries(cur)) { if (isSecret(k)) continue; d.vscode[k] = v; n++; }
  d.vscodeAt = new Date().toISOString(); save(); return n;
}
/** VM 에 보관한 VS Code 설정 1개 바꾸기(v undefined = 보관에서 뺌) */
function vscodeKeep(key, v) { if (!key || isSecret(key) || String(key).startsWith('vibeManager.')) return '이 키는 VM 에서 관리하지 않음'; const d = load(); if (v === undefined) delete d.vscode[key]; else d.vscode[key] = v; save(); return ''; }
/** VS Code 사용자 설정에 적용. keys 비우면 VM 에 보관한 전부. 반환 { ok:[키], fail:[[키, 오류]] } */
async function vscodeApply(vscode, keys) {
  const d = load(); const ks = (keys && keys.length ? keys : Object.keys(d.vscode)).filter(k => Object.prototype.hasOwnProperty.call(d.vscode, k));
  const ok = [], fail = [];
  for (const k of ks) {
    if (isSecret(k) || k.startsWith('vibeManager.')) { fail.push([k, 'VM 에서 관리하지 않는 키']); continue; }
    try {
      await vscode.workspace.getConfiguration().update(k, d.vscode[k], vscode.ConfigurationTarget.Global); // 언어별 설정([python] 등)도 같은 키로 됨
      ok.push(k);
    } catch (e) { fail.push([k, String(e && e.message || e)]); }
  }
  return { ok, fail };
}

/** VM 이 쓰는 기록(설정 아님): meta(k) = 읽기, meta(k, v) = 쓰기. 예: modelList 모은 날짜(model-list.js) */
function meta(k, v) { const d = load(); if (!d.meta || typeof d.meta !== 'object') d.meta = {}; if (arguments.length < 2) return d.meta[k]; d.meta[k] = v; save(); return v; }
function file() { return FILE; }
function _reset(f) { if (f) FILE = f; data = null; schemaMemo = null; subs.length = 0; }
module.exports = { schema, get, set, meta, cfg, check, migrate, onChange, fire, file, exists, load, vscodeUserFile, vscodeUser, vscodeSnapshot, vscodeKeep, vscodeApply, parseJsonc, isSecret, EXTRA, _reset };
