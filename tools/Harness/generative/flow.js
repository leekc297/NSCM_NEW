// 생성 흐름 실행기(개선안 20261208230528_SELF, 2026-12-09)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 615줄 결정 D18 승인 지점 4곳(범위, 도메인 모델, DB, 화면 설계)
//          + 613줄 결정 D26 TO-BE 구성 확정 추가 = 5곳. 283줄 3.9.6 표 단계별 게이트
//   순서 = G1 → G2 → 확정 1 범위 → G3 → 확정 2 도메인 모델 → G3B → 확정 3 TO-BE 구성 → G4 → G4A → 확정 4 DB 설계
//          → G5 → G6 → 확정 5 화면 설계(G5 API 계약과 같이) → G7 → G8 → G9
//   단계 실행 = 같은 폴더 g*.js CLI(node <모듈> <루트>). 게이트 = 종료 코드 0. G3B 는 tobe_proposal.json status 도 봄
//   확정 4 직후 = g4_db.js <루트> --compile 1회, state.json dbCompile 기록. 종료 코드 1 = G5 앞에서 멈춤, 3 = 미측정 표시 뒤 계속(개선안 20261213182737_SELF)
//   승인 = 확정 지점 앞 단계가 끝나면 다음 단계를 막고 승인 대기(종료 코드 3)
//          사람 확정 = --approve <지점 번호> [--by <이름>] [--plan <안 id>](지점 3 은 g3b_tobe.js --commit 으로 확정)
//          시험용 자동 확정 = --test-confirm 또는 project.json generative.testMode true. approvals.jsonl 에 auto true 로 기록
//   출력 = <루트>/vibe/gen/state.json(단계, 상태, 게이트 결과, 승인) · <루트>/vibe/gen/approvals.jsonl(지점, 확정한 사람, 시각, 자동 확정 표시)
//   재개 = 다시 실행하면 게이트 통과로 끝난 단계는 건너뛰고 중단 지점부터 진행. --from <단계> = 그 단계부터 다시(그 뒤 승인 취소)
//   종료 코드 0 = 끝(--until 단계까지) · 1 = 게이트 실패, 막힘 · 2 = 오류 · 3 = 승인 대기
//   사용: node flow.js <프로젝트 루트> [--test-confirm] [--until <단계>] [--from <단계>] [--approve <번호> [--by <이름>] [--plan <안 id>]] [--status] [--json]
//         node flow.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const STATE_REL = 'vibe/gen/state.json';
const APPROVALS_REL = 'vibe/gen/approvals.jsonl';

const STEPS = [
  { id: 'G1', name: '요구 인터뷰', file: 'g1_interview.js', gate: '빈 입력 0' },
  { id: 'G2', name: '범위 원장', file: 'g2_scope.js', gate: '도메인 팩 필수 화면 누락 0' },
  { id: 'G3', name: '도메인 모델', file: 'g3_model.js', gate: '고아 엔터티 0, 순환 관계 표시' },
  { id: 'G3B', name: 'TO-BE 구성 제안', file: 'g3b_tobe.js', gate: 'G3 통과, 권장안 1개 이상', test: ['--test'] },
  { id: 'G4', name: 'DB 설계', file: 'g4_db.js', gate: 'DB 팩 컴파일, 명명 검사, NOT NULL·FK 검사' },
  { id: 'G4A', name: 'DB 설계(권한·결재)', file: 'g4_auth.js', gate: 'G4 통과, 권한·결재 표 검사' },
  { id: 'G5', name: 'API 계약', file: 'g5_api.js', gate: '계약과 DB 칸 대조' },
  { id: 'G6', name: '화면 설계', file: 'g6_spec.js', gate: '요구 원장 형식 검사' },
  { id: 'G7', name: '생성', file: 'g7_build.js', gate: '하네스 게이트(gen, check)', test: ['--test'] },
  { id: 'G8', name: '시험', file: 'g8_test.js', gate: '미검증 0' },
  { id: 'G9', name: '보완', file: 'g9_fix.js', gate: '보완 대상 0' },
];

