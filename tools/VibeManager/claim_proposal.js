// VMO 개선안 맡음 표시 도구(2026-11-26 사용자 지시 '병렬로 펼쳐서 진행 · 하위 세션 멀티'): Claude Code 세션이 개선안을 직접 고칠 때 VMO 자동 반영과 겹치지 않게 한다.
//   claim  <맡은 세션> <id...> : autoWaitMs = 지금 + 8시간(VMO 자동 반영 고르기에서 빠짐, orch-selfcheck.js pend0 조건), claimedBy 기록
//   done   <id> <확인 문장>    : status applied, appliedMs, 이력(by = 맡은 세션). 고친 파일과 시험 결과를 확인 문장에 적는다
//   release <id...>            : 맡음 해제(VMO 자동 반영 대상으로 되돌림)
//   hold   <id> <사유>          : 사람 판단이 필요한 안 = impact core, userHold, autoWaitMs 10년(coreAutoApply 가 켜져 있어도 VMO 자동 반영 안 함)
//   list   [맡은 세션]          : 맡은 안 목록
//   사용: node tools/VibeManager/claim_proposal.js claim S-A 20261126115652_SELF 20261126115652_SELF_2
//   --session <세션 id> : 자기 세션 id 를 직접 적음(없으면 CLAUDE_CODE_SESSION_ID)
//   --root <저장소 폴더> : 시험용(그 폴더의 .vibe/orch/proposals 를 씀)
//   2026-11-26 개선안 20261126180320_VISION: claim 때 다른 세션이 지금 맡은 안과 대상 파일(targets)이 겹치면 'WARN 대상 파일 겹침 …' 을 출력하고 이력에 남김(맡기는 막지 않음). list 에 대상 파일 앞 3개
//   2026-11-30 개선안 20261130104100_SELF(규칙 R285): claim 때 orch-busy.js 목록(VMO 반영 중 안, 다른 세션이 맡은 안, 최근 30분 세션 편집)과 대상 파일이 겹치면 맡지 않고 SKIP 과 사유를 출력함.
//     자기 세션 편집은 뺌(CLAUDE_CODE_SESSION_ID 또는 --session <세션 id>). 시험 파일과 기록 문서 겹침은 종전대로 WARN 만 냄. 끄기 = harness.json orch.busyCheck false(종전 WARN 만 남음)
//   2026-12-10 개선안 20261204192320_INC: move <id> [--after <id>] [--why <사유>] = 세션이 안을 지금 BATCH JOB 목록(.vibe/orch/batch.json order)으로 옮기는 명령.
//     12-04 13:58 세션이 JSON 을 손으로 고쳐 park 만 지우고 autoWaitMs, waitNote 가 남았음. move 는 orch-batch unpark(intake 319줄, unparkPlanChild)와 같이
//     park, autoWaitMs, batchWait 와 보류 문구(waitNote)를 같이 지우고, 재취합 요청 ids 와 미룬 목록(deferred)에서 빼고, order 에 넣고 이력 1줄을 남김. 손으로 JSON 을 고치지 않음
const fs = require('fs'); const path = require('path');
const argv0 = process.argv.slice(2); const ri = argv0.indexOf('--root'); const rootArg = ri >= 0 ? argv0.splice(ri, 2)[1] : '';
const root = rootArg ? path.resolve(rootArg) : path.resolve(__dirname, '..', '..'); const dir = path.join(root, '.vibe', 'orch', 'proposals');
const si = argv0.indexOf('--session'); const mySession = String((si >= 0 ? argv0.splice(si, 2)[1] : process.env.CLAUDE_CODE_SESSION_ID) || '').slice(0, 8);
const normT = t => String(t || '').replace(/\\/g, '/').replace(/\s*\(.*$/, '').trim().replace(/^\.\//, '');
const activeClaims = (exceptId, who) => { const out = []; for (const n of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) { let q; try { q = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); } catch { continue; } if (q.id !== exceptId && q.claimedBy && q.claimedBy !== who && Number(q.autoWaitMs) > Date.now() && /^(pending|apply-failed|approved)$/.test(q.status) && !q.userHold) out.push(q); } return out; };
/** 대상 파일이 겹치는 다른 작업 [{file, by, how}]. 자기가 맡은 안과 자기 세션 편집은 뺌. 목록을 읽지 못하면 WARN 을 출력하고 빈 목록 */
const busyHits = (p, who) => {
  try {
    const ob = require('./orch-busy');
    const self = b => (b.how === 'claim' && b.by.slice(0, b.by.lastIndexOf(' ')) === who) || (b.how === 'session' && mySession && b.by === mySession);
    return ob.overlap((p.targets || []).map(normT), ob.collect({ root, vibeDir: path.join(root, '.vibe') }, { excludeId: p.id })).filter(b => !self(b));
  } catch (e) { console.log(`WARN ${p.id} 다른 작업 겹침 확인 못 함: ${e.message}`); return []; }
};
const pad = n => String(n).padStart(2, '0');
const nowLocal = (d = new Date()) => { const o = -d.getTimezoneOffset(); const s = o >= 0 ? '+' : '-'; return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${s}${pad(Math.floor(Math.abs(o) / 60))}:${pad(Math.abs(o) % 60)}`; };
const file = id => { if (!/^\d{14}_[A-Z]+(_\d+)?$/.test(id)) throw new Error(`개선안 번호 형식 아님: ${id}`); return path.join(dir, `${id}.json`); };
const read = id => JSON.parse(fs.readFileSync(file(id), 'utf8'));
const write = p => { const f = file(p.id); const t = `${f}.tmp${process.pid}`; fs.writeFileSync(t, JSON.stringify(p, null, 2), 'utf8'); fs.renameSync(t, f); };
const hist = (p, by, what) => (p.history = p.history || []).push({ at: nowLocal(), by, what });
const [cmd, ...a] = argv0;
try {
  if (cmd === 'claim') {
    const who = a.shift(); if (!who || !a.length) throw new Error('claim <맡은 세션> <id...>');
    for (const id of a) {
      const p = read(id);
      if (!/^(pending|apply-failed)$/.test(p.status)) { console.log(`SKIP ${id} 상태 ${p.status}`); continue; }
      if (p.claimedBy && p.claimedBy !== who && (p.autoWaitMs || 0) > Date.now()) { console.log(`SKIP ${id} 이미 ${p.claimedBy} 가 맡음`); continue; }
      const hits = busyHits(p, who);
      if (hits.length) { console.log(`SKIP ${id} 다른 작업이 같은 파일을 고치는 중: ${hits.slice(0, 6).map(b => `${b.file} (${b.how === 'session' ? `세션 ${b.by} 최근 편집` : b.by})`).join(', ')}${hits.length > 6 ? ` 외 ${hits.length - 6}` : ''}`); continue; }
      const mine = new Set((p.targets || []).map(normT).filter(Boolean)); const over = [];
      for (const q of activeClaims(id, who)) for (const t of (q.targets || []).map(normT)) if (mine.has(t)) over.push(`${t} (${q.claimedBy} ${q.id})`);
      p.claimedBy = who; p.autoWaitMs = Date.now() + 8 * 3600000; p.waitNote = `Claude Code 세션 ${who} 가 직접 보완 중`; hist(p, who, '세션이 맡음(VMO 자동 반영 8시간 보류)');
      if (over.length) { const w = `대상 파일 겹침 ${over.slice(0, 6).join(', ')}${over.length > 6 ? ` 외 ${over.length - 6}` : ''}`; hist(p, who, `경고: ${w}`); console.log(`WARN ${id} ${w}`); }
      write(p); console.log(`OK claim ${id}`);
    }
  } else if (cmd === 'done') {
    const id = a.shift(); const note = a.join(' ').trim(); if (!id || !note) throw new Error('done <id> <확인 문장>');
    const p = read(id); const who = p.claimedBy || 'Claude Code 세션';
    if (p.status === 'applied') { console.log(`SKIP ${id} 이미 반영 완료`); process.exit(0); }
    p.status = 'applied'; p.appliedMs = Date.now(); p.waitNote = ''; delete p.autoWaitMs; hist(p, who, `반영 완료(세션 직접 보완) · ${note}`); write(p); console.log(`OK done ${id}`);
  } else if (cmd === 'release') {
    for (const id of a) { const p = read(id); delete p.autoWaitMs; delete p.claimedBy; p.waitNote = ''; hist(p, 'Claude Code 세션', '맡음 해제'); write(p); console.log(`OK release ${id}`); }
  } else if (cmd === 'hold') { // 사람 판단이 필요한 안: impact core 로 바꿔 VMO 자동 반영에서 빼고(orch-selfcheck autoEligible) 승인 대기로 보이게 한다
    const id = a.shift(); const why = a.join(' ').trim(); if (!id || !why) throw new Error('hold <id> <사람 판단이 필요한 사유>');
    const p = read(id); if (!/^(pending|apply-failed)$/.test(p.status)) { console.log(`SKIP ${id} 상태 ${p.status}`); process.exit(0); }
    p.impactWas = p.impactWas || p.impact || ''; p.impact = 'core'; p.levelWhy = why; p.needsApproval = `사람 판단 필요: ${why}`; p.userHold = true; p.reason = p.reason || `사람 판단 필요: ${why}`; p.autoWaitMs = Date.now() + 3650 * 86400000; p.waitNote = '사람 판단 대기(자동 반영 안 함)'; /* 2026-11-26 16:05: harness orch.coreAutoApply true 면 impact core 만으로는 autoEligible 을 통과함(S-D2 보고). autoWaitMs 로 orch-selfcheck pend0 에서 빼고 reason 으로 반영 실패 재시도에서도 뺌 */ hist(p, p.claimedBy || 'Claude Code 세션', `사용자 판단 대기로 보류(자동 반영 안 함) · ${why}`); delete p.claimedBy; write(p); console.log(`OK hold ${id}`);
  } else if (cmd === 'move') { // 지금 BATCH JOB 목록으로 옮김 + 보류 표시 셋을 같이 정리(orch-batch unpark 와 같은 규칙)
    const ai = a.indexOf('--after'); const after = ai >= 0 ? a.splice(ai, 2)[1] : ''; const wi = a.indexOf('--why'); const why = wi >= 0 ? a.splice(wi, 2)[1] : '';
    const id = a.shift(); if (!id) throw new Error('move <id> [--after <id>] [--why <사유>]'); if (after) file(after);
    const p = read(id); if (!/^(pending|apply-failed)$/.test(p.status)) { console.log(`SKIP ${id} 상태 ${p.status}`); process.exit(0); }
    const orchDir = path.join(root, '.vibe', 'orch'); const stF = path.join(orchDir, 'batch.json'); const rqF = path.join(orchDir, 'batch_requests.json');
    const rj = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
    const wj = (f, v) => { const t = `${f}.tmp${process.pid}`; fs.writeFileSync(t, JSON.stringify(v, null, 1), 'utf8'); fs.renameSync(t, f); };
    const st = rj(stF, null); if (!st || st.phase !== 'run' || !Array.isArray(st.order)) throw new Error(`지금 실행 중인 BATCH JOB 없음(batch.json phase ${st ? st.phase : '없음'})`);
    let PARK_NOTE = '보완 프로젝트로 재취합(프로젝트 추가 뒤 진행)'; try { PARK_NOTE = require('./orch-batch').PARK_NOTE || PARK_NOTE; } catch { /* 시험 복사본 = 같은 문구 */ }
    const had = [p.park ? 'park' : '', p.autoWaitMs ? 'autoWaitMs' : '', p.batchWait ? 'batchWait' : '', p.waitNote ? 'waitNote' : ''].filter(Boolean);
    delete p.park; delete p.autoWaitMs; delete p.batchWait; delete p.claimedBy;
    if (p.waitNote === PARK_NOTE || /^BATCH JOB .* 마무리 뒤 일괄 진행$/.test(p.waitNote || '') || /^Claude Code 세션 .* 직접 보완 중$/.test(p.waitNote || '')) p.waitNote = '';
    try { const rq = rj(rqF, []); let ch = false; if (Array.isArray(rq)) for (const r of rq) if (r && r.origin === 'regroup' && Array.isArray(r.ids) && r.ids.includes(id)) { r.ids = r.ids.filter(i => i !== id); ch = true; } if (ch) wj(rqF, rq); } catch (e) { console.log(`WARN ${id} 재취합 요청에서 빼지 못함: ${e.message}`); }
    st.order = st.order.filter(i => i !== id); if (Array.isArray(st.deferred)) st.deferred = st.deferred.filter(i => i !== id);
    const ix = after ? st.order.indexOf(after) : -1; if (after && ix < 0) console.log(`WARN --after ${after} 가 목록에 없어 끝에 넣음`); st.order.splice(ix >= 0 ? ix + 1 : st.order.length, 0, id);
    hist(p, why || 'Claude Code 세션', `BATCH JOB ${st.id} 목록으로 옮김(${ix >= 0 ? `${after} 뒤` : '끝'}) · 보류 표시 정리: ${had.join(', ') || '없음'}`);
    write(p); wj(stF, st); console.log(`OK move ${id} → ${st.id} ${ix >= 0 ? `${after} 뒤` : '끝'} (정리 ${had.join(', ') || '없음'})`);
  } else if (cmd === 'list') {
    const who = a[0] || ''; for (const n of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) { let p; try { p = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); } catch { continue; } if (p.claimedBy && (!who || p.claimedBy === who)) console.log(`${p.id}\t${p.status}\t${p.claimedBy}\t${String(p.title).slice(0, 90)}\t${(p.targets || []).map(normT).slice(0, 3).join(', ')}`); }
  } else { console.log('사용: claim <세션> <id...> | done <id> <확인 문장> | release <id...> | hold <id> <사유> | move <id> [--after <id>] [--why <사유>] | list [세션]'); process.exit(2); }
} catch (e) { console.log(`ERROR ${e.message}`); process.exit(1); }
