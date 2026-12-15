// BATCH JOB 반영 실패 재시도(orch-batch.js retryFailed, 2026-12-02 사용자 지시 '실패 시 원인 확인해서 보완 후 재시도'). 임시 폴더, 가짜 에이전트
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const B = require(path.join(dir, 'orch-batch'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bretry-')); const vibeDir = path.join(root, '.vibe');
const HJ = path.join(root, 'tools', 'Harness', 'harness.json'); fs.mkdirSync(path.dirname(HJ), { recursive: true }); fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false } }));
B.init({ paths: () => ({ root, vibeDir }) });
const two = n => String(n).padStart(2, '0'); const iso = ms => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}+09:00`; };
let db = {}; let t = Date.now(); const said = [];
const mk = (id, o) => { db[id] = Object.assign({ id, status: 'pending', title: id, targets: ['tools/a.py'], ms: t }, o); };
const x = () => ({ list: () => Object.values(db).map(p => JSON.parse(JSON.stringify(p))), get: id => db[id] ? JSON.parse(JSON.stringify(db[id])) : null, save: p => { db[p.id] = p; }, eligible: () => true, now: t, say: s => said.push(s) });
const fail = (id, what, at) => { const p = db[id]; p.status = 'apply-failed'; (p.history = p.history || []).push({ at: iso(at), by: 'VMO', what }); };
const go = () => B.tick(Object.assign({ chainNext: false }, x()));
(async () => {
  // 실행 중 BATCH JOB 을 바로 만듦(플랜 deps 포함)
  mk('m', { title: 'manifest 정의', targets: ['Doc/p3/manifest.json'], newFiles: ['Doc/p3/manifest.json'] });
  mk('a', { title: 'manifest 쓰는 항목', targets: ['Doc/p3/manifest.json'] });
  mk('b', { title: '같은 파일 고치는 항목', targets: ['tools/b.py'] });
  mk('c', { title: '관계 없는 실패', targets: ['tools/c.py'] });
  mk('d', { title: '선후 관계 항목', targets: ['tools/d.py'] });
  mk('e', { title: '앞 항목', targets: ['tools/e.py'] });
  mk('f', { title: '진단이 멈춘 안', targets: ['Doc/p3/none.json'] });
  fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
  fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify({ id: 'BT1', topic: '보완', phase: 'run', at: '', ms: t, newMs: t, ids: Object.keys(db), order: Object.keys(db), deps: { d: ['e'] }, deferred: [], planTries: 1, runMs: t, lastEndMs: t, endedN: 0 }));
  const f0 = t - 60000;
  fail('a', '반영 실패(준비 확인): 대상 파일 없음: Doc/p3/manifest.json. Claude 호출 없음', f0);
  fail('b', '반영 실패: 시험 t_b 실패', f0);
  fail('c', '반영 실패: 시험 t_c 실패', f0);
  fail('d', '반영 실패: 게이트 S2', f0);
  fail('f', '반영 실패(준비 확인): 대상 파일 없음: Doc/p3/none.json', f0); db.f.needsUser = true;
  let r = await go();
  chk('원인 없음(파일 아직 없음, 앞 항목 반영 전) = 재시도 안 함', ['a', 'b', 'c', 'd'].every(k => db[k].status === 'apply-failed') && r.phase === 'run', Object.values(db).map(p => p.id + ':' + p.status));
  chk('실패 행은 끝난 것이 아님', r.ended === 0, r);
  // 앞 항목들이 끝남
  fs.mkdirSync(path.join(root, 'Doc', 'p3'), { recursive: true }); fs.writeFileSync(path.join(root, 'Doc', 'p3', 'manifest.json'), '{}');
  db.m.status = 'applied'; db.m.appliedMs = t - 1000;
  mk('b2', { title: 'b 와 같은 파일', targets: ['tools/b.py', 'tools/test/t_b.js'], status: 'applied', appliedMs: t - 500 }); const st = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'batch.json'), 'utf8')); st.order.push('b2'); fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify(st));
  db.e.status = 'applied'; db.e.appliedMs = t - 300;
  r = await go();
  chk('A 대상 파일이 생김 → 같은 안 다시 시도(pending, 시도 표시 지움)', db.a.status === 'pending' && db.a.autoTried === false && db.a.batchRetryN === 1 && /대상 파일이 지금 있음/.test(db.a.batchRetry[0].why), db.a);
  chk('B 실패 뒤 같은 파일을 반영한 항목 → 다시 시도', db.b.status === 'pending' && /b2 가 같은 파일/.test(db.b.batchRetry[0].why), db.b.batchRetry);
  chk('B 플랜 선후 관계 앞 항목 반영 → 다시 시도', db.d.status === 'pending' && /앞 항목 e/.test(db.d.batchRetry[0].why), db.d.batchRetry);
  chk('관계 없는 실패는 AI 진단(repairFailedNext) 몫으로 둠', db.c.status === 'apply-failed' && !db.c.batchRetryN);
  chk('사람 판단으로 넘어간 안은 건드리지 않음', db.f.status === 'apply-failed' && !db.f.batchRetryN);
  chk('안 기록에 재시도 사유', /BATCH JOB BT1 재시도 1\/2: /.test(db.a.history[db.a.history.length - 1].what));
  chk('알림 문구', said.some(s => /반영 실패 manifest 쓰는 항목 다시 시도\(1\/2\)/.test(s)), said);
  const md = fs.readFileSync(path.join(vibeDir, 'orch', 'batches', 'BT1.md'), 'utf8'); chk('BATCH JOB 기록 문서에 재시도 줄', /실패 재시도 3건/.test(md) && /- \S+ \S+ a 1회: 대상 파일이 지금 있음/.test(md), md.slice(-400));
  // 다시 실패 → 원인이 그대로면(같은 앞 항목) 실패 시각 뒤 반영이 아니므로 재시도 안 함
  t += 60000; fail('b', '반영 실패: 시험 t_b 다시 실패', t - 1000); r = await go();
  chk('같은 원인으로 다시 실패 = 재시도 안 함(실패 뒤 새 반영 없음)', db.b.status === 'apply-failed' && db.b.batchRetryN === 1);
  // 횟수 제한
  db.b2.appliedMs = t; t += 1000; r = await go(); chk('새 반영이 있으면 2번째 재시도', db.b.status === 'pending' && db.b.batchRetryN === 2);
  t += 60000; fail('b', '반영 실패: 시험 t_b 또 실패', t - 1000); db.b2.appliedMs = t; t += 1000; r = await go();
  chk('batchRetryMax(2) 넘으면 재시도 안 함', db.b.status === 'apply-failed' && db.b.batchRetryN === 2);
  // R372: 상한 뒤 실패 = 대기 사유, 사람 확인 표시, history 1줄, 알림(한 번만)
  chk('상한 뒤 실패 = needsUser + 대기 사유', db.b.needsUser === true && db.b.waitNote === 'BATCH JOB 재시도 2/2 뒤 3번째 실패, 사람 확인 필요', db.b);
  const hN = db.b.history.filter(h => /사람 확인 필요/.test(h.what)).length; const sN = said.filter(s => /재시도 2\/2 뒤 다시 실패/.test(s)).length;
  chk('상한 기록 history 1줄, 알림 1건', hN === 1 && sN === 1, { hN, sN });
  t += 1000; r = await go(); chk('다음 차례에 다시 남기지 않음', db.b.history.filter(h => /사람 확인 필요/.test(h.what)).length === 1 && said.filter(s => /재시도 2\/2 뒤 다시 실패/.test(s)).length === 1);
  // 화면 자료
  const v = B.view(Object.assign(x(), { now: t })); const row = k => v.st.rows.find(z => z.id === k);
  chk('화면 행 실패 정보(원인 문구, 진행, 재시도 수)', row('b').fail && /t_b 또 실패/.test(row('b').fail.what) && row('b').fail.retries === 2 && row('b').fail.act === '원인 확인 중', row('b').fail);
  chk('화면 진행 줄 재시도 합계', v.prog.retried === 4, v.prog.retried);
  chk('실패 없는 행 = fail 없음', row('m').fail === null);
  { const h0 = db.m.history; db.m.history = (h0 || []).concat([{ at: iso(t), by: 'VMO', what: '반영 실패한 z 의 추가 항목 1건 포함됨: y' }]); chk('안내 글만 있는 행 = fail 없음(개선안 20261205142214_INC)', row('m').fail === null, JSON.stringify(row('m').fail)); db.m.history = h0; }
  db.c.repair = { decision: 'stop', at: iso(t), cause: 'x.py:1' }; chk('진단 stop = 사람 판단 필요', B.view(Object.assign(x(), { now: t })).st.rows.find(z => z.id === 'c').fail.act === '사람 판단 필요');
  // 상한 기본값 = orch.rerunMax(batchRetryMax 없을 때) · 합계 = batchRetryN + retryN(진단 재시도)
  fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, rerunMax: 1 } }));
  mk('g', { title: '진단 재시도 1회 안', targets: ['tools/g.py'], retryN: 1 }); mk('h', { title: 'g 와 같은 파일', targets: ['tools/g.py'] });
  { const s2 = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'batch.json'), 'utf8')); s2.order.push('g', 'h'); fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify(s2)); }
  t += 60000; fail('g', '반영 실패: 시험 t_g 실패', t - 1000); db.h.status = 'applied'; db.h.appliedMs = t; t += 1000; await go();
  chk('rerunMax 1 + 진단 재시도 1회 = 재시도 안 하고 사람 확인', db.g.status === 'apply-failed' && !db.g.batchRetryN && db.g.needsUser === true && /재시도 1\/1 뒤 2번째 실패/.test(db.g.waitNote), db.g);
  // 개선안 20261212220032_SELF: orch-selfcheck.js batchRetryLimit 가 쓰는 두 이름을 내보냄
  chk('retryMax = orch.rerunMax 설정값(1)', typeof B.retryMax === 'function' && B.retryMax() === 1, typeof B.retryMax);
  chk('retriesOf = batchRetryN + retryN', typeof B.retriesOf === 'function' && B.retriesOf({ batchRetryN: 1, retryN: 2 }) === 3 && B.retriesOf({}) === 0, typeof B.retriesOf);
  // 끄기
  fs.writeFileSync(HJ, JSON.stringify({ orch: { busyCheck: false, batchRetryMax: 0 } })); t += 60000; fail('d', '반영 실패: 게이트 S2 다시', t - 1000); db.e.appliedMs = t; t += 1000; await go();
  chk('batchRetryMax 0 = 끔', db.d.status === 'apply-failed' && db.d.batchRetryN === 1);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
