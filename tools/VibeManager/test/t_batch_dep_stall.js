// 2026-12-03 사용자 지시 2건
//  (가) 'BATCH JOB 다음 작업이 진행되지 않음': 묶음 반영이 30분 넘게 걸리면 lastEndMs 가 그대로라 끝난 뒤 양보(batchYield)가 끊겼음 → lastEndOf 가 반영 중·최근 끝난 항목 시각을 봄
//  (나) '다시 고침이 진행되고 스킵되어 다음으로 넘어감': 앞 차례가 다시 세움(superseded)이면 다시 세운 안이 반영될 때까지 뒤 차례를 막음. 앞 차례가 사람 판단 대기면 뒤 차례는 이번 BATCH JOB 에서 끝(남김)으로 셈
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'depstall-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const P = () => ({ root, vibeDir });
const bt = require(path.join(dir, 'orch-batch')); bt.init({ paths: P });
const sc = require(path.join(dir, 'orch-selfcheck'));
const two = n => String(n).padStart(2, '0'); const loc = ms => { const d = new Date(ms); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
const now = Date.now();
const props = {
  A: { id: 'A', status: 'applied', history: [{ at: loc(now - 5 * 60000), what: '반영 완료' }] },
  B: { id: 'B', status: 'superseded', supersededBy: 'B2', history: [] }, B2: { id: 'B2', status: 'pending', repairOf: 'B', history: [] },
  C: { id: 'C', status: 'pending', history: [] },
  H: { id: 'H', status: 'apply-failed', repair: { decision: 'stop', at: loc(now) }, history: [{ at: loc(now - 60000), what: '반영 실패: 정지 파일' }] },
  D: { id: 'D', status: 'pending', history: [] }, E: { id: 'E', status: 'pending', history: [] },
  F: { id: 'F', status: 'superseded', supersededBy: 'F2', history: [] }, F2: { id: 'F2', status: 'applied', history: [] }, G: { id: 'G', status: 'pending', history: [] },
};
const get = id => props[id] || null;
const st = { id: 'BT', phase: 'run', order: ['A', 'B', 'C', 'H', 'D', 'E', 'F', 'G', 'B2'], deps: { C: ['B'], D: ['H'], E: ['D'], G: ['F'] }, lastEndMs: now - 64 * 60000 };
// (나)
chk('① 앞 차례 다시 세움, 다시 세운 안 대기 = 뒤 차례 막음', !bt.depDone('B', get) && sc._depWait(props.C, st, get) === 'B(다시 세운 B2)', sc._depWait(props.C, st, get));
chk('② 다시 세운 안 반영 = 뒤 차례 진행', bt.depDone('F', get) && sc._depWait(props.G, st, get) === '');
chk('③ 앞 차례 사람 판단 대기 = 뒤 차례 막음', !bt.depDone('H', get) && sc._depWait(props.D, st, get) === 'H');
fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify(st));
const x = { get, now, eligible: () => true };
chk('④ 사람 판단 대기 뒤 차례(직접, 줄 따라) = 이번 BATCH JOB 에서 끝으로 셈', /앞 차례 사람 판단 대기\(H\)/.test(bt._ended(props.D, x)) && /앞 차례 사람 판단 대기\(H\)/.test(bt._ended(props.E, x)), `${bt._ended(props.D, x)} / ${bt._ended(props.E, x)}`);
chk('⑤ 다시 세운 안 대기 뒤 차례 = 끝 아님(기다림)', bt._ended(props.C, x) === '');
// (가)
const imp = { get };
const t1 = sc._lastEndOf(st, imp, now); chk('⑥ lastEndMs 64분 전이어도 목록 안 마지막으로 끝난 항목(1분 전) 시각을 씀', t1 === Date.parse(loc(now - 60000).replace(' ', 'T')), `${Math.round((now - t1) / 60000)}분 전`);
props.C.status = 'applying'; props.C.applyStartMs = now - 2000; chk('⑦ 목록 안 반영 중 = 반영 시작 시각', sc._lastEndOf(st, imp, now) === now - 2000); props.C.status = 'pending'; delete props.C.applyStartMs;
const old = { order: ['Z'], lastEndMs: now - 90 * 60000 }; chk('⑧ 끝난 항목 기록 없음 = lastEndMs 그대로', sc._lastEndOf(old, { get: () => ({ id: 'Z', status: 'pending' }) }, now) === now - 90 * 60000);
// 개선안 20261217224654_SELF: 22:39 사례. 앞 차례 Q 를 다시 세운 마지막 안 Q2 가 목록 밖. 반영 루프, applyQueue, ended 가 같은 판정(startable, depNext)
{ props.Q = { id: 'Q', status: 'superseded', supersededBy: 'Q2', history: [] }; props.Q2 = { id: 'Q2', status: 'pending', history: [] }; props.R = { id: 'R', status: 'pending', history: [] };
  const st2 = { id: 'BT2', phase: 'run', order: ['Q', 'R'], deps: { R: ['Q'] } }; fs.writeFileSync(path.join(vibeDir, 'orch', 'batch.json'), JSON.stringify(st2));
  chk('⑨ depNext = 목록 밖 마지막 안 Q2', bt.depNext(st2, 'R', get) === 'Q2', bt.depNext(st2, 'R', get));
  const s = sc.startable(props.R, { bst: st2, get }); chk('⑩ startable wait nextBatch', !s.ok && s.wait === 'nextBatch' && /Q2/.test(s.why), JSON.stringify(s));
  chk('⑪ ended 도 같은 판정(앞 차례 다음 BATCH JOB)', /앞 차례 다음 BATCH JOB\(Q2\)/.test(bt._ended(props.R, x)), bt._ended(props.R, x));
  st2.order.push('Q2'); const s2 = sc.startable(props.R, { bst: st2, get }); chk('⑫ 마지막 안이 목록 안이면 wait dep(기다림), ended 끝 아님', !s2.ok && s2.wait === 'dep', JSON.stringify(s2));
  chk('⑬ 보류, 결과 대기, 앞 차례 없음', sc.startable({ id: 'X', status: 'pending', park: { by: 'u' } }, { bst: st2, get }).wait === 'park' && sc.startable({ id: 'X', status: 'pending', autoTried: true }, { bst: st2, get }).wait === 'tried' && sc.startable({ id: 'X', status: 'pending' }, { bst: st2, get }).ok);
  chk('⑭ 창 다시 로드 대기 = wait reload', sc.startable({ id: 'X', status: 'pending' }, { bst: st2, get, imp: { staleApplyCode: () => ['a.js'] } }).wait === 'reload'); }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
