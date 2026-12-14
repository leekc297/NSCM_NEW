'use strict';
// 2026-12-08 사용자 지시 '옮기기 등 사용자 승인 대상의 경우 올빗 모드에서도 팝업으로 사용자 승인 받도록 해주세요.'
//   orchestra.js 웹뷰 jvAsk 를 가짜 DOM 에서 돌려 확인. 실제 VS Code, .vibe 에 쓰지 않음.
//   사용: node test/t_orbit_ask.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orchestra.js'), 'utf8');
const i0 = src.indexOf('function jvAsk(){'); const i1 = src.indexOf('window.jvAskCheck=jvAsk;');
chk('jvAsk 함수 있음, window.jvAskCheck 연결', i0 > 0 && i1 > i0);
// 2026-12-08 jvAsk 가 longBtns(긴 대화 보류, 지우기, 새 세션 단추)를 부름. 있으면 같이 넣음
const b0 = src.indexOf('function longBtns('); const b1 = b0 >= 0 ? src.indexOf('\nfunction ', b0 + 10) : -1;
const a0 = src.indexOf('function longAct('); const a1 = a0 >= 0 ? src.indexOf('\nfunction ', a0 + 10) : -1;
// 2026-12-10 jvAsk 가 사람 확인 건에 needBtn(확인, 보류, 제거)을 부름. NEED_ACT, needBtn, needAct 를 같이 넣고 paintNeed 는 빈 함수
const n0 = src.indexOf('const NEED_ACT='); const n1 = src.indexOf('function paintNeed(){', n0);
const fn = ((n0 >= 0 && n1 > n0) ? src.slice(n0, n1) + 'function paintNeed(){}\nfunction paintLong(){}\n' : '') + ((b0 >= 0 && b1 > b0) ? src.slice(b0, b1) + '\n' : '') + ((a0 >= 0 && a1 > a0) ? src.slice(a0, a1) + '\n' : '') + src.slice(i0, i1).replace(/\r/g, '');
chk('paintLong, paintNeed 끝과 빈 목록 때 jvAsk 부름', /\},5000\); \}; \}\); jvAsk\(\); \}/.test(src) && /if\(!longSes\.length\)\{ b\.hidden=true; b\.innerHTML=''; jvAsk\(\); return; \}/.test(src) && /if\(!needTop\.length\)\{ b\.hidden=true; b\.innerHTML=''; jvAsk\(\); return; \}/.test(src) && /x\.shownAt='sent'; \}\); \} jvAsk\(\); \}/.test(src));
chk('ORBIT 모드 전환 때 jvAskCheck 부름', /window\.jvAskCheck\(\); \/\/ 2026-12-08/.test(fs.readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8')));
chk('CSS #jvAsk 있음', /#jvAsk\{position:fixed/.test(src) && /#jvAsk\.on\{display:flex\}/.test(src));

// 가짜 DOM: innerHTML 에서 data-ja 단추와 #jvAskAll 을 뽑아 둠
function mkEl(id) {
  const cl = new Set(); const e = { id, dataset: {}, attrs: {}, _btns: [], _all: null, focused: null,
    classList: { add: c => cl.add(c), remove: c => cl.delete(c), contains: c => cl.has(c) },
    setAttribute(k, v) { this.attrs[k] = v; },
    set innerHTML(h) { this._h = h; this._btns = []; const re = /<button[^>]*data-ja="(\d+)" data-act="(\w+)"[^>]*>([^<]*)<\/button>/g; let m; while ((m = re.exec(h))) this._btns.push({ dataset: { ja: m[1], act: m[2] }, text: m[3], focus() { e.focused = this; } }); this._all = /id="jvAskAll"/.test(h) ? { onclick: null } : null; },
    get innerHTML() { return this._h || ''; },
    querySelectorAll(q) { return q === '[data-ja]' ? this._btns : []; },
    querySelector(q) { if (q === '#jvAskAll') return this._all; return q === '[data-act="go"]' ? this._btns.find(b => b.dataset.act === 'go') || null : null; } };
  return e;
}
function env(jv, longSes, needTop, state) {
  const els = {}; const body = mkEl('body'); if (jv) body.classList.add('jv'); const posts = []; const cmds = []; let st = state || {};
  const document = { body: Object.assign(body, { appendChild(e) { els[e.id] = e; } }), createElement: () => mkEl(''), getElementById: id => els[id] || null };
  Object.defineProperty(document, 'x', { value: 1 });
  const $ = id => els[id] || null; const vscode = { getState: () => st, setState: s => { st = s; }, postMessage: m => posts.push(m) };
  const window = { jvRunCmd: (t, v) => cmds.push(t) }; const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const run = new Function('document', '$', 'vscode', 'window', 'esc', 'KO', 'longSes', 'needTop', fn + '\nreturn { jvAsk, setLong: v => { longSes = v; } };');
  const { jvAsk, setLong } = run(document, $, vscode, window, esc, true, longSes, needTop);
  return { jvAsk, setLong, els, posts, cmds, st: () => st, body };
}
const LS = [{ id: 'aaaa1111-2222', title: 'NSCM 작업', entrypoint: 'claude-desktop', ctx: 350000, limit: 300000, file: 'f.jsonl', cwd: 'C:\\Projects\\NSCM' }];
const NT = [{ id: 'INC1', line: 'DB MODE FE 수정 승인', next: '승인 또는 반려' }];
{
  const e = env(false, LS, NT); e.jvAsk();
  chk('일반 모드 = 팝업 안 띄움', !e.els.jvAsk);
}
{
  const e = env(true, LS, NT); e.jvAsk(); const b = e.els.jvAsk;
  chk('ORBIT 모드 = 팝업 띄움, 2건(옮기기 1, 사람 확인 1)', !!b && b.classList.contains('on') && b._btns.filter(x => x.dataset.act === 'go').length === 2 && /사용자 승인 필요 2건/.test(b.innerHTML), b && b.innerHTML);
  chk('옮기기 단추 글 = 새 대화로 옮기기, 사건 단추 = 사건 보기', b._btns[0].text === '새 대화로 옮기기' && b._btns.map(x => x.dataset.act).join() === 'go,snooze,clear,new,confirm,snooze,remove,go,later' && b._btns[7].text === '사건 보기' && b._btns[4].text === '확인', b._btns.map(x => x.dataset.act).join());
  chk('첫 단추에 초점', b.focused === b._btns[0]);
  b._btns[0].onclick();
  chk('새 대화로 옮기기 = orch:handover 보냄(일반 모드 단추와 같은 값)', e.posts.length === 1 && e.posts[0].type === 'orch:handover' && e.posts[0].file === 'f.jsonl' && e.posts[0].entrypoint === 'claude-desktop' && e.posts[0].cwd === 'C:\\Projects\\NSCM', JSON.stringify(e.posts));
  chk('처리한 건 = 팝업에서 빠지고 남은 1건 표시', b.classList.contains('on') && /사용자 승인 필요 1건/.test(b.innerHTML) && (e.st().jvAskSeen || []).includes('L:aaaa1111-2222'));
  b._btns.find(x => x.dataset.act === 'go').onclick();
  chk('사건 보기 = 팝업 닫고 ORBIT 사건 객체 열기', !b.classList.contains('on') && e.cmds[0] === '사건');
  e.jvAsk();
  chk('처리한 건은 다시 띄우지 않음', !b.classList.contains('on'));
}
{
  const e = env(true, LS, NT); e.jvAsk(); const b = e.els.jvAsk; b._btns[1].onclick();
  chk('긴 대화 보류(2026-12-08 longBtns) = orch:longSnooze 만 보냄, 그 건만 빠짐', e.posts.length === 1 && e.posts[0].type === 'orch:longSnooze' && /1건/.test(b.innerHTML), JSON.stringify(e.posts));
  b.onkeydown({ key: 'Escape' });
  chk('Esc = 모두 나중에, 닫힘. 보류한 긴 대화는 기록 없음(2026-12-13 R530)', !b.classList.contains('on') && (e.st().jvAskSeen || []).join() === 'N:INC1', JSON.stringify(e.st()));
}
{
  const e = env(true, LS, [], { jvAskSeen: ['L:aaaa1111-2222'] }); e.jvAsk();
  chk('전에 나중에 고른 건만 있으면 팝업 없음', !e.els.jvAsk);
  const e2 = env(true, LS, NT); e2.jvAsk(); const b2 = e2.els.jvAsk; const h0 = b2.innerHTML; b2.innerHTML = h0; const before = b2._btns; e2.jvAsk();
  chk('같은 건으로 다시 그려도 팝업을 새로 만들지 않음(1분 갱신 때 초점 유지)', b2._btns === before);
  e2.body.classList.remove('jv'); e2.jvAsk();
  chk('일반 모드로 바꾸면 팝업 닫힘', !b2.classList.contains('on'));
}
{ // 2026-12-10 사람 확인 건 확인, 보류 = orch:needAct 보냄, 그 건만 빠짐
  const e = env(true, [], NT.concat([{ id: 'INC2', line: '둘째', next: '-' }])); e.jvAsk(); const b = e.els.jvAsk; b._btns.find(x => x.dataset.act === 'confirm').onclick();
  chk('ORBIT 사람 확인 확인 = orch:needAct confirm, 남은 1건', e.posts.length === 1 && e.posts[0].type === 'orch:needAct' && e.posts[0].act === 'confirm' && e.posts[0].ids[0] === 'INC1' && /1건/.test(b.innerHTML), JSON.stringify(e.posts));
  b._btns.find(x => x.dataset.act === 'snooze').onclick();
  chk('ORBIT 사람 확인 보류 = orch:needAct snooze, 팝업 닫힘', e.posts[1].act === 'snooze' && e.posts[1].ids[0] === 'INC2' && !b.classList.contains('on'), JSON.stringify(e.posts));
  const e2 = env(true, [], [{ id: 'INC2', line: '둘째', next: '-', snoozeN: 1 }], { jvAskSeen: ['N:INC2'] }); e2.jvAsk();
  chk('보류 1시간 뒤 다시 알림 = 팝업 다시 뜸(키에 보류 횟수)', !!e2.els.jvAsk && e2.els.jvAsk.classList.contains('on'));
}
for (const act of ['snooze', 'clear', 'new']) { // 2026-12-13 R530: 보류 1시간 뒤 VM 이 같은 세션을 다시 보내면 팝업이 다시 떠야 함
  const e = env(true, LS, []); e.jvAsk(); const b = e.els.jvAsk; b._btns.find(x => x.dataset.act === act).onclick();
  chk(`긴 대화 ${act} = 팝업 닫힘, jvAskSeen 기록 없음`, e.posts.length === 1 && !b.classList.contains('on') && !(e.st().jvAskSeen || []).length, JSON.stringify(e.st()));
  e.setLong([]); e.jvAsk(); e.setLong(LS.slice()); e.jvAsk();
  chk(`긴 대화 ${act} 뒤 같은 세션이 다시 오면 팝업 다시 뜸`, b.classList.contains('on') && /사용자 승인 필요 1건/.test(b.innerHTML));
}
{ // 2026-12-13 R487: 사람 확인 건은 선택지마다 고르면 바뀌는 결과를 화면에 1줄씩 보이고 확인에 권장 표시
  const e = env(true, LS, NT); e.jvAsk(); const h = e.els.jvAsk.innerHTML; const m = /<div class="ja-o">([\s\S]*?)<\/div><\/div>/.exec(h); const li = m ? (m[1] + '</div>').split('</div>').filter(Boolean).map(s => s.replace(/<[^>]*>/g, '')) : [];
  chk('R487 선택지 설명 5줄(확인, 보류, 제거, 사건 보기, 나중에)', li.map(s => s.split(':')[0]).join() === '확인(권장),보류,제거,사건 보기,나중에' && li.every(s => s.split(': ')[1]), JSON.stringify(li));
  chk('R487 설명 글 = NEED_ACT 결과 글', /const NEED_ACT=\{confirm:\['확인','Confirm','([^']+)'/.test(src) && li[0] === '확인(권장): ' + RegExp.$1, li[0]);
  chk('R487 사람 확인 건에만 1번, CSS 있음', h.split('class="ja-o"').length === 2 && /#jvAsk \.ja-o\{/.test(src));
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
