// orch-history.js: 원천 → 원장 수집 · 세션 기록은 늘어난 부분만 읽기 · 비밀값 가리기 · 변경 절과 세션 연결 · 정리본 생성
//   사용: node test/t_orch_history.js <VibeManager 폴더>
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hist-')); const vibeDir = path.join(root, '.vibe'); const vm = path.join(root, 'tools', 'VibeManager'); const sess = path.join(root, 'sess');
const mk = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };
const NL = String.fromCharCode(10);
mk(path.join(vm, 'CHANGELOG.md'), [
  '## (판 번호 없음, VM 저장소 + 설치 폴더) VMO: 에이전트 탭 프롬프트 창 (2026-11-19 18:5x)',
  '- 사용자(11-19): "프롬프트 창을 하단에 배치해주세요."',
  '- orchestra.js: 탭 구성 변경. workbench.js: 메시지 처리 추가.',
  '- 확인(18:55 실행): t_orch_agent_q.js 13건. VS Code 실화면 미확인(창 다시 로드 필요).',
  '- 미확인: 실제 Claude 응답 표시 · 대기열 5건 넘을 때 동작',
  '- 되돌리기: orchestra.js.bak_20261119_agtab · workbench.js.bak_20261119_agtab',
  '',
  '## 1.9.23 (2026-10-22)',
  '- quick.json: 사이드바 메뉴 항목 추가',
].join(NL));
mk(path.join(vm, 'orchestra.js.bak_20261119_agtab'), 'x'); mk(path.join(vm, 'workbench.js.bak_20261119_agtab'), 'x'); mk(path.join(vm, 'quick.json.bak_20261030'), 'x');
mk(path.join(root, 'tools', 'E2E', 'users.json'), JSON.stringify({ adminPool: { users: ['tester01', 'kimadmin2'] } }));
const line = o => JSON.stringify(o) + NL; const sf = path.join(sess, 'abc-123.jsonl');
mk(sf, line({ type: 'session-owner', accountUuid: 'secret-owner', sessionId: 'abc-123' })
  + line({ type: 'user', isSidechain: false, message: { role: 'user', content: [{ type: 'text', text: '<system-reminder>무시</system-reminder>VMO 에이전트 탭을 고쳐주세요. tester01 계정 someone@example.com SCP0111' }] }, timestamp: '2026-11-19T09:50:00.000Z', sessionId: 'abc-123' })
  + line({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] }, timestamp: '2026-11-19T09:51:00.000Z' })
  + line({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'C:\\Projects\\NSCM\\tools\\VibeManager\\orchestra.js' } }, { type: 'tool_use', name: 'Bash', input: { command: 'node tools/VibeManager/test/t.js' } }] }, timestamp: '2026-11-19T09:52:00.000Z' })
  + line({ type: 'custom-title', customTitle: 'VM 고도화', sessionId: 'abc-123' }));
mk(path.join(sess, 'memory', 'feedback_x_20261119.md'), ['---', 'name: feedback-x', 'description: VMO 관련 지시', 'metadata:', '  type: feedback', '  originSessionId: abc-123', '---', '본문'].join(NL));
mk(path.join(vibeDir, 'history', 'SCP0111', '20261119_101500_claude', 'meta.json'), JSON.stringify({ id: 'SCP0111', task: 'claude', source: 'prompt', label: '프롬프트', text: '검증쿼리 제공해주세요', start: '2026-11-19T10:15:00+09:00', end: '2026-11-19T10:20:00+09:00', exit: 0, changed: [] }));
mk(path.join(vibeDir, 'logs', '2026-11-19T20-57-19_claude_orch.log'), ['$ claude.exe -p', '--- prompt ---', '사건 R5 를 확인한다', '--- output ---', '{}', '--- exit 0 ---', ''].join(NL));
mk(path.join(vibeDir, 'orch', 'incidents', '20261119_181812_R4_DMF0042.json'), JSON.stringify({ id: '20261119_181812_R4_DMF0042', ms: Date.parse('2026-11-19T18:18:12+09:00'), rule: 'R4', title: '대기 지연', screen: 'DMF0042', status: 'resolved', actions: [{ what: '확인' }] }));
mk(path.join(vibeDir, 'orch', 'proposals', '20261119193539_REVIEW.json'), JSON.stringify({ id: '20261119193539_REVIEW', at: '2026-11-19T19:35:39+09:00', status: 'applied', source: 'review', title: 'hook 제한', targets: ['.claude/settings.json'] }));
mk(path.join(root, 'Doc', 'verify', '_checker_defects.md'), ['## 1. 유형', '## T314~T319 (2026-11-18 18:1x · SCP0111 미검증 해소 라운드 1)', '내용'].join(NL));

