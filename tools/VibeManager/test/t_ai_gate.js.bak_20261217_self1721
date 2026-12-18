// 2026-12-07 사용자 지시 시험 — 임시 폴더, 실제 Claude 호출 없음, 실제 .vibe 와 harness.json 에 쓰지 않음
//   'VMO 상단에 "AI 검토 켬 · 상한 없음" 이 보입니다. 현재는 90% 상한 … 90%상한으로 표기하고, AI컴토에 대한 상단 설정도 설정에 추가'
//   '90% 상한이면 AI 작업을 멈춰야 하는데, 방금 큰그림이 실행되는것이 보였습니다'
//   '감시 모듈을 제외한 모든 AI 작업은 상한선이 넘어가면 작업을 할 수 없도록'
//   'SOURCE BACKUP 은 VM Source Backup 으로 명칭 변경'
//   사용: node test/t_ai_gate.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const harnessDir = path.resolve(dir, '..', 'Harness');
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const rd = f => fs.readFileSync(f, 'utf8');

// ① ai-gate.js 판정, 상한 글
const gate = require(path.join(dir, 'ai-gate'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vm-aigate-'));
const hj = o => { fs.writeFileSync(path.join(tmp, 'harness.json'), JSON.stringify({ orch: o })); return { root: tmp, harnessDir: tmp, vibeDir: path.join(tmp, '.vibe') }; };
const fut = Date.now() + 3600000; const past = Date.now() - 1000;
const U = (w, f) => ({ weekly: { pct: w, resetsAt: fut }, windows: [{ type: 'seven_day', pct: w, resetsAt: fut }].concat(f == null ? [] : [{ type: 'five_hour', pct: f, resetsAt: fut }]) });
{
  let p = hj({ aiWeeklyStopPct: 90 });
  const L = gate.check(p, { noMem: true, usage: U(92) });
  chk('① 주간 92% ≥ 90 = 멈춤, 글', L.stop && L.pct === 92 && L.lim === 90 && /AI 주간 한도 92%\(멈춤 기준 90%\)/.test(L.why), JSON.stringify(L));
  chk('① 주간 89% = 진행', !gate.check(p, { noMem: true, usage: U(89) }).stop);
  chk('① 재설정 시각 지남 = 진행', !gate.check(p, { noMem: true, usage: { weekly: { pct: 95, resetsAt: past } } }).stop);
  chk('① 5시간 91%, 5시간 키 없음 = 주간 90 따름 = 멈춤', gate.check(p, { noMem: true, usage: U(50, 91) }).session === true);
  p = hj({ aiWeeklyStopPct: 90, aiSessionStopPct: 95 });
  chk('① 5시간 91%, 5시간 95 = 진행', !gate.check(p, { noMem: true, usage: U(50, 91) }).stop);
  p = hj({});
  chk('① 키 없음 = 100(다 쓴 때만)', !gate.check(p, { noMem: true, usage: U(99) }).stop && gate.check(p, { noMem: true, usage: U(100) }).stop);
  p = hj({ aiWeeklyStopPct: 0, aiSessionStopPct: 0 });
  chk('① 0 = 상한 없음', !gate.check(p, { noMem: true, usage: U(100, 100) }).stop);
  chk('① 사용량 없음 = 진행', !gate.check(hj({ aiWeeklyStopPct: 90 }), { noMem: true, usage: null }).stop);
  chk('① 상한 글 = 90% 상한', gate.capText(gate.caps(hj({ aiWeeklyStopPct: 90 }))) === '90% 상한');
  chk('① 상한 글 = 주간 90%, 5시간 80% 상한', gate.capText(gate.caps(hj({ aiWeeklyStopPct: 90, aiSessionStopPct: 80 }))) === '주간 90%, 5시간 80% 상한');
  chk('① 상한 글 = 상한 없음', gate.capText(gate.caps(hj({ aiWeeklyStopPct: 0, aiSessionStopPct: 0 }))) === '상한 없음');
  chk('① 상한 글 = 키 없음 100% 상한', gate.capText(gate.caps(hj({}))) === '100% 상한');
  chk('① 멈춤 안내 글 = 감시 계속, 설정 위치', /감시는 계속/.test(gate.blockText(L, 'VMO 대화')) && /AI 주간 한도 상한/.test(gate.blockText(L)));
}

// ② 감시 외 AI 호출 길목에 상한 검사
{
  const ag = rd(path.join(dir, 'orch-agent.js'));
  chk('② orch-agent.aiLimit = ai-gate.check', /function aiLimit\(o?\) \{[\s\S]{0,500}try \{ p = P\(\) \|\| \{\}; \} catch \{ p = \{\}; \}[^\n]*\n(?:  \/\/[^\n]*\n)*  return require\('\.\/ai-gate'\)\.check\(p(?:, \{ noMem: batchNoMem\(o\) \})?\);/.test(ag));
  const rc = ag.slice(ag.indexOf('function runClaude(prompt, opts) {'), ag.indexOf('function runClaude(prompt, opts) {') + 1400); /* 2026-12-17 aiLimit 인자로 첫 줄이 길어짐 */
  chk('② runClaude 첫머리 = 상한이면 Claude 실행 없이 limited', /const L = aiLimit\(.*?\); if \(L\.stop\)[^\n]*limited: true/.test(rc) && rc.indexOf('aiLimit(') < rc.indexOf('const args'));
  // 개선안 20261216213338_SELF: 주 자리 길과 따로 잡는 길(side) 둘 다 slotEv('take') 전에 aiLimit().stop 이면 null. 사람 지시(manual)도 상한 검사
  { const rl = (ag.split('\n').find(s => s.startsWith('function reserve(id, opts) {')) || '');
    const segs = rl.split("slotEv('take'"); const lim = /const L = aiLimit\((?:\{ id \})?\); if \(L\.stop\) \{ limitNote\(L, \(opts && opts\.manual\) \? 'VMO 반영\(사람 지시\)' : 'VMO 자동 반영'\); return null; \}/;
    chk('② reserve = 사람 지시(manual)도 상한 검사, 주 자리와 따로 잡는 길 둘 다', segs.length === 3 && lim.test(segs[0]) && lim.test(segs[1].slice(segs[1].indexOf('return held;'))) && /if \(busy \|\| held\) \{ if \(sideWhy\(id\)\) \{ wantApply\(id\); return null; \}/.test(segs[0]), `take ${segs.length - 1}`); }
  chk('② VMO 대화 = 상한 멈춤 글로 끝냄', /if \(r\.limited\) \{ say\('end', \{ ok: false, text: require\('\.\/ai-gate'\)\.blockText/.test(ag));
  const vi = rd(path.join(dir, 'orch-vision.js')); const run = vi.slice(vi.indexOf('async function run(manual) {'));
  chk('② 큰 그림 = 시작 표시, 지시문 만들기 전에 상한 검사(사람 지시 포함)', run.indexOf('agent.aiLimit()') > 0 && run.indexOf('agent.aiLimit()') < run.indexOf("say('start'") && run.indexOf('agent.aiLimit()') < run.indexOf('buildPrompt(c)') && !/!manual && L && L\.stop/.test(run.slice(0, 900)));
  const co = rd(path.join(dir, 'orch-consult.js')); const crun = co.slice(co.indexOf('async function run(manual, topic) {'));
  chk('② 컨설팅 = 요청 기록 전에 상한 검사(직접 요청 포함)', crun.indexOf('agent.aiLimit()') > 0 && crun.indexOf('agent.aiLimit()') < crun.indexOf("cev('consult.request'"));
  const wb = rd(path.join(dir, 'workbench.js')); const ac = require('./_src_range').fnBody(wb, '  askClaudeCore(p, prompt, harness, hmeta = {}) {', 'this.copilotEligible(hmeta)'); // 2026-12-09 개선안 20261209160405_SELF: 고정 3000자 대신 선언부터 Copilot 갈림까지
  chk('② VMU, VMA 대화, 체인 단계 = Claude, Copilot 갈림 전에 상한 검사', ac.indexOf("require('./ai-gate').check(p)") > 0 && ac.indexOf("require('./ai-gate').check(p)") < ac.indexOf('this.copilotEligible(hmeta)') && /limited: true/.test(ac));
  chk('② VMO 상단 자료 = d.ai.cap(상한 글, 멈춤)', /d\.ai\.cap = \{ weekly: cp0\.weekly[^}]*text: gt\.capText\(cp0, true\)[^}]*stop: !!L0\.stop/.test(wb));
  const br = rd(path.join(dir, 'copilot-bridge.js'));
  chk('② Copilot 중계 /ask = 상한이면 done ok false', /require\('\.\/ai-gate'\)\.check\(\{ root, vibeDir: path\.join\(root, '\.vibe'\) \}\)[^\n]*limited: true/.test(br));
  const rl = rd(path.join(harnessDir, 'repair-loop.js')); const ej = rd(path.join(harnessDir, 'e2e-judge.js'));
  chk('② repair-loop Claude 호출 = 상한 검사', /function claudeCall\(input, sess, streamFile\) \{\r?\n  \{ const why = aiGateStop\(\); if \(why\) return \{ code: -3/.test(rl));
  chk('② e2e-judge 독립 판정 = 상한 검사', /function askClaude\(\) \{\n  \{ const why = aiGateStop\(\); if \(why\) failRec/.test(ej));
  const lc = rd(path.join(harnessDir, 'verify', 'llm_call.py'));
  chk('② llm_call.ask = 호출 전에 ai_gate 검사', lc.indexOf('ai_gate.check()') > 0 && lc.indexOf('ai_gate.check()') < lc.indexOf('rc, out, err, m, e = _spawn('));
  const watch = rd(path.join(dir, 'orch-watch.js'));
  chk('② 감시(orch-watch) = 상한 검사 없음(감시 계속)', !/aiLimit|ai-gate/.test(watch));
}

// ③ python 도구 자체 시험
for (const [f, n] of [['ai_gate.py', '③ ai_gate.py --selftest'], ['set_ai_stop_pct.py', '③ set_ai_stop_pct.py --selftest']]) {
  const r = cp.spawnSync('python', [path.join(harnessDir, 'verify', f), '--selftest'], { encoding: 'utf8', env: Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' }), timeout: 60000, windowsHide: true });
  chk(n, r.status === 0 && /selftest PASS/.test(r.stdout || ''), (r.stdout || '') + (r.stderr || ''));
}

// ④ 설정 화면 항목, VMO 상단 글
{
  const st = JSON.parse(rd(path.join(dir, 'steps.json')).replace(/^﻿/, '')); const all = []; JSON.stringify(st, (k, v) => { if (v && v.id && v.script) all.push(v); return v; });
  const env = require(path.join(dir, 'vm-settings-env'));
  fs.writeFileSync(path.join(tmp, 'harness.json'), JSON.stringify({ llmReview: true, orch: { aiWeeklyStopPct: 90 } }));
  const api = { paths: () => ({ root: tmp, harnessDir: tmp, extDir: dir }), findTask: id => all.find(x => x.id === id) };
  const rows = env.rows(api); const w = rows.find(r => r.task === 'S8.aiWeeklyStop'); const s = rows.find(r => r.task === 'S8.aiSessionStop');
  chk('④ 설정 AI 주간 한도 상한 = 90, CheckList, AI 검토 묶음', w && w.value === '90' && w.valueLabel === '90%' && !w.isDef && w.cat === 'CheckList, AI 검토', JSON.stringify(w && { v: w.value, l: w.valueLabel, c: w.cat }));
  chk('④ 설정 AI 5시간 한도 상한 = 주간과 같음(기본)', s && s.value === 'SAME' && s.isDef && s.cat === 'CheckList, AI 검토', JSON.stringify(s && { v: s.value, l: s.valueLabel, c: s.cat }));
  const oc = rd(path.join(dir, 'orchestra.js'));
  chk('④ VMO 상단 AI 검토 글 = USD 없이 사용률 상한(d.ai.cap.text), 멈춤 표시', /d\.ai\.cap\.text:d\.ai\.cap\.textEn\)\+\(d\.ai\.cap\.stop\?\(KO\?' · 멈춤'/.test(oc) && !/d\.ai\.budget\+' USD'/.test(oc));
}

// ⑤ VM Source Backup 이름
{
  const q = rd(path.join(dir, 'quick.json'));
  chk('⑤ quick.json 메뉴 = ⬆️ VM Source Backup(한글, 영문)', /"label": "⬆️ VM Source Backup"/.test(q) && /"label_en": "⬆️ VM Source Backup"/.test(q) && !/"label(_en)?": "⬆️ Source Backup"/.test(q));
  chk('⑤ 설정 연결, 계정 칸 제목 = VM Source Backup', /title: 'VM Source Backup'/.test(rd(path.join(dir, 'vm-settings-conn.js'))));
}

try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
