// vm-projects.js : VM 프로젝트 목록 ~/.vibe-manager/projects.json 읽기·쓰기 (VM 멀티 프로젝트 P2, 개선안 20261202171743_SELF, 2026-12-02)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 5.1절. VS Code API 를 부르지 않는다. 홈 폴더는 o.home 으로 받음(시험은 임시 폴더)
//   형식 { projects: [{ id, name, root, lastUsed }], lastSelected }. 목록에 없는 키, 항목의 다른 키는 그대로 둠
//   읽기: 파일 없음 = 빈 목록. 구문 오류 = 빈 목록 + warnings 1줄. vibe-ctx.js 가 읽는 { projects: { id: root|{root} } } 형식도 배열로 바꿔 읽음
//   쓰기: 잠금 파일(projects.json.lock) 잡고 다시 읽은 뒤 고침 → fs-retry writeFileAtomic(임시 파일 뒤 이름 바꾸기)
//     구문 오류 파일에는 쓰지 않음(빈 목록으로 덮어써 기존 항목을 잃지 않게). 오류 code = 'EREGISTRY'
//   같은 id 두 번 등록 = 오류 code 'EDUP'. 루트 폴더 없는 항목은 list() 에 missing: true 만 붙이고 지우지 않음
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { writeFileAtomic } = require('./fs-retry');
const { loadProject } = require('./vibe-ctx');

const LOCK_WAIT_MS = 5000;   // 잠금 대기 상한
const LOCK_STALE_MS = 15000; // 이 시간보다 오래된 잠금 파일 = 끝나지 않은 프로세스가 남긴 것으로 보고 지움
const sleep = ms => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { const t = Date.now() + ms; while (Date.now() < t) { /* 대기 */ } } };

function homeOf(o) { return (o && o.home) || os.homedir(); }
function dirOf(o) { return path.join(homeOf(o), '.vibe-manager'); }
function fileOf(o) { return path.join(dirOf(o), 'projects.json'); }
function err(code, msg) { const e = new Error(msg); e.code = code; return e; }

// 항목 배열로 맞추기. 배열 형식 = 그대로, 객체 형식 { id: root|{root} } = 배열로
function normProjects(ps) {
  if (Array.isArray(ps)) return ps.filter(p => p && typeof p === 'object' && p.id).map(p => Object.assign({}, p));
  if (ps && typeof ps === 'object') return Object.keys(ps).map(id => { const v = ps[id]; return typeof v === 'string' ? { id, root: v } : Object.assign({ id }, v || {}); });
  return [];
}

// 파일 읽기. { file, data, projects, lastSelected, warnings, broken }
function readRaw(o) {
  const file = fileOf(o); const warnings = [];
  let text; try { text = fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code !== 'ENOENT') warnings.push(`VM 프로젝트 목록 읽기 실패, 빈 목록으로 진행: ${file} ${e.code || e.message}`);
    return { file, data: {}, projects: [], lastSelected: '', warnings, broken: e.code !== 'ENOENT' };
  }
  let data;
  try { data = JSON.parse(text.replace(/^﻿/, '')); } catch (e) {
    warnings.push(`VM 프로젝트 목록 구문 오류, 빈 목록으로 진행: ${file} ${e.message}`);
    return { file, data: {}, projects: [], lastSelected: '', warnings, broken: true };
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    warnings.push(`VM 프로젝트 목록 형식 오류(객체 아님), 빈 목록으로 진행: ${file}`);
    return { file, data: {}, projects: [], lastSelected: '', warnings, broken: true };
  }
  return { file, data, projects: normProjects(data.projects), lastSelected: typeof data.lastSelected === 'string' ? data.lastSelected : '', warnings, broken: false };
}

