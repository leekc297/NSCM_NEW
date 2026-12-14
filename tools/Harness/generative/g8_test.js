// G8 시험 연결: 원장 → 판정 → CheckList 문서(개선안 20261208230526_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.6 G8 행 '요구 원장 대비 CheckList, E2E 4종, 게이트 미검증 0'
//          Doc/vm_multi_project/p11/flow_test.py:51 STEPS(원장, 판정, CheckList 문서 단계와 도구 순서)
//          결정 K2(Doc/verify/_TWO_SCREENS_DECISIONS.md): 앱을 띄우지 않으면 E2E 행은 미검증
//   입력 = <루트>/vibe/project.json(kind generative) + vibe/gen/build.json(G7 게이트 통과)
//   순서 = 화면마다(build.json 의 ok 화면, --screens 로 거름)
//          1) 원장    ledger.py <ID>
//          2) 판정    judge.py <ID> --no-db
//          3) CheckList 문서  make_verify_docs.py <ID>
//          모든 호출 cwd = 루트, VIBE_PROJECT = 루트, PYTHONPATH 앞에 저장소 tools/Docs(flow_test.py 보강 실행 원인 doc_archive 모듈 없음)
//          단계마다 종료 코드, 걸린 ms, 산출 파일 수(원장·판정 = Doc/verify/<ID>, CheckList = checklistDir 의 <ID>_* 파일) 기록
//   E2E = 사람 결정 범위라 실행하지 않음. 판정 방법에 E2E 가 있는 행 수와 그중 미검증 행 수만 기록
//   판정 분포 = 원장 result 기준 PASS, FAIL, 대상 아님(NA), 미검증(ERROR, NOT_RUN, 빈 값), 그 밖
//   출력 = <루트>/vibe/gen/test.json
//   게이트 = 화면마다 3단계 종료 코드 0 + 원장 행 1개 이상 + CheckList 파일 1개 이상 + E2E 아닌 미검증 행 0
//          E2E 아닌 미검증 행 분류(개선안 20261209080102_SELF): 수동 검수(W4) = 사람 범위 manual, AS-IS 없는 프로젝트의 AS-IS 대조 = 대상 아님 asisNA,
//          그 밖 실행 불가(W7) = engineGap. 셋은 게이트에서 빼고 건수, 행, 사유 기록. 라벨·메시지 코드 행과 그 밖 미검증 = 게이트 실패
//   시험 종류(개선안 20261209033124_SELF, 2026-12-09) = 등급별 분기
//          등급 = profile.js effective 의 test 항목 등급(규모 등급, 항목 덮어쓰기 profileOverrides.test 반영)
//          종류 = tools/catalog/scale_profiles.json items[key=test].gen[등급].kinds(inherits 따라 합침)
//                 3.9.4 S 'CRUD' · M '+ 권한' · L '+ 대량 데이터, 동시성' · E '+ 부하, 장애 복구'
//          CRUD = 위 3단계로 실행. 나머지 종류 = 화면마다 시험 사례 생성(kindPlan), 앱 실행이 필요해 E2E 와 같이 사람 결정 범위(결정 K2), 게이트에서 뺌
//   종료 코드 0 = 게이트 통과 · 1 = G7 미통과·없음, 게이트 실패 · 2 = 오류
//   사용: node g8_test.js <프로젝트 루트> [--screens A,B] [--json] · node g8_test.js --selftest
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');

const HARNESS_DIR = path.join(__dirname, '..');
const VER = path.join(HARNESS_DIR, 'verify');
const DOCS_TOOLS = path.join(HARNESS_DIR, '..', 'Docs');
const STEPS = [
  { key: 'ledger', name: '원장', script: path.join(VER, 'ledger.py'), args: [] },
  // 20261209094609_SELF: 생성 프로젝트에는 문구 원장이 없어 I1, I4 를 NSCM 문구 스냅샷(msg_master.csv)으로 판정. 파일이 없으면 종전대로 --no-db 만
  { key: 'judge', name: '판정', script: path.join(VER, 'judge.py'), args: ['--no-db'].concat((p => fs.existsSync(p) ? ['--msg-csv', p] : [])(path.join(HARNESS_DIR, '..', '..', 'Doc', 'tobefacts', 'db', 'msg_master.csv'))) },
  { key: 'docs', name: 'CheckList 문서', script: path.join(VER, 'make_verify_docs.py'), args: [] },
];
const OUT_JSON = 'vibe/gen/test.json';
const CATALOG = path.join(HARNESS_DIR, '..', 'catalog', 'scale_profiles.json');
// 종류별 화면 시험 사례 틀. CRUD 는 STEPS 로 실행
const KIND_CASES = {
  'CRUD': [{ id: 'crud', name: '조회, 추가, 수정, 삭제 = 원장, 판정, CheckList 문서 단계' }],
  '권한': [{ id: 'auth.menu', name: '메뉴 권한 없는 역할로 화면 열기 = 거부' }, { id: 'auth.button', name: '버튼 권한 없는 역할로 저장, 삭제 = 거부' }],
  '대량 데이터': [{ id: 'bulk.query', name: '대량 행 조회 = 응답 상한 안에 끝남(행 수, 상한 = 프로젝트 결정 값)' }, { id: 'bulk.save', name: '대량 행 일괄 저장 = 전 행 반영 또는 전 행 취소' }],
  '동시성': [{ id: 'conc.save', name: '두 사용자가 같은 행 동시 저장 = 1건만 반영 또는 충돌 안내, 잃는 값 0' }],
  '부하': [{ id: 'load.users', name: '동시 사용자 부하 = 응답 상한 안에 끝남(사용자 수, 상한 = 프로젝트 결정 값)' }],
  '장애 복구': [{ id: 'recover.save', name: '저장 중 연결 끊김 = 일부 행만 반영 0, 다시 저장 성공' }],
};
const NOT_RUN_WHY = '앱을 띄워야 하는 시험. E2E 와 같은 사람 결정 범위(결정 K2). 사례만 생성하고 게이트에서 뺌';
const TIMEOUT = 10 * 60 * 1000;
const UNVERIFIED = new Set(['ERROR', 'NOT_RUN', '']);
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');
const tail = (s, n) => String(s || '').split(/\r?\n/).filter(Boolean).slice(-(n || 5));

