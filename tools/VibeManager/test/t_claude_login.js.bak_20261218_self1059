'use strict';
// 2026-12-04 사용자 'Claude Code 정상 사용되나요? 사용이 안 될 때는 Claude 로그인 처리', '/login 과정을 자동으로', 'VMO 가 로그인 안 되어 오류 반복 때 로그인 액션 진행'
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const cl = require(path.join(dir, 'claude-login'));
let ok = true; const chk = (n, c, d) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + (d || ''))); ok = ok && !!c; };
const REAL = 'Failed to authenticate: this login reached its time limit and cannot be renewed. Run `claude auth login` to sign in again, or use `claude setup-token` and set CLAUDE_CODE_OAUTH_TOKEN for unattended jobs';

chk('① 06:45 실제 실패 문구 = 로그인 실패', cl.isAuthFail(REAL) && cl.isAuthFail('Please run /login') && cl.isAuthFail('OAuth token has expired'));
chk('① 다른 오류 = 로그인 실패 아님', !cl.isAuthFail('ORA-00904 invalid identifier') && !cl.isAuthFail('') && !cl.isAuthFail(null));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cl-'));
const mkRunner = seq => { let i = 0; return (cmd, args, done) => { const s = seq[Math.min(i++, seq.length - 1)]; setImmediate(() => done(null, JSON.stringify(s))); }; };

(async () => {
  const until = async (f, ms) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 10)); }; // 12-18 고정 대기(200, 60ms) → 조건 대기(최대 3초), 부하 때 FAIL ③(flaky_tests.jsonl:33)
  // ②로그인 안 됨 → 됨 : 터미널 1번, onDone(true), 안내 2줄, 기록
  cl._reset(); let opened = 0; const said = []; let doneOk = null;
  const r1 = cl.start({ root: tmp, source: 'VMA', reason: REAL, post: t => said.push(t), onDone: ok2 => { doneOk = ok2; }, open: () => { opened++; return true; }, runner: mkRunner([{ loggedIn: false }, { loggedIn: false }, { loggedIn: true, loginExpiresAt: '2027-01-01T00:00:00Z', email: 'x' }]), firstMs: 0, pollMs: 5 });
  const r2 = cl.start({ root: tmp, source: 'VMU#1', post: t => said.push(t), open: () => { opened++; return true; } });
  await until(() => doneOk !== null, 3000);
  chk('② 시작 = 터미널 1번(진행 중 두 번째 요청은 합류)', r1 === 'started' && r2 === 'joined' && opened === 1, JSON.stringify({ r1, r2, opened }));
  chk('② 로그인 확인 = onDone(true), 안내에 계정 고르기와 만료일', doneOk === true && said.some(t => /계정\(Google\)을 고르고 허용/.test(t)) && said.some(t => /로그인 확인.*만료 2027-01-01/.test(t)), JSON.stringify(said));
  const log = fs.readFileSync(path.join(tmp, '.vibe', 'orch', 'claude_login.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  chk('② 기록 = start, ok(메일 주소는 남기지 않음)', log[0].ev === 'start' && log[log.length - 1].ev === 'ok' && !/@/.test(JSON.stringify(log)));

  // ③ 이미 로그인 상태(만료 시각 A)에서 시작 → 만료 시각이 B 로 바뀌어야 끝
  cl._reset(); let d3 = null;
  cl.start({ root: tmp, source: '/login', open: () => true, onDone: v => { d3 = v; }, runner: mkRunner([{ loggedIn: true, loginExpiresAt: 'A' }, { loggedIn: true, loginExpiresAt: 'A' }, { loggedIn: true, loginExpiresAt: 'B' }]), firstMs: 0, pollMs: 5 });
  await until(() => d3 !== null, 3000);
  chk('③ 로그인된 채로 /login = 새 로그인(만료 시각 바뀜)까지 기다림', d3 === true && cl._st.on === false);

  // ④ VMO = 10분 안 2번째 실패에 시작, 로그인 아닌 오류는 세지 않음
  cl._reset(); let op4 = 0; const o4 = { root: tmp, source: 'VMO', open: () => { op4++; return true; }, runner: mkRunner([{ loggedIn: false }]), firstMs: 100000 };
  const a = cl.noteFail(o4, 'ORA-01403'); const b = cl.noteFail(o4, REAL); const c = cl.noteFail(o4, REAL); const d = cl.noteFail(o4, REAL);
  chk('④ VMO 반복 실패 = 2번째에 로그인 창, 그 뒤는 합류', a === '' && b === 'counted' && c === 'started' && d === 'joined' && op4 === 1, JSON.stringify({ a, b, c, d, op4 }));
  cl._reset();

  // ⑤ 연결 위치
  const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'); const ex = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8');
  chk('⑤ VMA, VMU 실패 = 실행 끝 뒤 로그인, 확인 뒤 실패한 글 다시 보냄', wb.includes("require('./claude-login').isAuthFail(j.result)) this._authFail = { prompt, harness, hmeta") && wb.includes('if (this._authFail) { const af = this._authFail; this._authFail = null; try { authLogin(this, p, af); }') && wb.includes("wb.askClaude(p, af.prompt, af.harness,"));
  chk('⑤ /login 입력 = AI 에 안 보내고 로그인 창', /if \(\/\^\\\/login\\s\*\$\/i\.test\(String\(m\.text \|\| ''\)\.trim\(\)\)\) \{[^\n]*authLogin\(wb, p, null\);[^\n]*break; \}/.test(wb)); // 12-17 R577: 로그인 뒤 대기 칩 응답(pendEnd) 1건 허용
  chk('⑤ VMW 업무 실행 = 반복 기준(noteFail), VMO = orch-agent noteFail', wb.includes('if (af && wb.headless) return cl.noteFail(') && ag.includes("require('./claude-login').noteFail({ root: p.root, source: 'VMO' }"));
  chk('⑤ 만료 24시간 전 알림 = 시작 30초 뒤, 6시간마다', ex.includes("cl.checkExpiry({ root: paths().root })") && ex.includes('setTimeout(chk, 30000)') && ex.includes('setInterval(chk, 6 * 3600 * 1000)'));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
