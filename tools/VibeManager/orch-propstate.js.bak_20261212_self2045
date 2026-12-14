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
/** 마지막 반영 실패 시각('반영 실패 진단' 줄은 재진단 기록이라 뺌). 병렬 묶음 실패 줄('병렬 반영에서 합격하지 못함', 개선안 20261201180703_SELF)도 셈. 기록이 없으면 등록 시각 */
function lastFailMs(p) { const f = ((p && p.history) || []).filter(h => /^(반영 실패(?!\s*진단)|병렬 반영에서 합격하지 못함)/.test(String(h.what || '').trim())); return f.length ? msOf(f[f.length - 1].at) : Number(p && p.ms) || 0; }
/** 마지막 반영 실패 뒤 재진단 시각. 없으면 0 */
function repairAfterFail(p) { const ra = p && p.repair && p.repair.at ? msOf(p.repair.at) : 0; return ra && ra >= lastFailMs(p) ? ra : 0; }
/** done = 반영 완료(대체 안을 따라간 마지막 안 포함) · hold = 사람 판단 대기(userHold, 또는 마지막 실패 뒤 재진단 stop) · open = 그 밖 */
function stateOf(p, byId) {
  if (!p) return 'open'; if (p.status === 'applied') return 'done';
  if (p.status === 'superseded') { const q = lastOf(p, byId); if (q && q !== p && q.status === 'applied') return 'done'; }
  if (p.userHold) return 'hold';
  if (p.repair && p.repair.decision === 'stop' && repairAfterFail(p)) return 'hold';
  return 'open';
}
module.exports = { lastOf, stateOf, lastFailMs, repairAfterFail };