// 승인 지점 5곳(D18 4곳 + D26 TO-BE 구성). after = 이 단계 게이트 통과 뒤 확정해야 다음 단계 진입
const APPROVALS = [
  { no: 1, name: '범위 확정', after: 'G2', decision: 'D18' },
  { no: 2, name: '도메인 모델 확정', after: 'G3', decision: 'D18' },
  { no: 3, name: 'TO-BE 구성 확정', after: 'G3B', decision: 'D26' },
  { no: 4, name: 'DB 설계 확정', after: 'G4A', decision: 'D18' },
  { no: 5, name: '화면 설계 확정', after: 'G6', decision: 'D18' },
];

const idx = id => STEPS.findIndex(s => s.id === String(id || '').toUpperCase());
const now = () => new Date().toISOString();

function readJson(abs) {
  try { return JSON.parse(fs.readFileSync(abs, 'utf8').replace(/^﻿/, '')); } catch (e) { return null; }
}

function readProject(root) {
  const pj = path.join(root, 'vibe', 'project.json');
  if (!fs.existsSync(pj)) throw new Error(`project.json 없음: ${pj}`);
  const project = readJson(pj);
  if (!project) throw new Error(`project.json 읽기 실패: ${pj}`);
  if (project.kind && project.kind !== 'generative') throw new Error(`프로젝트 종류 ${project.kind}: generative 아님`);
  const g = (project.generative && typeof project.generative === 'object') ? project.generative : project;
  return { project, g };
}

function loadState(root) {
  const s = readJson(path.join(root, STATE_REL));
  return s && s.steps ? s : { flow: 'generative', steps: {}, approvals: {} };
}

function saveState(root, st) {
  const abs = path.join(root, STATE_REL);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  st.updatedAt = now();
  fs.writeFileSync(abs, JSON.stringify(st, null, 2) + '\n', 'utf8');
}

function appendApproval(root, rec) {
  const abs = path.join(root, APPROVALS_REL);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.appendFileSync(abs, JSON.stringify(rec) + '\n', 'utf8');
}

function readApprovals(root) {
  const abs = path.join(root, APPROVALS_REL);
  if (!fs.existsSync(abs)) return [];
  return fs.readFileSync(abs, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
}

// 기본 단계 실행 = node <모듈> <루트> [인자]
function spawnStep(step, root, args) {
  const t0 = Date.now();
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, step.file), root].concat(args || []), { encoding: 'utf8', windowsHide: true, timeout: 600000 });
  return { code: r.status === null ? 2 : r.status, stdout: r.stdout || '', stderr: (r.stderr || '') + (r.error ? String(r.error.message) : ''), ms: Date.now() - t0 };
}

const tail = s => String(s || '').split(/\r?\n/).filter(Boolean).slice(-5).join('\n');

// 단계 게이트 판정. G3B 는 종료 코드 0 이어도 status blocked 면 실패
function judge(step, root, res) {
  const out = { gate: res.code === 0, why: res.code === 0 ? '' : `종료 코드 ${res.code}` };
  if (step.id === 'G3B') {
    const p = readJson(path.join(root, 'vibe', 'gen', 'tobe_proposal.json'));
    out.tobe = p ? { status: p.status, recommended: p.recommended || '', autoConfirmed: !!p.autoConfirmed } : null;
    if (!p || p.status === 'blocked') { out.gate = false; out.why = p ? `TO-BE 제안 막힘: ${p.statusText || ''}` : 'tobe_proposal.json 없음'; }
  }
  return out;
}

function approvalAfter(stepId) { return APPROVALS.find(a => a.after === stepId) || null; }

