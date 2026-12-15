// 변경 기록 분류 시험(2026-11-26 개선안 20261126164321_SELF, 20261126164550_SELF, 20261126164030_SELF, 20261126164033_SELF)
//   S13 사용자 지시 규칙 적용 절 = request(원인 줄, 결함 제목이면 defect) · '- 변경: … 파일 <목록>.' 표시가 있으면 그 목록만 고친 파일
//   사용: node test/t_orch_history_kind.js <VibeManager 폴더>
const path = require('path'); const Module = require('module');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => () => { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const h = require(path.join(dir, 'orch-history'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const s13 = ['- 사용자(2026-11-26): 개선안 20261125034940_SELF_3 승인(VM 자가진단 S13 S13|R218|tools/VibeManager/quick.json). 근거 = 규칙 R218 "CheckList 미검증 …"',
  '- 변경: 라벨 문구를 규칙에 맞춤. workbench.js 설명 참고. 파일 tools/VibeManager/quick.json. 대상 밖 변경 2개(다른 작업).', '- 확인(10:00): 시험 통과'];
chk('S13 규칙 적용 절 = propagate(개선안 20261127095034_SELF 전 request)', h.fixKindOf('사용자 지시 R218 같은 문제: quick.json 라벨', s13) === 'propagate');
chk('S13 절이라도 원인 줄이 있으면 defect', h.fixKindOf('사용자 지시 R218 같은 문제', s13.concat(['- 원인: 단계 인자 누락'])) === 'defect');
chk('S13 절이라도 제목에 오류가 있으면 defect', h.fixKindOf('체인 인자 오류 수정', s13) === 'defect');
chk('S13 없는 SELF 승인 절 = defect(종전)', h.fixKindOf('창 종료 기록', ['- 사용자(2026-11-20): 개선안 20261120005942_SELF 승인(VM 자가진단 S5 S5|x)']) === 'defect');
chk('S11 근거 절 = style(종전)', h.fixKindOf('문구', ['- 근거 S11|workbench.js']) === 'style');
const txt = ['## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: 라벨 (2026-11-26 10:00)', ...s13, '',
  '## (판 번호 없음, VM 저장소) 옛 절 (2026-11-20 09:00)', '- 변경: workbench.js 와 orchestra.js 를 고침', ''].join('\n');
const sec = h.parseChangelog(txt);
chk("'파일 <목록>.' 표시 = 그 목록만(설명 속 workbench.js 제외)", JSON.stringify(sec[0].files) === JSON.stringify(['tools/VibeManager/quick.json']), JSON.stringify(sec[0].files));
chk('표시 없는 옛 절 = 종전 방식(문장 속 파일 이름)', sec[1].files.includes('workbench.js') && sec[1].files.includes('orchestra.js'), JSON.stringify(sec[1].files));
chk("'파일 없음.' = 빈 목록", JSON.stringify(h.parseChangelog('## a (2026-11-26 10:00)\n- 변경: x. 파일 없음.\n')[0].files) === '[]');
// 2026-11-30 개선안 20261130063647_SELF: 설명 속 '. 파일 ' 문구가 있는 줄 = 마지막 '. 파일 ' 부터 목록. CHANGELOG.md 줄 원문(facts_scan_ignore.csv 행 추가 절, orch-improve.js changelogSelf 절)
{
  const L1 = String.raw`- 변경: facts_scan_ignore.csv 행 추가: UNRESOLVED,SCP0039,^\{\?arg:pProcedureNm\} .*SCP0039_ValidationMaster\.cs,SP 이름 = 공통코드 MASTER_VALIDATION 조회 결과 SEGMENT5(SCP0039_ValidationMaster.cs:46·:520·:832·:850 → 그리드 PROCEDURE_NAME 칸 → :556·:990) · 원문으로 값 결정 불가,<반영 시각>,VMO 원문 확인. 묶음 c3ab8b80 2행 → 0행(예외 2행), totals.UNRESOLVED 55 그대로. 정규식 칸의 쉼표 없음. 파일 줄바꿈 LF 유지.. 파일 tools/Harness/rules/facts_scan_ignore.csv, Doc/verify/_checker_defects.md, Doc/verify/_ENGINE_MASTER.md, tools/AsisFacts/README.md. 대상 밖 변경 1개(다른 작업).`;
  const L2 = String.raw`- 변경: orch-improve.js changelogSelf. 창 로드 문구는 설치 폴더에 test/ 밖 파일을 복사했거나 복사 실패가 있을 때만 적음. 미확인으로 적을 것이 없으면 '- 미확인:' 줄을 뺌. 되돌림 절도 같은 기준. .bak_<tag> 사본과 바이트가 같은 대상은 파일 목록과 되돌리기 줄에서 빼고 '- 바꾸지 않은 대상 N개' 줄에 개수만 적음. 개선안은 변경 줄 끝에 붙이라고 했으나 대상 밖 변경 문구가 없을 때 orch-history '. 파일 <목록>.' 해석이 깨져 따로 한 줄로 둠. 사본 없는 대상은 남김. 기존 기록은 바꾸지 않음. 파일 tools/VibeManager/orch-improve.js, tools/VibeManager/test/t_orch_improve.js.`;
  const fl = l => h.parseChangelog('## a (2026-11-30 06:00)\n' + l + '\n')[0].files;
  chk("설명 속 '. 파일 줄바꿈' 절 = 마지막 목록 4개", JSON.stringify(fl(L1)) === JSON.stringify(['tools/Harness/rules/facts_scan_ignore.csv', 'Doc/verify/_checker_defects.md', 'Doc/verify/_ENGINE_MASTER.md', 'tools/AsisFacts/README.md']), JSON.stringify(fl(L1)));
  chk("본문 인용 '. 파일 <목록>.' 절 = 마지막 목록 2개", JSON.stringify(fl(L2)) === JSON.stringify(['tools/VibeManager/orch-improve.js', 'tools/VibeManager/test/t_orch_improve.js']), JSON.stringify(fl(L2)));
}
// 2026-11-26 개선안 20261126183040_SELF: 사용자 지적 감지기 추가 절 = request, 동작 수정 절 = defect. 실제 CHANGELOG 절로 확인
{
  const cl = require('fs').readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8'); const all = h.parseChangelog(cl).filter(s => !s.date || s.date <= '2026-11-26'); // 표본 범위 = orch-selfcheck.js CL_SAMPLE_TO(S2 재사용 지문)
  const u29 = all.find(s => /사용자 지적 감지기 추가 U29 asisLiveLogin/.test(s.title));
  const u3 = all.find(s => /U3 조치 없는 열린 사건 판정에서 U3 자신이 올린 R12 사건 제외/.test(s.title));
  chk('실제 절: U29 감지기 추가 = request', u29 && u29.fix === 'request', u29 ? u29.fix : '절 없음');
  chk('실제 절: U3 판정 수정 = defect(종전)', u3 && u3.fix === 'defect', u3 ? u3.fix : '절 없음');
  const det = ['- 사용자(2026-11-26): 개선안 20261126000001_SELF 승인(VM 자가진단 S13 S13|U40).', '- 변경: DETECTORS 에 x 없음 → 추가. 파일 tools/VibeManager/orch-usercheck.js, tools/VibeManager/user_checks.json, tools/VibeManager/test/t_orch_usercheck.js.'];
  chk("'DETECTORS 에 … 없음 → 추가' + 감지기 파일뿐 = request", h.fixKindOf('VMO 자가 보완: 감시 항목', det) === 'request');
  chk('감지기 추가라도 동작 파일이 섞이면 defect', h.fixKindOf('VMO 자가 보완: 감시 항목', [det[0], det[1].replace('tools/VibeManager/user_checks.json', 'tools/VibeManager/orch-agent.js')]) === 'defect');
  chk('감지기 파일만 고쳤어도 추가 표시가 없으면(판정 로직 수정) defect', h.fixKindOf('VMO 자가 보완: 감시 항목 판정 수정', [det[0], '- 변경: 조건 바꿈. 파일 tools/VibeManager/orch-usercheck.js.']) === 'defect');
  const uc = require(path.join(dir, 'orch-usercheck')); const lad = require(path.join(dir, 'orch-ladder'));
  for (const pr of [{ targets: ['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/user_checks.json'] }, { targets: ['tools/VibeManager/orch-agent.js'] }, { sig: 'sn|newdet|x', targets: ['a.js'] }, { kind: 'fix', targets: ['tools/VibeManager/orch-usercheck.js'] }]) {
    if (typeof uc.isDetectorProposal === 'function') chk(`감지기 판정 하나로 맞춤 ${JSON.stringify(pr).slice(0, 60)}`, uc.isDetectorProposal(pr) === (lad.proposalKind(pr) === 'detector'));
  }
}
// 2026-11-26 개선안 20261126183313_SELF: 원본과 같은 절의 시험 파일은 반복 수정 집계에서 세지 않음(withSrc 만), 시험 파일만 고친 절은 셈
{
  const mkC = (files, date) => ({ kind: 'change', fix: 'defect', date, files, ask: [], baks: [], unverified: [], screens: [], sources: [] });
  const days = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25'];
  const ent = days.map(d => mkC(['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/test/t_orch_usercheck.js'], d)).concat([mkC(['tools/VibeManager/test/t_only.js'], '2026-11-25')]);
  { const os = require('os'); const fs = require('fs'); const r0 = fs.mkdtempSync(path.join(os.tmpdir(), 'hk-')); h.init({ paths: () => ({ root: r0, vibeDir: path.join(r0, '.vibe') }), sessionDirs: [] }); }
  const REF = { refMs: new Date(2026, 10, 25, 12).getTime() }; // 개선안 20261130090551_SELF: 최근 7일 기준 시각
  const st = h._buildStats(ent, [], [], Object.assign({}, REF));
  const rf = n => (st.repeatFiles || []).find(r => r.file === n);
  chk('(가) 원본과 함께 고친 시험 파일 = 결함 집계 0(반복 수정 목록에 없음)', !rf('t_orch_usercheck.js'), JSON.stringify(rf('t_orch_usercheck.js')));
  chk('(가) 원본 파일은 종전대로 결함 6', rf('orch-usercheck.js') && rf('orch-usercheck.js').defect === 6, JSON.stringify(rf('orch-usercheck.js')));
  const st1 = h._buildStats([mkC(['tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/test/t_orch_usercheck.js'], '2026-11-25')], [], [], {});
  const b1 = st1.byFile['t_orch_usercheck.js'] || {}; const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  chk('(가) 절 1건: t_orch_usercheck.js kindDays.defect 합 0, withSrc 1', sum((b1.kindDays || {}).defect) === 0 && b1.withSrc === 1, JSON.stringify(b1));
  const st1b = h._buildStats([mkC(['tools/VibeManager/test/t_orch_usercheck.js'], '2026-11-25')], [], [], {});
  chk('(나) 절 1건: 시험 파일만이면 defect 1', sum(((st1b.byFile['t_orch_usercheck.js'] || {}).kindDays || {}).defect) === 1, JSON.stringify(st1b.byFile['t_orch_usercheck.js']));
  const st2 = h._buildStats(days.map(d => mkC(['tools/VibeManager/test/t_only.js'], d)), [], [], Object.assign({}, REF));
  chk('(나) 시험 파일만 고친 절 = 종전대로 셈(결함 6)', (st2.repeatFiles || []).some(r => r.file === 't_only.js' && r.defect === 6), JSON.stringify(st2.repeatFiles));
  // 개선안 20261126190703_SELF: 측정 산출물 경로는 집계에서 뺌, 경로 없는 같은 이름은 종전
  const st3 = h._buildStats(days.map(d => mkC(['tools/VibeManager/orch-improve.js', 'Doc/verify/SCP0005/verify_ledger.csv', 'Doc/e2e/results/SCP0005/x.json', 'Doc\\verify\\_llm_usage.csv'], d)).concat(days.map(d => mkC(['verify_ledger2.csv'], d))), [], [], Object.assign({}, REF));
  const n3 = (st3.repeatFiles || []).map(r => r.file);
  chk('측정 산출물(Doc/verify, Doc/e2e/results, 역슬래시 경로 포함) = 집계 안 함', !n3.includes('verify_ledger.csv') && !n3.includes('x.json') && !n3.includes('_llm_usage.csv') && n3.includes('orch-improve.js'), JSON.stringify(n3));
  chk('경로 없는 이름 = 종전대로 셈', n3.includes('verify_ledger2.csv'), JSON.stringify(n3));
  // 개선안 20261130063642_SELF: 원본과 같은 절의 README.md 는 세지 않음(withSrc 만), README.md 만 고친 절은 셈
  const st4 = h._buildStats(days.map(d => mkC(['tools/AsisFacts/Link.cs', 'tools/AsisFacts/README.md'], d)), [], [], Object.assign({}, REF));
  const f4 = n => (st4.repeatFiles || []).find(r => r.file === n); const b4 = st4.byFile['README.md'] || {};
  chk('원본과 함께 고친 README.md = 반복 수정 목록에 없음(결함 0, withSrc 6)', !f4('README.md') && sum((b4.kindDays || {}).defect) === 0 && b4.withSrc === 6, JSON.stringify(b4));
  chk('README.md 와 함께 고친 원본 = 종전대로 결함 6', f4('Link.cs') && f4('Link.cs').defect === 6, JSON.stringify(f4('Link.cs')));
  const st5 = h._buildStats(days.map(d => mkC(['tools/AsisFacts/README.md'], d)), [], [], Object.assign({}, REF));
  chk('README.md 만 고친 절 = 종전대로 셈(결함 6)', (st5.repeatFiles || []).some(r => r.file === 'README.md' && r.defect === 6), JSON.stringify(st5.repeatFiles));
}
// 개선안 20261130090916_SELF: 승인된 안의 서명이 sn|newdet 인 감지기 추가 절 = request. 표본 = 실 CHANGELOG 2026-11-20 절 8건(승인 안 id)
{
  const fs = require('fs'); const IDS = ['20261120114810_SELF', '20261120114810_SELF_2', '20261120125736_SELF', '20261120151817_SELF', '20261120151817_SELF_2', '20261120162317_SELF', '20261120172524_SELF', '20261120172524_SELF_2'];
  const s8 = (id, extra) => `## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: 사용자 지적 감지기 추가 (2026-11-20 12:00)\n- 사용자(2026-11-20): 개선안 ${id} 승인(VM 자가진단 S13 S13|newdet). 근거 = x\n- 변경: DETECTORS 에 a 없음 → 추가. 파일 tools/VibeManager/orch-usercheck.js, tools/VibeManager/orch-watch.js.\n${extra || ''}`;
  const one = (txt, rp) => h.applyProposalKind(h.parseChangelog(txt), rp)[0].fix; const ND = id => ({ id, sig: 'sn|newdet|x' });
  chk('감지기 추가 ① fixKindOf 만 = defect(종전)', h.parseChangelog(s8(IDS[0]))[0].fix === 'defect');
  chk('감지기 추가 ② 승인 안 서명 sn|newdet 8건 = request', IDS.every(id => one(s8(id), x => (x === id ? ND(x) : null)) === 'request'));
  chk('감지기 추가 ③ 다른 서명(un token expired warn, kind detector) = defect 유지', one(s8('20261128055551_SELF'), () => ({ kind: 'detector', sig: 'un token expired warn' })) === 'defect');
  chk('감지기 추가 ④ 기록 없음, 읽기 예외 = 종전 값', one(s8(IDS[0]), () => null) === 'defect' && one(s8(IDS[0]), () => { throw new Error('x'); }) === 'defect');
  chk("감지기 추가 ⑤ '- 원인' 줄이 있는 절 = defect", one(s8(IDS[0], '- 원인: 판정 시각 오류\n'), ND) === 'defect');
  chk('감지기 추가 ⑥ 본문에 지나가며 적은 id 는 보지 않음', one(`## 감지 오류 (2026-11-20 12:00)\n- 변경: 개선안 ${IDS[0]} 승인 뒤 표시를 고침\n`, ND) === 'defect');
  const cf = path.join(dir, 'CHANGELOG.md'); if (fs.existsSync(cf)) { const real = h.parseChangelog(fs.readFileSync(cf, 'utf8')); const r8 = real.filter(c => IDS.includes(c.approveId)); chk('감지기 추가 ⑦ 실 CHANGELOG 8절 = 승인 줄 id 읽음, 적용 뒤 request', r8.length === 0 || (r8.length === 8 && h.applyProposalKind(r8, ND).every(c => c.fix === 'request')), r8.map(c => c.approveId).join(',')); }
}
// 개선안 20261130090551_SELF: 반복 수정 = 집계 시각 기준 최근 7일. 일자별 건수 = stats.json kindDays.defect(2026-11-30 08:34:50)
{
  const DD = { 'workbench.js': { 17: 2, 18: 5, 19: 4, 20: 12, 21: 2, 22: 2, 23: 4, 25: 3, 26: 2, 27: 2 }, 'orch-watch.js': { 19: 2, 20: 8, 22: 1, 26: 3 }, 'job-runner.js': { 20: 7, 22: 1, 23: 1, 25: 1, 27: 1 }, 'user_checks.json': { 20: 8 }, 'orch-selfcheck.js': { 20: 2, 22: 1, 23: 1, 26: 4, 27: 4, 29: 3 } };
  const mk = (f, date, fix) => ({ kind: 'change', fix: fix || 'defect', date, files: [f], ask: [], baks: [], unverified: [], screens: [], sources: [] }); const ent = [];
  for (const [f, o] of Object.entries(DD)) for (const [d, n] of Object.entries(o)) for (let i = 0; i < n; i++) ent.push(mk(f, `2026-11-${d}`));
  for (let i = 0; i < 9; i++) ent.push(mk('nodate.js', '')); for (let i = 0; i < 3; i++) { ent.push(mk('workbench.js', '2026-11-30', 'request')); ent.push(mk('workbench.js', '2026-11-18', 'request')); } ent.push(mk('workbench.js', '2026-12-01'));
  const at = (y, m, d, hh) => h._buildStats(ent, [], [], { refMs: new Date(y, m - 1, d, hh, 0).getTime() }); const s = at(2026, 11, 30, 12); const f = (x, n) => x.repeatFiles.find(r => r.file === n); const w = f(s, 'workbench.js');
  chk('최근 7일 ① workbench.js 결함 7, 시작 11-24, 최대 31(11-17), 요청 3(11-18 절, 뒤 일자 절은 안 셈)', w && w.count === 7 && w.defect === 7 && w.from === '2026-11-24' && w.peak === 31 && w.peakFrom === '2026-11-17' && w.request === 3 && w.all === 10, JSON.stringify(w));
  chk('최근 7일 ② orch-watch(3), job-runner(2), user_checks(0), 일자 없는 절 = 목록에 없음', !f(s, 'orch-watch.js') && !f(s, 'job-runner.js') && !f(s, 'user_checks.json') && !f(s, 'nodate.js'), JSON.stringify(s.repeatFiles.map(r => r.file)));
  chk('최근 7일 ③ orch-selfcheck.js = 11건 남음', f(s, 'orch-selfcheck.js') && f(s, 'orch-selfcheck.js').defect === 11);
  chk('최근 7일 ④ 기준일 12-10 = workbench.js 목록에 없음, byFile 전체 횟수는 같음', !f(at(2026, 12, 10, 12), 'workbench.js') && at(2026, 12, 10, 12).byFile['workbench.js'].changes === s.byFile['workbench.js'].changes);
  chk('최근 7일 ⑤ 기준 시각 0시, 23시 = 같은 구간', f(at(2026, 11, 30, 0), 'workbench.js').defect === 7 && f(at(2026, 11, 30, 23), 'workbench.js').defect === 7);
}
// 2026-11-26 개선안 20261126234153_SELF: VMO 승인, 되돌리기 기록 줄의 인용은 같은 지시 집계에서 빼고 ruleAsk 에 둠. 사람이 입력한 '사용자(…): "…"' 줄은 종전대로 셈
{
  const rule = (d, id) => `## (판 번호 없음, VM 저장소) VMO 자가 보완: 규칙 적용 (${d} 10:00)\n- 사용자(${d}): 개선안 ${id} 승인(VM 자가진단 S13 S13|R83|x.js). 근거 = 규칙 R83 "산출물 폴더 경로는 설정 1곳에 두고 소스에 경로를 따로 적지 않음"\n- 사용자(${d}): 개선안 ${id} 되돌리기 실행. 원래 지시 "산출물 폴더 경로는 설정 1곳에 두고 소스에 경로를 따로 적지 않음"\n`;
  const secR = h.parseChangelog(rule('2026-11-25', '20261125000001_SELF') + rule('2026-11-26', '20261126000002_SELF'));
  const stR = h._buildStats(secR, [], [], {});
  chk('승인, 되돌리기 기록 줄 2절 = 같은 지시 0건(ruleAsk 에 따로 둠)', stR.repeatAsks.length === 0 && secR[0].ask.length === 0 && secR[0].ruleAsk.length === 2, JSON.stringify({ ra: stR.repeatAsks, ask: secR[0].ask, ruleAsk: secR[0].ruleAsk }));
  const user = d => `## 사용자 요청 반영 (${d} 11:00)\n- 사용자(${d} 10:50): "계속 개선항목 찾아서 진행해주세요"\n- 변경: x\n`;
  const stU = h._buildStats(h.parseChangelog(user('2026-11-25') + user('2026-11-26')), [], [], {});
  chk('사람이 입력한 인용 2절 = 같은 지시 1건(count 2)', stU.repeatAsks.length === 1 && stU.repeatAsks[0].count === 2, JSON.stringify(stU.repeatAsks));
}
// 개선안 20261130115502_SELF: 기록 파일(cl_records.jsonl) 값이 글 해석보다 먼저. 표본 = CHANGELOG 절 원문('- 되돌리기' 줄은 앞 60자)
{
  const SEC = {
    A0709: [
      "## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: 변경 기록 파일 목록 해석: 변경 설명 속 '. 파일 ' 문구부터 잘라 앞 문장이 파일 이름으로 들어가는 결함 (2026-11-30 07:09)",
      "- 사용자(2026-11-30): 개선안 20261130063647_SELF 승인(VM 자가진단 S9 S9|file|facts_scan_ignore.csv). 근거 = orch-history.js:105, :153 정규식 /\\.\\s파일 (.+?)\\.(?:\\s대상 밖 변경|\\s*$)/ 가 첫 '. 파일 ' 부터 잡음. CHANGELOG.md:253 '파일 줄바꿈 LF 유지.. 파일 tools/Harness/rules/facts_scan_ignore.csv, …', CHANGELOG.md:340 본문 인용 \"'. 파일 <목록>.'\" 때문. worklog.jsonl files 첫 값 = '줄바꿈 LF 유지.. 파일 tools/Harness/rules/facts_scan_ignore.csv', '<목록>.\\' 해석이 깨져 … 파일 tools/VibeManager/orch-improve.js'(grep 실측 2건). 경로가 깨져 test/, Doc/verify/ 경로 판정(orch",
      "- 변경: 변경 전: 줄의 첫 '. 파일 ' 부터 목록으로 봄. 변경 후: 두 곳 모두 줄의 마지막 '. 파일 ' 부터 목록으로 봄(/^.*\\.\\s파일 (.+?)\\.(?:\\s대상 밖 변경|\\s*$)/). 표시 없는 줄과 '파일 없음.' 은 종전대로. 파일 tools/VibeManager/orch-history.js, tools/VibeManager/test/t_orch_history_kind.js, tools/VibeManager/test/t_fs_retry.js, tools/VibeManager/test/t_orch_histauto.js, tools/VibeManager/test/t_orch_history.js, tools/VibeManager/test/t_orch_improve.js, tools/VibeManager/test/t_orch_ladder_recur_time.js, tools/VibeManager/test/t_orch_selfcheck.js, tools/VibeManager/test/t_orch_usercheck.js, tools/VibeManager/test/t_orch_userrule.js, tools/VibeManager/test/t_s6_group.js.",
      "- 확인(07:09 실행): 구문 검사 50개 파일 통과, 시험 132/132개 파일 통과(PASS 2394, FAIL 0), 정의 정합 통과, 문장 규칙 위반 0 → 0. 개선안 확인: 2026-11-30 07:02:56~07:03:36. v1 종전 시험 ALL PASS → 추가 2건 FAIL(코드 수정 전) → PASS 31줄 ALL PASS. v2 'sections 757 bad 2' → 'sections 757 bad 0', diff 2. node --check orch-history.js 오류 없음. doc_style.py orch-history.js --quiet: '문장 43 | 위반 0' → '문장 43 | 위반 0'. 두 파일 CR 0 → 0. run_all.js 미실행(출력 파일 쓰기 승인 필요, ",
      "- 미확인: VS Code 실화면(창 다시 로드 필요).",
      "- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 tools/VibeManager/orch-hist",
    ].join('\n') + '\n',
    A0910: [
      "## (판 번호 없음, VM 저장소 + 설치 폴더) S-Y 세션: VMO 자동 절의 승인 줄과 변경 줄을 남은 일로 세던 오판 (2026-11-30 09:10)",
      "- 사용자(2026-11-30): \"계속 개선항목 찾아서 진행\"",
      "- 근거: 자가진단 S6(08:54 result.json)에 VMO 자동 절의 승인 줄 문장이 남은 일로 들어 있음. orch-improve.js:753~754 는 승인 줄에 개선안 evidence, 변경 줄에 before_after 를 옮겨 적음. 두 줄은 반영 전 상태와 계획임.",
      "- 변경: 제목이 'VMO 자가 보완' 으로 시작하고 자동 승인 줄이 있는 절은 승인 줄과 변경 줄을 세지 않음. 확인 줄, 남은 일 줄, 되돌리기 실행 줄, 사람이 쓴 절은 종전대로 셈. 파일 orch-history.js, test/t_orch_history.js.",
      "- 확인(09:02~09:10 실행): CHANGELOG 762절 전후 비교 852 → 829, 빠진 23문장을 읽어 evidence, before_after 원문임을 확인, 새로 생긴 문장 0. t_orch_history.js 41건 ALL PASS(4건 추가). run_all 132/132개 파일, PASS 2422, FAIL 0. 설치 폴더 orch-history.js 복사 후 cmp 일치.",
      "- 미확인: 열린 VM 창의 이력 수집과 S6 건수(창 다시 로드 필요).",
      "- 되돌리기: orch-history.js.bak_20261130_sy0905, test/t_orch_his",
    ].join('\n') + '\n',
    A2353: [
      "## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: 반복 지시 집계에서 VMO 승인, 되돌리기 기록 줄의 인용은 사용자 지시로 세지 않음 (2026-11-26 23:53)",
      "- 사용자(2026-11-26): 개선안 20261126234153_SELF 승인(VM 자가진단 S9 S9|ask|e476ad881e). 근거 = diag_in S9 '같은 지시 13건' S9|ask|e476ad881e, S9|ask|733486eb1f, 5건 S9|ask|bc5a5b1d5a, S9|ask|78ecb614b3, S9|ask|b2ae65dc75, S9|ask|7012e7ef7d. tools/VibeManager/orch-improve.js:556 이 자동 반영 기록을 '- 사용자(일자): 개선안 <id> 승인(VM 자가진단 …). 근거 = <evidence>' 로 씀. evidence 안에 규칙 문구와 '원래 지시' 따옴표 인용이 있음. tools/VibeManager/orch-history.js:125 가 '사용자'로 시작하는 줄의 따옴표 인용을 전부 ask 로 넣음. 실례 CHANGELOG.md:1029, 1045, 1059, 110",
      "- 변경: 변경 전: finishSection 이 '사용자(…): 개선안 <id> 승인' 줄과 '개선안 <id> 되돌리기 실행' 줄의 인용도 ask 로 넣음 → 규칙 적용 절 수만큼 '같은 지시'로 셈. 변경 후: /^사용자[^:]*:\\s*개선안 \\S+ (승인|되돌리기 실행)/ 에 맞는 줄은 ask 에 넣지 않음. 표시용으로 ruleAsk 필드에 따로 둠. 사람이 입력한 '사용자(…): \"…\"' 줄은 종전대로 셈. 시험 t_orch_history_kind.js 에 승인 기록 줄 2절 → repeatAsks 0건, 실제 사용자 인용 2절 → 1건(count 2) 표본 추가. 파일 tools/VibeManager/orch-history.js, tools/VibeManager/test/t_orch_history_kind.js, tools/VibeManager/test/t_fs_retry.js, tools/VibeManager/test/t_orch_histauto.js, tools/VibeManager/test/t_orch_history.js, tools/VibeManager/test/t_orch_ladder_recur_time.js, tools/VibeManager/test/t_orch_selfcheck.js, tools/VibeManager/test/t_orch_usercheck.js, tools/VibeManager/test/t_orch_userrule.js, tools/VibeManager/test/t_s6_group.js. 대상 밖 변경 6개(다른 작업).",
      "- 확인(23:53 실행): 구문 검사 46개 파일 통과, 시험 115/115개 파일 통과(PASS 1956, FAIL 0), 정의 정합 통과, 문장 규칙 위반 0 → 0. 개선안 확인: 2026-11-26 23:4x 실행. repeatAsks 40건(상위 40 잘림, 상위 13,13,10) → 6건(10,6,4,2,2,2). 두 인용 항목 빠짐, '계속 개선항목 찾아서 진행해주세요' count 10 → 10. t_orch_history_kind.js PASS 24 → 26, ALL PASS. node --check orch-history.js, t_orch_history_kind.js → SYNTAX_OK. python tools/Docs/doc_style.py tools/VibeManager/orch-histor",
      "- 미확인: VS Code 실화면(창 다시 로드 필요).",
      "- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 tools/VibeManager/orch-hist",
    ].join('\n') + '\n',
    A1019: [
      "## (판 번호 없음, VM 저장소 + 설치 폴더) S-Z 11차: 변경 절 종류에 같은 방식 반영(propagate) 추가, 결함 절 고친 파일 구분 (2026-11-27 10:19)",
      "- 조정 세션 요청(2026-11-27 10:07): 개선안 20261127095034_SELF(L4 원장 20261126001528_VISION 단계 1) 직접 반영. VMO 반영 실패(10:06:16 'Claude exit 1')의 원인 = events.jsonl claude.end stoppedBy 'VS Code 종료', ms_run 9548, 10:06:15 새 창 로드 pid 48636. 개선안 내용과 무관.",
      "- 변경: orch-history.js fixKindOf 에 propagate 추가. 제목 '사용자 지시 R<번호> 같은 문제' 또는 본문 'S13|R<번호>|' 근거 키 = propagate, '- 원인' 줄이 있으면 defect. finishSection 은 결함 절에 '- 변경' 줄이 있으면 '- 변경', '- 원인', 파일 이름으로 시작하는 줄의 파일만 files 로 셈. '- 변경' 줄이 없는 절은 종전 방식에서 '<파일> 63 → 25' 수치 인용만 뺌. 나머지 이름은 mentioned. 집계 kinds, kindDays, repeatFiles 에 propagate. orch-ladder.js L3 edits 제목에 '지시 같은 방식 반영 N건(표시만)'. .claude/skills/vmo-diagnosis-ladder/SKILL.md L3 올림 조건에 결함 절만 센다는 줄. 파일 tools/VibeManager/orch-history.js, tools/VibeManager/orch-ladder.js, .claude/skills/vmo-diagnosis-ladder/SKILL.md, tools/VibeManager/test/t_orch_history.js, tools/VibeManager/test/t_orch_history_kind.js.",
      "- 확인(10:10~10:19 실행): 실 CHANGELOG 11-24~11-26 workbench.js 가 고친 파일인 절 종전 33개(request 27, defect 6) → 32개(request 14, propagate 13, defect 5). 결함 5절 직접 읽음: 10:06 판 기준 L438, L959, L1332, L1340 은 '- 변경' 줄에 workbench.js, L724 는 '- 원인' 줄 workbench.js:1483. 빠진 L386 은 수치 인용(workbench.js 63 → 25)뿐. 개념 문서의 'propagate 17, 결함 4' 와 다름(문서 작성 때 CHANGELOG 판과 줄 번호가 다르고, L724 원인 줄을 결함으로 셈). 전체 604절 중 files 가 바뀐 절 7개(결과 파일, 승인 유지 목록, 수치 인용). 파일별 7일 결함 최대 건수 workbench.js 31 → 31(최대 구간이 11-24 전), orchestra.js 11 → 10. t_orch_history.js ALL PASS 34, t_orch_history_kind.js ALL PASS, t_orch_ladder.js ALL PASS. run_all.js 'ALL OK 파일 116/116 PASS 1970 FAIL 0'. doc_style.py orch-history.js, orch-ladder.js 위반 0 → 0. 제어 문자 0x08 0건.",
      "- 미확인: VS Code 실화면(창 다시 로드 필요). L4 올림 변경은 단계 3, recurSig 저장은 단계 2.",
      "- 되돌리기: tools/VibeManager/orch-history.js, orch-ladder.js, t",
    ].join('\n') + '\n',
    A0918: [
      "## (판 번호 없음, VM 저장소 + 설치 폴더) S-Z 세션 32차: 반복 수정 집계와 진단 사다리, 개선안 상태 판정(개선안 4건) (2026-11-30 09:18)",
      "- 사용자(2026-11-30): \"계속 개선항목 찾아서 진행해줘\"",
      "- 원인: 개선안 20261130090551_SELF: 반복 수정 건수가 전체 기간에서 가장 큰 7일 합이라 지난 값이 남음(workbench.js 31, 최근 7일 7). 20261130090553_SELF: 앞선 진단 뒤 새 결함이 2건인데 24시간 간격만 보고 다시 진단함(L3|edits|workbench.js 11-30). 20261130090916_SELF: 2026-11-20 감지기 추가 8절이 파일 목록 때문에 결함으로 셈. 20261130090917_SELF: 대체 안 따라가기 식이 4곳, 사람 판단 대기 조건이 감지기마다 다름.",
      "- 변경: orch-history.js repeatFiles 의 count, defect, request, style, propagate, all = 집계 시각 기준 최근 7일. 종전 최대값은 peak, peakFrom 으로 WORKLOG.md 표에 표시. applyProposalKind 가 승인 줄의 안 서명이 'sn|newdet' 이고 원인 줄이 없는 절을 request 로 둠. orch-ladder.js update 는 앞선 진단 일자 다음 날부터의 결함 절이 l3FileEditsMin(4) 미만이면 대기('새 결함 N건(기준 4)'). 신규 orch-propstate.js lastOf, stateOf 를 orch-usercheck.js(U11, U21), orch-ladder.js, orch-worklist.js 가 같이 씀. U21 은 사람 판단 대기 안의 실패를 빼고 건수를 적음. 파일 tools/VibeManager/orch-history.js, tools/VibeManager/orch-ladder.js, tools/VibeManager/orch-propstate.js, tools/VibeManager/orch-usercheck.js, tools/VibeManager/orch-worklist.js, tools/VibeManager/test/t_orch_history.js, tools/VibeManager/test/t_orch_history_kind.js, tools/VibeManager/test/t_orch_ladder.js, tools/VibeManager/test/t_orch_usercheck.js, tools/VibeManager/test/t_orch_propstate.js.",
      "- 확인(09:17 실행): 시험 133/133개 파일 통과(PASS 2465, FAIL 0), 339.2초(09:11:57~09:17:37). 실 CHANGELOG 로 잰 값(09:12:00, 읽기만): 반복 수정 목록 20 → 11개, workbench.js 31 → 7, 11-20 결함 orch-usercheck.js 13 → 5, user_checks.json 8 → 0. 실 개선안 20261126153056_SELF 상태 = hold. 옛 코드에서 새 시험 FAIL: t_orch_ladder.js 2건, t_orch_history_kind.js 최근 7일 5건, t_orch_usercheck.js 2건. 문장 검사 위반 0.",
      "- 미확인: 다음 이력 수집 뒤 stats.json 값과 S9 표시. 다음 진단 사다리 회차의 대기 표시.",
      "- 되돌리기: orch-ladder.js, test/t_orch_ladder.js 는 .bak_2026113",
    ].join('\n') + '\n',
  };
  const fs = require('fs'); const has = typeof h.applyRecords === 'function' && typeof h.fixKindOfProposal === 'function'; const J = JSON.stringify;
  const headOf = t => t.split('\n')[0].slice(3).trim(); const F = ['tools/VibeManager/orch-history.js', 'tools/VibeManager/test/t_orch_history_kind.js']; const OPEN = ['VS Code 실화면(창 다시 로드 필요).'];
  const run = (t, r) => (has ? h.applyRecords(h.parseChangelog(t), [Object.assign({ head: headOf(t), files: F, open: OPEN, reverted: false }, r)])[0] : {});
  const same = (c, fix, un) => c.fix === fix && J(c.files) === J(F) && J(c.unverified) === J(un || OPEN) && J(c.ask) === '[]';
  const show = c => J({ fix: c.fix, files: c.files, unverified: c.unverified, ask: c.ask });
  { const c = run(SEC.A0709, { id: '20261130063647_SELF', kind: 'defect' }); const conf = h.parseChangelog(SEC.A0709)[0].unverified.filter(u => /run_all\.js 미실행/.test(u));
    chk("기록 ① 11-30 07:09('. 파일 ' 설명) 절 = 기록 값, '- 확인' 줄 남은 일은 종전 값", same(c, 'defect', [...conf, ...OPEN]), show(c)); }
  { const c = run(SEC.A0910, { kind: 'defect' }); chk('기록 ② 11-30 09:10 절(미확인 줄, ask) = 기록 값', same(c, 'defect'), show(c));
    const auto = `## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: 표본 (2026-11-30 09:10)\n- 사용자(2026-11-30 09:10): 개선안 20261130090000_SELF 승인(VM 자가진단 S6 S6|x). 근거 = 남은 일 3건 미확인. 'x' 미실행.\n- 변경: 반영 전 미측정. 확인은 미실행. 파일 a.js.\n- 확인(09:10 실행): 통과. 창 로드 뒤 값 미측정.\n- 미확인: 옛 문구.\n`;
    const d = run(auto, { id: '20261130090000_SELF', kind: 'defect' }); chk("기록 ② 자동 절: 승인 줄, 변경 줄의 미확인 낱말은 안 셈, '- 확인' 줄 남은 일 1건은 남음", same(d, 'defect', ['창 로드 뒤 값 미측정.', ...OPEN]), show(d)); }
  { const c = run(SEC.A2353, { id: '20261126234153_SELF', kind: 'defect' }); chk('기록 ③ 11-26 23:53(인용) 절 = 기록 값, ask 0건', same(c, 'defect'), show(c)); }
  { const c = run(SEC.A1019, { kind: 'propagate' }); chk('기록 ④ 11-27 10:19(S13 전파) 절 = propagate', same(c, 'propagate'), show(c));
    const t = "## (판 번호 없음) VMO 자가 보완: 결함 문구와 오판 표시 정리 (2026-11-30 10:00)\n- 사용자(2026-11-30): 개선안 20261130000001_SELF 승인(VM 자가진단 S13 S13|R12|x.js). 근거 = x\n- 변경: y. 파일 x.js.\n";
    const d = run(t, { id: '20261130000001_SELF', kind: 'propagate' }); chk("기록 ④ 제목에 '결함', '오판' 이 든 S13 안 = propagate(글 해석은 defect)", h.parseChangelog(t)[0].fix === 'defect' && same(d, 'propagate'), show(d)); }
  { const c = run(SEC.A0918, { kind: 'request' }); chk("기록 ⑤ 11-30 09:18(newdet, '- 원인' 줄 있음) 절 = request", same(c, 'request'), show(c)); }
  { const p0 = h.parseChangelog(Object.values(SEC).join('\n')); const c = has ? h.applyRecords(h.parseChangelog(Object.values(SEC).join('\n')), [{ head: '다른 제목', id: 'x', kind: 'style', files: ['z.js'], open: [] }]) : [];
    chk('기록 ⑥ 제목이 다른 기록, 기록 없음 = 종전 해석 그대로', has && J(c) === J(p0) && J(h.applyRecords(h.parseChangelog(SEC.A0709), [])) === J(h.parseChangelog(SEC.A0709)) && c.length === 5);
    const c2 = run(SEC.A0709, { id: '20991231000000_SELF', kind: 'style' }); chk('기록 ⑥ 제목이 같아도 승인 줄 id 가 다르면 쓰지 않음', has && J(c2) === J(h.parseChangelog(SEC.A0709)[0]));
    chk('기록 ⑥ worklog.jsonl 에 쓰는 항목 이름은 종전과 같음(제목 글, 확인 줄 몫은 안 씀)', has && !('_src' in JSON.parse(J(p0[0]))) && !!p0[0]._src); }
  { const okGate = '## (판 번호 없음) VMO 자가 보완: 게이트 (2026-11-30 10:00)\n- 확인(10:00 실행): 시험 133/133개 파일 통과(PASS 2465, FAIL 0).\n';
    const c = run(okGate, { kind: 'defect', open: ['반영 뒤 확인 1건: node tools/VibeManager/test/run_all.js 미실행.', '반영 뒤 확인 1건: 미확인.', '화면 표시 확인.'] });
    chk('기록 ⑦ open 에도 run_all 만 남은 조각, 빈 묶음 거르기', J(c.unverified) === J(['화면 표시 확인.']), J(c.unverified)); }
  { const k = p => (has ? h.fixKindOfProposal(p) : '');
    chk('기록 ⑧ 종류 = 개선안으로 정함', k({ id: '20261130000001_SELF', selfKey: 'S11|workbench.js' }) === 'style' && k({ id: '20261130000001_SELF', selfKey: 'S13|R218|x.js', title: '결함 오판' }) === 'propagate' && k({ id: '20261130000001_SELF', selfKey: 'S13|newdet', sig: 'sn|newdet|x' }) === 'request' && k({ id: '20261130000001_SELF_2', selfKey: 'S9|x' }) === 'defect' && k({ id: '20261130000001_INC' }) === 'defect' && k({ id: '20261130000001_VISION' }) === 'request' && k({ id: '20261121100245_REVIEW', title: '결함 수정' }) === 'request'); }
  { const os = require('os'); const r0 = fs.mkdtempSync(path.join(os.tmpdir(), 'hkr-')); const vb = path.join(r0, '.vibe'); const W = (rel, s) => { const f = path.join(r0, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
    W('.vibe/orch/history/cl_records.jsonl', '깨진 줄\n' + J({ head: headOf(SEC.A0709), id: '20261130063647_SELF', kind: 'request', files: F, open: [], reverted: false }) + '\n');
    h.init({ paths: () => ({ root: r0, vibeDir: vb }), sessionDirs: [], writeMd: false, timer: false });
    const src = fs.readFileSync(path.join(dir, 'orch-history.js'), 'utf8');
    chk('기록 ⑨ 기록 파일 읽기: 깨진 줄은 건너뜀, collect 는 applyProposalKind 뒤에 applyRecords', has && h.readRecords().length === 1 && /applyRecords\(applyProposalKind\(parseChangelog\(/.test(src));
    // 개선안 20261210040501_SELF: 원 파일 뒤에 1년 안 날짜 파일을 이어 읽음. 2년 전 날짜 파일은 뺌
    { const d = new Date(); const y = (n => n.getFullYear() * 10000 + (n.getMonth() + 1) * 100 + n.getDate())(d); W('.vibe/orch/history/cl_records_' + y + '.jsonl', J({ head: '오늘', id: 'a', kind: 'style' }) + '\n'); W('.vibe/orch/history/cl_records_' + (y - 20000) + '.jsonl', J({ head: '2년 전', id: 'b', kind: 'style' }) + '\n');
      const hs = h.readRecords().map(r => r.head); chk('기록 ⑩ 원 파일 + 최근 날짜 파일, 2년 전 파일 뺌', hs.length === 2 && hs[0] === headOf(SEC.A0709) && hs[1] === '오늘', hs.join('|')); }
    try { fs.rmSync(r0, { recursive: true, force: true }); } catch { } }
}
// 개선안 20261205141504_SELF: 새 파일만 만드는 자가 보완 절('- 변경: <무엇> 없음 →', '- 원인' 줄 없음) = request. CHANGELOG.md 2026-12-05 10:15 'tobe-db mssql 팩' 절 원문
{
  const NEW = ['## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: tobe-db mssql 팩(변환 없음), 검증 기대값 수정 (2026-12-05 10:15)',
    '- 사용자(2026-12-05 10:15): 개선안 20261204233833_SELF 승인(VM 자가진단 BQ BQ|BQ20261202_110738xxxxxx). 근거 = contract_v1.json:109 같은 DB 면 convert 는 원문 그대로, rules 는 빈 목록. 플랜 94줄 SAMWON TO-BE DB mssql(변환 없음).',
    '- 변경: tobeDb mssql 팩 없음 → pack.json(name mssql, axis tobeDb, provides dbConvert, project PartnerERP_SAMWON), contract.js(convert 는 원문 반환, rules 는 빈 목록), selftest.js(T1~T6). 파일 tools/packs/tobe-db/mssql/contract.js, tools/packs/tobe-db/mssql/pack.json, tools/packs/tobe-db/mssql/selftest.js. 대상 밖 변경 1개(다른 작업).',
    '- 확인(10:15 실행): 먼저 종료 점검(묶음 게이트 대기 없음): 구문 검사 0개 파일 통과',
    '- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 (설치 폴더는 같은 태그).', ''];
  const s0 = h.parseChangelog(NEW.join('\n'))[0];
  chk('새 파일 ① 팩 없음 → 만든 절 = request(종전 defect)', s0.fix === 'request', s0.fix);
  const s1 = h.parseChangelog(NEW.slice(0, 3).concat(['- 원인: 팩 이름 비교 누락'], NEW.slice(3)).join('\n'))[0];
  chk("새 파일 ② 같은 절에 '- 원인:' 줄이 있으면 defect 유지", s1.fix === 'defect', s1.fix);
  const s2 = h.parseChangelog(NEW.join('\n').replace('검증 기대값 수정 (', '검증 기대값 오류 수정 ('))[0];
  chk('새 파일 ③ 제목에 오류가 있으면 defect 유지', s2.fix === 'defect', s2.fix);
  const s3 = h.parseChangelog(NEW.join('\n').replace('- 변경: tobeDb mssql 팩 없음 →', '- 변경: 전: 팩 표시 없음. 후:'))[0];
  chk("새 파일 ④ '없음 →' 으로 시작하지 않는 변경 줄 = defect(종전)", s3.fix === 'defect', s3.fix);
  // 기록 파일(cl_records.jsonl)의 옛 kind defect 도 절 글이 새로 만든 것이면 request
  const r0 = h.applyRecords(h.parseChangelog(NEW.join('\n')), [{ head: NEW[0].slice(3), id: '20261204233833_SELF', kind: 'defect', files: ['tools/packs/tobe-db/mssql/contract.js'], open: [] }])[0];
  chk('새 파일 ⑤ 옛 기록 kind defect + 새로 만든 절 = request', r0.fix === 'request', r0.fix);
  // 개선안 기록(newFiles, before_after)으로 정하는 종류
  const pr = { id: '20261204233833_SELF', title: 'tobe-db mssql 팩', before_after: 'tobeDb mssql 팩 없음 → pack.json', targets: ['a/x.js'], newFiles: [] };
  chk("새 파일 ⑥ 개선안 before_after '없음 →' = request", h.fixKindOfProposal(pr) === 'request');
  chk('새 파일 ⑦ 개선안 newFiles 가 targets 전부 = request', h.fixKindOfProposal(Object.assign({}, pr, { before_after: '전: a. 후: b', newFiles: ['a/x.js'] })) === 'request');
  chk('새 파일 ⑧ 개선안 newFiles 가 targets 일부 = defect(종전)', h.fixKindOfProposal(Object.assign({}, pr, { before_after: '전: a. 후: b', targets: ['a/x.js', 'a/y.js'], newFiles: ['a/x.js'] })) === 'defect');
  chk('새 파일 ⑨ 개선안 제목에 결함 = defect', h.fixKindOfProposal(Object.assign({}, pr, { title: '팩 판정 결함' })) === 'defect');
  // 기존 파일을 함께 고친 절 = 절은 defect, 새 파일은 request 로 셈
  const MIX = ['## (판 번호 없음, VM 저장소) VMO 자가 보완: 섞인 절 (2026-12-05 11:00)', '- 사용자(2026-12-05 11:00): 개선안 20261205000001_SELF 승인(VM 자가진단 BQ BQ|x). 근거 = a',
    '- 변경: 전: a. 후: b. 파일 tools/VibeManager/orch-old.js, tools/VibeManager/new-one.js.', ''];
  const mx = h.applyProposalKind(h.parseChangelog(MIX.join('\n')), () => ({ id: '20261205000001_SELF', newFiles: ['tools/VibeManager/new-one.js'] }));
  const bs = h._buildStats(mx, [], [], { refMs: Date.parse('2026-12-06T00:00:00') });
  chk('새 파일 ⑩ 섞인 절 = defect, 기존 파일만 defect 로 셈', mx[0].fix === 'defect' && bs.byFile['orch-old.js'].kinds.defect === 1 && bs.byFile['new-one.js'].kinds.defect === 0 && bs.byFile['new-one.js'].kinds.request === 1, JSON.stringify([mx[0].fix, bs.byFile['orch-old.js'] && bs.byFile['orch-old.js'].kinds, bs.byFile['new-one.js'] && bs.byFile['new-one.js'].kinds]));
  const mx2 = h.applyProposalKind(h.parseChangelog(MIX.join('\n')), () => ({ id: '20261205000001_SELF', newFiles: ['tools/VibeManager/orch-old.js', 'tools/VibeManager/new-one.js'] }));
  chk('새 파일 ⑪ newFiles 가 절 파일 전부 = request', mx2[0].fix === 'request', mx2[0].fix);
}
// 개선안 20261201055141_SELF_2: 승인, 되돌리기 줄에 시각이 붙어도 규칙 인용(ruleAsk)으로 보고 승인 번호를 읽음
{
  const sec = (u) => h.parseChangelog(['## (판 번호 없음, VM 저장소) VMO 자가 보완: 시각 승인 줄 (2026-12-01 05:47)', u, '- 변경: 전: a. 후: b. 파일 tools/VibeManager/x.js.', ''].join('\n'))[0];
  const a1 = sec('- 사용자(2026-12-01 05:47): 개선안 20261201011251_SELF 승인(VM 자가진단 S13). 근거 = 사용자 지시 R282 "계속 개선항목 찾아서 진행"');
  chk('시각 승인 ① 시각 있는 승인 줄 = ask 0, ruleAsk 있음, approveId 있음', a1.ask.length === 0 && a1.ruleAsk.length === 1 && a1.approveId === '20261201011251_SELF', JSON.stringify([a1.ask, a1.ruleAsk, a1.approveId]));
  const a2 = sec('- 사용자(2026-12-01 05:50): 개선안 20261201011251_SELF 되돌리기 실행. 근거 = 사용자 지시 R286 "작업 종료 시 개선항목 찾아서 진행"');
  chk('시각 승인 ② 시각 있는 되돌리기 줄 = ask 0, ruleAsk 있음', a2.ask.length === 0 && a2.ruleAsk.length === 1, JSON.stringify([a2.ask, a2.ruleAsk]));
  const a3 = sec('- 사용자(2026-12-01 06:00): "VMW 진도가 보이지 않습니다"');
  const a3b = sec('- 사용자(2026-12-01 06:00): VMW 진도가 보이지 않습니다');
  chk('시각 승인 ③ 시각 있는 사람 지시 줄 = ask 그대로(머리 뗀 글)', a3.ask[0] === 'VMW 진도가 보이지 않습니다' && a3.ruleAsk.length === 0 && a3b.ask[0] === 'VMW 진도가 보이지 않습니다', JSON.stringify([a3.ask, a3b.ask]));
  const a4 = sec('- 사용자(11-19): 개선안 20261119000001_SELF 승인. 근거 = "옛 형식 인용"');
  const a4b = sec('- 사용자(11-19): "사람이 쓴 지시"');
  chk('시각 승인 ④ 시각 없는 승인 줄, 사람 줄 = 종전과 같음', a4.ask.length === 0 && a4.ruleAsk[0] === '옛 형식 인용' && a4.approveId === '20261119000001_SELF' && a4b.ask[0] === '사람이 쓴 지시', JSON.stringify([a4.ask, a4.ruleAsk, a4.approveId, a4b.ask]));
}
// 개선안 20261210002410_SELF: 같은 안 반영 2절 + 되돌림 1절(cl_records reverted:true) = 결함 1, 되돌림 절은 결함 0. 표본 = cl_records.jsonl 1177, 1181, 1185 줄(g8_test.js)
{
  const T = "G8 시험 생성기 등급 분기 없음"; const ID = '20261209033124_SELF'; const F = ['tools/Harness/generative/g8_test.js'];
  const ap = t => `## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: ${T} (2026-12-09 ${t})\n- 사용자(2026-12-09 ${t}): 개선안 ${ID} 승인(VM 자가진단 S9 S9|x). 근거 = x\n- 변경: 전: a. 후: b. 파일 ${F[0]}.\n`;
  const rv = t => `## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완 되돌림: ${T} (2026-12-09 ${t})\n- 변경: 되돌림. 파일 ${F[0]}.\n`;
  const secs = h.parseChangelog([ap('05:09'), rv('05:11'), ap('05:15')].join('\n'));
  const recs = [['05:09', false], ['05:11', true], ['05:15', false]].map(([t, r]) => ({ head: `(판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완${r ? ' 되돌림' : ''}: ${T} (2026-12-09 ${t})`, id: ID, kind: 'defect', files: F, open: [], reverted: r }));
  const cs = h.applyRecords(secs, recs); const v = h._buildStats(cs, [], [], { refMs: Date.parse('2026-12-10T12:00:00') }).byFile['g8_test.js'] || {};
  chk('재반영 ① 같은 안 반영 2절 + 되돌림 1절 = 결함 1, 되돌림 절 결함 0(reverted 1, reapplied 1)', cs[1].reverted === true && v.kinds.defect === 1 && (v.kindDays.defect['2026-12-09'] || 0) === 1 && v.reverted === 1 && v.reapplied === 1, JSON.stringify({ rev: cs.map(c => !!c.reverted), kinds: v.kinds, kd: v.kindDays && v.kindDays.defect, reverted: v.reverted, reapplied: v.reapplied }));
  const mk = t => { const c = { kind: 'change', fix: 'defect', date: '2026-12-09', time: t, title: T, approveId: '', files: F, ask: [], baks: [], unverified: [], screens: [], sources: [] }; Object.defineProperty(c, '_src', { value: { pid: ID } }); return c; };
  const w = h._buildStats([mk('05:09'), mk('05:15')], [], [], { refMs: Date.parse('2026-12-10T12:00:00') }).byFile['g8_test.js'] || {};
  chk('재반영 ② approveId 가 비고 _src.pid 만 같은 2절 = 결함 1, reapplied 1', w.kinds.defect === 1 && w.reapplied === 1, JSON.stringify({ kinds: w.kinds, reapplied: w.reapplied }));
}
// 개선안 20261205141503_SELF: 같은 날 결함 절 5개, 경로 tools/packs/a/contract.js 와 tools/packs/b/contract.js 가 번갈아 나옴 = 경로 키 2개(3, 2), 이름 키 없음
//   경로 없는 이름만 적힌 절과 세션 수정은 byNameAmbig 에 따로 둠(결함 수에 넣지 않음). 경로가 1개인 이름(workbench.js)은 종전 이름 키
{
  const mk = (f, t) => ({ kind: 'change', fix: 'defect', date: '2026-12-05', time: t, title: '결함 ' + t, approveId: '', files: [f, 'tools/VibeManager/workbench.js'], ask: [], baks: [], unverified: [], screens: [], sources: [] });
  const ent = ['a', 'b', 'a', 'b', 'a'].map((x, i) => mk(`tools/packs/${x}/contract.js`, `10:0${i}`)).concat([mk('contract.js', '11:00'), { kind: 'session', date: '2026-12-05', fileEdits: { 'contract.js': 4, 'workbench.js': 2 } }]);
  const s = h._buildStats(ent, [], [], { refMs: Date.parse('2026-12-06T00:00:00') }); const d = k => ((s.byFile[k] || {}).kindDays || {}).defect || {};
  const r = { a: d('tools/packs/a/contract.js')['2026-12-05'], b: d('tools/packs/b/contract.js')['2026-12-05'], name: 'contract.js' in s.byFile, amb: s.byNameAmbig['contract.js'], wb: s.byFile['workbench.js'] && s.byFile['workbench.js'].kindDays.defect['2026-12-05'], wbE: s.byFile['workbench.js'] && s.byFile['workbench.js'].edits };
  chk('같은 이름 다른 경로 = 경로 키 2개(3, 2), 이름 키 없음, 이름만 절 1건과 세션 4건은 따로, workbench.js 이름 키 6', r.a === 3 && r.b === 2 && !r.name && r.amb && r.amb.withSrc === 1 && r.amb.edits === 4 && r.wb === 6 && r.wbE === 2, JSON.stringify(r));
}
// 개선안 20261210075354_SELF: .vibe/quick.json 이 1절이면 이름 키 quick.json 하나로 셈(경로 1, 이름만 2, .vibe 1 = 4건). 2절이면 종전대로 경로 키로 나눔
{
  const mk = (f, i) => ({ kind: 'change', fix: 'defect', date: '2026-12-05', time: `10:0${i}`, title: '결함 ' + i, approveId: '', files: [f], ask: [], baks: [], unverified: [], screens: [], sources: [] });
  const run = fl => h._buildStats(fl.map(mk).concat([{ kind: 'session', date: '2026-12-05', fileEdits: { 'quick.json': 3 } }]), [], [], { refMs: Date.parse('2026-12-06T00:00:00') });
  const V = '.vibe/quick.json'; const P = 'tools/VibeManager/quick.json';
  const s1 = run([P, 'quick.json', 'quick.json', V]); const q = s1.byFile['quick.json'] || {};
  chk('.vibe 사본 ① 1절 = 이름 키 4건, 세션 수정 3, 경로 키와 byNameAmbig 없음', q.changes === 4 && q.edits === 3 && !s1.byFile[P] && !s1.byFile[V] && !s1.byNameAmbig['quick.json'], JSON.stringify({ keys: Object.keys(s1.byFile), amb: s1.byNameAmbig }));
  const s2 = run([P, 'quick.json', V, V]);
  chk('.vibe 사본 ② 2절 = 경로 키(1, 2), 이름만 절 1건은 byNameAmbig', (s2.byFile[P] || {}).changes === 1 && (s2.byFile[V] || {}).changes === 2 && !s2.byFile['quick.json'] && (s2.byNameAmbig['quick.json'] || {}).withSrc === 1, JSON.stringify({ keys: Object.keys(s2.byFile), amb: s2.byNameAmbig }));
}
// 개선안 20261210002153_SELF: BATCH JOB 요청 항목(BQ)과 거기서 이어진 후속 항목(FU) = request. 표본 = cl_records.jsonl 571줄(20261202190358_SELF, FU|20261202171749_SELF → BQ), 617줄(20261204194552_SELF, BQ)
{
  const PR = {
    '20261202171749_SELF': { id: '20261202171749_SELF', selfKey: 'BQ|BQ20261202_110738x', title: '6. 전환 모듈 vm-project-switch.js 신규' },
    '20261202190358_SELF': { id: '20261202190358_SELF', selfKey: 'FU|20261202171749_SELF', title: 'extension.js 에 전환 모듈 연결' },
    '20261204194552_SELF': { id: '20261204194552_SELF', selfKey: 'BQ|BQ20261202_110738xxxxx', title: "extension.js, package.json 연결(새 프로젝트 명령)" },
    '20261210000001_SELF': { id: '20261210000001_SELF', selfKey: 'FU|20261202190358_SELF', title: '후속의 후속' },
    '20261210000002_SELF': { id: '20261210000002_SELF', selfKey: 'S9|x', title: '다시 세운 안', repairOf: '20261204194552_SELF' },
    '20261210000003_SELF': { id: '20261210000003_SELF', selfKey: 'FU|20261210009999_SELF', title: '부모 없음' },
    '20261210000004_SELF': { id: '20261210000004_SELF', selfKey: 'FU|20261210000005_SELF', title: '부모가 S9' },
    '20261210000005_SELF': { id: '20261210000005_SELF', selfKey: 'S9|x', title: 'S9 안' } };
  const rd = id => PR[id] || null; const k = id => h.fixKindOfProposal(PR[id], rd);
  chk('BQ ① BQ 안 = request(종전 defect)', k('20261204194552_SELF') === 'request', k('20261204194552_SELF'));
  chk('BQ ② 부모가 BQ 인 FU 안, FU 의 FU 안 = request', k('20261202190358_SELF') === 'request' && k('20261210000001_SELF') === 'request', [k('20261202190358_SELF'), k('20261210000001_SELF')].join(','));
  chk('BQ ③ BQ 안이라도 제목에 결함 = defect', h.fixKindOfProposal(Object.assign({}, PR['20261204194552_SELF'], { title: '전환 판정 결함 수정' }), rd) === 'defect' && h.fixKindOfProposal(Object.assign({}, PR['20261202190358_SELF'], { title: '연결 오류 수정' }), rd) === 'defect');
  chk('BQ ④ selfKey 없는 SELF, BQ 와 무관한 SELF, repairOf 만 BQ 인 S9 안 = defect(종전). 부모를 못 읽은 FU, 부모가 S9 인 FU = request(개선안 20261214160357_SELF_2 전 defect)', h.fixKindOfProposal({ id: '20261210000009_SELF', title: '연결' }, rd) === 'defect' && k('20261210000005_SELF') === 'defect' && k('20261210000003_SELF') === 'request' && k('20261210000004_SELF') === 'request' && k('20261210000002_SELF') === 'defect',
    [k('20261210000005_SELF'), k('20261210000003_SELF'), k('20261210000004_SELF'), k('20261210000002_SELF')].join(','));
  chk('BQ ⑤ repairOf 사슬: FU 부모가 다시 세운 안이고 그 원래 안이 BQ = request, 원래 안이 없으면 부모 칸(defect), 칸도 없으면 request', ['defect', undefined].map(changeKind => h.fixKindOfProposal({ id: '20261210000006_SELF', selfKey: 'FU|20261210000007_SELF', title: 'x' }, id => (id === '20261210000007_SELF' ? { id, selfKey: 'S9|z', repairOf: '20261210009999_SELF', changeKind } : rd(id)))).join() === 'defect,request'
    && h.fixKindOfProposal({ id: '20261210000006_SELF', selfKey: 'FU|20261210000008_SELF', title: 'x' }, id => (id === '20261210000008_SELF' ? { id, selfKey: 'S9|y', repairOf: '20261204194552_SELF' } : rd(id))) === 'request');
  // 옛 기록(kind defect)도 기록 id 의 개선안이 BQ 줄기면 request. '- 원인' 줄이 있는 절, 절 제목에 결함이 있는 절, BQ 와 무관한 안은 defect 그대로
  const sec = (title, id, extra) => ['## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: ' + title + ' (2026-12-04 15:15)', `- 사용자(2026-12-04 15:15): 개선안 ${id} 승인(VM 자가진단 FU x). 근거 = a`, ...(extra || []), '- 변경: 전: a. 후: b. 파일 tools/VibeManager/extension.js.', ''].join('\n');
  const ap = (title, id, extra) => { const t = sec(title, id, extra); const head = t.split('\n')[0].slice(3); return h.applyRecords(h.parseChangelog(t), [{ head, id, kind: 'defect', files: ['tools/VibeManager/extension.js'], open: [] }], rd)[0].fix; };
  const f1 = ap('extension.js 에 전환 모듈 연결', '20261202190358_SELF'); const f2 = ap("extension.js, package.json 연결(새 프로젝트 명령)", '20261204194552_SELF');
  chk('BQ ⑥ 옛 기록 kind defect + BQ 줄기 안(571줄, 617줄 표본) = request', f1 === 'request' && f2 === 'request', [f1, f2].join(','));
  const f3 = ap('extension.js 에 전환 모듈 연결', '20261202190358_SELF', ['- 원인: 전환 모듈 이름 비교 누락']); const f4 = ap('전환 모듈 연결 오류 수정', '20261202190358_SELF'); const f5 = ap('S9 안', '20261210000005_SELF');
  chk("BQ ⑦ BQ 줄기 절에 '- 원인' 줄, 절 제목에 오류, BQ 와 무관한 안 = defect", f3 === 'defect' && f4 === 'defect' && f5 === 'defect', [f3, f4, f5].join(','));
}
// 개선안 20261204193557_SELF: 등록 때 정한 변경 종류(changeKind). 번호 규칙보다 먼저 쓰고, 칸이 없는 옛 안은 종전 값
{
  const has = typeof h.changeKindOf === 'function'; const PR = { '20261213000001_SELF': { id: '20261213000001_SELF', changeKind: 'defect' }, '20261213000002_SELF': { id: '20261213000002_SELF', changeKind: 'propagate' }, '20261213000003_SELF': { id: '20261213000003_SELF' } };
  const rd = id => PR[id] || null; const ck = p => (has ? h.changeKindOf(Object.assign({ source: 'self', title: '연결', evidence: 'a.js:1' }, p), rd) : '');
  chk('변경 종류 ① BQ 접수 안 = request, 제목에 결함 = defect', ck({ selfKey: 'BQ|BQ1' }) === 'request' && ck({ selfKey: 'BQ|BQ1', title: '판정 결함' }) === 'defect');
  const f = ['20261213000001_SELF', '20261213000002_SELF', '20261213000003_SELF', '20261213009999_SELF'].map(i => ck({ selfKey: 'FU|' + i }));
  chk('변경 종류 ② FU 안 = 부모 종류 이어받음(defect, propagate), 부모 칸이나 부모 파일이 없으면 request', f.join() === 'defect,propagate,request,request', f.join());
  const o = [{ selfKey: 'S13|R218|x.js' }, { selfKey: 'S11|x.js' }, { selfKey: 'S13|newdet', sig: 'sn|newdet|x' }, { source: 'incident' }, { selfKey: 'S9|x.js' }, { selfKey: 'L3|x', evidence: '사건 20261204_101010_R7_ALL 확인' }, { selfKey: 'L3|x', evidence: 'events.jsonl 12줄' }, { source: 'vision' }, { selfKey: 'S9|x.js', before_after: '팩 없음 → 만듦' }, { source: 'vision', evidence: 'a (반영 실패한 20261213000001_SELF 를 고친 안 · 원인 구문 오류)' }].map(ck);
  chk('변경 종류 ③ 출처별 값', o.join() === 'propagate,style,request,defect,defect,defect,defect,request,request,request', o.join());
  const S = { id: '20261213000004_SELF', selfKey: 'S9|x', title: '연결' };
  chk('변경 종류 ④ changeKind 있는 안 = 번호 규칙보다 먼저, 없거나 모르는 값 = 종전 값', h.fixKindOfProposal(Object.assign({ changeKind: 'request' }, S)) === 'request' && h.fixKindOfProposal({ id: '20261213000005_VISION', changeKind: 'defect' }) === 'defect' && h.fixKindOfProposal(S) === 'defect' && h.fixKindOfProposal(Object.assign({ changeKind: 'x' }, S)) === 'defect');
  const sec = extra => ['## (판 번호 없음, VM 저장소) VMO 자가 보완: 연결 (2026-12-13 10:00)', '- 사용자(2026-12-13 10:00): 개선안 20261213000004_SELF 승인(VM 자가진단 S9 S9|x). 근거 = a', ...(extra || []), '- 변경: 전: a. 후: b. 파일 tools/VibeManager/x.js.', ''].join('\n');
  const run = (t, p) => { const r = () => p; const a = h.applyProposalKind(h.parseChangelog(t), r)[0].fix; const b = h.applyRecords(h.parseChangelog(t), [{ head: t.split('\n')[0].slice(3), id: S.id, kind: 'defect', files: ['tools/VibeManager/x.js'], open: [] }], r)[0].fix; return a + ',' + b; };
  const Q = Object.assign({ changeKind: 'request' }, S); const g = [run(sec(), Q), run(sec(), S), run(sec(['- 원인: 비교 누락']), Q)];
  chk("변경 종류 ⑤ 절, 옛 기록(kind defect) = 안의 changeKind 로 다시 정함. 칸 없는 안, '- 원인' 줄이 있는 절 = 종전 값", g.join(' ') === 'request,request defect,defect defect,defect', g.join(' '));
}
// 개선안 20261211160454_SELF: 다른 안과 같은 변경을 담은 절 = dup. 표본 = CHANGELOG.md 2026-12-11, 12-10 절 원문(제목, 승인 줄, 변경 줄)
{
  const S = (title, dt, id, chg) => ['## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: ' + title + ' (' + dt + ')', '- 사용자(' + dt + '): 개선안 ' + id + ' 승인(VM 자가진단  ). 근거 = a', '- 변경: ' + chg, ''].join('\n');
  const s60 = S('AI 를 쓰지 않는 사건 처리(R6, R7, R8, R9)를 AI 자리 대기 밖 즉시 처리로 분리(20261204030244_SELF 와 같음)', '2026-12-11 13:01', '20261205141940_INC', '20261204030244_SELF 와 같음. 파일 tools/VibeManager/test/t_orch_batch_yield.js. 대상 밖 변경 1개(다른 작업).');
  const s67 = S('AI 를 쓰지 않는 사건 처리(R6, R7, R8, R9 코드 조치와 agentRules 밖 사건 담당 기록)를 AI 자리 대기 밖의 즉시 처리로 분리', '2026-12-11 12:21', '20261204030244_SELF', '전: 모든 사건이 busy 검사를 지남. 후: 바로 부름. 파일 tools/VibeManager/orch-agent.js, tools/VibeManager/test/t_orch_batch_yield.js.');
  const s462 = S('자가진단 status 에 점검 시작 시각과 반영 중인 안 id 를 더하고 상황판 카드가 그 값을 씀', '2026-12-10 16:57', '20261202053230_SELF', 'status() 에 runStart 를 더함. 파일 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_orch_bjrun.js.');
  const s499 = S('자가진단, 컨설팅, 큰 그림 점검의 끝 알림이 running 을 끄기 전에 나가 다른 표시에 실행 중이 남음', '2026-12-10 15:49', '20261202035715_SELF', 'running 을 끈 뒤 끝 알림을 보냄. 파일 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/orch-vision.js.');
  const s507 = S('자가진단 status 에 점검 시작 시각(runSince)과 반영 중인 안 id 추가', '2026-12-10 15:40', '20261202035714_SELF', 'run() 시작 때 시작 시각을 기록함. 파일 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/orchestra.js.');
  const headOf = t => t.split('\n')[0].slice(3); const idOf = t => /개선안 (\S+) 승인/.exec(t)[1]; const none = () => null;
  const fix = (L, rd) => { const t = L.join('\n'); return h.applyRecords(h.applyProposalKind(h.parseChangelog(t), rd), L.map(x => ({ head: headOf(x), id: idOf(x), kind: 'defect', files: ['tools/VibeManager/orch-selfcheck.js'], open: [] })), rd); };
  const a = fix([s60, s67], none).map(c => c.fix).join();
  chk("중복 ① 제목 '<id> 와 같음' 절 = dup(글, 옛 기록 kind defect 둘 다), 원래 안 절 = defect", a === 'dup,defect' && h.parseChangelog(s60)[0].fix === 'dup', a);
  // 20261202053230_SELF 의 결과 JSON resolved_by 값(.vibe/orch/proposals 실측, 글 안에 id 2개)
  const PR = { '20261202053230_SELF': { id: '20261202053230_SELF', title: 'x', result: { resolved_by: '20261202035714_SELF(status runSince/applyIds, etcRunCards), 20261202035715_SELF' } }, '20261202035715_SELF': { id: '20261202035715_SELF', title: 'y', result: {} }, '20261202035714_SELF': { id: '20261202035714_SELF', title: 'z', changeKind: 'defect' } };
  const three = fix([s462, s499, s507], id => PR[id] || null); const b = three.map(c => c.fix).join(); const b0 = fix([s462, s499, s507], none).map(c => c.fix).join();
  chk('중복 ② 세 절: 결과에 resolved_by 가 있는 안의 절만 dup(defect 3 → 2)', b === 'dup,defect,defect' && b0 === 'defect,defect,defect', b + ' / 안 기록 없음 ' + b0);
  const v = h._buildStats(three, [], [], { refMs: Date.parse('2026-12-11T12:00:00') }).byFile['orch-selfcheck.js'] || { kinds: {}, kindDays: {} };
  chk('중복 ③ 파일 집계: 결함 2, 중복 1(결함 일자 수에 안 들어감)', v.kinds.defect === 2 && v.kinds.dup === 1 && v.kindDays.defect['2026-12-10'] === 2, JSON.stringify(v.kinds));
  chk('중복 ④ 안 종류: resolved_by 목록 형식도 dup, changeKind 보다 먼저. 빈 값은 종전', h.fixKindOfProposal({ id: '20261204191531_INC', changeKind: 'defect', result: { resolved_by: ['20261205141940_INC'] } }) === 'dup' && h.fixKindOfProposal({ id: '20261204191531_INC', result: { resolved_by: '' } }) === 'defect');
  chk("중복 ⑤ '- 원인' 줄이 있는 절, 'id 와 같은 안인데' 제목 = defect", h.parseChangelog(s60 + '- 원인: 비교 누락\n')[0].fix === 'defect' && h.parseChangelog(S('개선안 20261204075340_INC 가 20261204071809_SELF 와 같은 안인데 dupOf 없이 따로 pending', '2026-12-10 10:00', '20261204085859_INC', 'a. 파일 x.js.'))[0].fix === 'defect');
}
// 개선안 20261214160357_SELF_2: 변경 종류 칸이 없는 옛 후속 항목(FU) 안 = 등록 때와 같은 changeKindOf 값. 표본 = CHANGELOG.md 2026-12-12 ~ 12-14 절 7개의 제목, 안 번호, 부모 번호(부모에 칸 없음)
{
  const L = [['20261203175431_SELF', '20261201112957_SELF_2', 'WORKBENCH 상태 타일, 메뉴 트리가 chkCounts 의 처리대상, 결정, 집계, 분류 미갱신을 표시', '2026-12-14 14:09'],
    ['20261204181243_SELF', '20261202111246_SELF', 'vibe/project.json 에 dbAlias 키 기록 뒤 workbench.js projConf 의 NSCM 대체값 제거', '2026-12-14 13:49'],
    ['20261210040944_SELF', '20261204092415_SELF', 'Console 다시 보기(replay)에서 원문 줄(raw)을 workbench Console 카드 렌더(ccTool, ccResult)로 그림', '2026-12-14 12:38'],
    ['20261210171306_SELF', '20261201090237_SELF_2', 'R319 FLOW 칸과 VMU 창 대시보드 탭 실행 단추 잠금', '2026-12-14 11:24'],
    ['20261210171308_SELF', '20261201090237_SELF_2', 'R319 실행 중 키 목록을 workbench 와 extension 에서 하나로', '2026-12-14 11:07'],
    ['20261209204222_SELF', '20261209073723_SELF', 'workbench.js 웹뷰 메시지 수신·송신 기록에 noteWv 호출 추가(U70 판정 자료)', '2026-12-13 21:09'],
    ['20261212085717_SELF', '20261211204345_SELF', '조회 속도 요청 지시문에 pkg_perf_bench.py plan 과 run 새 옵션 안내 추가', '2026-12-12 10:17']];
  const run = (row, o) => { // 옛 기록(kind defect)이 있는 절을 취합과 같은 순서로 판정
    const [id, up, title, dt] = row; const x = o || {}; const tt = x.title || title;
    const rd = q => (q === id ? Object.assign({ id, selfKey: 'FU|' + up, title: tt }, x.pr) : q === up ? { id: up, selfKey: 'S9|x', title: '부모', changeKind: x.parentKind } : null);
    const t = ['## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: ' + tt + ' (' + dt + ')', `- 사용자(${dt}): 개선안 ${id} 승인(VM 자가진단 FU FU|${up}). 근거 = a`, ...(x.extra || []), '- 변경: 전: a. 후: b. 파일 tools/VibeManager/workbench.js.', ''].join('\n');
    return h.applyRecords(h.applyProposalKind(h.parseChangelog(t), rd), [{ head: t.split('\n')[0].slice(3), id, kind: 'defect', files: ['tools/VibeManager/workbench.js'], open: [] }], rd)[0].fix; };
  const all = o => L.map(r => run(r, o)).join(); const seven = v => Array(7).fill(v).join();
  chk('옛 FU ① 칸 없는 FU 안 7개 절 = request(종전 defect)', all() === seven('request'), all());
  const c = all({ extra: ['- 원인: 값 비교 누락'] }); chk("옛 FU ② 같은 7개 절에 '- 원인' 줄 = defect", c === seven('defect'), c);
  const d = [run(L[0], { title: '상태 타일 집계 오류 수정' }), run(L[0], { parentKind: 'defect' }), run(L[0], { pr: { selfKey: 'S9|x' } }), run(L[0], { pr: { selfKey: undefined } })].join();
  chk('옛 FU ③ 제목에 오류, 부모 칸 defect, FU 가 아닌 안(S9, selfKey 없음) = defect', d === 'defect,defect,defect,defect', d);
}
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
