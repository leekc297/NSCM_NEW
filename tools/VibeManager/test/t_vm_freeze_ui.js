// 2026-12-10 사용자 지시 'VM 이 잠깐 멈춘 상태 표시(A 멈춤 띠, B 입력 즉시 반응)'. 11:40 A 적용 제외, B 만: workbench.js 웹뷰 함수를 가짜 화면 위에서 돌려 판정만 확인
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x).slice(0, 300)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const L = src.split('\n');
const a = L.findIndex(l => l.startsWith('let HB=Date.now(),FZ=false,PEND=null;')); const b = L.findIndex((l, i) => i > a && l.startsWith('document.addEventListener(\'visibilitychange\''));
chk('웹뷰 함수 묶음 있음', a > 0 && b > a, [a, b]);
const code = L.slice(a, b).join('\n').replace(/\\\\/g, '\\');
// 가짜 화면
const mk = (cls) => ({ cls, hidden: true, textContent: '', removed: false, remove() { this.removed = true; } });
const banner = mk('vmfz'); const chat = { kids: [], scrollTop: 0, scrollHeight: 0, appendChild(d) { this.kids.push(d); } };
const bodyCls = new Set(); const doc = { visibilityState: 'visible', body: { classList: { add: c => bodyCls.add(c), remove: c => bodyCls.delete(c) } } };
const $ = id => (id === 'vmfz' ? banner : id === 'chat' ? chat : null); const el = (t, c, x) => Object.assign(mk(c), { textContent: x || '' });
const api = new Function('$', 'el', 'document', code + '\nreturn { vmAlive, vmPend, vmFzTick, get: () => ({ HB, FZ, PEND }), setHB: v => { HB = v; } };')($, el, doc);
const t0 = 1000000; api.setHB(t0);
api.vmFzTick(t0 + 9500); chk('9.5초 신호 없음 = 띠 없음', banner.hidden && !bodyCls.has('vmfz'));
api.vmFzTick(t0 + 120000); chk('12-10 11:40 A 적용 제외: 120초 신호 없어도 띠, 전송 단추 흐림 없음', banner.hidden && !bodyCls.has('vmfz'), banner.textContent);
api.vmAlive(); chk('신호 다시 옴 = 띠 숨김 그대로', banner.hidden && !bodyCls.has('vmfz'));
const n = Date.now(); api.setHB(n); api.vmPend('보내는 중'); const chip = chat.kids[chat.kids.length - 1];
chk('전송 즉시 칩 보내는 중', chip && chip.textContent === '보내는 중' && chip.cls === 'vmpend', chip);
api.vmFzTick(n + 1000); chk('1초 안 = 칩 글 그대로', chip.textContent === '보내는 중', chip.textContent);
api.vmFzTick(n + 4000); chk('4초 답 없음 = 칩에 VM 대기 표시(12-10 VM 멈춤 → VM 대기)', /보내는 중 · VM 대기 4초/.test(chip.textContent), chip.textContent);
api.vmAlive({ type: 'hb' }); chk('12-10 살아 있음 신호(hb)는 칩을 지우지 않음', !chip.removed && api.get().PEND !== null);
api.setHB(n + 5900); api.vmFzTick(n + 6000); chk('12-10 hb 가 계속 와도(VM 살아 있음) 응답이 없으면 VM 대기 표시', /보내는 중 · VM 대기 6초/.test(chip.textContent), chip.textContent);
api.vmAlive({ type: 'ctxUse' }); chk('응답 아닌 메시지(맥락 사용량)는 칩을 지우지 않음', !chip.removed);
for (const [nm, m] of [['작업 출력(out)', { type: 'out' }], ['상태 갱신(busy)', { type: 'busy' }], ['실행 결과(run)', { type: 'run', state: 'done' }], ['다른 안내(meta)', { type: 'chat', role: 'meta', text: '체인 단계 2/5' }], ['역할 없는 chat', { type: 'chat' }], ['첨부 목록(attached)', { type: 'attached', files: [] }]]) { api.vmAlive(m); chk('12-17 R577 전송 응답 전 ' + nm + ' = 칩 그대로', !chip.removed && api.get().PEND !== null && !api.get().PEND.ai, chip.textContent); }
api.vmAlive({ type: 'chat', role: 'meta', pend: 1, text: '대기열에 넣음(1번째)' }); chk('12-17 R577 대기열 안내(전송 응답) = 칩 지움', chip.removed && api.get().PEND === null);
{ api.vmPend('보내는 중'); const c = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'chat', role: 'meta', inject: '추가' }); chk('12-17 R577 추가 지시 반영(inject) = 칩 지움', c.removed && api.get().PEND === null); }
{ api.vmPend('보내는 중'); const c = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'pendEnd' }); chk('12-17 R577 전송 거절 응답(pendEnd) = 칩 지움', c.removed && api.get().PEND === null); }
{ api.vmPend('이미지 붙이는 중'); const c = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'chat', role: 'user' }); api.vmAlive({ type: 'pq' }); chk('12-17 R577 붙여넣기 칩은 chat, pq 로 지우지 않음', !c.removed); api.vmAlive({ type: 'prefill', text: 'x' }); chk('12-17 R577 붙여넣기 칩 prefill = 지움', c.removed && api.get().PEND === null); }
chk('12-17 R577 확장: 전송 거절 경로 pendEnd, 대기열 안내 pend', src.includes("authLogin(wb, p, null); wb.post({ type: 'pendEnd' })") && src.includes("if (r == null) wb.post({ type: 'pendEnd' })") && src.includes("role: 'meta', pend: 1, text: `⏳ 대기열에 넣음"));
api.vmPend('첨부 창 여는 중'); const c2 = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'attached' }); chk('첨부 응답(attached) = 칩 지움', c2.removed);
api.vmPend('보내는 중'); const c3 = chat.kids[chat.kids.length - 1]; const n3 = Date.now(); api.vmFzTick(n3 + 301000); chk('300초 넘게 응답 없음 = 칩 지움', c3.removed && api.get().PEND === null);
doc.visibilityState = 'hidden'; api.setHB(n); api.vmFzTick(n + 60000); chk('창이 가려진 동안 = 판정 안 함', banner.hidden, banner.textContent); doc.visibilityState = 'visible';
chk('확장 쪽 1초 신호와 정리', /setInterval\(\(\) => \{ try \{ if \(panel\.visible\) panel\.webview\.postMessage\(\{ type: 'hb' \}\); \} catch \{ \} \}, 1000\); panel\.onDidDispose\(\(\) => clearInterval\(hbT\)\)/.test(src));
chk('메시지 받으면 살아 있음 처리, hb 는 여기서 끝', /const m=e\.data;vmAlive\(m\);if\(m&&m\.type==='hb'\)return;/.test(src));
chk('전송, 첨부, 이미지 붙여넣기 = 즉시 칩', /vmPend\('보내는 중'\)/.test(src) && /vmPend\('첨부 창 여는 중'\)/.test(src) && /vmPend\('이미지 붙이는 중'\)/.test(src));
// 2026-12-15 사용자 지시 'VMA 에서 프롬프트 입력 후 실제 실행 될 때까지 대기 메세지와 대기시간이 보여야 함'
(async () => {
  const tick = () => new Promise(r => setTimeout(r, 5));
  api.vmPend('보내는 중'); const c4 = chat.kids[chat.kids.length - 1]; const t4 = api.get().PEND.t0;
  api.vmAlive({ type: 'chat', role: 'user', text: '보낸 글' }); const echo = { cls: 'ccu' }; chat.kids.push(echo); await tick();
  chk('12-15 보낸 글 되돌림(chat user) = 칩 남고 AI 응답 대기', !c4.removed && api.get().PEND && api.get().PEND.ai === true && /^AI 응답 대기 \d+초$/.test(c4.textContent), c4.textContent);
  chk('12-15 칩이 보낸 글 아래(맨 아래)', chat.kids[chat.kids.length - 1] === c4);
  api.vmAlive({ type: 'attached', files: [] }); api.vmAlive({ type: 'claude', state: 'start' }); api.vmAlive({ type: 'busy' }); api.vmAlive({ type: 'chat', role: 'cc', k: 'hook' }); await tick();
  chk('12-15 실행 시작, busy, 첨부 비움, hook 출력 = 칩 그대로', !c4.removed && api.get().PEND !== null);
  api.vmFzTick(t4 + 109000); chk('12-15 109초 = AI 응답 대기 109초(보낸 시각부터)', c4.textContent === 'AI 응답 대기 109초', c4.textContent);
  api.vmFzTick(t4 + 447000); chk('12-15 300초 넘어도 AI 응답 대기 표시(447초)', !c4.removed && c4.textContent === 'AI 응답 대기 447초', c4.textContent);
  api.vmAlive({ type: 'chat', role: 'assistant', text: '답' }); chk('12-15 AI 첫 출력 = 칩 지움', c4.removed && api.get().PEND === null);
  for (const [nm, m] of [['도구', { type: 'chat', role: 'tool' }], ['생각', { type: 'chat', role: 'thinking' }], ['도구 진행', { type: 'chat', role: 'cc', k: 'prog' }], ['안내(meta)', { type: 'chat', role: 'meta', text: '➕ 진행 중인 작업에 추가' }], ['실행 끝', { type: 'claude', state: 'end' }], ['실행 결과', { type: 'run', state: 'done' }], ['대기열', { type: 'pq' }]]) {
    api.vmPend('보내는 중'); const c = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'chat', role: 'user' }); api.vmAlive(m); chk(`12-15 AI 응답 대기 중 ${nm} = 칩 지움`, c.removed && api.get().PEND === null);
  }
  api.vmPend('보내는 중'); const c5 = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'chat', role: 'meta', text: '맥락 400,000 토큰 … 먼저 압축합니다(/compact)' }); chk('12-15 자동 압축 안내 = 칩 남김', !c5.removed && api.get().PEND.ai === true);
  const t5 = api.get().PEND.t0; api.vmFzTick(t5 + 1801000); chk('12-15 AI 응답 대기 30분 넘음 = 칩 지움', c5.removed && api.get().PEND === null);
  api.vmPend('첨부 창 여는 중'); const c6 = chat.kids[chat.kids.length - 1]; api.vmAlive({ type: 'busy' }); chk('12-17 R577 첨부 칩은 busy 로 지우지 않음', !c6.removed); api.vmAlive({ type: 'attached', files: [] }); chk('12-17 R577 첨부 칩 attached = 지움', c6.removed);
  chk('12-15 웹뷰 템플릿 안 정규식 역슬래시 2개', src.includes("/\\\\/compact/.test("));
  fin();
})();
function fin() {
chk('띠 자리(Console 위)', /<div id="vmfz" class="vmfz" role="status" aria-live="polite" hidden><\/div>\n  <div id="chat"/.test(src));
chk('전송 단추 흐림 양식 없음', !/body\.vmfz #send/.test(src));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}