// 지점 4 DB 설계 확정 직후 g4_db.js <루트> --compile 1회(개선안 20261213182737_SELF)
//   결과 = state.json dbCompile. 종료 코드 0 = 통과, 3 = 미측정(표시하고 계속), 1 = 컴파일 오류(G5 앞에서 멈춤), 그 밖 = 오류(멈춤)
//   같은 확정(시각)에서 통과, 미측정으로 끝났으면 다시 실행하지 않음. 오류로 멈췄으면 다음 실행 때 다시 컴파일
const COMPILE = { point: 4, after: 'G4A', step: 'G4', args: ['--compile'] };
function dbCompile(root, st, runStep) {
  const ap = st.approvals[String(COMPILE.point)];
  if (!ap) return null;
  const prev = st.dbCompile;
  if (prev && prev.approvalAt === ap.at && (prev.status === 'done' || prev.status === 'unmeasured')) return prev;
  saveState(root, st); // g4_db.js --compile 은 state.json approvals 로 확정 여부를 봄
  const t = now();
  const res = runStep(STEPS[idx(COMPILE.step)], root, COMPILE.args);
  const status = res.code === 0 ? 'done' : res.code === 3 ? 'unmeasured' : 'failed';
  const why = res.code === 0 ? '' : res.code === 3 ? '컴파일 미측정(종료 코드 3)' : res.code === 1 ? '컴파일 오류(종료 코드 1)' : `컴파일 실행 오류(종료 코드 ${res.code})`;
  st.dbCompile = { point: COMPILE.point, cmd: `g4_db.js <루트> ${COMPILE.args.join(' ')}`, status, code: res.code, ms: res.ms, at: t, approvalAt: ap.at, why, tail: tail(res.stdout + '\n' + res.stderr) };
  return st.dbCompile;
}

// 지점 확정 기록. 지점 3 사람 확정은 g3b_tobe.js --commit 실행
function confirm(root, st, ap, o) {
  const rec = { point: ap.no, name: ap.name, after: ap.after, decision: ap.decision, by: o.by, at: o.at || now(), auto: !!o.auto };
  if (o.plan) rec.plan = o.plan;
  if (ap.no === 3 && !o.auto && !o.alreadyConfirmed) {
    const step = STEPS[idx('G3B')];
    const p = readJson(path.join(root, 'vibe', 'gen', 'tobe_proposal.json'));
    const plan = o.plan || (p && p.recommended) || '';
    if (!plan) throw new Error('지점 3 확정할 안 없음(tobe_proposal.json 권장안 없음, --plan 필요)');
    // 확정한 사람을 g3b_tobe.js --by 로 넘겨 tobe_stack.json by 에도 남김(approvals.jsonl 에도 남김)
    const r = (o.runStep || spawnStep)(step, root, ['--commit', plan].concat(o.by ? ['--by', o.by] : []));
    if (r.code !== 0) throw new Error(`g3b_tobe.js --commit ${plan} 실패(종료 코드 ${r.code}) ${tail(r.stdout + '\n' + r.stderr)}`);
    rec.plan = plan;
  }
  st.approvals[String(ap.no)] = rec;
  appendApproval(root, rec);
  return rec;
}

// --from: 그 단계부터 다시. 그 단계 이후 결과와 승인 취소
function resetFrom(root, st, fromId, at) {
  const i = idx(fromId);
  if (i < 0) throw new Error(`단계 없음: ${fromId}`);
  for (const s of STEPS.slice(i)) delete st.steps[s.id];
  if (i <= idx(COMPILE.after)) delete st.dbCompile;
  for (const a of APPROVALS) {
    if (idx(a.after) >= i && st.approvals[String(a.no)]) {
      delete st.approvals[String(a.no)];
      appendApproval(root, { point: a.no, name: a.name, action: 'reset', from: STEPS[i].id, at });
    }
  }
}

