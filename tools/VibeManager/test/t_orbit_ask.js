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
// 2026-12-16 R487: 긴 대화 결과 글 상수 LONG_ACT, 목록 longOpts 를 longBtns 와 같이 넣음(LONG_ACT ~ longAct 앞)
const b0 = src.indexOf('const LONG_ACT=') >= 0 ? src.indexOf('const LONG_ACT=') : src.indexOf('function longBtns('); const b1 = b0 >= 0 ? src.indexOf('\nfunction longAct(', b0) : -1;
const a0 = src.indexOf('function longAct('); const a1 = a0 >= 0 ? src.indexOf('\nfunction ', a0 + 10) : -1;
// 2026-12-10 jvAsk 가 사람 확인 건에 needBtn(확인, 보류, 제거)을 부름. NEED_ACT, needBtn, needAct 를 같이 넣고 paintNeed 는 빈 함수
const n0 = src.indexOf('const NEED_ACT='); const n1 = src.indexOf('function paintNeed(){', n0);
const fn = ((n0 >= 0 && n1 > n0) ? src.slice(n0, n1) + 'function paintNeed(){}\nfunction paintLong(){}\nfunction longShownReport(){}\n' : '') + ((b0 >= 0 && b1 > b0) ? src.slice(b0, b1) + '\n' : '') + ((a0 >= 0 && a1 > a0) ? src.slice(a0, a1) + '\n' : '') + src.slice(i0, i1).replace(/\r/g, '');
chk('paintLong, paintNeed 끝과 빈 목록 때 jvAsk 부름', /\},5000\); \}; \}\); jvAsk\(\);(?: longShownReport\(\);)? \}/.test(src) && /if\(!longSes\.length\)\{ b\.hidden=true; b\.innerHTML=''; jvAsk\(\);(?: longShownReport\(\);)? return; \}/.test(src) && /if\(!needTop\.length\)\{ b\.hidden=true; b\.innerHTML=''; jvAsk\(\); return; \}/.test(src) && /x\.shownAt='sent'; \}\); \} jvAsk\(\); \}/.test(src));
// 개선안 20261217035720_SELF(U86 표시): paintLong 빈 목록 분기와 끝에서 jvAsk 다음에 longShownReport 를 부르고 tab long 을 보고함
chk('paintLong 2곳 jvAsk 다음 longShownReport 부름, 보고 tab long', (src.slice(src.indexOf('function paintLong(){'), src.indexOf('\nfunction longShownReport(')).match(/jvAsk\(\); longShownReport\(\);/g) || []).length === 2 && /function longShownReport\(\)\{[^\n]*tab:'long',received:received,shown:shown,popup:popup,visible:visible/.test(src));
chk('ORBIT 모드 전환 때 jvAskCheck 부름', /window\.jvAskCheck\(\); \/\/ 2026-12-08/.test(fs.readFileSync(path.join(dir, 'orch-orbit.js'), 'utf8')));
chk('CSS #jvAsk 있음', /#jvAsk\{position:fixed/.test(src) && /#jvAsk\.on\{display:flex\}/.test(src));

// 가짜 DOM: innerHTML 에서 data-ja 단추와 #jvAskAll 을 뽑아 둠
function mkEl(id) {
  const cl = new Set(); const e = { id, dataset: {}, attrs: {}, _btns: [], _jall: [], _all: null, focused: null,
    classList: { add: c => cl.add(c), remove: c => cl.delete(c), contains: c => cl.has(c) },
    setAttribute(k, v) { this.attrs[k] = v; },
    set innerHTML(h) { this._h = h; this._btns = []; this._jall = []; const re = /<button[^>]*data-ja="(\d+)" data-act="(\w+)"[^>]*>([^<]*)<\/button>/g; let m; while ((m = re.exec(h))) this._btns.push({ dataset: { ja: m[1], act: m[2] }, text: m[3], focus() { e.focused = this; } });
      const rj = /<button[^>]*data-jall="1" data-act="(\w+)"[^>]*>([^<]*)<\/button>/g; while ((m = rj.exec(h))) this._jall.push({ dataset: { jall: '1', act: m[1] }, text: m[2] }); this._all = /id="jvAskAll"/.test(h) ? { onclick: null } : null; },
    get innerHTML() { return this._h || ''; },
    querySelectorAll(q) { return q === '[data-ja]' ? this._btns : q === '[data-jall]' ? this._jall : []; },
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
  chk('처리한 건 = 팝업에서 빠지고 남은 1건 표시, 옮긴 긴 대화는 jvAskSeen 기록 없음(20261213045604_SELF)', b.classList.contains('on') && /사용자 승인 필요 1건/.test(b.innerHTML) && !(e.st().jvAskSeen || []).includes('L:aaaa1111-2222'), JSON.stringify(e.st()));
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
// 20261213045604_SELF: 모두 나중에(Esc), 새 대화로 옮기기 뒤에도 긴 대화는 jvAskSeen 에 남기지 않음. 같은 세션이 다시 오면 팝업이 다시 떠야 함
for (const how of ['esc', 'go']) {
  const e = env(true, LS, NT); e.jvAsk(); const b = e.els.jvAsk;
  if (how === 'esc') b.onkeydown({ key: 'Escape' }); else b._btns.find(x => x.dataset.act === 'go').onclick();
  const seen = e.st().jvAskSeen || [];
  chk(`긴 대화 ${how} = 긴 대화 jvAskSeen 기록 없음, 사람 확인 기록은 ${how === 'esc' ? '남음' : '그대로'}`, !seen.includes('L:aaaa1111-2222') && (how === 'esc' ? seen.includes('N:INC1') : true), JSON.stringify(e.st()));
  e.setLong([]); e.jvAsk(); e.setLong(LS.slice()); e.jvAsk();
  chk(`긴 대화 ${how} 뒤 같은 세션이 다시 오면 팝업 다시 뜸`, b.classList.contains('on') && /긴 대화 /.test(b.innerHTML), b.innerHTML.slice(0, 200));
}
{ // 2026-12-13 R487: 사람 확인 건은 선택지마다 고르면 바뀌는 결과를 화면에 1줄씩 보이고 확인에 권장 표시
  const e = env(true, LS, NT); e.jvAsk(); const h = e.els.jvAsk.innerHTML; const opts = []; const re = /<div class="ja-o">([\s\S]*?)<\/div><\/div>/g; let mm; while ((mm = re.exec(h))) opts.push((mm[1] + '</div>').split('</div>').filter(Boolean).map(s => s.replace(/<[^>]*>/g, '')));
  const li = opts.find(a => /^확인\(권장\)/.test(a[0] || '')) || []; const lo = opts.find(a => /^새 대화로 옮기기/.test(a[0] || '')) || [];
  chk('R487 선택지 설명 5줄(확인, 보류, 제거, 사건 보기, 나중에)', li.map(s => s.split(':')[0]).join() === '확인(권장),보류,제거,사건 보기,나중에' && li.every(s => s.split(': ')[1]), JSON.stringify(li));
  chk('R487 설명 글 = NEED_ACT 결과 글', /const NEED_ACT=\{confirm:\['확인','Confirm','([^']+)'/.test(src) && li[0] === '확인(권장): ' + RegExp.$1, li[0]);
  chk('R487 목록 2개(긴 대화 1건, 사람 확인 1건), CSS 있음', h.split('class="ja-o"').length === 3 && /#jvAsk \.ja-o\{/.test(src), String(h.split('class="ja-o"').length - 1));
  chk('R487 긴 대화 선택지 설명 4줄(새 대화로 옮기기, 보류, 지우기, 새 세션)', lo.map(s => s.split(':')[0]).join() === '새 대화로 옮기기(권장),보류,지우기,새 세션' && lo.every(s => s.split(': ')[1]), JSON.stringify(lo));
  chk('R487 긴 대화 설명 글 = LONG_ACT 글, 단추 title 같은 글', /snooze:\['보류','Snooze','([^']+)'/.test(src.slice(src.indexOf('const LONG_ACT='))) && lo[1] === '보류: ' + RegExp.$1 && h.includes('title="' + RegExp.$1 + '"') && /data-act="go" title="[^"]+"/.test(h), lo[1]);
}
// 20261216201341_SELF: 일괄 단추 4종(data-jall, data-lall, data-pball, data-ph)과 '나중에' = 보류 메시지 고정
const NT2 = NT.concat([{ id: 'INC2', line: '둘째', next: '-' }]);
{ // ORBIT 팝업 사람 확인 일괄 단추(data-jall)
  const e1 = env(true, [], NT.slice()); e1.jvAsk();
  chk('JALL 사람 확인 1건 = 일괄 단추 없음', e1.els.jvAsk._jall.length === 0, String(e1.els.jvAsk._jall.length));
  const e = env(true, [], NT2.slice()); e.jvAsk(); const b = e.els.jvAsk;
  chk('JALL 사람 확인 2건 = 일괄 확인, 보류, 제거 3개', b._jall.map(x => x.dataset.act).join() === 'confirm,snooze,remove' && b._jall.every(x => /^일괄 /.test(x.text)), JSON.stringify(b._jall));
  b._jall.find(x => x.dataset.act === 'snooze').onclick();
  chk('JALL 일괄 보류 = orch:needAct snooze ids 2건 1번, 팝업 닫힘, 2건 jvAskSeen 기록', e.posts.length === 1 && e.posts[0].type === 'orch:needAct' && e.posts[0].act === 'snooze' && e.posts[0].ids.join() === 'INC1,INC2' && !b.classList.contains('on') && ['N:INC1', 'N:INC2'].every(k => (e.st().jvAskSeen || []).includes(k)), JSON.stringify(e.posts) + JSON.stringify(e.st()));
  for (const act of ['confirm', 'remove']) { const e2 = env(true, [], NT2.slice()); e2.jvAsk(); e2.els.jvAsk._jall.find(x => x.dataset.act === act).onclick();
    chk(`JALL 일괄 ${act} = orch:needAct ${act} ids 2건`, e2.posts.length === 1 && e2.posts[0].type === 'orch:needAct' && e2.posts[0].act === act && e2.posts[0].ids.join() === 'INC1,INC2', JSON.stringify(e2.posts)); }
}
{ // ORBIT 팝업 사람 확인 '나중에' = 보류(orch:needAct snooze)
  const e = env(true, [], NT.slice()); e.jvAsk(); const b = e.els.jvAsk; b._btns.find(x => x.dataset.act === 'later').onclick();
  chk("LATER 사람 확인 '나중에' = orch:needAct snooze INC1, 팝업 닫힘", e.posts.length === 1 && e.posts[0].type === 'orch:needAct' && e.posts[0].act === 'snooze' && e.posts[0].ids.join() === 'INC1' && !b.classList.contains('on'), JSON.stringify(e.posts));
}
{ // 상단 긴 대화 일괄 보류(data-lall) = 건마다 orch:longSnooze, 목록 비움
  const l0 = src.indexOf("b.querySelectorAll('[data-lall]')"); const l1 = l0 >= 0 ? src.indexOf('});', src.indexOf('paintLong();', l0)) + 3 : -1;
  chk('LALL 단추 = 긴 대화 2건 이상일 때 data-lall="snooze"', /longSes\.length>1\?' <button class="sec" data-lall="snooze"/.test(src));
  if (l0 >= 0 && l1 > l0 && a0 >= 0) {
    const posts = []; const btn = {}; const b = { querySelectorAll: q => q === '[data-lall]' ? [btn] : [] }; let painted = 0;
    const run = new Function('vscode', 'b', 'longSes', 'paintLong', src.slice(a0, a1) + '\n' + src.slice(l0, l1) + '\nreturn () => longSes;');
    const get = run({ postMessage: m => posts.push(m) }, b, [{ id: 'A', file: 'a.jsonl', entrypoint: 'claude-desktop', cwd: 'C:\\P' }, { id: 'B', file: 'b.jsonl', entrypoint: 'vm', wb: 'VMA1' }], () => { painted++; });
    btn.onclick();
    chk('LALL 일괄 보류 = orch:longSnooze 2번(a.jsonl, b.jsonl), 목록 비움, 다시 그림', posts.length === 2 && posts.every(p => p.type === 'orch:longSnooze') && posts.map(p => p.file).join() === 'a.jsonl,b.jsonl' && posts[1].wb === 'VMA1' && get().length === 0 && painted === 1, JSON.stringify(posts));
  } else chk('LALL 일괄 보류 처리 코드 있음', false, String(l0));
}
{ // 개선안 목록 보류(data-ph), 일괄 승인, 보류, 반려(data-pball)
  chk('PBALL 단추 = 승인 대기 2건 이상일 때 data-pball a, h, r', /canIds\.length>1\?/.test(src) && /data-pball="a"/.test(src) && /data-pball="h"/.test(src) && /data-pball="r"/.test(src));
  chk('PH 단추 = 건마다 data-ph(보류)', /data-ph="'\+esc\(x\.id\)\+'"/.test(src));
  const h0 = src.indexOf('  const hold=ids=>{'); const h1 = h0 >= 0 ? src.indexOf('\n', h0) : -1; const p0 = src.indexOf("  document.querySelectorAll('#prList [data-ph]')"); const p1 = p0 >= 0 ? src.indexOf('\n', src.indexOf('\n', p0) + 1) : -1;
  if (h0 >= 0 && h1 > h0 && p0 > h1 && p1 > p0) {
    const mk = () => { const posts = []; let st = { prHold: { OLD: 1 } }; let painted = 0; const ph = { dataset: { ph: 'P1' } }; const pb = ['a', 'h', 'r'].map(k => ({ dataset: { pball: k } }));
      const document = { querySelectorAll: q => q === '#prList [data-ph]' ? [ph] : q === '#prList [data-pball]' ? pb : [] };
      const vscode = { getState: () => st, setState: s => { st = s; }, postMessage: m => posts.push(m) };
      new Function('document', 'vscode', 'paintProp', 'setTimeout', 'canIds', src.slice(h0, h1) + '\n' + src.slice(p0, p1))(document, vscode, () => { painted++; }, () => 0, ['P1', 'P2']);
      return { posts, st: () => st, painted: () => painted, ph, pb }; };
    { const t = mk(); const now = Date.now(); t.ph.onclick(); const m = t.st().prHold || {};
      chk('PH 보류 = 메시지 없음, prHold[P1] 1시간 뒤, 지난 시각 지움, 다시 그림', t.posts.length === 0 && m.P1 >= now + 3599000 && m.P1 <= Date.now() + 3600000 && !('OLD' in m) && t.painted() === 1, JSON.stringify(t.st())); }
    { const t = mk(); t.pb[0].onclick();
      chk('PBALL 일괄 승인 = orch:propApprove 2번(P1, P2)', t.posts.length === 2 && t.posts.every(p => p.type === 'orch:propApprove') && t.posts.map(p => p.id).join() === 'P1,P2', JSON.stringify(t.posts)); }
    { const t = mk(); t.pb[2].onclick();
      chk('PBALL 일괄 반려 = orch:propReject 2번(P1, P2)', t.posts.length === 2 && t.posts.every(p => p.type === 'orch:propReject') && t.posts.map(p => p.id).join() === 'P1,P2', JSON.stringify(t.posts)); }
    { const t = mk(); t.pb[1].onclick(); const m = t.st().prHold || {};
      chk('PBALL 일괄 보류 = 메시지 없음, prHold P1, P2 1시간', t.posts.length === 0 && m.P1 > Date.now() + 3590000 && m.P2 > Date.now() + 3590000, JSON.stringify(t.st())); }
  } else chk('PH, PBALL 처리 코드 있음', false, [h0, h1, p0, p1].join());
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