function execDefault(cmd, args, o) {
  const t0 = Date.now();
  const r = cp.spawnSync(cmd, args, { cwd: o.cwd, env: o.env, encoding: 'utf8', timeout: o.timeout, maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  return { code: r.status, stdout: r.stdout || '', stderr: r.stderr || '', ms: Date.now() - t0, error: r.error ? r.error.message : '' };
}

// CSV 한 줄 나누기(따옴표 안 쉼표, 두 겹 따옴표 처리)
function parseCsv(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); if (row.some(x => x !== '')) rows.push(row); }
  if (!rows.length) return [];
  const head = rows[0];
  return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] === undefined ? '' : r[i]])));
}

function resultDist(rows) {
  const d = { PASS: 0, FAIL: 0, '대상 아님': 0, '미검증': 0, '그 밖': 0, '그 밖 내역': {} };
  for (const r of rows) {
    const v = (r.result || '').trim();
    if (v === 'PASS' || v === 'FAIL') d[v]++;
    else if (v === 'NA') d['대상 아님']++;
    else if (UNVERIFIED.has(v)) d['미검증']++;
    else { d['그 밖']++; d['그 밖 내역'][v] = (d['그 밖 내역'][v] || 0) + 1; }
  }
  return d;
}
const isE2E = r => /E2E/.test(r.method || '');
const unverifiedRows = rows => rows.filter(r => UNVERIFIED.has((r.result || '').trim()));
// E2E 아닌 미검증 행 분류(개선안 20261209080102_SELF, 2026-12-09. 종전 20261209062826_SELF 는 W4, W7, 코드 0 을 모두 엔진 몫으로 뺌)
//   근거 = %TEMP%/vm_p12_mes_s INV_STOCK 원장 E2E 아닌 미검증 20행 = W4 17 + AS-IS 대조(align_check.py W7) 1 + 라벨/메시지 코드 2
//   manual   = '[미검증] 자동 검사기 없음 — 검사기 구현 대상'(작업 원장 W4). 사람 결정(human 1 권장안)대로 E2E 처럼 사람 범위(수동 검수), 게이트에서 뺌
//   asisNA   = AS-IS 대조 행(근거에 AS-IS, align_check.py). AS-IS 가 없는 생성 프로젝트만 대상 아님, 게이트에서 뺌
//   checkerCannot = 그 밖 '[미검증] 검사기 ... 실행하지 못함 — 검증 엔진 확장 대상'(작업 원장 W7). 엔진 몫, 게이트에서 뺌(engineGap)
//   labelCode = judge.py meta_i1, meta_i4 '화면 소스에 라벨/메시지 코드 호출 없음'. 생성 화면 폴더는 judge.py gen_page_dir 가 찾음(개선안 20261209082421_SELF).
//               코드 호출이 있으면 --msg-csv 스냅샷으로 판정, 스냅샷 없이 --no-db 면 DB 미조회 사유로 남음(other). 게이트에 남기고 건수만 따로 기록
//   other    = 그 밖 미검증(근거 없는 ERROR 등) = 게이트 실패
const W4_RX = ev => /^\[미검증\]/.test(ev) && /자동 검사기 없음/.test(ev) && /검사기 구현 대상/.test(ev);
const W7_RX = ev => /^\[미검증\]/.test(ev) && /검사기.*실행하지 못함/.test(ev) && /검증 엔진 확장 대상/.test(ev);
const ASIS_RX = ev => /^\[미검증\]/.test(ev) && (/AS-?IS/i.test(ev) || /align_check\.py/.test(ev));
const LABEL_RX = ev => ev === '화면 소스에 라벨/메시지 코드 호출 없음';
const ENGINE_GAP = [{ key: 'checkerCannot', name: '검사기 실행 불가(W7)' }];
const UNV_KINDS = ['manual', 'asisNA', 'checkerCannot', 'labelCode', 'other'];
const MANUAL_WHY = '자동 검사기 없음(작업 원장 W4) = 수동 검수 행. 사람 결정(human 1 권장안)대로 E2E 처럼 사람 범위, 게이트에서 빼고 따로 셈';
const ASIS_NA_WHY = 'AS-IS 가 없는 생성 프로젝트 = AS-IS 대조 대상 아님. 게이트에서 빼고 따로 셈';
// 프로젝트에 AS-IS 가 있는가(project.json asis, asisRoot, generative.asis). 생성 프로젝트 기본 = 없음
const hasAsisOf = p => !!(p && (p.asis || p.asisRoot || (p.generative && typeof p.generative === 'object' && p.generative.asis)));
// 원장 적용성 칸 먼저(개선안 20261210002411_SELF, 2026-12-10). judge.py g8_kind_tag 가 신규 프로젝트 미검증 행에 applicable_why = manual, asisNA, engineGap 을 적음.
//   칸이 비면 종전 정규식으로 분류하고 그 행 수(regexOnly)를 따로 셈. 새 문구가 나와도 칸이 있으면 other 로 떨어지지 않음
const KIND_BY_WHY = { manual: 'manual', asisNA: 'asisNA', engineGap: 'checkerCannot' };
function unverifiedKindBy(r, hasAsis) {
  const why = (r.applicable_why || '').trim();
  if (Object.prototype.hasOwnProperty.call(KIND_BY_WHY, why)) {
    const k = KIND_BY_WHY[why];
    return { kind: k === 'asisNA' && hasAsis ? 'checkerCannot' : k, by: 'column' };
  }
  const k = unverifiedKindOf(r, hasAsis);
  return { kind: k, by: k === 'other' ? 'none' : 'regex' };
}
function unverifiedKindOf(r, hasAsis) {
  const ev = (r.evidence || '').trim();
  if (W4_RX(ev)) return 'manual';
  if (!hasAsis && ASIS_RX(ev)) return 'asisNA';
  if (W7_RX(ev)) return 'checkerCannot';
  if (LABEL_RX(ev)) return 'labelCode';
  return 'other';
}

