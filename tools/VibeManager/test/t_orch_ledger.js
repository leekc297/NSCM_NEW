// VMO 개입 장부 · 사후 검증 · 오판 자동 처리 · 관찰 모드 · S14(2026-11-20 플랜 vm-ui-snug-mountain J1~J4)
//   사고 재현: 16:06:50 R14 가 재개된 SCP0028 체인(중지 14:56:34 뒤 14:58:16 시작)을 멈춤 → 사후 검증이 오판으로 판정해야 함
//   오판 뒤: 재개 기록 되살림 · VMW 작업 재개 가능 · 원 사건 falsePositive · 사건 R15 · 개선안(self, fix) · R14 관찰 모드(자가 복구 안 함) · 개선안 반영 완료면 해제
//   사용: node test/t_orch_ledger.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-')); const vibeDir = path.join(root, '.vibe');
fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { checkDelayMin: 0, agentEnabled: false, rerunAfterFix: 'none' } })); // 앞 경우 = 수행 없음 · 뒤 ⑩-2 = 재수행
const p = { root, vibeDir };
const st = require(path.join(dir, 'orch-state')); const watch = require(path.join(dir, 'orch-watch')); const L = require(path.join(dir, 'orch-ledger')); const heal = require(path.join(dir, 'orch-heal'));
watch.init(p, { noReloadSweep: true });
const props = {}; const added = []; const restored = []; let evs = [];
const improve = { add: (o, src) => { const id = `P${added.length + 1}`; added.push(Object.assign({ id, src }, o)); props[id] = { id, status: 'pending' }; return { id }; }, get: id => props[id] || null };
const started = []; const jobRunner = { restoreInterrupted: (job, screen, why) => { restored.push({ job, screen, why }); return true; }, stopScreen: () => ({}), start: job => { started.push(job); return true; } };
L.init({ paths: () => p, watch, state: st, improve, jobRunner, events: () => evs, serverSvc: { stateList: () => [{ port: 8080, state: 'up' }, { port: 5173, state: 'down' }] } });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const rowOf = id => L.readAll().find(r => r.id === id);
(async () => {
  const now = Date.now();
  // ① 사고 재현: 중지 14:56:34, 멈춘 체인은 그 뒤 14:58:16 시작(재개)
  const stopMs = now - 70 * 60000; const startMs = stopMs + 102000; const runId = `SCP0028_${startMs}`;
  const inc = watch.raise('R14', { screen: 'SCP0028', sig: `R14|J1:SCP0028|${runId}`, title: '중지 뒤 계속 실행. SCP0028', evidence: { wb: 'J1:SCP0028', job: 'J1', runId, stopMs } });
  const prog = { runId, screen: 'SCP0028', chainId: 'checklist', label: 'CheckList', steps: 6, sig: '6:x', cur: 1, res: [{ no: 1, status: 'OK' }], job: 'J1', wb: 'J1:SCP0028', t0: startMs };
  const id1 = L.note({ kind: 'stop', rule: 'R14', inc: inc.id, screen: 'SCP0028', job: 'J1', runId, target: 'J1:SCP0028', by: 'VMO 자가 복구', premise: { key: 'chainStartedBeforeStop', runId, stopMs }, undo: { how: 'resume', prog } });
  chk('개입 1건 = 장부 1줄', !!id1 && L.readAll().length === 1 && rowOf(id1).check.verdict === '', JSON.stringify(rowOf(id1) && rowOf(id1).check));
  const t1 = L.tick(Date.now() + 1000);
  chk('사후 검증 = 오판(체인이 중지 뒤 시작)', t1.checked === 1 && t1.falses === 1 && rowOf(id1).check.verdict === 'false' && /중지\(.*\) 뒤 .* 시작한 새 실행/.test(rowOf(id1).check.why), rowOf(id1).check.why);
  const pf = path.join(vibeDir, 'orch', 'chain_progress', `${runId}.json`); let pr = null; try { pr = JSON.parse(fs.readFileSync(pf, 'utf8')); } catch { }
  chk('피해 복구: 재개 기록 되살림(2단계부터)', !!pr && pr.resumeFrom === 2 && !!pr.interruptedAt && /오판/.test(pr.why || ''), JSON.stringify(pr && { from: pr.resumeFrom, why: pr.why }));
  chk('피해 복구: VMW 작업 재개 가능으로', restored.length === 1 && restored[0].job === 'J1' && restored[0].screen === 'SCP0028', JSON.stringify(restored));
  const i1 = watch.get(inc.id);
  chk('원 사건 = 감시 오판(resolved · falsePositive) + 판정 줄', i1.status === 'resolved' && i1.falsePositive === true && i1.vmoCheck && i1.vmoCheck.verdict === 'false' && (i1.actions || []).some(a => /판정: 오판/.test(a.what || '')), JSON.stringify({ s: i1.status, a: (i1.actions || []).map(a => a.what.slice(0, 30)) }));
  const r15 = watch.list(50).find(x => x.rule === 'R15');
  chk('사건 R15 VMO 개입 오판', !!r15 && /R14 실행 중지 SCP0028/.test(r15.title) && r15.evidence.entry === id1 && r15.evidence.observe === true, r15 && r15.title);
  chk('개선안 등록(self · fix · 재현 시험 포함)', added.length === 1 && added[0].src === 'self' && added[0].impact === 'fix' && /R14 오판 정정/.test(added[0].title) && added[0].targets.some(t => /orch-watch\.js$/.test(t)) && added[0].targets.some(t => /test\/t_fp_r14_\d{8}\.js$/.test(t)) && /재현 시험/.test(added[0].verify), JSON.stringify(added[0] && { t: added[0].title, tg: added[0].targets }));
  chk('R14 관찰 모드', L.observing('R14') === true && !L.observing('R13'));
  chk('재수행 설정 = 수행 없음: 재개 가능으로만 되돌리고 시작 안 함', started.length === 0 && /재개는 사용자/.test((r15 && r15.detail) || ''), (r15 && r15.detail || '').slice(0, 200));
  // ② 관찰 모드에서 자가 복구가 개입하지 않음
  heal.init({ paths: () => p, watch }); let killed = 0;
  const inc2 = watch.raise('R14', { screen: 'SSP0005', sig: 'R14|J2:SSP0005|x', title: '중지 뒤 계속 실행. SSP0005', evidence: { wb: 'J2:SSP0005', job: 'J2', runId: 'SSP0005_1', stopMs: now } });
  await new Promise(r => setTimeout(r, 200));
  const i2 = watch.get(inc2.id);
  chk('관찰 모드: 사건은 올리되 자가 복구 안 함', i2.status === 'open' && (i2.actions || []).some(a => /관찰 모드: 자가 복구하지 않음/.test(a.what || '')) && killed === 0 && L.readAll().length === 1, JSON.stringify((i2.actions || []).map(a => a.what)));
  // ③ 개선안 반영 완료 = 관찰 모드 해제
  props.P1.status = 'applied'; const t3 = L.tick(Date.now() + 2000);
  chk('개선안 반영 완료 = 관찰 모드 자동 해제', t3.released.join(',') === 'R14' && L.observing('R14') === false, JSON.stringify(t3));
  // ④ 정상 개입 = 맞음 · 관찰 모드 아님
  const st4 = now - 5000; const id4 = L.note({ kind: 'stop', rule: 'R14', screen: 'SCP0111', runId: `SCP0111_${st4 - 600000}`, premise: { key: 'chainStartedBeforeStop', runId: `SCP0111_${st4 - 600000}`, stopMs: st4 } });
  L.tick(Date.now() + 1000);
  chk('정상 중지 = 맞음 · 관찰 모드 아님 · 개선안 추가 없음', rowOf(id4).check.verdict === 'ok' && !L.observing('R14') && added.length === 1, JSON.stringify(rowOf(id4).check));
  // ⑤ 잠금 삭제: 주인 PID 살아 있음 = 오판 · 없음 = 맞음
  const id5a = L.note({ kind: 'lockdel', rule: 'lock', target: 'Doc/e2e/a.lock', premise: { key: 'lockOwnerDead', lockPid: process.pid } });
  const id5b = L.note({ kind: 'lockdel', rule: 'R9', target: 'Doc/e2e/b.lock', premise: { key: 'lockOwnerDead', lockPid: 999991 } });
  L.tick(Date.now() + 1000);
  chk('잠금 삭제: 주인 살아 있음 = 오판 · 주인 없음 = 맞음', rowOf(id5a).check.verdict === 'false' && rowOf(id5b).check.verdict === 'ok' && L.observing('lock') && !L.observing('R9'), JSON.stringify([rowOf(id5a).check.verdict, rowOf(id5b).check.verdict]));
  // ⑥ 사건 자동 해결 뒤 같은 사건 재발 = 오판 → 사건 다시 열림
  const inc6 = watch.raise('R1', { screen: 'DMF0042', sig: 'R1|x|6', title: '실행 실패' }); watch.update(inc6.id, { status: 'resolved', notice: true, reload: 'cut' }, { by: 'VMO', what: '창 다시 로드' });
  const id6 = L.note({ kind: 'resolve', rule: 'reload', inc: inc6.id, screen: 'DMF0042', premise: { key: 'causedByReload', sig: 'R1|x|6', why: '창 다시 로드' }, undo: { how: 'reopen', status: 'open' } });
  await new Promise(r => setTimeout(r, 30)); watch.raise('R1', { screen: 'DMF0042', sig: 'R1|x|6', title: '실행 실패(재발)' });
  L.tick(Date.now() + 1000);
  chk('자동 해결 뒤 재발 = 오판 · 닫은 사건 다시 열림 · reload 관찰 모드', rowOf(id6).check.verdict === 'false' && watch.get(inc6.id).status === 'open' && L.observing('reload'), JSON.stringify([rowOf(id6).check, watch.get(inc6.id).status]));
  chk('관찰 모드: 창 다시 로드 사건 자동 해결 안 함', watch.reloadSweep().length === 0);
  // ⑦ 다시 실행: 결과가 나올 때까지 대기 → 단계 OK = 맞음
  const id7 = L.note({ kind: 'requeue', rule: 'R13', screen: 'SCP0005', job: 'J7', premise: { key: 'screenOpensAfterFix' } });
  L.tick(Date.now() + 1000); const v7a = rowOf(id7).check.verdict;
  evs = [{ type: 'step.end', screen: 'SCP0005', status: 'OK', ms: Date.now() + 500 }]; L.tick(Date.now() + 2000);
  chk('다시 실행: 근거 없으면 대기 → 단계 OK 뒤 맞음', v7a === '' && rowOf(id7).check.verdict === 'ok', `${v7a}|${rowOf(id7).check.verdict}`);
  // ⑧ 서버 재기동 · 검증 대상 아닌 종류
  const id8a = L.note({ kind: 'server', rule: 'R6', premise: { port: 8080 } }); const id8b = L.note({ kind: 'server', rule: 'R6', premise: { port: 5173 } }); const id8c = L.note({ kind: 'pause', rule: 'R8', target: '2건' });
  L.tick(Date.now() + 1000);
  chk('서버 재기동: 응답 = 맞음 · 미응답 = 효과 없음 · 일시 중지 = 검증 대상 아님', rowOf(id8a).check.verdict === 'ok' && rowOf(id8b).check.verdict === 'noeffect' && rowOf(id8c).check.verdict === 'n/a', JSON.stringify([rowOf(id8a).check.verdict, rowOf(id8b).check.verdict, rowOf(id8c).check.verdict]));
  // ⑨ 사용자 반응 신호
  const id9 = L.note({ kind: 'stop', rule: 'agent', screen: 'SSP0014', runId: 'SSP0014_1', premise: { key: 'agentRequest' } });
  evs = [{ type: 'chain.start', screen: 'SSP0014', runId: 'SSP0014_2', ms: Date.now() + 5 * 60000 }]; L.tick(Date.now() + 1000);
  chk('사용자 재실행 신호 기록 · 전제 원천 없음 = 미확인', !!rowOf(id9).react && /같은 화면 다시 실행/.test(rowOf(id9).react.what) && rowOf(id9).check.verdict === 'unknown', JSON.stringify(rowOf(id9)));
  // ⑩ 집계 · S14 · U20
  const s = L.stats(7);
  chk('집계: R14 개입 2 · 오판 1 · 맞음 1', s.byRule.R14.n === 2 && s.byRule.R14.false === 1 && s.byRule.R14.ok === 1 && s.falses.length === 3, JSON.stringify(s.byRule));
  const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, vmDir: dir, timer: false, incidents: false, autoSync: false, inventory: false, docStyle: false });
  const res = await sc.run(['S14'], '시험'); const k = res.checks.S14;
  chk('S14: 오판 = 어긋남(fail) · 관찰 모드 = 주의 · 집계', k.status === 'fail' && k.items.some(i => i.key === 'S14|R14|false' && i.level !== 'warn') && k.items.some(i => i.key === 'S14|lock|observe' && i.level === 'warn') && k.info.false === 3 && k.info.total === s.total, JSON.stringify({ st: k.status, info: k.info, keys: k.items.map(i => i.key) }));
  const uc = require(path.join(dir, 'orch-usercheck')); const u20 = uc.DETECTORS.vmoFalseStop({ id: 'U20' }, { now: Date.now() });
  chk('U20: 잘못 멈춘 개입(R14)과 사용자 재실행 신호를 올림', u20.some(x => /정상 실행을 잘못 멈춤 R14 SCP0028/.test(x.what)) && u20.some(x => /사용자가 곧 다시 실행/.test(x.what)), JSON.stringify(u20.map(x => x.what)));
  // ⑩-2 재수행 설정 = 재수행 → 오판 복구 뒤 작업 재개 시작
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ orch: { checkDelayMin: 0, agentEnabled: false, rerunAfterFix: 'rerun' } }));
  const sm = Date.now() - 60000; const rid = `SCP0096_${sm + 30000}`;
  const idR = L.note({ kind: 'stop', rule: 'R14', screen: 'SCP0096', job: 'J96', runId: rid, premise: { key: 'chainStartedBeforeStop', runId: rid, stopMs: sm }, undo: { how: 'resume', prog: { runId: rid, screen: 'SCP0096', cur: 2, steps: 6, job: 'J96' } } });
  L.tick(Date.now() + 1000);
  chk('재수행 설정 = 재수행: 오판 복구 뒤 작업 재개 시작', rowOf(idR).check.verdict === 'false' && started.join(',') === 'J96', JSON.stringify(started));
  // ⑩-3 개선안 20261125000907_VISION 재개 원장: 16:06 R14 사고 재현을 감시기 입력(사건 줄)으로. 옛 VM 프로세스의 runId 없는 중지 기록을 재개 체인 시작 뒤에 읽음
  //   재개 체인(chain.resume resumedFrom = 끊긴 runId)은 계보로 가려 R14 를 올리지 않음 · 계보 없는 같은 형태의 체인은 그대로 R14(감지 유지)
  { const n2 = Date.now(); const X = `SCP0028_${n2 - 300000}`; const Y = `SCP0028_${n2 - 6000}`; const Z = `SCP0005_${n2 - 6000}`;
    const feed = e => { st.apply(e); watch.onEvent(e); };
    feed({ type: 'chain.start', runId: Y, screen: 'SCP0028', wb: 'J9:SCP0028', job: 'J9', chainLabel: 'CheckList', steps: 6, ms: n2 - 6000 });
    feed({ type: 'chain.resume', runId: Y, screen: 'SCP0028', wb: 'J9:SCP0028', job: 'J9', steps: 6, resumeFrom: 2, resumedFrom: X, carried: [{ no: 1, status: 'OK' }], ms: n2 - 5900 });
    feed({ type: 'user.stop', wb: 'J9:SCP0028', screen: 'SCP0028', job: 'J9', by: 'VS Code 종료', why: 'vscode.dispose', ms: n2 - 2000 });
    feed({ type: 'step.start', runId: Y, wb: 'J9:SCP0028', screen: 'SCP0028', job: 'J9', no: 2, name: '2. 판정', ms: n2 - 1000 });
    feed({ type: 'chain.start', runId: Z, screen: 'SCP0005', wb: 'J10:SCP0005', job: 'J10', chainLabel: 'CheckList', steps: 6, ms: n2 - 6000 });
    feed({ type: 'user.stop', wb: 'J10:SCP0005', screen: 'SCP0005', job: 'J10', by: '작업 목록 중지', why: 'job.stop', ms: n2 - 2000 });
    feed({ type: 'step.start', runId: Z, wb: 'J10:SCP0005', screen: 'SCP0005', job: 'J10', no: 2, name: '2. 판정', ms: n2 - 1000 });
    const r14 = id => watch.list(500).filter(i => i.rule === 'R14' && i.evidence && i.evidence.runId === id);
    chk('16:06 재현: 재개 체인(계보 resumedFrom) = R14 없음 · 재개 체인을 멈추지 않음', r14(Y).length === 0, JSON.stringify(r14(Y).map(i => i.title)));
    chk('계보 없는 중지 뒤 체인 = R14 유지(감지 약화 없음)', r14(Z).length === 1, JSON.stringify(r14(Z).map(i => i.title)));
    feed({ type: 'chain.end', runId: Y, wb: 'J9:SCP0028', ok: true, ms: Date.now() }); feed({ type: 'chain.end', runId: Z, wb: 'J10:SCP0005', ok: true, ms: Date.now(), stopped: true }); }
  // ⑩-4 개선안 20261130212732_SELF: 요청 중지(stop_requests, 전제 agentRequest)는 '중지로 끝났는가' 로 판정. 아래 4건 = events.jsonl 의 실제 순서(장부 시각과의 차이 ms). 시각만 최근으로 옮김
  { const n4 = Date.now() - 3600000; const ledger = path.join(vibeDir, 'orch', 'interventions.jsonl');
    // [원래 장부 ID, 화면, 작업, runId, user.stop, step.end, chain.end]
    const REAL = [['I20261125_195110_17', 'SCP0005', 'J20261125_194123', 'SCP0005_1795603283409', -760, 1039, 1058], ['I20261130_143516_14', 'DMF0081', 'J20261130_115214', 'DMF0081_1796016913999', -25, 515, 531], ['I20261130_155001_18', 'SYS0015', 'J20261130_115214', 'SYS0015_1796021398986', -41, 468, 485], ['I20261130_161142_20', 'SYS0018', 'J20261130_115214', 'SYS0018_1796022700812', -77, 408, 426]];
    const addRow = (id, screen, job, ms, v) => fs.appendFileSync(ledger, JSON.stringify({ id, at: '', ms, kind: 'stop', rule: 'agent', inc: '', screen, job, runId: '', target: '', by: '사용자', premise: { key: 'agentRequest', why: '시험' }, undo: null, check: { dueMs: ms, verdict: v, why: v ? '중지 시각 또는 체인 시작 시각을 알 수 없음(runId -)' : '' } }) + '\n');
    const seqOf = (screen, job, runId, ms, us, se, ce) => [{ type: 'user.stop', screen, job, runId, ms: ms + us }, { type: 'job.request', screen, job, action: 'stop', ms: ms + 3 }, { type: 'step.end', screen, job, runId, status: 'CANCEL', stopped: true, ms: ms + se }, { type: 'chain.end', screen, job, runId, ok: false, stopped: true, ms: ms + ce }];
    const nFalse = () => L.readAll().filter(r => r.check && r.check.verdict === 'false').length; const f0 = nFalse(); const p0 = added.length;
    evs = []; REAL.forEach(([id, scr, job, run, us, se, ce], i) => { const ms = n4 + i * 60000; addRow(id, scr, job, ms, 'unknown'); addRow(`${id}_new`, scr, job, ms, ''); evs.push(...seqOf(scr, job, run, ms, us, se, ce)); });
    // 중지 3초 뒤 같은 runId 의 단계 시작
    const mN = n4 + 600000; addRow('AR_noeffect', 'SCP0111', 'JN', mN, ''); evs.push(...seqOf('SCP0111', 'JN', 'SCP0111_1', mN, -100, 400, 5000), { type: 'step.start', screen: 'SCP0111', job: 'JN', runId: 'SCP0111_1', ms: mN - 100 + 3000 });
    // user.stop 없음 · 다른 작업의 user.stop 만 있음 · 10초 밖 user.stop 만 있음
    addRow('AR_none', 'SSP0020', 'JU', mN, ''); addRow('AR_otherjob', 'SSP0021', 'JA', mN, ''); evs.push(...seqOf('SSP0021', 'JB', 'SSP0021_1', mN, -100, 400, 500)); addRow('AR_far', 'SSP0022', 'JF', mN, ''); evs.push(...seqOf('SSP0022', 'JF', 'SSP0022_1', mN, -11000, 400, 500));
    // user.stop 은 있고 끝 기록 없음 = 기한까지 대기 · 이미 미확인이고 근거 없음 = 1번만 다시 판정 · 7일 지난 행 = 다시 판정 안 함 · R14 미확인 = 다시 판정 안 함
    addRow('AR_wait', 'SSP0023', 'JW', mN, ''); evs.push({ type: 'user.stop', screen: 'SSP0023', job: 'JW', runId: 'SSP0023_1', ms: mN - 100 }); addRow('AR_unk', 'SSP0024', 'JK', mN, 'unknown');
    const mOld = Date.now() - 8 * 86400000; addRow('AR_old', 'SSP0025', 'JO', mOld, 'unknown'); evs.push(...seqOf('SSP0025', 'JO', 'SSP0025_1', mOld, -100, 400, 500));
    fs.appendFileSync(ledger, JSON.stringify({ id: 'R14_unk', ms: mN, kind: 'stop', rule: 'R14', screen: 'SSP0026', job: 'JR', runId: '', premise: { key: 'chainStartedBeforeStop' }, check: { dueMs: mN, verdict: 'unknown' } }) + '\n'); evs.push(...seqOf('SSP0026', 'JR', 'SSP0026_1', mN, -100, 400, 500));
    L.tick(); const V = id => rowOf(id).check.verdict;
    chk('요청 중지: 실제 4건 새 판정 = 맞음', REAL.every(r => V(`${r[0]}_new`) === 'ok'), JSON.stringify(REAL.map(r => rowOf(`${r[0]}_new`).check.why)));
    chk('요청 중지: 이미 미확인인 실제 4건 = 다시 판정해 맞음 · recheck 시각', REAL.every(r => V(r[0]) === 'ok' && !!rowOf(r[0]).check.recheck), JSON.stringify(REAL.map(r => rowOf(r[0]).check)));
    chk('요청 중지: 중지 3초 뒤 단계 시작 = 효과 없음', V('AR_noeffect') === 'noeffect' && /요청 중지 뒤에도 단계 시작/.test(rowOf('AR_noeffect').check.why), JSON.stringify(rowOf('AR_noeffect').check));
    chk('요청 중지: user.stop 없음, 다른 작업, 10초 밖 = 미확인', V('AR_none') === 'unknown' && V('AR_otherjob') === 'unknown' && V('AR_far') === 'unknown', [V('AR_none'), V('AR_otherjob'), V('AR_far')].join(','));
    chk('요청 중지: 끝 기록 없음 = 기한까지 대기', V('AR_wait') === '', V('AR_wait'));
    const rc1 = rowOf('AR_unk').check.recheck; evs.push(...seqOf('SSP0024', 'JK', 'SSP0024_1', mN, -100, 400, 500)); await new Promise(r => setTimeout(r, 1100)); L.tick(Date.now() + 1000);
    chk('이미 미확인 = 1번만 다시 판정(뒤에 근거가 와도 그대로)', !!rc1 && V('AR_unk') === 'unknown' && rowOf('AR_unk').check.recheck === rc1, JSON.stringify(rowOf('AR_unk').check));
    chk('7일 지난 행, R14 미확인 행 = 다시 판정 안 함', V('AR_old') === 'unknown' && !rowOf('AR_old').check.recheck && V('R14_unk') === 'unknown' && !rowOf('R14_unk').check.recheck, JSON.stringify([rowOf('AR_old').check, rowOf('R14_unk').check]));
    L.tick(mN + 121 * 60000); chk('요청 중지: 끝 기록 없이 기한 지남 = 미확인', V('AR_wait') === 'unknown', V('AR_wait'));
    chk('요청 중지 판정은 오판, 개선안, 관찰 모드를 만들지 않음', nFalse() === f0 && added.length === p0 && !L.observing('agent'), `${nFalse()}/${f0} ${added.length}/${p0}`); }
  // ⑩-5 개선안 20261202015656_SELF_2: 장부 저장이 계속 실패하면 오판 판정 이벤트, 사건 조치, onFalse 를 남기지 않고 다음 tick 에 다시 판정
  { const FR = require(path.join(dir, 'fs-retry')); const EV = require(path.join(dir, 'orch-events')); const origA = FR.writeFileAtomic;
    const vEv = []; EV.on(e => { if (e && e.type === 'vmo.verdict') vEv.push(e.id); });
    const incW = watch.raise('R9', { screen: 'SSP0031', sig: 'R9|SSP0031|wfail', title: '잠금 삭제 시험 SSP0031' });
    const idW = L.note({ kind: 'lockdel', rule: 'lockW', inc: incW.id, screen: 'SSP0031', target: 'x.lock', premise: { lockPid: process.pid } });
    const p0 = added.length; const acts = () => (watch.list(500).find(i => i.id === incW.id).actions || []).filter(a => /판정: 오판/.test(a.what || '')).length;
    let t1 = null; let t2 = null;
    FR.writeFileAtomic = () => { const e = new Error('UNKNOWN: unknown error, open (시험)'); e.code = 'UNKNOWN'; throw e; };
    try { t1 = L.tick(Date.now() + 1000); t2 = L.tick(Date.now() + 2000); } finally { FR.writeFileAtomic = origA; }
    const n1 = { ev: vEv.filter(x => x === idW).length, onFalse: added.length - p0, act: acts(), v: rowOf(idW).check.verdict, checked: t1.checked + t2.checked };
    chk('저장 계속 실패: 오판 판정 tick 2회 = vmo.verdict 0, onFalse 0, 사건 조치 0, checked 0, 판정 빈칸', n1.ev === 0 && n1.onFalse === 0 && n1.act === 0 && n1.checked === 0 && n1.v === '', JSON.stringify(n1));
    const t3 = L.tick(Date.now() + 3000); const t4 = L.tick(Date.now() + 4000);
    const n2 = { ev: vEv.filter(x => x === idW).length, onFalse: added.length - p0, act: acts(), v: rowOf(idW).check.verdict, checked: t3.checked + t4.checked, falses: t3.falses + t4.falses };
    chk('저장 회복 뒤: vmo.verdict 1, onFalse 1, 사건 조치 1, 판정 오판', n2.ev === 1 && n2.onFalse === 1 && n2.act === 1 && n2.checked === 1 && n2.falses === 1 && n2.v === 'false', JSON.stringify(n2)); }
  // ⑩-6 개선안 20261214234823_SELF: 묶음 끝 게이트가 되돌려 다시 반영 대기인 안 = 효과 없음으로 세지 않고 undone 으로 따로 셈
  { props.GA = { id: 'GA', status: 'pending' }; props.GB = { id: 'GB', status: 'pending', reverted: true }; props.GC = { id: 'GC', status: 'apply-failed' };
    const idA = L.note({ kind: 'apply', rule: 'APA', premise: { proposal: 'GA' } }); const idB = L.note({ kind: 'apply', rule: 'APB', premise: { proposal: 'GB' } }); const idC = L.note({ kind: 'apply', rule: 'APC', premise: { proposal: 'GC' } });
    const ledger = path.join(vibeDir, 'orch', 'interventions.jsonl'); const mO = Date.now() - 3600000;
    fs.appendFileSync(ledger, JSON.stringify({ id: 'AP_old', at: '', ms: mO, kind: 'apply', rule: 'APD', premise: { proposal: 'GX' }, check: { dueMs: mO, verdict: 'noeffect', why: '개선안 상태 pending' } }) + '\n');
    L.tick(Date.now() + 1000); const s6 = L.stats(7); const b = k => s6.byRule[k] || {};
    chk('게이트 되돌림(pending, reverted 없음) = 검증 대상 아님 · undone 1 · 효과 없음 0', rowOf(idA).check.verdict === 'n/a' && /게이트가 되돌려 다시 반영 대기\(pending\)/.test(rowOf(idA).check.why) && b('APA').undone === 1 && b('APA').noeffect === 0, JSON.stringify([rowOf(idA).check, b('APA')]));
    chk('되돌리기 실행(reverted true) = 효과 없음 1', rowOf(idB).check.verdict === 'noeffect' && b('APB').noeffect === 1 && b('APB').undone === 0, JSON.stringify([rowOf(idB).check, b('APB')]));
    chk('반영 실패(apply-failed) = 효과 없음 1', rowOf(idC).check.verdict === 'noeffect' && b('APC').noeffect === 1 && b('APC').undone === 0, JSON.stringify([rowOf(idC).check, b('APC')]));
    chk('옛 줄(효과 없음, 사유 개선안 상태 pending) = 집계 noeffect 0 · undone 1 · 장부 줄은 그대로', b('APD').noeffect === 0 && b('APD').undone === 1 && rowOf('AP_old').check.verdict === 'noeffect' && s6.undone >= 2 && !s6.noeffects.some(x => x.id === 'AP_old'), JSON.stringify([b('APD'), s6.undone]));
    const k6 = (await sc.run(['S14'], '시험')).checks.S14;
    chk('S14: info.undone 에 되돌림 합계', k6.info.undone === s6.undone && !k6.items.some(i => i.key === 'S14|APD|noeffect'), JSON.stringify(k6.info)); }
  // ⑪ 사용자 해제
  chk('사용자 해제', L.release('lock', '사용자') === true && !L.observing('lock') && L.release('lock', '사용자') === false);
  try { sc.dispose(); } catch { } try { heal.dispose(); } catch { } try { watch.dispose(); } catch { } try { st.dispose(); } catch { } try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
