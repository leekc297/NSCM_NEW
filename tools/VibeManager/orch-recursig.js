// 재발 서명(recurSig). 개선안 20261127102322_SELF(L4 원장 20261126001528_VISION 단계 2, 문서 .vibe/orch/vision/concept_20261126_L4_struct_edits_workbench.js.md).
//   구조 개선안(L3)이 고친 원인을 서명으로 남긴다. 효력 뒤 그 서명이 다시 걸린 건수로 재발을 본다(L4 올림 교체는 단계 3).
//   서명 = { rules: 사건 규칙(R14 등), funcs: 대상 함수 { file, fn }, events: 이벤트 조건 { type, noRunId, running } }
//   events 조건: noRunId = 줄에 runId 없음, running = 그 시각 같은 창(wb) 또는 같은 화면에 끝 기록(chain.end) 없는 chain.start 가 있음
//   events 조건 { type: 'overtook', kind } = 입장 추월(overtakes). 읽지 못한 조건 글 = unparsed(세지 않음)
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
  // 개선안 20261201231418_INC: 읽지 못한 조건 글은 unparsed 에 남김(세지 않음, 종전에는 흔적 없이 버림). 추월 조건 overtook = { type: 'overtook', kind } (글 'overtook admit' 또는 'overtook kind=admit')
  const events = []; const seenE = new Set(); const unparsed = [];
  for (const e of (Array.isArray(x.events) ? x.events : [])) {
    let o = null; let raw = '';
    if (e && typeof e === 'object') { o = { type: String(e.type || ''), noRunId: !!e.noRunId, running: !!e.running }; if (o.type === 'overtook') o.kind = String(e.kind || ''); raw = JSON.stringify(e); }
    else { const s = String(e).trim(); raw = s; const t = (/^([a-z][\w.]*)/.exec(s) || [])[1] || ''; o = { type: t, noRunId: /runId\s*없음|noRunId/i.test(s), running: /실행\s*중|running/i.test(s) };
      if (t === 'overtook') { o = { type: t, kind: (/^overtook\s+(?:kind\s*=\s*)?([a-z][\w-]*)/.exec(s) || [])[1] || '' }; } }
    if (!o.type) { if (raw && unparsed.length < 10 && !unparsed.includes(raw.slice(0, 200))) unparsed.push(raw.slice(0, 200)); continue; }
    if (o.type === 'overtook') { o = { type: 'overtook', kind: o.kind || '' }; }
    const k = o.type === 'overtook' ? `overtook|${o.kind}` : `${o.type}|${o.noRunId}|${o.running}`; if (seenE.has(k)) continue; seenE.add(k); events.push(o);
  }
  if (!rules.length && !funcs.length && !events.length) return null;
  const out = { rules, funcs, events }; if (unparsed.length) out.unparsed = unparsed; if (x.note) out.note = String(x.note).slice(0, 300);
  const broad = rules.filter(isBroadRule).map(r => `rule:${r}`).concat(events.filter(isBroadEvent).map(e => `event:${e.type}`)); if (broad.length) out.broad = broad;
  return out;
}
// 개선안 20261210013334_SELF(L4 원장 20261204025953_VISION 단계 2): 넓은 조건 = 효력 뒤 사건 전부를 잡는 조건. 셈에 넣지 않고 broad 에 표시함
//   R12 단독, 'R12|S숫자' 뒤 칸 없음(자가점검 항목 전체), events type incident(사건 이벤트 전체). 20261202091416_SELF 서명이 U8 과 원인이 다른 R12 사건까지 세어 L4 오판
const isBroadRule = r => r === 'R12' || /^R12\|S\d+$/.test(r);
const isBroadEvent = e => e && e.type === 'incident';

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

/** 입장 추월: 먼저 대기를 시작한 화면이 아직 대기 중인데 늦게 시작한 다른 화면의 wait.end(gave_up false)가 먼저 나온 줄 목록.
 *  대기 짝 = (src, pid, kind, screen). 끝 = wait.end 또는 wait.gone. 끝 기록 없는 대기는 max_sec(없으면 14400초)까지만 열린 것으로 봄. kind 빈 값 = 종류 무관(같은 종류끼리만 비교) */
function overtakes(events, kind) {
  const evs = (events || []).filter(e => e && (e.type === 'wait.start' || e.type === 'wait.end' || e.type === 'wait.gone') && Number.isFinite(e.ms) && (!kind || e.kind === kind)).sort((a, b) => a.ms - b.ms);
  const key = e => `${e.src || ''}|${e.pid == null ? '' : e.pid}|${e.kind || ''}|${e.screen || ''}`;
  const open = new Map(); const out = [];
  for (const e of evs) {
    const k = key(e);
    if (e.type === 'wait.start') { open.set(k, e); continue; }
    const s = open.get(k); open.delete(k);
    if (e.type !== 'wait.end' || e.gave_up || !s) continue;
    const by = [...open.values()].filter(o => o.kind === s.kind && (o.screen || '') !== (s.screen || '') && o.ms < s.ms && e.ms <= o.ms + (Number(o.max_sec) || 14400) * 1000);
    if (by.length) out.push({ e, start: s, by });
  }
  return out;
}

