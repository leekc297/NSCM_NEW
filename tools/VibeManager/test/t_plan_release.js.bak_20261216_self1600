// 개선안 20261129140130_VISION 시험: 반영 세션이 남긴 계획 기록(plan_state.json) 정리 — 임시 폴더, 실제 Claude 호출 없음
//   ① 사용자 계획 유지 ② 되돌린 안 정리 ③ 대체 안 이력 이동(정기 점검 경로) ④ applied 잔여 유지와 경고. 그 밖: 반려, 복원 안 됨, 맡은 안, 다시 등록한 계획
//   사용: node test/t_plan_release.js <VibeManager 폴더>
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'planrel-')); const vibeDir = path.join(root, '.vibe');
const W = (rel, s) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
W('tools/Harness/harness.json', JSON.stringify({ orch: { agentEnabled: false, checkerScanEnabled: false, worklistEnabled: false, historyEnabled: false, selfAutoApply: false } }));
const p = { root, vibeDir, extDir: path.join(root, 'installed'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); ev.init(vibeDir);
const agent = require(path.join(dir, 'orch-agent')); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [] });
const im = require(path.join(dir, 'orch-improve'));
const sc = require(path.join(dir, 'orch-selfcheck')); sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const PF = 'tools/Harness/plan_state.json';
const plan = (name, at) => W(PF, JSON.stringify({ plan: name, at: at || '2026-11-28 17:39:26', items: [{ name: 'A', status: 'done' }, { name: 'B', status: 'todo' }, { name: 'C', status: 'todo' }, { name: 'D', status: 'dropped' }] }));
const now = () => JSON.parse(fs.readFileSync(path.join(root, PF), 'utf8'));
const kept = name => now().plan === name && now().items.length === 4;
const prop = (id, status, o) => W(`.vibe/orch/proposals/${id}.json`, JSON.stringify(Object.assign({ id, status, title: id, targets: [], history: [{ at: '2026-11-28T18:03:24+09:00', by: 'VMO', what: '반영 실패. Claude exit 1 (시간 초과) · 대상 파일 5개 복원(x)' }] }, o || {})));
const rel = () => ev.tail().filter(e => e.type === 'plan.release');
const moved = id => (im.get(id).history || []).filter(h => /^계획 기록 정리: /.test(h.what));
(async () => {
  plan('사용자 계획'); chk('① 사용자 계획 유지', im.planRelease() === null && kept('사용자 계획'));
  plan('20261128000000_SELF'); chk('① 개선안 파일이 없는 ID 유지', im.planRelease() === null && kept('20261128000000_SELF'));

  prop('20261128000001_SELF', 'apply-failed'); plan('20261128000001_SELF'); let r = im.planRelease();
  chk('② 되돌린 안 정리: 계획 비움, 남은 항목 B, C 를 그 안 이력에', r && r.released && now().plan === '' && !now().items.length && moved('20261128000001_SELF').length === 1 && moved('20261128000001_SELF')[0].planItems.join() === 'B,C', JSON.stringify(r));
  chk('② events.jsonl plan.release 1줄, 되살릴 항목 포함', rel().length === 1 && rel()[0].id === '20261128000001_SELF' && rel()[0].items.length === 4);
  chk('② 다시 불러도 이력, 사건이 늘지 않음', im.planRelease() === null && rel().length === 1);
  plan('20261128000001_SELF', '2099-01-01 00:00:00'); r = im.planRelease();
  chk('② 마지막 이력 뒤에 다시 등록한 계획 유지', r && r.left && kept('20261128000001_SELF'), JSON.stringify(r));
  prop('20261128000002_SELF', 'apply-failed', { restored: false }); plan('20261128000002_SELF'); r = im.planRelease();
  chk('② 대상 복원 안 된 안 유지', r && r.left && kept('20261128000002_SELF'), JSON.stringify(r));
  prop('20261128000002_SELF', 'apply-failed', { history: [{ at: '2026-11-28T18:03:24+09:00', what: '반영 실패. x · 대상 파일 4개 복원 · 반영 뒤 다른 쪽이 고친 파일 a.js 는 되돌리지 않음(확인 필요)' }] }); im.planRelease();
  chk('② 옛 기록의 되돌리지 않은 파일 문구 = 유지', kept('20261128000002_SELF'));
  prop('20261128000003_SELF', 'apply-failed', { claimedBy: 's', autoWaitMs: Date.now() + 60000 }); plan('20261128000003_SELF'); im.planRelease();
  chk('② 세션이 맡은 안 유지', kept('20261128000003_SELF'));
  for (const st of ['pending', 'applying', 'approved']) { prop('20261128000004_SELF', st); plan('20261128000004_SELF'); im.planRelease(); chk(`② 상태 ${st} 유지`, kept('20261128000004_SELF')); }

  prop('20261128000005_SELF', 'superseded', { supersededBy: '20261128000006_SELF_2' }); prop('20261128000006_SELF_2', 'applied'); plan('20261128000005_SELF');
  const n0 = rel().length; await sc.tick(); // 정기 점검 경로
  chk('③ 대체 안 이력 이동(정기 점검)', now().plan === '' && moved('20261128000006_SELF_2').length === 1 && !moved('20261128000005_SELF').length && rel().length === n0 + 1 && rel().pop().to === '20261128000006_SELF_2');

  prop('20261128000007_VISION', 'pending'); plan('20261128000007_VISION', '2026-11-28 17:39:26'); im.reject('20261128000007_VISION', '사유', '사용자');
  chk('③ 반려하면 바로 정리', now().plan === '' && moved('20261128000007_VISION').length === 1);

  prop('20261128000008_SELF', 'applied'); plan('20261128000008_SELF'); r = im.planRelease();
  chk('④ applied 잔여 유지', r && r.status === 'applied' && r.left.join() === 'B,C' && kept('20261128000008_SELF'), JSON.stringify(r));
  const s7 = (await sc.run(['S7'], '시험')).checks.S7; const w = s7.items.filter(i => i.key === 'S7|planLeft|20261128000008_SELF');
  chk('④ applied 잔여 = 자가진단 경고 1건', w.length === 1 && w[0].level === 'warn' && /B, C/.test(w[0].detail), JSON.stringify(w));
  sc.dispose(); console.log(ok ? 'ALL PASS' : 'SOME FAIL'); try { fs.rmSync(root, { recursive: true, force: true }); } catch { } process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e && e.stack); process.exit(1); });