function filesIn(d) {
  if (!fs.existsSync(d)) return [];
  const out = [];
  const walk = x => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const f = path.join(x, e.name); if (e.isDirectory()) walk(f); else out.push(f); } };
  walk(d);
  return out.sort();
}

function checklistDirOf(root) {
  let d = 'Doc/UI_CHECKLIST';
  const hf = path.join(root, 'vibe', 'harness.json');
  try { const h = readJson(hf); const v = (h.paths && h.paths.checklistDir) || h.checklistDir; if (v) d = v; } catch (_) { /* 없거나 읽기 실패 = 기본값 */ }
  return path.isAbsolute(d) ? d : path.join(root, d);
}

// 단계 뒤 산출 파일 수. 원장·판정 = Doc/verify/<ID> 전체, CheckList = checklistDir 바로 아래 <ID>_* 파일
function outputsOf(root, id, key) {
  if (key === 'docs') {
    const d = checklistDirOf(root);
    const fs_ = fs.existsSync(d) ? fs.readdirSync(d).filter(n => n.toUpperCase().startsWith(id.toUpperCase() + '_') && fs.statSync(path.join(d, n)).isFile()).sort() : [];
    return fs_.map(n => rel(root, path.join(d, n)));
  }
  return filesIn(path.join(root, 'Doc', 'verify', id)).map(f => rel(root, f));
}

// 등급의 시험 종류. 카탈로그 test.gen[등급].kinds, inherits 따라 아래 등급 종류를 앞에 합침(같은 이름 1번)
function kindsFor(grade, opts) {
  const o = opts || {};
  const cat = o.catalog && typeof o.catalog === 'object' ? o.catalog : readJson(o.catalog || CATALOG);
  const item = (cat.items || []).find(x => x.key === 'test');
  if (!item || !item.gen) throw new Error('카탈로그 test.gen 없음: ' + (typeof o.catalog === 'string' ? o.catalog : CATALOG));
  const g = String(grade || '').toUpperCase();
  if (!item.gen[g]) throw new Error(`카탈로그 test.gen.${g} 없음`);
  const out = [];
  const walk = (k, depth) => {
    const b = item.gen[k]; if (!b || depth > 5) return;
    if (b.inherits) walk(b.inherits, depth + 1);
    for (const x of b.kinds || []) if (!out.includes(x)) out.push(x);
  };
  walk(g, 0);
  return out;
}

// 프로젝트의 시험 등급(profile.js effective test 항목). 규모 등급이 없으면 null
function testGradeOf(project) {
  const G1 = require('./g1_interview.js'); const P = require('./profile.js');
  const p = project || {};
  const g = (p.generative && typeof p.generative === 'object') ? p.generative : p;
  const answers = G1.collect(p);
  if (!answers.scale) return { grade: null, source: '', why: '규모 등급 값 없음' };
  const prof = P.effective(answers.scale, g.profileOverrides, { regulation: answers.regulation });
  const t = prof.items.test;
  return { grade: t.grade, source: t.source, why: t.why, value: t.value };
}

// 시험 등급 → 종류와 화면별 시험 사례
function planFor(grade, ids, opts) {
  const o = opts || {};
  let kinds; let from;
  if (!grade) { kinds = ['CRUD']; from = '시험 등급 없음 = 기존 3단계(CRUD)만'; }
  else { kinds = kindsFor(grade, o); from = `scale_profiles.json test.gen.${String(grade).toUpperCase()}.kinds`; }
  const plan = kinds.map(kind => {
    const tpl = KIND_CASES[kind];
    const run = kind === 'CRUD';
    if (!tpl) return { kind, run: false, by: 'human', why: `사례 틀 없음(g8_test.js KIND_CASES 에 ${kind} 없음)`, cases: [] };
    return { kind, run, by: run ? 'G8' : 'human', why: run ? 'STEPS 원장, 판정, CheckList 문서' : NOT_RUN_WHY,
      cases: (ids || []).flatMap(id => tpl.map(c => ({ screen: id, id: `${id}.${c.id}`, name: c.name }))) };
  });
  return { grade: grade || null, kinds, kindsFrom: from, plan };
}

