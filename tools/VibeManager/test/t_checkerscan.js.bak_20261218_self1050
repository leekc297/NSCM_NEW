// 2026-11-26 사용자 지시('VMO 가 지금 하고 있는 보완 작업을 자가검진해서 보완 · 자동 승인 · 승인 가이드 완화') 시험 — 임시 폴더, Claude 호출 없음
//   ① S16 항목 만들기(탐지기 행 0 은 빼고 · 묶음 포함 · 전부 warn) ② 새 항목 = 처음 보거나 행 수가 늘어난 것 ③ 진단 지시문에 사용자 결정 예외·미검증 원칙·engine_selfcheck 검증
//   ④ 자동 반영 대상: .claude/agents·.claude/skills·.vibe/orch 자동 · 실행 hook 은 승인 · FE·BE 는 작업 모드(DB_FE 자동 · DB_ONLY 승인)
//   사용: node test/t_checkerscan.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const cs = require(path.join(dir, 'orch-checkerscan'));
const j = { detectors: [{ id: 'K1', name: '한 글자', rows: 3, screens: ['A'], samples: [] }, { id: 'K2', name: '반복', rows: 0, screens: [], samples: [] }],
  clusters: [{ rule_id: 'D1', result: 'ERROR', sig: '조건 평가 불가 <C>', rows: 40, screens: ['A', 'B'], samples: [] }] };
const it = cs.itemsFrom(j);
chk('① 행 0 탐지기 제외 · 묶음 포함', it.length === 2 && it.some(x => x.key === 'S16|K1') && it.some(x => x.key.startsWith('S16|C|D1|')), JSON.stringify(it.map(x => x.key)));
chk('① 전부 warn', it.every(x => x.level === 'warn'));
chk('② 처음 보는 항목 = 새 항목', cs.newItems(it, {}).length === 2);
chk('② 행 수 같으면 새 항목 아님 · 늘면 새 항목', cs.newItems(it, { 'S16|K1': { rows: 3 }, [it[1].key]: { rows: 39 } }).map(x => x.key).join() === it[1].key);
const dp = cs.diagPrompt('.vibe/orch/selfcheck/checker_diag_in.json');
chk('③ 지시문 = 읽기 전용 · 사용자 결정 예외 · 미검증 원칙 · engine_selfcheck', /고치지 않는다/.test(dp) && /checker_scan_ignore\.csv/.test(dp) && /미검증\(ERROR\)/.test(dp) && /engine_selfcheck\.py/.test(dp));
// 개선안 20261201162150_SELF: verify 작성 규칙 1줄 추가, engine_selfcheck 지시 줄은 그대로
{ const VR = require(path.join(dir, 'orch-improve')).VERIFY_RULE; chk('VERIFY_RULE 검사기 진단 지시문에 포함(반영 전 N → 반영 뒤 기대 M), engine_selfcheck 줄 유지', dp.includes(`- ${VR}`) && dp.includes('반영 전 N → 반영 뒤 기대 M') && /--selftest ALL PASS/.test(dp)); }
// 개선안 20261217160307_SELF: 시험 PASS 줄 수 기대값은 반영 직전 수 기준 상대값(20261216195823_SELF 기대 132 → 134, 반영 전 실측 150)
{ const VR = require(path.join(dir, 'orch-improve')).VERIFY_RULE; chk('VERIFY_RULE 시험 PASS 줄 수 = 반영 직전 PASS 수 +추가 시험 수 상대값', VR.includes('반영 직전 PASS 수 +이 안이 더하는 시험 수') && VR.includes('N+2') && /반영 직전/.test(VR)); }

