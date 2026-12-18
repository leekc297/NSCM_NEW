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
// 2026-12-01 개선안 20261130154216_SELF(R306): 화면 목록이 화면 범위 규칙(제외, ID 바꿈, 유지)을 따르고, 사내 메뉴에 없는 ID 는 빼지 않고 확인 목록에 올림
try { const fs = require('fs'); const os = require('os'); const fp = require(path.join(dir, 'flow-panel')); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flowrule-'));
  const W = (r, L) => { const f = path.join(root, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '﻿' + L.join('\n') + '\n'); };
  W('rec/대사표_화면.csv', ['asis_id,tobe_id,title,in_target,status', 'DMF0022,DMF0022,A,Y,OK', 'DMF0003,DMF0003,B,Y,OK', 'DMF0043_01,DMF0043_02,C,Y,OK', 'DMF0005,DMF0005,D,Y,OK', 'DMF0009,DMF0009,E,Y,OK']);
  W('Doc/tobefacts/db/menu.csv', ['mnu_id,mnu_desc', 'DMF0003,MKT FCST', 'DMF0005,D', 'DMF0043_01,Contribution Sales']);
  W('tools/Harness/rules/vmw_screen_rules.csv', ['id,rule,to,reason,decided_at,by', 'DMF0022,exclude,,안 쓰는 메뉴,2026-11-30,사용자', 'DMF0003,keep,,유지,2026-11-30,사용자', 'DMF0043_02,alias,DMF0043_01,"바뀐 ID, 사유",2026-11-30,사용자']);
  const p = { root, reconOutDir: path.join(root, 'rec'), genDir: path.join(root, 'none') }; const t = fp.targets(p);
  chk('Flow R306: 제외, ID 바꿈, 유지', t.map(x => x.id).join() === 'DMF0003,DMF0005,DMF0009,DMF0043_01', t.map(x => x.id).join()); chk('Flow R306: 바뀐 ID 명칭 = 메뉴', (t.find(x => x.id === 'DMF0043_01') || {}).title === 'Contribution Sales');
  chk('Flow R306: 메뉴에 없는 ID 표시', t.filter(x => x.noMenu).map(x => x.id).join() === 'DMF0009', t.filter(x => x.noMenu).map(x => x.id).join());
  const h = fp.html(Object.assign({ vibeDir: root, extDir: dir, language: 'ko' }, p), t.map(x => Object.assign(x, { s: {} })), ''); chk('Flow R306: 확인 목록 1건 표시', /확인 목록\(사내 메뉴에 없는 ID\) <b>1<\/b>: DMF0009</.test(h));
  W('rec/대사표_화면.csv', ['asis_id,tobe_id,title,in_target,status', 'DMF0043_01,DMF0043_02,C,Y,OK', 'DMF0043_01,DMF0043_01,C,Y,OK']); chk('Flow R306: 바꿀 ID 가 이미 있으면 1건', fp.targets(p).map(x => x.id).join() === 'DMF0043_01');
  fs.rmSync(path.join(root, 'tools'), { recursive: true }); fs.rmSync(path.join(root, 'Doc'), { recursive: true }); chk('Flow R306: 규칙, 메뉴 파일 없음 = 그대로', fp.targets(p).length === 2 && !fp.targets(p).some(x => x.noMenu)); fs.rmSync(root, { recursive: true, force: true });
} catch (e) { chk('Flow R306 검사', false, e.message); }
// 2026-12-01 개선안 20261130225444_SELF_2(R316): 대사표에 없는 화면은 Doc/gen/<ID>/register.json 이 있을 때만 목록에 올림
try { const fs = require('fs'); const os = require('os'); const fp = require(path.join(dir, 'flow-panel')); const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flowgen-'));
  const W = (r, t) => { const f = path.join(root, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
  W('rec/대사표_화면.csv', 'asis_id,tobe_id,title,in_target,status\nDMF0005,DMF0005,D,Y,OK\n'); W('gen/DMF0005/FULLRUN.md', 'x');
  W('gen/DMF0006/FULLRUN.md', 'x'); W('gen/SCP0002/CHECK.md', 'x'); W('gen/SCP0003/register.json', '{}'); W('gen/_backup/register.json', '{}');
  W('Doc/tobefacts/db/menu.csv', 'mnu_id,mnu_desc\nSCP0003,메뉴 명칭\n');
  const t = fp.targets({ root, reconOutDir: path.join(root, 'rec'), genDir: path.join(root, 'gen') });
  chk('Flow R316: register.json 없는 Doc/gen 폴더는 빠지고 대사표 화면은 그대로', t.map(x => x.id).join() === 'DMF0005,SCP0003', t.map(x => x.id).join());
  chk('Flow R316: Doc/gen 화면 명칭 = 메뉴', (t.find(x => x.id === 'SCP0003') || {}).title === '메뉴 명칭'); fs.rmSync(root, { recursive: true, force: true });
} catch (e) { chk('Flow R316 검사', false, e.message); }
// 탭 단추마다 같은 id 의 패널이 있는지(없으면 눌러도 화면이 바뀌지 않는다)
try { const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, {}); const tabs = [...html.matchAll(/class="tab" data-t="(\w+)"/g)].map(m => m[1]); const miss = tabs.filter(t => !new RegExp(`class="pane" id="${t}"`).test(html));
  chk('orchestra: 탭 순서(Overview, Role, Issues, Agent, Dictionary, Log) · 기능 탭 없음(2026-12-08 Role 은 Overview 다음, History 는 Issues 아래)', tabs.join() === 'board,role,agent,dict,log' && /data-t="role"[^>]*>[^]*?class="tab tgrp" data-t="fix"[^>]*>[^]*?data-t="agent"/.test(html), tabs.join());
  { const lab = [...html.matchAll(/<button class="tab(?: tgrp| stab)?" data-t="(\w+)"[^>]*>([^<]*)/g)].map(m => m[2]);
    chk('orchestra: Role 이름 영문(2026-12-08 사용자 지시, 언어와 관계없음)', /function roleName\(r\)\{ return r\.en\|\|r\.ko; \}/.test(html) && require(path.join(dir, 'orch-roles')).ROLES.map(r => r.en).join() === 'PM,Consultant,DBA,DB Engineer,Security Specialist,Solution Engineer,FE Engineer,4GL Engineer');
    chk('orchestra: PM 이 나눈 작업 표시(PM 표지), 나눔, 보류 상태 색, 보류 다시 단추(2026-12-08)', /class=\\?"rpm\\?"/.test(html) && /\.rst\.s-split\{/.test(html) && /\.rst\.s-hold\{/.test(html) && /\^\(fail\|stop\|hold\)\$/.test(html));
    chk('orchestra: 탭 글자 영문(2026-12-08 사용자 지시 VMO Tabpage 영문)', lab.join() === 'Overview,Role,Issues,Agent,Dictionary,Log,Events,Fixes,Health,History', lab.join()); }
  { const sub = (html.match(/<div class="subtabs" id="fixSub">([^]*?)<\/div>/) || [])[1] || ''; const st = [...sub.matchAll(/class="tab stab" data-t="(\w+)"/g)].map(m => m[1]);
    chk('orchestra: Issues 탭 아래 하위 탭 Events, Fixes, Health, History(2026-12-08 사용자 지시)', st.join() === 'inc,prop,self,hist' && /const FIXG=\['inc','prop','self','hist'\];/.test(html) && st.every(t => new RegExp(`class="pane" id="${t}"`).test(html)), st.join());
    chk('orchestra: 보완 탭 = 마지막 하위 탭 열기, 건수 합계, ORBIT 에서 하위 줄 숨김', /if\(t==='fix'\) t=fixLast;/.test(html) && /function fixSum\(\)/.test(html) && /body\.jv \.subtabs\{display:none!important\}/.test(html));
    { const bl = (html.match(/bar\.innerHTML=v\.roles\.map[^\n]*/) || [''])[0]; chk('orchestra: Overview Role 줄 = 인원수, 멈춤 글(AI 한도) 없음(2026-12-08 사용자 지시)', !!bl && !/'workers '/.test(bl) && !/r\.workerMax/.test(bl) && !/class="rhold"/.test(bl) && !/v\.hold/.test(bl)); }
    chk('orchestra: Role 화면(상황판 Role 진행 현황 칸 1개 안에 칩(12-08 11:40), 칸 자리 = 부하와 오늘 흐름 사이(12-08 13:3x), Role 줄, Role 위에서 아래로 쌓기, 지금 점검, 메시지 roles), 작업 넣기와 담당자 수 단추 없음(2026-12-08)', /id="bRoleBox" hidden><h2>[^<]*<small id="bRoleN">/.test(html) && html.indexOf('id="bLoad"') < html.indexOf('id="bRoleBox"') && html.indexOf('id="bRoleBox"') < html.indexOf('id="bFlow"') && html.includes('<div class="rolebar" id="bRole"></div></section>') && /class="rlanes" id="rCards"/.test(html) && /\.rlanes\{display:flex;flex-direction:column/.test(html) && !/grid-auto-flow:column/.test(html) && /m\.type==='roles'/.test(html) && /orch:roleScan/.test(html) && /orch:roleSkill/.test(html) && !/orch:roleAdd/.test(html) && !/orch:roleWorkers/.test(html) && !/id="rAddBtn"/.test(html) && !/data-rw=/.test(html)); }
  chk('orchestra: Log 하위 탭 BE · FE · Task Log', /data-ls="be"/.test(html) && /data-ls="fe"/.test(html) && /data-ls="task"/.test(html) && (html.match(/id="taskB"/g) || []).length === 1); chk('orchestra: 탭마다 패널 있음', !miss.length, miss.join());
  const ids = [...html.matchAll(/\$\('(\w+)'\)/g)].map(m => m[1]); const noEl = [...new Set(ids)].filter(i => !new RegExp(`id="${i}"`).test(html));
  chk('orchestra: 스크립트가 찾는 id 가 HTML 에 있음', !noEl.length, noEl.join());
  // 2026-11-30 개선안 20261130104052_SELF(R282): 클릭으로 여는 칸의 키보드 속성, 공용 keydown, 테두리, 초점 되돌림. 생성한 HTML 의 함수를 모의 요소로 실행해 봄
  const noTab = ['inc', 'go', 'kc', 'pk', 'sp', 'sv', 'hid'].flatMap(k => html.split(/\r?\n/).filter(l => /<(div|li) class="(nr|kpi|a-n|a-go|tle|hc-it)/.test(l) && l.includes(` data-${k}="`) && !l.includes(`tabindex="0" role="button" data-${k}="`)).map(() => k));
  const nTab = (html.match(/tabindex="0" role="button" data-(inc|go|kc|pk|sp|sv|hid)="/g) || []).length;
  chk('orchestra R282: 클릭 칸 10곳 tabindex, role', !noTab.length && nTab === 10, noTab.join() + ' ' + nTab);
  // 2026-12-13 개선안 20261212020223_SELF(R508): 작업 모드 칩 = 지금 설정 위치 안내, 누르면 VM 설정 화면. 생성한 HTML 의 코드를 모의 요소로 실행해 봄
  { const tag = (html.match(/<span class="chip" id="cmode"[^\n]*<\/span>/) || [''])[0]; const ln = scripts(html).join('\n').split(/\r?\n/).find(l => l.startsWith("(function(){ const c=$('cmode')")) || '';
    const el = {}; const sent = []; try { new Function('$', 'vscode', ln)(() => el, { postMessage: m => sent.push(m.type + ':' + m.command) }); el.onclick(); for (const k of ['Enter', ' ', 'a']) el.onkeydown({ key: k, preventDefault() {} }); el.onkeydown({ key: 'Enter', repeat: true, preventDefault() {} }); } catch (e) { sent.push(e.message); }
    chk('orchestra R508: 작업 모드 칩 안내 = 설정 > 환경설정 > 작업 모드, 옛 위치(기능 탭) 없음', /title="작업 모드\. 변경 = 설정 > 환경설정 > 작업 모드/.test(tag) && !html.includes('기능 탭 환경설정') && /role="button" tabindex="0"/.test(tag), tag);
    chk('orchestra R508: 칩 누름, Enter, Space = vibeManager.openSettings', sent.join() === Array(3).fill('cmd:vibeManager.openSettings').join(), sent.join()); }
  const noFv = ['.needtop .nr', '.kpi[data-go]', '.a-go', '.tle', '.hc-it'].filter(s => !html.includes(s + ':focus-visible')); chk('orchestra R282: :focus-visible 테두리 5종', !noFv.length, noFv.join());
  const src = scripts(html).join('\n').split(/\r?\n/); const pick = s => src.find(l => l.startsWith(s)) || '';
  let key = null; let hasF = true; const box = { els: [], contains(x) { return this.els.includes(x); }, querySelectorAll() { return this.els; } };
  const doc = { activeElement: null, hasFocus: () => hasF, addEventListener: (t, f) => { key = f; } };
  const mk = (ds, tx, ok = true) => ({ dataset: ds, textContent: tx, clicks: 0, matches: () => ok, click() { this.clicks++; }, focus() { doc.activeElement = this; } });
  const ctx = vm.createContext({ document: doc, $: () => box }); const kbAt = src.findIndex(l => l.startsWith('const KB_SEL='));
  vm.runInContext([src[kbAt], src[kbAt + 1], pick('function kbKey('), pick('function kbGet('), pick('function kbBack(')].join('\n'), ctx);
  const ev = (t, k, x) => { let pd = 0; key(Object.assign({ key: k, target: t, preventDefault: () => { pd++; } }, x)); return pd; };
  const el = mk({ kc: 'a' }, ''), inner = mk({}, '', false);
  const pd = [ev(el, 'Enter'), ev(el, ' '), ev(el, 'Enter', { repeat: true }), ev(el, 'a'), ev(el, 'Enter', { ctrlKey: true }), ev(inner, 'Enter'), ev(doc, 'Enter')];
  chk('orchestra R282: Enter, Space 만 클릭, 누르고 있으면 1번, 안쪽 요소는 기본 동작', el.clicks === 2 && inner.clicks === 0 && pd.join() === '1,1,1,0,0,0,0', el.clicks + ' / ' + pd.join());
  const re = (a, i, b) => { box.els = a; doc.activeElement = a[i]; const f = ctx.kbGet('x'); doc.activeElement = null; box.els = b; ctx.kbBack(f); return box.els.indexOf(doc.activeElement); };
  const L = (...a) => a.map(x => mk({ go: x[0] }, x[1])); const got = [re(L(['p', '1'], ['q', '2']), 1, L(['q', '9'], ['p', '1'])), re(L(['p', '1'], ['p', '2']), 1, L(['p', '0'], ['p', '1'], ['p', '2'])), re(L(['p', '1'], ['p', '2'], ['p', '3']), 1, L(['p', '7'], ['p', '8'], ['p', '9'])), re(L(['p', '1']), 0, L(['q', '1']))];
  hasF = false; got.push(re(L(['p', '1']), 0, L(['p', '1']))); hasF = true; box.els = L(['p', '1']); doc.activeElement = mk({}, ''); got.push(ctx.kbGet('x'));
  chk('orchestra R282: 다시 그린 뒤 초점 되돌림(값, 글자, 순번 · 없는 칸, 창 초점 없음, 상자 밖은 옮기지 않음)', JSON.stringify(got) === '[0,2,1,-1,-1,null]', JSON.stringify(got));
  const calls = ['bNeed', 'incList', 'prList', 'scCards', 'scNavX', 'hsList', 'bKpi', 'bFlow'].filter(i => !html.includes(`kbGet('${i}')`)); chk('orchestra R282: 다시 그리는 상자 8곳 초점 기억', !calls.length, calls.join());
  // 2026-12-01 개선안 20261130133725_SELF: 기간, 방식 선택 칩과 규칙별, 출처별 막대도 같은 키보드 동작
  const nChip = ['ch', 'kr', 'ps'].map(k => [html.split(`data-${k}="'`).length - 1, html.split(`tabindex="0" role="button" data-${k}="'`).length - 1].join('/')).join(); chk('orchestra 칩, 막대: tabindex, role 3곳', nChip === '1/1,1/1,1/1', nChip);
  chk('orchestra 칩, 막대: KB_SEL, :focus-visible 테두리', /'[^']*,\.kchip\[data-ch\],\.hb'/.test(src[kbAt]) && html.includes('.kchip:focus-visible,.hb:focus-visible{outline:2px'));
  const M = (k, ...a) => a.map(v => mk({ [k]: v }, '')); const gb = ['ch', 'kr', 'ps'].map(k => re(M(k, 'a', 'b', 'c'), 1, M(k, 'c', 'a', 'b'))); chk('orchestra 칩, 막대: 순서가 바뀌어도 같은 값으로 초점 되돌림', gb.join() === '2,2,2', gb.join());
  // tlBar 를 실행해 칩을 다시 그린 뒤 같은 값의 칩에 초점이 가는지 봄
  const cs = {}; Object.defineProperty(cs, 'innerHTML', { set(h) { doc.activeElement = null; box.els = [...h.matchAll(/data-ch="(\w+)"[^>]*>([^<]*)</g)].map(m => mk({ ch: m[1] }, m[2])); } });
  box.querySelector = q => q === '.tlchips' ? cs : {}; vm.runInContext('const esc=s=>String(s);' + pick('function tlBar('), ctx); const C = [['x', 'X'], ['y', 'Y 1']]; ctx.tlBar('b', C, 'x', '', '');
  // 2026-12-11 개선안 20261202181546_SELF(R361): Health 상세 여러 개 선택(위아래 나눔, 칸마다 닫기, 칸 수 상한 = ORBIT maxSel 기준)
  { const c2 = vm.createContext({ $: () => ({ getBoundingClientRect: () => ({ top: 100 }) }), window: { innerHeight: 400 } });
    vm.runInContext('let scPick=[]; let scPickUser=false;\n' + pick('function scMax(') + '\n' + pick('function scToggle('), c2);
    const m1 = vm.runInContext('scMax()', c2); vm.runInContext("scToggle('S1');scToggle('S2');scToggle('S3')", c2); const a1 = vm.runInContext('scPick.join()', c2);
    vm.runInContext("scToggle('S2')", c2); const a2 = vm.runInContext("scPick.join()+'|'+scPickUser", c2); c2.window.innerHeight = 2000; const m2 = vm.runInContext('scMax()', c2);
    chk('orchestra R361: Health 상세 여러 개(상한 높이 기준 2/4, 넘치면 먼저 고른 것 뺌, 다시 누르면 뺌, 칸마다 닫기, 위아래 나눔 CSS)', m1 === 2 && a1 === 'S2,S3' && a2 === 'S3|true' && m2 === 4 && html.includes('data-scx="') && /#scDetail\.multi\{display:flex;flex-direction:column/.test(html) && /#scDetail\.multi \.hc-slot\{[^}]*max-height:calc/.test(html), [m1, a1, a2, m2].join(' ')); }
  const first = doc.activeElement; doc.activeElement = box.els[1]; ctx.tlBar('b', [['x', 'X'], ['y', 'Y 2']], 'y', '', ''); chk('orchestra 칩: tlBar 다시 그린 뒤 초점 되돌림, 처음 그릴 때는 옮기지 않음', first === null && !!doc.activeElement && doc.activeElement.textContent === 'Y 2', String(doc.activeElement && doc.activeElement.textContent));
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
// 2026-12-01 개선안 20261130173530_SELF_2(R311): 단계, 할 일이 실행 중으로 바뀌면 그 카드로 목록을 옮김. 생성한 HTML 의 함수와 메시지 처리 줄을 모의 요소로 실행해 봄
try {
  const html = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const jl = scripts(html).join('\n').split(/\r?\n/); const cnt = (t, c) => t.split(c).length - 1;
  const fn = n => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); if (i < 0) return ''; if (cnt(jl[i], '{') === cnt(jl[i], '}')) return jl[i]; const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  const h = t => (jl.find(x => x.trim().startsWith(`else if(m.type==='${t}')`)) || '').trim().replace(/^else /, '');
  const src = 'const FREE=false;\n' + ['chatNear', 'chatStick', 'chatScroll', 'chatRel', 'chatHeld', 'chatReveal', 'chatUnpin', 'flowStep', 'flowStepEl', 'applyTodos'].map(fn).join('\n') + `\nlet chatPin=null,chatWasStick=true,chatSelf=-1;\nfunction msg(m){${h('fb')}${h('todos')}${h('run')}}`;
  // 높이 300 목록에 높이 40 카드 20개(내용 800). 카드 위치는 scrollTop 으로 정해짐
  const mkW = () => { let top = 0; const N = 20; const c = { clientHeight: 300, clientTop: 0, scrollHeight: N * 40, getBoundingClientRect: () => ({ top: 0 }), get scrollTop() { return top; }, set scrollTop(v) { top = Math.max(0, Math.min(v, this.scrollHeight - this.clientHeight)); } };
    const node = () => ({ kids: {}, textContent: '', querySelector(q) { return this.kids[q] || (this.kids[q] = node()); } });
    const card = k => ({ isConnected: true, open: false, h: 40, parentElement: { closest: () => null }, getBoundingClientRect() { return { top: k * 40 - top, bottom: k * 40 + this.h - top, height: this.h }; } });
    const steps = [...Array(N)].map((_, k) => ({ no: k, el: card(k), sum: node(), status: 'WAIT', name: '' }));
    const F = { id: 'f', steps, done: false, active: null }; const R = { done: false, todos: [], steps: [...Array(N)].map((_, k) => ({ el: card(k), sum: node(), status: 'wait', idx: k, todo: { content: 't' + k } })) };
    const w = new Function('$', 'FLOW', 'RUN', `const FST={},FSI={},UI_BD={fs:{}};const noop=()=>{};const kitClDocStep=()=>false,subEnd=noop,flowHead=noop,markNew=noop,updateHead=noop,setLite=noop,flowStart=noop,flowAdd=noop,flowSub=noop,pendRun=noop,fmtSec=String;const flowEnd=()=>{FLOW.done=true;};const endRun=()=>{RUN.done=true;};const setStepStatus=(s,x)=>{s.status=x;};${src};return {msg,pin:()=>chatPin,was:v=>{chatWasStick=v;}};`)(() => c, F, R);
    return { c, F, R, w, bottom: () => c.scrollHeight - c.clientHeight, st: (no, status, x) => w.msg(Object.assign({ type: 'fb', state: 'step', id: 'f', no, status }, x)), vis: k => k * 40 >= top && k * 40 + 40 <= top + 300 }; };
  const g = (n, c, x) => chk('workbench R311: ' + n, c, x);
  { const t = mkW(); t.c.scrollTop = 999; t.st(2, 'RUN'); g('맨 아래에서 3번째 카드 실행 = 그 카드가 보임', t.vis(2) && t.c.scrollTop === 80, t.c.scrollTop);
    t.st(2, 'RUN'); t.st(2, 'OK', { sec: 1 }); g('같은 상태, 완료 알림은 위치 유지', t.c.scrollTop === 80, t.c.scrollTop);
    t.st(15, 'RUN'); g('다음 카드도 따라감', t.vis(15), t.c.scrollTop);
    t.c.scrollTop = 0; t.w.was(false); t.st(19, 'RUN'); g('위로 올려 본 상태 = 옮기지 않음', t.c.scrollTop === 0, t.c.scrollTop);
    t.c.scrollTop = 999; t.w.was(true); t.st(1, 'REPAIR', { round: 1, rounds: 2 }); g('보완(REPAIR) 카드가 보이고 펼쳐짐', t.vis(1) && t.F.steps[1].el.open, t.c.scrollTop);
    t.w.msg({ type: 'fb', state: 'end' }); g('체인 끝 = 맨 아래', t.c.scrollTop === t.bottom() && !t.w.pin(), t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; const it = k => t.R.steps.map((_, i) => ({ content: 't' + i, status: i < k ? 'completed' : i === k ? 'in_progress' : 'pending' }));
    t.w.msg({ type: 'todos', items: it(1) }); g('할 일 실행 = 그 항목이 보임', t.vis(1), t.c.scrollTop); t.w.msg({ type: 'todos', items: it(14) }); g('할 일 다음 항목도 따라감', t.vis(14), t.c.scrollTop);
    t.c.scrollTop = 0; t.w.was(false); t.w.msg({ type: 'todos', items: it(18) }); g('할 일: 위로 올려 본 상태 = 옮기지 않음', t.c.scrollTop === 0, t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; t.w.msg({ type: 'todos', items: [{ content: 't3', status: 'in_progress' }] }); t.w.msg({ type: 'run', state: 'done' }); g('AI 실행 끝(체인 없음) = 맨 아래', t.c.scrollTop === t.bottom(), t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; const out = t.F.steps[4].el; t.R.steps[9].el.parentElement = { closest: () => out }; t.w.msg({ type: 'todos', items: [{ content: 't9', status: 'in_progress' }] }); g('접힌 카드 안 할 일 = 접힌 카드가 보임', t.w.pin().el === out && t.vis(4), t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; t.F.steps[3].el.h = 500; t.st(3, 'RUN'); g('목록보다 긴 카드 = 머리부터 보임', t.c.scrollTop === 120, t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; t.F.steps[3].el.h = 0; t.st(3, 'RUN'); g('보이지 않는 카드 = 종전대로 맨 아래', t.c.scrollTop === t.bottom() && !t.w.pin(), t.c.scrollTop); }
  { const t = mkW(); t.c.scrollTop = 999; t.c.clientHeight = t.c.scrollHeight = 0; t.c.scrollTop = 0; t.st(5, 'RUN'); g('탭이 가려지면 대상만 기억', t.w.pin().el === t.F.steps[5].el && t.w.pin().top === null); t.w.was(false); t.st(6, 'RUN'); g('가려지기 전 위로 올려 봤으면 기억하지 않음', t.w.pin().el === t.F.steps[5].el); }
} catch (e) { chk('workbench R311 검사', false, e.message); }
// 2026-12-03 사용자 지시 'VMA Console 은 내용이 추가되면 마지막이 보이도록': 위로 올려 보지 않은 동안 내용이 붙으면 맨 아래로. 생성한 HTML 의 함수를 모의 요소로 실행해 봄
try {
  const html = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const jl = scripts(html).join('\n').split(/\r?\n/); const cnt = (t, c) => t.split(c).length - 1;
  const fn = n => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); if (i < 0) return ''; if (cnt(jl[i], '{') === cnt(jl[i], '}')) return jl[i]; const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  const sw = (() => { const i = jl.findIndex(x => x.startsWith('function stickWatch(')); const k = jl.findIndex((x, j) => j > i && x.startsWith('if(document.readyState')); return i < 0 || k < 0 ? '' : jl.slice(i, k).join('\n'); })();
  const g = (n, c, x) => chk('workbench VMA 자동 스크롤: ' + n, c, x);
  g('stickWatch 함수 찾음', !!sw && /MutationObserver/.test(sw));
  const mk = free => {
    let top = 0; const L = {}; let mo = null; const raf = [];
    const c = { clientHeight: 300, clientTop: 0, scrollHeight: 1000, getBoundingClientRect: () => ({ top: 0 }), addEventListener: (t, f) => { L[t] = f; },
      get scrollTop() { return top; }, set scrollTop(v) { const o = top; top = Math.max(0, Math.min(v, this.scrollHeight - this.clientHeight)); if (top !== o && L.scroll) L.scroll(); } };
    const pin = { nodeType: 1, closest: q => (q === '#ccPin' ? {} : null) }, body = { nodeType: 1, closest: () => null };
    const src = `const FREE=${free};let chatPin=null,chatWasStick=true,chatSelf=-1,rplOn=false;` + ['chatNear', 'chatStick', 'chatScroll', 'chatRel', 'chatHeld', 'chatReveal'].map(fn).join('\n') + '\n' + sw;
    const w = new Function('$', 'MutationObserver', 'ResizeObserver', 'requestAnimationFrame', src + ';stickWatch();return {stick:()=>chatStick(),was:()=>chatWasStick,setPin:p=>{chatPin=p;},scroll:s=>chatScroll(s)};')(
      id => (id === 'chat' ? c : null), function (cb) { this.observe = () => { mo = cb; }; mo = cb; }, function () { this.observe = () => {}; }, f => { raf.push(f); return raf.length; });
    const flush = () => { while (raf.length) raf.shift()(); };
    const grow = (h, tgt) => { c.scrollHeight += h; if (mo) mo([{ target: tgt || body }]); flush(); };
    return { c, w, grow, pin, bottom: () => c.scrollHeight - c.clientHeight, hasMo: () => !!mo, userScroll: v => { c.scrollTop = v; } };
  };
  { const t = mk(true); g('VMA 창은 내용 변화 감시를 붙임', t.hasMo());
    t.grow(500); g('맨 아래 따라가는 중 500px 붙음 = 맨 아래로', t.c.scrollTop === t.bottom(), t.c.scrollTop);
    t.grow(40); g('이어서 40px 붙음 = 맨 아래로', t.c.scrollTop === t.bottom(), t.c.scrollTop);
    t.userScroll(t.c.scrollTop - 30); g('위로 30px 만 올려도 따라가기 멈춤', t.w.was() === false && t.w.stick() === false);
    const keep = t.c.scrollTop; t.grow(200); g('올려 보는 중 내용 붙음 = 위치 그대로', t.c.scrollTop === keep, t.c.scrollTop);
    t.userScroll(t.bottom()); g('맨 아래로 내리면 다시 따라감', t.w.was() === true);
    t.grow(100); g('다시 따라간 뒤 붙음 = 맨 아래로', t.c.scrollTop === t.bottom(), t.c.scrollTop);
    const b = t.c.scrollTop; t.c.scrollHeight += 50; t.grow(0, t.pin); g('상단 고정 프롬프트 줄 갱신만 = 옮기지 않음', t.c.scrollTop === b, t.c.scrollTop);
    t.w.setPin({ el: { isConnected: true, parentElement: { closest: () => null }, getBoundingClientRect: () => ({ top: 0, bottom: 40, height: 40 }) }, top: null, rel: 0 });
    const pb = t.c.scrollTop; t.c.scrollHeight += 300; t.w.scroll(true); g('체인 실행 중 단계 카드 고정 = 그 카드를 따라감(맨 아래로 가지 않음)', t.c.scrollTop === pb, t.c.scrollTop); }
  { const t = mk(false); g('VMU 창도 내용 변화 감시를 붙임(12-03 VMU 도 같은 스크롤)', t.hasMo());
    t.grow(500); g('VMU: 맨 아래 따라가는 중 500px 붙음 = 맨 아래로', t.c.scrollTop === t.bottom(), t.c.scrollTop);
    t.userScroll(t.c.scrollTop - 30); g('VMU: 위로 30px 만 올려도 따라가기 멈춤', t.w.stick() === false);
    const k = t.c.scrollTop; t.grow(200); g('VMU: 올려 보는 중 내용 붙음 = 위치 그대로', t.c.scrollTop === k, t.c.scrollTop); }
} catch (e) { chk('workbench VMA 자동 스크롤 검사', false, e.message); }
// 개선안 20261130173530_SELF(R311): 1초 갱신이 실행 중 단계 카드의 경과를 쓰고, 막대 진도는 HOLD, SKIP, NOT_RUN 도 끝난 단계로 셈
try {
  const html = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const jl = scripts(html).join('\n').split(/\r?\n/);
  const body = n => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  const tick = (jl.find(x => x.includes('f.timer=setInterval(') && x.includes('paintCl(f)')) || '').trim();
  const node = () => ({ kids: {}, style: {}, textContent: '', querySelector(q) { return this.kids[q] || (this.kids[q] = node()); } });
  const mk = sts => { const steps = sts.map((status, no) => ({ no, status, sum: node(), t0: status === 'RUN' ? 1000 : 0 })); return { id: 'f', board: node(), steps, total: steps.length, active: steps.find(s => s.status === 'RUN') || null, t0: 0, done: false }; };
  const run = f => new Function('f', `let FLOW=f,cb=null;const Date={now:()=>46000};const setInterval=x=>{cb=x;return 1;},clearInterval=()=>{};const paintCl=()=>{},wbStat=()=>{},e2eSum=()=>'',e2ePart=()=>0,fmtSec=s=>Math.round(s)+'s';${body('flowHead')}\n${tick}\ncb();flowHead();`)(f);
  const dur = f => f.steps.map(x => x.sum.querySelector('.sdur').textContent).join('|');
  { const f = mk(['OK', 'RUN', 'WAIT']); run(f); chk('workbench R311: 1초 갱신 = 실행 중 단계 소요, 다른 단계는 그대로', dur(f) === '|45s|' && f.board.querySelector('.bk-time').textContent === '46s', dur(f)); }
  { const f = mk(['OK', 'WAIT']); run(f); chk('workbench R311: 실행 중 단계가 없으면 단계 소요를 쓰지 않음', dur(f) === '|', dur(f)); }
  { const f = mk(['OK', 'WARN', 'HOLD', 'SKIP', 'NOT_RUN', 'RUN', 'WAIT', 'WAIT', 'WAIT', 'WAIT']); run(f); const w = f.board.querySelector('.bbar i').style.width; chk('workbench R311: 막대 진도 = HOLD, SKIP, NOT_RUN 포함 5/10', w === '50%', w); chk('workbench R311: 완료 수 칸 = OK, WARN 2', String(f.board.querySelector('.bk-done').textContent) === '2'); }
} catch (e) { chk('workbench R311 단계 소요 검사', false, e.message); }
// 2026-11-30 개선안 20261130071220_SELF(사용자 지시 R2): VMW 왼쪽 영역은 넘치면 안에서 스크롤, 시작 단추 줄은 아래 고정, 좁은 창 높이는 화면 업무와 모듈 업무가 같은 80%
try {
  const h = require(path.join(dir, 'jobs')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }); const css = h.slice(h.indexOf('<style>'), h.indexOf('</style>'));
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim().replace(/^.*\*\//s, '').trim(), m[2]]); const of = s => rules.filter(([k]) => k === s).map(([, v]) => v).join(';');
  chk('jobs R2: .side 세로 스크롤, 세로 잘림 없음', /overflow-y:auto/.test(of('.side')) && !/overflow:hidden|overflow-y:hidden/.test(of('.side')), of('.side'));
  chk('jobs R2: 시작 단추 줄 아래 고정, 불투명 배경', /position:sticky/.test(of('.side .go')) && /bottom:0/.test(of('.side .go')) && /background:var\(--vscode-editor-background\)/.test(of('.side .go')), of('.side .go'));
  chk('jobs R2: 좁은 창 .side 높이 80% 하나', (of('.side').match(/max-height:[^;]*/g) || []).join() === 'max-height:80%' && !/max-height/.test(of('.side.modOn')), of('.side.modOn'));
  chk('jobs R2: 목록과 모듈 영역 안쪽 스크롤 유지', /overflow:auto/.test(of('.list')) && /overflow-y:auto/.test(of('#modSec')));
  // 2026-12-01 개선안 20261130131850_SELF(사용자 지시 R303): 좁은 창에서 실행 중 작업이 있으면 오른쪽 영역이 위, 왼쪽 영역 45%
  chk('jobs R303: 좁은 창 실행 중 = 오른쪽 위, 왼쪽 45%(세로 배치 규칙 뒤)', /@media \(max-width:760px\)\{\.main\.hasRun \.right\{order:-1\}\.main\.hasRun \.side\{max-height:45%\}\}/.test(css) && css.indexOf('.main.hasRun .side') > css.indexOf('.main{flex-direction:column}'));
  const fn = /function hasRunJob\(list,cur\)\{.*\}/.exec(h); const hr = new Function(fn[0] + ';return hasRunJob')();
  chk('jobs R303: 실행 중 판정(running, pausing, paused)', ['running', 'pausing', 'paused'].every(s => hr([{ id: 'a', status: s }], null) && hr([], { id: 'a', status: s })) && !hr([{ id: 'a', status: 'done' }], null) && !hr([], null));
  chk('jobs R303: 보는 작업이 끝났으면 목록의 옛 상태 무시', !hr([{ id: 'a', status: 'running' }], { id: 'a', status: 'done' }) && hr([{ id: 'b', status: 'running' }], { id: 'a', status: 'done' }));
  { const cls = {}; const b = {}; const sent = []; const src = /function paintRunBar\(\)\{.*?return; \}/.exec(h)[0] + '}'; const go = (JOBS, job) => new Function('document', '$', 'JOBS', 'job', 'sent', 'let BARIDS=null; function jobStat(){ sent.push(BARIDS); }\n' + fn[0] + '\n' + src + '\npaintRunBar();')({ querySelector: s => ({ classList: { toggle: (c, on) => { cls[s + c] = on; } } }) }, () => b, JOBS, job, sent);
    go([], { id: 'a', status: 'running' }); const on = cls['.mainhasRun']; go([], { id: 'a', status: 'done' }); chk('jobs R303: paintRunBar 가 .main 표시 클래스를 켜고 끔', on === true && cls['.mainhasRun'] === false, JSON.stringify(cls));
    // 개선안 20261201212329_SELF: 줄을 숨기면 barIds 빈 배열로 작업 보고를 다시 보냄
    chk('jobs U34: 줄 숨김 = barIds [] 재송출', sent.length === 2 && sent.every(x => Array.isArray(x) && x.length === 0), JSON.stringify(sent)); }
} catch (e) { chk('jobs R2 검사', false, e.message); }
// 2026-12-01 개선안 20261130131851_SELF(사용자 지시 R303): 프롬프트 대기열(#pq)은 높이 제한과 안쪽 스크롤, 머리 줄 고정, 다시 그려도 스크롤 위치 유지
try {
  const h = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const css = h.slice(h.indexOf('<style>'), h.lastIndexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, ''); const of = s => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1].trim() === s).map(m => m[2]).join(';');
  chk('workbench R303: 대기열 높이 제한, 안쪽 스크롤', /max-height:min\(120px,22vh\)/.test(of('#pq')) && /overflow-y:auto/.test(of('#pq')), of('#pq'));
  chk('workbench R303: 대기 행은 줄어들지 않음', /flex:none/.test(of('#pq .pqi')));
  chk('workbench R303: 머리 줄 고정, 불투명 배경', /position:sticky;top:0/.test(of('#pq .pqh')) && /background:var\(--vscode-editor-background\)/.test(of('#pq .pqh')) && /z-index:1/.test(of('#pq .pqh')), of('#pq .pqh'));
  const js = scripts(h).join('\n'); const a = js.indexOf('function renderPQ('); const src = js.slice(a, js.indexOf("vscode.postMessage({type:'pq:get'})", a));
  // 모의 대기열: 보이는 높이 120, 머리 줄과 행 26px 씩. 글을 비우면 스크롤이 0 이 됨(브라우저와 같음)
  let top = 0; const el = () => ({ setAttribute() { }, kids: [], appendChild(k) { this.kids.push(k); } });
  const box = { ...el(), get scrollTop() { return top; }, set scrollTop(v) { top = Math.max(0, Math.min(v, Math.max(0, this.kids.length * 26 - 120))); }, set textContent(v) { this.kids = []; top = 0; } };
  const sent = []; const render = new Function('$', 'document', 'vscode', 'PQ_L', src + ';return renderPQ')(() => box, { createElement: el }, { postMessage: m => sent.push(m) }, { head: '대기', chain: '체인', now: '보내기', nowTip: '', del: '삭제' });
  const items = n => [...Array(n)].map((_, i) => ({ qid: 'q' + i, text: 't' + i }));
  render(items(20)); box.scrollTop = 200; render(items(20)); chk('workbench R303: 다시 그려도 스크롤 위치 유지', top === 200, top);
  render(items(6)); chk('workbench R303: 건수가 줄면 끝 위치', top === 62, top); // 머리 줄과 행 7개 182 - 보이는 높이 120
  chk('workbench R303: 머리 줄에 건수', box.kids[0].className === 'pqh' && box.kids[0].textContent === '대기 (6)', box.kids[0].textContent);
  const r0 = box.kids[3].kids; const byCls = c => r0.find(k => k.className === c); // 2026-12-15 대기 시간 칸(pqw)이 글과 단추 사이에 들어가 단추를 이름으로 찾음
  chk('workbench 12-15: 대기 줄 = 번호, 글, 대기 시간, 지금 보내기, 삭제 순서', r0.map(k => k.className).join() === 'pqn,pqt,pqw,pqb,pqx', r0.map(k => k.className).join());
  render([{ qid: 'w1', text: 'x', at: Date.now() - 75000 }]); const wq = box.kids[1].kids.find(k => k.className === 'pqw'); chk('workbench 12-15: 넣은 시각 at 를 받아 둠(대기 N분 N초는 0.5초마다 갱신)', wq && wq.pqAt > 0, wq && wq.pqAt);
  render(items(6)); const r = [null, null, byCls('pqb'), byCls('pqx')]; r[2].onclick(); r[3].onclick(); chk('workbench R303: 바로 보내기, 삭제 단추 동작 유지', JSON.stringify(sent) === JSON.stringify([{ type: 'pq:now', qid: 'q2' }, { type: 'pq:del', qid: 'q2' }]), JSON.stringify(sent));
  render([]); chk('workbench R303: 대기 0건이면 빈 칸', box.kids.length === 0);
} catch (e) { chk('workbench R303 검사', false, e.message); }
// 2026-12-02 개선안 20261130173535_SELF(사용자 지시 R312): 프로세스와 AI 응답이 없어도 진행 중 체인이 있으면 상단 실행 표시와 중지 단추가 켜짐
try {
  const h = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const js = scripts(h).join('\n'); const a = js.indexOf("m.type==='busy'"); const body = js.slice(js.indexOf('{', a), js.indexOf("else if(m.type==='pq')", a)); const ct = (js.match(/^function chainText\(.*$/m) || [''])[0];
  const on = {}; const lbl = { textContent: '' }; const els = {}; const $ = id => els[id] || (els[id] = { classList: { toggle: (c, v) => { on[id + '.' + c] = v; } }, querySelector: () => lbl }); // body 안의 b.title 은 이 객체에 남음
  const go = new Function('$', 'm', ct + '\n' + body); const base = { procs: 0, claude: false, labels: [], job: false };
  go($, { ...base, chain: { label: 'CheckList', done: 2, total: 6, step: '', wait: '' } });
  chk('workbench R312: 단계 사이 = 실행 표시와 중지 단추 켜짐', on['busy.on'] === true && on['pbox.busy'] === true && lbl.textContent === 'CheckList 2/6', lbl.textContent);
  go($, { ...base, chain: { label: 'CheckList', done: 2, total: 6, step: '3. 보완', wait: 'AI Agent 자리 대기' } });
  chk('workbench R312: 이름 n/N 지금 단계(대기 사유)', lbl.textContent === 'CheckList 2/6 3. 보완 (AI Agent 자리 대기)' && els.busy.title === lbl.textContent, lbl.textContent);
  go($, { ...base, chain: null }); chk('workbench R312: 체인 끝 = 실행 표시와 중지 단추 꺼짐', on['busy.on'] === false && on['pbox.busy'] === false);
} catch (e) { chk('workbench R312 검사', false, e.message); }
// 2026-12-02 개선안 20261201003854_SELF(R282): Status 탭 단계, 링크의 키보드 속성, Enter와 Space, 다시 그린 뒤 초점 되돌림, 테두리. 임시 폴더로 만든 Status HTML 을 모의 요소로 바꿔 화면 함수를 실행해 봄
{ const fs = require('fs'); const os = require('os'); let root = ''; let hm = null; let list0 = null;
try {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'wbkey-')); const ID = 'DMF0001'; const W = r => { const f = path.join(root, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, 'x'); };
  W(`gen/${ID}/PIPELINE.md`); W(`gen/${ID}/DOD.md`); W(`Doc/documents/${ID}/${ID}_A.xlsx`);
  hm = require(path.join(dir, 'history')); list0 = hm.list; hm.list = () => ['h1', 'h2'].map(d => ({ id: ID, scope: 'page', dir: d, task: 'task ' + d, start: '2026-12-01T00:00:00', end: '', exit: 0, changed: null }));
  const h = require(path.join(dir, 'workbench'))._html({ claudeSession: '' }, { modelList: [], claudeModel: '', root, vibeDir: path.join(root, '.vibe'), extDir: dir, outDir: path.join(root, 'out'), tobeOutDir: path.join(root, 'tobe'), genDir: path.join(root, 'gen'), reconOutDir: path.join(root, 'rec'), tobeDir: path.join(root, 'fe'), e2eOutDir: path.join(root, 'e2e'), verifyDir: path.join(root, 'Doc', 'verify'), language: 'ko' }, { id: ID, model: '', permissionMode: 'bypassPermissions' });
  const i0 = h.indexOf('<div id="status"'); const sHtml = h.slice(i0, h.indexOf('<div id="flow"', i0)); const css = h.slice(h.indexOf('<style>'), h.lastIndexOf('</style>'));
  // 모의 요소: 시작 태그의 속성만 읽음. 선택자는 태그, class, [속성] 하나씩
  let doc = null; const mk = (tag, at) => { const a = Object.fromEntries([...at.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]])); const ds = Object.fromEntries(Object.entries(a).filter(([k]) => k.startsWith('data-')).map(([k, v]) => [k.slice(5), v]));
    return { tagName: tag.toUpperCase(), id: a.id || '', a, dataset: ds, clicks: 0, sel: null, selectionStart: tag === 'input' ? 0 : null, selectionEnd: tag === 'input' ? 0 : null, getAttribute: k => (k in a ? a[k] : null), click() { this.clicks++; if (this.onclick) this.onclick(); }, focus() { doc.activeElement = this; }, setSelectionRange(x, y) { this.sel = [x, y]; } }; };
  const parse = t => [...t.matchAll(/<(div|a|input)\b([^>]*)>/g)].map(m => mk(m[1], m[2]));
  const hit = (e, s) => { const m = /^(\w+)?(?:\.([\w-]+))?(?:\[([\w-]+)\])?$/.exec(s); if (!m) throw new Error('모의 선택자 ' + s); return (!m[1] || e.tagName === m[1].toUpperCase()) && (!m[2] || (e.a.class || '').split(' ').includes(m[2])) && (!m[3] || m[3] in e.a); };
  const box = { els: parse(sHtml.slice(sHtml.indexOf('>') + 1)), contains(x) { return this.els.includes(x); }, querySelectorAll(q) { return this.els.filter(e => q.split(',').some(s => hit(e, s.trim()))); }, set innerHTML(t) { if (this.els.includes(doc.activeElement)) doc.activeElement = null; this.els = parse(t); } };
  let hasF = true; doc = { activeElement: null, hasFocus: () => hasF, querySelectorAll: q => box.querySelectorAll(q.split(',').map(s => s.trim().replace(/^#status /, '')).join(',')) };
  const stp = box.querySelectorAll('.stp'), chips = box.querySelectorAll('a.chip'), hl = box.querySelectorAll('a[data-hist]'); const n3 = [stp.length, chips.length, hl.length].join();
  const att = (L, r) => L.length > 0 && L.every(e => e.a.tabindex === '0' && e.a.role === r);
  chk('workbench R282: Status 단계 tabindex, role=button', stp.length === require(path.join(dir, 'flow-panel')).STAGES.length && att(stp, 'button'), n3);
  chk('workbench R282: Status 산출물, 문서, 최근 작업 링크 tabindex, role=link', chips.filter(e => 'data-f' in e.a).length === 2 && chips.filter(e => 'data-open' in e.a).length === 1 && hl.length === 2 && att(chips, 'link') && att(hl, 'link'), n3);
  const fv = ['.stp', 'a.chip', 'a[data-hist]'].filter(s => ![...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(m => m[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',').some(x => x.trim() === s + ':focus-visible') && /outline:[^;]*--vscode-focusBorder/.test(m[2])));
  chk('workbench R282: Status 단계, 링크 :focus-visible 테두리', !fv.length, fv.join());
  const jl = scripts(h).join('\n').split(/\r?\n/); const cnt = (t, c) => t.split(c).length - 1;
  const fn = n => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); if (i < 0) return ''; if (cnt(jl[i], '{') === cnt(jl[i], '}')) return jl[i]; const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  const ln = t => (jl.find(x => x.trim().startsWith(`else if(m.type==='${t}')`)) || '').trim().replace(/^else /, '');
  const sent = []; const c = new Function('document', '$', 'vscode', 'showTab', 'st', `let HSEL=false;${['bindStatus', 'kfKey', 'kfDraw'].map(fn).join('\n')}\nfunction msg(m){${ln('status')}}return {bindStatus,kfDraw,msg};`)(doc, () => box, { postMessage: m => sent.push(m) }, () => { }, () => ({}));
  c.bindStatus();
  const ev = (e, key, x) => { let pd = 0; e.onkeydown(Object.assign({ key, target: e, repeat: false, preventDefault: () => { pd++; } }, x)); return pd; };
  const run = stp.find(e => e.dataset.task); const tg = [run, chips.find(e => 'data-f' in e.a), chips.find(e => 'data-open' in e.a), hl[0]];
  const kb = tg.map(e => { e.clicks = 0; const pd = [ev(e, 'Enter'), ev(e, ' '), ev(e, 'Enter', { repeat: true }), ev(e, 'a'), ev(e, 'Tab'), ev(e, 'Enter', { target: {} })]; return pd.join('') + '/' + e.clicks; });
  chk('workbench R282: Enter, Space 만 클릭, 누르고 있으면 1번, 다른 키와 안쪽 요소는 기본 동작', kb.every(x => x === '111000/2'), kb.join());
  const ty = sent.map(m => m.type).join(); chk('workbench R282: 키보드로 여는 동작 = 클릭 동작(단계, 산출물, 문서, 최근 작업)', ty === 'task,task,show,show,openExternal,openExternal,history:refresh,history:refresh' && sent[0].task === run.dataset.task && sent[2].file === tg[1].dataset.f && sent[4].file === tg[2].dataset.open && sent[6].sel === 'h1', ty);
  // 초점 되돌림: 다시 그린 뒤 초점이 간 요소의 순번(옮기지 않으면 -1)
  const re = (from, i, to) => { box.els = parse(from); doc.activeElement = i < 0 ? mk('a', '') : box.els[i]; const out = doc.activeElement; let b = 0; c.kfDraw(box, to, () => { b++; }); const r = doc.activeElement === out ? -1 : box.els.indexOf(doc.activeElement); return b === 1 ? r : 'bind ' + b; };
  const A = (...v) => v.map(x => `<a class="chip" data-f="${x}">`).join(''); const D = (...v) => v.map(x => `<div class="stp ${x[1]}" data-task="${x[0]}">`).join('');
  const got = [re(A('p', 'q'), 1, A('q', 'p')), re(D(['t1', 'none'], ['t2', 'none']), 1, D(['t1', 'ok'], ['t2', 'ok'])), re(A('p', 'p'), 1, A('o', 'p', 'p')), re(A('p', 'p'), 1, A('o', 'p')), re(A('p'), 0, A('q')), re(A('p'), -1, A('p'))];
  hasF = false; got.push(re(A('p'), 0, A('p'))); hasF = true;
  chk('workbench R282: kfDraw 초점 되돌림(값, 상태 바뀐 단계, 순번, 줄어든 순번 · 없는 칸, 상자 밖, 창 초점 없음은 옮기지 않음)', JSON.stringify(got) === '[0,1,2,1,-1,-1,-1]', JSON.stringify(got));
  box.els = parse('<input id="flow-f">'); Object.assign(box.els[0], { selectionStart: 2, selectionEnd: 4 }); doc.activeElement = box.els[0]; c.kfDraw(box, '<input id="flow-f">', () => { }); chk('workbench R282: kfDraw 입력칸 글자 선택 위치 유지', doc.activeElement === box.els[0] && String(box.els[0].sel) === '2,4', String(box.els[0].sel));
  // 화면 갱신 메시지 처리 줄: 초점이 가고 새 요소도 키보드로 열림
  box.els = parse(sHtml); const t0 = box.querySelectorAll('.stp').find(e => e.dataset.task === run.dataset.task); doc.activeElement = t0; sent.length = 0; c.msg({ type: 'status', html: sHtml }); const t1 = doc.activeElement;
  chk('workbench R282: status 갱신 뒤 같은 단계에 초점, Enter 로 실행', !!t1 && t1 !== t0 && box.contains(t1) && t1.dataset.task === run.dataset.task && ev(t1, 'Enter') === 1 && sent.length === 1 && sent[0].type === 'task', JSON.stringify(sent));
  const no = ['status', 'flow', 'history'].filter(x => !ln(x).includes('kfDraw(')); chk('workbench R282: status, flow, history 갱신 = kfDraw', !no.length, no.join());
} catch (e) { chk('workbench R282 검사', false, e.message); } finally { if (hm && list0) hm.list = list0; if (root) try { fs.rmSync(root, { recursive: true, force: true }); } catch { } } }
// 2026-12-14 개선안 20261210171306_SELF(R319): FLOW 독립 패널, VMU 창 FLOW 탭, 대시보드 탭의 실행 단추 잠금. 생성한 HTML 의 함수를 모의 요소로 실행해 봄
async function lockTest() {
  const p = { root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }; const flow = require(path.join(dir, 'flow-panel')); const wb = require(path.join(dir, 'workbench'));
  const el = (tag, cls, ds) => ({ tagName: tag, cls, dataset: ds, disabled: false, aria: '', setAttribute(k, v) { if (k === 'aria-disabled') this.aria = v; }, click() { if (!this.disabled && this.onclick) this.onclick({ preventDefault() { } }); } });
  const mkAll = () => [el('TD', 'fc', { task: 'S5.check', id: 'DMF0001' }), el('TD', 'fc', { task: 'S5.check', id: 'DMF0002' }), el('BUTTON', 'fbtn', { act: 'pipeline', id: 'DMF0001' }), el('BUTTON', '', { action: 'run', id: 'S3.agent' }), el('BUTTON', '', { action: 'refresh' })];
  const pick = (els, q) => els.filter(e => q.split(',').some(s => /td\.fc/.test(s) ? e.cls === 'fc' : /data-act\]/.test(s) ? 'act' in e.dataset : /data-action="run"/.test(s) ? e.dataset.action === 'run' : /\[data-action\]/.test(s) ? 'action' in e.dataset : false));
  const on = e => e.aria === 'true' && (e.tagName !== 'BUTTON' || e.disabled);
  const body = (jl, n) => { const i = jl.findIndex(x => x.startsWith('function ' + n + '(')); const k = jl.findIndex((x, j) => j > i && x.startsWith('}')); return jl.slice(i, k + 1).join('\n'); };
  // FLOW 독립 패널
  { const js = scripts(flow.html(p, [], '')).join('\n'); const els = mkAll(); const sent = []; const L = {}; const other = { addEventListener() { } };
    const doc = { querySelectorAll: q => pick(els, q), getElementById: () => other, addEventListener() { }, hasFocus: () => true, activeElement: null, body: null };
    new Function('acquireVsCodeApi', 'document', 'window', js)(() => ({ postMessage: m => sent.push(m), getState: () => ({}), setState() { } }), doc, { addEventListener: (t, f) => { L[t] = f; } });
    els[0].click(); els[0].click(); els[2].click(); els[2].click();
    chk('R319 FLOW 패널: 연달아 눌러도 요청 1번, 누른 칸만 잠금', sent.map(m => m.type).join() === 'task,pipeline' && on(els[0]) && !on(els[1]) && on(els[2]), JSON.stringify(sent));
    L.message({ data: { type: 'runDone', lock: sent[0].lock } }); chk('R319 FLOW 패널: runDone = 그 칸만 풂', !on(els[0]) && on(els[2])); els[0].click(); chk('R319 FLOW 패널: 푼 뒤 다시 누름 = 요청', sent.length === 3); }
  // VMU 창 FLOW 탭, 대시보드 탭
  { const jl = scripts(wb._html({ claudeSession: '' }, Object.assign({ modelList: [], claudeModel: '' }, p), { model: '', permissionMode: 'bypassPermissions' })).join('\n').split(/\r?\n/); let els = mkAll(); const sent = [];
    const ln = (jl.find(x => x.trim().startsWith("else if(m.type==='runDone')")) || '').trim().replace(/^else /, ''); const c = { querySelector: () => null, querySelectorAll: q => pick(els, q) };
    const w = new Function('document', 'vscode', `${flow.RUN_LOCK_JS}\n${body(jl, 'bindFlow')}\n${body(jl, 'bindTabContent')}\nfunction msg(m){${ln}}return {bindFlow,bindTabContent,msg};`)({ querySelectorAll: q => pick(els, q), getElementById: () => null }, { postMessage: m => sent.push(m) });
    const T = { key: 'html:dashboard', pane: { querySelector: () => c } }; const bind = () => { w.bindFlow(); w.bindTabContent(T); }; bind();
    for (const i of [0, 0, 2, 2, 3, 3, 4, 4]) els[i].click();
    chk('R319 VMU 탭: 연달아 눌러도 요청 1번(대시보드 새로고침은 잠그지 않음)', sent.map(m => m.type + (m.action ? ':' + m.action : '')).join() === 'flow:task,flow:pipeline,tab:action:run,tab:action:refresh,tab:action:refresh', JSON.stringify(sent));
    chk('R319 VMU 탭: 누른 단추만 잠금', [0, 1, 2, 3, 4].map(i => +on(els[i])).join('') === '10110'); els = mkAll(); bind();
    chk('R319 VMU 탭: 잠근 채 다시 그려도 잠금 유지', [0, 1, 2, 3, 4].map(i => +on(els[i])).join('') === '10110');
    for (const m of sent.slice(0, 3)) w.msg({ type: 'runDone', lock: m.lock }); chk('R319 VMU 탭: runDone = 풂', !els.some(on)); }
  // 확장 쪽: 시작하면 끝나기 전에 1번, 중복과 오류는 끝날 때 1번, 다른 화면의 시작은 무시
  { const key = wb.taskRunKey('S5.check', 'dmf0001'); let n = 0; let end; const q = wb.untilRunStart(k => k === key, () => new Promise(r => { end = r; }), () => { n++; });
    wb.runStarted(wb.taskRunKey('S5.check', 'DMF0002')); const a = n; wb.runStarted(key); const b = n; end(7); const r = await q; chk('R319 untilRunStart: 작업 시작 때 1번 알림, 다른 화면 시작은 무시', a === 0 && b === 1 && n === 1 && r === 7, [a, b, n, r].join());
    n = 0; await wb.untilRunStart(() => false, async () => { }, () => { n++; }); let er = ''; try { await wb.untilRunStart(() => false, async () => { throw new Error('x'); }, () => { n++; }); } catch (e) { er = e.message; } chk('R319 untilRunStart: 중복, 오류 = 끝날 때 1번 알림, 오류는 그대로 넘김', n === 2 && er === 'x', n + er);
    const s = require('fs').readFileSync(path.join(dir, 'workbench.js'), 'utf8'); chk('R319 작업, 체인 시작 자리에서 runStarted 부름', /runningTasks\.add\(key\);\r?\n  try \{ runStarted\(key\);/.test(s) && /\n    runStarted\(taskRunKey\('chain', id\)\);/.test(s)); }
}
// 2026-12-16 개선안 20261216121708_SELF(R319): Status 단계, 작업 재개 단추 잠금(slKey, slPaint, slDone, startDone). 생성한 VMU HTML 을 Edge 로 띄워 실제 누름으로 봄. 원본 %TEMP%/r319_lock/t_lock.js
//   _html 3번째 인자에 id 를 넘기지 않음(넘기면 'The "path" argument must be of type string' 오류)
async function slLockTest() {
  const fs = require('fs'); const os = require('os'); const wbf = path.join(dir, 'workbench.js'); const src = fs.readFileSync(wbf, 'utf8'); const wb = require(path.join(dir, 'workbench'));
  const out = path.join(os.tmpdir(), 'vm_t_webview_sl'); fs.mkdirSync(out, { recursive: true });
  const fake = '<script>window.__sent=[];window.acquireVsCodeApi=function(){return {getState:function(){return null;},setState:function(){},postMessage:function(m){window.__sent.push(m);}};};</script>';
  const h = wb._html({ claudeSession: '', free: false }, { modelList: [], claudeModel: '', root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { model: '', permissionMode: 'bypassPermissions' });
  const f = path.join(out, 'vmu.html'); fs.writeFileSync(f, h.replace('<head>', '<head>' + fake), 'utf8');
  const { chromium } = require(path.join(dir, '..', 'E2E', 'node_modules', 'playwright'));
  const br = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto('file:///' + f.replace(/\\/g, '/'));
    const sent = t => pg.evaluate(t => window.__sent.filter(m => m && m.type === t), t);
    const msg = async m => { await pg.evaluate(m => window.postMessage(m, '*'), m); await pg.waitForTimeout(60); };
    // id 없이 만든 HTML 은 Status 단계가 비어 있음 → 확장이 보내는 status 메시지로 단계 2개를 그림(workbench.js 의 m.type==='status' 처리 = kfDraw + bindStatus)
    if (!(await pg.$$('#status .stp[data-task]')).length) await msg({ type: 'status', html: '<div class="stp none" data-task="S8.verify" tabindex="0">CheckList</div><div class="stp none" data-task="S5.check" tabindex="0">점검</div>' });
    const dbl = i => pg.evaluate(i => { const e = document.querySelectorAll('#status .stp[data-task]')[i]; e.click(); e.click(); }, i);
    const n = await pg.$$eval('#status .stp[data-task]', es => es.map(e => e.dataset.task)); const i = n.indexOf('S8.verify') >= 0 ? n.indexOf('S8.verify') : n.findIndex(Boolean); const j = n.findIndex(x => x && x !== n[i]);
    const dis = k => pg.$$eval('#status .stp[data-task]', (es, k) => es[k].getAttribute('aria-disabled'), k);
    await dbl(i); await pg.waitForTimeout(60); let s = await sent('task'); chk('R319 Status 단계 2번 누름 = 요청 1번', s.length === 1, `${n[i]} ${s.length}건`);
    chk('R319 Status 누른 단계만 잠금 표시', await dis(i) === 'true' && await dis(j) !== 'true', `${await dis(i)}/${await dis(j)}`);
    await dbl(j); chk('R319 Status 다른 단계는 누를 수 있음', (await sent('task')).some(m => m.task === n[j]));
    const html = await pg.$eval('#status', e => e.innerHTML.replace(/ aria-disabled="[a-z]+"/g, '')); await msg({ type: 'status', html }); chk('R319 Status 다시 그려도 잠금 유지', await dis(i) === 'true', await dis(i));
    const lock = await pg.evaluate(i => slKey(document.querySelectorAll('#status .stp[data-task]')[i]), i);
    const b = (await sent('task')).length; await msg({ type: 'startDone', lock }); await dbl(i); chk('R319 Status startDone 뒤 다시 누름 = 요청 1번', (await sent('task')).length === b + 1, `${b} → ${(await sent('task')).length}`);
    const info = { type: 'resumeInfo', screen: 'DMF0001', items: [{ runId: 'R1', label: 'CheckList', screen: 'DMF0001', from: 2, of: 5, at: '' }] }; const rr = '#resumeBar [data-rr]';
    await msg(info); await pg.click(rr); await msg(info); await pg.$eval(rr, e => e.click()); s = await sent('resumeRun'); chk('R319 작업 재개 = 누름 1번 전달, 띠가 다시 나와도 요청 1번', s.length === 1, `${s.length}건`);
    chk('R319 작업 재개 단추 disabled', await pg.$eval(rr, e => e.disabled)); await msg({ type: 'startDone', lock: 'resumeRun|R1' }); chk('R319 startDone 뒤 작업 재개 풂', !(await pg.$eval(rr, e => e.disabled)));
    chk('R319 Status 잠금 웹뷰 오류 0건', !errs.length, errs.join(' | '));
  } finally { await br.close(); }
  // 확장 쪽 수신 처리: 실제 소스 문구를 잘라 실행
  const k0 = src.indexOf("panel.webview.onDidReceiveMessage(async m => {\n    noteWv('in', wb, m);"); const a = k0 < 0 ? '' : src.slice(k0, src.indexOf('\n  });', k0) + 6);
  if (k0 < 0) { chk('R319 확장 startDone 처리 있음', false); return; }
  const posts = []; let cb; let end; const mk = fn => new Function('panel', 'noteWv', 'wb', 'onMsg', a)({ webview: { onDidReceiveMessage: g => { cb = g; } } }, () => { }, { post: m => posts.push(m) }, fn);
  mk(() => new Promise(r => { end = r; })); const q = cb({ type: 'task', task: 'S8.verify', id: 'dmf0001' }); await null; const n0 = posts.length; end(); await q; chk('R319 확장: 실행 끝 = startDone 1번, 끝나기 전 0번', n0 === 0 && posts.length === 1 && posts[0].lock === 'task|S8.verify|DMF0001', JSON.stringify(posts));
  posts.length = 0; mk(async () => { throw new Error('x'); }); await cb({ type: 'resumeRun', runId: 'R1' }).catch(() => { }); await Promise.resolve(); chk('R319 확장: 오류로 끝나도 startDone', posts.length === 1 && posts[0].lock === 'resumeRun|R1', JSON.stringify(posts));
  posts.length = 0; mk(async () => { }); await cb({ type: 'state', id: 'A' }); chk('R319 확장: 다른 메시지 = startDone 없음', posts.length === 0);
}
lockTest().catch(e => chk('R319 잠금 검사', false, e.message)).then(() => slLockTest()).catch(e => chk('R319 Status 잠금 검사', false, e.message)).then(() => { console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); });
