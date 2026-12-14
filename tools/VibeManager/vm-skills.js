// vm-skills.js : 스킬 표(VM 멀티 프로젝트 플랜 5.4, 개선안 20261204194544_SELF, 2026-12-04)
//   선언 원천 = 팩 pack.json skills(vibe-ctx.js packList) + project.json skills { required, recommended, steps }
//   설치 위치 = 프로젝트 <root>/.claude/skills/<이름>/SKILL.md, 사용자 <home>/.claude/skills/<이름>/SKILL.md (프로젝트 먼저)
//   판 = SKILL.md 머리(--- ~ ---) 의 version 줄(metadata 아래 들여쓴 version 도 읽음). 없으면 ''
//   단계별 연결 = project.json skills.steps, pack.json skills.steps 의 { "<단계>": ["스킬", ...] }
//   필수 스킬이 하나라도 없는 팩 축 = '프로젝트 스킬 만들기 BATCH JOB 초안'(재료 = 프로젝트 분석 산출물, 팩 룰)
//   2026-12-13 개선안 20261204215826_SELF: 팩 없는 축 1건씩, project.json 필수 스킬 없음 1건도 초안(재료 = 프로젝트 분석 산출물)
//   설치, 내려받기는 하지 않음(읽기만). candidates, install 은 아래 설명(승인 기록 없는 install 거부)
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');

const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const strList = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && x) : []);
const readText = f => { try { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); } catch { return null; } };
const readJson = f => { const t = readText(f); if (t == null) return null; try { return JSON.parse(t); } catch { return null; } };

