// vm-project-create.js : 프로젝트 생성 엔진 (VM 멀티 프로젝트 P6, 개선안 20261204194540_SELF, 2026-12-04)
//   플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 5.2절 8번(생성 파일), 3.4절(project.json 종류별 키). VS Code API 를 부르지 않는다
//   plan(input) = 만들 파일 목록. 파일마다 action 'new'(새로 씀) | 'skip'(있음, 건너뜀). skip 중 내용이 다른 파일은 diff 에 차이 요약
//   apply(plan) = action 'new' 파일만 씀. 쓰기는 'wx'(없을 때만 만듦)라 plan 뒤에 생긴 파일도 덮지 않고 raced 로 돌려줌
//   git: 입력이 없으면 project.json git 값을 빈 값으로 두고 Git 명령은 실행하지 않음
//   접속 정보, 계정은 넣지 않음. .env.example 은 키 이름만(값 빈칸)
'use strict';
const fs = require('fs');
const path = require('path');
const { projectTemplate } = require('./vm-projects');

const KINDS = ['conversion', 'greenfield', 'generative', 'maintenance'];
const ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
function err(code, msg) { const e = new Error(msg); e.code = code; return e; }
const str = v => (v == null ? '' : String(v).trim());
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const json = o => JSON.stringify(o, null, 2) + '\n';

// 종류별 Doc 산출 폴더. 공통 + 종류별
const DOC_DIRS_COMMON = ['Doc/gen', 'Doc/verify', 'Doc/tobefacts', 'Doc/UI_CHECKLIST'];
const DOC_DIRS_KIND = { conversion: ['Doc/asisfacts'], maintenance: ['Doc/asisfacts'], greenfield: ['Doc/spec'], generative: ['Doc/spec'] };

// .env.example 키 이름(값 없음). DB 축이 있을 때만 DB 키
function envKeys(kind, packs) {
  const keys = ['# 접속 정보는 .env 에 적음. 이 파일에는 키 이름만 둠'];
  keys.push('TOBE_DB_HOST=', 'TOBE_DB_PORT=', 'TOBE_DB_SERVICE=', 'TOBE_DB_USER=', 'TOBE_DB_PASSWORD=');
  if ((kind === 'conversion' || kind === 'maintenance') && (packs.asisDb || kind === 'conversion')) keys.push('ASIS_DB_HOST=', 'ASIS_DB_PORT=', 'ASIS_DB_NAME=', 'ASIS_DB_USER=', 'ASIS_DB_PASSWORD=');
  return keys.join('\n') + '\n';
}

// AI 생성 입력 8개(vm-wizard-model.js GENERATIVE_INPUTS) → project.json generative 칸. g1_interview.js 가 이 칸을 읽음(개선안 20261209030110_SELF)
//   목록 입력(modules, regulation)은 배열로 씀. 쉼표, 줄바꿈 글은 나눔. 입력이 generative 칸으로 와도 받음
function generativeOf(i) {
  const src = Object.assign({}, obj(i.generative), Object.fromEntries(Object.entries(i).filter(([, v]) => v !== undefined && v !== '')));
  const out = {};
  for (const g of require('./vm-wizard-model').GENERATIVE_INPUTS) {
    const v = src[g.key];
    out[g.key] = g.list ? (Array.isArray(v) ? v : str(v).split(/[,\n]/)).map(str).filter(Boolean) : str(v);
  }
  return out;
}

// 마법사 4번 확정 값 {plan, at, axes:{항목:{value,src,srcText}}} → project.json tobe 칸. 항목이 없으면 null(개선안 20261204212625_SELF)
function tobeOf(i) {
  const t = obj(i.tobe); const axes = obj(t.axes);
  return Object.keys(axes).length ? { plan: str(t.plan), at: str(t.at), axes } : null;
}
// 있는 project.json 글의 tobe 와 만들 tobe 비교. 값, 출처가 다른 항목 이름을 돌려줌. 확정 시각은 비교하지 않음
function tobeDiff(have, gen) {
  let h; try { h = obj(JSON.parse(String(have).replace(/^﻿/, ''))).tobe; } catch { return { state: '읽기 오류', keys: [] }; }
  if (!h) return { state: '없음', keys: Object.keys(gen.axes) };
  const a = obj(obj(h).axes); const b = gen.axes;
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => ['value', 'src'].some(x => str(obj(a[k])[x]) !== str(obj(b[k])[x])));
  if (str(obj(h).plan) !== gen.plan) keys.unshift('plan');
  return { state: keys.length ? '다름' : '같음', keys };
}

