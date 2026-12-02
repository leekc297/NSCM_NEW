// orch-postcheck.js 시험(개선안 20261130112708_SELF_3): 반영 뒤 확인 항목 중 파일로 잴 수 있는 종류만 닫음. 임시 폴더만 씀, Claude 호출 없음
//   사용: node test/t_orch_postcheck.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, cond ? '' : extra || ''); if (!cond) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'postcheck-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, v) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); return f; };
const AT = '2026-11-29T06:04:28+09:00';
const PC = (n, text, why, at) => ({ n, text, why: why || '', status: 'open', at: at || AT });
const prop = (id, o) => W(`.vibe/orch/proposals/${id}.json`, Object.assign({ id, status: 'applied', title: id, history: [] }, o));
const gateRow = (at, o) => JSON.stringify(Object.assign({ at, why: '개선안 반영 게이트', ran: ['S1', 'S2', 'S4'], sec: 300, status: { S1: 'ok:0', S2: 'ok:0', S4: 'ok:0' } }, o));
const hist = rows => W('.vibe/orch/selfcheck/history.jsonl', rows.join('\n') + '\n');
const facts = (keys, at, cnt) => W('.vibe/orch/selfcheck/work_FACTS.json', { at: at || '2026-11-30 10:45:00', clusters: keys.map(k => ({ key: `U|${k}|x`, count: 1 })), cluster_count: cnt == null ? keys.length : cnt });
W('tools/Harness/harness.json', { orch: { agentEnabled: false } });
const csv = W('Doc/asisfacts/endpoint_usage.csv', 'a\n');
const setCsv = s => { const d = new Date(s); fs.utimesSync(csv, d, d); };

const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve')); const pc = require(path.join(dir, 'orch-postcheck'));
agent.init({ paths: () => ({ root, vibeDir, claude: '', claudeModel: '' }), serverSvc: null, loadQuick: () => [] });
const ctx = () => pc.context({ orchDir: path.join(vibeDir, 'orch'), root, get: im.get });
const ev = x => pc.evidence(x, ctx());
const RA = 'node tools/VibeManager/test/run_all.js · 웹뷰 파일이면 node tools/VibeManager/test/t_webview_syntax.js';
const F2 = '4) facts_scan.scan(200, base=임시 출력 폴더) 로 2bcf4e21 묶음 2 → 0 확인(화면 폴더가 없어 콤보 건수는 보지 않음)';
const ST = '20261128235138_SELF 상태: 반영 전 apply-failed(needsUser true) → 효력 뒤 첫 확인에서 종결 또는 남은 수치가 이력 1줄.';

// 조각
chk("조각 '미실행.' 닫음", (ev(PC(2, '미실행.')) || {}).kind === 'fragment');
for (const t of ['미실행 0건.', 'run_all 미실행.', '기록 3곳은 T번호(마지막 다음 번호)와 date 실행값으로 추가']) chk('조각 아님 유지: ' + t, ev(PC(6, t)) === null);