/** SKILL.md 머리에서 version 값. 머리가 없거나 version 줄이 없으면 '' */
function skillVersion(text) {
  if (typeof text !== 'string') return '';
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return '';
  const v = m[1].match(/^[ \t]*version[ \t]*:[ \t]*(.+?)[ \t]*$/m);
  return v ? v[1].replace(/^['"]|['"]$/g, '') : '';
}

/** 설치 폴더 하나의 스킬 목록 { 이름: { dir, file, version } }. 하위 폴더에 SKILL.md 가 있는 것만(연결 폴더 포함) */
function scanDir(dir) {
  const out = {};
  let names = [];
  try { names = fs.readdirSync(dir); } catch { return out; }
  for (const n of names) {
    const file = path.join(dir, n, 'SKILL.md');
    let st = null; try { st = fs.statSync(file); } catch { st = null; }
    if (!st || !st.isFile()) continue;
    out[n] = { dir: path.join(dir, n), file, version: skillVersion(readText(file)) };
  }
  return out;
}

/** 설치 위치 2곳 */
function skillDirs(ctx, opt) {
  const home = (opt && opt.home) || os.homedir();
  const dirs = [];
  if (ctx && ctx.root) dirs.push({ where: '프로젝트', dir: path.join(ctx.root, '.claude', 'skills') });
  dirs.push({ where: '사용자', dir: path.join(home, '.claude', 'skills') });
  return dirs;
}

// { 단계: [스킬] } → 스킬별 단계 목록에 더함
function addSteps(map, steps) {
  if (!isObj(steps)) return;
  for (const step of Object.keys(steps)) for (const s of strList(steps[step])) {
    if (!map[s]) map[s] = [];
    if (!map[s].includes(step)) map[s].push(step);
  }
}

/**
 * 스킬 표
 * @param ctx vibe-ctx resolve() 결과(root, project.packs, project.skills)
 * @param opt { home, packs(packList 결과 대신 쓸 배열), packsDir }
 * @returns { dirs, rows, installed, drafts, counts }
 *   rows = [{ name, need: 'required'|'recommended', from: [{ kind: 'pack', axis, pack } | { kind: 'project' }], status: '설치됨'|'없음', places: [{ where, dir }], version, steps }]
 *   installed = 설치됐지만 선언에 없는 스킬 포함 전체 [{ name, where, dir, version }]
 *   drafts = [{ kind: 'pack'|'nopack'|'project', axis, pack, missing, title, materials }] project 는 axis, pack 이 ''
 */
function table(ctx, opt) {
  opt = opt || {};
  const packs = Array.isArray(opt.packs) ? opt.packs : require('./vibe-ctx.js').packList(ctx, { packsDir: opt.packsDir });
  const pjSkills = (ctx && ctx.project && isObj(ctx.project.skills)) ? ctx.project.skills : {};
  const dirs = skillDirs(ctx, opt);
  const found = dirs.map(d => ({ where: d.where, list: scanDir(d.dir) }));

  const need = new Map(); // 이름 → row
  const stepMap = {};
  const add = (name, kind, src) => {
    let r = need.get(name);
    if (!r) { r = { name, need: kind, from: [], status: '없음', places: [], version: '', steps: [] }; need.set(name, r); }
    if (kind === 'required') r.need = 'required';
    if (!r.from.some(f => f.kind === src.kind && f.axis === src.axis)) r.from.push(src);
  };
  for (const p of packs) {
    if (!p || p.missing || p.error) continue;
    const sk = isObj(p.skills) ? p.skills : {};
    for (const s of strList(sk.required)) add(s, 'required', { kind: 'pack', axis: p.axis, pack: p.name });
    for (const s of strList(sk.recommended)) add(s, 'recommended', { kind: 'pack', axis: p.axis, pack: p.name });
    const raw = p.file ? readJson(p.file) : null;
    if (isObj(raw) && isObj(raw.skills)) addSteps(stepMap, raw.skills.steps);
  }
  for (const s of strList(pjSkills.required)) add(s, 'required', { kind: 'project' });
  for (const s of strList(pjSkills.recommended)) add(s, 'recommended', { kind: 'project' });
  addSteps(stepMap, pjSkills.steps);

  const rows = [...need.values()].sort((a, b) => (a.need === b.need ? (a.name < b.name ? -1 : 1) : a.need === 'required' ? -1 : 1));
  for (const r of rows) {
    for (const f of found) { const hit = f.list[r.name]; if (hit) { r.places.push({ where: f.where, dir: hit.dir }); if (!r.version) r.version = hit.version; } }
    r.status = r.places.length ? '설치됨' : '없음';
    r.steps = stepMap[r.name] || [];
  }

  const installed = [];
  for (const f of found) for (const n of Object.keys(f.list).sort()) installed.push({ name: n, where: f.where, dir: f.list[n].dir, version: f.list[n].version });

  const drafts = [];
  const isMissing = s => !!need.get(s) && need.get(s).status === '없음';
  const inPackDraft = new Set();
  for (const p of packs) {
    if (!p || p.error) continue;
    if (p.missing) { // 팩 없는 축: 팩 선언을 읽을 수 없어 없는 스킬 이름은 비워 둠
      drafts.push({ kind: 'nopack', axis: p.axis, pack: p.name, missing: [], title: `프로젝트 스킬 만들기 BATCH JOB 초안: ${p.axis}/${p.name} (팩 없음)`, materials: ['프로젝트 분석 산출물'] });
      continue;
    }
    const missing = strList(p.skills && p.skills.required).filter(isMissing);
    if (!missing.length) continue;
    missing.forEach(s => inPackDraft.add(s));
    drafts.push({
      kind: 'pack',
      axis: p.axis, pack: p.name, missing,
      title: `프로젝트 스킬 만들기 BATCH JOB 초안: ${p.axis}/${p.name} (없는 스킬 ${missing.join(', ')})`,
      materials: ['프로젝트 분석 산출물', `팩 룰 ${p.file ? path.dirname(p.file) : p.dir}`]
    });
  }
  // 프로젝트 필수 스킬: 팩 초안에 이미 든 이름은 뺌
  const pjMissing = [...new Set(strList(pjSkills.required))].filter(s => isMissing(s) && !inPackDraft.has(s));
  if (pjMissing.length) drafts.push({ kind: 'project', axis: '', pack: '', missing: pjMissing, title: `프로젝트 스킬 만들기 BATCH JOB 초안: project.json (없는 스킬 ${pjMissing.join(', ')})`, materials: ['프로젝트 분석 산출물'] });

  const counts = { need: rows.length, installed: rows.filter(r => r.status === '설치됨').length, missing: rows.filter(r => r.status === '없음').length };
  return { dirs, rows, installed, drafts, counts };
}

// 스킬 받기 후보, 승인 뒤 설치 경로(개선안 20261204194545_SELF, 2026-12-04)
//   candidates = 로컬 목록만 씀(네트워크 호출 없음). 외부 조회는 마법사 화면 버튼 승인 때 따로 함
//   install = 승인 기록 { approvedBy, at } 이 없으면 거부. 이 모듈은 내려받지 않음. 승인됐을 때 opt.run(계획) 이 있으면 그 함수가 받음
const SKILL_NAME = /^[A-Za-z0-9][A-Za-z0-9._@/:-]{0,127}$/;

/**
 * 받기 후보 목록
 * @param name 거르기 글자(이름 일부, 빈 값 = 전체)
 * @param opt { ctx, home, packs, packsDir, catalog([{ name, source, description }] 로컬 목록) }
 * @returns [{ name, need, from, source, description }] 설치 안 된 것만
 */
function candidates(name, opt) {
  opt = opt || {};
  const q = typeof name === 'string' ? name.trim().toLowerCase() : '';
  const out = new Map();
  const t = table(opt.ctx || {}, { home: opt.home, packs: Array.isArray(opt.packs) ? opt.packs : (opt.ctx ? undefined : []), packsDir: opt.packsDir });
  const have = new Set(t.installed.map(i => i.name));
  for (const r of t.rows) if (r.status === '없음') out.set(r.name, { name: r.name, need: r.need, from: r.from, source: '선언', description: '' });
  for (const c of (Array.isArray(opt.catalog) ? opt.catalog : [])) {
    if (!isObj(c) || typeof c.name !== 'string' || !c.name || have.has(c.name)) continue;
    const prev = out.get(c.name);
    if (prev) { if (!prev.description && typeof c.description === 'string') prev.description = c.description; continue; }
    out.set(c.name, { name: c.name, need: '', from: [], source: typeof c.source === 'string' && c.source ? c.source : '목록', description: typeof c.description === 'string' ? c.description : '' });
  }
  return [...out.values()].filter(c => !q || c.name.toLowerCase().includes(q));
}

/**
 * 승인 확인 뒤 설치 계획
 * @param name 스킬 이름
 * @param approval { approvedBy, at } 마법사 화면 승인 기록
 * @param opt { run(계획) 실제 받기 함수. 없으면 계획만 돌려줌 }
 * @returns { ok: false, reason } | { ok: true, planned, plan, result }
 */
function install(name, approval, opt) {
  opt = opt || {};
  if (typeof name !== 'string' || !SKILL_NAME.test(name)) return { ok: false, reason: '스킬 이름 형식 아님' };
  const by = isObj(approval) && typeof approval.approvedBy === 'string' ? approval.approvedBy.trim() : '';
  const at = isObj(approval) && typeof approval.at === 'string' ? approval.at.trim() : '';
  if (!by || !at || isNaN(Date.parse(at))) return { ok: false, reason: '승인 기록 없음(approvedBy, at 필요). 마법사 화면에서 승인한 뒤 받음' };
  const plan = { name, approvedBy: by, at };
  if (typeof opt.run !== 'function') return { ok: true, planned: true, plan, result: null };
  return { ok: true, planned: false, plan, result: opt.run(plan) };
}

module.exports = { table, scanDir, skillDirs, skillVersion, candidates, install };
