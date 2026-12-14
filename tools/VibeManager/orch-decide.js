// 2026-12-04 사용자 지시 '사용자 판단이 필요해서 멈춰 있는 경우라면 ORBIT 모드라도 팝업이나 바로 의사결정 할 수 있도록 선택 창, 일반 모드에서도.
//   사용자 판단은 최소화(반드시 유념)'
//   대상은 늘리지 않음. 지금 사람 판단으로 남는 2가지만 선택 창(VS Code 알림 + 단추)으로 바로 고르게 함. VMO 창 모드(ORBIT, 일반)와 상관없이 뜸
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

// 2026-12-07 사용자 지시 '권장안이 무슨 일을 하는지 설명이 없어 OK 만 하게 됨. 권장안이 무엇인지, 권장안 밖에 고를 수 있는 것도 목록으로 보여 주고 고르게'
//   팝업에 ① 무엇을 정하는지(설명 표) ② 선택지 목록(고르면 하는 일 1줄, 권장 표시)을 보냄. 단추 = { label, desc, rec }
const cut = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const LATER = { label: '나중에', desc: '지금 정하지 않음. 30분 뒤 다시 물음. 그동안 이 항목은 대기' };
/** 사람 승인 대상 개선안 팝업 내용 */
function propView(d) {
  const p = d.p || {}; const pl = p.plain || {}; const tg = Array.isArray(p.targets) ? p.targets.map(String) : [];
  const files = tg.length ? `${tg.slice(0, 3).join(', ')}${tg.length > 3 ? ` 외 ${tg.length - 3}개` : ''}` : '';
  const detail = [['하는 일', cut(pl.what || p.before_after || d.title, 260)], ['사람 승인 사유', cut(d.why, 160)]];
  if (files) detail.push(['바꾸는 파일', cut(files, 200)]);
  if (pl.risk) detail.push(['영향', cut(pl.risk, 160)]);
  detail.push(['되돌리기', cut(pl.undo || p.rollback || 'VMO 개선안 탭 되돌리기', 160)]);
  const buttons = [
    { label: '승인', rec: true, desc: `이 안을 반영함${tg.length ? `(파일 ${tg.length}개)` : ''}. 시험을 통과할 때만 남기고, 끝나면 BATCH JOB 이 다음 항목으로 넘어감` },
    { label: '반려', desc: '반영하지 않고 이 안을 닫음. BATCH JOB 은 이 항목을 빼고 진행' },
    LATER];
  return { text: `VMO BATCH JOB 이 사람 승인을 기다림: ${cut(d.title, 160)}`, detail, buttons };
}
/** 문구(MSG) 생성 확인 팝업 내용. r = msg-guard 원장 행 */
function msgView(r) {
  const ids = (r.ids || []).filter(x => !/^&V_/.test(x));
  const detail = [['요청한 곳', cut(`${r.by || ''}${r.label ? ` · ${r.label}` : ''} · ${r.at}`, 200)], ['대상', cut(r.file || `명령 안 SQL: ${r.cmd}`, 260)], ['문구 생성 문장', `${r.n}건`]];
  if (ids.length) detail.push(['문구 ID', cut(ids.join(', '), 300)]);
  const buttons = [
    { label: '승인', desc: r.rerun ? '막혔던 명령을 VM 이 1번 실행해 사내 DB 에 문구를 만듦. 결과 기록 .vibe/orch/msg_runs' : '승인만 기록함(비밀번호가 든 명령이라 VM 이 다시 실행하지 않음). 24시간 안 같은 내용 실행이 통과' },
    { label: '거부', desc: '문구를 만들지 않음. 같은 내용을 다시 넣으려 하면 계속 막힘' },
    LATER];
  return { text: `문구(MSG) 생성 확인 ${r.id}: ${cut(r.file || '명령 안 SQL', 120)}, 문장 ${r.n}건`, detail, buttons };
}
/** 범위 확정 사람 결정 질문 팝업 내용. 선택지(options)가 없던 질문은 권장안 1개 + 나중에 */
function qView(d) {
  const detail = [['질문', cut(d.question || d.title, 400)]];
  let buttons;
  if (d.options.length) buttons = d.options.map((o, k) => ({ label: o.label, desc: o.does, rec: k === d.recIdx }));
  else buttons = [{ label: '권장안대로', rec: !!d.rec, desc: d.rec ? cut(d.rec, 200) : '질문 글에 권장안 문장이 없음. 질문을 읽고 고름' }];
  return { text: `VMO BATCH JOB 사람 결정: ${cut(d.title, 160)}`, detail, buttons: [...buttons, LATER] };
}
/** 질문의 선택지: [{label, does}] 와 권장 번호. human.options 가 없으면 빈 목록 */
function optsOf(h) {
  const os_ = (Array.isArray(h.options) ? h.options : []).map(o => (typeof o === 'string' ? { label: o, does: '' } : { label: String((o && (o.label || o.title)) || ''), does: String((o && (o.does || o.desc)) || '') }))
    .filter(o => o.label).slice(0, 8).map(o => ({ label: cut(o.label, 40), does: cut(o.does, 200) }));
  let ri = -1; const r = h.rec;
  if (typeof r === 'number' && os_[r]) ri = r; else if (typeof r === 'string' && r) ri = os_.findIndex(o => o.label === r || o.label === cut(r, 40));
  return { options: os_, recIdx: os_.length ? (ri >= 0 ? ri : 0) : -1 };
}

