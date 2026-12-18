// 사용자 지적 감지기 시험(2026-11-27 S-W): U17 jobListShown(VMW 작업 목록에 있어야 할 작업이 안 보임), U28 aiUsageShown(화면 AI 주간 한도 값이 마지막 정상 조회보다 오래됨)
//   임시 폴더, opts.mods 로 job-runner, claude-usage 를 바꿔 끼움(실데이터 .vibe 를 쓰지 않음)
//   사용: node test/t_usercheck_u17_u28.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const Module = require('module'); const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => () => { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uc1728-')); const vibeDir = path.join(root, '.vibe'); const jobs = path.join(vibeDir, 'jobs'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const mkJob = (id, o) => { fs.mkdirSync(path.join(jobs, id), { recursive: true }); if (o !== null) fs.writeFileSync(path.join(jobs, id, 'job.json'), typeof o === 'string' ? o : JSON.stringify(Object.assign({ id, status: 'done', screens: [] }, o || {}))); };
let listIds = []; let usage = null;
const mods = { 'job-runner': { list: n => listIds.slice(0, n).map(id => ({ id })) }, 'claude-usage': { read: () => usage } };
const uc = require(path.join(dir, 'orch-usercheck.js')); uc.init({ paths: () => ({ root, vibeDir }), mods });
const D = uc.DETECTORS; const x = () => ({ now: Date.now(), state: {}, cfg: {}, events: [] });
const L = JSON.parse(fs.readFileSync(path.join(dir, 'user_checks.json'), 'utf8')).items;
const U17 = L.find(u => u.id === 'U17'), U28 = L.find(u => u.id === 'U28');
chk('원장 U17 = jobListShown active, U28 = aiUsageShown active', U17 && U17.detector === 'jobListShown' && U17.status === 'active' && U28 && U28.detector === 'aiUsageShown' && U28.status === 'active');
chk('DETECTORS 에 jobListShown, aiUsageShown', typeof D.jobListShown === 'function' && typeof D.aiUsageShown === 'function');

// U17
chk('U17 작업 폴더 없음 = 판정 없음', D.jobListShown({ params: { limit: 3 } }, x()).length === 0);
mkJob('J20261127_100000'); mkJob('J20261127_090000'); mkJob('J20261127_080000', '{ 깨짐'); mkJob('J20261126_070000', { status: 'running' }); mkJob('J20261126_060000', { status: 'done' });
listIds = ['J20261127_100000', 'J20261127_090000']; // job.json 깨진 080000 은 list 가 빠뜨림(job-runner.get null)
let r = D.jobListShown({ params: { limit: 3 } }, x());
chk('U17 ① 최신 3개 안인데 목록에 없음 = fail(원인 job.json JSON 깨짐)', r.some(o => o.level === 'fail' && /J20261127_080000/.test(o.what) && /JSON 깨짐/.test(o.detail)), JSON.stringify(r));
chk('U17 ② 3개 밖 running = fail(목록에서 고를 수 없음), done 은 대상 아님', r.some(o => o.level === 'fail' && /running 작업 J20261126_070000/.test(o.what)) && !r.some(o => /J20261126_060000/.test(o.what)));
chk('U17 목록에 있는 작업은 fail 아님', !r.some(o => /J20261127_100000|J20261127_090000/.test(o.what)));
listIds = []; r = D.jobListShown({ params: { limit: 3 } }, x());
chk('U17 목록 함수 0건(초기화 전) = 판정 못 함 경고 1건, 폴더별 fail 없음', r.filter(o => o.key === 'S13|U17|emptyList' && o.level === 'warn').length === 1 && !r.some(o => /목록에 없음/.test(o.what)), JSON.stringify(r));
fs.writeFileSync(path.join(jobs, 'J20261127_080000', 'job.json'), JSON.stringify({ id: 'J20261127_080000', status: 'done', screens: [] }));
listIds = ['J20261127_100000', 'J20261127_090000', 'J20261127_080000']; r = D.jobListShown({ params: { limit: 3 } }, x());
chk('U17 고친 뒤 = ① 없음(② running 1건만)', r.length === 1 && /J20261126_070000/.test(r[0].what), JSON.stringify(r));

