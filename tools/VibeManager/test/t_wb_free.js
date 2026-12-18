// 2026-12-03 사용자 지시 'VMA'(화면 ID 없이 BATCH JOB, VM 작업을 하는 Workbench 창) 시험
//   가짜 vscode 로 workbench.js 를 읽음. 웹뷰 항목은 jsdom(nscm-fe/node_modules, 없으면 SKIP)
//   사용: node test/t_wb_free.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs'); const os = require('os');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const wbm = require(path.join(dir, 'workbench'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wbfree-')); const od = path.join(root, '.vibe', 'orch'); fs.mkdirSync(od, { recursive: true });
const mkApi = store => ({ paths: () => ({ root, vibeDir: path.join(root, '.vibe'), extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions' }), ctx: { extensionPath: dir, workspaceState: { get: (k, d) => (k in store ? store[k] : d), update: (k, v) => { store[k] = v; } }, globalState: { get: k => store[k], update: (k, v) => { store[k] = v; } } }, loadSteps: () => [], record() { } });
const F = wbm._free;

// 1) 이름: 설정이 문자열이 아니면 기본 이름
chk('기본 이름 = VMA', F.freeName() === 'VMA' && F.FREE_NAME_DEF === 'VMA', F.freeName());

// 2) 상태: 공통 작업 창 = 별도 키, 화면 ID 항상 빈 값
{
  const store = { 'vibe.wb.state': { id: 'DMF0082', permVer: 2 }, 'vibe.wbfree.state': { id: 'SCP0104', model: 'opus', permVer: 2 }, 'vibeManager.lastId': 'DMF0082' };
  const w = wbm.createRunner(mkApi(store), {}); w.headless = false; w.free = true; w.inst = 1;
  chk('상태 키 = vibe.wbfree.state', w.stateKey() === 'vibe.wbfree.state', w.stateKey());
  const s = w.getState(); chk('읽은 상태: 화면 ID 빈 값, 모델은 저장값', s.id === '' && s.model === 'opus', JSON.stringify(s));
  w.setState({ id: 'SSP0020', model: 'fable', permVer: 2 });
  chk('저장 상태: 화면 ID 빈 값으로 저장, 일반 창 키 그대로', store['vibe.wbfree.state'].id === '' && store['vibe.wbfree.state'].model === 'fable' && store['vibe.wb.state'].id === 'DMF0082', JSON.stringify(store));
  const n = wbm.createRunner(mkApi(store), {}); n.headless = false; n.inst = 1;
  chk('일반 창 키, 화면 ID 그대로', n.stateKey() === 'vibe.wb.state' && n.getState().id === 'DMF0082');
}
// 2-1) 개선안 20261214071620_SELF: VMA 창 2개 모델이 다르면 창마다 자기 모델(공용 저장값은 새 창의 첫 값)
{
  const store = {};
  const mkF = () => { const w = wbm.createRunner(mkApi(store), {}); w.headless = false; w.free = true; return w; };
  const A = mkF(), B = mkF();
  A.setState(Object.assign({}, A.getState(), { model: 'opus', permissionMode: 'plan' }));
  B.setState(Object.assign({}, B.getState(), { model: 'fable', permissionMode: 'acceptEdits' }));
  chk('VMA 2개: A=opus, B=fable 순서로 저장 뒤 A 모델 = opus', A.getState().model === 'opus', A.getState().model);
  chk('VMA 2개: A 권한 모드 = plan, B 모델 = fable', A.getState().permissionMode === 'plan' && B.getState().model === 'fable' && B.getState().permissionMode === 'acceptEdits', JSON.stringify([A.getState(), B.getState()]));
  const C = mkF(); chk('새 VMA 창 첫 값 = 공용 저장값(마지막 저장 fable)', C.getState().model === 'fable', C.getState().model);
}

// 3) 창 제목: 공통 작업 창 = 이름(2개면 #k), 일반 창 번호에서 뺌
{
  const api = mkApi({}); const ps = wbm._mirror.panels();
  const mk = (inst, free, id) => ({ inst, free, api, titleId: id, panel: { title: '' }, getState() { return { id: id || '' }; }, post() { } });
  const a = mk(1, false, ''), f1 = mk(2, true, ''), b = mk(3, false, 'SCP0104'), f2 = mk(4, true, '');
  [a, f1, b, f2].forEach(x => ps.add(x));
  try { wbm.projectChanged(api); } finally { [a, f1, b, f2].forEach(x => ps.delete(x)); }
  chk('제목: VMU#1, 이름#1, VMU-SCP0104, 이름#2', a.panel.title === 'VMU#1' && f1.panel.title === 'VMA#1' && b.panel.title === 'VMU-SCP0104' && f2.panel.title === 'VMA#2', [a, f1, b, f2].map(x => x.panel.title).join(' | '));
  const g = mk(5, true, ''); ps.add(g); try { wbm.projectChanged(api); } finally { ps.delete(g); }
  chk('공통 작업 창 1개 = 이름만', g.panel.title === 'VMA', g.panel.title);
}

// 4) 웹뷰 HTML: 화면 ID 단추 숨김, BATCH JOB 요청 단추 보임, 머리 줄
const P0 = mkApi({}).paths();
const hf = wbm._html({ claudeSession: '', free: true }, P0, { model: '', permissionMode: 'bypassPermissions' });
const hn = wbm._html({ claudeSession: '' }, P0, { model: '', permissionMode: 'bypassPermissions' });
chk('공통 작업 창 HTML: idBtn hidden, toBatch 보임, newFree hidden, 머리 줄', /id="idBtn" hidden/.test(hf) && /id="toBatch" title=/.test(hf) && /id="newFree" role="menuitem" hidden/.test(hf) && /id="freeHead"[^>]*><button id="freeName" class="fname" data-t=""[^>]*>VMA<\/button><span[^>]*>화면 ID 없이/.test(hf));
chk('일반 창 HTML: idBtn 보임, toBatch hidden, 메뉴에 공통 작업 창 열기', /id="idBtn" title=/.test(hn) && /id="toBatch" hidden/.test(hn) && /id="newFree" role="menuitem" title=/.test(hn) && !/id="freeHead"/.test(hn));
chk('hidden 단추 CSS 강제', /\.pchip\[hidden\],\.pm\[hidden\],\.rtb\[hidden\],\.ltb\[hidden\]\{display:none!important\}/.test(hf));
chk('공통 작업 창 HTML CUR_ID 빈 값(state.id 무시)', /const FREE=true;const VMA_KEY="[a-z0-9]*";if\(VMA_KEY\)\{.*?\}\}const CCV=(true|false);let CUR_ID="";/.test(wbm._html({ claudeSession: '', free: true }, P0, { id: 'DMF0082', model: '', permissionMode: 'bypassPermissions' })));

// 6) 2026-12-03 사용자 'VMA 에는 LOG 필요 없음, History 중 Revision 도': VMA = Log 탭, Revision 하위 탭 hidden · VMU 그대로
chk('VMA HTML: Log 탭 단추, Revision 하위 탭 hidden', /data-t="logs" hidden>/.test(hf) && /data-hp="hist" hidden>/.test(hf));
chk('VMU HTML: Log 탭 단추, Revision 하위 탭 보임(종전)', /data-t="logs">/.test(hn) && /data-hp="hist">/.test(hn) && !/data-t="logs" hidden/.test(hn) && !/data-hp="hist" hidden/.test(hn));
{ const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8'); const both = src.match(/out\('task'[^\n]*?\); (?:this|wb)\.post\(\{ type: 'chat', role: 'meta'/g) || [];
  chk('Task Log 와 Console 안내 줄을 같이 쓰는 곳 = 모두 nm 표시(VMA Console 두 번 표시 없음)', both.length === 4 && both.every(x => /, 1\); (?:this|wb)\.post\(/.test(x)), both.map(x => x.slice(-80)).join(' | '));
  chk('host out() = nm 이면 { nm: 1 }', /out\(stream, text, cls, nm\) \{ this\.post\(Object\.assign\(\{ type: 'out', stream, text: String\(text\), cls: cls \|\| '' \}, nm \? \{ nm: 1 \} : \{\}\)\); \}/.test(src)); }

// 7) 2026-12-03 사용자 'VMA 에서 프롬프트 추가 시 현재 작업에 추가해서 진행하고 한번에 결론'
{ const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('합침 지시 = 진행 중인 작업에 합침, 앞 결론 따로 안 냄, 끝에 한 보고', /진행 중인 작업에 합침/.test(F.FREE_MERGE_PRE) && /결론을 따로 보고하지 않는다/.test(F.FREE_MERGE_PRE) && /한 보고에 모아/.test(F.FREE_MERGE_PRE));
  // 2026-12-03 사용자 '추가 입력 = 현재 작업 잠깐 멈추고 제일 먼저 작업 순서 정리해 간단히 보여준 뒤 계속'
  // 2026-12-04 사용자 지시 '변경된 전체 작업 목록을 보여 주고 계속 진행(VMA, VMU 공통)'
  chk('합침 지시 = 제일 먼저 변경된 전체 작업 목록(상태 표시) 짧은 목록을 보여 준 뒤 남은 항목 이어서 진행', /잠깐 멈추고 제일 먼저 변경된 전체 작업 목록\(이 대화에서 받은 요청 전부 \+ 이 요청\)/.test(F.FREE_MERGE_PRE) && /상태\(끝남, 진행 중, 남음, 새 요청\)/.test(F.FREE_MERGE_PRE) && /번호 붙은 짧은 목록/.test(F.FREE_MERGE_PRE) && /목록을 보여 준 뒤 남은 항목을 그 순서대로 이어서 진행/.test(F.FREE_MERGE_PRE) && F.FREE_MERGE_PRE.indexOf('제일 먼저') < F.FREE_MERGE_PRE.indexOf('결론'));
  chk('대기열 묶음 글도 제일 먼저 작업 순서 목록', /제일 먼저 전체 작업 순서를 번호 붙은 짧은 목록/.test(F.freeMergeText(['a', 'b'])));
  const mt = F.freeMergeText(['첫 요청 ', '둘째 요청']);
  chk('대기열 묶음 글 = 건수, 번호 붙은 요청 전부', /아래 2건을 한 작업으로/.test(mt) && /\n\n1\) 첫 요청\n\n2\) 둘째 요청$/.test(mt), mt);
  const iVma = src.indexOf("else if (wb.claudeProc && wb.claudeInject && wb.claudeInject(ptxt, { pre: FREE_MERGE_PRE }))"), iRel = src.indexOf('else if (!jd.related) wb.enqueuePrompt(');
  chk('VMA, VMU 응답 중 입력 = 안건 판단 전에 합침 지시와 함께 바로 넣음(2026-12-04 VMU 도 같음)', iVma > 0 && iRel > iVma && src.indexOf("else if (wb.free) wb.enqueuePrompt(ptxt, prun, { mk: mkRun") > iVma);
  chk('추가 지시 머리는 AI 에 보내는 글에만(Console 은 입력한 글)', /writeUser\(ap \+ \(afterResult \? '' : \(o\.pre \|\| ''\)\) \+ text\)/.test(src) && /inject: String\(text\)\.slice\(0, 4000\)/.test(src));
  // drainQueue: VMA = 여러 건을 한 요청으로, VMU = 종전 1건씩
  const mkQ = free => { const sent = [], posts = []; const o = { free, pq: [], claudeProc: null, chainN: 0, post: m => posts.push(m), postQueue() { }, out() { } };
    for (const t of ['A 요청', 'B 요청', 'C 요청']) o.pq.push({ qid: t, text: t, run: () => sent.push('run:' + t), mk: x => () => sent.push('mk:' + x) }); return { o, sent, posts }; };
  const q1 = mkQ(true); wbm._WB.prototype.drainQueue.call(q1.o);
  chk('VMA 대기열 3건 = 한 요청으로 1번 전송, 대기열 비움', q1.sent.length === 1 && /^mk:\[여러 요청을 한 작업으로\] 아래 3건/.test(q1.sent[0]) && /3\) C 요청$/.test(q1.sent[0]) && q1.o.pq.length === 0, JSON.stringify(q1.sent));
  const q2 = mkQ(false); wbm._WB.prototype.drainQueue.call(q2.o);
  chk('VMU 대기열 = 종전대로 1건씩', q2.sent.join() === 'run:A 요청' && q2.o.pq.length === 2, JSON.stringify(q2.sent)); }