// 2026-11-29 개선안 20261129210410_VISION: 재측정 대기 화면 순서 1줄
const jr = Object.assign({}, j, { rerun_order: Array.from({ length: 10 }, (_, i) => ({ screen: 'S' + i, rows: 20 - i, defects: { T652: 15 - i, T657: 5 }, kind: i ? '다시 잼' : '판정만 다시', measured_at: '2026-11-14 23:43', judged_at: '2026-11-15 08:58' })) });
const ri = cs.rerunItem(jr);
chk('⑤ 재측정 대기 항목 1개 = 행·화면 합, 상세 앞 8화면', ri && ri.key === 'S16|RERUN' && ri.level === 'warn' && ri.rows === 155 && /155행\/10화면/.test(ri.what) && ri.detail.split(' | ').length === 9 && /S0 20행\(판정만 다시, 측정 2026-11-14 23:43\) T652 15, T657 5/.test(ri.detail) && /그 밖 2화면/.test(ri.detail), ri && ri.what);
chk('⑤ 대기 0행·키 없음(종전 결과 파일) = 항목 없음', cs.rerunItem({ rerun_order: [] }) === null && cs.rerunItem(j) === null && cs.rerunItem(null) === null);
chk('⑤ 진단 입력(itemsFrom)에 안 들어감', !cs.itemsFrom(jr).some(x => /RERUN/.test(x.key)) && cs.itemsFrom(jr).length === it.length);

// ④ 자동 반영 대상
const mk = scope => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chkscan-')); const vibeDir = path.join(root, '.vibe');
  fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: scope, orch: { agentEnabled: false, coreAutoApply: true } }));
  return { root, vibeDir, extDir: path.join(root, 'installed'), claude: 'none', claudeModel: '' };
};
const loadSc = p => { for (const k of Object.keys(require.cache)) if (/orch-selfcheck/.test(k)) delete require.cache[k]; const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false }); return sc; };
const pr = t => ({ id: 'x', title: '검사기 결함 수정', impact: 'fix', source: 'self', targets: [t], before_after: 'a → b' });
let sc = loadSc(mk('DB_ONLY'));
chk('④ .claude/agents 자동', sc.autoEligible(pr('.claude/agents/vm-orchestra.md')).ok === true, JSON.stringify(sc.autoEligible(pr('.claude/agents/vm-orchestra.md'))));
chk('④ .claude/skills 자동', sc.autoEligible(pr('.claude/skills/vmo-diagnosis-ladder/SKILL.md')).ok === true);
chk('④ .vibe/orch 상태 파일 자동', sc.autoEligible(pr('.vibe/orch/purpose_ledger.json')).ok === true);
chk('④ 실행 hook 은 승인', sc.autoEligible(pr('.claude/hooks/check-x.ps1')).ok === false);
chk('④ DB 객체는 승인', sc.autoEligible(pr('tools/CloudPkg/out/PKG_X.sql')).ok === false);
chk('④ DB MODE 에서 FE 는 승인', sc.autoEligible(pr('nscm-fe/features/a/b.tsx')).ok === false);
sc.dispose && sc.dispose();
sc = loadSc(mk('DB_FE'));
chk('④ UI/DB MODE 에서 FE·BE 자동', sc.autoEligible(pr('nscm-fe/features/a/b.tsx')).ok === true && sc.autoEligible(pr('nscm-be/src/main/A.java')).ok === true);
sc.dispose && sc.dispose();

