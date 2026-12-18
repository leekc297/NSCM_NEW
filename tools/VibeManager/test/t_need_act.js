// 2026-12-10 VMO 상단 사람 확인 필요 줄 확인, 보류, 제거(한 건, 일괄) 시험. 보류 1시간 = needUserTop 에서 뺌 → wakeSnoozed 로 다시 보임. 12-02 주석이 삼킨 incident.update 기록 복구 확인
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'needact-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: {} }));
const w = require(path.join(dir, 'orch-watch')); const ev = require(path.join(dir, 'orch-events'));
const emitted = []; const emit0 = ev.emit; ev.emit = (type, d) => { emitted.push({ type, d }); };
w.init(p, {});
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
try {
  const a = w.raise('R1', { title: '시험 사건 A', sig: 'needact|a', screen: 'TST0001' }); const b = w.raise('R1', { title: '시험 사건 B', sig: 'needact|b', screen: 'TST0002' });
  w.update(a.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' }); w.update(b.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' });
  const ids = () => w.needUserTop(10).map(x => x.id);
  chk('사람 확인 줄 2건', ids().includes(a.id) && ids().includes(b.id), ids().join(','));
  chk('상태 변경 기록 incident.update 다시 남음(12-02 주석 결함 수정)', emitted.some(e => e.type === 'incident.update' && e.d.id === a.id && e.d.status === 'need-user'), String(emitted.length));
  // 보류: workbench orch:needAct snooze 와 같은 갱신
  const until = Date.now() + 3600000; w.update(a.id, { snoozeUntil: until, snoozeN: 1 }, { by: '사용자', what: '보류' });
  chk('보류한 건 = 줄에서 빠짐, 다른 건은 남음', !ids().includes(a.id) && ids().includes(b.id), ids().join(','));
  chk('보류 1시간 전 = 깨우지 않음', w.wakeSnoozed(until - 1000) === 0 && !ids().includes(a.id));
  chk('보류 1시간 지남 = 다시 보임, 보류 횟수 1', w.wakeSnoozed(until + 1000) === 1 && ids().includes(a.id) && w.needUserTop(10).find(x => x.id === a.id).snoozeN === 1);
  chk('다시 알림 기록 남김', /보류 1시간 지남/.test(String((w.get(a.id).actions || []).slice(-1)[0].what)));
  // 보류 중 다른 조치 뒤 다시 사람 확인이 되면 보류 풀림
  w.update(b.id, { snoozeUntil: until }, null); w.update(b.id, { status: 'open' }, null); w.update(b.id, { status: 'need-user' }, null);
  chk('다시 사람 확인 = 보류 풀림', !w.get(b.id).snoozeUntil && ids().includes(b.id));
  // 제거 = 닫음
  w.update(b.id, { status: 'closed' }, { by: '사용자', what: '제거(사람 확인 필요 줄)' });
  chk('제거 = 줄에서 빠짐', !ids().includes(b.id));
  // 확인 = 수동 조치 지시(userAsked) 로 줄에서 빠짐(orch-agent.markAsked 가 남기는 값)
  w.update(a.id, { userAsked: '2026-12-10 13:00:00' }, { by: '사용자', what: '사용자 조치 지시 접수' });
  chk('확인 = 줄에서 빠짐', !ids().includes(a.id));
  // 2026-12-10 처리한 같은 건, 유사 건 = 다시 알리지 않음(need_handled.json)
  { const t1 = 'VM 자가진단 S13 사용자 지적: U67 VMA 보고 뒤 사용자 입력 없는 결과 1회 2026-12-10 01:03', t2 = t1.replace('U67', 'U68');
    chk('유사 키 = 감지기 번호, 날짜, 숫자만 다른 제목은 같음', w.simKey({ rule: 'R12', title: t1 }) === w.simKey({ rule: 'R12', title: t2 }) && w.simKey({ rule: 'R12', title: t1 }) !== w.simKey({ rule: 'R7', title: t1 }));
    const c = w.raise('R12', { title: t1, sig: 'needact|c' }); const d = w.raise('R12', { title: t2, sig: 'needact|d' }); const e = w.raise('R12', { title: '다른 문제 1건', sig: 'needact|e' });
    for (const x of [c, d, e]) w.update(x.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' });
    chk('처리 전 = 3건 다 보임', [c, d, e].every(x => ids().includes(x.id)));
    w.update(c.id, { status: 'closed' }, { by: '사용자', what: '제거(사람 확인 필요 줄)' });
    chk('제거한 건의 유사 건 = 줄에 안 보임, 다른 건은 보임', !ids().includes(d.id) && ids().includes(e.id), ids().join(','));
    const hl = w.handledList(); chk('처리 원장 = 제거, 24시간', hl.some(h => h.kind === 'remove' && h.id === c.id && h.until - h.at >= 23.9 * 3600000));
    chk('24시간 지나면 다시 보임', !w.handledOf(w.get(d.id), w.handledList(Date.now() + 25 * 3600000)));
    w.update(e.id, { userAsked: '2026-12-10 14:00:00' }, { by: '사용자', what: '사용자 조치 지시 접수' }); w.update(e.id, { status: 'acting' }, null); w.update(e.id, { status: 'need-user' }, { by: 'VMO', what: '조치 중단, 사용자 확인 필요' });
    chk('확인(조치 지시) 뒤 조치가 다시 확인 필요로 끝나도 줄에 안 보임', !ids().includes(e.id) && !w.get(e.id).userAsked);
    const g = w.raise('R1', { title: '보류 시험 5건', sig: 'needact|g' }); const g2 = w.raise('R1', { title: '보류 시험 7건', sig: 'needact|g2' }); w.update(g.id, { status: 'need-user' }, null); w.update(g2.id, { status: 'need-user' }, null);
    const u = Date.now() + 3600000; w.update(g.id, { snoozeUntil: u }, { by: '사용자', what: '보류' });
    chk('보류한 건의 유사 건 = 보류 시각까지 안 보임', !ids().includes(g2.id) && w.handledList(u + 1000).every(h => h.id !== g.id)); }
  // 창 코드 연결(정적)
  const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const oc = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
  chk('workbench orch:needAct = 확인(enqueue 수동), 보류(1시간), 제거(closed), 1분 깨우기', /case 'orch:needAct'/.test(wb) && /ag\.enqueue\(x\.id, true\)/.test(wb) && /Date\.now\(\) \+ 3600000/.test(wb) && /제거\(확인 필요 줄\)/.test(wb) && /orchWatch\.wakeSnoozed\(\)/.test(wb));
  chk('orchestra 줄 단추 3개 + 일괄 3개 + 단추는 사건 탭으로 옮기지 않음', /needBtn\('confirm','data-na'/.test(oc) && /needBtn\('remove','data-nall'/.test(oc) && /closest\('button'\)\) return; show\('inc'\)/.test(oc) && /type:'orch:needAct'/.test(oc));
  chk('줄마다 단추 오른쪽 끝(2026-12-10 사용자 지시)', /#bNeed \.nr\{display:grid;grid-template-columns:minmax\(0,1fr\) auto/.test(oc) && /#bNeed \.nr>\.nb\{grid-column:2;grid-row:1 \/ span 2/.test(oc));
  chk('이름 = 확인 필요(2026-12-10 사용자 지시)', /\(KO\?'확인 필요 ':'Needs you '\)/.test(oc) && !/'사람 확인 필요 '/.test(oc));
  // 20261216201341_SELF: 일괄 단추 4종이 보내는 메시지를 workbench 가 받음
  chk('일괄 단추 메시지 받는 곳 = workbench orch:needAct, orch:longSnooze, orch:propApprove, orch:propReject', ["case 'orch:needAct'", "case 'orch:longSnooze'", "case 'orch:propApprove'", "case 'orch:propReject'"].every(s => wb.includes(s)));
  chk('일괄 단추 4종 = orchestra data-jall(needAct), data-lall(longAct snooze), data-pball(propApprove, propReject), data-ph(보류)', /\[data-jall\]'\)\.forEach\(function\(btn\)\{ btn\.onclick=function\(\)\{[^\n]*needAct\(nIds,btn\.dataset\.act\)/.test(oc) && /\[data-lall\]'\)[^\n]*longAct\(r,'snooze'\)/.test(oc) && /\[data-pball\]'\)[^\n]*'orch:propApprove':'orch:propReject'/.test(oc) && /\[data-ph\]'\)[^\n]*hold\(\[b\.dataset\.ph\]\)/.test(oc));
  chk('ORBIT 팝업 키에 보류 횟수(다시 알림 때 다시 뜸)', /'N:'\+x\.id\+\(x\.snoozeN\?/.test(oc));
} finally { ev.emit = emit0; try { fs.rmSync(root, { recursive: true, force: true }); } catch { } }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
