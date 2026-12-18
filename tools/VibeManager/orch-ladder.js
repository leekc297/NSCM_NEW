// vm-hot: plain
// orch-ladder.js — VMO 진단 사다리(2026-11-20 플랜 K2·K3): L1 사소 → L2 결함 → L3 구조 → L4 개념 재정립
//   사용자 지시: "VM 솔루션에 대하여 자가진단을 사소한 것부터 목적 달성을 위하여 필요 시 개념재정립 까지를 스스로 할 수 있도록"
//   L1·L2 는 기존 자가진단(S1~S14)·사건(R1~R15)·자가 복구·에이전트가 맡는다. 이 모듈은 아래 단계 조치로 풀리지 않은 것을 묶어 윗단계로 올린다.
//   ① scan(): 측정값만으로 묶음 후보를 만든다(재발 S8 · 반복 수정 S9 · 오판 S14/장부 · 반영 실패 · 사용자 지적 재발 · 목적 어긋남 연속 · 같은 축 사용자 지적)
//   ② 원장 .vibe/orch/ladder.json: 묶음 key, 단계, 근거, 진단 이력, 연결 개선안. 같은 묶음은 하루 1번만 진단, 하루 전체 진단 수 상한 ladderMaxPerDay
//   ③ L3 구조 진단(AI 읽기 전용, Skill vmo-diagnosis-ladder · systematic-debugging) → 구조 개선안(level L3)
//      L4 개념 재정립(AI 읽기 전용, Skill vmo-concept-review) → 문서 .vibe/orch/vision/concept_<날짜>_<key>.md + 개선안 1건(core, level L4)
'use strict';
const dfmt = require('./date-fmt'); // 2026-11-23 사용자: VM 일자 = Windows 일자 형식
const fs = require('fs'); const path = require('path'); const propState = require('./orch-propstate');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }
const DEF = { ladderEnabled: true, l3RepeatMin: 2, l3FileEditsMin: 4, l3FileTop: 3, l3FalseMin: 2, l3ApplyFailMin: 2, structWatchDays: 3, l4MisalignRuns: 3, l4UserAxisMin: 3, ladderMaxPerDay: 0, ladderDayGapHours: 24, ladderL4PendingSkip: true, ladderL4PendingMaxDays: 7 }; // ladderMaxPerDay 0 = 하루 진단 수 상한 없음(R140)
const READ_TOOLS = 'Skill,Read,Glob,Grep,Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(git status*),Bash(git diff*),Bash(git log*)';
const DAY = 86400000;
let getPaths = null; let D = {};
const P = () => getPaths();
const orchDir = () => path.join(P().vibeDir, 'orch');
const ledgerFile = () => path.join(orchDir(), 'ladder.json');
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, JSON.stringify(v, null, 1), 'utf8'); return true; } catch (e) { errlog.note('orch-ladder', 'writeJson', e); return false; } }; // 2026-11-26 개선안 20261126164445_VISION: 쓰기와 바꾸기 일시 실패 재시도(fs-retry.js)
/** events.jsonl 끝 maxBytes 를 읽어 JSON 줄 목록(개선안 20261124000457_VISION: L4-2 효력 뒤 CheckList 실측) */
function readEventsTail(maxBytes) { const f = path.join(orchDir(), 'events.jsonl'); const out = []; try { const st = fs.statSync(f); const n = Math.min(st.size, maxBytes); const fd = fs.openSync(f, 'r'); const buf = Buffer.alloc(n); try { fs.readSync(fd, buf, 0, n, st.size - n); } finally { fs.closeSync(fd); } const lines = buf.toString('utf8').split(/\r?\n/); if (n < st.size) lines.shift(); for (const ln of lines) { if (!ln.trim()) continue; try { out.push(JSON.parse(ln)); } catch { /* 깨진 줄 */ } } } catch { /* 기록 없음 */ } return out; }
const mod = n => { if (D[n]) return D[n]; try { return require('./mod-load').load('orch-ladder', n); } catch (e) { errlog.note('orch-ladder', `require ${n}`, e); return null; } }; // 옛 판 의존 확인(개선안 20261218040529_SELF)
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); }
function init(o) { if (o.paths) getPaths = o.paths; for (const k of ['improve', 'agent', 'ledger', 'history', 'selfcheck', 'worklist']) if (o[k]) D[k] = o[k]; }
const ready = () => !!getPaths;
const normPurpose = s => String(s || '').replace(/\s+/g, '').replace(/[(),.·:'"`]/g, '').slice(0, 24);
/** 사용자 지적 항목의 목적 키: purpose → 없으면 감지기 이름 → 둘 다 없으면 빈 값(orch-usercheck.purposeOf 와 같은 규칙) */
const purposeKey = u => String((u && (u.purpose || u.detector)) || '').trim();
const fileOf = t =>String(t || '').replace(/\\/g, '/').split('/').pop();
// 개선안 20261123122722_SELF: 개선안 종류. targets 가 orch-usercheck.js, user_checks.json, test 뿐이면(또는 sig sn|newdet) detector, 그 밖은 fix
//   등록 때 orch-improve.js add() 가 kind 를 저장함. kind 없는 옛 개선안은 여기서 targets 로 판정함. detector 는 감시 시작점이고 L3 재발 판정에 세지 않음
const DET_TARGET = t => { const s = String(t || '').replace(/\\/g, '/'); return /(^|\/)orch-usercheck\.js$/.test(s) || /(^|\/)user_checks\.json$/.test(s) || /(^|\/)test\//.test(s); };
function proposalKind(p) { if (!p) return 'fix'; if (p.kind === 'detector' || p.kind === 'fix') return p.kind; if (/^sn\|newdet(\||$)/.test(String(p.sig || ''))) return 'detector'; const t = (p.targets || []).filter(Boolean); return t.length > 0 && t.every(DET_TARGET) ? 'detector' : 'fix'; }

/** 이력 집계의 파일별 값(byFile). 없으면 빈 객체 */
function byFileOf() { try { const h = D.history || mod('orch-history'); const st = h && h.stats ? h.stats() : null; return (st && st.byFile) || {}; } catch { return {}; } }
/** eff 일자 다음 날부터의 변경 기록 수(일 단위). 개선안 20261122000646_SELF_2: 결함 절 일자별 건수(kindDays.defect)가 있으면 그것만 셈 */
function editsAfterOf(v, eff) { if (!v || !v.days) return 0; const d0 = nowLocal(eff).slice(0, 10); const dd = (v.kindDays && v.kindDays.defect) || v.days; return Object.entries(dd).reduce((n, [d, k]) => (d > d0 ? n + (Number(k) || 0) : n), 0); }
/** 창 로드 시각 목록(activations.jsonl 과 날짜 파일 activations_<yyyymmdd>.jsonl, kind 없는 줄, 오름차순). 개선안 20261213140145_SELF */
function readActs() {
  const acts = [];
  for (const f of require('./proc-registry').ledgerFiles(orchDir(), 'activations')) { let s = ''; try { s = fs.readFileSync(f, 'utf8'); } catch { continue; } for (const ln of s.split('\n')) { if (!ln.trim()) continue; let a; try { a = JSON.parse(ln); } catch { continue; } if (a && !a.kind && Number(a.ms) > 0) acts.push(Number(a.ms)); } }
  return acts.sort((a, b) => a - b);
}
const appliedMsOfP = p => Number(p.appliedMs) || Date.parse(String(((p.history || []).filter(h => /반영 완료/.test(h.what || '')).pop() || {}).at || '').replace(' ', 'T')) || 0;
/** 개선안 효력 시각. orch-improve.effectiveMsOf 가 있으면 그것, 없으면 반영 시각(needsReload 면 반영 뒤 첫 창 로드, 없으면 null) */
const effMsOfP = (imp, p, acts) => { if (imp && typeof imp.effectiveMsOf === 'function') return imp.effectiveMsOf(p, acts); const a = appliedMsOfP(p); if (!p.needsReload) return a; const r = acts.find(m => m > a); return r || null; };
/** 개선안 20261202065758_SELF: L3 반복 수정 재진단 기준 시각. 앞선 진단(runs 마지막 줄)의 개선안(proposals, 없으면 proposal) 중 반영 완료된 안의 효력 시각과 진단 시각 중 늦은 쪽.
 *  반영 완료된 안이 효력 전이면 { pending: true }. 반영 완료된 안이 없으면 진단 시각 그대로 */
function rediagBaseOf(last, imp, acts) {
  const ids = (Array.isArray(last.proposals) && last.proposals.length ? last.proposals : [last.proposal]).filter(Boolean);
  let props = null; const find = id => { if (imp && imp.get) return imp.get(id); if (!props) props = imp && imp.list ? imp.list() : []; return props.find(p => p && p.id === id) || null; };
  const applied = ids.map(find).filter(p => p && p.status === 'applied');
  let ms = Number(last.ms) || 0; for (const p of applied) { const e = effMsOfP(imp, p, acts); if (e == null) return { pending: true, ms, id: p.id }; if (e > ms) ms = e; }
  return { pending: false, ms };
}
/** 개선안 20261205140427_SELF: 반영 안 selfKey 와 S13 항목 key 가 같은 항목인지. 같거나 한쪽이 다른 쪽의 앞부분('|' 경계)이면 같음(S13|U23 ↔ S13|U23|wb|…) */
function sameItemKey(selfKey, itemKey) { const a = String(selfKey || ''); const b = String(itemKey || ''); if (!a || !b) return false; return a === b || b.startsWith(`${a}|`) || a.startsWith(`${b}|`); }
/** 개선안 20261213043228_SELF: 안의 글(title, sig, evidence)이 사용자 지적을 가리키는지. 지적 번호(U8, U80 은 다름), 항목 key, 지적 원문(user_checks.json quote 앞 40자) 중 하나가 있으면 맞음.
 *  원문 대조 = 번호 없이 원문만 인용한 안(20261120131343_SELF_2) 때문에 둠 */
function mentionsUid(o, uid, itemKey, quote) {
  const n = s => String(s || '').replace(/\s+/g, ' ').trim(); const text = n([o && o.title, o && o.sig, o && o.evidence].join(' ')); const q = n(quote).slice(0, 40);
  if (uid && new RegExp('(^|[^A-Za-z0-9])' + String(uid).replace(/[^\w]/g, '') + '(?![A-Za-z0-9])').test(text)) return true;
  return (!!itemKey && text.includes(n(itemKey))) || (q.length >= 10 && text.includes(q));
}
/** 사용자 지적 번호 → 원문 */
function userQuotes() { const uc = readJson(path.join(P().root, 'tools', 'VibeManager', 'user_checks.json'), {}) || {}; return Object.fromEntries((uc.items || []).filter(u => u && u.id).map(u => [u.id, u.quote || ''])); }
/** 묶음 L3|usercheck|<uid> 의 진단(runs)이 낸 안 id */
function runIdsOf(bundles, uid) { const b = (bundles || {})[`L3|usercheck|${uid}`]; return new Set(((b && b.runs) || []).flatMap(r => [r.proposal].concat(r.proposals || [])).filter(Boolean)); }
/** 개선안 20261213043228_SELF: 사용자 지적 uid 를 고친 반영 완료 안. (a) 그 지적 묶음 진단이 낸 안, (b) selfKey 가 uid 이고 글이 그 지적을 가리키는 안 */
function fixedPropsOf(props, uid, itemKey, runIds, quote) {
  const keyHit = p => { const k = String(p.selfKey || ''); return k.includes(`|${uid}|`) || k.endsWith(`|${uid}`); };
  return props.filter(p => p && p.status === 'applied' && (runIds.has(p.id) || (keyHit(p) && mentionsUid(p, uid, itemKey, quote))));
}
/** 묶음 종류별 L3 기준 수(scan 의 minOf 와 같은 표) */
const minOfKind = (c, k) => ({ recur: c.l3RepeatMin, applyfail: c.l3ApplyFailMin, nodata: c.l3ApplyFailMin, false: c.l3FalseMin, edits: c.l3FileEditsMin }[k] || 1);
/** 개선안 20261209043907_SELF: 앞 진단(runs 마지막 줄) 개선안 중 반영 전 안 id. 반영 완료, 반려(rejected, cancel), 대체(superseded) 안과 못 찾은 안은 뺌. pending, approved, apply-failed, park, batchWait 붙은 안은 셈 */
function pendingRunIdsOf(last, imp) {
  if (!last || !imp) return [];
  const ids = (Array.isArray(last.proposals) && last.proposals.length ? last.proposals : [last.proposal]).filter(Boolean);
  let props = null; const find = id => { if (imp.get) return imp.get(id); if (!props) props = imp.list ? imp.list() : []; return props.find(p => p && p.id === id) || null; };
  return ids.filter(id => { const p = find(id); return !!p && !/^(applied|rejected|cancel|superseded)$/.test(String(p.status || '')); });
}
/** 앞 진단 개선안이 1건 이상이고 모두 반려(rejected, cancel)되거나 반영 안 된 채 대체(superseded)됨 = 앞 진단 결과를 버린 것으로 보고 다시 진단 */
function runDroppedOf(last, imp) {
  if (!last || !imp) return false;
  const ids = (Array.isArray(last.proposals) && last.proposals.length ? last.proposals : [last.proposal]).filter(Boolean); if (!ids.length) return false;
  const byId = id => (imp.get ? imp.get(id) : (imp.list ? imp.list() : []).find(p => p && p.id === id)) || null;
  return ids.every(id => { const p = byId(id); if (!p) return false; if (/^(rejected|cancel)$/.test(String(p.status || ''))) return true; if (p.status !== 'superseded') return false; const q = propState.lastOf(p, byId); return !(q && q !== p && q.status === 'applied'); });
}

/** 개선안 20261205140212_VISION: 같은 묶음 key 의 반영 전 L4 안(등록 순). 실패(apply-failed), 원장 진행(planned), 등록 뒤 days 일 지난 안은 뺌 = 새 L4 진단 허용 */
function pendingL4Of(key, runs, imp, now, days) {
  if (!imp || typeof imp.list !== 'function') return []; const ids = new Set((runs || []).flatMap(r => [r.proposal, ...(r.proposals || [])]).filter(Boolean));
  const msOf = p => Number(p.ms) || Date.parse(String(p.at || '').replace(' ', 'T')) || 0;
  return (imp.list() || []).filter(p => p && p.level === 'L4' && /^(pending|approved|applying)$/.test(String(p.status || '')) && (keyOfProposal(p) === key || ids.has(p.id)) && now - msOf(p) < days * DAY).sort((a, b) => msOf(a) - msOf(b));
}

/** 묶음 후보. 반환 [{ key, level, kind, title, evidence: [...], why }] */
function scan() {
  const c = cfg(); const out = []; const now = Date.now();
  const res = readJson(path.join(orchDir(), 'selfcheck', 'result.json'), { checks: {} });
  const imp = D.improve || mod('orch-improve'); const props = imp && imp.list ? imp.list() : [];
  const byId = id => props.find(p => p.id === id);
  // L3-1 재발(S8): 반영 완료 뒤 같은 사건·점검이 다시 남. 대상 파일 영역으로 묶음
  const s8 = ((res.checks.S8 || {}).items || []); const area = {};
  // 개선안 20261122140537_VISION: 근거마다 시각(ms)을 붙여 L3 → L4 올림에서 구조 개선안 효력 뒤 근거만 센다
  //   S8 항목 시각 = it.ms → 없으면 재발한 개선안의 반영 시각(재발은 그 반영 뒤에만 잡힘)
  const s8At = it => Number(it.ms) || 0;
  // 개선안 20261204090329_SELF: 재발 사건 id 목록(detail 의 '재발 ' 뒤, ' · ' 앞)이 같은 S8 항목은 근거 1건(같은 원 사건의 안 2개가 같은 재발 3건을 각각 셈, 묶음 L3|recur|orch-improve.js)
  const recurIdsOf = it => { const m = /(?:^|· )재발 ([^·]+)/.exec(String(it.detail || '')); const ids = m ? m[1].split(',').map(s => s.trim()).filter(s => /^\d{8}_\d{6}_\w+$/.test(s)).sort() : []; return ids.length ? ids.join(',') : ''; };
  const seenRecur = new Set();
  for (const it of s8) { const rk = recurIdsOf(it); if (rk) { if (seenRecur.has(rk)) continue; seenRecur.add(rk); } const pr = byId(it.proposal || String(it.key || '').split('|')[1]); const f = pr && (pr.targets || [])[0] ? fileOf(pr.targets[0]) : 'unknown'; (area[f] || (area[f] = [])).push({ src: 'S8', what: it.what, detail: it.detail, proposal: pr && pr.id, ms: s8At(it), floorMs: pr ? (Number(pr.appliedMs) || Date.parse(String(((pr.history || []).filter(h => /반영 완료/.test(h.what || '')).pop() || {}).at || '').replace(' ', 'T')) || 0) : 0 }); }
  for (const [f, ev] of Object.entries(area)) if (ev.length >= c.l3RepeatMin) out.push({ key: `L3|recur|${f}`, level: 'L3', kind: 'recur', title: `${f} 영역 개선안 반영 뒤 재발 ${ev.length}건`, evidence: ev, why: `재발 ${ev.length}건 ≥ ${c.l3RepeatMin}` });
  // L3-2 반복 수정(S9): 상위 l3FileTop 개 파일만
  //   개선안 20261122000646_SELF_2: 올림 건수 = 결함 수정 절(defect) 7일 건수. 이력 집계(.vibe/orch/history/stats.json repeatFiles)의 defect 를 쓰고, 없으면 S9 항목 건수
  //   요청(request), 문구(style) 건수는 근거와 제목에 표시만 함
  const hst = readJson(path.join(orchDir(), 'history', 'stats.json'), null) || {}; const rf = {}; for (const r of (hst.repeatFiles || [])) if (r && r.file) rf[r.file] = r;
  //   개선안 20261130114222_SELF: 집계에 byFile, kindDays 가 있으면 후보와 결함 수를 집계에서만 얻음(repeatFiles, 그 목록이 없는 집계면 byFile 최근 7일 합). S9 문구 숫자는 옛 집계일 때만 씀
  const bfKind = Object.entries(hst.byFile || {}).filter(([, v]) => v && v.kindDays && v.kindDays.defect); const statOnly = bfKind.length > 0;
  const statRows = () => (Array.isArray(hst.repeatFiles) ? hst.repeatFiles.filter(r => r && r.file) : bfKind.map(([file, v]) => ({ file, defect: sum7(v.kindDays.defect), request: sum7(v.kindDays.request || {}), style: sum7(v.kindDays.style || {}), propagate: sum7(v.kindDays.propagate || {}) })))
    .map(r => { const n = Number(r.defect) || 0; return { file: r.file, n, req: Number(r.request) || 0, sty: Number(r.style) || 0, prop: Number(r.propagate) || 0, what: `${r.file} 7일 결함 수정 ${n}건`, detail: r.from ? `${dfmt.fmtDate(r.from)} 부터, 전체 ${r.total}건, 세션 수정 ${r.edits}건` : '' }; });
  const s9Rows = () => ((res.checks.S9 || {}).items || []).filter(it => /^S9\|file\|/.test(it.key || '')).map(it => { const file = String(it.key).split('|')[2]; const r = rf[file]; const hasKind = r && Number.isFinite(Number(r.defect));
    return { file, n: hasKind ? Number(r.defect) : (Number((/(\d+)건/.exec(it.what || '') || [])[1]) || 0), req: hasKind ? Number(r.request) || 0 : null, sty: hasKind ? Number(r.style) || 0 : null, prop: hasKind ? Number(r.propagate) || 0 : null, what: it.what, detail: it.detail }; });
  const d7 = new Date(); const last7 = [0, 1, 2, 3, 4, 5, 6].map(k => { const x = new Date(d7.getFullYear(), d7.getMonth(), d7.getDate() - k); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; });
  const sum7 = dd => last7.reduce((s, d) => s + (Number(dd[d]) || 0), 0);
  const s9All = (statOnly ? statRows() : s9Rows()).filter(x => x.n >= c.l3FileEditsMin).sort((a, b) => b.n - a.n);
  const s9 =s9All.slice(0, c.l3FileTop);
  //   개선안 20261130063643_SELF: 원장에 open, wait 로 있는 파일이 상위 l3FileTop 개 밖으로 밀리면 대기 후보(wait)로 냄(종전 = 후보에서 빠져 resolved). 진단, L4 올림 대상 아님
  //   S9 항목은 12개까지라 그 밖의 파일은 이력 집계(repeatFiles)의 defect 로 봄. 결함 수가 기준 아래거나 원장에 없던 파일은 후보를 만들지 않음
  //   개선안 20261130112708_SELF: repeatFiles 는 결함 5건부터라 거기 없는 파일은 stats.json byFile 의 kindDays.defect 로 최근 7일(오늘과 그 앞 6일) 결함을 셈. 기준 이상이면 대기(종전 = 4건 파일이 resolved). S9 표의 5건 기준은 그대로
  const offTable = f => { const v = (hst.byFile || {})[f]; const dd = !rf[f] && v && v.kindDays && v.kindDays.defect; if (!dd) return null; const n = sum7(dd); return n >= c.l3FileEditsMin ? { n, what: `${f} 7일 결함 수정 ${n}건`, where: '반복 수정 표 밖' } : null; };
  if (res.checks.S9 || statOnly) { const top = new Set(s9.map(x => x.file)); const rest = {}; for (const r of Object.values(rf)) if (Number(r.defect) >= c.l3FileEditsMin) rest[r.file] = { n: Number(r.defect), what: `${r.file} 7일 결함 수정 ${r.defect}건` }; for (const x of s9All) rest[x.file] = x;
    for (const b of Object.values(readLadder().bundles)) { const m = /^(L3|L4\|struct)\|edits\|(.+)$/.exec(b.key || ''); if (!m || (b.status !== 'open' && b.status !== 'wait') || top.has(m[2])) continue; const x = rest[m[2]] || offTable(m[2]); if (!x) continue; const where = x.where || `상위 ${c.l3FileTop}개 밖`;
      out.push({ key: b.key, level: m[1] === 'L3' ? 'L3' : 'L4', kind: 'edits', file: m[2], wait: true, waitLabel: where, title: `${m[2]} 7일 결함 수정 ${x.n}건, ${where}`, evidence: [{ src: 'S9', what: x.what, detail: x.detail, defect: x.n }], why: `결함 수정 ${x.n}건 ≥ ${c.l3FileEditsMin}, ${where}이라 진단 안 함` }); } }
  for (const x of s9) { const extra = x.req == null ? '' : ` · 요청 ${x.req}건, 문구 ${x.sty}건${x.prop ? `, 지시 같은 방식 반영 ${x.prop}건` : ''}(표시만)`;
    out.push({ key: `L3|edits|${x.file}`, level: 'L3', kind: 'edits', file: x.file, title: `${x.file} 7일 결함 수정 ${x.n}건${extra}`, evidence: [{ src: 'S9', what: x.what, detail: x.detail, defect: x.n, request: x.req, style: x.sty, propagate: x.prop }], why: `결함 수정 ${x.n}건 ≥ ${c.l3FileEditsMin}(상위 ${c.l3FileTop}개)${extra}` }); }
  // L3-3 오판(개입 장부)
  const lg = D.ledger || mod('orch-ledger'); let st = null; try { if (lg && !lg.ready()) lg.init({ paths: getPaths }); st = lg ? lg.stats(7) : null; } catch { st = null; }
  if (st) { const byRule = {}; for (const f of st.falses || []) (byRule[f.rule] || (byRule[f.rule] = [])).push({ src: 'S14', what: `${f.at} ${f.rule} ${f.kind} ${f.screen || ''}`, detail: f.why, entry: f.id, ms: Number(f.ms) || Date.parse(String(f.at || '').replace(' ', 'T')) || 0 }); for (const [r, ev] of Object.entries(byRule)) if (ev.length >= c.l3FalseMin) out.push({ key: `L3|false|${r}`, level: 'L3', kind: 'false', title: `${r} 개입 오판 ${ev.length}건`, evidence: ev, why: `오판 ${ev.length}건 ≥ ${c.l3FalseMin}` }); }
  // L3-4 반영 실패(같은 첫 대상 파일, 7일)
  const ENV_FAIL = /다시 시작됨|창 다시 로드|VS Code 종료|VS Code 가 닫힘|환경 문제/; // 2026-11-20 실측: 끊긴 반영·환경 원인 실패를 세면 묶음이 넓어짐
  // 개선안 20261122000421_SELF_2: 고친 안으로 대체(superseded)된 안은 supersededBy 를 따라간 마지막 안이 반영 완료면 건너뜀
  const lastOf = p => propState.lastOf(p, byId);
  const doneByChain = p => { if (p.status !== 'superseded') return false; const q = lastOf(p); return !!q && q !== p && q.status === 'applied'; };
  // 개선안 20261205140907_SELF: 원인 진단(p.repair)이 다시 시도(retry)로 정한 안은 그 진단 시각 앞의 실패를 세지 않음(원인을 고쳤다고 본 실패). revise, stop 은 종전대로 셈
  const repairCut = p => { const r = p && p.repair; if (!r || r.decision !== 'retry' || !r.at) return 0; const t = Date.parse(r.at); return Number.isFinite(t) ? t : 0; };
  // 개선안 20261212213337_SELF: 글 종류는 orch-usercheck.js applyFailKind(U21 과 같은 판정)로 정하고 fail 만 셈. 그 함수를 못 읽으면 종전 글 판정
  //   재진단이 반려(reject)로 끝낸 안(할 일 없음 반려)도 세지 않음. 뺀 건수(실패 줄 수)는 묶음이 나올 때 why 에 적음
  const ucK = mod('orch-usercheck'); const kindOf = h => { if (!ucK || typeof ucK.applyFailKind !== 'function') return 'fail'; try { return ucK.applyFailKind(h).kind; } catch (e) { errlog.note('orch-ladder', 'applyFailKind', e); return 'fail'; } };
  const noopRejected = p => p.status === 'rejected' && !!p.repair && p.repair.decision === 'reject' && propState.repairAfterFail(p) !== 0;
  const skips = {}; const skipOf = f => skips[f] || (skips[f] = { na: 0, rej: 0, gone: 0 });
  const skipText = f => { const s = skips[f]; const a = []; if (s && s.na) a.push(`반영할 수 없는 안 ${s.na}건`); if (s && s.rej) a.push(`할 일 없음 반려 ${s.rej}건`); if (s && s.gone) a.push(`원인이 없어진 공통 시험 실패 ${s.gone}건`); return a.length ? ` · ${a.join(', ')} 제외` : ''; };
  // 개선안 20261214225751_SELF: 여러 안을 함께 막은 시험 실패가 자가진단 S2 에서 다시 통과하면 세지 않음(orch-usercheck.js gateCauseGone, U21 과 같은 판정). 같은 실패로 막힌 안 수는 반영 완료된 안까지 7일 안 전부를 봄
  let gone = new Set(); if (ucK && typeof ucK.gateCauseGone === 'function') { const rows = []; for (const p of props) for (const h of p.history || []) { const t = Date.parse(h.at); if (Number.isFinite(t) && now - t <= 7 * DAY && /^반영 실패\./.test(String(h.what || '')) && kindOf(h) === 'fail') rows.push({ id: p.id, ms: t, text: h.what, h }); } gone = new Set([...ucK.gateCauseGone(rows, res.checks.S2)].map(r => r.h)); }
  // 개선안 20261215005356_SELF: 게이트 시험 실패는 첫 대상 파일 대신 실패한 시험 파일로 묶음(gate:<t_이름.js>). 첫 대상 이름은 끝의 ' (신규)' 와 '/' 를 뺌. 제외 건수(skips)는 종전대로 첫 대상 파일에 셈
  //   근거의 안이 모두 대체됐고 마지막 고친 안이 모두 반영 전(pending, approved, applying)이면 대기 후보로 냄
  const firstTarget = p => fileOf(String((p.targets || [])[0] || 'unknown').replace(/\s*\(신규\)\s*$/, '').replace(/[\\/]+$/, '')) || 'unknown';
  const gateTestOf = w => { const m = /게이트에서 새로 어긋난 항목 \d+건: S2 (t_[\w.-]+\.js) 실패:/.exec(String(w || '')); return m ? `gate:${m[1]}` : ''; };
  const fixWaitOf = ids => { const last = ids.map(id => { const p = byId(id); const q = p && p.status === 'superseded' ? lastOf(p) : null; return q && q !== p && /^(pending|approved|applying)$/.test(String(q.status || '')) ? q.id : ''; }); return last.length && last.every(Boolean) ? [...new Set(last)] : null; };
  const fails = {}; for (const p of props) { if (p.status === 'applied' || doneByChain(p)) continue; const cut = repairCut(p); const rej = noopRejected(p); for (const h of p.history || []) { const t = Date.parse(h.at); if (!Number.isFinite(t) || now - t > 7 * DAY || t < cut || !/^반영 실패\./.test(String(h.what || '')) || ENV_FAIL.test(String(h.what || ''))) continue; const f = firstTarget(p);
    if (rej) { skipOf(f).rej++; continue; } const k = kindOf(h); if (k !== 'fail') { if (k === 'notApplicable') skipOf(f).na++; continue; } if (gone.has(h)) { skipOf(f).gone++; continue; }
    const g = gateTestOf(h.what) || f; (fails[g] || (fails[g] = [])).push({ src: 'apply', what: `${p.id} ${String(p.title).slice(0, 60)}`, detail: String(h.what).slice(0, 300), proposal: p.id, ms: t }); } }
  for (const [f, ev] of Object.entries(fails)) if (ev.length >= c.l3ApplyFailMin) { const ids = [...new Set(ev.map(e => e.proposal))]; const wait = fixWaitOf(ids);
    const title = f.startsWith('gate:') ? `${f.slice(5)} 게이트 실패로 반영 실패 ${ev.length}건(7일), 개선안 ${ids.length}건` : `${f} 대상 개선안 반영 실패 ${ev.length}건(7일)`;
    out.push(Object.assign({ key: `L3|applyfail|${f}`, level: 'L3', kind: 'applyfail', title, evidence: ev, why: `반영 실패 ${ev.length}건 ≥ ${c.l3ApplyFailMin}${skipText(f)}` }, wait ? { wait: true, waitLabel: `고친 안 반영 대기(${wait.join(', ')})` } : {})); }
  // L3-5 사용자 지적 재발: S13 에 지금 걸린 지적 중, 같은 지적 감지기를 대상으로 반영 완료된 개선안이 있음
  //   개선안 20261120184003_SELF: 개선안마다 효력 시각(effMs)을 정하고, 항목이 생긴 시각(ms)이 effMs 뒤인 것만 재발로 셈
  //   effMs = needsReload 이면 appliedMs 뒤 첫 창 로드(activations.jsonl ms) · 로드 기록 없음 = 효력 전(제외) · 아니면 appliedMs
  //   항목 ms = it.ms → 감지기 상태(usercheck/state.json itemMs[key]) → S13 점검 시각 → 자가진단 시각
  const s13c = res.checks.S13 || {}; const s13 = (s13c.items || []);
  const ucMs = (readJson(path.join(orchDir(), 'usercheck', 'state.json'), {}) || {}).itemMs || {};
  const acts = readActs();
  const appliedMsOf = appliedMsOfP;
  //   개선안 20261123000946_VISION: 효력 시각은 orch-improve.js effectiveMsOf(공용, 개선안의 effectiveMs 기록 포함)로 정한다. 그 함수가 없을 때만 아래 계산
  //   개선안 20261202065758_SELF: update() 의 재진단 기준도 같은 판정을 쓰도록 모듈 함수(effMsOfP)로 옮김
  const effMsOf = p => effMsOfP(imp, p, acts);
  const hmL = ms => dfmt.fmtDT(ms);
  const itemMs = it => Number(it.ms) || Number(ucMs[it.key]) || Number(s13c.ms) || Number(res.ms) || now;
  //   개선안 20261121000456_SELF_2: 재발은 level fail 항목만 셈. key 에 norep, nomenu, err 가 붙은 warn(판정 자료 없음)은 감지기별 nodata 묶음(L2)으로 따로 모음
  //   nodata 가 그 감지기 반영 개선안 효력 뒤 l3ApplyFailMin 건 이상이면 L3 로 올림(반영 실패 묶음과 같은 기준 수)
  const NODATA_KEY = /\|(norep|nomenu|err)(\||$)/; const nodata = {};
  //   개선안 20261123122722_SELF: L3-5 는 kind fix 개선안만 셈(proposalKind)
  const isDet = p => proposalKind(p) === 'detector';
  //   개선안 20261213043228_SELF: 고친 안 = 그 지적 묶음 진단이 낸 안, 또는 selfKey 가 맞고 글이 그 지적을 가리키는 안(fixedPropsOf)
  const ladB = readLadder().bundles; const quotes = userQuotes();
  for (const it of s13) { const uid = it.uid || String(it.key || '').split('|')[1]; if (!uid) continue; const runIds = runIdsOf(ladB, uid); const applied = fixedPropsOf(props, uid, it.key, runIds, quotes[uid]);
    const ims = itemMs(it);
    if (it.level !== 'fail') { if (it.level === 'warn' && NODATA_KEY.test(String(it.key || ''))) { const n = nodata[uid] || (nodata[uid] = { ev: [], after: 0, eff: [] }); n.ev.push({ src: 'S13', what: it.what, detail: it.detail, key: it.key, ms: ims }); const fx = applied.filter(p => { const e = effMsOf(p); return e != null && ims > e; }); if (fx.length) { n.after++; for (const p of fx) if (!n.eff.includes(p)) n.eff.push(p); } } continue; }
    //   개선안 20261123112024_SELF: 감지기 추가·수정 개선안(sig sn|newdet · targets 가 감지기 파일뿐)은 동작을 고치지 않았으므로 fixed 에서 뺌
    //   감지기 개선안만 효력이 난 뒤 걸린 항목 = L2|usercheck-first '첫 감지(동작 수정 없음)'(원장 기록만, AI 진단 안 함)
    const effective = applied.filter(p => { const e = effMsOf(p); return e != null && ims > e; });
    //   개선안 20261205140427_SELF: 재발(fixed)은 반영 안 selfKey 가 걸린 항목 key 와 같거나 앞부분이 같을 때만 셈(S13|U3|idleInc 항목에 S13|U3|propQueue 안은 세지 않음). 맞는 안이 없으면 L2 '같은 항목 반영 안 없음'
    //   U21 은 항목 key 가 원인 부류라 key 대조 대신 아래 L3 → L4 의 고친 부류 거름(20261210025907_SELF, orch.u21ByCause)을 씀. u21ByCause false 면 key 대조
    //   개선안 20261213043228_SELF: 묶음 진단이 낸 안 중 selfKey 가 빈 옛 안은 항목을 알 수 없어 같은 항목으로 셈
    const sameItem = p => (uid === 'U21' && c.u21ByCause !== false) || (!p.selfKey && runIds.has(p.id)) || sameItemKey(p.selfKey, it.key);
    const fixedAll = effective.filter(p => !isDet(p)); const fixed = fixedAll.filter(sameItem); const dets = effective.filter(isDet);
    const ev0 = { src: 'S13', what: it.what, detail: it.detail, ms: ims, key: it.key };
    //   개선안 20261205140212_VISION: U21 원인 서명 1건(key S13|U21|sig|…) = 그 시험, 그 끊김을 고치는 L2 사건. 구조 재발(L3, L4)로 세지 않음. 끄기 = orch.u21BySig false
    if (uid === 'U21' && c.u21BySig !== false && /^S13\|U21\|sig\|/.test(String(it.key || ''))) { out.push({ key: 'L2|usercheck|U21', level: 'L2', kind: 'usercheck', title: '사용자 지적 U21 같은 원인 서명 1건', evidence: [ev0], why: `원인 서명 1건(${it.key}) · 구조 재발로 세지 않음` }); continue; }
    if (!fixed.length && fixedAll.length) { out.push({ key: `L2|usercheck|${uid}`, level: 'L2', kind: 'usercheck', title: `사용자 지적 ${uid} 다른 항목이 고친 뒤 걸림`, evidence: [ev0].concat(fixedAll.slice(0, 3).map(p => ({ src: 'applied', what: `${p.id} ${String(p.title).slice(0, 60)} selfKey ${p.selfKey || ''} 효력 ${hmL(effMsOf(p))}`, proposal: p.id }))), why: `같은 항목 반영 안 없음(항목 ${it.key}, 반영 안 ${fixedAll.length}건 selfKey ${fixedAll.slice(0, 3).map(p => p.selfKey).join(', ')}) · 재발로 세지 않음` }); continue; }
    if (fixed.length) out.push({ key: `L3|usercheck|${uid}`, level: 'L3', kind: 'usercheck', title: `사용자 지적 ${uid} 이 고친 뒤 다시 걸림`, evidence: [ev0].concat(fixed.slice(0, 3).map(p => ({ src: 'applied', what: `${p.id} ${String(p.title).slice(0, 60)} 효력 ${hmL(effMsOf(p))}`, proposal: p.id }))), why: `반영 완료 ${fixed.length}건 효력(${hmL(effMsOf(fixed[0]))}) 뒤 ${hmL(ims)} 재발${dets.length ? ` · 감지기 개선안 ${dets.length}건 제외` : ''}` });
    else if (dets.length) out.push({ key: `L2|usercheck-first|${uid}`, level: 'L2', kind: 'usercheck-first', title: `사용자 지적 ${uid} 첫 감지(동작 수정 없음)`, evidence: [ev0].concat(dets.slice(0, 3).map(p => ({ src: 'detector', what: `${p.id} ${String(p.title).slice(0, 60)} 효력 ${hmL(effMsOf(p))}`, proposal: p.id }))), why: `감지기 개선안 ${dets.length}건 효력(${hmL(effMsOf(dets[0]))}) 뒤 ${hmL(ims)} 첫 감지 · 동작 수정 개선안 반영 없음` }); }
  for (const [uid, n] of Object.entries(nodata)) { const up = n.after >= c.l3ApplyFailMin; const lv = up ? 'L3' : 'L2';
    out.push({ key: `${lv}|nodata|${uid}`, level: lv, kind: 'nodata', title: `사용자 지적 ${uid} 감지기 판정 자료 없음 ${n.ev.length}건`, evidence: n.ev.slice(0, 12).concat(n.eff.slice(0, 3).map(p => ({ src: 'applied', what: `${p.id} ${String(p.title).slice(0, 60)} 효력 ${hmL(effMsOf(p))}`, proposal: p.id }))), why: up ? `반영 개선안 효력 뒤 판정 못 함 ${n.after}건 ≥ ${c.l3ApplyFailMin}(감지기 자료 결함 반복)` : `판정 못 함 ${n.ev.length}건 · 반영 개선안 효력 뒤 ${n.after}건 < ${c.l3ApplyFailMin}(감지기 자료 결함, 재발로 세지 않음)` }); }
  // 개선안 20261126173844_SELF, 20261126175507_SELF: 목적 원장(L4-1, L4-2 공용). aliasOf = Overall Review 목적 문구(normPurpose) → 원장 목적 키(원장 aliases)
  let pled = {}; try { pled = purposeLedger(); } catch (e) { errlog.note('orch-ladder', 'purposeLedger', e); pled = {}; }
  const aliasOf = k => Object.keys(pled).find(lk => (pled[lk].aliases || []).some(a => normPurpose(a) === k)) || '';
  // L4-1 같은 목적 '어긋남' 연속(Overall Review 기록)
  //   개선안 20261126131312_SELF(L4 원장 20261125000616_VISION 단계 1): 같은 목적 키로 반영된 L4 안이 있으면 그 효력 시각 전 판정은 빼고 셈(세지도 끊지도 않음)
  //   같은 목적 L4 안 = level L4, applied, (묶음 key 의 목적 키가 같음 | purpose 필드가 같음 | plans.json 같은 목적 원장의 proposal, related, absorbed). 여럿이면 가장 늦은 효력 시각
  //   효력 시각이 없으면(반영 뒤 창 로드 없음) 종전 연속이 기준 이상일 때 status wait '효력 대기'. 끄기 harness.json orch.l4PurposeEffFilter false
  const vdir = path.join(orchDir(), 'vision'); let runs = []; try { runs = fs.readdirSync(vdir).filter(n => /^\d{8}_\d{6}\.json$/.test(n)).sort().slice(-12).map(n => { const r = readJson(path.join(vdir, n), null); if (!r) return null; const m = /^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/.exec(n); const t = Date.parse(String(r.at || '').replace(' ', 'T')); return { r, ms: Number.isFinite(t) ? t : (m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : 0) }; }).filter(Boolean); } catch { runs = []; }
  if (runs.length) { const label = {}; for (const { r } of runs) for (const pp of r.purposes || []) { const k = normPurpose(pp.purpose); if (k) label[k] = pp.purpose; }
    const ppOf = (r, k) => (r.purposes || []).find(pp => normPurpose(pp.purpose) === k) || null;
    const plansAll = (() => { try { return Object.values(readPlans().plans || {}); } catch { return []; } })();
    const purposeProps = k => { const ids = new Set(); for (const pl of plansAll) if (pl && (pl.axis === k || (pl.keys || []).includes(`L4|purpose|${k}`))) for (const id of [pl.proposal].concat(pl.related || [], pl.absorbed || [])) if (id) ids.add(id);
      return props.filter(p => p && p.status === 'applied' && p.level === 'L4' && (axisOfKey(keyOfProposal(p)) === k || (p.purpose && normPurpose(p.purpose) === k) || ids.has(p.id))); };
    const streakOf = (k, eff) => { let n = 0; let excl = 0; let used = []; for (const x of runs) { const pp = ppOf(x.r, k); if (eff != null && !(x.ms > eff)) { if (pp) excl++; continue; } if (pp && pp.verdict === '어긋남') { n++; used.push(x); } else { n = 0; used = []; } } return { n, excl, used }; };
    const filterOn = c.l4PurposeEffFilter !== false;
    for (const k of Object.keys(label)) {
      const lab = String(label[k]).slice(0, 50); const evOf = used => used.map(x => ({ src: 'vision', what: x.r.at, detail: (ppOf(x.r, k) || {}).evidence || '', ms: x.ms }));
      // 개선안 20261126175507_SELF(L4 원장 20261126001222_VISION 단계 4): 원장 대응 목적 = 묶음 key 를 원장 목적 키(L4|useraxis|<키>)로 합치고, 남은 구현 = 구현 대기, 원장 효력 거름 사용
      const lk = filterOn ? aliasOf(k) : ''; const pl = lk ? pled[lk] : null; const bkey = lk ? `L4|useraxis|${lk}` : `L4|purpose|${k}`;
      const plEv1 = pl ? [{ src: 'ledger', what: `목적 원장 ${lk}(목적 문구 '${lab}' 대응): 효력 ${pl.effMs ? hmL(pl.effMs) : '전'} · 남은 구현 ${pl.remainingN}건` }] : [];
      if (pl && pl.remainingN > 0) { const s0 = streakOf(k, null); if (s0.n >= c.l4MisalignRuns) out.push({ key: bkey, level: 'L4', kind: 'useraxis', wait: true, waitLabel: `구현 대기: 남은 구현 ${pl.remainingN}건(${pl.remaining.slice(0, 5).join(', ')})`, title: `목적 '${lab}' 어긋남 ${s0.n}회 연속, 구현 대기`, evidence: evOf(s0.used).concat(plEv1), why: `목적 원장 ${lk} 남은 구현 ${pl.remainingN}건 · L4 진단 안 함` }); continue; }
      if (pl && pl.effMs == null) { const s0 = streakOf(k, null); if (s0.n >= c.l4MisalignRuns) out.push({ key: bkey, level: 'L4', kind: 'useraxis', wait: true, waitLabel: '효력 대기: 목적 원장 출처 반영 뒤 창 다시 로드 필요', title: `목적 '${lab}' 어긋남 ${s0.n}회 연속, 효력 대기`, evidence: evOf(s0.used).concat(plEv1), why: `목적 원장 ${lk} 효력 전 · L4 진단 보류` }); continue; }
      const linked = filterOn ? purposeProps(k) : [];
      if (!linked.length && pl) { const s = streakOf(k, pl.effMs); if (s.n >= c.l4MisalignRuns) out.push({ key: bkey, level: 'L4', kind: 'useraxis', title: `목적 '${lab}' 원장 효력 뒤 어긋남 ${s.n}회 연속`, evidence: evOf(s.used).concat(plEv1), why: `목적 원장 ${lk} 효력(${hmL(pl.effMs)}) 뒤 어긋남 ${s.n}회 연속 ≥ ${c.l4MisalignRuns}, 효력 전 판정 ${s.excl}건 제외` }); continue; }
      if (!linked.length) { const s = streakOf(k, null); if (s.n >= c.l4MisalignRuns) out.push({ key: `L4|purpose|${k}`, level: 'L4', kind: 'purpose', title: `목적 '${lab}' 어긋남 ${s.n}회 연속`, evidence: evOf(s.used), why: `어긋남 ${s.n}회 연속 ≥ ${c.l4MisalignRuns}` }); continue; }
      const effs = linked.map(p => ({ p, e: effMsOf(p) })); if (pl) effs.push({ p: { id: `목적 원장 ${lk}`, title: pl.concept || pl.title }, e: pl.effMs }); const live = effs.filter(x => x.e != null).sort((a, b) => b.e - a.e)[0];
      const link = effs.slice(0, 3).map(x => ({ src: 'applied', what: `${x.p.id} ${String(x.p.title).slice(0, 60)} 효력 ${x.e != null ? hmL(x.e) : '전(반영 뒤 창 로드 없음)'}`, proposal: x.p.id }));
      if (!live) { const s = streakOf(k, null); if (s.n >= c.l4MisalignRuns) out.push({ key: bkey, level: 'L4', kind: 'purpose', wait: true, waitLabel: '효력 대기: 같은 목적 L4 안 반영 뒤 창 다시 로드 필요', title: `목적 '${lab}' 어긋남 ${s.n}회 연속, 효력 대기`, evidence: evOf(s.used).concat(link), why: `같은 목적 L4 안 효력 전, 효력 전 판정 ${streakOf(k, Infinity).excl}건 제외, L4 진단 보류` }); continue; }
      const s = streakOf(k, live.e);
      if (s.n >= c.l4MisalignRuns) out.push({ key: bkey, level: 'L4', kind: 'purpose', title: `목적 '${lab}' 효력 뒤 어긋남 ${s.n}회 연속`, evidence: evOf(s.used).concat(link, plEv1), why: `같은 목적 L4 안 ${live.p.id} 효력(${hmL(live.e)}) 뒤 어긋남 ${s.n}회 연속 ≥ ${c.l4MisalignRuns}, 효력 전 판정 ${s.excl}건 제외` }); } }
  // L4-2 같은 축 사용자 지적(같은 목적 키 지적이 7일에 l4UserAxisMin 건 이상)
  //   개선안 20261121120359_VISION_3: 축 = user_checks.json 항목의 목적 키(purpose). 목적 키가 없는 항목은 감지기 이름이 목적 키. 둘 다 없으면 묶지 않음
  //   개선안 20261124000457_VISION(문서 .vibe/orch/vision/concept_20261124_L4_useraxis_checklistTime.md): 같은 목적 키로 반영된 L4 개선안이 있으면 그 효력 시각 뒤 근거만 셈
  //   같은 목적 개선안 = level L4 · applied · (묶음 key 의 목적 키가 같음 | sig 토큰에 목적 키 | purpose 필드가 같음). 여럿이면 가장 늦은 효력 시각
  //   근거 = 효력 뒤 지적(l4UserAxisMin 건 이상) + 효력 뒤 CheckList chain.end 중 1판(첫 문서 단계, 없으면 체인 전체) > checklistTargetMin(l4RunOverMin 건 이상, 감지기 chainTarget 항목이 있는 축만)
  //   효력 뒤 근거 미달 + 효력 뒤 실행 0건 = '실측 대기'(status wait, L4 진단 안 함) · 효력 뒤 실행이 있고 근거 미달 = 묶음 없음 · 효력 전 = '효력 대기'(wait)
  const uc = readJson(path.join(P().root, 'tools', 'VibeManager', 'user_checks.json'), { items: [] }); const axis = {}; const axisDet = {};
  for (const u of uc.items || []) { const t = Date.parse(String(u.at || '').replace(' ', 'T')); const ax = purposeKey(u); if (!ax || !Number.isFinite(t) || now - t > 7 * DAY) continue; (axis[ax] || (axis[ax] = [])).push({ src: 'user', what: `${u.id} ${u.at}${u.detector ? ` ${u.detector}` : ''}`, detail: String(u.quote || '').slice(0, 300), ms: t }); }
  for (const u of uc.items || []) { const ax = purposeKey(u); if (ax && u.detector) (axisDet[ax] || (axisDet[ax] = new Set())).add(u.detector); }
  const axisProps = ax => { const lo = String(ax).toLowerCase(); return props.filter(p => p && p.status === 'applied' && p.level === 'L4' && (axisOfKey(keyOfProposal(p)) === ax || p.purpose === ax || String(p.sig || '').toLowerCase().split(/[|\s]+/).includes(lo))); };
  let clRuns = null; const clRunsOf = () => { if (clRuns) return clRuns; clRuns = []; const evs = readEventsTail(6 * 1024 * 1024); const tgt = (Number(c.checklistTargetMin) || 30) * 60000;
    const isDoc = s => (s.stepKey ? /:--docs(:|$)/.test(s.stepKey) : (s.task === 'S8.checklistRun' && /문서/.test(s.name || '')));
    const docEnd = {}; for (const s of evs) if (s.type === 'step.end' && s.runId && /^(OK|WARN)$/.test(s.status || '') && isDoc(s) && (docEnd[s.runId] == null || s.ms < docEnd[s.runId])) docEnd[s.runId] = s.ms;
    for (const e of evs) { if (e.type !== 'chain.end' || !(/^checklist/i.test(e.chain || '') || /CheckList/i.test(e.chainLabel || e.label || ''))) continue; const t0 = (Number(e.ms) || 0) - (Number(e.ms_run) || 0); const fd = e.runId && docEnd[e.runId] != null ? docEnd[e.runId] - t0 : null; const span = fd != null ? fd : Number(e.ms_run) || 0;
      // 개선안 20261126174143_SELF(L4 원장 20261126001222_VISION 단계 3): 사용자 중지(stopped)이면서 1판 없는 실행 = '1판 전 중지'(초과 근거에서 뺌, 표시는 남김) · concurrent = 구간이 겹친 다른 CheckList 체인 수
      const stopNoDoc = !!e.stopped && fd == null;
      clRuns.push({ ms: Number(e.ms) || 0, t0, screen: e.screen || '', runId: e.runId || '', firstDocMin: fd != null ? Math.round(fd / 60000) : null, chainMin: Math.round((Number(e.ms_run) || 0) / 60000), over: !stopNoDoc && span > tgt, stopNoDoc, tgtMin: Math.round(tgt / 60000) }); }
    for (const r of clRuns) r.concurrent = clRuns.filter(o => o !== r && o.t0 < r.ms && o.ms > r.t0).length;
    return clRuns; };
  // 개선안 20261126173844_SELF(L4 원장 20261126001222_VISION 단계 2): 목적 원장(purposeLedger)이 있는 목적 키 = 원장 효력과 VMO 개선안 효력 중 늦은 시각을 쓰고,
  //   원장에 남은 구현 항목이 1건 이상이면 '구현 대기'(wait, L4 진단 안 함). 원장 효력 전(reload 출처 뒤 창 로드 없음) = '효력 대기'
  for (const [d, ev] of Object.entries(axis)) {
    if (ev.length < c.l4UserAxisMin) continue; // 종전 기준(7일 지적 건수) 미달 = 묶음 후보 아님
    const pl = pled[d] || null; const plEv = pl ? [{ src: 'ledger', what: `목적 원장 ${d}: ${String(pl.concept || pl.title).slice(0, 60)} 효력 ${pl.effMs ? hmL(pl.effMs) : '전'} · 남은 구현 ${pl.remainingN}건${pl.remainingN ? `(${pl.remaining.slice(0, 5).join(', ')})` : ''}` }] : [];
    if (pl && pl.remainingN > 0) { out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', wait: true, waitLabel: `구현 대기: 남은 구현 ${pl.remainingN}건(${pl.remaining.slice(0, 5).join(', ')})`, title: `같은 축 사용자 지적 ${ev.length}건(${d}) · 구현 대기`, evidence: ev.concat(plEv), why: `목적 원장 ${d} 남은 구현 항목 ${pl.remainingN}건 · 남은 구현 중 측정은 개념 판정 근거로 쓰지 않음, L4 진단 안 함` }); continue; }
    if (pl && pl.effMs == null) { out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', wait: true, waitLabel: '효력 대기: 목적 원장 출처 반영 뒤 창 다시 로드 필요', title: `같은 축 사용자 지적 ${ev.length}건(${d}) · 효력 대기`, evidence: ev.concat(plEv), why: `목적 원장 ${d} 효력 전 · L4 진단 보류` }); continue; }
    // 개선안 20261212072622_VISION: 축의 지적이 전부 active 감지기를 갖고 감지기가 지금 거짓이면 묶음을 닫음(지적 건수만으로 L4 를 다시 올리지 않음). 판정 원천 = 감지기(PULSE 는 실제 창 기록 pulse_diag.json)
    if (axisDetQuiet(uc, d, now)) continue;
    const linked = axisProps(d); const effs = linked.map(p => ({ p, e: effMsOf(p) }));
    if (pl) effs.push({ p: { id: `목적 원장 ${d}`, title: pl.concept || pl.title }, e: pl.effMs, ledger: true });
    if (!linked.length && !pl) { out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', title: `같은 축 사용자 지적 ${ev.length}건(${d}, 7일)`, evidence: ev, why: `같은 목적 키 지적 ${ev.length}건 ≥ ${c.l4UserAxisMin} · 같은 목적 반영 개선안 없음` }); continue; }
    const live = effs.filter(x => x.e != null).sort((a, b) => b.e - a.e)[0];
    const link = effs.map(x => (x.ledger ? plEv[0] : { src: 'applied', what: `${x.p.id} ${String(x.p.title).slice(0, 60)} 효력 ${x.e != null ? hmL(x.e) : '전(반영 뒤 창 로드 없음)'}`, proposal: x.p.id }));
    if (!live) { out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', wait: true, waitLabel: '효력 대기: 같은 목적 개선안 반영 뒤 창 다시 로드 필요', title: `같은 축 사용자 지적 ${ev.length}건(${d}) · 효력 대기`, evidence: ev.concat(link), why: `같은 목적 개선안 ${linked.map(p => p.id).join(', ')} 효력 전 · L4 진단 보류` }); continue; }
    const eff = live.e; const userAfter = ev.filter(e => e.ms > eff);
    const runDet = axisDet[d] && axisDet[d].has('chainTarget'); const runs = runDet ? clRunsOf().filter(r => r.ms > eff) : []; const over = runs.filter(r => r.over);
    const stops = runs.filter(r => r.stopNoDoc);
    const runEv = over.map(r => ({ src: 'run', what: `CheckList ${r.screen} ${r.firstDocMin != null ? `1판 ${r.firstDocMin}분` : `1판 없음 · 체인 전체 ${r.chainMin}분`}(목표 ${r.tgtMin}분) ${hmL(r.ms)}${r.concurrent ? ` · 동시 실행 ${r.concurrent + 1}화면` : ''}`, detail: `runId ${r.runId} · 체인 전체 ${r.chainMin}분`, ms: r.ms }))
      .concat(stops.map(r => ({ src: 'stop', what: `CheckList ${r.screen} 1판 전 중지 · 체인 ${r.chainMin}분 ${hmL(r.ms)}${r.concurrent ? ` · 동시 실행 ${r.concurrent + 1}화면` : ''}(초과 근거 아님)`, detail: `runId ${r.runId}`, ms: r.ms })));
    const overMin = Number(c.l4RunOverMin) || 1; const base = `${live.ledger ? '' : '같은 목적 개선안 '}${live.p.id} 효력(${hmL(eff)}) 뒤 지적 ${userAfter.length}건(기준 ${c.l4UserAxisMin}) · 효력 뒤 실행 ${runDet ? `${runs.length}건 중 1판 초과 ${over.length}건(기준 ${overMin})${stops.length ? `, 1판 전 중지 ${stops.length}건 제외` : ''}` : '대상 아님'} · 효력 전 지적 ${ev.length - userAfter.length}건 제외`;
    if (userAfter.length >= c.l4UserAxisMin || (runDet && over.length >= overMin)) { out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', title: `같은 축 효력 뒤 근거 지적 ${userAfter.length}건 · 1판 초과 ${over.length}건(${d})`, evidence: userAfter.concat(runEv, link.slice(0, 3)), why: base }); continue; }
    if (runDet && !runs.length) out.push({ key: `L4|useraxis|${d}`, level: 'L4', kind: 'useraxis', wait: true, waitLabel: '실측 대기: 다음 CheckList 1회 필요', title: `같은 축 사용자 지적 ${ev.length}건(${d}) · 실측 대기`, evidence: ev.concat(link.slice(0, 3)), why: `${base} · 효력 뒤 CheckList 실행 0건 = 실측 대기, L4 진단 안 함` });
  }
  // L3 → L4: 구조 개선안이 반영 완료됐는데 structWatchDays 안에 같은 묶음이 다시 참
  const lad = readLadder();
  //   개선안 20261122140537_VISION: 효력 시각(effMsOf · needsReload 면 반영 뒤 첫 창 로드) 뒤에 생긴 근거만 센다
  //   recur · applyfail · false · usercheck = 근거 항목 시각(ms) · edits = 효력일 다음 날부터의 변경 기록 수(orch-history byFile.days, 일 단위)
  //   효력 뒤 근거가 L3 기준 수 미만이면 L3 로 두고 why 에 '효력 전' 또는 '효력 뒤 재발 없음'을 남긴다
  const minOf = k => ({ recur: c.l3RepeatMin, applyfail: c.l3ApplyFailMin, nodata: c.l3ApplyFailMin, false: c.l3FalseMin, edits: c.l3FileEditsMin }[k] || 1);
  const SIG_SHOW_ONLY = { usercheck: 1, recur: 1, false: 1, applyfail: 1 }; // 개선안 20261209165117_SELF: 감지 조건 재참으로 판정하는 묶음 종류
  const evAfter = (e, eff) =>(Number(e.ms) > eff) || (!Number(e.ms) && Number(e.floorMs) > eff);
  const byFileDays = byFileOf(); const editsAfter = (f, eff) => editsAfterOf(byFileDays[f], eff);
  // 개선안 L4 원장 20261126001528_VISION 단계 3: 구조 개선안에 재발 서명(recurSig)이 있으면 효력 뒤 재발 = 그 서명 건수(orch-recursig.js hits). 묶음 종류 무관
  //   서명 없는 옛 구조 개선안의 edits 묶음 = 파일 결함 절 수로 L4 올리지 않고 L3 재진단 대상으로 둠(why 에 표시). 종전 동작 = harness.json orch.l4ByFileEdits true
  let sigSrc = null; const sigInputs = () => { if (sigSrc) return sigSrc; const evs = readEventsTail(6 * 1024 * 1024); const incs = []; const dI = path.join(orchDir(), 'incidents');
    try { for (const n of fs.readdirSync(dI)) { if (!n.endsWith('.json')) continue; try { incs.push(JSON.parse(fs.readFileSync(path.join(dI, n), 'utf8'))); } catch { /* 깨진 파일 건너뜀 */ } } } catch { /* 폴더 없음 */ }
    const first = evs.length ? Number(evs[0].ms) || 0 : 0; sigSrc = { evs, incs, first }; return sigSrc; };
  //   개선안 20261202065759_SELF: 서명에 사건 규칙, 이벤트 조건이 없으면(funcs 만) '재발 미측정'. 효력 뒤 올라온 INC, SELF 안(그 묶음 runs 의 안 제외) 중 funcs 가 같은 파일:함수인 안 수 = '함수 겹침 N건(표시만)'. L4 올리지 않음
  //   개선안 20261210015831_SELF: hits 의 unmeasured(셀 조건이 넓은 조건뿐) = 재발 미측정, recur false(효력 뒤 건수 ≤ 효력 전 같은 길이 구간 건수) = 재발 아님. 둘 다 L4 올리지 않음. baseCut = 기준선 미확인 표시
  const recurOf = (ap, eff, own) => { const rs = require('./orch-recursig'); const sg = rs.norm(ap.recurSig); if (!sg) return null;
    if (!sg.rules.length && !sg.events.length) { const fk = new Set(sg.funcs.map(f => `${f.file}:${f.fn}`)); const ownS = new Set(own || []);
      const k = props.filter(p => p && p.id !== ap.id && !ownS.has(p.id) && /_(INC|SELF)(_\d+)?$/.test(String(p.id)) && (Number(p.ms) || Date.parse(String(p.at || '')) || 0) > eff).filter(p => { const q = rs.norm(p.recurSig); return q && q.funcs.some(f => fk.has(`${f.file}:${f.fn}`)); }).length;
      return { n: 0, unmeasured: true, what: `재발 미측정(서명에 사건 규칙, 이벤트 조건 없음)${k ? ` · 함수 겹침 ${k}건(표시만)` : ''}` }; }
    const s = sigInputs(); const h = rs.hits(ap.recurSig, { incidents: s.incs, events: s.evs, sinceMs: eff });
    if (h.unmeasured) return { n: 0, unmeasured: true, h, what: `재발 미측정(넓은 조건 ${(h.broad || []).map(x => String(x).replace(/^(rule|event):/, '')).join(', ')})` };
    const cut = s.first && s.first > eff ? ` · events.jsonl 앞부분 잘림(첫 줄 ${hmL(s.first)}), 그 전 이벤트 조건 미확인` : '';
    return { n: h.n, base: h.base, recur: h.recur, h, cut, what: `서명 재발 ${h.n}건(${Object.entries(h.rules).map(([r, k]) => `${r} ${k}`).concat(h.events ? [`이벤트 ${h.events}`] : []).join(', ') || '없음'}) · 효력 전 같은 길이 구간 ${h.base}건${h.baseCut ? '(기준선 미확인, 이벤트 기록이 그 구간 시작보다 늦음)' : ''}${cut}` }; };
  for (const b of out.filter(x => x.level === 'L3' && !x.wait)) { const prev = lad.bundles[b.key]; const linked = prev && (prev.runs || []).map(r => r.proposal).filter(Boolean).map(byId).filter(p => p && p.status === 'applied'); const withSig = linked ? linked.filter(x => x.recurSig) : []; const ap = withSig.length ? withSig[withSig.length - 1] : linked && linked.length ? linked[linked.length - 1] : null; /* 단계 3: 서명 있는 구조 개선안 먼저(묶음 runs 의 마지막이 서명 없는 L3 안일 수 있음, ladder.json L3|edits|workbench.js runs 000646_SELF, 164030_SELF) */ const apMs = ap ? appliedMsOf(ap) : 0;
    if (!(ap && apMs)) continue;
    const eff = effMsOf(ap); const min = minOf(b.kind);
    if (eff == null) { b.why = `${b.why} · 구조 개선안 ${ap.id} 반영(${hmL(apMs)}) 효력 전(반영 뒤 창 로드 없음), L4 올림 보류`; continue; }
    if (now - eff > c.structWatchDays * DAY) continue; // 개선안 20261123000946_VISION: 관찰 기간 structWatchDays 는 효력 시각부터 셈(종전 = 반영 시각부터)
    let rc = null; if (!c.l4ByFileEdits) { try { rc = recurOf(ap, eff, (prev.runs || []).map(r => r.proposal).filter(Boolean)); } catch (e) { errlog.note('orch-ladder', 'recurSig', e); } } // l4ByFileEdits true = 종전 동작 전체(서명 안 봄)
    //   개선안 20261209165117_SELF(L4 원장 20261204025953_VISION 단계 1, 문서 .vibe/orch/vision/concept_20261204_L4_struct_usercheck_U8.md): 감지 조건이 있는 묶음(usercheck, recur, false, applyfail)은
    //   효력 뒤 그 묶음 근거 수(evAfter)로 판정하고 서명 결과는 why 에 표시만 함. 서명 R12 단독, type incident 가 효력 뒤 사건 전부를 세어 U8 이 L4 로 잘못 오름(서명 재발 409건, 효력 뒤 S13|U8 fail 0건)
    const sigShow = rc && SIG_SHOW_ONLY[b.kind] ? ` · ${rc.what}(표시만)` : ''; if (sigShow) rc = null;
    if (rc) { // 서명 기준(반복 수정 edits, 판정 자료 없음 nodata)
      if (rc.unmeasured || !rc.recur) { const low = !rc.unmeasured && rc.n > 0 ? ` · 효력 뒤 ${rc.n}건 ≤ 효력 전 ${rc.base}건 = 재발 아님` : '';
        b.why = `${b.why} · 구조 개선안 ${ap.id} 효력(${hmL(eff)}) 뒤 ${rc.what}${low}, L4 올림 보류(같은 파일의 다른 결함은 L3 로 남김)`; continue; }
      b.level = 'L4'; b.key = b.key.replace(/^L3\|/, 'L4|struct|'); b.why = `구조 개선안 ${ap.id} 효력(${hmL(eff)}) 뒤 ${rc.what} · ${b.why}`;
      b.evidence = rc.h.items.slice(0, 15).map(it => ({ src: 'recur', what: it.kind === 'incident' ? `사건 ${it.id} ${it.rule}` : `${it.type} ${it.screen || ''} wb ${it.wb} runId 없음 실행 중`, ms: it.ms })).concat([{ src: 'struct', what: `${ap.id} ${String(ap.title).slice(0, 60)} 효력 ${hmL(eff)}`, proposal: ap.id }]); continue; }
    if (b.kind === 'edits' && !c.l4ByFileEdits) { b.why = `${b.why} · 구조 개선안 ${ap.id} 에 재발 서명 없음 = 파일 결함 절 수로 L4 올리지 않음, L3 재진단 대상`; continue; }
    //   개선안 20261210025907_SELF(L4 원장 20261209043116_VISION 단계 6, 흡수 20261204035043_VISION): U21 묶음은 L3 안이 고친 원인 부류(orch-usercheck.js u21CausesOf)의 근거만 재발로 셈.
    //   근거 key S13|U21|<부류>|… 의 부류가 원인 부류 목록에 있고 고친 부류가 아니면 뺌(title, recur, count key 는 그대로 셈). 고친 부류를 못 정하면 종전대로 전부 셈. 끄기 = orch.u21ByCause false
    let causeOk = () => true; let causeNote = '';
    if (b.kind === 'usercheck' && /\|U21$/.test(String(b.key)) && c.u21ByCause !== false) { const ucm2 = mod('orch-usercheck'); const fixedC = ucm2 && typeof ucm2.u21CausesOf === 'function' ? ucm2.u21CausesOf(ap) : []; const allC = (ucm2 && ucm2.U21_CAUSES) || [];
      if (fixedC.length) { causeOk = e => { if (e.src !== 'S13') return true; const seg = String(e.key || '').split('|')[2] || ''; return !allC.includes(seg) || fixedC.includes(seg); }; const cut = b.evidence.filter(e => evAfter(e, eff) && !causeOk(e)).length; causeNote = ` · 고친 부류 ${fixedC.join(', ')}${cut ? ` 밖 근거 ${cut}건 제외` : ''}`; } }
    const evNew = b.kind === 'edits' ? null : b.evidence.filter(e => evAfter(e, eff) && causeOk(e)); const nAfter = b.kind === 'edits' ? editsAfter(b.file || String(b.key).split('|')[2], eff) : evNew.length;
    if (nAfter < min) { b.why = `${b.why} · 구조 개선안 ${ap.id} 효력(${hmL(eff)}) 뒤 재발 없음(효력 뒤 근거 ${nAfter}건 < ${min})${causeNote}${sigShow}, L4 올림 보류`; continue; }
    b.level = 'L4'; b.key = b.key.replace(/^L3\|/, 'L4|struct|'); b.why = `구조 개선안 ${ap.id} 효력(${hmL(eff)}) 뒤 ${c.structWatchDays}일 안에 같은 묶음 다시 참 · 효력 뒤 근거 ${nAfter}건 ≥ ${min}${sigShow} · ${b.why}`; b.evidence = (evNew || b.evidence).concat([{ src: 'struct', what: `${ap.id} ${String(ap.title).slice(0, 60)} 효력 ${hmL(eff)}`, proposal: ap.id }]); }
  // 같은 key 합치기(같은 지적이 S13 항목 여러 개로 걸린 경우 등)
  //   개선안 20261126175507_SELF: 목적 문구 묶음(L4-1)과 같은 축 묶음(L4-2)이 원장 목적 키로 같은 key 가 되면 1묶음. 대기 아닌 쪽이 있으면 그쪽 제목·사유로, 사유는 이어 붙임
  const merged = {}; for (const b of out) { const m = merged[b.key]; if (!m) { merged[b.key] = b; continue; }
    if (m.wait && !b.wait) { merged[b.key] = Object.assign({}, b, { evidence: b.evidence.concat(m.evidence).slice(0, 20), why: [b.why, m.why].filter(Boolean).join(' / ') }); continue; }
    m.evidence = m.evidence.concat(b.evidence).slice(0, 20); if (b.why && m.why !== b.why && /^L4\|/.test(b.key)) m.why = `${m.why} / ${b.why}`; }
  return Object.values(merged);
}
/** 하루 상한 안 진단 순서: L4 → 재발 · 오판 · 사용자 지적 재발 · 반영 실패 → 반복 수정(기능 개발도 세어져 결함 신호가 약함) */
const KIND_ORDER = { purpose: 0, useraxis: 0, struct: 0, recur: 1, false: 1, usercheck: 2, applyfail: 3, nodata: 3, edits: 9 };
const rank = b => (b.level === 'L4' ? 0 : 10) + (KIND_ORDER[b.kind] != null ? KIND_ORDER[b.kind] : 5);

function readLadder() { const l = readJson(ledgerFile(), null); return l && l.bundles ? l : { bundles: {}, day: '', dayRuns: 0 }; }
/** 원장 갱신: 후보를 넣고, 사라진 묶음은 resolved. 반환 { ladder, fresh(진단할 묶음) } */
function update(cands) {
  const c = cfg(); const lad = readLadder(); const now = Date.now(); const keys = new Set(cands.map(x => x.key)); const fresh = []; let bf = null; let acts = null;
  for (const cd of cands) {
    const b = lad.bundles[cd.key] || (lad.bundles[cd.key] = { key: cd.key, firstAt: nowLocal(now), runs: [] });
    Object.assign(b, { level: cd.level, kind: cd.kind, title: cd.title, why: cd.why, evidence: cd.evidence.slice(0, 12), lastSeenAt: nowLocal(now), lastSeenMs: now, status: 'open' });
    delete b.statusLabel; delete b.goneAt; delete b.goneFiles; delete b.waitAt;
    // 개선안 20261124000457_VISION: 효력 뒤 근거 미달 묶음 = status wait · '실측 대기'/'효력 대기' 표시 · 진단 대상(fresh) 아님
    if (cd.wait) { b.status = 'wait'; b.statusLabel = cd.waitLabel || '실측 대기'; b.waitAt = nowLocal(now); continue; }
    //   개선안 20261205140212_VISION: 같은 key 의 반영 전 L4 안이 있으면 새 근거 수와 상관없이 다시 진단하지 않고 그 안을 BATCH JOB 맨 앞으로 올림(orch-batch.js l4First). 끄기 = orch.ladderL4PendingSkip false
    if (cd.level === 'L4' && c.ladderL4PendingSkip !== false) { const imp4 = D.improve || mod('orch-improve'); const l4 = pendingL4Of(cd.key, b.runs, imp4, now, Number(c.ladderL4PendingMaxDays) || 7);
      if (l4.length) { b.status = 'wait'; b.statusLabel = `앞선 L4 안 먼저 반영(${l4.map(p => p.id).join(', ')})`; b.waitAt = nowLocal(now); b.l4First = { id: l4[0].id, at: b.l4First && b.l4First.id === l4[0].id ? b.l4First.at : nowLocal(now) };
        try { const bt = D.batch || mod('orch-batch'); if (bt && bt.l4First) bt.l4First(l4[0].id, imp4); } catch (e) { errlog.note('orch-ladder', 'l4First', e); } continue; } }
    delete b.l4First;
    const last = (b.runs || []).slice(-1)[0];
    //   개선안 20261209043907_SELF: 묶음 종류와 상관없이 앞 진단(runs 마지막 줄) 개선안 중 반영 전 안이 있으면 대기. 앞 진단 뒤 새 근거가 그 종류 기준 수 이상이면 종전대로 진행
    //   개선안 20261205140427_SELF: 사용자 지적 재발 묶음(usercheck)은 앞 진단 안 중 반영 전 안(apply-failed 제외)이 있으면 새 근거 수와 상관없이 대기(항목 시각이 점검 시각으로 채워져 늘 새 근거로 셈).
    //   반영 완료 안이 효력 전이면 '구조 개선안 효력 전'(rediagBaseOf, 반복 수정 묶음과 같은 판정)
    if (last && last.ms && cd.level === 'L3' && cd.kind === 'usercheck') { const imp0 = D.improve || mod('orch-improve');
      const pendU = pendingRunIdsOf(last, imp0).filter(id => { const p = imp0 && imp0.get ? imp0.get(id) : null; return !(p && p.status === 'apply-failed'); });
      if (pendU.length) { b.status = 'wait'; b.statusLabel = `구조 개선안 반영 대기(${pendU.join(', ')})`; b.waitAt = nowLocal(now); continue; }
      if (!acts) acts = readActs(); if (imp0 && rediagBaseOf(last, imp0, acts).pending) { b.status = 'wait'; b.statusLabel = '구조 개선안 효력 전'; b.waitAt = nowLocal(now); continue; } }
    if (last && last.ms && (cd.level === 'L3' || cd.level === 'L4')) { const pend = pendingRunIdsOf(last, D.improve || mod('orch-improve'));
      if (pend.length) { const min = minOfKind(c, cd.kind); let n;
        if (cd.kind === 'edits') { if (!bf) bf = byFileOf(); const v = bf[cd.file || String(cd.key).split('|')[2]]; n = v && v.days ? editsAfterOf(v, Number(last.ms)) : (cd.evidence || []).filter(e => Number(e.ms) > Number(last.ms)).length; }
        else n = (cd.evidence || []).filter(e => Number(e.ms) > Number(last.ms)).length;
        if (n < min) { b.status = 'wait'; b.statusLabel = `구조 개선안 반영 대기(${pend.join(', ')})`; b.waitAt = nowLocal(now); continue; } } }
    // 개선안 20261130090553_SELF: L3 반복 수정 묶음은 앞선 진단 일자 다음 날부터의 결함 절이 l3FileEditsMin 이상일 때만 다시 진단. 미만 = 대기 표시. 파일의 결함 절 일자 집계(kindDays.defect)가 없으면 종전대로 진단
    if (last && last.ms && cd.level === 'L3' && cd.kind === 'edits') { if (!bf) bf = byFileOf(); const v = bf[cd.file || String(cd.key).split('|')[2]];
      //   개선안 20261202065758_SELF: 기준 시각 = 진단 시각과 진단 개선안 중 반영 완료 안의 효력 시각 중 늦은 쪽(rediagBaseOf). 반영 완료 안이 효력 전 = 대기
      if (v && v.days && v.kindDays && v.kindDays.defect) { if (!acts) acts = readActs(); const base = rediagBaseOf(last, D.improve || mod('orch-improve'), acts);
        if (base.pending) { b.status = 'wait'; b.statusLabel = '구조 개선안 효력 전'; b.waitAt = nowLocal(now); continue; }
        const n = editsAfterOf(v, base.ms); if (n < c.l3FileEditsMin) { b.status = 'wait'; b.statusLabel = `새 결함 ${n}건(기준 ${c.l3FileEditsMin})`; b.waitAt = nowLocal(now); continue; } } }
    //   개선안 20261205140907_SELF: L3 반영 실패 묶음은 앞선 진단(runs 마지막 ms) 뒤에 생긴 실패가 l3ApplyFailMin 이상일 때만 다시 진단. 미만 = 대기(반복 수정 묶음과 같은 방식)
    //   개선안 20261209043907_SELF: 앞 진단 안이 모두 반려 또는 반영 안 된 대체면 이 대기를 쓰지 않음(앞 진단 결과를 버림 = 다시 진단)
    if (last && last.ms && cd.level === 'L3' && cd.kind === 'applyfail' && !runDroppedOf(last, D.improve || mod('orch-improve'))) { const n = (cd.evidence || []).filter(e => Number(e.ms) > Number(last.ms)).length;
      if (n < c.l3ApplyFailMin) { b.status = 'wait'; b.statusLabel = `앞 진단 뒤 새 실패 ${n}건(기준 ${c.l3ApplyFailMin})`; b.waitAt = nowLocal(now); continue; } }
    if (!last || now - (last.ms || 0) >= c.ladderDayGapHours * 3600000) fresh.push(b);
  }
  //   개선안 20261123112024_SELF: 사라진 묶음의 S13 근거 파일(.vibe/jobs/<job>/<화면>.log)이 없으면 resolved 대신 '근거 삭제'(status gone)
  const ucm = mod('orch-usercheck'); const vd = P().vibeDir;
  const goneOf = b => { if (!ucm || typeof ucm.evidenceGone !== 'function') return []; return (b.evidence || []).filter(e => e && e.src === 'S13' && e.key && ucm.evidenceGone(e.key, vd)).map(e => path.relative(P().root, ucm.evidenceFile(e.key, vd)).replace(/\\/g, '/')); };
  for (const b of Object.values(lad.bundles)) if ((b.status === 'open' || b.status === 'wait') && !keys.has(b.key)) { const g = goneOf(b); if (g.length) { b.status = 'gone'; b.statusLabel = '근거 삭제'; b.goneAt = nowLocal(now); b.goneFiles = g.slice(0, 5); } else { b.status = 'resolved'; b.resolvedAt = nowLocal(now); } }
  writeJson(ledgerFile(), lad); return { ladder: lad, fresh };
}

// 개선안 20261217121958_SELF: orch-agent.js DONE_PROBE_NOTE 와 같은 문구. 자가진단, 사다리, 큰 그림 점검, 컨설팅 지시문이 이 상수를 같이 씀
const DONE_PROBE_NOTE = '[반영 확인 줄] proposal, followups 에 doneProbe [{ "file": "저장소 기준 경로", "has": "반영 뒤 그 파일에 있어야 할 줄 글(한 줄, 고친 코드 원문)" }] 를 적는다. 바꾸는 파일마다 1개 이상. 줄 글은 반영 전 소스에 없는 글로 고른다.';
const OUT_FMT = '{ "summary": "3문장 이내", "causes": [ { "cause": "", "evidence": "파일:줄, 사건, 장부 줄", "refuted": "반증 시도와 결과" } ], "proposals": [ { "title": "", "impact": "core|fix", "level": "L3|L4", "levelWhy": "", "evidence": "", "targets": [""], "newFiles": [], "deletes": [], "before_after": "", "verify": "", "rollback": "", "sig": "", "recurSig": { "rules": ["R14"], "funcs": ["workbench.js:endRun"], "events": [{ "type": "selfcheck", "where": { "stale": true, "restaleNo": 2 } }] }, "doneProbe": [{ "file": "", "has": "" }], "plain": { "what": "", "risk": "", "undo": "" }, "dupOf": "" } ] }';
// 개선안 20261210130032_SELF: 진단 입력에 넣는 끝나지 않은 같은 대상 안. 같은 원인이 문구만 달라 다시 등록되던 것(20261205141154_SELF, 20261205141707_SELF, 20261210002410_SELF)을 dupOf 로 잇게 함
const OPEN_ST = /^(pending|approved|applying|planned|apply-failed)$/;
const SAME_MAX = 30;
const isTestT = t => /(^|\/)test\//i.test(String(t || '').replace(/\\/g, '/'));
const funcsOf = p => ((p && p.recurSig && p.recurSig.funcs) || []).map(f => (f && typeof f === 'object' ? `${f.file}:${f.fn}` : String(f || ''))).filter(Boolean);
/** 묶음의 파일(묶음 key, 근거와 앞 진단에 적힌 안의 시험 밖 대상) 또는 함수(그 안의 recurSig.funcs)를 고치는 끝나지 않은 안. 함수 겹침 → 묶음 key 파일 겹침 → 그 밖 순서. 반환 { n, rows(최대 30건) } */
function sameOpen(b) {
  const imp = D.improve || mod('orch-improve'); if (!imp || typeof imp.list !== 'function') return { n: 0, rows: [] };
  const all = imp.list() || []; const ids = new Set();
  for (const e of (b.evidence || [])) { if (e && e.proposal) ids.add(String(e.proposal)); for (const m of String((e && e.what) || '').match(/\d{14}_[A-Z]+(?:_\d+)?/g) || []) ids.add(m); }
  for (const r of (b.runs || [])) for (const id of [r.proposal, ...(r.proposals || [])]) if (id) ids.add(String(id));
  const keyF = [b.file, ...String(b.key || '').split('|')].map(fileOf).filter(x => /\.\w+$/.test(x)); const files = new Set(keyF); const funcs = new Set();
  for (const p of all) if (p && ids.has(p.id)) { for (const t of p.targets || []) if (!isTestT(t)) files.add(fileOf(t)); for (const f of funcsOf(p)) funcs.add(f); }
  const rows = [];
  for (const p of all) { if (!p || !OPEN_ST.test(String(p.status || ''))) continue; const t = (p.targets || []).map(String).filter(x => !isTestT(x)); const fn = funcsOf(p);
    const rk = fn.some(x => funcs.has(x)) ? 0 : t.some(x => keyF.includes(fileOf(x))) ? 1 : t.some(x => files.has(fileOf(x))) ? 2 : 9;
    if (rk < 9) rows.push({ rk, id: p.id, title: String(p.title || '').replace(/\s+/g, ' ').slice(0, 200), sig: String(p.sig || ''), funcs: fn, targets: t }); }
  rows.sort((x, y) => x.rk - y.rk); return { n: rows.length, rows: rows.slice(0, SAME_MAX) };
}
function sameOpenLines(b) {
  let s = { n: 0, rows: [] }; try { s = sameOpen(b); } catch (e) { errlog.note('orch-ladder', 'sameOpen', e); } if (!s.n) return [];
  return ['', `[같은 함수 또는 같은 대상을 고치는 끝나지 않은 안 ${s.n}건${s.n > s.rows.length ? `, 앞 ${s.rows.length}건만 적음` : ''}]`, ...s.rows.map(r => `- ${r.id} | ${r.title} | sig: ${r.sig} | funcs: ${r.funcs.join(', ') || '없음'} | 대상: ${r.targets.join(', ')}`)];
}
function structPrompt(b) {
  return ['.claude/agents/vm-orchestra.md 의 지킬 것과 "진단 사다리" 절을 따른다. 이번 일은 L3 구조 진단이다. 파일을 고치지 않는다(읽기만).',
    'Skill 도구로 vmo-diagnosis-ladder 를 불러 L3 구조 진단 방법을 따른다. 원인 찾기는 systematic-debugging 을 불러 근본 원인 단계를 따른다.',
    '아래 묶음은 같은 종류 결함이 되풀이된 것이다. 사례들이 공유하는 공통 원인(설계)을 찾아 없애는 구조 개선안을 1~2건 낸다. 사례 하나만 막는 안은 내지 않는다. 공통 원인 후보마다 반증 시도를 적는다.',
    '개선안마다 recurSig(재발 서명)를 적는다. rules = 이 원인이 다시 나면 올라올 사건 규칙, funcs = 고치는 함수 "파일:함수", events = 다시 나면 남을 이벤트 조건. 효력 뒤 재발은 이 서명으로만 센다. rules 또는 events 를 1개 이상 적는다(funcs 만 있으면 재발 미측정). S 점검 결함이면 rules 에 "R12|<점검 항목 키 앞부분>"(예 R12|S1|undef)을 쓸 수 있다. R12 는 사건 sig 앞부분(예 R12|S13|U3|stuckProp)까지 적는다. "R12" 만 적으면 효력 뒤 R12 사건 전부를 재발로 센다. 적을 수 없으면 recurSig.note 에 이유를 적는다.',
    require('./orch-recursig').EVENT_NOTE, // 개선안 20261212181926_INC: 이벤트 조건의 칸=값 형식
    '근거는 소스 파일:줄, .vibe/orch/events.jsonl, .vibe/orch/incidents, .vibe/orch/interventions.jsonl, tools/VibeManager/CHANGELOG.md 에서 이번에 읽은 것만 쓴다. 못 확인했으면 미확인.',
    require('./orch-improve').IMPACT_RULE, require('./orch-improve').VERIFY_RULE, require('./orch-proptarget').FIELDS_RULE, DONE_PROBE_NOTE,
    '아래 끝나지 않은 안 목록에 원인과 대상이 같은 안이 있으면 새 안 대신 그 항목의 "dupOf" 에 그 id 를 적는다(title, evidence, targets 는 그대로 채움). 일부만 같으면 dupOf 를 쓰지 않는다.',
    '마지막 출력은 JSON 코드 블록 1개다.', '```json', OUT_FMT, '```', '', '[묶음]', JSON.stringify(b, null, 1), ...sameOpenLines(b)].join('\n');
}
function conceptPrompt(b) {
  const docs = (() => { try { const v = mod('orch-vision'); return v && v.purposeDocs ? v.purposeDocs().map(d => `--- ${d.src}\n${String(d.text).slice(0, 12000)}`).join('\n') : ''; } catch { return ''; } })();
  return ['.claude/agents/vm-orchestra.md 의 지킬 것과 "진단 사다리" 절을 따른다. 이번 일은 L4 개념 재정립이다. 파일을 고치지 않는다(읽기만).',
    'Skill 도구로 vmo-concept-review 를 불러 그 순서(목적 다시 읽기 → 지금 개념 → 어긋난 근거 → 대안 개념 2개 이상 → 권장안 → 전환 → 반증)를 따른다. 단계 판정 근거는 vmo-diagnosis-ladder 를 따른다.',
    '결과는 두 가지다. ① 개념 재정립 문서(마크다운, vmo-concept-review 의 결과 문서 형식)를 JSON 의 "doc" 에 문자열로. ② 개선안 1건(impact core, level L4, 제목 "개념 재정립: …").',
    "문서 전환 절의 단계는 한 줄에 한 단계씩 '- 단계 N: 내용. 확인 = 확인 방법' 형식으로 적는다(VMO 원장이 이 줄을 읽어 단계마다 하위 안을 만든다). 관찰 단계는 '- 단계 N(관찰): …' 로 적는다.",
    require('./orch-proptarget').FIELDS_RULE, DONE_PROBE_NOTE, '마지막 출력은 JSON 코드 블록 1개다.', '```json', '{ "summary": "3문장 이내", "doc": "# 개념 재정립: …", "proposal": ' + OUT_FMT.replace(', "dupOf": ""', '').replace(/^.*"proposals": \[ /, '').replace(/ \] \}$/, '') + ' }', '```', '', '[묶음]', JSON.stringify(b, null, 1), '', '[목적 문서]', docs].join('\n');
}

/** 묶음 1건 진단(AI 1회 · 읽기 전용). 반환 { ok, proposals:[id], doc } */
async function diagnose(b) {
  const agent = D.agent || mod('orch-agent'); const imp = D.improve || mod('orch-improve'); if (!agent || !imp) return { ok: false, why: '모듈 없음' };
  const l4 = b.level === 'L4'; const prompt = l4 ? conceptPrompt(b) : structPrompt(b);
  const r = await agent.withLock(`ladder_${b.key}`, async () => { agent.say('start', { id: 'ladder', text: `진단 사다리 ${b.level}: ${b.title}` }); return agent.runClaude(prompt, { label: `진단 사다리 ${b.level} ${b.title}`.slice(0, 120), permissionMode: 'default', allowedTools: READ_TOOLS }); });
  if (r && r.busy) return { ok: false, busy: true };
  const out = agent.lastJsonBlock(r.text); const ids = []; const dups = []; let docRel = '';
  if (!r.ok || !out) { agent.say('end', { id: 'ladder', ok: false, text: `진단 사다리 ${b.level} 실패: ${!r.ok ? `exit ${r.code}` : '결과 JSON 없음'}` }); return { ok: false, why: !r.ok ? `exit ${r.code}` : '결과 JSON 없음', log: r.log }; }
  if (l4 && out.doc) { const d = new Date(); const t = x => String(x).padStart(2, '0'); const f = path.join(orchDir(), 'vision', `concept_${d.getFullYear()}${t(d.getMonth() + 1)}${t(d.getDate())}_${b.key.replace(/[^\w.-]+/g, '_').slice(0, 60)}.md`); try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, String(out.doc), 'utf8'); docRel = path.relative(P().root, f).replace(/\\/g, '/'); } catch (e) { errlog.note('orch-ladder', 'doc', e); } }
  const list = l4 ? (out.proposal ? [out.proposal] : []) : (Array.isArray(out.proposals) ? out.proposals.slice(0, 2) : []);
  for (const o of list) {
    if (!o || !o.title) continue; const o2 = Object.assign({}, o, { level: l4 ? 'L4' : 'L3', levelWhy: o.levelWhy || b.why, evidence: `${o.evidence || ''} · 진단 사다리 묶음 ${b.key}${docRel ? ` · 문서 ${docRel}` : ''}`.slice(0, 2000) });
    if (l4) o2.impact = 'core'; // 개념 재정립 = 항상 사용자 승인
    else if (b.kind === 'usercheck') { const e13 = (b.evidence || []).find(e => e && e.src === 'S13' && e.key); if (e13) { o2.selfKey = e13.key; o2.check = 'S13'; } } // 개선안 20261213043228_SELF: 걸린 점검 항목과 이음
    // 개선안 20261210130032_SELF: L3 결과의 dupOf 가 끝나지 않은 안이고 시험 밖 대상이 겹치면(orch-batch.js dupTarget) 새로 등록하지 않고 그 안 history 에 근거만 더함
    if (!l4 && o.dupOf) { let dp = null; try { dp = require('./orch-batch').dupTarget(o, imp); } catch (e) { errlog.note('orch-ladder', 'dupTarget', e); }
      if (dp) { (dp.history = dp.history || []).push({ at: nowLocal(), by: 'VMO', what: `진단 사다리 묶음 ${b.key} 같은 원인: ${String(o.title).replace(/\s+/g, ' ').slice(0, 200)}`, evidence: String(o.evidence || '').slice(0, 2000) }); imp.save(dp); if (!ids.includes(dp.id)) ids.push(dp.id); if (!dups.includes(dp.id)) dups.push(dp.id); continue; } }
    const a = imp.add(o2, l4 ? 'vision' : 'self'); if (a && a.id) ids.push(a.id);
    // 개선안 20261124000718_VISION: 같은 축(대상 파일 겹침) 원장이 열려 있으면 새 L4 안은 원장 단계로 흡수
    if (l4 && a && a.id && planOn()) { try { const all = readPlans(); const pl = openPlanFor({ key: b.key, proposals: [a.id], targets: o2.targets }, all); if (pl && absorbInto(pl, imp.get(a.id), imp)) writeJson(plansFile(), all); } catch (e) { errlog.note('orch-ladder', 'planAbsorb', e); } }
  }
  const lad = readLadder(); const bb = lad.bundles[b.key]; if (bb) { (bb.runs || (bb.runs = [])).push(Object.assign({ at: nowLocal(), ms: Date.now(), level: b.level, proposal: ids[0] || '', proposals: ids, doc: docRel, summary: String(out.summary || '').slice(0, 400), log: r.log }, dups.length ? { dupOf: dups } : {})); writeJson(ledgerFile(), lad); }
  if (orchEv) { try { orchEv.emit('ladder.diag', { key: b.key, level: b.level, proposals: ids, doc: docRel }); } catch { /* 기록만 */ } }
  agent.say('end', { id: 'ladder', ok: true, text: `진단 사다리 ${b.level}: ${b.title} · 개선안 ${ids.length}건${dups.length ? `(기존 안에 근거를 더함 ${dups.length}건)` : ''}${docRel ? ` · 문서 ${docRel}` : ''}` });
  return { ok: true, proposals: ids, doc: docRel };
}

// 개선안 20261123000946_VISION: 판정 코드(올림 조건과 재발 판정)가 설치본보다 오래됐으면(창 다시 로드 전) L3·L4 AI 진단을 보류한다.
//   staleFiles = orch-improve.js codeInfo(설치본 수정 시각 > 이 VM 의 창 로드 시각). 창 로드 없이 다시 읽은 모듈(orch-selfcheck hotLoaded 시각 ≥ 수정 시각)은 뺀다
const JUDGE_FILES = ['orch-ladder.js', 'orch-selfcheck.js'];
function judgeStale() {
  const imp = D.improve || mod('orch-improve'); if (!imp || typeof imp.codeInfo !== 'function') return [];
  let ci = null; try { ci = imp.codeInfo(); } catch (e) { errlog.note('orch-ladder', 'codeInfo', e); return []; }
  let hot = {}; try { const sc = D.selfcheck || mod('orch-selfcheck'); hot = (sc && sc.hotLoaded && sc.hotLoaded()) || {}; } catch { hot = {}; }
  return ((ci && ci.staleFiles) || []).filter(x => x && JUDGE_FILES.includes(x.file) && !(Number(x.mtimeMs) > 0 && Number(hot[x.file]) >= Number(x.mtimeMs))).map(x => x.file);
}
/** 자가진단 tick 에서 부름: 후보 → 원장 → 진단(하루 상한 안에서 L4 먼저). 반환 { cands, ran: [...], skipped, held } */
async function tick(opts) {
  const res = { cands: 0, ran: [], skipped: 0, held: 0 };
  try {
    if (!ready()) return res; const c = cfg(); if (c.ladderEnabled === false || c.enabled === false) return res;
    { const imp = D.improve || mod('orch-improve'); try { if (imp && typeof imp.markEffective === 'function') imp.markEffective(); } catch (e) { errlog.note('orch-ladder', 'markEffective', e); } } // 효력 시작 기록(effectiveMs)
    // 개선안 20261126190700_SELF: status planned 인데 plans.json 에 원장이 없는 안 = 원장을 다시 만듦(상태는 그대로)
    { const imp = D.improve || mod('orch-improve'); try { if (imp) { const pls = readPlans().plans || {}; const known = new Set(Object.values(pls).flatMap(x => [x.proposal, ...(x.absorbed || [])])); for (const p of imp.list()) if (p && p.status === 'planned' && !known.has(p.id) && !pls[p.plan || '']) { const r = planFromProposal(p.id, { keepStatus: true, by: 'VMO' }); res.replanned = (res.replanned || []).concat(r && !r.writeFailed ? [p.id] : []); } } } catch (e) { errlog.note('orch-ladder', 'replan', e); } }
    const cands = scan(); res.cands = cands.length; const { ladder, fresh } = update(cands);
    const today = nowLocal().slice(0, 10); if (ladder.day !== today) { ladder.day = today; ladder.dayRuns = 0; }
    const stale = judgeStale(); { const l0 = readLadder(); if (stale.length) l0.hold = { at: nowLocal(), files: stale }; else delete l0.hold; writeJson(ledgerFile(), l0); }
    if (stale.length) res.holdWhy = `판정 코드 창 로드 대기(${stale.join(', ')}). L3·L4 AI 진단 보류`;
    // 개선안 20261124000718_VISION: L4 단계 원장 진행 → 남은 단계 열린 일(시한 넘김 = 다음 행동 1회) → 같은 축 원장이 열린 L4 묶음은 진단 대신 진행만 기록
    let plans = null; res.planned = [];
    if (planOn()) {
      try { res.plan = planProgress(); } catch (e) { errlog.note('orch-ladder', 'planProgress', e); }
      try { const wl = D.worklist || mod('orch-worklist'); if (wl && typeof wl.planTick === 'function') { if (!wl.ready()) wl.init({ paths: getPaths }); res.planDue = wl.planTick({ ladder: module.exports }); } } catch (e) { errlog.note('orch-ladder', 'planTick', e); }
      plans = readPlans();
    }
    const order = fresh.sort((a, b) => rank(a) - rank(b));
    for (const b of order) {
      if (b.status === 'wait') continue; // 개선안 20261124000457_VISION: 실측 대기·효력 대기 묶음은 진단 안 함
      if (b.level === 'L2') continue; // 개선안 20261121000456_SELF_2: L2(nodata) 는 원장에만 기록, 구조 진단은 L3 로 올라간 뒤
      if (b.level === 'L4' && plans) { const pl = openPlanFor({ key: b.key, proposals: (b.runs || []).map(r => r.proposal).filter(Boolean) }, plans);
        if (pl) { res.planned.push({ key: b.key, plan: pl.id }); try { const l3 = readLadder(); const bb = l3.bundles[b.key]; if (bb) { bb.plan = pl.id; bb.planAt = nowLocal(); bb.statusLabel = `L4 원장 ${pl.id} 진행 중(진단 안 함)`; writeJson(ledgerFile(), l3); } const ap = readPlans(); const pp = ap.plans[pl.id]; if (pp) { if (!(pp.keys || []).includes(b.key)) (pp.keys || (pp.keys = [])).push(b.key); pp.lastSeenAt = nowLocal(); writeJson(plansFile(), ap); } } catch (e) { errlog.note('orch-ladder', 'planNote', e); } continue; } }
      if (stale.length) { res.held++; continue; } // 판정 코드 로드 대기: AI 호출 없음, 하루 진단 수(dayRuns) 그대로
      if (!(opts && opts.manual) && c.ladderMaxPerDay > 0 && ladder.dayRuns >= c.ladderMaxPerDay) { res.skipped++; continue; }
      if (opts && opts.noRun) { res.skipped++; continue; }
      const r = await diagnose(b); if (r.busy) { res.skipped++; continue; }
      ladder.dayRuns++; const l2 = readLadder(); l2.day = ladder.day; l2.dayRuns = ladder.dayRuns; writeJson(ledgerFile(), l2); res.ran.push({ key: b.key, level: b.level, ok: r.ok, proposals: r.proposals || [] });
    }
  } catch (e) { errlog.note('orch-ladder', 'tick', e); }
  return res;
}
/** 화면용 요약 */
function summary() { if (!ready()) return { open: {}, bundles: [] }; const lad = readLadder(); const open = { L3: 0, L4: 0 }; const list = Object.values(lad.bundles).sort((a, b) => (b.lastSeenMs || 0) - (a.lastSeenMs || 0)); for (const b of list) if (b.status === 'open') open[b.level] = (open[b.level] || 0) + 1;
  // 개선안 20261123000946_VISION: 화면에 창 로드 대기(효력 전 반영 완료) 건수와 가장 오래된 반영 시각, 판정 코드 로드 대기 보류 표시
  let reload = null; try { const imp = D.improve || mod('orch-improve'); if (imp && typeof imp.reloadWait === 'function') { const w = imp.reloadWait(); reload = { n: w.n, oldestAt: w.oldestAt }; } } catch (e) { errlog.note('orch-ladder', 'reloadWait', e); }
  let plans = []; try { plans = planSummary(); } catch (e) { errlog.note('orch-ladder', 'planSummary', e); } // 개선안 20261124000718_VISION: L4 단계 원장 표시
  return { open, day: lad.day, dayRuns: lad.dayRuns || 0, reload, hold: lad.hold || null, plans, bundles: list.slice(0, 30).map(b => ({ key: b.key, level: b.level, title: b.title, why: b.why, status: b.status, statusLabel: b.statusLabel || '', lastSeenAt: b.lastSeenAt, runs: (b.runs || []).length, lastRun: (b.runs || []).slice(-1)[0] || null })) }; }

// ── L4 단계 원장(개선안 20261124000718_VISION · 문서 .vibe/orch/vision/concept_20261124_L4_useraxis_vmoCadence.md) ──
//   종전: 승인된 L4 안은 개선안 1건으로 한 번에 반영했다. 실패해 범위를 줄이면 나머지는 담당 없이 남았고(20261123121302_SELF '다음 조각으로 미룸'),
//         진단 사다리는 같은 축을 하루 1번 다시 진단했다(L4|useraxis|vmoCadence runs 3건, 같은 축 20261124000237_VISION 이 묶음 key 만 달리해 올라옴).
//   지금: 승인된 L4 안 = 원장 1건(.vibe/orch/vision/plans.json). 단계 = 개념 문서 전환 절의 '- 단계 N:' 줄. 단계마다 하위 안 1건(fix, 자동 반영 대상)을 만들고,
//         '관찰' 단계는 앞 단계 효력 뒤 observeHours 시간 관찰 열린 일로 둔다. 남은 단계는 orch-worklist 열린 일(담당 VMO, 시한 worklistDueMin)이다.
//         같은 축(묶음 key, 연결 개선안, 대상 파일 겹침)의 원장이 열려 있으면 tick 은 새 L4 진단 대신 원장 진행만 갱신한다. 같은 축 L4 안이 승인 대기면 원장 단계로 흡수한다.
//   끄기: harness.json orch.l4PlanEnabled false = 종전 방식(L4 안 1건 한 번 반영)
const PLAN_DEF = { l4PlanEnabled: true, observeHours: 24, worklistDueMin: 60 };
// ── 목적 원장(개선안 20261126165130_SELF, L4 단계 원장 20261126001222_VISION 단계 1, 문서 .vibe/orch/vision/concept_20261126_L4_useraxis_checklistTime.md) ──
//   목적 키마다 지금 유효한 개념 1건(.vibe/orch/purpose_ledger.json). 개념 변경 출처가 VMO 개선안이 아니어도(사용자 승인 플랜, CHANGELOG 절) 효력 시계를 정한다.
//   효력 시각 = sources 각 시각 중 가장 늦은 것. reload true 인 출처는 그 시각 뒤 첫 창 로드(activations.jsonl), 창 로드가 없으면 효력 전(effMs null).
//   남은 구현 항목 = items 의 status open + tools/Harness/plan_state.json 에서 purpose 가 같은 남은 항목(todo).
//   이번 단계는 읽기만. L4-1, L4-2 판정 연결은 단계 2·4. 끄기 = harness.json orch.purposeLedger false(빈 원장)
const purposeFile = () => path.join(orchDir(), 'purpose_ledger.json');
/** 반환 { <목적 키>: { title, concept, effMs, effAt, remaining: [항목 id], remainingN, sources: [{ kind, ref, at, ms, effMs }] } } */
function purposeLedger(o) {
  if (!ready() || cfg().purposeLedger === false) return {};
  const raw = readJson((o && o.file) || purposeFile(), null); if (!raw || !raw.purposes) return {};
  const acts = readActs(); // 개선안 20261213140145_SELF: 날짜 파일까지 읽음
  const ps = readJson((o && o.planFile) || path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'plan_state.json'), {});
  const out = {};
  for (const [key, v] of Object.entries(raw.purposes)) {
    const srcs = (v.sources || []).map(s => { const ms = Date.parse(String(s.at || '')); const eff = !Number.isFinite(ms) ? null : s.reload ? (acts.find(m => m > ms) || null) : ms; return { kind: s.kind || '', ref: s.ref || '', at: s.at || '', ms: Number.isFinite(ms) ? ms : null, effMs: eff }; });
    const known = srcs.filter(s => s.ms != null); const effMs = !known.length || known.some(s => s.effMs == null) ? null : Math.max(...known.map(s => s.effMs));
    const rem = (v.items || []).filter(i => String(i.status || 'open') === 'open').map(i => String(i.id || i.text || ''));
    if (ps && ps.purpose === key) for (const i of ps.items || []) if (!/^(done|dropped)$/.test(i.status || '')) rem.push(`plan_state:${i.name}`);
    out[key] = { title: v.title || '', concept: v.concept || '', aliases: Array.isArray(v.aliases) ? v.aliases.map(String) : [], effMs, effAt: effMs ? nowLocal(effMs) : '', remaining: rem, remainingN: rem.length, sources: srcs };
  }
  return out;
}
const plansFile = () => path.join(orchDir(), 'vision', 'plans.json');
function readPlans() { const v = readJson(plansFile(), null); return v && v.plans ? v : { plans: {} }; }
const planOn = () => cfg().l4PlanEnabled !== false;
const pcfg = () => Object.assign({}, PLAN_DEF, cfg());
const normT = t => String(t || '').replace(/\\/g, '/').replace(/\s*\(신규\)\s*$/, '').trim().replace(/^\.\//, '');
/** 개선안 20261212072622_VISION: 목적 키 d 의 지적 항목이 1건 이상이고 전부 status active + 감지기 함수가 있으며, 감지기가 지금 모두 거짓(결과 0건)이면 true */
function axisDetQuiet(uc, d, now) {
  const items = (uc && uc.items || []).filter(u => purposeKey(u) === d); if (!items.length) return false;
  let DET = null; try { DET = require('./orch-usercheck').DETECTORS; } catch { return false; }
  for (const u of items) { const fn = u.detector && DET && DET[u.detector]; if (u.status !== 'active' || typeof fn !== 'function') return false;
    let r; try { r = fn.call(DET, Object.assign({}, u, { params: u.params || {} }), { now, state: {} }); } catch { return false; } if (!Array.isArray(r) || r.length) return false; }
  return true;
}
const axisOfKey = k => { const m = /^L4\|(?:useraxis|purpose)\|(.+)$/.exec(String(k || '')); return m ? m[1] : ''; };
const keyOfProposal = p => { const m = /진단 사다리 묶음 (\S+)/.exec(String((p && p.evidence) || '')); return m ? m[1] : ''; };
const docOfProposal = p => { const m = /문서 (\.vibe\/orch\/vision\/\S+?\.md)/.exec(String((p && p.evidence) || '')); return m ? m[1] : ''; };
/** 대상 파일 겹침: 여러 안이 함께 고치는 공용 파일(harness.json, orchestra.js, 시험, plans.json)을 빼고 공통 3개 이상이고 작은 쪽의 절반 이상 */
const COMMON_T = t => /plans\.json$|(^|\/)harness\.json$|(^|\/)orchestra\.js$|(^|\/)test\//.test(t);
function overlap(a, b) { const A = new Set((a || []).map(normT).filter(t => !COMMON_T(t))); const B = (b || []).map(normT).filter(t => !COMMON_T(t)); const n = B.filter(t => A.has(t)).length; return n >= 3 && n >= Math.ceil(Math.min(A.size, B.length) / 2); }
/** 개념 문서 전환 절의 '- 단계 N: 내용. 확인 = …' 줄 → [{ n, text, change, check, observe }]
 *  개선안 20261214220626_SELF: '- 단계: 1) … 2) …' 한 줄 형식도 읽음(12-10, 12-11 U3 문서). 이 형식의 확인은 같은 절 '- 확인: …' 줄 전체를 단계마다 붙임 */
function parseSteps(text) {
  const out = []; const lines = String(text || '').split(/\r?\n/);
  for (const ln of lines) { const m = /^\s*[-*]\s*단계\s*(\d+)\s*(?:\(([^)]*)\))?\s*[:：]\s*(.+)$/.exec(ln); if (!m) continue; const body = m[3].trim(); const i = body.search(/확인\s*=/);
    out.push({ n: Number(m[1]), text: body.slice(0, 1200), change: (i >= 0 ? body.slice(0, i) : body).replace(/[.\s]+$/, '').slice(0, 800), check: i >= 0 ? body.slice(i).replace(/^확인\s*=\s*/, '').slice(0, 800) : '', observe: /^관찰/.test(body) || /관찰/.test(m[2] || '') }); }
  if (!out.length) {
    const one = lines.find(ln => /^\s*[-*]\s*단계\s*[:：]\s*\S/.test(ln)); const chkLn = lines.find(ln => /^\s*[-*]\s*확인\s*[:：=]\s*\S/.test(ln));
    const shared = chkLn ? chkLn.replace(/^\s*[-*]\s*확인\s*[:：=]\s*/, '').trim().slice(0, 800) : '';
    if (one) { const body = one.replace(/^\s*[-*]\s*단계\s*[:：]\s*/, ''); const parts = body.split(/(?:^|\s)(\d+)\)\s*/);
      for (let k = 1; k + 1 < parts.length; k += 2) { const t = parts[k + 1].trim(); if (!t) continue; const i = t.search(/확인\s*=/);
        out.push({ n: Number(parts[k]), text: t.slice(0, 1200), change: (i >= 0 ? t.slice(0, i) : t).replace(/[.\s]+$/, '').slice(0, 800), check: i >= 0 ? t.slice(i).replace(/^확인\s*=\s*/, '').slice(0, 800) : shared, observe: /^관찰/.test(t) }); } }
  }
  return out.sort((a, b) => a.n - b.n);
}
const lastOfP = (imp, p) => propState.lastOf(p, id => imp.get(id), true);
function planLog(pl, what, n) { (pl.history || (pl.history = [])).push({ at: nowLocal(), what: String(what).slice(0, 400), step: n || undefined }); if (pl.history.length > 80) pl.history = pl.history.slice(-80); }
/** 같은 축 열린 원장. b = { key, proposals?, targets? } */
function openPlanFor(b, plans) {
  const ps = Object.values((plans || readPlans()).plans).filter(p => p.status === 'open' && !(p.steps || []).some(s => s.status === 'observe-fail'));
  const ax = axisOfKey(b.key);
  return ps.find(p => (b.key && (p.keys || []).includes(b.key)) || (ax && p.axis && ax === p.axis) || (b.proposals || []).some(id => id && (id === p.proposal || (p.absorbed || []).includes(id) || (p.related || []).includes(id))) || (b.targets && overlap(p.targets, b.targets))) || null;
}
/** 원장 단계로 흡수: 승인 대기 L4 안 → superseded(supersededBy = 원장 안) · 단계 글에 안 id 가 있으면 그 단계, 없으면 새 단계 */
function absorbInto(pl, p, imp) {
  if (!p || p.id === pl.proposal || (pl.absorbed || []).includes(p.id)) return false;
  const open = (pl.steps || []).filter(s => !/^(applied|done)$/.test(s.status || ''));
  let st = open.find(s => String(s.change || '').includes(p.id)) || open.find(s => s.text.includes(p.id)); // 변경 글에 안 id 가 있는 남은 단계 먼저(확인 글에만 id 가 나오는 단계 제외)
  if (!st) { const n = (pl.steps || []).reduce((m, s) => Math.max(m, s.n), 0) + 1; const obs = (pl.steps || []).filter(s => s.observe); st = { n, text: `${p.id} 내용: ${String(p.before_after || p.title).slice(0, 600)}`, change: String(p.before_after || p.title).slice(0, 800), check: String(p.verify || '').slice(0, 800), observe: false, status: 'todo' }; if (obs.length) { pl.steps.splice(pl.steps.indexOf(obs[0]), 0, st); } else pl.steps.push(st); }
  st.absorbed = p.id; if (!st.check && p.verify) st.check = String(p.verify).slice(0, 800);
  st.targets = Array.from(new Set((st.targets || []).concat((p.targets || []).map(normT))));
  (pl.absorbed || (pl.absorbed = [])).push(p.id); const k = keyOfProposal(p); if (k && !(pl.keys || []).includes(k)) (pl.keys || (pl.keys = [])).push(k);
  const cur = imp.get(p.id); if (cur && /^(pending|apply-failed|approved)$/.test(cur.status)) {
    try { require('./orch-batch').releaseHeld(cur, imp); } catch (e) { errlog.note('orch-ladder', 'releaseHeld', e); } // 개선안 20261203062703_SELF: 흡수되면 반영 성공, 실패 진단, 반려 경로를 타지 않으므로 보관한 추가 항목을 여기서 등록
    cur.status = 'superseded'; cur.supersededBy = pl.proposal; cur.absorbedInto = pl.id; delete cur.approvedWait; (cur.history = cur.history || []).push({ at: nowLocal(), by: 'VMO', what: `L4 단계 원장 ${pl.id} 단계 ${st.n} 으로 흡수(같은 축 원장 열림). 이 안은 따로 반영하지 않음` }); imp.save(cur); }
  planLog(pl, `${p.id} 흡수 → 단계 ${st.n}`, st.n); return true;
}
/** 승인된 L4 안 → 원장. 반환 plan | null(단계를 못 읽음 = 종전 방식). opt = { doneSteps:[n], keepStatus, by } */
function planFromProposal(id, opt) {
  const o = opt || {}; const imp = D.improve || mod('orch-improve'); if (!imp) return null; const pr = imp.get(id); if (!pr || pr.level !== 'L4') return null;
  const all = readPlans(); const had = Object.values(all.plans).find(p => p.proposal === id || (p.absorbed || []).includes(id)); if (had) return had;
  const key = keyOfProposal(pr); const same = openPlanFor({ key, proposals: [id], targets: pr.targets }, all);
  // 개선안 20261126190700_SELF: 원장 쓰기 실패면 개선안 상태를 바꾸지 않고 { writeFailed } 반환(종전 = 쓰기 결과를 보지 않고 planned 로 바꿔 원장 없는 진행 안이 남음. 실례 20261126001528_VISION 11-26 17:21:44, vm_errors.jsonl:128 plans.json UNKNOWN)
  if (same) { absorbInto(same, pr, imp); if (!writeJson(plansFile(), all)) return { writeFailed: true, id }; return same; }
  const doc = docOfProposal(pr); let steps = []; try { if (doc) steps = parseSteps(fs.readFileSync(path.join(P().root, doc), 'utf8')); } catch (e) { errlog.note('orch-ladder', 'planDoc', e); }
  if (!steps.length) { // 개선안 20261214220626_SELF: 단계를 못 읽은 L4 안은 이력에 남김(같은 글 1번만)
    const NOSTEP = '단계 줄 없음, 한 번에 반영'; const cur = imp.get(id); const h = cur && (cur.history || (cur.history = []));
    if (h && !h.some(x => x && x.what && String(x.what).startsWith(NOSTEP))) { h.push({ at: nowLocal(), by: o.by || 'VMO', what: `${NOSTEP}(개념 문서 ${doc || '없음'} 에서 '- 단계 N:' 줄을 읽지 못함)` }); imp.save(cur); }
    return null; }
  const now = Date.now(); const lad = readLadder(); const related = [];
  for (const b of Object.values(lad.bundles)) if (b.key === key) for (const r of b.runs || []) for (const x of (r.proposals && r.proposals.length ? r.proposals : [r.proposal])) if (x && x !== id && !related.includes(x)) related.push(x);
  const pl = { id, proposal: id, title: String(pr.title || '').slice(0, 200), axis: axisOfKey(key), keys: key ? [key] : [], doc, targets: (pr.targets || []).map(normT), rollback: pr.rollback || '', status: 'open', at: nowLocal(now), ms: now, by: o.by || '', related, absorbed: [], history: [],
    steps: steps.map(s => Object.assign(s, { status: (o.doneSteps || []).includes(s.n) ? 'applied' : 'todo', proposal: (o.doneSteps || []).includes(s.n) ? id : '' })) };
  planLog(pl, `원장 생성(단계 ${pl.steps.length}개${(o.doneSteps || []).length ? `, 단계 ${o.doneSteps.join(', ')} 은 ${id} 반영으로 끝` : ''})`);
  for (const p of imp.list()) { if (!p || p.id === id || p.level !== 'L4' || !/^(pending|apply-failed)$/.test(p.status || '')) continue; const k = keyOfProposal(p); if ((k && (k === key || (pl.axis && axisOfKey(k) === pl.axis))) || overlap(pl.targets, p.targets)) absorbInto(pl, p, imp); }
  all.plans[id] = pl; if (!writeJson(plansFile(), all)) { errlog.note('orch-ladder', 'planWrite', new Error(`plans.json 쓰기 실패: ${id}`)); return { writeFailed: true, id }; }
  if (!o.keepStatus) { const cur = imp.get(id); if (cur) { cur.status = 'planned'; cur.plan = id; delete cur.approvedWait; (cur.history = cur.history || []).push({ at: nowLocal(now), by: o.by || 'VMO', what: `L4 단계 원장으로 진행(단계 ${pl.steps.length}개, 단계마다 하위 안 반영). 원장 .vibe/orch/vision/plans.json` }); imp.save(cur); } }
  if (orchEv) { try { orchEv.emit('ladder.plan', { id, steps: pl.steps.length, absorbed: pl.absorbed }); } catch { /* 기록만 */ } }
  return pl;
}
/** 단계 대상 파일: 원장 대상 중 단계 글에 파일 이름(또는 orch- 뺀 이름)이 나오는 것 + 단계 글의 시험 파일 + 흡수한 안 대상. 없으면 원장 대상 전부 */
function stepTargets(pl, st) {
  const t = `${st.change} ${st.check}`; const out = new Set(st.targets || []);
  for (const x of pl.targets || []) { if (/plans\.json$/.test(x)) continue; const f = fileOf(x); const stem = f.replace(/^orch-/, '').replace(/\.(js|json|py|md)$/, ''); if (t.includes(f) || (stem.length >= 5 && t.includes(stem))) out.add(x); }
  for (const m of t.match(/t_[a-z0-9_]+\.js/gi) || []) out.add(`tools/VibeManager/test/${m}`);
  return out.size ? Array.from(out) : (pl.targets || []).filter(x => !/plans\.json$/.test(x));
}
const sigOf = (pl, n) => `l4plan ${String(pl.id).replace(/\d/g, d => 'abcdefghij'[d])} step ${'abcdefghijklmnopqrstuvwxyz'[n % 26]}`; // normSig 가 숫자를 n 으로 바꿔 단계끼리 겹치지 않게 글자로
/** 다음 행동 1회: 단계 하위 안 생성. 반환 { ok, id, why } */
function planAction(planId, n, by, mem) {
  const imp = D.improve || mod('orch-improve'); if (!imp) return { ok: false, why: '모듈 없음' };
  const all = mem || readPlans(); const pl = all.plans[planId]; const st = pl && (pl.steps || []).find(s => s.n === n); if (!st) return { ok: false, why: '단계 없음' };
  if (st.observe) return { ok: false, why: '관찰 단계는 하위 안 없음' };
  if (st.proposal) { const live = lastOfP(imp, imp.get(st.proposal)); if (live && !/^(rejected)$/.test(live.status)) return { ok: false, why: `하위 안 ${live.id} ${live.status}` }; }
  const abs = st.absorbed ? imp.get(st.absorbed) : null;
  const o = { title: `${String(pl.title).replace(/^개념 재정립:\s*/, '').slice(0, 90)} · 단계 ${n}`, impact: 'fix', level: 'L3', levelWhy: `L4 단계 원장 ${pl.id} 단계 ${n}`, check: 'L4plan', selfKey: `L4plan|${pl.id}|${n}`,
    evidence: `L4 단계 원장 ${pl.id} 단계 ${n}/${pl.steps.length} · 문서 ${pl.doc}${st.absorbed ? ` · 흡수한 안 ${st.absorbed}` : ''}`, targets: stepTargets(pl, st),
    before_after: `${st.change}${abs ? ` · 흡수한 안 ${abs.id} 변경: ${String(abs.before_after || '').slice(0, 900)}` : ''} · 상세 = ${pl.doc} 전환 절 단계 ${n}`.slice(0, 2000), verify: st.check, rollback: pl.rollback || `.bak 백업 태그로 단계 ${n} 대상 파일 복원`, sig: sigOf(pl, n) };
  // 2026-12-10 사용자 지시 '반영 전 확인이 새로 만들 파일을 없음으로 실패 처리': 부모 안, 흡수한 안의 새 파일 표시(newFiles)를 단계 하위 안에 넘김(단계 대상 중 아직 없는 파일만).
  //   실례 = 20261209221206_SELF(20261209043116_VISION 단계 1) 12-10 00:34:50 '대상 파일 없음: tools/VibeManager/cpu-sampler.js'. 부모 안 newFiles 에는 있었음
  { const nf = new Set([...(pl.newFiles || []), ...[pl.proposal, ...(pl.absorbed || []), st.absorbed].filter(Boolean).flatMap(i => { const q = imp.get(i); return q && Array.isArray(q.newFiles) ? q.newFiles : []; })].map(normT));
    const add = o.targets.map(normT).filter(t => nf.has(t) && !fs.existsSync(path.join(P().root, t))); if (add.length) o.newFiles = add; }
  const a = imp.add(o, 'self'); const id = a && (a.id || a.dup); if (!id) return { ok: false, why: '하위 안 등록 실패' };
  const cur = imp.get(id); if (a.dup && cur && cur.status === 'rejected') { st.proposal = id; st.status = 'blocked'; planLog(pl, `단계 ${n} 하위 안 ${id} 반려 상태. 사용자 판단`, n); if (!mem) writeJson(plansFile(), all); return { ok: false, why: `하위 안 ${id} 반려됨` }; }
  if (cur && !cur.plan) { cur.plan = pl.id; cur.planStep = n; imp.save(cur); }
  st.proposal = id; st.status = 'proposed'; st.proposedAt = nowLocal(); planLog(pl, `${by || 'VMO'}: 단계 ${n} 하위 안 ${id}${a.dup ? '(같은 안 있음)' : ''} 등록`, n); if (!mem) writeJson(plansFile(), all);
  return { ok: true, id };
}
/** 관찰 판정: 단계 글의 점검 key(예 S13|U3|idleInc)로 result.json fail 항목 중 관찰 시작 뒤 것을 센다 */
function observeCount(st) {
  const res = readJson(path.join(orchDir(), 'selfcheck', 'result.json'), { checks: {} }); const toks = `${st.text} ${st.check}`.match(/S\d+\|[A-Za-z0-9]+\|[A-Za-z0-9]+/g) || [];
  if (!toks.length) return null; let n = 0;
  for (const c of Object.values(res.checks || {})) for (const it of (c && c.items) || []) { const ms = Number(it.ms) || Number(c.ms) || Number(res.ms) || 0; if (it.level === 'fail' && toks.some(t => String(it.key || '').startsWith(t)) && ms >= (st.startMs || 0)) n++; }
  return n;
}
/** 원장 진행 갱신(tick 마다). 하위 안 상태 반영 → 준비된 단계 하위 안 생성 · 관찰 단계 시작과 판정 → 끝난 원장 닫음. 반환 { plans, created:[id], observed:[...] } */
function planProgress(now) {
  const out = { plans: 0, created: [], observed: [], done: [] }; if (!planOn()) return out;
  const imp = D.improve || mod('orch-improve'); if (!imp) return out; const c = pcfg(); now = now || Date.now();
  const all = readPlans(); let dirty = false;
  for (const pl of Object.values(all.plans)) {
    if (pl.status !== 'open') continue; out.plans++;
    for (const st of pl.steps || []) {
      if (st.observe || !st.proposal || st.proposal === pl.proposal) continue; const p = lastOfP(imp, imp.get(st.proposal)); if (!p) continue;
      const nx = p.status === 'applied' ? 'applied' : p.status === 'rejected' ? 'blocked' : p.status === 'apply-failed' ? 'failing' : 'proposed';
      if (nx === 'applied' && !st.effMs) { const e = typeof imp.effectiveMsOf === 'function' ? imp.effectiveMsOf(p) : Number(p.appliedMs) || null; if (e) st.effMs = e; }
      if (st.status !== nx) { st.status = nx; planLog(pl, `단계 ${st.n} ${nx}(${p.id} ${p.status})`, st.n); dirty = true; }
    }
    // 준비된 단계: 앞 단계가 모두 applied|done 인 첫 todo
    const idx = (pl.steps || []).findIndex(s => !/^(applied|done)$/.test(s.status));
    const st = idx >= 0 ? pl.steps[idx] : null;
    if (!st) { pl.status = 'done'; pl.doneAt = nowLocal(now); planLog(pl, '전 단계 끝. 원장 닫음'); out.done.push(pl.id); dirty = true; const cur = imp.get(pl.proposal); if (cur && cur.status === 'planned') { cur.status = 'applied'; cur.appliedMs = now; (cur.history = cur.history || []).push({ at: nowLocal(now), by: 'VMO', what: `L4 단계 원장 전 단계 끝(${pl.steps.length}개). 반영 완료` }); imp.save(cur); } continue; }
    if (!st.readyMs) { st.readyMs = now; dirty = true; }
    if (st.status === 'todo' && st.observe) {
      const prevEff = pl.steps.slice(0, idx).map(s => Number(s.effMs) || 0); const ok = pl.steps.slice(0, idx).every(s => s.proposal === pl.proposal || Number(s.effMs) > 0);
      if (ok) { st.status = 'observing'; st.startMs = Math.max(now, ...prevEff); st.hours = c.observeHours; st.endMs = st.startMs + c.observeHours * 3600000; planLog(pl, `단계 ${st.n} 관찰 시작(${c.observeHours}시간, ${nowLocal(st.endMs).slice(0, 16)} 까지)`, st.n); dirty = true; }
    } else if (st.status === 'todo') {
      const r = planAction(pl.id, st.n, 'VMO 원장 진행', all); if (r.ok) out.created.push(r.id); dirty = true;
    } else if (st.status === 'observing' && now >= (st.endMs || 0)) {
      const n = observeCount(st); st.observed = { at: nowLocal(now), n }; st.status = n === 0 ? 'done' : n == null ? 'done' : 'observe-fail';
      planLog(pl, `단계 ${st.n} 관찰 판정: ${n == null ? '판정할 점검 key 없음(관찰 기간 끝)' : `fail ${n}건`}${n > 0 ? ' → 다음 L4 진단 허용' : ''}`, st.n); out.observed.push({ plan: pl.id, n: st.n, fail: n }); dirty = true;
    }
  }
  if (dirty) { const fresh = readPlans(); for (const [k, v] of Object.entries(all.plans)) fresh.plans[k] = v; writeJson(plansFile(), fresh); }
  return out;
}
/** 열린 원장의 남은 단계(열린 일 장부용). 반환 [{ plan, n, text, status, proposal, readyMs, dueMs, startMs, endMs, observe, wait, next }] */
function planSteps(now) {
  if (!planOn() || !ready()) return []; const imp = D.improve || mod('orch-improve'); const c = pcfg(); now = now || Date.now(); const out = [];
  for (const pl of Object.values(readPlans().plans)) {
    if (pl.status !== 'open') continue; let first = true;
    for (const st of pl.steps || []) {
      if (/^(applied|done)$/.test(st.status)) continue;
      let wait = '', next = st.observe ? '관찰 판정' : '하위 안 생성', due = (Number(st.readyMs) || Number(pl.ms) || now) + c.worklistDueMin * 60000;
      if (!first) wait = '앞 단계 진행 중';
      else if (st.status === 'observing') { due = Number(st.endMs) || due; wait = now < due ? `관찰 중(${nowLocal(due).slice(0, 16)} 까지)` : ''; }
      else if (st.status === 'observe-fail') wait = `관찰 실패(${(st.observed || {}).n}건), 다음 L4 진단 대상`;
      else if (st.proposal && imp) { const p = lastOfP(imp, imp.get(st.proposal)); if (p && p.status !== 'rejected') wait = `하위 안 ${p.id} ${p.status}`; else if (p) next = '하위 안 다시 생성(반려됨)'; }
      out.push({ plan: pl.id, n: st.n, title: `${String(pl.title).slice(0, 70)} · 단계 ${st.n}/${pl.steps.length}`, text: st.text, status: st.status, proposal: st.proposal || '', readyMs: Number(st.readyMs) || 0, dueMs: due, observe: !!st.observe, wait, next });
      first = false;
    }
  }
  return out;
}
/** 열린 일 장부가 시한을 넘긴 단계에 부르는 다음 행동 1회 */
function planDue(planId, n) {
  const all = readPlans(); const pl = all.plans[planId]; const st = pl && (pl.steps || []).find(s => s.n === n); if (!st) return { ok: false, why: '단계 없음' };
  if (st.observe) { const r = planProgress(); return { ok: true, why: `관찰 판정 ${JSON.stringify(r.observed)}` }; }
  return planAction(planId, n, '열린 일 장부(시한 넘김)');
}
function planSummary() { if (!ready()) return []; return Object.values(readPlans().plans).sort((a, b) => (b.ms || 0) - (a.ms || 0)).slice(0, 6).map(p => ({ id: p.id, title: p.title, status: p.status, steps: (p.steps || []).length, done: (p.steps || []).filter(s => /^(applied|done)$/.test(s.status)).length, cur: ((p.steps || []).find(s => !/^(applied|done)$/.test(s.status)) || {}).n || null, curStatus: ((p.steps || []).find(s => !/^(applied|done)$/.test(s.status)) || {}).status || '', absorbed: p.absorbed || [] })); }

module.exports = { DONE_PROBE_NOTE, axisDetQuiet, purposeLedger, improveRef: () => D.improve || null, init, ready, scan, update, tick, pendingRunIdsOf, pendingL4Of, diagnose, summary, readLadder, structPrompt, conceptPrompt, DEF, normPurpose, purposeKey, proposalKind, mentionsUid, userQuotes, runIdsOf, fixedPropsOf,
  PLAN_DEF, readPlans, planFromProposal, planProgress, planSteps, planAction, planDue, planSummary, parseSteps, openPlanFor, overlap };