/** 입력 → project.json 객체(3.4절). 종류별 키를 넣고 없는 축은 넣지 않음 */
function projectJson(input) {
  const i = obj(input); const kind = str(i.kind) || 'conversion';
  const ip = obj(i.packs); const ipa = obj(i.paths);
  const packs = {}; const paths = {};
  if (kind === 'conversion') { packs.asisLang = str(ip.asisLang); packs.asisDb = str(ip.asisDb); paths.asisSrc = str(ipa.asisSrc); }
  for (const k of ['tobeFe', 'tobeGrid', 'tobeBe', 'tobeDb']) packs[k] = str(ip[k]);
  packs.devMode = str(ip.devMode);
  if (kind === 'maintenance' || str(ip.maint)) { packs.maint = str(ip.maint); paths.maintSrc = str(ipa.maintSrc); }
  if (kind === 'greenfield' || kind === 'generative') paths.spec = str(ipa.spec);
  Object.assign(paths, { fe: str(ipa.fe), be: str(ipa.be), doc: str(ipa.doc) || 'Doc', tools: str(ipa.tools) });
  const g = obj(i.git);
  const p = {
    id: str(i.id), name: str(i.name) || str(i.id), core: str(i.core) || '>=3.0', kind, packs, paths,
    screenId: str(i.screenId), layout: str(i.layout) || 'project',
    skills: { required: Array.isArray(obj(i.skills).required) ? obj(i.skills).required : [], recommended: Array.isArray(obj(i.skills).recommended) ? obj(i.skills).recommended : [] },
    inherit: Object.assign({ rules: 'all', hooks: 'all' }, obj(i.inherit)),
    git: { remote: str(g.remote), branch: str(g.branch) },
    defaultScreen: str(i.defaultScreen), domains: i.domains,
  };
  if (kind === 'generative') { p.domain = str(i.domain); p.scale = str(i.scale); p.tenancy = str(i.tenancy); p.generative = generativeOf(i); }
  const tobe = tobeOf(i); if (tobe) p.tobe = tobe;
  return projectTemplate(p); // id 확인, defaultScreen·domains 정리(vm-projects.js 와 같은 양식)
}

function claudeMd(p) {
  return [
    `# CLAUDE.md ${p.id}`, '',
    `프로젝트 ${p.name}. 종류 ${p.kind}. 설정 vibe/project.json, 하네스 vibe/harness.json, 프로젝트 룰 vibe/rules/.`, '',
    '## 원칙', '- (프로젝트 원칙을 적음)', '',
    '## 폴더', `- FE ${p.paths.fe || '(미정)'}`, `- BE ${p.paths.be || '(미정)'}`, `- 문서 ${p.paths.doc}`, '',
  ].join('\n');
}

/** 생성 대상 파일·폴더 목록(상대 경로, 내용) */
function targets(input) {
  const p = projectJson(input);
  const files = [
    { rel: 'vibe/project.json', content: json(p) },
    { rel: 'vibe/harness.json', content: json({}) },
    { rel: 'vibe/rules/00_PROJECT.md', content: `# ${p.id} 프로젝트 룰\n\n(프로젝트 전용 룰을 적음)\n` },
    { rel: '.claude/CLAUDE.md', content: claudeMd(p) },
    { rel: '.claude/settings.json', content: json({ hooks: {} }) },
    { rel: '.env.example', content: envKeys(p.kind, p.packs) },
  ];
  const dirs = ['vibe/rules', '.claude/rules', '.claude/hooks', ...DOC_DIRS_COMMON, ...(DOC_DIRS_KIND[p.kind] || [])];
  return { project: p, files, dirs };
}

// 있는 파일과 생성 내용 차이 요약(줄 수, 첫 다른 줄 번호). 줄 끝 CRLF/LF 와 BOM 은 같은 것으로 봄
function diffOf(have, gen) {
  const norm = s => String(s).replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const a = norm(have).split('\n'); const b = norm(gen).split('\n');
  if (a.join('\n') === b.join('\n')) return null;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return { haveLines: a.length, genLines: b.length, firstDiffLine: i + 1 };
}

