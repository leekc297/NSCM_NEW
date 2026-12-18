// orch-watch.js 규칙 시험 — 임시 폴더에 사건을 주입해 R1·R2·R3·R4·R5·R7·R9·R10·R11 사건이 만들어지는지 본다(VS Code·Claude 불필요)
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'watch-')); const p = { root, vibeDir: path.join(root, '.vibe') };
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { waitMaxSec: 1, stallSec: 1, stepSlowMinSec: 1 } }));
fs.mkdirSync(path.join(root, 'Doc', 'e2e'), { recursive: true });
fs.mkdirSync(path.join(root, 'Doc', 'verify', 'TST0001'), { recursive: true });
const st = require(path.join(dir, 'orch-state')); const w = require(path.join(dir, 'orch-watch')); const ev = require(path.join(dir, 'orch-events'));
w.init(p, {}); const got = []; w.on((inc, isNew) => { if (isNew) got.push(inc); });
let ok = true; const chk = (name, cond, extra) => { console.log(cond ? 'PASS' : 'FAIL', name, extra || ''); if (!cond) ok = false; };
const me = process.pid; let ms = Date.now();
const E = (type, d) => st.apply(Object.assign({ at: '', ms: ms++, type, src: 'vm', pid: me }, d));
const rules = () => got.map(x => x.rule).join(',');
const sleep = t => new Promise(r => setTimeout(r, t));
(async () => {
  // R1: 체인 밖 프로세스 실패
  E('proc.start', { wb: 1, screen: 'TST0001', label: 'S8.verify', procId: 1, childPid: me, log: 'a.log' });
  E('proc.end', { wb: 1, screen: 'TST0001', label: 'S8.verify', procId: 1, exit: 6, why: '[FAIL] files.csv current 변형 없음', sig: ev.signature('S8.verify', '[FAIL] files.csv current 변형 없음') });
  chk('R1 프로세스 실패', got.length === 1 && got[0].rule === 'R1', rules());
  // R2: 같은 화면 같은 서명 2회째
  E('proc.start', { wb: 1, screen: 'TST0001', label: 'S8.verify', procId: 2, childPid: me, log: 'b.log' });
  E('proc.end', { wb: 1, screen: 'TST0001', label: 'S8.verify', procId: 2, exit: 6, why: '[FAIL] files.csv current 변형 없음', sig: ev.signature('S8.verify', '[FAIL] files.csv current 변형 없음') });
  chk('R2 같은 오류 반복', got.length === 2 && got[1].rule === 'R2' && got[1].repeat.same === 2, rules() + ' ' + (got[1] && got[1].title));
  // 사용자 중지 뒤 실패는 사건으로 만들지 않는다
  E('user.stop', { wb: 3 });
  E('proc.end', { wb: 3, screen: 'TST0002', label: 'X', procId: 9, exit: 1, why: 'killed', sig: 'x' });
  chk('사용자 중지 뒤 실패 제외', got.length === 2, rules());
  // 체인 안 실패: proc.end 는 건너뛰고 step.end FAIL 만 사건
  E('chain.start', { wb: 2, screen: 'TST0001', chain: 'docs', chainLabel: '문서 생성', runId: 'r1', shown: 2 });
  E('step.start', { wb: 2, screen: 'TST0001', runId: 'r1', no: 1, name: 'S3.prep', task: 'S3.prep', actor: 'script' });
  E('proc.end', { wb: 2, screen: 'TST0001', label: 'S3.prep', procId: 5, exit: 3, why: 'boom', sig: 's3' });
  const n0 = got.length;
  E('step.end', { wb: 2, screen: 'TST0001', runId: 'r1', chainLabel: '문서 생성', no: 1, name: 'S3.prep', task: 'S3.prep', actor: 'script', status: 'FAIL', exit: 3, ms_run: 5000, why: 'boom', sig: 'S3.prep | boom' });
  chk('체인 안 실패 = 단계 사건 1건', got.length === n0 + 1 && got[got.length - 1].rule === 'R1', rules());
  E('chain.end', { wb: 2, screen: 'TST0001', chain: 'docs', chainLabel: '문서 생성', runId: 'r1', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 2, scriptRan: 1, md: 'Doc/gen/TST0001/FULLRUN.md' });
  // 개선안 20261130124850_INC: 단계 실패 사건이 있는 체인 = R11 없음, R1 evidence 에 체인 결과 추가
  {
    const r1 = w.get(got[n0].id); const r11 = from => got.slice(from).filter(x => x.rule === 'R11').length;
    chk('단계 실패 사건이 있는 체인 끝 = R11 0건, R1 evidence 에 md, claudeSkipped, scriptRan', r11(n0) === 0 && got.length === n0 + 1 && r1.evidence.md === 'Doc/gen/TST0001/FULLRUN.md' && r1.evidence.claudeSkipped === 2 && r1.evidence.scriptRan === 1 && r1.evidence.runId === 'r1' && r1.status === 'open', JSON.stringify(r1.evidence));
    const end = (wb, screen, chain, runId, failNo) => E('chain.end', { wb, screen, chain, chainLabel: '문서 생성', runId, ok: false, failNo, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, md: 'm.md' });
    const fail = (wb, screen, runId, no, d) => E('step.end', Object.assign({ wb, screen, runId, chainLabel: '문서 생성', no, name: `S3.${screen}`, task: `S3.${screen}`, actor: 'script', status: 'FAIL', exit: 3, ms_run: 10, why: 'boom', sig: `S3.${screen} | boom` }, d));
    let b = got.length; end(21, 'TST0021', 'docs', 'q21', 1);
    chk('단계 FAIL 사건 없이 끝난 체인 = R11 1건', r11(b) === 1 && got.length === b + 1, rules());
    b = got.length; fail(22, 'TST0022', 'q22', 1); end(22, 'TST0022', 'docs', 'q22', 2);
    chk('failNo 가 기록된 단계와 다름 = R11 1건', r11(b) === 1 && got.length === b + 2, rules());
    b = got.length; fail(23, 'TST0023', undefined, 1); end(23, 'TST0023', 'docs', undefined, 1);
    chk('runId 없음 = R11 1건', r11(b) === 1 && got.length === b + 2, rules());
    b = got.length; fail(24, 'TST0024', 'q24', 1); end(24, 'TST0024', 'docs', 'q24', null);
    chk('failNo null = R11 1건', r11(b) === 1 && got.length === b + 2, rules());
    b = got.length; fail(25, 'TST0025', 'q25', 1, { why: 'TO-BE 화면 미개발이면 CheckList 대상 아님' }); end(25, 'TST0025', 'docs', 'q25', 1);
    chk('대상 아님 안내로 끝난 단계 = 사건 0건', got.length === b, rules());
    b = got.length; fail(26, 'TST0026', 'q26', 1, { pid: 999996 }); end(26, 'TST0026', 'docs', 'q26', 1);
    chk('끊긴 실행 알림 = R1 알림 1건, R11 0건, 알림에 md', got.length === b + 1 && got[b].rule === 'R1' && got[b].notice === true && w.get(got[b].id).evidence.md === 'm.md', rules());
    b = got.length; fail(27, 'TST0027', 'q27', 1); fail(27, 'TST0027', 'q27', 1); end(27, 'TST0027', 'docs', 'q27', 1);
    chk('같은 단계 FAIL 을 두 번 받아도 앞 사건에 md', got.length === b + 1 && w.get(got[b].id).evidence.md === 'm.md', rules());
    // events.jsonl 9424~9430 줄 순서 재현(2026-11-30 12:37 DMF0022)
    b = got.length; const c = { wb: 'J20261130_115214:DMF0022', screen: 'DMF0022', runId: 'DMF0022_1796009841815', chainLabel: '📐 UI 설계서' };
    E('chain.start', Object.assign({ chain: 'uidesign', shown: 7 }, c));
    E('step.start', Object.assign({ no: 1, name: '준비', task: 'UD.prep', actor: 'script' }, c));
    E('proc.start', Object.assign({ label: 'UI 설계서 준비', procId: 27, childPid: me, log: 'ud.log' }, c));
    E('proc.end', Object.assign({ label: 'UI 설계서 준비', procId: 27, exit: 4, server: false, stopped: false, why: '[FAIL] DMF0022 UI 캡처 없음', sig: 'UI 설계서 준비 | [FAIL] <ID> UI 캡처 없음' }, c));
    E('step.end', Object.assign({ no: 1, name: '준비', task: 'UD.prep', stepKey: 'UD.prep', actor: 'script', status: 'FAIL', exit: 4, ms_run: 614, repairs: 0, failFrom: 'run', why: '[FAIL] DMF0022 UI 캡처 없음', sig: 'UD.prep | [FAIL] <ID> UI 캡처 없음' }, c));
    E('incident', { id: 'x', rule: 'R1', screen: 'DMF0022' }); E('progress.drop', Object.assign({ why: 'normalEnd' }, c));
    E('chain.end', Object.assign({ chain: 'uidesign', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 2, scriptRan: 1, md: 'Doc/gen/DMF0022/FULLRUN.md' }, c));
    chk('DMF0022 사건 줄 순서 재현 = R1 1건, R11 0건', got.length === b + 1 && got[b].rule === 'R1' && w.get(got[b].id).evidence.md === 'Doc/gen/DMF0022/FULLRUN.md', got.slice(b).map(x => x.rule).join(','));
  }
  // R3: 소요 통계 3회 뒤 2배 초과
  for (let i = 0; i < 3; i++) E('step.end', { screen: 'TST0001', runId: 'r2', no: 1, name: 'S1.live', task: 'S1.live', actor: 'script', status: 'OK', ms_run: 10000 });
  E('step.end', { screen: 'TST0001', runId: 'r2', no: 1, name: 'S1.live', task: 'S1.live', actor: 'script', status: 'OK', ms_run: 31000 });
  chk('R3 단계 지연', got[got.length - 1].rule === 'R3', got[got.length - 1].title);
  // 개선안 20261201065648_REVIEW: R3 비교값과 새 표본 = ms_run - ms_wait(AI 자리 대기). 표본 중앙값 100초
  { const sw = d => E('step.end', Object.assign({ screen: 'TST0009', runId: 'rw', no: 1, name: 'AI 단계', task: 'S2.waitR3', actor: 'claude', status: 'OK' }, d));
    const r3 = from => got.slice(from).filter(x => x.rule === 'R3' && x.sig === 'R3|S2.waitR3|TST0009');
    for (let i = 0; i < 3; i++) sw({ ms_run: 100000 });
    let b = got.length; sw({ ms_run: 1000000, ms_wait: 900000 });
    chk('R3: ms_run 1000초, ms_wait 900초(대기 뺀 100초) = R3 없음', r3(b).length === 0, got.slice(b).map(x => x.title).join(' | '));
    b = got.length; sw({ ms_run: 1000000, ms_wait: 0 });
    const hit = r3(b); const evd = hit[0] && w.get(hit[0].id).evidence;
    chk('R3: ms_run 1000초, ms_wait 0 = R3 1건, 표본 4개 모두 100초(대기 뺀 값 저장)', hit.length === 1 && evd && evd.ms_wait === 0 && evd.ms_net === 1000000 && evd.median_ms === 100000 && evd.samples.length === 4 && evd.samples.every(x => x === 100000), JSON.stringify(evd)); }
  // R7: claude 비정상 종료
  E('claude.start', { wb: 1, screen: 'TST0001', label: '검증 보완', childPid: me });
  E('claude.end', { wb: 1, screen: 'TST0001', label: '검증 보완', exit: 1, anyOutput: false, stderrTail: 'Error: No conversation found with session ID x', log: 'c.log' });
  chk('R7 Claude 비정상 종료 · 분류', got[got.length - 1].rule === 'R7' && /세션 이어받기/.test(got[got.length - 1].title), got[got.length - 1].title);
  // R4 대기 지연 · R5 진행 없음 · R9 죽은 잠금 (tick)
  st.apply({ ms: Date.now() - 5000, type: 'wait.start', src: 'py', pid: me, kind: 'admit', screen: 'TST0003', why: 'CPU 91%' });
  fs.writeFileSync(path.join(root, 'old.log'), 'x'); const past = new Date(Date.now() - 60000); fs.utimesSync(path.join(root, 'old.log'), past, past);
  st.apply({ ms: Date.now() - 5000, type: 'proc.start', src: 'vm', pid: me, wb: 1, screen: 'TST0004', label: 'S8.checklistRun', procId: 77, childPid: me, log: 'old.log' });
  fs.writeFileSync(path.join(root, 'Doc', 'e2e', '_run.verify.TST0005.lock'), JSON.stringify({ pid: 999999, started: '2026-11-18T10:00:00', args: 'verify TST0005' }));
  w.tick();
  const rs = got.map(x => x.rule);
  chk('R4 대기 지연', rs.includes('R4')); chk('R5 진행 없음', rs.includes('R5')); chk('R9 죽은 잠금', rs.includes('R9'), JSON.stringify(got.filter(x => x.rule === 'R9').map(x => x.screen)));
  const n1 = got.length; w.tick(); chk('같은 사건 다시 만들지 않음', got.length === n1, String(got.length - n1));
  // 개선안 20261201204533_INC: wait.start 뒤 wait.update = R4 detail 은 마지막 사유, evidence 는 첫 사유와 마지막 사유, 대기 초는 wait.start 기준 그대로
  {
    const t0 = Date.now() - 20000;
    st.apply({ ms: t0, type: 'wait.start', src: 'py', pid: me, kind: 'admit', screen: 'TST0013', why: '다른 화면(SSP0005)이 방금 시작해 부하 상승 대기 중(65초 남음)' });
    st.apply({ ms: Date.now() - 1000, type: 'wait.update', src: 'py', pid: me, kind: 'admit', screen: 'TST0013', why: '실행 중 2개 · 여유 메모리 1012MB(기준 ≥3072)' });
    const ws = st.snapshot().waits.find(x => x.screen === 'TST0013');
    w.tick(); const r4 = got.filter(x => x.rule === 'R4' && x.screen === 'TST0013');
    const e4 = r4[0] && r4[0].evidence;
    chk('R4 사유 바뀜: detail = 마지막 사유', r4.length === 1 && /1012MB/.test(r4[0].detail), r4[0] && r4[0].detail);
    chk('R4 사유 바뀜: evidence 첫 사유, 마지막 사유, 바뀐 1번', e4 && /부하 상승 대기/.test(e4.why_first) && /1012MB/.test(e4.why_last) && e4.why_changes === 1, JSON.stringify(e4 && { f: e4.why_first, l: e4.why_last, n: e4.why_changes }));
    chk('R4 사유 바뀜: 대기 초 = wait.start 기준(19초 이상) 그대로', ws && ws.sec >= 19 && /부하 상승 대기/.test(ws.why) && e4 && Math.abs(e4.sec - ws.sec) <= 1 && e4.sec >= 19, JSON.stringify({ sec: ws && ws.sec, ev: e4 && e4.sec }));
    st.apply({ ms: Date.now() - 5000, type: 'wait.start', src: 'py', pid: me, kind: 'admit', screen: 'TST0014', why: 'CPU 95%' });
    w.tick(); const r4b = got.find(x => x.rule === 'R4' && x.screen === 'TST0014');
    chk('R4 사유 그대로: detail = 첫 사유, 바뀐 0번', r4b && r4b.detail === 'CPU 95%' && r4b.evidence.why_last === 'CPU 95%' && r4b.evidence.why_changes === 0, r4b && r4b.detail);
    // 개선안 20261214055503_SELF: VM 다시 로드 뒤 기록 재생(quiet)은 구독자 알림이 없어 waitWhy 가 비어 있음. 마지막 사유는 orch-state 대기 항목에서 읽음
    const tq = Date.now() - 20000;
    st.apply({ ms: tq, type: 'wait.start', src: 'py', pid: me, kind: 'admit', screen: 'TST0015', why: '다른 화면(SSP0005)이 방금 시작해 부하 상승 대기 중(65초 남음)' }, true);
    st.apply({ ms: tq + 5000, type: 'wait.update', src: 'py', pid: me, kind: 'admit', screen: 'TST0015', why: '실행 중 3개 · CPU 92%' }, true);
    st.apply({ ms: tq + 9000, type: 'wait.update', src: 'py', pid: me, kind: 'admit', screen: 'TST0015', why: '실행 중 2개 · 여유 메모리 1012MB(기준 ≥3072)' }, true);
    w.tick(); const r4q = got.filter(x => x.rule === 'R4' && x.screen === 'TST0015'); const eq = r4q[0] && r4q[0].evidence;
    chk('기록 재생 뒤 R4 detail = 마지막 사유', r4q.length === 1 && /여유 메모리 1012MB\(기준 ≥3072\)/.test(r4q[0].detail), r4q[0] && r4q[0].detail);
    chk('기록 재생 뒤 evidence why_first 첫 사유 유지, why_changes 2', eq && /부하 상승 대기 중\(65초 남음\)/.test(eq.why_first) && /1012MB/.test(eq.why_last) && eq.why_changes === 2, JSON.stringify(eq && { f: eq.why_first, l: eq.why_last, n: eq.why_changes }));
  }
  // R5: 로그 무출력 12분이어도 E2E 추적 파일이 30초 전에 바뀌었으면 사건 없음 · 추적 파일도 13분 전이면 사건 (개선안 20261119205920_INC)
  {
    const hj = path.join(root, 'tools', 'Harness', 'harness.json'); const cfg0 = fs.readFileSync(hj, 'utf8');
    fs.writeFileSync(hj, JSON.stringify({ orch: { waitMaxSec: 1, stallSec: 600, stepSlowMinSec: 1 } }));
    const at = (f, secAgo) => { const d = new Date(Date.now() - secAgo * 1000); fs.utimesSync(f, d, d); };
    fs.writeFileSync(path.join(root, 'e2e.log'), 'x'); at(path.join(root, 'e2e.log'), 720);
    const td = path.join(root, 'Doc', 'verify', 'TST0008', 'e2e', 'artifacts', '.playwright-artifacts-0', 'traces'); fs.mkdirSync(td, { recursive: true });
    const tf = path.join(td, 'recording30.trace'); fs.writeFileSync(tf, 'x'); at(tf, 30);
    st.apply({ ms: Date.now() - 900000, type: 'proc.start', src: 'vm', pid: me, wb: 1, screen: 'TST0008', label: 'S8.e2e', procId: 78, childPid: me, log: 'e2e.log' });
    const r5 = () => got.filter(x => x.rule === 'R5' && x.screen === 'TST0008');
    w.tick(); chk('R5 없음: 로그 무출력 12분 · 추적 파일 30초 전 수정', r5().length === 0, String(r5().length));
    at(tf, 780); w.tick();
    chk('R5 진행 없음: 로그 12분 · 추적 파일 13분 무변경', r5().length === 1 && r5()[0].evidence.quiet_sec >= 700 && r5()[0].evidence.quiet_sec < 760 && r5()[0].evidence.trace_quiet_sec >= 770, JSON.stringify(r5().map(x => x.evidence)));
    E('proc.end', { wb: 1, screen: 'TST0008', label: 'S8.e2e', procId: 78, exit: 0 });
    // 2026-11-27 S-Y: 감시기가 멈춘 구간(PC 절전)은 무출력 시간에서 뺌. 로그 12분 무출력 중 10분이 멈춘 구간 = 2분 → R5 없음. 로그 25분 무출력 중 10분 멈춤 = 15분 → R5
    {
      const t9 = Date.now(); w._noteSuspend(t9 - 11 * 60000, t9 - 60000);
      chk('깨어 있던 초 = 경과 - 멈춘 구간(12분 중 10분 멈춤 = 120초)', Math.round(w._awakeSec(t9 - 12 * 60000, t9)) === 120, String(w._awakeSec(t9 - 12 * 60000, t9)));
      fs.writeFileSync(path.join(root, 'e2e9.log'), 'x'); at(path.join(root, 'e2e9.log'), 720);
      st.apply({ ms: Date.now() - 900000, type: 'proc.start', src: 'vm', pid: me, wb: 1, screen: 'TST0009', label: 'S8.e2e9', procId: 79, childPid: me, log: 'e2e9.log' });
      w.tick(); chk('R5 없음: 로그 12분 무출력 중 10분이 감시기 멈춘 구간', got.filter(x => x.rule === 'R5' && x.screen === 'TST0009').length === 0);
      fs.writeFileSync(path.join(root, 'e2e10.log'), 'x'); at(path.join(root, 'e2e10.log'), 1500);
      st.apply({ ms: Date.now() - 1800000, type: 'proc.start', src: 'vm', pid: me, wb: 1, screen: 'TST0010', label: 'S8.e2e10', procId: 80, childPid: me, log: 'e2e10.log' });
      w.tick(); { const r = got.filter(x => x.rule === 'R5' && x.screen === 'TST0010'); chk('R5 진행 없음: 로그 25분 무출력 중 멈춘 구간 10분 뺀 15분', r.length === 1 && r[0].evidence.log_quiet_sec >= 880 && r[0].evidence.log_quiet_sec < 920, JSON.stringify(r.map(x => x.evidence))); }
      E('proc.end', { wb: 1, screen: 'TST0009', label: 'S8.e2e9', procId: 79, exit: 0 }); E('proc.end', { wb: 1, screen: 'TST0010', label: 'S8.e2e10', procId: 80, exit: 0 });
    }
    fs.writeFileSync(hj, cfg0);
  }
  // 같은 죽은 잠금이 60분 안에 3회 = R9 2건(삭제만) + 묶음 사건 R2 1건 · 4회째는 같은 사건의 횟수만 (VMO 개선안 20261119193539_REVIEW_3)
  {
    const lf = path.join(root, 'Doc', 'e2e', '_run.dbwin.TST0007.lock'); const b0 = got.length;
    const put = pid => fs.writeFileSync(lf, JSON.stringify({ pid, started: '2026-11-19 18:00:00', args: 'TST0007 --only R1', ppid: 4321, parent: 'cmd.exe', chain: 'cmd.exe:4321>Code.exe:100' }));
    for (const pid of [999991, 999992, 999993]) { put(pid); w.tick(); fs.unlinkSync(lf); const last = got[got.length - 1]; if (last.rule === 'R9') w.update(last.id, { status: 'resolved' }, { by: 'test', what: '삭제' }); }
    const add3 = got.slice(b0).map(x => `${x.rule}:${x.screen}`).join(',');
    chk('같은 죽은 잠금 3회 = R9 2건 + R2 1건', add3 === 'R9:TST0007,R9:TST0007,R2:TST0007', add3);
    const r2 = got[got.length - 1];
    chk('묶음 사건에 횟수 · 부모 프로세스 · 인자 · 시작~감지 간격', /3회/.test(r2.title) && /부모 cmd\.exe\(4321\)/.test(r2.detail) && /인자 TST0007 --only R1/.test(r2.detail) && /시작~감지 \d+초/.test(r2.detail) && r2.evidence.occurrences.length === 3 && r2.evidence.deadLock.file === 'Doc/e2e/_run.dbwin.TST0007.lock', r2.detail.split('\n')[0]);
    put(999994); w.tick(); fs.unlinkSync(lf);
    const r2b = w.get(r2.id); chk('4회째 = 새 사건 없이 같은 사건 횟수와 제목 갱신', got.length === b0 + 3 && r2b.count === 2 && /4회/.test(r2b.title) && r2b.evidence.occurrences.length === 4, `${got.length - b0}건 · count ${r2b.count} · ${r2b.title}`);
  }
  // R10: CheckList 연속 2회 같은 행 집합 · R11(checklist, Claude 0)
  const vd = path.join(root, 'Doc', 'verify', 'TST0001');
  const res = started => fs.writeFileSync(path.join(vd, 'run_verify.result.json'), JSON.stringify({ started, summary: { FAIL: 2, '판정필요': 0, '미검증': 1 }, issues: [{ id: 'V-1', class: 'D6' }, { id: 'V-2', class: 'A1' }] }));
  res('2026-11-19 10:00:00');
  E('chain.end', { wb: 1, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c1', ok: true, claudeRan: 1, claudeSkipped: 0, scriptRan: 2 });
  const n2 = got.length;
  res('2026-11-19 11:00:00');
  E('chain.end', { wb: 1, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c2', ok: true, claudeRan: 0, claudeSkipped: 1, scriptRan: 1 });
  const add = got.slice(n2).map(x => x.rule);
  chk('R10 CheckList 판정 정체', add.includes('R10'), add.join(','));
  chk('R11 CheckList Claude 0', add.includes('R11'));
  // 작업 목록 중지(job-runner stop) = user.stop(wb '작업ID:화면') 뒤 step.end FAIL, CheckList chain.end 는 R1, R11 사건 없음 (개선안 20261120003742_INC)
  {
    const jwb = 'J20261120_003243:TST0001'; const n3 = got.length;
    E('user.stop', { wb: jwb, screen: 'TST0001', job: 'J20261120_003243' });
    E('step.end', { wb: jwb, screen: 'TST0001', runId: 'c3', chainLabel: '🔎 CheckList', no: 1, name: 'S8.checklistRun', task: 'S8.checklistRun', actor: 'script', status: 'FAIL', exit: 1, ms_run: 5000, why: 'killed', sig: 'S8.checklistRun | killed' });
    res('2026-11-19 12:00:00');
    E('chain.end', { wb: jwb, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c3', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 1, scriptRan: 1 });
    const add3 = got.slice(n3).map(x => x.rule);
    chk('작업 목록 중지 뒤 R1, R11 0건', !add3.includes('R1') && !add3.includes('R11'), add3.join(',') || '0건');
  }
  // 작업 목록 중지(user.stop) 뒤 chain.end(ms_run 포함) = R11 0건 · 체인 시작보다 앞선 결과(started)로 chain.end = R11 0건 · 체인 시작 뒤 결과 = R11 (개선안 20261120003909_INC)
  {
    const two = n => String(n).padStart(2, '0'); const loc = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
    const resN = (started, fail) => fs.writeFileSync(path.join(vd, 'run_verify.result.json'), JSON.stringify({ started, summary: { FAIL: fail, '판정필요': 0, '미검증': 1 }, issues: [{ id: `V-${started}`, class: 'D6' }] }));
    const r11 = from => got.slice(from).filter(x => x.rule === 'R11').length;
    const jwb4 = 'J20261120_003909:TST0001'; const n4 = got.length;
    resN(loc(Date.now() - 10000), 3);
    E('user.stop', { wb: jwb4, screen: 'TST0001', job: 'J20261120_003909', ms: Date.now() });
    E('chain.end', { wb: jwb4, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c4', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, ms: Date.now(), ms_run: 60000 });
    chk('user.stop 뒤 chain.end = R11 0건', r11(n4) === 0, String(r11(n4)));
    // 개선안 20261120042738_INC: 체인 시작보다 이른 결과(ts) = R11 없음 · R10 없음 · checklist_prev 그대로(1단계 실패는 R1 이 맡음)
    for (const x of got.filter(x => x.rule === 'R11')) w.update(x.id, { status: 'resolved' }, { by: 'test', what: '새 사건 확인용 종료' });
    const prevF = path.join(p.vibeDir, 'orch', 'checklist_prev', 'TST0001.json'); const prev0 = fs.readFileSync(prevF, 'utf8'); const prevJ = JSON.parse(prev0);
    fs.writeFileSync(path.join(vd, 'run_verify.result.json'), JSON.stringify({ started: '2026-11-19 16:00:00', ts: '2026-11-19T16:35:20', summary: { FAIL: 29, '판정필요': 0, '미검증': prevJ.unverified }, issues: prevJ.issues.map(s => { const [i, c] = s.split('|'); return { id: i, class: c }; }) }));
    const n5 = got.length;
    E('chain.end', { wb: 5, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c5', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, ms: Date.now(), ms_run: 60000 });
    const add5 = got.slice(n5);
    chk('체인 시작보다 이전 ts의 결과 파일이면 R11 없음 · R10 없음 · checklist_prev 그대로', r11(n5) === 0 && !add5.some(x => x.rule === 'R10') && fs.readFileSync(prevF, 'utf8') === prev0, add5.map(x => x.rule).join(',') || '0건');
    for (const x of got.filter(x => x.rule === 'R11')) w.update(x.id, { status: 'resolved' }, { by: 'test', what: '새 사건 확인용 종료' }); // 같은 서명 열린 사건이 있으면 새로 만들지 않으므로 닫는다
    const n6 = got.length;
    resN(loc(Date.now() - 30000), 5);
    E('chain.end', { wb: 6, screen: 'TST0001', chain: 'checklist', chainLabel: '🔎 CheckList', runId: 'c6', ok: true, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, ms: Date.now(), ms_run: 60000 });
    chk('체인 시작 뒤 결과로 chain.end = R11 1건', r11(n6) === 1, String(r11(n6)));
  }
  // 개선안 20261130232852_INC: 이번 체인의 해소 원장 열린 행 0 = R11 없음. 열린 행 있음, 지난 원장, 원장 없음, 체인 실패 = 종전대로 R11
  //   chain.end 값 = 2026-11-30 23:14:03 SCP0005(ms_run 3984002, okN 2, 건너뜀 1), 원장 = at 체인 끝 140초 전, open 0, open_ai 5, total 9
  {
    const two = n => String(n).padStart(2, '0'); const loc = t => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
    const run = 3984002;
    const one = (screen, wl, d) => {
      const vdW = path.join(root, 'Doc', 'verify', screen); fs.mkdirSync(vdW, { recursive: true }); const now = Date.now();
      fs.writeFileSync(path.join(vdW, 'run_verify.result.json'), JSON.stringify({ started: loc(now - run + 60000), ts: loc(now - 150000), summary: { FAIL: 55, '판정필요': 0, '미검증': 4 }, issues: [{ id: 'V-1', class: 'D6' }] }));
      if (wl) fs.writeFileSync(path.join(vdW, 'unverified_worklist.json'), JSON.stringify({ base: loc(now - run + 60000), round: 0, menu_id: screen, at: loc(now - wl.ago), total: 9, open: wl.open, open_ai: 5, closed: 0 }));
      const b = got.length;
      E('chain.end', Object.assign({ wb: `J20261130_220739:${screen}`, screen, chain: 'checklist', chainLabel: '🔎 CheckList 전체기능 재점검', runId: `${screen}_w`, ok: true, failNo: null, okN: 2, repairs: 0, hold: 0, claudeRan: 0, claudeSkipped: 1, scriptRan: 2, stopped: false, ms: now, ms_run: run }, d));
      return got.slice(b).map(x => x.rule).join(',');
    };
    const prevOf = s => fs.existsSync(path.join(p.vibeDir, 'orch', 'checklist_prev', `${s}.json`));
    let r = one('TST0031', { ago: 140000, open: 0 }); chk('① 원장 open 0, at 체인 시작 뒤 = R11 0건 · checklist_prev 갱신', r === '' && prevOf('TST0031'), r || '0건');
    r = one('TST0032', { ago: 140000, open: 2 }); chk('② 원장 open 2 = R11 1건', r === 'R11', r);
    r = one('TST0033', { ago: run + 60000, open: 0 }); chk('③ 원장 at 이 체인 시작보다 앞섬 = R11 1건', r === 'R11', r);
    r = one('TST0034', null); chk('④ 원장 없음 = R11 1건', r === 'R11', r);
    r = one('TST0035', { ago: 140000, open: 0 }, { ok: false, failNo: 2 }); chk('⑤ ok false, open 0 = R11 1건', r === 'R11', r);
  }
  // VS Code 종료(dispose) = 두 화면 user.stop(why vscode.dispose) 뒤 step.end FAIL([FAIL] 줄), chain.end = R1, R2, R11 0건 · 반복 이력 0건 (개선안 20261120005403_INC)
  {
    const sigH = () => { try { return JSON.parse(fs.readFileSync(path.join(p.vibeDir, 'orch', 'sig_history.json'), 'utf8')); } catch { return {}; } };
    const jid = 'J20261120_003352'; const nD = got.length;
    for (const scr of ['TST0012', 'TST0013']) E('user.stop', { wb: `${jid}:${scr}`, screen: scr, job: jid, by: 'VS Code 종료', why: 'vscode.dispose', ms: Date.now() });
    for (const scr of ['TST0012', 'TST0013']) {
      const wbD = `${jid}:${scr}`;
      E('step.end', { wb: wbD, screen: scr, runId: `d-${scr}`, chainLabel: '🔎 CheckList', no: 1, name: 'S8.checklistRun', task: 'S8.checklistRun', actor: 'script', status: 'FAIL', exit: 1, ms_run: 5000, why: '[FAIL] 중지됨', sig: 'S8.checklistRun | [FAIL] 중지됨' });
      E('chain.end', { wb: wbD, screen: scr, chain: 'checklist', chainLabel: '🔎 CheckList', runId: `d-${scr}`, ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, ms: Date.now(), ms_run: 60000 });
    }
    const addD = got.slice(nD).map(x => x.rule);
    chk('VS Code 종료(dispose) 뒤 두 화면 FAIL = R1, R2, R11 0건 · 반복 이력 0건', addD.length === 0 && !sigH()['S8.checklistRun | [FAIL] 중지됨'], addD.join(',') || '0건');
  }
  // 끝 기록의 중지 표시(stopped:true)만 있고 user.stop 없음 = proc.end, step.end FAIL, chain.end 에 R1, R11 0건 (개선안 20261120131344_SELF)
  {
    const nS = got.length;
    E('proc.end', { wb: 14, screen: 'TST0014', label: 'S8.solo', procId: 140, exit: 1, why: 'stopped', sig: 'S8.solo | stopped', stopped: true });
    E('chain.start', { wb: 15, screen: 'TST0015', chain: 'docs', chainLabel: '문서 생성', runId: 's15', shown: 2 });
    E('step.end', { wb: 15, screen: 'TST0015', runId: 's15', chainLabel: '문서 생성', no: 1, name: 'S3.stop', task: 'S3.stop', actor: 'script', status: 'FAIL', exit: 1, ms_run: 1000, why: 'stopped', sig: 'S3.stop | stopped', stopped: true });
    E('chain.end', { wb: 15, screen: 'TST0015', chain: 'docs', chainLabel: '문서 생성', runId: 's15', ok: false, failNo: 1, claudeRan: 0, claudeSkipped: 1, scriptRan: 1, stopped: true });
    const addS = got.slice(nS).map(x => x.rule);
    chk('stopped:true 끝 기록(user.stop 없음) = R1, R11 0건', !addS.includes('R1') && !addS.includes('R11'), addS.join(',') || '0건');
  }
  // 같은 runId·단계 step.end FAIL 2번 = R1 1건, R2 없음 · init 이전 ms 의 step.end FAIL = 사건 0건 · 끝난 VM pid 의 FAIL = 반복 집계 제외 (개선안 20261120005059_INC)
  {
    const sigH = () => { try { return JSON.parse(fs.readFileSync(path.join(p.vibeDir, 'orch', 'sig_history.json'), 'utf8')); } catch { return {}; } };
    const n7 = got.length; const fd = { wb: 7, screen: 'TST0009', runId: 'rd1', chainLabel: '중복', no: 2, name: 'S8.dup', task: 'S8.dup', actor: 'script', status: 'FAIL', exit: 1, ms_run: 1000, why: 'dup', sig: 'S8.dup | dup' };
    E('step.end', fd); E('step.end', fd);
    const add7 = got.slice(n7).map(x => x.rule);
    const inc7 = got.slice(n7).find(x => x.rule === 'R1');
    chk('같은 runId step.end FAIL 2번 = R1 1건 · R2 없음', add7.join(',') === 'R1' && w.get(inc7.id).count === 1 && (sigH()['S8.dup | dup'] || []).length === 1, `${add7.join(',')} · count ${inc7 && w.get(inc7.id).count} · 이력 ${(sigH()['S8.dup | dup'] || []).length}`);
    const n8 = got.length;
    st.apply({ at: '', ms: w.health().initMs - 1000, type: 'step.end', src: 'vm', pid: me, wb: 8, screen: 'TST0010', runId: 'old1', chainLabel: '이전', no: 1, name: 'S8.old', task: 'S8.old', actor: 'script', status: 'FAIL', exit: 1, ms_run: 1000, why: 'old', sig: 'S8.old | old' });
    chk('init 이전 ms 의 step.end FAIL = 사건 0건', got.length === n8 && !sigH()['S8.old | old'], String(got.length - n8));
    const n9 = got.length;
    for (const r of ['cut1', 'cut2']) E('step.end', { wb: 9, screen: 'TST0011', runId: r, chainLabel: '끊김', no: 1, name: 'S8.cut', task: 'S8.cut', actor: 'script', status: 'FAIL', exit: 1, ms_run: 1000, why: 'cut', sig: 'S8.cut | cut', pid: 999996 });
    const add9 = got.slice(n9).map(x => x.rule);
    chk('끝난 VM pid 의 FAIL 2건 = R2 없음 · 이력 0건', !add9.includes('R2') && !sigH()['S8.cut | cut'], `${add9.join(',')} · 이력 ${(sigH()['S8.cut | cut'] || []).length}`);
  }
  // 개선안 20261130114223_SELF: claude.end 의 중지 주체와 끊긴 실행. 값 = events.jsonl:3222~3223(2026-11-23 18:46:37, 창 종료)
  {
    const C = d => E('claude.end', Object.assign({ exit: 1, ms_run: 14617, anyOutput: true, resultError: false, session: '64c0cd78', stderrTail: '', log: 'wb.log', source: 'prompt', label: '', childPid: 11208, harness: true, runId: '' }, d));
    let b = got.length;
    E('claude.end', { childPid: 16372, wb: 40, screen: '', source: 'orch', label: '사용자 지적 학습', exit: 1, ms_run: 53691, anyOutput: false, hasResult: false, lastType: 'assistant', stoppedBy: 'VS Code 종료', stderrTail: '' });
    C({ wb: 41, screen: 'TST0041', stoppedBy: 'VS Code 종료' });
    chk('중지 주체 있는 claude.end exit 1 = 사건 0건', got.length === b, got.slice(b).map(x => x.rule).join(',') || '0건');
    b = got.length; C({ wb: 42, screen: 'TST0042', stoppedBy: '', pid: 999996 });
    chk('주인 없는 claude.end exit 1 = 알림 1건, 열린 사건 0건', got.length === b + 1 && got[b].notice === true && got[b].reload === 'cut' && got[b].status === 'resolved', got.slice(b).map(x => `${x.rule} ${x.status} ${x.title}`).join(','));
    b = got.length; C({ wb: 43, screen: 'TST0043', stoppedBy: '' });
    chk('중지 주체 없는 claude.end exit 1 = R7 1건', got.length === b + 1 && got[b].rule === 'R7' && got[b].status === 'open' && !got[b].notice, got.slice(b).map(x => `${x.rule} ${x.status}`).join(','));
    b = got.length; C({ wb: 44, screen: '', source: 'orch', stoppedBy: '', hasResult: true, resultError: false, afterResultKill: true, lastType: 'keep_alive' });
    chk('정상 결과 뒤 VMO 가 끊은 claude.end exit 1 = 사건 0건(12-10)', got.length === b, got.slice(b).map(x => x.rule + ' ' + x.title).join(','));
    b = got.length; C({ wb: 45, screen: '', source: 'orch', stoppedBy: '', hasResult: true, resultError: true, afterResultKill: true });
    chk('오류 결과 뒤 끊긴 claude.end exit 1 = R7 1건', got.length === b + 1 && got[b].rule === 'R7', got.slice(b).map(x => x.rule).join(',') || '0건');
    // 개선안 20261205142606_INC: 값 = events.jsonl:26158(2026-12-05 13:05:20, 개선안 반영 NSCM 회귀 게이트 1~6 측정). pid 는 주인 없는 실행 알림 판정을 피하려고 뺌. 원래 screen '' 는 앞 표본(wb 45)의 같은 서명 사건과 겹쳐 중복 방지에 걸리므로 TST0158 로 둠
    const R26158 = { wb: 0, screen: 'TST0158', source: 'orch', label: '개선안 반영 NSCM 회귀 게이트 1~6 측정', exit: 1, ms_run: 413047, anyOutput: true, hasResult: true, lastType: 'keep_alive', stoppedBy: '', resultError: false, session: 'fdeef246', stderrTail: '', timedOut: false };
    b = got.length; C(Object.assign({}, R26158, { afterResultKill: true }));
    chk('26158행 값(결과 받은 뒤 VMO 가 끊음) = R7 0건', got.length === b, got.slice(b).map(x => x.rule + ' ' + x.title).join(',') || '0건');
    b = got.length; C(Object.assign({}, R26158, { afterResultKill: false }));
    chk('26158행 값에 afterResultKill false = R7 1건', got.length === b + 1 && got[b].rule === 'R7', got.slice(b).map(x => x.rule).join(',') || '0건');
  }
  // 저장·조회·상태 변경
  const all = w.list(); chk('사건 파일 저장', all.length === got.length, `${all.length}/${got.length}`);
  const u = w.update(got[0].id, { status: 'resolved' }, { by: 'test', what: '확인' }); chk('사건 상태 변경·조치 기록', u && u.status === 'resolved' && u.actions.length === 1);
  // 2026-11-26 개선안 20261126164446_VISION: Source Backup push 실패 = 원인 분류(HTTP 코드, 거부 사유) + 다음 행동, 사람 확인 줄, 보인 시각 기록
  { const lf = path.join(root, '.vibe', 'push.log'); fs.writeFileSync(lf, 'error: RPC failed; HTTP 500 curl 22 The requested URL returned error: 500\nsend-pack: unexpected disconnect while reading sideband packet\nfatal: the remote end hung up unexpectedly\nEverything up-to-date\n');
    const inc = w.raise('R1', { title: '⬆️ Source Backup 3/3 push 실패 (exit 1)', sig: '⬆️ Source Backup 3/3 push | send-pack', detail: 'send-pack: unexpected disconnect', evidence: { log: lf, exit: 1 } });
    const pi = w.get(inc.id).pushInfo || {};
    chk('push 실패 사건: 원인 분류 server, HTTP 500, 거부 사유 1줄, 다음 행동', pi.kind === 'server' && pi.http === 500 && /HTTP 500/.test(pi.reason) && /Source Backup 다시 실행/.test(pi.next), JSON.stringify(pi));
    chk('push 거부 분류(non-fast-forward)', w.pushCause(' ! [rejected] main -> main (fetch first)\nerror: failed to push some refs').kind === 'rejected');
    chk('원인 못 찾음 = unknown(추정 안 함)', w.pushCause('exit 1').kind === 'unknown');
    w.update(inc.id, { status: 'need-user' }, { by: 'VMO', what: '사용자 확인 필요' });
    const top = w.needUserTop(); const row = top.find(x => x.id === inc.id) || {};
    chk('사람 확인 줄: 사건 1줄에 원인과 HTTP 응답, 다음 행동 1줄', /원격 서버 오류 응답 HTTP 500/.test(row.line) && /Source Backup 다시 실행/.test(row.next) && !row.shownAt, JSON.stringify(row));
    const m1 = w.markShown([inc.id]); const s1 = w.get(inc.id).shownAt; const m2 = w.markShown([inc.id]);
    chk('보인 시각 기록 = 처음 1번만', m1.length === 1 && !!s1 && m2.length === 0 && w.get(inc.id).shownAt === s1 && w.needUserTop().find(x => x.id === inc.id).shownAt === s1);
    const other = w.raise('R1', { title: 'S8.verify 실패', sig: 'other|x', screen: 'TST0009' });
    chk('push 사건이 아니면 원인 분류 없음', !w.get(other.id).pushInfo && w.pushInfoOf(w.get(other.id)) === null);
    got.length = 0; }
  // 개선안 20261209171142_SELF: dedupeNotice 알림(R18)은 dedupeMin 안 같은 알림에 횟수만 더함. dedupeNotice 없는 알림은 종전대로 새 파일
  { const files = sig => w.list().filter(x => x.sig === sig);
    const R = () => w.raise('R18', { notice: true, dedupeNotice: true, sig: 'R18|orphan', title: '부모가 끝난 프로세스 1건', detail: 'pid 1' });
    const a = R(); const b2 = R(); const f1 = files('R18|orphan');
    chk('dedupeNotice 알림 2회 = 파일 1개, count 2', f1.length === 1 && a.id === b2.id && w.get(a.id).count === 2 && w.get(a.id).status === 'resolved', `${f1.length} count ${w.get(a.id).count}`);
    const old = w.list().find(x => x.id === a.id); const j = JSON.parse(fs.readFileSync(old.file, 'utf8')); j.ms = Date.now() - ((w.DEF.dedupeMin || 30) + 1) * 60000; fs.writeFileSync(old.file, JSON.stringify(j));
    const c = R(); const f2 = files('R18|orphan');
    chk('dedupeMin 지난 뒤 dedupeNotice 알림 = 새 파일', f2.length === 2 && c.id !== a.id && w.get(c.id).count === 1, `${f2.length}`);
    const N = () => w.raise('R16', { notice: true, sig: 'R16|x', title: 'FE CPU 알림' }); const n1 = N(); const n2 = N();
    chk('dedupeNotice 없는 같은 sig 알림 2회 = 파일 2개', files('R16|x').length === 2 && n1.id !== n2.id, `${files('R16|x').length}`);
    // 개선안 20261204193036_REVIEW: 같은 PID 묶음(순서 무관)이면 횟수만, 묶음이 바뀌면 새 파일
    const P = pids => w.raise('R18', { notice: true, dedupeNotice: true, sig: 'R18|dup', title: '중복 프로세스', evidence: { pids } });
    const p1 = P([11, 12]); const p2 = P([12, 11]);
    chk('같은 PID 묶음 알림 2회 = 파일 1개, count 2', files('R18|dup').length === 1 && p1.id === p2.id && w.get(p1.id).count === 2, `${files('R18|dup').length}`);
    const p3 = P([11, 13]);
    chk('PID 묶음이 바뀐 알림 = 새 파일', files('R18|dup').length === 2 && p3.id !== p1.id && w.get(p3.id).count === 1, `${files('R18|dup').length}`);
    got.length = 0; }
  // 개선안 20261202100407_REVIEW_2: 체인 실행 중 5173 꺼짐 → 2초 뒤 켜짐 = 그 자리에서 사건 resolved, 기록 '꺼짐 2초'. acting 사건, 다른 포트, listen 사건은 그대로
  { const SV = (port, state, prev, msAt) => E('server.state', { port, name: 'NSCM FE', state, prev, owner: 'vm', source: 'poll', ms: msAt });
    E('chain.start', { wb: 60, screen: 'TST0060', chain: 'docs', chainLabel: '문서 생성', runId: 'sv60', shown: 2 });
    const t0 = Date.now(); const b = got.length; SV(5173, 'down', 'up', t0);
    const inc = got.slice(b).find(x => x.rule === 'R6' && x.sig === 'R6|down|5173');
    SV(5173, 'up', 'down', t0 + 2000); const r = inc && w.get(inc.id); const last = r && r.actions[r.actions.length - 1];
    chk('5173 꺼짐 → 2초 뒤 켜짐 = 사건 resolved, 기록 꺼짐 2초', !!inc && r.status === 'resolved' && r.downSec === 2 && /포트 5173 응답 회복\(꺼짐 2초\)/.test(last && last.what), r ? `${r.status} ${last && last.what}` : '사건 없음');
    SV(5174, 'down', 'up', t0 + 3000); const a = got.find(x => x.sig === 'R6|down|5174'); w.update(a.id, { status: 'acting' }, { by: 'test', what: '재기동 중' });
    SV(5174, 'up', 'down', t0 + 4000); chk('acting 사건은 켜짐 이벤트로 닫지 않음', w.get(a.id).status === 'acting', w.get(a.id).status);
    const L = w.raise('R6', { screen: '', sig: 'R6|listen|5175', title: 'listen' }); SV(5175, 'up', 'down', t0 + 5000);
    chk('R6 listen 사건은 대상 아님', w.get(L.id).status === 'open', w.get(L.id).status);
    E('chain.end', { wb: 60, screen: 'TST0060', chain: 'docs', chainLabel: '문서 생성', runId: 'sv60', ok: true, claudeRan: 1, claudeSkipped: 0, scriptRan: 1 });
    got.length = 0; }
  // 개선안 20261201220608_INC: 검사기 보완 순서 대기(enginefix)는 잠금 주인 화면 체인이 있고 잠금 60분 이내면 R4 없음(사건 20261201_215920_R4_SCP0028 재현)
  { const lf = path.join(root, 'Doc', 'verify', '_engine_fix.lock');
    const L = (screen, minAgo) => fs.writeFileSync(lf, JSON.stringify({ screen, at: 'x', pid: 1, ts: Date.now() / 1000 - minAgo * 60 }));
    const W = (screen, kind) => st.apply({ ms: Date.now() - 5000, type: 'wait.start', src: 'py', pid: me, kind: kind || 'enginefix', screen, blocker: 'SSP0014', why: '검사기 보완 순서 대기' });
    const WE = (screen, kind) => st.apply({ ms: Date.now(), type: 'wait.end', src: 'py', pid: me, kind: kind || 'enginefix', screen });
    const CS = (screen, runId) => E('chain.start', { wb: runId, screen, chain: 'verify', chainLabel: 'CheckList', runId, shown: 5 });
    const CE = (screen, runId) => E('chain.end', { wb: runId, screen, chain: 'verify', chainLabel: 'CheckList', runId, ok: true, claudeRan: 1, claudeSkipped: 0, scriptRan: 1 });
    const r4 = s => got.filter(x => x.rule === 'R4' && x.screen === s);
    CS('SSP0014', 'ef14');
    L('SSP0014', 41); W('SCP0028'); w.tick(); w.tick();
    chk('v1 enginefix SCP0028, 잠금 SSP0014 41분, SSP0014 체인 있음 = R4 0건', r4('SCP0028').length === 0, String(r4('SCP0028').length)); WE('SCP0028');
    L('SSP0099', 41); W('SCP0081'); w.tick();
    chk('v2 주인 SSP0099 체인 없음 = R4 1건, evidence 에 주인, 잠금 시각', r4('SCP0081').length === 1 && r4('SCP0081')[0].evidence.enginefix.owner === 'SSP0099' && r4('SCP0081')[0].evidence.enginefix.lock_at === 'x', JSON.stringify(r4('SCP0081').map(x => x.evidence.enginefix))); WE('SCP0081');
    L('SSP0014', 61); W('SCP0082'); w.tick();
    chk('v2 잠금 61분 = R4 1건', r4('SCP0082').length === 1, JSON.stringify(r4('SCP0082').map(x => x.evidence.enginefix))); WE('SCP0082');
    fs.unlinkSync(lf); W('SCP0083'); w.tick();
    chk('v2 잠금 파일 없음 = R4 1건', r4('SCP0083').length === 1 && r4('SCP0083')[0].evidence.enginefix.why === '잠금 파일 없음', JSON.stringify(r4('SCP0083').map(x => x.evidence.enginefix))); WE('SCP0083');
    fs.writeFileSync(lf, '{broken'); W('SCP0087'); w.tick();
    chk('잠금 파일 읽기 실패 = R4 1건', r4('SCP0087').length === 1 && r4('SCP0087')[0].evidence.enginefix.why === '잠금 파일 읽기 실패', JSON.stringify(r4('SCP0087').map(x => x.evidence.enginefix))); WE('SCP0087');
    L('SSP0014', 41); W('SCP0084', 'admit'); w.tick();
    chk('v2 같은 조건의 kind admit = R4 1건, enginefix 근거 없음', r4('SCP0084').length === 1 && !r4('SCP0084')[0].evidence.enginefix, String(r4('SCP0084').length)); WE('SCP0084', 'admit');
    CS('SSP0005', 'ef05'); L('SSP0005', 5); W('SCP0085'); w.tick();
    chk('v3 주인이 SSP0005 로 바뀐 뒤 체인 있음(blocker SSP0014) = R4 0건', r4('SCP0085').length === 0, String(r4('SCP0085').length)); WE('SCP0085'); CE('SSP0005', 'ef05');
    L('SSP0014', 41); W('SCP0086'); w.tick();
    const before = r4('SCP0086').length; CE('SSP0014', 'ef14'); w.tick();
    chk('v4 주인 체인 진행 중 0건 → 체인 끝난 뒤 tick = R4 1건', before === 0 && r4('SCP0086').length === 1, `${before} → ${r4('SCP0086').length}`); WE('SCP0086');
    try { fs.unlinkSync(lf); } catch { } }
  // 개선안 20261209230924_SELF: tick 의 로그 읽기를 VMO 엔진에서. fileFacts 는 root 인자로 읽고, 엔진 호출 결과가 확장에서 읽은 값과 같음
  { const fd = path.join(root, 'ff_logs'); fs.mkdirSync(fd, { recursive: true }); fs.writeFileSync(path.join(fd, 'a.log'), '화면 진입 실패로 처리\n화면 진입 실패로 처리\n화면 진입 실패로 처리\n');
    const loc = w.fileFacts({ root, logs: ['ff_logs/a.log', 'ff_logs/none.log'], screens: ['TST0001'] });
    chk('fileFacts 진입 실패 3회, 없는 로그 0회, 수정 시각 null', loc.open['ff_logs/a.log'] === 3 && loc.open['ff_logs/none.log'] === 0 && loc.mtime['ff_logs/a.log'] > 0 && loc.mtime['ff_logs/none.log'] === null && loc.trace.TST0001 === 0, JSON.stringify(loc));
    const eng = require(path.join(dir, 'vmo-engine.js')); eng.enable(true);
    let fv = null; try { fv = await eng.call({ module: 'orch-watch.js', fn: 'fileFacts', args: [{ root, logs: ['ff_logs/a.log'], screens: [] }] }, { timeoutMs: 30000 }); } catch (e) { fv = { err: e.message }; }
    eng.enable(false);
    chk('엔진 fileFacts = 확장 값과 같음(3회)', fv && fv.open && fv.open['ff_logs/a.log'] === 3 && fv.mtime['ff_logs/a.log'] === loc.mtime['ff_logs/a.log'], JSON.stringify(fv)); }
  console.log('사건 목록:'); for (const x of w.list().reverse()) console.log('  ', x.rule, x.screen || '-', '|', x.title);
  w.dispose(); st.dispose(); await sleep(50);
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
