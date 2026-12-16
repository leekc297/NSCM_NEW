// vm-wizard-model.js : 프로젝트 생성 마법사 단계 모델 (VM 멀티 프로젝트, 개선안 20261204194532_SELF, 2026-12-04)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 5.2절 1~9단계, 3.4절 종류 4개, 3.9.3절 생성 입력 8종, 3.10.2절 소스 관리 방식.
//   VS Code API 없음. 화면(웹뷰)과 시험이 같이 씀. 파일 읽기는 scanAsis 만(폴더 목록과 팩 pack.json 있음 확인)
//   scanAsis(dir, opt) = 3번 소스 폴더 훑기(개선안 20261204194533_SELF, 플랜 5.2-3 462줄). 확장자별 파일 수, 확장자 → 팩 후보(3.2 89줄, 3.7절),
//     팩 폴더(<packsDir>/asis-lang/<팩>/pack.json)에 없으면 '팩 없음'. 상한 opt.limitMs(기본 30초)를 넘으면 중단하고 aborted 표시
//   steps(kind, o) = 단계 목록. 신규(greenfield, generative) = 3번(AS-IS) 없음 8단계. 유지보수 = 3번 없음 8단계, o.alsoConversion(전환 겸함)이면 9단계
//   validate(step, input, ctx) = { ok, skipped, errors:[{ field, code:'empty'|'format', msg }], derived }
//     ctx.kind 로 단계 2 종류별 필수 입력과 건너뜀을 정함. 유지보수 빌드 도구 위치가 비면 소스 관리 방식 = 가이드만(derived.srcMode, 3.10.2 317줄)
//   generative 입력 8종 키는 GENERATIVE_INPUTS. 값 목록(규모 등급 등)은 ctx.scaleProfiles(tools/catalog/scale_profiles.json 내용)를 넘기면 그 값으로 검사
//   domainModules(domain, opt), domainChoices(profiles, packsDir) = 업무 분야, 모듈 선택지를 도메인 팩에서 읽음(개선안 20261208230530_SELF)
//   basePaths(o) = 경로 인자가 없을 때 쓰는 저장소 위치(개선안 20261204215108_SELF). 맥락 해석기 vibe-ctx resolve 의 root 기준이라 설치 폴더에서 불러도 프로젝트의 tools/packs 를 봄
'use strict';

// { root, packsDir, scaleFile, vibeDir }. o = vibe-ctx resolve 인자(env, cwd, cfg). 프로젝트 루트를 못 찾으면 이 파일 기준 ../..
function basePaths(o) {
  const path = require('path'); const vc = require('./vibe-ctx');
  let p = null; try { p = vc.resolve(o || {}); } catch { p = null; }
  if (!p || !p.root) p = { root: path.resolve(__dirname, '..', '..') };
  const packsDir = vc.packsDirOf(p);
  return { root: p.root, packsDir, scaleFile: path.join(path.dirname(packsDir), 'catalog', 'scale_profiles.json'), vibeDir: p.vibeDir || path.join(p.root, '.vibe') };
}

const KINDS =['conversion', 'greenfield', 'generative', 'maintenance'];
const KIND_LABEL = { conversion: '전환', greenfield: '신규(설계 문서 받음)', generative: '신규(AI 생성)', maintenance: '유지보수(같은 기술 그대로 보완)' };

// 3.9.3 생성 입력 8종(표 순서)
const GENERATIVE_INPUTS = [
  { key: 'domain', label: '업무 분야' },
  { key: 'industry', label: '세부 업종' },
  { key: 'scale', label: '규모 등급', values: ['S', 'M', 'L', 'E'] },
  { key: 'tenancy', label: '운영 형태', values: ['single', 'multi', 'saas'] },
  { key: 'modules', label: '모듈 선택', list: true },
  { key: 'langCurrency', label: '언어·통화' },
  { key: 'regulation', label: '규제', list: true },
  { key: 'tobeTech', label: 'TO-BE 기술' },
];

// 3.10.2 소스 관리 방식
const SRC_MODES = ['solution', 'workspace', 'guide'];
const SRC_MODE_LABEL = { solution: '솔루션 형식', workspace: '워크스페이스(PBL)', guide: '가이드만' };