/**
 * 계획. 파일을 쓰지 않음
 * @param {{root:string, id:string, kind?:string, ...}} input
 *   input.tobe 가 있으면 project.json 항목에 tobe {state:'넣음'|'없음'|'다름'|'같음'|'읽기 오류', keys} 를 붙임
 * @returns {{ root, project, items:[{rel,file,action,content,diff?,tobe?}], dirs:[{rel,dir,exists}], counts:{new,skip,diff,dirsNew} }}
 */
function plan(input) {
  const i = obj(input);
  const root = str(i.root); if (!root) throw err('EINVAL', '루트 폴더 없음');
  if (!ID_RE.test(str(i.id))) throw err('EINVAL', `프로젝트 id 형식 오류: '${str(i.id)}' (영문으로 시작, 영문·숫자·_·- 64자 이하)`);
  const kind = str(i.kind) || 'conversion'; if (!KINDS.includes(kind)) throw err('EINVAL', `프로젝트 종류 오류: '${kind}' (${KINDS.join(', ')})`);
  const abs = path.resolve(root);
  if (fs.existsSync(abs) && !fs.statSync(abs).isDirectory()) throw err('EINVAL', `루트가 폴더가 아님: ${abs}`);
  const t = targets(Object.assign({}, i, { kind }));
  const items = t.files.map(f => {
    const file = path.join(abs, f.rel);
    const tobe = f.rel === 'vibe/project.json' ? t.project.tobe : null;
    if (!fs.existsSync(file)) return Object.assign({ rel: f.rel, file, action: 'new', content: f.content }, tobe ? { tobe: { state: '넣음', keys: Object.keys(tobe.axes) } } : {});
    let have = null; try { have = fs.readFileSync(file, 'utf8'); } catch (e) { return { rel: f.rel, file, action: 'skip', content: f.content, diff: { error: e.code || e.message } }; }
    const d = diffOf(have, f.content);
    return Object.assign({ rel: f.rel, file, action: 'skip', content: f.content }, d ? { diff: d } : {}, tobe ? { tobe: tobeDiff(have, tobe) } : {});
  });
  const dirs = t.dirs.map(rel => { const dir = path.join(abs, rel); return { rel, dir, exists: fs.existsSync(dir) }; });
  const counts = { new: items.filter(x => x.action === 'new').length, skip: items.filter(x => x.action === 'skip').length, diff: items.filter(x => x.diff).length, dirsNew: dirs.filter(d => !d.exists).length };
  return { root: abs, project: t.project, items, dirs, counts };
}

/**
 * 반영. action 'new' 파일만 'wx' 로 씀(있으면 덮지 않고 raced). 폴더는 없을 때만 만듦. Git 명령 없음
 * @returns {{ written: string[], skipped: string[], raced: string[], dirsMade: string[] }}
 */
function apply(pl) {
  if (!pl || !pl.root || !Array.isArray(pl.items)) throw err('EINVAL', '계획(plan) 결과가 아님');
  const res = { written: [], skipped: [], raced: [], dirsMade: [] };
  fs.mkdirSync(pl.root, { recursive: true });
  for (const d of pl.dirs || []) { if (!fs.existsSync(d.dir)) { fs.mkdirSync(d.dir, { recursive: true }); res.dirsMade.push(d.rel); } }
  for (const it of pl.items) {
    if (it.action !== 'new') { res.skipped.push(it.rel); continue; }
    fs.mkdirSync(path.dirname(it.file), { recursive: true });
    try { fs.writeFileSync(it.file, it.content, { encoding: 'utf8', flag: 'wx' }); res.written.push(it.rel); }
    catch (e) { if (e.code === 'EEXIST') res.raced.push(it.rel); else throw e; }
  }
  return res;
}

