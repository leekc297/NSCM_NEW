// 2026-12-07 사용자 지시 'VMO 의 기능에 토큰이 낭비되는지 모니터링 하고 낭비 요소가 있으면 보완하는 기능도 추가'. 자가진단 S17(orch-selfcheck.js s17)
//   대상 = VM 이 띄운 claude -p 세션 기록(~/.claude/projects/<프로젝트>/*.jsonl, entrypoint sdk-cli) 중 최근 tokWatchHours(기본 24)시간 안에 바뀐 파일
//   실측 근거 12-07 18:46(지난 7일 1,455개 기록 2.12GB): 같은 개선안 반복 반영 세션 299번 601M 토큰(12-04 23:40~12-05 10:18 되돌림 반복, 12-05 수정),
//     2만 자 넘는 도구 결과 870건을 뒤 응답이 다시 읽은 양 약 389M 토큰, 편집 없이 끝난 반영 세션 77개 67.6M, 같은 명령 반복 215번, 중간 캐시 끊김 222번 44.6M
//   찾는 것(T1~T5) → 실패 항목이면 자가진단 사건 R12 → VMO 진단 → 개선안. 보완 방향은 작업, 검사, 결과를 그대로 두고 읽는 양과 반복만 줄이는 것(사용자 12-07 '작업을 스킵하거나 결과가 달라지면 안됩니다')
//   T1 같은 개선안을 여러 세션이 반영(tokRepeatMax, 기본 4세션 넘으면 실패)
//   T2 같은 파일, 같은 명령이 2만 자 넘는 결과를 반복해서 냄(tokBigRepeat 5번 이상 + 다시 읽은 추정 tokBigTokens 1천만 토큰 이상이면 실패, 범위 없는 결과가 5번 이상이면 경고. 줄 범위 Read 는 경고 횟수에서 뺌, 12-16)
//   T3 반영 세션이 응답 10번 넘게 쓰고 편집 없이 끝남(tokNoEditMax 8개 이상이면 실패, 3개 이상이면 경고). 편집 = 편집 도구 호출 또는 결과 JSON changed_files 1개 이상(2026-12-12 안 20261209101257_INC)
//   T4 한 세션 안 같은 Read, Bash, Grep 을 편집 없이 다시 부름(창 안 합계 tokSameCallWarn 20번 이상이면 경고)
//   T5 세션 중간 캐시 끊김(4번째 응답부터 cache_creation 5만 토큰 넘고 cache_read 가 직전 절반 미만, 캐시 수명 5분(1시간 캐시면 60분) 안, 압축 없음, 모델 같음. tokCacheBreakWarn 10번 이상이면 경고)
//   T6 VMO 호출 첫 응답 맥락 중앙값 tokFirstCtx(62000) 이상 = 실패(2026-12-08) · T2~T5 경고가 tokWarnEscalate(3)번 연속 = 실패로 올림(escalate)
//   읽기 = worker(offthread.js, 이름 tokwatch)에서. 파일 크기, 수정 시각이 같으면 지난 계산 재사용. 결과 = .vibe/orch/tokwatch/latest.json, 하루 합계 daily.jsonl(전후 효과 비교)
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const crypto = require('crypto');

const DEF = { tokWatchEnabled: true, tokWatchHours: 24, tokWatchMin: 60, tokRepeatMax: 4, tokBigChars: 20000, tokBigRepeat: 5, tokBigTokens: 10000000, tokNoEditMax: 8, tokNoEditWarn: 3, tokNoEditResp: 10, tokSameCallWarn: 20, tokCacheBreak: 50000, tokCacheBreakWarn: 10, tokMaxFileMB: 300, tokFirstCtx: 62000, tokFirstMin: 5, tokWarnEscalate: 3 };
// 2026-12-08 사용자 승인 '토큰 보완 진행': T6 첫 응답 맥락 기준 tokFirstCtx = 12-08 12:31 실측 지난 7일 VMO 세션 1,295개 첫 응답 p50 57,061~60,196, vmo-apply p90 61,101 토큰 → 62000. 이 값을 넘으면 매 호출 고정 비용(MCP 도구 목록, 메모리, 지침)이 늘어난 것
//   tokWarnEscalate = 같은 경고(T2~T5)가 연속 3번 스캔에 나오면 실패로 올려 사건 R12 → 진단 → 개선안(12-08 이전에는 경고는 표시만 하고 보완 안 함)
const TOK_PER_CHAR = 0.609; // 12-07 실측: 캐시 데운 응답에서 새로 들어간 글자 1개당 cache_creation 토큰(표본 161.9M 자)
const memo = new Map(); // 파일 → { size, mtime, s(세션 요약) }

