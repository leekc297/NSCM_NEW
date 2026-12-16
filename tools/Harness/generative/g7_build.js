// G7 생성 연결: 요구 원장 투영 → 화면, DB, API 파일(개선안 20261208230525_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G7 행 'DB 객체, API, 화면 코드(화면 단위 BATCH JOB, 병렬 가능) · 확정 없음 · 하네스 게이트(gen, check), 빌드'
//   입력 = <루트>/vibe/project.json(kind generative) + vibe/gen/spec_pack.json(G6 게이트 통과) + <spec 폴더>/*.csv(요구 원장)
//          + vibe/gen/db/*.sql(G4), vibe/gen/api.csv, api_contract.json(G5)
//   순서 = 1) spec_project.py --project <루트> --spec <spec 폴더>(시험이면 --test-confirm) 1번: 요구 원장 → <spec 폴더>/screens/<ID>/ Fact Pack 모양
//          2) 화면마다 gen.js <ID>(cwd = 루트, VIBE_PROJECT = 루트) → check.js --page <생성 페이지 폴더> --id <ID> --json. 종료 코드와 건수 기록
//          3) DB 파일(vibe/gen/db/*.sql) → <루트>/<paths.db 또는 db>/, API 파일(api.csv, api_contract.json) → <루트>/<paths.api 또는 api>/ 복사
//             대상 파일이 앞 판 복사본과 다르면(사람이 고침) 덮어쓰지 않고 skipped 에 남김
//          4) 빌드는 사람 결정 범위라 실행하지 않고 build 에 미실행으로 남김
//   spec 폴더 = 언제나 <paths.doc 또는 Doc>/spec(g6_spec.js 출력 위치, 맥락 해석기 expectDir 과 같음). paths.spec(원천 문서 폴더)은 쓰지 않음(개선안 20261213091430_SELF)
//   출력 = <루트>/vibe/gen/build.json(화면별 gen, check 종료 코드, 복사 목록, 빌드 미실행 사유)
//   게이트 = 투영 종료 코드 0 + 화면마다 gen 종료 코드 0 + check 종료 코드 2(차단) 아님. check 1(경고)은 통과로 셈. --json 결과 줄 없이 끝난 check(예외 종료)는 검사 안 함, 실패로 셈(2026-12-16)
//   종료 코드 0 = 게이트 통과 · 1 = G6 미통과·없음, 게이트 실패 · 2 = 오류
//   사용: node g7_build.js <프로젝트 루트> [--test] [--screens A,B] [--apply] [--no-copy] [--json] · node g7_build.js --selftest
//         --test = spec_project.py --test-confirm(초안도 확정처럼 투영, 판정 기준 아님) · --apply = gen.js --apply(FE 폴더에 골격 적용)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');

const HARNESS_DIR = path.join(__dirname, '..');
const GEN_JS = path.join(HARNESS_DIR, 'gen.js');
const CHECK_JS = path.join(HARNESS_DIR, 'check.js');
const SPEC_PROJECT = path.join(HARNESS_DIR, '..', 'packs', 'spec', 'doc-spec', 'gen', 'spec_project.py');
const OUT_JSON = 'vibe/gen/build.json';
const TIMEOUT = { project: 10 * 60 * 1000, gen: 5 * 60 * 1000, check: 10 * 60 * 1000 };
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');
const tail = (s, n) => String(s || '').split(/\r?\n/).filter(Boolean).slice(-(n || 5));

