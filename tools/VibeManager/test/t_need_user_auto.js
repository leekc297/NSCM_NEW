// 2026-12-04 사용자 지시 'VMO 의 사람 확인 필요도 미승인 대상 지정이 아니면 권장안으로 자동승인되도록' 시험. 임시 폴더만 씀
//   사용: node test/t_need_user_auto.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'needauto-')); const vibeDir = path.join(root, '.vibe'); fs.mkdirSync(path.join(vibeDir, 'orch'), { recursive: true });
const HJ = o => { fs.mkdirSync(path.join(root, 'tools', 'Harness'), { recursive: true }); fs.writeFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), JSON.stringify({ repairScope: 'DB_ONLY', orch: Object.assign({ busyCheck: false, agentEnabled: false, autoApplyAll: true, coreAutoApply: true }, o || {}) })); };
HJ();
const p = { root, vibeDir, extDir: path.join(root, 'ext'), claude: 'none', claudeModel: '' };
const ev = require(path.join(dir, 'orch-events')); const watch = require(path.join(dir, 'orch-watch')); const agent = require(path.join(dir, 'orch-agent'));
const im = require(path.join(dir, 'orch-improve')); const sc = require(path.join(dir, 'orch-selfcheck'));
ev.init(vibeDir); watch.init(p, {}); agent.init({ paths: () => p, serverSvc: null, loadQuick: () => [], needAutoMs: 0 });
sc.init({ paths: () => p, timer: false, autoSync: false, inventory: false, docStyle: false, incidents: false });
(async () => {
  let release = null; const hold = agent.withLock('test_hold', () => new Promise(r => { release = r; })); // 에이전트를 바쁘게 둠 = 넣은 조치가 대기열에서 기다림
  const mk = (sig, patch) => { const i = watch.raise('R12', { screen: '', sig, title: sig, evidence: {} }); watch.update(i.id, Object.assign({ status: 'need-user' }, patch || {}), { by: 'VMO', what: 'Claude 조치 중단, 사용자 확인 필요' }); return i.id; };
  const pa = im.add({ title: '판정 수정', evidence: 'x', targets: ['tools/VibeManager/a.js'], before_after: '전: a 후: b', sig: 'na-a' }, 'incident');
  const pg = im.add({ title: 'AS-IS 소스 수정', evidence: 'x', targets: ['GSCM/a.cs'], before_after: '전: a 후: b', sig: 'na-g' }, 'incident');
  const i1 = mk('na|prop-auto', { proposal: pa.id });
  const i2 = mk('na|prop-deny', { proposal: pg.id });
  const i3 = mk('na|rec', { agent: { next_for_user: 'tools/VibeManager/orch-batch.js 의 재발 판정 분기 확인 뒤 개선안 반영' } });
  const i4 = mk('na|rec-fe', { agent: { next_for_user: 'nscm-fe/src/pages/a.tsx 의 조회 버튼 수정' } });
  const i5 = mk('na|norec', { agent: { next_for_user: '' } });
  const i6 = mk('na|reload', { reload: true, agent: { next_for_user: 'tools/x.js 확인' } });
  const n = agent.autoNeedUser(); const g = id => watch.get(id);
  chk('① 개선안이 자동 반영 기준 통과 = 조치 중(자동 반영 담당), 기록에 사용자 지시', g(i1).status === 'acting' && g(i1).handler && g(i1).handler.by === 'autoapply' && g(i1).handler.ref === pa.id && !!g(i1).autoRec && (g(i1).actions || []).some(a => /사람 확인 → 자동 승인\(권장안 = 개선안/.test(a.what)), g(i1));
  chk('② 금지 목록 대상 개선안(AS-IS 소스) = 사람 확인 그대로', g(i2).status === 'need-user' && !g(i2).autoRec);
  let q = []; try { q = JSON.parse(fs.readFileSync(path.join(vibeDir, 'orch', 'agent_queue.json'), 'utf8')); } catch { }
  chk('③ 개선안 없이 다음 행동이 있음 = 열림 + 권장안을 지시로 대기열', g(i3).status === 'open' && !!g(i3).autoRec && JSON.stringify(q).includes(i3) && JSON.stringify(q).includes('권장안 자동 진행'), { st: g(i3).status, q });
  chk('④ 다음 행동이 DB MODE 의 FE 소스 = 사람 확인 그대로', g(i4).status === 'need-user' && agent.recDenied('nscm-be/src/A.java 수정') === 'DB MODE 의 FE·BE' && agent.recDenied('GSCM/x.cs 확인') === 'AS-IS 소스' && agent.recDenied('tools/a.js 수정') === '');
  chk('⑤ 권장안 없음, 창 다시 로드 사건 = 그대로', g(i5).status === 'need-user' && g(i6).status === 'need-user' && n === 2, n);
  watch.update(i3, { status: 'need-user' }, { by: 'VMO', what: '다시 사람 확인' });
  chk('⑥ 권장안 자동 진행은 사건마다 1번(다시 사람 확인이 되면 반복하지 않음)', agent.autoNeedUser() === 0 && g(i3).status === 'need-user');
  HJ({ autoDenyKeys: [] }); const i7 = mk('na|prop-g2', { proposal: im.add({ title: 'AS-IS 2', evidence: 'x', targets: ['GSCM/b.cs'], before_after: '전 후', sig: 'na-g2' }, 'incident').id });
  HJ({ needUserAuto: false }); const i8 = mk('na|off', { proposal: im.add({ title: '판정 2', evidence: 'x', targets: ['tools/VibeManager/b.js'], before_after: '전 후', sig: 'na-b' }, 'incident').id });
  chk('⑦ orch.needUserAuto false = 하지 않음', agent.autoNeedUser() === 0 && g(i8).status === 'need-user');
  HJ({ autoDenyKeys: [] });
  chk('⑧ 사용자가 금지 목록을 비우면 AS-IS 안도 자동', agent.autoNeedUser() >= 1 && g(i7).status === 'acting');
  // 개선안 20261210222929_SELF: 업무 작업에서 중지(job.item.end cancel)한 화면의 사람 확인 사건은 자동 재조치 안 함
  const mkS = (scr, sig) => { const i = watch.raise('R1', { screen: scr, sig, title: sig, evidence: {} }); watch.update(i.id, { status: 'need-user', agent: { next_for_user: 'tools/VibeManager/orch-batch.js 확인 뒤 개선안 반영' } }, { by: 'VMO', what: '사용자 확인 필요' }); return i.id; };
  const i10 = mkS('SSPX01', 'na|cancel'); const i11 = mkS('SSPX02', 'na|nocancel');
  watch.onEvent({ type: 'job.item.end', job: 'J_T', screen: 'SSPX01', status: 'cancel', ms: Date.now() });
  agent.autoNeedUser();
  chk('⑩ cancel 뒤 그 화면 사건 = 사람 확인 그대로, 중지 표시와 기록', g(i10).status === 'need-user' && !g(i10).autoRec && !!g(i10).cancelHold && g(i10).cancelJob === 'J_T' && (g(i10).actions || []).some(a => /중지\(cancel\)/.test(a.what)), g(i10));
  chk('⑪ 중지 안 한 다른 화면 사건 = 종전대로 자동 진행', g(i11).status === 'open' && !!g(i11).autoRec && !g(i11).cancelHold, g(i11));
  const src = fs.readFileSync(path.join(dir, 'orch-agent.js'), 'utf8');
  chk('⑨ 조치 결과가 사람 확인이면 바로 다시 판정, 창이 열린 동안 1분마다 판정, 닫으면 멈춤', src.includes("if (patch.status === 'need-user') setTimeout(autoNeedUser, 100);") && src.includes('needTimer = setInterval(() => { autoNeedUser();') && src.includes('opts.needAutoMs || 60000)') && src.includes('if (needTimer) { clearInterval(needTimer); needTimer = null; }'));
  // 개선안 20261217230705_SELF: AS-IS 원본 보호 접두 = 선택한 프로젝트 paths.asisSrc. 없으면 GSCM(NSCM 판정 같음)
  HJ();
  chk('⑫ project.json 없음 = GSCM 접두', sc.asisPrefix(root) === 'GSCM' && sc.isAsisPath('GSCM/a.cs') && !sc.isAsisPath('LEGACY/a.pbl') && sc.autoEligible({ targets: ['GSCM/a.cs'], before_after: '전 후' }).ok === false);
  fs.mkdirSync(path.join(root, 'vibe'), { recursive: true }); fs.writeFileSync(path.join(root, 'vibe', 'project.json'), JSON.stringify({ id: 'T', kind: 'conversion', paths: { asisSrc: 'LEGACY' } }));
  const eL = sc.autoEligible({ targets: ['LEGACY/a.pbl'], before_after: '전 후' }); const eG = sc.autoEligible({ targets: ['GSCM/a.cs'], before_after: '전 후' });
  chk('⑬ asisSrc LEGACY = LEGACY/a.pbl 승인 대상, GSCM/a.cs 는 보호 대상 아님', sc.asisPrefix() === 'LEGACY' && eL.ok === false && /AS-IS 소스 LEGACY\/a\.pbl/.test(eL.why) && eG.ok === true, { eL, eG });
  chk('⑭ asisSrc LEGACY = 권장안 문구, 승인 문장도 LEGACY', agent.recDenied('LEGACY/a.pbl 수정') === 'AS-IS 소스' && agent.recDenied('LEGACY\\b.pbl 확인') === 'AS-IS 소스' && agent.recDenied('GSCM/x.cs 확인') === '' && sc.approvalNote({ autoApplyAll: true, coreAutoApply: true, scope: 'DB_ONLY', denyKeys: ['asisSource'] }).includes('AS-IS 소스(LEGACY/)'));
  fs.writeFileSync(path.join(root, 'vibe', 'project.json'), JSON.stringify({ id: 'T', kind: 'conversion', paths: { asisSrc: path.join(root, 'src', 'asis') } }));
  chk('⑮ asisSrc 가 프로젝트 안 절대 경로 = 상대 접두 src/asis', sc.asisPrefix() === 'src/asis' && sc.isAsisPath('src/asis/w.pbl') && sc.isAsisPath('SRC/ASIS/w.pbl', { ci: true }) && !sc.isAsisPath('SRC/ASIS/w.pbl'));
  fs.rmSync(path.join(root, 'vibe'), { recursive: true, force: true });
  agent.stop('시험'); if (release) release({ ok: true }); await hold; await new Promise(r2 => setTimeout(r2, 200)); agent.stop('시험');
  try { agent.dispose(); } catch { } try { sc.dispose(); } catch { } try { im.dispose(); } catch { }
  try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL 예외', e.stack); process.exit(1); });
