// 2026-12-04 사용자 지시 시험
//   ① 추천 프롬프트 = '추천해 주세요' 대신 다음에 보낼 지시문(next-prompt.js, 기본 추천 글) · ② 사람 승인 = 투명 팝업으로 바로 선택(decide-popup.js)
//   ③ 자동 승인 확대 = 추가, 보완 전부 자동(실행 hook 포함), 삭제는 VM과 프로젝트 안, 휴지통, 임시 폴더, VM 설치 폴더
//   사용: node test/t_decide_popup_np.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const Module = require('module');
const vs = new Proxy({}, { get: (_, k) => {
  if (k === 'window') return { state: { focused: true }, onDidChangeWindowState: () => ({ dispose() { } }) };
  if (k === 'workspace') return { getConfiguration: () => ({ get: () => undefined }), workspaceFolders: [] };
  if (k === 'Uri') return { file: f => ({ fsPath: f }), parse: s => s };
  return function () { };
} });
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? vs : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
(async () => {
  // ① 다음 프롬프트 정리
  const np = require(path.join(dir, 'next-prompt'));
  chk('① 정리 = 첫 줄, 머리말, 따옴표 뗌', np.clean('추천: "SSP0046 클라우드 패키지 적용 여부 확인해 주세요."\n설명') === 'SSP0046 클라우드 패키지 적용 여부 확인해 주세요.');
  chk('① 되묻는 글(추천해 주세요, 알려 주세요) = 버림', np.clean('이어서 할 작업을 추천해 주세요') === null && np.clean('무엇을 할지 알려 주세요') === null);
  chk('① 되묻는 글(제안해 주세요, 추천 부탁, 추천 바랍니다, 골라 주세요) = 버림(R450)', np.clean('다음 작업을 제안해 주세요') === null && np.clean('이어서 할 일 추천 부탁드립니다') === null && np.clean('다음 단계 추천 바랍니다') === null && np.clean('둘 중 하나를 골라 주세요') === null && np.clean('SSP0046 PKG 조회 속도를 사내에 적용해 주세요') === 'SSP0046 PKG 조회 속도를 사내에 적용해 주세요');
  chk('① 160자 넘으면 자름', np.clean('가'.repeat(300)).length === 160);
  let got = null; const fakeCp = { spawn: () => { const ev = {}; const ch = { pid: 1, stdout: { on: (e, f) => { ev.out = f; } }, on: (e, f) => { ev[e] = f; }, stdin: { end: s => { got = s; setTimeout(() => { ev.out('다음 프롬프트: SSP0046 클라우드 패키지 적용 여부를 확인해 주세요\n'); ev.close(0); }, 5); } } }; return ch; } };
  const r = await np.make({ root: os.tmpdir() }, 'SSP0046 속도 개선', '- 9.1초 → 6.1초', { id: 'SSP0046', force: true, cp: fakeCp });
  chk('① Claude 한 번 호출 = 지시문 + 요청 + 결론 + 화면ID, 받은 글 정리', r === 'SSP0046 클라우드 패키지 적용 여부를 확인해 주세요' && /이어서 보낼 다음 프롬프트 1개/.test(got) && /\[요청\]\nSSP0046 속도 개선/.test(got) && /\[화면ID\] SSP0046/.test(got), r);
  // 2026-12-10 R464: 사용자가 진행하지 않겠다고 한 주제(제외 원장) = 지시문에 줄 추가, 그 낱말이 든 받은 글은 버림. 원장이 비면 종전과 같음
  chk('① 제외 주제 낱말 든 글 = 버림(대소문자 무시), 없으면 종전', np.clean('PowerBuilder 화면 변환을 이어서 해 주세요', ['파워빌더', 'powerbuilder']) === null && np.clean('파워빌더 화면 분석해 주세요', ['파워빌더']) === null && np.clean('SSP0046 PKG 조회 속도를 사내에 적용해 주세요', ['파워빌더']) === 'SSP0046 PKG 조회 속도를 사내에 적용해 주세요' && np.clean('파워빌더 화면 분석해 주세요') === '파워빌더 화면 분석해 주세요');
  const exRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'np_ex_')); fs.mkdirSync(path.join(exRoot, '.vibe', 'orch'), { recursive: true });
  chk('① 제외 원장 없음 = 빈 목록', np.excluded({ root: exRoot }).length === 0);
  fs.writeFileSync(path.join(exRoot, '.vibe', 'orch', 'user_excluded.json'), JSON.stringify({ topics: [{ words: ['파워빌더', 'PowerBuilder'], why: '2026-12-04 13:47 사용자 지시' }, { words: ['꺼진주제'], off: true }] }));
  chk('① 제외 원장 읽기(off 항목 뺌)', JSON.stringify(np.excluded({ root: exRoot })) === JSON.stringify(['파워빌더', 'PowerBuilder']), np.excluded({ root: exRoot }));
  let got2 = null; const fakeCp2 = { spawn: () => { const ev = {}; return { pid: 1, stdout: { on: (e, f) => { ev.out = f; } }, on: (e, f) => { ev[e] = f; }, stdin: { end: s => { got2 = s; setTimeout(() => { ev.out('파워빌더 화면 변환을 이어서 해 주세요\n'); ev.close(0); }, 5); } } }; } };
  const r2 = await np.make({ root: exRoot }, '프로젝트 도입 BATCH JOB 확인', '- 대기 52건', { force: true, cp: fakeCp2 });
  chk('① 제외 원장 있음 = 지시문에 추천하지 않을 주제 줄, 그 낱말 든 답은 버림', r2 === null && /추천하지 않을 주제\(사용자가 진행하지 않겠다고 함\): 파워빌더, PowerBuilder/.test(got2), r2);
  const r3 = await np.make({ root: os.tmpdir() }, 'SSP0046 속도 개선', '- 9.1초', { force: true, excluded: [], cp: fakeCp });
  chk('① 제외 목록 빔 = 지시문 종전과 같음', !/추천하지 않을 주제/.test(got) && r3 === 'SSP0046 클라우드 패키지 적용 여부를 확인해 주세요', r3);
  fs.rmSync(exRoot, { recursive: true, force: true });
  // 2026-12-12 R509: AI 주간, 5시간 한도 상한을 넘으면 추천 호출 안 함(force 도 같음). 상한 아래면 종전처럼 1번 호출
  { const gRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'np_gate_')); const gp = { root: gRoot, vibeDir: path.join(gRoot, '.vibe'), harnessDir: path.join(gRoot, 'h') };
    fs.mkdirSync(path.join(gp.vibeDir, 'orch'), { recursive: true }); fs.mkdirSync(gp.harnessDir, { recursive: true });
    fs.writeFileSync(path.join(gp.harnessDir, 'harness.json'), JSON.stringify({ orch: { aiWeeklyStopPct: 90 } }));
    const cu = require(path.join(dir, 'claude-usage')); const read0 = cu.read; let spawns = 0; const cpN = { spawn: (...a) => { spawns++; return fakeCp.spawn(...a); } };
    const run = async (week, five, o) => { spawns = 0; const t = Date.now() + 3600000; cu.read = () => ({ weekly: { type: 'seven_day', pct: week, resetsAt: t }, windows: [{ type: 'five_hour', pct: five, resetsAt: t }] });
      const v = await np.make(gp, 'SSP0046 속도 개선', '- 9.1초', Object.assign({ excluded: [], cp: cpN }, o)); return [v, spawns]; };
    const a1 = await run(95, 10), a2 = await run(95, 10, { force: true }), a3 = await run(10, 95), a4 = await run(10, 10); cu.read = read0; fs.rmSync(gRoot, { recursive: true, force: true });
    chk('① 주간 또는 5시간 상한 넘음 = AI 호출 0번, null(force 포함)', [a1, a2, a3].every(x => x[0] === null && x[1] === 0), JSON.stringify([a1, a2, a3]));
    chk('① 상한 아래 = AI 호출 1번', a4[1] === 1 && a4[0] === 'SSP0046 클라우드 패키지 적용 여부를 확인해 주세요', JSON.stringify(a4)); }
  const src = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
  chk('① 기본 추천 글 = 지시문(추천해 주세요 없음)', !/이어서 할 작업을 추천해 주세요/.test(src.slice(src.indexOf('function suggRec'), src.indexOf('function remainLines'))) && src.includes("return CUR_ID+' 화면을 열어 이번 변경이 반영됐는지 조회, 저장으로 확인해 주세요'"));
  chk('① 끝난 답변 = 기본 추천 글 먼저, 다음 지시문 요청(sugg:ask), 받으면 바꿈(입력 글 있으면 안 바꿈)', src.includes("vscode.postMessage({type:'sugg:ask',seq:++SUGG_SEQ,") && src.includes("function suggAi(m){const ta=$('t');if(!ta||m.seq!==SUGG_SEQ||!SUGG_REC||ta.value||!m.text)return false;") && src.includes("else if(m.type==='sugg:rec'){suggAi(m);}") && src.includes("case 'sugg:ask': { const seq = m.seq; require('./next-prompt').make(p, m.ask, m.result, { id: m.id, recent: ") /* 2026-12-10 최근 보낸 글 같이 넘김 */);
  // ② 투명 팝업
  const dp = require(path.join(dir, 'decide-popup'));
  chk('② 팝업 = 반투명 유리(배경 투명도, 흐림), 같은 페이지에 한 번만 넣음', /background:rgba\(40,44,60,\.28\)/.test(dp.CSS) && /backdrop-filter:blur\(14px\)/.test(dp.CSS) && dp.inject(dp.inject('<body>x</body>')).split('vmDecideCss').length === 2 && dp.inject('<body>x</body>').endsWith('</body>'));
  chk('② 여러 결정 = 한 번에 1개, 단계 k/N 과 점 표시, 고르면 다음 단계, 숫자 키 선택(2026-12-04 사용자 지시 Claude Code 처럼 단계별)', /const Q=\[\];let D=0;/.test(dp.JS) && /' · 단계 '\+\(D\+1\)\+'\/'\+N/.test(dp.JS) && /function pick\(m,x\)\{[^}]*decide:answer/.test(dp.JS) && /window\.addEventListener\('keydown'/.test(dp.JS) && /\.vmd-s i\.cur/.test(dp.CSS));
  chk('② 열린 창 없음 = null(VS Code 알림으로 물음)', dp.ask([], 't', ['a']) === null);
  const sent = []; const w1 = { post: m => sent.push(['w1', m]) }, w2 = { post: m => sent.push(['w2', m]) };
  const pr = dp.ask([w1, w2], '승인할지', ['승인', '반려', '나중에'], { key: 'prop:X' });
  chk('② 열린 창 전부에 팝업', sent.filter(s => s[1].type === 'decide:ask').length === 2 && sent[0][1].buttons.join() === '승인,반려,나중에');
  const id = sent[0][1].id; dp.answer({ id, choice: '승인' }); const a = await pr;
  chk('② 한 창에서 고르면 결과 반환, 모든 창 팝업 닫음', a === '승인' && sent.filter(s => s[1].type === 'decide:close').length === 2);
  const p1 = dp.ask([w1], 'q', ['권장안대로', '나중에'], { key: 'q:B:0' }); const p2 = dp.ask([w1], 'q', ['권장안대로', '나중에'], { key: 'q:B:0' });
  chk('② 같은 일을 다시 물으면 앞 팝업 닫음', (await p1) === undefined && dp._pend.size === 1); dp.answer({ id: [...dp._pend.keys()][0], choice: '나중에' }); await p2;
  chk('② 창 연결(VMO, VMA, VMU 페이지에 넣음, 답 받기, 확장 = 팝업 먼저)', src.includes("panel.webview.html = require('./tiptheme').inject(require('./decide-popup').inject(") && src.includes("case 'decide:answer': require('./decide-popup').answer(m); break;") && src.includes("module.exports.decideAsk = (text, buttons, o) => require('./decide-popup').ask([...panels, orchWB]"));
  // ③ 자동 승인
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'autowide-')); fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.mkdirSync(path.join(root, '.vibe'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: { autoApplyAll: true, coreAutoApply: true, visionAutoApply: true } }));
  const sc = require(path.join(dir, 'orch-selfcheck')); try { sc.init({ paths: () => ({ root, vibeDir: path.join(root, '.vibe'), harnessDir: path.join(root, 'tools', 'Harness') }) }); } catch (e) { console.log('init', e.message); }
  const E = (targets, extra) => sc.autoEligible(Object.assign({ id: 'T', title: 't', targets, before_after: '전: a 후: b' }, extra || {}));
  chk('③ 실행 hook 스크립트 = 자동(11-26 이후 사람 승인 16건 중 5건)', E(['.claude/hooks/check-x.ps1']).ok === true && E(['tools/Harness/hooks/a.ps1']).ok === true, JSON.stringify(E(['.claude/hooks/check-x.ps1'])));
  const tmpF = path.join(os.tmpdir(), 'x', 'a.py').split(path.sep).join('/');
  chk('③ 임시 폴더, 휴지통 = 자동', E([tmpF]).ok === true && E(['C:/$Recycle.Bin/S-1-5/a.txt']).ok === true, JSON.stringify(E(['C:/$Recycle.Bin/S-1-5/a.txt'])));
  { const lb = 'nscm-be/logs/nscm.1.log.bak_20261201_self0101'; const e = E([lb], { deletes: [lb] });
    chk('③ BE 로그 사본 삭제 = 자동 삭제(DB MODE 여도). 로그 사본 아닌 BE 소스 삭제는 승인', e.ok === true && e.kind === 'delete' && E(['nscm-be/src/A.java'], { deletes: ['nscm-be/src/A.java'] }).ok === false, JSON.stringify(e)); }
  // 2026-12-04 11:0x 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 그 밖은 전부 자동'
  chk('④ 저장소 밖 다른 경로, .claude 설정 = 자동(금지 목록에 없음)', E(['C:/Users/LG/p4_scratch/a.py']).ok === true && E(['.claude/settings.json']).ok === true && sc.allowSession() === true, JSON.stringify(E(['C:/Users/LG/p4_scratch/a.py'])));
  chk('④ 금지 목록 기본 = 사용자가 앞서 정한 3개(AS-IS 소스, 작업 모드 값, DB MODE 의 FE·BE)만 승인', E(['GSCM/a.cs']).ok === false && E(['nscm-fe/src/a.tsx']).ok === false && [...sc.denyKeys()].join() === 'asisSource,workMode,dbModeFeBe');
  chk('④ 승인 기준 문장 = 금지 대상만 나열, 나머지 자동', /사용자가 정한 금지 대상\(AS-IS 소스\(GSCM\/\), 작업 모드\(repairScope\) 변경, FE·BE 소스\(DB MODE\)\)만/.test(sc.approvalNote({ autoApplyAll: true, coreAutoApply: true, scope: 'DB_ONLY' })));
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: { autoApplyAll: true, coreAutoApply: true, autoDenyKeys: ['outside', 'settings', 'hook'] } }));
  chk('④ 사용자가 금지 키를 넣으면 그 대상만 승인(outside, settings, hook), 빠진 키(AS-IS)는 자동', E(['C:/Users/LG/p4_scratch/a.py']).ok === false && E(['.claude/settings.json']).ok === false && E(['.claude/hooks/a.ps1']).ok === false && sc.allowSession() === false && E(['GSCM/a.cs']).ok === true);
  const imp = fs.readFileSync(path.join(dir, 'orch-improve.js'), 'utf8'), ag = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8'), dc = fs.readFileSync(path.join(dir, 'orch-decide.js'), 'utf8');
  chk('④ 반영 세션 권한 = .claude 대상은 권한 확인 없음, 저장소 밖 대상 폴더를 작업 폴더로 더함', imp.includes("if (ts.some(t => /^\\.claude\\//.test(t))) o.permissionMode = 'bypassPermissions';") && imp.includes('Object.assign(applyPerm(pr), {') && ag.includes("for (const d of Array.isArray(opts.addDirs) ? opts.addDirs : [])"));
  chk('④ 사람 결정 질문 = 권장안 있으면 묻지 않고 바로 권장안(기본 0분)', dc.includes("cfg().decideAutoMin != null ? cfg().decideAutoMin : 0)") && dc.includes("if (d.kind === 'q' && d.rec && autoMin === 0) {"));
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 실행', e.stack); process.exit(1); });