function sessionDirs(root, home) { try { return require('./orch-busy').sessionDirs(root, home); } catch { return []; } }
function textOf(c) { if (typeof c === 'string') return c; if (!Array.isArray(c)) return ''; return c.map(x => (x && (x.type === 'text' ? x.text : x.type === 'tool_result' ? textOf(x.content) : '')) || '').join('\n'); }
function resultLen(c) { const x = c && c.content; if (typeof x === 'string') return x.length; if (Array.isArray(x)) return x.reduce((n, y) => n + (y && typeof y.text === 'string' ? y.text.length : 0), 0); return 0; }
/** 도구 호출 묶음 키. Read = 경로(+범위), Bash, PowerShell = 명령 앞 80자(숫자는 #), Grep = 패턴+경로 */
function callKey(name, i) {
  i = i || {}; const n = s => String(s || '').replace(/\\/g, '/').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
  if (name === 'Read') return `Read ${String(i.file_path || '').replace(/\\/g, '/')}${i.offset || i.limit ? `:${i.offset || 0}+${i.limit || ''}` : ''}`;
  if (name === 'Bash' || name === 'PowerShell') return `${name} ${n(i.command).slice(0, 80)}`;
  if (name === 'Grep') return `Grep ${String(i.pattern || '').slice(0, 60)} ${String(i.path || '').replace(/\\/g, '/')}`;
  if (name === 'Glob') return `Glob ${i.pattern || ''} ${String(i.path || '').replace(/\\/g, '/')}`;
  return name;
}
/** T4 같은 호출 판정 키 = 도구 이름 + 입력 전체(2026-12-10). 앞 80자만 같은 다른 명령을 반복으로 세지 않음 */
function sameCallKey(name, i) { let s = ''; try { s = JSON.stringify(i || {}); } catch { s = String(i); } return `${name} ${s}`; }
function producerKey(k) { return k.replace(/:\d+\+\d*$/, ''); } // 같은 파일의 다른 범위는 한 생산자
/** 첫 요청 글 → 종류. VMO 는 '이번 일은 …' 문장으로 나눔(12-07 측정: 모든 VMO 글 머리에 보완 절차 문단이 있어 낱말만으로는 못 나눔) */
function kindOf(first) {
  const t = String(first || '');
  if (!/\.claude\/agents\/vm-orchestra\.md/.test(t)) return /\[실행 룰 A-13/.test(t) ? 'vm' : 'other';
  const m = /이번 일은([^\n]{0,160})/.exec(t); const s = m ? m[1] : '';
  if (/반영 실패 진단/.test(s)) return 'vmo-faildiag'; if (/개선안 반영|승인한 개선안/.test(s)) return 'vmo-apply';
  if (/BATCH JOB/.test(s)) return 'vmo-batch'; if (/자가진단|점검|진단|학습|재정립/.test(s)) return 'vmo-check'; return 'vmo-other';
}
/** 반영 안 id = '이번 일은' 문장 뒤 마지막 줄머리 [개선안] 다음 JSON 의 "id" 값(2026-12-14 안 20261212120851_INC: [개선안] 앞에 먼저 반영된 안 목록이 들어 있음).
 *  [개선안] 이나 id 가 없으면(반영 실패 진단 글) 문장 뒤에 처음 나오는 안 id(앞쪽 글머리에는 다른 세션이 고치는 안 목록이 들어 있음, 12-07 기록 확인) */
function propOf(first) {
  const t = String(first || ''); const i = t.indexOf('이번 일은'); if (i < 0) return '';
  const s = t.slice(i); const k = s.lastIndexOf('\n[개선안]');
  const b = k < 0 ? null : /"id"\s*:\s*"(\d{14}_[A-Z]+(?:_\d+)?)"/.exec(s.slice(k)); if (b) return b[1];
  const m = /\d{14}_[A-Z]+(?:_\d+)?/.exec(s); return m ? m[0] : '';
}

/** 글의 마지막 json 코드 블록 객체. 없거나 해석 실패면 null. 문자열 값 안에 ``` 가 있어도 되게 닫는 자리를 뒤에서부터 맞춰 봄 */
function resultJson(text) {
  const t = String(text || '');
  for (let i = t.lastIndexOf('```json'); i >= 0; i = i ? t.lastIndexOf('```json', i - 1) : -1) {
    for (let e = t.lastIndexOf('```'); e > i; e = t.lastIndexOf('```', e - 1)) { try { const v = JSON.parse(t.slice(i + 7, e)); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch { /* 다음 닫는 자리 */ } }
  }
  return null;
}
/** 세션 끝 상태(T3 이유). result = 결과 JSON 있음, waitEnd = 결과 JSON 없이 마지막 도구가 Monitor 또는 run_in_background, noResult = 나머지 */
function endOf(lastText, lastTool) {
  const j = resultJson(lastText); const cf = j && Array.isArray(j.changed_files) ? j.changed_files.filter(x => typeof x === 'string' && x.trim()) : [];
  return { endState: j ? 'result' : lastTool && (lastTool.name === 'Monitor' || lastTool.bg) ? 'waitEnd' : 'noResult', applied: !!(j && j.applied === true), alreadyApplied: !!(j && j.already_applied === true), changed: cf.length };
}

/** 세션 기록 1개 요약. VM 실행(sdk-cli)이 아니면 null */
function summarize(file, o) {
  const txt = fs.readFileSync(file, 'utf8'); const lines = txt.split('\n');
  let ep = '', first = '', sid = '', start = '', end = ''; const seenMsg = new Set(); let resp = 0, ctx = 0, out = 0, edits = 0, breaks = 0, breakTok = 0, firstCtx = 0;
  const big = []; const calls = new Map(); const pending = new Map(); let same = 0; const sameKeys = {};
  // T5 판정용 직전 응답 상태(2026-12-10 안 20261210001840_INC). 압축 = 직전 응답 뒤 compact_boundary 또는 isCompactSummary
  let prevAt = 0, prevCr = -1, prevModel = '', prev1h = false, compacted = false, cacheExpire = 0, cacheCompact = 0, cacheModel = 0, cacheKept = 0;
  let lastText = '', lastMid = '', lastTool = null; // T3 끝 상태용. 마지막 assistant 응답의 글, 마지막 도구
  for (const ln of lines) {
    if (!ln) continue; let j; try { j = JSON.parse(ln); } catch { continue; } if (j.isSidechain) continue;
    if (j.entrypoint && !ep) ep = String(j.entrypoint); if (j.sessionId && !sid) sid = j.sessionId; if (j.timestamp) { if (!start) start = j.timestamp; end = j.timestamp; }
    if ((j.type === 'system' && j.subtype === 'compact_boundary') || j.isCompactSummary) compacted = true;
    if (j.type === 'user') {
      const c = j.message && j.message.content;
      if (!first && !j.isMeta) { const t = textOf(c); if (t && !(Array.isArray(c) && c.some(x => x && x.type === 'tool_result'))) first = t; }
      if (Array.isArray(c)) for (const x of c) { if (!x || x.type !== 'tool_result') continue; const len = resultLen(x); const k = pending.get(x.tool_use_id); if (len > o.tokBigChars && k) big.push({ key: producerKey(k), chars: len, at: resp, ranged: k.startsWith('Read ') && producerKey(k) !== k }); }
      continue;
    }
    if (j.type !== 'assistant') continue;
    const mid = j.message && j.message.id; const u = j.message && j.message.usage;
    if (u && mid && !seenMsg.has(mid)) { seenMsg.add(mid); resp++; const cc = Number(u.cache_creation_input_tokens) || 0; const one = (Number(u.input_tokens) || 0) + (Number(u.cache_read_input_tokens) || 0) + cc; if (resp === 1) firstCtx = one; ctx += one; out += Number(u.output_tokens) || 0;
      const cr = Number(u.cache_read_input_tokens) || 0; const at = Date.parse(j.timestamp || '') || 0; const model = String((j.message && j.message.model) || '');
      const is1h = !!(u.cache_creation && Number(u.cache_creation.ephemeral_1h_input_tokens) > 0);
      // T5 끊김 = cc 기준 초과 + cache_read 가 직전의 절반 미만 + 캐시 수명 안 + 압축 없음 + 모델 같음. 나머지는 사유별 건수만 남김
      if (resp > 3 && cc > o.tokCacheBreak) {
        const ttl = (prev1h || is1h) ? 3600 : 300;
        if (prevCr < 0 || cr >= prevCr * 0.5) cacheKept++;
        else if (prevModel && model && model !== prevModel) cacheModel++;
        else if (compacted) cacheCompact++;
        else if (prevAt && at && (at - prevAt) / 1000 >= ttl) cacheExpire++;
        else { breaks++; breakTok += cc; }
      }
      prevAt = at; prevCr = cr; prevModel = model || prevModel; prev1h = is1h; compacted = false; }
    for (const c of (j.message && Array.isArray(j.message.content)) ? j.message.content : []) {
      if (c && c.type === 'text' && c.text) { lastText = mid && mid === lastMid ? `${lastText}\n${c.text}` : c.text; lastMid = mid || ''; }
      if (!c || c.type !== 'tool_use') continue; const i = c.input || {}; lastTool = { name: c.name, bg: i.run_in_background === true };
      // 편집 뒤 = 고친 파일의 Read 와 Bash, PowerShell, Grep, Glob 키를 지움(편집 뒤 같은 명령은 결과가 달라지는 확인이라 반복으로 세지 않음, 2026-12-10 안 20261209044302_INC)
      if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(c.name)) { edits++; const f = String(i.file_path || i.notebook_path || '').replace(/\\/g, '/'); for (const [k, v] of [...calls]) if (v.name !== 'Read' || v.file === f) calls.delete(k); continue; }
      const k = callKey(c.name, i); pending.set(c.id, k);
      // T4 반복 판정 = 입력 전체 일치(sameCallKey). callKey(앞 80자, 숫자 #)는 T2 생산자 묶음에만 씀
      if (/^(Read|Bash|PowerShell|Grep|Glob)$/.test(c.name)) { const sk = sameCallKey(c.name, i); if (calls.has(sk)) { same++; sameKeys[sk] = (sameKeys[sk] || 0) + 1; } else calls.set(sk, { resp, name: c.name, file: c.name === 'Read' ? String(i.file_path || '').replace(/\\/g, '/') : '' }); }
    }
  }
  if (ep !== 'sdk-cli') return null;
  const kind = kindOf(first); const prop = /^vmo-(apply|faildiag)$/.test(kind) ? propOf(first) : '';
  const bigOut = big.map(b => ({ key: b.key, chars: b.chars, reread: b.chars * Math.max(0, resp - b.at), ranged: !!b.ranged }));
  return { id: sid || path.basename(file, '.jsonl'), file: file.replace(/\\/g, '/'), kind, prop, start, end, resp, ctx, firstCtx, out, edits, breaks, breakTok, cacheExpire, cacheCompact, cacheModel, cacheKept, same, sameKeys, big: bigOut, ...endOf(lastText, lastTool) };
}

/** 창 안 세션 요약 목록. o = { root, home, now, ...DEF } */
function sessions(o) {
  const cut = (o.now || Date.now()) - o.tokWatchHours * 3600000; const out = []; const skipped = [];
  for (const d of sessionDirs(o.root, o.home)) {
    let ns = []; try { ns = fs.readdirSync(d).filter(n => n.endsWith('.jsonl')); } catch { continue; }
    for (const n of ns) {
      const f = path.join(d, n); let st; try { st = fs.statSync(f); } catch { continue; } if (st.mtimeMs < cut) continue;
      if (st.size > o.tokMaxFileMB * 1048576) { skipped.push(`${n} ${Math.round(st.size / 1048576)}MB`); continue; }
      let m = memo.get(f); if (!m || m.size !== st.size || m.mtime !== st.mtimeMs) { let s = null; try { s = summarize(f, o); } catch { s = null; } m = { size: st.size, mtime: st.mtimeMs, s }; memo.set(f, m); }
      if (m.s) out.push(m.s);
    }
  }
  return { list: out, skipped };
}

const fmtM = n => `${(n / 1e6).toFixed(1)}M`;
// 2026-12-16 안 20261213114920_INC: 세션 시각(UTC 원문) → 한국 시각 'YYYY-MM-DD HH:MM'. 읽지 못하면 원문 앞 16자
const kst = v => { const t = Date.parse(v); return isNaN(t) ? String(v || '').slice(0, 16) : new Date(t + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' '); };
// 2026-12-16 안 20261212182225_INC: 두 시각(ISO) 중 늦은 것. 읽지 못한 값은 무시
const lastOf = (a, b) => { const x = Date.parse(a), y = Date.parse(b); if (isNaN(y)) return a || ''; if (isNaN(x)) return b; return y > x ? b : a; };
const lastEnd = a => a.reduce((m, s) => lastOf(m, s.end), '');
const spanOf = a => { let lo = '', hi = '', l = Infinity, h = -Infinity; for (const s of a) { const x = Date.parse(s.start), y = Date.parse(s.end); if (x < l) { l = x; lo = s.start; } if (y > h) { h = y; hi = s.end; } } return { first: kst(lo), last: kst(hi) }; };
/** 점검. 반환 { items: [{ level, what, detail, key }], info }. worker 에서도 돎(파일 읽기만) */
function scan(o) {
  o = Object.assign({}, DEF, o || {}); const t0 = Date.now(); const { list, skipped } = sessions(o); const items = [];
  const F = (what, detail, key) => ({ level: 'fail', what, detail: String(detail).slice(0, 600), key }); const W = (what, detail, key) => Object.assign(F(what, detail, key), { level: 'warn' });
  const GUIDE = '보완은 작업, 검사, 결과를 그대로 두고 읽는 양과 반복만 줄임(사용자 12-07)';
  // T1 같은 개선안 반복 반영
  const byProp = new Map(); for (const s of list) if (s.prop) { const a = byProp.get(s.prop) || []; a.push(s); byProp.set(s.prop, a); }
  for (const [id, a] of byProp) if (a.length > o.tokRepeatMax) { const tok = a.reduce((n, s) => n + s.ctx, 0); const noEd = a.filter(s => !s.edits && !s.changed).length; const sp = spanOf(a);
    items.push(F(`같은 개선안 ${id} 를 ${a.length}개 세션이 반영(${fmtM(tok)} 토큰)`, `${o.tokWatchHours}시간 안 세션 ${a.length}개(편집 없음 ${noEd}개), 처음 ${sp.first}, 마지막 ${sp.last}. 세션 ${a.slice(0, 6).map(s => String(s.id).slice(0, 8)).join(', ')}. 같은 안이 되풀이되는 원인(되돌림, 재승인, 재수행 상한)을 확인. ${GUIDE}`, `S17|T1|${id}`)); }
  // T2 큰 도구 결과 반복 생산자
  // 2026-12-16 안 20261212182225_INC: 경고 횟수 = 범위 없는 Read 와 나머지 도구만(full). 실패 기준(전체 n + 다시 읽은 양)은 범위 읽기 포함. lastAt = 들어간 세션 end 최댓값
  const byKey = new Map(); for (const s of list) for (const b of s.big) { const x = byKey.get(b.key) || { n: 0, full: 0, ranged: 0, chars: 0, reread: 0, kinds: new Set(), ses: new Set(), lastAt: '' }; x.n++; if (b.ranged) x.ranged++; else x.full++; x.chars += b.chars; x.reread += b.reread; x.kinds.add(s.kind); x.ses.add(String(s.id).slice(0, 8)); x.lastAt = lastOf(x.lastAt, s.end); byKey.set(b.key, x); }
  for (const [k, x] of [...byKey].sort((a, b) => b[1].reread - a[1].reread)) { if (x.n < o.tokBigRepeat) continue; const tok = x.reread * TOK_PER_CHAR; const isFail = tok >= o.tokBigTokens; if (!isFail && x.full < o.tokBigRepeat) continue;
    const d = `${x.n}번(범위 지정 ${x.ranged}번, 통째 ${x.full}번), 결과 ${Math.round(x.chars / 1000)}K 자, 뒤 응답이 다시 읽은 추정 ${fmtM(tok)} 토큰(글자 × 남은 응답 수 × ${TOK_PER_CHAR}). 종류 ${[...x.kinds].join(', ')}. 세션 ${[...x.ses].slice(0, 5).join(', ')}. 필요한 줄 범위, 키만 읽게 하거나(code-map.js, node -e) 출력은 파일로 쓰고 필요한 부분만 보게 함. ${GUIDE}`;
    items.push(Object.assign(isFail ? F(`큰 도구 결과 반복: ${k.slice(0, 120)}`, d, `S17|T2|${crypto.createHash('sha1').update(k).digest('hex').slice(0, 10)}`) : W(`큰 도구 결과 반복: ${k.slice(0, 120)}`, d, `S17|T2|${crypto.createHash('sha1').update(k).digest('hex').slice(0, 10)}`), { lastAt: x.lastAt })); }
  // T3 편집 없이 끝난 긴 반영 세션
  const noEdit = list.filter(s => s.kind === 'vmo-apply' && !s.edits && !s.changed && s.resp > o.tokNoEditResp);
  const WHY = ['이미 반영', '백그라운드 대기 종료', '결과 없이 끝남', '결과 있고 바뀐 파일 0']; const why = s => s.alreadyApplied ? WHY[0] : s.endState === 'waitEnd' ? WHY[1] : s.endState === 'noResult' ? WHY[2] : WHY[3];
  if (noEdit.length >= o.tokNoEditWarn) { const tok = noEdit.reduce((n, s) => n + s.ctx, 0); const by = WHY.map(k => [k, noEdit.filter(s => why(s) === k)]).filter(x => x[1].length).map(([k, a]) => `${k} ${a.length}개 ${fmtM(a.reduce((n, s) => n + s.ctx, 0))}`).join(', ');
    const d = `${noEdit.length}개 ${fmtM(tok)} 토큰(${by}). 안 ${[...new Set(noEdit.map(s => s.prop).filter(Boolean))].slice(0, 6).join(', ')}. 세션 ${noEdit.slice(0, 6).map(s => String(s.id).slice(0, 8)).join(', ')}. 이유별로 띄우기 전에 코드로 가를 수 있는 것을 찾음. ${GUIDE}`;
    items.push(Object.assign(noEdit.length >= o.tokNoEditMax ? F(`편집 없이 끝난 반영 세션 ${noEdit.length}개`, d, 'S17|T3') : W(`편집 없이 끝난 반영 세션 ${noEdit.length}개`, d, 'S17|T3'), { lastAt: lastEnd(noEdit) })); }
  // T4 같은 호출 반복
  const sameN = list.reduce((n, s) => n + s.same, 0);
  if (sameN >= o.tokSameCallWarn) { const agg = {}; for (const s of list) for (const [k, v] of Object.entries(s.sameKeys)) agg[k] = (agg[k] || 0) + v; const top = Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 5);
    items.push(Object.assign(W(`같은 읽기, 명령 반복 ${sameN}번`, `편집 없이 같은 Read, Bash, Grep 을 다시 부름. 많은 것 ${top.map(([k, v]) => `${k.slice(0, 60)} ${v}번`).join(' / ')}. ${GUIDE}`, 'S17|T4'), { lastAt: lastEnd(list.filter(s => s.same)) })); }
  // T5 중간 캐시 끊김
  const br = list.reduce((n, s) => n + s.breaks, 0); const sum = k => list.reduce((n, s) => n + (s[k] || 0), 0);
  const cache = { expire: sum('cacheExpire'), compact: sum('cacheCompact'), model: sum('cacheModel'), kept: sum('cacheKept') };
  if (br >= o.tokCacheBreakWarn) { const tok = list.reduce((n, s) => n + s.breakTok, 0); items.push(Object.assign(W(`세션 중간 캐시 끊김 ${br}번(${fmtM(tok)} 토큰)`, `4번째 응답부터 cache_creation ${o.tokCacheBreak} 토큰 넘고 cache_read 가 직전의 절반 밑으로 줆(캐시 수명 안, 압축 없음, 모델 같음). 세지 않은 것: 캐시 만료 ${cache.expire}번, 압축 ${cache.compact}번, 모델 바뀜 ${cache.model}번, cache_read 유지 ${cache.kept}번. 세션 ${list.filter(s => s.breaks).slice(0, 6).map(s => `${String(s.id).slice(0, 8)}(${s.breaks})`).join(', ')}. 모델 바꿈, 긴 대기, 압축 여부 확인. ${GUIDE}`, 'S17|T5'), { lastAt: lastEnd(list.filter(s => s.breaks)) })); }
  // T6 VMO 호출 첫 응답 맥락(2026-12-08). 창 안 vmo-* 세션 tokFirstMin 개 이상, 첫 응답 중앙값 >= tokFirstCtx 면 실패
  const vf = list.filter(s => /^vmo-/.test(s.kind) && s.firstCtx > 0).map(s => s.firstCtx).sort((a, b) => a - b); const firstMed = vf.length ? vf[Math.floor(vf.length / 2)] : 0;
  if (vf.length >= o.tokFirstMin && firstMed >= o.tokFirstCtx) items.push(F(`VMO 호출 첫 응답 맥락 중앙값 ${firstMed} 토큰(기준 ${o.tokFirstCtx})`, `${o.tokWatchHours}시간 안 VMO 세션 ${vf.length}개, 최소 ${vf[0]}, 최대 ${vf[vf.length - 1]}. 호출마다 들어가는 고정 비용(MCP 도구 목록, CLAUDE.md, MEMORY.md, 시작 지침, 스킬 목록)을 줄임. orch-agent runClaude 인자(--strict-mcp-config 등)와 지침 파일 크기를 확인. ${GUIDE}`, 'S17|T6'));
  const byKind = {}; for (const s of list) { const x = byKind[s.kind] || (byKind[s.kind] = { sessions: 0, resp: 0, ctx: 0 }); x.sessions++; x.resp += s.resp; x.ctx += s.ctx; }
  const info = { hours: o.tokWatchHours, sessions: list.length, ctx: list.reduce((n, s) => n + s.ctx, 0), byKind, bigResults: list.reduce((n, s) => n + s.big.length, 0), firstMed, firstN: vf.length, sameCalls: sameN, cacheBreaks: br, cacheExpire: cache.expire, cacheCompact: cache.compact, cacheModel: cache.model, cacheKept: cache.kept, skipped, ms: Date.now() - t0 };
  return { items, info };
}