const h = require(path.join(dir, 'orch-history')); h.init({ paths: () => ({ root, vibeDir, extDir: vm }), sessionDirs: [sess] });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
(async () => {
  const st = await h.collect();
  chk('원천별 건수', st.sources.changelog === 2 && st.sources.sessions === 1 && st.sources.runs === 1 && st.sources.claudeLogs === 1 && st.sources.vmo === 2 && st.sources.baks === 3 && st.sources.memories === 1 && st.sources.docs === 1, JSON.stringify(st.sources));
  const cl = h.list({ kind: 'change' }).items; const c0 = cl.find(x => /에이전트 탭/.test(x.title));
  chk('변경 절: 일자 · 영역 · 지시 · 파일 · 되돌리기 태그', c0 && c0.date === '2026-11-19' && c0.area === 'VMO' && c0.ask[0] === '프롬프트 창을 하단에 배치해주세요.' && c0.files.includes('orchestra.js') && c0.files.includes('workbench.js') && c0.baks.join() === '20261119_agtab' && c0.bakFiles === 2 && c0.needsReload, JSON.stringify(c0));
  chk('변경 절: 미확인 3건(확인 줄 1 + 미확인 줄 2)', c0.unverified.length === 3 && c0.unverified.some(u => /대기열 5건/.test(u)), JSON.stringify(c0.unverified));
  chk('판 번호 절', cl.some(x => x.ver === '1.9.23' && x.date === '2026-10-22' && x.area === '체인·메뉴'), JSON.stringify(cl.map(x => [x.ver, x.area])));
  const s = h.get('S:abc-123');
  chk('세션: 제목 · 지시 1건(도구 결과 · 주입 문구 제외) · VM 파일 수정 1 · 명령 1', s && s.title === 'VM 고도화' && s.askCount === 1 && s.vmEditCount === 1 && s.vmCmds === 1 && s.fileEdits['orchestra.js'] === 1 && s.vm === true, JSON.stringify(s));
  chk('세션: 계정 · 메일 가림 · 화면 ID · 메모리 연결', /<계정>/.test(s.ask[0]) && /<메일>/.test(s.ask[0]) && !/tester01|someone@|무시/.test(s.ask[0]) && s.screens.includes('SCP0111') && s.memories.includes('feedback-x'), s.ask[0]);
  chk('변경 절과 세션 연결(같은 날 같은 파일)', c0.sessions.length === 1 && c0.sessions[0] === 'abc-123');
  const raw = fs.readFileSync(path.join(vibeDir, 'orch', 'history', 'worklog.jsonl'), 'utf8');
  chk('원장에 소유자 줄 · 계정 · 메일 없음', !/secret-owner|tester01|someone@example/.test(raw));
  chk('1회째 = 세션 파일 전체 읽음', st.sessionBytesRead === fs.statSync(sf).size, String(st.sessionBytesRead));
  const st2 = await h.collect(); chk('2회째 = 읽은 바이트 0', st2.sessionBytesRead === 0 && st2.total === st.total);
  const add = line({ type: 'user', message: { role: 'user', content: 'Log 탭을 맨 뒤로 보내주세요' }, timestamp: '2026-11-19T10:30:00.000Z' }); fs.appendFileSync(sf, add);
  const st3 = await h.collect(); chk('3회째 = 늘어난 줄만 읽음 · 지시 2건', st3.sessionBytesRead === Buffer.byteLength(add) && h.get('S:abc-123').askCount === 2, String(st3.sessionBytesRead));
  chk('거르기: 영역 · 화면 · 검색어', h.list({ area: 'VMO', kind: 'change' }).total === 1 && h.list({ screen: 'scp0111', kind: 'run' }).total === 1 && h.list({ q: '검증쿼리' }).total === 1);
  const md = fs.readFileSync(path.join(vm, 'WORKLOG.md'), 'utf8');
  chk('정리본: 건수 표 · 일자 절 · 굵은 글씨와 줄표 없음', /\| 변경 \| 2 \|/.test(md) && /^## 2026-11-19$/m.test(md) && !/\*\*|—/.test(md), md.slice(0, 80));
  chk('주 목록', h.weeks().some(w => w.week === '2026-11-16' && w.count >= 2), JSON.stringify(h.weeks()));
  // 미확인 판별(2026-11-19 SELF_2): 기능 설명 줄 제외 · '미확인:' 줄 문장 단위 분리. 원문 = CHANGELOG.md 의 Q3, Q4, Q5 줄과 개선안 반영 절차 줄, 21:1x~21:5x 절의 미확인 줄
  const unv = body => h.parseChangelog(['## (판 번호 없음, VM 저장소) 시험 (2026-11-19 21:00)'].concat(body).join(NL))[0].unverified;
  const DESC = [
    `- Q3 VMO 창 '이력' 탭: 건수 카드, 기간·영역·종류·화면·검색어 조회, 행을 누르면 지시 원문·파일·확인·미확인·되돌리기 태그·세션·원천. 주제별 정리 = 주 단위 Claude 호출 1회(읽기 전용), 끝난 주는 보관한 결과를 씀.`,
    `- Q4 신규 orch-selfcheck.js: 점검 S1 구문, S2 시험, S3 저장소와 설치 폴더 내용 차이, S4 정의 정합(없는 작업 id, 없는 메뉴, package.json 명령과 registerCommand, 없는 모듈 require, inventory_check.py), S5 실행 오류, S6 변경 기록의 미확인 원장, S7 VMO 자기 상태, S8 반영한 개선안의 재발, S9 반복 수정 지점, S10 용량, S11 고정 문구(doc_style.py), S12 설정 정합. 어긋남(fail) = 사건 R12 1건(풀리면 해결 처리), 주의(warn) = 탭 표시만. 주기 = 가벼운 항목 10분, 무거운 항목은 VM 파일이 바뀌고 120초 지난 뒤와 24시간마다, 체인 실행 중에는 쉼.`,
    `- Q5 VMO 창 '자가진단' 탭: 항목 카드 12개, 어긋난 항목 표, 미확인 원장(확인함, 대상 아님, 다시 열기), 실행 오류 상위 서명. 버튼 = 지금 점검, 지금 진단, 설치 폴더 동기화, 결과 파일. Claude 진단(읽기 전용)은 개선안을 source 'self'(id 끝 SELF)로 올림. .claude/agents/vm-orchestra.md 에 'VM 자가진단' 절 추가.`,
    `  - 승인(확인 창) → 대상 파일 사본 저장(.vibe/orch/snap/prop_<id>/) → Claude 반영(승인 범위 안에서 C 등급 대상 수정 허용 · D 등급 금지 유지) → 검증. 반영 안 됨·검증 실패·검증 미실행이면 대상 파일을 복원하고 '반영 실패'. 통과면 '반영 완료'.`,
  ];
  const u0 = unv(DESC); chk('기능 설명 4개 문장 = 미확인 0건', u0.length === 0, JSON.stringify(u0));
  const u5 = unv(['- 미확인: VS Code 실화면(창 다시 로드 필요). 가동 중 주기 점검(시작 45초 뒤 첫 실행, 10분 주기)과 첫 이력 수집 자동 실행. 실제 Claude 로 자가 보완 반영(가짜 claude 로만 확인). 주제별 정리 실제 Claude 호출. 사건 R12 가 실제 VMO 사건 탭에 올라오는 모습.']);
  chk("'미확인:' 줄 문장 5개 = 5건", u5.length === 5 && u5[0] === 'VS Code 실화면(창 다시 로드 필요).' && /^사건 R12/.test(u5[4]), JSON.stringify(u5));
  const ub = unv(['- 미확인: VS Code 실화면(창 다시 로드 필요). 반영 뒤 확인 2건: 1) a. b / 2) c · d.']); // 개선안 20261129062848_SELF
  chk("'반영 뒤 확인 N건:' 묶음 = 1건(앞 문장 1건 + 묶음 1건)", ub.length === 2 && ub[0] === 'VS Code 실화면(창 다시 로드 필요).' && ub[1] === '반영 뒤 확인 2건: 1) a. b / 2) c · d.', JSON.stringify(ub));
  // 개선안 20261129070312_SELF(R279): 설명 줄의 건수 변화, 문구·줄 이름은 세지 않고, 남은 일과 '- 미확인:' 줄은 셈
  const ud = unv(['- 변경: 미확인으로 적을 것이 없으면 줄을 뺌.', '- 근거: 묶음 1개가 미확인 4건으로 나뉨.', '- 확인: 미확인 6건 → 3건, 전체 미확인 788 → 774.', '- 변경 파일: x.js(미확인 줄), y.js(미확인 문구)']);
  chk('설명 줄의 건수 변화, 줄 이름 = 0건', ud.length === 0, JSON.stringify(ud));
  const uo = unv(['- 확인: 미확인 3건 남음.', '- 원인: 경위는 미확인으로 남김.', '- 확인: 미확인 2건으로 남음.', '- 확인: 미확인 788 → 774. VS Code 실화면 미확인(창 다시 로드 필요).', '- 확인: 미측정 → 미측정.', '- 미확인: 미확인 5건 → 3건 줄의 화면 표시.']);
  chk("남은 일 5건과 '- 미확인:' 줄 1건 = 6건", uo.length === 6 && uo[5] === '미확인 5건 → 3건 줄의 화면 표시.', JSON.stringify(uo));
  const u1 = unv(['- 확인: node --check. VS Code 실화면 미확인(창 다시 로드 필요).']); chk('확인 줄의 미확인 문장 = 1건', u1.length === 1 && u1[0] === 'VS Code 실화면 미확인(창 다시 로드 필요).', JSON.stringify(u1));
  chk('제외 자리와 미확인이 함께 있는 문장 = 미확인', h.isUnverifiedSentence('미확인 원장 표시는 VS Code 화면 미확인.') && !h.isUnverifiedSentence('미확인 원장 표시') && h.isUnverifiedSentence('실행 시간 증가 미측정.') && h.isUnverifiedSentence('플랜 7절 검증 13·14 미실행'));
  // 개선안 20261202154632_SELF_2: tools/Harness/rules/open_text_rules.json 공용 표본(improve_discover.py --selftest 와 같은 표본, 같은 기대값). JS 는 CHANGELOG 표본만 판정
  const orr = h.openRules; const shared = orr.samples.filter(s => s.src === 'CHANGELOG');
  chk('공용 규칙 파일 읽음 · 식 4개 출처 = 파일', /open_text_rules\.json$/.test(orr.file) && Object.values(orr.src).every(x => x === 'file') && shared.length > 0, JSON.stringify(orr.src));
  for (const s of shared) chk(`공용 표본 ${s.open ? '남은 일' : '남은 일 아님'}: ${s.text}`, h.openLine(s.text) === !!s.open);
  // 따옴표 인용 제외(2026-11-21 20261121225944_SELF_3): 원문 = CHANGELOG.md 의 workbench.js 고정 문구 정리 3차 절 '- 변경:' 줄, 변경 파일 집계 절 '- 변경:' 줄, U25 절 '- 변경:' 줄
  const q1 = unv([`- 변경: 예: :106 '── 증명 단계: \${pt} (\${effId}) — 보완 결과를 사내 DB 실측으로 확인' → '── 증명 단계: \${pt} (\${effId}). 보완 결과를 사내 DB 실측으로 확인' / :108 '⚠ 증명 단계 \${pt} 종료코드 \${pcp} — 2 = FAIL 있음 · 3 = 미측정 있음.' → '증명 단계 \${pt} 종료코드 \${pcp}. 2 = FAIL 있음, 3 = 미측정 있음.' / :109 '✔ 증명 단계 \${pt} 통과' → '증명 단계 \${pt} 통과'. 파일 tools/VibeManager/workbench.js. 대상 밖 변경 9개(다른 작업).`]);
  chk('변경 줄 따옴표 안 미측정 = 0건', q1.length === 0, JSON.stringify(q1));
  const q2 = unv([`- 변경: orch-history.js:109 files = 본문 전체의 파일 이름 → files = 본문에서 '- 확인', '- 사용자', '- 되돌리기', '- 미확인', '- 시험', '- node ' 로 시작하는 줄을 빼고, 남은 줄의 '· 확인:' 뒤 부분을 잘라낸 본문의 파일 이름. 파일 tools/VibeManager/orch-history.js, tools/VibeManager/test/t_orch_history.js. 대상 밖 변경 14개(다른 작업).`]);
  chk("변경 줄 따옴표 안 '- 미확인' = 0건", q2.length === 0, JSON.stringify(q2));
  const q3 = unv([`- 변경: DETECTORS 에 partialRemeasureSlow 없음 → 추가. 판정: 같은 화면, 같은 체인에서 부분 재측정 단계 소요(종료-시작)가 1차 checklistRun 측정 단계 소요 이상이면 issue · 읽을 기록: .vibe/history/<ID>/*_S8.checklistRun/meta.json (시작, 종료 시각), 같은 체인의 부분 재측정 단계 meta.json (시작, 종료 시각, 대상 행 수. 파일명과 필드명 미확인), Doc/verify/<ID>/run_verify.result.json (started, ts). user_checks.json U25 status pending-detector → active.`]);
  chk('따옴표 없는 미확인 = 1건', q3.length === 1 && /파일명과 필드명 미확인/.test(q3[0]), JSON.stringify(q3));
  // 2026-11-30 S-Z 31차: 괄호 안에서 나누지 않음, 게이트 통과 절의 run_all 미실행 조각, 세 낱말 나열
  const p1 = unv(['- 미확인: 8화면(SCP0041 · SCP0096 · SSP0060) 재측정 뒤 원장 문구. CheckList 실행은 사용자 몫. 실제 동작(창 다시 로드 필요. 체인 끝난 뒤 로드) · 둘째 항목']);
  chk('괄호 안 · 와 마침표는 나누지 않음 = 4건', p1.length === 4 && p1[0] === '8화면(SCP0041 · SCP0096 · SSP0060) 재측정 뒤 원장 문구.' && p1[2] === '실제 동작(창 다시 로드 필요. 체인 끝난 뒤 로드)' && p1[3] === '둘째 항목', JSON.stringify(p1));
  const p2 = unv(['- 미확인: 가(나 · 다. 라(마 · 바) · 사']); chk('닫히지 않은 괄호 = 괄호로 보지 않음, 안쪽 닫힌 괄호는 나누지 않음 = 4건', p2.length === 4 && p2[2] === '라(마 · 바)', JSON.stringify(p2));
  const GATE = n => '- 확인(07:09 실행): 구문 검사 50개 파일 통과, 시험 132/' + n + '개 파일 통과(PASS 2394, FAIL 0), 정의 정합 통과. 개선안 확인: run_all.js: 반영 전 미실행(권한 차단) → 반영 뒤 미실행(권한 차단). run_all.js 미실행(출력 파일 쓰기 승인 필요, ';
  const RUN = '- 미확인: VS Code 실화면(창 다시 로드 필요). 반영 뒤 확인 1건: node tools/VibeManager/test/run_all.js · 웹뷰 파일이면 node tools/VibeManager/test/t_webview_syntax.js.';
  const g1 = unv([GATE(132), RUN]); chk('게이트 통과 절 = run_all 조각 3건 빠지고 실화면 1건', g1.length === 1 && /^VS Code 실화면/.test(g1[0]), JSON.stringify(g1));
  const g2 = unv([GATE(133), RUN]); chk('게이트 일부 파일만 통과한 절 = 종전대로 4건', g2.length === 4, JSON.stringify(g2));
  const g3 = unv([RUN]); chk('게이트 기록 없는 절 = 2건', g3.length === 2, JSON.stringify(g3));
  const g4 = unv([GATE(132).split(' 개선안 확인')[0], '- 미확인: node tools/VibeManager/test/run_all.js 뒤 DMF0042 CheckList D3 결과. 반영 뒤 확인 1건: python tools/Harness/verify/facts_scan.py.']);
  chk('다른 할 일이 섞인 조각 = 남김 2건', g4.length === 2, JSON.stringify(g4));
  const e1 = unv(['- 변경: 번호를 뗀 글이 미실행, 미측정, 미확인(앞에 반영 전 가능) 뿐인 조각은 항목에서 뺌.', '- 확인: 축소 스캔 미실행, 컴파일 미확인.']);
  chk('세 낱말 나열 = 0건, 대상이 붙은 나열 = 1건', e1.length === 1 && /축소 스캔/.test(e1[0]), JSON.stringify(e1));
  // 2026-11-30 개선안 20261130112707_SELF_2: 남은 일이 아닌 6조각. 원문 = CHANGELOG.md 2026-11-26~11-30 절(result.json S6 근거 키). run_all 조각은 게이트 통과 절에서만 뺌(게이트 일부 통과 절은 위 g2 대로 셈)
  { const S6 = [
      ['6sa0x8 run_all 조각', [GATE(132)]],
      ['qywytd 반영 뒤 확인 1건: 미실행', ['- 미확인: 반영 뒤 확인 1건: 미실행..']],
      ['ye001w 기능 설명 속 낱말', ["- 변경: orch-verify.js LATER 첫 식. 번호를 뗀 글이 미실행, 미측정, 미확인(앞에 '반영 전' 가능) 뿐인 조각은 항목에서 뺌."]],
      ['tifmjl selftest 수치', ['- 확인(06:43 실행): engine_selfcheck.py 06:46:09 PASS 139.6초 신규 실패 0(selftest JS 40, PY 84 실행, DB 필요 3개 미실행).']],
      ['quwjlg 시험 사례 이름', ['- 확인(11:08 실행): t_orch_improve.js 사례 5건(다른 작업이 바꾼 workbench.js = foreign, 변경 감지 미실행 = 대상만 복사, readOps 1곳) ALL PASS.']],
      ['1o2ztip 규칙 설명', ['- 20261126155824_SELF: orch-vision.js 지시문 1-2 규칙(효력 뒤 0건 = 미확인 실측 대기, 1판 > 목표 = 어긋남)을 더함.']]];
    for (const [n, b] of S6) { const r = unv(b); chk('S6 조각 안 셈: ' + n, r.length === 0, JSON.stringify(r)); }
    chk('S6 조각 안 셈: 문장 판별 5종 False', ['반영 뒤 확인 1건: 미실행..', '번호를 뗀 글이 미실행, 미측정, 미확인 뿐인 조각은 항목에서 뺌.', '신규 실패 0(selftest JS 40, PY 84 실행, DB 필요 3개 미실행).', 't_orch_improve.js 사례 5건(삭제 안 = skipped, 변경 감지 미실행 = 대상만 복사) ALL PASS.', '규칙(효력 뒤 0건 = 미확인 실측 대기, 1판 > 목표 = 어긋남)을 더함.'].every(x => !h.isUnverifiedSentence(x)));
    const keep = ['Playwright 실측은 미실행.', '사례 5건(변경 감지 미실행 = 대상만 복사) ALL PASS, 실화면 미확인.', '사례 5건(실DB 미실행) ALL PASS.', '사례 5건(변경 감지 미실행 = 대상만 복사) FAIL 1.', '규칙(0건 = 어긋남)을 더함, 실제 동작 미측정.', 'selftest 실행(selftest JS 40, PY 84 실행, DB 필요 3개 미실행), 실데이터 미확인.', 'DB 필요 3개 미실행.', '반영 뒤 확인 1건: 실화면 미실행.'];
    chk('다른 할 일이 섞인 조각 = 그대로 셈', keep.every(x => h.isUnverifiedSentence(x)), JSON.stringify(keep.filter(x => !h.isUnverifiedSentence(x))));
    const k2 = unv(['- 미확인: VS Code 실화면(창 다시 로드 필요). 반영 뒤 확인 1건: 실화면 미실행.']); chk('할 일이 있는 반영 뒤 확인 묶음 = 그대로 2건', k2.length === 2, JSON.stringify(k2)); }
  // 개선안 20261201022120_SELF: 반영 전 값 표기의 '미측정' 은 반영 뒤 값이 있으면 남은 일로 세지 않음. 원문 = CHANGELOG.md 2026-11-30 절 확인 줄(1bcquk2, 1pzlku0, 1o85c7g, vxxy76, vu7hg2) 과 2026-11-24 절 개선안 확인 줄
  { const NOT = [
      ['1bcquk2 괄호 반영 전 구문 검사', '- 확인: node --check 3파일 오류 출력 없음(반영 전 구문 검사는 미측정).'],
      ['1pzlku0 반영 전 미측정 → 반영 뒤 값', '- 확인: t_orch_sessionwork.js: 반영 전 미측정 → 반영 뒤 14건 PASS.'],
      ['1o85c7g 반영 전 미측정(사유), 반영 뒤 값', '- 확인: node --check 반영 전 미측정(명령이 권한에 막힘), 반영 뒤 SYNTAX_OK.'],
      ['vxxy76 반영 뒤 값(반영 전 값 미측정)', '- 확인: t_orch_ladder_recur_time.js 반영 뒤 ALL PASS(반영 전 값 미측정).'],
      ['vu7hg2 괄호 반영 전 수치 나열', '- 확인: CR 과 0x08 검색: 반영 뒤 0건(반영 전 CR 0건, 0x08 미측정).'],
      ['반영 전: 미측정(사유) → 반영 뒤: 명령', '- 확인: 개선안 확인: 반영 전: 미측정(편집 전 run_all.js 실행 2회가 권한 확인에서 차단) → 반영 뒤: node tools/VibeManager/test/run_all.js 통과.']];
    for (const [n, b] of NOT) { const r = unv([b]); chk('반영 전 값 미측정 안 셈: ' + n, r.length === 0, JSON.stringify(r)); }
    const KEEP = [
      ['반영 전, 반영 뒤 모두 미측정', '- 확인: run_all.js: 반영 전 미측정, 반영 뒤 미측정(지시에 따라 실행하지 않음).'],
      ['반영 전 값 미측정 → 반영 뒤 값 미측정', '- 확인: 반영 전 값 미측정 → 반영 뒤 값 미측정.'],
      ['반영 뒤 없는 반영 전 미측정 + 실화면 미확인', '- 확인: 반영 전 미측정, 실화면 미확인.'],
      ['편집 전 측정 미실행', '- 확인: 편집 전 측정 미실행.'],
      ["'- 미확인:' 줄 안 반영 전 미측정", '- 미확인: 반영 뒤 확인 1건: 구간 줄 수(반영 전 미측정).']];
    for (const [n, b] of KEEP) { const r = unv([b]); chk('그대로 셈: ' + n, r.length === 1, JSON.stringify(r)); } }
  // 2026-11-30 S-Y: VMO 자동 절의 승인 줄(evidence)과 변경 줄(before_after)은 남은 일로 세지 않음. 원문 = CHANGELOG.md 2026-11-30 01:53, 2026-11-28 18:36 절
  { const au = (head, body) => h.parseChangelog(['## (판 번호 없음, VM 저장소 + 설치 폴더) ' + head + ' (2026-11-30 01:53)', ...body].join(String.fromCharCode(10)))[0].unverified;
    const OKL = '- 사용자(2026-11-30): 개선안 20261130010108_REVIEW 승인(VM 자가진단  ). 근거 = 집계 claude.started 632. 다른 1건은 집계에 화면과 라벨이 없어 찾지 못함(미확인). 끝'; const CHG = '- 변경: 예외 건수 15 → 18 예상치는 미측정.. 파일 a.csv.';
    const a1 = au('VMO 자가 보완: 측정 추가', [OKL, CHG, '- 확인(01:53 실행): 시험 통과. 화면 2종은 미확인.', '- 미확인: VS Code 실화면(창 다시 로드 필요).']);
    chk('VMO 자동 절: 승인 줄, 변경 줄은 빼고 확인 줄 1 + 미확인 줄 1 = 2건', a1.length === 2 && /화면 2종은 미확인/.test(a1[0]) && /VS Code 실화면/.test(a1[1]), JSON.stringify(a1));
    const a2 = au('S-Y 세션: 표시 보완', [OKL, CHG]); chk('사람이 쓴 절: 승인 문구가 있어도 종전대로 2건', a2.length === 2, JSON.stringify(a2));
    const a3 = au('VMO 자가 보완: 표시 보완', ['- 사용자(2026-11-30): "표시를 고쳐 주세요". 원인은 미확인.', CHG]); chk('자동 승인 줄이 없는 절: 종전대로 2건', a3.length === 2, JSON.stringify(a3));
    const a4 = au('VMO 자가 보완: 되돌림', ['- 사용자(2026-11-30): 개선안 20261130010108_REVIEW 되돌리기 실행. 되돌린 이유는 미확인.', '- 변경: 원인 미확인.']); chk('되돌리기 줄: 종전대로 2건', a4.length === 2, JSON.stringify(a4)); }
  // 변경 파일 집계 제외 줄(2026-11-20 20261120182700_SELF): 원문 = CHANGELOG.md :27 '- 시험:', :79·:104 '- node test/run_all.js', :458 '· 확인: node test/run_all.js'
  const fl = body => h.parseChangelog(['## (판 번호 없음, VM 저장소) 시험 (2026-11-20 18:30)'].concat(body).join(NL))[0].files;
  const f1 = fl(['- 변경 없음', '- 확인: node test/run_all.js FAIL 0']); chk('확인 줄에만 run_all.js = files 에 없음', !f1.includes('test/run_all.js') && !f1.some(x => /run_all\.js/.test(x)), JSON.stringify(f1));
  const f2 = fl(['- node test/run_all.js → FAIL 0']); chk('- node 명령 줄에만 run_all.js = files 에 없음', !f2.some(x => /run_all\.js/.test(x)), JSON.stringify(f2));
  const f3 = fl(['- 엔진 쪽 변경 X.md · 확인: node test/run_all.js']); chk("줄 가운데 '· 확인:' 뒤 = 제외, 앞 X.md = 있음", f3.includes('X.md') && !f3.some(x => /run_all\.js/.test(x)), JSON.stringify(f3));
  const f4 = fl(['- 변경: test/run_all.js 에 t_x.js 추가']); chk('변경 줄의 파일 = files 에 있음', f4.includes('test/run_all.js') && f4.includes('t_x.js'), JSON.stringify(f4));
  // 변경 절 종류(개선안 20261122000646_SELF_2): 결함(defect) · 요청(request) · 문구(style)
  const fk = (title, body) => h.fixKindOf(title, body);
  chk('종류: S11 근거 키 = 문구 · 제목 결함 = 결함 · 원인 줄 = 결함 · 승인한 SELF 개선안 = 결함 · 지나가며 적힌 INC id = 요청 · 제목 원인 = 요청 · 인용만 = 요청',
    fk('VMO 자가 보완: x.js 고정 문구 정리', ['- 사용자(11-22): 개선안 20261122230716_SELF 승인(VM 자가진단 S11 S11|x.js)']) === 'style'
    && fk('Y 결함 정정', ['- 사용자: "a"']) === 'defect' && fk('Z 보이게', ['- 사용자: "a"', '- 원인: b']) === 'defect'
    && fk('VMO 자가 보완: 로그 이름', ['- 사용자(11-20): 개선안 20261120064043_SELF 승인(VM 자가진단  ). 근거 = x']) === 'defect'
    && fk('자동 반영 기준', ['- 사용자(11-19): "권장대로"', '- 확인: 20261119205920_INC(R5 판정) 반영 271초']) === 'request'
    && fk('자동 보완 = 같은 원인 묶음', ['- 사용자(11-18): "추천안으로"']) === 'request' && fk('탭 순서 변경', ['- 사용자(11-18): "순서 변경"']) === 'request');
  // 개선안 20261127095034_SELF(L4 원장 20261126001528_VISION 단계 1): 같은 방식 반영(propagate) · 결함 절 고친 파일 구분
  chk('종류: 제목 사용자 지시 R## 같은 문제 = propagate(승인 문구 있어도) · S13|R 근거 키 = propagate · 원인 줄 있으면 defect',
    fk('VMO 자가 보완: 사용자 지시 R130 같은 문제: workbench.js:1494 판정 오류 표시', ['- 사용자(11-26): 개선안 20261126023001_SELF 승인(VM 자가진단 S13 S13|R130|workbench.js)']) === 'propagate'
    && fk('탭 순서', ['- 근거: S13|R138|workbench.js']) === 'propagate'
    && fk('VMO 자가 보완: 사용자 지시 R1 같은 문제: x', ['- 원인: y']) === 'defect', '');
  { const sec = (t, b) => h.parseChangelog([`## (판 번호 없음, VM 저장소) ${t} (2026-11-26 10:00)`].concat(b).join(NL))[0];
    const d1 = sec('집계 결함 정정', ['- 사용자(11-26): "고쳐줘". 하위 세션 S-W 4건(workbench.js, orchestra.js)', '- 원인: orch-ladder.js:55 가 파일 이름을 모두 셈', '- 변경: orch-history.js finishSection', '- 근거: result.json, workbench.js 참고']);
    chk('결함 절 + 변경 줄 = 변경, 원인 줄 파일만 files · 나머지 = mentioned', d1.fix === 'defect' && JSON.stringify(d1.files.sort()) === JSON.stringify(['orch-history.js', 'orch-ladder.js']) && d1.mentioned.includes('result.json') && d1.mentioned.includes('workbench.js'), JSON.stringify([d1.files, d1.mentioned]));
    const d2 = sec('반복 수정 집계 오판 보완', ['- 20261126164321_SELF: 실 CHANGELOG defect: workbench.js 63 → 25, orchestra.js 29 → 10', '- 20261126164033_SELF: orch-history.js 표시 목록']);
    chk("변경 줄 없는 결함 절 = 종전 방식, 'workbench.js 63 → 25' 수치 인용만 뺌", d2.fix === 'defect' && d2.files.includes('orch-history.js') && !d2.files.includes('workbench.js') && d2.mentioned.includes('workbench.js'), JSON.stringify([d2.files, d2.mentioned]));
    const r1 = sec('문구 정리 3파일', ['- 근거: S11 a.js 21건, b.js 5건', '- 변경: 가운뎃점 → 쉼표. a.js meta']);
    chk('결함 아닌 절 = 종전 방식(근거 줄에 적은 고친 파일 유지)', r1.files.includes('a.js') && r1.files.includes('b.js'), JSON.stringify(r1.files)); }
  { const realR = fs.existsSync(path.join(dir, 'CHANGELOG.md')) ? h.parseChangelog(fs.readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8')).filter(c => /사용자 지시 R\d+ 같은 문제/.test(c.title) && c.date >= '2026-11-24' && c.date <= '2026-11-26') : [];
    const bad = realR.filter(c => c.fix !== 'propagate' && !c.unverified.length && !/원인/.test(c.title));
    console.log(`  실 CHANGELOG 11-24~11-26 '사용자 지시 R## 같은 문제' 절 ${realR.length}개 · propagate ${realR.filter(c => c.fix === 'propagate').length}개`);
    chk('실 CHANGELOG 지시 같은 방식 반영 절 = 원인 줄 없는 것 전부 propagate', !realR.length || realR.filter(c => c.fix !== 'propagate').every(c => c.fix === 'defect'), bad.map(c => c.sources[0].line).join(',')); }
  // 실 CHANGELOG.md 의 workbench.js 절 직접 분류(2026-11-23 17:0x, 절 제목 · 사용자 줄 · 원인 줄을 읽고 판정) d 결함, r 요청, s 문구. 키 = 절 제목 앞부분
  const MAN = { d: ["파일 탭 Ctrl+A 보완: VS Code 본체", "프롬프트 붙여넣기 가로 스크롤 제거", "VMO 자가 보완: 단계 소요 통계 키에", "VMO 자가 보완: 실행 끝 기록 단일화", "VMO 자가 보완: 창 종료로 멈춘 실행이", "VMO 자가 보완: 감지기 판정 자료의", "VMO 자가 보완: 재개 기록(chain_pro", "창 다시 로드 뒤 남은 실행 정리 ·", "작업창 체인 보드 — 단계 카드 밖으", "VMO R14 오판으로 재개된 CheckL", "VMO 자가 보완: 중지되거나 끊긴 체인", "VMO 자가 보완: 잠금 파일 시각(at)", "Workbench 에서 재개한 VMW 작업이", "VMO 되돌림 = AI 가 한 편집만 거꾸", "VMO 자가 보완: 체인 끝 기록(step.", "VMO 자가 보완: VMO Events 탭에", "VMO BE · FE Log 켜고 끄기(기본", "VMO 자가 보완: 사용자 지적 감지기 추", "VMO 자가 보완: 하위 프로세스 소멸 뒤", "업무 작업 중지 뒤 체인이 다음 단계를", "VMO 자가 보완: VM 창이 끝날 때 jo", "VMO 자가 보완: VM 작업 로그 이름에", "VMO 자가 보완: R11·R10 사건이 지난", "서버 상태 측정: 측정 중 재호출 때 옛", "VMO 자가 보완: workbench.js 웹뷰", "단계 안 작업 = 하위 단계 표시 · 🧪", "숫자 답 현황판을 턴마다 표시", "단계 수선(🧪 미검증 해소 등) Clau", "Console 탭 HTML 틀 = VS Code", "건수 현황 질문 = VM 이 현황판 HTM", "Source Backup — 폴더 묶음별 add", "Source Backup 실패 보완, 남은 in"],
    s: ["VMO 자가 보완: workbench.js L3222", "VMO 자가 보완: workbench.js L715", "VMO 자가 보완: doc_style.py JS", "VMO 자가 보완: workbench.js L106", "VMO 자가 보완: workbench.js 592", "VMO 자가 보완: workbench.js 83~"],
    r: ["ID 입력칸 = 한글 입력 상태에서도", "파일 탭 보기 모드 Ctrl+A = 그", "실행 룰 A-13(누락 0 안에서", "룰 A-12 검증 쿼리: DB 조회", "작업 중 입력한 프롬프트: 같은 안건", "VMO 창 제목 줄에 VM 사이드바", "프롬프트 여러 줄 입력 자동 줄바꿈", "최종보고 전 쓰지 않는 백그라운드", "VMW 화면 카드에 미검증 건수 표기", "VMO 실행 카드에 미검증 건수 표기", "CheckList 검사기 보완 회차에 미검", "FLOW 글래스모피즘 화면", "Workbench 글래스모피즘 화면", "작업 재개 때 VMO 실행 카드에 전체", "재개 표시: 인자에 따라 단계 안 재개", "작업 재개 = 끊긴 지점부터(R1 VM", "중단된 작업 자동 삭제(설정 vibeMa", "실행 주체 표시 'Claude' → 'AI", "CheckList 한 번 실행으로 미검증 해", "VMO · VMW 에서 화면을 누르면 같은", "창 다시 로드 뒤 작업 재개(VMW · W", "Health 탭 C 안(점검표 + 상세) ·", "VMO 사용자 지적 자가진단(S13) · 중", "VMO 자가 보완: 측정 추가: 에이전트", "VMO 자가 보완: 측정 추가: 7일 집계", "VMO 상황판 '지금 실행 중' 카드에", "업무 작업 내용을 같은 화면 ID 의 W", "VMO 사건: 창 다시 로드로 생긴 사건을", "상황판 A 관제실 · 하단 시간별 흐름", "VMO 자동 반영 하루 상한 해제 · 건너", "VMO 자동 반영 기준을 출처에서 대상으", "VMO 자가 보완 자동 반영 전환 · Cla", "VMO 작업 이력 취합 · VM 자가진단 S", "VMO 창: 명칭 VMO · 반투명 대시보드", "오케스트라 P9·P10: 업무 작업 동시", "오케스트라 P7: 창 없는 체인 실행기", "오케스트라 P4: 에이전트 조치", "오케스트라 P0~P3: 사건 기록 · 서버", "체인 조건부 단계 = 실행이 정해질 때", "실행 중 프롬프트 = 중지 없이 진행 중", "🔎 CheckList 체인 = 1. CheckL", "미검증 해소 = 전체 목록 → 일괄 보완", "Console 탭 HTML 표시, 화면 건수", "CheckList 뒤 미검증 자동 해소", "Status E2E 4종 타일 삭제", "Status · Flow 단계를 파싱부터 완료", "Workbench 상단 탭 순서 Console", "자동 보완 = CheckList 기준으로만:", "DB MODE FE 가이드 = 문장 규칙 19", "Workbench Revision · Task Hi", "Workbench Log·Task Log 탭 통합", "Workbench 탭 이름 Revision His", "Console 보드 반투명", "CheckList 폴더 Doc/CheckList", "AS-IS 실측 메뉴 26개 → 1개", "문장 규칙 3개 — 수식어 금지 · 아는", "사이드바 메뉴 = 모바일 홈 화면형 · 프", "+ 생성·보완 ↔ 정합검증 연결 · 메뉴"] };
  const KN = { d: 'defect', r: 'request', s: 'style' }; const manOf = t => { for (const [k, arr] of Object.entries(MAN)) if (arr.some(p => t.startsWith(p))) return KN[k]; return ''; };
  const realCl = fs.existsSync(path.join(dir, 'CHANGELOG.md')) ? h.parseChangelog(fs.readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8')).filter(c => (!c.date || c.date <= '2026-11-26') && c.files.some(f => path.basename(f) === 'workbench.js')) : [];
  const cmp = { man: { defect: 0, request: 0, style: 0 }, auto: { defect: 0, request: 0, style: 0 }, labeled: 0, unlabeled: 0, miss: [] };
  for (const c of realCl) { const m = manOf(c.title); if (!m) { cmp.unlabeled++; continue; } cmp.labeled++; cmp.man[m]++; cmp.auto[c.fix]++; if (m !== c.fix) cmp.miss.push(`CHANGELOG.md:${c.sources[0].line} 직접 ${m} / 분류 ${c.fix} ${c.title.slice(0, 50)}`); }
  console.log(`  workbench.js 절 ${realCl.length}개 · 직접 분류 표본 ${cmp.labeled}개(표본 밖 ${cmp.unlabeled}) · 직접 ${JSON.stringify(cmp.man)} · 분류 ${JSON.stringify(cmp.auto)} · 어긋남 ${cmp.miss.length}절`);
  for (const m of cmp.miss) console.log(`    어긋난 절: ${m}`);
  // 2026-11-23 17:1x 실측 어긋남 7절(직접 결함 → 분류 요청 3, 직접 요청 → 분류 결함 4). 문구 6절은 일치해야 함
  /* 2026-11-26 개선안 20261126164033_SELF: '- 변경: … 파일 <목록>.' 표시 절은 그 목록만 세어 설명 속 workbench.js 언급 절 5개가 빠짐(96 → 91) */
  chk('실 CHANGELOG workbench.js 표본 90절 이상: 문구 일치 · 어긋남 7절 이하 · 결함 수 차이 3 이하', cmp.labeled >= 90 && cmp.man.style === cmp.auto.style && !cmp.miss.some(m => /style/.test(m)) && cmp.miss.length <= 7 && Math.abs(cmp.man.defect - cmp.auto.defect) <= 3, JSON.stringify({ labeled: cmp.labeled, man: cmp.man, auto: cmp.auto, miss: cmp.miss.length }));
  // 집계: 결함 절만 7일 5회 기준 · 요청, 문구 건수는 따로 · 한 절에 같은 파일 이름 경로만 달리 2번 = 1건
  { const r2 = fs.mkdtempSync(path.join(os.tmpdir(), 'hist2-')); const vm2 = path.join(r2, 'tools', 'VibeManager'); const sec = (i, t, b) => [`## (판 번호 없음, VM 저장소) ${t} (2026-11-2${i % 3} 10:0${i})`].concat(b).join(NL);
    const secs = []; for (let i = 0; i < 5; i++) secs.push(sec(i, `결함 ${i} 정정`, ['- 원인: x', '- 변경: w.js, tools/VibeManager/w.js']));
    for (let i = 0; i < 6; i++) secs.push(sec(i, `요청 ${i}`, ['- 사용자(11-20): "추가"', '- 변경: w.js, r.js']));
    secs.push(sec(1, 'w.js 고정 문구 정리', ['- 사용자: 개선안 20261122230716_SELF 승인(VM 자가진단 S11 S11|w.js)', '- 변경: w.js']));
    for (let i = 0; i < 4; i++) secs.push(sec(i, `결함 ${i} 정정 q`, ['- 원인: y', '- 변경: q.js']));
    mk(path.join(vm2, 'CHANGELOG.md'), secs.join(NL + NL));
    h.init({ paths: () => ({ root: r2, vibeDir: path.join(r2, '.vibe'), extDir: vm2 }), sessionDirs: [], timer: false, refMs: new Date(2026, 10, 23, 12).getTime() }); const s2 = await h.collect();
    const rw = s2.repeatFiles.find(r => r.file === 'w.js');
    chk('집계: w.js 결함 5(경로 중복 1건) · 요청 6 · 문구 1 · count = 결함 · 요청만 6건인 r.js, 결함 4건 q.js 는 없음', rw && rw.count === 5 && rw.defect === 5 && rw.request === 6 && rw.style === 1 && rw.total === 12 && !s2.repeatFiles.some(r => r.file === 'r.js' || r.file === 'q.js'), JSON.stringify(s2.repeatFiles));
    const md2 = fs.readFileSync(path.join(vm2, 'WORKLOG.md'), 'utf8'); chk('정리본: 결함, 요청, 문구 열', /\| w\.js \| 5 \| 6 \| 1 \| 2026-11-17 \| 5\(2026-11-20\) \|/.test(md2) && /최대\(시작일\)/.test(md2), (md2.match(/^\| w\.js.*$/m) || [''])[0]);
    try { fs.rmSync(r2, { recursive: true, force: true }); } catch { } }
  // 개선안 20261130150444_SELF: 예외 원장(tools/Harness/rules/*_ignore.csv) 행 등록은 결함, 요청, 문구, propagate 건수에 넣지 않고 withSrc 만 올림
  { const sumD = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
    const bf = (files, fix) => h._buildStats([{ kind: 'change', fix: fix || 'defect', date: '2026-11-30', files, ask: [], unverified: [] }], [], [], {}).byFile;
    const cnt0 = v => v && v.changes === 0 && v.withSrc === 1 && sumD(v.days) === 0 && Object.values(v.kinds).every(n => n === 0);
    const LG = 'tools/Harness/rules/lockfacts_scan_ignore.csv'; const FL = 'tools/Harness/verify/facts_lockrules.py';
    for (const fix of ['defect', 'request', 'style', 'propagate']) { const b = bf([LG], fix); chk('예외 원장만 고친 절(' + fix + ') = 0건, withSrc 1', cnt0(b['lockfacts_scan_ignore.csv']), JSON.stringify(b)); }
    for (const p of ['facts_scan_ignore.csv', 'tools\\Harness\\rules\\facts_scan_ignore.csv', './tools/Harness/rules/facts_scan_ignore.csv']) { const b = bf([p]); chk('예외 원장 경로 표기 ' + p + ' = 0건', cnt0(b[path.basename(p.replace(/\\/g, '/'))] || b[p]), JSON.stringify(b)); }
    { const b = bf([LG, FL]); chk('예외 원장과 facts_lockrules.py 를 함께 고친 절 = facts_lockrules.py 1건, 원장 0건', b['facts_lockrules.py'].kinds.defect === 1 && cnt0(b['lockfacts_scan_ignore.csv']), JSON.stringify(b)); }
    { const b = bf(['tools/Harness/rules/vmo_work_areas.csv']); chk('vmo_work_areas.csv 만 고친 절 = 1건', b['vmo_work_areas.csv'].kinds.defect === 1 && b['vmo_work_areas.csv'].withSrc === 0, JSON.stringify(b)); }
    { const b = bf(['tools/Docs/x_ignore.csv']); chk('rules 폴더 밖 _ignore.csv = 1건', b['x_ignore.csv'].kinds.defect === 1, JSON.stringify(b)); }
    { const b = bf(['tools/VibeManager/test/t_a.js', 'README.md']); chk('시험 파일 + README 절 = 종전(시험 0, README 1)', b['t_a.js'].withSrc === 1 && b['README.md'].kinds.defect === 1, JSON.stringify(b)); }
    { const b = bf(['tools/VibeManager/test/t_a.js', 'README.md', LG]); chk('시험 파일 + README + 예외 원장 절 = 셋 다 0건(원장은 종전처럼 시험, README 판정의 다른 파일)', ['t_a.js', 'README.md', 'lockfacts_scan_ignore.csv'].every(n => cnt0(b[n])), JSON.stringify(b)); }
    { const b = bf(['tools/VibeManager/test/t_a.js']); chk('시험 파일만 고친 절 = 종전 1건', b['t_a.js'].kinds.defect === 1, JSON.stringify(b)); }
    { const b = bf(['tools/AsisFacts/README.md']); chk('README.md 만 고친 절 = 종전 1건', b['README.md'].kinds.defect === 1, JSON.stringify(b)); } }
  // 개선안 20261205141154_SELF: 되돌림 절은 결함 수에서 뺌(reverted). 같은 approveId 재반영은 파일마다 7일 안 1번(reapplied). 절 형식은 CHANGELOG.md 2026-12-10 05:45~06:11 절
  { const H = '(판 번호 없음, VM 저장소 + 설치 폴더) '; const PID = '20261203170727_SELF';
    const apply = (t, id) => [`## ${H}VMO 자가 보완: 회신 해석 이상 줄 제한 (2026-12-${t})`, `- 사용자(2026-12-${t}): 개선안 ${id} 승인(VM 자가진단 FU FU|20261201112950_SELF). 근거 = verify_query.py answer()`, '- 변경: 이상 줄을 코드별로 나눔. 파일 tools/VibeManager/pack.json.', `- 확인(${t.slice(3)} 실행): 구문 검사 통과.`, '- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 tools/VibeManager/pack.json.bak_20261210_self0559(설치 폴더는 같은 태그).'];
    const revert = (t, id) => [`## ${H}VMO 자가 보완 되돌림: 회신 해석 이상 줄 제한 (2026-12-${t})`, `- 사용자(2026-12-${t}): 개선안 ${id} 되돌리기 실행.`, '- 복원: tools/VibeManager/pack.json. 설치 폴더 복사 0개.'];
    const run = (secs, recs) => { const cl = h.applyRecords(h.parseChangelog(secs.map(s => s.join(NL)).join(NL + NL)), recs || []); return { cl, v: h._buildStats(cl, [], [], { refMs: new Date(2026, 11, 10, 12).getTime() }).byFile['pack.json'] || { kinds: {}, kindDays: { defect: {} } } }; };
    const rec = (s, id, reverted) => ({ head: s[0].slice(3).trim(), id, kind: 'defect', files: ['tools/VibeManager/pack.json'], open: [], reverted });
    { const a1 = apply('10 05:39', PID); const r1 = revert('10 05:45', PID); const a2 = apply('10 06:03', PID);
      const { cl, v } = run([a1, r1, a2], [rec(a1, PID, false), rec(r1, PID, true), rec(a2, PID, false)]);
      chk('같은 approveId 반영, 되돌림, 재반영 3절 = 결함 1, 되돌림 1, 재반영 1, kindDays 처음 날짜만', v.kinds.defect === 1 && v.reverted === 1 && v.reapplied === 1 && JSON.stringify(v.kindDays.defect) === '{"2026-12-10":1}' && cl.filter(c => c.reverted).length === 1, JSON.stringify({ kinds: v.kinds, kd: v.kindDays.defect, rv: v.reverted, ra: v.reapplied })); }
    { const r1 = revert('10 05:45', PID); const { cl, v } = run([r1], [rec(r1, PID, true)]);
      chk('되돌림 절만 있는 기록(reverted:true) = 결함 0', v.kinds.defect === 0 && v.changes === 0 && v.reverted === 1 && cl[0].reverted === true, JSON.stringify({ kinds: v.kinds, rv: v.reverted })); }
    { const { v } = run([revert('10 05:45', PID)]); chk('기록 없는 옛 되돌림 절(제목 자가 보완 되돌림:) = 결함 0', (v.kinds.defect || 0) === 0 && v.reverted === 1, JSON.stringify({ kinds: v.kinds, rv: v.reverted })); }
    { const a1 = apply('01 05:39', PID); const a2 = apply('09 06:03', PID); const { v } = run([a1, a2], [rec(a1, PID, false), rec(a2, PID, false)]);
      chk('같은 approveId 재반영이 7일 넘게 떨어지면 다시 셈 = 결함 2', v.kinds.defect === 2 && v.reapplied === 0, JSON.stringify({ kinds: v.kinds, kd: v.kindDays.defect })); }
    { const a1 = apply('10 05:39', PID); const a2 = apply('10 06:03', '20261203141040_SELF'); const { v } = run([a1, a2], [rec(a1, PID, false), rec(a2, '20261203141040_SELF', false)]);
      chk('다른 approveId 2절 = 결함 2', v.kinds.defect === 2 && v.reapplied === 0, JSON.stringify(v.kinds)); }
    { const hum = t => [`## ${H}pack.json 결함 정정 (2026-12-${t})`, '- 원인: x', '- 변경: tools/VibeManager/pack.json']; const { v } = run([hum('10 05:00'), hum('10 06:00')]);
      chk('approveId 없는 사람 절 2개 = 종전대로 결함 2', v.kinds.defect === 2 && v.reapplied === 0, JSON.stringify(v.kinds)); } }
  // 개선안 20261205141155_SELF: 같은 이름이 폴더가 다른 경로 2곳이면 경로 열쇠. 이름만 적힌 절은 같은 절 경로 파일 폴더에 그 이름 경로가 있으면 그 경로
  { const PA = 'tools/packs/tobe-db/mssql/pack.json'; const PB = 'tools/packs/dev-mode/sp-first/pack.json';
    const sec = (i, files) => [`## (판 번호 없음, VM 저장소 + 설치 폴더) pack.json 결함 정정 ${i} (2026-12-10 0${i}:00)`, '- 원인: x', `- 변경: ${files.join(', ')}`];
    const sb = secs => h._buildStats(h.parseChangelog(secs.map(s => s.join(NL)).join(NL + NL)), [], [], { refMs: new Date(2026, 11, 10, 12).getTime() });
    { const st = sb([1, 2, 3].map(i => sec(i, [PA])).concat([4, 5, 6].map(i => sec(i, [PB])))); const ks = Object.keys(st.byFile).filter(k => /pack\.json$/.test(k)).sort();
      chk('경로가 다른 pack.json 2개 각 3절 = 행 2개, 각 3건, 이름 행 없음', ks.length === 2 && st.byFile[PA].changes === 3 && st.byFile[PB].changes === 3 && !st.byFile['pack.json'], JSON.stringify(ks)); }
    { const st = sb([sec(1, [PA]), sec(2, [PB]), sec(3, ['pack.json', 'tools/packs/tobe-db/mssql/contract.js'])]);
      chk('이름만 적힌 pack.json + 같은 폴더 경로 파일 절 = 그 폴더 경로에 셈(2건)', st.byFile[PA].changes === 2 && st.byFile[PB].changes === 1 && !st.byNameAmbig['pack.json'], JSON.stringify({ a: st.byFile[PA].changes, amb: st.byNameAmbig['pack.json'] })); }
    { const st = sb([sec(1, [PA]), sec(2, [PB]), sec(3, ['pack.json'])]);
      chk('이름만 적힌 pack.json 단독 절 = 경로 행에 넣지 않고 byNameAmbig', st.byFile[PA].changes === 1 && st.byNameAmbig['pack.json'] && st.byNameAmbig['pack.json'].withSrc === 1, JSON.stringify(st.byNameAmbig)); }
    { const st = sb([sec(1, ['tools/VibeManager/orch-improve.js']), sec(2, ['tools/VibeManager/orch-improve.js'])]);
      chk('경로가 1개인 이름 = 종전 이름 열쇠', st.byFile['orch-improve.js'] && st.byFile['orch-improve.js'].changes === 2, JSON.stringify(Object.keys(st.byFile))); } }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