// 묶음 키
facts(['c3607e5d', 'f34ea63e']); setCsv('2026-11-30T10:38:56+09:00');
chk('묶음 키 없음 닫음(20261129055511_SELF v4)', (ev(PC(4, F2)) || {}).kind === 'facts');
chk('묶음 키 없음 닫음(20261128095642_SELF v4)', (ev(PC(4, '4) python tools/Harness/verify/facts_scan.py 에서 U|89e96eee 25 → 15')) || {}).kind === 'facts');
chk('묶음 키 남음 유지', ev(PC(1, 'facts_scan.py 로 묶음 f34ea63e 2 → 0')) === null);
chk('키 2개 중 1개 남음 유지', ev(PC(1, 'facts_scan.py 로 묶음 2bcf4e21, f34ea63e → 0')) === null);
chk('다른 조건이 같이 있는 항목 유지(20261128171002_SELF v3)', ev(PC(3, '3) python tools/Harness/verify/facts_scan.py 로 묶음 U|31cd07b0·U|4bd2255c 건수 감소 확인, U|f34ea63e 는 via 가 Sql.ExcuteQuery 로 바뀌는지와 남는 건수 기록')) === null);
chk('탐지기 이름 없는 8자 값 유지', ev(PC(1, '묶음 2bcf4e21 2 → 0')) === null);
setCsv('2026-11-28T10:00:00+09:00'); chk('확인 목록 뒤 재추출 없음 유지', ev(PC(4, F2)) === null); setCsv('2026-11-30T10:38:56+09:00');
facts(['c3607e5d'], '2026-11-28 10:45:00'); chk('확인 목록보다 먼저 잰 탐지 결과 유지', ev(PC(4, F2)) === null);
facts(['c3607e5d'], null, 30); chk('앞부분만 담긴 탐지 결과 유지', ev(PC(4, F2)) === null);
fs.unlinkSync(path.join(vibeDir, 'orch/selfcheck/work_FACTS.json')); chk('탐지 결과 파일 없음 유지', ev(PC(4, F2)) === null);
facts(['c3607e5d']);

// 다른 안의 상태
const done = Date.parse('2026-11-30T09:02:48+09:00');
prop('20261128235138_SELF', { status: 'apply-failed' }); chk('다른 안 apply-failed 유지', ev(PC(2, ST)) === null);
prop('20261128235138_SELF', { closedBy: 'longrun', appliedMs: done }); chk('다른 안 종결 닫음(20261129140131_VISION v2)', (ev(PC(2, ST, '창 다시 로드 뒤 첫 확인이 있어야 함')) || {}).kind === 'proposal');
prop('20261128235138_SELF', { appliedMs: Date.parse('2026-11-28T09:00:00+09:00') }); chk('확인 목록보다 먼저 끝난 안 유지', ev(PC(2, ST)) === null);
prop('20261128235138_SELF', { appliedMs: done, reverted: true }); chk('되돌린 안 유지', ev(PC(2, ST)) === null);
prop('20261128235138_SELF', { closedBy: 'longrun', appliedMs: done });
chk('없는 안 유지', ev(PC(2, '20261101000000_SELF 상태: 종결')) === null);

// 게이트 시험
hist([gateRow('2026-11-28T09:00:00+09:00')]); chk('확인 목록 전 게이트뿐 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T06:06:00+09:00')]); chk('확인 목록 전에 시작한 게이트 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { status: { S1: 'ok:0', S2: 'fail:1', S4: 'ok:0' } })]); chk('시험 실패 1 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { stale: true })]); chk('점검 중 파일이 바뀐 회차 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { reused: ['S2'] })]); chk('시험 결과를 다시 쓴 회차 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { why: '정기' })]); chk('게이트 아닌 회차 유지', ev(PC(1, RA)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { status: { S1: 'fail:1', S2: 'ok:0' } })]);
chk('구문 실패 + node --check 항목 유지', ev(PC(1, `node --check tools/VibeManager/orchestra.js · ${RA}`)) === null);
hist([gateRow('2026-11-29T07:00:00+09:00', { status: { S1: 'ok:0', S2: 'warn:1' } })]); chk('오래 걸린 시험 표시(실패 0) 닫음', (ev(PC(1, RA)) || {}).kind === 'gate');
hist(['깨진 줄', gateRow('2026-11-29T07:00:00+09:00')]);
chk('게이트 시험 실패 0 닫음(20261123184517_SELF_5 등)', (ev(PC(1, RA)) || {}).kind === 'gate');
chk('node --check + run_all 닫음', (ev(PC(1, `node --check tools/VibeManager/orchestra.js · ${RA}`)) || {}).kind === 'gate');
chk('다른 확인이 섞인 항목 유지', ev(PC(1, `${RA} · 화면에서 카드 1개 확인`)) === null);