const STEPS = [
  { n: 1, key: 'basic', title: '기본', fields: [{ key: 'id', label: '프로젝트 id' }, { key: 'name', label: '이름' }, { key: 'root', label: '루트 폴더' }] },
  { n: 2, key: 'kind', title: '프로젝트 종류', fields: [{ key: 'kind', label: '프로젝트 종류' }] },
  { n: 3, key: 'asis', title: 'AS-IS', fields: [{ key: 'asisLang', label: '언어·UI' }, { key: 'asisSrc', label: '소스 폴더' }, { key: 'asisDb', label: 'DB 종류' }] },
  { n: 4, key: 'tobe', title: 'TO-BE', fields: [{ key: 'fe', label: 'FE' }, { key: 'grid', label: '그리드' }, { key: 'be', label: 'BE' }, { key: 'db', label: 'DB' }, { key: 'layers', label: '폴더 계층' }] },
  { n: 5, key: 'devMode', title: '개발 방식', fields: [{ key: 'devMode', label: 'DB 우선·화면 우선' }, { key: 'workMode', label: '작업 모드' }, { key: 'screenIdRule', label: '화면 ID 규칙' }] },
  { n: 6, key: 'inherit', title: '상속 미리보기', fields: [] },
  { n: 7, key: 'skills', title: '스킬', fields: [] },
  { n: 8, key: 'create', title: '생성', fields: [] },
  { n: 9, key: 'check', title: '점검', fields: [] },
];

const DEV_MODES = ['db-first', 'screen-first'];
const WORK_MODES = ['DB_ONLY', 'DB_FE'];

const isEmpty = v => v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
const isAbsPath = v => typeof v === 'string' && /^([A-Za-z]:[\\/]|\\\\|\/)/.test(v.trim());

// 3번(AS-IS) 포함 여부
function hasAsis(kind, o) {
  if (kind === 'conversion') return true;
  if (kind === 'maintenance') return !!(o && o.alsoConversion);
  return false;
}

function steps(kind, o) {
  if (!KINDS.includes(kind)) throw new Error(`프로젝트 종류 없음: ${kind}`);
  return STEPS.filter(s => s.n !== 3 || hasAsis(kind, o)).map(s => ({ n: s.n, key: s.key, title: s.title, fields: s.fields.map(f => ({ ...f })) }));
}

function findStep(step) {
  return STEPS.find(s => s.n === step || s.key === step) || null;
}

// 규모 등급 등 값 목록: scale_profiles.json 을 넘기면 그 값, 아니면 3.9.3 표 값
function inputValues(key, profiles) {
  const def = GENERATIVE_INPUTS.find(i => i.key === key);
  if (profiles && key === 'scale') {
    const p = profiles.profiles || profiles.scales || profiles.grades;
    if (Array.isArray(p)) { const ids = p.map(x => (x && (x.id || x.key || x.grade)) || x).filter(x => typeof x === 'string'); if (ids.length) return ids; }
    if (p && typeof p === 'object') { const ids = Object.keys(p); if (ids.length) return ids; }
  }
  return def ? def.values || null : null;
}

