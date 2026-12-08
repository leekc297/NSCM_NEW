'use strict';
// 2026-12-04 사용자 'Claude Code 정상 사용되나요? 사용이 안 될 때는 Claude 로그인 처리를 할 수 있도록', '/login 하고 팝업을 열고 google 로그인을 선택해서 로그인. 이 과정을 자동으로',
//   'VMO 가 Claude 로그인이 안 되어 오류가 반복해서 발생하는 경우에 이 로그인 액션을 진행'
//   06:45 VMA 실패 문구 = 'Failed to authenticate: this login reached its time limit and cannot be renewed. Run `claude auth login` ...'
//   자동으로 하는 일 = 실패 문구 알아챔 → VS Code 터미널 'Claude 로그인' 에서 claude auth login 실행(브라우저 로그인 창이 열림)
//     → 3초마다 claude auth status 로 로그인 끝을 확인 → 끝나면 알림, 부른 쪽 onDone(실패한 글 다시 보내기 등)
//   사람이 하는 일 = 브라우저에서 계정 고르기(Google), 허용 누르기. 구글 계정 비밀번호 입력, 계정 고르기는 VM 이 대신하지 않음(계정 보안)
//   VMO = 같은 실패가 10분 안 2번이면 시작(noteFail). VMA, VMU = 사람이 보는 창이라 첫 실패에 시작. 로그인 진행 중이면 새로 열지 않음
const fs = require('fs');
const path = require('path');
const cp = require('./proc-registry').cp('claude-login'); // VM 하위 프로세스 원장(proc-registry) 경유