// U28
const sf = path.join(vibeDir, 'orch', 'ai_usage_state.json'); const now = Date.now();
chk('U28 상태 기록 없음 = 판정 없음', D.aiUsageShown({ params: {} }, x()).length === 0);
fs.writeFileSync(sf, JSON.stringify({ lastTry: now - 60000, lastOk: now - 60000, err: '', pid: process.pid }));
usage = { checkedAt: now - 60000, source: 'api', weekly: { pct: 52 } };
chk('U28 화면 값 = 마지막 정상 조회 = 통과', D.aiUsageShown({ params: { toleranceMin: 2 } }, x()).length === 0);
usage = { at: now - 3 * 3600000, file: 'logs/2026-11-24T15-04-00_claude_orch.log', weekly: { pct: 40 } };
r = D.aiUsageShown({ params: { toleranceMin: 2 } }, x());
chk('U28 화면 값이 정상 조회보다 3시간 오래됨(실행 기록 15:04 값) = fail', r.length === 1 && r[0].level === 'fail' && /179분 오래됨|180분 오래됨/.test(r[0].what) && r[0].key === 'S13|U28|aiUsageShown', JSON.stringify(r));
usage = null; r = D.aiUsageShown({ params: {} }, x());
chk('U28 화면에 보낼 값 없음(정상 조회 있음) = fail', r.length === 1 && /값 없음/.test(r[0].what));
usage = { checkedAt: now - 60000 - 90000 }; chk('U28 허용 2분 안(90초 차이) = 통과', D.aiUsageShown({ params: { toleranceMin: 2 } }, x()).length === 0);
// U28 ② 웹뷰가 그린 값(orchestra.js aiShownReport → noteUi tab ai → ui.json ai)
fs.writeFileSync(sf, JSON.stringify({ lastTry: now - 3 * 60000, lastOk: now - 3 * 60000, err: '', pid: process.pid })); usage = { checkedAt: now - 3 * 60000, source: 'api' };
const nr = uc.noteUi({ tab: 'ai', shownAt: now - 5 * 3600000, pct: 40, source: 'logs', stale: false });
const uij = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json'), 'utf8'));
chk('U28 ② noteUi tab ai = ui.json ai 기록(기준 시각, %)', nr && nr.ai === now - 5 * 3600000 && uij.ai && uij.ai.pct === 40 && uij.ai.source === 'logs', JSON.stringify(uij.ai));
r = D.aiUsageShown({ params: { toleranceMin: 2 } }, x());
chk('U28 ② 화면이 정상 조회 뒤에 5시간 전 값을 그림 = fail(웹뷰 보고 key), 보낼 값은 정상', r.length === 1 && r[0].key === 'S13|U28|aiUsageShown|ui' && /상황판이 그린/.test(r[0].what), JSON.stringify(r));
uc.noteUi({ tab: 'ai', shownAt: now - 3 * 60000, pct: 52, source: 'api' });
chk('U28 ② 화면이 최신 값을 그림 = 통과', D.aiUsageShown({ params: { toleranceMin: 2 } }, x()).length === 0);
// 개선안 20261130212731_SELF: 가려진 창의 보고는 기록하지 않음
const uiTxt = () => fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json'), 'utf8'); const before = uiTxt();
const hr = uc.noteUi({ tab: 'ai', shownAt: now - 5 * 3600000, pct: 40, source: 'logs', visible: false });
chk('U28 ② 가려진 창(visible false)의 5시간 전 값 = ui.json ai 그대로, fail 0건', hr && hr.ai === 0 && hr.hidden === true && uiTxt() === before && D.aiUsageShown({ params: { toleranceMin: 2 } }, x()).length === 0, JSON.stringify(hr));
uc.noteUi({ tab: 'ai', shownAt: now - 5 * 3600000, pct: 40, source: 'logs', visible: true }); r = D.aiUsageShown({ params: { toleranceMin: 2 } }, x());
chk('U28 ② 보이는 창(visible true)의 5시간 전 값 = fail 1건', r.length === 1 && r[0].key === 'S13|U28|aiUsageShown|ui', JSON.stringify(r));
chk('U28 ② workbench.js orch:uiStat 줄에 panel.visible 과 noteUi(m)', fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8').split(/\r?\n/).some(ln => /case 'orch:uiStat'/.test(ln) && /panel\.visible/.test(ln) && /noteUi\(m\)/.test(ln)));
{ const u2 = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json'), 'utf8')); u2.ai.ms = now - 3 * 60000 + 30000; u2.ai.shownAt = now - 9 * 3600000; fs.writeFileSync(path.join(vibeDir, 'orch', 'usercheck', 'ui.json'), JSON.stringify(u2)); }
chk('U28 ② 정상 조회 뒤 60초 안 보고(다시 그리기 전) = 판정 안 함', D.aiUsageShown({ params: { toleranceMin: 2 } }, x()).length === 0);
fs.writeFileSync(sf, JSON.stringify({ lastTry: now, lastOk: 0, err: 'x', pid: process.pid })); usage = null;
chk('U28 정상 조회 없음 = U27 몫, U28 판정 없음', D.aiUsageShown({ params: {} }, x()).length === 0);
// 2026-12-12 개선안 20261211155419_INC: 네트워크 실패 뒤 60초 재시도 중에는 U27 '값 오래됨'(기준 20분)이 나오지 않음. claude-usage.tick0 이 쓴 상태 기록을 U27 감지기가 읽음
{
  const CU = require(path.join(dir, 'claude-usage.js')); const U27 = L.find(u => u.id === 'U27'); const realNow = Date.now; let clock = realNow(); Date.now = () => clock;
  try {
    fs.rmSync(path.join(vibeDir, 'orch', 'ai_usage.json'), { force: true }); CU.start(vibeDir);
    fs.writeFileSync(sf, JSON.stringify({ lastOk: clock - 10 * 60000 })); // 정상 조회 10분 뒤 첫 실패
    const stale = () => D.aiUsageStale(U27, x()).filter(o => o.key === 'S13|U27|aiUsage|stale');
    for (let i = 1; i <= 4; i++) {
      clock = Math.max(clock, CU.apiState().nextMs) + 1000; const t = clock;
      CU.tick0(done => done({ ok: false, why: '사용량 조회 실패: ECONNRESET' }));
      const s = JSON.parse(fs.readFileSync(sf, 'utf8')); fs.writeFileSync(sf, JSON.stringify(Object.assign(s, { lastTry: t, err: '사용량 조회 실패: ECONNRESET' }))); // fetchOnce 가 남기는 칸
      const o = stale(); chk(`U27 네트워크 실패 ${i}번(마지막 정상 조회 ${Math.round((clock - s.lastOk) / 60000)}분 전) = 오래됨 없음`, o.length === 0, JSON.stringify(o));
    }
    clock += 10 * 60000; const o = stale(); chk('U27 실패가 이어져 20분 넘음 = 오래됨 fail 유지', o.length === 1 && o[0].level === 'fail', JSON.stringify(o));
  } finally { Date.now = realNow; }
}
// 2026-12-16 개선안 20261216122918_SELF: U27 연결 오류 목록 = claude-usage.js NET_ERR(EAI_AGAIN 포함). 재시도 대기 중 '마지막 조회 실패' 안 올림. HTTP 429 는 fail 유지
{
  const U27 = L.find(u => u.id === 'U27'); const t0 = Date.now();
  const st = err => { fs.writeFileSync(sf, JSON.stringify({ lastTry: t0 - 30000, lastOk: t0 - 5 * 60000, nextMs: t0 - 30000 + 600000, retryMs: t0 + 30000, err, pid: process.pid })); return D.aiUsageStale(U27, x()); };
  let o = st('사용량 조회 실패: getaddrinfo EAI_AGAIN api.anthropic.com');
  chk('U27 EAI_AGAIN + retryMs 대기 = fail 0건, 경고 S13|U27|aiUsage|net 1건', o.filter(v => v.level === 'fail').length === 0 && o.filter(v => v.key === 'S13|U27|aiUsage|net' && v.level === 'warn').length === 1, JSON.stringify(o));
  o = st('사용량 조회 실패: HTTP 429'); const s4 = JSON.parse(fs.readFileSync(sf, 'utf8')); s4.retryMs = 0; fs.writeFileSync(sf, JSON.stringify(s4)); o = D.aiUsageStale(U27, x());
  chk('U27 HTTP 429 retryMs 0 = fail 1건 유지', o.filter(v => v.level === 'fail').length === 1 && o[0].key === 'S13|U27|aiUsage|err', JSON.stringify(o));
  const alts = s => (s || '').split('|').map(v => v.trim()).filter(Boolean).sort().join('|');
  const cuM = /NET_ERR = \/([^/]+)\//.exec(fs.readFileSync(path.join(dir, 'claude-usage.js'), 'utf8'));
  const ucLn = fs.readFileSync(path.join(dir, 'orch-usercheck.js'), 'utf8').split(/\r?\n/).find(ln => ln.includes("'S13|U27|aiUsage|net'")) || ''; const ucM = /\/([^/]*ECONNRESET[^/]*)\/\.test\(err\)/.exec(ucLn);
  chk('U27 orch-usercheck.js 연결 오류 목록 = claude-usage.js NET_ERR 목록', !!cuM && !!ucM && alts(cuM[1]) === alts(ucM[1]), `${cuM && cuM[1]} / ${ucM && ucM[1]}`);
}
// 2026-12-16 개선안 20261213024710_INC: 점검 간격이 20분(selfLightMin x 2)을 넘어도 그 사이 조회 시도 기록(lastTry > 앞 점검)이 있으면 절전이 아니므로 판정함. 시도 기록이 없으면(절전) 종전대로 건너뜀
{
  const U27 = L.find(u => u.id === 'U27'); const t0 = Date.now(); const M = 60000;
  const run = (seenAgo, tryAgo) => { fs.writeFileSync(sf, JSON.stringify({ lastTry: t0 - tryAgo * M, lastOk: t0 - 236 * M, nextMs: t0 - tryAgo * M + 600000, err: '사용량 조회 실패: ECONNRESET', pid: process.pid })); return D.aiUsageStale(U27, { now: t0, state: { u27Seen: t0 - seenAgo * M }, cfg: {}, events: [] }).filter(o => o.key === 'S13|U27|aiUsage|stale' && o.level === 'fail'); };
  let o = run(30, 2); chk('U27 앞 점검 30분 전 + lastTry 2분 전 + lastOk 236분 전 + ECONNRESET = 오래됨 fail 1건', o.length === 1, JSON.stringify(o));
  o = run(37, 37); chk('U27 앞 점검 37분 전 + lastTry 37분 전(절전) = 판정 건너뜀 0건', o.length === 0, JSON.stringify(o));
}
try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* 임시 */ }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
