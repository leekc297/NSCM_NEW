// orch-selfcheck.js S6 첫머리 CheckList 실행 간격 주의(개선안 20261212192226_VISION)
//   성공 뒤 반영 19건과 20건, 2일과 4일, 성공 기록 없음, 취소만 있는 작업, 성공 뒤 주의가 사라짐을 본다. 임시 폴더로 s6 실행 1회
//   사용: node test/t_self_realrun.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sc = require(path.join(dir, 'orch-selfcheck'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const NOW = Date.parse('2026-12-12T19:00:00+09:00'); const DAY = 86400000;
const iso = ms => new Date(ms).toISOString();
const job = (id, endMs, status, scr) => ({ id, status, endedAt: iso(endMs), screens: scr.map(s => ({ status: s })) });
const props = (n, afterMs, tgt) => Array.from({ length: n }, (_, i) => ({ status: 'applied', appliedMs: afterMs + 1000 * (i + 1), targets: [tgt || 'tools/Harness/verify/x.py'] }));
// 1 성공 뒤 4일, 반영 19건 → 안 나옴 · 20건 → 나옴
const okAt = NOW - 4 * DAY; const jobs = [job('J1', okAt, 'done', ['done', 'fail'])];
chk('반영 19건 4일 = 안 나옴', !sc.realRunState(jobs, props(19, okAt), NOW).show);
const s20 = sc.realRunState(jobs, props(20, okAt), NOW);
chk('반영 20건 4일 = 나옴', s20.show && s20.applied === 20 && s20.lastJob === 'J1', JSON.stringify(s20));
// 2 성공 뒤 2일 → 반영 30건이어도 안 나옴
const ok2 = NOW - 2 * DAY; chk('2일 = 안 나옴', !sc.realRunState([job('J2', ok2, 'done', ['done'])], props(30, ok2), NOW).show);
// 3 대상 밖 반영(tools/VibeManager)은 세지 않음, 성공 전 반영도 세지 않음
const mix = props(20, okAt, 'tools/VibeManager/a.js').concat(props(5, okAt - DAY), props(19, okAt), props(1, okAt, 'tools\\E2E\\b.js'));
chk('대상, 시각 거름 = 20건', sc.realRunState(jobs, mix, NOW).applied === 20);
// 4 성공 기록 없음 → 반영 20건이면 나옴, 문구에 '성공 기록 없음'
const none = sc.realRunState([job('J3', NOW - DAY, 'done', ['fail'])], props(20, 0), NOW); const it0 = sc.realRunItem(none);
chk('성공 기록 없음 = 나옴', none.show && none.lastOk === 0 && it0 && /성공 기록 없음/.test(it0.detail || ''), it0 && it0.detail);
// 5 취소만 있는 작업(done 화면 없음)은 성공이 아님, 뒤 실패와 중단으로 셈
const jc = jobs.concat([job('J4', NOW - DAY, 'cancel', ['skip', 'wait']), job('J5', NOW - DAY / 2, 'interrupted', [])]);
const sc5 = sc.realRunState(jc, props(20, okAt), NOW); const it5 = sc.realRunItem(sc5);
chk('취소만 있는 작업 = 성공 아님', sc5.lastJob === 'J1' && sc5.show && sc5.after.cancel === 1 && sc5.after.interrupted === 1, JSON.stringify(sc5.after));
chk('문구 = 마지막 성공, 반영 건수, 실패와 중단, 다음 행동', it5 && it5.level === 'warn' && it5.key === 'S6|realrun' && /반영 20건/.test(it5.detail) && /취소 1건/.test(it5.detail) && /VMW 에서 화면 1개 CheckList 실행/.test(it5.detail), it5 && it5.detail);
// 6 성공 뒤 주의가 사라짐(새 성공 작업 1시간 전)
const jn = jc.concat([job('J6', NOW - 3600000, 'done', ['done'])]);
chk('성공 뒤 사라짐', !sc.realRunState(jn, props(20, okAt), NOW).show && sc.realRunItem(sc.realRunState(jn, props(20, okAt), NOW)) === null);
// 7 s6 실행: 임시 폴더 jobs, proposals 로 S6 첫 항목
const root = fs.mkdtempSync(path.join(os.tmpdir(), 's6rr-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { agentEnabled: false } }));
const realOk = Date.now() - 5 * DAY; fs.mkdirSync(path.join(vibeDir, 'jobs', 'J20261201_200901'), { recursive: true });
fs.writeFileSync(path.join(vibeDir, 'jobs', 'J20261201_200901', 'job.json'), JSON.stringify(Object.assign(job('J20261201_200901', realOk, 'done', ['done']), { id: undefined })));
const pd = path.join(vibeDir, 'orch', 'proposals'); fs.mkdirSync(pd, { recursive: true });
props(21, realOk).forEach((p, i) => fs.writeFileSync(path.join(pd, `P${i}.json`), JSON.stringify(p)));
const histF = path.join(dir, 'orch-history.js'); const fake = new Module(histF); fake.filename = histF; fake.loaded = true;
fake.exports = { stats: () => ({}), list: () => ({ items: [] }) }; require.cache[histF] = fake;
sc.init({ paths: () => ({ root, vibeDir, extDir: path.join(root, 'installed') }), timer: false, autoSync: false, inventory: false, docStyle: false });
(async () => {
  try {
    const r = await sc.run(['S6'], '시험'); const s6 = (r && r.checks ? r.checks.S6 : null) || (sc.result() && sc.result().checks && sc.result().checks.S6);
    const first = s6 && s6.items && s6.items[0];
    chk('s6 첫 항목 = 주의 줄', first && first.key === 'S6|realrun' && /J20261201_200901/.test(first.detail) && /반영 21건/.test(first.detail), first && first.detail);
  } catch (e) { chk('s6 실행', false, e.message); }
  try { sc.dispose && sc.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
