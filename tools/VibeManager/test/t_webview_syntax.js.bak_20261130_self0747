// 웹뷰 HTML 안 스크립트 구문 검사 — VMO 창(orchestra.js) · 업무 작업창(jobs.js)이 만드는 HTML 에서 <script> 를 뽑아 구문만 본다(실행하지 않음)
//   확장 코드의 node --check 는 템플릿 문자열 안 브라우저 스크립트의 구문 오류를 잡지 못한다. 한글 · 영문 두 언어로 본다.
//   사용: node test/t_webview_syntax.js <VibeManager 폴더>
const Module = require('module'); const path = require('path'); const vm = require('vm');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
function scripts(html) { const out = []; const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) if (!/\ssrc=/.test(m[1] || '') && m[2].trim()) out.push(m[2]); return out; }
function check(name, html) {
  const list = scripts(html); let bad = '';
  for (const s of list) { try { new vm.Script(s, { filename: `${name}.webview.js` }); } catch (e) { bad = `${e.message} · ${String(e.stack || '').split('\n').slice(0, 3).join(' | ')}`; break; } }
  chk(`${name}: 스크립트 ${list.length}개 구문`, list.length > 0 && !bad, bad);
  // 줄 머리의 function 선언이 같은 이름으로 2번 나오면 뒤 것이 앞 것을 말없이 덮어쓴다(2026-11-19 hm 함수 실제 사례) → 실패로 본다
  const fns = (list.join(String.fromCharCode(10)).match(/^function\s+\w+/gm) || []).map(x => x.replace(/^function\s+/, '')); const dup = [...new Set(fns.filter((x, i) => fns.indexOf(x) !== i))];
  chk(`${name}: 같은 이름 함수 선언 없음`, !dup.length, dup.join());
  return list.join('\n');
}
for (const lang of ['ko', 'en']) {
  const p = { root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: lang };
  try { const js = check(`orchestra(${lang})`, require(path.join(dir, 'orchestra')).html(p, { tab: '' }));
    if (lang === 'ko') { chk('orchestra: 오류 보고 코드 포함', js.includes("type:'vmerr'")); chk('orchestra: 자가진단 · 이력 탭 함수', /function paintSelf\(/.test(js) && /function paintHist\(/.test(js) && /function paintLedger\(/.test(js)); }
  } catch (e) { chk(`orchestra(${lang}) HTML 생성`, false, e.message); }
  try { const js = check(`jobs(${lang})`, require(path.join(dir, 'jobs')).html(p)); if (lang === 'ko') chk('jobs: 오류 보고 코드 포함', js.includes("type:'vmerr'")); } catch (e) { chk(`jobs(${lang}) HTML 생성`, false, e.message); }
  // 워크벤치(workbench.js html) — 모의 vscode 로 HTML 을 만들고 같은 검사를 한다(2026-11-19 개선안 20261119232524_SELF)
  try { const wbHtml = require(path.join(dir, 'workbench'))._html; const wb = { claudeSession: '' }; // html 이 읽는 wb 필드는 claudeSession 1개
    check(`workbench(${lang})`, wbHtml(wb, Object.assign({ modelList: [], claudeModel: '' }, p), { model: '', permissionMode: 'bypassPermissions' }));
  } catch (e) { chk(`workbench(${lang}) HTML 생성`, false, e.message); }
}
// 2026-11-29 개선안 20261129140136_VISION: Flow 독립 패널 구문, 칸과 화면 카드의 키보드 조작
try { const fs = require('fs'); const fp = require(path.join(dir, 'flow-panel')); const p = { root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' };
  const h = fp.html(p, [{ id: 'DMF0001', asis: '', title: 'T', status: '', s: { pack: 'ok', gate: 'bad' } }], ''); check('flow(ko)', h);
  const td = h.match(/<td class="fc[^>]*>/g) || [];
  chk('flow: 칸마다 tabindex, role, onkeydown, aria-label', td.length === fp.COLS.length && td.every(x => /tabindex="0"/.test(x) && /role="button"/.test(x) && /onkeydown="/.test(x) && /aria-label="DMF0001 /.test(x)), String(td.length));
  chk('flow: aria-label = 화면 ID, 단계, 상태', td.some(x => x.includes('aria-label="DMF0001 Parse 완료"')) && td.some(x => x.includes('aria-label="DMF0001 Gate 실패"')));
  let kd = ''; try { new vm.Script('(function(event){' + /onkeydown="([^"]*)"/.exec(td[0])[1] + '})'); } catch (e) { kd = e.message; } chk('flow: 칸 onkeydown 구문', !kd, kd);
  chk('flow: :focus-visible 테두리', /td\.fc:focus-visible\{[^}]*--vscode-focusBorder/.test(h));
  const js = fs.readFileSync(path.join(dir, 'jobs.js'), 'utf8');
  chk('jobs: 화면 카드 tabindex, role, aria-label, onkeydown', /d\.setAttribute\('tabindex','0'\); d\.setAttribute\('role','button'\); d\.setAttribute\('aria-label'/.test(js) && /d\.onkeydown=/.test(js));
  chk('jobs: 카드 안 링크 tabindex', /querySelectorAll\('a\.lk'\)\.forEach\(a=>\{ a\.setAttribute\('tabindex','0'\)/.test(js)); chk('jobs: 카드 :focus-visible 테두리', /\.card:focus-visible[^{]*\{[^}]*--vscode-focusBorder/.test(js)); chk('jobs: 다시 그린 뒤 초점 되돌림', /cardRefocus\(g,fk\);/.test(js));
} catch (e) { chk('Flow, VMW 키보드 검사', false, e.message); }
// 탭 단추마다 같은 id 의 패널이 있는지(없으면 눌러도 화면이 바뀌지 않는다)
try { const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, {}); const tabs = [...html.matchAll(/class="tab" data-t="(\w+)"/g)].map(m => m[1]); const miss = tabs.filter(t => !new RegExp(`class="pane" id="${t}"`).test(html));
  chk('orchestra: 탭 순서(Overview · Events · Fixes · Health · History · Agent · Dictionary · Logs) · 기능 탭 없음(2026-11-20 Dictionary 추가)', tabs.join() === 'board,inc,prop,self,hist,agent,dict,log', tabs.join());
  chk('orchestra: Log 하위 탭 BE · FE · Task Log', /data-ls="be"/.test(html) && /data-ls="fe"/.test(html) && /data-ls="task"/.test(html) && (html.match(/id="taskB"/g) || []).length === 1); chk('orchestra: 탭마다 패널 있음', !miss.length, miss.join());
  const ids = [...html.matchAll(/\$\('(\w+)'\)/g)].map(m => m[1]); const noEl = [...new Set(ids)].filter(i => !new RegExp(`id="${i}"`).test(html));
  chk('orchestra: 스크립트가 찾는 id 가 HTML 에 있음', !noEl.length, noEl.join());
} catch (e) { chk('orchestra 탭 확인', false, e.message); }
// 2026-11-28 개선안 20261128200412_VISION: 상태색은 테마 변수(--ok, --warn, --bad)만 씀. var(--vscode-..., #색) 대체값과 :root 정의는 허용
try { const fs = require('fs'); const FIX = /#(3fb950|d29922|f85149)\b/i; const FALL = /var\(--[\w-]+,\s*#[0-9a-f]{3,8}\)/gi;
  for (const f of ['history.js', 'workbench.js']) { const bad = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).map((l, i) => [i + 1, l.replace(FALL, '')]).filter(([, l]) => FIX.test(l)).map(([n]) => n);
    chk(`${f}: 고정 상태색 0줄`, !bad.length, bad.join()); }
  const hs = fs.readFileSync(path.join(dir, 'history.js'), 'utf8');
  chk('history.js: 목록 행과 링크 tabindex 1건 이상', /tabindex="0"/.test(hs)); chk('history.js: Enter, Space 로 열기 keydown 1건 이상', /keydown/.test(hs)); chk('history.js: :focus-visible 테두리', /:focus-visible/.test(hs));
} catch (e) { chk('상태색, 키보드 검사', false, e.message); }
// 2026-11-30 개선안 20261130071224_SELF(사용자 지시 R8): Console AI 작업 판의 단계 이름, 판 제목은 잘리므로 title 에 전체 이름. 생성한 HTML 의 함수를 모의 요소로 실행해 봄
try {
  const html = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const js = scripts(html).join('\n'); const jl = js.split(/\r?\n/); const cnt = (t, c) => t.split(c).length - 1;
  // 한 줄 함수 = 그 줄, 여러 줄 함수 = 줄 머리의 } 까지
  const fn = n => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); if (i < 0) return ''; if (cnt(jl[i], '{') === cnt(jl[i], '}')) return jl[i]; const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  const node = () => ({ kids: {}, style: {}, textContent: '', title: '', innerHTML: '', appendChild() { }, querySelector(q) { return this.kids[q] || (this.kids[q] = node()); } });
  const src = ['setStepTitle', 'setStepStatus', 'newStep', 'curStep', 'addText', 'updateHead', 'applyTodos'].map(fn).join('\n');
  const run = new Function('node', "const UI_BD={prep:'준비'};const el=()=>node();const mdEl=()=>node();const firstLine=t=>String(t).split('\\n')[0];const liteMark=()=>null;const setLite=()=>{};const renderChips=()=>{};let RUN={steps:[],cur:-1,todos:null,tools:0,edits:0,totalHint:0,done:false,board:node()};" + src + ';return {RUN,newStep,addText,applyTodos,updateHead};');
  const tip = st => [st.sum.querySelector('.sttl').textContent, st.sum.title]; const same = (st, t) => tip(st).every(x => x === t); const LONG = '가나다 '.repeat(20).trim();
  { const w = run(node); const st = w.newStep(LONG, null, false); w.updateHead(); const bt = w.RUN.board.querySelector('.btitle');
    chk('workbench R8: 새 단계 이름 = title', same(st, LONG), tip(st).join(' | ')); chk('workbench R8: 판 제목 = title', bt.textContent === '1. ' + LONG && bt.title === bt.textContent, bt.title); }
  { const w = run(node); const st = w.newStep('', null, false); chk('workbench R8: 이름 없는 단계 = 준비', same(st, '준비'), tip(st).join(' | '));
    w.addText(LONG); chk('workbench R8: 첫 글로 이름을 정할 때 title 도 바뀜', same(st, LONG), tip(st).join(' | '));
    w.applyTodos([{ content: '할 일 1', status: 'in_progress' }]); chk('workbench R8: 준비 단계로 되돌릴 때 title 도 준비', same(st, '준비'), tip(st).join(' | '));
    const bt = w.RUN.board.querySelector('.btitle'); chk('workbench R8: 할 일 단계 이름과 판 제목 title', same(w.RUN.steps[1], '할 일 1') && bt.title === '1. 할 일 1', bt.title); }
} catch (e) { chk('workbench R8 검사', false, e.message); }
// 2026-11-30 개선안 20261130071220_SELF(사용자 지시 R2): VMW 왼쪽 영역은 넘치면 안에서 스크롤, 시작 단추 줄은 아래 고정, 좁은 창 높이는 화면 업무와 모듈 업무가 같은 80%
try {
  const h = require(path.join(dir, 'jobs')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }); const css = h.slice(h.indexOf('<style>'), h.indexOf('</style>'));
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim().replace(/^.*\*\//s, '').trim(), m[2]]); const of = s => rules.filter(([k]) => k === s).map(([, v]) => v).join(';');
  chk('jobs R2: .side 세로 스크롤, 세로 잘림 없음', /overflow-y:auto/.test(of('.side')) && !/overflow:hidden|overflow-y:hidden/.test(of('.side')), of('.side'));
  chk('jobs R2: 시작 단추 줄 아래 고정, 불투명 배경', /position:sticky/.test(of('.side .go')) && /bottom:0/.test(of('.side .go')) && /background:var\(--vscode-editor-background\)/.test(of('.side .go')), of('.side .go'));
  chk('jobs R2: 좁은 창 .side 높이 80% 하나', (of('.side').match(/max-height:[^;]*/g) || []).join() === 'max-height:80%' && !/max-height/.test(of('.side.modOn')), of('.side.modOn'));
  chk('jobs R2: 목록과 모듈 영역 안쪽 스크롤 유지', /overflow:auto/.test(of('.list')) && /overflow-y:auto/.test(of('#modSec')));
} catch (e) { chk('jobs R2 검사', false, e.message); }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