const FAIL_RE = /Failed to authenticate|reached its time limit and cannot be renewed|Please run \/login|Run `?claude auth login|OAuth token has expired|Invalid API key|Not logged in|authentication_error|invalid_grant/i;
const POLL_MS = 3000, WAIT_MS = 10 * 60 * 1000, REPEAT_N = 2, REPEAT_MS = 10 * 60 * 1000, EXPIRE_WARN_MS = 24 * 3600 * 1000;
const st = { on: false, since: 0, timer: null, waiters: [], fails: [], lastOkMs: 0, warnedExp: '' };

function copilotOn() { try { return require('./copilot-lm').provider() === 'copilot'; } catch { return false; } }
function isAuthFail(text) { return FAIL_RE.test(String(text || '')); }
function claudeBin() { return process.env.VM_CLAUDE_BIN || 'claude'; }

/** claude auth status(JSON) → { loggedIn, expiresAt, email, method } · 실패 = { loggedIn: false, err } */
function status(cb, runner) {
  const run = runner || ((cmd, args, done) => cp.execFile(cmd, args, { windowsHide: true, timeout: 30000 }, done));
  run(claudeBin(), ['auth', 'status'], (err, out) => {
    let j = null; try { j = JSON.parse(String(out || '').trim()); } catch { j = null; }
    if (!j) return cb({ loggedIn: false, err: err ? String(err.message || err).slice(0, 200) : '응답 해석 실패' });
    cb({ loggedIn: !!j.loggedIn, expiresAt: j.loginExpiresAt || '', email: j.email || '', method: j.authMethod || '' });
  });
}

function logLine(root, o) {
  if (!root) return;
  try { const f = path.join(root, '.vibe', 'orch', 'claude_login.jsonl'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.appendFileSync(f, JSON.stringify(Object.assign({ at: new Date().toISOString() }, o)) + '\n'); } catch { /* 기록 실패는 무시 */ }
}

function vsc() { try { return require('vscode'); } catch { return null; } }
function notify(msg, warn) { const v = vsc(); if (!v) return; try { (warn ? v.window.showWarningMessage : v.window.showInformationMessage)(msg); } catch { } }

/** 로그인 터미널 열기. 같은 이름 터미널이 있으면 닫고 새로 엶 */
function openTerminal(root) {
  const v = vsc(); if (!v) return false;
  try {
    for (const t of v.window.terminals) if (t.name === 'Claude 로그인') try { t.dispose(); } catch { }
    const t = v.window.createTerminal({ name: 'Claude 로그인', cwd: root || undefined });
    t.show(true); t.sendText(`${claudeBin()} auth login`, true); return true;
  } catch { return false; }
}

/**
 * 로그인 시작. opt = { root, source('VMA'|'VMU'|'VMO'|'/login'), reason, onDone(ok, s), post(text) 창 안내, runner(시험), open(시험) }
 * 진행 중이면 onDone 만 더하고 끝(터미널을 또 열지 않음)
 */
function start(opt) {
  opt = opt || {};
  if (copilotOn()) { try { if (opt.post) opt.post('AI 접속 = Copilot 이라 Claude 로그인을 하지 않습니다(VM 설정 > AI 접속)'); } catch { } return ''; }
  if (opt.onDone) st.waiters.push(opt.onDone);
  const say = t => { try { if (opt.post) opt.post(t); } catch { } };
  if (st.on) { say('Claude 로그인 진행 중입니다. 브라우저 로그인 창에서 계정을 고르면 이어서 진행합니다'); return 'joined'; }
  st.on = true; st.since = Date.now();
  logLine(opt.root, { ev: 'start', source: opt.source || '', reason: String(opt.reason || '').slice(0, 300) });
  const opened = (opt.open || openTerminal)(opt.root);
  const m = `Claude 로그인이 필요합니다(${opt.source || 'VM'}). ${opened ? "터미널 'Claude 로그인' 에서 claude auth login 을 실행했습니다. 브라우저 창에서 계정(Google)을 고르고 허용을 누르면 VM 이 로그인 끝을 확인하고 이어서 진행합니다" : '터미널을 열지 못했습니다. 명령 창에서 claude auth login 을 실행하세요'}`;
  say(m); notify(m, true);
  const finish = (ok, s) => {
    st.on = false; if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    if (ok) { st.lastOkMs = Date.now(); st.fails = []; }
    logLine(opt.root, { ev: ok ? 'ok' : 'timeout', source: opt.source || '', sec: Math.round((Date.now() - st.since) / 1000), email: s && s.email ? 'set' : '', expiresAt: s && s.expiresAt || '' });
    const msg = ok ? `Claude 로그인 확인(${Math.round((Date.now() - st.since) / 1000)}초). 만료 ${String(s.expiresAt || '').slice(0, 10) || '미확인'}` : `Claude 로그인 확인 실패(${Math.round(WAIT_MS / 60000)}분 안에 로그인 안 됨). 다시 하려면 입력 칸에 /login`;
    say(msg); notify(msg, !ok);
    const ws = st.waiters.splice(0); for (const w of ws) try { w(ok, s); } catch { }
  };
  // 이미 끝난 로그인(만료 전 토큰)으로 상태가 바로 참이면 다시 실패한 원인이 로그인 아님 → 그래도 사람이 터미널에서 로그인할 수 있게 열어 두고, 상태가 바뀐(만료 시각이 달라진) 뒤를 끝으로 봄
  let first = null;
  const tick = () => {
    status(s => {
      if (!st.on) return;
      if (first === null) first = s.loggedIn ? (s.expiresAt || 'in') : '';
      const changed = s.loggedIn && (first === '' || (s.expiresAt || 'in') !== first);
      if (changed) return finish(true, s);
      if (Date.now() - st.since > WAIT_MS) return finish(false, s);
      st.timer = setTimeout(tick, opt.pollMs || POLL_MS);
    }, opt.runner);
  };
  st.timer = setTimeout(tick, opt.firstMs != null ? opt.firstMs : 1000);
  return 'started';
}

/** VMO 등 사람이 안 보는 실행: 로그인 실패를 세고 10분 안 2번이면 시작. 반환 = 'started'|'joined'|'counted'|'' */
function noteFail(opt, text) {
  if (copilotOn()) return ''; // 2026-12-07 AI 접속 = Copilot: Claude 로그인을 쓰지 않음
  if (!isAuthFail(text)) return '';
  const now = Date.now(); st.fails = st.fails.filter(t => now - t < REPEAT_MS); st.fails.push(now);
  logLine(opt && opt.root, { ev: 'fail', source: (opt && opt.source) || '', n: st.fails.length, text: String(text || '').slice(0, 200) });
  if (st.on) return start(opt);
  if (st.fails.length < ((opt && opt.repeat) || REPEAT_N)) return 'counted';
  return start(Object.assign({ reason: `로그인 실패 ${st.fails.length}번(10분 안)` }, opt));
}

/** 만료 24시간 전 알림(창 열 때 1번, 하루 1번). cb(msg|'') */
function checkExpiry(opt, cb) {
  if (copilotOn()) { if (cb) cb(''); return; } // 2026-12-07 AI 접속 = Copilot: Claude 로그인 만료 알림 안 함
  status(s => {
    let msg = '';
    if (s.loggedIn && s.expiresAt) {
      const left = Date.parse(s.expiresAt) - Date.now();
      if (left > 0 && left < EXPIRE_WARN_MS && st.warnedExp !== s.expiresAt) { st.warnedExp = s.expiresAt; msg = `Claude 로그인이 ${Math.round(left / 3600000)}시간 뒤 만료됩니다(${s.expiresAt.slice(0, 16).replace('T', ' ')} UTC). 입력 칸에 /login 을 보내면 미리 다시 로그인합니다`; notify(msg, true); }
    } else if (!s.loggedIn && !st.on) msg = 'Claude 로그인 안 됨. 입력 칸에 /login 을 보내면 로그인 창을 엽니다';
    if (cb) cb(msg, s);
  }, opt && opt.runner);
}

module.exports = { isAuthFail, status, start, noteFail, checkExpiry, openTerminal, FAIL_RE, POLL_MS, WAIT_MS, REPEAT_N, REPEAT_MS, _st: st, _reset: () => { if (st.timer) clearTimeout(st.timer); Object.assign(st, { on: false, since: 0, timer: null, waiters: [], fails: [], lastOkMs: 0, warnedExp: '' }); } };
