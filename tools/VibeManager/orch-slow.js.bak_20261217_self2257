// orch-slow.js — BATCH JOB 시간 초과 항목 보류와 따로 보완할 목록
// 2026-12-11 사용자 지시 'BATCH JOB 30분 이상 소요되는 케이스는 보류로 처리하고 차후 별도로 처리될 수 있도록 목록 관리. 2시간(15:34 지시로 1시간) 이상 걸리는 것은 SKIP.
//   전체를 마무리한 뒤 시간이 많이 걸리는 것들은 별도로 보완'
//   측정(12-11 13:58): 이번 BATCH JOB 에서 처리를 시작한 항목 210건 중 처음 승인부터 끝까지 30분 이상 38건, 2시간 이상 13건
//   걸린 시간 = 이 항목의 반영 시도 시간 합(시도마다 autoMs 부터 시도가 끝날 때까지, 다시 시도 포함). 순서를 기다린 시간은 세지 않음
//   기준(orch.batchSlowMin, 기본 30분)을 넘으면: 반영 중이면 그 실행을 끊음(반영 흐름이 대상 파일을 되돌림) → 보류(park group 'slow') → 목록에 올림
//   보류 안을 앞 차례로 둔 안도 같이 보류(group 'slow-dep'). 보류 안은 BATCH JOB 에서 끝난 항목으로 세어 마무리를 막지 않음(orch-batch ended)
//   목록 = .vibe/orch/batch_slow.json(원장), batch_slow.md(사람이 읽는 표). 되돌리기 = release(id) 또는 node tools/VibeManager/scripts/batch_slow.js release <id|all>
//   끄기 = harness.json orch.batchSlowMin 0
'use strict';
const fs = require('fs'); const path = require('path');
let errlog; try { errlog = require('./orch-errlog'); } catch { errlog = { note() { } }; }

