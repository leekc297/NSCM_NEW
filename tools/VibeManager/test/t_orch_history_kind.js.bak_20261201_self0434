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
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