function run(root, opts) {
  const o = opts || {};
  const exec = o.exec || execDefault;
  const r = path.resolve(root);
  const outJson = path.join(r, OUT_JSON);
  const base = { step: 'G8', at: o.at || new Date().toISOString() };
  const write = obj => { fs.mkdirSync(path.dirname(outJson), { recursive: true }); fs.writeFileSync(outJson, JSON.stringify(obj, null, 2) + '\n', 'utf8'); return obj; };
  const blocked = why => write(Object.assign(base, { ok: false, gate: false, status: 'blocked', statusText: why, screens: [] }));
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  base.id = project.id || '';
  const tg = testGradeOf(project);
  const hasAsis = hasAsisOf(project);
  base.hasAsis = hasAsis;
  const kp0 = planFor(tg.grade, [], { catalog: o.catalog });
  Object.assign(base, { testGrade: tg.grade, testGradeWhy: tg.why, kinds: kp0.kinds, kindsFrom: kp0.kindsFrom });
  const g7f = path.join(r, 'vibe', 'gen', 'build.json');
  if (!fs.existsSync(g7f)) return blocked('G7 build.json 없음. g7_build.js 먼저 실행');
  const g7 = readJson(g7f);
  if (g7.gate !== true) return blocked(`G7 게이트 미통과(${g7.statusText || g7.status || ''})`);
  let ids = (g7.screens || []).filter(x => x.ok).map(x => x.id);
  if (o.screens && o.screens.length) { const want = new Set(o.screens.map(x => x.toUpperCase())); ids = ids.filter(x => want.has(x.toUpperCase())); base.screensAsked = o.screens; }
  const python = o.python || process.env.VIBE_PYTHON || 'python';
  const env = Object.assign({}, process.env, { VIBE_PROJECT: r, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1',
    PYTHONPATH: [DOCS_TOOLS].concat(process.env.PYTHONPATH ? [process.env.PYTHONPATH] : []).join(path.delimiter) });

  const screens = [];
  for (const id of ids) {
    const row = { id, steps: [] };
    let stop = false;
    for (const st of STEPS) {
      if (stop) { row.steps.push({ key: st.key, name: st.name, code: null, skipped: '앞 단계 실패', files: 0 }); continue; }
      const x = exec(python, ['-u', st.script, id].concat(st.args), { cwd: r, env, timeout: TIMEOUT });
      const out = x.stdout + '\n' + x.stderr;
      const files = outputsOf(r, id, st.key);
      const code = (x.code === 0 && /Traceback \(most recent call last\)/.test(out)) ? 'traceback' : x.code;
      row.steps.push({ key: st.key, name: st.name, cmd: `${path.basename(python)} ${path.basename(st.script)} ${id}${st.args.length ? ' ' + st.args.join(' ') : ''}`, code, ms: x.ms, error: x.error || '', files: files.length, fileList: files, tail: tail(out) });
      if (code !== 0) stop = true;
    }
    const lp = path.join(r, 'Doc', 'verify', id, 'verify_ledger.csv');
    const led = fs.existsSync(lp) ? parseCsv(fs.readFileSync(lp, 'utf8')) : [];
    const unv = unverifiedRows(led);
    row.ledgerRows = led.length;
    row.resultDist = resultDist(led);
    row.unverifiedRows = unv.length;
    const nonE2E = unv.filter(x => !isE2E(x));
    row.unverifiedNonE2EAll = nonE2E.length;
    row.unverifiedKinds = Object.fromEntries(UNV_KINDS.map(k => [k, 0]));
    row.manualRows = []; row.asisNARows = []; row.engineGapRows = []; row.labelCodeRows = [];
    row.kindByColumn = 0; row.regexOnlyRows = 0;
    for (const x of nonE2E) {
      const kb = unverifiedKindBy(x, hasAsis); const k = kb.kind; const id_ = x.row_id || '';
      if (kb.by === 'column') row.kindByColumn++; else if (kb.by === 'regex') row.regexOnlyRows++;
      row.unverifiedKinds[k]++;
      if (k === 'manual') row.manualRows.push(id_);
      else if (k === 'asisNA') row.asisNARows.push(id_);
      else if (k === 'checkerCannot') row.engineGapRows.push(id_);
      else if (k === 'labelCode') row.labelCodeRows.push(id_);
    }
    row.engineGap = { checkerCannot: row.unverifiedKinds.checkerCannot };
    // 수동 검수, AS-IS 대조 대상 아님 = 따로 센 칸으로 옮김. 남은 E2E 아닌 미검증 중 엔진 몫(W7)만 게이트에서 뺌
    row.unverifiedNonE2E = nonE2E.length - row.manualRows.length - row.asisNARows.length;
    row.unverifiedGate = row.unverifiedNonE2E - row.engineGapRows.length;
    row.e2e = { rows: led.filter(isE2E).length, unverified: unv.filter(isE2E).length };
    const cc = path.join(r, 'Doc', 'verify', id, 'checklist_counts.json');
    row.checklistCounts = fs.existsSync(cc) ? (() => { try { return readJson(cc); } catch (_) { return null; } })() : null;
    const docs = row.steps.find(s => s.key === 'docs');
    row.ok = row.steps.every(s => s.code === 0) && led.length > 0 && docs.files > 0 && row.unverifiedGate === 0;
    row.why = row.ok ? '' : [
      row.steps.filter(s => s.code !== 0).map(s => `${s.name} ${s.skipped || '종료 코드 ' + s.code}`).join(', '),
      led.length ? '' : '원장 행 0',
      docs.files ? '' : 'CheckList 파일 0',
      row.unverifiedGate ? `E2E 아닌 미검증 ${row.unverifiedGate}행${row.labelCodeRows.length ? `(라벨·메시지 코드 ${row.labelCodeRows.length})` : ''}` : '',
    ].filter(Boolean).join(' · ');
    screens.push(row);
  }

  const e2e = { run: false, by: 'human', why: 'E2E 처리는 사람 결정 범위(개선안 20261208230526_SELF before_after, 결정 K2). 실행하지 않음',
    rows: screens.reduce((a, s) => a + s.e2e.rows, 0), unverified: screens.reduce((a, s) => a + s.e2e.unverified, 0) };
  const total = { PASS: 0, FAIL: 0, '대상 아님': 0, '미검증': 0, '그 밖': 0 };
  for (const s of screens) for (const k of Object.keys(total)) total[k] += s.resultDist[k];
  const stepFiles = Object.fromEntries(screens.map(s => [s.id, Object.fromEntries(s.steps.map(x => [x.name, x.files]))]));
  const fail = screens.filter(x => !x.ok);
  const gate = screens.length > 0 && !fail.length;
  const kindPlan = planFor(tg.grade, screens.map(s => s.id), { catalog: o.catalog }).plan;
  const kindCases = Object.fromEntries(kindPlan.map(k => [k.kind, k.cases.length]));
  const kindText = `시험 등급 ${tg.grade || '없음'} 종류 ${base.kinds.join(', ')}`;
  const engineGap = Object.assign({ by: 'engine', why: '검사기 실행 불가(W7) = 검사 엔진 범위. 게이트에서 빼고 건수만 기록(개선안 20261209062826_SELF, 20261209080102_SELF)' },
    Object.fromEntries(ENGINE_GAP.map(g => [g.key, screens.reduce((a, s) => a + s.engineGap[g.key], 0)])));
  engineGap.rows = ENGINE_GAP.reduce((a, g) => a + engineGap[g.key], 0);
  const sum = k => screens.reduce((a, s) => a + s.unverifiedKinds[k], 0);
  const unverifiedKinds = Object.fromEntries(UNV_KINDS.map(k => [k, sum(k)]));
  const manual = { by: 'human', why: MANUAL_WHY, rows: unverifiedKinds.manual };
  const asisNA = { by: 'na', why: hasAsis ? '프로젝트에 AS-IS 있음 = AS-IS 대조 행은 종전대로 셈' : ASIS_NA_WHY, hasAsis, rows: unverifiedKinds.asisNA };
  const gapText = (engineGap.rows ? ` · 엔진 범위 미검증 ${engineGap.rows}행(${ENGINE_GAP.filter(g => engineGap[g.key]).map(g => `${g.name} ${engineGap[g.key]}`).join(', ')})` : '')
    + (manual.rows ? ` · 수동 검수 ${manual.rows}행(사람 범위)` : '') + (asisNA.rows ? ` · AS-IS 대조 대상 아님 ${asisNA.rows}행` : '');
  return write(Object.assign(base, {
    ok: gate, gate, status: gate ? 'tested' : 'blocked',
    counts: { screens: screens.length, ok: screens.length - fail.length, ledgerRows: screens.reduce((a, s) => a + s.ledgerRows, 0), unverifiedNonE2E: screens.reduce((a, s) => a + s.unverifiedNonE2E, 0),
      unverifiedNonE2EAll: screens.reduce((a, s) => a + s.unverifiedNonE2EAll, 0), unverifiedGate: screens.reduce((a, s) => a + s.unverifiedGate, 0),
      engineGap: engineGap.rows, manualRows: manual.rows, asisNARows: asisNA.rows, labelCodeRows: unverifiedKinds.labelCode, unverifiedKinds, kindCases,
      kindByColumnRows: screens.reduce((a, s) => a + s.kindByColumn, 0), regexOnlyRows: screens.reduce((a, s) => a + s.regexOnlyRows, 0) },
    resultDistTotal: total, stepFiles, e2e, engineGap, manual, asisNA, kindPlan, screens,
    statusText: (!screens.length ? 'G7 통과 화면 0개' : gate ? `화면 ${screens.length}개 원장, 판정, CheckList 문서 끝 · E2E 아닌 미검증 0` : `화면 ${fail.length}/${screens.length}개 실패: ${fail.slice(0, 10).map(x => `${x.id}(${x.why})`).join(', ')}`) + gapText + ` · ${kindText}`,
  }));
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (cnd, n) => { if (cnd) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'g8-'));
  const W = (p, s) => { const f = path.join(tmp, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); return f; };
  try {
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative' }));
    let calls = [];
    const stub = plan => (cmd, args, o) => { calls.push({ cmd, args, o }); return plan(cmd, args, o); };
    let res = run(tmp, { exec: stub(() => ({ code: 0, stdout: '', stderr: '', ms: 1 })) });
    ok(res.status === 'blocked' && /G7/.test(res.statusText) && calls.length === 0, 'S1 G7 build.json 없음 = 막힘, 실행 0번');
    W('vibe/gen/build.json', JSON.stringify({ gate: false, statusText: '화면 1/2개 실패' }));
    res = run(tmp, { exec: stub(() => ({ code: 0, stdout: '', stderr: '', ms: 1 })) });
    ok(res.status === 'blocked' && /G7 게이트 미통과/.test(res.statusText) && calls.length === 0, 'S2 G7 게이트 미통과 = 막힘');
    W('vibe/gen/build.json', JSON.stringify({ gate: true, screens: [{ id: 'WO_LIST', ok: true }, { id: 'WO_EDIT', ok: true }, { id: 'WO_OLD', ok: false }] }));
    // 표본 실행기: WO_LIST 3단계 성공(E2E 행만 미검증), WO_EDIT 판정 실패
    const ledgerCsv = 'row_id,method,result\nA1,STATIC,PASS\nA2,"E2E, smoke",NOT_RUN\nA3,META,NA\nA4,STATIC,판정필요\nA5,STATIC,FAIL\n';
    const plan = (cmd, args) => {
      const script = path.basename(args[1]); const id = args[2];
      if (script === 'ledger.py') { W(`Doc/verify/${id}/verify_ledger.csv`, ledgerCsv); return { code: 0, stdout: 'ok', stderr: '', ms: 1 }; }
      if (script === 'judge.py') { if (id === 'WO_EDIT') return { code: 1, stdout: '', stderr: 'judge 오류', ms: 1 }; W(`Doc/verify/${id}/judge_log.json`, '{}'); return { code: 0, stdout: '', stderr: '', ms: 1 }; }
      if (script === 'make_verify_docs.py') { W(`Doc/UI_CHECKLIST/${id}_목록_CheckList_v1.xlsx`, 'x'); W(`Doc/UI_CHECKLIST/${id}_목록_ActionItemList_v1.xlsx`, 'x'); W(`Doc/verify/${id}/checklist_counts.json`, '{"미검증":1}'); return { code: 0, stdout: '', stderr: '', ms: 1 }; }
      return { code: 9, stdout: '', stderr: '', ms: 1 };
    };
    calls = [];
    res = run(tmp, { exec: stub(plan) });
    const c0 = calls[0];
    ok(c0 && path.basename(c0.args[1]) === 'ledger.py' && c0.args[2] === 'WO_LIST' && c0.o.env.VIBE_PROJECT === path.resolve(tmp) && c0.o.cwd === path.resolve(tmp) && c0.o.env.PYTHONPATH.split(path.delimiter)[0] === DOCS_TOOLS, 'S3 원장 1번째 호출, cwd·VIBE_PROJECT = 루트, PYTHONPATH 앞 tools/Docs');
    ok(calls.some(c => path.basename(c.args[1]) === 'judge.py' && c.args.includes('--no-db')) && !calls.some(c => c.args[2] === 'WO_OLD'), 'S4 판정 --no-db, G7 실패 화면 WO_OLD 제외');
    const l = res.screens.find(x => x.id === 'WO_LIST'); const e = res.screens.find(x => x.id === 'WO_EDIT');
    ok(l && l.steps.map(s => s.files).join() === '1,2,2' && res.stepFiles.WO_LIST['CheckList 문서'] === 2, `S5 단계별 산출 파일 수 기록(${l ? l.steps.map(s => s.files).join() : '-'})`);
    ok(l && l.ledgerRows === 5 && l.resultDist.PASS === 1 && l.resultDist.FAIL === 1 && l.resultDist['대상 아님'] === 1 && l.resultDist['미검증'] === 1 && l.resultDist['그 밖 내역']['판정필요'] === 1, 'S6 판정 분포(따옴표 안 쉼표 CSV)');
    ok(l && l.e2e.rows === 1 && l.e2e.unverified === 1 && l.unverifiedNonE2E === 0 && l.ok && l.checklistCounts && l.checklistCounts['미검증'] === 1, 'S7 E2E 미검증은 게이트에서 뺌, checklist_counts 읽음');
    ok(e && !e.ok && e.steps[1].code === 1 && e.steps[2].code === null && /앞 단계 실패/.test(e.steps[2].skipped) && calls.filter(c => c.args[2] === 'WO_EDIT').length === 2, 'S8 판정 실패 = CheckList 단계 건너뜀');
    ok(!res.gate && /1\/2/.test(res.statusText) && res.e2e.run === false && res.e2e.by === 'human' && res.e2e.rows === 2, 'S9 게이트 실패, E2E 사람 결정 범위');
    const tj = readJson(path.join(tmp, OUT_JSON));
    ok(tj.step === 'G8' && tj.screens.length === 2 && tj.resultDistTotal.PASS === 2 && tj.stepFiles.WO_EDIT['CheckList 문서'] === 0, 'S10 vibe/gen/test.json 기록(2화면 합 PASS 2)');
    // S11 E2E 아닌 미검증 행 = 게이트 실패, --screens 대소문자 무관
    const plan2 = (cmd, args) => { if (path.basename(args[1]) === 'ledger.py') { W(`Doc/verify/${args[2]}/verify_ledger.csv`, 'row_id,method,result\nB1,STATIC,ERROR\n'); return { code: 0, stdout: '', stderr: '', ms: 1 }; } return plan(cmd, args); };
    res = run(tmp, { exec: stub(plan2), screens: ['wo_list'] });
    ok(res.screens.length === 1 && !res.gate && res.screens[0].unverifiedNonE2E === 1 && /E2E 아닌 미검증 1행/.test(res.statusText), 'S11 E2E 아닌 미검증 = 게이트 실패, --screens 거르기');
    // S12 종료 코드 0 인데 Traceback = 실패
    res = run(tmp, { exec: stub((c, a) => path.basename(a[1]) === 'judge.py' ? { code: 0, stdout: 'Traceback (most recent call last):\n x', stderr: '', ms: 1 } : plan(c, a)), screens: ['WO_LIST'] });
    ok(!res.gate && res.screens[0].steps[1].code === 'traceback', 'S12 종료 코드 0 + Traceback = 실패');
    // S19 수동 검수(W4) = 사람 범위, AS-IS 대조(AS-IS 없는 프로젝트) = 대상 아님, 그 밖 W7 = 엔진 범위. 셋 다 게이트에서 빼고 따로 셈
    const gapCsv = 'row_id,method,result,evidence\n'
      + 'C1,,ERROR,[미검증] 자동 검사기 없음 — 검사기 구현 대상(작업 원장 W4): \n'
      + 'C2,STATIC+META,ERROR,"[미검증] 검사기(tools/Harness/verify/align_check.py(AS-IS grid_columns_asis )가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상(작업 원장 W7)"\n'
      + 'C3,STATIC,ERROR,[미검증] 검사기(tools/Harness/verify/x_check.py)가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상(작업 원장 W7)\nC4,STATIC,PASS,\n';
    const plan3 = extra => (cmd, args) => { if (path.basename(args[1]) === 'ledger.py') { W(`Doc/verify/${args[2]}/verify_ledger.csv`, gapCsv + extra); return { code: 0, stdout: '', stderr: '', ms: 1 }; } return plan(cmd, args); };
    res = run(tmp, { exec: stub(plan3('')), screens: ['WO_LIST'] });
    const g19 = res.screens[0];
    const tj19 = readJson(path.join(tmp, OUT_JSON));
    ok(res.gate && g19.unverifiedNonE2EAll === 3 && g19.unverifiedNonE2E === 1 && g19.unverifiedGate === 0 && g19.manualRows.join() === 'C1' && g19.asisNARows.join() === 'C2'
      && g19.engineGapRows.join() === 'C3' && res.manual.by === 'human' && res.manual.rows === 1 && res.asisNA.rows === 1 && res.engineGap.rows === 1
      && tj19.counts.manualRows === 1 && tj19.counts.asisNARows === 1 && tj19.counts.unverifiedKinds.checkerCannot === 1 && /수동 검수 1행/.test(res.statusText) && /AS-IS 대조 대상 아님 1행/.test(res.statusText),
    `S19 수동 검수, AS-IS 대조, W7 = 게이트 통과, 종류별 건수 기록(${res.statusText})`);
    res = run(tmp, { exec: stub(plan3('C5,STATIC,ERROR,\nC6,META,ERROR,[미검증] 다른 사유\n')), screens: ['WO_LIST'] });
    ok(!res.gate && res.screens[0].unverifiedGate === 2 && res.counts.unverifiedGate === 2 && /E2E 아닌 미검증 2행/.test(res.statusText), 'S20 근거 없는 ERROR, 다른 [미검증] 사유 = 게이트 실패');
    // S21 라벨·메시지 코드 행 = 게이트에서 빼지 않음(생성 화면은 코드를 부르는데 판정이 못 찾음 = 결함)
    res = run(tmp, { exec: stub(plan3('C7,META,ERROR,화면 소스에 라벨/메시지 코드 호출 없음\n')), screens: ['WO_LIST'] });
    ok(!res.gate && res.screens[0].unverifiedGate === 1 && res.screens[0].labelCodeRows.join() === 'C7' && res.counts.labelCodeRows === 1 && res.counts.unverifiedNonE2E === 2
      && /E2E 아닌 미검증 1행\(라벨·메시지 코드 1\)/.test(res.statusText), `S21 라벨·메시지 코드 행 = 게이트 실패(${res.statusText})`);
    // S22 AS-IS 있는 프로젝트 = AS-IS 대조 행을 대상 아님으로 빼지 않음(W7 이면 엔진 범위)
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative', asis: 'C:/asis' }));
    res = run(tmp, { exec: stub(plan3('')), screens: ['WO_LIST'] });
    ok(res.hasAsis === true && res.screens[0].asisNARows.length === 0 && res.screens[0].engineGapRows.join() === 'C2,C3' && res.asisNA.rows === 0 && res.counts.unverifiedNonE2E === 2,
      'S22 AS-IS 있는 프로젝트 = AS-IS 대조 행 대상 아님 처리 안 함');
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative' }));
    // S23 원장 적용성 칸(applicable_why) 먼저 = 문구와 상관없이 분류, 칸이 빈 행은 종전 정규식(개선안 20261210002411_SELF)
    const colCsv = 'row_id,method,result,evidence,applicable,applicable_why\n'
      + 'D1,,ERROR,처음 보는 수동 검수 문구,N,manual\n'
      + 'D2,STATIC,ERROR,처음 보는 검사기 문구,,engineGap\n'
      + 'D3,STATIC,ERROR,처음 보는 대조 문구,Y,asisNA\n'
      + 'D4,,ERROR,[미검증] 자동 검사기 없음 — 검사기 구현 대상(작업 원장 W4): ,,\n'
      + 'D5,STATIC,PASS,,,\n';
    const plan4 = (cmd, args) => { if (path.basename(args[1]) === 'ledger.py') { W(`Doc/verify/${args[2]}/verify_ledger.csv`, colCsv); return { code: 0, stdout: '', stderr: '', ms: 1 }; } return plan(cmd, args); };
    res = run(tmp, { exec: stub(plan4), screens: ['WO_LIST'] });
    const g23 = res.screens[0]; const tj23 = readJson(path.join(tmp, OUT_JSON));
    ok(res.gate && g23.manualRows.join() === 'D1,D4' && g23.engineGapRows.join() === 'D2' && g23.asisNARows.join() === 'D3' && g23.unverifiedKinds.other === 0
      && g23.kindByColumn === 3 && g23.regexOnlyRows === 1 && tj23.counts.kindByColumnRows === 3 && tj23.counts.regexOnlyRows === 1,
      `S23 적용성 칸 먼저, 빈 칸은 정규식(칸 ${g23.kindByColumn}, 정규식 ${g23.regexOnlyRows}, 수동 ${g23.manualRows.join()})`);
    ok(res.counts.regexOnlyRows === 1 && readJson(path.join(tmp, OUT_JSON)).counts.regexOnlyRows === 1, 'S23 test.json counts 에 정규식으로만 분류한 행 수');
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative', asis: 'C:/asis' }));
    res = run(tmp, { exec: stub(plan4), screens: ['WO_LIST'] });
    ok(res.screens[0].asisNARows.length === 0 && res.screens[0].engineGapRows.join() === 'D2,D3', 'S23 AS-IS 있는 프로젝트 = 칸 asisNA 도 엔진 범위');
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative' }));
    res = run(tmp, { exec: stub(plan3('')), screens: ['WO_LIST'] });
    ok(res.counts.regexOnlyRows === 3 && res.counts.kindByColumnRows === 0, `S23 칸 없는 옛 원장 = 종전 정규식 분류(정규식 ${res.counts.regexOnlyRows})`);
    // S14 카탈로그 실물 등급별 종류(3.9.4 S 'CRUD' · M '+ 권한' · L '+ 대량 데이터, 동시성' · E '+ 부하, 장애 복구')
    ok(kindsFor('S').join() === 'CRUD' && kindsFor('m').join() === 'CRUD,권한' && kindsFor('L').join() === 'CRUD,권한,대량 데이터,동시성'
      && kindsFor('E').join() === 'CRUD,권한,대량 데이터,동시성,부하,장애 복구', `S14 등급별 시험 종류(L ${kindsFor('L').join(',')})`);
    // S15 inherits 합침(카탈로그 객체 주입)
    const fake = { items: [{ key: 'test', gen: { S: { kinds: ['CRUD'] }, M: { inherits: 'S', kinds: ['권한'] }, L: { inherits: 'M', kinds: ['동시성'] } } }] };
    let thrown = false; try { kindsFor('X', { catalog: fake }); } catch (_) { thrown = true; }
    ok(kindsFor('L', { catalog: fake }).join() === 'CRUD,권한,동시성' && thrown, 'S15 inherits 따라 합침, 없는 등급 = 오류');
    // S16 등급 L 프로젝트 = test.json 에 종류 4개, 화면 2개 사례(권한 2×2, 대량 데이터 2×2, 동시성 1×2), CRUD 만 실행
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative', generative: { scale: 'L' } }));
    res = run(tmp, { exec: stub(plan) });
    const kp = Object.fromEntries(res.kindPlan.map(k => [k.kind, k]));
    ok(res.testGrade === 'L' && res.kinds.join() === 'CRUD,권한,대량 데이터,동시성' && res.counts.kindCases['권한'] === 4 && res.counts.kindCases['대량 데이터'] === 4
      && res.counts.kindCases['동시성'] === 2 && kp.CRUD.run && !kp['동시성'].run && kp['동시성'].by === 'human' && /시험 등급 L/.test(res.statusText)
      && readJson(path.join(tmp, OUT_JSON)).kinds.length === 4, `S16 등급 L 종류별 사례(${JSON.stringify(res.counts.kindCases)})`);
    // S17 항목 덮어쓰기 test=S = CRUD 만, 게이트는 종류와 무관(S16 과 같은 화면 결과)
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative', generative: { scale: 'L', profileOverrides: { test: 'S' } } }));
    const r17 = run(tmp, { exec: stub(plan) });
    ok(r17.testGrade === 'S' && r17.kinds.join() === 'CRUD' && r17.kindPlan.length === 1 && r17.gate === res.gate && r17.counts.ok === res.counts.ok, 'S17 덮어쓰기 test=S = CRUD 만, 게이트 같음');
    // S18 G7 막힘이어도 test.json 에 등급, 종류 기록
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative', generative: { scale: 'E' } }));
    W('vibe/gen/build.json', JSON.stringify({ gate: false }));
    const r18 = run(tmp, { exec: stub(plan) });
    ok(r18.status === 'blocked' && r18.testGrade === 'E' && r18.kinds.length === 6, 'S18 G7 막힘 = 등급 E 종류 6개 기록');
    W('vibe/project.json', JSON.stringify({ id: 'G8T', kind: 'generative' }));
    // S13 실물 python ledger.py: 존재하지 않는 화면 = 종료 코드 기록(실행기 실물)
    W('vibe/gen/build.json', JSON.stringify({ gate: true, screens: [{ id: 'ZZG8NONE', ok: true }] }));
    fs.rmSync(path.join(tmp, 'Doc'), { recursive: true, force: true });
    res = run(tmp, { exec: (cmd, args, o) => path.basename(args[1]) === 'ledger.py' ? execDefault(cmd, args, Object.assign({}, o, { timeout: 120000 })) : { code: 0, stdout: '', stderr: '', ms: 1 } });
    const s0 = res.screens[0].steps[0];
    ok(typeof s0.code === 'number' || s0.code === 'traceback', `S13 실물 ledger.py 종료 코드 기록(${s0.code}, ${s0.ms}ms, 파일 ${s0.files})`);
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
  if (!root) { console.error('사용: node g8_test.js <프로젝트 루트> [--screens A,B] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { screens: opt('--screens') ? opt('--screens').split(',').map(x => x.trim()).filter(Boolean) : null });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`G8 게이트 ${res.gate ? '통과' : '실패'} · ${res.statusText}`);
      for (const s of res.screens || []) console.log(`  ${s.id} ${s.steps.map(x => `${x.name} ${x.code}(파일 ${x.files})`).join(' → ')} · 원장 ${s.ledgerRows}행 · 미검증 ${s.unverifiedRows}(E2E ${s.e2e.unverified})`);
      if (res.e2e) console.log(`  E2E 미실행(사람 결정) · E2E 행 ${res.e2e.rows} · 미검증 ${res.e2e.unverified}`);
      for (const k of res.kindPlan || []) console.log(`  시험 종류 ${k.kind} · 사례 ${k.cases.length} · ${k.run ? '실행' : '미실행(사람 결정)'}`);
      console.log(`출력 ${OUT_JSON}`);
    }
    process.exit(res.ok ? 0 : 1);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { OUT_JSON, STEPS, CATALOG, KIND_CASES, kindsFor, testGradeOf, planFor, parseCsv, resultDist, outputsOf, checklistDirOf, run, selftest };
