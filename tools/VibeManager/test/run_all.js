// VM 시험 전체 실행기 — test/t_*.js 를 돌려 파일별 결과를 모은다(자가진단 S2 · 개선안 반영 게이트가 쓴다)
//   사용: node test/run_all.js [VibeManager 폴더] [--json] [--only t_orch_watch,t_orch_errlog]
//   실제 Claude 를 부르는 시험(t_orch_agent_real · t_orch_agent_diag)은 돌리지 않는다.
//   판정: 종료코드 0 이고 'FAIL ' 로 시작하는 줄 · 'SOME FAIL' · 'LOAD_FAIL' 이 없으면 통과. 마지막 줄 = --json 이면 RESULT <JSON>, 아니면 RESULT_FILE <JSON 파일 경로>(2026-12-08)
//   2026-12-02 개선안 20261201043355_SELF_2: 환경변수 VM_TEST_PAR(기본 4, 시작 때 남은 메모리 3072MB 미만이면 1)만큼 동시에 돌림.
//     직전 실행에서 오래 걸린 시험을 먼저 시작함(직전 기록 없으면 이름순). files 는 이름순. VM_TEST_PAR=1 = 종전 순차 동작
//     동시 실행에서 실패한 시험은 나머지가 다 끝난 뒤 혼자 다시 돌린 결과로 판정. 다시 돌려 통과하면 parRerun 에 파일과 첫 실패를 남김
const cp = require('child_process'); const fs = require('fs'); const path = require('path'); const os = require('os');
// 2026-11-29 사용자 지시(속도 저하 원인 보완): CheckList E2E 가 CPU 를 먼저 쓰게 '보통 이하' 우선순위로 돈다(시험 자식 프로세스도 물려받음). 시험 내용·판정은 그대로. 끄기 = VM_TEST_PRIORITY=normal
if (process.env.VM_TEST_PRIORITY !== 'normal') { try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { } }
const args = process.argv.slice(2); const dir = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '..'));
const only = (() => { const i = args.indexOf('--only'); return i >= 0 && args[i + 1] ? args[i + 1].split(',') : null; })();
const SKIP = ['t_orch_agent_real.js', 't_orch_agent_diag.js']; const TIMEOUT = 300000; const MAXBUF = 32 * 1024 * 1024;
const files = fs.readdirSync(path.join(dir, 'test')).filter(f => /^t_.*\.js$/.test(f) && !SKIP.includes(f) && (!only || only.includes(f.replace(/\.js$/, '')))).sort();
const PAR = (() => {
  const v = parseInt(process.env.VM_TEST_PAR, 10); if (v >= 1) return { n: v, why: `VM_TEST_PAR=${v}` };
  // 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 남은 메모리 4096MB 이상이면 코어 절반(최대 8). 11:20~11:24 실측 4개 111.1초, 6개 80.8초, 8개 67.0초·60.5초(181/181 통과, 남은 메모리 최저 5617MB)
  const free = Math.round(os.freemem() / 1048576); const cores = (os.cpus() || []).length || 1; const big = Math.max(4, Math.min(8, Math.floor(cores / 2)));
  return free < 3072 ? { n: 1, why: `남은 메모리 ${free}MB < 3072MB` } : free < 4096 ? { n: 4, why: `남은 메모리 ${free}MB < 4096MB` } : { n: big, why: `기본(남은 메모리 ${free}MB, 코어 ${cores})` };
})();
const HUMAN = !args.includes('--json');
const out = { dir, at: new Date().toISOString(), files: [], pass: 0, fail: 0, skipped: SKIP, rerun: [], removed: [], par: PAR.n, parWhy: PAR.why, parRerun: [] };
const t00 = Date.now();
// 직전 실행의 파일별 소요(오래 걸린 시험 먼저 시작용). 저장소 밖 임시 폴더에 둠(VM 폴더 변경 감지에 걸리지 않게)
const MSFILE = path.join(os.tmpdir(), `vm_run_all_ms_${require('crypto').createHash('md5').update(dir.toLowerCase()).digest('hex').slice(0, 12)}.json`);
const prevMs = (() => { try { return JSON.parse(fs.readFileSync(MSFILE, 'utf8')) || {}; } catch { return {}; } })();
// 2026-11-26 개선안 20261126180319_VISION: 여러 세션이 같은 VM 폴더를 고치는 동안 전체 실행을 돌리면, 시험이 도는 사이 소스가 바뀌어 실패하는 일이 있음
//   (11-26 17:37 t_run_end.js · orch-agent.js 같은 분 수정, 17:45 t_om_job.js·t_lk_job.js 단독 통과). 실패한 시험 중 그 시험이 도는 동안 VM 폴더 *.js, *.json, test/*.js 가 바뀐 것만 단독 1번 다시 돌린다.
//   다시 돌려 통과하면 통과로 두고 rerun 목록에 바뀐 파일을 남긴다. 바뀐 파일이 없거나 다시 돌려도 실패하면 종전대로 실패
const mkRec = (f, t0, stdout, stderr, code) => {
  const text = `${stdout || ''}\n${stderr || ''}`; const lines = text.split(/\r?\n/).filter(l => l.trim());
  const pass = lines.filter(l => /^PASS /.test(l)).length; const failLines = lines.filter(l => /^FAIL |^LOAD_FAIL|^SOME FAIL|^ERROR /.test(l));
  // 2026-11-27 S-Y 보고: t_claude_usage.js 가 PASS 6 뒤 예외로 끝났는데 결과에 마지막 줄만 남아 원인 미확인. 종료 코드 0 이 아니면 stderr 끝 20줄을 errTail 로 남김
  const errTail = code !== 0 ? String(stderr || '').split(/\r?\n/).filter(l => l.trim()).slice(-20).map(l => l.slice(0, 300)) : [];
  return { t0, rec: { file: f, ok: code === 0 && !failLines.length, code, pass, fail: failLines.filter(l => /^FAIL /.test(l)).length, failLines: failLines.slice(0, 5).map(l => l.slice(0, 200)), last: (lines[lines.length - 1] || '').slice(0, 160), ...(errTail.length ? { errTail } : {}), ms: Date.now() - t0 } };
};
// 2026-12-03 사용자 지시 '게이트 시간이 너무 길어요': 시험 자식에게 workbench 후속 프로세스 조회 끔(VM_TEST_NO_DESC=1), Claude 결과 뒤 입력 닫기 대기 2500 → 200ms.
//   시험의 가짜 Claude 는 자식 프로세스를 띄우지 않음. 11:12 실측 PowerShell 조회 70회 69.2초. 종전 동작 = VM_TEST_REAL_WAIT=1
const TEST_ENV = process.env.VM_TEST_REAL_WAIT === '1' ? process.env : Object.assign({}, process.env, { VM_TEST_NO_DESC: process.env.VM_TEST_NO_DESC || '1', VM_TEST_CLAUDE_IDLE_MS: process.env.VM_TEST_CLAUDE_IDLE_MS || '200' });
// 비동기 실행(동시 실행용). 시간 제한·출력 상한은 종전 spawnSync 와 같음(제한 넘으면 '오류 ETIMEDOUT')
const runOne = f => new Promise(resolve => {
  const t0 = Date.now(); let so = '', se = '', killed = null, done = false, ch = null, tm = null, late = null;
  const end = code => { if (done) return; done = true; clearTimeout(tm); clearTimeout(late); resolve(mkRec(f, t0, so, se, code)); };
  try { ch = cp.spawn(process.execPath, [path.join(dir, 'test', f), dir], { windowsHide: true, env: TEST_ENV }); } catch (e) { return end(`오류 ${e.code || e.message}`); }
  ch.stdout.setEncoding('utf8'); ch.stderr.setEncoding('utf8');
  ch.stdout.on('data', d => { if (so.length < MAXBUF) so += d; }); ch.stderr.on('data', d => { if (se.length < MAXBUF) se += d; });
  tm = setTimeout(() => { killed = 'ETIMEDOUT'; try { ch.kill(); } catch { } late = setTimeout(() => end(`오류 ${killed}`), 5000); }, TIMEOUT);
  ch.on('error', e => end(`오류 ${e.code || e.message}`));
  ch.on('close', (code, sig) => end(killed ? `오류 ${killed}` : code == null ? `신호 ${sig}` : code));
});
const changedSince = ms => { const res = []; for (const [sub, re] of [['', /\.(js|json)$/], ['test', /\.js$/]]) { let names = []; try { names = fs.readdirSync(path.join(dir, sub)); } catch { continue; } for (const n of names) { if (!re.test(n)) continue; try { const st = fs.statSync(path.join(dir, sub, n)); if (st.isFile() && st.mtimeMs >= ms) res.push(sub ? `${sub}/${n}` : n); } catch { } } } return res; };
const print = rec => {
  if (!HUMAN) return;
  if (rec.removed) { console.log(`DEL  ${rec.file}  실행 중 삭제(실패로 세지 않음)`); return; }
  console.log(`${rec.ok ? 'OK  ' : 'FAIL'} ${rec.file}  PASS ${rec.pass}${rec.failLines.length ? `  ${rec.failLines[0].slice(0, 120)}` : ''}${rec.rerun ? '  (재실행 통과)' : ''}${rec.parRerun ? '  (동시 실패, 혼자 다시 돌려 통과)' : ''}  ${Math.round(rec.ms / 100) / 10}s`);
  if (!rec.ok && rec.errTail) { const t = rec.errTail; const i = t.findIndex(l => /^\s*\w*Error\b|^\s*\w+Error:/.test(l)); for (const l of (i >= 0 ? t.slice(Math.max(0, i - 3), i + 4) : t.slice(-8))) console.log(`     | ${l}`); } // 예외 문구 줄 앞 3줄(파일:줄, 코드), 뒤 3줄(호출 위치)
};
const finish = rec => { out.files.push(rec); if (!rec.removed) { out.pass += rec.pass; out.fail += rec.fail; } print(rec); };
// 2026-11-26 개선안 20261126190701_SELF: 실행 도중 지워진 시험(다른 세션이 만들다 지운 파일)은 실패로 세지 않고 removed 로 따로 적음(19:00 t_session_continue.js 실측)
const asRemoved = (f, rec) => { if (rec.ok || fs.existsSync(path.join(dir, 'test', f))) return false; rec.ok = true; rec.removed = '실행 중 삭제'; rec.fail = 0; out.removed.push(f); return true; };
// 실패 판정: 그 시험이 도는 동안 소스가 바뀌었으면 단독 1회 재실행(rerun). solo = 동시 실행에서 실패한 시험이면 소스 변경이 없어도 혼자 다시 돌려 그 결과로 판정
const settle = async (f, t0, rec, solo) => {
  if (asRemoved(f, rec)) return rec;
  if (rec.ok) return rec;
  const changed = changedSince(t0); // 그 시험 시작 뒤 바뀐 파일만(앞 시험이 바꾼 파일은 넣지 않음)
  if (changed.length) {
    const again = (await runOne(f)).rec;
    if (asRemoved(f, again)) return again;
    out.rerun.push({ file: f, changed: changed.slice(0, 10), first: { code: rec.code, fail: rec.fail, failLines: rec.failLines.slice(0, 2) }, ok: again.ok });
    if (again.ok) { again.rerun = `실행 중 소스 변경 뒤 단독 재실행 통과(바뀐 파일 ${changed.slice(0, 5).join(', ')}${changed.length > 5 ? ` 외 ${changed.length - 5}` : ''})`; return again; }
    return rec;
  }
  if (!solo) return rec;
  const again = (await runOne(f)).rec;
  if (asRemoved(f, again)) return again;
  const first = { code: rec.code, fail: rec.fail, failLines: rec.failLines.slice(0, 2), ms: rec.ms };
  if (again.ok) { out.parRerun.push({ file: f, first }); again.parRerun = `동시 실행 중 실패, 혼자 다시 돌려 통과(첫 실패 ${first.failLines[0] || `종료 코드 ${first.code}`})`.slice(0, 300); return again; }
  again.parSolo = `동시 실행 실패 뒤 혼자 다시 돌려도 실패(첫 실패 ${first.failLines[0] || `종료 코드 ${first.code}`})`.slice(0, 300); return again;
};
(async () => {
  if (PAR.n <= 1) {
    for (const f of files) { const { t0, rec } = await runOne(f); finish(await settle(f, t0, rec, false)); }
  } else {
    // 오래 걸린 시험 먼저(직전 기록 있는 것 소요 큰 순, 기록 없는 것은 그 뒤 이름순)
    const order = files.slice().sort((a, b) => { const x = prevMs[a], y = prevMs[b]; if (x != null && y != null) return y - x || (a < b ? -1 : 1); if (x != null) return -1; if (y != null) return 1; return a < b ? -1 : a > b ? 1 : 0; });
    const failed = []; let next = 0;
    const worker = async () => { while (next < order.length) { const f = order[next++]; const { t0, rec } = await runOne(f); if (rec.ok || asRemoved(f, rec)) finish(rec); else failed.push({ f, t0, rec }); } };
    await Promise.all(Array.from({ length: Math.min(PAR.n, order.length) }, worker));
    // 동시 실행에서 실패한 시험 = 나머지가 다 끝난 뒤 이름순으로 하나씩 혼자 다시 돌림
    failed.sort((a, b) => (a.f < b.f ? -1 : 1));
    for (const x of failed) finish(await settle(x.f, x.t0, x.rec, true));
    out.files.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  }
  out.sec = Math.round((Date.now() - t00) / 100) / 10; out.ok = out.files.every(x => x.ok);
  try { const ms = { ...prevMs }; for (const r of out.files) if (!r.removed) ms[r.file] = r.ms; fs.writeFileSync(MSFILE, JSON.stringify(ms)); } catch { }
  if (HUMAN) {
    for (const p of out.parRerun) console.log(`PAR  ${p.file}  동시 실행 중 실패, 혼자 다시 돌려 통과  첫 실패: ${(p.first.failLines[0] || `종료 코드 ${p.first.code}`).slice(0, 120)}`);
    console.log(`${out.ok ? 'ALL OK' : 'SOME FAIL'}  파일 ${out.files.filter(x => x.ok).length}/${out.files.length}  PASS ${out.pass}  FAIL ${out.fail}  재실행 ${out.rerun.length}  삭제 ${out.removed.length}  동시 ${out.par}  동시실패 단독통과 ${out.parRerun.length}  ${out.sec}s`);
  }
  // 2026-12-08 사용자 '토큰을 아끼기 위해서 할수 있는 보완': 사람용 출력(--json 없음)은 RESULT JSON 을 파일로만 남기고 경로 1줄만 보임.
  //   실측(12-08 06:5x, 지난 7일 세션 기록): run_all 명령 결과 997건이 뒤 응답에서 다시 읽힌 양 29.7M토큰, 그중 500자 넘는 줄(RESULT JSON 한 줄, 252파일 약 60KB)이 든 결과 22.4M.
  //   사람용 줄(파일별 OK/FAIL, 실패 첫 줄, 예외 끝줄, PAR, 합계)은 그대로. --json(자가진단 S2, 반영 게이트)은 종전대로 RESULT <JSON>
  if (HUMAN) { const rf = path.join(os.tmpdir(), `vm_run_all_result_${require('crypto').createHash('md5').update(dir.toLowerCase()).digest('hex').slice(0, 12)}.json`); try { fs.writeFileSync(rf, JSON.stringify(out)); console.log('RESULT_FILE ' + rf); } catch { console.log('RESULT ' + JSON.stringify(out)); } }
  else console.log('RESULT ' + JSON.stringify(out));
  process.exit(out.ok ? 0 : 1);
})();
