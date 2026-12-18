// 2026-12-07 토큰 보완(사용자 승인 1~6) 시험. 임시 저장소, 임시 홈만 씀(실제 ~/.claude, .vibe 안 건드림)
//   2 긴 대화 알림(orch-longsess.js, VMO bLong, workbench orch:handover) · 4 code-map.js · 5, 4-1 run-rule 문구 · 3 orch-agent 지침 시스템 지시
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const LS = require(path.join(dir, 'orch-longsess'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lsr-')); const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lsh-'));
const W = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v)); };
W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: {} });
const key = root.replace(/\\/g, '/').replace(/[^A-Za-z0-9]/g, '-').toLowerCase(); const sd = path.join(home, '.claude', 'projects', key);
const now = Date.now(); const iso = m => new Date(now - m * 60000).toISOString();
const asst = (ep, ctx, extra) => JSON.stringify(Object.assign({ type: 'assistant', entrypoint: ep, sessionId: 'S', timestamp: iso(1), message: { stop_reason: 'end_turn', usage: { input_tokens: 10, cache_read_input_tokens: ctx - 110, cache_creation_input_tokens: 100 }, content: [{ type: 'text', text: '중간 답' }] } }, extra || {})); // 2026-12-08 end_turn = 응답이 끝난 세션(진행 중 세션은 알림에서 뺌, t_longsess_hold.js)
const user = (t, o) => JSON.stringify(Object.assign({ type: 'user', timestamp: iso(2), message: { content: t } }, o || {}));
const sess = (id, lines) => W(path.join(sd, id + '.jsonl'), lines.map(l => l.replace('"sessionId":"S"', `"sessionId":"${id}"`)).join('\n') + '\n');

