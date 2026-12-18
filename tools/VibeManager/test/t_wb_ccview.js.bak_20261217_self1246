// 2026-12-03 사용자 지시 'Console 진행 현황, 결과 = Claude Code 표시 방식' 시험(workbench.js 호스트 ccTool + 웹뷰 cc* 그리기)
//   가짜 vscode 로 workbench.js 를 읽고 웹뷰는 jsdom(nscm-fe/node_modules, 없으면 웹뷰 항목 SKIP)
//   사용: node test/t_wb_ccview.js <VibeManager 폴더>
'use strict';
const Module = require('module'); const path = require('path'); const fs = require('fs');
const stub = new Proxy(function () { }, { get: (t, k) => (k === 'then' ? undefined : stub), apply: () => stub, construct: () => stub });
const orig = Module._load; Module._load = function (req, ...rest) { return req === 'vscode' ? stub : orig.call(this, req, ...rest); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const wbm = require(path.join(dir, 'workbench'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x || '')); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');

// 1) 호스트: 도구 메시지에 id, cc(Claude Code 표시 값), 결과에 id, err, n, 생각 블록 = role thinking, 추가 지시 = inject
chk('호스트: 도구 메시지 id + parent + cc', /role: 'tool', name: c\.name, id: c\.id \|\| '', parent: par, cc: ccTool\(c\.name, c\.input, p\.root\)/.test(src));
chk('호스트: 결과 id, parent, x(tool_use_result), err(is_error), n, 3000자', /role: 'result', id: c\.tool_use_id \|\| '', parent: par, x: ccRes\(j\.tool_use_result\), err: c\.is_error === true, n: t\.split\('\\n'\)\.length/.test(src) && /t\.length > 3000/.test(src));
chk('호스트: 생각 블록 = role thinking(하위 에이전트 생각 제외)', /else if \(c\.type === 'thinking' && !par\) this\.post\(\{ type: 'chat', role: 'thinking'/.test(src));
chk('호스트: system 하위 유형 → ccSys, tool_progress → prog, 오류 띠, 권한 거부, 중지 주체', /j\.type === 'system' && j\.subtype\) this\.ccSys\(j\)/.test(src) && /k: 'prog'/.test(src) && /k: 'err', sub:/.test(src) && /k: 'deny', items:/.test(src) && /state: 'end', code, by: child\.vmStopBy/.test(src));
// ccRes = 실행 로그에서 확인한 tool_use_result 필드
const R = wbm._ccRes;
chk('ccRes Bash: 중단, 백그라운드, 결과 해석, 시간 초과, 저장 경로', (() => { const x = R({ stdout: 'a', stderr: 'e', interrupted: true, backgroundTaskId: 'b1', returnCodeInterpretation: 'No matches', timedOutAfterMs: 120000, persistedOutputPath: 'C:/t/o.txt' }); return x.intr && x.bg === 'b1' && x.code === 'No matches' && x.tmo === 120000 && x.saved === 'C:/t/o.txt' && x.stderr === 'e'; })());
chk('ccRes Edit: structuredPatch → hunks, 더한 줄, 지운 줄', (() => { const x = R({ filePath: 'a', structuredPatch: [{ oldStart: 10, oldLines: 2, newStart: 10, newLines: 3, lines: [' a', '-b', '+c', '+d'] }] }); return x.add === 2 && x.del === 1 && x.hunks[0].os === 10 && x.hunks[0].lines.length === 4; })());
chk('ccRes Read/Grep/Glob', (() => { const a = R({ type: 'text', file: { numLines: 120, startLine: 1, totalLines: 900 } }); const g = R({ mode: 'content', numFiles: 2, numLines: 7, filenames: ['x'] }); const gl = R({ numFiles: 3, filenames: ['a', 'b', 'c'], truncated: false }); return a.lines === 120 && a.total === 900 && g.nlines === 7 && g.mode === 'content' && gl.files === 3 && gl.names.length === 3; })());
chk('ccRes 문자열, 빈 값 = null', R('text') === null && R(null) === null && R({}) === null);
chk('호스트: 추가 지시 inject', /role: 'meta', inject: String\(text\)\.slice\(0, 4000\)/.test(src));
chk('설정 vibeManager.consoleStyle(claude 기본, board 종전)', /function consoleStyle\(\)/.test(src) && JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).contributes.configuration.properties['vibeManager.consoleStyle'].default === 'claude');

// 2) 웹뷰
const jd = path.resolve(dir, '..', '..', 'nscm-fe', 'node_modules', 'jsdom');
if (!fs.existsSync(jd)) { console.log('SKIP jsdom 없음(nscm-fe/node_modules/jsdom) 웹뷰 항목'); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); }
const { JSDOM } = require(jd);
const P = { root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko', modelList: [], claudeModel: '', permissionMode: 'bypassPermissions' };
const html = wbm._html({ claudeSession: '', free: true }, P, { model: '', permissionMode: 'bypassPermissions' });
chk('HTML: CCV 기본 true', /const CCV=true;/.test(html));
const mk = h => { const posted = []; const dom = new JSDOM(h, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { w.acquireVsCodeApi = () => ({ postMessage(m) { posted.push(m); }, getState() { return {}; }, setState() { } }); w.ResizeObserver = class { observe() { } }; } }); return { w: dom.window, posted, send: m => dom.window.dispatchEvent(new dom.window.MessageEvent('message', { data: m })) }; };
const A = mk(html); const B = mk(html.replace('const CCV=true;', 'const CCV=false;'));
setTimeout(() => {
  try {
    const { w, send } = A; const d = w.document; const q = s => d.querySelector(s); const qa = s => [...d.querySelectorAll(s)];
    send({ type: 'chat', role: 'user', text: '[화면 ID 없음 · VMA] 대상 = VM — 참고 후: VMA 이름을 바꿔주세요\n둘째 줄' });
    chk('프롬프트 상자(.ccu) = 문맥 머리 뗀 본문, 원문은 title', !!q('.run.cc > .ccu') && q('.run.cc > .ccu').textContent === 'VMA 이름을 바꿔주세요\n둘째 줄' && /참고 후/.test(q('.run.cc > .ccu').title), q('.run.cc > .ccu') && q('.run.cc > .ccu').textContent);
    // 2026-12-04 사용자 지시: VMA 는 ✻ 자리에 이중 진자 그림(#dpend), 상단에서는 숨김. 같은 날 VMU 도 같음(이 시험 화면은 VMA, VMU 는 t_wb_vma_style ⑮)
    chk('단계 카드(board) 숨김, 아래 진행 줄 ✻(VMA = 이중 진자)', !!q('.run.cc .board') && (d.body.classList.contains('vma') ? !!q('.run.cc .ccsp #dpend') && !q('.run.cc .ccsp .ccst') : !!q('.run.cc .ccsp .ccst')) && /…/.test(q('.ccsp').textContent));
    send({ type: 'chat', role: 'thinking', text: '생각 내용' });
    chk('Thought for Ns(펼치면 생각 내용)', /^Thought for \d+s$/.test((q('.cci.th summary') || {}).textContent || '') && /생각 내용/.test(q('.cci.th').textContent));
    send({ type: 'chat', role: 'assistant', text: '**먼저** 구조를 봅니다.' });
    chk('답변 글 = 타임라인 항목(마크다운)', !!q('.cci.tx .ccmd b') && q('.cci.tx .ccmd b').textContent === '먼저');
    send({ type: 'chat', role: 'tool', name: 'Bash', id: 't1', cc: { name: 'Bash', desc: '시험 실행', in: 'node test/run_all.js .' }, text: 'Bash {}', brief: 'x' });
    const b1 = qa('.cci.tl').pop();
    chk('Bash = 이름 굵게 + 설명, IN 상자, 실행 중 점', b1.querySelector('.cch b').textContent === 'Bash' && b1.querySelector('.ccs').textContent === '시험 실행' && b1.querySelector('.ccr .ccl').textContent === 'IN' && b1.querySelector('.ccr .ccv').textContent === 'node test/run_all.js .' && b1.classList.contains('run'));
    send({ type: 'chat', role: 'tool', name: 'Write', id: 't2', cc: { name: 'Write', file: 'C:\\x\\tools\\a.js', rel: 'tools/a.js', lines: 47, preview: 'line1\nline2' }, text: 'Write {}', brief: 'x' });
    send({ type: 'chat', role: 'result', id: 't1', err: false, n: 2, text: 'ALL OK\n끝' });
    chk('결과 = id 로 짝(병렬 도구), OUT 상자, 초록 점', b1.classList.contains('ok') && !b1.classList.contains('run') && [...b1.querySelectorAll('.ccr .ccl')].map(x => x.textContent).join() === 'IN,OUT' && b1.querySelector('.ccr.out .ccv').textContent === 'ALL OK\n끝');
    const w2 = qa('.cci.tl')[1];
    chk('Write = 파일 링크, 47 lines, 앞부분 상자', w2.querySelector('a.ccf').textContent === 'tools/a.js' && w2.querySelector('a.ccf').getAttribute('data-href') === 'C:\\x\\tools\\a.js' && /47 lines/.test(w2.querySelector('.ccm').textContent) && w2.querySelector('.ccpre').textContent.startsWith('line1\nline2'));
    send({ type: 'chat', role: 'result', id: 't2', err: false, n: 1, text: 'File created' });
    chk('Write 결과 = 초록 점만(OUT 없음)', w2.classList.contains('ok') && !w2.querySelector('.ccr.out'));
    send({ type: 'chat', role: 'tool', name: 'Edit', id: 't3', cc: { name: 'Edit', rel: 'a.js', file: 'a.js', old: 'x = 1', new: 'x = 2\ny = 3' }, text: 'Edit', brief: '' });
    const e3 = qa('.cci.tl').pop();
    chk('Edit = 지운 줄 -, 넣은 줄 +', qa('.cci.tl').pop().querySelectorAll('.ccdel').length === 1 && e3.querySelectorAll('.ccadd').length === 2 && e3.querySelector('.ccdel').textContent === '- x = 1');
    send({ type: 'chat', role: 'result', id: 't3', err: true, n: 1, text: 'String to replace not found' });
    chk('오류 결과(is_error) = 빨간 점, OUT 빨강', e3.classList.contains('bad') && !!e3.querySelector('.ccr.out.bad'));
    send({ type: 'chat', role: 'tool', name: 'Read', id: 't4', cc: { name: 'Read', rel: 'b.js', file: 'b.js', range: '10~20' }, text: 'Read', brief: '' });
    send({ type: 'chat', role: 'result', id: 't4', err: false, n: 11, text: 'x' });
    const r4 = qa('.cci.tl').pop(); chk('Read = 범위, 결과 줄 수만', /10~20/.test(r4.textContent) && /11 lines/.test(r4.textContent) && !r4.querySelector('.ccio'));
    send({ type: 'todos', items: [{ content: '분석', status: 'completed' }, { content: '구현', status: 'in_progress', active: '구현 중' }, { content: '시험', status: 'pending' }] });
    chk('할 일 목록 = Update Todos(☒ 끝, 진행 중은 activeForm, ☐ 대기)', /Update Todos/.test(q('.cci.td').textContent) && qa('.cctdi').map(x => x.textContent).join('|') === '☒ 분석|☐ 구현 중|☐ 시험' && q('.cctdi.done') && q('.cctdi.now'));
    send({ type: 'chat', role: 'meta', inject: '추가로 이것도', text: '➕ 추가 지시' });
    chk('실행 중 보낸 프롬프트 = 타임라인 안 사용자 상자', q('.cct > .ccu') && q('.cct > .ccu').textContent === '추가로 이것도');
    send({ type: 'chat', role: 'meta', text: '참고 줄' });
    chk('메타 줄 = 타임라인 회색 줄', qa('.cci.mt .ccm').some(x => x.textContent === '참고 줄'));
    // 2차: Claude Code 화면 양식 전체
    send({ type: 'chat', role: 'tool', name: 'Bash', id: 'L1', cc: { name: 'Bash', desc: '긴 출력', in: 'ls' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'L1', err: false, n: 10, text: Array.from({ length: 10 }, (_, i) => 'line' + i).join('\n'), x: { code: 'No matches found', bg: 'bk1' } });
    const l1 = qa('.cci.tl').pop(); const ov = l1.querySelector('.ccr.out .ccv'); const sm = l1.querySelector('.ccr.out .ccx');
    chk('긴 출력 = 60px 자르기(clip) + Show more, 누르면 Show less', ov.classList.contains('clip') && sm.textContent === 'Show more' && (sm.click(), !ov.classList.contains('clip') && sm.textContent === 'Show less'));
    chk('IN 복사 단추, 짧은 IN 은 자르지 않음', !!l1.querySelector('.ccr .cccp') && !l1.querySelector('.ccr:not(.out) .ccv.clip'));
    chk('Bash 결과 해석, 백그라운드 ID 줄', /No matches found/.test(l1.textContent) && /Running in background \(ID: bk1\)/.test(l1.textContent));
    send({ type: 'chat', role: 'tool', name: 'Grep', id: 'g1', cc: { name: 'Grep', desc: 'ccRes', path: 'tools' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'g1', err: false, n: 7, text: 'a\nb', x: { mode: 'content', nlines: 7, files: 2 } });
    chk('Grep = Found 7 lines', /Found 7 lines/.test(qa('.cci.tl').pop().textContent));
    send({ type: 'chat', role: 'tool', name: 'Read', id: 'r1', cc: { name: 'Read', rel: 'a.js', file: 'a.js' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'r1', err: false, n: 120, text: 'x', x: { lines: 120, total: 900 } });
    chk('Read = Read 120 lines (of 900)', /Read 120 lines \(of 900\)/.test(qa('.cci.tl').pop().textContent));
    send({ type: 'chat', role: 'tool', name: 'Glob', id: 'g2', cc: { name: 'Glob', desc: '*.js' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'g2', err: false, n: 3, text: 'a\nb\nc', x: { files: 3, names: ['a', 'b', 'c'] } });
    send({ type: 'chat', role: 'assistant', text: '보조 설명 *기울임* 과 ~~취소~~, file_name 은 그대로\n\n```js\nconst a = 1;\n```' });
    const grp = q('.cci.grp');
    chk('연속 읽기/검색 3개 = 묶음 접기(Searched for 2 patterns, read 1 file)', !!grp && grp.querySelector('summary').textContent === 'Searched for 2 patterns, read 1 file' && grp.querySelectorAll('.ccgb > .cci').length === 3, grp && grp.querySelector('summary').textContent);
    const tx = qa('.cci.tx').pop();
    chk('답변 글: 기울임 i, 취소선 s, 밑줄 이름 그대로', tx.querySelector('.ccmd i') && tx.querySelector('.ccmd i').textContent === '기울임' && tx.querySelector('.ccmd s').textContent === '취소' && /file_name/.test(tx.textContent));
    chk('답변 글: 코드 블록 = 언어 이름 + 복사 단추', tx.querySelector('.cccode .cclang').textContent === 'js' && !!tx.querySelector('.cccode .cccp') && /const a = 1;/.test(tx.querySelector('.cccode pre').textContent));
    send({ type: 'chat', role: 'tool', name: 'Edit', id: 'e9', cc: { name: 'Edit', rel: 'c.js', file: 'c.js', old: 'b', new: 'c\nd' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'e9', err: false, n: 1, text: 'ok', x: { add: 2, del: 1, hunks: [{ os: 10, ns: 10, lines: [' a', '-b', '+c', '+d'] }] } });
    const e9 = qa('.cci.tl').pop();
    // 2026-12-03 사용자 지시 'EDIT 좌우 분할': 같은 줄 a = 양쪽 10, 지운 b(왼쪽 11) ↔ 넣은 c(오른쪽 11), 넣은 d = 오른쪽 12(왼쪽 빈칸)
    chk('Edit 결과 = 줄 번호 diff, Added 2 lines, removed 1 line', [...e9.querySelectorAll('.ccln')].map(x => x.textContent).join(',') === '10,10,11,11,12' && e9.querySelector('.ccstat').textContent === 'Added 2 lines, removed 1 line' && e9.querySelectorAll('.ccdiff').length === 1);
    { const cells = [...e9.querySelectorAll('.ccsplit > div')].map(x => x.className.replace(/\s+/g, ' ').trim() + '=' + x.textContent.replace(/^\d+/, ''));
      chk('Edit 좌우 분할 = 왼쪽 고치기 전, 오른쪽 고친 뒤, 빈칸 짝', cells.join('|') === 'ccctx ccL=  a|ccctx ccR=  a|ccdel ccL=- b|ccadd ccR=+ c|ccemp ccL=|ccadd ccR=+ d', cells.join('|')); }
    chk('Edit 도구 줄(결과 전)도 좌우 분할', !!e3.querySelector('.ccsplit') && [...e3.querySelectorAll('.ccsplit > .ccR.ccadd')].length === 2 && !!e3.querySelector('.ccsplit > .ccemp.ccL'));
    send({ type: 'chat', role: 'tool', name: 'Bash', id: 'sh1', cc: { name: 'Bash', desc: '색', in: 'git log --oneline "a b" | grep $X # 메모' }, text: '', brief: '' });
    send({ type: 'chat', role: 'result', id: 'sh1', err: false, n: 3, text: 'PASS a\nFAIL b\nwarning c\nplain' });
    { const sh = qa('.cci.tl').pop(); const sp = c => [...sh.querySelectorAll('.ccr.sh:not(.out) .' + c)].map(x => x.textContent).join(',');
      chk('Bash IN 색 = 명령, 옵션, 문자열, 연결 기호, 변수, 주석', sp('shc') === 'git,grep' && sp('shf') === '--oneline' && sp('shs') === '"a b"' && sp('sho') === '|' && sp('shv') === '$X' && sp('shm') === '# 메모', ['shc', 'shf', 'shs', 'sho', 'shv', 'shm'].map(sp).join(' / '));
      chk('Bash IN 글 원문 그대로(복사 포함)', sh.querySelector('.ccr.sh:not(.out) .ccv').textContent === 'git log --oneline "a b" | grep $X # 메모');
      const oc = c => [...sh.querySelectorAll('.ccr.out.sh .' + c)].map(x => x.textContent).join(',');
      chk('Bash OUT 색 = 통과, 오류, 경고 줄', oc('ocok') === 'PASS a' && oc('ocerr') === 'FAIL b' && oc('ocwarn') === 'warning c' && sh.querySelector('.ccr.out .ccv').textContent === 'PASS a\nFAIL b\nwarning c\nplain'); }
    { const css = [...d.querySelectorAll('style')].map(s => s.textContent).join('\n');
      chk('프롬프트 고정 줄 = Console 위 sticky, 높이 0', /\.ccpin\{position:sticky;top:0;height:0/.test(css) && !/\.run\.cc>\.ccu\{position:sticky/.test(css));
      // 2026-12-03 사용자 지시 '보이는 Console 의 마지막 프롬프트는 항상 고정': 위 끝보다 올라간 프롬프트 중 마지막 것
      const c = d.getElementById('chat'); const us = qa('.run.cc > .ccu'); const rect = top => () => ({ top, bottom: top + 20, height: 20, left: 0, right: 100, width: 100 });
      Object.defineProperty(c, 'clientHeight', { configurable: true, value: 300 }); c.getBoundingClientRect = rect(100);
      us.forEach(u => { u.getBoundingClientRect = rect(150); }); w.ccPinUpd(); const pin = d.getElementById('ccPin');
      chk('프롬프트가 모두 보이면 고정 줄 숨김, VMA 고정 줄 = 탭 줄 History 옆(12-04)', !!pin && pin.hidden === true && pin.parentElement.classList.contains('rtabs') && pin.previousElementSibling.dataset.t === 'history');
      us.forEach((u, i) => { u.getBoundingClientRect = rect(i === us.length - 1 ? 90 : -400 + i * 10); }); w.ccPinUpd();
      chk('마지막 프롬프트가 위로 올라가면 그 프롬프트를 고정', pin.hidden === false && pin.querySelector('.ccpb').textContent === us[us.length - 1].textContent, `${us.length} ${pin.hidden}`);
      if (us.length > 1) { us[us.length - 1].getBoundingClientRect = rect(250); w.ccPinUpd(); chk('아래 프롬프트가 보이면 바로 앞 프롬프트를 고정', pin.querySelector('.ccpb').textContent === us[us.length - 2].textContent); }
      // 2026-12-03 사용자 지시 '2줄 넘으면 말줄임표, 필요할 때만 펼침, 펼쳐도 높으면 스크롤, 더블클릭 = 프롬프트 입력 때 Console 위치로'
      const pb = pin.querySelector('.ccpb'); const setH = (sh, ch) => { Object.defineProperty(pb, 'scrollHeight', { configurable: true, value: sh }); Object.defineProperty(pb, 'clientHeight', { configurable: true, value: ch }); };
      setH(34, 34); pb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); chk('2줄 안 프롬프트 = 눌러도 펼치지 않음', !pb.classList.contains('open'));
      setH(120, 34); pb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); chk('고정 줄 누르면 펼침(2줄 넘는 프롬프트)', pb.classList.contains('open'));
      pb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); chk('펼친 고정 줄 다시 누르면 접힘', !pb.classList.contains('open'));
      chk('접힘 = 2줄 말줄임표, 펼침 = 최대 40% 높이 세로 스크롤', /\.ccpin>\.ccpb:not\(\.open\)\{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;[^}]*text-overflow:ellipsis\}/.test(css) && /\.ccpin>\.ccpb\.open\{display:block;max-height:40vh;overflow-y:auto/.test(css));
      { let top = 500; Object.defineProperty(c, 'scrollTop', { configurable: true, get: () => top, set: v => { top = v; } }); pb.getBoundingClientRect = () => ({ top: 100, bottom: 134, height: 34, left: 0, right: 100, width: 100 });
        const tg = pin._t; tg.getBoundingClientRect = rect(-300); pb.classList.add('open'); pb.dispatchEvent(new w.MouseEvent('dblclick', { bubbles: true }));
        chk('더블클릭 = 그 프롬프트 상자가 Console 위 끝 바로 아래로 이동(탭 줄 고정이라 높이 보정 없음), 접힘', top === 500 + (-300 - 100) - 0 - 6 && !pb.classList.contains('open'), top);
        delete c.scrollTop; }
      pb.classList.add('open');
      pin.remove(); us.forEach(u => { u.getBoundingClientRect = rect(150); }); w.ccPinUpd(); chk('대화 지운 뒤(고정 줄 빠짐) 다시 붙임, 숨김', c.firstChild && c.firstChild.id === 'ccPin' && c.firstChild.hidden === true);
      Object.defineProperty(c, 'clientHeight', { configurable: true, value: 0 });
      // 2026-12-03 사용자 지시 'VMU, VMA console 창에서 Ctrl+스크롤 시 확대/축소'
      const wh = (dy, ctrl) => { const e = new w.WheelEvent('wheel', { deltaY: dy, ctrlKey: ctrl, bubbles: true, cancelable: true }); c.dispatchEvent(e); return e; };
      chk('Console 배율 CSS = 안 내용만(--cz)', /#chat>\*,\.logbody>\*,\.dtc>\*\{zoom:var\(--cz,1\)\}/.test(css) && c.style.getPropertyValue('--cz') === '1');
      const e1 = wh(-100, true); wh(-100, true);
      chk('Ctrl+휠 위 2번 = 120%, 기본 스크롤 막음, 배율 안내 120%', c.style.getPropertyValue('--cz') === '1.2' && e1.defaultPrevented && d.querySelector('.cztip').textContent === '120%', c.style.getPropertyValue('--cz'));
      for (let i = 0; i < 20; i++) wh(100, true); chk('Ctrl+휠 아래 = 축소, 하한 60%', c.style.getPropertyValue('--cz') === '0.6');
      for (let i = 0; i < 30; i++) wh(-100, true); chk('상한 200%', c.style.getPropertyValue('--cz') === '2');
      const e2 = wh(-100, false); chk('Ctrl 없는 휠 = 배율 그대로, 스크롤 막지 않음', c.style.getPropertyValue('--cz') === '2' && !e2.defaultPrevented);
      for (let i = 0; i < 10; i++) wh(100, true); chk('다시 100%', c.style.getPropertyValue('--cz') === '1');
      const up = e => e.dispatchEvent(new w.WheelEvent('wheel', { deltaY: -100, ctrlKey: true, bubbles: true, cancelable: true }));
      const lg = d.getElementById('log'); up(lg); chk('로그 칸 Ctrl+휠 = 로그 칸만 110%', lg.style.getPropertyValue('--cz') === '1.1' && c.style.getPropertyValue('--cz') === '1');
      w.eval("openTabUI({key:'a.js',title:'a.js',path:'a.js',html:'<pre>x</pre>'})"); const fb = d.querySelector('.dtab .dtc'); up(fb);
      chk('파일 탭 Ctrl+휠 = 110%', fb.style.getPropertyValue('--cz') === '1.1'); w.eval("closeTab('a.js')");
      const hu = wbm._html({ claudeSession: '' }, P, { model: '', permissionMode: 'bypassPermissions' });
      chk('VMU 창에도 같은 Ctrl+휠 확대/축소', /kitZoom\(vscode,'#chat','chat'/.test(hu) && /#chat>\*,\.logbody>\*,\.dtc>\*\{zoom:var\(--cz,1\)\}/.test(hu)); }
    send({ type: 'chat', role: 'tool', name: 'Agent', id: 'ag', cc: { name: 'Agent', desc: '조사', in: '지시' }, text: '', brief: '' });
    send({ type: 'chat', role: 'tool', name: 'Read', id: 's1', parent: 'ag', cc: { name: 'Read', rel: 'x.js' }, text: '', brief: '' });
    send({ type: 'chat', role: 'assistant', parent: 'ag', text: '하위 에이전트 글' });
    send({ type: 'chat', role: 'result', id: 's1', parent: 'ag', err: false, text: 'y' });
    const ag = qa('.cci.tl.ag').pop();
    chk('하위 에이전트 = Agent 안 도구 줄(끝 = ok), 하위 글은 타임라인에 없음', ag.querySelector('.ccsr.ok b').textContent === 'Read' && !qa('.cci.tx').some(x => /하위 에이전트 글/.test(x.textContent)));
    for (let i = 2; i <= 7; i++) send({ type: 'chat', role: 'tool', name: 'Grep', id: 's' + i, parent: 'ag', cc: { name: 'Grep', desc: 'p' + i }, text: '', brief: '' });
    chk('하위 도구 5줄만 보이고 +N more tool uses', ag.querySelectorAll('.ccsr:not(.old)').length === 5 && ag.querySelector('.ccsn').textContent === '+2 more tool uses');
    send({ type: 'chat', role: 'cc', k: 'prog', id: 'ag', sec: 30 });
    chk('tool_progress = Running… 30s', /Running… 30s/.test(ag.textContent));
    send({ type: 'chat', role: 'result', id: 'ag', err: false, n: 1, text: '조사 결과', x: { uses: 7, tok: 15300, ms: 42000 } });
    chk('Agent 결과 = Done (7 tool uses · 15.3k tokens · 경과), 진행 줄 사라짐', /Done \(7 tool uses · 15\.3k tokens · /.test(ag.textContent) && !ag.querySelector('.ccprog'));
    send({ type: 'chat', role: 'cc', k: 'ttok', n: 1500 }); chk('생각 토큰 = 진행 줄 ↓ 1.5k tokens', /↓ 1\.5k tokens/.test(q('.ccsp').textContent));
    send({ type: 'chat', role: 'cc', k: 'status', status: 'compacting' }); chk('압축 중 = Compacting conversation…', /Compacting conversation…/.test(q('.ccsp').textContent));
    send({ type: 'chat', role: 'cc', k: 'compact', trigger: 'auto', pre: 374899, post: 16869, ms: 50116 });
    chk('압축 끝 = Conversation compacted(auto, 토큰 전후), 진행 줄 원래 동사', /Conversation compacted/.test(q('.cci.cmp').textContent) && /374,899 → 16,869 tokens/.test(q('.cci.cmp').textContent) && !/Compacting/.test(q('.ccsp').textContent));
    send({ type: 'chat', role: 'cc', k: 'task', ev: 'task_started', task: 'bt1', bg: true, desc: '서버 기동' });
    send({ type: 'chat', role: 'cc', k: 'task', ev: 'task_notification', task: 'bt1', status: 'completed', ms: 48571 });
    const bgt = q('.cci.bgt'); chk('백그라운드 작업 줄 = Background task(끝 = ok, completed · 경과)', bgt && bgt.classList.contains('ok') && /Background task/.test(bgt.textContent) && /completed · /.test(bgt.textContent));
    send({ type: 'chat', role: 'cc', k: 'hook', ev: 'hook_response', name: 'PostToolUse:Edit', code: 2, out: '', err: '차단 사유' });
    chk('hook 줄 = Hook 이름 · exit 2, 펼치면 stderr, 경고 점', /Hook PostToolUse:Edit · exit 2/.test(q('.cci.hk summary').textContent) && /차단 사유/.test(q('.cci.hk').textContent) && q('.cci.hk').classList.contains('warn'));
    send({ type: 'chat', role: 'cc', k: 'deny', items: [{ name: 'Bash', id: 'd1', in: 'rm -rf x' }] });
    chk('권한 거부 = 빨간 점 + Permission denied + IN', /Permission denied/.test(q('.cci.dn').textContent) && q('.cci.dn').classList.contains('bad') && /rm -rf x/.test(q('.cci.dn .ccv').textContent));
    send({ type: 'chat', role: 'cc', k: 'err', sub: 'error_max_turns', text: '최대 턴 도달' });
    chk('오류 띠 = 하위 유형: 내용', q('.cci.eb .cceb').textContent === 'error_max_turns: 최대 턴 도달');
    send({ type: 'chat', role: 'tool', name: 'Bash', id: 't5', cc: { name: 'Bash', desc: '멈출 명령', in: 'x' }, text: '', brief: '' });
    send({ type: 'run', state: 'done', ok: true, text: '✓ 완료 · 3턴 · 25s' });
    chk('끝 = 진행 줄 사라짐, 끝 줄, 결과 없이 끝난 도구 = 주황 점', !q('.ccsp') && qa('.cci.mt .ccm').some(x => x.textContent === '✓ 완료 · 3턴 · 25s') && qa('.cci.tl').pop().classList.contains('stop'));
    chk('Claude Code 방식에서 종전 최종 상자 없음', !q('.run.cc .bfinal'));
    d.querySelector('a.ccf').click(); chk('파일 링크 누름 = mdlink(전체 경로)', A.posted.some(x => x.type === 'mdlink' && x.href === 'C:\\x\\tools\\a.js'), JSON.stringify(A.posted.slice(-3)));
    // 첨부 파일 칩, 슬래시 명령, 사용자 중지 = Interrupted by user
    const C = mk(html); const cd = C.w.document;
    C.send({ type: 'chat', role: 'user', text: '@tools/a.js @Doc/b.md\n이 두 파일 보세요' });
    const cu = cd.querySelector('.run.cc > .ccu');
    chk('첨부 파일 = 칩(파일 이름, 전체 경로 링크), 본문 따로', [...cu.querySelectorAll('.ccchip')].map(x => x.textContent).join() === 'a.js,b.md' && cu.querySelector('.ccchip').getAttribute('data-href') === 'tools/a.js' && /이 두 파일 보세요$/.test(cu.textContent));
    C.send({ type: 'chat', role: 'tool', name: 'Bash', id: 'k1', cc: { name: 'Bash', in: 'sleep' }, text: '', brief: '' });
    C.send({ type: 'claude', state: 'end', code: 1, by: '중지 단추' });
    chk('사용자 중지 = Interrupted by user, 실행 중 도구 = 주황 점(stop)', /Interrupted by user/.test(cd.querySelector('.cci.intr').textContent) && cd.querySelector('.cci.tl').classList.contains('stop'));
    C.send({ type: 'chat', role: 'user', text: '/compact 앞부분만' });
    chk('슬래시 명령 = 명령 이름 강조', cd.querySelectorAll('.run.cc > .ccu')[1].classList.contains('slash') && cd.querySelectorAll('.ccslash')[0].textContent === '/compact');
    // 종전 방식(board)
    const bd = B.w.document; B.send({ type: 'chat', role: 'user', text: '질문' }); B.send({ type: 'chat', role: 'tool', name: 'Bash', id: 'z', cc: { name: 'Bash', in: 'x' }, text: 'Bash x', brief: 'x' }); B.send({ type: 'chat', role: 'thinking', text: 't' }); B.send({ type: 'chat', role: 'result', id: 'z', err: false, text: 'out' });
    chk('consoleStyle board = 종전 단계 카드, 타임라인 없음, 생각 줄 표시 안 함', !bd.querySelector('.run.cc') && !!bd.querySelector('.run .board .bsteps .step') && !bd.querySelector('.cct') && !bd.querySelector('.cci.th') && ![...bd.querySelectorAll('.run')].some(x => /Thought for/.test(x.textContent)));
  } catch (e) { chk('웹뷰 실행', false, e.stack); }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
}, 300);
