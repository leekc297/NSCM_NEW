// 개선안 20261202043220_VISION_2: R17 시험 시간 초과 연쇄. 실행 중 로그에서 시간 초과 시험 5개 이상이고 같은 위치 3개 이상이면 알림 1건(실행당)
//   사용: node test/t_orch_timeout_burst.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tburst-')); const p = { root, vibeDir: path.join(root, '.vibe') };
const W = (rel, txt) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt, 'utf8'); };
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
// SSP0005.log(20261201_200901) 조각 형식: 작업자 앞머리, 머리줄, 시간 초과 줄, 첫 소스 위치, 호출 위치
const T = (w, no, name, loc, ms, spec) => [`[${w}]   ${no}) [chromium] › ..\\..\\Doc\\e2e\\specs\\_verify.spec.ts:${spec || 3000 + no}:7 › 정합검증 SSP0005 @verify › ${name} ─────`,
  `[${w}]     Test timeout of ${ms || 300000}ms exceeded.`,
  ...(loc ? [`[${w}]     Error: page.evaluate: Target page, context or browser has been closed`, `[${w}]        at ..\\..\\..\\tools\\E2E\\lib\\${loc}`, `[${w}]     > 60 |   rowCount: (p: Page) => p.evaluate(x),`, `[${w}]         at Object.rowCount (C:\\Projects\\NSCM\\tools\\E2E\\lib\\${loc}:28)`, `[${w}]         at C:\\Projects\\NSCM\\Doc\\e2e\\specs\\_verify.spec.ts:3630:85`] : [`[${w}]     attachment #1: screenshot (image/png)`])].join('\n');
const LOAD = '[부하 기록] 20:45:03 읽기 작업자 8 · CPU 72.5% · 여유 메모리 1741MB';
const ssp = [LOAD, T('작업자 4 candoism', 1, '동적 칸 정렬·방향키 응답(K1·L1)', ''), T('작업자 4 candoism', 2, '필터 유지 재조회(K1)', 'probe.ts:60'), T('작업자 6 crjung', 1, '그리드 조작(K3)', 'probe.ts:60', 600000),
  T('작업자 5 cnsytchoi', 1, 'Sort(F3)·Filter(F4) 버튼', 'probe.ts:60', 600000), T('작업자 4 candoism', 1, '병합 셀 입력(H3)', 'probe.ts:75', 420000)].join('\r\n');
const scatter = [1, 2, 3, 4, 5].map(i => T('작업자 1 a', i, `시험 ${i}`, `f${i}.ts:${i}0`)).join('\n');
const four = [1, 2, 3, 4].map(i => T('작업자 1 a', i, `시험 ${i}`, 'probe.ts:60')).join('\n');
// 재시도: 같은 시험이 차례 단계에서 다시 시간 초과, Retry 구간에서 다시 시간 초과. 서로 다른 시험은 4개
const retry = [four, T('차례', 1, '시험 1', 'probe.ts:60'), T('차례', 2, '시험 2', 'probe.ts:60'), '[차례]     Retry #1 ────', '[차례]     Test timeout of 300000ms exceeded.', '[차례]        at ..\\..\\..\\tools\\E2E\\lib\\probe.ts:60'].join('\n');
fs.mkdirSync(path.join(p.vibeDir, 'orch'), { recursive: true }); W('tools/Harness/harness.json', JSON.stringify({ orch: {} }));
const st = require(path.join(dir, 'orch-state')); const w = require(path.join(dir, 'orch-watch'));
w.init(p, { noReloadSweep: true });const got = []; w.on((inc, isNew) => { if (isNew) got.push(inc); });
const r17 = scr => got.filter(x => x.rule === 'R17' && (!scr || x.screen === scr));
const now = Date.now(); let id = 0;
const start = (screen, txt) => { id++; const log = `.vibe/logs/${screen}_${id}.log`; W(log, txt); st.apply({ ms: now - 60000, type: 'proc.start', src: 'vm', pid: process.pid, wb: id, screen, label: `CheckList ${screen}`, procId: id, childPid: process.pid, log }); return log; };