// 유지: CheckList, 창 다시 로드, 기간 경과, 빌드
for (const t of ['다음 CheckList 실행 뒤 checker_defect_scan.py 로 DMF0042 H5 같은 문구 반복 8행 → 0행 확인.', '다음 CheckList 실행 뒤 facts_scan.py 로 묶음 2bcf4e21 2 → 0', '창 다시 로드 뒤 ladder.json 두 묶음 status open → resolved', '창 다시 로드 뒤 facts_scan.py 묶음 2bcf4e21 0', '효력 뒤 AsisFacts 대상 안의 시간 초과: 반영 전 7일 2건 → 관찰 7일 0건', '5) 관찰: 효력 시작 뒤 observeHours 동안 result.json S13|U3|idleInc 0건', '1) tools/AsisFacts 빌드 오류 0 · selftest 있으면 ALL PASS', 'tools/E2E 에서 VERIFY_ID=SCP0041 npx playwright test _verify.spec.ts --list 로드 정상.'])
  chk('유지: ' + t.slice(0, 50), ev(PC(9, t)) === null);
chk('창 다시 로드 유지(20261125000907_VISION v6)', ev(PC(6, '6) 창 다시 로드 1회 뒤 원장 cut 1건이 ui.json job, wb 보고에 같은 runId 로 있음.')) === null);
chk('이미 닫은 항목 건너뜀', ev(Object.assign(PC(2, '미실행.'), { status: 'closed' })) === null);
chk('시각 없는 항목 유지', ev({ n: 2, text: '미실행.', status: 'open' }) === null);

// 전체 실행(orch-improve closePostChecks)
prop('A_SELF', { postChecks: [PC(1, RA), PC(2, '미실행.'), PC(3, '창 다시 로드 뒤 확인')], gate: { ok: true } });
prop('B_SELF', { status: 'apply-failed', postChecks: [PC(2, '미실행.')] });
const f = id => path.join(vibeDir, 'orch', 'proposals', `${id}.json`); const b0 = fs.readFileSync(f('B_SELF'), 'utf8'); const a0 = fs.readFileSync(f('A_SELF'), 'utf8');
const dry = im.closePostChecks({ dry: true }); chk('미리보기 = 닫을 목록 2건, 파일 그대로', dry.length === 2 && fs.readFileSync(f('A_SELF'), 'utf8') === a0, JSON.stringify(dry));
W('tools/Harness/harness.json', { orch: { agentEnabled: false, postCheckClose: false } }); chk('끄기 = 닫지 않음', im.closePostChecks().length === 0 && fs.readFileSync(f('A_SELF'), 'utf8') === a0);
W('tools/Harness/harness.json', { orch: { agentEnabled: false } });
const r = im.closePostChecks(); const a = im.get('A_SELF');
chk('닫은 시각, 종류, 근거가 항목에 남음', r.length === 2 && a.postChecks[0].status === 'closed' && a.postChecks[0].closedBy === 'gate' && /2026-11-29T07:00:00/.test(a.postChecks[0].closedWhy) && !!a.postChecks[0].closedAt && a.postChecks[1].closedBy === 'fragment', JSON.stringify(a.postChecks));
chk('창 로드 항목 open 유지', a.postChecks[2].status === 'open' && !a.postChecks[2].closedAt);
chk('이력 1줄(닫은 2건, 남은 1건)', a.history.length === 1 && /^반영 뒤 확인 2건 닫음, 남은 1건: v1 /.test(a.history[0].what), JSON.stringify(a.history));
chk('상태, 게이트 값 그대로', a.status === 'applied' && a.gate.ok === true);
chk('반영 완료가 아닌 안 파일 그대로', fs.readFileSync(f('B_SELF'), 'utf8') === b0);
chk('두 번째 실행 = 0건', im.closePostChecks().length === 0 && im.get('A_SELF').history.length === 1);
try { agent.dispose(); } catch { }
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