/** 보고 문장 1줄 */
function summary(pl, res) {
  const c = pl.counts; const head = `새로 씀 ${res ? res.written.length : c.new}, 건너뜀 ${c.skip}(내용 다름 ${c.diff}), 새 폴더 ${res ? res.dirsMade.length : c.dirsNew}`;
  const diffs = pl.items.filter(x => x.diff).map(x => `${x.rel}${x.diff.firstDiffLine ? ` ${x.diff.firstDiffLine}줄부터 다름` : ''}`);
  return head + (res && res.raced.length ? `, 계획 뒤 생겨 건너뜀 ${res.raced.length}` : '') + (diffs.length ? ` · 차이: ${diffs.join(', ')}` : '');
}

// 없는 팩 처리(플랜 5.2절 469줄, 개선안 20261204194542_SELF). 계약 = tools/packs/contract_v1.json
//   팩 폴더 = <packsDir>/<축 폴더>/<팩 이름>/pack.json. 축 폴더 = 축 키를 소문자와 - 로 바꾼 이름(tobeFe → tobe-fe)
//   초안만 새 프로젝트 vibe/pack_requests/<팩 이름>.md 에 씀. VMO BATCH JOB 요청 등록은 하지 않음(사용자가 올림)
const PACK_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const axisDir = key => String(key).replace(/[A-Z]/g, c => '-' + c.toLowerCase());
// 인자가 없을 때 쓰는 저장소 루트, 팩 폴더 = 맥락 해석기 기준(vm-wizard-model basePaths, 개선안 20261204215108_SELF)
const { basePaths } = require('./vm-wizard-model');
const packsDirOf = o => obj(o).packsDir || basePaths().packsDir;
function loadContract(o) {
  const f = obj(o).contractFile || path.join(packsDirOf(o), 'contract_v1.json');
  return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
}

/** 팩 상태. exists false 면 status '팩 없음' */
function packStatus(axis, name, opts) {
  const file = path.join(packsDirOf(opts), axisDir(axis), str(name), 'pack.json');
  const exists = !!str(name) && fs.existsSync(file);
  return { axis, name: str(name), file, exists, status: exists ? '팩 있음' : '팩 없음' };
}

/** 계약에서 축이 맡는 함수 목록 [{contract, label, fn, args, returns, optional}] */
function contractItems(axis, contract) {
  const out = [];
  for (const c of (contract && contract.contracts) || []) {
    const ax = Array.isArray(c.axis) ? c.axis : [c.axis];
    if (!ax.includes(axis)) continue;
    for (const f of c.functions || []) out.push({ contract: c.name, label: c.label, fn: f.name, args: Object.keys(obj(f.args)), returns: str(f.returns), optional: !!(c.optional || f.optional), whenMissing: str(f.when_missing) || '미검증' });
  }
  return out;
}

/**
 * 없는 팩이면 팩 만들기 BATCH JOB 초안을 <root>/vibe/pack_requests/<팩 이름>.md 에 씀('wx', 있으면 덮지 않음)
 * @param {string} axis 축 키(asisLang, asisDb, tobeFe, tobeGrid, tobeBe, tobeDb, devMode)
 * @param {string} name 팩 이름
 * @param {{root:string, packsDir?:string, contractFile?:string}} opts
 * @returns {{ status, exists, written:boolean, existed:boolean, file:string|null, items:Array }}
 */
