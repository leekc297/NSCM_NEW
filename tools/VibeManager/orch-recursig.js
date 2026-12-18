// 재발 서명(recurSig). 개선안 20261127102322_SELF(L4 원장 20261126001528_VISION 단계 2, 문서 .vibe/orch/vision/concept_20261126_L4_struct_edits_workbench.js.md).
//   구조 개선안(L3)이 고친 원인을 서명으로 남긴다. 효력 뒤 그 서명이 다시 걸린 건수로 재발을 본다(L4 올림 교체는 단계 3).
//   서명 = { rules: 사건 규칙(R14 등), funcs: 대상 함수 { file, fn }, events: 이벤트 조건 { type, noRunId, running } }
//   events 조건: noRunId = 줄에 runId 없음, running = 그 시각 같은 창(wb) 또는 같은 화면에 끝 기록(chain.end) 없는 chain.start 가 있음
//   events 조건 { type: 'overtook', kind } = 입장 추월(overtakes). 읽지 못한 조건 글 = unparsed(세지 않음)
//   events 조건 where = { 칸: 값 }(개선안 20261212181926_INC). 줄의 칸이 값과 다 맞을 때만 셈. 글로는 'selfcheck stale=true restaleNo=2'
//     type, noRunId, running, where 로 읽고 글이나 칸이 남으면 조건 전체를 unparsed 에 원문으로 남김(종전 = 남은 글을 버리고 type 만 셈)
//   funcs 는 저장만 함(결함 절과 대조는 단계 3)
'use strict';

// rules 항목 = 'R14'(규칙 전체) 또는 'R5|gone'(사건 sig 앞부분). R5 는 진행 없음(R5|<이름>), 끝 기록 없이 사라짐(R5|gone|…), 창 다시 로드 끊김(R5|reloadcut|…)이 한 규칙이라 앞부분으로 가름(orch-watch.js raise R5 3곳)
// 개선안 20261212213934_INC: 칸 글자 = '|', 줄바꿈 밖 전부(한글, 공백 허용. 'R12|S13|U21|대상 어긋남'). 종전 [\w.-] 는 사건 서명 4개를 표시 없이 버림. 읽지 못한 규칙 글은 unparsed 에 남김
const RULE_RE = /^R\d+(?:\|[^|\r\n]+)*$/;
const ruleHit = (entry, inc) => entry.includes('|') ? String(inc.sig || '').startsWith(entry) : String(inc.rule || '') === entry;
// where 칸 이름, 값. 값 = 참거짓, 숫자, 빈 글 아닌 글자. 빈 글은 모든 줄에 포함되므로 조건으로 쓰지 않음
const KEY_RE = /^[A-Za-z_]\w*$/;
const whereVal = v => typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.trim() !== '');
/** 객체 조건 { type, noRunId, running, where } (overtook 은 kind) → 조건. 읽지 못한 칸이 있으면 null */
function condOfObj(e) {
  const type = String(e.type || ''); const ov = type === 'overtook'; if (!type) return null;
  const flag = v => v == null || typeof v === 'boolean';
  for (const k of Object.keys(e)) if (!['type', 'noRunId', 'running', 'where'].includes(k) && !(k === 'kind' && (ov || e.kind == null || e.kind === ''))) return null;
  if (!flag(e.noRunId) || !flag(e.running)) return null;
  const w = e.where == null ? {} : e.where; if (typeof w !== 'object' || Array.isArray(w)) return null;
  const ks = Object.keys(w); if (ks.some(k => !KEY_RE.test(k) || !whereVal(w[k]))) return null;
  if (ov) return ks.length || e.noRunId || e.running ? null : { type, kind: String(e.kind || '') };
  const o = { type, noRunId: !!e.noRunId, running: !!e.running }; if (ks.length) o.where = Object.assign({}, w);
  return o;
}
/** 글 조건 'type 칸=값 칸="빈칸 있는 값" runId 없음 실행 중' → 조건. 남은 글이 있으면 null. 따옴표 없는 true, false, 숫자는 그 형으로 읽음 */
function condOfText(s) {
  const type = (/^([a-z][\w.]*)/.exec(s) || [])[1] || ''; if (!type) return null;
  let rest = s.slice(type.length); if (rest && !/^[\s,·]/.test(rest)) return null;
  if (type === 'overtook') { const m = /^\s*(?:(?:kind\s*=\s*)?([a-z][\w-]*))?\s*$/.exec(rest); return m ? { type, kind: m[1] || '' } : null; }
  const o = { type, noRunId: false, running: false }; const where = {}; let bad = false;
  rest = rest.replace(/(^|[\s,·])([A-Za-z_]\w*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,·"'=]+))(?=$|[\s,·])/g, (m, pre, k, q1, q2, raw) => {
    const q = q1 != null ? q1 : q2; const v = q != null ? q : raw === 'true' ? true : raw === 'false' ? false : /^-?(?:0|[1-9]\d{0,14})(?:\.\d+)?$/.test(raw) ? Number(raw) : raw;
    if (k === 'noRunId' || k === 'running') { if (typeof v === 'boolean') o[k] = v; else bad = true; return pre; }
    if (!whereVal(v) || (k in where && where[k] !== v)) bad = true; else where[k] = v;
    return pre;
  });
  rest = rest.replace(/runId\s*없음|noRunId/i, () => { o.noRunId = true; return ' '; }).replace(/실행\s*중|running/i, () => { o.running = true; return ' '; });
  if (bad || /[^\s,·]/.test(rest)) return null;
  if (Object.keys(where).length) o.where = where;
  return o;
}
const whereKey = w => w ? JSON.stringify(Object.keys(w).sort().map(k => [k, w[k]])) : '';
/** 줄의 칸 값이 조건 값과 맞는가. 참거짓과 숫자는 같은 값, 글자는 포함 비교. 배열 칸은 항목 하나라도 맞으면 맞음. 칸이 없으면 안 맞음 */
function valHit(v, want) {
  if (v == null) return false;
  if (Array.isArray(v)) return v.some(x => valHit(x, want));
  if (typeof v === 'object') return typeof want === 'string' && JSON.stringify(v).includes(want);
  return typeof v === 'string' && typeof want === 'string' ? v.includes(want) : String(v) === String(want);
}
const whereHit = (e, w) => !w || Object.keys(w).every(k => valHit(e[k], w[k]));