// 2026-12-01 개선안 20261201014606_SELF_2: 다시 진단 기준(seen.rows) 낮춤, 결과가 다른 묶음 키 나눔(임시 폴더, Claude 호출 없음)
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chkscan-low-')); const vibeDir = path.join(root, '.vibe'); const sd = path.join(vibeDir, 'orch', 'selfcheck');
  fs.mkdirSync(sd, { recursive: true });
  cs.init({ paths: () => ({ root, vibeDir }) });
  const mf = path.join(sd, 'checker_diag.json'); const rd = () => JSON.parse(fs.readFileSync(mf, 'utf8'));
  const put = (f, v) => fs.writeFileSync(path.join(sd, f), JSON.stringify(v));
  const det = (id, rows) => ({ id, name: id, rows, screens: ['A'], samples: [] });
  const cl = (result, rows) => ({ rule_id: 'X-LOC', result, sig: '구현 위치 열이 없음', rows, screens: ['A'], samples: [] });
  const gone = 'S16|C|D1|상위 밖으로 빠진 묶음';
  let runs = 0; const agent = { withLock: async (_, fn) => fn(), runClaude: async () => { runs++; return { text: '' }; }, lastJsonBlock: () => ({ summary: 's', proposals: [] }) };
  const imp = { add: () => ({ id: 'x' }) };
  const kErr = cs.clusterKey(cl('ERROR')); const kNeed = cs.clusterKey(cl('판정필요'));
  chk('⑥ ERROR 키 = 종전 키, 판정필요 키는 다름', kErr === 'S16|C|X-LOC|구현 위치 열이 없음' && kNeed === kErr + '|판정필요', kNeed);
  put('checker_diag.json', { lastMs: Date.now(), seen: { 'S16|K1': { rows: 94 }, 'S16|K2': { rows: 1069 }, [gone]: { rows: 687 }, [kErr]: { rows: 293 } } });
  put('checker_scan.json', { at: 'a', detectors: [det('K1', 0), det('K2', 2)], clusters: [cl('ERROR', 290)] });
  let r = await cs.diagLedger({ agent, imp, cfg: {} }); let m = rd();
  chk('⑥ 간격 안: K2 1069 → 2 로 낮춰 저장, 진단 안 함', r.why === '진단 간격 전' && m.seen['S16|K2'].rows === 2 && runs === 0, JSON.stringify(r));
  chk('⑥ K1 행 없음 → 0, 상위 밖 묶음 유지, 있는 묶음 293 → 290', m.seen['S16|K1'].rows === 0 && m.seen[gone].rows === 687 && m.seen[kErr].rows === 290, JSON.stringify(m.seen));
  put('checker_diag.json', Object.assign(m, { lastMs: 0 }));
  r = await cs.diagLedger({ agent, imp, cfg: {} });
  chk('⑥ 간격 뒤 현재 2 = 새 항목 없음, 진단 안 함', r.why === '새 항목 없음' && runs === 0, JSON.stringify(r));
  put('checker_scan.json', { at: 'b', detectors: [det('K1', 0), det('K2', 5)], clusters: [cl('ERROR', 290), cl('판정필요', 100)] });
  r = await cs.diagLedger({ agent, imp, cfg: {} }); m = rd();
  const din = JSON.parse(fs.readFileSync(path.join(sd, 'checker_diag_in.json'), 'utf8')).items;
  chk('⑥ 현재 5 = 새 항목으로 진단, 판정필요 묶음도 따로 진단', r.ok && runs === 1 && din.map(x => x.key).sort().join() === [kNeed, 'S16|K2'].sort().join() && din.find(x => x.key === kNeed).result === '판정필요' && m.seen['S16|K2'].rows === 5 && m.seen[kNeed].rows === 100 && m.seen[kErr].rows === 290, JSON.stringify(din.map(x => x.key)));
  // 개선안 20261201125314_SELF: K7~K9 도 행 없음 → 0, 지시문에 K6~K9 설명
  { const sn = { 'S16|K7': { rows: 4 }, 'S16|K8': { rows: 2 }, 'S16|K9': { rows: 3 }, 'S16|K10': { rows: 5 } }; const lw = cs.lowerSeen({ detectors: [det('K9', 0)], clusters: [] }, sn);
    chk('⑦ K7~K9 행 없음 → 0, 탐지기 아닌 K10 유지', sn['S16|K7'].rows === 0 && sn['S16|K8'].rows === 0 && sn['S16|K9'].rows === 0 && sn['S16|K10'].rows === 5 && lw.sort().join() === 'S16|K7,S16|K8,S16|K9', JSON.stringify(sn)); }
  chk('⑦ 지시문에 K6~K9 설명', ['K6 표시 칸', 'K7 증거에 터미널 색 코드', 'K8 해소 원장 닫힘', 'K9 상세 시트 진입'].every(s => dp.includes(s)));
  chk('⑥ 스캔 결과 없음, 탐지기 목록 없음 = 낮추지 않음', cs.lowerSeen(null, { 'S16|K1': { rows: 3 } }).length === 0 && cs.lowerSeen({}, { 'S16|K1': { rows: 3 } }).length === 0);
  fs.rmSync(root, { recursive: true, force: true });
})().catch(e => chk('⑥ 예외', false, e.stack)).then(() => { console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1); });
