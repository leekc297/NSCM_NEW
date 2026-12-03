// 대체되거나 되돌린 개선안의 계획 기록(tools/Harness/plan_state.json)을 창 다시 로드 없이 정리(개선안 20261129212957_SELF)
//   사용: node tools/Harness/plan_release.js         조건이 맞으면 계획을 비우고 결과 1줄 출력
//         node tools/Harness/plan_release.js --dry   사본에서 같은 정리를 돌려 결과만 출력(저장소 파일 무변경)
//   판정과 쓰기 = tools/VibeManager/orch-improve.js planRelease. 조건이 안 맞으면 이유만 출력하고 고치지 않음
//   종료 코드: 0 = 정리함 또는 정리 안 함(이유 출력), 1 = 읽기, 쓰기 오류, 2 = 모르는 옵션(아무것도 쓰지 않음)
//   되살리기: .vibe/orch/events.jsonl 의 plan.release 줄 items 로 plan_state.py set 을 다시 실행
//   orch-agent, orch-improve, orch-selfcheck 의 init 은 부르지 않음(사본 정리, 대기열 복원, 타이머가 돌지 않게 함)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
// 2026-12-03 VMO 20261202234729_SELF: 프로젝트 루트 = vibe-ctx.projectRoot(), harness.json = vibe-ctx.harnessFile()(NSCM = 종전 tools/Harness/../.. 와 tools/Harness/harness.json). 해석 실패 = 종전 계산
const VM = path.resolve(__dirname, '..', 'VibeManager');
const CTX = (() => { try { const c = require(path.join(VM, 'vibe-ctx')); return { root: c.projectRoot(), harness: c.harnessFile() }; } catch (_) { return null; } })();
const ROOT = CTX ? CTX.root : path.resolve(__dirname, '..', '..');
const HARNESS_REL = CTX ? path.relative(CTX.root, CTX.harness).split(path.sep).join('/') : 'tools/Harness/harness.json';

/** root 의 계획을 planRelease 로 정리. 반환 { r, errs }. planRelease 가 삼키는 오류는 errlog 구독으로 받음 */
function release(root) {
  const agent = require(path.join(VM, 'orch-agent'));
  const ev = require(path.join(VM, 'orch-events'));
  const errlog = require(path.join(VM, 'orch-errlog'));
  const im = require(path.join(VM, 'orch-improve'));
  const vibeDir = path.join(root, '.vibe');
  const paths0 = agent.paths; const evFile0 = ev.file(); const errs = [];
  const off = errlog.on(e => errs.push(`${e.fn}: ${e.msg}`));
  agent.paths = () => ({ root, vibeDir });
  try { ev.init(vibeDir); return { r: im.planRelease(), errs }; }
  finally { agent.paths = paths0; off(); if (evFile0) ev.init(path.dirname(path.dirname(evFile0))); }
}

/** plan_state.json, harness.json, proposals 의 json 만 임시 폴더로 복사해 정리하고 임시 폴더를 지움 */
function dryRelease(root) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'planrel-dry-'));
  try {
    const copy = rel => { const from = path.join(root, rel); if (!fs.existsSync(from)) return; const to = path.join(tmp, rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
    copy('tools/Harness/plan_state.json'); copy(HARNESS_REL);
    const pd = '.vibe/orch/proposals';
    if (fs.existsSync(path.join(root, pd))) for (const n of fs.readdirSync(path.join(root, pd))) if (n.endsWith('.json')) copy(`${pd}/${n}`);
    return release(tmp);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

/** 반환 { code, text, r } */
function run(argv, opt) {
  const root = path.resolve((opt && opt.root) || ROOT);
  const bad = (argv || []).filter(a => a !== '--dry');
  if (bad.length) return { code: 2, text: `모르는 옵션: ${bad.join(' ')}. 사용: node tools/Harness/plan_release.js [--dry]`, r: null };
  const dry = (argv || []).includes('--dry'); const tag = dry ? '[시험 실행, 파일 무변경] ' : '';
  let x; try { x = dry ? dryRelease(root) : release(root); } catch (e) { x = { r: null, errs: [e.message] }; }
  const { r, errs } = x; let text;
  if (r && r.released) text = `계획 기록 정리: ${r.released} 남은 항목 ${r.items.length}개(${r.items.join(', ')})를 ${r.to} 이력에 적고 계획을 비움`;
  else if (r) text = `정리 안 함: ${r.id}(${r.status}) ${r.why}. 남은 항목 ${r.left.length}개`;
  else text = errs.length ? '정리 못 함' : '정리 안 함: 남은 항목이 있는 개선안 계획 없음';
  if (errs.length) text += ` · 오류 ${errs.join(' / ')}`;
  return { code: errs.length ? 1 : 0, text: tag + text, r };
}

module.exports = { run };
if (require.main === module) { const x = run(process.argv.slice(2)); (x.code ? console.error : console.log)(x.text); process.exitCode = x.code; }
