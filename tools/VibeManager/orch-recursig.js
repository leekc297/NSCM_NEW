// 재발 서명(recurSig). 개선안 20261127102322_SELF(L4 원장 20261126001528_VISION 단계 2, 문서 .vibe/orch/vision/concept_20261126_L4_struct_edits_workbench.js.md).
//   구조 개선안(L3)이 고친 원인을 서명으로 남긴다. 효력 뒤 그 서명이 다시 걸린 건수로 재발을 본다(L4 올림 교체는 단계 3).
//   서명 = { rules: 사건 규칙(R14 등), funcs: 대상 함수 { file, fn }, events: 이벤트 조건 { type, noRunId, running } }
//   events 조건: noRunId = 줄에 runId 없음, running = 그 시각 같은 창(wb) 또는 같은 화면에 끝 기록(chain.end) 없는 chain.start 가 있음
//   funcs 는 저장만 함(결함 절과 대조는 단계 3)
'use strict';

// rules 항목 = 'R14'(규칙 전체) 또는 'R5|gone'(사건 sig 앞부분). R5 는 진행 없음(R5|<이름>), 끝 기록 없이 사라짐(R5|gone|…), 창 다시 로드 끊김(R5|reloadcut|…)이 한 규칙이라 앞부분으로 가름(orch-watch.js raise R5 3곳)
const RULE_RE = /^R\d+(?:\|[\w.-]+)*$/;
const ruleHit = (entry, inc) => entry.includes('|') ? String(inc.sig || '').startsWith(entry) : String(inc.rule || '') === entry;
/** 입력(개선안 JSON 의 recurSig, 문자열 배열 허용) → 정규 서명. 빈 서명이면 null */
function norm(x) {
  if (!x || typeof x !== 'object') return null;
  const rules = [...new Set((Array.isArray(x.rules) ? x.rules : []).map(r => String(r).trim().replace(/^r/, 'R')).filter(r => RULE_RE.test(r)))].slice(0, 10);
  const funcs = []; const seenF = new Set();
  for (const f of (Array.isArray(x.funcs) ? x.funcs : [])) {
    let file = '', fn = '';
    if (f && typeof f === 'object') { file = String(f.file || ''); fn = String(f.fn || ''); } else { const m = /^\s*([^:\s]+)\s*:\s*([A-Za-z_$][\w$.]*)\s*$/.exec(String(f)); if (m) { file = m[1]; fn = m[2]; } }
    file = file.replace(/\\/g, '/').split('/').pop(); if (!file || !fn) continue; const k = `${file}:${fn}`; if (seenF.has(k)) continue; seenF.add(k); funcs.push({ file, fn });
  }
  const events = []; const seenE = new Set();
  for (const e of (Array.isArray(x.events) ? x.events : [])) {
    let o = null;
    if (e && typeof e === 'object') o = { type: String(e.type || ''), noRunId: !!e.noRunId, running: !!e.running };
    else { const s = String(e).trim(); const t = (/^([a-z][\w.]*)/.exec(s) || [])[1] || ''; o = { type: t, noRunId: /runId\s*없음|noRunId/i.test(s), running: /실행\s*중|running/i.test(s) }; }
    if (!o.type) continue; const k = `${o.type}|${o.noRunId}|${o.running}`; if (seenE.has(k)) continue; seenE.add(k); events.push(o);
  }
  if (!rules.length && !funcs.length && !events.length) return null;
  const out = { rules, funcs, events }; if (x.note) out.note = String(x.note).slice(0, 300); return out;
}

/** 그 시각 실행 중 판정용: chain.start, chain.end 를 시각 순으로 보고 (ms, wb, screen) 에 열린 체인이 있는지 */
function runningAt(events) {
  const evs = (events || []).filter(e => e && (e.type === 'chain.start' || e.type === 'chain.end') && Number.isFinite(e.ms)).sort((a, b) => a.ms - b.ms);
  // wb 번호는 창 프로세스(pid)마다 1부터 다시 매김. 두 줄 모두 pid 가 있으면 같은 pid 만 봄(창 다시 로드로 끝 기록 없이 남은 옛 프로세스 체인은 실행 중 아님)
  return (ms, wb, screen, pid) => {
    const open = new Map();
    for (const e of evs) { if (e.ms > ms) break; const k = e.runId || `${e.pid}|${e.wb}|${e.screen}`; if (e.type === 'chain.start') open.set(k, e); else open.delete(k); }
    for (const s of open.values()) { if (pid != null && s.pid != null && s.pid !== pid) continue; if ((wb != null && wb !== '' && s.wb === wb) || (screen && s.screen === screen)) return true; }
    return false;
  };
}

/** 효력 뒤 재발 건수. o = { incidents: [{ rule, ms|at }], events: [events.jsonl 줄], sinceMs, untilMs } . 반환 { n, rules: { R14: n }, events: n, items } */
function hits(sig, o) {
  const s = norm(sig); const res = { n: 0, rules: {}, events: 0, items: [] }; if (!s) return res;
  const since = Number.isFinite(o && o.sinceMs) ? o.sinceMs : 0; const until = Number.isFinite(o && o.untilMs) ? o.untilMs : Infinity;
  const msOf = x => Number.isFinite(x.ms) ? x.ms : Date.parse(String(x.at || '').replace(' ', 'T'));
  for (const inc of (o && o.incidents) || []) { const t = msOf(inc); if (!(t >= since && t <= until)) continue; const r = s.rules.find(en => ruleHit(en, inc)); if (!r) continue; res.rules[r] = (res.rules[r] || 0) + 1; res.n++; res.items.push({ kind: 'incident', rule: r, id: inc.id || '', ms: t }); }
  if (s.events.length) {
    const evs = (o && o.events) || []; const run = runningAt(evs);
    for (const e of evs) { const t = msOf(e); if (!(t >= since && t <= until)) continue;
      for (const c of s.events) { if (e.type !== c.type) continue; if (c.noRunId && e.runId) continue; if (c.running && !run(t - 1, e.wb, e.screen, e.pid)) continue;
        // runId 없는 줄 앞뒤 2초 안에 같은 화면, 같은 pid 의 runId 있는 같은 종류 줄이 있으면 짝 줄(Workbench 창 중지 단추가 VMW 작업 체인을 runId 로 따로 기록, 2026-11-25 03:19 SCP0005 등 4건)이라 재발 아님
        if (c.noRunId && e.screen && evs.some(x => x.type === e.type && x.runId && x.screen === e.screen && (x.pid == null || e.pid == null || x.pid === e.pid) && Math.abs(msOf(x) - t) <= 2000)) continue; res.events++; res.n++; res.items.push({ kind: 'event', type: e.type, wb: e.wb, screen: e.screen || '', ms: t }); break; } }
  }
  return res;
}

module.exports = { norm, hits, runningAt };
