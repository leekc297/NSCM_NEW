// VMO 개선안, 사건 목록 보기 계약(개선안 20261202091416_SELF, 2026-12-03)
//   보낼 행(pick)과 마지막 활동 시각(lastMsOf)을 이 파일 한 곳에서 정함. 화면(workbench.js postProposals, postIncidents → orchestra.js prLast, incLast)과
//   감지기(orch-usercheck.js noteUi)가 같은 값을 씀.
//   종전: 보낼 행 = 파일 이름 역순 100건(개선안), 150건(사건). 화면 시각과 감지기 시각의 필드 조합이 달랐음(사건 at, lastAt 이 감지기에 없음).
//   사례: 12-01 개선안 840건 중 이름 역순 175번째 pending 의 이력 08:59:24 가 최신인데 화면에 없음, ui.json miss 50행
'use strict';
const OPEN = { prop: /^(pending|approved|applying|apply-failed)$/, inc: /^(open|acting|need-user)$/ };
// 개선안 20261210165322_INC: 'YYYY-MM-DD' 단독 값은 로컬 자정으로 읽음(Date.parse 는 UTC 자정 = 09:00). orchestra.js tsOf 도 같은 계산
const tsOf = s => { if (typeof s === 'number') return isFinite(s) ? s : 0; const v = String(s || '').trim(); const t = Date.parse(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(v) ? v + 'T00:00:00' : v.replace(' ', 'T')); return isFinite(t) ? t : 0; };
const num = v => { const n = Number(v); return isFinite(n) && n > 0 ? n : 0; };
/** 마지막 활동 시각(ms). kind = 'prop' | 'inc'. prop = max(ms, at, history[].at), inc = max(ms, lastMs, at, lastAt, actions[].at) */
function lastMsOf(kind, x) {
  if (!x) return 0;
  let m = Math.max(num(x.ms), tsOf(x.at));
  if (kind === 'inc') { m = Math.max(m, num(x.lastMs), tsOf(x.lastAt)); for (const a of x.actions || []) { const t = tsOf(a && a.at); if (t > m) m = t; } }
  else { for (const h of x.history || []) { const t = tsOf(h && h.at); if (t > m) m = t; } }
  return m;
}
/** 끝나지 않은 상태인지(이 상태의 행은 건수 제한 없이 보냄) */
const isOpen = (kind, x) => !!x && (OPEN[kind === 'inc' ? 'inc' : 'prop']).test(String(x.status || ''));
/** 보낼 행: 끝나지 않은 상태는 전부, 나머지는 마지막 활동 시각 내림차순 n건. 결과는 마지막 활동 시각 내림차순 */
function pick(kind, rows, n) {
  const all = (rows || []).filter(Boolean).map(x => ({ x, t: lastMsOf(kind, x) }));
  const open = all.filter(r => isOpen(kind, r.x));
  const rest = all.filter(r => !isOpen(kind, r.x)).sort((a, b) => b.t - a.t).slice(0, Math.max(0, Number(n) || 0));
  return open.concat(rest).sort((a, b) => b.t - a.t).map(r => r.x);
}
module.exports = { lastMsOf, pick, isOpen, tsOf, OPEN };