function validate(step, input, ctx) {
  const st = findStep(step);
  if (!st) throw new Error(`마법사 단계 없음: ${step}`);
  const inp = input || {}; const c = ctx || {}; const kind = c.kind || inp.kind;
  const errors = []; const derived = {};
  const empty = (field, label) => errors.push({ field, code: 'empty', msg: `${label} 입력 없음` });
  const bad = (field, label, why) => errors.push({ field, code: 'format', msg: `${label} 형식 오류: ${why}` });
  const req = fields => fields.forEach(f => { if (isEmpty(inp[f.key])) empty(f.key, f.label); });

  if (st.n === 3 && kind && KINDS.includes(kind) && !hasAsis(kind, { alsoConversion: c.alsoConversion || inp.alsoConversion })) {
    return { ok: true, skipped: true, errors: [], derived };
  }

  if (st.n === 1) {
    req(st.fields);
    if (!isEmpty(inp.id) && !/^[A-Za-z][A-Za-z0-9_-]{1,31}$/.test(String(inp.id))) bad('id', '프로젝트 id', '영문자로 시작, 영문·숫자·_·- 2~32자');
    if (!isEmpty(inp.root) && !isAbsPath(inp.root)) bad('root', '루트 폴더', '절대 경로 아님');
  } else if (st.n === 2) {
    if (isEmpty(inp.kind)) empty('kind', '프로젝트 종류');
    else if (!KINDS.includes(inp.kind)) bad('kind', '프로젝트 종류', `${KINDS.join(', ')} 중 하나 아님`);
    else if (inp.kind === 'maintenance') {
      if (isEmpty(inp.techPack)) empty('techPack', '기술 팩');
      if (isEmpty(inp.maintSrc)) empty('maintSrc', '소스 폴더');
      else if (!isAbsPath(inp.maintSrc)) bad('maintSrc', '소스 폴더', '절대 경로 아님');
      if (!isEmpty(inp.srcMode) && !SRC_MODES.includes(inp.srcMode)) bad('srcMode', '소스 관리 방식', `${SRC_MODES.join(', ')} 중 하나 아님`);
      if (!isEmpty(inp.buildTool) && !isAbsPath(inp.buildTool)) bad('buildTool', '빌드 도구 위치', '절대 경로 아님');
      // 3.10.2: 설치 전이나 빌드 도구가 없으면 가이드만
      if (isEmpty(inp.buildTool)) {
        derived.srcMode = 'guide';
        if (!isEmpty(inp.srcMode) && inp.srcMode !== 'guide') derived.note = `빌드 도구 위치 없음: ${SRC_MODE_LABEL[inp.srcMode] || inp.srcMode} → ${SRC_MODE_LABEL.guide}`;
      } else if (isEmpty(inp.srcMode)) empty('srcMode', '소스 관리 방식');
      else derived.srcMode = inp.srcMode;
    } else if (inp.kind === 'greenfield') {
      if (isEmpty(inp.specDir)) empty('specDir', '요구 원천 문서 폴더');
      else if (!isAbsPath(inp.specDir)) bad('specDir', '요구 원천 문서 폴더', '절대 경로 아님');
    } else if (inp.kind === 'generative') {
      for (const gi of GENERATIVE_INPUTS) {
        const v = inp[gi.key];
        if (isEmpty(v)) { empty(gi.key, gi.label); continue; }
        if (gi.list && !Array.isArray(v)) { bad(gi.key, gi.label, '목록 아님'); continue; }
        const vals = inputValues(gi.key, c.scaleProfiles);
        if (vals && !vals.includes(v)) bad(gi.key, gi.label, `${vals.join(', ')} 중 하나 아님`);
      }
    }
  } else if (st.n === 3) {
    req(st.fields);
    if (!isEmpty(inp.asisSrc) && !isAbsPath(inp.asisSrc)) bad('asisSrc', '소스 폴더', '절대 경로 아님');
  } else if (st.n === 4) {
    req(st.fields);
  } else if (st.n === 5) {
    req(st.fields);
    if (!isEmpty(inp.devMode) && !DEV_MODES.includes(inp.devMode)) bad('devMode', 'DB 우선·화면 우선', `${DEV_MODES.join(', ')} 중 하나 아님`);
    if (!isEmpty(inp.workMode) && !WORK_MODES.includes(inp.workMode)) bad('workMode', '작업 모드', `${WORK_MODES.join(', ')} 중 하나 아님`);
    if (!isEmpty(inp.screenIdRule)) { try { new RegExp(inp.screenIdRule); } catch (e) { bad('screenIdRule', '화면 ID 규칙', '정규식 오류'); } }
  } else if (st.n === 6) {
    for (const k of ['include', 'exclude']) if (!isEmpty(inp[k]) && !Array.isArray(inp[k])) bad(k, k === 'include' ? '넣을 항목' : '뺄 항목', '목록 아님');
  }
  // 7 스킬, 8 생성, 9 점검: 입력 없음(설치 상태·생성·점검은 실행 쪽이 처리)
  return { ok: !errors.length, skipped: false, errors, derived };
}

