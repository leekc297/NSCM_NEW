// 개선안 20261215023415_SELF 시험: 이미 반영된 공통 고침(20261212192641_INC)을 들고 있는 대기 안에서 그 항목과 대상을 뺌(orch-improve.js trimDoneFix)
//   임시 폴더. Claude 호출 없음
//   사용: node test/t_trim_done_fix.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'trimfix-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const LINE = "if (i.status === 'acting' && !same) continue;";
W('tools/Harness/harness.json', JSON.stringify({ repairScope: 'DB_FE', orch: { agentEnabled: false } }));
W('tools/VibeManager/orch-improve.js', `function linkIncidents(){ for(const i of []){ const same=false; ${LINE} } }\n`);
W('tools/VibeManager/test/t_orch_improve.js', "require(path.join(dir,'orch-improve'));\n");
W('tools/VibeManager/test/t_vma_win_label.js', "require(path.join(dir,'workbench'));\n");
W('tools/VibeManager/test/t_ucheck_x.js', "require(path.join(dir,'orch-usercheck'));\n");
fs.mkdirSync(vibeDir, { recursive: true });
const p = { root, vibeDir, extDir: path.join(root, 'inst'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch'));
const agent = require(path.join(dir, 'orch-agent')); const im = require(path.join(dir, 'orch-improve'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };

const P1 = "(1) orch-improve.js linkIncidents: 전 = open, need-user, acting 사건을 이음. 후 = same 계산 줄 뒤에 " + LINE + " 를 넣음. ";
const P2 = '(2) t_orch_improve.js 사건 잇기 묶음에 incident 로만 가리키는 개선안은 acting 사건에 담당을 붙이지 않는 확인을 더함. ';
const mkStore = (fixStatus) => {
  const m = new Map(); m.set('20261212192641_INC', { id: '20261212192641_INC', status: fixStatus || 'applied' });
  return { m, o: { root, list: () => [...m.values()], get: id => (m.has(id) ? JSON.parse(JSON.stringify(m.get(id))) : null), save: pr => { m.set(pr.id, pr); return pr; } } };
};
const wb = (id, extra) => Object.assign({ id, status: 'pending', title: 't', history: [],
  targets: ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/workbench.js', 'tools/VibeManager/test/t_orch_improve.js', 'tools/VibeManager/test/t_vma_win_label.js', 'tools/VibeManager/test/t_ucheck_x.js'],
  testsAdded: ['tools/VibeManager/test/t_ucheck_x.js'],
  before_after: P1 + P2 + '(3) workbench.js 응답 중 경고 2곳 문구를 바꿈. (4) t_vma_win_label.js 에 확인 1건을 더함. t_orch_agent.js 는 실행만 하고 고치지 않음' }, extra || {});
const eg = (id, extra) => Object.assign({ id, status: 'pending', title: 't', history: [],
  targets: ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/test/t_orch_improve.js'], testsAdded: [],
  before_after: P1 + P2 + '(3) orch-improve.js earlyGate 구문 검사를 8개씩 동시 실행함.' }, extra || {});
const uc = (id) => ({ id, status: 'pending', title: 't', history: [], targets: ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/orch-usercheck.js', 'tools/VibeManager/test/t_orch_improve.js'], testsAdded: [],
  before_after: P1 + P2 + '(3) orch-usercheck.js U21 판정을 고침.' });

// ① workbench 안
{ const s = mkStore(); s.m.set('A', wb('A')); const r = im.trimDoneFix(s.o); const a = s.m.get('A');
  chk('① 바꾼 안 1건', r.length === 1 && r[0] === 'A', JSON.stringify(r));
  chk('① orch-improve.js, t_orch_improve.js 빠짐', !a.targets.includes('tools/VibeManager/orch-improve.js') && !a.targets.includes('tools/VibeManager/test/t_orch_improve.js'), JSON.stringify(a.targets));
  chk('① workbench.js, t_vma_win_label.js 남음', a.targets.includes('tools/VibeManager/workbench.js') && a.targets.includes('tools/VibeManager/test/t_vma_win_label.js'));
  chk('① testsAdded 를 workbench.js 기준으로 다시 정함(옛 t_ucheck_x.js 빠짐)', !a.testsAdded.includes('tools/VibeManager/test/t_ucheck_x.js') && !a.targets.includes('tools/VibeManager/test/t_ucheck_x.js'), JSON.stringify(a.testsAdded));
  chk('① 공통 고침 항목 2개 바뀜, (3)(4) 그대로', /\(1\) 이미 반영됨\(20261212192641_INC\)\. 고치지 않음/.test(a.before_after) && /\(2\) 이미 반영됨/.test(a.before_after) && /\(3\) workbench\.js 응답 중 경고/.test(a.before_after) && !a.before_after.includes(LINE), a.before_after);
  chk('① 이력 1줄, trimmed 표시', a.history.length === 1 && /20261212192641_INC/.test(a.history[0].what) && (a.trimmed || []).includes('20261212192641_INC'), JSON.stringify(a.history));
  // ⑤ 두 번 불러도 이력 1줄
  const r2 = im.trimDoneFix(s.o); chk('⑤ 두 번 불러도 변경 0건, 이력 1줄', r2.length === 0 && s.m.get('A').history.length === 1);
}
// ② 자기 일로 orch-improve.js 를 고치는 안
{ const s = mkStore(); s.m.set('B', eg('B')); im.trimDoneFix(s.o); const b = s.m.get('B');
  chk('② orch-improve.js 대상 유지', b.targets.includes('tools/VibeManager/orch-improve.js'), JSON.stringify(b.targets));
  chk('② 공통 고침 항목만 바뀜', /\(1\) 이미 반영됨/.test(b.before_after) && /\(2\) 이미 반영됨/.test(b.before_after) && /\(3\) orch-improve\.js earlyGate/.test(b.before_after), b.before_after);
  chk('② 제목, verify 그대로', b.title === 't' && b.verify === undefined);
}
// ③ 소스에 줄 없음 / 고친 안 applied 아님
{ const s = mkStore('pending'); s.m.set('A', wb('A')); const r = im.trimDoneFix(s.o); chk('③ 고친 안이 applied 아니면 변경 0건', r.length === 0 && s.m.get('A').history.length === 0); }
{ const s = mkStore(); s.m.set('A', wb('A')); const r = im.trimDoneFix(Object.assign({}, s.o, { fixes: im.DONE_FIX.map(f => Object.assign({}, f, { line: 'NOT_IN_SOURCE();' })) }));
  chk('③ 소스에 조건 줄이 없으면 변경 0건', r.length === 0 && s.m.get('A').history.length === 0); }
// ④ 번호 없음, claimedBy, pending 아님
{ const s = mkStore(); s.m.set('C', wb('C', { before_after: 'orch-improve.js linkIncidents 에 ' + LINE + ' 를 넣음. workbench.js 문구 바꿈' })); s.m.set('D', wb('D', { claimedBy: 'S-X' })); s.m.set('E', wb('E', { status: 'applying' })); s.m.set('F', wb('F', { status: 'apply-failed' }));
  const before = JSON.stringify([...s.m.values()]); const r = im.trimDoneFix(s.o);
  chk('④ 번호 없는 글, claimedBy, pending 아닌 안 = 변경 0건', r.length === 0 && JSON.stringify([...s.m.values()]) === before, JSON.stringify(r)); }
// 남는 직접 대상 0개면 그대로
{ const s = mkStore(); s.m.set('G', { id: 'G', status: 'pending', history: [], targets: ['tools/VibeManager/orch-improve.js', 'tools/VibeManager/test/t_orch_improve.js'], testsAdded: [], before_after: P1 + P2 });
  const r = im.trimDoneFix(s.o); chk('남는 직접 대상 0개 = 그대로', r.length === 0 && s.m.get('G').history.length === 0); }
// ⑥ orch-batch 묶음 계산
{ const B = require(path.join(dir, 'orch-batch')); B.init({ paths: () => ({ root, vibeDir }) });
  const s = mkStore(); s.m.set('A', wb('A')); s.m.set('U', uc('U'));
  const before = [JSON.parse(JSON.stringify(s.m.get('A'))), JSON.parse(JSON.stringify(s.m.get('U')))];
  chk('⑥ 줄이기 전 = 두 안 모두 공용 파일 안이라 같은 묶음 불가', B.coreClash(before[0], [before[1]]) === true);
  im.trimDoneFix(s.o); const a = s.m.get('A'), u = s.m.get('U');
  const own = q => { const ad = new Set(q.testsAdded || []); return q.targets.filter(t => !ad.has(t)).map(t => t.toLowerCase()); }; const all = q => q.targets.map(t => t.toLowerCase());
  const ov = own(a).some(f => all(u).includes(f)) || own(u).some(f => all(a).includes(f));
  chk('⑥ 줄인 뒤 workbench.js 만 남은 안과 orch-usercheck.js 만 남은 안 = 공용 파일 충돌 없음, 대상 겹침 없음', B.coreClash(a, [u]) === false && !ov, JSON.stringify({ a: own(a), u: own(u) }));
}
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