function packRequestDraft(axis, name, opts) {
  const o = obj(opts);
  const contract = loadContract(o);
  const ax = (contract.axes || []).find(a => a.key === axis);
  if (!ax) throw err('EINVAL', `팩 축 오류: '${str(axis)}' (${(contract.axes || []).map(a => a.key).join(', ')})`);
  if (!PACK_NAME_RE.test(str(name))) throw err('EINVAL', `팩 이름 형식 오류: '${str(name)}'`);
  const st = packStatus(axis, name, o);
  if (st.exists) return { status: st.status, exists: true, written: false, existed: false, file: null, items: [] };
  const root = str(o.root); if (!root) throw err('EINVAL', '루트 폴더 없음');
  const items = contractItems(axis, contract);
  const dir = `tools/packs/${axisDir(axis)}/${str(name)}`;
  const lines = [
    `# 팩 만들기 BATCH JOB 초안 ${str(name)}`, '',
    `- 축: ${ax.label}(${axis})`, `- 팩 이름: ${str(name)}`, `- 상태: 팩 없음`,
    `- 계약: contract_v1.json ${contract.contract_version || ''}, ${contract.written_at || ''}`.trimEnd(),
    `- 만들 폴더: ${dir} (pack.json, contract, selftest)`,
    `- 함수가 없거나 null 을 돌려주면 그 행은 미검증으로 표시함`, '',
    `## 항목 ${items.length}건`,
    ...items.map((it, k) => `${k + 1}. ${it.contract}.${it.fn}(${it.args.join(', ')}) 반환 ${it.returns}${it.optional ? ' (선택)' : ''}`), '',
    '## 올리기', '- VMO BATCH JOB 요청은 사용자가 올림', '',
  ];
  const file = path.join(path.resolve(root), 'vibe', 'pack_requests', `${str(name)}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try { fs.writeFileSync(file, lines.join('\n'), { encoding: 'utf8', flag: 'wx' }); }
  catch (e) { if (e.code === 'EEXIST') return { status: st.status, exists: false, written: false, existed: true, file, items }; throw e; }
  return { status: st.status, exists: false, written: true, existed: false, file, items };
}

// 생성 뒤 점검(플랜 5.2절 468줄 마법사 9번, 개선안 20261204194543_SELF)
//   도구 버전 = 고른 팩 requires + node, python(+ BE 축이 있으면 java). 팩 selftest 는 팩마다 시간 제한 120초
//   팩 없는 축은 selftest '대상 아님'. 있는 팩은 종료 코드를 기록함
//   전환 = AS-IS 파서 1화면(opts.screen, 출력은 임시 폴더, 끝에 지움). 유지보수 = 빌드 도구 없으면 '가이드만'
//   신규 = 요구 원장 생성기 spec_build 1화면(paths.spec 원천, 출력은 임시 폴더, 끝에 지움. 행 수, 미해결 수. 개선안 20261205162008_SELF)
//   DB 접속은 점검하지 않음(.env 값을 사용자가 넣은 뒤)
const cp = require('./proc-registry').cp('vm-project-create'); // VM 하위 프로세스 원장 경유(동기 spawnSync 는 그대로 넘김)
const os = require('os');
const PACK_AXES = ['asisLang', 'asisDb', 'tobeFe', 'tobeGrid', 'tobeBe', 'tobeDb', 'devMode'];
const CHECK_TIMEOUT = 120000;
const TOOL_TIMEOUT = 20000;
const PY = () => process.env.PYTHON || 'python';
// 도구 이름 → 버전 확인 명령. 목록에 없는 이름은 python 모듈로 확인(import 성공 = 있음)
const TOOL_CMDS = {
  node: () => [process.execPath, ['--version']], python: () => [PY(), ['--version']], java: () => ['java', ['-version']],
  dotnet: () => ['dotnet', ['--version']], sqlplus: () => ['sqlplus', ['-V']], git: () => ['git', ['--version']],
};
const PY_MOD_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const firstLine = s => (String(s || '').split(/\r?\n/).find(l => l.trim()) || '').trim().slice(0, 160);

function runCmd(cmd, args, timeout, cwd) {
  const t0 = Date.now();
  const r = cp.spawnSync(cmd, args, { cwd: cwd || basePaths().root, encoding: 'utf8', timeout, windowsHide: true, maxBuffer: 16 * 1024 * 1024, env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }) });
  const timedOut = !!(r.error && r.error.code === 'ETIMEDOUT');
  return { code: r.error ? null : r.status, error: r.error ? (timedOut ? `시간 제한 ${Math.round(timeout / 1000)}초 초과` : (r.error.code || r.error.message)) : '', stdout: r.stdout || '', stderr: r.stderr || '', ms: Date.now() - t0 };
}

/** 도구 1개 확인. 경로(/ 포함)는 저장소 기준 존재, 아는 명령은 버전, 그 밖은 python 모듈 */
function toolCheck(name, opts) {
  const o = obj(opts); const n = str(name);
  if (/[\\/]/.test(n)) { const f = path.resolve(o.repoRoot || basePaths().root, n); const ex = fs.existsSync(f); return { name: n, kind: '경로', status: ex ? '있음' : '없음', version: '', file: f }; }
  let cmd, args, kind;
  if (TOOL_CMDS[n]) { [cmd, args] = TOOL_CMDS[n](); kind = '명령'; }
  else if (PY_MOD_RE.test(n)) { cmd = PY(); args = ['-c', `import ${n} as m; print(getattr(m, '__version__', '') or getattr(m, 'version', '') or 'import ok')`]; kind = 'python 모듈'; }
  else return { name: n, kind: '알 수 없음', status: '확인 방법 없음', version: '' };
  const r = runCmd(cmd, args, o.toolTimeoutMs || TOOL_TIMEOUT);
  const ok = r.code === 0;
  return { name: n, kind, status: ok ? '있음' : '없음', version: ok ? firstLine(r.stdout) || firstLine(r.stderr) : '', code: r.code, error: r.error || (ok ? '' : firstLine(r.stderr)) };
}

function readPack(axis, name, opts) {
  const st = packStatus(axis, name, opts);
  if (!st.exists) return { st, pack: null, dir: null };
  const dir = path.dirname(st.file);
  try { return { st, pack: JSON.parse(fs.readFileSync(st.file, 'utf8').replace(/^﻿/, '')), dir }; }
  catch (e) { return { st, pack: null, dir, readError: e.message }; }
}

// selftest 파일 = selftest 키, entry.selftest, 팩 폴더 selftest.js/selftest.py 순서(tools/packs/selftest_all.js normalize 와 같은 순서)
function selftestFile(pack, dir) {
  const e = obj(pack.entry);
  const f = [pack.selftest, e.selftest].map(str).find(Boolean) || ['selftest.js', 'selftest.py'].find(x => fs.existsSync(path.join(dir, x)));
  return f || '';
}
const requiresOf = pack => { const r = pack.requires || pack.requires_tools; return Array.isArray(r) ? r.map(str).filter(Boolean) : []; };

/** 고른 팩 1개 selftest. 팩 없는 축은 '대상 아님' */
function packSelftest(axis, name, opts) {
  const o = obj(opts);
  if (!str(name)) return { axis, name: '', selftest: '대상 아님', reason: '축 값 없음' };
  const rp = readPack(axis, name, o);
  if (!rp.st.exists) return { axis, name: str(name), selftest: '대상 아님', reason: '팩 없음' };
  if (!rp.pack) return { axis, name: str(name), selftest: '실행 안 함', reason: `pack.json 읽기 오류 ${rp.readError}` };
  const f = selftestFile(rp.pack, rp.dir);
  if (!f || !fs.existsSync(path.join(rp.dir, f))) return { axis, name: str(name), selftest: '실행 안 함', reason: f ? `selftest 파일 없음 ${f}` : 'selftest 없음', requires: requiresOf(rp.pack) };
  const isPy = /\.py$/i.test(f);
  const r = runCmd(isPy ? PY() : process.execPath, isPy ? ['-u', path.join(rp.dir, f)] : [path.join(rp.dir, f)], o.timeoutMs || CHECK_TIMEOUT, o.repoRoot);
  const lines = `${r.stdout}\n${r.stderr}`.split(/\r?\n/).filter(l => l.trim());
  return { axis, name: str(name), selftest: '실행', file: f, code: r.code, error: r.error, pass: lines.filter(l => /^PASS\b/.test(l)).length, fail: lines.filter(l => /^FAIL\b/.test(l)).length, last: (lines[lines.length - 1] || '').slice(0, 160), ms: r.ms, requires: requiresOf(rp.pack) };
}

// AS-IS 파서 1화면. asisLang 팩 entry 가 contract.py 이고 parse 함수가 있을 때만 실행
function parserCheck(p, root, o) {
  const name = str(obj(p.packs).asisLang);
  if (!name) return { status: '대상 아님', reason: 'AS-IS 언어 팩 값 없음' };
  const rp = readPack('asisLang', name, o);
  if (!rp.pack) return { status: '대상 아님', reason: rp.st.exists ? `pack.json 읽기 오류 ${rp.readError}` : '팩 없음' };
  const e = rp.pack.entry; const entry = typeof e === 'string' ? e : str(obj(e).contract) || str(obj(e).py);
  if (!/\.py$/i.test(entry) || !fs.existsSync(path.join(rp.dir, entry))) return { status: '실행 안 함', reason: `파서 진입 파일 없음(${entry || '빈 값'})` };
  const screen = str(o.screen).toUpperCase();
  if (!screen) return { status: '실행 안 함', reason: '화면 ID 없음(opts.screen)' };
  const src = str(obj(p.paths).asisSrc); const srcRoot = src ? path.resolve(root, src) : '';
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_check_parse_'));
  const code = ['import sys, json', `sys.path.insert(0, ${JSON.stringify(rp.dir)})`, `import ${path.basename(entry, '.py')} as C`,
    `r = C.parse(srcRoot=${JSON.stringify(srcRoot)} or None, screen=${JSON.stringify(screen)}, outDir=${JSON.stringify(out)}, timeout=${Math.round((o.timeoutMs || CHECK_TIMEOUT) / 1000)})`,
    "print('PARSE ' + json.dumps({k: r.get(k) for k in ('status', 'code', 'why', 'factpack')}, ensure_ascii=False, default=str))"].join('\n');
  try {
    const r = runCmd(PY(), ['-u', '-c', code], (o.timeoutMs || CHECK_TIMEOUT) + 10000, o.repoRoot);
    const line = `${r.stdout}`.split(/\r?\n/).find(l => l.startsWith('PARSE '));
    let res = null; try { res = line ? JSON.parse(line.slice(6)) : null; } catch { res = null; }
    if (!res) return { status: '오류', screen, code: r.code, reason: r.error || firstLine(r.stderr) || 'PARSE 줄 없음', ms: r.ms };
    return { status: res.status === 'ok' ? '통과' : '미검증', screen, code: res.code, reason: str(res.why), ms: r.ms };
  } finally { try { fs.rmSync(out, { recursive: true, force: true }); } catch { } }
}

// 요구 원장 생성기 1화면. 원천 = paths.spec(파일 또는 폴더). 화면 = opts.screen, 없으면 screens.csv 첫 화면
function specCheck(p, root, o) {
  const gen = str(o.specBuild) || path.join(basePaths().packsDir, 'spec', 'doc-spec', 'gen', 'spec_build.py');
  if (!fs.existsSync(gen)) return { status: '실행 안 함', reason: `요구 원장 생성기 파일 없음 ${gen}` };
  const src = str(obj(p.paths).spec);
  if (!src) return { status: '실행 안 함', reason: '원천 경로 없음(paths.spec)' };
  const srcAbs = path.resolve(root, src);
  if (!fs.existsSync(srcAbs)) return { status: '실행 안 함', reason: `원천 없음 ${srcAbs}` };
  const want = str(o.screen).toUpperCase();
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'vm_check_spec_'));
  const code = ['import sys, os, json, csv', `sys.path.insert(0, ${JSON.stringify(path.dirname(gen))})`, 'sys.dont_write_bytecode = True',
    `import ${path.basename(gen, '.py')} as B`,
    `out = ${JSON.stringify(out)}; want = ${JSON.stringify(want)}`,
    'try:',
    `    d, s = B.build(${JSON.stringify(root)}, [${JSON.stringify(srcAbs)}], out)`,
    'except SystemExit as e:',
    "    print('SPEC ' + json.dumps({'error': str(e)}, ensure_ascii=False)); sys.exit(0)",
    'rows = {}',
    'for f in B.LEDGER_FILES:',
    "    with open(os.path.join(out, f), encoding='utf-8-sig', newline='') as h: rows[f] = list(csv.DictReader(h))",
    "scr = want or next((r.get('screen_id', '') for r in rows['screens.csv'] if r.get('screen_id')), '')",
    "mine = [r for f in B.LEDGER_FILES for r in rows[f] if str(r.get('screen_id', '')).strip().upper() == scr.upper()] if scr else []",
    "print('SPEC ' + json.dumps({'screen': scr, 'rows': len(mine), 'unresolved': sum(1 for r in mine if r.get('row_status') == '미해결'), 'ledger_rows': s['ledger_rows'], 'unresolved_all': s['unresolved_count'], 'unmapped': s['unmapped_count'], 'source_files': len(s['source_files'])}, ensure_ascii=False))"].join('\n');
  try {
    const r = runCmd(PY(), ['-u', '-c', code], (o.timeoutMs || CHECK_TIMEOUT) + 10000, o.repoRoot);
    const line = `${r.stdout}`.split(/\r?\n/).find(l => l.startsWith('SPEC '));
    let res = null; try { res = line ? JSON.parse(line.slice(5)) : null; } catch { res = null; }
    if (!res) return { status: '오류', code: r.code, reason: r.error || firstLine(r.stderr) || 'SPEC 줄 없음', ms: r.ms };
    if (res.error) return { status: '실행 안 함', reason: res.error, ms: r.ms };
    const ok = !!res.screen && res.rows > 0;
    return { status: ok ? '통과' : '미검증', screen: res.screen, rows: res.rows, unresolved: res.unresolved, ledgerRows: res.ledger_rows, unresolvedAll: res.unresolved_all, unmapped: res.unmapped, sourceFiles: res.source_files,
      reason: ok ? `${res.screen} 행 ${res.rows}, 미해결 ${res.unresolved}(원장 전체 행 ${res.ledger_rows}, 미해결 ${res.unresolved_all})` : (res.screen ? `${res.screen} 행 0` : '원천에서 화면 0개'), ms: r.ms };
  } finally { try { fs.rmSync(out, { recursive: true, force: true }); } catch { } }
}

/**
 * 생성 뒤 점검. 파일을 쓰지 않음(파서 출력은 임시 폴더에 쓰고 지움)
 * @param {string} root 프로젝트 루트(vibe/project.json 을 읽음). opts.project 가 있으면 그 값을 씀
 * @param {{project?:object, packsDir?:string, screen?:string, timeoutMs?:number, toolTimeoutMs?:number, repoRoot?:string, skipTools?:boolean, specBuild?:string}} opts
 * @returns {{ root, kind, tools:[], packs:[], parser:{status}, build?:{status}, db:{status}, summary:string }}
 */
function check(root, opts) {
  const o = obj(opts);
  const abs = path.resolve(str(root) || '.');
  let p = o.project;
  if (!p) {
    const f = path.join(abs, 'vibe', 'project.json');
    if (!fs.existsSync(f)) throw err('ENOENT', `project.json 없음: ${f}`);
    p = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  }
  const kind = str(p.kind) || 'conversion'; const packs = obj(p.packs); const paths = obj(p.paths);
  const packRes = PACK_AXES.filter(a => a in packs).map(a => packSelftest(a, packs[a], o));
  const want = ['node', 'python'];
  if (str(packs.tobeBe)) want.push('java');
  for (const r of packRes) for (const t of r.requires || []) want.push(t);
  const tools = o.skipTools ? [] : [...new Set(want)].map(t => toolCheck(t, o));
  let parser;
  if (kind === 'conversion') parser = parserCheck(p, abs, o);
  else if (kind === 'greenfield' || kind === 'generative') parser = specCheck(p, abs, o);
  else parser = { status: '대상 아님', reason: '유지보수' };
  const out = { root: abs, kind, tools, packs: packRes, parser, db: { status: '대상 아님', reason: 'DB 접속은 .env 값을 넣은 뒤 점검' } };
  if (kind === 'maintenance') {
    const bt = str(paths.buildTool); const f = bt ? path.resolve(abs, bt) : '';
    out.build = f && fs.existsSync(f) ? { status: '빌드 도구 있음', file: f } : { status: '가이드만', reason: bt ? `빌드 도구 없음 ${f}` : '빌드 도구 없음' };
  }
  const ran = packRes.filter(r => r.selftest === '실행');
  out.summary = `도구 ${tools.filter(t => t.status === '있음').length}/${tools.length} 있음, 팩 selftest 실행 ${ran.length}(종료 코드 0 ${ran.filter(r => r.code === 0).length}), 대상 아님 ${packRes.filter(r => r.selftest === '대상 아님').length}, ${kind === 'greenfield' || kind === 'generative' ? '요구 원장' : '파서'} ${parser.status}${parser.rows != null ? `(${parser.screen} 행 ${parser.rows}, 미해결 ${parser.unresolved})` : ''}${out.build ? `, 빌드 ${out.build.status}` : ''}`;
  return out;
}

module.exports = { plan, apply, summary, projectJson, targets, KINDS, packStatus, contractItems, packRequestDraft, check, toolCheck, packSelftest };
