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
fs.rmSync(root, { recursive: true, force: true });
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
