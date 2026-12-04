// 2026-11-26 사용자 지시 "작업 종료 시 개선항목 찾아서 진행을 자동으로 진행되도록 해주세요" (Stop hook, .claude/settings.local.json)
//   Claude Code 데스크톱 세션의 턴이 끝날 때 VMO 개선안 중 맡은 세션이 없는 대기 안이 있으면 끝내지 않고 이어서 진행하게 함(decision block).
//   대상: CLAUDE_CODE_ENTRYPOINT = claude-desktop 이고 VM 이 띄운 실행(VIBE_HARNESS, VIBE_ORCH)이 아닌 세션만. VMO 에이전트, 체인 안 Claude 는 대상 아님.
//   끄기: tools/Harness/harness.json orch.autoImproveOnStop = false. 세션마다 이어가기 상한 orch.autoImproveMaxPerSession(기본 20).
//   같은 후보 목록으로 연속 2번 이어가기를 시켰는데 바뀐 것이 없으면(세션이 맡지 않기로 함) 멈춤을 허용함(무한 반복 방지).
//   후보 = .vibe/orch/proposals/<id>.json 중 status pending, 사람 판단 보류(userHold) 아님, 맡음(claimedBy + autoWaitMs 지금 뒤) 아님.
//   2026-11-26 18:4x 사용자 결정 '개선 세션만으로 좁힘': 세션 기록(transcript_path)에 tools/VibeManager/claim_proposal.js claim, done, hold, release 실행 또는 지시가 있는 세션만 대상.
//   일반 작업 세션은 그대로 종료. 예전처럼 데스크톱 세션 전부 = harness.json orch.autoImproveScope 'all'. 기록은 끝 32MB 만 읽음
'use strict';
const fs = require('fs'); const path = require('path');
const root = process.env.AUTO_IMPROVE_ROOT ? path.resolve(process.env.AUTO_IMPROVE_ROOT) : path.resolve(__dirname, '..', '..'); // AUTO_IMPROVE_ROOT = 시험용 임시 저장소
const out = o => { process.stdout.write(JSON.stringify(o)); process.exit(0); };
let input = {}; try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
const env = process.env;
if (env.CLAUDE_CODE_ENTRYPOINT !== 'claude-desktop' || env.VIBE_HARNESS === '1' || env.VIBE_ORCH === '1' || env.AUTO_IMPROVE_ON_STOP === '0') process.exit(0);
let orch = {}; try { orch = (JSON.parse(fs.readFileSync(path.join(root, 'tools', 'Harness', 'harness.json'), 'utf8').replace(/^﻿/, '')).orch) || {}; } catch { orch = {}; }
if (orch.autoImproveOnStop === false) process.exit(0);
const improveSession = tp => { let txt = ''; try { const s = fs.statSync(tp); const len = Math.min(s.size, 32 * 1024 * 1024); const fd = fs.openSync(tp, 'r'); const b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, s.size - len); fs.closeSync(fd); txt = b.toString('utf8'); } catch { return false; } return /claim_proposal\.js["']?\s+(?:--root\s+\S+\s+)?(?:claim|done|hold|release)\b/.test(txt); };
if (orch.autoImproveScope !== 'all' && !improveSession(String(input.transcript_path || ''))) process.exit(0);
const maxN = Number(orch.autoImproveMaxPerSession) > 0 ? Number(orch.autoImproveMaxPerSession) : 20;
const pdir = path.join(root, '.vibe', 'orch', 'proposals'); const now = Date.now();
let batchIds = new Set(); // 진행 중 BATCH JOB 목록(.vibe/orch/batch.json order, ids)
try { const b = JSON.parse(fs.readFileSync(path.join(root, '.vibe', 'orch', 'batch.json'), 'utf8').replace(/^﻿/, '')); batchIds = new Set([...(b.order || []), ...(b.ids || [])].map(String)); } catch { /* 진행 중 BATCH JOB 없음 */ }
let cand = [];
try {
  for (const f of fs.readdirSync(pdir)) {
    if (!/^\d{14}_[A-Z]+(_\d+)?\.json$/.test(f)) continue;
    let p; try { p = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8')); } catch { continue; }
    if (!p || p.status !== 'pending' || p.userHold || p.approvedWait) continue; // approvedWait = 사람 승인 뒤 VMO 가 반영 대기(orch-improve.js pumpApprovals)
    if (p.claimedBy && Number(p.autoWaitMs || 0) > now) continue;
    if (p.batchWait || batchIds.has(p.id)) continue; // 2026-11-30 개선안 20261130104101_SELF(규칙 R286, 사용자 승인): BATCH JOB 목록의 안과 마무리 뒤로 미룬 안은 VMO 가 순서대로 반영
    cand.push(p);
  }
} catch { process.exit(0); }
// 2026-12-04 개선안 20261130144533_SELF(규칙 R285, 사용자 승인): 다른 작업이 고치는 파일(VMO 반영 중 안, 다른 세션이 맡은 안, 최근 세션 편집)과 대상이 겹치는 안은 후보에서 뺌.
//   tools/VibeManager/orch-busy.js collect, overlap(excludeId = 그 안 id). 자기 세션(session_id 앞 8자) 편집은 뺌. 모듈이나 목록을 읽지 못하면 종전대로 후보
//   AUTO_IMPROVE_HOME = 시험용 세션 기록 홈(~/.claude/projects 위치)
let busyOut = 0;
if (cand.length) try {
  const ob = require(path.join(__dirname, '..', '..', 'tools', 'VibeManager', 'orch-busy.js'));
  const x = { root, vibeDir: path.join(root, '.vibe') }; const all = [];
  for (const f of fs.readdirSync(pdir)) { if (!/^\d{14}_[A-Z]+(_\d+)?\.json$/.test(f)) continue; try { const q = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8')); if (q) all.push(q); } catch { /* 깨진 안 */ } }
  const ses = ob.collect(x, { proposals: [], excludeSession: String(input.session_id || env.CLAUDE_CODE_SESSION_ID || ''), home: env.AUTO_IMPROVE_HOME || undefined });
  const n0 = cand.length;
  cand = cand.filter(p => !ob.overlap(p.targets || [], [...ob.propBusy(all, { now, excludeId: p.id }), ...ses]).length);
  busyOut = n0 - cand.length;
} catch { /* 겹침 확인 못 함 = 종전대로 */ }
// 2026-11-27 개선안 20261127105120_SELF(규칙 R259, 사용자 승인 11:2x '승인'): 자가진단 실패도 후보. .vibe/orch/selfcheck/raised.json 의 열린 R12 사건 중
//   result.json 에 지금 걸린 실패 항목(level 이 warn 아님)이고, 그 사건이나 항목 key 를 가리키는 개선안(rejected, superseded 제외)이 없는 것
const selfItems = [];
try {
  const sdir0 = path.join(root, '.vibe', 'orch', 'selfcheck'); const rj = f => JSON.parse(fs.readFileSync(path.join(sdir0, f), 'utf8'));
  const raised = rj('raised.json'); const res = rj('result.json'); const items = {};
  for (const [id, c] of Object.entries(res.checks || {})) for (const it of c.items || []) if (it.level !== 'warn' && it.key) items[it.key] = Object.assign({ check: id }, it);
  const covered = new Set();
  for (const f of fs.readdirSync(pdir)) { let p; try { p = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8')); } catch { continue; } if (!p || /^(rejected|superseded)$/.test(p.status || '')) continue; for (const v of [p.selfKey, p.incident, p.evidence]) if (v) covered.add(String(v)); }
  const isCovered = (key, inc) => [...covered].some(v => v === key || v === inc || v.includes(inc));
  for (const [key, inc] of Object.entries(raised || {})) {
    if (!items[key] || isCovered(key, inc)) continue;
    let st0 = ''; try { st0 = JSON.parse(fs.readFileSync(path.join(root, '.vibe', 'orch', 'incidents', `${inc}.json`), 'utf8')).status || ''; } catch { st0 = ''; }
    if (/^(resolved|closed)$/.test(st0)) continue;
    selfItems.push({ id: inc, key, what: items[key].what || '', detail: items[key].detail || '' });
  }
} catch { /* 자가진단 기록 없음 = 개선안 후보만 */ }
if (!cand.length && !selfItems.length) process.exit(0);
cand.sort((a, b) => (b.ms || 0) - (a.ms || 0));
const sid = String(input.session_id || env.CLAUDE_CODE_SESSION_ID || 'nosession').replace(/[^\w-]/g, '_');
const sdir = path.join(root, '.vibe', 'orch', 'autoimprove'); const sf = path.join(sdir, `${sid}.json`);
let st = {}; try { st = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch { st = {}; }
const ids = cand.map(p => p.id).concat(selfItems.map(s => s.key)).join(',');
const same = st.lastIds === ids; const repeat = same ? (st.repeat || 0) + 1 : 0;
const save = o => { try { fs.mkdirSync(sdir, { recursive: true }); fs.writeFileSync(sf, JSON.stringify(Object.assign(st, o), null, 1), 'utf8'); } catch { /* 기록 실패 무시 */ } };
if ((st.n || 0) >= maxN) out({ systemMessage: `자동 개선 이어가기 상한 ${maxN}회에 닿아 멈춤(대기 개선안 ${cand.length}건, 자가진단 실패 ${selfItems.length}건 남음, harness.json orch.autoImproveMaxPerSession)` });
if (repeat >= 2) { save({ repeat }); out({ systemMessage: `자동 개선 이어가기: 같은 후보(대기 개선안 ${cand.length}건, 자가진단 실패 ${selfItems.length}건)에 진전이 없어 멈춤(${ids.slice(0, 200)})` }); }
save({ n: (st.n || 0) + 1, lastIds: ids, repeat, lastAt: new Date().toISOString() });
const list = cand.slice(0, 8).map(p => `- ${p.id} [${p.impact || '-'}] ${String(p.title || '').replace(/\s+/g, ' ').slice(0, 110)} · 대상 ${(p.targets || []).slice(0, 3).join(', ').slice(0, 120)}`).join('\n');
const selfList = selfItems.slice(0, 8).map(s => `- 사건 ${s.id} ${String(s.what).replace(/\s+/g, ' ').slice(0, 100)} · key ${s.key.slice(0, 80)}`).join('\n');
out({ decision: 'block', reason: `[자동 개선 이어가기 ${(st.n || 0)}/${maxN}] 사용자 상시 지시 "작업 종료 시 개선항목 찾아서 진행". 맡은 세션이 없는 VMO 대기 개선안 ${cand.length}건${busyOut ? `(다른 작업이 고치는 파일과 겹쳐 뺀 안 ${busyOut}건)` : ''}${cand.length ? `:\n${list}` : ''}\n개선안이 없는 자가진단 실패 ${selfItems.length}건${selfItems.length ? `(.vibe/orch/selfcheck/result.json, 사건 .vibe/orch/incidents/<id>.json):\n${selfList}\n자가진단 항목은 원인을 확인해 고치고 CHANGELOG 절에 사건 id 와 key 를 적음(다른 세션이 같은 파일을 고치면 피함)` : ''}\n진행 방법: 안을 골라 node tools/VibeManager/claim_proposal.js claim <세션 이름> <id> 로 맡고, 개선안 파일(.vibe/orch/proposals/<id>.json)의 title, evidence, targets, before_after, verify 대로 백업 → 수정 → 시험 → claim_proposal.js done. 사람 판단이 필요하면 hold <id> <사유>, 범위 밖이면 release. 다른 세션이 고치는 파일은 피함. 진행할 안이 없다고 판단하면 그 이유를 한 줄로 쓰고 끝내도 됨(같은 목록이 2번 이어지면 멈춤 허용).` });
