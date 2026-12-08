'use strict';
// 2026-12-07 사용자 지시 '설정에 DB 연결 주소 및 계정정보(AS-IS, TO-BE), GIT DOWNLOAD, UPLOAD 주소, 계정, SOURCE BACKUP 주소 및 계정 등의 정보 설정부분' → 추가 승인
//   VM 설정 화면 환경설정 탭 '연결, 계정' 묶음의 읽기·쓰기. 값을 쓰는 곳은 지금 도구가 읽는 원천 그대로:
//   DB = tools/DbConn/dbconn.json 의 envFile(.env.asis) 안 <envPrefix>_<키>. 하네스·DB 도구가 실행 때마다 읽음.
//   Git = vibe/project.json git.download / git.uploadUi / git.backup. workbench 가 Download & Merge(--url, --branch, --cred-user), Upload(UI), Source Backup 에서 읽음.
//   비밀번호 = 화면으로 보내지 않음(있음/없음만). 새 값을 넣을 때만 바꿈. Git 비밀번호는 Windows 자격 증명 관리자(VM 은 계정 이름만 넘김).
//   Source Backup 계정 = leekc297 고정(사용자 상시 지시 2026-12-02 'VM 관련 소스 백업 = leekc297 만'). 화면에서 바꿀 수 없음.
const fs = require('fs'); const path = require('path');

const DB_LABEL = { host: '주소', port: '포트', database: 'DB 이름', service: '서비스(PDB)', user: '계정', password: '비밀번호', driver: '드라이버' };
const BACKUP_USER = 'leekc297';
const GIT = [
  { sec: 'download', title: 'Git Download (Source Download & Merge, FE·BE)', fields: [['url', '저장소 주소'], ['branch', '브랜치'], ['credUser', '계정']], note: '받기 전용. 원격 common 의 push 주소 no_push 확인 뒤에만 받음' },
  { sec: 'uploadUi', title: 'Git Upload (Source Upload(UI))', fields: [['url', '저장소 주소'], ['baseBranch', '기준 브랜치'], ['credUser', '계정']], note: '올릴 브랜치 이름 = feat/<화면ID>-<날짜>' },
  { sec: 'backup', title: 'VM Source Backup', fields: [['url', '저장소 주소'], ['branch', '브랜치'], ['credUser', '계정', true]], note: `계정 ${BACKUP_USER} 고정(2026-12-02 사용자 지시)` }
];
const RX = { url: /^https:\/\/[^\s"]+\.git$/, branch: /^[A-Za-z0-9._\/-]{1,100}$/, baseBranch: /^[A-Za-z0-9._\/-]{1,100}$/, credUser: /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/, port: /^\d{1,5}$/ };
const isO = x => !!x && typeof x === 'object' && !Array.isArray(x);
const today = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };

function dbconnOf(p) {
  const f = path.join(p.dbconnDir ? (path.isAbsolute(p.dbconnDir) ? p.dbconnDir : path.join(p.root, p.dbconnDir)) : path.join(p.root || '', 'tools', 'DbConn'), 'dbconn.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  const envFile = path.isAbsolute(j.envFile || '') ? j.envFile : path.join(p.root || '', j.envFile || '.env.asis');
  return { file: f, envFile, conns: isO(j.connections) ? j.connections : {} };
}
/** KEY=값 줄 읽기(주석, 빈 줄 제외) */
function readEnv(file) { const out = {}; if (!fs.existsSync(file)) return out; for (const l of fs.readFileSync(file, 'utf8').replace(/^﻿/, '').split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_.-]+)\s*=(.*)$/); if (m && !(m[1] in out)) out[m[1]] = m[2].trim(); } return out; }
function projectFile(p) { return path.join(p.root || '', 'vibe', 'project.json'); }

/** 화면용 값. 비밀번호 값은 넣지 않음 */
function read(p) {
  const out = { db: [], git: [], envFile: '', projectFile: projectFile(p), err: '' };
  try {
    const dc = dbconnOf(p); out.envFile = dc.envFile; const env = readEnv(dc.envFile);
    for (const [id, c] of Object.entries(dc.conns)) {
      const keys = isO(c.keys) ? c.keys : {}; const pre = String(c.envPrefix || '');
      out.db.push({ id, title: c.title || id, type: c.type || '', schema: c.schema || '', fields: Object.entries(keys).map(([name, k]) => { const envKey = `${pre}_${k}`; const secret = name === 'password'; const v = env[envKey]; return { name, label: DB_LABEL[name] || name, envKey, secret, value: secret ? '' : (v == null ? '' : v), has: v != null && v !== '' }; }) });
    }
  } catch (e) { out.err = `DB 연결 정의 읽기 실패: ${e.message}`; }
  let pj = {}; try { pj = JSON.parse(fs.readFileSync(out.projectFile, 'utf8').replace(/^﻿/, '')); } catch (e) { out.err = (out.err ? out.err + ' / ' : '') + `vibe/project.json 읽기 실패: ${e.message}`; }
  const g = isO(pj.git) ? pj.git : {};
  for (const s of GIT) { const o = isO(g[s.sec]) ? g[s.sec] : {}; out.git.push({ sec: s.sec, title: s.title, note: s.note, exists: isO(g[s.sec]), fields: s.fields.map(([k, label, ro]) => ({ key: k, label, ro: !!ro, value: o[k] == null ? '' : String(o[k]) })) }); }
  return out;
}

