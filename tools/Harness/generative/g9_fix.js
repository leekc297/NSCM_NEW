// G9 보완: G8 FAIL·미검증 행 → 보완 BATCH JOB 요청 초안(개선안 20261208230527_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md:294 G9 행 '보완 BATCH JOB, 같은 게이트'
//   입력 = <루트>/vibe/project.json(kind generative) + vibe/gen/test.json(G8 출력) + 화면마다 Doc/verify/<ID>/verify_ledger.csv
//   대상 행 = 원장 result FAIL, 미검증(ERROR, NOT_RUN, 빈 값) 가운데 E2E 아닌 행. E2E 미검증은 사람 결정 범위(G8 과 같음)라 세기만 함
//            G8 단계(원장, 판정, CheckList 문서)가 실패한 화면 = 화면 1건 요청(행이 아직 없음)
//   출력 = <루트>/vibe/gen/fix_requests.json
//          requests = .vibe/orch/batch_requests.json 한 줄 형식(id, at, after, gate, title, text, sessions, pending, confirm) · 행 1개 = 요청 1건
//          같은 게이트 = 요청 text 끝난 기준에 'node g8_test.js <루트> --screens <ID>' 게이트 통과
//   등록 = --register <batch_requests.json> 를 줄 때만 그 파일 끝에 붙임. 지정 없으면 파일만 만듦(시험은 등록하지 않음)
//   종료 코드 0 = 보완 대상 0(G8 게이트 통과) · 1 = 요청 초안 있음, G8 없음 · 2 = 오류
//   사용: node g9_fix.js <프로젝트 루트> [--register <batch_requests.json>] [--json] · node g9_fix.js --selftest
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const G8 = require('./g8_test.js');

const OUT_JSON = 'vibe/gen/fix_requests.json';
const G8_JSON = 'vibe/gen/test.json';
const UNVERIFIED = new Set(['ERROR', 'NOT_RUN', '']);
const SHOW_COLS = ['area', 'target', 'condition', 'expected', 'tobe_ref', 'evidence', 'fix_layer', 'fix_class', 'defect_ref', 'note'];
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const two = n => String(n).padStart(2, '0');
const stamp = d => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
const local = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
const isE2E = r => /E2E/.test(r.method || '');
const kindOf = r => { const v = String(r.result || '').trim(); return v === 'FAIL' ? 'FAIL' : UNVERIFIED.has(v) ? '미검증' : ''; };

function gateCmd(root, id) { return `node tools/Harness/generative/g8_test.js ${root} --screens ${id}`; }

function rowRequest(root, id, r, seq, base, at) {
  const kind = kindOf(r);
  const facts = SHOW_COLS.filter(k => String(r[k] || '').trim()).map(k => `${k}: ${String(r[k]).trim().slice(0, 400)}`);
  const text = [
    `G9 보완 ${id} 원장 행 ${r.row_id || '-'} ${kind}(result ${String(r.result || '').trim() || '빈 값'}, 판정 방법 ${r.method || '-'})`,
    ...facts,
    `원장: Doc/verify/${id}/verify_ledger.csv`,
    `끝난 기준: ${gateCmd(root, id)} 게이트 통과, 이 행 result PASS 또는 대상 아님(NA)`,
  ].join('\n');
  return { id: `${base}_${two(seq)}`, at, after: '', gate: '', title: `[G9 보완] ${id} ${r.row_id || ''} ${kind} ${String(r.target || r.area || '').trim()}`.trim().slice(0, 80), text: text.slice(0, 12000), sessions: [], pending: false, confirm: false, origin: 'G9', screen: id, row: r.row_id || '', kind };
}