function run(root, opts) {
  const o = opts || {};
  const r = path.resolve(root);
  const { g } = readProject(r);
  const at = o.at || now();
  const test = o.testConfirm === true || g.testMode === true;
  const runStep = o.runStep || spawnStep;
  const st = loadState(r);
  st.mode = test ? 'test' : 'approval';
  st.root = r;
  const untilI = o.until ? idx(o.until) : STEPS.length - 1;
  if (untilI < 0) throw new Error(`단계 없음: ${o.until}`);
  if (o.from) resetFrom(r, st, o.from, at);

  // 사람 확정(--approve). 지점 앞 단계 게이트 통과가 조건
  for (const no of (o.approve || [])) {
    const ap = APPROVALS.find(a => a.no === Number(no));
    if (!ap) throw new Error(`승인 지점 없음: ${no} (1~5)`);
    const prev = st.steps[ap.after];
    if (!prev || prev.status !== 'done') throw new Error(`지점 ${ap.no} ${ap.name} 앞 단계 ${ap.after} 게이트 미통과`);
    if (st.approvals[String(ap.no)]) continue;
    confirm(r, st, ap, { by: o.by || '사람 확정', at, plan: o.plan, runStep });
  }

  st.status = 'running'; st.waiting = null; st.blocked = null;
  for (let i = 0; i < STEPS.length && i <= untilI; i++) {
    const step = STEPS[i];
    const cur = st.steps[step.id];
    if (!(cur && cur.status === 'done')) {
      st.current = step.id;
      const t = new Date().toISOString();
      const res = runStep(step, r, test ? (step.test || []) : []);
      const j = judge(step, r, res);
      st.steps[step.id] = { step: step.id, name: step.name, gateRule: step.gate, status: j.gate ? 'done' : 'failed', gate: j.gate, code: res.code, ms: res.ms, at: t, why: j.why, tail: tail(res.stdout + '\n' + res.stderr) };
      if (j.tobe) st.steps[step.id].tobe = j.tobe;
      if (!j.gate) {
        st.status = 'blocked'; st.blocked = { step: step.id, why: j.why };
        saveState(r, st);
        return Object.assign({ code: 1, resultFile: STATE_REL }, st);
      }
    }
    const ap = approvalAfter(step.id);
    if (ap && !st.approvals[String(ap.no)]) {
      const tobe = step.id === 'G3B' ? (st.steps.G3B.tobe || {}) : {};
      if (test) {
        confirm(r, st, ap, { by: '시험 모드 자동 확정', at: new Date().toISOString(), auto: true, plan: tobe.recommended, runStep });
      } else if (ap.no === 3 && tobe.status === 'confirmed' && !tobe.autoConfirmed) {
        // g3b_tobe.js --commit 으로 이미 사람이 확정한 경우
        const p = readJson(path.join(r, 'vibe', 'gen', 'tobe_proposal.json')) || {};
        const c = p.confirmed || {};
        confirm(r, st, ap, { by: c.by || '사람 확정', at: c.at || at, plan: c.plan, alreadyConfirmed: true, runStep });
      } else {
        st.status = 'waiting'; st.current = step.id;
        st.waiting = { point: ap.no, name: ap.name, after: ap.after, next: STEPS[i + 1] ? STEPS[i + 1].id : '', how: `node flow.js <루트> --approve ${ap.no} --by <이름>${ap.no === 3 ? ' [--plan <안 id>]' : ''}` };
        saveState(r, st);
        return Object.assign({ code: 3, resultFile: STATE_REL }, st);
      }
    }
    if (step.id === COMPILE.after) {
      const c = dbCompile(r, st, runStep);
      if (c && c.status === 'failed') {
        st.status = 'blocked'; st.current = step.id; st.blocked = { step: 'G4_COMPILE', why: c.why };
        saveState(r, st);
        return Object.assign({ code: 1, resultFile: STATE_REL }, st);
      }
    }
  }
  st.status = untilI === STEPS.length - 1 ? 'done' : 'paused';
  st.current = STEPS[untilI].id;
  saveState(r, st);
  return Object.assign({ code: 0, resultFile: STATE_REL }, st);
}

function status(root) {
  const r = path.resolve(root);
  return Object.assign({ resultFile: STATE_REL, approvalLog: readApprovals(r) }, loadState(r));
}

