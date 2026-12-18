'use strict';
// 2026-12-04 사용자 'VMA 에서 실행 중일 때 VMO 에 프롬프트 자리에 - 가 들어가서 어떤 작업인지 안 보임 → 프롬프트 요약'
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const vs = new Proxy({}, { get: (t, k) => {
  if (k === 'window') return new Proxy({}, { get: () => () => Promise.resolve(undefined) });
  if (k === 'commands') return { executeCommand: () => Promise.resolve(), registerCommand: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vmalbl-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
require(path.join(dir, 'orch-events')).init(vibeDir);
const wb = require(path.join(dir, 'workbench')); const pb = wb._promptBrief;

chk('① 첫 줄 앞부분(60자 + …)', pb('VMA 의 이중진자운동 아이콘을 상단에서 제거하고 CONSOLE 의 제일 하단에 현재 표기되고 있는 Crafting 왼쪽의 움직이는 아이콘\n둘째 줄') === 'VMA 의 이중진자운동 아이콘을 상단에서 제거하고 CONSOLE 의 제일 하단에 현재 표기되고 있는 Crafting 왼쪽의 움직이는 아이콘'.slice(0, 60) + '…', JSON.stringify(pb('VMA 의 이중진자운동 아이콘을 상단에서 제거하고 CONSOLE 의 제일 하단에 현재 표기되고 있는 Crafting 왼쪽의 움직이는 아이콘')));
chk('① VM 머리말이 붙은 글 = 참고 후 뒤 사람 글만', pb('[작업 모드 = DB MODE] 긴 머리말 — 참고 후: 작업 고르기 클릭 시 느림') === '작업 고르기 클릭 시 느림');
chk('① 빈 줄, [..] 한 줄은 건너뜀, 빈 글 = 빈 값', pb('\n[화면 ID 없음]\n  /login  \n') === '/login' && pb('') === '' && pb(null) === '');

// ② orch-state: claude.start label → claude.label 로 마지막 글 요약 갱신 → end 에 삭제
const st = require(path.join(dir, 'orch-state'));
const base = { pid: 111, wb: 2, screen: '', win: 'vma', source: 'prompt', childPid: 999, ms: Date.now() };
st.apply(Object.assign({ type: 'claude.start', label: '첫 글 요약' }, base), true);
const c1 = st.snapshot().claudes.find(c => c.pid === 999);
st.apply(Object.assign({ type: 'claude.label', label: '추가 글 요약' }, base), true);
const c2 = st.snapshot().claudes.find(c => c.pid === 999);
st.apply(Object.assign({ type: 'claude.end' }, base), true);
chk('② 시작 = 첫 글 요약, 추가 글 = 마지막 글 요약, 끝 = 카드 없음', c1 && c1.label === '첫 글 요약' && c2 && c2.label === '추가 글 요약' && !st.snapshot().claudes.some(c => c.pid === 999), JSON.stringify([c1 && c1.label, c2 && c2.label]));

// ③ 연결 위치
const w = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const o = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
chk('③ claude.start label = 화면 ID 없는 실행만 요약', w.includes("label: String(hmeta.label || (!s.id ? promptBrief(hmeta.text || prompt) : '')).slice(0, 140)"));
chk('③ 진행 중 추가 글 = claude.label 사건', w.includes("if (!s.id) { const lb = promptBrief(text); if (lb) try { evt(p, 'claude.label', Object.assign({}, evCB, { label: lb })); }"));
chk("③ VMO 카드 = 화면 ID 없고 요약 있으면 '-' 자리에 요약(풍선에 전체)", o.includes(`'<b title="'+esc(c.label)+'">'+esc(c.label)+'</b><span>'+esc(c.source||'AI Agent')+'</span>'`) && o.includes("esc(c.screen||(c.wb===0?'VMO':'-'))"));
// ④ 2026-12-16 R574: VMO Agent 입력칸 전송 뒤 '보내는 중 · VM 대기 N초' 칩(workbench.js 와 같은 문구)
chk('④ agSend 가 전송 뒤 칩을 붙임', /vscode\.postMessage\(\{type:'orch:agentAsk',text:v\}\); agPend\(\);/.test(o));
chk('④ agent user 이벤트, agentQueue 가 칩을 지움 · agentStatus 는 지우지 않음', o.includes("if(m.type==='agent'){ if(m.kind==='user') agPendOff();") && o.includes("if(m.type==='agentQueue'){ agPendOff();") && o.includes("if(m.type==='agentStatus'){ agStatus(m.status); return; }"));
chk('④ workbench.js 문구와 같음', w.includes("' · VM 대기 '+Math.round(w/1000)+'초'") && o.includes("'보내는 중 · VM 대기 '+Math.round(w/1000)+'초'"));
{ const a = o.indexOf('const AGP='), b = o.indexOf('function agSend(){', a); const src = a >= 0 && b > a ? o.slice(a, b) : '';
  const mk = () => { const n = { className: '', textContent: '', isConnected: false, remove() { n.isConnected = false; } }; return n; };
  const box = { appendChild(n) { n.isConnected = true; this.last = n; } };
  const ivs = []; const env = { $: () => box, document: { createElement: mk }, setInterval: f => { ivs.push(f); return ivs.length; }, clearInterval: () => { } };
  const run = new Function(...Object.keys(env), src + '; return {AGP,agPend,agPendOff,agPendTick};')(...Object.values(env));
  run.agPend(); const el = box.last; const t0 = run.AGP.t0;
  const s0 = el.textContent; run.agPendTick(t0 + 1000); const s1 = el.textContent; run.agPendTick(t0 + 7400); const s7 = el.textContent;
  run.agPendTick(t0 + 300001); const gone = !run.AGP.el && !el.isConnected;
  run.agPend(); const el2 = box.last; run.agPendOff(); const off = !run.AGP.el && !el2.isConnected;
  run.agPend(); box.last.isConnected = false; run.agPendTick(run.AGP.t0 + 2000); const cleared = !run.AGP.el;
  chk('④ 칩 동작: 처음 보내는 중 → 1.5초 안 그대로 → 7초 VM 대기 → 300초 넘으면 지움 → 끄기, 로그 지우기 정리', src && s0 === '보내는 중' && s1 === '보내는 중' && s7 === '보내는 중 · VM 대기 7초' && gone && off && cleared && el.className === 'vmpend', JSON.stringify([s0, s1, s7, gone, off, cleared])); }
// ⑤ 2026-12-16 R576: VMO Agent 추천 글이 보낸 글(AH.list 끝 5개)과 같거나 비슷하면 보이지 않음. 기본 추천이면 SG.rec 는 둬서 AI 지시문(sugg:rec)을 받음
chk('⑤ sgEvt = 보낸 글과 비슷하면 빈 추천, 기본 추천은 SG.rec 유지, sugg:ask 그대로', o.includes("r=sgPick(L), dup=sgSent(r.text); sgSet(dup?'':r.text,r.tag,r.rec); if(dup&&r.rec) SG.rec=true;") && o.includes("if(live&&r.rec) vscode.postMessage({type:'sugg:ask'"));
{ const a = o.indexOf('function sgNorm('), b = o.indexOf('function sgTake(', a); const src = a >= 0 && b > a ? o.slice(a, b) : '';
  const AH = { list: ['앞 글 1', 'SCP0009 조회 속도 다시 재 주세요', '남은 항목 진행해 주세요. 1) SSP0046 화면 점검 2) 문서 갱신'] };
  const np = require(path.join(dir, 'next-prompt')); const run = src ? new Function('AH', src + '; return {sgSim,sgSent};')(AH) : null;
  const same = run && run.sgSent('남은 항목 진행해 주세요. 1) SSP0046 화면 점검 2) 문서 갱신');
  const near = run && run.sgSent('남은 항목 진행해 주세요 1) SSP0046 화면 점검, 2) 문서 갱신.');
  const other = run && run.sgSent('이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요');
  const old = run && (AH.list.unshift('이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요'), AH.list.push('a', 'b', 'c'), run.sgSent('이번 변경 결과를 다시 점검하고 남은 문제가 있으면 이어서 고쳐 주세요'));
  const pairs = [['SCP0009 조회 속도 다시 재 주세요', 'SCP0009 조회 속도 재 주세요'], ['남은 항목 진행해 주세요', '점검 결과 회신합니다.'], ['abc', 'abd']];
  const sameAsNp = !!run && np.ECHO_MIN === 0.6 && pairs.every(([x, y]) => run.sgSim(x, y) === np.similar(x, y));
  chk('⑤ 같은 글, 기호만 다른 글 = 숨김 · 다른 글, 끝 5개 밖 글 = 보임', src && same === true && near === true && other === false && old === false, JSON.stringify([same, near, other, old]));
  chk('⑤ 비교 값 = next-prompt.js similar, 기준 0.6 과 같음', sameAsNp, JSON.stringify(pairs.map(([x, y]) => run && run.sgSim(x, y)))); }
// ⑥ R567 VMO 대화 사용자 프롬프트 = 3줄 상자 + 넘칠 때만 Show more, Show less · add() 따라가기, 5000개 상한 유지
{ const os6 = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
  const fn = (os6.match(/function agUser\(id, t, text\)\{[\s\S]*?setTimeout\(ck,300\); \}\); \}/) || [''])[0];
  chk('⑥ user 종류 = agUser 로 붙임(전체 글 add 아님)', /m\.kind==='user'\) agUser\('agB',t,m\.text\)/.test(os6) && !/m\.kind==='user'\) add\('agB'/.test(os6));
  chk('⑥ 3줄 높이 제한 CSS, 펼침 CSS', /\.log \.agu \.ccut\{display:block;max-height:calc\(1\.45em \* 3\);overflow:hidden\}/.test(os6) && /\.log \.agu\.open \.ccut\{max-height:none/.test(os6));
  chk('⑥ 넘칠 때만 단추, Show more ↔ Show less', !!fn && /u\.scrollHeight<=u\.clientHeight\+2\)return/.test(fn) && /'Show less':'Show more'/.test(fn) && /x\.textContent='Show more'/.test(fn));
  chk('⑥ 맨 아래 따라가기, 5000개 상한 유지', !!fn && /stick=s\.scrollHeight-s\.scrollTop-s\.clientHeight<60/.test(fn) && /childNodes\.length>5000/.test(fn) && /if\(stick\)s\.scrollTop=s\.scrollHeight/.test(fn)); }
fs.rmSync(root, { recursive: true, force: true });
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