// 확장자 → AS-IS 언어·UI 팩 후보(3.2 축 표 89줄, 3.7절 표 158~161줄). weak = 다른 팩에서도 흔한 확장자, 강한 확장자가 없을 때만 추천
const ASIS_PACKS = [
  { name: 'csharp-winforms', label: 'C# WinForms', exts: ['.cs', '.csproj', '.sln'], weak: ['.resx'] },
  { name: 'powerbuilder', label: 'PowerBuilder', exts: ['.srd', '.srw', '.sru', '.srf', '.srs', '.srm', '.srp', '.srj', '.sra', '.pbl', '.pbt'] },
  { name: 'visual-basic-6', label: 'Visual Basic 6', exts: ['.vbp', '.frm', '.bas', '.cls', '.ctl', '.frx'] },
  { name: 'visual-basic-net', label: 'Visual Basic .NET', exts: ['.vbproj', '.vb'], weak: ['.resx'] },
  { name: 'miplatform', label: 'MiPlatform', exts: [], weak: ['.xml', '.js'] },
  { name: 'xplatform', label: 'XPlatform', exts: ['.xfdl', '.xjs', '.xadl'] },
];
const SCAN_SKIP_DIRS = ['.git', '.vs', 'node_modules', 'bin', 'obj'];
const SCAN_LIMIT_MS = 30000;

function scanAsis(dir, opt) {
  const fs = require('fs'); const path = require('path');
  const o = opt || {};
  const limitMs = Number.isFinite(o.limitMs) ? o.limitMs : SCAN_LIMIT_MS;
  const packsDir = o.packsDir || basePaths().packsDir;
  const t0 = Date.now(); const deadline = t0 + limitMs;
  const counts = {}; const errors = []; let files = 0; let aborted = false;
  if (!isAbsPath(dir) || !fs.existsSync(dir)) {
    return { dir, ok: false, files: 0, exts: [], packs: [], recommend: null, aborted: false, elapsedMs: 0, errors: [`소스 폴더 없음: ${dir}`] };
  }
  const stack = [dir];
  while (stack.length) {
    if (Date.now() > deadline) { aborted = true; break; }
    const d = stack.pop(); let ents;
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { errors.push(`${d}: ${e.code || e.message}`); continue; }
    for (const en of ents) {
      if (en.isDirectory()) { if (!SCAN_SKIP_DIRS.includes(en.name.toLowerCase())) stack.push(path.join(d, en.name)); continue; }
      if (!en.isFile()) continue;
      files++;
      const ext = path.extname(en.name).toLowerCase() || '(없음)';
      counts[ext] = (counts[ext] || 0) + 1;
    }
  }
  const exts = Object.keys(counts).map(ext => ({ ext, count: counts[ext] })).sort((a, b) => b.count - a.count || a.ext.localeCompare(b.ext));
  const packs = [];
  for (const p of ASIS_PACKS) {
    const strong = p.exts.filter(x => counts[x]).map(x => ({ ext: x, count: counts[x] }));
    const weak = (p.weak || []).filter(x => counts[x]).map(x => ({ ext: x, count: counts[x] }));
    if (!strong.length && !weak.length) continue;
    const exists = fs.existsSync(path.join(packsDir, 'asis-lang', p.name, 'pack.json'));
    packs.push({ name: p.name, label: p.label, strong: strong.reduce((s, x) => s + x.count, 0), weak: weak.reduce((s, x) => s + x.count, 0),
      exts: strong.concat(weak), exists, status: exists ? '팩 있음' : '팩 없음' });
  }
  const hasStrong = packs.some(p => p.strong > 0);
  const cand = packs.filter(p => (hasStrong ? p.strong > 0 : p.weak > 0)).sort((a, b) => (hasStrong ? b.strong - a.strong : b.weak - a.weak) || a.name.localeCompare(b.name));
  packs.forEach(p => { p.candidate = cand.includes(p); });
  packs.sort((a, b) => (b.candidate - a.candidate) || (b.strong - a.strong) || (b.weak - a.weak) || a.name.localeCompare(b.name));
  return { dir, ok: !aborted, files, exts, packs, recommend: cand.length ? cand[0].name : null, aborted,
    abortMsg: aborted ? `${Math.round(limitMs / 1000)}초 넘어 중단. 파일 ${files}개까지 셈` : '', elapsedMs: Date.now() - t0, errors };
}