function screenRequest(root, id, s, seq, base, at) {
  const text = [
    `G9 보완 ${id} G8 단계 실패: ${s.why || '-'}`,
    ...(s.steps || []).filter(x => x.code !== 0).map(x => `${x.name}: ${x.skipped || '종료 코드 ' + x.code}${x.tail && x.tail.length ? ' · ' + x.tail.join(' / ').slice(0, 400) : ''}`),
    `끝난 기준: ${gateCmd(root, id)} 게이트 통과`,
  ].join('\n');
  return { id: `${base}_${two(seq)}`, at, after: '', gate: '', title: `[G9 보완] ${id} G8 단계 실패`.slice(0, 80), text, sessions: [], pending: false, confirm: false, origin: 'G9', screen: id, row: '', kind: '단계 실패' };
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const now = o.now || new Date();
  const outJson = path.join(r, OUT_JSON);
  const base = { step: 'G9', at: now.toISOString() };
  const write = obj => { fs.mkdirSync(path.dirname(outJson), { recursive: true }); fs.writeFileSync(outJson, JSON.stringify(obj, null, 2) + '\n', 'utf8'); return obj; };
  const pj = path.join(r, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  base.id = project.id || '';
  const g8f = path.join(r, G8_JSON);
  if (!fs.existsSync(g8f)) return write(Object.assign(base, { ok: false, status: 'blocked', statusText: 'G8 test.json 없음. g8_test.js 먼저 실행', requests: [], registered: null }));
  const g8 = readJson(g8f);
  const reqBase = `BQ${stamp(now)}_G9`;
  const at = local(now);
  const requests = []; const screens = [];
  for (const s of g8.screens || []) {
    const lp = path.join(r, 'Doc', 'verify', s.id, 'verify_ledger.csv');
    const led = fs.existsSync(lp) ? G8.parseCsv(fs.readFileSync(lp, 'utf8')) : [];
    const stepFail = (s.steps || []).some(x => x.code !== 0);
    const target = led.filter(x => kindOf(x) && !(kindOf(x) === '미검증' && isE2E(x)));
    const e2eSkip = led.filter(x => kindOf(x) === '미검증' && isE2E(x)).length;
    if (stepFail || (!led.length && !s.ok)) requests.push(screenRequest(r, s.id, s, requests.length + 1, reqBase, at));
    for (const x of target) requests.push(rowRequest(r, s.id, x, requests.length + 1, reqBase, at));
    screens.push({ id: s.id, ledgerRows: led.length, fail: target.filter(x => kindOf(x) === 'FAIL').length, unverified: target.filter(x => kindOf(x) === '미검증').length, e2eUnverifiedSkipped: e2eSkip, stepFail });
  }
  let registered = null;
  if (o.register && requests.length) {
    const rf = path.resolve(o.register);
    const cur = fs.existsSync(rf) ? readJson(rf) : [];
    const arr = Array.isArray(cur) ? cur : [];
    const have = new Set(arr.map(x => x.id));
    const add = requests.filter(x => !have.has(x.id));
    fs.writeFileSync(rf, JSON.stringify(arr.concat(add), null, 2) + '\n', 'utf8');
    registered = { file: rf, added: add.length };
  }
  const n = requests.length;
  return write(Object.assign(base, {
    ok: n === 0, status: n ? 'draft' : 'clean', g8Gate: g8.gate === true,
    counts: { screens: screens.length, requests: n, fail: screens.reduce((a, s) => a + s.fail, 0), unverified: screens.reduce((a, s) => a + s.unverified, 0), e2eUnverifiedSkipped: screens.reduce((a, s) => a + s.e2eUnverifiedSkipped, 0) },
    screens, requests, registered,
    statusText: n ? `보완 요청 초안 ${n}건(${registered ? '등록 ' + registered.added + '건' : '등록 안 함'})` : '보완 대상 0',
  }));
}

function selftest() {
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'g9-'));
  const W = (p, s) => { const f = path.join(tmp, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); return f; };
  try {
    W('vibe/project.json', JSON.stringify({ id: 'G9T', kind: 'generative' }));
    let res = run(tmp);
    ok(res.status === 'blocked' && /G8/.test(res.statusText) && !res.requests.length, 'S1 G8 test.json 없음 = 막힘');
    W(G8_JSON, JSON.stringify({ gate: false, screens: [{ id: 'WO_LIST', ok: false, steps: [{ name: '원장', code: 0 }, { name: '판정', code: 0 }, { name: 'CheckList 문서', code: 0 }] }, { id: 'WO_EDIT', ok: false, why: '판정 종료 코드 1', steps: [{ name: '원장', code: 0 }, { name: '판정', code: 1, tail: ['judge 오류'] }, { name: 'CheckList 문서', code: null, skipped: '앞 단계 실패' }] }] }));
    W('Doc/verify/WO_LIST/verify_ledger.csv', 'row_id,method,result,target,expected\nA1,STATIC,PASS,t1,e1\nA2,"E2E, smoke",NOT_RUN,t2,e2\nA3,STATIC,FAIL,조회 버튼,"값, 일치"\nA4,STATIC,ERROR,t4,e4\nA5,META,NA,t5,e5\n');
    res = run(tmp, { now: new Date(2026, 11, 9, 10, 0, 0) });
    const rq = res.requests;
    ok(rq.length === 3 && rq.filter(x => x.screen === 'WO_LIST').map(x => x.row).join() === 'A3,A4' && rq.some(x => x.screen === 'WO_EDIT' && x.kind === '단계 실패'), 'S2 FAIL 1 + 미검증 1 + 단계 실패 화면 1 = 3건, E2E 미검증 제외');
    ok(res.counts.e2eUnverifiedSkipped === 1 && res.counts.fail === 1 && res.counts.unverified === 1, 'S3 E2E 미검증 1행 세기만 함');
    const keys = ['id', 'at', 'after', 'gate', 'title', 'text', 'sessions', 'pending', 'confirm'];
    ok(rq.every(x => keys.every(k => k in x) && /^BQ20261209_100000_G9_\d{2}$/.test(x.id) && Array.isArray(x.sessions) && x.title.length <= 80) && new Set(rq.map(x => x.id)).size === 3, 'S4 batch_requests.json 형식 키, id 겹침 없음');
    ok(rq.every(x => /g8_test\.js .* --screens /.test(x.text)) && /값, 일치/.test(rq.find(x => x.row === 'A3').text), 'S5 끝난 기준 = 같은 G8 게이트, 원장 값 인용');
    ok(res.registered === null && fs.existsSync(path.join(tmp, OUT_JSON)), 'S6 등록 안 함, fix_requests.json 기록');
    const rf = W('reqs.json', '[{"id":"BQ_OLD"}]');
    res = run(tmp, { now: new Date(2026, 11, 9, 10, 0, 0), register: rf });
    const again = run(tmp, { now: new Date(2026, 11, 9, 10, 0, 0), register: rf });
    ok(res.registered.added === 3 && again.registered.added === 0 && readJson(rf).length === 4, 'S7 --register = 붙임, 같은 id 두 번 붙이지 않음');
    W(G8_JSON, JSON.stringify({ gate: true, screens: [{ id: 'WO_OK', ok: true, steps: [{ name: '원장', code: 0 }] }] }));
    W('Doc/verify/WO_OK/verify_ledger.csv', 'row_id,method,result\nB1,STATIC,PASS\n');
    res = run(tmp);
    ok(res.ok && res.status === 'clean' && !res.requests.length, 'S8 G8 통과, FAIL 0 = 보완 대상 0');
  } catch (err) { fail++; console.log(`FAIL 예외 ${err.stack}`); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail ? 1 : 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) process.exit(selftest());
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const root = args.find((x, i) => !x.startsWith('--') && args[i - 1] !== '--register');
  if (!root) { console.error('사용: node g9_fix.js <프로젝트 루트> [--register <batch_requests.json>] [--json] | --selftest'); process.exit(2); }
  try {
    const res = run(root, { register: opt('--register') });
    if (args.includes('--json')) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`G9 ${res.statusText}`);
      for (const s of res.screens || []) console.log(`  ${s.id} FAIL ${s.fail} · 미검증 ${s.unverified} · E2E 미검증 제외 ${s.e2eUnverifiedSkipped}${s.stepFail ? ' · G8 단계 실패' : ''}`);
      console.log(`출력 ${OUT_JSON}`);
    }
    process.exit(res.ok ? 0 : res.status === 'blocked' || res.requests.length ? 1 : 0);
  } catch (e) { console.error(`오류 ${e.message}`); process.exit(2); }
}

module.exports = { OUT_JSON, G8_JSON, run, selftest };