// 5) 2026-12-03 사용자 지시 'VMA Status 필요성 확인': VMO 상황판 BATCH JOB 카드와 같은 원장이라 VMA 는 Status 없음
{
  chk('VMA HTML: Status 탭 단추 hidden, Status 영역 빈 값, hidden CSS', /data-t="status" hidden>/.test(hf) && /<div id="status" style="display:none"><\/div>/.test(hf) && /\.rtb\[hidden\],\.ltb\[hidden\]\{display:none!important\}/.test(hf));
  chk('일반 창 HTML: Status 탭 그대로', /data-t="status">/.test(hn) && !/data-t="status" hidden/.test(hn));
  const src5 = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('소스: freeStatusHtml 삭제, status 요청 = VMA 는 답 안 함, 요청 뒤 VMO 링크', !/freeStatusHtml/.test(src5) && /case 'status': if \(!wb\.free\) wb\.post/.test(src5) && /type: 'freeBatchSent', id: r\.id/.test(src5) && !F.freeStatusHtml);
}

// 6-1) VMA 이름 = 첫 프롬프트 'VMA - 간단명칭', 사용자 수정 우선
{
  const vt = require(path.join(dir, 'vma-title'));
  chk('임시 이름 = 첫 문장 앞부분, 요청 어미 뗌', vt.quick('VMO 메뉴와 JARVIS 에도 VMA 추가해주세요.') === 'VMO 메뉴와 JARVIS 에도 VMA 추가' && vt.quick('!full [화면 X] 지금 묶음이 P4 인가요? P5 인가요?') === '지금 묶음이 P4 인가요', vt.quick('!full [화면 X] 지금 묶음이 P4 인가요? P5 인가요?'));
  chk('임시 이름 24자 넘으면 자름', vt.quick('가'.repeat(60)).length === 24 && vt.quick('') === 'VM 작업');
  chk('AI 응답 다듬기 = 첫 줄, 따옴표, 머리말 뗌', vt.clean('제목: "BATCH JOB 재취합"\n설명') === 'BATCH JOB 재취합' && vt.clean('**VMA 이름 자동**') === 'VMA 이름 자동');
  const F2 = wbm._free; const ps = wbm._mirror.panels(); const sent = [];
  const w = { inst: 90, free: true, panel: { title: '' }, getState() { return { id: '' }; }, post(m) { sent.push(m); } }; ps.add(w);
  (async () => {
    let res; const pAi = new Promise(r => { res = r; });
    const st = F2.freeTitleStart(w, {}, 'BATCH JOB 의 동시 실행 건 먼저 종료해주세요', () => pAi);
    chk('첫 프롬프트 = 바로 임시 이름, 창 제목 VMA - 임시 이름', st && w.freeTitleBy === 'quick' && w.panel.title === 'VMA - ' + vt.clean(vt.quick('BATCH JOB 의 동시 실행 건 먼저 종료해주세요')) && w.panel.title.length <= 6 + vt.MAX, w.panel.title);
    chk('두 번째 프롬프트는 이름 안 바꿈', F2.freeTitleStart(w, {}, '다른 요청', () => 'X') === false);
    res('동시 실행 먼저 종료'); await new Promise(r => setTimeout(r, 20));
    chk('AI 이름 도착 = VMA - AI 이름, 웹뷰에 freeTitle', w.panel.title === 'VMA - 동시 실행 먼저 종료' && w.freeTitleBy === 'ai' && sent.some(m => m.type === 'freeTitle' && m.full === 'VMA - 동시 실행 먼저 종료' && m.by === 'ai'), w.panel.title);
    F2.freeTitleSet(w, 'BATCH 정리', 'user');
    chk('사용자 수정 = VMA - BATCH 정리, AI, 임시 이름이 덮지 않음', w.panel.title === 'VMA - BATCH 정리' && F2.freeTitleSet(w, '덮기', 'ai') === false && w.panel.title === 'VMA - BATCH 정리');
    F2.freeTitleClear(w); let res2; const p2 = new Promise(r => { res2 = r; });
    F2.freeTitleStart(w, {}, '새 요청 하나', () => p2); F2.freeTitleSet(w, '내 이름', 'user'); res2('늦은 AI'); await new Promise(r => setTimeout(r, 20));
    chk('비우면 다음 프롬프트로 다시 붙임, 그 사이 사용자 수정 = 늦은 AI 결과 버림', w.panel.title === 'VMA - 내 이름', w.panel.title);
    F2.freeTitleClear(w); chk('비운 뒤 제목 = VMA', w.panel.title === 'VMA');
    ps.delete(w);
  })().catch(e => chk('이름 시험 예외', false, e.stack));
}
// 6) 소스: 메시지 처리, 열기 분기
{
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  // 20261217201746_SELF: 머리말 문장을 freeHead 로 나눔(구분 표지 ' — 참고 후: ' 값은 그대로)
  chk('지시 앞 문맥 = [화면 ID 없음 · 이름] (웹뷰 bareQ 가 머리를 뗌)', /const freeHead = \(\) => `\[화면 ID 없음 · \$\{freeName\(\)\}\]/.test(src) && /if \(wb\.free\) return `\$\{freeHead\(\)\} · [^\n]*— 참고 후: \$\{text\}`/.test(src));
  chk('pickId, newScreen 거절', (src.match(/if \(wb\.free\) \{ wb\.post\(\{ type: 'chat', role: 'meta', text: `\$\{freeName\(\)\} 창은 화면 ID 를 쓰지 않습니다/g) || []).length === 2);
  chk('화면 ID 메뉴 = 일반 창으로 넘김', /if \(wb\.free && item && item\.needsId\) \{\s*const nw = open\(api, \{\}\)/.test(src));
  chk('열기: 같은 종류 창만 재사용', /\[lastWB, \.\.\.panels\]\.find\(w => w && w\.panel && panels\.has\(w\) && !!w\.free === free\)/.test(src));
  chk('프롬프트 처리 = VMA 첫 프롬프트 이름, 새 세션 = 자동 이름 지움, free:rename', /if \(wb\.free\) freeTitleStart\(wb, p, ptxt\);/.test(src) && /case 'newSession':.*if \(wb\.free && wb\.freeTitleBy !== 'user'\) freeTitleClear\(wb\)/.test(src) && /case 'free:rename': \{ if \(!wb\.free\) break;/.test(src));
  chk('새 세션 단추 = 지우기 먼저(화면 대화·로그·복원 기록 비움) 뒤 newSession', /\$\('newS'\)\.onclick=\(\)=>\{if\(\$\('clear'\)\.onclick\)\$\('clear'\)\.onclick\(\);vscode\.postMessage\(\{type:'newSession'\}\);\};/.test(src)); // 2026-12-08
  chk('긴 대화 넘겨주기, 긴 대화 지우기 = 창을 새 세션으로 바꿀 때 화면도 비움(clearView)', src.includes("else if(m.type==='clearView'){if($('clear').onclick)$('clear').onclick();}") && (src.match(/w\.post\(\{ type: 'clearView' \}\); w\.claudeSession = null;/g) || []).length === 2); // 2026-12-08
  chk('BATCH JOB 요청 = orch-batch.request(확인 창 뒤)', /case 'free:batch':[\s\S]{0,900}showInformationMessage\([\s\S]{0,300}\{ modal: true \}, '등록'[\s\S]{0,200}bt\.request\(\{ text, confirm: a !== '등록' \}\)/.test(src));
  const ext = fs.readFileSync(path.join(dir, 'extension.js'), 'utf8'); const pk = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  { // 2026-12-03 20:0x 사용자 지시: 메뉴 순서 VMO, VMW, VMU, VMA(사이드바 제목줄, 트리 Overview & Reports)
    const nav = pk.contributes.menus['view/title'].filter(x => /^navigation@/.test(x.group || '')).sort((a, b) => parseInt(a.group.split('@')[1], 10) - parseInt(b.group.split('@')[1], 10)).map(x => x.command.replace('vibeManager.', ''));
    chk('사이드바 제목줄 순서 = VMO, VMW, VMU, VMA, FLOW 뒤 나머지, 순서값 겹침 없음', nav.slice(0, 5).join() === 'openOrchestra,openJobs,openWorkbench,openWorkbenchFree,openFlow' && new Set(pk.contributes.menus['view/title'].map(x => x.group)).size === pk.contributes.menus['view/title'].length, nav.join());
    const qj = JSON.parse(fs.readFileSync(path.join(dir, 'quick.json'), 'utf8')); const grp = (Array.isArray(qj) ? qj : (qj.groups || [])).find(g => g.title === 'Module');
    const cmds = grp ? grp.items.filter(x => x.kind === 'command').map(x => x.command.replace('vibeManager.', '')) : [];
    // 2026-12-07 사용자 '+새창 메뉴는 삭제'
    chk('사이드바 트리 Overview & Reports = VMO, VMW, VMU, VMA(새 창 없음)', cmds.slice(0, 4).join() === 'openOrchestra,openJobs,openWorkbench,openWorkbenchFree' && !cmds.includes('openWorkbenchNew') && !cmds.includes('openDashboard'), cmds.join());
    // 2026-12-07 사용자 'FLOW 진척 = LOG 오른쪽', '대조표, 리포트 등의 메뉴도 진행현황 메뉴 아래로 이동'
    const pg = (qj.groups || []).find(g => g.area === 'progress'); const pIt = pg ? pg.items.map(x => x.task || x.command || x.path) : [];
    chk('Overview & Reports 에 FLOW 진척, 대조표, 리포트 없음', grp && !grp.items.some(x => x.kind === 'flowtab' || x.task === 'S1.recondash' || x.task === 'S7.html' || x.command === 'vibeManager.gateReport' || /_trace_all\.md$/.test(x.path || '')));
    chk('진행 현황 아래 묶음(area progress) = 대조표, E2E 리포트, 대조표 검증 커버리지, Agent 게이트 집계', !!pg && pIt.length === 4 && pIt[0] === 'S1.recondash' && pIt[1] === 'S7.html' && /_trace_all\.md$/.test(pIt[2]) && pIt[3] === 'vibeManager.gateReport', pIt.join());
    chk('사이드바 진행 현황 = 전환 단계, DoD 뒤에 area progress 묶음, 최상위에서 뺌', ext.includes("const progG = groups.filter(g => g.area === 'progress');") && ext.includes(".concat(progG.filter(g => (g.items || []).length).map(g => ({ key: 'q:' + g.title, kind: 'quick', title: L(g, 'title'), icon: g.icon || '📊', group: g })))"));
  }
  chk('명령 등록, package.json 명령, 사이드바 단추, 설정', /registerCommand\('vibeManager\.openWorkbenchFree', \(\) => \{ workbench\.openFree\(wbApi\(\)\); \}\)/.test(ext) && pk.contributes.commands.some(c => c.command === 'vibeManager.openWorkbenchFree') && pk.contributes.menus['view/title'].some(c => c.command === 'vibeManager.openWorkbenchFree') && pk.contributes.configuration.properties['vibeManager.freeWorkbenchName'].default === 'VMA');
}

// 7) 웹뷰 동작(jsdom)
const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
const fin = () => { try { fs.rmSync(root, { recursive: true, force: true }); } catch { } console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); };
if (!fs.existsSync(jd)) { console.log('SKIP jsdom 없음(nscm-fe/node_modules/jsdom) 웹뷰 항목'); fin(); }
else {
  const { JSDOM } = require(jd); const posted = [];
  const dom = new JSDOM(hf, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { w.acquireVsCodeApi = () => ({ postMessage(m) { posted.push(m); }, getState() { return {}; }, setState() { } }); w.ResizeObserver = class { observe() { } }; } });
  const w = dom.window; const send = m => w.dispatchEvent(new w.MessageEvent('message', { data: m }));
  setTimeout(() => {
    try {
      const d = w.document;
      send({ type: 'setId', id: 'scp0104' });
      chk('웹뷰: setId 무시(화면 ID 칸 그대로, 상태 저장 안 보냄)', !posted.some(x => x.type === 'state' && x.id) && !/SCP0104/.test(d.getElementById('idTxt').textContent), d.getElementById('idTxt').textContent);
      d.getElementById('t').value = 'VM 개선 BATCH JOB'; posted.length = 0; d.getElementById('toBatch').click();
      const m = posted.find(x => x.type === 'free:batch'); chk('웹뷰: BATCH JOB 요청 단추 = free:batch(입력 글)', !!m && m.text === 'VM 개선 BATCH JOB', JSON.stringify(posted));
      send({ type: 'freeBatchSent' }); chk('웹뷰: 등록 뒤 입력창 비움', d.getElementById('t').value === '');
      chk('웹뷰: bareQ 가 공통 작업 창 머리를 뗌', w.bareQ('[화면 ID 없음 · VMA] 대상 = VM · 룰 — 참고 후: 지금 상태는?') === '지금 상태는?', w.bareQ('[화면 ID 없음 · X] a — 참고 후: q'));
      // VMA 이름 누르면 입력칸, Enter = free:rename, Esc = 취소
      send({ type: 'freeTitle', name: 'BATCH 정리', full: 'VMA - BATCH 정리', by: 'ai' });
      const fb = d.getElementById('freeName'); chk('웹뷰: freeTitle = 머리 이름 VMA - 이름', fb.textContent === 'VMA - BATCH 정리' && fb.dataset.t === 'BATCH 정리');
      posted.length = 0; fb.click(); let fi = d.getElementById('freeIn');
      chk('웹뷰: 이름 누름 = 입력칸(현재 간단명칭), 이름 단추 숨김', !!fi && fi.value === 'BATCH 정리' && fb.hidden);
      fi.value = '새 이름'; fi.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      chk('웹뷰: Enter = free:rename 새 이름, 입력칸 닫힘', posted.some(x => x.type === 'free:rename' && x.name === '새 이름') && !d.getElementById('freeIn') && !fb.hidden, JSON.stringify(posted));
      posted.length = 0; fb.click(); fi = d.getElementById('freeIn'); fi.value = '버림'; fi.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      chk('웹뷰: Esc = 보내지 않음', !posted.some(x => x.type === 'free:rename') && !d.getElementById('freeIn'));
      send({ type: 'freeBatchSent', id: 'BQ9' }); posted.length = 0; const a = [...d.querySelectorAll('a.fvmo')].pop(); if (a) a.click();
      chk('웹뷰: BATCH JOB 요청 뒤 VMO 상황판 링크 = free:vmo', !!a && posted.some(x => x.type === 'free:vmo'), JSON.stringify(posted));
      // 6) VMA = Log 탭 없음: Task Log 줄 → Console 안내 줄, nm 줄은 빼고, showTab log → Console, History = Task 만, 다시 보기 = History 안
      const metaN = () => [...d.querySelectorAll('#chat .m.meta, #chat .ccm')].filter(x => /git 작업 2개/.test(x.textContent)).length;
      send({ type: 'out', stream: 'task', text: '⏳ 백업: 다른 git 작업 2개가 끝날 때까지 대기 (30s)\n', cls: 'warn' });
      chk('웹뷰: Task Log 줄 = Console 안내 줄 1건', metaN() === 1, String(metaN()));
      send({ type: 'out', stream: 'task', text: '⏳ 백업: 다른 git 작업 2개 nm\n', cls: 'warn', nm: 1 });
      chk('웹뷰: nm 줄은 Console 에 다시 안 보임', metaN() === 1, String(metaN()));
      send({ type: 'out', stream: 'be', text: 'BE git 작업 2개 줄\n' }); chk('웹뷰: BE 로그 줄은 Console 에 안 보임', metaN() === 1);
      send({ type: 'showTab', tab: 'log' }); const on = () => (d.querySelector('.rtabs .rtb.on') || {}).dataset || {};
      chk('웹뷰: Log 탭 열기 요청 = Console', on().t === 'chat', JSON.stringify(on()));
      w.histPick('hist'); chk('웹뷰: History 하위 탭 = Task 만(Revision 고름 무시)', d.getElementById('thist').style.display === '' && d.getElementById('hist').style.display === 'none' && d.querySelector('#history .ltb.on').dataset.hp === 'thist');
      send({ type: 'replay', title: 'SCP0104 메뉴 · 11-20 10:00', lines: [{ text: '옛 로그 줄' }] });
      const rp = d.getElementById('rplog'), hd = d.getElementById('rpHead');
      chk('웹뷰: 다시 보기 = History 탭 안(목록 숨김, 머리 줄 제목)', on().t === 'history' && rp.parentElement.id === 'history' && rp.style.display === '' && /옛 로그 줄/.test(rp.textContent) && d.getElementById('thist').style.display === 'none' && !!hd && /SCP0104 메뉴/.test(hd.textContent), `${on().t} ${rp.parentElement.id} ${rp.style.display}`);
      hd.querySelector('button').click();
      chk('웹뷰: ← Task 목록 = 다시 보기 닫고 Task 목록', rp.style.display === 'none' && hd.style.display === 'none' && d.getElementById('thist').style.display === '');
    } catch (e) { chk('웹뷰 실행', false, e.stack); }
    fin();
  }, 300);
}