const CHECK_MS = 30000; const PARK_DAYS = 60;
let o = {}; let timer = null;
const P = () => (o.paths ? o.paths() : null) || {};
const listF = () => path.join(P().vibeDir || '.vibe', 'orch', 'batch_slow.json');
const mdF = () => path.join(P().vibeDir || '.vibe', 'orch', 'batch_slow.md');
const readList = () => { try { const a = JSON.parse(fs.readFileSync(listF(), 'utf8')); return Array.isArray(a) ? a : []; } catch { return []; } };
const nowLocal = ms => { const d = new Date(ms || Date.now()); const t = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${t(d.getMonth() + 1)}-${t(d.getDate())} ${t(d.getHours())}:${t(d.getMinutes())}:${t(d.getSeconds())}`; };
const mm = sec => `${Math.floor(sec / 60)}분 ${Math.round(sec % 60)}초`;
function limitSec() { const c = (o.cfg && o.cfg()) || {}; const m = Number(c.batchSlowMin != null ? c.batchSlowMin : 30); return m > 0 ? m * 60 : 0; }
/** 1시간(orch.batchSkipMin, 기본 60분, 12-11 15:34 사용자 지시로 120 → 60) 넘은 항목 = SKIP 으로 따로 표시 */
function skipSec() { const c = (o.cfg && o.cfg()) || {}; const m = Number(c.batchSkipMin != null ? c.batchSkipMin : 60); return m > 0 ? m * 60 : 0; }
const kindOf = sec => (skipSec() && sec >= skipSec() ? 'skip' : 'slow');
const KIND_KO = { slow: '시간 초과 보류', skip: '시간 초과 SKIP', dep: '앞 차례 보류' };
const active = p => !!p && /^(approved|applying)$/.test(p.status) && Number(p.autoMs) > 0;
// 감시 기록 = batch_slow_state.json { id: { spent 초, seen 본 시도 autoMs, counted 센 시도 autoMs, stop 끊은 시각 } }
//   개선안 파일에 두지 않음: 반영 중에는 orch-improve 가 자기 사본으로 개선안 파일을 다시 써서 감시 기록이 지워짐
const stF = () => path.join(P().vibeDir || '.vibe', 'orch', 'batch_slow_state.json');
function readSt() { try { const v = JSON.parse(fs.readFileSync(stF(), 'utf8')); return v && typeof v === 'object' ? v : {}; } catch { return {}; } }
function writeSt(v) { try { fs.mkdirSync(path.dirname(stF()), { recursive: true }); require('./fs-retry').writeFileAtomic(stF(), JSON.stringify(v, null, 1), 'utf8'); } catch (e) { errlog.note('orch-slow', 'writeSt', e); } }
/** 이 항목의 반영 시도 시간 합(초). 지금 시도 중이면 지금까지 포함 */
function spentSec(p, now, rec) { if (!p) return 0; const r = rec || readSt()[p.id] || {}; const base = Number(r.spent) || 0; return base + (active(p) && r.counted !== Number(p.autoMs) ? Math.max(0, ((now || Date.now()) - Number(p.autoMs)) / 1000) : 0); }

function writeList(a) {
  try { fs.mkdirSync(path.dirname(listF()), { recursive: true }); require('./fs-retry').writeFileAtomic(listF(), JSON.stringify(a, null, 1), 'utf8'); } catch (e) { errlog.note('orch-slow', 'writeList', e); }
  const rows = a.filter(r => !r.released);
  const md = ['# BATCH JOB 시간 초과 보류 목록', '', `기준 ${Math.round(limitSec() / 60)}분(orch.batchSlowMin). 반영 시도 시간 합이 기준을 넘은 항목과 그 항목을 앞 차례로 둔 항목. ${Math.round(skipSec() / 60)}분(orch.batchSkipMin) 넘은 항목은 SKIP 으로 표시. BATCH JOB 마무리 뒤 따로 보완함.`, '되돌리기: node tools/VibeManager/scripts/batch_slow.js release <id|all>', '',
    '| 보류 시각 | 안 | 반영 시도 시간 | 구분 | BATCH JOB | 제목 |', '|---|---|---|---|---|---|',
    ...rows.map(r => `| ${r.at} | ${r.id} | ${r.sec ? mm(r.sec) : '-'} | ${r.kind === 'dep' ? `앞 차례 ${r.dep} 보류` : KIND_KO[r.kind] || r.kind} | ${r.batch || '-'} | ${String(r.title || '').replace(/\|/g, '/').slice(0, 120)} |`), ''];
  try { require('./fs-retry').writeFileAtomic(mdF(), md.join('\n'), 'utf8'); } catch (e) { errlog.note('orch-slow', 'writeMd', e); }
}
/** 보류. kind 'slow' | 'dep' */
function park(imp, id, kind, sec, why, st, dep) {
  const p = imp.get(id); if (!p) return false; if (p.park && /^slow/.test(String(p.park.group || ''))) return false; if (/^(applied|rejected|planned)$/.test(p.status)) return false;
  const now = Date.now();
  p.status = 'pending'; p.park = { group: kind === 'dep' ? 'slow-dep' : kind === 'skip' ? 'slow-skip' : 'slow', at: nowLocal(now), by: 'VMO(시간 초과 보류)', from: why, sec: Math.round(sec || 0), ...(dep ? { dep } : {}) };
  p.autoWaitMs = now + PARK_DAYS * 86400000; p.autoTried = false; delete p.batchWait;
  p.waitNote = kind === 'dep' ? `시간 초과 보류(앞 차례 ${dep} 보류, 따로 보완)` : `${KIND_KO[kind]}(반영 시도 ${mm(sec)}, 따로 보완)`;
  (p.history = p.history || []).push({ at: nowLocal(now), by: 'VMO', what: kind === 'dep' ? `앞 차례 ${dep} 가 시간 초과 보류라 같이 보류. BATCH JOB 마무리 뒤 따로 보완(목록 .vibe/orch/batch_slow.md)` : `반영 시도 시간 합 ${mm(sec)} 이 기준 ${Math.round((kind === 'skip' ? skipSec() : limitSec()) / 60)}분을 넘어 ${KIND_KO[kind]}(${why}). BATCH JOB 마무리 뒤 따로 보완(목록 .vibe/orch/batch_slow.md)` });
  imp.save(p);
  const a = readList(); const i = a.findIndex(r => r.id === id); const row = { id, title: String(p.title || '').slice(0, 200), at: nowLocal(now), sec: Math.round(sec || 0), kind, dep: dep || '', why, batch: st && st.id || '', targets: (p.targets || []).slice(0, 20) };
  if (i >= 0) a[i] = row; else a.push(row); writeList(a);
  if (o.say) { try { o.say(kind === 'dep' ? `시간 초과 보류(앞 차례 ${dep}): ${p.title}` : `${KIND_KO[kind]} ${mm(sec)}: ${p.title}`); } catch { } }
  return true;
}
// 개선안 20261214210455_SELF: 문장 규칙 정리 안(selfKey S11|L1)은 앞 차례 보류에 같이 묶지 않음. 이미 slow-dep 로 묶인 안은 풂(slow, slow-skip 은 그대로)
const DEP_FREE = /^S11\|L1$/;
const depFree = p => !!p && DEP_FREE.test(String(p.selfKey || ''));
/** 목록에서 slow-dep 로 묶인 S11|L1 안 보류 풀기. 반환 풀린 id 목록 */
function freeDepExempt(imp) {
  if (!imp) return []; const a = readList(); const out = [];
  for (const r of a) { if (r.released || r.kind !== 'dep') continue; const p = imp.get(r.id); if (!depFree(p)) continue;
    if (p.park && p.park.group === 'slow-dep') { delete p.park; p.autoWaitMs = 0; p.waitNote = ''; (p.history = p.history || []).push({ at: nowLocal(), by: 'VMO', what: '문장 규칙 정리 안(S11|L1)은 앞 차례 보류에 묶지 않음. 시간 초과 보류(앞 차례) 풀기' }); imp.save(p); }
    r.released = nowLocal(); out.push(r.id); }
  if (out.length) { writeList(a); const S = readSt(); for (const x of out) delete S[x]; writeSt(S); }
  return out;
}
/** 보류 안을 앞 차례로 둔 대기 안도 보류(이어서 연쇄). S11|L1 안은 빼고 넘김 */
function cascade(imp, st) {
  if (!st || !st.deps || !Array.isArray(st.order)) return 0; let n = 0, more = true;
  while (more) { more = false;
    for (const id of st.order) { const p = imp.get(id); if (!p || p.status !== 'pending' || depFree(p) || (p.park && /^slow/.test(String(p.park.group || '')))) continue;
      const d = (st.deps[id] || []).map(String).find(x => { const q = imp.get(x); return q && q.park && /^slow/.test(String(q.park.group || '')) && q.status === 'pending'; });
      if (d && park(imp, id, 'dep', 0, '앞 차례 보류', st, d)) { n++; more = true; } } }
  return n;
}
/** 30초마다: 반영 중 기준 넘음 = 실행 끊기 표시, 대기 중 기준 넘음 = 보류, 연쇄 보류 */
function check(now) {
  const lim = limitSec(); if (!lim) return { off: true }; now = now || Date.now();
  const imp = o.imp && o.imp(); const st = o.state && o.state(); let freed = []; try { freed = freeDepExempt(imp); } catch (e) { errlog.note('orch-slow', 'freeDepExempt', e); }
  if (!imp || !st || !Array.isArray(st.order)) return { none: true, freed };
  const res = { stopped: [], parked: [], freed }; const S = readSt(); let dirty = false;
  for (const id of st.order) {
    const p = imp.get(id); if (!p || (p.park && /^slow/.test(String(p.park.group || '')))) continue;
    const r = S[id] || {};
    if (active(p) && r.seen !== Number(p.autoMs)) { r.seen = Number(p.autoMs); delete r.stop; S[id] = r; dirty = true; } // 이 시도를 감시가 봄 = 끝날 때 시도 시간으로 셈
    const sec = spentSec(p, now, r); if (sec < lim) continue;
    if (active(p)) { if (!r.stop) { r.stop = nowLocal(now); r.stopSec = Math.round(sec); S[id] = r; dirty = true; try { r.stopOk = !!(o.stop || stopRun)(id, p); } catch (e) { errlog.note('orch-slow', 'stop', e); } res.stopped.push(id); if (o.say) { try { o.say(`반영 시도 시간 합 ${mm(sec)} 이 기준 ${Math.round(lim / 60)}분을 넘음: ${r.stopOk ? '실행을 끊음' : '게이트 단계라 끝난 뒤'} 시간 초과 보류. ${p.title}`); } catch { } } } }
    else if (/^(pending|apply-failed)$/.test(p.status) && park(imp, id, kindOf(sec), sec, '대기 중 확인', st)) res.parked.push(id);
  }
  if (dirty) writeSt(S);
  res.dep = cascade(imp, st); return res;
}
/** 반영 시도가 끝난 뒤(autoApplyNext): 시도 시간을 더하고, 끊었거나 기준을 넘었는데 반영되지 않았으면 보류 */
function afterAttempt(id, startMs, now) {
  now = now || Date.now(); const imp = o.imp && o.imp(); if (!imp) return null; const p = imp.get(id); if (!p) return null;
  // 셈 = 감시가 반영 중으로 본 시도(seen)만 1번. 자리 없음, 창 다시 로드 대기로 돌아오면 autoMs 가 지난 시도 값으로 돌아가므로 다시 세지 않음
  const S = readSt(); const r = S[id] || {};
  startMs = Number(startMs != null ? startMs : p.autoMs); const add = startMs > 0 && r.seen === startMs && r.counted !== startMs ? Math.max(0, (now - startMs) / 1000) : 0;
  if (add) r.counted = startMs; r.spent = Math.round((Number(r.spent) || 0) + add); const stopped = !!r.stop; delete r.stop; delete r.stopSec; delete r.stopOk; S[id] = r; writeSt(S);
  const lim = limitSec(); if (!lim || /^(applied|superseded|planned|rejected)$/.test(p.status)) return { spent: r.spent };
  if (stopped || r.spent >= lim) { const st = o.state && o.state(); park(imp, id, kindOf(r.spent), r.spent, stopped ? '반영 중 기준 넘어 끊음' : '시도가 끝난 뒤 확인', st); cascade(imp, st); return { spent: r.spent, parked: true }; }
  return { spent: r.spent };
}
/** 반영 실행 끊기. 병렬 반영 = 그 안의 실행만, 혼자 반영 = 에이전트 자리가 이 안(prop_<id>)이고 AI 단계일 때만. 게이트 단계는 끊지 않고 끝난 뒤 보류 */
function stopRun(id, p) {
  const ag = o.agent ? o.agent() : (() => { try { return require('./orch-agent'); } catch { return null; } })(); if (!ag) return false;
  if (ag.stopWave && ag.stopWave(String(id), '시간 초과 보류')) return true;
  const aiDone = Number(p && p.aiEndMs) >= Number(p && p.autoMs);
  try { const s = ag.status ? ag.status() : null; if (s && s.current === `prop_${id}` && !aiDone && ag.stop) return ag.stop('시간 초과 보류'); } catch (e) { errlog.note('orch-slow', 'stopRun', e); }
  return false;
}
/** 보류 풀기. id = 안 id 또는 'all'. 반환 풀린 id 목록 */
function release(id, impArg) {
  const imp = impArg || (o.imp && o.imp()); if (!imp) return []; const a = readList(); const out = [];
  for (const r of a) { if (r.released || (id !== 'all' && r.id !== id)) continue; const p = imp.get(r.id);
    if (p && p.park && /^slow/.test(String(p.park.group || ''))) { delete p.park; p.autoWaitMs = 0; p.waitNote = ''; (p.history = p.history || []).push({ at: nowLocal(), by: '사용자', what: '시간 초과 보류 풀기' }); imp.save(p); }
    r.released = nowLocal(); out.push(r.id); }
  writeList(a); if (out.length) { const S = readSt(); for (const x of out) delete S[x]; writeSt(S); } return out;
}
function list() { return readList().filter(r => !r.released); }
/** opts = { paths, cfg, imp: () => orch-improve, state: () => BATCH JOB 상태, agent?: () => orch-agent, stop?: (id, p) => 실행 끊기, say?, timer?, events? } */
let off = null;
function init(opts) { o = opts || {}; if (timer) { clearInterval(timer); timer = null; } if (off) { try { off(); } catch { } off = null; }
  // 반영 시도가 끝나면 orch-selfcheck 가 selfcheck.autoapply 를 보냄(혼자, 병렬 둘 다). orch-selfcheck 를 고치지 않고 이 사건으로 시도 시간을 셈
  if (o.events !== false) { try { off = require('./orch-events').on(ev => { if (ev && ev.type === 'selfcheck.autoapply' && ev.id) { try { afterAttempt(String(ev.id), null, ev.ms); } catch (e) { errlog.note('orch-slow', 'afterAttempt', e); } } }); } catch (e) { errlog.note('orch-slow', 'on', e); } } if (o.timer !== false) { timer = setInterval(() => { try { check(); } catch (e) { errlog.note('orch-slow', 'check', e); } }, CHECK_MS); if (timer.unref) timer.unref(); } }
function dispose() { if (timer) { clearInterval(timer); timer = null; } if (off) { try { off(); } catch { } off = null; } }
module.exports = { init, dispose, check, afterAttempt, release, list, spentSec, limitSec, skipSec, kindOf, cascade, stopRun, KIND_KO, _park: park, freeDepExempt, depFree };
