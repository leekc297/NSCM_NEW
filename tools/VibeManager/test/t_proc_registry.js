// proc-registry.js(VM 하위 프로세스 원장, 2026-12-02 메모리 플랜 M2-1, M2-2, M2-4) 와 orch-mem.js(R18 판정, M3) 시험
//   임시 폴더에만 기록한다. 실제 .vibe 에 쓰지 않음. 띄우는 프로세스 = node 1개짜리 대기 스크립트(시험이 끝나면 모두 끝냄)
//   사용: node test/t_proc_registry.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (typeof x === 'string' ? x : JSON.stringify(x || '')).slice(0, 400)); if (!c) ok = false; };
const reg = require(path.join(dir, 'proc-registry.js')); const mem = require(path.join(dir, 'orch-mem.js'));
const vibe = fs.mkdtempSync(path.join(os.tmpdir(), 'procreg-')); reg.init(vibe);
const ledger = () => fs.readFileSync(reg.ledgerFile(), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
// 개선안 20261212130859_SELF(R560): 고정 대기 대신 조건이 맞을 때까지 50ms 간격으로 최대 ms 확인. 기대값은 그대로 단언함
const waitFor = async (fn, ms = 10000) => { const end = Date.now() + ms; for (;;) { let v = false; try { v = fn(); } catch { } if (v) return true; if (Date.now() >= end) return false; await wait(50); } };
(async () => {
  // 1) 모든 VM 파일이 child_process 를 원장 경유로 부름(logpipe.js = 확장 밖 별도 프로세스라 제외)
  const bad = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && !['proc-registry.js', 'logpipe.js'].includes(f)).filter(f => /require\((['"])child_process\1\)/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
  chk('VM js 에 child_process 직접 require 없음', bad.length === 0, bad);
  // 2) spawn = 시작 기록, live 에 있음
  const c = reg.cp('t_reg'); const ch = c.spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { windowsHide: true, stdio: 'ignore' });
  await waitFor(() => ledger().some(r => r.ev === 'start' && r.pid === ch.pid)); chk('spawn 시작 기록', ledger().some(r => r.ev === 'start' && r.pid === ch.pid && r.mod === 't_reg' && r.kind === 'spawn'), ledger());
  chk('살아 있는 목록', reg.live().some(r => r.pid === ch.pid && !r.keep));
  // 3) keep(모듈 지정, detached) 은 killAll 에서 빠짐
  const k1 = reg.cp('t_keep', { keep: true }).spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { windowsHide: true, stdio: 'ignore' });
  const k2 = c.spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { windowsHide: true, stdio: 'ignore', detached: true }); k2.unref();
  await wait(300);
  const done = reg.killAll({ sync: true, why: '시험' });
  chk('killAll = keep 아닌 것만', done.includes(ch.pid) && !done.includes(k1.pid) && !done.includes(k2.pid), done);
  await waitFor(() => !alive(ch.pid) && ledger().some(r => r.ev === 'end' && r.pid === ch.pid)); chk('killAll 뒤 프로세스 끝남', !alive(ch.pid)); chk('keep 프로세스는 살아 있음', alive(k1.pid) && alive(k2.pid));
  chk('kill, end 기록', ledger().some(r => r.ev === 'kill' && r.pid === ch.pid && r.why === '시험') && ledger().some(r => r.ev === 'end' && r.pid === ch.pid && r.by === '시험'), ledger().slice(-4));
  reg.killTree(k1.pid, true); reg.killTree(k2.pid, true);
  // 4) execFile 콜백 동작 그대로 + 끝 기록
  const so = await new Promise(r => c.execFile(process.execPath, ['-e', 'console.log(42)'], { windowsHide: true }, (e, o) => r(String(o).trim())));
  chk('execFile 콜백 결과 그대로', so === '42', so); await waitFor(() => [...reg.history(0).values()].some(r => r.mod === 't_reg' && r.end > 0));
  chk('history 에 시작·끝', [...reg.history(0).values()].some(r => r.mod === 't_reg' && r.end > 0));
  // 4-2) 개선안 20261210040501_SELF: 원 파일과 날짜 파일을 함께 읽음. sinceMs 앞에 끝난 날짜 파일은 뺌
  { const v2 = fs.mkdtempSync(path.join(os.tmpdir(), 'procday-')); const od = path.join(v2, 'orch'); fs.mkdirSync(od); const D = 86400000; const n0 = Date.now(); const p2 = n => String(n).padStart(2, '0'); const y = ms => { const d = new Date(ms); return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()); };
    const w = (n, pid, ms, end) => fs.writeFileSync(path.join(od, n), JSON.stringify({ ev: 'start', pid, mod: n, cmd: '', ms }) + '\n' + (end ? JSON.stringify({ ev: 'end', pid: end, at: reg.ledgerFile && new Date(ms).toISOString() }) + '\n' : ''));
    w('procs.1.jsonl', 11, n0 - 5 * D); w('procs.jsonl', 12, n0 - 4 * D); w('procs_' + y(n0 - 20 * D) + '.jsonl', 13, n0 - 20 * D); w('procs_' + y(n0 - 2 * D) + '.jsonl', 14, n0 - 2 * D); w('procs_' + y(n0) + '.jsonl', 15, n0, 14); w('procs_x.jsonl', 16, n0); w('procsold_' + y(n0) + '.jsonl', 17, n0);
    reg.init(v2); const a = reg.history(n0 - 14 * D); const b = reg.history(0); reg.init(vibe);
    chk('history = 원 파일 2개 + 14일 안 날짜 파일, 20일 전 날짜 파일과 이름 다른 파일은 뺌', [...a.keys()].join() === '11,12,14,15', [...a.keys()]);
    chk('날짜 파일이 갈려도 시작과 끝 짝 맞음', a.get(14) && a.get(14).end > 0 && a.get(15).end === 0, [...a]);
    chk('sinceMs 0 = 날짜 파일 전부', [...b.keys()].sort().join() === '11,12,13,14,15', [...b.keys()]);
    chk('ledgerFiles 20일 전 파일 빠짐, 없는 폴더 = 빈 목록', reg.ledgerFiles(od, 'procs', n0 - 14 * D).length === 4 && reg.ledgerFiles(path.join(od, 'none'), 'procs', 0).length === 0);
    try { fs.rmSync(v2, { recursive: true, force: true }); } catch { } }
  // 5) 동기 함수는 그대로 넘김
  chk('spawnSync 그대로', c.spawnSync(process.execPath, ['-e', 'process.exit(3)']).status === 3);

  // 6) orch-mem 판정(부수 효과 없음)
  const now = Date.parse('2026-12-02T15:00:00+09:00'); const t = m => new Date(now - m * 60000).toISOString();
  const hist = new Map([[100, { start: now - 60 * 60000, end: now - 50 * 60000, mod: 'workbench', keep: false }], [200, { start: now - 60 * 60000, end: 0, mod: 'server-service', keep: true }]]);
  const P = (pid, ppid, name, start, o) => Object.assign({ pid, ppid, name, start, orphan: true, listen: false, mb: 6, cmd: `${name} x` }, o || {});
  const m = { totalMB: 32000, freeMB: 9000, commitLimitMB: 54300, commitUsedMB: 45100, top: 'a:1', procs: [
    P(100, 1, 'python.exe', new Date(now - 60 * 60000).toISOString()),           // 원장 자신 = 종료
    P(101, 100, 'tail.exe', new Date(now - 55 * 60000).toISOString()),           // 원장 프로세스가 살아 있던 동안 생긴 자식 = 종료
    P(102, 100, 'tail.exe', new Date(now - 20 * 60000).toISOString()),           // 부모 pid 같지만 부모가 끝난 뒤 생김(pid 재사용) = 알림
    P(103, 7, 'tail.exe', t(30), { cmd: 'tail -f /dev/null' }),                  // 원장에 없음 = 알림
    P(104, 7, 'tail.exe', t(3)),                                                 // 10분 안 됨 = 제외
    P(105, 7, 'python.exe', t(60), { cmd: 'python db_orphan_sessions.py --watch' }), // DB 감시 = 제외
    P(106, 7, 'cmd.exe', t(60), { cmd: 'cmd /c gradlew bootRun' }),              // 자손이 포트를 들음 = 제외
    P(200, 1, 'node.exe', t(60)),                                                 // keep 원장 = 제외
    P(300, 9, 'node.exe', t(90), { orphan: false, cmd: 'node watch.js --x' }), P(301, 9, 'node.exe', t(40), { orphan: false, cmd: 'node watch.js --x' }) // 중복 = 알림
  ], tree: [[106, 7, 0], [107, 106, 0], [108, 107, 1]] };
  const j = mem.judge(m, hist, now, {}, 3072);
  chk('원장 프로세스, 그 자식 = 자동 종료', j.kill.map(p => p.pid).sort().join() === '100,101', j.kill.map(p => p.pid));
  chk('원장 밖, pid 재사용 = 알림만', j.alert.map(p => p.pid).sort().join() === '102,103', j.alert.map(p => p.pid));
  chk('중복 = 늦게 뜬 것 알림', j.dupAlert.map(p => p.pid).join() === '301' && j.dupKill.length === 0, j);
  chk('커밋 83.1% = hold 아님', j.hold === false && j.commitPct === 83.1, j);
  const j2 = mem.judge(Object.assign({}, m, { commitUsedMB: 47000 }), hist, now, {}, 3072); chk('커밋 86.6% = hold', j2.hold && /커밋 86\.6%/.test(j2.why), j2.why);
  const j3 = mem.judge(Object.assign({}, m, { freeMB: 2000 }), hist, now, {}, 3072); chk('사용 가능 2000MB < 3072MB = hold', j3.hold && /2000MB/.test(j3.why), j3.why);
  // 6-2) 2026-12-08 사용자 지적: BE 셸(cmd /c gradlew.bat bootRun)이 5분마다 알림, 오늘 흐름에 '해결' 반복
  const ms = { totalMB: 32000, freeMB: 9000, commitLimitMB: 54300, commitUsedMB: 30000, top: 'a:1', procs: [P(400, 7, 'cmd.exe', t(60), { cmd: 'cmd /c .\\gradlew.bat bootRun -I ..\\tools\\CommonSync\\be_sso.init.gradle --args="--spring.profiles.active=local"' }), P(401, 7, 'cmd.exe', t(60), { cmd: 'cmd /c npm run dev' }), P(403, 7, 'cmd.exe', t(60), { cmd: 'cmd /c build.cmd' })], tree: [[400, 7, 0], [402, 400, 0]] };
  chk('서버 띄운 셸(gradlew bootRun, npm run dev) = 자손이 포트를 안 들어도 제외, 다른 셸은 알림', mem.judge(ms, new Map(), now, {}, 3072).alert.map(p => p.pid).join() === '403', mem.judge(ms, new Map(), now, {}, 3072).alert.map(p => p.pid));
  { const r2 = fs.mkdtempSync(path.join(os.tmpdir(), 'memdup-')); fs.mkdirSync(path.join(r2, '.vibe', 'orch'), { recursive: true }); const raised = []; const paths = () => ({ root: r2, vibeDir: path.join(r2, '.vibe') });
    const mm = pids => async () => ({ totalMB: 32000, freeMB: 9000, commitLimitMB: 54300, commitUsedMB: 30000, top: 'a:1', procs: pids.map(p => P(p, 7, 'tail.exe', new Date(Date.now() - 30 * 60000).toISOString(), { cmd: 'tail -f /dev/null' })), tree: [] });
    const nOr = () => raised.filter(s => s === 'R18|orphan').length;
    mem.init(paths, { raise: (r, o) => raised.push(o.sig) }); mem.dispose();
    await mem.tick({ measure: mm([90001]) }); await mem.tick({ measure: mm([90001]) });
    chk('같은 pid 묶음 = 1번만 알림(종전 5분마다)', nOr() === 1, raised);
    await mem.tick({ measure: mm([90001, 90002]) }); chk('새 pid 가 생기면 다시 알림', nOr() === 2, raised);
    const mp = path.join(dir, 'orch-mem.js'); const mOld = require.cache[require.resolve(mp)]; delete require.cache[require.resolve(mp)]; const memB = require(mp); memB.init(paths, { raise: (r, o) => raised.push(o.sig) }); memB.dispose();
    await memB.tick({ measure: mm([90002, 90001]) }); chk('창 다시 로드 뒤에도 같은 묶음 = 알리지 않음(mem_state alertPids)', nOr() === 2, raised);
    await memB.tick({ measure: mm([]) }); await memB.tick({ measure: mm([90001]) }); chk('없어졌다 다시 생기면 알림', nOr() === 3, raised); require.cache[require.resolve(mp)] = mOld;
    // 2026-12-10 개선안 20261204122139_INC: mem_state.json = writeFileAtomic(임시 파일 남지 않음, 직접 writeFileSync 없음)
    const left = fs.readdirSync(path.join(r2, '.vibe', 'orch')).filter(f => /^mem_state\.json\..+\.t$/.test(f));
    const memSrc = fs.readFileSync(mp, 'utf8');
    chk('mem_state.json 쓰기 = writeFileAtomic, 임시 파일 0개', /writeFileAtomic\(path\.join\(orch, 'mem_state\.json'\)/.test(memSrc) && !/fs\.writeFileSync\(path\.join\(orch, 'mem_state\.json'\)/.test(memSrc) && left.length === 0 && fs.existsSync(path.join(r2, '.vibe', 'orch', 'mem_state.json')), left);
    try { fs.rmSync(r2, { recursive: true, force: true }); } catch { } }
  // 6-2) 개선안 20261213222255_SELF: 중지 때 AI Agent 자손을 원장 start 줄로 남김(noteDesc). ppid, 시작 ms, runId 유지 · pid 없는 줄은 뺌 · 시작 ms 0 = 지금 시각
  { const n0 = Date.now(); const st = n0 - 30000;
    const n = reg.noteDesc([{ pid: 70001, ppid: 70000, name: 'cmd.exe', cmd: '/c python x.py', ms: st }, { pid: 70002, ppid: 70001, name: 'pb190.exe', cmd: 'samwon.pbw', ms: st + 1000 }, { pid: 0, name: 'x' }, { pid: 70003, name: 'node.exe', cmd: 'a.js', ms: 0 }], { mod: 'workbench.stopAll', why: 'stop', root: 70000, runId: 'R9', screen: 'SCP0001' });
    const rows = ledger().filter(r => r.kind === 'desc');
    chk('noteDesc = 유효 PID 3줄', n === 3 && rows.length === 3, rows);
    const r2 = rows.find(r => r.pid === 70002); chk('noteDesc 줄 = start, ppid, 시작 ms, runId, keep false', !!r2 && r2.ev === 'start' && r2.ppid === 70001 && r2.ms === st + 1000 && r2.runId === 'R9' && r2.keep === false && /pb190\.exe samwon\.pbw/.test(r2.cmd), r2);
    const r3 = rows.find(r => r.pid === 70003); chk('noteDesc ppid 없음 = root, 시작 ms 0 = 지금 시각', !!r3 && r3.ppid === 70000 && r3.ms >= n0, r3);
    chk('history 에 자손 줄', reg.history(0).has(70002));
    const wsrc = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('workbench stopAll 이 자손 조회 결과를 noteDesc 로 넘김, 조회에 부모 PID, 시작 시각 포함', /by: 'stopAll'[^\n]*record: all => require\('\.\/proc-registry'\)\.noteDesc\(all/.test(wsrc) && /Select-Object ProcessId,ParentProcessId,Name,CommandLine,CreationDate/.test(wsrc) && /ToUnixTimeMilliseconds/.test(wsrc));
    const m = /const descParseAll = ([\s\S]*?);\nconst descParse = /.exec(wsrc); let pa = null; try { pa = m && eval(m[1]); } catch (e) { pa = null; } // eslint-disable-line no-eval
    const got = pa ? pa('101|cmd.exe|100|1797000000000|cmd /c a|b\r\n102|pb190.exe|101|1797000001000|pb190 x\r\n103|node.exe|node old.js') : [];
    chk('descParseAll = 새 줄(부모 PID, 시작 ms), 예전 줄 둘 다 읽음, 명령 안 | 유지', got.length === 3 && got[0].ppid === 100 && got[0].ms === 1797000000000 && got[0].cmd === 'cmd /c a|b' && got[1].ppid === 101 && got[2].ppid === 0 && got[2].cmd === 'node old.js', got); }
  // 6-3) 개선안 20261214122329_SELF: track 기록에 창, 작업 ID, runId(옵션 vmRun) · killAll({ job }) = 그 작업 것만 끝냄
  { const c3 = reg.cp('t_job'); const sp = j => c3.spawn(process.execPath, ['-e', 'setTimeout(()=>{},60000)'], { windowsHide: true, stdio: 'ignore', vmRun: { win: 'vmu', job: j, runId: `R_${j}` } });
    const a = sp('J1'); const b = sp('J2');
    await waitFor(() => ledger().some(r => r.ev === 'start' && r.pid === b.pid));
    const ra = ledger().find(r => r.ev === 'start' && r.pid === a.pid) || {};
    chk('track 기록 = win, job, runId', ra.win === 'vmu' && ra.job === 'J1' && ra.runId === 'R_J1', ra);
    chk('live 에 job 칸', reg.live().some(r => r.pid === a.pid && r.job === 'J1'));
    const killed = reg.killAll({ job: 'J1', why: '작업 중지 시험' });
    await waitFor(() => !alive(a.pid));
    chk('killAll({ job }) = 그 작업 것만 끝냄', killed.includes(a.pid) && !killed.includes(b.pid) && !alive(a.pid) && alive(b.pid), { killed, a: a.pid, b: b.pid });
    try { b.kill(); } catch { } }
  // 7) hold 가 aiLimit 를 멈춤
  mem._setHold({ stop: true, why: 'PC 메모리 부족(시험)' });
  const ag = require(path.join(dir, 'orch-agent.js')); let L = null; try { L = ag.aiLimit(); } catch (e) { L = { err: e.message }; }
  chk('메모리 hold = aiLimit stop', L && L.stop === true && /PC 메모리 부족/.test(L.why), L); mem._setHold(null);
  try { fs.rmSync(vibe, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