// 상속 미리보기(마법사 6번, 개선안 20261204194539_SELF, 플랜 5.2-6 465줄)
//   분류표 Doc/vm_multi_project/p0/asset_class.csv 열 class, pack, asis_dep. 요구 원장 판 목록 Doc/vm_multi_project/p3/spec_draft_index.csv
//   pack 열 낱말 → 팩 폴더 이름 대응 = PACK_TOKENS. 대응 팩이 없는 낱말은 tokensNoPack 에 적음
//   playwright = 그리드 팩(tobeProbe 계약, pack.json requires 에 playwright). 2026-12-14 개선안 20261204202937_SELF
//   행 키 = 파일 + '#' + item_id(item_id 만으로는 S1~S11 9건 겹침)
const PACK_TOKENS = {
  'csharp-winforms': ['csharp-winforms', 'farpoint', 'foxquery'],
  mssql: ['mssql'],
  'react18-nscm': ['react', 'react-fe', 'react18-nscm'],
  'wijmo-flexgrid': ['wijmo', 'wijmo-flexgrid', 'playwright'],
  'tanstack-table-v8': ['tanstack-table-v8', 'playwright'],
  'springboot35-mybatis': ['spring', 'spring-be', 'springboot3'],
  oracle19c: ['oracle', 'oracle19c'],
  'db-first': ['db-first'],
  // 2026-12-16 개선안 20261214160027_SELF: tools/packs 아래 팩 4개. 분류표 pack 열에 아직 이 낱말 행 없음(팩 이름만 대응)
  'react19-vite-tailwind': ['react19-vite-tailwind'],
  'express-mssql': ['express-mssql'],
  powerbuilder: ['powerbuilder'],
  'sp-first': ['sp-first'],
};
const NEW_KINDS = ['greenfield', 'generative'];

function parseCsv(text) {
  const s = String(text || '').replace(/^﻿/, ''); const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift() || [];
  return rows.filter(r => r.some(c => c !== '')).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] === undefined ? '' : r[i]])));
}

function packNames(packs) {
  if (Array.isArray(packs)) return packs.filter(x => typeof x === 'string' && x);
  if (packs && typeof packs === 'object') return Object.values(packs).filter(x => typeof x === 'string' && x);
  return [];
}