// 기본 실행기. 결과 = { code, stdout, stderr, ms }. 시간 초과·실행 실패 = code null + error
function execDefault(cmd, args, o) {
  const t0 = Date.now();
  const r = cp.spawnSync(cmd, args, { cwd: o.cwd, env: o.env, encoding: 'utf8', timeout: o.timeout, maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '', ms: Date.now() - t0, error: r.error ? r.error.message : '' };
}

function specDirOf(root, project) {
  const p = (project.paths && typeof project.paths === 'object') ? project.paths : {};
  const s = path.join(p.doc || 'Doc', 'spec');
  return path.isAbsolute(s) ? s : path.join(root, s);
}
function dirOf(root, project, key, def) {
  const p = (project.paths && typeof project.paths === 'object') ? project.paths : {};
  const v = p[key] || def;
  return path.isAbsolute(v) ? v : path.join(root, v);
}

// gen.js 출력 끝 줄 '<ID> → <outRoot>  (N files)  page=<pageRel>' 에서 페이지 폴더. 못 읽으면 genDir/<ID>/features/*/src/pages/* 1개
function pageDirOf(stdout, genRoot, id) {
  const m = String(stdout || '').match(new RegExp(`^${id} → (.+?)  \\(\\d+ files\\)  page=(\\S+)`, 'm'));
  if (m) { const d = path.join(m[1].trim(), m[2].trim()); if (fs.existsSync(d)) return d; }
  const feat = path.join(genRoot, id, 'features');
  if (!fs.existsSync(feat)) return '';
  for (const f of fs.readdirSync(feat)) {
    const pages = path.join(feat, f, 'src', 'pages');
    if (!fs.existsSync(pages)) continue;
    const ds = fs.readdirSync(pages, { withFileTypes: true }).filter(e => e.isDirectory());
    if (ds.length) return path.join(pages, ds[0].name);
  }
  return '';
}

function parseCheck(stdout) {
  const line = String(stdout || '').split(/\r?\n/).reverse().find(l => /^\{.*"block"/.test(l.trim()));
  if (!line) return null;
  try { const j = JSON.parse(line); return { block: j.block, warn: j.warn, codes: [...new Set((j.findings || []).filter(x => x.level === 'BLOCK').map(x => x.code))] }; } catch (_) { return null; }
}

// DB, API 파일 복사. prev = 앞 판 build.json copied(to → sha). 대상이 앞 판 복사본과 다르면 사람이 고친 것으로 보고 덮어쓰지 않음
function copyFiles(root, project, prev) {
  const genDir = path.join(root, 'vibe', 'gen');
  const plan = [];
  const dbSrc = path.join(genDir, 'db');
  if (fs.existsSync(dbSrc)) for (const f of fs.readdirSync(dbSrc).filter(x => /\.sql$/i.test(x)).sort()) plan.push({ kind: 'db', from: path.join(dbSrc, f), to: path.join(dirOf(root, project, 'db', 'db'), f) });
  for (const f of ['api.csv', 'api_contract.json']) { const s = path.join(genDir, f); if (fs.existsSync(s)) plan.push({ kind: 'api', from: s, to: path.join(dirOf(root, project, 'api', 'api'), f) }); }
  const copied = []; const skipped = []; const same = [];
  const prevSha = new Map((prev || []).map(x => [x.to, x.sha]));
  for (const p of plan) {
    const toRel = rel(root, p.to); const s = sha(p.from);
    if (fs.existsSync(p.to)) {
      const t = sha(p.to);
      if (t === s) { same.push({ kind: p.kind, from: rel(root, p.from), to: toRel, sha: s }); continue; }
      if (prevSha.get(toRel) !== t) { skipped.push({ kind: p.kind, from: rel(root, p.from), to: toRel, why: prevSha.has(toRel) ? '대상이 앞 판 복사본과 다름(사람이 고침). 덮어쓰지 않음' : '앞 판 복사 기록 없는 기존 파일. 덮어쓰지 않음' }); continue; }
    }
    fs.mkdirSync(path.dirname(p.to), { recursive: true });
    fs.copyFileSync(p.from, p.to);
    copied.push({ kind: p.kind, from: rel(root, p.from), to: toRel, sha: s });
  }
  return { copied, same, skipped, planned: plan.length };
}

function run(root, opts) {
  const o = opts || {};
  const exec = o.exec || execDefault;
  const r = path.resolve(root);
  const outJson = path.join(r, OUT_JSON);
  const at = o.at || new Date().toISOString();
  const base = { step: 'G7', at, test: !!o.test, apply: !!o.apply };
  const write = obj => { fs.mkdirSync(path.dirname(outJson), { recursive: true }); fs.writeFileSync(outJson, JSON.stringify(obj, null, 2) + '\n', 'utf8'); return obj; };
  const blocked = why => write(Object.assign(base, { ok: false, gate: false, status: 'blocked', statusText: why, screens: [] }));
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  base.id = project.id || '';
  const prev = fs.existsSync(outJson) ? (() => { try { return readJson(outJson); } catch (_) { return {}; } })() : {};
  const g6f = path.join(r, 'vibe', 'gen', 'spec_pack.json');
  if (!fs.existsSync(g6f)) return blocked('G6 spec_pack.json 없음. g6_spec.js 먼저 실행');
  const g6 = readJson(g6f);
  if (g6.gate !== true) return blocked(`G6 게이트 미통과(${g6.statusText || g6.status || ''})`);
  const specAbs = specDirOf(r, project);
  base.specDir = rel(r, specAbs);
  const env = Object.assign({}, process.env, { VIBE_PROJECT: r });
  const python = o.python || process.env.VIBE_PYTHON || 'python';

  // 1) 투영
  const pArgs = ['-u', SPEC_PROJECT, '--project', r, '--spec', specAbs].concat(o.test ? ['--test-confirm'] : []);
  const pr = exec(python, pArgs, { cwd: r, env, timeout: TIMEOUT.project });
  const projection = { cmd: `${path.basename(python)} spec_project.py --project <루트> --spec ${base.specDir}${o.test ? ' --test-confirm' : ''}`, code: pr.code, ms: pr.ms, error: pr.error || '', tail: tail(pr.stdout + '\n' + pr.stderr) };
  const sumF = path.join(specAbs, 'screens', '_projection.json');
  const sum = pr.code === 0 && fs.existsSync(sumF) ? (() => { try { return readJson(sumF); } catch (_) { return null; } })() : null;
  projection.screens = sum && sum.screens ? Object.keys(sum.screens).length : 0;
  projection.conversionSkipped = sum ? (sum.conversion_screens_skipped || []) : [];
  projection.testConfirm = sum ? !!sum.test_confirm : !!o.test;
  if (pr.code !== 0) return write(Object.assign(base, { ok: false, gate: false, status: 'blocked', statusText: `투영 실패(종료 코드 ${pr.code}${pr.error ? ', ' + pr.error : ''})`, projection, screens: [] }));

  // 2) 화면마다 gen → check
  let ids = sum && sum.screens ? Object.keys(sum.screens) : [];
  if (o.screens && o.screens.length) { const want = new Set(o.screens.map(x => x.toUpperCase())); ids = ids.filter(x => want.has(x.toUpperCase())); base.screensAsked = o.screens; }
  const genRoot = dirOf(r, project, 'gen', path.join((project.paths && project.paths.doc) || 'Doc', 'gen'));
  const screens = [];
  for (const id of ids) {
    const row = { id, gen: null, check: null };
    const gArgs = [GEN_JS, id].concat(o.apply ? ['--apply'] : []);
    const g = exec(process.execPath, gArgs, { cwd: r, env, timeout: TIMEOUT.gen });
    row.gen = { code: g.code, ms: g.ms, error: g.error || '', tail: tail(g.stdout + '\n' + g.stderr) };
    if (g.code === 0 || g.code === 3) {
      const page = pageDirOf(g.stdout, genRoot, id);
      if (page) {
        const c = exec(process.execPath, [CHECK_JS, '--page', page, '--id', id, '--json'], { cwd: r, env, timeout: TIMEOUT.check });
        // 2026-12-16 VMO 20261213182417_SELF: --json 결과 줄 없이 끝남 = 예외 종료(검사 안 함). 종전 = 종료 코드 1 을 경고로 셈
        const pc = parseCheck(c.stdout);
        row.check = Object.assign({ code: c.code, ms: c.ms, page: rel(r, page), error: c.error || '' }, pc || { tail: tail(c.stdout + '\n' + c.stderr) });
        if (!pc && c.code !== null) row.check.crashed = true;
      } else row.check = { code: null, skipped: '생성 페이지 폴더 없음' };
    } else row.check = { code: null, skipped: `gen 종료 코드 ${g.code}` };
    row.ok = row.gen.code === 0 && row.check.code !== null && row.check.code !== 2 && !row.check.crashed;
    screens.push(row);
  }

  // 3) DB, API 파일 복사
  const copy = o.noCopy ? { skippedAll: '--no-copy' } : copyFiles(r, project, prev.copy && prev.copy.copied ? prev.copy.copied.concat(prev.copy.same || []) : []);

  // 4) 빌드 = 사람 결정 범위
  const build = { run: false, by: 'human', why: '빌드는 사람 결정 범위(개선안 20261208230525_SELF before_after). 실행하지 않음' };
  const fail = screens.filter(x => !x.ok);
  const gate = screens.length > 0 && !fail.length;
  const counts = { screens: screens.length, genOk: screens.filter(x => x.gen.code === 0).length, checkPass: screens.filter(x => x.check.code === 0 && !x.check.crashed).length, checkWarn: screens.filter(x => x.check.code === 1 && !x.check.crashed).length, checkBlock: screens.filter(x => x.check.code === 2 && !x.check.crashed).length, checkCrash: screens.filter(x => x.check.crashed).length, notChecked: screens.filter(x => x.check.code === null || x.check.crashed).length };
  return write(Object.assign(base, {
    ok: gate, gate, status: gate ? 'built' : 'blocked', projection, counts, screens, copy, build,
    statusText: !screens.length ? '투영된 화면 0개(확정 행 없음. 시험이면 --test)' : gate ? `화면 ${screens.length}개 gen 성공, check 차단 0` : `화면 ${fail.length}/${screens.length}개 실패: ${fail.slice(0, 10).map(x => `${x.id}(gen ${x.gen.code}, check ${x.check.code})`).join(', ')}`,
  }));
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (cnd, n) => { if (cnd) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'g7-'));
  const W = (p, s) => { const f = path.join(tmp, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); return f; };
  try {
    W('vibe/project.json', JSON.stringify({ id: 'G7T', kind: 'generative', layout: 'tools-outside', paths: { doc: 'Docs' } }));
    W('vibe/harness.json', '{}'); // 마법사가 만드는 새 프로젝트 harness.json(templates/project/vibe/harness.json.tpl). 없으면 gen.js 가 읽기 실패로 종료 코드 1
    // S1 G6 없음 = 막힘, 실행기 호출 0
    let calls = [];
    const stub = plan => (cmd, args, o) => { calls.push({ cmd, args, o }); return plan(cmd, args, o); };
    let res = run(tmp, { exec: stub(() => ({ code: 0, stdout: '', stderr: '', ms: 1 })) });
    ok(res.status === 'blocked' && /G6/.test(res.statusText) && calls.length === 0, 'S1 G6 spec_pack.json 없음 = 막힘, 실행 0번');
    W('vibe/gen/spec_pack.json', JSON.stringify({ gate: true, status: 'pending' }));
    W('vibe/gen/db/01_tables.sql', 'CREATE TABLE A (X NUMBER);\n');
    W('vibe/gen/api.csv', '화면ID,API\nWO_LIST,/api/wo\n');
    const page = path.join(tmp, 'Docs', 'gen', 'WO_LIST', 'features', 'wo', 'src', 'pages', 'wo-list');
    // 표본 실행기: 투영 = 화면 2개, WO_LIST gen 0 + check 1(경고), WO_EDIT gen 2
    const plan = (cmd, args) => {
      if (args.includes(SPEC_PROJECT)) { W('Docs/spec/screens/_projection.json', JSON.stringify({ test_confirm: args.includes('--test-confirm'), screens: { WO_LIST: {}, WO_EDIT: {} }, conversion_screens_skipped: ['OLD1'] })); return { code: 0, stdout: 'ok', stderr: '', ms: 1 }; }
      if (args[0] === GEN_JS && args[1] === 'WO_LIST') { fs.mkdirSync(page, { recursive: true }); return { code: 0, stdout: `WO_LIST → ${path.join(tmp, 'Docs', 'gen', 'WO_LIST')}  (5 files)  page=${path.join('features', 'wo', 'src', 'pages', 'wo-list')}`, stderr: '', ms: 1 }; }
      if (args[0] === GEN_JS) return { code: 2, stdout: '', stderr: '요구 원장(기대값 원천) 없음', ms: 1 };
      if (args[0] === CHECK_JS) return { code: 1, stdout: JSON.stringify({ id: 'WO_LIST', block: 0, warn: 2, findings: [] }), stderr: '', ms: 1 };
      return { code: 9, stdout: '', stderr: '', ms: 1 };
    };
    calls = [];
    res = run(tmp, { exec: stub(plan), test: true });
    const pc = calls[0];
    ok(pc && pc.args.includes('--test-confirm') && pc.args[pc.args.indexOf('--spec') + 1] === path.join(tmp, 'Docs', 'spec') && pc.o.env.VIBE_PROJECT === path.resolve(tmp), 'S2 투영 1번째 호출, --test, spec 폴더 = paths.doc/spec, VIBE_PROJECT = 루트');
    const l = res.screens.find(x => x.id === 'WO_LIST'); const e = res.screens.find(x => x.id === 'WO_EDIT');
    ok(l && l.gen.code === 0 && l.check.code === 1 && l.check.warn === 2 && l.check.page === 'Docs/gen/WO_LIST/features/wo/src/pages/wo-list' && l.ok, 'S3 WO_LIST gen 0, check 1(경고) 기록, 페이지 폴더 = gen.js 출력');
    ok(e && e.gen.code === 2 && e.check.code === null && !e.ok && calls.filter(c => c.args[0] === CHECK_JS).length === 1, 'S4 WO_EDIT gen 2 = check 건너뜀, 실패로 셈');
    ok(!res.gate && res.counts.genOk === 1 && res.counts.notChecked === 1 && /1\/2/.test(res.statusText), 'S5 게이트 실패, 건수');
    ok(fs.existsSync(path.join(tmp, 'db', '01_tables.sql')) && fs.existsSync(path.join(tmp, 'api', 'api.csv')) && res.copy.copied.length === 2, 'S6 DB, API 파일 복사(db/, api/)');
    ok(res.build.run === false && res.build.by === 'human', 'S7 빌드 미실행, 사람 결정 범위');
    const bj = readJson(path.join(tmp, OUT_JSON));
    ok(bj.step === 'G7' && bj.screens.length === 2 && bj.projection.conversionSkipped.join() === 'OLD1', 'S8 vibe/gen/build.json 기록');
    // S9 사람이 고친 복사본 = 덮어쓰지 않음. 같은 내용 = same
    fs.writeFileSync(path.join(tmp, 'db', '01_tables.sql'), '-- 사람이 고침\n', 'utf8');
    res = run(tmp, { exec: stub(plan), test: true, screens: ['wo_list'] });
    ok(res.copy.skipped.length === 1 && /사람이 고침/.test(res.copy.skipped[0].why) && fs.readFileSync(path.join(tmp, 'db', '01_tables.sql'), 'utf8') === '-- 사람이 고침\n' && res.copy.same.length === 1, 'S9 사람이 고친 DB 파일 유지, 같은 파일 = same');
    ok(res.screens.length === 1 && res.screens[0].id === 'WO_LIST' && res.gate, 'S10 --screens 대소문자 무관 거르기, WO_LIST 만 = 게이트 통과');
    // S11 투영 실패 = 막힘, gen 호출 0
    calls = [];
    res = run(tmp, { exec: stub((c, a) => a.includes(SPEC_PROJECT) ? { code: 1, stdout: '', stderr: '요구 원장 행 0개', ms: 1 } : plan(c, a)) });
    ok(res.status === 'blocked' && /투영 실패/.test(res.statusText) && calls.length === 1, 'S11 투영 실패 = 막힘, gen 호출 0');
    // S12 실제 gen.js, check.js 호출: 요구 원장 화면 폴더 없음 = gen 종료 코드 2 기록(실행기 실물)
    res = run(tmp, { exec: (cmd, args, o) => args.includes(SPEC_PROJECT) ? plan(cmd, args) : execDefault(cmd, args, o), screens: ['WO_EDIT'], noCopy: true });
    const real = res.screens[0];
    ok(real && real.gen.code === 2 && real.check.code === null && real.gen.tail.some(x => /없음/.test(x)), `S12 실물 gen.js 종료 코드 기록(${real ? real.gen.code : '-'}, ${real ? real.gen.tail.slice(-1).join('') : ''})`);
    // S13 paths.spec(원천 문서 폴더)이 있어도 요구 원장 폴더 = <paths.doc>/spec(개선안 20261213091430_SELF)
    const sd = specDirOf(tmp, { paths: { doc: 'Docs', spec: 'req' } });
    ok(sd === path.join(tmp, 'Docs', 'spec'), `S13 paths.spec 있어도 spec 폴더 = paths.doc/spec(${sd})`);
    // S14 check.js 예외 종료(결과 JSON 줄 없이 종료 코드 1) = 경고로 세지 않고 검사 안 함, 게이트 실패(개선안 20261213182417_SELF)
    res = run(tmp, { exec: stub((c, a) => a[0] === CHECK_JS ? { code: 1, stdout: '', stderr: "TypeError [ERR_INVALID_ARG_TYPE]: The \"path\" argument must be of type string\n  code: 'ERR_INVALID_ARG_TYPE'", ms: 1 } : plan(c, a)), test: true, screens: ['WO_LIST'], noCopy: true });
    const cr = res.screens[0];
    ok(cr && cr.check.crashed === true && !cr.ok && !res.gate && res.counts.checkWarn === 0 && res.counts.checkCrash === 1 && res.counts.notChecked === 1, 'S14 check 예외 종료 = 경고 0, 검사 안 함 1, 게이트 실패');
  } catch (err) { fail++; console.log(`FAIL 예외 ${err.stack}`); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const root = args.find((x, i) => !x.startsWith('--') && args[i - 1] !== '--screens');
  if (!root) { console.error('사용: node g7_build.js <프로젝트 루트> [--test] [--screens A,B] [--apply] [--no-copy] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { test: args.includes('--test'), apply: args.includes('--apply'), noCopy: args.includes('--no-copy'), screens: opt('--screens') ? opt('--screens').split(',').map(x => x.trim()).filter(Boolean) : null });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`G7 게이트 ${res.gate ? '통과' : '실패'} · ${res.statusText}`);
      for (const s of res.screens || []) console.log(`  ${s.id} gen ${s.gen.code} · check ${s.check.code}${s.check.skipped ? ' (' + s.check.skipped + ')' : ''}`);
      if (res.copy) console.log(`  복사 ${res.copy.copied ? res.copy.copied.length : 0} · 같음 ${res.copy.same ? res.copy.same.length : 0} · 덮어쓰지 않음 ${res.copy.skipped ? res.copy.skipped.length : 0}`);
      console.log(`출력 ${OUT_JSON}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { OUT_JSON, SPEC_PROJECT, GEN_JS, CHECK_JS, specDirOf, pageDirOf, parseCheck, copyFiles, run, selftest };