/** 지금 사람 판단을 기다리는 일. deps = { imp, eligible(p) } (시험용 주입) */
function pending(deps) {
  const out = [];
  // 2026-12-09 사용자 지시 'BATCH JOB, VM 에서 MSG 를 생성하는 케이스가 있으면 생성하지 않도록. 생성 시 사용자 확인 후 데이터 생성': 막힌 문구 생성 요청(msg-guard.js 원장). BATCH JOB 유무와 상관없이 물음, 자동 결정 없음
  try { for (const r of require('./msg-guard').pending(path.join(P().vibeDir, 'orch'))) out.push({ key: `msg:${r.id}`, kind: 'msg', id: r.id, r }); } catch { /* 원장 없음 */ }
  const st = readSt(); if (!st) return out;
  if (st.phase === 'run' && Array.isArray(st.order) && deps && deps.imp) {
    for (const id of st.order) {
      const p = deps.imp.get(id); if (!p || p.status !== 'pending' || p.approvedWait || p.userHold) continue;
      let el = { ok: true }; try { el = deps.eligible(p); } catch { el = { ok: true }; } if (el.ok) continue;
      out.push({ key: `prop:${id}`, kind: 'prop', id, title: String(p.title || id), why: String(el.why || '사람 승인 대상'), p });
    }
  }
  (st.human || []).forEach((h, i) => { if (!h || h.decision) return; const o = optsOf(h); const rec = o.recIdx >= 0 ? `${o.options[o.recIdx].label}${o.options[o.recIdx].does ? `: ${o.options[o.recIdx].does}` : ''}` : recOf(h.question); out.push({ key: `q:${st.id}:${i}`, kind: 'q', i, title: String(h.title || ''), question: String(h.question || ''), rec, options: o.options, recIdx: o.recIdx, firstMs: Number(h.askMs) || 0 }); });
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
    if (d.kind === 'msg') {
      const v = msgView(d.r); const g = require('./msg-guard'); const od = path.join(P().vibeDir, 'orch');
      Promise.resolve(ask(v.text, v.buttons, { key: d.key, detail: v.detail })).then(async a => {
        if (a === '승인') { g.approve(od, d.id, '사용자(선택 창)'); emit('decide.msg', { id: d.id, choice: '승인' }); if (d.r.rerun) { try { await g.runApproved(od, d.id, '사용자(선택 창)'); } catch { /* 원장에 기록 */ } } }
        else if (a === '거부') { g.deny(od, d.id, '사용자(선택 창)', '선택 창에서 거부'); emit('decide.msg', { id: d.id, choice: '거부' }); }
      }, () => { });
      continue;
    }
    if (d.kind === 'q') {
      markAsk(d.i); const v = qView(d);
      Promise.resolve(ask(`${v.text}${autoMin > 0 ? ` (${autoMin}분 안에 고르지 않으면 권장안으로 진행)` : ''}`, v.buttons, { key: d.key, detail: v.detail, auto: autoMin > 0 ? `${autoMin}분 응답 없으면 권장안` : '' })).then(a => {
        if (a === '권장안대로') { decideQ(d.i, `권장안${d.rec ? `(${d.rec})` : ''}`, '사용자(선택 창)'); return; }
        const k = d.options.findIndex(o => o.label === a); if (k < 0) return; // 나중에, 닫음
        const o = d.options[k]; decideQ(d.i, `${k === d.recIdx ? '권장안' : '선택'}(${o.label}${o.does ? `: ${o.does}` : ''})`, '사용자(선택 창)');
      }, () => { });
    } else {
      const v = propView(d);
      Promise.resolve(ask(v.text, v.buttons, { key: d.key, detail: v.detail })).then(async a => {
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
module.exports = { init, dispose, tick, pending, decideQ, recOf, REASK_MS, propView, qView, msgView, optsOf, LATER };
