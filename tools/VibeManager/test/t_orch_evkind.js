// orch-evkind.js 실행 기록 해석 공용 함수 시험(2026-11-27 개선안 20261127104156_SELF)
//   사용: node test/t_orch_evkind.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const EK = require(path.join(dir, 'orch-evkind'));
// 중지 원인
chk('창 종료(VS Code 종료, VM, 창 닫기, vscode.dispose, panel.dispose) = window', ['VS Code 종료', 'VM', '창 닫기'].every(by => EK.causeOf({ by }) === 'window') && EK.causeOf({ why: 'vscode.dispose' }) === 'window' && EK.causeOf({ why: 'panel.dispose' }) === 'window');
chk("'VMO…' = vmo", EK.causeOf({ by: 'VMO 자가 보완' }) === 'vmo');
chk("'중지 단추', '작업 목록 중지', 사용자+Workbench 창에서 중지 = button", EK.causeOf({ by: '중지 단추' }) === 'button' && EK.causeOf({ by: '작업 목록 중지' }) === 'button' && EK.causeOf({ by: '사용자', why: 'Workbench 창에서 중지' }) === 'button');
chk("목록 밖 by('에이전트 대화') = other", EK.causeOf({ by: '에이전트 대화' }) === 'other');
// 창 종료 뒤 1초 안 '중지 단추' 줄(종전 결함 기록) — 같은 화면 묶음에 둘 다 들어감
const evs = [{ type: 'user.stop', screen: 'A', by: 'VS Code 종료', ms: 1000, runId: 'r1' }, { type: 'user.stop', screen: 'A', by: '중지 단추', ms: 1500, runId: 'r1' }, { type: 'user.stop', by: 'VM', ms: 9 }, { type: 'step.end', screen: 'A' }];
const idx = EK.runStopIndex(evs); const by = EK.userStopsByScreen(evs);
chk('runStopIndex = runId 별 첫 줄만', idx.r1 && idx.r1.by === 'VS Code 종료' && Object.keys(idx).length === 1);
chk('userStopsByScreen = 화면 있는 user.stop 만', by.A && by.A.length === 2 && Object.keys(by).length === 1);
// 사라짐 키와 짝 맞춤
const wg = { type: 'wait.gone', kind: 'e2e', screen: 'SCP0005', waiter_pid: 77 };
chk('wait.gone 키 = kind|screen|waiter_pid', EK.goneWaitKey(wg) === 'e2e|SCP0005|77' && EK.goneWaitKey({ kind: 'x', waiter_pid: 1 }) === 'x||1');
chk('proc.gone 키 = 화면 대문자|start_ms', EK.goneProcKey({ screen: 'scp0005', start_ms: 5 }) === 'SCP0005|5');
chk('대기 짝 맞춤 = kind, screen 같고 pid = waiter_pid', EK.waitGoneMatch({ kind: 'e2e', screen: 'SCP0005', pid: 77 }, wg) && !EK.waitGoneMatch({ kind: 'e2e', screen: 'SCP0005', pid: 78 }, wg));
chk('실행 짝 맞춤 = 화면 대소문자 무시, t0 = start_ms', EK.procGoneMatch({ screen: 'SCP0005', t0: 5 }, { screen: 'scp0005', start_ms: 5 }) && !EK.procGoneMatch({ screen: 'SCP0005', t0: 6 }, { screen: 'scp0005', start_ms: 5 }));
// run.cut
const cut = { type: 'run.cut', owner: 36504, runs: [{ what: 'chain', t0: 100 }, { what: 'claude', owner: 1, t0: 200 }] };
chk('cutRuns = runs 배열(없으면 [])', EK.cutRuns(cut).length === 2 && EK.cutRuns({}).length === 0);
chk('cutMatch = 항목 owner 없으면 기록 owner', EK.cutMatch({ owner: 36504, t0: 100 }, cut.runs[0], cut) && EK.cutMatch({ owner: 1, t0: 200 }, cut.runs[1], cut) && !EK.cutMatch({ owner: 36504, t0: 200 }, cut.runs[1], cut));
chk('cutMatchStart = chain.start 의 pid, ms 로 맞춤', EK.cutMatchStart({ pid: 36504, ms: 100 }, cut.runs[0], cut) && !EK.cutMatchStart({ pid: 1, ms: 100 }, cut.runs[0], cut));
chk('is.* 유형 판정', EK.is.userStop(evs[0]) && EK.is.waitGone(wg) && EK.is.procGone({ type: 'proc.gone' }) && EK.is.runCut(cut) && !EK.is.userStop(null));
// 단계 통계 키(개선안 20261130010107_REVIEW) · 이름 = events.jsonl 4335, 4369, 4399, 4633, 4768행
const fixName = '4. 검증 보완 (미검증 처리 대상 → 검사엔진 신설·보완)';
const fixEvs = [' · 미검증 71건 · 처리 대상 66건', ' · 미검증 127건 · 처리 대상 139건', ' · 미검증 148건 · 처리 대상 165건', ' · 미검증 80건 · 처리 대상 92건', ' · 2회차 · 미검증 23건 · 처리 대상 20건'].map(t => ({ name: fixName + t, task: '', stepKey: '' }));
const sBase = EK.stepBase || (e => e.stepKey || e.task || e.name); // stepBase 없는 반영 전 코드는 종전 키
const keys5 = [...new Set(fixEvs.map(sBase))];
chk('stepBase: 이름 5개 = 키 1개, 끝이 회차만인 이름도 같음, stepKey, task 우선', keys5.length === 1 && keys5[0] === fixName && sBase({ name: '5. CheckList 재수행 · 3회차' }) === '5. CheckList 재수행' && sBase({ stepKey: 'a:--docs', task: 'a', name: 'x · 2회차' }) === 'a:--docs' && sBase({ task: 'a', name: 'x' }) === 'a' && sBase({ name: '1. 2회차 확인 준비' }) === '1. 2회차 확인 준비', `키 ${keys5.length}개`);
// 실행 끝 판정(개선안 20261213021353_SELF)
{ const ue = EK.userEnd || (() => undefined); const j = JSON.stringify;
  chk('userEnd: progress.drop userDrop, jobRemove, ttl, normalEnd = 실행 끝', ['userDrop', 'jobRemove', 'ttl', 'normalEnd'].every(why => j(ue({ type: 'progress.drop', runId: 'r', job: 'J', why })) === j({ runId: 'r', job: 'J' })));
  chk('userEnd: job.delete, job.autodelete = 작업 전체 끝(runId 빈 값)', ['job.delete', 'job.autodelete'].every(type => j(ue({ type, job: 'J' })) === j({ runId: '', job: 'J' })));
  chk('userEnd: resume, runId 없는 drop, job 없는 delete, 다른 유형, null = null', [{ type: 'progress.drop', runId: 'r', why: 'resume' }, { type: 'progress.drop', why: 'userDrop' }, { type: 'job.delete' }, { type: 'job.end', job: 'J' }, null].every(e => ue(e) === null)); }
// 두 사용처가 공용 함수만 씀
const imp = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'); const st = fs.readFileSync(path.join(dir, 'orch-state.js'), 'utf8');
chk("orch-improve.js 에 e.type === 'user.stop|wait.gone|proc.gone|run.cut' 비교 0곳", (imp.match(/e\.type === '(user\.stop|wait\.gone|proc\.gone|run\.cut)'/g) || []).length === 0);
chk('orch-state.js 가 EK.waitGoneMatch, procGoneMatch, cutMatch 를 씀', /EK\.waitGoneMatch\(v, ev\)/.test(st) && /EK\.procGoneMatch\(v, ev\)/.test(st) && /EK\.cutMatch\(v, r, ev\)/.test(st));
chk('orch-improve.js, orch-state.js 가 EK.userEnd 를 쓰고 끝 사유 목록을 따로 적지 않음', [imp, st].every(s => /EK\.userEnd\(/.test(s) && !/userDrop\|jobRemove/.test(s)));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
