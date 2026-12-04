// 2026-12-04 사용자 지시 '사용자 판단이 필요해서 멈춰 있는 경우라면 자비스 모드라도 팝업이나 바로 의사결정 할 수 있도록 선택 창, 일반 모드에서도.
//   사용자 판단은 최소화(반드시 유념)'
//   대상은 늘리지 않음. 지금 사람 판단으로 남는 2가지만 선택 창(VS Code 알림 + 단추)으로 바로 고르게 함. VMO 창 모드(JARVIS, 일반)와 상관없이 뜸
//   ① BATCH JOB 순서 안 개선안 중 자동 반영 대상이 아니고(사람 승인 대상: 실행 hook, settings, DB MODE 의 FE·BE 등) 승인 기다림이 없는 안 = BATCH JOB 을 막음
//      단추 '승인' = 반영 시작(사람 승인), '반려', '나중에'(30분 뒤 다시 물음). 자동 승인은 하지 않음(사람 승인 대상이라서)
//   ② BATCH JOB 범위 확정의 사람 결정 질문(st.human) = 단추 '권장안대로', '나중에'. 30분(orch.decideAutoMin) 안에 고르지 않으면 VMO 가 권장안으로 정하고 기록
//      (사용자 상시 지시 2026-12-03 '사람 판단 기다리지 않고 권장안')
//   기록 = batch.json human[i].decision, 개선안 이력, events.jsonl decide.*
'use strict';
const path = require('path'); const fs = require('fs');
let P = null, ask = null, timer = null, orchEv = null; const shown = new Map(); // key → 마지막으로 물은 시각
try { orchEv = require('./orch-events'); } catch { orchEv = null; }
const emit = (t, d) => { try { if (orchEv && orchEv.emit) orchEv.emit(t, d); } catch { /* 기록 실패는 무시 */ } };
const REASK_MS = 30 * 60000;
function cfg() { try { const h = JSON.parse(fs.readFileSync(require('./vibe-ctx').harnessFileOf(P()), 'utf8').replace(/^﻿/, '')); return (h && h.orch) || {}; } catch { return {}; } }
const stF = () => path.join(P().vibeDir, 'orch', 'batch.json');
function readSt() { try { return JSON.parse(fs.readFileSync(stF(), 'utf8')); } catch { return null; } }
function writeSt(st) { const f = stF(); const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(st, null, 2)); fs.renameSync(t, f); }
const nowLocal = ms => { const d = new Date((ms || Date.now()) + 9 * 3600000); return d.toISOString().slice(0, 19).replace('T', ' '); };
// 권장안 문장: 질문 글의 '권장안: …' 첫 문장
function recOf(q) { const m = /권장안\s*[:：]?\s*([^.。]+[.。]?)/.exec(String(q || '')); return m ? m[1].trim() : ''; }

/** 지금 사람 판단을 기다리는 일. deps = { imp, eligible(p) } (시험용 주입) */
function pending(deps) {
  const out = []; const st = readSt(); if (!st) return out;
  if (st.phase === 'run' && Array.isArray(st.order) && deps && deps.imp) {
    for (const id of st.order) {
      const p = deps.imp.get(id); if (!p || p.status !== 'pending' || p.approvedWait || p.userHold) continue;
      let el = { ok: true }; try { el = deps.eligible(p); } catch { el = { ok: true }; } if (el.ok) continue;
      out.push({ key: `prop:${id}`, kind: 'prop', id, title: String(p.title || id), why: String(el.why || '사람 승인 대상') });
    }
  }
  (st.human || []).forEach((h, i) => { if (!h || h.decision) return; out.push({ key: `q:${st.id}:${i}`, kind: 'q', i, title: String(h.title || ''), question: String(h.question || ''), rec: recOf(h.question), firstMs: Number(h.askMs) || 0 }); });
  return out;
}
function decideQ(i, choice, by) {
  const st = readSt(); if (!st || !st.human || !st.human[i] || st.human[i].decision) return false;
  st.human[i].decision = { choice, by, at: nowLocal() }; writeSt(st); emit('decide.q', { batch: st.id, i, choice, by, title: String(st.human[i].title).slice(0, 120) }); return true;
}
function markAsk(i) { const st = readSt(); if (!st || !st.human || !st.human[i] || st.human[i].askMs) return; st.human[i].askMs = Date.now(); writeSt(st); }