// 잠금 잡고 fn(현재 목록) 실행 뒤 저장. fn 이 false 를 돌려주면 저장하지 않음
function mutate(o, fn) {
  const file = fileOf(o); const lock = file + '.lock';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const t0 = Date.now(); let fd = null;
  for (;;) {
    try { fd = fs.openSync(lock, 'wx'); break; } catch (e) {
      if (e.code !== 'EEXIST' && e.code !== 'EPERM' && e.code !== 'EBUSY') throw e;
      try { if (Date.now() - fs.statSync(lock).mtimeMs > LOCK_STALE_MS) { fs.unlinkSync(lock); continue; } } catch { /* 그 사이 풀림 */ }
      if (Date.now() - t0 > LOCK_WAIT_MS) throw err('ELOCK', `VM 프로젝트 목록 잠금 대기 ${LOCK_WAIT_MS}ms 초과: ${lock}`);
      sleep(20 + Math.floor(Math.random() * 30));
    }
  }
  try {
    try { fs.writeSync(fd, String(process.pid)); } catch { /* 내용은 참고용 */ }
    const cur = readRaw(o);
    if (cur.broken) throw err('EREGISTRY', `VM 프로젝트 목록을 고치지 않음(파일을 먼저 고칠 것): ${cur.warnings.join(' / ')}`);
    const ret = fn(cur);
    if (ret === false) return cur;
    const data = Object.assign({}, cur.data, { projects: cur.projects, lastSelected: cur.lastSelected || '' });
    writeFileAtomic(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
    return cur;
  } finally {
    try { fs.closeSync(fd); } catch { }
    try { fs.unlinkSync(lock); } catch { }
  }
}

const now = () => new Date().toISOString();
const sameId = (a, b) => String(a) === String(b);

/** 목록. 항목마다 missing(루트 폴더 없음) 표시. { file, projects, lastSelected, warnings } */
function list(o) {
  const r = readRaw(o);
  return { file: r.file, projects: r.projects.map(p => Object.assign({}, p, { missing: !p.root || !fs.existsSync(p.root) })), lastSelected: r.lastSelected, warnings: r.warnings };
}

/** id 한 건. 없으면 null */
function get(id, o) { return list(o).projects.find(p => sameId(p.id, id)) || null; }

/** 등록. 같은 id 있으면 EDUP. 돌려주는 값 = 저장한 항목 */
function add(p, o) {
  const id = p && String(p.id || '').trim(); const root = p && String(p.root || '').trim();
  if (!id) throw err('EINVAL', 'VM 프로젝트 id 없음');
  if (!root) throw err('EINVAL', `VM 프로젝트 루트 없음: ${id}`);
  const rec = { id, name: String((p.name || id)).trim(), root: path.resolve(root), lastUsed: now() };
  mutate(o, cur => {
    if (cur.projects.some(x => sameId(x.id, id))) throw err('EDUP', `같은 id 이미 있음: ${id}`);
    cur.projects.push(rec);
  });
  return rec;
}

/** 마지막 사용 갱신 + lastSelected = id. 돌려주는 값 = 갱신한 항목, 없으면 null(저장 안 함) */
function touch(id, o) {
  let hit = null;
  mutate(o, cur => {
    hit = cur.projects.find(x => sameId(x.id, id)) || null;
    if (!hit) return false;
    hit.lastUsed = now(); cur.lastSelected = hit.id;
  });
  return hit;
}

/** 지우기. 지웠으면 true. lastSelected 가 그 id 면 비움 */
function remove(id, o) {
  let done = false;
  mutate(o, cur => {
    const n = cur.projects.length;
    cur.projects = cur.projects.filter(x => !sameId(x.id, id));
    done = cur.projects.length !== n;
    if (!done) return false;
    if (sameId(cur.lastSelected, id)) cur.lastSelected = '';
  });
  return done;
}

/**
 * 작업 폴더로 프로젝트 알아내기(목록에 쓰지 않음)
 *   vibe/project.json 있으면 그 id(id 없으면 폴더 이름), 없고 tools/AsisFacts 가 있으면 NSCM, 둘 다 없으면 null
 *   project.json 구문 오류 = warnings 1줄 + tools/AsisFacts 확인으로 진행
 * @returns {{ id, name, root, source, warnings } | null}
 */
function detect(dir, o) {
  const warnings = (o && Array.isArray(o.warnings)) ? o.warnings : [];
  if (!dir) return null;
  const root = path.resolve(dir);
  const pj = loadProject(root);
  if (pj && !pj.error) { const d = pj.data || {}; const id = String(d.id || path.basename(root)); return { id, name: d.name || id, root, source: 'project.json', warnings }; }
  if (pj && pj.error) warnings.push(`project.json 구문 오류: ${pj.file} ${pj.error}`);
  if (fs.existsSync(path.join(root, 'tools', 'AsisFacts'))) return { id: 'NSCM', name: 'NSCM', root, source: 'tools/AsisFacts', warnings };
  return null;
}

// 2026-12-03 개선안 20261203031526_SELF: 프로젝트 생성 양식(vibe/project.json)에 defaultScreen, domains 기록
//   extension.js projLabels 가 읽는 키. 값을 안 주면 빈 값('', [])으로 적고 extension.js 가 종전 값(DMF0052, SCP·SSP)을 씀
function normDomains(v) {
  const a = Array.isArray(v) ? v : (typeof v === 'string' ? v.split(',') : []);
  return a.map(x => String(x).trim()).filter(Boolean);
}

/** 프로젝트 생성 양식. { id, name, defaultScreen, domains } + p 의 다른 키 */
function projectTemplate(p) {
  const id = p && String(p.id || '').trim();
  if (!id) throw err('EINVAL', 'VM 프로젝트 id 없음');
  const rest = Object.assign({}, p); delete rest.id; delete rest.name; delete rest.defaultScreen; delete rest.domains;
  return Object.assign({ id, name: String(p.name || id).trim(), defaultScreen: String(p.defaultScreen || '').trim(), domains: normDomains(p.domains) }, rest);
}

/**
 * <root>/vibe/project.json 쓰기. 파일 없음 = 양식 전체를 씀. 있음 = defaultScreen, domains 중 없는 키만 더하고 다른 키는 그대로 둠
 *   구문 오류 파일에는 쓰지 않음(code 'EPROJECT')
 * @returns {{ file, created, added: string[] }}
 */
function writeProjectJson(root, p) {
  if (!root) throw err('EINVAL', 'VM 프로젝트 루트 없음');
  const file = path.join(path.resolve(root), 'vibe', 'project.json');
  const tpl = projectTemplate(p);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeFileAtomic(file, JSON.stringify(tpl, null, 2) + '\n', 'utf8');
    return { file, created: true, added: Object.keys(tpl) };
  }
  let data;
  try { data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch (e) { throw err('EPROJECT', `project.json 구문 오류, 고치지 않음: ${file} ${e.message}`); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw err('EPROJECT', `project.json 형식 오류(객체 아님), 고치지 않음: ${file}`);
  const added = ['defaultScreen', 'domains'].filter(k => !Object.prototype.hasOwnProperty.call(data, k));
  if (!added.length) return { file, created: false, added };
  for (const k of added) data[k] = tpl[k];
  writeFileAtomic(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  return { file, created: false, added };
}

module.exports = { list, get, add, touch, remove, detect, fileOf, normProjects, projectTemplate, writeProjectJson, LOCK_WAIT_MS, LOCK_STALE_MS };