function selftest() {
  const os = require('os');
  let pass = 0, fail = 0;
  const ok = (c, n) => { if (c) { pass++; console.log(`PASS ${n}`); } else { fail++; console.log(`FAIL ${n}`); } };
  const dirs = [];
  const mk = gen => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gen_flow_st_')); dirs.push(d);
    fs.mkdirSync(path.join(d, 'vibe'));
    fs.writeFileSync(path.join(d, 'vibe', 'project.json'), JSON.stringify({ id: 'FLOWST', kind: 'generative', generative: gen || {} }));
    return d;
  };
  // 가짜 단계: 실행 기록만, G3B 는 tobe_proposal.json 작성
  const mkRunner = (ran, failAt) => (step, root, args) => {
    ran.push(step.id + (args.length ? ' ' + args.join(' ') : ''));
    if (step.id === 'G3B') {
      const f = path.join(root, 'vibe', 'gen', 'tobe_proposal.json');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const commit = args.includes('--commit');
      const test = args.includes('--test');
      fs.writeFileSync(f, JSON.stringify({ status: commit || test ? 'confirmed' : 'pending', recommended: 'P1', autoConfirmed: test, confirmed: commit ? { plan: args[args.indexOf('--commit') + 1], by: '사람 확정' } : undefined }));
    }
    return { code: step.id === failAt ? 1 : 0, stdout: 'ok', stderr: '', ms: 1 };
  };
  try {
    const d1 = mk(); const ran1 = [];
    const r1 = run(d1, { runStep: mkRunner(ran1) });
    ok(r1.code === 3 && r1.waiting.point === 1 && ran1.join() === 'G1,G2', 'S1 승인 없음 = G2 뒤 지점 1 대기, G3 진입 0');
    const r2 = run(d1, { runStep: mkRunner(ran1), approve: [1], by: '홍길동' });
    ok(r2.code === 3 && r2.waiting.point === 2 && ran1.join() === 'G1,G2,G3', 'S2 지점 1 확정 = 끝난 단계 건너뛰고 G3 부터 재개, 지점 2 대기');
    const r3 = run(d1, { runStep: mkRunner(ran1), approve: [2] });
    ok(r3.code === 3 && r3.waiting.point === 3 && !ran1.some(x => x.startsWith('G4')), 'S3 지점 3 대기 = G4 진입 0');
    run(d1, { runStep: mkRunner(ran1), approve: [3], plan: 'P2', by: '김확정', until: 'G4A' });
    ok(ran1.includes('G3B --commit P2 --by 김확정') && ran1.includes('G4'), 'S4 지점 3 사람 확정 = g3b --commit P2 --by 김확정 실행 뒤 G4 진입');
    const log1 = readApprovals(d1);
    ok(log1.length === 3 && log1.every(x => x.auto === false) && log1[0].by === '홍길동' && log1[2].by === '김확정' && log1[2].plan === 'P2', 'S5 approvals.jsonl 사람 확정 3건, auto false, 지점 3 확정자 김확정 안 P2');
    let thrown = false; try { run(d1, { runStep: mkRunner(ran1), approve: [5] }); } catch (e) { thrown = /앞 단계 G6/.test(e.message); }
    ok(thrown, 'S6 앞 단계 미통과 지점 확정 = 오류');

    const d2 = mk(); const ran2 = [];
    const t2 = run(d2, { runStep: mkRunner(ran2), testConfirm: true, until: 'G6' });
    const log2 = readApprovals(d2);
    ok(t2.code === 0 && log2.length === 5 && log2.every(x => x.auto === true && x.by === '시험 모드 자동 확정') && log2.map(x => x.point).join() === '1,2,3,4,5', 'S7 --test-confirm = 자동 확정 5곳 기록');
    ok(ran2.includes('G3B --test') && !ran2.some(x => x.startsWith('G7')), 'S8 시험 모드 G3B --test, --until G6 = G7 진입 0');

    const d3 = mk(); const ran3 = [];
    const f3 = run(d3, { runStep: mkRunner(ran3, 'G2'), testConfirm: true });
    ok(f3.code === 1 && f3.blocked.step === 'G2' && ran3.join() === 'G1,G2' && readApprovals(d3).length === 0, 'S9 G2 게이트 실패 = 막힘, 승인 기록 0');
    const ran3b = [];
    const f3b = run(d3, { runStep: mkRunner(ran3b), testConfirm: true, until: 'G3' });
    ok(f3b.code === 0 && ran3b.join() === 'G2,G3', 'S10 재개 = 실패 단계 G2 부터');
    run(d3, { runStep: mkRunner(ran3b), testConfirm: true, from: 'G2', until: 'G2' });
    ok(readApprovals(d3).filter(x => x.action === 'reset').map(x => x.point).join() === '1,2', 'S11 --from G2 = 지점 1, 2 승인 취소 기록');
    ok(ran2.filter(x => x === 'G4 --compile').length === 1 && ran2.indexOf('G4 --compile') === ran2.indexOf('G4A') + 1 && loadState(d2).dbCompile.status === 'done', 'S12 지점 4 확정 직후 g4_db.js --compile 1회, dbCompile 기록');
    const d4 = mk(); const ran4 = [];
    const c4 = run(d4, { runStep: (s, rt, a) => { const x = mkRunner(ran4)(s, rt, a); return a.includes('--compile') ? Object.assign(x, { code: 1 }) : x; }, testConfirm: true, until: 'G6' });
    ok(c4.code === 1 && c4.blocked.step === 'G4_COMPILE' && !ran4.includes('G5'), 'S13 컴파일 종료 코드 1 = G5 실행 0, 막힘');
  } finally {
    for (const d of dirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* 임시 폴더 */ } }
  }
  console.log(fail ? `SOME FAIL  PASS ${pass}  FAIL ${fail}` : `ALL PASS ${pass}`);
  return fail === 0;
}