const b = w.timeoutBurst(ssp);
chk('조각 해석: 시험 5개, 같은 위치 tools/E2E/lib/probe.ts:60 3개, 상한 합 2220초', b.tests.length === 5 && b.top.loc === 'tools/E2E/lib/probe.ts:60' && b.top.names.length === 3 && b.capSec === 2220, b);
chk('이름 같은 시험의 재시도 = 1개로 셈(상한 합은 실제 시간 초과 횟수)', w.timeoutBurst(retry).tests.length === 4 && w.timeoutBurst(retry).capSec === 2100, w.timeoutBurst(retry));
const mix = w.timeoutBurst(['[작업자 1 a]   1) [chromium] › s.spec.ts:1:7 › 가', '[작업자 2 b]   1) [chromium] › s.spec.ts:2:7 › 나', '[작업자 1 a]     Test timeout of 1000ms exceeded.', '[작업자 2 b]     Test timeout of 1000ms exceeded.', '[작업자 2 b]        at tools/E2E/lib/n.ts:2', '[작업자 1 a]        at tools/E2E/lib/m.ts:1'].join('\n'));
chk('작업자 줄이 섞여도 시험과 위치가 맞음', mix.tests.find(t => t.name === '가').locs[0] === 'tools/E2E/lib/m.ts:1' && mix.tests.find(t => t.name === '나').locs[0] === 'tools/E2E/lib/n.ts:2', mix);
chk('요약 줄([INFO] 측정 전 실패 … Test timeout of)은 세지 않음', w.timeoutBurst('[INFO] 측정 전 실패한 검증엔진 테스트 15개: 가: Test timeout of 300000ms exceeded.').tests.length === 0);

const log1 = start('SSP0005', ssp); start('ZZP0002', scatter); start('ZZP0003', retry); start('ZZP0004', four);
w.tick();
const a = r17('SSP0005');
chk('SSP0005 로그 조각 = 알림 1건', a.length === 1 && a[0].notice === true && a[0].status === 'resolved', got);
chk('흩어진 위치 5개 = 0건', r17('ZZP0002').length === 0);
chk('재시도로 같은 시험 중복(서로 다른 시험 4개) = 0건', r17('ZZP0003').length === 0);
chk('4개 = 0건', r17('ZZP0004').length === 0);
const e = (a[0] || {}).evidence || {};
chk('사건에 시험 목록, 공통 위치, 상한 합(분), 부하 기록', (e.tests || []).length === 5 && e.loc === 'tools/E2E/lib/probe.ts:60' && e.cap_min === 37 && !!e.load && 'cpu' in e.load && e.load.memFreeMB > 0 && e.load.line === LOAD, e);
chk('다음 행동 2개', JSON.stringify(e.next) === JSON.stringify(['계속 진행', '화면 중지 후 보완']) && /다음 행동: 계속 진행 또는 화면 중지 후 보완/.test((a[0] || {}).detail), a[0]);
chk('사건 이름', (a[0] || {}).ruleName === '시험 시간 초과 연쇄', a[0]);
fs.appendFileSync(path.join(root, log1), '\n' + T('차례', 9, '다른 시험', 'probe.ts:60')); w.tick();
chk('로그가 늘어도 실행당 1건', r17('SSP0005').length === 1, r17('SSP0005').length);
start('SSP0005', ssp); w.tick();
chk('새 실행(다른 로그) = 새 알림 1건', r17('SSP0005').length === 2, r17('SSP0005').length);
// 창 다시 로드: 모듈을 새로 읽어도 사건 파일에 같은 로그가 있으면 다시 올리지 않음
w.dispose(); delete require.cache[require.resolve(path.join(dir, 'orch-watch'))]; const w2 = require(path.join(dir, 'orch-watch')); w2.init(p, { noReloadSweep: true }); let again = 0; w2.on((inc, isNew) => { if (isNew && inc.rule === 'R17') again++; }); w2.tick();
chk('창 다시 로드 뒤 같은 로그 = 다시 올리지 않음', again === 0, again);
w2.dispose(); st.dispose(); try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