/** 한 번 돌기: 새 판단 대기를 선택 창으로 물음, 30분 넘은 질문은 권장안으로 정함 */
function tick(deps) {
  if (!P || !ask) return [];
  const now = Date.now(); const autoMin = Number(cfg().decideAutoMin != null ? cfg().decideAutoMin : 0); const done = []; // 2026-12-04 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 그 밖은 전부 자동': 기본 0분 = 권장안 있는 질문은 묻지 않고 바로 권장안(10:56 선택 창에서 사용자가 고른 것과 같은 종류)
  for (const d of pending(deps)) {
    if (d.kind === 'q' && d.rec && autoMin === 0) { if (decideQ(d.i, `권장안(${d.rec})`, 'VMO 자동(권장안, 사용자 지시 2026-12-04 전체 자동)')) done.push(d.key); shown.delete(d.key); continue; }
    if (d.kind === 'q' && d.firstMs && autoMin > 0 && now - d.firstMs >= autoMin * 60000) { if (decideQ(d.i, `권장안${d.rec ? `(${d.rec})` : ''}`, `VMO 자동(${autoMin}분 응답 없음, 권장안)`)) done.push(d.key); shown.delete(d.key); continue; }
    const t = shown.get(d.key) || 0; if (now - t < REASK_MS) continue; shown.set(d.key, now);
    if (d.kind === 'q') {
      markAsk(d.i);
      Promise.resolve(ask(`VMO BATCH JOB 사람 결정: ${d.title}. ${d.rec ? `권장안: ${d.rec} ` : ''}${autoMin > 0 ? `(${autoMin}분 안에 고르지 않으면 권장안으로 진행)` : ''}`, ['권장안대로', '나중에'], { key: d.key, auto: autoMin > 0 ? `${autoMin}분 응답 없으면 권장안` : '' })).then(a => {
        if (a === '권장안대로') decideQ(d.i, `권장안${d.rec ? `(${d.rec})` : ''}`, '사용자(선택 창)');
      }, () => { });
    } else {
      Promise.resolve(ask(`VMO BATCH JOB 이 사람 승인을 기다림: ${d.title}. 사유: ${d.why}`, ['승인', '반려', '나중에'], { key: d.key })).then(async a => {
        const imp = deps.imp; if (!imp) return;
        if (a === '승인') { emit('decide.prop', { id: d.id, choice: '승인' }); try { await imp.approve(d.id, '사용자(선택 창)'); } catch { /* 반영 쪽 기록 */ } }
        else if (a === '반려') { emit('decide.prop', { id: d.id, choice: '반려' }); try { imp.reject(d.id, '선택 창에서 반려', '사용자(선택 창)'); } catch { /* 반려 쪽 기록 */ } }
      }, () => { });
    }
  }
  return done;
}
/** opts = { paths, ask(text, buttons) → Promise<고른 단추>, deps() → { imp, eligible }, everyMs } */
function init(opts) {
  P = opts.paths; ask = opts.ask; const every = Number(opts.everyMs) || 60000; if (timer) clearInterval(timer);
  timer = setInterval(() => { try { tick(opts.deps ? opts.deps() : null); } catch { /* 다음 주기 */ } }, every); if (timer.unref) timer.unref();
}
function dispose() { if (timer) clearInterval(timer); timer = null; shown.clear(); }
module.exports = { init, dispose, tick, pending, decideQ, recOf, REASK_MS };