function parseArgs(argv) {
  const o = { approve: [] };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--test-confirm') o.testConfirm = true;
    else if (a === '--json') o.json = true;
    else if (a === '--status') o.status = true;
    else if (a === '--selftest') o.selftest = true;
    else if (a === '--approve') o.approve.push(Number(argv[++i]));
    else if (a === '--by') o.by = argv[++i];
    else if (a === '--plan') o.plan = argv[++i];
    else if (a === '--until') o.until = argv[++i];
    else if (a === '--from') o.from = argv[++i];
    else rest.push(a);
  }
  o.root = rest[0];
  return o;
}

if (require.main === module) {
  const o = parseArgs(process.argv.slice(2));
  if (o.selftest) process.exit(selftest() ? 0 : 1);
  if (!o.root) { console.error('사용: node flow.js <프로젝트 루트> [--test-confirm] [--until <단계>] [--from <단계>] [--approve <번호> --by <이름>] [--status] [--json]'); process.exit(2); }
  try {
    const res = o.status ? status(o.root) : run(o.root, o);
    if (o.json) console.log(JSON.stringify(res, null, 2));
    else {
      for (const s of STEPS) { const x = res.steps[s.id]; if (x) console.log(`${s.id} ${s.name}: ${x.status} 종료 코드 ${x.code} ${x.ms}ms${x.why ? ' ' + x.why : ''}`); }
      for (const a of APPROVALS) { const x = res.approvals[String(a.no)]; if (x) console.log(`확정 ${a.no} ${a.name}: ${x.by}${x.auto ? '(시험용 자동 확정)' : ''} ${x.at}`); }
      if (res.waiting) console.log(`승인 대기: 확정 ${res.waiting.point} ${res.waiting.name}. 다음 단계 ${res.waiting.next} 막음. ${res.waiting.how}`);
      if (res.blocked) console.log(`막힘: ${res.blocked.step} ${res.blocked.why}`);
      console.log(`상태 ${res.status} · ${STATE_REL}`);
    }
    process.exit(o.status ? 0 : res.code);
  } catch (e) {
    console.error(`오류: ${e.message}`);
    process.exit(2);
  }
}

module.exports = { STEPS, APPROVALS, STATE_REL, APPROVALS_REL, run, status, readApprovals, selftest };