/** 입력(개선안 JSON 의 recurSig, 문자열 배열 허용) → 정규 서명. 빈 서명이면 null */
function norm(x) {
  if (!x || typeof x !== 'object') return null;
  const unparsed = [];
  const keep = raw => { const t = raw.slice(0, 200); if (raw && unparsed.length < 10 && !unparsed.includes(t)) unparsed.push(t); };
  const rules = [...new Set((Array.isArray(x.rules) ? x.rules : []).map(r => String(r).trim().replace(/^r/, 'R')).filter(r => { if (RULE_RE.test(r)) return true; keep(r); return false; }))].slice(0, 10);
  const funcs = []; const seenF = new Set();
  for (const f of (Array.isArray(x.funcs) ? x.funcs : [])) {
    let file = '', fn = '';
    if (f && typeof f === 'object') { file = String(f.file || ''); fn = String(f.fn || ''); } else { const m = /^\s*([^:\s]+)\s*:\s*([A-Za-z_$][\w$.]*)\s*$/.exec(String(f)); if (m) { file = m[1]; fn = m[2]; } }
    file = file.replace(/\\/g, '/').split('/').pop(); if (!file || !fn) continue; const k = `${file}:${fn}`; if (seenF.has(k)) continue; seenF.add(k); funcs.push({ file, fn });
  }
  // 개선안 20261201231418_INC: 읽지 못한 조건 글은 unparsed 에 남김(세지 않음, 종전에는 흔적 없이 버림). 추월 조건 overtook = { type: 'overtook', kind } (글 'overtook admit' 또는 'overtook kind=admit')
  const events = []; const seenE = new Set();
  for (const e of (Array.isArray(x.events) ? x.events : [])) {
    let o = null; let raw = '';
    if (e && typeof e === 'object') { raw = JSON.stringify(e); o = condOfObj(e); } else { raw = String(e).trim(); o = condOfText(raw); }
    if (!o) { keep(raw); continue; }
    const k = o.type === 'overtook' ? `overtook|${o.kind}` : `${o.type}|${o.noRunId}|${o.running}|${whereKey(o.where)}`; if (seenE.has(k)) continue; seenE.add(k); events.push(o);
  }
  if (!rules.length && !funcs.length && !events.length) return null;
  const out = { rules, funcs, events }; if (unparsed.length) out.unparsed = unparsed; if (x.note) out.note = String(x.note).slice(0, 300);
  const broad = rules.filter(isBroadRule).map(r => `rule:${r}`).concat(events.filter(isBroadEvent).map(e => `event:${e.type}`)); if (broad.length) out.broad = broad;
  return out;
}
// 개선안 20261210013334_SELF(L4 원장 20261204025953_VISION 단계 2): 넓은 조건 = 효력 뒤 사건 전부를 잡는 조건. 셈에 넣지 않고 broad 에 표시함
//   R12 단독, 'R12|S숫자' 뒤 칸 없음(자가점검 항목 전체), events type incident(사건 이벤트 전체). 20261202091416_SELF 서명이 U8 과 원인이 다른 R12 사건까지 세어 L4 오판
const isBroadRule = r => r === 'R12' || /^R12\|S\d+$/.test(r);
// 개선안 20261217011611_INC: 감지기 단위 사건 규칙. 이벤트 조건과 함께 있으면 증상으로 보고 셈에서 뺌(hits)
const isSymptomRule = r => /^R12\|S13\|U\d+$/.test(r);
// 개선안 20261213210557_INC: noRunId, running, where 조건 없는 claude.end, chain.start, chain.end 도 넓은 조건(일상 종료, 체인 이벤트 전부를 셈). 20261211172330_INC 서명 claude.end 효력 뒤 23건 전부 source orch, exit 0
const BROAD_PLAIN = new Set(['claude.end', 'chain.start', 'chain.end']);
// 개선안 20261217112232_INC: selfcheck.autoapply 의 where 칸이 ok, status 뿐이면 넓은 조건. 원인 부류와 상관없이 반영 실패를 다 셈
//   20261217043754_INC, 20261216235857_INC 효력 뒤 3건이 모두 원인 부류 '검증' 실패인데 S8 재발로 올라감. where 에 id, title, cause 같은 다른 칸이 있으면 그대로 셈
//   where 없는 조건은 종전대로 셈(t_orch_selfcheck.js 20261210202522_INC 표본이 효력 전후 건수 비교를 기대함)
const AUTOAPPLY_PLAIN_KEYS = new Set(['ok', 'status']);
const isBroadAutoapply = e => e.type === 'selfcheck.autoapply' && !!e.where && Object.keys(e.where).length > 0 && Object.keys(e.where).every(k => AUTOAPPLY_PLAIN_KEYS.has(k));
const isBroadEvent = e => !!e && (e.type === 'incident' || isBroadAutoapply(e) || (BROAD_PLAIN.has(e.type) && !e.noRunId && !e.running && !(e.where && Object.keys(e.where).length)));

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
  // 개선안 20261217011611_INC: 넓지 않은 이벤트 조건이 있으면 감지기 단위 사건 규칙(R12|S13|U숫자)은 증상 규칙. 원인과 상관없이 그 감지기 사건을 다 세므로 셈에서 빼고 symptom 에 표시
  //   20261216020317_INC 서명(R12|S13|U49 + selfcheck staleWhy plan_state.json)이 plan_state.json 0건인 U49 사건 7건을 재발로 셈. 넷째 칸이 있는 규칙(R12|S13|U49|<id>)과 이벤트 조건 없는 서명은 그대로
  if (s.events.length) { const sym = s.rules.filter(isSymptomRule); if (sym.length) { s.rules = s.rules.filter(r => !isSymptomRule(r)); res.symptom = sym.map(r => `rule:${r}`); } }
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
      for (const c of s.events) { if (e.type !== c.type) continue; if (!whereHit(e, c.where)) continue; if (c.noRunId && e.runId) continue; if (c.running && !run(t - 1, e.wb, e.screen, e.pid)) continue;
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

// 개선안 작성 안내(사건 조치 orch-agent.js, 사다리 진단 orch-ladder.js 가 같은 글을 씀)
const EVENT_NOTE = "recurSig.events 조건은 { type, where: { 칸: 값 } } 로 적는다. 예 {type:'selfcheck', where:{stale:true, restaleNo:2}}. 글로 적으면 'selfcheck stale=true restaleNo=2', 빈칸 있는 값은 따옴표로 묶는다. 참거짓과 숫자는 같은 값, 글자는 포함으로 비교하고 where 의 칸이 다 맞는 줄만 센다. runId 없는 줄은 noRunId:true, 체인 실행 중인 줄은 running:true 를 더한다. type 과 칸 이름은 .vibe/orch/events.jsonl 에 있는 것만 쓴다. 설명 글이 섞인 조건은 세지 않고 unparsed 로 남는다. 사건은 events 의 incident 대신 rules 에 적는다.";

module.exports = { EVENT_NOTE, norm, hits, runningAt, overtakes };