(async () => {
  try {
    // 큰 사람 세션(데스크톱), 작은 사람 세션, VM 실행(sdk-cli), 오래된 큰 세션, 하위 에이전트 줄만 큰 세션
    sess('big00001', [JSON.stringify({ type: 'custom-title', customTitle: '긴 작업' }), user('첫 요청', { origin: { kind: 'human' } }), asst('claude-desktop', 450000, { cwd: 'C:/Proj' }), JSON.stringify({ type: 'last-prompt', lastPrompt: '계속' })]);
    sess('small001', [user('a'), asst('claude-vscode', 120000)]);
    sess('vmrun001', [user('a'), asst('sdk-cli', 900000)]);
    sess('old00001', [user('a'), asst('claude-desktop', 500000)]); const old = path.join(sd, 'old00001.jsonl'); const t = (now - 300 * 60000) / 1000; fs.utimesSync(old, t, t);
    sess('side0001', [user('a'), asst('claude-vscode', 100000), asst('claude-vscode', 800000, { isSidechain: true })]);
    let r = await LS.scan({ root, home, now });
    chk('2 기본 기준 = 400000(2026-12-08 사용자 지시)', LS.limitOf(root) === 400000 && LS.DEF_LIMIT === 400000);
    chk('2 기준 넘은 사람 세션 1건만(작은 세션, VM sdk-cli, 120분 지난 기록, 하위 에이전트 줄 제외)', r.length === 1 && r[0].id === 'big00001', JSON.stringify(r.map(x => x.id)));
    chk('2 맥락 = input + cache_read + cache_creation', r[0] && r[0].ctx === 450000, r[0] && r[0].ctx);
    chk('2 제목, 마지막 요청, 데스크톱 구분', r[0] && r[0].title === '긴 작업' && r[0].prompt === '계속' && r[0].entrypoint === 'claude-desktop' && r[0].cwd === 'C:/Proj');
    { // VMA, VMU 세션 포함(2026-12-07 사용자 'vma도 포함')
      r = await LS.scan({ root, home, now, vm: [{ session: 'vmrun001', win: 'VMA', title: '작업', wb: 3 }, { session: 'old00001', win: 'VMU', title: 'SCP0001', wb: 4 }, { session: 'small001', win: 'VMA', wb: 5 }, { session: '', win: 'VMA' }] });
      const a = r.find(x => x.id === 'vmrun001'); const u = r.find(x => x.id === 'old00001');
      chk('2 열린 VMA 세션(sdk-cli) 포함: entrypoint vm, 창 종류, 창 이름, 창 번호', a && a.entrypoint === 'vm' && a.win === 'VMA' && a.title === '작업' && a.wb === 3 && a.ctx === 900000 && a.file.endsWith('vmrun001.jsonl'), JSON.stringify(a));
      chk('2 열린 VMU 세션은 기록이 120분 지나도 포함', u && u.entrypoint === 'vm' && u.win === 'VMU' && u.wb === 4 && u.ctx === 500000, JSON.stringify(u));
      chk('2 VM 세션도 기준 아래면 제외, 사람 세션은 그대로, 맥락 큰 순', r.map(x => x.id).join() === 'vmrun001,old00001,big00001', r.map(x => x.id).join());
    }
    { // 옮긴 세션 빼기(2026-12-07)
      const vd = path.join(root, '.vibe'); const bf = path.join(sd, 'big00001.jsonl'); const old2 = path.join(sd, 'gone0001.jsonl');
      W(path.join(vd, 'orch', 'handover', 'moved.json'), { [old2]: { size: 1, at: now }, [path.join(sd, 'small001.jsonl')]: { size: 1, at: now - 8 * 86400000 } });
      const mk = LS.markMoved({ vibeDir: vd, file: bf, now }); const mv = LS.readMoved(vd);
      chk('2 옮김 기록 = 기록 크기, 시각. 없는 파일, 7일 지난 줄 지움', mk.size === fs.statSync(bf).size && Object.keys(mv).length === 1 && mv[bf] && mv[bf].at === now, JSON.stringify(mv));
      r = await LS.scan({ root, home, now, vibeDir: vd }); chk('2 옮긴 뒤 기록 크기 그대로 = 알림에서 뺌', r.length === 0, JSON.stringify(r.map(x => x.id)));
      r = await LS.scan({ root, home, now }); chk('2 vibeDir 없이 부르면 종전대로 1건', r.length === 1);
      { // 개선안 20261214013314_SELF: 옮긴 뒤 부가 기록(last-prompt, cost-state)만 늘면 계속 뺌
        fs.appendFileSync(bf, JSON.stringify({ type: 'last-prompt', lastPrompt: '계속' }) + '\n' + JSON.stringify({ type: 'cost-state', v: 1 }) + '\n');
        r = await LS.scan({ root, home, now, vibeDir: vd }); chk('2 옮긴 뒤 부가 기록 줄만 늘면 알림에서 계속 뺌', r.length === 0, JSON.stringify(r.map(x => x.id)));
        const rv = await LS.scan({ root, home, now, vibeDir: vd }); chk('2 같은 크기 다시 scan 도 0건(memo 재사용)', rv.length === 0); }
      fs.appendFileSync(bf, asst('claude-desktop', 460000).replace('"sessionId":"S"', '"sessionId":"big00001"') + '\n');
      r = await LS.scan({ root, home, now, vibeDir: vd }); chk('2 옮긴 뒤 이전 대화를 다시 쓰면 다시 알림', r.length === 1 && r[0].id === 'big00001' && r[0].ctx === 460000, JSON.stringify(r.map(x => x.id + ':' + x.ctx)));
      fs.rmSync(path.join(vd, 'orch', 'handover', 'moved.json')); W(bf, [JSON.stringify({ type: 'custom-title', customTitle: '긴 작업' }), user('첫 요청', { origin: { kind: 'human' } }), asst('claude-desktop', 450000, { cwd: 'C:/Proj' }), JSON.stringify({ type: 'last-prompt', lastPrompt: '계속' })].map(l => l.replace('"sessionId":"S"', '"sessionId":"big00001"')).join('\n') + '\n');
    }
    r = await LS.scan({ root, home, now, limit: 100000 }); chk('2 기준 100000 = VS Code 세션도 맥락 큰 순', r.map(x => x.id).join() === 'big00001,small001,side0001', r.map(x => x.id).join());
    W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: { longSessTokens: 0 } }); r = await LS.scan({ root, home, now }); chk('2 orch.longSessTokens 0 = 끔', r.length === 0);
    W(path.join(root, 'tools', 'Harness', 'harness.json'), { orch: { longSessTokens: 200000 } }); chk('2 orch.longSessTokens 값 읽음', LS.limitOf(root) === 200000);
    // 넘겨주기 문서
    const src = path.join(sd, 'hand0001.jsonl');
    W(src, [
      JSON.stringify({ type: 'custom-title', customTitle: '넘길 세션' }),
      user('첫 요청 원문', { origin: { kind: 'human' }, cwd: 'C:\\Proj\\Root' }),
      JSON.stringify({ type: 'assistant', cwd: '/c/Proj/Root/sub', message: { model: 'claude-fable-5-2', content: [{ type: 'text', text: '첫 답' }] } }),
      user('<task-notification>작업 끝</task-notification>', { origin: { kind: 'task-notification' } }),
      user('<command-name>/model</command-name>'), user('<side-sessions-event>x</side-sessions-event>'),
      user([{ type: 'tool_result', content: 'r' }]), user('메타', { isMeta: true }),
      JSON.stringify({ type: 'assistant', sessionId: 'hand0001-x', message: { content: [{ type: 'tool_use', name: 'mcp__ccd_turn__update_plan', input: { items: [{ content: 'A', status: 'in_progress' }, { content: 'B', status: 'pending' }, { content: 'C', status: 'pending' }] } }, { type: 'tool_use', name: 'Edit', input: { file_path: 'C:/p/a.js' } }] } }),
      user('압축 요약 본문', { isCompactSummary: true }),
      user([{ type: 'text', text: '<system-reminder>숨김</system-reminder>두 번째 요청' }], { origin: { kind: 'human' } }),
      JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'mcp__ccd_turn__update_plan', input: { advance: true } }, { type: 'tool_use', name: 'Write', input: { file_path: 'C:/p/a.js' } }, { type: 'tool_use', name: 'Write', input: { file_path: 'C:/p/b.md' } }] } }),
      JSON.stringify({ type: 'assistant', isSidechain: true, message: { content: [{ type: 'text', text: '하위 답' }] } }),
      JSON.stringify({ type: 'assistant', cwd: 'C:\\Proj\\Root\\sub2', message: { model: 'claude-opus-5-5', content: [{ type: 'text', text: '마지막 답 원문' }] } }),
      JSON.stringify({ type: 'assistant', message: { model: '<synthetic>', content: [] } })
    ].join('\n'));
    const out = path.join(root, '.vibe', 'orch', 'handover'); const h = await LS.handover({ file: src, outDir: out, ctx: 412345, now });
    const md = fs.readFileSync(h.file, 'utf8');
    chk('2 넘겨주기 문서 위치, 이름 = 세션 앞 8자', path.dirname(h.file) === out && /hand0001_\d{8}_\d{6}\.md$/.test(h.file), h.file);
    chk('2 첫 줄 = 이어받기 지시 + 문서 경로', md.split('\n')[0].startsWith('이전 대화 이어받기.') && md.split('\n')[0].includes(h.file.replace(/\\/g, '/')));
    chk('2 사람 요청만 2건(작업 알림, 명령, 앱 이벤트, tool_result, 메타 제외)', h.requests === 2 && md.includes('첫 요청 원문') && md.includes('두 번째 요청') && !md.includes('작업 끝') && !md.includes('<command-name>/model') && !/^### .*\n\n\/model/m.test(md) && !md.includes('<side-sessions-event>'));
    chk('2 hook 알림(system-reminder) 지움', !md.includes('숨김'));
    chk('2 압축 뒤 요청이 앞, 그 전 요청은 뒤 절', md.indexOf('## 사용자 요청 1건(마지막 압축 뒤') >= 0 && md.indexOf('두 번째 요청') < md.indexOf('## 그 전 사용자 요청 1건') && md.indexOf('## 그 전 사용자 요청 1건') < md.indexOf('첫 요청 원문'));
    chk('2 압축 요약 원문 포함', md.includes('## 마지막 압축 요약(원문)') && md.includes('압축 요약 본문'));
    chk('2 작업 목록 advance 반영', md.includes('1. [completed] A') && md.includes('2. [in_progress] B') && md.includes('3. [pending] C'));
    chk('2 고친 파일 2개와 횟수', h.edits === 2 && md.includes('- C:/p/a.js (2)') && md.includes('- C:/p/b.md (1)'));
    chk('2 마지막 답변 = 본 세션 마지막 글(하위 에이전트 제외)', md.includes('마지막 답 원문') && !md.includes('하위 답'));
    chk('2 반환 prompt = 문서 첫 줄', h.prompt === md.split('\n')[0]);
    chk('2 모델 = 마지막 실제 모델(<synthetic> 제외), 첫 줄에 이전 모델로 바꾸라는 안내', h.model === 'claude-opus-5-5' && h.prompt.includes('이전 대화 모델 claude-opus-5-5.') && h.prompt.includes('set_session_model(session_id "self", model "claude-opus-5-5")') && h.prompt.includes('/model claude-opus-5-5') && md.includes('- 모델: claude-opus-5-5'), h.prompt);
    chk('2 프로젝트 폴더 = 세션 첫 cwd(뒤에 바뀐 하위 폴더 아님)', h.folder === 'C:\\Proj\\Root' && md.includes('- 프로젝트 폴더: C:\\Proj\\Root'), h.folder);
    chk('2 winPath: /c/x → C:\\x, Windows 경로는 그대로', LS.winPath('/c/Projects/NSCM/tools') === 'C:\\Projects\\NSCM\\tools' && LS.winPath('/d') === 'D:\\' && LS.winPath('C:\\a') === 'C:\\a' && LS.winPath('') === '');
    { const h2 = await LS.handover({ file: src, outDir: out, ctx: 1, now: now + 1000, keepModel: false }); chk('2 keepModel false(VMA, VMU) = 모델 안내 없음, 문서에는 모델 기록', !h2.prompt.includes('set_session_model') && fs.readFileSync(h2.file, 'utf8').includes('- 모델: claude-opus-5-5')); }
    { // 2026-12-08 사용자 '옮기기 클릭 시 samwon_partnerERP 가 나왔습니다': 데스크톱 = 첫 줄에 작업 폴더 옮기기 지시, VS Code, VMA 는 없음
      const h3 = await LS.handover({ file: src, outDir: out, ctx: 1, now: now + 2000, desktop: true }); const h4 = await LS.handover({ file: src, outDir: out, ctx: 1, now: now + 3000 });
      chk('2 데스크톱 = 첫 줄에 change_directory(path 첫 cwd) 지시', !!h3.folder && h3.prompt.includes(`mcp__ccd_directory__change_directory(path "${h3.folder}")`) && !h3.prompt.includes('\n'), h3.prompt);
      chk('2 데스크톱 아님 = 폴더 옮기기 지시 없음', !h4.prompt.includes('change_directory'));
      // 2026-12-08 사용자: 새 대화 제목 = 이전 제목 뒤 번호(2, 3)
      chk('2 데스크톱 = 첫 줄에 set_session_title(이전 제목 + 번호) 지시', !!h3.title && h3.prompt.includes(`set_session_title(session_id "self", title ${JSON.stringify(h3.nextTitle)})`) && h3.nextTitle === LS.nextTitle(h3.title), h3.prompt);
      chk('2 데스크톱 아님 = 제목 지시 없음', !h4.prompt.includes('set_session_title'));
      chk('2 nextTitle: 번호 없음 → 2, 2 → 3, 9 → 10, 빈 제목 → 빈 값', LS.nextTitle('긴 작업') === '긴 작업 2' && LS.nextTitle('긴 작업 2') === '긴 작업 3' && LS.nextTitle('VM 9') === 'VM 10' && LS.nextTitle('') === '' && LS.nextTitle('SCP0104') === 'SCP0104 2' && LS.nextTitle('VM 기능개선3') === 'VM 기능개선4' && LS.nextTitle('VM 기능개선') === 'VM 기능개선 2' && LS.nextTitle('3') === '3 2', ['긴 작업', '긴 작업 2', 'VM 9', 'SCP0104', 'VM 기능개선3', 'VM 기능개선', '3'].map(LS.nextTitle).join(' | '));
      chk('2 workbench: 데스크톱 넘겨주기 = desktop true', fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8').includes("desktop: ep === 'claude-desktop' });")); }
    const dl = LS.openLink({ entrypoint: 'claude-desktop', cwd: 'C:\\P x', prompt: '이어받기 a/b' });
    chk('2 데스크톱 링크 = claude://code/new?folder=&q=', dl === 'claude://code/new?folder=' + encodeURIComponent('C:\\P x') + '&q=' + encodeURIComponent('이어받기 a/b') && new URL(dl).searchParams.get('q') === '이어받기 a/b' && new URL(dl).searchParams.get('folder') === 'C:\\P x', dl);
    const vl = LS.openLink({ entrypoint: 'claude-vscode', prompt: '이어받기', scheme: 'vscode-insiders' });
    chk('2 VS Code 링크 = <scheme>://anthropic.claude-code/open?prompt=', vl === 'vscode-insiders://anthropic.claude-code/open?prompt=' + encodeURIComponent('이어받기'), vl);
    chk('2 작업 폴더 없으면 folder 뺌', LS.openLink({ entrypoint: 'claude-desktop', prompt: 'x' }) === 'claude://code/new?q=x');
    chk('2 맥락, 원문 기록 경로', md.includes('412,345 토큰') && md.includes(src.replace(/\\/g, '/')));
    // VMO 화면
    const html = require(path.join(dir, 'orchestra')).html({ root: 'C:\\x', vibeDir: 'C:\\x\\.vibe', extDir: dir, language: 'ko' }, { tab: '' });
    const js = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).map(s => s.replace(/^<script>|<\/script>$/g, '')).join('\n');
    let syn = true; try { new Function(js); } catch (e) { syn = false; console.log(e.message); }
    chk('2 VMO 웹뷰 스크립트 구문', syn);
    chk('2 VMO 상단 bLong 칸, longSess 메시지 처리', html.includes('<div class="needtop" id="bLong" hidden></div>') && /m\.type==='longSess'\)\{ longSes=m\.items\|\|\[\]; paintLong\(\)/.test(js));
    const m0 = js.indexOf('function paintLong(){'); const src2 = js.slice(m0, js.indexOf('\n', js.indexOf('b.querySelectorAll(\'[data-ho]\')', m0)));
    const posted = []; const btn = { dataset: { ho: '0' } }; const el = { hidden: true, innerHTML: '', querySelectorAll: () => [btn] };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const run = new Function('$', 'esc', 'KO', 'vscode', 'setTimeout', `let longSes=[]; let jvAskN=0; function jvAsk(){ jvAskN++; } function longShownReport(){} ${js.slice(js.indexOf('const LONG_ACT=') >= 0 ? js.indexOf('const LONG_ACT=') : js.indexOf('function longBtns('), m0)} ${src2}; return function(v){ longSes=v; paintLong(); };`)(() => el, esc, true, { postMessage: x => posted.push(x) }, () => 0);
    run([{ id: 'big00001-aa', file: 'F.jsonl', cwd: 'C:/Proj', ctx: 350000, limit: 300000, entrypoint: 'claude-desktop', title: '긴 작업', prompt: '계속' }]);
    chk('2 알림 줄 = 데스크톱, 제목, 맥락 350K / 300K, 넘겨주기 단추', !el.hidden && el.innerHTML.includes('데스크톱 긴 작업 맥락 350K / 300K') && el.innerHTML.includes('새 대화로 옮기기') && el.innerHTML.includes('데스크톱 에 새 대화를 열어 이어받기 글을 채움'), el.innerHTML.slice(0, 200));
    btn.onclick(); chk('2 단추 = orch:handover(file, ctx, entrypoint, cwd) 보냄', posted.length === 1 && posted[0].type === 'orch:handover' && posted[0].file === 'F.jsonl' && posted[0].ctx === 350000 && posted[0].entrypoint === 'claude-desktop' && posted[0].cwd === 'C:/Proj');
    posted.length = 0; run([{ id: 'vmrun001', file: 'V.jsonl', ctx: 900000, limit: 300000, entrypoint: 'vm', win: 'VMA', wb: 3, title: '작업' }]);
    chk('2 VMA 알림 줄 = VMA, 창 이름, 맥락 900K / 300K', el.innerHTML.includes('VMA 작업 맥락 900K / 300K') && el.innerHTML.includes('VMA 에 새 대화를 열어 이어받기 글을 채움'), el.innerHTML.slice(0, 200));
    btn.onclick(); chk('2 VMA 단추 = orch:handover(entrypoint vm, 창 번호)', posted.length === 1 && posted[0].entrypoint === 'vm' && posted[0].wb === 3 && posted[0].file === 'V.jsonl');
    run([]); chk('2 대상 없으면 숨김', el.hidden && el.innerHTML === '');
    const wbs = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
    chk('2 workbench: 1분 주기, 창 보일 때만, 비동기 scan', /setInterval\(postLong, 60000\)/.test(wbs) && /if \(lsBusy \|\| !panel\.visible\) return;/.test(wbs));
    chk('2 workbench: orch:handover 는 ~/.claude/projects 아래 .jsonl 만, .vibe/orch/handover 에 씀', /case 'orch:handover'/.test(wbs) && /startsWith\(base\.toLowerCase\(\) \+ path\.sep\) \|\| !src\.endsWith\('\.jsonl'\)/.test(wbs) && /path\.join\(wb\.api\.paths\(\)\.vibeDir, 'orch', 'handover'\)/.test(wbs));
    chk('2 workbench: 새 대화 링크 열기(openExternal, 창 scheme), 실패면 문서 첫 줄 안내', wbs.includes('LS.openLink({ entrypoint: ep, cwd, prompt: r.prompt, scheme: vscode.env.uriScheme })') && wbs.includes('opened = await vscode.env.openExternal(link);') && wbs.includes('opened = await vscode.env.openExternal(vscode.Uri.parse(link));') && wbs.includes('새 대화를 열지 못했습니다'));
    chk('2 workbench: 새 대화가 열리면 옮김 기록 + 알림 바로 갱신, 1분 주기도 vibeDir 넘김', wbs.includes("if (opened) { try { LS.markMoved({ vibeDir: wb.api.paths().vibeDir, file: src }); wb.post({ type: 'longSess', items: await LS.scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() }) });") && wbs.includes("require('./orch-longsess').scan({ root: wb.api.paths().root, vibeDir: wb.api.paths().vibeDir, vm: longVm() })"));
    chk('2 workbench: 데스크톱 프로젝트 = 넘겨주기 첫 cwd 우선, 없으면 마지막 cwd(winPath), 있는 폴더만', wbs.includes("const cwd = [r.folder, LS.winPath(m.cwd)].find(d => { try { return d && fs.statSync(String(d)).isDirectory(); } catch { return false; } }) || '';"));
    { // 개선안 20261209044358_INC: cwd 선언이 앞 줄 주석 뒤에 붙어 ReferenceError 가 나던 결함. 선언이 줄 첫 문장인지 봄
      const i0 = wbs.indexOf("case 'orch:handover':"); const blk = i0 < 0 ? '' : wbs.slice(i0, wbs.indexOf("note('workbench', 'orch:handover', e)", i0)); const ls = blk.split(/\r?\n/);
      chk('2 workbench: orch:handover 의 const cwd 선언이 주석 밖, 줄 첫 문장', ls.filter(l => /^\s*const cwd = /.test(l)).length === 1 && !ls.some(l => /\/\/.*const cwd\b/.test(l)), ls.filter(l => /const cwd\b/.test(l)).map(l => l.trim().slice(0, 60)).join(' | ')); }
    chk('2 workbench: VMA 넘겨주기 = keepModel false',wbs.includes("ctx: Number(m.ctx) || null, keepModel: false });"));
    chk('2 workbench: longVm = 열린 VMA, VMU 창의 세션(VMO 창, 창 없는 실행 제외)', wbs.includes("function longVm() { return [...panels].filter(w => w && !w.orch && !w.headless && w.claudeSession).map(w => ({ session: w.claudeSession, win: w.free ? 'VMA' : 'VMU'"));
    chk('2 workbench: VMA 넘겨주기 = 응답 중이면 안 함, 새 세션으로 바꾸고 입력칸 채움, 저장한 세션도 비움', wbs.includes("if (m.entrypoint === 'vm') {") && wbs.includes('if (w.claudeProc) { vscode.window.showWarningMessage(`${nm} 가 응답 중입니다.') && wbs.includes("w.claudeSession = null; w._cpHist = []; w.post({ type: 'session', id: '' }); vmaSaveMeta(w, {});") && wbs.includes("w.post({ type: 'prefill', text: rv.prompt });") && wbs.includes('if (w.claudeProc || w.claudeSession !== sid)'));
    { // 개선안 20261214071618_SELF(R521): '새 세션' = 원래 대화 모델 이어받음. 처리기 원문을 잘라 가짜 창, 가짜 vscode 로 실행
      const a = wbs.indexOf("case 'orch:longSnooze': case 'orch:longClear': case 'orch:longNew':"); const body = wbs.slice(wbs.indexOf('{', a), wbs.indexOf("case 'orch:needAct':", a)); // 블록 안 break 로 끝남
      const H = path.join(root, 'lnhome'); const pj = path.join(H, '.claude', 'projects', 'p'); fs.mkdirSync(pj, { recursive: true }); const sf = path.join(pj, 'sess-a.jsonl'); fs.copyFileSync(src, sf); const T = path.join(root, 'lntmp'); fs.mkdirSync(T, { recursive: true });
      const go = async (entry, win) => {
        const links = [], sent = [], errs = []; let ns = { id: '', permissionMode: 'bypassPermissions', model: 'old-free', permVer: 2 };
        const nw = { getState: () => Object.assign({}, ns), setState: s => { ns = s; }, post: x => sent.push(x) };
        const w = { claudeSession: 'sess-a', inst: 3, free: win !== 'VMU', getState: () => ({ id: 'SCP0104', permissionMode: 'plan', model: win === 'DEF' ? '' : 'claude-opus-5-5' }), post() { } };
        const req = n => (n === 'os' ? { homedir: () => H, tmpdir: () => T } : n === './orch-longsess' ? Object.assign({}, LS, { scan: async () => [] }) : n === './orch-errlog' ? { note: (x, y, e) => errs.push(y + ' ' + (e && e.message)) } : require(n));
        const vs = { env: { uriScheme: 'vscode', openExternal: async l => { links.push(l); return true; }, clipboard: { writeText: async () => { } } }, Uri: { parse: x => x }, window: { showInformationMessage() { }, showWarningMessage: x => errs.push(x) } };
        const AF = Object.getPrototypeOf(async function () { }).constructor; const P = { root, vibeDir: path.join(root, '.vibe') };
        await new AF('m', 'wb', 'require', 'fs', 'path', 'vscode', 'panels', 'open', 'evt', 'longVm', 'vmaSaveMeta', 'setTimeout', `switch (1) { case 1: ${body} }`)({ type: 'orch:longNew', file: sf, entrypoint: entry, wb: 3, cwd: '' }, { api: { paths: () => P }, post() { } }, req, fs, path, vs, new Set([w]), () => nw, () => { }, () => [], () => { }, f => f());
        return { ns, sent, links, errs };
      };
      const r1 = await go('vm', 'VMU'); const r2 = await go('vm', 'DEF');
      chk('2 새 세션(VMA, VMU) = 새 창 모델, 권한 모드가 원래 창과 같음, 화면 ID 는 넘기지 않음', r1.ns.model === 'claude-opus-5-5' && r1.ns.permissionMode === 'plan' && r1.ns.id === '' && !r1.errs.length, JSON.stringify(r1));
      chk('2 새 세션 웹뷰 = setMode 먼저, setModel 다음', r1.sent.map(x => x.type + ':' + (x.mode || x.id)).join() === 'setMode:plan,setModel:claude-opus-5-5', JSON.stringify(r1.sent));
      chk('2 원래 창이 기본 모델이면 새 창도 기본 모델(def)', r2.ns.model === '' && r2.sent[1].id === '' && r2.sent[1].def === true && wbs.includes("if(m.id||m.def){addModelOpt"), JSON.stringify(r2));
      const r3 = await go('claude-desktop'); const r4 = await go('claude-vscode'); const q3 = r3.links[0] ? new URL(r3.links[0]).searchParams.get('q') : ''; const q4 = r4.links[0] ? new URL(r4.links[0]).searchParams.get('prompt') : '';
      chk('2 새 세션(데스크톱, VS Code) = 모델 한 줄만 넘김, 대화 내용 없음', q3.startsWith('이전 대화 모델 claude-opus-5-5.') && q3 === q4 && !q3.includes('\n') && !q3.includes('이어받기') && !q3.includes('첫 요청') && !r3.errs.length && !r4.errs.length, JSON.stringify([q3, q4, r3.errs, r4.errs]));
      chk('2 새 세션 = 임시 넘겨주기 문서를 남기지 않음', fs.readdirSync(T).length === 0, fs.readdirSync(T).join()); }
    // 4 code-map
    const CM = require(path.join(dir, 'code-map'));
    const cf = path.join(root, 'm.js'); W(cf, ['function a() {', '  return 1;', '}', 'const b = (x) => {', '  if (x) {', '  }', '};', 'class C {', '  run(y) {', '  }', '}', ''].join('\n'));
    const mp = CM.map(cf); const g = n => mp.defs.find(d => d.name === n);
    chk('4 code-map 함수, 화살표, 클래스, 메서드 줄 범위', g('a') && g('a').line === 1 && g('a').end === 3 && g('b') && g('b').line === 4 && g('b').end === 7 && g('C') && g('C').line === 8 && g('run') && g('run').line === 9 && !mp.defs.some(d => d.name === 'if'), JSON.stringify(mp.defs));
    const pf = path.join(root, 'm.py'); W(pf, 'def f(x):\n    return x\n\nclass K:\n    def g(self):\n        pass\n'); const pm = CM.map(pf);
    chk('4 code-map 파이썬 def, class', pm.defs.map(d => d.kind + ':' + d.name + ':' + d.line + '-' + d.end).join() === 'def:f:1-3,class:K:4-6,def:g:5-6' && pm.lines === 6, pm.defs.map(d => d.kind + ':' + d.name + ':' + d.line + '-' + d.end).join());
    const cp = require('child_process').spawnSync(process.execPath, [path.join(dir, 'code-map.js'), cf, 'run'], { encoding: 'utf8' });
    chk('4 code-map CLI 이름 거르기(뒤에 같은 깊이 정의가 없으면 파일 끝까지)', cp.status === 0 && /^9-11 method run$/m.test(cp.stdout) && /^# m\.js 11줄/m.test(cp.stdout) && !/function a/.test(cp.stdout), cp.stdout);
    // 5, 4-1 실행 룰 문구
    const NOTE = require(path.join(dir, 'run-rule')).NOTE;
    chk('5 실행 룰 4) 묶어 호출', NOTE.includes('서로 결과를 기다리지 않는 Read, Grep, Glob, 조회 Bash 는 한 응답에 여러 도구 호출로 묶음'));
    chk('4 실행 룰 4-1) code-map 줄 범위, 범위 밖은 더 읽음', NOTE.includes('node tools/VibeManager/code-map.js <파일> [이름]') && NOTE.includes('범위 밖이 필요하면 더 읽음'));
    chk('4 실행 룰 4-1) 300줄 넘는 소스 통째 Read 금지, 쓰는 법 볼 때도 머리 주석과 범위만(사건 20261209_053507_R12_ALL_3)', NOTE.includes('300줄 넘는 소스는 통째로 Read 하지 않음') && /쓰는 법을 볼 때/.test(NOTE) && NOTE.includes('머리 주석(앞 30줄)과 그 범위만 Read(offset, limit)'));
    const RR = require(path.join(dir, 'run-rule'));
    chk('R602 6) 힌트 구 범위 = 점검 쿼리', NOTE.includes('점검 쿼리는 힌트에 기대지 않음'));
    chk('R602 속도 문구 = 구간별 소요 표, 로컬 먼저(H24), 2회 미감소 멈춤, 인덱스 삭제 금지', RR.PERF_NOTE.includes('구간별 소요 표(화면→서버, 프로시저 문장, 결과 읽기, 그리기)') && RR.PERF_NOTE.includes('H24') && RR.PERF_NOTE.includes('2회') && RR.PERF_NOTE.includes('클라우드 인덱스 삭제 금지') && RR.PERF_NOTE.includes('NO_INDEX'));
    chk('R602 속도 낱말 있으면 붙음', ['SCP0031 조회 속도 개선', '화면이 느림', 'PERF 패키지', '조회 시간 줄여줘'].every(t => RR.noteFor(t) === NOTE + ' ' + RR.PERF_NOTE && RR.perfNote(t) === RR.PERF_NOTE));
    { const p = RR.PERF_NOTE, s = p.indexOf('S5)'), a = p.indexOf('통계', s), b = p.indexOf('SQL 구조', s), c = p.indexOf('인덱스 생성', s), d = p.indexOf('힌트(마지막', s);
      chk('R622 S5 보완 순서 = 통계, 샘플 설정, SQL 구조 먼저, 인덱스 생성과 힌트 마지막', s > 0 && p.includes('옵티마이저 샘플 설정') && a > s && b > a && c > b && d > c); }
    chk('R602 속도 낱말 없으면 안 붙음', ['CheckList 실행', '', null, undefined].every(t => RR.noteFor(t) === NOTE && RR.perfNote(t) === '') && !NOTE.includes(RR.PERF_NOTE));
    { // 개선안 20261218063331_SELF: AI 호출 앞 4곳이 요청 글로 noteFor 를 부름(NOTE 직접 사용 0곳)
      const src = ['workbench.js', 'orch-agent.js', 'extension.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
      const n = (src.match(/require\('\.\/run-rule'\)\.noteFor\(/g) || []).length;
      chk('20261218063331_SELF 호출 4곳 noteFor, NOTE 직접 0곳', n === 4 && !/require\('\.\/run-rule'\)\.NOTE\b/.test(src), `noteFor ${n}`); }
    const keep = fs.readFileSync(path.join(dir, 'rules', '10_RULES_KEEP.md'), 'utf8'); chk('5, 4 10_RULES_KEEP A-13 에 4, 4-1 반영', keep.includes('code-map.js') && keep.includes('여러 도구 호출로 묶는다'));
    // 3 VMO 지침 시스템 지시
    const ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
    chk('3 orch-agent: 지침 언급 + 새 세션일 때만 --append-system-prompt-file', /const agentIn = !opts\.resume && .*vm-orchestra\\\.md.*fs\.existsSync\(agentMd\)/.test(ag) && /if \(agentIn\) args\.push\('--append-system-prompt-file', agentMd\)/.test(ag));
    chk('3 orch-agent: 다시 Read 하지 않는다는 안내 문구', ag.includes('전문은 시스템 지시 끝에 이미 들어 있음. 다시 Read 하지 않음'));
  } catch (e) { chk('예외 없음', false, e && e.stack); }
  fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(home, { recursive: true, force: true });
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})();