const msOf = x => Number.isFinite(x.ms) ? x.ms : Date.parse(String(x.at || '').replace(' ', 'T'));
/** 효력 뒤 재발 건수. o = { incidents: [{ rule, ms|at }], events: [events.jsonl 줄], sinceMs, untilMs, nowMs } .
 *  반환 { n, rules: { R14: n }, events: n, items, base, baseFrom, baseTo, recur } + 넓은 조건이 있으면 broad, 셀 조건이 넓은 조건뿐이면 unmeasured true(n 0)
 *  개선안 20261210013334_SELF: base = 효력 전 같은 길이 구간 [since - 길이, since) 건수. n ≤ base 면 recur false(재발 아님). baseCut = 이벤트 조건이 있는데 events 첫 줄이 기준 구간 시작보다 늦음(기준선 미확인) */
function hits(sig, o) {
  const s0 = norm(sig); const res = { n: 0, rules: {}, events: 0, items: [], base: 0, recur: false }; if (!s0) return res;
  const s = Object.assign({}, s0, { rules: s0.rules.filter(r => !isBroadRule(r)), events: s0.events.filter(e => !isBroadEvent(e)) });
  if (s0.broad) { res.broad = s0.broad; if (!s.rules.length && !s.events.length) { res.unmeasured = true; return res; } }
  if (!s.rules.length && !s.events.length) return res;
  const since = Number.isFinite(o && o.sinceMs) ? o.sinceMs : 0; const until = Number.isFinite(o && o.untilMs) ? o.untilMs : Infinity;
  const evs = (o && o.events) || []; const incs = (o && o.incidents) || [];
  count(s, incs, evs, since, until, res);
  // 기준선: 끝이 열려 있으면(untilMs 없음) nowMs, 없으면 지금 시각과 입력 마지막 시각 중 큰 값까지를 길이로 봄
  let end = until; if (!Number.isFinite(end)) { end = Number.isFinite(o && o.nowMs) ? o.nowMs : Date.now(); for (const x of evs) { const t = msOf(x); if (t > end) end = t; } for (const x of incs) { const t = msOf(x); if (t > end) end = t; } }
  const len = Math.max(0, end - since); const bFrom = since - len; const bTo = since - 1;
  if (since > 0 && len > 0) { const b = { n: 0, rules: {}, events: 0, items: [] }; count(s, incs, evs, Math.max(0, bFrom), bTo, b); res.base = b.n; res.baseFrom = Math.max(0, bFrom); res.baseTo = bTo;
    if (s.events.length) { let first = Infinity; for (const x of evs) { const t = msOf(x); if (t < first) first = t; } if (!(first <= res.baseFrom)) res.baseCut = true; } }
  res.recur = res.n > res.base;
  return res;
}
/** 구간 [since, until] 건수를 res 에 더함(사건 규칙, 이벤트 조건, 추월 조건) */
function count(s, incs, evs, since, until, res) {
  for (const inc of incs) { const t = msOf(inc); if (!(t >= since && t <= until)) continue; const r = s.rules.find(en => ruleHit(en, inc)); if (!r) continue; res.rules[r] = (res.rules[r] || 0) + 1; res.n++; res.items.push({ kind: 'incident', rule: r, id: inc.id || '', ms: t }); }
  if (s.events.length) {
    const run = runningAt(evs);
    for (const e of evs) { const t = msOf(e); if (!(t >= since && t <= until)) continue;
      for (const c of s.events) { if (e.type !== c.type) continue; if (c.noRunId && e.runId) continue; if (c.running && !run(t - 1, e.wb, e.screen, e.pid)) continue;
        // runId 없는 줄 앞뒤 2초 안에 같은 화면, 같은 pid 의 runId 있는 같은 종류 줄이 있으면 짝 줄(Workbench 창 중지 단추가 VMW 작업 체인을 runId 로 따로 기록, 2026-11-25 03:19 SCP0005 등 4건)이라 재발 아님
        if (c.noRunId && e.screen && evs.some(x => x.type === e.type && x.runId && x.screen === e.screen && (x.pid == null || e.pid == null || x.pid === e.pid) && Math.abs(msOf(x) - t) <= 2000)) continue; res.events++; res.n++; res.items.push({ kind: 'event', type: e.type, wb: e.wb, screen: e.screen || '', ms: t }); break; } }
    // 추월 조건: wait.end 1줄당 1건(여러 화면을 앞질러도 1건). 조건 여러 개가 같은 줄을 잡으면 1번만 셈
    const seenO = new Set();
    for (const c of s.events.filter(x => x.type === 'overtook')) {
      for (const ov of overtakes(evs, c.kind)) { const t = ov.e.ms; if (!(t >= since && t <= until) || seenO.has(ov.e)) continue; seenO.add(ov.e);
        res.events++; res.n++; res.items.push({ kind: 'event', type: 'overtook', waitKind: ov.e.kind || '', screen: ov.e.screen || '', over: ov.by.map(b => b.screen || ''), ms: t }); }
    }
  }
  return res;
}

module.exports = { norm, hits, runningAt, overtakes };