/** 하루 합계 기록(같은 날은 마지막 값으로 바꿈). 전후 효과 비교용 */
function ledger(vibeDir, res, now) {
  const d = path.join(vibeDir, 'orch', 'tokwatch'); fs.mkdirSync(d, { recursive: true });
  const at = new Date(now || Date.now()); const pad = x => String(x).padStart(2, '0'); const day = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
  require('./fs-retry').writeFileAtomic(path.join(d, 'latest.json'), JSON.stringify(Object.assign({ at: at.toISOString() }, res), null, 1), 'utf8');
  const f = path.join(d, 'daily.jsonl'); let rows = []; try { rows = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); } catch { rows = []; }
  rows = rows.filter(r => r.day !== day).concat([{ day, at: at.toISOString(), hours: res.info.hours, sessions: res.info.sessions, ctx: res.info.ctx, byKind: res.info.byKind, items: res.items.map(i => `${i.level}:${i.key}`) }]).slice(-120);
  require('./fs-retry').writeFileAtomic(f, rows.map(r => JSON.stringify(r)).join('\n') + '\n', 'utf8');
}

/** 같은 경고가 tokWarnEscalate 번 연속 스캔에 나오면 실패로 올림(2026-12-08). 연속 횟수 = tokwatch/warn_streak.json. 경고가 안 나온 키는 지움 */
function escalate(vibeDir, res, o) {
  o = Object.assign({}, DEF, o || {}); const f = path.join(vibeDir, 'orch', 'tokwatch', 'warn_streak.json'); let st = {}; try { st = JSON.parse(fs.readFileSync(f, 'utf8')) || {}; } catch { st = {}; }
  // 2026-12-16 안 20261212182225_INC: lastAt 이 지난 기록보다 늦을 때만 +1(새 근거 없는 스캔은 횟수 유지). lastAt 없는 항목은 종전대로 +1
  const next = {}; const items = res.items.map(it => { if (it.level !== 'warn') return it; const p = st[it.key] || {}; const pn = Number(p.n) || 0;
    const same = !!(it.lastAt && p.lastAt && pn > 0 && !(Date.parse(it.lastAt) > Date.parse(p.lastAt))); const n = same ? pn : pn + 1;
    next[it.key] = Object.assign({ n, what: it.what }, it.lastAt ? { lastAt: lastOf(p.lastAt, it.lastAt) } : {});
    return n >= o.tokWarnEscalate ? Object.assign({}, it, { level: 'fail', what: `${it.what}(경고 ${n}번 연속)`, escalated: n }) : it; });
  try { fs.mkdirSync(path.dirname(f), { recursive: true }); require('./fs-retry').writeFileAtomic(f, JSON.stringify(next, null, 1), 'utf8'); } catch (e) { try { require('./orch-errlog').note('orch-tokwatch', 'warnStreak', e); } catch { /* 기록 실패 = 이번 판정만 씀 */ } }
  return Object.assign({}, res, { items });
}

/** 메인 스레드 입구. offthread 가 켜져 있으면 worker(tokwatch)에서 scan, 아니면 같은 스레드. o = { root, vibeDir, home, now, cfg } */
async function check(o) {
  const args = [Object.assign({ root: o.root, home: o.home, now: o.now }, o.cfg || {})]; let res;
  let ot = null; try { ot = require('./offthread'); } catch { ot = null; }
  if (ot && ot.enabled && ot.enabled()) res = await ot.call('tokwatch', { module: 'orch-tokwatch.js', fn: 'scan', args }, { timeoutMs: 300000 });
  else res = scan(args[0]);
  if (o.vibeDir) { try { res = escalate(o.vibeDir, res, o.cfg); } catch { /* 올림 실패 = 경고 그대로 */ } }
  if (o.vibeDir) { try { ledger(o.vibeDir, res, o.now); } catch { /* 기록 실패는 점검 결과에 영향 없음 */ } }
  return res;
}

module.exports = { scan, check, escalate, summarize, resultJson, sessions, kindOf, propOf, callKey, sameCallKey, ledger, DEF, TOK_PER_CHAR, _memo: memo };
