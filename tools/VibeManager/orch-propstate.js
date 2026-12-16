// orch-propstate.js: 개선안 처리 상태 판정(개선안 20261130090917_SELF). 감지기 U11, U21(orch-usercheck.js), 진단 사다리(orch-ladder.js), 열린 일 장부(orch-worklist.js)가 같이 쓴다
//   대체 안 따라가기와 사람 판단 대기 판정이 5곳에 따로 있고 조건이 달라 같은 안이 두 감지기에서 사건이 됨(20261126153056_SELF)
'use strict';
/** 대체(superseded)된 안을 supersededBy 로 따라간 마지막 안. byId = id → 개선안. 가리키는 안이 없으면 null, keepLast 면 없는 안 앞의 안. 되풀이 참조는 다시 만난 안에서 멈춤 */
function lastOf(p, byId, keepLast) {
  let q = p || null; const seen = new Set();
  while (q && q.status === 'superseded' && q.supersededBy && !seen.has(q.id)) { seen.add(q.id); const nx = byId(q.supersededBy) || null; if (!nx && keepLast) break; q = nx; }
  return q;
}
const msOf = t => { const v = Date.parse(String(t || '').replace(' ', 'T')); return Number.isFinite(v) ? v : 0; };
/** history 글이 반영 실패 기록인가(개선안 20261205142214_INC). 재진단 줄 '반영 실패 진단'과 안내 글 '반영 실패한 <id> 의 추가 항목'은 아님.
 *  '반영 실패(준비 확인)'은 실패로 봄: BATCH JOB 재시도(orch-batch retryCause '대상 파일 없음')와 실패 뒤 재진단 판정이 이 줄을 씀. U21 은 orch-usercheck applyFailKind 가 준비 확인 줄을 따로 뺌 */
const isFailLine = w => /^반영 실패(?!한|\s*진단)/.test(String(w || '').trim());
/** 마지막 반영 실패 시각(isFailLine). 병렬 묶음 실패 줄('병렬 반영에서 합격하지 못함', 개선안 20261201180703_SELF)도 셈. 기록이 없으면 등록 시각 */
function lastFailMs(p) { const f = ((p && p.history) || []).filter(h => isFailLine(h.what) || /^병렬 반영에서 합격하지 못함/.test(String(h.what || '').trim())); return f.length ? msOf(f[f.length - 1].at) : Number(p && p.ms) || 0; }
const isFailRow = w => isFailLine(w) || /^병렬 반영에서 합격하지 못함/.test(String(w || '').trim());
const isDiagRow = w => /^반영 실패\s*진단/.test(String(w || '').trim());
/** 마지막 반영 실패 뒤 재진단 시각. 없으면 0.
 *  두 시각이 같은 초면(개선안 20261213144130_SELF) history 의 마지막 반영 실패 줄과 마지막 반영 실패 진단 줄 순서로 정함. 진단 줄이 실패 줄보다 앞이면 0. 두 줄 중 하나라도 없으면 종전대로 진단이 뒤라고 봄 */
function repairAfterFail(p) {
  const ra = p && p.repair && p.repair.at ? msOf(p.repair.at) : 0; const lf = lastFailMs(p);
  if (!ra || ra < lf) return 0; if (ra > lf) return ra;
  const h = (p && p.history) || []; let fi = -1, di = -1; h.forEach((x, i) => { const w = x && x.what; if (isFailRow(w)) fi = i; else if (isDiagRow(w)) di = i; });
  return fi >= 0 && di >= 0 && di < fi ? 0 : ra;
}
/** 보류(park)한 대기 안인가(개선안 20261209073902_INC). 사람 판단 대기와 같이 있어도 true. 반영 줄(orch-selfcheck applyQueue)과 U3 대기 수가 같이 씀 */
const isParked = p => !!(p && p.park && p.status === 'pending');
/** done = 반영 완료(대체 안을 따라간 마지막 안 포함) · hold = 사람 판단 대기(userHold, 또는 마지막 실패 뒤 재진단 stop) · park = 보류한 대기 안(hold 가 먼저) · open = 그 밖 */
function stateOf(p, byId) {
  if (!p) return 'open'; if (p.status === 'applied') return 'done';
  if (p.status === 'superseded') { const q = lastOf(p, byId); if (q && q !== p && q.status === 'applied') return 'done'; }
  if (p.userHold) return 'hold';
  if (p.repair && p.repair.decision === 'stop' && repairAfterFail(p)) return 'hold';
  if (isParked(p)) return 'park';
  return 'open';
}
module.exports = { lastOf, stateOf, isParked, isFailLine, lastFailMs, repairAfterFail };