function checkVal(name, v) {
  const s = String(v == null ? '' : v);
  if (/[\r\n]/.test(s)) return '줄바꿈 안 됨';
  if (RX[name] && s !== '' && !RX[name].test(s)) return name === 'url' ? 'https://… .git 형식' : name === 'port' ? '숫자(1~5자리)' : '영문, 숫자, - . _ / 만';
  if (name === 'port' && s !== '' && (Number(s) < 1 || Number(s) > 65535)) return '포트 1~65535';
  return '';
}
/** DB 값 저장(.env.asis). values = { name: 값 }. 비밀번호는 빈 값이면 그대로 둠. 하루 첫 저장 때 사본 <envFile>.bak_vmset_<날짜> */
function writeDb(p, id, values) {
  const dc = dbconnOf(p); const c = dc.conns[id]; if (!c) return { err: `연결 정의 없음: ${id}` };
  const keys = isO(c.keys) ? c.keys : {}; const pre = String(c.envPrefix || ''); const set = {};
  for (const [name, v] of Object.entries(values || {})) {
    if (!(name in keys)) return { err: `알 수 없는 항목: ${name}` };
    const s = String(v == null ? '' : v).trim(); if (name === 'password' && s === '') continue;
    if (name !== 'password' && s === '' ) return { err: `${DB_LABEL[name] || name} 빈 값` };
    const e = checkVal(name, s); if (e) return { err: `${DB_LABEL[name] || name}: ${e}` };
    set[`${pre}_${keys[name]}`] = s;
  }
  if (!Object.keys(set).length) return { err: '', changed: [] };
  const src = fs.existsSync(dc.envFile) ? fs.readFileSync(dc.envFile, 'utf8') : ''; const eol = /\r\n/.test(src) ? '\r\n' : '\n';
  const lines = src.length ? src.split(/\r?\n/) : []; const done = new Set(); const changed = [];
  for (let i = 0; i < lines.length; i++) { const m = lines[i].match(/^(\s*)([A-Za-z0-9_.-]+)(\s*=\s*)(.*)$/); if (m && m[2] in set && !done.has(m[2])) { if (m[4].trim() !== set[m[2]]) changed.push(m[2]); lines[i] = m[1] + m[2] + m[3] + set[m[2]]; done.add(m[2]); } }
  const add = Object.keys(set).filter(k => !done.has(k));
  if (add.length) { while (lines.length && lines[lines.length - 1] === '') lines.pop(); for (const k of add) { lines.push(`${k}=${set[k]}`); changed.push(k); } lines.push(''); }
  if (!changed.length) return { err: '', changed };
  const bak = `${dc.envFile}.bak_vmset_${today()}`; if (src && !fs.existsSync(bak)) fs.copyFileSync(dc.envFile, bak);
  fs.writeFileSync(dc.envFile, lines.join(eol), 'utf8');
  const after = readEnv(dc.envFile); const bad = Object.keys(set).filter(k => after[k] !== set[k]);
  return bad.length ? { err: `저장 뒤 확인 실패: ${bad.join(', ')}` } : { err: '', changed, backup: fs.existsSync(bak) ? bak : '' };
}
/** Git 값 저장(vibe/project.json git.<sec>). 손으로 맞춘 줄 모양을 지키려 바뀌는 키의 값만 글자로 바꾸고, 바꾼 뒤 JSON 이 기대값과 같은지 확인 */
function writeGit(p, sec, values) {
  const spec = GIT.find(s => s.sec === sec); if (!spec) return { err: `알 수 없는 묶음: ${sec}` };
  const f = projectFile(p); const src = fs.readFileSync(f, 'utf8'); const j = JSON.parse(src.replace(/^﻿/, ''));
  if (!isO(j.git) || !isO(j.git[sec])) return { err: `vibe/project.json 에 git.${sec} 없음` };
  const want = JSON.parse(JSON.stringify(j)); const changed = [];
  for (const [k, v] of Object.entries(values || {})) {
    const fd = spec.fields.find(x => x[0] === k); if (!fd) return { err: `알 수 없는 항목: ${k}` };
    if (fd[2]) { if (String(v) !== String(j.git[sec][k] || '')) return { err: `${fd[1]} 는 바꿀 수 없음(${spec.note})` }; continue; }
    const s = String(v == null ? '' : v).trim(); if (!s) return { err: `${fd[1]} 빈 값` };
    const e = checkVal(k, s); if (e) return { err: `${fd[1]}: ${e}` };
    if (!(k in j.git[sec])) return { err: `git.${sec}.${k} 키 없음(project.json 에 먼저 키 필요)` };
    if (String(j.git[sec][k]) !== s) { want.git[sec][k] = s; changed.push(k); }
  }
  if (!changed.length) return { err: '', changed };
  // git → sec 블록 글자 범위
  const gi = src.search(/"git"\s*:\s*\{/); if (gi < 0) return { err: 'project.json git 위치 못 찾음' };
  const si = src.slice(gi).search(new RegExp(`"${sec}"\\s*:\\s*\\{`)); if (si < 0) return { err: `project.json git.${sec} 위치 못 찾음` };
  const st = gi + si; let depth = 0, en = -1, inStr = false;
  for (let i = src.indexOf('{', st); i < src.length; i++) { const ch = src[i]; if (inStr) { if (ch === '\\') i++; else if (ch === '"') inStr = false; continue; } if (ch === '"') inStr = true; else if (ch === '{') depth++; else if (ch === '}') { depth--; if (!depth) { en = i; break; } } }
  if (en < 0) return { err: 'project.json 블록 끝 못 찾음' };
  let blk = src.slice(st, en + 1);
  for (const k of changed) { const re = new RegExp(`("${k}"\\s*:\\s*)"(?:[^"\\\\]|\\\\.)*"`); if (!re.test(blk)) return { err: `git.${sec}.${k} 값이 글자가 아님` }; blk = blk.replace(re, (m0, a) => a + JSON.stringify(want.git[sec][k])); }
  const out = src.slice(0, st) + blk + src.slice(en + 1);
  let chk; try { chk = JSON.parse(out.replace(/^﻿/, '')); } catch (e) { return { err: `저장 전 확인 실패(JSON): ${e.message}` }; }
  if (JSON.stringify(chk) !== JSON.stringify(want)) return { err: '저장 전 확인 실패(다른 값이 바뀜). 저장 안 함' };
  const bak = `${f}.bak_vmset_${today()}`; if (!fs.existsSync(bak)) fs.copyFileSync(f, bak);
  fs.writeFileSync(f, out, 'utf8');
  return { err: '', changed, backup: bak };
}
/** 연결 확인 = 🩺 DB 접속 확인 메뉴와 같은 tools/DbConn/probe.py <id>. 출력은 probe.py 가 비밀번호를 가린 줄. 반환 { ok, code, line } */
function probe(api, id) {
  const p = api.paths(); const dir = p.dbconnDir ? (path.isAbsolute(p.dbconnDir) ? p.dbconnDir : path.join(p.root, p.dbconnDir)) : path.join(p.root, 'tools', 'DbConn');
  const file = path.join(dir, 'probe.py'); if (!/^[A-Za-z0-9_-]{1,40}$/.test(String(id || ''))) return Promise.resolve({ ok: false, code: -1, line: `연결 이름 형식 오류: ${id}` });
  if (!fs.existsSync(file)) return Promise.resolve({ ok: false, code: -1, line: `probe.py 없음: ${file}` });
  const ex = api._execFile || ((...a) => require('./proc-registry').cp('vm-settings-conn').execFile(...a));
  return new Promise(res => ex(p.python || 'python', [file, String(id)], { cwd: dir, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }), timeout: 120000, windowsHide: true, encoding: 'utf8' }, (e, so) => {
    const lines = String(so || '').split(/\r?\n/).filter(Boolean); const hit = lines.find(l => l.startsWith('[')) || lines.pop() || (e ? String(e.message || e) : '');
    res({ ok: !e, code: e ? (typeof e.code === 'number' ? e.code : 1) : 0, line: hit.slice(0, 300) });
  }));
}
/** workbench 용: 프로젝트 git 묶음 값(없으면 빈 객체) */
function gitConf(p, sec) { try { const j = JSON.parse(fs.readFileSync(projectFile(p), 'utf8').replace(/^﻿/, '')); return isO(j.git) && isO(j.git[sec]) ? j.git[sec] : {}; } catch { return {}; } }
module.exports = { read, writeDb, writeGit, gitConf, probe, readEnv, checkVal, GIT, BACKUP_USER };