function inheritPreview(packs, kind, opt) {
  const fs = require('fs'); const path = require('path');
  const o = opt || {};
  const root = o.root || basePaths().root;
  const classFile = o.classFile || path.join(root, 'Doc', 'vm_multi_project', 'p0', 'asset_class.csv');
  const specFile = o.specIndexFile || path.join(root, 'Doc', 'vm_multi_project', 'p3', 'spec_draft_index.csv');
  if (kind !== undefined && !KINDS.includes(kind)) throw new Error(`프로젝트 종류 없음: ${kind}`);
  const rows = o.rows || (fs.existsSync(classFile) ? parseCsv(fs.readFileSync(classFile, 'utf8')) : null);
  if (!rows) return { ok: false, errors: [`분류표 없음: ${classFile}`] };
  const specRows = o.specRows || (fs.existsSync(specFile) ? parseCsv(fs.readFileSync(specFile, 'utf8')) : []);
  const names = packNames(packs);
  const unknownPacks = names.filter(n => !PACK_TOKENS[n]);
  const tok2pack = {};
  names.forEach(n => (PACK_TOKENS[n] || []).forEach(t => { tok2pack[t] = n; }));
  const knownTok = new Set([].concat(...Object.values(PACK_TOKENS)));
  const isNew = NEW_KINDS.includes(kind);
  const keyOf = r => `${r.file}#${r.item_id}`;
  const item = r => ({ key: keyOf(r), id: r.item_id, file: r.file, title: r.title, kind: r.kind, class: r.class, pack: r.pack, asisDep: r.asis_dep === 'Y' });
  const g = { base: [], baseTpl: [], pack: [], dropProject: [], dropPack: [] };
  const tokensNoPack = {};
  for (const r of rows) {
    const toks = String(r.pack || '').split(/[|;]/).map(t => t.trim()).filter(Boolean);
    toks.forEach(t => { if (!knownTok.has(t)) tokensNoPack[t] = (tokensNoPack[t] || 0) + 1; });
    if (r.class === 'BASE') g.base.push(item(r));
    else if (r.class === 'BASE-TPL') g.baseTpl.push(item(r));
    else if (r.class === 'PACK') {
      const hit = [...new Set(toks.map(t => tok2pack[t]).filter(Boolean))];
      if (hit.length) g.pack.push(Object.assign(item(r), { packs: hit })); else g.dropPack.push(item(r));
    } else g.dropProject.push(item(r));
  }
  // 뺌, 넣음: 키(파일#item_id) 또는 item_id 가 한 행에만 맞을 때 item_id
  const all = [].concat(g.base, g.baseTpl, g.pack, g.dropProject, g.dropPack);
  const resolve = (ids, label) => {
    const out = []; const errs = [];
    for (const k of ids || []) {
      const m = all.filter(x => x.key === k);
      const m2 = m.length ? m : all.filter(x => x.id === k);
      if (m2.length === 1) out.push(m2[0].key); else errs.push(`${label} ${k}: ${m2.length ? `같은 항목 ${m2.length}건, 파일#항목으로 지정` : '분류표에 없음'}`);
    }
    return { out, errs };
  };
  const ex = resolve(o.exclude, '뺄 항목'); const inc = resolve(o.include, '넣을 항목');
  const exSet = new Set(ex.out); const incSet = new Set(inc.out);
  const keep = list => list.filter(x => !exSet.has(x.key));
  const inherited = { base: keep(g.base), baseTpl: keep(g.baseTpl), pack: keep(g.pack) };
  const dropAll = g.dropProject.concat(g.dropPack);
  const included = dropAll.filter(x => incSet.has(x.key) && !exSet.has(x.key));
  const excluded = [].concat(g.base, g.baseTpl, g.pack).filter(x => exSet.has(x.key));
  const dropped = { project: g.dropProject.filter(x => !incSet.has(x.key)), pack: g.dropPack.filter(x => !incSet.has(x.key)) };
  // 신규 = AS-IS 의존 자산 중 요구 원장 판이 있는 것과 없는 것
  let spec = null;
  if (isNew) {
    const sp = {}; specRows.forEach(s => { sp[`${s['파일']}#${s['항목']}`] = s; });
    const dep = [].concat(inherited.base, inherited.baseTpl, inherited.pack, included).filter(x => x.asisDep);
    spec = { draft: [], notTarget: [], none: [] };
    for (const x of dep) {
      const s = sp[x.key];
      if (!s) spec.none.push(x);
      else if (/대상 아님/.test(s['상태'] || '')) spec.notTarget.push(Object.assign({}, x, { specFile: s['판 파일'], state: s['상태'] }));
      else spec.draft.push(Object.assign({}, x, { specFile: s['판 파일'], state: s['상태'] }));
    }
  }
  const counts = { base: inherited.base.length, baseTpl: inherited.baseTpl.length, pack: inherited.pack.length,
    dropProject: dropped.project.length, dropPack: dropped.pack.length, included: included.length, excluded: excluded.length };
  if (spec) Object.assign(counts, { specDraft: spec.draft.length, specNotTarget: spec.notTarget.length, specNone: spec.none.length });
  const byPack = {}; names.forEach(n => { byPack[n] = inherited.pack.filter(x => x.packs.includes(n)).length; });
  const inherit = { rules: 'list', classFile: path.relative(root, classFile).replace(/\\/g, '/'), packs: names, kind: kind || null, counts,
    exclude: excluded.map(x => x.key), include: included.map(x => x.key) };
  const errors = ex.errs.concat(inc.errs).concat(unknownPacks.map(n => `팩 낱말 대응 없음: ${n}`));
  return { ok: !errors.length, errors, kind: kind || null, packs: names, counts, byPack, inherited, included, excluded, dropped, spec,
    tokensNoPack, files: { base: inherited.base.map(x => x.file), baseTpl: inherited.baseTpl.map(x => x.file), pack: inherited.pack.map(x => x.file) }, inherit };
}

// 2026-12-09 개선안 20261208230530_SELF: 2번 업무 분야, 모듈 선택지 = 도메인 팩(<packsDir>/domain/<팩>/modules.csv)
//   업무 분야 값 → 팩 폴더 = 값 전체 소문자, 없으면 앞 영문 낱말 소문자('ERP(영업·구매·재고·회계)' → erp, 'HR·급여' → hr)
//   modules.csv 열 module_id, module_name, screen_key, include_S~include_E(필수, 선택, 제외). 행 = 화면, 모듈 = module_id 묶음
//   모듈 등급 기본 포함 = 그 등급에서 '필수' 화면이 1개 이상
const GRADES = ['S', 'M', 'L', 'E'];
function domainPackName(domain, packsDir) {
  const fs = require('fs'); const path = require('path');
  const d = String(domain == null ? '' : domain).trim(); if (!d) return null;
  const head = (d.match(/^[A-Za-z][A-Za-z0-9_-]*/) || [''])[0];
  for (const n of [...new Set([d.toLowerCase(), head.toLowerCase()])].filter(Boolean)) {
    if (/^[a-z0-9_-]+$/.test(n) && fs.existsSync(path.join(packsDir, 'domain', n, 'modules.csv'))) return n;
  }
  return null;
}
function domainModules(domain, opt) {
  const fs = require('fs'); const path = require('path');
  const o = opt || {}; const packsDir = o.packsDir || basePaths().packsDir;
  const pack = domainPackName(domain, packsDir);
  if (!pack) return { ok: false, domain: String(domain || ''), pack: null, file: '', rows: 0, modules: [], errors: [`도메인 팩 없음: ${domain || '(업무 분야 입력 없음)'}`] };
  const file = path.join(packsDir, 'domain', pack, 'modules.csv');
  let rows;
  try { rows = parseCsv(fs.readFileSync(file, 'utf8')); } catch (e) { return { ok: false, domain: String(domain), pack, file, rows: 0, modules: [], errors: [`modules.csv 읽기 오류 ${e.message}`] }; }
  const by = new Map();
  for (const r of rows) {
    const id = String(r.module_id || '').trim(); if (!id) continue;
    if (!by.has(id)) by.set(id, { id, name: String(r.module_name || '').trim() || id, screens: 0, grade: Object.fromEntries(GRADES.map(g => [g, { 필수: 0, 선택: 0, 제외: 0 }])) });
    const m = by.get(id); m.screens++;
    for (const g of GRADES) { const v = String(r[`include_${g}`] || '').trim(); if (m.grade[g][v] !== undefined) m.grade[g][v]++; }
  }
  const modules = [...by.values()].map(m => Object.assign(m, { defaultIn: GRADES.filter(g => m.grade[g].필수 > 0) }));
  return { ok: true, domain: String(domain), pack, file, rows: rows.length, modules, errors: [] };
}
// 업무 분야 목록 = scale_profiles 의 domain 값 + 도메인 팩 폴더(목록에 없는 팩). 값마다 팩 유무
function domainChoices(profiles, packsDir) {
  const fs = require('fs'); const path = require('path');
  const pd = packsDir || basePaths().packsDir;
  const inp = profiles && Array.isArray(profiles.inputs) ? profiles.inputs.find(i => i && i.key === 'domain') : null;
  const vals = inp && Array.isArray(inp.values) ? inp.values.filter(v => typeof v === 'string' && v) : [];
  let folders = [];
  try { folders = fs.readdirSync(path.join(pd, 'domain'), { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('_') && fs.existsSync(path.join(pd, 'domain', e.name, 'modules.csv'))).map(e => e.name).sort(); } catch { }
  const out = vals.map(v => ({ value: v, pack: domainPackName(v, pd) }));
  const used = new Set(out.map(x => x.pack).filter(Boolean));
  folders.filter(f => !used.has(f)).forEach(f => out.push({ value: f.toUpperCase(), pack: f }));
  return out;
}

// 미리보기 결과의 inherit 를 project.json 에 적음. 다른 키는 그대로 둠
function writeInherit(projectFile, preview) {
  const fs = require('fs');
  const pj = fs.existsSync(projectFile) ? JSON.parse(fs.readFileSync(projectFile, 'utf8').replace(/^﻿/, '')) : {};
  pj.inherit = preview.inherit;
  fs.writeFileSync(projectFile, JSON.stringify(pj, null, 2) + '\n', 'utf8');
  return pj;
}

module.exports = { KINDS, KIND_LABEL, STEPS, GENERATIVE_INPUTS, SRC_MODES, SRC_MODE_LABEL, DEV_MODES, WORK_MODES, ASIS_PACKS, PACK_TOKENS, steps, validate, hasAsis, scanAsis, parseCsv, inheritPreview, writeInherit, domainPackName, domainModules, domainChoices, basePaths };
