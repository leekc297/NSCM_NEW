// 자가진단 S8 창 다시 로드 대기 경고와 재알림(개선안 20261128203645_SELF, S-Z 23차): 효력 전 반영이 selfReloadRemindHours(12)시간 넘게 남으면 W 항목 1건, 다시 로드 알림은 12시간에 1회(체인 실행 중이면 미룸)
//   임시 폴더의 가짜 개선안, activations.jsonl 만 쓴다. 사용: node test/t_s8_reload_wait.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 's8rw-')); const vibeDir = path.join(root, '.vibe'); const od = path.join(vibeDir, 'orch');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
W('tools/Harness/harness.json', JSON.stringify({ orch: {} }));
const H = 3600000; const now = Date.now();
W('.vibe/orch/activations.jsonl', JSON.stringify({ ms: now - 30 * H, pid: 1 }) + '\n');
const prop = (id, agoH, targets) => { const ms = now - agoH * H; W(`.vibe/orch/proposals/${id}.json`, JSON.stringify({ id, status: 'applied', needsReload: true, appliedMs: ms, title: id, targets, history: [{ at: new Date(ms).toISOString(), by: 'VMO', what: '반영 완료' }] })); };
let busy = false; const notes = []; const subs = [];
// 개선안 20261130071226_SELF(사용자 지시 R27): 보이는 일자 = Windows 짧은 날짜 형식. 시험은 dd/MM/yyyy 로 바꿔 형식을 따르는지 봄
{ const cp = require('child_process'); const x0 = cp.execFileSync; cp.execFileSync = function (f, a, o) { return f === 'reg' && (a || []).includes('sShortDate') ? '    sShortDate    REG_SZ    dd/MM/yyyy\r\n' : x0.call(this, f, a, o); }; }
const sc = require(path.join(dir, 'orch-selfcheck'));
sc.init({ paths: () => ({ root, vibeDir }), vmDir: dir, timer: false, incidents: false, busy: () => busy, notifyReload: (t, files) => notes.push({ t, files }), subscribeChainEnd: fn => { subs.push(fn); return () => { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; } });
const remind = path.join(od, 'selfcheck', 'reload_remind.json');
const s8 = async () => (await sc.run(['S8'], '시험')).checks.S8;
chk('기본 selfReloadRemindHours 12', sc.DEF.selfReloadRemindHours === 12);
(async () => {
  prop('20261128080000_SELF', 11, ['tools/VibeManager/orch-watch.js', 'tools/VibeManager/test/t_x.js (신규)']);
  let r = await s8(); chk('11시간 전 반영 1건 = 대기 1, 항목 없음, 알림 0', r.info.waitingReload === 1 && !r.items.some(i => i.key === 'S8|reloadWait') && notes.length === 0 && !!r.info.waitingOldestAt, JSON.stringify(r.info));
  prop('20261127070000_SELF', 13, ['tools/VibeManager/orch-agent.js']);
  r = await s8(); const it = r.items.find(i => i.key === 'S8|reloadWait');
  chk('13시간 전 반영 = W 항목 1건(대기 2건, 개선안 ID)', it && it.level === 'warn' && /창 다시 로드 대기 2건/.test(it.what) && /20261127070000_SELF, 20261128080000_SELF/.test(it.detail) && r.items.filter(i => i.key === 'S8|reloadWait').length === 1, it && `${it.what} / ${it.detail}`);
  chk('R27: 가장 오래된 반영 = Windows 형식, 저장 값 waitingOldestAt 은 ISO', /가장 오래된 반영 \d\d\/\d\d\/\d{4} \d\d:\d\d$/.test(it.what) && /^\d{4}-\d\d-\d\dT/.test(r.info.waitingOldestAt), `${it.what} / ${r.info.waitingOldestAt}`);
  chk('다시 로드 알림 1회(VM .js 파일 이름)', notes.length === 1 && JSON.stringify(notes[0].files) === JSON.stringify(['orch-agent.js', 'orch-watch.js']) && fs.existsSync(remind), JSON.stringify(notes));
  r = await s8(); chk('12시간 안 다시 점검 = 항목은 남고 알림 추가 0', r.items.some(i => i.key === 'S8|reloadWait') && notes.length === 1);
  fs.writeFileSync(remind, JSON.stringify({ ms: now - 13 * H })); r = await s8(); chk('마지막 알림 13시간 전 = 다시 알림 1회', notes.length === 2 && r.info.reloadRemind && r.info.reloadRemind.at);
  fs.writeFileSync(remind, JSON.stringify({ ms: now - 13 * H })); busy = true; r = await s8();
  chk('체인 실행 중 = 알림 미룸', notes.length === 2 && subs.length === 1);
  busy = false; subs[0](); chk('체인 끝 = 미룬 알림 1회', notes.length === 3 && subs.length === 0);
  W('tools/Harness/harness.json', JSON.stringify({ orch: { selfReloadRemindHours: 0 } })); fs.writeFileSync(remind, JSON.stringify({ ms: 0 })); r = await s8();
  chk('selfReloadRemindHours 0 = 항목, 알림 없음', !r.items.some(i => i.key === 'S8|reloadWait') && notes.length === 3);
  W('tools/Harness/harness.json', JSON.stringify({ orch: {} }));
  // 개선안 20261213140145_SELF: 새 창 로드는 날짜 파일에만 있음
  fs.writeFileSync(path.join(od, `activations_${require(path.join(dir, 'runs-log')).ymd(now)}.jsonl`), JSON.stringify({ ms: now - 1000, pid: 2 }) + '\n'); r = await s8();
  chk('반영 뒤 창 로드 있음 = 대기 0, 항목 없음, 알림 추가 0', r.info.waitingReload === 0 && !r.items.some(i => i.key === 'S8|reloadWait') && notes.length === 3, JSON.stringify(r.info));
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
