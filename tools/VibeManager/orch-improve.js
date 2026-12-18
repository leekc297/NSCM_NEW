// 2026-11-19 VMO P5: 상시 개선안 — 실행 기록을 집계하고 개선안을 올린다. 반영은 사용자 승인 뒤에만 한다(사용자 지시 11-19).
//   흐름: 집계(코드, digest) → 분석(Claude, 읽기 전용) → 개선안 등록(.vibe/orch/proposals/<id>.json, status pending)
//         → 사용자 승인 → 반영(Claude) → 검증 → applied | 검증 실패면 대상 파일 복원 후 apply-failed
//         → 사용자 반려 → rejected(사유 기록). 반려·등록된 것과 같은 서명은 다시 올리지 않는다.
//   분석 시점: 체인이 끝났을 때와 1시간마다 확인해 마지막 분석에서 reviewEveryHours(기본 24) 지났으면 1회. '지금 분석' 버튼은 즉시.
//   근거 없는 개선안 금지 — 측정값이 없으면 '측정 추가' 개선안만 올리게 지시한다.
//   기준값: tools/Harness/harness.json orch 절(reviewEnabled · reviewEveryHours · reviewDays · proposalMaxPerReview)
'use strict';
const fs = require('fs');
const path = require('path');
let errlog = { note() { return null; }, init() { return ''; } }; try { errlog = require('./orch-errlog'); } catch { } // 2026-11-19 자가진단 Q1: 삼키던 오류를 .vibe/orch/vm_errors.jsonl 에 남긴다
const agent = require('./orch-agent');
const state = require('./orch-state');
const watch = require('./orch-watch');
const pt = require('./orch-proptarget'); // 개선안 20261130114449_SELF: 대상 경로 정리, 새 파일과 삭제 판정
let orchEv = null; try { orchEv = require('./orch-events'); } catch { orchEv = null; }

const DEF = { reviewEnabled: true, reviewEveryHours: 24, reviewDays: 7, proposalMaxPerReview: 5 };
const READ_TOOLS = 'Skill,Read,Glob,Grep,Bash(dir *),Bash(ls *),Bash(type *),Bash(cat *),Bash(git status*),Bash(git diff*),Bash(git log*)';
const STATUS_KO = { superseded: '고친 안으로 대체', planned: 'L4 단계 원장 진행', pending: '승인 대기', approved: '승인', applying: '반영 중', applied: '반영 완료', 'apply-failed': '반영 실패', rejected: '반려' };

let started = false, timer = null, notifier = null;
const listeners = new Set();
const P = () => agent.paths();
const orchDir = () => path.join(P().vibeDir, 'orch');
const propDir = () => path.join(orchDir(), 'proposals');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return d; } };
const writeJson = (f, v) => { try { fs.mkdirSync(path.dirname(f), { recursive: true }); const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, JSON.stringify(v, null, 2), 'utf8'); /* 2026-11-26 쓰기 일시 실패 재시도(fs-retry.js) */ return true; } catch (e) { errlog.note('orch-improve', 'writeJson', e); return false; } };
const nowLocal = ms => (orchEv ? orchEv.nowLocal(ms) : new Date(ms || Date.now()).toISOString());
const two = n => String(n).padStart(2, '0');
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`; };
function cfg() { const h = require('./vibe-ctx').readHarnessOf(P()); return Object.assign({}, DEF, (h && h.orch) || {}); }
function changed() { for (const fn of listeners) { try { fn(); } catch (ex) { errlog.note('orch-improve', 'listener', ex); } } }
const normSig = s => String(s || '').toLowerCase().replace(/\d+(\.\d+)?/g, 'n').replace(/[^\w가-힣|/.]+/g, ' ').trim().slice(0, 160);

// ── 개선안 저장·조회 ──
function list() {
  let names = []; try { names = fs.readdirSync(propDir()).filter(f => f.endsWith('.json')).sort().reverse(); } catch { }
  return names.map(n => readJson(path.join(propDir(), n), null)).filter(Boolean);
}
/** 개선안 전체(이름 자르기 없음). 화면에 보낼 행과 감지기 원본이 같은 목록에서 고름(개선안 20261202091416_SELF, orch-viewlist.js) */
function listAll() { return list(); }
function get(id) { return readJson(path.join(propDir(), `${id}.json`), null); }
function save(pr) { writeJson(path.join(propDir(), `${pr.id}.json`), pr); changed(); return pr; }
// 개선안 20261210025907_SELF(L4 원장 20261209043116_VISION 단계 6): '반영 실패'로 시작하는 기록에 글 종류(kind fail, note, diag, pre, notApplicable)와 원인 부류(cause), 반영할 수 없는 안 부류(na)를 함께 남김.
//   판정 = orch-usercheck.js applyFailKind(U21, preflight, 사다리가 같은 판정을 씀). 판정 함수를 못 읽으면 종전처럼 글만 남김
function failKindOf(what) { if (!/^반영 실패/.test(String(what || '').trim())) return null; try { const uc = require('./orch-usercheck'); if (typeof uc.applyFailKind !== 'function') return null; const k = uc.applyFailKind(String(what)); if (!k.kind) return null; const o = { kind: k.kind }; if (k.cause) o.cause = k.cause; if (k.na) o.na = k.na; return o; } catch (ex) { errlog.note('orch-improve', 'failKind', ex); return null; } }
/** 개선안 20261210202522_INC: 할 일 없던 안(applied 아님, changed_files 0건, resolved_by 나 already_applied 있음)의 반영 실패 기록에 붙일 kind. 해당 없으면 null */
function noChangeMark(out) {
  if (!out || out.applied === true || !(String(out.resolved_by || '').trim() || out.already_applied === true)) return null;
  if ((Array.isArray(out.changed_files) ? out.changed_files : []).some(f => String(f || '').trim())) return null;
  return { kind: 'notApplicable', na: '변경 없음', cause: '반영 안 됨' };
}
/** 개선안 20261212204450_SELF: 병렬 되돌림 줄에 붙일 반영할 수 없는 안 부류 { wave, na }. 변경 없음은 결과 칸(noChangeMark)으로만 정하고 글 낱말로 나온 값은 버림(실례 20261202070656_SELF). 부류가 없으면 null. kind 칸은 적지 않아 U21 이 세지 않음 */
function waveNaMark(out, why) {
  if (!out || out.applied === true) return null; if (noChangeMark(out)) return { wave: true, na: '변경 없음' };
  try { const uc = require('./orch-usercheck'); const na = typeof uc.applyFailKind === 'function' ? uc.applyFailKind(`반영 실패. ${why}`).na : ''; return na && na !== '변경 없음' ? { wave: true, na } : null; } catch (ex) { errlog.note('orch-improve', 'waveNaMark', ex); return null; }
}
function log(pr, by, what, extra) { pr.history = pr.history || []; const fk = extra && extra.kind ? null : failKindOf(what); pr.history.push(Object.assign({ at: nowLocal(), by, what }, fk || {}, extra || {})); return pr; }
// 2026-11-20 사용자 지시 '버그성이나 시스템 관련 항목은 권장안으로 처리 · 사용자승인은 최소화(VM 의 근간을 흔드는 로직의 변경이나 보완 시)': 개선안마다 impact(core|fix). core 만 사용자 승인(orch-selfcheck autoEligible)
const IMPACT_RULE = '개선안마다 impact 를 적는다. core = VM 근간 로직 변경(CheckList 판정 기준, 단계 구성과 순서, 체인 정의, 작업 모드, 자동 반영과 승인 규칙, 기능 삭제, 설정 기본값 변경) = 사용자 승인 뒤 반영. fix = 결함 수정, 기록·표시·로그 보완, 성능, 문구, 시험 추가처럼 지금 동작 안에서 고치는 것 = 권장안으로 자동 반영(대상 범위 규칙 안). 판단이 서지 않으면 core. 2026-11-23 부터 core 도 대상 범위 규칙 안이면 자동 반영한다(harness.json orch.coreAutoApply). 사용자 승인은 FE, BE 소스, DB 객체, 룰 문서, hook, 시험 계정 설정, 작업 모드, 코드 파일 삭제만.';
// 개선안 20261126180321_VISION_2: 마지막 문장(사용자 승인 대상)을 orch-selfcheck.js approvalNote()(autoEligible 과 같은 기준)로 바꿔 쓴다. 자가진단 모듈을 못 읽으면 위 고정 문장 그대로
function impactRule() {
  let note = ''; try { note = require('./orch-selfcheck').approvalNote(); } catch (e) { note = ''; }
  return note ? IMPACT_RULE.replace(/사용자 승인은 [^.]*만\.$/, note) : IMPACT_RULE;
}
// 개선안 20261122000421_SELF: verify 작성 규칙 공용화. 사례 232523_SELF·181921_SELF·094530_REVIEW_4·115806_VISION_2 = 대상 밖 파일 상태에 걸린 기대값으로 검증 실패 → 되돌림(orch-improve.js approve verified false)
const VERIFY_RULE = 'verify 작성 규칙: 반영 뒤 VMO 가 돌리는 게이트(구문 검사, test/run_all.js, 정의 정합) 말고 이 개선안에만 필요한 확인 명령과 기대 결과를 적는다. 기대값은 개선안을 쓰는 지금 그 명령을 돌려 잰 값으로 "반영 전 N → 반영 뒤 기대 M" 처럼 적는다. 지금 재지 못했으면 "반영 전 미측정"으로 적는다. 기대값은 targets 변경으로만 달라지는 값(빠져야 할 행, 남아야 할 행, 늘어야 할 시험)으로 적는다. 대상 밖 파일 상태에 걸린 절대값을 적지 않는다(예: 위반 0건, 전체 통과). 시험 PASS 줄 수는 절대 수로 적지 않고 "반영 직전 PASS 수 +이 안이 더하는 시험 수"로 적는다(예: 반영 직전 PASS N → 반영 뒤 N+2). 다른 반영이 같은 시험 파일에 시험을 더하면 절대 수가 바뀐다(20261216195823_SELF 기대 132 → 134, 반영 전 실측 150). 도구 자체 시험 명령은 그 도구 사용법 문구에 적힌 형식으로 적는다(verify_query.py 는 하위 명령 selftest, --selftest 로 부르면 사용법만 나오고 rc 2). 형식을 모르면 --help 출력으로 확인한다. 확인할 것이 없으면 빈 문자열.';
const VERIFY_PRE = 'verify 를 편집 전에 한 번 돌려 반영 전 값을 재고, verify_result 에 반영 전 값과 반영 뒤 값을 같이 적는다(반영 전 → 반영 뒤).';
// 2026-11-23 개념 재정립(반영 실패 35건 중 18건 = 반영 시점에 잴 수 없는 검증 항목과 verified 값 하나로 전부 되돌림): 검증을 항목으로 나누고 판정을 코드가 한다(orch-verify.js)
let vfy = null; try { vfy = require('./orch-verify'); } catch (ex) { errlog.note('orch-improve', 'loadVerify', ex); }
// 개선안 20261124000718_VISION: 반영 게이트 = 즉시 검증만. 실가동, 기간, '관찰:' 항목은 관찰 항목(observe)으로 나눠 효력 시작 뒤 observeHours 동안 열린 일로 판정한다.
//   사례: 20261120183740_VISION verify 4번 '실가동 24시간 동안 result.json S13|U3|idleInc 0건' 을 반영 시점에 요구해 2026-11-23 12:11:10 반영 실패
//   끄기: harness.json orch.l4PlanEnabled false = 종전 분류(orch-verify.js 그대로)
const OBSERVE = /^(?:[①-⑳]|\(?\d{1,2}\))?\s*관찰\s*[:：]|observeHours|실가동|실제 가동|\d+\s*(?:시간|일)\s*(?:동안|이 지난 뒤|지난 뒤|경과 뒤)/;
/** 작업 항목(work)의 산출물 중 없는 것. 지울 파일과 와일드카드 대상은 뺌(개선안 20261205140646_SELF) */
function workMissing(pr) { const del = new Set(pt.deletes(pr).map(x => x.toLowerCase())); return pt.targets(pr).filter(t => !/[*?]/.test(t) && !del.has(t.toLowerCase()) && !fs.existsSync(path.resolve(P().root, t))); }
/** 검증 항목 + 관찰 분리. 반환 { items(관찰 항목은 when later, observe true), gate: [반영 게이트가 실행할 번호], observe: [관찰 번호] } */
function verifyItems(pr, opt) {
  const list = vfy ? vfy.items(pr && pr.verify, pr && pr.work ? Object.assign({}, opt, { work: true, targets: pr.targets }) : opt) : []; const c = cfg(); const on = c.l4PlanEnabled !== false; const hours = Number(c.observeHours) || 24;
  for (const x of list) if (on && OBSERVE.test(x.text)) Object.assign(x, { when: 'later', observe: true, why: `관찰 항목(효력 시작 뒤 ${hours}시간, 반영 게이트 밖, 열린 일로 판정)` });
  return { items: list, gate: list.filter(x => x.when !== 'later').map(x => x.n), observe: list.filter(x => x.observe).map(x => x.n), hours };
}
// 개선안 20261126163555_SELF: 자동 반영 안의 대상에 원본 VM .js 를 부르는 시험(test/t_*.js)을 더한다. 반영 AI 가 동작을 바꿀 때 시험도 같이 고칠 수 있게 한다
//   사례: 20261124232611_SELF(job-runner.js), 20261125005937_SELF(orch-ladder.js) = 시험 파일이 대상 밖이라 반영 실패. 끄기 = harness.json orch.autoTestTargets false
/** targets 의 tools/VibeManager/<이름>.js 를 따옴표나 / 뒤 이름으로 부르는 test/t_*.js 목록(저장소 기준 경로, 정렬) */
function testTargetsFor(targets) {
  if (cfg().autoTestTargets === false) return [];
  const rel = (targets || []).map(pt.norm);
  const bases = [...new Set(rel.map(t => /^tools\/VibeManager\/([^/]+)\.js$/i.exec(t)).filter(Boolean).map(m => m[1]))];
  if (!bases.length) return [];
  const tdir = path.join(P().root, 'tools', 'VibeManager', 'test'); let names = [];
  try { names = fs.readdirSync(tdir).filter(f => /^t_.+\.js$/i.test(f)).sort(); } catch { return []; }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const res = bases.map(b => new RegExp(`['"\`/]${esc(b)}(?:\\.js)?['"\`]`));
  const have = new Set(rel.map(t => t.toLowerCase())); const out = [];
  for (const n of names) {
    const r = `tools/VibeManager/test/${n}`; if (have.has(r.toLowerCase())) continue;
    let s = ''; try { s = fs.readFileSync(path.join(tdir, n), 'utf8'); } catch { continue; }
    if (res.some(re => re.test(s))) out.push(r);
  }
  return out;
}
/** pr.targets 끝에 시험 파일을 더하고 pr.testsAdded 에 남긴다. 반환 = 더한 목록 */
function addTestTargets(pr) {
  let more = []; try { more = testTargetsFor(pr.targets); } catch (ex) { errlog.note('orch-improve', 'testTargets', ex); }
  if (more.length) { pr.targets = [...(pr.targets || []), ...more]; pr.testsAdded = [...new Set([...(pr.testsAdded || []), ...more])]; }
  return more;
}
// 2026-12-10 사용자 지시 '점검, 보완을 유기적으로 연결. 한군데에서 보완하면 다른 곳에서는 보완할 필요가 없음':
//   ① 등록 때 다른 출처가 올린 열린 안 중 같은 대상 파일(시험, 기록 문서 뺌)을 고치고 제목이 비슷하면(낱말 겹침 orch.dupSimilar, 기본 0.8) 새 안을 만들지 않고 그 안 이력에 출처와 근거를 붙임
//   ② 반영 때 이 안을 만든 뒤 같은 파일에 먼저 반영된 안 목록을 주고, 이미 해결됐으면 고치지 않고 그 안으로 대체(resolved_by)
const linkT = t => pt.norm(String(t || '')).toLowerCase().replace(/\s*\(.*$/, '');
const linkSkip = t => /(^|\/)test\/|changelog\.md$|worklog\.md$|^doc\/verify\/_(engine_master|checker_defects)\.md$/.test(t);
const realTargets = p => [...new Set((p && p.targets || []).map(linkT).filter(t => t && !linkSkip(t)))];
const words = s => new Set(String(s || '').toLowerCase().split(/[^a-z0-9가-힣_.\-]+/).filter(w => w.length >= 2 || /\d/.test(w))); // 숫자 유지(D2, D3, 화면 ID 가 다르면 다른 안)
function titleSim(a, b) { const A = words(a), B = words(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return 2 * n / (A.size + B.size); }
// 개선안 20261211160454_SELF: 같은 출처라도 다른 시각에 올라온 안은 비교함. 비교에서 빼는 것 =
//   ① 같은 등록 호출에서 함께 나눈 안(addCall: 한 번의 동기 실행에서 등록한 id. 실행이 끝나면 비움) ② 지금 반영 중인 안(AI 가 이미 고치는 중이라 근거를 더해도 쓰이지 않음)
//   ③ L4 단계 하위 안(제목이 '단계 N' 숫자만 다름). 후속 항목(FU)은 출처와 상관없이 부모 안에 붙이지 않음(등록 때 부모의 저장 상태가 applying 임)
//   제목에 '<열린 안 id> 와 같음' 이 있으면 대상, 제목 겹침과 상관없이 그 안에 붙임
let addCall = null;
function noteAddCall(id) { if (!addCall) { addCall = new Set(); setImmediate(() => { addCall = null; }); } addCall.add(id); }
const sameIdsIn = t => [...String(t || '').matchAll(/(\d{14}_[A-Z]+(?:_\d+)?)\s*(?:와|과)\s*같음/g)].map(m => m[1]);
/** 같은 대상 파일을 고치는 열린 안 중 제목이 비슷한 안. 없으면 null */
function similarOpen(o, source) {
  const th = Number(cfg().dupSimilar != null ? cfg().dupSimilar : 0.8); if (!(th > 0)) return null; const tg = realTargets(o);
  const key = String(o.selfKey || ''); const up = (/^FU\|(\d{14}_[A-Z]+(?:_\d+)?)/.exec(key) || [])[1] || ''; const open = list().filter(x => /^(pending|approved|applying)$/.test(x.status) && x.id !== up);
  { const ids = o.check === 'BQ' ? [] : sameIdsIn(o.title); const x = ids.length ? open.find(q => ids.includes(q.id)) : null; if (x) return { p: x, s: titleSim(o.title, x.title) }; }
  if (!tg.length) return null; const together = x => x.status === 'applying' || /^L4plan\|/.test(key) || !!(addCall && addCall.has(x.id));
  let best = null; for (const x of open) { if (source && x.source === source && together(x)) continue; if (isDone(x)) continue; /* 개선안 20261217111246_SELF: 소스로 이미 반영된 안에는 붙이지 않음 */ if (!realTargets(x).some(t => tg.includes(t))) continue; const s = titleSim(o.title, x.title); if (s >= th && (!best || s > best.s)) best = { p: x, s }; }
  return best;
}
// 개선안 20261211160454_SELF: 이미 해결된 안(resolved_by)이 시험, 주석만 바꿨으면 그 변경은 남기고 먼저 반영된 안으로 대체함
const codeOnly = (f, s) => { const re = /\.(js|ts|tsx)$/i.test(f) ? /^\s*(\/\/.*)?$/ : /\.(py|ps1)$/i.test(f) ? /^\s*(#.*)?$/ : null; return re ? s.split(/\r?\n/).filter(l => !re.test(l)).join('\n') : s; };
/** 바뀐 파일이 시험(test/)이거나, 반영 전 사본(snapDir/files)과 견줘 줄 전체가 주석인 줄과 빈 줄만 다르면 true. 파일이 없거나 사본이 없으면 false */
function testOrCommentOnly(snapDir, files) {
  const root = P().root; const rootL = `${tlc(root)}/`; const rel = [...new Set((files || []).map(f => { const k = pt.norm(String(f || '')); return tlc(k).startsWith(rootL) ? k.slice(rootL.length) : k; }).filter(Boolean))];
  return rel.length > 0 && rel.every(f => { if (/(^|\/)test\//i.test(f)) return true; try { return codeOnly(f, fs.readFileSync(path.join(root, f), 'utf8')) === codeOnly(f, fs.readFileSync(path.join(snapDir, 'files', f), 'utf8')); } catch { return false; } });
}
/** 반영 결과의 resolved_by(글, 목록) 중 앞선 반영 목록에 있는 첫 id. 시험, 주석만 바꾼 반영이 아니면 '' */
function dupEndOf(pr, out, snapDir, files) {
  const ids = String(JSON.stringify((out && out.resolved_by) || '')).match(/\d{14}_[A-Z]+(?:_\d+)?/g) || []; if (!ids.length) return '';
  const L = laterOnSame(pr); const hit = ids.find(i => L.some(x => x.id === i)); return hit && testOrCommentOnly(snapDir, files) ? hit : '';
}
/** 개선안 20261209194954_SELF: 이미 해결된 안(resolved_by)에서 AI 가 쓴 파일. 다른 작업이 바꾼 파일과 검사 명령이 쓴 파일(문장 규칙 csv 등)은 세지 않음.
 *  실례 20261210024620_INC: orch-usercheck.js.style.csv 1개 때문에 반영 실패로 가서 AI 진단을 또 부름(12-10 ~ 12-14 같은 종류 17건, 진단 합계 942초) */
function aiWroteOf(cur, out, wrote, set, files) {
  const ai = new Set(((set && set.ai) || []).map(tlc)); const said = (mergeWrote(cur, out, wrote).changed_files || []).filter(f => String(f || '').trim());
  return [...new Set([...said, ...(files || []).filter(f => ai.has(tlc(f)))])];
}
/** 이 안을 만든 뒤 같은 대상 파일에 먼저 반영된 안(최근 7일, 나중에 반영된 순). 자르지 않음. 지시문에 8건만 적는 것은 priorLines 가 함 */
function laterOnSame(pr) {
  const tg = realTargets(pr); if (!tg.length) return []; const since = Math.max(Number(pr.ms) || 0, Date.now() - 7 * 86400000);
  const L = list().filter(x => x.id !== pr.id && x.status === 'applied' && (Number(x.appliedMs) || 0) > since && realTargets(x).some(t => tg.includes(t))).sort((a, b) => (b.appliedMs || 0) - (a.appliedMs || 0));
  // 개선안 20261217111246_SELF: 이 안의 줄을 소스에 넣은 applied 안(doneOf.by)은 7일, 대상 겹침과 상관없이 맨 앞
  try { const d = doneOf(pr); const x = d && d.done && d.by !== '소스' ? get(d.by) : null; if (x && x.status === 'applied') return [x, ...L.filter(y => y.id !== x.id)]; } catch (ex) { errlog.note('orch-improve', 'laterOnSame', ex); }
  return L;
}
/** 개선안 20261209101258_INC: 반영 지시문에 넣을 앞선 반영 줄. 안마다 바뀐 파일(결과 JSON changed_files)을 적고, 이 안의 대상과 겹친 파일을 앞에 둠. 없으면 빈 목록
 *  개선안 20261213193322_SELF: 8건만 적음. 고르는 순서 = 이 안의 글에 id 가 적힌 안, 겹친 대상 파일 수, 최근 반영. 나머지는 id 만 1줄에 적음(판정은 laterOnSame 전체) */
function priorLines(pr) {
  const tg = realTargets(pr); const said = new Set(`${pr.title || ''} ${pr.evidence || ''} ${pr.before_after || ''}`.match(/\d{14}_[A-Z]+(?:_\d+)?/g) || []);
  const all = laterOnSame(pr).map(x => ({ x, said: said.has(x.id) ? 1 : 0, n: realTargets(x).filter(t => tg.includes(t)).length })).sort((a, b) => b.said - a.said || b.n - a.n || (b.x.appliedMs || 0) - (a.x.appliedMs || 0)).map(o => o.x);
  const L = all.slice(0, 8), rest = all.slice(8); if (!L.length) return coLines(pr); /* 개선안 20261217012016_INC: 앞선 반영이 없어도 같은 파일 대기 안 목록을 붙임 */ const rootL = `${pt.norm(P().root).toLowerCase().replace(/\/$/, '')}/`;
  const rel = f => { const k = pt.norm(String(f)); return k.toLowerCase().startsWith(rootL) ? k.slice(rootL.length) : k; }; const hit = f => (tg.includes(linkT(f)) ? 0 : 1);
  const head = a => `${a.slice(0, 4).join(', ')}${a.length > 4 ? ` 외 ${a.length - 4}개` : ''}`;
  const what = x => { const c = x.result && Array.isArray(x.result.changed_files) ? x.result.changed_files : null; if (!c) return `바뀐 파일 미확인, 대상 ${head(realTargets(x).sort((a, b) => hit(a) - hit(b)))}`;
    const f = [...new Set(c.filter(v => String(v || '').trim()).map(rel))].sort((a, b) => hit(a) - hit(b)); return f.length ? `바뀐 파일 ${head(f)}` : '바뀐 파일 없음(이미 들어 있던 변경을 검증만 함)'; };
  return ['이 안을 만든 뒤 같은 대상 파일에 먼저 반영된 안(고치기 전에 이 안의 대상과 겹치는 바뀐 파일을 먼저 읽어 before_after 가 이미 들어 있는지 확인):',
    ...L.map(x => `- 앞선 반영 ${x.id}: ${what(x)} · ${String(x.title || '').slice(0, 140)}`),
    ...(rest.length ? [`그 밖의 앞선 반영 ${rest.length}건: ${rest.map(x => x.id).join(', ')}`] : []),
    '이미 해결됐으면 고치지 말고 resolved_by 에 그 안 id, applied 를 false, already_applied 를 false 로 내고 note 에 해결된 근거(파일:줄)를 적는다. 일부만 해결됐으면 남은 부분만 고친다.',
    ...coLines(pr)];
}
// 개선안 20261212120854_INC: 먼저 반영된 안으로 해결됐는지 확인하는 세션이 같은 실제 대상 파일의 대기 안도 함께 확인해 한 번에 닫음
//   실례 12-12 11:49~12:03 20261204233547_SELF 로 대체된 안 7건이 1건마다 세션을 띄움(6개 세션 1,654,470 토큰, 편집 0건)
const CO_MAX = 10; const coOffered = new Map(); // 반영 id → 지시문에 넣은 대기 안 id 목록
/** 이 안과 실제 대상 파일이 겹치는 대기(pending) 안. 겹친 파일 수, 먼저 만든 순으로 10건
 *  개선안 20261217012016_INC: 먼저 반영된 안이 없어도 고름(이 안의 반영으로 해결될 수 있음). 같은 병렬 묶음 안은 뺌(applying, approved 는 상태로 빠짐) */
function coPending(pr) {
  const tg = realTargets(pr); if (!tg.length) return []; const wave = new Set(liveCtx ? liveCtx.ids : []);
  return list().filter(x => x.id !== pr.id && x.status === 'pending' && !wave.has(x.id) && !isDone(x) && realTargets(x).some(t => tg.includes(t))) /* 개선안 20261217111246_SELF: 소스로 이미 반영된 안은 타이머(trimDoneFix)가 닫음 */
    .map(x => ({ x, n: realTargets(x).filter(t => tg.includes(t)).length })).sort((a, b) => b.n - a.n || (Number(a.x.ms) || 0) - (Number(b.x.ms) || 0)).slice(0, CO_MAX).map(o => o.x);
}
function coLines(pr) {
  const C = coPending(pr); coOffered.set(pr.id, C.map(x => x.id)); if (!C.length) return [];
  const cut = (s, n) => String(s || '').replace(/\s+/g, ' ').slice(0, n);
  return ['같은 대상 파일의 대기 안(이 안과 함께 확인). 안마다 verify 를 실행하고, 이미 해결된 안만 결과 JSON 의 "also_resolved": [{ "id", "resolved_by": "그 안을 해결한 안 id", "verify_result": "실행한 명령과 출력", "note": "해결 근거 파일:줄" }] 로 적는다. 먼저 반영된 안으로 해결됐으면 resolved_by 에 그 안 id 를 적는다. 해결되지 않았거나 확인하지 못한 안은 적지 않는다. 이 대기 안의 대상 파일은 이 안의 범위 밖이면 고치지 않는다.',
    `이 안(${pr.id})을 반영한 뒤 그 대기 안의 before_after 가 들어 있으면 resolved_by 에 이 안 id(${pr.id})를 적는다. 이 안이 반영 완료로 확정될 때만 그 대기 안을 대체 처리하고, 되돌리거나 실패하면 대기 그대로 둔다.`,
    ...C.map(x => { const ls = laterOnSame(x).slice(0, 5).map(y => y.id); return `- 대기 안 ${x.id}: ${cut(x.title, 140)} · 근거 ${cut(x.evidence, 300)} · 전후 ${cut(x.before_after, 300)} · verify ${cut(x.verify, 300)} · 먼저 반영된 안 ${ls.length ? ls.join(', ') : '없음'}`; })];
}
/** also_resolved 중 조건(넣어 준 목록 안, 상태 pending, resolved_by 가 그 안의 laterOnSame 에 있음, verify_result, note 있음)이 맞는 안만 superseded. 닫은 id 목록 */
function alsoResolve(pr, out, offered) {
  const arr = out && Array.isArray(out.also_resolved) ? out.also_resolved : []; const ok = new Set(offered || coOffered.get(pr.id) || []); const done = [];
  for (const a of arr) {
    if (!a || typeof a !== 'object') continue; const id = String(a.id || '').trim(); const rb = String(a.resolved_by || '').trim();
    const vr = String(a.verify_result || '').trim(); const nt = String(a.note || '').trim(); if (!id || !ok.has(id) || !rb || !vr || !nt || done.includes(id)) continue;
    const x = get(id); if (!x || x.status !== 'pending') continue;
    { const d = (() => { try { return doneOf(x); } catch { return null; } })(); if (d && d.done) { x.status = 'superseded'; x.supersededBy = d.by !== '소스' ? d.by : rb; delete x.applyBy; delete x.approvedWait; log(x, 'VMO', `반영 중인 안 ${pr.id} 의 세션이 함께 확인, 반영 뒤 있어야 할 줄이 소스에 있음(${probeAt(d)}). 확인 ${vr.slice(0, 300)}`); save(x); done.push(id); continue; } } // 개선안 20261217111246_SELF
    // 개선안 20261217012016_INC: resolved_by 가 지금 반영 중인 안이면 그 안이 applied 로 확정될 때까지 보관(coSettle)
    if (rb === pr.id && !laterOnSame(x).some(y => y.id === rb)) { const w = pr.coResolveWait = pr.coResolveWait || []; if (out.applied === true && !w.some(o => o.id === id)) w.push({ id, vr: vr.slice(0, 300), note: nt.slice(0, 200) }); continue; }
    if (!laterOnSame(x).some(y => y.id === rb)) continue;
    x.status = 'superseded'; x.supersededBy = rb; delete x.applyBy; delete x.approvedWait;
    log(x, 'VMO', `반영 중인 안 ${pr.id} 의 세션이 함께 확인: 먼저 반영된 같은 파일 안 ${rb} 으로 이미 해결됨. 확인 ${vr.slice(0, 300)} · 근거 ${nt.slice(0, 200)}`); save(x); done.push(id);
  }
  coOffered.delete(pr.id); return done;
}
/** 개선안 20261217012016_INC: 반영 안 c 의 coResolveWait(이 안으로 해결된다고 확인된 대기 안) 정리. ok = c 가 applied 로 확정(묶음 끝 게이트 통과 포함) → 대기 안 superseded, 아니면 버림. 닫은 id 목록 */
function coSettle(c, ok) {
  const w = c && Array.isArray(c.coResolveWait) ? c.coResolveWait : []; if (c) delete c.coResolveWait; if (!ok || !w.length) return [];
  const done = [];
  for (const o of w) {
    const x = get(o.id); if (!x || x.status !== 'pending') continue;
    x.status = 'superseded'; x.supersededBy = c.id; delete x.applyBy; delete x.approvedWait;
    log(x, 'VMO', `같은 파일 안 ${c.id} 의 반영 세션이 함께 확인: ${c.id} 반영으로 해결됨(반영 완료 확정 뒤 대체). 확인 ${o.vr} · 근거 ${o.note}`); save(x); done.push(o.id);
  }
  if (done.length) log(c, 'VMO', `이 안의 반영으로 해결된 같은 대상 파일 대기 안 ${done.length}건 대체 처리: ${done.join(', ')}`);
  return done;
}
// 개선안 20261214183016_SELF: 안 작성 뒤 나온 사용자 지시를 반영 지시문에 넣고, 전제가 없어진 안은 근거를 코드로 확인해 첫 반영에서 반려로 끝냄
//   실례 20261204213557_SELF: 12-07 지시 R494 와 충돌해 편집 0건인데 병렬 반영, 단독 반영, 실패 진단까지 150초, 2.39 USD
const RULES_REL = 'tools/VibeManager/user_rules.json'; const RULE_LINES = 40;
const ruleMs = r => Date.parse(String((r && r.at) || '').trim().replace(' ', 'T')) || 0;
/** 이 안을 만든 뒤 나온 사용자 지시(status active, scope 에 시험 아닌 대상 파일 이름이 있음). 나중 지시가 앞. 원장을 못 읽으면 빈 목록 */
function laterRules(pr) {
  const since = Number(pr && pr.ms) || 0; const names = [...new Set(realTargets(pr).map(t => t.split('/').pop()).filter(n => /\.[a-z0-9]+$/.test(n)))]; if (!since || !names.length) return [];
  let items; try { const s = fs.readFileSync(path.join(P().root, RULES_REL), 'utf8'); items = JSON.parse(s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s).items; if (!Array.isArray(items)) throw new Error('user_rules.json 형식 오류'); } catch (ex) { errlog.note('orch-improve', 'laterRules', ex); return []; }
  const res = names.map(n => new RegExp(`(^|[^\\w.-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-]|\\.\\w)`, 'i')); // 이름 전체가 같을 때만(improve.js 는 orch-improve.js 와 다름)
  return items.filter(r => r && r.status === 'active' && ruleMs(r) > since && res.some(re => re.test(String(r.scope || '')))).sort((a, b) => ruleMs(b) - ruleMs(a));
}
/** 반영 지시문에 넣을 사용자 지시 줄과 obsolete 칸 안내 */
function ruleLines(pr) {
  const L = laterRules(pr); const more = L.length - RULE_LINES;
  return [...(L.length ? [`이 안을 만든 뒤 나온 사용자 지시 ${L.length}건(같은 대상 파일, 원장 ${RULES_REL}). 이 지시와 어긋나게 고치지 않는다:`,
    ...L.slice(0, RULE_LINES).map(r => `- ${r.id}, ${r.at}, ${String(r.rule || '').replace(/\s+/g, ' ')}`),
    ...(more > 0 ? [`최근 ${RULE_LINES}건만 적음. 뺀 지시 ${more}건은 ${RULES_REL} 에서 scope 로 찾아 확인한다.`] : [])] : []),
  '안 전체가 이 안을 만든 뒤 나온 사용자 지시와 충돌하거나, 고치려던 대상 개선안이 이미 반영 완료돼 할 일이 없으면 파일을 고치지 말고 applied 를 false 로, obsolete 에 { "ref": "사용자 지시 번호(R숫자) 또는 반영 완료된 대상 개선안 id", "why": "근거(파일:줄)" } 를 적는다. 일부만 충돌하면 obsolete 를 쓰지 않고 남은 부분을 반영한다. 해당 없으면 obsolete 는 null 로 둔다.'];
}
/** 결과 JSON 의 obsolete.ref 를 원장과 개선안 기록으로 확인. 반환 { ref, text } 또는 null(종전 경로)
 *  지시 번호 = laterRules 전체 목록에 있고, 그 지시 뒤에 사람이 승인한 안이 아님 · 개선안 id = 이 안을 만든 뒤 반영 완료됐고 이 안의 targets 에 그 안의 json 이 있음 */
function obsoleteOf(pr, cur, out) {
  const o = out && out.obsolete; const ref = String((o && typeof o === 'object' && o.ref) || ''); if (!ref) return null; const held = heldBy(cur);
  const ids = ref.match(/\bR\d+\b/g) || []; const R = ids.length ? laterRules(pr) : [];
  for (const id of ids) { const r = R.find(x => x.id === id); if (r && !(held && Number(held.ms) > ruleMs(r))) return { ref: id, text: `안 작성 뒤 나온 사용자 지시 ${id}(${r.at}) 와 충돌: ${String(r.rule || '').slice(0, 160)}` }; }
  const tg = (pr.targets || []).map(linkT);
  for (const id of ref.match(/\d{14}_[A-Z]+(?:_\d+)?/g) || []) { const x = get(id); if (x && x.status === 'applied' && appliedMsOf(x) > (Number(pr.ms) || 0) && tg.some(t => t.endsWith(`proposals/${id.toLowerCase()}.json`))) return { ref: id, text: `대상 개선안 ${id} 이 안 작성 뒤 이미 반영 완료됨` }; }
  return null;
}
// 개선안 20261212213341_SELF: 바꿀 내용 없이 열린 안을 기다리라고만 적은 안은 등록하지 않고 그 안에 붙임(실례 20261210173950_INC, 20261210174116_INC, 20261210203209_INC = 반영 4회, 재진단 2회)
/** before_after 에 독립된 문장 '새 변경 없음'이 있고 변경 전후 표기('전:', '후:', '→')가 없으면, 본문에 적힌 열린 안(pending, approved, applying) 중 시험 파일이 아닌 대상이 겹치는 안을 적힌 순서로 반환. 없으면 빈 목록 */
function waitOnlyOf(o) {
  const t = String((o && o.before_after) || ''); if (/[전후]\s*[:：]|→/.test(t) || !t.split(/[.!?]\s+|[\r\n]+/).some(x => x.trim().replace(/[.!?]+$/, '').trim() === '새 변경 없음')) return [];
  const tg = realTargets(o); if (!tg.length) return []; const ids = [...new Set(t.match(/\d{14}_[A-Z]+(?:_\d+)?/g) || [])];
  return ids.map(get).filter(x => x && /^(pending|approved|applying)$/.test(x.status) && !isDone(x) && realTargets(x).some(v => tg.includes(v))); // 개선안 20261217111246_SELF: 소스로 이미 반영된 안은 기다릴 대상 아님
}
// 개선안 20261212215619_SELF: 올린 쪽이 '같은 안'이라고 적은 안(dupOf, '<id> 와 같음')은 등록 때 원래 안에 근거만 더하고, 이미 등록된 것은 반영 때 AI 호출 전에 대체함
//   실례 20261211184853_SELF(dupOf 20261210202522_INC), 20261210203209_INC = 원래 안이 먼저 반영된 뒤 게이트와 Claude 를 다시 부르고 반영 실패로 남음
const DUP_ID = /(\d{14}_[A-Z]+(?:_\d+)?)/;
const DUP_BODY = [/^(?:대기 안\s*)?(\d{14}_[A-Z]+(?:_\d+)?)\s*(?:의 before_after\s*)?(?:와|과)\s*같음\.?$/, /^대기 안\s*(\d{14}_[A-Z]+(?:_\d+)?)\s*(?:을|를) 반영하면 됨\.\s*새 변경 없음\.?$/];
const DUP_TITLE = /\((?:대기 안\s*)?(\d{14}_[A-Z]+(?:_\d+)?)\s*(?:와|과)\s*같음\)\s*$/;
/** 안에 적힌 원래 안 id: dupOf → before_after 전체가 같음 문구 → 제목 끝 괄호. before_after 에 다른 내용이 더 있으면 그 글은 보지 않음. 없으면 '' */
function declaredId(o) {
  const d = String((o && o.dupOf) || '').trim(); if (d) return (DUP_ID.exec(d) || [])[1] || '';
  const b = String((o && o.before_after) || '').trim(); for (const re of DUP_BODY) { const m = re.exec(b); if (m) return m[1]; }
  return (DUP_TITLE.exec(String((o && o.title) || '')) || [])[1] || '';
}
const DUP_OPEN = /^(pending|approved|applying|apply-failed)$/;
/** 같은 안이라고 적힌 원래 안. 대체된 안은 supersededBy 를 따라감. 시험 파일이 아닌 대상이 1개 이상 겹쳐야 함.
 *  null = 표시 없음, 없는 id, 자기 자신, 대상 안 겹침, 후속 안(FU)의 부모, 고친 안(sig '#r<n>')이 가리킨 반영 실패 안(원래 안이 자기 자신으로 대체되는 것을 막음), BATCH JOB 요청이 다시 올린 안(check BQ) */
function declaredDup(o) {
  if (!o || o.check === 'BQ') return null; if (isDone(o)) return null; /* 개선안 20261217111246_SELF: 이 안이 소스로 이미 반영됨 = endDone 이 닫음 */ const id = declaredId(o); if (!id) return null;
  let x = get(id); const seen = new Set(); while (x && x.status === 'superseded' && x.supersededBy && !seen.has(x.id)) { seen.add(x.id); x = get(x.supersededBy); }
  if (!x || x.id === o.id || x.status === 'superseded') return null;
  if (String(o.selfKey || '') === `FU|${x.id}` || (x.status === 'apply-failed' && /#r\d+$/.test(String(o.sig || '')))) return null;
  const tg = realTargets(o); return realTargets(x).some(t => tg.includes(t)) ? x : null;
}
/** 원래 안 x 의 이력에 같은 안의 출처, 제목, 근거를 더하고 사건 담당을 이음 */
function noteDeclared(x, o, from) {
  log(x, 'VMO', `이 안과 같다고 적은 안(${from}). 새 안 대신 이 안에 붙임: ${String(o.title || '').slice(0, 160)}${o.evidence ? ` · 근거 ${String(o.evidence).slice(0, 300)}` : ''}${o.incident ? ` · 사건 ${o.incident}` : ''}`); save(x); linkDupIncident(o, x);
}
// 개선안 20261217111246_SELF: 이미 반영됐는지를 소스로 판정하는 함수 1개. 안의 doneProbe [{ file, has }] = 반영 뒤 그 파일에 있어야 할 줄 글
//   등록(add), 반영 전(approveHeld endDone), 타이머(trimDoneFix)와 similarOpen, laterOnSame, coPending, alsoResolve, waitOnlyOf, endDeclared 가 같이 씀. doneProbe 없는 옛 안 = null(종전 판정)
const probesOf = pr => (pr && Array.isArray(pr.doneProbe) ? pr.doneProbe : []).filter(q => q && typeof q === 'object' && String(q.file || '').trim() && String(q.has || '').trim());
/** 반환 null(probe 없음) 또는 { done, part, hit: [{ file, has, line }], miss: [{ file, has }], by }. by = done 일 때 그 줄을 넣은 applied 안 id, 못 찾으면 '소스'. o = { root, list }(시험용) */
function doneOf(pr, o) {
  const ps = probesOf(pr); if (!ps.length) return null; const root = (o && o.root) || P().root; const hit = [], miss = [];
  for (const q of ps) { const f = String(q.file).trim(), h = String(q.has); let s = ''; try { s = fs.readFileSync(path.isAbsolute(f) ? f : path.join(root, f), 'utf8'); } catch { s = ''; } const i = s ? s.indexOf(h) : -1; if (i < 0) miss.push({ file: f, has: h }); else hit.push({ file: f, has: h, line: s.slice(0, i).split('\n').length }); }
  let by = '';
  if (!miss.length) {
    const L = (() => { try { return ((o && o.list) || list)(); } catch { return []; } })().filter(x => x && x.id !== pr.id && x.status === 'applied');
    const same = x => probesOf(x).some(q => hit.some(h => tlc(pt.norm(q.file)) === tlc(pt.norm(h.file)) && q.has === h.has));
    const wrote = x => (Number(x.appliedMs) || 0) > (Number(pr.ms) || 0) && x.result && Array.isArray(x.result.changed_files) && x.result.changed_files.some(c => hit.some(h => tlc(pt.norm(String(c))).endsWith(tlc(pt.norm(h.file)))));
    const x = L.find(same) || L.filter(wrote).sort((a, b) => (b.appliedMs || 0) - (a.appliedMs || 0))[0]; by = x ? x.id : '소스';
  }
  return { done: !miss.length, part: hit.length > 0 && miss.length > 0, hit, miss, by };
}
const isDone = x => { try { const d = doneOf(x); return !!(d && d.done); } catch (ex) { errlog.note('orch-improve', 'doneOf', ex); return false; } };
const probeAt = d => d.hit.map(h => `${h.file}:${h.line}`).join(', ');
/** 반영 준비 확인: probe 전부가 소스에 있으면 AI 호출 없이 superseded 로 닫음. 해당 없으면 null */
function endDone(pr, by) {
  const d = (() => { try { return doneOf(pr); } catch (ex) { errlog.note('orch-improve', 'endDone', ex); return null; } })(); if (!d || !d.done) return null;
  pr.status = 'superseded'; if (d.by !== '소스') pr.supersededBy = d.by; delete pr.applyBy; delete pr.approvedWait;
  log(pr, 'VMO', `반영 전 확인: 반영 뒤 있어야 할 줄이 소스에 이미 있음(${probeAt(d)}). ${d.by === '소스' ? '넣은 안 미확인' : `넣은 안 ${d.by}`}. 게이트, AI 호출 없이 대체${isAutoBy(by) ? '' : `. 승인한 쪽 ${by || '사용자'}`}`, { doneProbe: { by: d.by, at: probeAt(d) } });
  try { require('./orch-batch').releaseHeld(pr, { add, get, save }); } catch (ex) { errlog.note('orch-improve', 'endDone', ex); }
  save(pr); planRelease(); agent.say('end', { id: pr.id, ok: true, text: `이미 반영된 줄 확인, 대체. ${pr.title}` }); return { ok: true, status: pr.status, resolvedBy: d.by, done: true };
}
/** 반영 지시문 줄: probe 가 일부만 있으면 있는 줄과 남은 줄을 적음. 해당 없으면 빈 목록 */
function doneLines(pr) {
  let d = null; try { d = doneOf(pr); } catch (ex) { errlog.note('orch-improve', 'doneLines', ex); } if (!d || !d.part) return [];
  return [`[이미 들어간 줄] 반영 뒤 있어야 할 줄 중 ${d.hit.length}개가 소스에 이미 있음(${probeAt(d)}). 그 부분은 고치지 않고 남은 ${d.miss.length}개만 고친다: ${d.miss.map(m => `${m.file} '${String(m.has).slice(0, 120)}'`).join(', ')}`];
}
/** 이미 등록된 같은 안을 게이트, Claude 호출 없이 대체함. 원래 안이 이 안을 만든 뒤 반영됐거나 아직 열려 있을 때만. 해당 없으면 null */
function endDeclared(pr, by) {
  const x = declaredDup(pr); if (!x) return null; const done = (x.status === 'applied' && appliedMsOf(x) > (Number(pr.ms) || 0)) || (DUP_OPEN.test(x.status) && isDone(x)); if (!done && !DUP_OPEN.test(x.status)) return null;
  if (!done) noteDeclared(x, pr, `반영 차례에서 확인, ${pr.id}, 출처 ${pr.source || '-'}`);
  pr.status = 'superseded'; pr.supersededBy = x.id; delete pr.applyBy; delete pr.approvedWait;
  log(pr, 'VMO', `같은 안으로 적힌 원래 안 ${x.id}(${STATUS_KO[x.status] || x.status}) 으로 대체. 게이트, AI 호출 없음${isAutoBy(by) ? '' : `. 승인한 쪽 ${by || '사용자'}`}`);
  try { require('./orch-batch').releaseHeld(pr, { add, get, save }); } catch (ex) { errlog.note('orch-improve', 'followups', ex); }
  save(pr); planRelease(); agent.say('end', { id: pr.id, ok: true, text: `같은 안 ${x.id} 으로 대체. ${pr.title}` }); return { ok: true, status: pr.status, resolvedBy: x.id };
}
/** 새 안 대신 열린 안 x 에 붙일 때, 사건에 담당이 없으면 그 안을 담당으로 적음 */
function linkDupIncident(o, x) {
  try { if (o.incident) { const w = require('./orch-watch'); const inc = w.get(o.incident); if (inc && !inc.handler) w.update(o.incident, { handler: { by: 'autoapply', ref: x.id, at: nowLocal() }, progressAt: nowLocal() }, { what: `같은 문제를 다루는 개선안 ${x.id} 에 붙임` }); } } catch (ex) { errlog.note('orch-improve', 'similarLink', ex); }
}
/** 개선안 20261212190723_SELF: 같은 서명(dup), 비슷한 안(similar)으로 새 안 대신 x 에 붙일 때 x 가 pending, approved, applying 이면
 *  새 입력의 incident, selfKey 로 linkIncidents 를 불러 사건 handler.ref 에 x.id 를 적음. applied, rejected 안에는 잇지 않음. 반환 = 이은 사건 id 목록 */
function linkOpenDup(o, x, source) {
  if (!x || !/^(pending|approved|applying)$/.test(String(x.status || ''))) return [];
  try { return linkIncidents({ id: x.id, source: source || x.source, incident: o.incident || '', selfKey: String(o.selfKey || ''), sig: x.sig || '', evidence: String(o.evidence || '') }); } catch (ex) { errlog.note('orch-improve', 'linkOpenDup', ex); return []; }
}
function add(o, source) {
  const sig = normSig(o.sig || o.title);
  const dup = list().find(x => normSig(x.sig || x.title) === sig && /^(pending|approved|applying|applied|rejected)$/.test(x.status));
  if (dup) { linkOpenDup(o, dup, source); return { dup: dup.id, status: dup.status }; }
  { const wo = waitOnlyOf(o); if (wo.length) {
    for (const x of wo) { log(x, 'VMO', `바꿀 내용 없이 이 안을 기다린다고 적은 안을 ${source || '-'} 이(가) 올림. 새 안 대신 이 안에 붙임: ${String(o.title || '').slice(0, 160)}${o.evidence ? ` · 근거 ${String(o.evidence).slice(0, 300)}` : ''}${o.incident ? ` · 사건 ${o.incident}` : ''}`); save(x); }
    linkDupIncident(o, wo[0]); return { dup: wo[0].id, status: wo[0].status, waitOnly: true }; } }
  { const x = declaredDup(o); if (x && DUP_OPEN.test(x.status)) { noteDeclared(x, o, `출처 ${source || '-'}`); return { dup: x.id, status: x.status, declared: true }; } } // 개선안 20261212215619_SELF
  { const sm = similarOpen(o, source); if (sm) { const x = get(sm.p.id) || sm.p; log(x, 'VMO', `같은 파일, 비슷한 문제를 ${source || '-'} 이(가) 다시 올림(제목 겹침 ${sm.s.toFixed(2)}). 새 안 대신 이 안에 붙임: ${String(o.title || '').slice(0, 160)}${o.evidence ? ` · 근거 ${String(o.evidence).slice(0, 300)}` : ''}`); save(x); if (/^(pending|approved|applying)$/.test(String(x.status || ''))) linkOpenDup(o, x, source); else if (!/^(applied|rejected)$/.test(String(x.status || ''))) linkDupIncident(o, x); return { dup: x.id, status: x.status, similar: Number(sm.s.toFixed(2)) }; } }
  const sfx = source === 'review' ? 'REVIEW' : source === 'self' ? 'SELF' : source === 'vision' ? 'VISION' : 'INC'; // VISION = 큰 그림 점검(orch-vision.js) · 사용자 승인 뒤 반영 // SELF = VM 자가진단(orch-selfcheck.js)이 올린 개선안
  let id = `${stamp()}_${sfx}`; let n = 1; while (fs.existsSync(path.join(propDir(), `${id}.json`))) id = `${stamp()}_${sfx}_${++n}`;
  const pr = { id, at: nowLocal(), ms: Date.now(), source, status: 'pending', sig, title: String(o.title || '').slice(0, 200), evidence: o.evidence || '', targets: Array.isArray(o.targets) ? o.targets.map(String) : [], before_after: o.before_after || '', verify: o.verify || '', rollback: o.rollback || '', impact: o.impact === 'core' || o.impact === 'fix' ? o.impact : '', level: /^L[1-4]$/.test(String(o.level || '')) ? String(o.level) : '', levelWhy: String(o.levelWhy || '').slice(0, 300), incident: o.incident || '', screen: o.screen || '', history: [] };
  if (o.work === true && vfy) { if (vfy.isWork(o)) pr.work = true; else pr.history.push({ at: nowLocal(), by: 'VMO', what: '작업 항목(work) 표시를 뺌: 대상이 결과 파일 자리(Doc, _analysis, .vibe) 밖이라 일반 개선안으로 판정' }); } // 개선안 20261205140646_SELF
  Object.assign(pr, pt.fields(o, P().root)); // newFiles(새로 만들 파일), deletes(지울 파일). 0건이면 칸 없음
  { const d = DUP_ID.exec(String(o.dupOf || '')); if (d) pr.dupOf = d[1]; } // 개선안 20261212215619_SELF: 반영 때 원래 안이 먼저 반영됐는지 봄(endDeclared)
  if (o.plain && typeof o.plain === 'object') pr.plain = { what: String(o.plain.what || '').slice(0, 300), risk: String(o.plain.risk || '').slice(0, 300), undo: String(o.plain.undo || '').slice(0, 300) }; // 승인 대상의 업무 말 설명
  { const dp = probesOf(o).slice(0, 20).map(q => ({ file: String(q.file).trim(), has: String(q.has).slice(0, 400) })); if (dp.length) pr.doneProbe = dp; } // 개선안 20261217111246_SELF
  if (source === 'self') { pr.self = true; pr.check = String(o.check || ''); pr.selfKey = String(o.selfKey || ''); }
  // 개선안 20261127102322_SELF(L4 원장 20261126001528_VISION 단계 2): 재발 서명. 정규화 = orch-recursig.js norm(빈 서명 = 저장 안 함)
  //   개선안 20261203133824_SELF: norm 이 null 이고 입력 events 가 있으면 원문 글을 pr.recurSigUnparsed 에 남김(셈과 L4 판정에는 쓰지 않음, 최대 10개, 글마다 200자)
  if (o.recurSig) { try { const rs = require('./orch-recursig').norm(o.recurSig); if (rs) pr.recurSig = rs;
    else if (o.recurSig && Array.isArray(o.recurSig.events) && o.recurSig.events.length) { const raw = [...new Set(o.recurSig.events.map(e => (e && typeof e === 'object' ? JSON.stringify(e) : String(e == null ? '' : e).trim()).slice(0, 200)).filter(Boolean))].slice(0, 10); if (raw.length) pr.recurSigUnparsed = raw; }
  } catch (e) { errlog.note('orch-improve', 'recurSig', e); } }
  // 개선안 20261123122722_SELF: 종류(detector = 감지기 추가, 감시 시작점 · fix = 결함 수정)를 등록 때 저장. 판정 = orch-ladder.js proposalKind
  try { const lad = require('./orch-ladder'); if (lad && typeof lad.proposalKind === 'function') pr.kind = lad.proposalKind(pr); } catch { /* 사다리 모듈 없음: kind 없이 저장, scan() 이 targets 로 판정 */ }
  // 개선안 20261204193557_SELF: 변경 종류(defect, request, propagate, style)를 등록 때 저장. 이력 집계(orch-history.js)가 번호 종류보다 먼저 봄
  try { const ck = require('./orch-history').changeKindOf; if (typeof ck === 'function') pr.changeKind = ck(pr, get); } catch (e) { errlog.note('orch-improve', 'changeKind', e); }
  if (source === 'self' || o.gated) addTestTargets(pr);
  { const d = (() => { try { return doneOf(pr); } catch (ex) { errlog.note('orch-improve', 'addDone', ex); return null; } })(); // 개선안 20261217111246_SELF: 등록 때 이미 소스에 있으면 대기로 두지 않음
    if (d && d.done) { pr.status = 'superseded'; if (d.by !== '소스') pr.supersededBy = d.by; pr.history.push({ at: nowLocal(), by: 'VMO', what: `등록 때 확인: 반영 뒤 있어야 할 줄이 소스에 이미 있음(${probeAt(d)}). ${d.by === '소스' ? '넣은 안 미확인' : `넣은 안 ${d.by}`}. 대기로 두지 않음` }); } }
  save(pr); noteAddCall(id); if (orchEv) orchEv.emit('proposal', { id, title: pr.title, source });
  try { linkIncidents(pr); } catch (ex) { errlog.note('orch-improve', 'linkIncidents', ex); }
  return { id };
}
// 개선안 20261126183041_SELF: 이 개선안이 가리키는 열린 사건(incident 필드, 또는 근거·서명·selfKey 안의 사용자 지적 번호 U<n> 과 사건 sig 'R12|S13|U<n>|')에
//   처리 담당 handler { by, ref: 개선안 id, at } 와 progressAt 을 적는다. U3(orch-usercheck.js vmoCadence)는 이 필드만 읽음. 반환 = 적은 사건 id 목록
// 개선안 20261204085857_INC: 사건 sig 가 'R12|' + selfKey 와 같으면 이음(예: selfKey 'S8|<id>'). 조치 중(acting) 사건도 대상
function linkIncidents(pr) {
  const by = pr.source === 'self' ? 'selfdiag' : pr.source === 'vision' ? 'vision' : pr.source === 'review' ? 'review' : 'agent'; const at = nowLocal(); const text = `${pr.evidence || ''} ${pr.sig || ''} ${pr.selfKey || ''}`; const out = [];
  let incs = []; try { incs = watch.list(400); } catch { incs = []; }
  for (const i of incs) {
    if (!i || !/^(open|need-user|acting)$/.test(String(i.status || ''))) continue;
    const m = /^R12\|S13\|(U\d+)\|/.exec(String(i.sig || '')); const re = m ? new RegExp('(^|[| ,(])' + m[1] + '(?![0-9])') : null;
    const same = !!pr.selfKey && String(i.sig || '') === `R12|${pr.selfKey}`;
    if (i.status === 'acting' && !same) continue; // 개선안 20261212192641_INC: 조치 중 사건은 selfKey 서명이 같을 때만 이음. 조치 중 올린 안이 담당으로 붙으면 승인 대기 사건이 U3 판정에서 빠짐
    if (!(pr.incident && i.id === pr.incident) && !same && !(re && re.test(text))) continue;
    watch.update(i.id, { handler: { by, ref: pr.id, at }, progressAt: at }, null); out.push(i.id);
  }
  return out;
}

// ── 집계(코드) ──
// 개선안 20261210040501_SELF: 창 로드 기록 = 원 파일 activations.jsonl + 최근 ACT_DAYS 일 날짜 파일 activations_<yyyymmdd>.jsonl. 창 로드 전 옛 proc-registry 가 실려 있으면(ledgerFiles 없음) 원 파일만 읽음
const ACT_DAYS = 90;
function activationText() {
  const pr = require('./proc-registry'); const fl = typeof pr.ledgerFiles === 'function' ? pr.ledgerFiles(orchDir(), 'activations', Date.now() - ACT_DAYS * 86400000) : [path.join(orchDir(), 'activations.jsonl')];
  return fl.map(f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } }).join('\n');
}
/** costBase(Map, 선택) = 집계 창 앞 claude.result 의 세션별 마지막 값 { ms, usd } 를 채움(개선안 20261130010106_REVIEW) */
function readEvents(days, costBase) {
  const d = orchDir(); const cut = Date.now() - days * 86400000; const out = [];
  const keepBase = e => { if (!costBase || e.type !== 'claude.result' || !e.session || e.costUsd == null || !(e.ms < cut)) return; const b = costBase.get(e.session); if (!b || e.ms >= b.ms) costBase.set(e.session, { ms: e.ms, usd: e.costUsd }); };
  let files = []; try { files = fs.readdirSync(d).filter(f => /^events(_\d+(_\d+)?)?\.jsonl$/.test(f)).map(f => path.join(d, f)); } catch { }
  for (const f of files) { try { const old = fs.statSync(f).mtimeMs < cut; if (old && !costBase) continue; for (const ln of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { if (!ln.trim() || (old && !ln.includes('claude.result'))) continue; try { const e = JSON.parse(ln); if (e.ms >= cut) out.push(e); else keepBase(e); } catch { } } } catch { } }
  return out.sort((a, b) => a.ms - b.ms);
}
const med = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
// 개선안 20261122130655_REVIEW: 집계를 만든 VM 코드 판. loadedAt = 이 VM 프로세스(pid)의 창 로드 기록, 없으면 마지막 창 로드(.vibe/orch/activations.jsonl).
//   staleFiles = 설치본(.js) 수정 시각이 loadedAt 보다 뒤인 파일(창 다시 로드 전이라 실행 중 코드에 없음). waitingReload = orch-selfcheck.js S8 과 같은 계산
function codeInfo() {
  const acts = []; try { for (const ln of activationText().split(/\r?\n/)) { if (!ln.trim()) continue; try { const a = JSON.parse(ln); if (typeof a.ms === 'number') acts.push(a); } catch { } } } catch { }
  const loads = acts.filter(a => !a.kind && a.pid); const mine = loads.filter(a => a.pid === process.pid).pop(); const act = mine || loads[loads.length - 1] || null;
  const loadedMs = act ? act.ms : 0; const ext = (act && act.extDir) || P().extDir || '';
  let hot = {}; try { const sc = require('./orch-selfcheck'); if (typeof sc.hotLoaded === 'function') hot = sc.hotLoaded() || {}; } catch (ex) { errlog.note('orch-improve', 'hotLoaded', ex); } // 개선안 20261126162524_SELF: 이 프로세스가 설치본 수정 뒤 다시 읽은 모듈은 창 로드 전 코드가 아님
  const staleFiles = []; if (loadedMs && ext) { try { for (const f of fs.readdirSync(ext)) { if (!f.endsWith('.js')) continue; try { const mt = fs.statSync(path.join(ext, f)).mtimeMs; if (mt > loadedMs && !(hot[f] >= Math.floor(mt))) staleFiles.push({ file: f, mtime: nowLocal(Math.round(mt)), mtimeMs: Math.round(mt) }); } catch { } } } catch { } }
  const rw = reloadWait(); // 개선안 20261123000946_VISION: 창 로드 대기 = 효력 시각(effectiveMsOf) 없는 반영 완료 건
  return { loadedAt: loadedMs ? nowLocal(loadedMs) : '', loadedPid: act ? act.pid : null, thisPid: process.pid, extDir: ext, staleFiles, waitingReload: rw.n, waitingOldestAt: rw.oldestAt };
}
// 개선안 20261123000946_VISION(개념 재정립): '반영 완료(파일, appliedMs)'와 '효력 시작(effectiveMs, 실행 중 코드에 실림)'을 나눈다.
//   효력 시각 = needsReload 면 appliedMs 뒤 첫 창 로드(activations.jsonl 의 kind 없는 줄), 아니면 appliedMs. 반영 뒤 창 로드가 없으면 효력 전(null).
//   재발 감시(orch-selfcheck S8), L3 → L4 올림, 관찰 기간(orch-ladder structWatchDays)은 이 시각부터 센다
function loadRows() {
  const out = []; try { for (const ln of activationText().split(/\r?\n/)) { if (!ln.trim()) continue; try { const a = JSON.parse(ln); if (a && !a.kind && Number(a.ms) > 0) out.push(a); } catch { } } } catch { /* 로드 기록 없음 */ }
  return out;
}
const loadTimes = () => loadRows().map(a => Number(a.ms)).sort((a, b) => a - b);
const appliedMsOf = p => Number(p && p.appliedMs) || Date.parse(String((((p && p.history) || []).filter(h => /반영 완료/.test(h.what || '')).pop() || {}).at || '').replace(' ', 'T')) || 0;
/** 효력 시각(ms) 또는 null(효력 전). acts = 창 로드 시각 목록(없으면 activations.jsonl 을 읽음) */
function effectiveMsOf(p, acts) {
  if (!p) return null; const a = appliedMsOf(p); if (!p.needsReload) return a || null;
  if (Number(p.effectiveMs) > 0 && Number(p.effectiveMs) >= a) return Number(p.effectiveMs); // 다시 반영하면 appliedMs 가 새로 잡혀 옛 effectiveMs 는 버림
  const r = (acts || loadTimes()).find(m => m > a); return r || null;
}
/** 효력이 시작된 반영 완료 건에 effectiveMs, effectiveAt 을 적는다. 반환 = 새로 적은 건수 */
function markEffective(acts) {
  const ls = acts || loadTimes(); let n = 0;
  for (const p of list()) {
    if (p.status !== 'applied' || !p.needsReload) continue; const a = appliedMsOf(p);
    if (Number(p.effectiveMs) > 0 && Number(p.effectiveMs) >= a) continue;
    const e = ls.find(m => m > a); if (!e) continue;
    p.effectiveMs = e; p.effectiveAt = nowLocal(e); log(p, 'VMO', `효력 시작: 반영 뒤 첫 창 로드 ${p.effectiveAt}`); save(p); n++;
  }
  return n;
}
/** 창 로드 대기(반영 완료, 효력 전) 건수와 가장 오래된 반영 시각 */
function reloadWait(acts) {
  const ls = acts || loadTimes(); const w = list().filter(p => p.status === 'applied' && p.needsReload && effectiveMsOf(p, ls) == null);
  const oldest = w.reduce((m, p) => { const a = appliedMsOf(p); return a && (!m || a < m) ? a : m; }, 0);
  return { n: w.length, oldestAt: oldest ? nowLocal(oldest) : '', ids: w.map(p => p.id) };
}
// 개선안 20261128230405_REVIEW: Claude 호출을 용도별로 나눔. 열쇠 = source + label 앞 낱말 묶음. 종전 = claude.end 를 한 묶음으로만 더해 어느 용도가 시간을 쓰는지 안 보임
const CLAUDE_PURPOSE = [[/^개선안 반영/, '개선안 반영'], [/^사용자 (지시|지적)/, '사용자 지시'], [/^VM 자가진단/, 'VM 자가진단'], [/^큰 그림 점검/, '큰 그림 점검'], [/컨설팅/, '컨설팅'], [/^(?!R\d+\s)(\S+ )?BATCH/, 'BATCH JOB'], [/진단|^R\d+\s/, '진단']];
// 개선안 20261211215103_REVIEW: label 이 Role 이름(orch-roles.js ROLES 의 ko, en)으로 시작하면 'Role 작업'. 제목에 '진단', '컨설팅'이 들어도 Role 이 먼저. BATCH JOB 은 label 앞(주제 낱말 1개까지)만 봄: 'R12 …: U43 BATCH JOB …' 은 진단 그대로
function isRoleLabel(label) {
  let rs = []; try { rs = require('./orch-roles').ROLES || []; } catch (ex) { errlog.note('orch-improve', 'roleNames', ex); }
  return rs.some(r => [r.ko, r.en].some(n => n && (label === n || label.startsWith(`${n} `))));
}
function claudePurpose(e) {
  const source = String(e.source || e.src || '');
  if (source === 'prompt') return { source, purpose: '프롬프트' };
  if (source === 'chain') return { source, purpose: '체인 단계' };
  const label = String(e.label || '').trim(); if (isRoleLabel(label)) return { source, purpose: 'Role 작업' };
  const hit = CLAUDE_PURPOSE.find(([re]) => re.test(label));
  return { source, purpose: hit ? hit[1] : '그 밖' };
}
/** 용도별 칸에 1건 더함. outcome = 'fail' | 'timedOut' | 그 밖 */
const purposeRow = (map, k, source, purpose) => map[k] || (map[k] = { key: k, source, purpose, n: 0, ms: 0, fail: 0, timedOut: 0, cost: 0, costN: 0 });
const purposeKeyOf = e => { const p = claudePurpose(e); return { k: `${p.source} ${p.purpose}`.trim(), p }; };
function addClaudePurpose(map, e, outcome) {
  const { k, p } = purposeKeyOf(e); const o = purposeRow(map, k, p.source, p.purpose);
  o.n++; o.ms += e.ms_run || 0; if (outcome === 'fail') o.fail++; else if (outcome === 'timedOut') o.timedOut++;
  // 개선안 20261215235349_REVIEW: claude.end costUsd 는 그 이벤트 용도로 더함
  if (e.costUsd != null) { o.cost += e.costUsd; o.costN++; }
}
/** 개선안 20261215235349_REVIEW: 용도별 비용 배분. sessKey = session → 용도 key(claude.start, claude.end 에서 채움), pend = claude.result 비용 [{ session, usd }]
 *  같은 session 의 용도로 더하고, 찾지 못한 비용은 '미확인' 행에 모음 */
function notePurposeSession(sessKey, e) { if (e && e.session) { const { k, p } = purposeKeyOf(e); sessKey.set(e.session, { k, p }); } }
function settlePurposeCost(map, sessKey, pend) {
  for (const c of pend) { const s = c.session && sessKey.get(c.session); const o = s ? purposeRow(map, s.k, s.p.source, s.p.purpose) : purposeRow(map, '미확인', '', '미확인'); o.cost += c.usd; o.costN++; }
}
/** 용도별 행: 소요 시간 큰 순 최대 12행. 비용이 있는 행은 12행 밖이어도 붙임(용도별 costUsd 합계 = claude.costUsd) */
function claudePurposeRows(map) {
  const rows = Object.values(map).map(o => ({ key: o.key, source: o.source, purpose: o.purpose, n: o.n, sec: Math.round(o.ms / 100) / 10, fail: o.fail, timedOut: o.timedOut, costUsd: Math.round((o.cost || 0) * 1000) / 1000, costN: o.costN || 0 })).sort((a, b) => b.sec - a.sec || b.n - a.n);
  return rows.slice(0, 12).concat(rows.slice(12).filter(r => r.costN > 0));
}
/** 시험용: claude.end 목록만으로 용도별 행을 만듦(중지 판정 없이 exit 와 시간 초과 표시만 봄). claude.start 는 session 용도만, claude.result 는 비용(세션 누적값의 증가분)만 씀 */
function claudeByPurpose(evs) {
  const m = {}, sessKey = new Map(), pend = [], base = new Map();
  for (const e of evs || []) {
    if (e.type === 'claude.start') { notePurposeSession(sessKey, e); continue; }
    if (e.type === 'claude.result') { if (e.costUsd == null) continue; let usd = e.costUsd; if (e.session) { const b = base.get(e.session); base.set(e.session, e.costUsd); if (b != null) usd = Math.max(0, e.costUsd - b); } pend.push({ session: e.session || '', usd }); continue; }
    if (e.type && e.type !== 'claude.end') continue; notePurposeSession(sessKey, e);
    addClaudePurpose(m, e, e.stoppedBy === '시간 초과' || e.timedOut === true ? 'timedOut' : e.stoppedBy ? 'stopped' : e.exit !== 0 ? 'fail' : 'ok');
  }
  settlePurposeCost(m, sessKey, pend); return claudePurposeRows(m);
}
/** 개선안 20261209075233_REVIEW: 같은 안 다시 반영 집계. calls = '개선안 반영' claude.end(시각 순), props = 개선안 목록, cut = 집계 시작 ms
 *  distinct = 라벨 고유 안 수, repeatCalls, repeatSec = 같은 라벨 2번째 이후 호출 수와 AI 초, waveReverts = 묶음 끝 게이트 되돌림 이력 줄 수, topRepeat = 2번 이상 부른 안 중 많은 순 5건
 *  id 는 실행 로그 이름의 안 번호(_ 뺀 글자), 없으면 라벨(제목 포함 앞 140자)로 찾고 못 찾으면 빈 값 */
function applyRepeat(calls, props, cut) {
  const m = new Map(); let repeatCalls = 0, repeatMs = 0;
  for (const e of calls) { const k = String(e.label || '').trim(); const o = m.get(k); if (!o) { m.set(k, { label: k, n: 1, log: e.log || '' }); continue; } o.n++; o.log = e.log || o.log; repeatCalls++; repeatMs += e.ms_run || 0; }
  const byKey = new Map(), byLabel = new Map(); let waveReverts = 0;
  for (const p of props) {
    byKey.set(String(p.id).replace(/[^A-Za-z0-9]/g, ''), p.id); byLabel.set(`개선안 반영 ${p.title}`.slice(0, 140).trim(), p.id);
    for (const h of p.history || []) if (/^먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남/.test(String(h.what || '')) && Date.parse(h.at) >= cut) waveReverts++;
  }
  const idOf = o => { const x = /_(\d{14}[A-Za-z0-9]*)_claude_orch/.exec(o.log); return (x && byKey.get(x[1])) || byLabel.get(o.label) || ''; };
  const topRepeat = [...m.values()].filter(o => o.n > 1).sort((a, b) => b.n - a.n).slice(0, 5).map(o => ({ id: idOf(o), n: o.n }));
  return { distinct: m.size, repeatCalls, repeatSec: Math.round(repeatMs / 100) / 10, waveReverts, topRepeat };
}
/** 최근 days 일 실행 기록 집계. 숫자는 전부 events.jsonl·incidents 에서 센 값이다 */
function digest(days) {
  // 개선안 20261130010106_REVIEW: claude.result 의 costUsd 는 세션 누적값(종전 = 줄마다 더해 같은 값이 겹침). 세션별 직전 값보다 커진 만큼만 더하고, 줄면 0 을 더하고 그 값을 새 기준으로 둠. 세션 이름 없는 줄은 값을 그대로 더함
  //   costCounted = 비용 줄 수, costSessions = 비용이 적힌 세션 수(claude.result, claude.end)
  days = days || cfg().reviewDays; const costBase = new Map(); const evs = readEvents(days, costBase); const costSess = new Set();
  const addResultCost = e => { if (!e.session) return e.costUsd; costSess.add(e.session); const b = costBase.get(e.session); costBase.set(e.session, { ms: e.ms, usd: e.costUsd }); return b ? Math.max(0, e.costUsd - b.usd) : e.costUsd; };
  const steps = {}, waits = {}, chains = {}, claude = { n: 0, fail: 0, timedOut: 0, stopped: 0, noResult: 0, ms: 0, cost: 0, costN: 0, retry: 0, waitMs: 0 }, procs = {};
  // VMO 개선안 20261119193539_REVIEW_4(사용자 승인 2026-11-19): 끝 사건 없이 사라진 대기와 Claude 호출도 센다 — 종전에는 wait.end · claude.end 만 세어 중간에 끝난 실행의 대기 3건과 호출 1건이 집계에 없었다
  const wOpen = new Map(); const wKey = e => `${e.src}:${e.pid}:${e.kind}:${e.screen || ''}`; const wOf = k => waits[k] || (waits[k] = { kind: k, n: 0, sec: 0, max: 0, gaveUp: 0, screens: {}, started: 0, gone: 0, goneSec: 0, goneUnknown: 0, open: [] });
  let cStart = 0; const cByP = {}; const cSessKey = new Map(), cCostPend = []; const cWaitEvs = []; const scs = {};
  // 개선안 20261130010108_REVIEW: claude.start 를 pid, childPid 로 claude.end 와 짝 맞춰 남은 것을 목록(unfinishedRows)으로 남김. childPid 가 없는 기록은 화면, 라벨이 같은 것을 먼저 맞춤. 창 다시 로드로 끊긴 것(run.cut)은 cutByReload 로 셈
  const cOpen = new Map(); const cCutList = []; const cKey = e => `${e.pid}:${e.childPid || ''}`;
  const cDrop = (k, i) => { const l = cOpen.get(k); l.splice(i, 1); if (!l.length) cOpen.delete(k); };
  const cEnd = e => { const k = cKey(e); const l = cOpen.get(k); if (!l) return; let i = l.length - 1; for (let j = i; j >= 0; j--) if ((l[j].screen || '') === (e.screen || '') && (l[j].label || '') === (e.label || '')) { i = j; break; } cDrop(k, i); };
  const cCutRun = (r, ev) => { let hit = null; for (const [k, l] of cOpen) l.forEach((o, i) => { if (!EK.cutMatchStart(o, r, ev)) return; if (!hit || (!hit.same && (o.label || '') === (r.label || ''))) hit = { k, i, same: (o.label || '') === (r.label || '') }; }); if (hit) { cCutList.push(Object.assign({ by: '끊김 기록' }, cOpen.get(hit.k)[hit.i])); cDrop(hit.k, hit.i); } };
  const wGoneSeen = new Set(); let wGoneDup = 0; const procGoneSeen = new Map(); let procGoneN = 0; // 개선안 20261121100244_REVIEW: 사라짐 기록 중복 제거
  // 개선안 20261120115806_VISION: chain.start 뒤 chain.end 가 없는 체인(끝 기록 없음)을 runId 로 따로 센다. 종전 = chain.end 만 세어 끊긴 체인이 집계에서 빠짐
  // 개선안 20261128230404_REVIEW: 체인 실패(ok false 이면서 중지 아님)를 fail 로 세고 failRows(runId, screen, failNo, 실패 단계 task, why 앞 120자, 최대 10건)에 남김. why = chain.end why 또는 같은 runId 의 첫 step.end FAIL why
  const stepFailWhy = new Map();
  const chOpen = new Map(); const chOf = (k, label) => chains[k] || (chains[k] = { chain: k, label, n: 0, ok: 0, fail: 0, failRows: [], stopped: 0, stoppedBy: newStopBy(), ms: [], claudeRan: 0, claudeSkipped: 0, noClaude: 0 });
  // VMO 개선안 20261120094530_REVIEW(사용자 승인 2026-11-20): 중지된 실행을 실패와 따로 센다. 같은 screen 의 job.item.end status cancel, user.stop, proc.end stopped=true 가 앞뒤 60초 안에 있으면 stopped
  const STOP_WIN = 60000; const stopMarks = {};
  // 개선안 20261127104156_SELF: 중지 원인, 사라짐 짝 맞춤, run.cut 짝 맞춤은 orch-evkind.js 공용 함수(orch-state.js apply 와 같은 규칙)
  const EK = require('./orch-evkind');
  for (const e of evs) { if (!e.screen) continue; if ((e.type === 'job.item.end' && e.status === 'cancel') || EK.is.userStop(e) || (e.type === 'proc.end' && e.stopped === true)) (stopMarks[e.screen] || (stopMarks[e.screen] = [])).push(e.ms); }
  const vsStops = evs.filter(e => EK.is.userStop(e) && e.by === 'VS Code 종료');
  // 개선안 20261122000646_SELF: user.stop 에 runId 가 있으면(workbench.endRun) 그 실행의 끝 기록과 runId 로 맞춘다. runId 없는 옛 기록만 60초 시각 차이로 추정
  const stopByRun = EK.runStopIndex(evs);
  const runStop = e => { const s = e.runId && stopByRun[e.runId]; return s && (e.ms || 0) >= (s.ms || 0) - 1000 ? s : null; }; // 중지 전에 끝난 단계는 중지 아님
  const wasStopped = e => e.stopped === true || !!runStop(e) || !!(e.screen && (stopMarks[e.screen] || []).some(ms => Math.abs(ms - e.ms) <= STOP_WIN));
  // 개선안 20261121100245_REVIEW: 중지 원인별 수(stoppedBy). chain.end aborted = window. 그 밖은 같은 screen 앞뒤 60초 user.stop 의 by 로 나눔. 창 종료 줄(by 'VS Code 종료', 'VM', why 'vscode.dispose')이 있으면 window 우선(종전 결함으로 창 종료 뒤 1초 안에 '중지 단추' 줄이 같이 남음). by 'VMO…' = vmo, '중지 단추' 또는 by 없음(Workbench 중지 단추 클릭 기록) = button
  const userStops = EK.userStopsByScreen(evs);
  // endRun 의 by 로 바로 나눔: 창 종료·창 닫기 = window, 'VMO…' = vmo, '중지 단추'(Workbench)·'작업 목록 중지'(VMW) = button, 그 밖(요청, 에이전트 대화, 미지정) = other
  // 개선안 20261125123144_REVIEW: by '사용자' + why 'Workbench 창에서 중지'(workbench.js mirrorStop → job-runner.stopScreen) = 작업 목록 화면 중지 단추 → button
  const isWinStop = EK.isWinStop; const causeOf = EK.causeOf;
  // 개선안 20261126214605_REVIEW: 'other' 와 by 없는 button 은 어느 경로로 분류했는지 남김(stoppedOther, stoppedNoBy · 단계, 체인별 최대 10건)
  const stopInfo = e => {
    if (e.aborted === true) return { c: 'window' };
    if (e.stopBy) { const s = runStop(e); const t = s && s.by === e.stopBy ? s : { by: e.stopBy, why: e.stopWhy }; return { c: causeOf(t), path: '끝 기록 중지 주체 목록 밖', s: t }; } // 끝 기록의 중지 주체(endRun) · 같은 runId user.stop 이 같은 주체면 그 why 까지 봄
    { const s = runStop(e); if (s) return { c: causeOf(s), path: '같은 실행 중지 기록 by 목록 밖', s }; }
    const near = (userStops[e.screen] || []).filter(s => Math.abs(s.ms - e.ms) <= STOP_WIN);
    if (near.some(isWinStop)) return { c: 'window' };
    if (near.some(EK.isVmoStop)) return { c: 'vmo' };
    if (near.some(s => s.by === '중지 단추')) return { c: 'button' };
    { const s = near.find(x => !x.by); if (s) return { c: 'button', path: 'by 없음', s, noBy: true }; }
    if (near.length) return { c: 'other', path: '근처 중지 기록 by 목록 밖', s: near[0] };
    return { c: 'other', path: '표시만 있음', s: { why: e.stopped === true ? 'stopped 표시' : e.status === 'CANCEL' ? 'CANCEL 표시' : '중지 표시' } };
  };
  const stopCause = e => stopInfo(e).c;
  const stopStepEvs = []; // 개선안 20261128230406_REVIEW: 중지로 센 단계 끝 기록(중지 조작별 버려진 소요 합에 씀)
  const countStop = (o, e) => {
    const r = stopInfo(e); o.stoppedBy[r.c]++; if (e.type === 'step.end') stopStepEvs.push(e);
    const row = () => ({ path: r.path, by: (r.s && r.s.by) || null, why: (r.s && r.s.why) || null, screen: e.screen || null, at: e.at || null });
    if (r.c === 'other') { o.stoppedOther = o.stoppedOther || []; if (o.stoppedOther.length < 10) o.stoppedOther.push(row()); }
    else if (r.noBy) { o.stoppedNoBy = o.stoppedNoBy || []; if (o.stoppedNoBy.length < 10) o.stoppedNoBy.push(row()); }
  };
  const newStopBy = () => ({ window: 0, button: 0, vmo: 0, other: 0 });
  for (const e of evs) {
    if (e.type === 'wait.start') { wOf(e.kind).started++; wOpen.set(wKey(e), e); }
    // 개선안 20261121100244_REVIEW: 같은 대기(kind, screen, waiter_pid)의 wait.gone 은 첫 기록 1번만 센다. proc.gone 은 (screen, start_ms) 기준 1번만 센다
    else if (EK.is.procGone(e)) { const k = EK.goneProcKey(e); procGoneN++; if (!procGoneSeen.has(k)) procGoneSeen.set(k, e); }
    else if (EK.is.waitGone(e) && wGoneSeen.has(EK.goneWaitKey(e))) { wGoneDup++; }
    else if (EK.is.waitGone(e)) { wGoneSeen.add(EK.goneWaitKey(e)); /* 개선안 20261122133806_SELF: 사라짐이 확인된 대기(kind, screen 같고 pid = waiter_pid)는 끝나지 않은 대기에서 뺀다 */ for (const [k, o] of wOpen) if (EK.waitGoneMatch(o, e)) wOpen.delete(k); const w = wOf(e.kind); w.gone++; if (typeof e.sec_wait === 'number') w.goneSec += e.sec_wait; else w.goneUnknown++; } // 개선안 20261120103659_SELF: 대기 시간 미상(sec_wait null)은 따로 센다
    else if (e.type === 'claude.start') { cStart++; notePurposeSession(cSessKey, e); const k = cKey(e); if (cOpen.has(k)) cOpen.get(k).push(e); else cOpen.set(k, [e]); }
    if (e.type === 'step.end' && e.status === 'FAIL' && e.runId && e.why && !stepFailWhy.has(e.runId)) stepFailWhy.set(e.runId, String(e.why));
    if (e.type === 'step.end') { const k = EK.stepBase(e); /* 개선안 20261122130655_REVIEW_3: 문서 생성(:--docs)을 측정과 따로 집계 */ const s = steps[k] || (steps[k] = { key: k, actor: e.actor, n: 0, fail: 0, stopped: 0, stoppedBy: newStopBy(), cancel: 0, cancelMs: 0, warn: 0, ms: [], runs: [], repairs: 0 }); s.n++; if (e.status === 'FAIL') { if (wasStopped(e)) { s.stopped++; countStop(s, e); } else s.fail++; } /* 개선안 20261125123144_REVIEW_2: 취소(CANCEL) = 중지 표시(stopped)면 stopped, stoppedBy 에 더하고 아니면(AI 사용 불가 등) cancel 로 셈. 취소 단계 소요는 중앙값, p90 에서 뺌 */ const cancel = e.status === 'CANCEL'; if (cancel) { if (e.stopped === true || wasStopped(e)) { s.stopped++; countStop(s, e); } else s.cancel++; } if (e.status === 'WARN' || e.status === 'HOLD') s.warn++; if (e.ms_run && !cancel) { s.ms.push(e.ms_run); s.runs.push(e); } else if (e.ms_run) s.cancelMs += e.ms_run; s.repairs += e.repairs || 0; }
    else if (e.type === 'wait.end') { const w = wOf(e.kind); wOpen.delete(wKey(e)); w.n++; w.sec += e.sec_wait || 0; w.max = Math.max(w.max, e.sec_wait || 0); if (e.gave_up) w.gaveUp++; if (e.screen) w.screens[e.screen] = (w.screens[e.screen] || 0) + (e.sec_wait || 0); }
    else if (e.type === 'chain.start') { if (e.runId) chOpen.set(e.runId, e); }
    // 2026-12-03 사용자 지시: 사용자가 중지하고 삭제한 실행(job.delete, job.autodelete, progress.drop userDrop·jobRemove·ttl·normalEnd) = 끝 기록. 끝 기록 없음(noEnd)에서 뺌. 판정 = orch-evkind.js userEnd(orch-state 와 같은 함수, 개선안 20261213021353_SELF)
    else if (EK.userEnd(e)) { const ue = EK.userEnd(e); if (ue.runId) chOpen.delete(ue.runId); else for (const [k, o] of chOpen) if (o.job === ue.job) chOpen.delete(k); }
    // 개선안 20261126214604_REVIEW: 창 다시 로드로 끊긴 체인(run.cut) = 끝 기록 없음(noEnd)에서 빼고 cutByReload 로 셈. runId 또는 주인 PID·시작 시각이 같은 chain.start
    else if (EK.is.runCut(e)) { for (const r of EK.cutRuns(e)) { if (r.what === 'claude') cCutRun(r, e); if (r.what !== 'chain') continue; let hit = r.runId && chOpen.has(r.runId) ? r.runId : ''; if (!hit) for (const [k, o] of chOpen) if (EK.cutMatchStart(o, r, e)) { hit = k; break; } if (!hit) continue; const o = chOpen.get(hit); chOpen.delete(hit); const c = chOf(o.chain || o.chainLabel, o.chainLabel); (c.cut || (c.cut = [])).push(o); } }
    else if (e.type === 'chain.end') { if (e.runId) chOpen.delete(e.runId); const k = e.chain || e.chainLabel; const c = chOf(k, e.chainLabel); c.n++; if (e.ok) c.ok++; else if (wasStopped(e)) { c.stopped++; countStop(c, e); } else { c.fail++; if (c.failRows.length < 10) { const rows = Array.isArray(e.rows) ? e.rows : []; const f = rows.find(r => r && r.status === 'FAIL') || rows.find(r => r && e.failNo != null && r.no === e.failNo); c.failRows.push({ runId: e.runId || '', screen: e.screen || '', failNo: e.failNo != null ? e.failNo : (f ? f.no : null), task: (f && f.task) || '', why: String(e.why || (e.runId && stepFailWhy.get(e.runId)) || '').replace(/\s+/g, ' ').trim().slice(0, 120) }); } } if (e.runId) stepFailWhy.delete(e.runId); if (e.ms_run) c.ms.push(e.ms_run); c.claudeRan += e.claudeRan || 0; c.claudeSkipped += e.claudeSkipped || 0; if (!e.claudeRan) c.noClaude++; }
    // 개선안 20261120094530_REVIEW_3: 시간 초과(timedOut)와 중지(stoppedBy 중지 요청, VS Code 종료)를 fail 과 따로 센다. stoppedBy 없는 종전 기록은 같은 VM 프로세스의 VS Code 종료 user.stop 뒤 15초 안 끝 또는 wasStopped 면 stopped
    else if (e.type === 'claude.end') { claude.n++; cEnd(e); notePurposeSession(cSessKey, e); let oc = 'ok'; if (e.stoppedBy === '시간 초과' || e.timedOut === true) { claude.timedOut++; oc = 'timedOut'; } else if (e.stoppedBy) { claude.stopped++; oc = 'stopped'; } else if (e.exit !== 0 && (wasStopped(e) || vsStops.some(s => s.src === e.src && s.pid === e.pid && e.ms >= s.ms && e.ms - s.ms <= 15000))) { claude.stopped++; oc = 'stopped'; } else if (e.exit !== 0) { claude.fail++; oc = 'fail'; } addClaudePurpose(cByP, e, oc); if (e.hasResult === false && !e.stoppedBy && !e.timedOut) claude.noResult++; claude.ms += e.ms_run || 0; if (e.costUsd != null) { claude.cost += e.costUsd; claude.costN++; if (e.session) costSess.add(e.session); } }
    else if (e.type === 'claude.result' && e.costUsd != null) { const u = addResultCost(e); claude.cost += u; claude.costN++; cCostPend.push({ session: e.session || '', usd: u }); }
    else if (e.type === 'claude.retry') claude.retry++;
    else if (e.type === 'claude.wait') { claude.waitMs += e.ms_wait || 0; cWaitEvs.push(e); }
    // 개선안 20261201065648_REVIEW_2: 자가진단 실행 시간을 why, S2(전체 시험) 포함 여부로 나눠 셈
    // 개선안 20261217160306_SELF: e.fail 은 어긋난 점검 항목 수라 fail 이 늘 n 에 가까움. newFail = 새 사건(newIncidents 1 이상)을 낸 회차 수, failItemsMedian = 회차별 e.fail 중앙값
    else if (e.type === 'selfcheck' && typeof e.sec === 'number') { const s2 = Array.isArray(e.ran) && e.ran.includes('S2'); const why = String(e.why || '미지정'); const k = `${why}|${s2 ? 1 : 0}`; const o = scs[k] || (scs[k] = { why, withS2: s2, sec: [], fail: 0, newFail: 0, items: [], ids: {} }); o.sec.push(e.sec); if (e.fail > 0) o.fail++; if (Number(e.newIncidents) > 0) o.newFail++; if (typeof e.fail === 'number') o.items.push(e.fail); for (const id of Array.isArray(e.failIds) ? e.failIds : []) o.ids[id] = (o.ids[id] || 0) + 1; }
    else if (e.type === 'proc.end' && !e.server) { const k = e.label; const pr = procs[k] || (procs[k] = { label: k, n: 0, fail: 0, stopped: 0, exits: {} }); pr.n++; if (e.exit !== 0 && wasStopped(e)) pr.stopped++; else if (e.exit !== 0) { pr.fail++; pr.exits[e.exit] = (pr.exits[e.exit] || 0) + 1; } }
  }
  for (const e of wOpen.values()) wOf(e.kind).open.push(e);           // 끝 사건이 없는 대기(지금 기다리는 중인 것 포함)
  for (const e of chOpen.values()) { const c = chOf(e.chain || e.chainLabel, e.chainLabel); (c.open || (c.open = [])).push(e); } // 끝 기록 없는 체인(주인 VM 프로세스가 살아 있으면 실행 중일 수 있어 noEndLive 로 따로 셈)
  // 개선안 20261128230406_REVIEW: 같은 조작으로 한 번에 멈춘 중지를 1건으로 묶음(stopActions). job 같거나 job 없으면 wb 같고, by 같고, 첫 중지부터 60초 안 user.stop = 1건. job, wb 둘 다 없으면 1줄 = 1건
  //   cancelSec = 중지로 센 단계 끝 기록 중 그 조작의 중지와 맞는 것(runId 같음, 없으면 같은 화면 60초 안 가장 가까운 중지)의 소요 합
  const stopActs = []; const actOpen = new Map(); const actOfStop = new Map();
  for (const s of evs.filter(EK.is.userStop).sort((a, b) => (a.ms || 0) - (b.ms || 0))) {
    const k = s.job ? `job:${s.job}` : (s.wb != null && s.wb !== '' ? `wb:${s.wb}` : ''); const ak = k ? `${k}|${s.by || ''}` : '';
    let a = ak ? actOpen.get(ak) : null; if (a && (s.ms || 0) - a.ms0 > STOP_WIN) a = null;
    if (!a) { a = { ms0: s.ms || 0, at: s.at || '', by: s.by || '', why: s.why || '', job: s.job || '', wb: s.job ? '' : (s.wb != null ? s.wb : ''), screens: [], stops: 0, cancelMs: 0 }; stopActs.push(a); if (ak) actOpen.set(ak, a); }
    a.stops++; if (s.screen && !a.screens.includes(s.screen)) a.screens.push(s.screen); actOfStop.set(s, a);
  }
  for (const e of stopStepEvs) {
    if (!e.ms_run) continue;
    const s = runStop(e) || (userStops[e.screen] || []).filter(x => Math.abs(x.ms - e.ms) <= STOP_WIN).sort((x, y) => Math.abs(x.ms - e.ms) - Math.abs(y.ms - e.ms))[0];
    const a = s && actOfStop.get(s); if (a) a.cancelMs += e.ms_run;
  }
  let cRunning = 0; try { cRunning = state.snapshot().claudes.length; } catch { }
  const cut = Date.now() - days * 86400000; const incs = watch.list(1000).filter(x => (x.ms || 0) >= cut);
  // 개선안 20261217160306_SELF: 알림(notice true)은 사건 집계에서 빼고 notices 로 따로 셈. files = 같은 서명 사건 기록 수
  const incAgg = l => { const byRule = {}, bySig = {}; for (const x of l) { byRule[x.rule] = (byRule[x.rule] || 0) + (x.count || 1); const s = bySig[x.sig] || (bySig[x.sig] = { sig: x.sig, rule: x.rule, title: x.title, n: 0, files: 0, screens: new Set(), statuses: {} }); s.n += x.count || 1; s.files++; if (x.screen) s.screens.add(x.screen); s.statuses[x.status] = (s.statuses[x.status] || 0) + 1; } return { total: l.length, byRule, topRepeats: Object.values(bySig).sort((a, b) => b.n - a.n).slice(0, 15).map(s => ({ rule: s.rule, n: s.n, files: s.files, screens: [...s.screens], title: s.title, statuses: s.statuses, sig: s.sig })) }; };
  const incRes = incAgg(incs.filter(x => x.notice !== true)), noticeRes = incAgg(incs.filter(x => x.notice === true));
  const r1 = v => Math.round(v / 100) / 10;
  const r1n = a => a.length ? r1(med(a)) : null; // 소요 표본이 없으면 null(종전 0 은 0초로 읽힘)
  // 개선안 20261201065648_REVIEW: 단계 소요에서 AI 자리 대기를 뺀다. step.end ms_wait 우선. 없는 옛 기록 = 같은 wb, label 에서 [n/m] 뗀 이름 = 단계 이름, 단계 시작~끝 안의 claude.wait 합
  const waitStep = l => String(l || '').replace(/^\s*\[\d+\/\d+\]\s*/, '').trim();
  const stepWaitMs = e => {
    if (typeof e.ms_wait === 'number') return Math.max(0, e.ms_wait);
    const t1 = e.ms || 0, t0 = t1 - (e.ms_run || 0);
    return cWaitEvs.filter(c => c.wb === e.wb && (c.pid == null || e.pid == null || c.pid === e.pid) && waitStep(c.label) === e.name && (c.ms || 0) >= t0 && (c.ms || 0) <= t1).reduce((a, c) => a + (c.ms_wait || 0), 0);
  };
  for (const s of Object.values(steps)) { s.waitMs = 0; s.net = []; for (const e of s.runs) { const w = Math.min(e.ms_run, stepWaitMs(e)); s.waitMs += w; s.net.push(e.ms_run - w); } }
  // 개선안 20261204193045_REVIEW: queuedMedian = 줄 설 때 앞에 있던 대기 수(queuedAtStart) 중앙값. 값이 없는 옛 기록만 있으면 null
  const cWaitRows = (() => { const m = {}; for (const c of cWaitEvs) { const reason = c.reason || 'busy', step = waitStep(c.label); const k = `${reason}|${step}`; const o = m[k] || (m[k] = { reason, step, ms: [], q: [] }); o.ms.push(c.ms_wait || 0); if (typeof c.queuedAtStart === 'number') o.q.push(c.queuedAtStart); } return Object.values(m).map(o => ({ reason: o.reason, step: o.step, n: o.ms.length, sec: r1(o.ms.reduce((a, b) => a + b, 0)), medianSec: r1(med(o.ms)), maxSec: r1(Math.max(...o.ms)), queuedMedian: o.q.length ? med(o.q) : null })).sort((a, b) => b.sec - a.sec || b.n - a.n).slice(0, 30); })();
  // 개선안 20261209075234_REVIEW: VMO 쪽 Claude 는 run.cut 을 남기지 않음. 주인 pid 가 끝났고 시작 뒤 다른 pid 의 창 로드가 있으면 cutByReload 로 옮김(cutRows by 'VM 다시 켜짐')
  const cLoads = cOpen.size ? loadRows() : []; const cReloaded = e => !!e.pid && !state.pidAlive(e.pid) && cLoads.some(a => a.pid && a.pid !== e.pid && Number(a.ms) > (e.ms || 0));
  const cLeft = []; for (const e of [...cOpen.values()].flat()) { if (cReloaded(e)) cCutList.push(Object.assign({ by: 'VM 다시 켜짐' }, e)); else cLeft.push(e); }
  // 늦게 시작한 것부터 10건. live = 시작을 적은 VM 프로세스(pid) 생존
  const cRows = l => l.sort((a, b) => (b.ms || 0) - (a.ms || 0)).slice(0, 10).map(e => ({ at: e.at || '', screen: e.screen || '', source: e.source || '', label: String(e.label || '').slice(0, 80), pid: e.pid || null, childPid: e.childPid || null, live: state.pidAlive(e.pid) }));
  const cLeftRows = cRows(cLeft); const cCutRows = cRows(cCutList).map((r, i) => Object.assign(r, { by: cCutList[i].by })); // cRows 가 cCutList 를 같은 순서로 정렬함
  // 개선안 20261201065648_REVIEW_2: selfchecks = why, S2 포함 여부별 n, 합(초), 중앙값, 최대, fail 건수. applyCost = 개선안 반영 AI 시간 합 + S2 포함 반영 게이트 합을 개선안 반영 호출 수로 나눔
  // 개선안 20261214065558_SELF: failTop = 실패한 점검 항목별 기록 수 상위 10개(건수 내림차순, 같으면 id 순). failIds 가 없는 옛 기록은 세지 않음
  const scRows = Object.values(scs).map(o => ({ why: o.why, withS2: o.withS2, n: o.sec.length, sec: o.sec.reduce((a, b) => a + b, 0), medianSec: med(o.sec), maxSec: Math.max(...o.sec), fail: o.fail, newFail: o.newFail, failItemsMedian: o.items.length ? med(o.items) : null, failTop: Object.entries(o.ids).map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1)).slice(0, 10) })).sort((a, b) => b.sec - a.sec || b.n - a.n);
  const applyCost = (() => { const ai = Object.values(cByP).filter(o => o.purpose === '개선안 반영'); const n = ai.reduce((a, o) => a + o.n, 0); const aiSec = r1(ai.reduce((a, o) => a + o.ms, 0)); const gateSec = scRows.filter(r => r.why.startsWith('개선안 반영 게이트') && r.withS2).reduce((a, r) => a + r.sec, 0); /* 다시 잰 게이트(why 뒤 괄호) 포함 */ return { aiSec, gateSec, n, perApplySec: n ? Math.round((aiSec + gateSec) / n * 10) / 10 : null, ...applyRepeat(evs.filter(e => e.type === 'claude.end' && claudePurpose(e).purpose === '개선안 반영'), list(), cut) }; })();
  const d = {
    at: nowLocal(), days, code: codeInfo(), events: evs.length, firstEventAt: evs.length ? evs[0].at : '', lastEventAt: evs.length ? evs[evs.length - 1].at : '',
    steps: Object.values(steps).map(s => ({ key: s.key, actor: s.actor, n: s.n, fail: s.fail, stopped: s.stopped, stoppedBy: s.stoppedBy, stoppedOther: s.stoppedOther || [], stoppedNoBy: s.stoppedNoBy || [], cancel: s.cancel, warn: s.warn, repairs: s.repairs, medianSec: r1n(s.ms), p90Sec: s.ms.length ? r1(pct(s.ms, 0.9)) : null, waitSec: r1(s.waitMs), netMedianSec: r1n(s.net), totalSec: r1(s.ms.reduce((a, b) => a + b, 0)), cancelSec: r1(s.cancelMs) })).sort((a, b) => (b.totalSec + b.cancelSec) - (a.totalSec + a.cancelSec)).slice(0, 30), // 취소 단계 소요(cancelSec)는 중앙값에서 빼고 순위에는 넣음
    waits: Object.values(waits).map(w => ({ kind: w.kind, started: w.started, unfinished: w.open.length, unfinishedLive: w.open.filter(e => state.pidAlive(e.pid)).length, unfinishedScreens: [...new Set(w.open.map(e => e.screen).filter(Boolean))], gone: w.gone, goneSec: w.goneSec, goneUnknown: w.goneUnknown, n: w.n, totalSec: w.sec, maxSec: w.max, gaveUp: w.gaveUp, topScreens: Object.entries(w.screens).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s, v]) => `${s} ${v}s`) })).sort((a, b) => b.totalSec - a.totalSec),
    chains: Object.values(chains).map(c => ({ chain: c.chain, label: c.label, n: c.n, ok: c.ok, fail: c.fail, failRows: c.failRows, stopped: c.stopped, stoppedBy: c.stoppedBy, stoppedOther: c.stoppedOther || [], stoppedNoBy: c.stoppedNoBy || [], medianSec: r1(med(c.ms)), claudeRan: c.claudeRan, claudeSkipped: c.claudeSkipped, runsWithoutClaude: c.noClaude, noEnd: (c.open || []).length, noEndLive: (c.open || []).filter(e => state.pidAlive(e.pid)).length, noEndScreens: [...new Set((c.open || []).map(e => e.screen).filter(Boolean))], cutByReload: (c.cut || []).length, cutScreens: [...new Set((c.cut || []).map(e => e.screen).filter(Boolean))] })),
    stopActions: stopActs.map(a => ({ at: a.at, by: a.by, why: a.why, job: a.job, wb: a.wb, screens: a.screens, stops: a.stops, cancelSec: r1(a.cancelMs) })),
    waitGoneDup: wGoneDup,
    procGone: { n: procGoneSeen.size, lines: procGoneN, screens: [...new Set([...procGoneSeen.values()].map(e => String(e.screen || '').toUpperCase()).filter(Boolean))] },
    chainsNoEnd: Object.values(chains).reduce((a, c) => a + (c.open || []).length, 0),
    chainsCutByReload: Object.values(chains).reduce((a, c) => a + (c.cut || []).length, 0),
    claude: { started: cStart, unfinished: cLeft.length, unfinishedRows: cLeftRows, cutByReload: cCutList.length, cutRows: cCutRows, runningNow: cRunning, calls: claude.n, fail: claude.fail, timedOut: claude.timedOut, stopped: claude.stopped, noResult: claude.noResult, totalSec: r1(claude.ms), costUsd: Math.round(claude.cost * 1000) / 1000, costCounted: claude.costN, costSessions: costSess.size, sessionRetry: claude.retry, waitedSec: r1(claude.waitMs), waits: cWaitRows, byPurpose: (settlePurposeCost(cByP, cSessKey, cCostPend), claudePurposeRows(cByP)) },
    selfchecks: scRows, applyCost,
    procFails: Object.values(procs).filter(x => x.fail || x.stopped).sort((a, b) => b.fail - a.fail || b.stopped - a.stopped).slice(0, 20),
    incidents: incRes, notices: noticeRes,
  };
  writeJson(path.join(orchDir(), 'digest.json'), d);
  return d;
}

// ── 분석(Claude, 읽기 전용) ──
const metaFile = () => path.join(orchDir(), 'review_meta.json');
const staleNote = d => { const c = d && d.code; return c && c.staleFiles && c.staleFiles.length ? [`집계 코드가 설치본보다 오래됨: 파일 ${c.staleFiles.length}개, 창 로드 대기 반영 ${c.waitingReload}건 (창 로드 ${c.loadedAt}, ${c.staleFiles.map(x => x.file).join(', ')})`] : []; };
function reviewDue() { const c = cfg(); if (!c.reviewEnabled || c.enabled === false) return false; const m = readJson(metaFile(), {}); return Date.now() - (m.lastMs || 0) >= c.reviewEveryHours * 3600000; }
async function review(manual) {
  const c = cfg(); const d = digest(c.reviewDays);
  if (!d.events && !d.incidents.total && !(d.notices && d.notices.total)) { writeJson(metaFile(), Object.assign(readJson(metaFile(), {}), { lastMs: Date.now(), lastAt: nowLocal(), lastResult: '실행 기록 0건. 분석 생략' })); agent.say('note', { text: `상시 분석: 최근 ${c.reviewDays}일 실행 기록 0건. 분석 생략` }); changed(); return { skipped: true }; }
  const known = list().map(x => ({ title: x.title, status: x.status, reason: x.reason || '' })).slice(0, 40);
  const prompt = [
    ...staleNote(d),
    '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 상시 분석이다. 파일을 고치지 않는다(읽기만).',
    `VibeManager 의 최근 ${c.reviewDays}일 실행 집계를 보고 개선안을 최대 ${c.proposalMaxPerReview}건 올린다.`,
    '',
    '규칙',
    '- 개선안마다 근거(집계의 어느 수치, 어느 사건·로그 파일)를 적는다. 근거 수치가 없는 개선안은 올리지 않는다.',
    '- 필요한 수치가 집계에 없으면 그 수치를 기록하게 하는 "측정 추가" 개선안을 올린다.',
    '- 필요하면 .vibe/orch/events.jsonl · .vibe/orch/incidents/ · .vibe/logs/ · Doc/verify/<ID>/_timing.csv · _test_timing.jsonl · 해당 소스를 읽어 원인을 확인한 뒤 올린다.',
    '- 이미 올라온 개선안(아래 목록)과 같은 내용, 반려된 내용은 다시 올리지 않는다.',
    '- 대상이 tools/VibeManager, tools/Harness, tools/E2E, tools/Docs, tools/CloudPkg 의 코드, CheckList 검사 spec(Doc/e2e/specs), 룰 문서(tools/VibeManager/rules, Doc/_rules_v2, Doc/_rules_consolidation), VM 설정(harness.json, .gitignore), 개념 문서(.vibe/orch/vision)뿐인 안과 로그(.vibe/logs, ' + (() => { try { return require('./orch-selfcheck').pathWords().beLog; } catch { return require('./orch-dict').pack.beLogDir(); } })() + '), 백업, 스냅샷 삭제 안은 impact 와 상관없이 VMO 가 승인 없이 반영한다(2026-11-23, 게이트 통과 조건, 삭제는 7일 지난 것만). 지금 기준(2026-12-04 자동 승인 확대): ' + (() => { try { return require('./orch-selfcheck').approvalNote(); } catch { return '사용자 승인 기준 읽기 실패'; } })() + ' 사용자 승인 대상이면 plain 에 개발 용어 없이 업무 말로 what(무엇이 달라지는지), risk(잘못되면 보이는 증상), undo(되돌리는 방법)를 1문장씩 적는다.',
    '- 올릴 것이 없으면 proposals 를 빈 배열로 낸다.',
    '- 마지막 출력은 아래 형식의 JSON 코드 블록 1개다.',
    impactRule(),
    VERIFY_RULE,
    pt.FIELDS_RULE,
    '```json',
    '{ "proposals": [ { "title": "", "impact": "core|fix", "level": "L1|L2|L3|L4", "levelWhy": "", "evidence": "수치와 출처 파일", "targets": ["바꿀 파일 경로 또는 DB 객체"], "newFiles": [], "deletes": [], "before_after": "변경 전 → 변경 후", "verify": "검증 명령과 반영 전 값 → 반영 뒤 기대값", "rollback": "되돌리는 방법", "sig": "같은 안을 가리는 짧은 열쇠말", "plain": { "what": "", "risk": "", "undo": "" } } ], "summary": "분석 요약 2~3문장" }',
    '```',
    '',
    '[집계]', JSON.stringify(d, null, 1),
    '',
    `[이미 올라온 개선안 ${known.length}건]`, known.length ? JSON.stringify(known, null, 1) : '없음',
  ].join('\n');
  const r = await agent.withLock('review', async () => { agent.say('start', { id: 'review', text: `상시 분석. 최근 ${c.reviewDays}일, 사건 ${d.incidents.total}건, 실행 기록 ${d.events}건` }); return agent.runClaude(prompt, { label: '상시 분석', permissionMode: 'default', allowedTools: READ_TOOLS }); });
  if (r && r.busy) { agent.say('note', { text: '상시 분석 보류. 사건 조치 중' }); return { busy: true }; }
  const out = agent.lastJsonBlock(r.text); const meta = Object.assign(readJson(metaFile(), {}), { lastMs: Date.now(), lastAt: nowLocal(), manual: !!manual, log: r.log, sec: Math.round(r.ms / 1000), costUsd: r.costUsd });
  if (!r.ok || !out || !Array.isArray(out.proposals)) { meta.lastResult = !r.ok ? `분석 실패 exit ${r.code}${r.timedOut ? ' (시간 초과)' : ''}` : '결과 JSON 없음'; writeJson(metaFile(), meta); agent.say('end', { id: 'review', ok: false, text: `상시 분석 ${meta.lastResult}` }); changed(); return { ok: false }; }
  let added = 0, dups = 0;
  for (const o of out.proposals.slice(0, c.proposalMaxPerReview)) { if (!o || !o.title || !o.evidence) continue; const a = add(o, 'review'); if (a.id) added++; else dups++; }
  meta.lastResult = `개선안 ${added}건 등록${dups ? ` · 중복 ${dups}건 제외` : ''}`; meta.summary = String(out.summary || '').slice(0, 600); writeJson(metaFile(), meta);
  agent.say('end', { id: 'review', ok: true, text: `상시 분석 완료. ${meta.lastResult}. ${meta.summary}` });
  if (added && notifier) { try { notifier(c.coreAutoApply === true ? `개선안 ${added}건 등록(자동 반영 순서 대기)` : `개선안 ${added}건 승인 대기`, 'approval'); /* 개선안 20261126164445_VISION_3: 자동 반영 켜짐이면 등록 문구 */ } catch (ex) { errlog.note('orch-improve', 'notify', ex); } }
  changed(); return { ok: true, added, dups };
}

// ── 승인 → 반영 → 검증 ──
function backupTargets(pr, git) { // git = 미리 받은 gitDirtyAsync 결과(개선안 20261212192216_VISION). 인자가 없으면 종전처럼 gitDirty 동기 실행
  const gitNow = arguments.length > 1 ? git : undefined; const root = P().root; const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); const kept = [], absent = [], dirs = [], absentDirs = [], inDir = [];
  // 개선안 20261126223019_SELF: 삭제 안의 생성물 대상(로그, .bak_, 스냅샷)은 사본을 만들지 않음(orch-selfcheck deleteNoCopy)
  let noCopy = []; try { const sc = require('./orch-selfcheck'); if (typeof sc.deleteNoCopy === 'function') noCopy = sc.deleteNoCopy(pr); } catch (ex) { errlog.note('orch-improve', 'deleteNoCopy', ex); }
  const skip = new Set(noCopy.map(x => x.toLowerCase())); const skipped = [], skipWhy = [];
  // 2026-12-02 사용자 지시 '백업 복사본 정리, 재발 방지': nscm-be/logs 의 nscm.20261114.log(23.83GB) 사본 6개, 20261115.log 사본 5개 = 162,856,360,829바이트(11-23, 11-27 반영 전 사본과 .bak_<태그>_self).
  //   삭제 안 판정이 빗나가면 noCopy 가 비어 다시 복사됨(11-27 10:24, 12:43). 판정과 상관없이 생성물(pt.isGen: 로그, .bak_, 스냅샷)과 orch.backupMaxMB(기본 100MB) 넘는 파일은 사본을 만들지 않음
  const maxB = Number(cfg().backupMaxMB != null ? cfg().backupMaxMB : 100) * 1048576;
  for (const t of pr.targets || []) {
    // 개선안 20261201080554_SELF: 'x.js (함수 수정)' 처럼 끝 괄호를 붙인 대상도 사본을 만들도록 orch-proptarget norm 경로를 씀(종전 = 괄호 붙은 이름으로 absent)
    const rel = pt.norm(t); if (!rel) continue; const src = path.resolve(root, rel);
    if (src === path.resolve(root) || path.relative(root, src).startsWith('..')) continue;
    if (skip.has(rel.trim().toLowerCase())) { skipped.push(rel); continue; }
    if (pt.isGen(pt.norm(rel))) { skipped.push(rel); skipWhy.push(`${rel}(생성물)`); continue; }
    if (pt.isDirTarget(rel, root)) { backupDir(root, rel.replace(/\/+$/, ''), { dir, maxB, dirs, absentDirs, inDir, skipped, skipWhy }); continue; }
    try { const sz = fs.statSync(src).size; if (maxB > 0 && sz > maxB) { skipped.push(rel); skipWhy.push(`${rel}(${Math.round(sz / 1048576)}MB > ${Math.round(maxB / 1048576)}MB)`); continue; } } catch { /* 없음 = 아래 absent */ }
    // 개선안 20261215023414_SELF: 없는 파일(ENOENT, ENOTDIR)만 absent. 있는 파일 복사가 다시 시도 뒤에도 실패하면 skipped(종전 = absent 로 적혀 되돌릴 때 원본을 지움)
    let st = null; try { st = fs.statSync(src); } catch (ex) { if (!ex || ex.code === 'ENOENT' || ex.code === 'ENOTDIR') { absent.push(rel); continue; } skipped.push(rel); skipWhy.push(`${rel}(사본 실패 ${ex.code || ex.message})`); continue; }
    if (st.isFile()) { try { const to = path.join(dir, 'files', rel); fs.mkdirSync(path.dirname(to), { recursive: true }); require('./fs-retry').copyFileSyncRetry(src, to); kept.push(rel); } catch (ex) { skipped.push(rel); skipWhy.push(`${rel}(사본 실패 ${(ex && (ex.code || ex.message)) || ex})`); } }
  }
  const own = new Set(kept.map(tlc)); const dirFiles = [...new Set(inDir)].filter(x => !own.has(tlc(x))); kept.push(...dirFiles); // dirFiles = 폴더 대상에서 펼친 파일(대상에 이름이 적힌 파일 제외)
  writeJson(path.join(dir, 'before.json'), { at: nowLocal(), kept, absent, dirs, absentDirs, dirFiles, skipped, skipWhy, git: gitNow !== undefined ? gitNow : agent.gitDirty() });
  try { fs.rmSync(path.join(dir, 'after.json'), { force: true }); } catch { }
  require('./orch-replay').clearUsed(dir); // 개선안 20261214225437_SELF: 이어받은 앞 실행 기록은 시도마다 새로 정함
  return { dir, kept, absent, dirs, absentDirs, dirFiles, skipped, skipWhy };
}
// ── 폴더 대상(개선안 20261205140647_SELF) ──
//   dirs = 반영 전에 있던 폴더(안의 파일 사본을 뜸), absentDirs = 반영 전에 없던 폴더, dirFiles = dirs 에서 펼친 파일(kept 에도 들어감)
//   폴더 하나가 DIR_MAX_FILES 개나 backupMaxMB 를 넘거나 .vibe 아래(실행 중 계속 바뀌는 기록)면 사본을 뜨지 않고 종전처럼 파일 단위로 처리함. 실측 12-12: 대상이던 tools/VibeManager 20,000개 넘음, Doc/asisfacts 2,581MB
const DIR_MAX_FILES = 3000;
const tlc = s => { const t = String(s).replace(/\\/g, '/').replace(/^\.\//, ''); return process.platform === 'win32' ? t.toLowerCase() : t; };
function backupDir(root, rel, o) {
  if (!fs.existsSync(path.join(root, rel))) { o.absentDirs.push(rel); return; }
  if (/^\.vibe(\/|$)/i.test(rel)) return;
  const over = why => { o.skipped.push(rel); o.skipWhy.push(`${rel}(폴더 ${why})`); };
  const fl = pt.dirFiles(root, rel, DIR_MAX_FILES); if (!fl) return over(`파일 ${DIR_MAX_FILES}개 넘음`);
  let sum = 0; for (const f of fl) { try { sum += fs.statSync(path.join(root, f)).size; } catch { /* 그 사이 없어짐 */ } }
  if (o.maxB > 0 && sum > o.maxB) return over(`${Math.round(sum / 1048576)}MB > ${Math.round(o.maxB / 1048576)}MB`);
  for (const f of fl) { const to = path.join(o.dir, 'files', f); try { fs.mkdirSync(path.dirname(to), { recursive: true }); require('./fs-retry').copyFileSyncRetry(path.join(root, f), to); o.inDir.push(f); } catch (ex) { o.skipped.push(f); o.skipWhy.push(`${f}(사본 실패 ${ex.code || ex.message})`); } }
  o.dirs.push(rel);
}
/** 대상 안 파일인가: 사본 있는 대상, 반영 전 없던 대상, 대상 폴더 아래 파일 */
function inTargets(snap) {
  const s = new Set([...((snap && snap.kept) || []), ...((snap && snap.absent) || [])].map(tlc)); const ds = dirsOf(snap);
  return f => s.has(tlc(f)) || ds.some(d => pt.under(d, f));
}
const dirsOf = snap => [...((snap && snap.dirs) || []), ...((snap && snap.absentDirs) || []), ...((snap && snap.absent) || [])]; // absent 포함 = 끝 / 없이 적은 새 폴더(p4/B3 (신규))
/** 반영 전에 있던 폴더 대상에 새로 생긴 파일 */
function newInDirs(root, b) { const known = new Set([...(b.kept || []), ...(b.absent || []), ...(b.skipped || [])].map(tlc)); return (b.dirs || []).flatMap(d => pt.dirFiles(root, d) || []).filter(f => !known.has(tlc(f))); }
/** 폴더 안 파일을 AI 가 바꿨는가: 편집 기록이 있거나 셸 명령이 그 파일을 쓰거나 폴더 경로를 적음. 실행 기록이 없으면 null(모름) */
function aiInDir(info, b, f) { return aiWrote(b, null, info, null)(f).ai; }
/** 개선안 20261217111245_SELF: 파일이 AI 편집인지 판정하는 함수 1개. applySet, revertOutside, aiInDir, wroteNow, restoreTargets 가 이 결과만 씀.
 *  반환 = f => { ai: true|false|null, why }. 근거 순서 = 편집 도구 기록(ops) → 셸 명령 쓰기(shellWritesFile, 폴더 대상 경로) → changed_files(said)와 종료 지문(after.sig) → 모름(null).
 *  why: ops, shell, said(종료 지문과 같음), said-later(AI 가 끝난 뒤 바뀜, ai false), said-nosig(종료 지문 없음), none(실행 기록에 없음), unknown(실행 기록 없음) */
function aiWrote(snap, after, info, said) {
  const ok = !!(info && info.ok); const edited = ((info && info.ops) || []).map(o => String(o.file)); const ops = new Set(edited.map(tlc)); const shells = ok ? (info.shells || []) : [];
  const saidL = new Set(said ? [...said].map(x => tlc(pt.norm(String(x)))) : []); const dirs = (snap && snap.dirs) || []; const root = P().root;
  const judge = f => {
    const k = tlc(f); if (ops.has(k)) return { ai: true, why: 'ops' };
    const ds = dirs.filter(d => pt.under(d, f)).map(d => d.toLowerCase());
    if (shells.some(c => { const s = String(c).replace(/\\+/g, '/').toLowerCase(); return ds.some(d => s.includes(d)) || require('./orch-undo').shellWritesFile(c, f); })) return { ai: true, why: 'shell' };
    if (saidL.has(k)) { const sig = after && after.sig; if (!sig || !(f in sig)) return { ai: true, why: 'said-nosig' }; return sig[f] !== fileSig(path.join(root, f)) ? { ai: false, why: 'said-later' } : { ai: true, why: 'said' }; }
    return ok ? { ai: false, why: 'none' } : { ai: null, why: 'unknown' };
  };
  judge.edited = edited; judge.shells = shells; return judge; // edited = 편집 도구 기록의 파일(기록 순서), shells = 셸 명령(실행 기록 있을 때)
}
/** 이름 끝에 .bak_failed_<개선안> 을 붙여 치움. 같은 이름이 있으면 _2, _3 을 더 붙임 */
function moveAside(full, id) { const to = `${full}.bak_failed_${id}`; let t = to; for (let i = 2; fs.existsSync(t); i++) t = `${to}_${i}`; fs.renameSync(full, t); return t; }
async function changedSince(dir) {
  const before = readJson(path.join(dir, 'before.json'), {}).git; const after = await agent.gitDirtyAsync(); if (!before || !after) return null;
  return Object.keys(after).filter(f => !(f in before) || before[f] !== after[f]).map(f => f.replace(/\\/g, '/')).filter(f => !f.startsWith('.vibe/') && !/\.bak_/.test(f));
}
const fileSig = f => { try { const st = fs.statSync(f); return `${st.size}|${Math.round(st.mtimeMs)}`; } catch { return ''; } };
/** Claude 가 끝난 직후 대상 파일 지문을 남긴다. 되돌릴 때 이 지문과 다르면 그 뒤 다른 쪽이 고친 것이므로 덮지 않는다 */
function markAfter(pr, logRel) { const root = P().root; const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); const b = readJson(path.join(dir, 'before.json'), null); if (!b) return; const sig = {}; for (const rel of [...(b.kept || []), ...(b.absent || [])]) sig[rel] = fileSig(path.join(root, rel)); const dirNew = newInDirs(root, b); for (const rel of dirNew) sig[rel] = fileSig(path.join(root, rel)); writeJson(path.join(dir, 'after.json'), { at: nowLocal(), sig, dirNew, log: logRel || '' }); } // 2026-11-20 log = AI 실행 기록(되돌릴 때 AI 편집만 거꾸로 적용, orch-undo.js)
/** 2026-11-23 사용자 지시 'VMO EVENTS 반영 실패 사유 찾아 보완': 반영 실패로 대상을 되돌릴 때 AI 가 대상 밖에 만든 새 파일과 대상 밖 파일 편집도 되돌린다.
 *  사고: 12:11 개선안 20261120183740_VISION 되돌림 뒤 AI 가 새로 만든 orch-worklist.js, test/t_orch_worklist.js 와 test/t_orch_usercheck.js U3 장부 시험 편집이 남음.
 *  그 뒤 모든 게이트에서 t_orch_worklist, t_orch_usercheck 가 실패해 '반영 전부터 어긋난 항목'이 늘고 12:46 000234_VISION, 16:18 000933_SELF_2 실패 판정에 섞임.
 *  새 파일 = <파일>.bak_failed_<개선안> 으로 이름을 바꿔 둠(시험 목록, require 에서 빠짐). 기존 파일 = AI 편집만 거꾸로 적용(orch-undo). AI 가 쓰지 않은 파일은 그대로 */
/** git 이 추적하는 파일인가(저장소 밖, git 없음 = false → 종전처럼 생성 시각으로 판단) */
function gitTracked(root, rel) {
  try { return require('./proc-registry').cp('orch-improve').spawnSync('git', ['ls-files', '--error-unmatch', '--', rel], { cwd: root, windowsHide: true, timeout: 15000 }).status === 0; } catch { return false; }
}
/** 개선안 20261127104158_SELF: Claude 실행 기록의 AI 편집(orch-undo readOps)은 이 함수에서만 읽는다 */
function aiOps(logRel) {
  if (!logRel) return { ok: false, ops: [], why: '실행 기록 경로 없음' };
  try { return require('./orch-undo').readOps(P().root, logRel); } catch (e) { errlog.note('orch-improve', 'aiOps', e); return { ok: false, ops: [], why: e.message }; }
}
/** 개선안 20261127104158_SELF: 반영 파일 집합 1회 계산. 되돌리기, 겹침 판정, CHANGELOG 목록, 설치 폴더 복사가 이 객체만 씀(win32 = 소문자 비교, 원래 이름 보관).
 *  kept = 사본 있는 대상, absent = 반영 전 없던 대상, skipped = 삭제 안이라 사본 안 만든 대상, ai = AI 편집 파일, aiNew = 대상 밖 AI 편집,
 *  foreign = AI 가 고치지 않은 VM, 점검 도구 파일 변경(다른 작업), outside = 대상 밖 변경 전체, vmCopy = 설치 폴더 복사 목록(대상 + AI 편집 중 tools/VibeManager, foreign 제외) */
/** 개선안 20261216072202_SELF: 스크립트로 고친 대상 밖 파일(scripted). 조건 4개 = 결과 JSON changed_files(said)에 적힘, 반영 중 바뀐 대상 밖 파일, 파일 이름이 셸 명령이나 저장소 밖 Write 스크립트 내용에 있음, others(f) 아님.
 *  실례 2026-12-13 08:58 20261212020217_SELF: Write %TEMP%/vm_r499_edit.js → node 실행 → vm-settings-env.js 를 고쳤으나 편집 기록에 없어 foreign 으로 분류, 설치 폴더 복사에서 빠짐 */
function scriptedOf(judge, outside, said, others, aiL, lc) {
  const saidL = new Set((said || []).map(x => lc(pt.norm(String(x))))); if (!saidL.size || !outside.length) return [];
  const root = P().root; const texts = (judge.shells || []).map(String);
  for (const f of judge.edited) { const s = String(f).replace(/\\/g, '/'); if (!s.startsWith('../') && !path.isAbsolute(s)) continue; const full = path.resolve(root, s); try { const st = fs.statSync(full); if (st.isFile() && st.size < 2e6) texts.push(fs.readFileSync(full, 'utf8')); } catch { } } // 저장소 밖 Write 스크립트(%TEMP% 등, readOps 는 저장소 기준 '../' 경로) 내용
  if (!texts.length) return []; const blob = lc(texts.join('\n').replace(/\\+/g, '/'));
  return outside.filter(f => saidL.has(lc(f)) && !aiL.has(lc(f)) && !/\.bak_/.test(f) && !(others && others(f)) && blob.includes(lc(path.posix.basename(f))));
}
function applySet(snap, files, logRel, info0, opt) {
  const lc = s => (process.platform === 'win32' ? String(s).toLowerCase() : String(s)); const nm = s => String(s).replace(/\\/g, '/').replace(/^\.\//, '');
  const info = info0 || aiOps(logRel); const judge = aiWrote(snap, null, info, null); const o = opt || {};
  const aiDone = judge.edited.map(nm); // 편집 도구 기록 순서 유지. 셸로 쓴 파일은 바뀐 파일(files) 중 aiWrote 판정으로 더함
  const ai0 = [...new Set(aiDone.concat((files || []).map(nm).filter(f => judge(f).why === 'shell')))]; const aiL = new Set(ai0.map(lc));
  const kept = ((snap && snap.kept) || []).map(nm); const absent = ((snap && snap.absent) || []).map(nm); const inT = inTargets(snap);
  const dirL = new Set(((snap && snap.dirFiles) || []).map(lc)); // 폴더에서 펼친 파일은 바뀐 것만 목록에 넣음
  const fl = files ? files.map(nm) : null; const all = fl || [];
  const outside = all.filter(f => !inT(f));
  const aiNew = outside.filter(f => aiL.has(lc(f)));
  // 개선안 20261216072202_SELF: scripted = 스크립트로 고친 대상 밖 파일. foreign 에서 빼고 vmCopy, ai(CHANGELOG 목록)에 넣음. aiNew(되돌리기 대상)에는 넣지 않음. opt.scripted(이미 센 목록)이 있으면 그대로 씀
  const scripted = Array.isArray(o.scripted) ? o.scripted.map(nm).filter(f => all.includes(f)) : scriptedOf(judge, outside, o.said, o.others, aiL, lc); const scL = new Set(scripted.map(lc));
  const ai = [...new Set(ai0.concat(scripted))];
  const foreign = all.filter(f => /^tools\/(?:VibeManager|Harness|E2E|Docs)\//.test(f) && !/\.bak_/.test(f) && !aiL.has(lc(f)) && !scL.has(lc(f)) && !inT(f));
  const own = kept.filter(f => !dirL.has(lc(f)) || aiL.has(lc(f))); const target = [...new Set(own.concat(all.filter(f => dirsOf(snap).some(d => pt.under(d, f)))))]; // target = CHANGELOG 대상 목록(이름이 적힌 대상 + 폴더 안에서 바뀐 파일)
  const VM = 'tools/VibeManager/'; const pool = fl ? own.concat(fl.filter(f => aiL.has(lc(f)) || scL.has(lc(f)) || inT(f))) : own;
  const vmCopy = [...new Set(pool.filter(x => x.startsWith(VM) && !/\.bak_/.test(x)).map(x => x.slice(VM.length)))];
  return { info, kept, absent, target, skipped: ((snap && snap.skipped) || []).slice(), ai, aiNew, scripted, foreign, outside, vmCopy, files: fl };
}
function revertOutside(pr, files, snap, logRel, info0, scripted) {
  const root = P().root; const out = { moved: [], undone: [], left: [], ai: [], note: '' }; if (!files || !files.length || !snap) return out;
  const scL = new Set((scripted || []).map(tlc)); // 개선안 20261216072202_SELF: 스크립트로 고친 대상 밖 파일 = 편집 기록이 없어 거꾸로 적용 못 함 → 되돌리지 못함(확인 필요)
  const undo = require('./orch-undo'); const info = info0 || aiOps(logRel);
  const judge = aiWrote(snap, null, info, null);
  const t0 = pr.applyStartMs || 0; // 반영 시작 시각(applyStartMs = Claude 부르기 전)보다 뒤에 생긴 파일만 새 파일
  // 2026-11-23 개선안 20261123145412_VISION_2: 경로 제한(tools/VibeManager|Harness|E2E|Docs)을 없앰. 실행 기록의 AI 편집이면 대상 밖 어디든 되돌린다.
  //   out.ai = 실행 기록에 있는 대상 밖 파일(되돌림, 치움, 되돌리지 못함 전부). 실패 이력의 '대상 밖 변경 … 그대로 남음' 문구에서 뺀다(outsideLeft)
  const inT = inTargets(snap);
  for (const f of files) {
    if (inT(f)) continue;
    if (scL.has(tlc(f)) && judge(f).ai !== true) { out.ai.push(f); out.left.push(`${f}: 스크립트 편집(편집 기록 없음)`); continue; }
    if (/^\.vibe\//.test(f) || /\.bak_/.test(f) || judge(f).ai !== true) continue;
    out.ai.push(f);
    const full = path.join(root, f); let st; try { st = fs.statSync(full); } catch { continue; }
    // 2026-11-25 사용자 승인: 생성 시각만으로 새 파일을 가리면 AI 가 기존 파일을 통째로 다시 쓴 경우(생성 시각이 새로 찍힘)도 새 파일로 보여
    //   07:20 개선안 20261124012049_SELF_3 되돌림이 tools/VibeManager/extension.js 를 .bak_failed 로 치웠다. git 이 추적하는 파일은 기존 파일 = 이름을 바꾸지 않고 AI 편집만 되돌림
    if (t0 > 0 && st.birthtimeMs >= t0 && !gitTracked(root, f)) { try { fs.renameSync(full, `${full}.bak_failed_${pr.id}`); out.moved.push(f); } catch (e) { out.left.push(`${f}: ${e.code || e.message}`); } continue; }
    const r = undo.restoreFile({ root, rel: f, snapFile: path.join(root, '.vibe', 'orch', 'snap', '__none__'), info, wholeOk: () => false });
    if (r.how === 'undo') out.undone.push(f); else if (r.how !== 'same') out.left.push(`${f}: ${r.why}`);
  }
  out.note = [out.moved.length ? `대상 밖 새 파일 ${out.moved.length}개 치움(이름 끝 .bak_failed_${pr.id}): ${out.moved.join(', ')}` : '', out.undone.length ? `대상 밖 파일 AI 편집 되돌림: ${out.undone.join(', ')}` : '', out.left.length ? `대상 밖 파일 되돌리지 못함(확인 필요): ${out.left.join(', ')}` : ''].filter(Boolean).join(' · ');
  if (out.note) { try { errlog.note('orch-improve', 'revertOutside', `${pr.id} ${out.note}`.slice(0, 1500), out.left.length ? undefined : { info: true }); } catch { } }
  return out;
}
/** 대상 밖 변경 중 AI 가 고치지 않은 파일(다른 쪽 변경). revertOutside 가 다룬 AI 편집 파일은 뺀다 */
const outsideLeft = (files, snap, ro, inT = inTargets(snap)) => (files || []).filter(f => !inT(f) && !(ro && ro.ai && ro.ai.includes(f)));
/** 2026-11-23 같은 지시: 게이트 항목 비교는 PASS, FAIL 건수를 빼고 한다(개선안 20261123124752_SELF 내용). 시험을 늘린 개선안이 반영 전부터 있던 실패를 새 실패로 세던 것(12:46 000234_VISION, 16:18 000933_SELF_2) */
// 2026-12-02 사용자 지시 'vmo batch job 의 gate pass 반복 실패 원인 보완': S1 정의 안 된 이름 항목의 줄 번호('169, 170줄')도 뺀다.
//   19:58, 20:11 20261202171801_SELF(18. GATE_PASS 판정) = 반영 전 게이트의 orch-orbit.js 5건(JV_OBJS 169줄)이 다른 작업 편집으로 174줄이 되자 새로 어긋난 5건으로 세어 2회 되돌림
// 2026-12-05 개선안 20261205112606_SELF: 시험 소요 표기(0.1s, 1.9s, 120ms, 2.5초)도 'N초'로 바꿔 뺀다. t_packs.js 실패 문장의 팩별 selftest 초 값이 실행마다 달라
//   반영 전부터 실패하던 t_packs.js 를 새 실패로 세어 11:13, 11:24 20261204230926_SELF 반영이 두 번 되돌려짐
// 2026-12-14 사용자 지시 '반영 전후 비교 수정': 시험(S2) 실패 문장에 든 개선안 번호, 사건 번호, 시각은 시험이 실행마다 새로 만들어 비교에서 뺀다.
//   실례 12-12 22:00 ~ 12-14 10:07 t_orch_agent.js: 반영 전부터 있던 같은 실패 3건을 번호만 달라 새 실패로 세어 되돌림 38회. S2 밖의 항목은 번호가 대상을 가리키므로 그대로 비교
const runVals = s => (/^S2 /.test(s) ? s.replace(/(?<!\d)20\d{12}_([A-Z]+)(?:_\d+)?(?![A-Za-z0-9])/g, '번호_$1').replace(/(?<!\d)20\d{6}_\d{6}_(?=R\d+_)/g, '번호_').replace(/(?<!\d)20\d\d-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)?/g, '시각') : s);
const gateKey = x => runVals(String(x)).replace(/\b(?:PASS|FAIL) \d+(?: · |$)/g, '').replace(/\d+(?:, \d+)*줄/g, 'N줄').replace(/(?<![\w.])\d+(?:\.\d+)?(?:ms|s)(?![A-Za-z0-9])|(?<![\w.])\d+(?:\.\d+)? ?초/g, 'N초');
/** 개선안 20261205120126_SELF: 게이트 문장은 300자에서 잘려 온다(orch-selfcheck keyText, detail, orch-roles). 초 값 자릿수가 바뀌면(0.9s, 10.1s) 잘리는 위치가 밀려 gateKey 뒤 문장 끝이 달라진다.
 *  잘린 문장은 끝의 끊긴 조각(숫자, 건수, 단어)을 빼고, 두 문장이 같이 가진 앞부분으로 비교한다. 안 잘린 문장은 종전처럼 전체 비교 */
const GATE_CUT = 300; const GATE_TAIL = /(?:\b(?:PASS|FAIL) )?(?:\d+, )*[\d.]* ?(?:· ?)?\S{0,40}$/; // 40자 = 빈칸 없는 긴 문장이 통째로 빠지지 않게 함
const gateHead = x => (String(x).length >= GATE_CUT ? gateKey(String(x).slice(0, GATE_CUT).replace(GATE_TAIL, '')) : null);
/** 개선안 20261212152828_SELF: 시험 실행기(test/run_all.js)는 실패 줄을 200자에서 자르고 ' / ' 로 다음 줄을 붙인다. 초 값 자릿수가 바뀌면 잘린 줄 끝이 밀려 문장 가운데가 달라진다.
 *  S2 시험 문장은 머리(파일, exit)와 ' / ' 조각마다 비교. 200자 이상 조각과 300자에서 잘린 문장의 마지막 조각은 끊긴 끝을 빼고 앞부분으로 비교. 조각 수가 다르면 적은 쪽이 300자에서 잘렸을 때만 앞 조각끼리 비교 */
const S2_HEAD = /^S2 \S+ 실패: exit \S+ · PASS \d+ · FAIL \d+ · /; const LINE_CUT = 200;
function gateLines(a, b) {
  const P = x => { x = String(x); const m = S2_HEAD.exec(x); return m ? { head: gateKey(m[0]), ps: x.slice(m[0].length).split(' / '), cut: x.length >= GATE_CUT } : null; };
  const A = P(a), B = P(b); if (!A || !B || A.head !== B.head) return false;
  if (A.ps.length !== B.ps.length && !(A.ps.length < B.ps.length ? A.cut : B.cut)) return false;
  const isCut = (X, i) => X.ps[i].length >= LINE_CUT || (X.cut && i === X.ps.length - 1);
  for (let i = 0; i < Math.min(A.ps.length, B.ps.length); i++) {
    const ka = gateKey(A.ps[i]), kb = gateKey(B.ps[i]); if (ka === kb) continue;
    const ha = isCut(A, i) ? gateKey(A.ps[i].replace(GATE_TAIL, '')) : null, hb = isCut(B, i) ? gateKey(B.ps[i].replace(GATE_TAIL, '')) : null;
    if (ha === null && hb === null) return false;
    if (!(ha !== null && hb !== null ? ha.startsWith(hb) || hb.startsWith(ha) : ha !== null ? kb.startsWith(ha) : ka.startsWith(hb))) return false;
  }
  return true;
}
function gateSame(a, b) {
  const ka = gateKey(a), kb = gateKey(b); if (ka === kb) return true;
  if (gateLines(a, b)) return true;
  const ha = gateHead(a), hb = gateHead(b); if (ha === null && hb === null) return false;
  if (ha !== null && hb !== null) return ha.startsWith(hb) || hb.startsWith(ha);
  return ha !== null ? kb.startsWith(ha) : ka.startsWith(hb);
}
const gateHas = (list, x) => (list || []).some(y => gateSame(y, x));
/** 2026-12-14: 반영 전에 있던 실패인가. 시험(S2) 문장은 실패 줄 5개, 300자까지만 남아 늘어난 실패가 잘린 뒤에 있으면 문장이 같음. FAIL 건수가 반영 전보다 늘면 새 실패로 셈 */
const failN = x => { const m = /^S2 .*? · FAIL (\d+)(?: · |$)/.exec(String(x)); return m ? Number(m[1]) : null; };
const gateOld = (list, x) => { const n = failN(x); return (list || []).some(y => gateSame(y, x) && !(n !== null && failN(y) !== null && n > failN(y))); };
/** 개선안 20261202201841_SELF: 반영 뒤 게이트에서 새로 어긋난 항목(표시 문장 목록). S1, S2, S4 = 실패 항목 전부의 고유 키(detailKeys)와 줄 번호, 건수를 뺀 문장으로 비교(앞 5건 밖에 있던 항목이 앞으로 와도 새 항목 아님).
 *  같은 키라도 문장이 다르면 새 항목(S2 같은 시험 파일의 다른 실패). 키가 없는 항목(S11, G-FE, G-ENG)과 반영 전 결과에 키가 없을 때는 종전 gateKey 문장 비교 */
const KEYED_GATE = /^S[124] /;
function gateNewBad(pre, post) {
  pre = pre || {}; post = post || {}; const pd = post.detail || []; const preText = pre.detail || [];
  if (!Array.isArray(pre.detailKeys) || !Array.isArray(post.detailKeys)) return pd.filter(x => !gateOld(preText, x));
  const preBy = new Map(); pre.detailKeys.forEach((k, n) => { if (!preBy.has(k)) preBy.set(k, []); preBy.get(k).push((pre.keyText || [])[n] || ''); });
  const out = []; post.detailKeys.forEach((k, n) => { const t = (post.keyText || [])[n] || ''; if (!gateOld(preBy.get(k), t)) out.push(t || k); });
  for (const x of pd) if (!KEYED_GATE.test(x) && !gateHas(preText, x)) out.push(x);
  return out;
}
/** 개선안 20261210120348_INC: 반영 전부터 실패한 시험 파일이 이 안의 대상(testsAdded 포함)이면 다른 진행 중 안의 편집이 남아서인지 찾음. 표시만 하고 합격 판정은 바꾸지 않음.
 *  사례 12-10 06:29 20261209070758_INC: 20261210001840_INC 의 t_tokwatch.js 편집이 되돌림 뒤에도 남아 T5 FAIL 4건. 기존 실패로만 적히고 원인 안이 이력에 없었음
 *  근거 = 진행 중 안의 AI 실행 기록에 있는 편집 글이 지금 파일에 그대로 있음. 보는 파일 = 그 시험과 시험이 부르는 tools/VibeManager/<이름>.js. 통째로 쓴 파일(Write)은 반영 직후 지문(after.json)이 같을 때만 남은 것으로 봄
 *  반환 [{ file, checked(대조한 안 수), causes: [{ id, status, files: ['이름 남은 편집/전체 편집'] }] }] */
function preFailCause(pr, selfPre, o) {
  o = o || {}; const root = P().root; const failed = new Set();
  for (const k of (selfPre && selfPre.detailKeys) || []) { const m = /^S2\|(t_[\w.-]+\.js)$/.exec(String(k)); if (m) failed.add(m[1].toLowerCase()); }
  for (const x of (selfPre && selfPre.detail) || []) { const m = /^S2 (t_[\w.-]+\.js) 실패: /.exec(String(x)); if (m) failed.add(m[1].toLowerCase()); }
  const mine = [...new Set([...(pr.targets || []), ...(pr.testsAdded || [])].map(t => pt.norm(t)))].filter(t => /^tools\/VibeManager\/test\/t_[\w.-]+\.js$/i.test(t) && failed.has(t.split('/').pop().toLowerCase()));
  if (!mine.length) return [];
  const read = o.read || (rel => { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch { return ''; } });
  const early = (liveCtx && liveCtx.early) || new Map(); const logs = new Map();
  const open = (o.list || list()).filter(q => q.id !== pr.id && (/^(pending|approved|applying|apply-failed)$/.test(q.status) || ((q.status === 'applied' || q.dupMinor) && early.has(q.id))));
  const opsOf = l => { if (!logs.has(l)) logs.set(l, aiOps(l).ops || []); return logs.get(l); };
  const eol = s => String(s || '').replace(/\r\n/g, '\n');
  return mine.map(file => {
    const tx = read(file); const near = [...new Set([...tx.matchAll(/['"`/]([\w.-]+?)(?:\.js)?['"`]/g)].map(m => `tools/VibeManager/${m[1]}.js`))].filter(f => fs.existsSync(path.join(root, f)));
    const look = [file, ...near]; const text = new Map(); const textOf = f => { if (!text.has(f)) text.set(f, eol(f === file ? tx : read(f))); return text.get(f); };
    const causes = []; let checked = 0;
    for (const q of open) {
      const tg = new Set((q.targets || []).map(t => tlc(pt.norm(t)))); const fs1 = look.filter(f => tg.has(tlc(f))); if (!fs1.length) continue;
      const af = readJson(path.join(orchDir(), 'snap', `prop_${q.id}`, 'after.json'), null) || {};
      const lg = [...new Set([...(q.history || []).map(h => h.log), af.log].filter(Boolean))]; if (!lg.length) continue; checked++;
      const files = [];
      for (const f of fs1) {
        const ops = lg.flatMap(opsOf).filter(x => tlc(x.file) === tlc(f)); if (!ops.length) continue;
        const ed = new Map(); for (const e of ops.flatMap(x => x.edits || [])) { const neu = eol(e.neu), old = eol(e.old); if (neu && neu !== old && !old.includes(neu)) ed.set(`${old}\u0000${neu}`, neu); }
        const left = [...ed.values()].filter(s => textOf(f).includes(s)).length; const sg = (af.sig || {})[f];
        if (left) files.push(`${f.split('/').pop()} ${left}/${ed.size}`); else if (ops.some(x => x.kind === 'write') && sg && sg === fileSig(path.join(root, f))) files.push(`${f.split('/').pop()} 통째로 씀`);
      }
      if (files.length) causes.push({ id: q.id, status: q.status, files });
    }
    const own = c => (c.files.some(x => x.startsWith(`${file.split('/').pop()} `)) ? 0 : 1); causes.sort((a, b) => own(a) - own(b));
    return { file: file.split('/').pop(), checked, causes };
  });
}
/** preFailCause 결과를 이력 글로. 결과 0건이면 빈 글 */
const preFailText = L => (L || []).map(x => `대상 시험 ${x.file} 이 반영 전부터 실패: ${x.causes.length ? `원인 안 ${x.causes.slice(0, 5).map(c => `${c.id}(${STATUS_KO[c.status] || c.status}, 남은 편집 ${c.files.slice(0, 4).join(', ')})`).join(', ')}${x.causes.length > 5 ? ` 외 ${x.causes.length - 5}건` : ''}` : `다른 진행 중 안의 남은 편집 없음(대조한 안 ${x.checked}건), 원인 미확인`}`).join(' / ');
/** 개선안 20261212215625_SELF: 실행마다 바뀌는 값(시각, 프로세스 번호, 임시 폴더 번호)을 종류별 치환 없이 찾음. pre = 반영 전 문장, a = 반영 뒤 게이트 문장, b = 같은 코드로 다시 돌린 문장.
 *  gateKey 를 적용한 낱말을 자리마다 비교. pre 와 a 가 다른 자리는 a 와 b 도 다르고 숫자를 N 으로 바꾼 모양이 셋 다 같을 때만 같은 실패. a 와 b 가 같으면 안이 바꾼 값이라 새 실패.
 *  300자에서 잘린 문장은 끊긴 끝 낱말을 빼고 같이 가진 길이까지만 봄. 안 잘린 문장이 더 짧으면 낱말이 늘어난 것이라 새 실패. 반환 = 바뀐 낱말 목록(a 기준), 새 실패면 null */
function rerunVals(pre, a, b) {
  if (![pre, a, b].every(x => typeof x === 'string' && x) || failN(pre) !== failN(a)) return null;
  const W = [pre, a, b].map(x => {
    const head = gateHead(x); const w = (head === null ? gateKey(x) : head).split(/\s+/).filter(Boolean);
    if (head !== null && /\S{41}$/.test(x.slice(0, GATE_CUT))) w.pop(); // GATE_TAIL 은 40자까지만 지워 긴 낱말의 앞 조각이 남음
    return { w, cut: head !== null };
  });
  const len = Math.min(...W.map(x => x.w.length)); if (!len || W.some(x => !x.cut && x.w.length === len && W.some(y => y.w.length > len))) return null;
  const shape = s => s.replace(/\d+/g, 'N'); const vals = [];
  for (let i = 0; i < len; i++) {
    const [p, x, y] = W.map(v => v.w[i]); if (p === x) continue;
    if (x === y || shape(p) !== shape(x) || shape(x) !== shape(y)) return null;
    vals.push(x);
  }
  return vals;
}
const sameByRerun = (pre, a, b) => rerunVals(pre, a, b) !== null;
/** 개선안 20261201160652_VISION_2: 새로 어긋난 항목이 시험(S2 <파일> 실패)뿐일 때 실패한 시험 파일만 다시 실행(sc.rerunTests). 두 번 실패한 것만 keep, 나머지 판정 값은 첫 게이트 g 를 그대로 씀.
 *  파일 이름을 못 읽는 항목(시험 실행기 결과 없음)이 있거나 다시 실행 결과가 없으면(실행기 오류, 시간 초과) 종전처럼 게이트 전체를 1회 다시 실행.
 *  병렬 묶음(ctx)은 첫 게이트의 S2 실패 파일 전부를 ctx.once('post2') 로 1회만 다시 실행. 반환 { g, newBad, log, mode: 'none'|'tests'|'gate' } */
async function flakyRecheck(o) {
  const { sc, selfPre, gOpt, ctx } = o; const g = o.g; const newBad = o.newBad || [];
  if (!newBad.length || !newBad.every(x => /^S2 /.test(x))) return { g, newBad, log: '', mode: 'none' };
  const fileOf = x => (/^S2 (t_[\w.-]+\.js) 실패: /.exec(String(x)) || [])[1] || '';
  const mine = newBad.map(fileOf); let rr = null;
  if (mine.every(Boolean) && sc && typeof sc.rerunTests === 'function') {
    const files = [...new Set([...(ctx ? (g.detailKeys || []).map(k => (/^S2\|(t_[\w.-]+\.js)$/.exec(String(k)) || [])[1]).filter(Boolean) : []), ...mine])];
    try { rr = ctx ? await ctx.once('post2', () => sc.rerunTests(files)) : await sc.rerunTests(files); } catch (ex) { errlog.note('orch-improve', 'rerunTests', ex); rr = null; }
    if (rr && (!Array.isArray(rr.files) || !Array.isArray(rr.failed) || mine.some(f => !rr.files.includes(f)))) rr = null;
  }
  if (rr) {
    const again = new Set(rr.failed); const twice = newBad.filter(x => again.has(fileOf(x))); const drop = newBad.filter(x => !again.has(fileOf(x)));
    // 개선안 20261212215625_SELF: 반영 전부터 있던 같은 실패(실행마다 바뀌는 값만 다름)를 뺌. 흔들리는 시험이 아니라 flakyLedger 에는 적지 않음
    const textOf = (r, f) => { const n = ((r && r.detailKeys) || []).indexOf(`S2|${f}`); return n < 0 ? '' : ((r.keyText || [])[n] || ''); };
    const vals = new Set(); const keep = twice.filter(x => { const f = fileOf(x); const v = rerunVals(textOf(selfPre, f), x, textOf(rr, f)); if (v) v.forEach(w => vals.add(w.slice(0, 60))); return !v; }); const old = twice.length - keep.length;
    const log = `게이트 시험 다시 실행(실패한 시험 파일만): ${rr.files.join(', ').slice(0, 300)} ${rr.sec}초 · 다시 실패 ${twice.length}건${old ? ` · 반영 전부터 있던 같은 실패 ${old}건 제외(실행마다 바뀌는 값 ${[...vals].slice(0, 3).join(', ')})` : ''}${drop.length ? ` · 한 번만 실패한 시험 ${drop.length}건은 흔들리는 시험으로 보고 제외(${drop.slice(0, 2).join(' / ').slice(0, 200)})` : ''}`;
    flakyLedger(sc, drop, fileOf, o.id);
    return { g: Object.assign({}, g, { text: `${g.text}, 시험 다시 실행 ${rr.files.length}개 파일 ${rr.sec}초(다시 실패 ${rr.failed.length})` }), newBad: keep, log, mode: 'tests' };
  }
  const g2 = ctx ? await ctx.once('post2g', () => sc.gate(gOpt)) : await sc.gate(gOpt); const bad2 = gateNewBad(selfPre, g2); const keep = newBad.filter(x => gateHas(bad2, x)); const gone = newBad.filter(x => !gateHas(bad2, x));
  const log = keep.length < newBad.length ? `게이트 재실행: 한 번만 실패한 시험 ${newBad.length - keep.length}건은 흔들리는 시험으로 보고 제외(${gone.slice(0, 2).join(' / ').slice(0, 200)})` : '';
  flakyLedger(sc, gone, fileOf, o.id);
  return { g: g2, newBad: bad2.filter(x => gateHas(keep, x)), log, mode: 'gate' };
}
/** 개선안 20261209072450_SELF: 게이트에서 흔들린다고 뺀 시험을 자가진단 원장(flaky_tests.jsonl, src gate)에 덧붙임. 판정에는 쓰지 않음 */
function flakyLedger(sc, drop, fileOf, id) {
  if (!drop || !drop.length || !sc || typeof sc.flakyNote !== 'function') return 0;
  try { return sc.flakyNote(drop.map(x => ({ file: fileOf(x), first: String(x).replace(/^S2 t_[\w.-]+\.js 실패: /, ''), src: 'gate', id: id || '' })).filter(r => r.file)); } catch (ex) { errlog.note('orch-improve', 'flakyLedger', ex); return 0; }
}
/** 2026-11-23 같은 지시: Claude 반영 세션(--permission-mode acceptEdits)은 .claude/ 아래 설정 파일을 고칠 수 없다(18:12 20261122140538_VISION 'you haven't granted it yet'). 이런 대상이 든 안은 AI 를 부르지 않는다 */
const CLAUDE_PROTECTED = /^\.claude\/settings(?:\.local)?\.json$/;
// 2026-12-04 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 그 밖은 전부 자동': 반영 세션 권한. .claude/ 아래 대상 = 권한 확인 없음(acceptEdits 가 거부함), 저장소 밖 대상 = 그 폴더를 작업 폴더로 더함
function applyPerm(pr) {
  const o = {}; let ts = []; try { ts = pt.targets(pr); } catch { ts = []; }
  if (ts.some(t => /^\.claude\//.test(t))) o.permissionMode = 'bypassPermissions';
  // 개선안 20261204085337_INC: 승인 이력(사람, VMO 자동)이 없는 안은 넘기지 않음. 임시 폴더와 orch.outsideAutoRoots 아래는 runClaude 가 이미 더하므로 뺌
  if (!((pr && pr.history) || []).some(h => /^(승인$|승인 접수|대기한 승인)/.test(String((h && h.what) || '')))) return o;
  const low = s => path.resolve(String(s)).replace(/[\\/]+$/, '').toLowerCase(); const c = cfg();
  const had = [require('os').tmpdir()].concat(Array.isArray(c.outsideAutoRoots) ? c.outsideAutoRoots : []).filter(r => /^[A-Za-z]:[\\/]./.test(String(r || ''))).map(low);
  const out = t => /^[A-Za-z]:[\\/]/.test(t) && !had.some(r => low(t) === r || low(t).startsWith(r + path.sep));
  const dirs = [...new Set(ts.filter(out).map(t => path.dirname(t.replace(/[\\/]+$/, ''))).filter(d => d.length > 3))];
  if (dirs.length) o.addDirs = dirs; return o;
}
/** 2026-12-08 안 자체는 합격했는데 다른 안, 다른 작업 때문에 되돌릴 때 AI 편집 결과 보관(orch-replay.keep). 다시 반영 때 대상 파일이 같으면 Claude 를 부르지 않음 */
function keepReplay(c, out, logRel, aiNew, skipped) {
  if (cfg().applyReplay === false) return;
  // 개선안 20261205140647_SELF: 보관본(orch-replay)은 파일 대상만 담음. 폴더 안 새 파일이 있으면 사본 없는 대상으로 넘겨 보관하지 않게 함
  { const made = dirMade(c); if (made.length) skipped = [...(skipped || []), ...made]; }
  try { const k = require('./orch-replay').keep({ root: P().root, snapDir: path.join(orchDir(), 'snap', `prop_${c.id}`), pr: c, out, log: logRel || '', aiNew, skipped }); if (k.kept) log(c, 'VMO', `AI 편집 결과 보관(다시 반영 때 대상 파일 ${k.n}개가 지금 반영 전 내용과 같으면 Claude 를 부르지 않고 다시 씀)`); } catch (ex) { errlog.note('orch-improve', 'keepReplay', ex); }
}
/** 폴더 대상에 새로 생긴 파일, 반영 전에 없던 폴더. 보관본(orch-replay)은 파일 대상만 담음 */
function dirMade(c) { const root = P().root; const b = readJson(path.join(orchDir(), 'snap', `prop_${c.id}`, 'before.json'), null) || {}; return [...newInDirs(root, b), ...[...(b.absentDirs || []), ...(b.absent || [])].filter(d => pt.isDirTarget(d, root))]; }
// ── 시간 제한으로 끊긴 반영의 편집 보관과 이어서 하기(개선안 20261214225437_SELF) ──
//   종전 = 끊기면 편집을 되돌리고 다음 시도가 처음부터 다시 함. 지금 = 되돌리기 전에 보관(orch-replay keepPartial)하고 다음 시도가 그 편집부터 이어서 함(takePartial)
//   끄기 = harness.json orch.applyPartial false(지시문의 끊기는 시각 줄도 빠짐)
const partialOn = () => cfg().applyPartial !== false;
/** 이 반영이 끊기는 시각. agentTimeoutMin 과 BATCH JOB 시간 초과 보류(orch-slow.js) 남은 시간 중 짧은 쪽. BATCH JOB 순서 밖 안, batchSlowMin 0 = agentTimeoutMin 만 */
function cutTime(pr) {
  const m = cfg().agentTimeoutMin; const now = Date.now(); let sec = Math.max(1, Number(m != null ? m : 30) || 0) * 60;
  try { const sl = require('./orch-slow'); const lim = sl.limitSec(); const st = lim > 0 ? require('./orch-batch').state() : null;
    if (st && Array.isArray(st.order) && st.order.includes(pr.id)) sec = Math.min(sec, Math.max(0, lim - sl.spentSec(get(pr.id) || pr, now))); } catch (ex) { errlog.note('orch-improve', 'cutTime', ex); }
  return { ms: now + sec * 1000, min: Math.floor(sec / 60) };
}
function cutLines(pr) {
  if (!partialOn()) return []; const c = cutTime(pr);
  return [`이 반영은 ${nowLocal(c.ms).slice(0, 19).replace('T', ' ')} 에 끊긴다(지금부터 ${c.min}분). 남은 시간보다 오래 걸릴 명령은 시작하지 않는다. 전체 시험처럼 긴 검증은 개별 시험을 다 통과한 뒤 1회만 돌린다. 끝내지 못한 검증 항목은 통과로 적지 않는다.`];
}
/** 반영 시작 직전: 보관한 편집이 있으면 대상 파일에 쓰고 이어서 하라는 지시문을 돌려줌. 없거나 쓸 수 없으면 '' */
function resumeNote(pr, snap) {
  if (!partialOn()) return '';
  try { const k = require('./orch-replay').takePartial({ root: P().root, snapDir: snap.dir, pr });
    if (!k.ok) { if (k.skip !== '보관본 없음') { log(pr, 'VMO', `보관한 편집을 쓰지 않고 처음부터 함: ${k.skip}`); save(pr); } return ''; }
    log(pr, 'VMO', `보관한 편집에서 이어서 함: 앞 시도(${k.stoppedBy})가 바꾼 대상 파일 ${k.n}개 · 앞 실행 기록 ${k.logs.join(', ')}`); save(pr);
    return ['', '', '[앞 시도의 편집이 들어가 있음]', `앞 반영이 시간 제한으로 끊겼고 끊기기 전 편집이 대상 파일 ${k.n}개에 들어가 있다. 앞 실행 기록: ${k.logs.map(l => String(l).replace(/\\/g, '/')).join(', ')}`,
      '앞 실행 기록의 끝부분에서 어디까지 했는지 보고, 남은 편집과 남은 검증부터 이어서 한다. 들어가 있는 편집을 처음부터 다시 쓰지 않는다. 검증 항목은 앞 시도의 결과를 쓰지 않고 전부 다시 확인한다.',
      '들어가 있는 편집은 이 안의 편집이다. 더 고칠 것이 없어도 already_applied 가 아닌 applied 를 true 로 낸다.'].join('\n');
  } catch (ex) { errlog.note('orch-improve', 'resumeNote', ex); return ''; }
}
/** 반영 실행이 끝난 뒤, 되돌리기 전: 시간 제한으로 끊겼으면 편집을 보관. 반환 = keepPartial 결과, 시간 제한이 아니면 null.
 *  시작하지 못함과 창 종료는 앞 보관본을 남기고, 그 밖의 끝은 지움. '시간 초과'(agentTimeoutMin)는 두 번째면 보관하지 않음 */
function partialEnd(cur, r, set, snap, sec) {
  if (!partialOn() || r.limited || (!r.result && r.stoppedBy === 'VS Code 종료')) return null; const rp = require('./orch-replay');
  if (r.result || !/^시간 초과( 보류)?$/.test(r.stoppedBy || '')) { rp.dropPartial(snap.dir); return null; }
  const inT = inTargets(snap); let k = rp.keepPartial({ root: P().root, snapDir: snap.dir, pr: cur, stoppedBy: r.stoppedBy, result: r.result, log: r.log, aiNew: set.files ? set.aiNew : set.ai.filter(f => !inT(f)), made: dirMade(cur), skipped: snap.skipped });
  if (k.kept && r.stoppedBy === '시간 초과' && (Number(cur.partialN) || 0) >= 1) { rp.dropPartial(snap.dir); k = { kept: false, n: 0, why: '두 번째 시간 초과', lost: true }; }
  if (!k.kept && k.lost && orchEv) orchEv.emit('apply.lost', { id: cur.id, sec, why: k.why });
  return k;
}
const partialText = k => (!k ? '' : k.kept ? `편집 보관: 바뀐 대상 파일 ${k.n}개. 다음 시도가 이어서 함` : k.lost ? `편집을 보관하지 못함(${k.why}). 다음 시도는 처음부터 함` : '');
// ── 반영이 대상 안에 쓴 파일 기록(개선안 20261205131803_SELF) ──
//   종전 = 마지막 시도의 결과 JSON changed_files 만 남음. 앞 시도가 쓴 파일과 생성 스크립트가 쓴 파일이 빠짐(실례 20261204230921_SELF 0건, 20261204230926_SELF 1건. 빠진 파일 34개)
//   pr.wrote = 앞 시도가 쓰고 되돌리지 못해 남은 대상 파일(restoreTargets 가 더함). 되돌린 파일은 넣지 않음
/** 이번 시도가 대상 안에 쓴 파일. 반영 전 사본과 내용이 다르거나 새로 생긴 파일이고, 폴더 대상 안에서 다른 작업이 바꾼 파일은 뺌(aiInDir) */
function wroteNow(pr, files, info, saidL) {
  const root = P().root; const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); const b = readJson(path.join(dir, 'before.json'), null); if (!b) return [];
  const judge = aiWrote(b, null, info, saidOf({ changed_files: saidL || [] })); const inDir = (i, bb, f) => judge(f).ai; // 개선안 20261214184152_INC: 결과 JSON changed_files 에 있는 폴더 파일 = AI 가 씀(aiWrote said-nosig)
  const isFile = rel => { try { return fs.statSync(path.join(root, rel)).isFile(); } catch { return false; } };
  const differs = rel => { try { const x = path.join(root, rel), y = path.join(dir, 'files', rel); return fs.statSync(x).size !== fs.statSync(y).size || !fs.readFileSync(x).equals(fs.readFileSync(y)); } catch { return false; } };
  const dirL = new Set((b.dirFiles || []).map(tlc)); const out = (b.kept || []).filter(f => differs(f) && (!dirL.has(tlc(f)) || inDir(info, b, f) !== false));
  for (const d of [...(b.absent || []), ...(b.absentDirs || [])]) { if (isFile(d)) out.push(d); else out.push(...(pt.dirFiles(root, d) || [])); }
  out.push(...newInDirs(root, b).filter(f => inDir(info, b, f) !== false));
  // 사본을 만들지 않은 대상(큰 파일, 큰 폴더) = 반영 중 바뀐 파일 중 AI 실행 기록에 있는 것만
  const byAi = f => /^(ops|shell)$/.test(judge(f).why);
  out.push(...(files || []).filter(f => (b.skipped || []).some(s => tlc(s) === tlc(f) || pt.under(s, f)) && isFile(f) && byAi(f)));
  return [...new Set(out)];
}
/** 결과 JSON 의 changed_files 에 앞 시도가 남긴 파일(pr.wrote)과 이번 시도가 쓴 파일(now)을 더한 사본. 더할 것이 없으면 out 그대로 */
function mergeWrote(pr, out, now) {
  if (!out) return out; const root = P().root; const rootL = `${tlc(root)}/`;
  const key = f => { const k = tlc(pt.norm(f)); return k.startsWith(rootL) ? k.slice(rootL.length) : k; };
  const said = (Array.isArray(out.changed_files) ? out.changed_files : []).filter(x => String(x || '').trim()); const seen = new Set(said.map(key)); const more = [];
  for (const f of [...(pr.wrote || []), ...(now || [])]) { const k = key(f); if (seen.has(k) || !fs.existsSync(path.join(root, f))) continue; seen.add(k); more.push(f); }
  return more.length ? Object.assign({}, out, { changed_files: [...said, ...more] }) : out;
}
/** 개선안 20261214184152_INC: 결과 JSON changed_files 를 프로젝트 루트 기준 경로(tlc)로. 절대 경로는 루트 앞부분을 뗌 */
function saidOf(out) { const rootL = `${tlc(P().root)}/`; return (out && Array.isArray(out.changed_files) ? out.changed_files : []).map(f => String(f || '').trim()).filter(Boolean).map(f => { const k = tlc(pt.norm(f)); return k.startsWith(rootL) ? k.slice(rootL.length) : k; }); }
function restoreTargets(pr, opt) {
  const root = P().root; const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); const b = readJson(path.join(dir, 'before.json'), null); if (!b) return { ok: false, why: '사본 없음' };
  const done = [], fail = [], skipped = []; const after = (opt && opt.force) ? null : readJson(path.join(dir, 'after.json'), null);
  const touched = rel => after && after.sig && rel in after.sig && after.sig[rel] !== fileSig(path.join(root, rel));
  // 개선안 20261214184152_INC: 셸 명령 글에 폴더 경로 없이 임시 스크립트로 바꾼 폴더 대상 파일 = 결과 JSON changed_files 에 있으면 AI 변경으로 봄. rsOpt 없이 부르면 반영 완료 안의 결과(이번 시도)만 씀
  const said = new Set(opt && Array.isArray(opt.said) ? saidOf({ changed_files: opt.said }) : pr.status === 'applied' ? saidOf(pr.result) : []);
  // 개선안 20261217111245_SELF: AI 편집 판정 = aiWrote(said = 종료 지문과 같음, said-later = AI 가 끝난 뒤 바뀜, said-nosig = 종료 지문 없음). 실행 기록이 없으면(okI false) 종전처럼 되돌림
  let judge = null; const jw = rel => judge(rel).why;
  // 2026-11-20 사고 정정(13:34:52 자가 보완 되돌림이 AI 실행 도중 들어온 다른 세션 편집을 지움): 파일마다 AI 가 한 편집만 거꾸로 적용한다(orch-undo.js).
  //   그게 안 될 때만 종전처럼 사본으로 덮되, 반영 뒤 다른 쪽이 고친 파일은 덮지 않고(touched) 덮을 때는 지금 파일을 .bak_prerestore_ 로 남긴다
  const undo = require('./orch-undo'); const info = (opt && opt.info) || require('./orch-replay').joinOps(dir, after && after.log ? aiOps(after.log) : { ok: false, why: '실행 기록 경로 없음' }, aiOps); /* joinOps = 끊긴 반영을 이어서 한 시도면 앞 실행의 AI 편집도 합침(20261214225437_SELF) */ const notes = [], keeps = [];
  judge = aiWrote(b, after, info, said); const okI = !!(info && info.ok);
  const dirL = new Set((b.dirFiles || []).map(tlc)); const left = []; // left = 폴더 안에서 바뀌었지만 AI 실행 기록에 없는 파일(다른 작업). 그대로 둠
  const sameFile = (x, y) => { try { return fs.readFileSync(x).equals(fs.readFileSync(y)); } catch { return false; } };
  // 개선안 20261213022554_INC: AI 종료 때 지문이 반영 전 사본과 같은데 지금 내용이 다른 파일 = AI 가 끝난 뒤 다른 쪽이 고침. 그대로 두고 되돌리지 못한 파일로 세지 않음
  const calm = []; const untouched = rel => { const s = after && after.sig && after.sig[rel]; const sf = path.join(dir, 'files', rel); return !!s && s === fileSig(sf) && !sameFile(path.join(root, rel), sf); };
  for (const rel of b.kept || []) {
    if (dirL.has(tlc(rel))) { if (sameFile(path.join(root, rel), path.join(dir, 'files', rel))) continue; const w = jw(rel); if (okI && !/^(ops|shell|said)$/.test(w)) { if (w === 'said-later') { skipped.push(rel); continue; } left.push(rel); continue; } }
    if (untouched(rel)) { calm.push(rel); continue; }
    const r = undo.restoreFile({ root, rel, snapFile: path.join(dir, 'files', rel), info, wholeOk: () => !touched(rel) });
    if (r.how === 'skip') skipped.push(rel); else if (r.how === 'fail') fail.push(`${rel}: ${r.why}`); else done.push(rel);
    if (r.keep) keeps.push(r.keep); if (r.how !== 'same') notes.push(`${rel.split('/').pop()} ${r.why}`);
  }
  for (const rel of b.absent || []) { try { const full = path.join(root, rel); if (fs.existsSync(full)) { if (fs.statSync(full).isDirectory()) { moveAside(full, pr.id); done.push(`${rel}(치움)`); } else { fs.unlinkSync(full); done.push(`${rel}(삭제)`); } } } catch (e) { fail.push(`${rel}: ${e.message}`); } }
  // 개선안 20261205140647_SELF: 반영 전에 없던 폴더 = 폴더째 이름을 바꿈. 있던 폴더 = 새로 생긴 파일만 이름을 바꿈(AI 실행 기록에 없거나 AI 가 끝난 뒤 생긴 파일은 그대로, AI 가 끝난 뒤 바뀐 파일은 되돌리지 않음)
  for (const rel of b.absentDirs || []) { try { const full = path.join(root, rel); if (fs.existsSync(full)) { moveAside(full, pr.id); done.push(`${rel}(치움)`); } } catch (e) { fail.push(`${rel}: ${e.message}`); } }
  const atEnd = after && Array.isArray(after.dirNew) ? new Set(after.dirNew.map(tlc)) : null;
  for (const rel of newInDirs(root, b)) {
    if ((atEnd && !atEnd.has(tlc(rel))) || (okI && /^(none|said-nosig)$/.test(jw(rel)))) { left.push(rel); continue; } if (touched(rel)) { skipped.push(rel); continue; }
    try { moveAside(path.join(root, rel), pr.id); done.push(`${rel}(치움)`); } catch (e) { fail.push(`${rel}: ${e.message}`); }
  }
  { const stay = [...skipped, ...fail.map(x => x.replace(/: .*$/s, ''))].filter(f => fs.existsSync(path.join(root, f))); if (stay.length) pr.wrote = [...new Set([...(pr.wrote || []), ...stay])]; } // 개선안 20261205131803_SELF: 되돌리지 못해 남은 파일 = 다음 시도 결과 changed_files 에 더함
  if (left.length) notes.unshift(`폴더 대상 안에서 다른 작업이 바꾼 파일 ${left.length}개는 그대로 둠: ${left.slice(0, 5).join(', ')}`); // 개선안 20261214184152_INC: 맨 앞(600자에서 잘리지 않게)
  if (calm.length) { notes.push(`AI 가 고치지 않은 대상 파일 ${calm.length}개는 다른 작업의 편집이라 그대로 둠: ${calm.slice(0, 5).join(', ')}`); left.push(...calm); }
  if (skipped.length) { try { require('./orch-errlog').note('orch-improve', 'restoreSkipped', `${pr.id} 되돌리지 않은 파일 ${skipped.join(', ')}(반영 뒤 다른 쪽이 고침)`); } catch { } }
  // 개선안 20261120181921_SELF_3: 실패·건너뛴 파일 없이 AI 편집만 되돌린 정상 처리는 info 로 남겨 오류 집계에서 뺀다
  if (notes.length) { try { errlog.note('orch-improve', 'restore', `${pr.id} ${notes.join(' / ')}`.slice(0, 1500), (!fail.length && !skipped.length) ? { info: true } : undefined); } catch { } }
  return { ok: !fail.length && !skipped.length, done, fail, skipped, keeps, left, note: notes.join(' / ').slice(0, 600) };
}
/** 개선안 20261217111245_SELF: 되돌리기 함수 1개. 대상(restoreTargets) 다음 대상 밖 AI 편집(revertOutside). 반영 실패, 묶음 끝 되돌림(waveFinal.revert), 끊긴 반영 복구(recoverInterrupted)가 씀.
 *  opt = { rsOpt(restoreTargets 옵션 info, said), snap(before.json, 없으면 읽음), log(AI 실행 기록, 없으면 after.json log) }. files = 반영 중 바뀐 파일(없으면 대상 밖은 건너뜀). 반환 = restoreTargets 결과 + ro(revertOutside 결과) */
function undoApply(pr, files, opt) {
  const o = opt || {}; const rs = restoreTargets(pr, o.rsOpt);
  const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); const snap = o.snap || readJson(path.join(dir, 'before.json'), null);
  const logRel = o.log !== undefined ? o.log : ((readJson(path.join(dir, 'after.json'), {}) || {}).log || '');
  const info = o.rsOpt && o.rsOpt.info;
  let ro = { moved: [], undone: [], left: [], ai: [], note: '' }; try { ro = revertOutside(pr, files, snap, logRel, info, o.rsOpt && o.rsOpt.scripted); } catch (ex) { errlog.note('orch-improve', 'undoApply', ex); }
  return Object.assign({}, rs, { ro });
}
/** 2026-11-20 반영 실패 원인 보완(끊긴 반영 7건): 반영 도중 VMO 가 다시 시작되면 그 반영의 AI 실행 기록을 찾아 AI 편집만 되돌리고 다시 대기로(실패로 세지 않음).
 *  기록을 못 찾으면 사본 복원(덮기 전 파일 .bak_prerestore_ 보관). 반환 { ok, note } */
// 개선안 20261213001630_INC: 끊긴 반영을 되돌리기 전에 남아 있는 반영 Claude 프로세스를 먼저 끝냄.
//   실례 2026-12-12 22:24:33 apply.start childPid 6604, 22:25:46 주인 54468 끊김. 22:24:54 사본 복원 뒤 22:27:05 Claude 가 4개 파일을 다시 써 되돌림 뒤에도 편집이 남음
/** 프로세스 이름, 명령 줄, 시작 ms. 못 읽으면 null */
function procInfo(pid) {
  try {
    const ps = `$p=Get-CimInstance Win32_Process -Filter "ProcessId=${Number(pid)}"; if($p){ [string]$p.Name + [char]9 + ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds() + [char]9 + [string]$p.CommandLine }`;
    const r = require('./proc-registry').raw.spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { windowsHide: true, timeout: 20000, encoding: 'utf8' });
    const t = String(r.stdout || '').trim(); if (!t) return null; const [name, ms, ...cmd] = t.split('\t'); return { name, startMs: Number(ms) || 0, cmd: cmd.join('\t') };
  } catch { return null; }
}
/** events.jsonl 에서 wave = 이 개선안 id, 시각 >= applyStartMs 인 마지막 apply.start */
function lastApplyStart(pr) {
  const since = (pr.applyStartMs || pr.autoMs || 0) - 60000; let last = null;
  for (const f of [path.join(orchDir(), 'events.jsonl')]) {
    let t = ''; try { t = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const ln of t.split('\n')) { if (!ln.includes('"apply.start"') || !ln.includes(pr.id)) continue; let j; try { j = JSON.parse(ln); } catch { continue; } if (j.type === 'apply.start' && j.wave === pr.id && (j.ms || 0) >= since) last = j; }
  }
  return last;
}
/** 남은 반영 Claude 정리. 반환 { state: 'none'|'killed'|'ownerLive'|'notClaude'|'otherStart'|'fail', pid, why } */
function killLeftApply(pr, opt) {
  const ev = lastApplyStart(pr); const cp = ev && Number(ev.childPid); if (!cp) return { state: 'none' };
  const alive = (opt && opt.alive) || require('./orch-state').pidAlive;
  if (ev.pid && ev.pid !== process.pid && alive(ev.pid)) return { state: 'ownerLive', pid: cp, why: `주인 PID ${ev.pid} 살아 있음` };
  if (ev.pid === process.pid) return { state: 'ownerLive', pid: cp, why: '이 프로세스가 주인' };
  if (!alive(cp)) return { state: 'none', pid: cp };
  const inf = ((opt && opt.procInfo) || procInfo)(cp); if (!inf) return { state: 'fail', pid: cp, why: '프로세스 정보 못 읽음' };
  if (!/claude/i.test(`${inf.name} ${inf.cmd}`)) return { state: 'notClaude', pid: cp, why: inf.name };
  if (!inf.startMs || Math.abs(inf.startMs - (ev.ms || 0)) > 5000) return { state: 'otherStart', pid: cp, why: `시작 시각 차 ${Math.abs(inf.startMs - (ev.ms || 0))}ms` };
  require('./proc-registry').killTree(cp, true);
  for (let i = 0; i < 20 && alive(cp); i++) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); } catch { break; } }
  return alive(cp) ? { state: 'fail', pid: cp, why: '종료 뒤에도 살아 있음' } : { state: 'killed', pid: cp };
}
const RECOVER_RETRY_MS = 60000;
function recoverInterrupted(id, opt) {
  const pr = get(id); if (!pr) return { ok: false, note: '개선안 없음' };
  if (pr.recoverRetryMs && pr.recoverRetryMs > Date.now() && !(opt && opt.retry)) return { ok: true, waiting: true, note: '남은 반영 Claude 종료 다시 시도 대기' };
  const kl = killLeftApply(pr, opt);
  if (kl.state === 'fail') { // 끝내지 못함 = 복원하지 않고 1분 뒤 다시. 그동안 status 'applying' 유지라 다시 반영하지 않음
    pr.recoverRetryMs = Date.now() + RECOVER_RETRY_MS; pr.history = pr.history || []; pr.history.push({ at: nowLocal(), by: 'VMO', what: `남아 있던 반영 Claude PID ${kl.pid} 종료 못 함(${kl.why}). 1분 뒤 다시 시도, 그동안 복원, 재반영 안 함` }); save(pr);
    try { const tm = setTimeout(() => { try { const c = get(id); if (c && c.status === 'applying') recoverInterrupted(id, Object.assign({}, opt, { retry: true })); } catch (ex) { errlog.note('orch-improve', 'recoverRetry', ex); } }, RECOVER_RETRY_MS); if (tm.unref) tm.unref(); } catch { }
    return { ok: true, waiting: true, kill: kl, note: `남은 반영 Claude PID ${kl.pid} 종료 못 함, 1분 뒤 다시 시도` };
  }
  delete pr.recoverRetryMs;
  const root = P().root; const dir = path.join(orchDir(), 'snap', `prop_${pr.id}`); let logRel = '';
  try { const ld = path.join(P().vibeDir, 'logs'); const t0 = (pr.applyStartMs || pr.autoMs || 0) - 60000; const cands = fs.readdirSync(ld).filter(n => /_claude_orch\.log$/.test(n)).map(n => ({ n, mt: fs.statSync(path.join(ld, n)).mtimeMs })).filter(x => x.mt >= t0).sort((a, b) => b.mt - a.mt);
    for (const c of cands) { let head = ''; try { const fd = fs.openSync(path.join(ld, c.n), 'r'); const b = Buffer.alloc(16384); const k = fs.readSync(fd, b, 0, b.length, 0); fs.closeSync(fd); head = b.toString('utf8', 0, k); } catch { continue; } if (head.includes(`"id": "${pr.id}"`)) { logRel = path.relative(root, path.join(ld, c.n)); break; } } } catch (ex) { errlog.note('orch-improve', 'findApplyLog', ex); }
  try { const af = readJson(path.join(dir, 'after.json'), null) || { at: nowLocal(), sig: {} }; if (logRel) af.log = logRel; writeJson(path.join(dir, 'after.json'), af); } catch (ex) { errlog.note('orch-improve', 'recoverAfter', ex); }
  // 개선안 20261217111245_SELF: 대상 밖 AI 편집도 되돌림(undoApply). files 없으면 before.json git 과 지금 git 상태 차이(changedSince 와 같은 계산, 이 함수가 동기라 gitDirty)
  let files = opt && Array.isArray(opt.files) ? opt.files : null;
  if (!files) { try { const bg = readJson(path.join(dir, 'before.json'), {}).git; const ag = bg ? agent.gitDirty() : null; if (bg && ag) files = Object.keys(ag).filter(f => !(f in bg) || bg[f] !== ag[f]).map(f => f.replace(/\\/g, '/')).filter(f => !f.startsWith('.vibe/') && !/\.bak_/.test(f)); } catch (ex) { errlog.note('orch-improve', 'recoverFiles', ex); } }
  const rs = undoApply(pr, files, { log: logRel }); const ro = rs.ro;
  const ab = heldBy(pr); // 2026-12-04 사람 승인 유지(applyBy)
  const note = `반영 도중 VMO 가 다시 시작됨(창 다시 로드). ${kl.state === 'killed' ? `남아 있던 반영 Claude PID ${kl.pid} 종료. ` : ''}${logRel ? 'AI 편집만 되돌림' : 'AI 실행 기록을 못 찾아 사본 복원'} · 대상 파일 ${rs.done ? rs.done.length : 0}개${rs.note ? `(${rs.note})` : ''}${rs.skipped && rs.skipped.length ? ` · 되돌리지 못한 파일 ${rs.skipped.join(', ')}` : ''}${ro && ro.note ? ` · ${ro.note}` : ''} · 다시 대기(실패로 세지 않음)${ab ? ` · 사람 승인 유지(${ab.by})` : ''}`;
  holdBack(pr, '', { why: '반영 도중 창 다시 로드로 끊김', undoTry: true, extra: { interrupted: true }, logWhat: note }); return { ok: !(rs.fail && rs.fail.length), note, kill: kl };
}
// ── 계획 기록 정리(개선안 20261129140130_VISION) ──
//   반영 세션이 tools/Harness/plan_state.json 에 개선안 ID 로 등록한 계획은 반영이 실패해도 남아 CheckList 시작(workbench.js), 재수행(job-runner.js), 실행 hook check-plan-before-test 를 막았다(실례 20261128171003_SELF, 남은 항목 4개)
//   계획 이름이 개선안 ID 이고 그 안이 apply-failed(대상 복원됨), superseded, rejected 면 남은 항목을 이력(대체 안이 있으면 대체 안)에 적고 비운다. 그 밖의 이름은 손대지 않는다
//   비우지 않음: 세션이 맡은 안(claimedBy), 안의 마지막 이력보다 뒤에 등록한 계획(다시 등록해 작업 중)
const planFile = () => path.join(path.dirname(require('./vibe-ctx').harnessFileOf(P())), 'plan_state.json');
const planTodo = s => ((s && Array.isArray(s.items)) ? s.items : []).filter(i => i && !/^(done|dropped)$/.test(String(i.status || '')));
/** 실패 처리에서 대상 파일을 전부 복원했나. restored 값이 없는 옛 기록은 마지막 실패 이력 문구로 본다 */
function wasRestored(pr) {
  if (typeof pr.restored === 'boolean') return pr.restored;
  const h = (pr.history || []).map(x => String(x.what || '')).filter(w => require('./orch-propstate').isFailLine(w)).pop() || '';
  return /대상 파일 [1-9]\d*개 복원/.test(h) && !/복원 실패|되돌리지 않음/.test(h);
}
/** 남은 항목이 있는 개선안 계획. 반환 { s, pr, left, release, why } 또는 null(계획 없음, 남은 항목 없음, 개선안 ID 아님) */
function planCheck() {
  const s = readJson(planFile(), null);
  const id = String((s && s.plan) || '').trim(); const left = planTodo(s); if (!left.length || !/^\d{14}_[A-Z]+(_\d+)?$/.test(id)) return null;
  const pr = get(id); if (!pr) return null;
  const last = (pr.history || []).reduce((m, h) => Math.max(m, Date.parse(h.at) || 0), 0); const at = Date.parse(String(s.at || '').replace(' ', 'T')) || 0;
  let why = '';
  if (pr.status === 'apply-failed') { if (!wasRestored(pr)) why = '대상 복원 안 됨'; } else if (!/^(superseded|rejected)$/.test(pr.status)) why = `상태 ${pr.status}`;
  if (!why && pr.claimedBy && Number(pr.autoWaitMs) > Date.now()) why = '세션이 맡음';
  if (!why && at && last && at > last + 999) why = '마지막 이력 뒤에 등록한 계획';
  return { s, pr, left, release: !why, why };
}
/** 조건에 맞으면 계획을 비운다. 반환 { released, to, items } | { left, id, status, why } | null */
function planRelease() {
  try {
    const c = planCheck(); if (!c) return null; const { s, pr, left } = c; const names = left.map(i => String(i.name || ''));
    if (!c.release) return { left: names, id: pr.id, status: pr.status, why: c.why };
    let to = pr; const seen = new Set([pr.id]); // 대체 안을 끝까지 따라감
    for (;;) { const nid = to.status === 'superseded' ? (to.supersededBy || to.absorbedInto) : ''; const nx = nid && !seen.has(nid) ? get(nid) : null; if (!nx) break; seen.add(nid); to = nx; }
    if (!writeJson(planFile(), { plan: '', items: [], cleared: nowLocal().slice(0, 19).replace('T', ' '), last: pr.id })) return { left: names, id: pr.id, status: pr.status, why: '계획 파일 쓰기 실패' };
    log(to, 'VMO', `계획 기록 정리: ${pr.id}(${pr.status}) 계획의 남은 항목 ${left.length}개를 옮겨 적고 계획을 비움. 남은 항목: ${names.join(', ')}`, { planItems: names }); save(to);
    if (orchEv) orchEv.emit('plan.release', { id: pr.id, status: pr.status, to: to.id, plan: s.plan, planAt: s.at || '', purpose: s.purpose || '', items: s.items });
    return { released: pr.id, to: to.id, items: names };
  } catch (ex) { errlog.note('orch-improve', 'planRelease', ex); return null; }
}
/** 반영을 마친 안의 계획에 항목이 남아 있으면 그 내용(비우지 않고 경고만). 반환 { id, items } 또는 null */
function planLeft() { try { const c = planCheck(); return c && c.pr.status === 'applied' ? { id: c.pr.id, items: c.left.map(i => String(i.name || '')) } : null; } catch (ex) { errlog.note('orch-improve', 'planLeft', ex); return null; } }
/** 사용자 승인 → 반영. 반환 { ok, status } */
// 2026-11-23 사용자 지적('FIX항목을 승인해도 반영이 안 됨'): 에이전트가 다른 조치 중이면 승인을 버리고 '다시 승인 필요'로 되돌려
//   000643_VISION 3회 · 000946_VISION 4회 승인이 모두 사라졌다. 사람 승인은 approvedWait 로 남기고 에이전트가 비면 pumpApprovals 가 이어서 반영한다
const isAutoBy = by => /^VMO 자동/.test(String(by || ''));
// 개선안 20261130154212_SELF(R305): 승인 대기 기록 approvedWait 칸 { by, ms 승인 시각, why 대기 사유, nextMs 다음 시도 시각, tries 기록 횟수 }. 자동 승인은 새로 만들지 않음. 저장은 부른 쪽
let pumpMs = 15000;
function noteWait(pr, by, why, ms) {
  if (!pr.approvedWait) { if (isAutoBy(by)) return null; pr.approvedWait = { by: by || '사용자', ms: Number(ms) || Date.now() }; }
  const w = pr.approvedWait; w.why = String(why || '').slice(0, 500); w.nextMs = Date.now() + pumpMs; w.tries = (Number(w.tries) || 0) + 1; return w;
}
/** 반영 중인 안이 들고 있는 사람 승인 { by, ms }. 반영을 시작하지 않은 안에 남은 옛 applyBy 는 쓰지 않음. 없으면 null */
const heldBy = pr => { const a = pr && pr.applyBy; return a && a.by && !isAutoBy(a.by) && /^(approved|applying|applied)$/.test(pr.status || '') ? a : null; };
/** 개선안 20261204030917_SELF: 반영을 대기로 돌리는 한 곳. 상태, 시도 표시, 사람 승인, 이력, 저장을 같이 처리함. 새로 대기로 돌리는 자리도 필드를 직접 쓰지 않고 이 함수를 부름
 *  by = 부른 쪽 승인자. 반영 중인 안이면 applyBy 의 사람 승인자와 승인 시각이 먼저. 빈 값 = 승인을 새로 만들지 않음
 *  o.why 승인 대기 사유(noteWait) · keepFailed 반영 실패 상태 유지 · keepTried 시도 표시 그대로 · undoTry 시도 1번 되돌림 · autoWaitMs 이 시각까지 다시 시도 안 함(승인 대기도 같음)
 *  waitNote, noWave, waveMax 칸 값 · extra 그 밖의 칸(undefined = 칸 지움) · logWhat VMO 이력(문구 또는 [문구]) · meta 첫 이력에 붙는 값
 *  같은 사유로 주기마다 다시 부르는 자리는 부르는 쪽이 lastBlock 으로 보고 logWhat 을 넘김. 반환 = 승인 대기면 true */
function holdBack(pr, by, o) {
  o = o || {}; const a = heldBy(pr); const had = !!pr.approvedWait; const who = a ? a.by : by;
  if (!(o.keepFailed && pr.status === 'apply-failed')) pr.status = 'pending';
  if (!o.keepTried) pr.autoTried = false;
  if (o.undoTry && pr.autoTries) pr.autoTries = Math.max(0, pr.autoTries - 1);
  for (const k of ['waitNote', 'autoWaitMs', 'noWave', 'waveMax']) if (o[k] !== undefined) pr[k] = o[k];
  for (const [k, v] of Object.entries(o.extra || {})) { if (v === undefined) delete pr[k]; else pr[k] = v; }
  if (o.why && who) { const w = noteWait(pr, who, o.why, a && a.ms); if (w && o.autoWaitMs) { w.holdMs = Number(o.autoWaitMs); w.nextMs = Math.max(w.nextMs, w.holdMs); } }
  if (pr.approvedWait && !had && !a) log(pr, who, '승인'); // 반영을 시작한 안은 시작 때 승인 이력을 적음
  [].concat(o.logWhat || []).filter(Boolean).forEach((t, i) => log(pr, 'VMO', t, i ? undefined : o.meta));
  save(pr); return !!pr.approvedWait;
}
/** 병렬 묶음을 다시 나눌 때 다음 묶음 크기 칸: 절반이 2건 이상이면 waveMax, 아니면 noWave */
const halfWave = half => (half >= 2 ? { waveMax: half } : { noWave: true });
function holdApproval(pr, by, what, why) { holdBack(pr, by || '사용자', { keepFailed: true, why: why || what, logWhat: what }); }
// 개선안 20261127190517_VISION: 사용자 승인 반영도 반영 전 준비 확인(orch-selfcheck preflight)을 거침. 실례 20261126223020_SELF_2 12:43 승인 반영이 DB MODE 에서 nscm-be/logs 사본을 다시 만듦
const preflightOf = (pr, o) => { try { const sc = require('./orch-selfcheck'); return typeof sc.preflight === 'function' ? sc.preflight(pr, o) : null; } catch (ex) { errlog.note('orch-improve', 'preflight', ex); return null; } };
/** 준비 확인에서 막힌 승인(mode, retarget, session) = 대상 사본, 게이트, Claude 호출 없이 승인만 남김. 이력은 사유가 바뀔 때 1회 */
function holdPreflight(pr, by, pf) {
  const why = /^(반영 대기|세션 반영 필요)/.test(pf.why) ? pf.why : `반영 대기(준비 확인): ${pf.why}`;
  const first = pr.lastBlock !== why; // 대기 승인도 승인자, 시각을 이력에 남김(개선안 20261202092745_INC) = holdBack
  holdBack(pr, by || '사용자', Object.assign({ keepFailed: true, why: pf.why }, first ? { waitNote: why.replace(/:.*$/, ''), extra: { lastBlock: why, userHold: true, needsApproval: why }, logWhat: `${why}. 반영 전 사본 안 만듦 · 승인 유지` } : {}));
  return { ok: false, why, [pf.kind]: true, held: true };
}
// 개선안 20261127190518_VISION: 삭제 안은 반영 경로 코드가 창 로드 뒤 바뀌었으면 창 다시 로드 뒤로 미룸.
//   실례 20261126223020_SELF_2 12:43 승인 반영이 10:38 로드 코드로 삭제 대상을 다시 복사(snap 52G). 고친 사본 생략(deleteNoCopy)은 11:06 반영됐으나 실행 중 코드에 없었음
//   삭제 안 판정 = orch-proptarget.js isDelete
const APPLY_CODE = ['orch-improve.js', 'orch-selfcheck.js'];
const RELOAD_WAIT = '창 다시 로드 대기';
// 개선안 20261201043355_SELF: 제목 판정에서 '(신규)', '(새 파일)' 표기 대상은 뺌. 새로 만드는 파일 이름이 제목에 있다고 삭제 안으로 보던 것(20261130114449_SELF)
//   삭제 목록 칸(deletes 등)과 생성물 판정(noCopy)은 그대로
const NEW_TAG = /\(\s*(?:신규|새 파일)[^)]*\)\s*$/;
const isDeleteProposal = pr => !!pr && pt.isDelete(Object.assign({}, pr, { targets: ((pr && pr.targets) || []).filter(t => !NEW_TAG.test(String(t == null ? '' : t))) }));
/** 삭제 안이고 반영 경로 코드(APPLY_CODE)가 창 로드 뒤 바뀌었으면 그 파일 목록({ file, mtime }). 아니면 [] */
function staleApplyCode(pr) {
  if (!isDeleteProposal(pr)) return [];
  let ci = null; try { ci = codeInfo(); } catch (ex) { errlog.note('orch-improve', 'staleApplyCode', ex); return []; }
  return ((ci && ci.staleFiles) || []).filter(x => x && APPLY_CODE.includes(x.file));
}
const staleWhy = stale => `${RELOAD_WAIT}(반영 코드 바뀜: ${stale.map(x => `${x.file} ${x.mtime}`).join(', ')})`;
/** 창 다시 로드 대기 = 사본, 게이트, Claude 호출 없음. 이력과 창 다시 로드 알림 요청은 안마다 1회. 사람 승인은 approvedWait 로 남겨 창 로드 뒤 다음 차례에 반영 */
function holdStaleCode(pr, by, stale) {
  const why = staleWhy(stale); const first = !String(pr.lastBlock || '').startsWith(RELOAD_WAIT); const ask = !pr.reloadAsked; if (ask) pr.reloadAsked = nowLocal();
  holdBack(pr, by || '사용자', Object.assign({ keepFailed: true, why }, first ? { waitNote: RELOAD_WAIT, extra: { lastBlock: why }, logWhat: `${why}. 삭제 안이라 창 로드 뒤 다음 차례에 반영. 반영 전 사본 안 만듦, 승인 유지` } : {}));
  if (ask) { try { const sc = require('./orch-selfcheck'); if (typeof sc.applySynced === 'function') sc.applySynced(stale.map(x => x.file)); } catch (ex) { errlog.note('orch-improve', 'reloadAsk', ex); } }
  return { ok: false, why, reload: true, held: true };
}
/** opt.open = 1건 반영도 진행 중에 다른 안을 더할 수 있게 엶(2026-12-01 사용자 지시 '병렬 건수 선택 시 즉시 반영') */
async function approve(id, by, opt) {
  const pr = get(id); if (!pr) return { ok: false, why: '개선안 없음' };
  if (!/^(pending|apply-failed)$/.test(pr.status)) return { ok: false, why: `상태 ${STATUS_KO[pr.status] || pr.status}` };
  // S-Z 17차: 대상 표기 뒤 괄호를 떼고, .claude/hooks/ 도 같이 봄(orch-selfcheck sessionOnly). 사용자 승인 대기 표시(userHold, 세션 반영 필요)로 돌리고 반영 실패로 세지 않음
  { let so = []; try { so = require('./orch-selfcheck').sessionOnly(pr); } catch (ex) { errlog.note('orch-improve', 'sessionOnly', ex); }
    const cp0 = so[0] || pt.targets(pr).find(t => CLAUDE_PROTECTED.test(t));
    // 2026-12-04 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 그 밖은 전부 자동': 금지 목록(orch.autoDenyKeys)에 settings 가 없으면 막지 않고 반영 세션을 권한 확인 없음(bypassPermissions)으로 띄움(아래 runClaude)
    let selfAuto = false; try { const sc0 = require('./orch-selfcheck'); selfAuto = !!(sc0.allowSession && sc0.allowSession()); } catch (ex) { errlog.note('orch-improve', 'allowSession', ex); }
    if (cp0 && !selfAuto) { const why = `세션 반영 필요(사용자 승인): ${(so.length ? so : [cp0]).slice(0, 3).join(', ')} 는 Claude 반영 세션(acceptEdits)이 고칠 수 없어 반영하지 않음. 코드 대상과 나눠 다시 올리고 이 파일 변경은 Claude Code 세션에서 반영`;
      // 개선안 20261130154210_SELF: 사람 승인은 lastBlock 이 같아도 approvedWait 와 승인 이력을 남김. 대기열(pumpApprovals)은 준비 확인 session 이라 고르지 않음
      const first = pr.lastBlock !== why;
      holdBack(pr, by || '사용자', Object.assign({ keepFailed: true, why, waitNote: pr.approvedWait || !isAutoBy(by) ? '승인됨. Claude Code 세션에서 반영' : '세션 반영 필요(사용자 승인)' }, first ? { extra: { lastBlock: why, userHold: true, needsApproval: why }, logWhat: why } : {}));
      return { ok: false, why, session: true }; } }
  // S-Z 20차: DB MODE 에서 nscm-fe/, nscm-be/ 대상 = 실행 hook 이 막으므로 반영 전 사본도 만들지 않고 멈춤(작업 모드 변경 또는 사용자가 직접)
  //   개선안 20261127190517_VISION: 판정은 orch-selfcheck preflight(kind mode)로 하나로 모음. 사람 승인은 approvedWait 로 남겨 repairScope 가 DB_FE 로 바뀌면 다음 차례에 반영
  { const pf = preflightOf(pr); if (pf && !pf.ok && pf.kind === 'mode') return holdPreflight(pr, by, pf); }
  // 개선안 20261124000718_VISION: 승인된 L4 안 = 단계 원장(orch-ladder planFromProposal). 단계마다 하위 안으로 반영하고 이 안은 한 번에 반영하지 않는다.
  //   개념 문서에서 단계를 못 읽으면(null) 종전대로 한 번에 반영. 끄기 = harness.json orch.l4PlanEnabled false
  if (pr.level === 'L4' && cfg().l4PlanEnabled !== false && !pr.planBypass) {
    let pl = null; try { const lad = require('./orch-ladder'); if (!lad.ready()) lad.init({ paths: () => P() }); pl = lad.planFromProposal(id, { by: by || '사용자' }); } catch (ex) { errlog.note('orch-improve', 'planFromProposal', ex); }
    if (pl && pl.writeFailed) { const c0 = get(id); if (c0) { log(c0, 'VMO', 'L4 단계 원장 쓰기 실패(.vibe/orch/vision/plans.json). 승인 상태 유지, 한 번에 반영으로 넘어가지 않음'); save(c0); } return { ok: false, why: '원장 쓰기 실패' }; } // 개선안 20261126190700_SELF
    if (pl) { const cur = get(id); if (cur && cur.status === 'superseded' && cur.absorbedInto) { agent.say('note', { text: `L4 안 ${id} 은 같은 축 원장 ${cur.absorbedInto} 단계로 흡수` }); return { ok: true, status: 'superseded', plan: cur.absorbedInto }; }
      agent.say('note', { text: `L4 안 단계 원장 시작(단계 ${pl.steps.length}개). ${pr.title}` }); changed(); return { ok: true, status: 'planned', plan: pl.id }; }
  }
  // 2026-11-23 개선안 20261123145412_VISION: 에이전트 자리를 먼저 잡은 뒤에만 게이트와 반영을 시작한다(자리를 못 잡으면 게이트 호출 0회).
  //   종전 = 순간 상태만 보고 게이트(약 100~200초)를 돌린 뒤 자리를 요청해, 그 사이 다른 일이 자리를 잡으면 게이트만 쓰고 보류됐다
  let tok = null; try { tok = agent.reserve(`prop_${id}`, { manual: !isAutoBy(by) }); } catch (ex) { errlog.note('orch-improve', 'agentReserve', ex); } // 2026-11-24 AI 주간 한도 멈춤: 자동 승인은 자리를 못 잡음(게이트 0회), 사람 승인은 진행
  if (!tok) {
    if (isAutoBy(by)) return { ok: false, why: 'busy' };
    if (!pr.approvedWait) { holdApproval(pr, by, '승인 접수. 에이전트가 다른 조치 중이라 끝나면 자동 반영(다시 승인 필요 없음)', '에이전트가 다른 조치 중'); }
    else { noteWait(pr, by, '에이전트가 다른 조치 중'); save(pr); }
    return { ok: false, why: 'busy', queued: true };
  }
  const ctx = opt && opt.open ? waveCtx([get(id) || pr]) : undefined; if (!ctx) { try { return await approveHeld(id, by, get(id) || pr); } finally { agent.release(tok); } }
  liveCtx = ctx; const res = {}; try { await waveRun(ctx, id, by, res); await waveJoins(ctx); try { await waveFinal(ctx); } catch (ex) { errlog.note('orch-improve', 'waveFinal', ex); } } finally { liveCtx = null; agent.release(tok); }
  return res[id];
}
/** 개선안 20261126163554_SELF: 반영 지시문의 [반영 뒤 게이트 검사] 줄. 목록 = orch-selfcheck gateSpec, 문장 규칙 기준 = 반영 전 게이트 style.per */
// 개선안 20261216235857_INC: 고친 VM 모듈(targets 의 tools/VibeManager/<이름>.js)을 부르는 시험을 반영 세션이 마치기 전에 돌리게 [고친 모듈의 시험] 줄을 붙임
// 개선안 20261217043754_INC: 종전 = 모듈당 이름순 앞 12개만 적어 13번째부터 시험이 빠짐(U21 게이트 시험 4건, t_orbit_ask 14/45 등).
//   지금 = 고친 모듈 시험 전체의 합집합을 run_all.js --only 명령 1줄로 줌. 모듈 줄은 건수만. 반영 전 실패한 시험(pre S2)은 명령에 두고 새 실패만 고치게 적음
// 개선안 20261217043756_INC: 줄 함수 본문은 orch-applyprompt.js(vm-hot: plain). 부를 때마다 require 해서 정기 점검 hotReload 로 다시 읽은 판을 씀(창 다시 로드 필요 없음)
function applyPromptDeps() { return { norm: pt.norm, testTargetsFor, gateSpec: t => { const sc = require('./orch-selfcheck'); return typeof sc.gateSpec === 'function' ? sc.gateSpec(t) : []; }, note: (what, ex) => errlog.note('orch-improve', what, ex) }; }
function moduleTestLines(targets, pre) { return require('./orch-applyprompt').moduleTestLines(targets, pre, applyPromptDeps()); }
function gatePromptLines(targets, pre) { return require('./orch-applyprompt').gatePromptLines(targets, pre, applyPromptDeps()); }
// 개선안 20261129140131_VISION: tools/AsisFacts 대상 안은 반영 세션에서 재추출하지 않고 longrun 요청을 결과 JSON 에 적음(orch-longrun.js). 끄기 = orch.longRunEnabled false
function longrunM() { try { const lr = require('./orch-longrun'); if (!lr.ready()) lr.init({ paths: () => P() }); return lr; } catch (ex) { errlog.note('orch-improve', 'longrun', ex); return null; } }
function longrunLines(targets) { const lr = longrunM(); try { return lr ? lr.promptLines(targets) : []; } catch (ex) { errlog.note('orch-improve', 'longrunLines', ex); return []; } }
/** 결과 JSON 의 longrun 을 대기열에 넣고 이력 1줄을 남김. 반환 = 넣었는지 */
function longrunRequest(pr, out) { if (!out || !out.longrun) return false; const lr = longrunM(); try { const t = lr ? lr.request(pr, out.longrun) : ''; if (t) log(pr, 'VMO', t); return !!t; } catch (ex) { errlog.note('orch-improve', 'longrunRequest', ex); return false; } }
// ── 병렬 반영(2026-11-30 사용자 지시 '병렬로 수행이 가능한 경우 사용자가 선택하면 병렬 수행') ──
//   대상 파일이 겹치지 않고 선후 관계가 없는 안(orch-batch.js wave)끼리 AI 편집만 동시에. 반영 전 게이트와 반영 뒤 게이트는 묶음당 1회(모두 편집을 끝내거나 되돌린 뒤)
//   어긋나면 어느 안 때문인지 가리지 않고 이 묶음의 AI 편집만 되돌린 뒤 대기로 돌린다(실패로 세지 않음). 4건 이상 묶음은 절반 크기로 다시(waveMax), 3건 이하는 1건씩(noWave)
//   그 안 자체의 실패(반영했고 실행한 검증 항목 실패 1건 이상, 개선안 20261203065319_SELF)는 자동 반영, selfRepairEnabled, 자동 반영 기준 code 이면 같은 안을 다시 반영하지 않고 반영 실패 진단으로(waveOwnFail, noWave). 아니면 1건씩(noWave)
function waveCtx(prs) {
  prs = prs.slice(); let n = prs.length; const gone = new Set(), started = new Set(), dropped = new Set(), ai = new Map(), memo = new Map(), early = new Map(); let wake = []; const done = () => { if (gone.size >= n) { const w = wake; wake = []; for (const f of w) f(); } };
  const low = s => String(s).replace(/\\/g, '/').toLowerCase(); const tg = new Map(prs.map(p => [p.id, (p.targets || []).map(low)]));
  return {
    /** 묶음 크기(빠진 안 제외) */
    get n() { return n - dropped.size; }, get ids() { return prs.map(p => p.id); }, targets: [...new Set(prs.flatMap(p => p.targets || []))], jobs: [], base: [],
    /** 아직 끝나지 않은 안이 있어 더할 수 있는가 */
    get open() { return gone.size < n; }, active() { return prs.filter(p => !dropped.has(p.id) && !early.has(p.id)); },
    /** 2026-12-03 사용자 지시: 먼저 끝나 묶음 게이트를 기다리지 않고 종료한 안. 묶음 끝 게이트에서 새로 어긋나면 되돌릴 자료 */
    early, markEarly(id, e) { early.set(id, e); },
    /** 진행 중에 안을 더함. 반영 뒤 게이트는 더한 안까지 편집을 끝낸 뒤 1회 */
    add(p) { if (gone.size >= n || prs.some(q => q.id === p.id)) return false; prs.push(p); n++; tg.set(p.id, (p.targets || []).map(low)); this.targets = [...new Set([...this.targets, ...(p.targets || [])])]; return true; },
    /** 건수를 줄임: AI 편집을 시작하지 않은 안을 뒤에서부터 뺌. 반환 = 뺀 건수 */
    shrink(m) { let k = 0; for (const p of prs.slice().reverse()) { if (n - dropped.size <= m) break; if (started.has(p.id) || gone.has(p.id) || dropped.has(p.id)) continue; dropped.add(p.id); k++; } return k; },
    isDropped(id) { return dropped.has(id); }, begin(id) { started.add(id); },
    once(k, fn) { if (!memo.has(k)) memo.set(k, Promise.resolve().then(fn)); return memo.get(k); },
    /** 편집 끝. 모두 끝나거나 빠질 때까지 기다림 */
    arrive(id, files) { ai.set(id, (files || []).map(low)); gone.add(id); const p = gone.size >= n ? Promise.resolve() : new Promise(r => wake.push(r)); done(); return p; },
    leave(id) { gone.add(id); done(); },
    /** 다른 안이 고친 파일(대상, AI 편집)인가 */
    others(id) { const s = new Set(); for (const [k, v] of tg) if (k !== id) v.forEach(x => s.add(x)); for (const [k, v] of ai) if (k !== id) v.forEach(x => s.add(x)); const cut = x => x.replace(/\/+$/, ''); const all = [...s].map(cut); return f => { const x = cut(low(f)); return s.has(low(f)) || all.some(y => y === x || pt.under(y, x) || pt.under(x, y)); }; }, // 개선안 20261217155455_SELF: 폴더 대상 아래 파일도 다른 안 파일
    /** 그 안이 고친 파일(대상 + AI 편집, 소문자 경로) */
    filesOf(id) { return [...new Set([...(tg.get(id) || []), ...(ai.get(id) || [])])]; },
    note(id) { const O = prs.filter(p => p.id !== id && !dropped.has(p.id)); if (!O.length) return ''; const L = O.map(p => `- ${p.title}: ${(p.targets || []).slice(0, 6).join(', ')}`); return ['', `[같은 묶음에서 동시에 반영 중인 안 ${O.length}건. 이 파일은 읽지도 고치지도 않음]`, ...L, '전체 시험(run_all.js, engine_selfcheck.py 전체)은 실행하지 않는다. 다른 안의 편집이 섞인다. 묶음의 마지막 안이 끝난 뒤 VMO 게이트가 1회 실행한다. 고친 파일의 구문 검사와 그 파일의 시험, --selftest 만 실행하고, 전체 시험이 필요한 검증 항목은 blocked 로 적는다.', ''].join('\n'); },
  };
}
let liveCtx = null; // 지금 반영 중인 묶음(1건도 열어 둠). 건수 선택이 바로 적용되는 곳
async function waveRun(ctx, id, by, res) { try { res[id] = await approveHeld(id, by, get(id), ctx); } catch (ex) { errlog.note('orch-improve', 'approveWave', ex); const c0 = get(id); if (c0 && /^(approved|applying)$/.test(c0.status)) { const rs = restoreTargets(c0); holdBack(c0, by, { why: `병렬 반영 오류: ${String(ex.message).slice(0, 120)}`, noWave: true, logWhat: `병렬 반영 오류(${String(ex.message).slice(0, 120)}). 대상 ${rs.done ? rs.done.length : 0}개 되돌림, 1건씩 다시` }); } res[id] = { ok: false, why: ex.message }; } finally { ctx.leave(id); } }
/** 나중에 더한 안까지 끝날 때까지 기다림 */
async function waveJoins(ctx) { for (let i = 0; i < ctx.jobs.length; i++) await ctx.jobs[i]; }
// ── 먼저 끝난 안 먼저 종료(2026-12-03 사용자 지시 '동시 실행 건 중 먼저 끝난 것은 게이트 대기 없이 종료하고 다음 작업이 가능하면 진행') ──
//   17:38 실측: 묶음 18개 123건의 'AI 끝 → 반영 완료' 중앙값 345초, 최대 1,874초. 가장 늦은 안을 기다린 시간(17:28 묶음 최대 259초) + 묶음 게이트 1회
//   AI 편집이 끝난 안은 그 안 파일만 점검(구문, 그 안의 시험 파일, 문장 규칙, 화면 게이트). 다른 안 편집과 섞이지 않는 점검이라 통과하면 바로 반영 완료, 빈 자리에 다음 차례를 더함(joinNow)
//   전체 시험(run_all)은 묶음 끝 1회 그대로. 새로 어긋나면 먼저 종료한 안 중 실패한 시험과 관련된 안부터 AI 편집을 되돌림(waveFinal, 실패로 세지 않음)
//   먼저 종료하지 않는 안 = VM 밖 검증 도구(엔진 자기점검 대상), 정의 파일(quick.json, steps.json, package.json), 점검 실패. 이 안은 종전처럼 묶음 게이트를 기다림. 끄기 = harness.json orch.waveEarlyClose false
const DEF_FILES = /^tools\/VibeManager\/(quick\.json|steps\.json|package\.json)$/i;
async function earlyGate(cur, set, selfPre, sc) {
  const t0 = Date.now(); const rel = [...new Set([...(cur.targets || []), ...(set.ai || [])].map(s => String(s).replace(/\\/g, '/').replace(/^\.\//, '')).filter(Boolean))];
  if (rel.some(f => DEF_FILES.test(f))) return { ok: false, why: '정의 파일(quick.json, steps.json, package.json) 대상' };
  const eng = sc.engTargets ? sc.engTargets(rel) : []; if (eng.length) return { ok: false, why: `엔진 자기점검 대상 ${eng.length}개(${eng.slice(0, 2).join(', ')})` };
  const js = rel.filter(f => /^tools\/VibeManager\/(test\/)?[^/]+\.js$/i.test(f) && fs.existsSync(path.join(P().root, f)));
  const node = process.env.VIBE_NODE || 'node'; const exec = (c, a, o) => new Promise((res, rej) => { try { require('./proc-registry').cp('orch-improve').execFile(c, a, o, (e, so, se) => (e ? rej(Object.assign(e, { stderr: se })) : res(so))); } catch (e) { rej(e); } }); // 하위 프로세스 원장 경유(proc-registry)
  // 개선안 20261213163017_SELF: 구문 검사 8개씩 동시, 시험·문장 규칙·화면 게이트 동시 시작. 판정 순서와 사유 문구는 종전 그대로. 검사별 소요 ms 를 남김
  const ms = { syntax: 0, tests: 0, style: 0, fe: 0, eng: 0 }; const fail = why => ({ ok: false, why, ms });
  const ts = Date.now(); const bad = new Array(js.length).fill(null);
  for (let i = 0; i < js.length; i += 8) { await Promise.all(js.slice(i, i + 8).map((f, k) => exec(node, ['--check', path.join(P().root, f)], { timeout: 60000, windowsHide: true }).catch(ex => { bad[i + k] = ex; }))); if (bad.some(Boolean)) break; }
  ms.syntax = Date.now() - ts; const bi = bad.findIndex(Boolean);
  if (bi >= 0) { const ex = bad[bi]; return fail(`구문 검사 실패 ${js[bi]}: ${String(ex.stderr || ex.message).split('\n').slice(0, 2).join(' ').slice(0, 200)}`); }
  const tests = [...new Set(js.filter(f => /^tools\/VibeManager\/test\/t_[\w.-]+\.js$/i.test(f)).map(f => f.split('/').pop()))]; let tx = '시험 파일 없음';
  const st = sc.styleTargets(rel); const pages = sc.fePages ? sc.fePages(rel) : [];
  const timed = (k, fn) => { const s0 = Date.now(); return Promise.resolve().then(fn).then(v => { ms[k] = Date.now() - s0; return v; }, e => { ms[k] = Date.now() - s0; throw e; }); };
  const [rr, s, fe] = await Promise.all([
    tests.length ? timed('tests', () => sc.rerunTests(tests)) : null,
    st.files.length && cfg().styleGate !== false ? timed('style', () => sc.styleCount(st.files)) : null,
    pages.length ? timed('fe', () => sc.feGate(rel)) : null]);
  if (tests.length) { if (!rr) return fail(`시험 ${tests.length}개 결과 없음`); if (!rr.ok) return fail(`시험 실패: ${rr.keyText.slice(0, 2).join(' / ')}`); tx = `시험 ${tests.length}개 통과(${rr.sec}초)`; }
  let sx = '';
  if (s) { if (!s.ok) { sx = `, 문장 규칙 측정 못함(${s.why})`; } else { const base = selfPre && selfPre.style && selfPre.style.ok ? selfPre.style.per : null; const up = base ? st.files.filter(f => (s.per[f] || 0) > (base[f] || 0)) : []; if (up.length) return fail(`문장 규칙 위반 늘어남: ${up.map(f => `${f} ${base[f] || 0} → ${s.per[f]}`).join(', ')}`); sx = `, 문장 규칙 위반 ${st.files.map(f => s.per[f] || 0).reduce((a, b) => a + b, 0)}`; } }
  let fx = '';
  if (fe && !fe.skip) { if (!fe.ok) return fail(`화면 게이트 측정 못함(${fe.why})`); const base = selfPre && selfPre.fe && selfPre.fe.ok ? selfPre.fe.per : null; const up = base ? fe.pages.filter(p => (fe.per[p] || 0) > (base[p] || 0)) : []; if (up.length) return fail(`화면 게이트 BLOCK 늘어남: ${up.join(', ')}`); fx = `, 화면 게이트 BLOCK ${fe.total}`; }
  const msx = `검사별 ms 구문 ${ms.syntax}, 시험 ${ms.tests}, 문장 규칙 ${ms.style}, 화면 게이트 ${ms.fe}, 엔진 ${ms.eng}`;
  return { ok: true, ms, text: `먼저 종료 점검(묶음 끝 판정 전): 구문 검사 ${js.length}개 파일 통과, ${tx}${sx}${fx} · ${Math.round((Date.now() - t0) / 100) / 10}초(${msx}) · 전체 시험은 묶음 끝 게이트 1회` };
}
// 2026-12-05 사용자 'batch job 에서 동일 작업이 반복': 팩 반영 안과 그 팩 때문에 기대값이 바뀌는 시험 조정 안(뒤 차례)이 서로 기다림.
//   팩 안은 묶음 끝 시험(t_packs.js)이 어긋나 되돌려지고, 시험 조정 안은 팩 안이 반영되기를 기다림(선행). 되돌림은 실패로 세지 않아 상한 없이 되풀이.
//   → 지금 묶음(BATCH JOB run) 순서표에서 아직 반영 안 된 뒤 차례 안이 대상으로 가진 시험 파일의 실패는 되돌림 사유에서 뺌(그 안이 고칠 몫)
const EARLY_REVERT_MAX = 3;
/** skip = 넘겨받을 안에서 뺄 id(판정 중인 안, 같은 묶음의 안). 안이 직접 적은 시험만 고칠 대상으로 셈(자동으로 더한 testsAdded 는 뺌). to = [{ id, file, text }] */
// 개선안 20261216183430_INC: 실패 문구가 지금 판정 중인 안(skip) 자신의 시험 아닌 대상 파일을 가리키면 뒤 차례 안에 넘기지 않음(20261212202800_SELF 18:11 t_proc_registry.js 실패가 orch-selfcheck.js 를 가리켰는데 넘김)
//   o.state, o.get = 시험에서 묶음 상태와 안 조회를 바꿔 넣음
function laterFix(newBad, skip, o) {
  const out = { covered: [], note: '', to: [] }; if (!newBad || !newBad.length) return out;
  const getQ = o && typeof o.get === 'function' ? o.get : get;
  let st = null; try { st = o && o.state !== undefined ? o.state : require('./orch-batch').state(); } catch { return out; } if (!st || st.phase !== 'run' || !Array.isArray(st.order)) return out;
  const own = new Set(); // 판정 중인 안 자신의 대상 파일 이름(시험 파일 제외)
  for (const id of skip || []) { const q = getQ(id); for (const t of (q && q.targets) || []) { const r = String(t).replace(/\\/g, '/'); if (/^tools\/VibeManager\/test\//i.test(r)) continue; const b = r.split('/').pop(); if (b) own.add(b); } }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // 파일 이름 전체가 일치할 때만(t_a.js 안의 a.js 는 아님). 앞머리 'S2 t_x.js ' 는 빼고 봄
  const ownHit = rest => [...own].some(b => new RegExp(`(^|[^\\w.-])${esc(b)}($|[^\\w.-])`, 'i').test(rest));
  const fixer = new Map();
  for (const id of st.order) { if (skip && skip.has(id)) continue; const q = getQ(id); if (!q || !['pending', 'approved'].includes(q.status)) continue; const auto = new Set((q.testsAdded || []).map(t => pt.norm(t).toLowerCase())); for (const t of q.targets || []) { const m = /^tools\/VibeManager\/test\/(t_[\w.-]+\.js)$/i.exec(String(t).replace(/\\/g, '/')); if (m && !auto.has(pt.norm(t).toLowerCase()) &&!fixer.has(m[1])) fixer.set(m[1], id); } }
  const used = [];
  for (const x of newBad) { const m = /^S2 (t_[\w.-]+\.js) /.exec(String(x)); if (m && fixer.has(m[1]) && !ownHit(String(x).slice(m[0].length))) { out.covered.push(x); out.to.push({ id: fixer.get(m[1]), file: m[1], text: String(x) }); used.push(`${m[1]} → ${fixer.get(m[1])}`); } }
  if (used.length) out.note = `시험 실패 ${used.length}건은 뒤 차례 안이 고칠 대상이라 되돌리지 않음(${used.join(', ')})`;
  return out;
}
// ── 반영 뒤 게이트 합격 판정(개선안 20261214144232_SELF) ──
//   종전 = 묶음 끝(waveFinal)과 안마다(approveHeld) 판정을 따로 조합. 같은 묶음, 같은 실패로 먼저 종료한 안은 합격, 남은 안은 되돌림(20261203201151_SELF 이력 58~60줄)
/** 반영 뒤 게이트 결과 g 의 합격 판정. 순서 = gateNewBad → 시험 실패뿐이면 flakyRecheck → laterFix. 묶음(ctx)은 1번만 계산해 같은 값을 씀. again = 일부를 되돌린 뒤 다시 잰 게이트라 새로 계산.
 *  반환 { g, newBad(넘긴 실패 뺌), covered, note, log, bad } */
async function gateVerdict(o) {
  const { sc, selfPre, gOpt, ctx, id, early } = o;
  const judge = async () => {
    let g = o.g; let newBad = gateNewBad(selfPre, g); let flog = ''; const ids = ctx ? ctx.ids.filter(x => !ctx.isDropped(x)) : [id];
    if (newBad.length && newBad.every(x => /^S2 /.test(x))) {
      agent.say('note', { text: `게이트 시험 실패 ${newBad.length}건. 흔들리는 시험인지 실패한 시험만 한 번 더 실행` });
      const fr = await flakyRecheck({ sc, selfPre, g, newBad, gOpt, ctx: o.again ? null : ctx, id: ids.join(',') }); flog = fr.log; g = fr.g; newBad = fr.newBad;
    }
    const later = laterFix(newBad, new Set([...ids, ...(early || []), id].filter(Boolean))); newBad = newBad.filter(x => !later.covered.includes(x));
    const bad = !!(newBad.length || (!g.ok && !g.detail.length && !later.covered.length));
    if (!bad && later.to.length) { try { handCovered(later.to, ids); } catch (ex) { errlog.note('orch-improve', 'handCovered', ex); } }
    return { g, newBad, covered: later.covered, note: later.note, log: flog, bad };
  };
  return ctx && !o.again ? ctx.once('verdict', judge) : judge();
}
/** 합격한 판정에서 넘긴 시험 실패를 넘겨받은 안의 coveredFails 에 남김. from = 이번에 편집이 남는 안 id(쉼표로 이음. 묶음은 어느 안 때문인지 가리지 않음) */
function handCovered(to, ids) {
  const from = ids.filter(x => { const c = get(x); return c && (/^(approved|applying|applied)$/.test(c.status) || c.dupMinor); }).join(','); const at = nowLocal();
  for (const qid of new Set(to.map(x => x.id))) {
    const q = get(qid); if (!q) continue; const mine = to.filter(x => x.id === qid);
    q.coveredFails = [...(q.coveredFails || []).filter(x => !mine.some(y => y.file === x.file && x.from === from)), ...mine.map(x => ({ file: x.file, text: x.text.slice(0, 300), from, at }))];
    log(q, 'VMO', `시험 실패 ${mine.length}건을 넘겨받음(${mine.map(x => x.file).join(', ')}). 만든 안 ${from}. 이 안이 끝난 뒤 첫 반영 전 게이트에서 통과했는지 확인`); save(q);
  }
}
const COVER_END = /^(applied|superseded|rejected|apply-failed)$/;
/** 반영 전 게이트 결과로 넘긴 시험 실패를 확인. 넘겨받은 안이 끝났는데 시험이 계속 실패하면 gate.coverlost 1번과 두 안 이력(lostAt 을 남겨 다시 쓰지 않음), 통과하면 지움. 되돌리지 않음. 반환 { lost, cleared } */
function settleCovered(selfPre) {
  const out = { lost: 0, cleared: 0 }; if (!selfPre || selfPre.stale) return out;
  const failed = new Set((selfPre.detailKeys || []).map(k => (/^S2\|(t_[\w.-]+\.js)$/.exec(String(k)) || [])[1]).filter(Boolean));
  if (!selfPre.ok && !failed.size && !/시험 \d+\/\d+개 파일 통과/.test(String(selfPre.text || ''))) return out; // 시험 결과가 없는 게이트로는 판정하지 않음
  for (const x of listAll()) {
    if (!COVER_END.test(x.status) || !(x.coveredFails || []).length) continue; const q = get(x.id); if (!q) continue;
    const keep = q.coveredFails.filter(c => failed.has(c.file)); const gone = q.coveredFails.length - keep.length; const lost = keep.filter(c => !c.lostAt); if (!gone && !lost.length) continue;
    for (const c of lost) c.lostAt = nowLocal();
    if (keep.length) q.coveredFails = keep; else delete q.coveredFails;
    if (gone) log(q, 'VMO', `넘겨받은 시험 실패 ${gone}건 통과 확인`);
    if (lost.length) log(q, 'VMO', `넘긴 시험 실패가 남음: ${lost.map(c => `${c.file}(만든 안 ${c.from})`).join(', ')}. 이 안은 ${STATUS_KO[q.status] || q.status} 상태로 끝남`);
    save(q); out.cleared += gone; out.lost += lost.length;
    for (const c of lost) {
      if (orchEv) orchEv.emit('gate.coverlost', { file: c.file, from: c.from, by: q.id });
      for (const fid of String(c.from || '').split(',').filter(Boolean)) { const f = get(fid); if (f) { log(f, 'VMO', `넘긴 시험 실패가 남음: ${c.file}. 넘겨받은 안 ${q.id} 은 ${STATUS_KO[q.status] || q.status} 상태로 끝남`); save(f); } }
    }
  }
  return out;
}
/** 개선안 20261209162457_SELF: 게이트 기록(events.jsonl selfcheck 줄)의 propId. 단건 = 그 안 id, 묶음 = 뺀 안을 제외한 묶음 안 id 목록 */
const gatePropId = (ctx, id) => (ctx ? ctx.ids.filter(x => !ctx.isDropped(x)).join(',') : String(id || ''));
// ── 묶음 끝 되돌림 대상 고르기(개선안 20261212134331_SELF) ──
//   종전 = 새로 어긋난 시험이 1건이라도 있으면 먼저 종료한 안 전부 되돌림. 실패한 시험과 관련된 안만 먼저 되돌리고 게이트를 1회 다시 실행해 0건이면 나머지는 그대로 둠
/** 파일 f 가 실패한 시험과 관련 있는가. test = 시험 파일 이름, src = 시험 소스, packs = 실패 줄에 나온 팩 이름(소문자). 관련 = 시험 파일 자신, 시험 소스에 이름이 적힌 VM 모듈, 그 팩 폴더의 파일 */
function failTouches(f, test, src, packs) {
  const p = pt.norm(f).toLowerCase(); if (p === `tools/vibemanager/test/${test.toLowerCase()}`) return true;
  const pk = /^tools\/packs\/([^/]+)\/([^/]+)(?:\/|$)/.exec(p);
  if (pk) { if (!packs.size) return false; const j = readJson(path.join(P().root, 'tools', 'Packs', pk[1], pk[2], 'pack.json'), null) || {}; return [pk[2], j.name, j.pack].some(n => n && packs.has(String(n).toLowerCase())); } // 폴더 이름과 팩 이름이 다른 팩이 있음(domain/scm = domain-scm)
  if (!/^tools\/vibemanager\/.*[^/]$/.test(p)) return false;
  const b = p.split('/').pop(); const esc = x => x.replace(/[^\w]/g, '\\$&');
  if (new RegExp(`(?:^|[^\\w.-])${esc(b)}(?![\\w-])`, 'i').test(src)) return true;
  return /\.js$/.test(b) && new RegExp(`['"\`/]${esc(b.slice(0, -3))}['"\`]`, 'i').test(src); // require('./orch-events') 처럼 .js 없이 적은 이름
}
/** 새로 어긋난 항목과 관련된 먼저 종료한 안. 반환 { ids: Map(안 id → [근거 '시험 ← 파일']), why } · why 가 있으면 고르지 않고 전부 되돌림 */
function relatedEarly(newBad, ctx) {
  const ids = new Map(); const no = why => ({ ids: new Map(), why }); if (!newBad.length) return no('어긋난 항목 이름 없음');
  const live = ctx.ids.filter(id => !ctx.isDropped(id));
  for (const x of newBad) {
    const m = /^S2 (t_[\w.-]+\.js) 실패: ([\s\S]*)$/.exec(String(x)); if (!m) return no(`시험 실패가 아닌 항목: ${String(x).slice(0, 80)}`);
    const lines = m[2].split(/ · | \/ /).filter(l => /^FAIL (?!\d+$)/.test(l)); const n = failN(x);
    if (n === null || lines.length < n) return no(`${m[1]} 실패 줄 ${lines.length}개만 남음(FAIL ${n === null ? '건수 없음' : n})`);
    const packs = new Set(lines.flatMap(l => [...l.matchAll(/팩 ([\w.-]+)\(/g)].map(r => r[1].toLowerCase())));
    let src = ''; try { src = fs.readFileSync(path.join(P().root, 'tools', 'VibeManager', 'test', m[1]), 'utf8'); } catch { }
    let hit = 0;
    for (const id of live) {
      const fl = ctx.filesOf(id).filter(f => failTouches(f, m[1], src, packs)); if (!fl.length) continue;
      const c = get(id); if (!ctx.early.has(id) || !c || (c.status !== 'applied' && !c.dupMinor)) return no(`${m[1]} 관련 안 ${id} 은 먼저 종료한 안이 아님`);
      hit++; if (!ids.has(id)) ids.set(id, []); ids.get(id).push(`${m[1]} ← ${fl.slice(0, 3).join(', ')}`);
    }
    if (!hit) return no(`${m[1]} 관련 안을 찾지 못함`);
  }
  return { ids, why: '' };
}
/** 묶음 끝: 먼저 종료한 안이 있으면 묶음 게이트(다른 안이 이미 돌렸으면 그 결과)로 확인. 새로 어긋나면 관련된 안(relatedEarly)의 AI 편집만 되돌리고 게이트를 1회 다시 실행. 그래도 어긋나거나 고르지 못하면 먼저 종료한 안 전부 되돌림 */
async function waveFinal(ctx) {
  if (!ctx.early.size) return null; const sc = require('./orch-selfcheck');
  const selfPre = await ctx.once('pre', () => sc.gate({ targets: ctx.targets, baseline: true, propId: gatePropId(ctx) }));
  const gOpt = { targets: ctx.targets, propId: gatePropId(ctx), styleBase: selfPre && selfPre.style, feBase: selfPre && selfPre.fe, engBase: selfPre && selfPre.eng };
  const earlyIds = new Set(ctx.early.keys());
  const v = await gateVerdict({ sc, selfPre, g: await ctx.once('post', () => sc.gate(gOpt)), gOpt, ctx, early: earlyIds }); let { g, newBad } = v; // 2026-12-05 뒤 차례 안이 고칠 시험 실패는 되돌림 사유에서 뺌
  const pass = (id, gx, note) => { const c = get(id); if (!c) return; delete c.applyBy; if (c.status === 'applied') coSettle(c, true); else delete c.coResolveWait; log(c, 'VMO', `묶음 끝 게이트 통과(먼저 종료 확인): ${gx.text}${note ? ` · ${note}` : ''}`); save(c); };
  /** 먼저 종료한 안 1건 되돌림(관련 안만 되돌릴 때와 전부 되돌릴 때 같이 씀). how = 고른 방법, note = 이력 끝에 붙는 글 */
  const revert = (id, how, note) => {
    const e = ctx.early.get(id); const c = get(id); if (!c) return;
    const hadW = !!c.coResolveWait; coSettle(c, false); // 개선안 20261217012016_INC: 되돌림 = 이 안으로 해결된다던 대기 안은 대기 그대로
    if (c.status !== 'applied' && !c.dupMinor) { if (hadW) save(c); return; } // dupMinor = 시험, 주석만 남기고 대체로 닫은 안(개선안 20261211160454_SELF)
    const sd = path.join(orchDir(), 'snap', `prop_${id}`); const bf = readJson(path.join(sd, 'before.json'), {}) || {}; const af = readJson(path.join(sd, 'after.json'), {}) || {}; keepReplay(c, c.result, af.log, applySet(bf, e.files, af.log, e.rsOpt && e.rsOpt.info).aiNew, bf.skipped); // 2026-12-08 안 자체는 합격, 묶음 끝 되돌림 = AI 편집 결과 보관(orch-replay)
    // 개선안 20261217111245_SELF: 대상 밖 AI 편집도 되돌림(undoApply). 되돌린 대상 밖 VM 파일도 설치 폴더 다시 복사
    const rs = undoApply(c, e.files, { rsOpt: e.rsOpt, snap: bf, log: af.log || '' }); const ro = rs.ro || {}; const vm = [...new Set((rs.done || []).concat(ro.undone || []).map(String).filter(f => !/\((?:삭제|치움)\)$/.test(f)).filter(f => /^tools\/VibeManager\//i.test(f)).map(f => f.slice('tools/VibeManager/'.length)))];
    let sy = { copied: [] }; if (vm.length) { try { sy = sc.syncInstalled('VMO 먼저 종료 되돌림', String(c.selfTag || '').slice(9), vm); if (sy.copied && sy.copied.length) sc.applySynced(sy.copied); } catch (ex) { errlog.note('orch-improve', 'earlyRevertSync', ex); } }
    try { changelogSelf(c, c.result, rs.done || [], g, sy, c.selfTag, true); } catch (ex) { errlog.note('orch-improve', 'earlyRevertLog', ex); }
    const half = Math.floor((Number(ctx.n) || 0) / 2); const hw = halfWave(half);
    // 2026-12-05 같은 안이 묶음 끝 되돌림을 EARLY_REVERT_MAX 번 넘게 반복하면 묶음에서 빼고 1건씩(보통 반영 실패 상한을 따름). 12-04 23:09 ~ 12-05 09:44 개선안 7건이 26~30번 되풀이
    const nRev = (c.history || []).filter(x => /^먼저 종료했지만 묶음 끝 게이트에서/.test(String(x.what || ''))).length + 1; const ex = { appliedMs: undefined, postChecks: undefined, supersededBy: undefined, dupMinor: undefined, gate: { ok: false, text: g.text, newBad } }; if (nRev >= EARLY_REVERT_MAX) { delete hw.waveMax; hw.noWave = true; ex.waveMax = undefined; }
    holdBack(c, '', Object.assign({ why: '먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남', undoTry: true, extra: ex, logWhat: `먼저 종료했지만 묶음 끝 게이트에서 새로 어긋남(${how}): ${newBad.slice(0, 2).join(' / ').slice(0, 300) || g.text} · AI 편집 되돌림(대상 파일 ${rs.done ? rs.done.length : 0}개${rs.skipped && rs.skipped.length ? `, 되돌리지 못함 ${rs.skipped.join(', ')}` : ''})${ro.note ? ` · ${ro.note}` : ''} · 설치 폴더 다시 복사 ${sy.copied ? sy.copied.length : 0}개 · ${half >= 2 ? `${half}건 이하 묶음으로` : '1건씩'} 다시(실패로 세지 않음)${note ? ` · ${note}` : ''}` }, hw));
    agent.say('end', { id, ok: false, text: `먼저 종료한 반영 되돌림, ${half >= 2 ? `${half}건 이하 묶음으로` : '1건씩'} 다시. ${c.title}` });
    // 2026-12-05 사용자 지시 '되돌릴 때도 바탕화면 알림': 앞서 보낸 반영 완료(먼저 종료) 알림만 남지 않게 함. 실패로 세지 않지만 알림 종류는 반영 실패와 같게 바로 보임
    if (notifier) { try { notifier(`먼저 종료한 반영 되돌림(묶음 끝 판정에서 시험 어긋남), ${half >= 2 ? `${half}건 이하 묶음으로` : '1건씩'} 다시. ${c.title}`, 'apply-failed', id); } catch (ex) { errlog.note('orch-improve', 'earlyRevertNotify', ex); } }
  };
  if (!v.bad) { for (const id of earlyIds) pass(id, g, v.note); return { ok: true, n: earlyIds.size }; }
  let left = [...earlyIds]; let note = ''; let pick = { ids: new Map(), why: '' };
  try { pick = relatedEarly(newBad, ctx); } catch (ex) { errlog.note('orch-improve', 'relatedEarly', ex); pick = { ids: new Map(), why: '고르는 중 오류' }; }
  if (pick.why) note = `관련 안만 고르지 않음: ${pick.why}`;
  else if (pick.ids.size < earlyIds.size) {
    const sel = [...pick.ids.keys()]; const base = id => pick.ids.get(id).slice(0, 3).join(' / ').slice(0, 300);
    left = left.filter(id => !pick.ids.has(id)); let v2 = null;
    for (const id of sel) revert(id, '실패한 시험과 관련된 안만 먼저 되돌림', `근거 ${base(id)}`);
    agent.say('note', { text: `관련된 안 ${sel.length}건을 되돌린 상태로 게이트 1회 다시 실행(나머지 ${left.length}건 확인)` });
    try { v2 = await gateVerdict({ sc, selfPre, g: await sc.gate(gOpt), gOpt, ctx, early: earlyIds, again: true }); } catch (ex) { errlog.note('orch-improve', 'waveFinalAgain', ex); v2 = null; } // ctx.once('post') 저장값은 되돌리기 전 결과라 새로 잼
    const ok2 = !!v2 && !v2.bad; const bad2 = v2 ? v2.newBad : [];
    const rx = !v2 ? '결과 없음' : `새로 어긋남 ${bad2.length}건${!ok2 && !bad2.length ? '(게이트 판정 못함)' : ''}`;
    note = `관련 안 ${sel.length}건 먼저 되돌림: ${sel.map(id => `${id}(${base(id)})`).join(', ').slice(0, 600)} · 게이트 다시 실행 ${rx}`;
    for (const id of sel) { const c = get(id); if (c) { log(c, 'VMO', `이 안을 되돌린 뒤 게이트 다시 실행 ${rx}. 나머지 ${left.length}건 ${ok2 ? '반영 완료 유지' : '되돌림'}`); save(c); } }
    if (ok2) { for (const id of left) pass(id, v2.g, [note, v2.note].filter(Boolean).join(' · ')); return { ok: false, n: earlyIds.size, reverted: sel.length }; }
    if (v2) { g = v2.g; newBad = bad2; }
  }
  for (const id of left) revert(id, '어느 안 때문인지 가리지 않음', note);
  return { ok: false, n: earlyIds.size, reverted: earlyIds.size };
}
/** 진행 중인 묶음 { running: [안], open }. 없으면 null */
function waveLive() { return liveCtx ? { running: liveCtx.active().map(p => get(p.id) || p), held: [...liveCtx.early.keys()].map(id => get(id)).filter(Boolean), open: liveCtx.open } : null; } // held = 먼저 종료한 안(자리는 비우고 대상 파일은 묶음 끝 게이트까지 잡아 둠)
/** 진행 중인 묶음에 더함. 반환 { ids, done: Promise<{ id: 결과 }> } */
function joinWave(ids, by) {
  const ctx = liveCtx; const res = {}; const ok = []; if (!ctx) return { ids: ok, done: Promise.resolve(res) };
  for (const id of ids) { const p = get(id); if (p && p.status === 'pending' && ctx.add(p)) ok.push(id); }
  const L = ok.map(id => { ctx.base.push(id); return waveRun(ctx, id, by, res); }); ctx.jobs.push(...L); if (ok.length) agent.say('note', { text: `진행 중인 반영에 ${ok.length}건 더함(건수 선택). 지금 ${ctx.n}건` });
  return { ids: ok, done: Promise.all(L).then(() => res) };
}
/** 건수를 줄임. 반환 = 대기로 돌릴 건수(AI 편집을 시작하지 않은 안) */
function shrinkWave(m) { return liveCtx ? liveCtx.shrink(Math.max(1, Number(m) || 1)) : 0; }
/** ids 를 동시에 반영. 반환 { id: 결과 }. 자리를 못 잡으면 null */
async function approveWave(ids, by) {
  const prs = ids.map(get).filter(p => p && /^(pending|apply-failed)$/.test(p.status)); if (prs.length < 2) return null;
  let tok = null; try { tok = agent.reserve('prop_wave', { manual: !isAutoBy(by) }); } catch (ex) { errlog.note('orch-improve', 'waveReserve', ex); } if (!tok) return null;
  const ctx = waveCtx(prs); const res = {}; liveCtx = ctx;
  try { agent.say('note', { text: `병렬 반영 ${prs.length}건: ${prs.map(p => p.title).join(' / ').slice(0, 300)}` });
    await Promise.all(prs.map(p => waveRun(ctx, p.id, by, res))); await waveJoins(ctx); try { await waveFinal(ctx); } catch (ex) { errlog.note('orch-improve', 'waveFinal', ex); }
  } finally { liveCtx = null; agent.release(tok); }
  return res;
}
/** 진행 중에 더한 안의 반영 전 기준값(문장 규칙, 화면 게이트, 엔진 자기점검)을 묶음 기준값에 더함. 대상 파일이 겹치지 않아 아직 고치지 않은 상태를 잼. 시험(S2) 기준은 묶음의 반영 전 게이트 값 */
async function joinBase(sc, targets, pre, ctx) {
  const m = await sc.gateBase(targets, { eng: !(pre.eng && !pre.eng.skip) });
  if (m.style) { if (!pre.style || !pre.style.ok) { if (!pre.style) pre.style = m.style; } else if (m.style.ok) { Object.assign(pre.style.per, m.style.per); pre.style.total = Object.values(pre.style.per).reduce((a, b) => a + b, 0); } }
  if (m.fe && m.fe.pages.length && !m.fe.skip) { if (!pre.fe || pre.fe.skip) pre.fe = m.fe; else if (pre.fe.ok && m.fe.ok) { Object.assign(pre.fe.per, m.fe.per); pre.fe.total = Object.values(pre.fe.per).reduce((a, b) => a + b, 0); } }
  if (m.eng && !m.eng.skip) { pre.eng = m.eng; for (const x of m.eng.items || []) pre.detail.push(`G-ENG ${x}`.slice(0, 300)); }
}
/** 병렬에서 합격하지 못한 안을 1건씩 다시 하게 대기로. 개선안 20261201051946_SELF: 사람 승인으로 시작한 안이면 승인과 사유를 남김(holdBack 이 applyBy 로 되살림) */
function waveBack(cur, rs, why, meta, waveN, by) { const half = Math.floor((Number(waveN) || 0) / 2); const next = half >= 2 ? `${half}건 이하 묶음으로` : '1건씩'; holdBack(cur, by, Object.assign({ why: `병렬 반영에서 합격하지 못함: ${String(why).slice(0, 300)}`, undoTry: true, extra: { postChecks: undefined }, meta, logWhat: `병렬 반영에서 합격하지 못함: ${String(why).slice(0, 300)} · AI 편집만 되돌림(대상 파일 ${rs.done ? rs.done.length : 0}개${rs.skipped && rs.skipped.length ? `, 되돌리지 못함 ${rs.skipped.join(', ')}` : ''}) · ${next} 다시(실패로 세지 않음)` }, halfWave(half))); agent.say('end', { id: cur.id, ok: false, text: `병렬 반영 되돌림, ${next} 다시. ${cur.title}` }); return { ok: false, status: 'pending', wave: true }; }
/** 개선안 20261201180703_SELF: 병렬 묶음에서 안 자체가 실패(개선안 20261203065319_SELF: 반영했고 실행한 검증 항목 실패 1건 이상. 반영 안 됨, 결과 없는 항목만은 부르지 않음)하면 같은 안을 다시 반영하지 않고 반영 실패 진단(orch-selfcheck repairFailedNext)으로 넘김.
 *  조건 = 자동 반영, orch.selfRepairEnabled(진단 주기와 같은 기본값), 다시 시도 판단 3번 미만, 자동 반영 기준 code. 하나라도 아니면 null(종전 waveBack) */
function waveOwnFail(cur, rs, why, meta, out, by) {
  if (!isAutoBy(by) || cfg().selfRepairEnabled === false || (Number(cur.retryN) || 0) >= 3) return null;
  let el = null; try { el = require('./orch-selfcheck').autoEligible(cur); } catch (ex) { errlog.note('orch-improve', 'waveOwnFail', ex); }
  if (!el || !el.ok || el.kind !== 'code') return null;
  delete cur.postChecks; delete cur.applyBy; cur.status = 'apply-failed'; cur.result = mergeWrote(cur, out); cur.restored = !!rs.ok; cur.noWave = true;
  log(cur, 'VMO', `병렬 반영에서 합격하지 못함: ${String(why).slice(0, 300)} · AI 편집만 되돌림(대상 파일 ${rs.done ? rs.done.length : 0}개${rs.skipped && rs.skipped.length ? `, 되돌리지 못함 ${rs.skipped.join(', ')}` : ''}) · 원인 진단으로 넘김(반영 실패로 세지 않음)`, meta);
  if (out.applied !== true && longrunRequest(cur, out)) { cur.repair = { at: nowLocal(), decision: 'wait-longrun', cause: '재추출 결과 대기', reason: '재추출 뒤 결과 파일 항목을 확인하면 종결 또는 다시 진단' }; cur.needsUser = false; }
  save(cur); planRelease(); agent.say('end', { id: cur.id, ok: false, text: `병렬 반영 실패, 원인 진단으로 넘김. ${cur.title}` });
  return { ok: false, status: 'apply-failed', wave: true };
}
/** 개선안 20261214193913_INC: VMO 가 스스로 멈춘 반영의 종류. 'AI 멈춤'(시작 못 함) | '창 종료' | '시간 초과 보류' | ''(실패 판정 대상). 사용자 중지, agentTimeoutMin 시간 초과는 ''(시간 초과의 편집 보관은 partialEnd) */
const SELF_STOP = { 'VS Code 종료': '창 종료', '시간 초과 보류': '시간 초과 보류' };
const selfStopOf = r => (!r || r.ok ? '' : r.limited ? 'AI 멈춤' : r.result ? '' : SELF_STOP[r.stoppedBy] || '');
/** 자리를 잡은 상태의 반영(게이트 → Claude → 게이트). approve 와 approveWave(ctx = 병렬 묶음)가 부른다 */
async function approveHeld(id, by, pr, ctx) {
  { const pf = preflightOf(pr); // 개선안 20261127190517_VISION: mode, retarget, session = 반영 시작 안 함(backupTargets 호출 없음) · next = 다음 차례로 넘김
    if (pf && !pf.ok) { if (pf.kind === 'next') { if (!isAutoBy(by) && !pr.approvedWait) holdApproval(pr, by, `승인 접수. 준비 확인: ${pf.why}. 다음 차례에 반영`, pf.why); else if (noteWait(pr, by, pf.why)) save(pr); return { ok: false, why: 'next', queued: !isAutoBy(by) }; } return holdPreflight(pr, by, pf); } }
  { const stale = staleApplyCode(pr); if (stale.length) return holdStaleCode(pr, by, stale); } // 개선안 20261127190518_VISION: 삭제 안 + 반영 경로 코드 바뀜 = 창 다시 로드 뒤로
  { const ed = endDone(pr, by); if (ed) return ed; } // 개선안 20261217111246_SELF: 반영 뒤 있어야 할 줄이 소스에 이미 있음 = AI 호출 없이 대체
  { const ed = endDeclared(pr, by); if (ed) return ed; } // 개선안 20261212215619_SELF: 같은 안으로 적힌 안 = 사본, 게이트, Claude 호출 없이 대체
  if (pr.lastBlock && new RegExp(`^(반영 대기|${RELOAD_WAIT})`).test(pr.lastBlock)) { delete pr.lastBlock; if (new RegExp(`^(반영 대기|${RELOAD_WAIT})`).test(pr.waitNote || '')) pr.waitNote = ''; delete pr.reloadAsked; } // 준비 확인 통과(작업 모드 전환, 창 다시 로드 등) = 대기 표시 지움
  const waited = pr.approvedWait; delete pr.approvedWait; delete pr.restored;
  // 2026-12-04 사용자 지시 'BATCH JOB 멈춤 원인 보완, 같은 사유로 멈추지 않게': 반영 도중 창 다시 로드(recoverInterrupted)는 새 프로세스라 by 를 모름.
  //   사람 승인을 applyBy 로 들고 가서 대기로 돌아가면 holdBack 이 approvedWait 로 되살린다. 반영 완료, 반영 실패 확정 때만 지움(먼저 종료한 안은 묶음 끝 게이트 통과 때). 실례 20261204035313_SELF 07:11:17 끊긴 뒤 승인 없이 pending(needsApproval)으로 남아 BATCH JOB 멈춤
  if (waited) pr.applyBy = { by: waited.by, ms: waited.ms }; else if (by && !isAutoBy(by)) pr.applyBy = { by, ms: Date.now() }; else delete pr.applyBy;
  pr.status = 'approved'; log(pr, by || '사용자', waited ? '대기한 승인으로 반영 시작' : '승인');
  if (pr.gated && !pr.self && !pr.testsChecked) { pr.testsChecked = true; const more = addTestTargets(pr); if (more.length) log(pr, 'VMO', `자동 반영 안 대상에 시험 ${more.length}개 더함: ${more.slice(0, 6).join(', ')}`); } // 개선안 20261126163555_SELF: 자동 반영으로 넘어온 review, vision 안
  save(pr);
  const gatedPr = !!(pr.self || pr.gated); const vSplit = verifyItems(pr, { gated: gatedPr }); const vItems = vSplit.items; // 검증 항목과 시점(반영할 때 실행, 반영 뒤 확인, 게이트 판정) · 관찰 항목은 반영 뒤 확인으로(개선안 20261124000718_VISION)
  let snap = backupTargets(pr, await agent.gitDirtyAsync()); // 반영 전 게이트(약 100초) 동안의 다른 변경을 담기 위해 Claude 직전에 다시 뜬다(아래)
  if (snap.skipped && snap.skipped.length) { const ps = get(id) || pr; log(ps, 'VMO', `${snap.skipWhy && snap.skipWhy.length ? '생성물, 큰 파일' : '삭제 안'}: 사본 안 만듦(되돌릴 수 없음). 대상 ${snap.skipped.length}개: ${(snap.skipWhy && snap.skipWhy.length ? snap.skipWhy : snap.skipped).slice(0, 6).join(', ')}`); save(ps); } // 개선안 20261126223019_SELF · 2026-12-02 생성물, 큰 파일 사유
  // 2026-11-19 자가진단 Q6: VM 자가 보완 = 반영 전 게이트(구문 · 시험 · 정합) 기준선을 재고 대상 파일을 .bak_<yyyymmdd>_self<hhmm> 로 백업한다
  // 개선안 20261126163554_SELF: 반영 전 게이트를 지시문 앞으로 옮겨 게이트 검사 목록(gateSpec)과 파일별 반영 전 문장 규칙 위반 수를 지시문에 넣는다
  let selfPre = null, selfTag = '', preFail = [];
  if (pr.self || pr.gated) {
    const sc = require('./orch-selfcheck'); const d = new Date(); selfTag = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}_self${two(d.getHours())}${two(d.getMinutes())}`;
    agent.say('note', { text: `자가 보완 반영 전 게이트 실행(구문, 시험, 정합). ${pr.title}` });
    selfPre = ctx ? await ctx.once('pre', () => sc.gate({ targets: ctx.targets, baseline: true, propId: gatePropId(ctx) })) : await sc.gate({ targets: pr.targets, baseline: true, propId: gatePropId(null, id) }); if (ctx && ctx.base.includes(id)) await ctx.once(`base ${id}`, () => joinBase(sc, pr.targets, selfPre, ctx)); const root = P().root; // 2026-11-23 개선안 20261123000643_VISION: 대상 VM .js 문장 규칙 위반 수 기준선(selfPre.style)
    const dirFl = new Set(snap.dirFiles || []); // 폴더 대상에서 펼친 파일은 옆에 .bak_ 을 만들지 않음(사본은 snap 폴더에 있음)
    for (const rel of snap.kept) { if (dirFl.has(rel)) continue; try { require('./fs-retry').copyFileSyncRetry(path.join(root, rel), path.join(root, `${rel}.bak_${selfTag}`)); } catch (ex) { errlog.note('orch-improve', 'selfBackup', ex); } }
    try { if (ctx) await ctx.once('coverSettle', () => settleCovered(selfPre)); else settleCovered(selfPre); } catch (ex) { errlog.note('orch-improve', 'settleCovered', ex); } // 묶음은 1번만: 나중에 더한 안은 묶음 시작 때 잰 게이트를 쓰므로 그 사이 끝난 안을 판정하면 안 됨
    const p0 = get(id); log(p0, 'VMO', `반영 전 게이트:${selfPre.text}${selfPre.ok ? '' : ` · 반영 전부터 어긋난 항목 ${selfPre.detail.length}건`} · 백업 태그 ${selfTag}`);
    try { preFail = preFailCause(p0, selfPre); } catch (ex) { errlog.note('orch-improve', 'preFailCause', ex); } if (preFail.length) log(p0, 'VMO', preFailText(preFail)); save(p0); // 개선안 20261210120348_INC
  }
  const prompt = [
    '.claude/agents/vm-orchestra.md 의 지킬 것을 따른다. 이번 일은 사용자가 승인한 개선안 반영이다.',
    'Skill 도구로 verification-before-completion 을 불러 따른다. applied, verified 를 true 로 내기 전에 검증 명령을 돌리고 출력 줄을 verify_result 에 인용한다. 원인이 다시 의심되면 systematic-debugging 을 따른다.',
    '승인 범위 = 아래 개선안의 targets 와 before_after. 이 범위 안에서는 C 등급 대상(FE·BE·DB 객체·tools/VibeManager·룰)도 수정한다. 범위 밖은 고치지 않는다. D 등급(금지)은 그대로 금지다.',
    (pr.self || pr.gated)
      ? 'VM 코드 자동 반영 대상 개선안이다. 저장소 파일(targets)만 고친다. 백업(.bak)은 VMO 가 이미 만들었으니 만들지 않는다. 설치 폴더(~/.vscode/extensions)와 tools/VibeManager/CHANGELOG.md 는 건드리지 않는다(반영 뒤 VMO 가 복사하고 기록한다). 다른 작업이 함께 고치는 파일(workbench.js · quick.json 등)은 전체를 다시 쓰지 말고 필요한 줄만 Edit 로 고친다. 반영 뒤 검사는 아래 [반영 뒤 게이트 검사] 목록을 VMO 가 돌리므로 verify 에 적힌 확인과 [고친 모듈의 시험]을 실행한다. verify 가 비어 있으면 verified 를 true 로 낸다.'
      : `반영 전 사본은 VMO 가 ${path.relative(P().root, snap.dir || '').replace(/\\/g, '/') || '.vibe/orch/snap'} 에 이미 떴으니 .bak 사본을 만들지 않는다. 로그, .bak_, .vibe/orch/snap, orch.backupMaxMB(기본 100MB) 넘는 파일은 사본을 만들지 않는다.${snap.skipWhy && snap.skipWhy.length ? ` 사본 제외: ${snap.skipWhy.slice(0, 10).join(', ')}${snap.skipWhy.length > 10 ? ` 외 ${snap.skipWhy.length - 10}개` : ''}.` : ''} 반영 뒤 verify 에 적힌 검증을 실행한다. ${vItems.length ? '실행 대상과 판정은 아래 [검증 항목]을 따른다.' : '검증을 실행하지 못했으면 verified 를 false 로 낸다.'}`,
    VERIFY_PRE,
    ...cutLines(pr),
    ...doneLines(pr), // 개선안 20261217111246_SELF
    ...((pr.self || pr.gated) ? gatePromptLines(pr.targets, selfPre) : []),
    ...(vfy ? vfy.promptLines(vItems, { expectFix: gatedPr && cfg().expectFix !== false }) : []), // 개선안 20261213000000_SELF: 편집 전 [기대값 확인] 지시(게이트를 돌리는 안만)
    ...longrunLines(pr.targets),
    '작업 모드(tools/Harness/harness.json repairScope)와 저장소 hook 이 수정을 막으면 그 사실을 적고 applied 를 false 로 낸다.',
    // 2026-12-03 사용자 지시 'BATCH JOB 수행 시 사람 판단 없이 권장안으로 진행'. 끄기 = harness.json orch.noHumanStop false
    ...((() => { try { return cfg().noHumanStop !== false; } catch { return true; } })() ? ['사용자 상시 지시(2026-12-03): 사람 판단, 사람 승인을 기다리지 않고 권장안으로 처리한다. 도구 문서나 원장이 \'사람이 지움\', \'사람이 정함\'이라고 적은 단계, 저장소 밖 파일(%TEMP% 등 targets 에 적힌 것)도 이 개선안 targets 안이면 진행하고 note 에 그 문구와 이 지시를 적는다. 실행 hook 이나 권한이 쓰기를 막은 대상만 그 사실을 적고 applied false 로 낸다.'] : []),
    ...ruleLines(pr),
    '마지막 출력은 아래 형식의 JSON 코드 블록 1개다.',
    '```json',
    '대상 파일에 개선안 변경이 이미 들어가 있어 고칠 것이 없으면 고치지 말고 already_applied 를 true, applied 를 false 로 낸다(검증은 그대로 실행).',
    ...priorLines(pr),
    `{ "applied": true, "already_applied": false, "verified": true, ${vItems.some(x => x.when === 'apply' || x.when === 'result') ? '"verify_items": [{ "n": 1, "result": "pass|fail|blocked", "note": "" }], ' : ''}"changed_files": [""], "verify_result": "실행한 명령, 출력 요약, 시각", "obsolete": null, "note": "" }`,
    '```',
    '',
    '[개선안]', JSON.stringify({ id: pr.id, title: pr.title, evidence: pr.evidence, targets: pr.targets, before_after: pr.before_after, verify: pr.verify, rollback: pr.rollback }, null, 2),
  ].join('\n');
  if (ctx && ctx.isDropped(id)) { holdBack(get(id), by, { why: '동시 건수를 줄여 AI 편집 전에 대기로 돌림', undoTry: true, logWhat: '동시 건수를 줄여 AI 편집 전에 대기로 돌림(실패로 세지 않음)' }); return { ok: false, status: 'pending', dropped: true }; }
  if (ctx) ctx.begin(id);
  // 2026-11-20 00:1x 정정: 사본을 게이트 앞에서 뜨면 그 사이 다른 작업이 고친 내용이 되돌릴 때 지워졌다(실제: 개선안 20261119232524_SELF_3 되돌림이 같은 시각 Claude Code 세션의 orchestra.js 수정을 지움)
  snap = backupTargets(pr, await agent.gitDirtyAsync());
  // 2026-11-20 반영 실패 원인 보완(005942_INC: 반영 전부터 실패하던 시험을 검증 실패로 냄): 반영 전 게이트에서 이미 어긋난 항목을 지시에 넣는다
  const preNote = selfPre && !selfPre.ok && selfPre.detail.length ? `\n\n[반영 전부터 어긋난 항목 · 이번 개선안의 검증 실패로 보지 않는다]\n${selfPre.detail.slice(0, 20).join('\n')}${preFail.length ? `\n${preFailText(preFail)}` : ''}` : '';
  const lockRun = ctx ? fn => fn() : fn => agent.withLock(`prop_${id}`, fn); // 병렬 묶음은 approveWave 가 자리 1개를 잡고 있음
  const r = await lockRun(async () => { const p2 = get(id); p2.status = 'applying'; p2.applyStartMs = Date.now(); log(p2, 'VMO', '반영 시작'); save(p2); agent.say('start', { id, text: `개선안 반영. ${pr.title}` });
    // 개선안 20261214225437_SELF: 끊긴 반영의 편집(resumeNote)은 결과 다시 쓰기가 없을 때만 씀
    // 2026-12-08 되돌린 반영의 AI 편집 결과 다시 쓰기(orch-replay). 대상 파일, 개선안 변경 내용이 보관 때와 같을 때만. 다르면 종전대로 Claude
    try { const rp = require('./orch-replay').take({ root: P().root, snapDir: snap.dir, pr: p2, enabled: cfg().applyReplay !== false }); if (rp.ok) { log(p2, 'VMO', `AI 편집 결과 다시 씀(Claude 부르지 않음): 앞 반영(${rp.keptAt})이 안 자체 실패 없이 되돌려졌고 대상 파일 ${rp.files}개가 그때 반영 전 내용과 같음. 검증 결과는 앞 반영 것, 게이트는 다시 돎`); save(p2); return rp; } if (rp.skip && rp.skip !== '보관본 없음') { log(p2, 'VMO', `AI 편집 결과 다시 쓰지 않음: ${rp.skip}`); save(p2); } } catch (ex) { errlog.note('orch-improve', 'replayTake', ex); }
    return agent.runClaude(prompt + preNote + resumeNote(p2, snap) + (ctx ? ctx.note(id) : ''), Object.assign(applyPerm(pr), { label: `개선안 반영 ${pr.title}`, wave: ctx ? id : (agent.sideHeld && agent.sideHeld(`prop_${id}`) ? id : '') })); }); /* 개선안 20261216213338_SELF: 따로 잡은 자리 = 앞 일의 current.child 를 덮지 않음 */
  try { markAfter(get(id), r && r.log); } catch (ex) { errlog.note('orch-improve', 'markAfter', ex); }
  const cur = get(id);
  if (r && r.busy) {
    if (!isAutoBy(by) || heldBy(cur)) { holdApproval(cur, by, '반영 보류. 사건 조치 중. 승인은 유지하고 끝나면 자동 반영', '사건 조치 중'); return { ok: false, why: 'busy', queued: true }; }
    holdBack(cur, by, { logWhat: '반영 보류. 사건 조치 중. 다시 승인 필요' }); return { ok: false, why: 'busy' };
  }
  // 2026-12-03 사용자 지시 '실제 작업 종료된 프로세스는 시간을 계속 세지 않고 끝난 시각까지 소요만 표기': Claude 가 끝난 시각을 남김(BATCH JOB 표시가 이 시각에서 멈춤). 병렬 묶음은 이 뒤 다른 항목을 기다렸다 게이트 1회
  if (r && !r.busy) { cur.aiEndMs = Date.now(); save(cur); }
  const out = agent.lastJsonBlock(r.text); const files = await changedSince(snap.dir);
  try { require('./orch-batch').holdFollowups(out, cur); } catch (ex) { errlog.note('orch-improve', 'followups', ex); } // 2026-11-30 사용자 지시: 반영 중 나온 추가 항목은 묶음 마무리 뒤 일괄(orch-batch.js). 개선안 20261201160653_VISION: 여기서는 보관만, 등록은 성공(아래 applied), 실패 진단 끝, 반려 때
  const said0 = saidOf(out); const set = applySet(snap, files, r && r.log, require('./orch-replay').joinOps(snap.dir, aiOps(r && r.log), aiOps, !!(r && r.log)), { said: said0, others: ctx ? ctx.others(id) : null }); const rsOpt = { info: set.info, said: said0, scripted: set.scripted }; // 개선안 20261216072202_SELF: scripted = 스크립트로 고친 대상 밖 파일(복사, 되돌리지 못함 목록) // 개선안 20261127104158_SELF: 반영 파일 집합 1회. 개선안 20261214184152_INC: said = 결과 JSON changed_files
  let wrote = []; try { wrote = wroteNow(cur, files, set.info, rsOpt.said); } catch (ex) { errlog.note('orch-improve', 'wroteNow', ex); } // 개선안 20261205131803_SELF: 게이트 전에 셈(게이트 도중 다른 작업의 편집을 섞지 않음)
  const meta = { log: r.log, sec: Math.round(r.ms / 1000), costUsd: r.costUsd, files: files || [] };
  // S-Z 17차(2026-11-27): 반영 중 창 종료로 Claude 가 끊긴 것(claude.end stoppedBy 'VS Code 종료', 결과 줄 없음)은 반영 실패가 아니라 끊김.
  //   recoverInterrupted 와 같이 AI 편집만 되돌리고 다시 대기. 사람 승인은 approvedWait 로 남김. 실례 20261127095034_SELF 10:06:12 ms_run 9548 이 '반영 실패. Claude exit 1' 로 기록됨
  //   개선안 20261214193913_INC: AI 멈춤(limited)과 시간 초과 보류(orch-slow.js)도 같은 처리. 시간 초과 보류는 60초 뒤로 두어 30초 감시가 보류(park)를 먼저 적음
  const selfStop = selfStopOf(r); let part = null; try { part = partialEnd(cur, r, set, snap, meta.sec); } catch (ex) { errlog.note('orch-improve', 'partialEnd', ex); } // 되돌리기 전에 보관
  if (selfStop) {
    const rs = undoApply(cur, files, { rsOpt, snap, log: r.log }); const ro = rs.ro; const noStart = selfStop === 'AI 멈춤', slow = selfStop === '시간 초과 보류';
    const head = slow ? '시간 초과 보류로 끊음' : '반영 도중 창 종료로 끊김'; const left = rs.skipped && rs.skipped.length ? ` · 되돌리지 못한 파일 ${rs.skipped.join(', ')}` : '';
    const what = noStart ? `AI 호출을 시작하지 못함(${r.why || ''}). 다시 대기(실패로 세지 않음)` : `${head}${slow ? '' : `(stoppedBy VS Code 종료, ${meta.sec}초)`}. AI 편집만 되돌림${slow ? '' : ` · 대상 파일 ${rs.done ? rs.done.length : 0}개`}${left} · 다시 대기(실패로 세지 않음)`;
    holdBack(cur, by, { why: noStart ? `AI 호출을 시작하지 못함: ${r.why || ''}` : head, undoTry: true, autoWaitMs: slow ? Date.now() + 60000 : undefined, extra: { interrupted: true, postChecks: undefined }, meta: noStart ? undefined : meta, logWhat: [what, ro.note, partialText(part)] });
    agent.say('end', { id, ok: false, text: `개선안 반영 끊김(${selfStop}). ${cur.title}` });
    return { ok: false, status: cur.status, interrupted: true };
  }
  // 개선안 20261214225437_SELF: agentTimeoutMin 시간 초과이고 편집을 보관했으면 첫 번째는 대기로 돌려 이어서 함. 두 번째, 보관 실패는 아래 종전 처리(반영 실패). 병렬 묶음이면 종전처럼 다음은 1건씩
  if (part && part.kept) {
    const rs = undoApply(cur, files, { rsOpt, snap, log: r.log }); const ro = rs.ro; const left = [...(rs.skipped || []), ...(rs.fail || [])];
    holdBack(cur, by, { why: '시간 제한으로 끊김. 보관한 편집에서 이어서 함', undoTry: true, noWave: ctx && ctx.ids.length > 1 ? true : undefined, extra: { interrupted: true, postChecks: undefined, partialN: (Number(cur.partialN) || 0) + 1 }, meta,
      logWhat: [`시간 제한으로 끊김(${meta.sec}초). AI 편집만 되돌림 · 대상 파일 ${rs.done ? rs.done.length : 0}개${left.length ? ` · 되돌리지 못한 파일 ${left.join(', ')}` : ''} · 다시 대기(실패로 세지 않음)`, ro.note, partialText(part)] });
    agent.say('end', { id, ok: false, text: `개선안 반영 끊김(시간 제한, 편집 보관). ${cur.title}` });
    return { ok: false, status: cur.status, interrupted: true };
  }
  // 검증 판정 = 항목 결과로 코드가 한다. 반영할 때 실행한 항목에 실패가 없으면 합격, 반영 뒤 확인 항목과 실행하지 못한 항목은 확인 목록(postChecks)으로 넘긴다
  // 개선안 20261213000000_SELF: 편집 전에 적은 [기대값 확인] 글을 조건(편집보다 앞줄, quote 가 before_after 안, was 가 항목 글 안 등)으로 인정. 끄기 = harness.json orch.expectFix false
  let fx = null; try { if (vfy && vfy.expectFixes && gatedPr && cfg().expectFix !== false && r && r.log) { const tg = new Set((pr.targets || []).map(tlc)); fx = vfy.expectFixes(pr, aiOps(r.log), vItems, { changed: (files || []).filter(f => tg.has(tlc(f))) }); } } catch (ex) { errlog.note('orch-improve', 'expectFixes', ex); }
  const vj = vfy ? vfy.judge(vItems, out, { gated: gatedPr, fixes: fx ? fx.fixes : undefined }) : { verified: !!(out && out.verified === true), legacy: true, post: [] };
  if (fx && fx.rejected.length) log(cur, 'VMO', `기대값 바로잡음 인정 안 함: ${fx.rejected.map(x => `v${x.n} ${x.why}`).join(' / ').slice(0, 400)}`);
  // 개선안 20261205140646_SELF: 작업 항목은 산출물이 있어야 합격. 찾은 결함은 추가 항목으로 보관하고 산출물은 되돌리지 않음
  if (pr.work && out && out.applied === true && vj.verified) { const no = workMissing(pr); if (no.length) { const note = `산출물 없음: ${no.slice(0, 6).join(', ')}`; vj.verified = false; vj.why = note; (vj.fails = vj.fails || []).push({ n: 0, text: '산출물 존재', note }); } }
  const verifiedOk = !!(out && vj.verified);
  if (verifiedOk && r.ok && vj.findings && vj.findings.length) {
    log(cur, 'VMO', `작업 결과: 찾은 결함 ${vj.findings.length}건. ${vj.findings.map(x => `v${x.n} ${x.note || x.text}`).join(' / ').slice(0, 900)}`);
    try { require('./orch-batch').holdFollowups({ followups: vfy.findingFollowups(vj.findings, out, pr) }, cur); } catch (ex) { errlog.note('orch-improve', 'findings', ex); }
  }
  if (verifiedOk && vj.expectFixed && vj.expectFixed.length) { // 개선안 20261213000000_SELF: 인정된 바로잡음 = 이력, 이벤트 apply.expectfix, 원래 기대와의 차이를 추가 항목으로 보관(반영 세션이 followups 로 적지 않았을 때)
    const fu = JSON.stringify((out && out.followups) || []); const more = [];
    for (const f of vj.expectFixed) {
      log(cur, 'VMO', `v${f.n} 기대값 바로잡음: ${f.was.slice(0, 160)} → ${f.now.slice(0, 160)}, 근거 ${f.why.slice(0, 200)}`);
      try { if (orchEv) orchEv.emit('apply.expectfix', { id, n: f.n }); } catch (ex) { errlog.note('orch-improve', 'expectfixEv', ex); }
      if (!fu.includes(f.now.slice(0, 40)) && !fu.includes(f.was.slice(0, 40))) more.push({ title: `기대값 차이 확인 v${f.n}: ${String(pr.title || '').slice(0, 120)}`, evidence: `개선안 ${id} v${f.n} 기대 '${f.was}' 를 편집 전에 '${f.now}' 로 바로잡음. 반영 전 측정 ${f.pre}. 근거 ${f.why}`, targets: (pr.targets || []).slice(0, 10), newFiles: [], deletes: [], before_after: `${f.was} → ${f.now}`, verify: (vItems.find(x => x.n === f.n) || {}).text || '', rollback: '추가 항목 반려', impact: 'fix' });
    }
    if (more.length) { try { require('./orch-batch').holdFollowups({ followups: more }, cur); } catch (ex) { errlog.note('orch-improve', 'expectfixFu', ex); } }
  }
  if (verifiedOk && vj.post && vj.post.length) cur.postChecks = vj.post.map(x => ({ n: x.n, text: String(x.text || '').slice(0, 400), why: String(x.why || '').slice(0, 200), status: 'open', at: nowLocal() }));
  if (verifiedOk && vSplit.observe.length) cur.observe = vItems.filter(x => x.observe).map(x => ({ n: x.n, text: String(x.text || '').slice(0, 400), hours: vSplit.hours, status: 'open', at: nowLocal() })); // 효력 시작 뒤 관찰(원장 단계면 orch-ladder 관찰 단계가 판정)
  if (vfy && !vj.legacy) cur.verifyJudge = { at: nowLocal(), verified: verifiedOk, text: vfy.summary(vj), why: vj.why || '' };
  if (r.ok && out) { try { const co = alsoResolve(pr, out); if (co.length) log(cur, 'VMO', `같은 대상 파일 대기 안 ${co.length}건 함께 확인해 대체 처리: ${co.join(', ')}`); } catch (ex) { errlog.note('orch-improve', 'alsoResolve', ex); } } else coOffered.delete(pr.id); // 개선안 20261212120854_INC
  // 개선안 20261209194954_SELF: 확인 완료. resolved_by 는 글이나 목록에 든 id 중 앞선 반영 목록에 있는 첫 id. 다른 작업과 검사 명령이 바꾼 파일은 막지 않음(aiWroteOf)
  { const rbIds = r.ok && out && out.applied !== true && files ? String(JSON.stringify(out.resolved_by || '')).match(/\d{14}_[A-Z]+(?:_\d+)?/g) || [] : []; const rb = rbIds.find(i => laterOnSame(pr).some(x => x.id === i)) || ''; const rbOk = rb && laterOnSame(pr).some(x => x.id === rb);
    // 개선안 20261212144520_INC: 대상 밖 다른 작업 변경만 있으면 대체. 대상 파일(kept, absent)이 바뀌었거나, 실행 기록을 못 읽었거나, 대상 밖 AI 편집(aiNew)이 있으면 종전대로 실패 처리
    const rbTgt = new Set([...(set.kept || []), ...(set.absent || [])].map(tlc)); const rbHit = rbOk && files ? files.filter(f => rbTgt.has(tlc(f))) : [];
    if (rbOk && files && !rbHit.length && (!files.length || set.info.ok && !set.aiNew.length && !aiWroteOf(cur, out, wrote, set, files).length)) { // ② 먼저 반영된 같은 파일 안으로 이미 해결 = 고치지 않고 대체(게이트 없음, AI 가 쓴 파일 0)
      cur.status = 'superseded'; cur.supersededBy = rb; delete cur.applyBy; cur.result = mergeWrote(cur, out); log(cur, 'VMO', `먼저 반영된 같은 파일 안 ${rb} 으로 이미 해결됨(AI 확인: ${String(out.note || '').slice(0, 200)}). 고치지 않고 대체 처리${files.length ? ` · 반영 중 바뀐 다른 파일 ${files.length}개(AI 편집 아님)는 그대로 둠: ${files.slice(0, 5).join(', ')}${files.length > 5 ? ' 외' : ''}` : ''}`);
      try { require('./orch-batch').releaseHeld(cur, { add, get, save }); } catch (ex) { errlog.note('orch-improve', 'followups', ex); } save(cur); planRelease(); agent.say('end', { id, ok: true, text: `이미 해결됨(${rb}). ${cur.title}` }); return { ok: true, status: cur.status, resolvedBy: rb }; } }
  // 개선안 20261214183016_SELF: 전제가 없어진 안 = 근거를 코드로 확인하면 병렬 묶음에서도 반려로 끝냄(1건씩 다시, 실패 진단 없음). 실행 기록을 못 읽었거나 AI 가 쓴 파일이 있으면 종전 경로
  { const ob = r.ok && out && out.applied !== true && files && set.info.ok && !set.ai.length && !aiWroteOf(cur, out, wrote, set, files).length ? obsoleteOf(pr, cur, out) : null;
    if (ob) { const why = `${ob.text}. AI 확인: ${String(out.obsolete.why || out.note || '').replace(/\s+/g, ' ').slice(0, 250)}`;
      delete cur.applyBy; delete cur.postChecks; delete cur.observe; cur.result = mergeWrote(cur, out); cur.obsolete = { ref: ob.ref, at: nowLocal() }; log(cur, 'VMO', `전제가 없어진 안으로 확인(${ob.ref}). AI 편집 0건, 다시 반영하지 않음`, meta); save(cur);
      reject(id, `전제 없어짐: ${why}`, 'VMO 권장안');
      try { fs.appendFileSync(path.join(orchDir(), 'auto_decisions.md'), `- ${nowLocal()} ${id} 반려: ${why}\n`, 'utf8'); } catch (ex) { errlog.note('orch-improve', 'autoDecisions', ex); }
      agent.say('end', { id, ok: true, text: `전제가 없어져 반려(${ob.ref}). ${cur.title}` }); return { ok: true, status: 'rejected', obsolete: ob.ref }; } }
  const dupEnd = r.ok && out && verifiedOk ? dupEndOf(pr, out, snap.dir, [...(mergeWrote(cur, out, wrote).changed_files || []), ...set.aiNew]) : ''; // 개선안 20261211160454_SELF: 이미 해결됨 + 시험, 주석 변경만 = 게이트를 거쳐 대체로 닫음
  const already = !!(r.ok && out && out.applied !== true && out.already_applied === true && verifiedOk); // 2026-11-20 005059_INC: 끊긴 반영의 변경이 이미 남아 '다시 반영할 것 없음'으로 멈춘 경우 = 반영 완료로 진행
  if (already) log(cur, 'VMO', `대상 파일에 개선안 변경이 이미 들어가 있음(AI 확인: ${String(out.note || '').slice(0, 200)}). 게이트로 확인 뒤 반영 완료로 처리`);
  if (!already && !dupEnd && (!r.ok || !out || out.applied !== true || !verifiedOk)) {
    if (partialText(part)) log(cur, 'VMO', partialText(part).replace(/ 다음 시도는 처음부터 함$/, '')); const rs = undoApply(cur, files, { rsOpt, snap, log: r && r.log }); delete cur.postChecks; const ro = rs.ro;
    if (ctx && ctx.ids.length > 1) { if (ro.note) log(cur, 'VMO', ro.note); const wWhy = !r.ok ? `Claude exit ${r.code}` : !out ? '결과 JSON 없음' : out.applied !== true ? `반영 안 됨: ${out.note || ''}` : `검증 실패: ${vj.why || ''} ${out.verify_result || ''}`; if (r.ok && out && out.applied === true && vj.fails && vj.fails.length) { const own = waveOwnFail(cur, rs, wWhy, meta, out, by); if (own) return own; } return waveBack(cur, rs, wWhy, Object.assign({}, meta, r.ok ? waveNaMark(out, wWhy) : null), undefined, by); } // 개선안 20261201180703_SELF: 안 자체 실패 = 반영 실패 진단으로. 개선안 20261203065319_SELF: 진단은 반영했고 실행한 검증 항목 실패 1건 이상일 때만(20261201181002_SELF 기준). 반영 안 됨, 결과 없는 항목만 = 1건씩 다시
    cur.status = 'apply-failed'; delete cur.applyBy; cur.result = mergeWrote(cur, out) || null; cur.restored = !!rs.ok;
    log(cur, 'VMO', `반영 실패. ${!r.ok ? `Claude exit ${r.code}${r.timedOut ? ' (시간 초과)' : ''}` : !out ? '결과 JSON 없음' : out.applied !== true ? `반영 안 됨: ${String(out.note || '').slice(0, 200)}` : `검증 실패: ${vj.why ? `${vj.why}. ` : ''}${String(out.verify_result || '').slice(0, 200)}`} · 대상 파일 ${rs.done ? rs.done.length : 0}개 복원${rs.note ? `(${rs.note})` : ''}${rs.fail && rs.fail.length ? ` · 복원 실패 ${rs.fail.length}개` : ''}${rs.skipped && rs.skipped.length ? ` · 반영 뒤 다른 쪽이 고친 파일 ${rs.skipped.join(', ')} 는 되돌리지 않음(확인 필요)` : ''}${outsideLeft(files, snap, ro).length ? ` · 대상 밖 변경 ${outsideLeft(files, snap, ro).slice(0, 6).join(', ')} 는 AI 가 고치지 않아 그대로 남음` : ''}`, Object.assign({}, meta, r.ok ? noChangeMark(out) : null));
    if (r.ok && out && out.applied !== true && longrunRequest(cur, out)) { cur.repair = { at: nowLocal(), decision: 'wait-longrun', cause: '재추출 결과 대기', reason: '재추출 뒤 결과 파일 항목을 확인하면 종결 또는 다시 진단' }; cur.needsUser = false; }
    if (ro.note) log(cur, 'VMO', ro.note); save(cur); planRelease(); agent.say('end', { id, ok: false, text: `개선안 반영 실패. ${cur.title}` }); if (notifier) notifier(`개선안 반영 실패. ${cur.title}`, 'apply-failed', id);
    return { ok: false, status: cur.status };
  }
  // 2026-12-03 사용자 지시: 묶음 안 먼저 끝난 안 = 그 안 파일만 점검하고 통과하면 묶음 게이트를 기다리지 않고 종료(earlyGate). 못 하면 종전처럼 모두 끝난 뒤 게이트 1회
  let early = null;
  if (ctx && ctx.ids.length > 1 && (cur.self || cur.gated) && cfg().waveEarlyClose !== false) {
    try { early = await earlyGate(cur, set, selfPre, require('./orch-selfcheck')); } catch (ex) { errlog.note('orch-improve', 'earlyGate', ex); early = { ok: false, why: `점검 오류 ${String(ex.message).slice(0, 120)}` }; }
    if (!early.ok) { log(cur, 'VMO', `먼저 종료 안 함: ${early.why}. 묶음 게이트를 기다림`); save(cur); }
  }
  if (ctx && early && early.ok) { const oth = ctx.others(id); set.foreign = set.foreign.filter(f => !oth(f)); set.outside = set.outside.filter(f => !oth(f)); ctx.markEarly(id, { rsOpt, files }); ctx.arrive(id, set.ai); } // 기다리지 않음
  else if (ctx) { await ctx.arrive(id, set.ai); const oth = ctx.others(id); set.foreign = set.foreign.filter(f => !oth(f)); set.outside = set.outside.filter(f => !oth(f)); } // 모두 편집을 끝낸 뒤 게이트 1회
  const outside = set.outside;
  if (cur.self || cur.gated) {
    const sc = require('./orch-selfcheck'); agent.say('note', { text: `자가 보완 반영 뒤 게이트 실행. ${cur.title}` });
    const gOpt = { targets: cur.targets, propId: gatePropId(ctx, id), styleBase: selfPre && selfPre.style, feBase: selfPre && selfPre.fe, engBase: selfPre && selfPre.eng }; // engBase: 반영 전 엔진 자기점검을 쟀으면 반영 뒤 측정 못함도 G-ENG(2026-11-28) // 문장 규칙 위반이 반영 전보다 늘면 S11, 화면 게이트 BLOCK 이 늘면 G-FE 로 새로 어긋남(되돌림 · 개선안 20261126180323_VISION)
    if (ctx) gOpt.targets = ctx.targets;
    const v = early && early.ok ? { g: { ok: true, text: early.text, detail: [], early: true }, newBad: [], covered: [], note: '', log: '', bad: false } // 먼저 종료 = 묶음 게이트는 waveFinal
      : await gateVerdict({ sc, selfPre, g: ctx ? await ctx.once('post', () => sc.gate(gOpt)) : await sc.gate(gOpt), gOpt, ctx, id, early: ctx ? ctx.early.keys() : [] });
    const { g, newBad } = v; if (v.log) log(cur, 'VMO', v.log);
    // 2026-11-20 반영 실패 원인 보완 ① 흔들리는 시험(220749_SELF_3 서버 시험 1회 실패): 새로 어긋난 항목이 시험(S2)뿐이면 게이트를 한 번 더 돌려 두 번 다 실패한 것만 센다
    //   개선안 20261201160652_VISION_2: 게이트 전체 대신 실패한 시험 파일만 다시 실행(flakyRecheck). 결과를 못 얻으면 종전처럼 게이트 전체. gateVerdict 안에서 함
    // ② 다른 작업과 겹침(131344_SELF: 반영 중 Claude Code 세션이 workbench.js 표기를 바꿔 시험 실패): AI 가 고치지 않은 VM 파일이 반영 중에 바뀌었으면 판정을 믿을 수 없음 → 되돌리고 10분 뒤 다시(실패로 세지 않음)
    if (ctx && ctx.ids.length > 1 && v.bad) { keepReplay(cur, out, r && r.log, set.aiNew, snap.skipped); const rsW = undoApply(cur, files, { rsOpt, snap, log: r && r.log }); const roW = rsW.ro; if (roW.note) log(cur, 'VMO', roW.note); return waveBack(cur, rsW, `게이트에서 새로 어긋난 항목 ${newBad.length}건(어느 안 때문인지 가리지 않음): ${newBad.slice(0, 2).join(' / ')}`, meta, ctx.n, by); }
    // 2026-12-02 같은 지시: 다른 작업 변경(foreign)을 Claude 끝난 직후(files) 한 번만 보면 게이트가 도는 4분 사이(20:07:16~20:11:37) 바뀐 파일을 놓침. 게이트 뒤 다시 셈
    if (newBad.length) { const late = await changedSince(snap.dir); if (late) { const oth = ctx ? ctx.others(id) : () => false; const lateF = []; for (const f of applySet(snap, late, r && r.log, set.info, { scripted: set.scripted }).foreign) if (!set.foreign.includes(f) && !oth(f)) { set.foreign.push(f); lateF.push(f); } if (lateF.length) log(cur, 'VMO', `게이트 도중 다른 작업이 바꾼 파일 ${lateF.length}개: ${lateF.slice(0, 5).join(', ')}${g.restaled && g.restaled.n ? ` · 게이트 다시 잼 ${g.restaled.n}회(${g.restaled.why.join(' / ').slice(0, 200)})` : ''}`); } } // 개선안 20261202201843_SELF
    if (newBad.length) { const foreign = set.foreign; if (foreign.length) { keepReplay(cur, out, r && r.log, set.aiNew, snap.skipped); const rs0 = undoApply(cur, files, { rsOpt, snap, log: r && r.log }); const ro0 = rs0.ro; if (ro0.note) log(cur, 'VMO', ro0.note); const wn = `다른 작업과 겹쳐 10분 뒤 다시(${foreign.slice(0, 3).join(', ')})`; holdBack(cur, by, { why: wn, waitNote: wn, autoWaitMs: Date.now() + 10 * 60000, extra: { postChecks: undefined }, logWhat: `게이트 판정 보류. 반영 중에 AI 가 고치지 않은 파일이 바뀜(다른 작업): ${foreign.slice(0, 5).join(', ')} · 새로 어긋난 항목 ${newBad.length}건은 개선안 실패로 세지 않음 · 대상 파일 ${rs0.done ? rs0.done.length : 0}개 되돌림${rs0.note ? `(${rs0.note})` : ''} · 10분 뒤 다시 시도` }); agent.say('end', { id, ok: false, text: `자가 보완 보류(다른 작업과 겹침). ${cur.title}` }); return { ok: false, status: cur.status, conflict: foreign }; } }
    if (v.bad) {
      const rs = undoApply(cur, files, { rsOpt, snap, log: r && r.log }); delete cur.postChecks; const ro = rs.ro; cur.status = 'apply-failed'; delete cur.applyBy; cur.result = mergeWrote(cur, out); cur.restored = !!rs.ok; cur.gate = { ok: false, text: g.text, newBad, pre: ((selfPre && selfPre.detail) || []).slice(0, 20) }; // pre = 반영 전 항목 문장(U47 줄 이동 대조, 개선안 20261213161121_SELF)
      log(cur, 'VMO', `반영 실패. 게이트에서 새로 어긋난 항목 ${newBad.length}건: ${newBad.slice(0, 3).join(' / ').slice(0, 400)} · ${g.text} · 대상 파일 ${rs.done ? rs.done.length : 0}개 복원${rs.note ? `(${rs.note})` : ''}${rs.skipped && rs.skipped.length ? ` · 반영 뒤 다른 쪽이 고친 파일 ${rs.skipped.join(', ')} 는 되돌리지 않음(확인 필요)` : ''}${outsideLeft(files, snap, ro).length ? ` · 대상 밖 변경 ${outsideLeft(files, snap, ro).slice(0, 6).join(', ')} 는 AI 가 고치지 않아 그대로 남음` : ''}`, meta);
      if (ro.note) log(cur, 'VMO', ro.note); save(cur); planRelease(); agent.say('end', { id, ok: false, text: `자가 보완 반영 실패(게이트). ${cur.title}` }); if (notifier) notifier(`자가 보완 반영 실패(게이트). ${cur.title}`, 'apply-failed', id);
      return { ok: false, status: cur.status };
    }
    const vmRel = set.vmCopy; // 대상 + AI 편집 중 tools/VibeManager. 반영 중 다른 작업이 바꾼 파일(foreign)은 복사 안 함
    const sy = vmRel.length ? sc.syncInstalled('VMO 자가 보완', selfTag.slice(9), vmRel) : { copied: [], fail: [] };
    // 개선안 20261122130655_REVIEW_2: 복사한 파일 중 분석 모듈(orch-selfcheck HOT_MODULES)은 바로 다시 읽고, 실행을 쥔 파일만 창 로드 대상(실행 중 체인 0개일 때 알림 1회). orch.hotReload false = 종전(.js 전부 창 로드 대상)
    let hr = null; if (sy.copied && sy.copied.length) { try { hr = sc.applySynced(sy.copied); } catch (ex) { errlog.note('orch-improve', 'applySynced', ex); } }
    const reloadFiles = hr ? hr.reload : (sy.copied || []).filter(f => /\.js$/i.test(f));
    cur.gate = { ok: true, text: g.text }; if (preFail.length) cur.gate.preFail = preFail; cur.selfTag = selfTag; cur.needsReload = reloadFiles.length > 0; cur.hotLoaded = hr ? hr.hot : []; cur.reloadFiles = reloadFiles; cur.appliedMs = Date.now(); cur.synced = sy.copied || [];
    // 2026-11-20 개선안 20261120181921_SELF_2: 반영 중 다른 작업이 바꾼 파일(CheckList 결과 등)은 CHANGELOG 파일 목록·되돌리기 줄에 넣지 않는다(대상 + AI 편집 파일만)
    const cl = changelogSelf(cur, out, files || set.target, g, sy, selfTag, false, { kept: set.target, ai: set.ai }); // 폴더 대상은 바뀐 파일만 적음
    log(cur, 'VMO', `게이트 통과: ${g.text}${v.note ? ` · ${v.note}` : ''} · 설치 폴더 복사 ${sy.copied ? sy.copied.length : 0}개${sy.fail && sy.fail.length ? ` · 복사 실패 ${sy.fail.length}개` : sy.why ? ` (${sy.why})` : ''} · CHANGELOG ${cl ? '절 추가' : '기록 대기(다음 기록 때 씀)'}${cur.hotLoaded.length ? ` · 바로 다시 읽음 ${cur.hotLoaded.join(', ')}` : ''}${reloadFiles.length ? ` · 창 다시 로드 뒤 적용 ${reloadFiles.slice(0, 6).join(', ')}(실행 중 체인 0개일 때 알림)` : ''}`);
  }
  cur.status = 'applied'; cur.result = out; delete cur.partialN; if (!(early && early.ok)) delete cur.applyBy; { const m = mergeWrote(cur, out, wrote); if (m !== out) { const said = new Set(out.changed_files || []); const more = m.changed_files.filter(x => !said.has(x)); cur.result = m; log(cur, 'VMO', `changed_files 에 결과 JSON 에 없던 대상 파일 ${more.length}개 더함: ${more.slice(0, 6).join(', ')}`); } }
  if (dupEnd) { cur.status = 'superseded'; cur.supersededBy = dupEnd; cur.dupMinor = true; log(cur, 'VMO', `먼저 반영된 같은 파일 안 ${dupEnd} 으로 이미 해결됨. 시험, 주석 변경 ${(cur.result.changed_files || []).length}개 파일만 남기고 대체 처리: ${(cur.result.changed_files || []).slice(0, 6).join(', ')}`); }
  // 개선안 20261217012016_INC: 이 안으로 해결된 대기 안 = 반영 완료 확정 때 대체. 먼저 종료 안은 묶음 끝 게이트(waveFinal) 판정 때 정리
  if (pr.coResolveWait && pr.coResolveWait.length) { cur.coResolveWait = pr.coResolveWait; delete pr.coResolveWait; } if (dupEnd) coSettle(cur, false); else if (!(early && early.ok)) coSettle(cur, true);
  cur.snap = `prop_${id}`; if (early && early.ok) { cur.earlyClosed = nowLocal(); if (!cur.appliedMs) cur.appliedMs = Date.now(); }
  try { require('./orch-batch').releaseHeld(cur, { add, get, save }); } catch (ex) { errlog.note('orch-improve', 'followups', ex); } // 개선안 20261201160653_VISION: 성공 판정과 게이트 통과 뒤 보관분 등록. get, save = dupOf 의 기존 안에 근거를 더할 때(20261202051535_SELF)
  if (cur.auto || cur.gated) { try { const lg = require('./orch-ledger'); if (!lg.ready()) lg.init({ paths: () => P() }); lg.note({ kind: 'apply', rule: cur.check || cur.source || 'self', target: (cur.targets || []).slice(0, 3).join(', '), by: by || 'VMO 자동', premise: { key: 'proposalHolds', proposal: cur.id } }); } catch (ex) { errlog.note('orch-improve', 'ledger', ex); } } // 2026-11-20 개입 장부
  if (cur.postChecks && cur.postChecks.length) log(cur, 'VMO', `반영 뒤 확인 ${cur.postChecks.length}건(합격 판정에서 뺌): ${cur.postChecks.map(x => `v${x.n} ${x.text.slice(0, 120)}${x.why ? ` (${x.why.slice(0, 60)})` : ''}`).join(' / ').slice(0, 900)}`);
  log(cur, 'VMO', `반영 완료 · 검증 통과. ${cur.verifyJudge && cur.verifyJudge.text ? `검증 항목 ${cur.verifyJudge.text}. ` : ''}${String(out.verify_result || '').slice(0, 300)}${files ? ` · 변경 ${files.length}개 파일` : ' · 변경 파일 감지 미실행'}${outside.length ? ` · 대상 목록 밖 변경 ${outside.length}개: ${outside.slice(0, 6).join(', ')}` : ''}`, meta);
  longrunRequest(cur, out);
  if (dupEnd) { save(cur); planRelease(); }
  save(cur); { const pl = planLeft(); if (pl && pl.id === id) { log(cur, 'VMO', `경고: 계획 남은 항목 ${pl.items.length}개(비우지 않음): ${pl.items.join(', ')}`); save(cur); agent.say('note', { text: `경고: 반영한 안의 계획 항목 ${pl.items.length}개 남음. ${cur.title}` }); } }
  // 2026-12-05 사용자 지시 '먼저 종료 알림 문구를 먼저 종료, 묶음 끝 판정 전으로': 묶음 끝 판정에서 되돌릴 수 있음을 알림에도 적음
  const earlyNote = early && early.ok ? '(먼저 종료, 묶음 끝 판정 전)' : '';
  agent.say('end', { id, ok: true, text: `개선안 반영 완료${earlyNote}. ${cur.title}` }); if (notifier) notifier(`개선안 반영 완료${earlyNote}. ${cur.title}`, 'applied', id);
  if (early && early.ok && ctx && ctx.open) { try { const sc = require('./orch-selfcheck'); if (sc.autoApplyNext) sc.autoApplyNext(false, { join: true }).then(j => { if (j && j.joined) agent.say('note', { text: `먼저 종료한 자리에 다음 차례 ${j.joined}건 더함(지금 ${j.running}건 진행)` }); }).catch(ex => errlog.note('orch-improve', 'earlyJoin', ex)); } catch (ex) { errlog.note('orch-improve', 'earlyJoin', ex); } } // 빈 자리에 다음 차례
  return { ok: true, status: cur.status };
}
/** VM 자가 보완 기록: CHANGELOG.md 맨 위에 절 1개를 넣는다(기존 절 형식). 반환 = 성공 여부 */
// 2026-11-27 개선안 20261127005352_SELF: CHANGELOG.md 쓰기 실패 절 = 대기 파일 한 줄 → 다음 기록 때 새 절과 함께 맨 위에 씀
const clPendingFile = () => path.join(orchDir(), 'changelog_pending.jsonl');
function clPendingRead() {
  try { const pf = clPendingFile(); if (!fs.existsSync(pf)) return []; return fs.readFileSync(pf, 'utf8').split(/\r?\n/).filter(Boolean).map(s => { try { return JSON.parse(s); } catch { return null; } }).filter(x => x && x.text); } catch (ex) { errlog.note('orch-improve', 'changelogPendingRead', ex); return []; }
}
/** 개선안 20261130115502_SELF: 절 종류, 고친 파일, 남은 일을 cl_records.jsonl 에 1줄. orch-history.js applyRecords 가 글 해석보다 먼저 봄. 쓰기 실패 = 오류 기록만 */
function clRecord(o, pr) {
  try {
    const d = path.join(orchDir(), 'history'); fs.mkdirSync(d, { recursive: true });
    const r = { head: o.head, id: pr.id, kind: require('./orch-history').fixKindOfProposal(pr), files: o.files, open: o.open, reverted: o.reverted };
    fs.appendFileSync(path.join(d, 'cl_records.jsonl'), JSON.stringify(r) + '\n', 'utf8');
  } catch (ex) { errlog.note('orch-improve', 'clRecord', ex); }
}
function changelogSelf(pr, out, files, g, sy, tag, reverted, scope) {
  let text = '', at = '';
  try {
    const f = path.join(P().root, 'tools', 'VibeManager', 'CHANGELOG.md');
    const now = nowLocal(); at = now; const one = x => String(x || '').replace(/\s+/g, ' ').trim();
    const dDT = `${now.slice(0, 10)} ${now.slice(11, 16)}`; // 2026-11-30 개선안 20261130112708_SELF_2: 파일에 저장하는 일자 = yyyy-MM-dd HH:mm 고정(orch-history.js 가 이 형식만 읽음). Windows 형식은 화면 표시에만 씀
    // scope = { kept: 대상 파일(사본 있음), ai: AI 실행 기록의 편집 파일 } → 파일 목록 = 대상 ∪ (변경 ∩ AI 편집) · 나머지는 개수만 · 되돌리기 줄 = .bak_<tag> 사본이 있는 대상만
    let outsideN = 0, sameN = 0, backs = (files || []).filter(x => !/\.bak_/.test(x));
    if (scope && !reverted) {
      const lc = s => { const t = String(s || '').replace(/\\/g, '/').replace(/^\.\//, ''); return process.platform === 'win32' ? t.toLowerCase() : t; };
      let kept = (scope.kept || []).map(x => String(x).replace(/\\/g, '/')); const keptL = new Set(kept.map(lc)); const aiL = new Set((scope.ai || []).map(lc));
      const extra = (files || []).filter(x => !keptL.has(lc(x)) && aiL.has(lc(x)) && !/\.bak_/.test(x));
      outsideN = (files || []).filter(x => !keptL.has(lc(x)) && !aiL.has(lc(x))).length;
      // 2026-11-29 개선안 20261129062847_SELF: .bak_<tag> 사본과 바이트가 같은 대상(testTargetsFor 가 더한 시험 파일 등)은 고친 파일이 아님 → 목록·되돌리기 줄에서 빼고 개수만. 사본 없음(새 파일)·비교 실패 = 남김
      const same = kept.filter(x => { try { const bk = path.join(P().root, `${x}.bak_${tag}`); return fs.existsSync(bk) && fs.readFileSync(path.join(P().root, x)).equals(fs.readFileSync(bk)); } catch { return false; } });
      if (same.length) { const sameL = new Set(same.map(lc)); kept = kept.filter(x => !sameL.has(lc(x))); sameN = same.length; }
      files = [...kept, ...extra];
      backs = kept.filter(x => { try { return fs.existsSync(path.join(P().root, `${x}.bak_${tag}`)); } catch { return false; } });
    }
    // 2026-11-29 개선안 20261129062846_SELF: '창 다시 로드 필요'는 설치 폴더에 test/ 밖 파일을 복사했거나 복사 실패가 있을 때만. 적을 것이 없으면 '- 미확인:' 줄을 뺌(orch-history 가 미확인으로 세지 않게)
    const reloadNeed = !!(sy && ((sy.copied || []).some(x => !/^test[\\/]/i.test(String(x))) || (sy.fail && sy.fail.length)));
    const open = [reloadNeed ? 'VS Code 실화면(창 다시 로드 필요).' : '', sy && sy.fail && sy.fail.length ? `설치 폴더 복사 실패 ${sy.fail.length}개.` : '', !reverted && pr.postChecks && pr.postChecks.length ? `반영 뒤 확인 ${pr.postChecks.length}건: ${pr.postChecks.map(x => one(x.text).slice(0, 160)).join(' / ')}.` : ''].filter(Boolean); const unv = open.join(' ');
    const L = reverted
      ? [`## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완 되돌림: ${one(pr.title).slice(0, 120)} (${dDT})`,
        `- 사용자(${dDT}): 개선안 ${pr.id} 되돌리기 실행.`,
        `- 복원: ${files.join(', ') || '없음'}. 설치 폴더 복사 ${sy && sy.copied ? sy.copied.length : 0}개.`,
        ...(unv ? [`- 미확인: ${unv}`] : [])]
      : [`## (판 번호 없음, VM 저장소 + 설치 폴더) VMO 자가 보완: ${one(pr.title).slice(0, 120)} (${dDT})`,
        `- 사용자(${dDT}): 개선안 ${pr.id} 승인(VM 자가진단 ${pr.check || ''} ${pr.selfKey || ''}). 근거 = ${one(pr.evidence).slice(0, 400)}`,
        `- 변경: ${one(pr.before_after).slice(0, 500)}. 파일 ${files.join(', ') || '없음'}.${outsideN ? ` 대상 밖 변경 ${outsideN}개(다른 작업).` : ''}`,
        // 바꾸지 않은 대상 개수는 따로 한 줄(변경 줄 끝에 붙이면 orch-history '. 파일 <목록>.' 해석이 대상 밖 변경 문구 없을 때 깨짐)
        ...(sameN ? [`- 바꾸지 않은 대상 ${sameN}개(반영 전 사본과 같음, 파일 목록에서 뺌).`] : []),
        `- 확인(${now.slice(11, 16)} 실행): ${g.text}.${out && out.verify_result ? ` 개선안 확인: ${one(out.verify_result).slice(0, 300)}` : ''}`,
        ...(unv ? [`- 미확인: ${unv}`] : []),
        `- 되돌리기: VMO 창 개선안 탭의 되돌리기 버튼, 또는 ${backs.map(x => `${x}.bak_${tag}`).join(', ')}(설치 폴더는 같은 태그).`];
    text = L.join('\n');
    clRecord({ head: L[0].slice(3).trim(), files: files || [], open, reverted: !!reverted }, Object.assign({}, pr, { result: out })); // result = 이번 결과 JSON(resolved_by 가 있으면 절 종류 dup)
    const pend = clPendingRead().sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))); // 맨 위 = 최근 절
    const old = fs.readFileSync(f, 'utf8'); const eol = old.includes('\r\n') ? '\r\n' : '\n';
    const top = [text, ...pend.map(x => x.text)].map(s => String(s).replace(/\r?\n/g, eol)).join(eol + eol);
    { const fr = require('./fs-retry'); (fr.writeFileAtomic || fr.writeFileSyncRetry)(f, top + eol + eol + old, 'utf8'); } // 2026-11-26: CHANGELOG.md 쓰기 UNKNOWN 8건/24시간 → 재시도 · 2026-12-04 개선안 20261204012035_SELF: 임시 파일 쓰고 바꾸기
    if (pend.length) { try { fs.writeFileSync(clPendingFile(), '', 'utf8'); } catch (ex) { errlog.note('orch-improve', 'changelogPendingClear', ex); } }
    return true;
  } catch (ex) {
    errlog.note('orch-improve', 'changelogSelf', ex);
    if (text) { try { fs.mkdirSync(orchDir(), { recursive: true }); fs.appendFileSync(clPendingFile(), JSON.stringify({ at, id: pr && pr.id, reverted: !!reverted, text }) + '\n', 'utf8'); } catch (ex2) { errlog.note('orch-improve', 'changelogPendingWrite', ex2); } }
    return false;
  }
}
function reject(id, reason, by) {
  const pr = get(id); if (!pr) return { ok: false };
  pr.status = 'rejected'; delete pr.approvedWait; pr.reason = String(reason || '').slice(0, 500); log(pr, by || '사용자', `반려${pr.reason ? ` — ${pr.reason}` : ''}`);
  try { require('./orch-batch').releaseHeld(pr, { add, get, save }); } catch (ex) { errlog.note('orch-improve', 'followups', ex); } // 개선안 20261201160653_VISION: 반려로 끝나면 보관한 추가 항목 전부 등록
  save(pr); planRelease();
  return { ok: true };
}
/** 반영한 개선안의 대상 파일을 반영 전 사본으로 되돌린다(DB 객체는 개선안의 rollback 절차로 사용자가 되돌린다) */
function revert(id, by) {
  const pr = get(id); if (!pr || pr.status !== 'applied') return { ok: false, why: '반영 완료 상태가 아님' };
  if (pr.closedBy === 'longrun') return { ok: false, why: '재추출 확인으로 종결한 안(되돌릴 코드 변경 없음)' }; // 개선안 20261129140131_VISION: 옛 반영 전 사본으로 덮지 않음
  const rs = restoreTargets(pr); delete pr.applyBy; // 되돌린 안은 승인을 되살리지 않음. 시도 표시는 그대로 둬 자동으로 다시 반영하지 않음(keepTried)
  holdBack(pr, '', { keepTried: true, extra: { reverted: true } });
  if (pr.self || pr.gated) { // 자가 보완 = 설치 폴더도 되돌린 내용으로 다시 맞추고 CHANGELOG 에 되돌림 절을 남긴다
    try { const sc = require('./orch-selfcheck'); const d = new Date(); const vmRel = (pr.synced || []); const sy = vmRel.length ? sc.syncInstalled('VMO 자가 보완 되돌림', `selfrev${two(d.getHours())}${two(d.getMinutes())}`, vmRel) : { copied: [] };
      let hr = null; if (sy.copied && sy.copied.length) { try { hr = sc.applySynced(sy.copied); } catch (ex) { errlog.note('orch-improve', 'applySynced', ex); } } // 개선안 20261122130655_REVIEW_2
      changelogSelf(pr, null, rs.done || [], null, sy, '', true); pr.needsReload = (hr ? hr.reload : (sy.copied || []).filter(f => /\.js$/i.test(f))).length > 0; rs.synced = sy.copied || []; } catch (ex) { errlog.note('orch-improve', 'revertSelf', ex); }
  }
  log(pr, by || '사용자', `되돌리기. ${rs.done ? rs.done.length : 0}개 파일 복원${rs.note ? `(${rs.note})` : ''}${rs.fail && rs.fail.length ? ` · 실패 ${rs.fail.length}개` : ''}${rs.skipped && rs.skipped.length ? ` · 반영 뒤 다른 쪽이 고친 파일 ${rs.skipped.join(', ')} 는 되돌리지 않음` : ''}`, { files: rs.done, fail: rs.fail, skipped: rs.skipped }); save(pr);
  return rs;
}

function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function meta() { const c = cfg(); const m = readJson(metaFile(), {}); return { enabled: !!c.reviewEnabled, everyHours: c.reviewEveryHours, days: c.reviewDays, lastAt: m.lastAt || '', lastResult: m.lastResult || '', summary: m.summary || '', pending: list().filter(x => x.status === 'pending').length }; }

/** 대기 중인 사람 승인(approvedWait)을 에이전트가 비었을 때 오래된 것부터 1건 반영한다. 반환 = 시작한 개선안 id 또는 '' */
let pumping = false, pumpTimer = null;
/** 승인 대기 안을 이번 차례에 고르지 않는 사유(시간 초과 보류, 준비 확인, 창 다시 로드 대기). 없으면 '' */
function waitBlock(p) { if (p.park && /^slow/.test(String(p.park.group || ''))) return p.waitNote || '시간 초과 보류'; const w = p.approvedWait; if (w && Number(w.holdMs) > Date.now()) return w.why || '다시 시도 시각 전'; const pf = preflightOf(p); if (pf && !pf.ok) return pf.why || `준비 확인 ${pf.kind}`; const st = staleApplyCode(p); return st.length ? staleWhy(st) : ''; }
/** 고르지 않은 사유와 다음 시도 시각을 적음. 사유가 바뀔 때만 저장 */
// 개선안 20261201193936_SELF: 사유가 같아도 nextMs 가 지났으면 nextMs 만 다시 적음(기록 횟수, 이력은 그대로). 저장 간격과 nextMs 간격 = 60초(pumpMs 가 더 길면 pumpMs)
// 개선안 20261201095103_SELF: 간격 60초 → 10분. 같은 사유로 막힌 안(세션 전용, DB MODE)과 에이전트 바쁨 때도 nextMs 만 다시 적어 U3 approvedWait 가 지남으로 올리지 않음. 저장은 안마다 10분에 1회 이하
const SKIP_REFRESH_MS = 600000;
// 개선안 20261210174431_INC: 남은 시간이 주기 2번(기본 30초) 이하이면 지나기 전에 미리 다시 적음. 주기를 길게 잡으면 다시 적는 간격의 절반까지
const nextSoon = (w, now) => !(Number(w.nextMs) - now > Math.min(pumpMs * 2, SKIP_REFRESH_MS / 2));
/** nextMs 가 지났거나 곧 지나면 nextMs 만 다시 적고 저장(why, tries, 이력 그대로). 다시 적었으면 true */
function refreshNext(cur, now) { const w = cur && cur.approvedWait; if (!w || !nextSoon(w, now)) return false; w.nextMs = now + Math.max(pumpMs, SKIP_REFRESH_MS); save(cur); return true; }
function noteSkipped(p, why) {
  try {
    const cur = get(p.id); if (!cur || !cur.approvedWait || !/^(pending|apply-failed)$/.test(cur.status)) return;
    const w = cur.approvedWait; const now = Date.now();
    if (w.why === String(why).slice(0, 500)) { refreshNext(cur, now); return; }
    noteWait(cur, w.by, why); save(cur);
  } catch (ex) { errlog.note('orch-improve', 'noteSkipped', ex); }
}
/** 에이전트가 바빠 고르지 않을 때 승인 대기 안의 지났거나 곧 지날 nextMs 만 다시 적음 */
function refreshWaitingNext() {
  try { const now = Date.now(); for (const p of list()) if (p.approvedWait && /^(pending|apply-failed)$/.test(p.status) && nextSoon(p.approvedWait, now)) { const cur = get(p.id); if (cur && cur.approvedWait && /^(pending|apply-failed)$/.test(cur.status)) refreshNext(cur, now); } }
  catch (ex) { errlog.note('orch-improve', 'refreshWaitingNext', ex); }
}
async function pumpApprovals() {
  if (pumping) { refreshWaitingNext(); return ''; } // 개선안 20261204071809_SELF: 다른 승인 안을 반영하는 중에도 대기 안의 지난 nextMs 를 다시 적음
  let busyNow = true; try { busyNow = !!agent.status().busy; } catch (ex) { errlog.note('orch-improve', 'pumpStatus', ex); }
  if (busyNow) { refreshWaitingNext(); return ''; }
  // 2026-11-23 개선안 20261123145412_VISION: 사람 승인 대기도 자동 반영과 같은 반영 차례 장부 순서(orch-selfcheck applyOrder)로 고른다
  // 개선안 20261127190517_VISION: 준비 확인에서 막히는 승인(DB MODE 의 FE·BE 대상 등)은 고르지 않음. 맨 앞에 남아 다른 승인을 막지 않게 하고, 작업 모드가 바뀌면 다시 고름
  const waitL = list().filter(p => p.approvedWait && /^(pending|apply-failed)$/.test(p.status)).filter(p => { const why = waitBlock(p); if (why) noteSkipped(p, why); return !why; }); let ordered = null; // 개선안 20261127190518_VISION: 창 다시 로드 대기 삭제 안도 고르지 않음
  try { const sc = require('./orch-selfcheck'); if (sc.applyOrder) ordered = sc.applyOrder(waitL); } catch (ex) { errlog.note('orch-improve', 'pumpOrder', ex); }
  const pick = (ordered || waitL.sort((a, b) => (a.approvedWait.ms || 0) - (b.approvedWait.ms || 0)))[0];
  if (!pick) return '';
  for (const p of waitL) if (p.id !== pick.id) noteSkipped(p, '반영 차례 대기'); // 개선안 20261201051945_SELF_2: 사유가 풀린 안의 옛 why 를 바꿈. 바뀔 때만 저장
  pumping = true;
  try { await approve(pick.id, pick.approvedWait.by || '사용자'); return pick.id; } catch (ex) { errlog.note('orch-improve', 'pumpApprovals', ex); return ''; } finally { pumping = false; }
}
function init(opts) {
  if (started) return; started = true; notifier = (opts && opts.notify) || null;
  pumpMs = (opts && opts.pumpMs) || 15000; pumpTimer = setInterval(() => { pumpApprovals(); }, pumpMs); if (pumpTimer.unref) pumpTimer.unref();
  let chainEndTimer = null;
  state.on(ev => { if (ev.type !== 'chain.end' && ev.type !== 'job.end') return; if (chainEndTimer) clearTimeout(chainEndTimer); chainEndTimer = setTimeout(() => { try { digest(); if (reviewDue()) review(false); } catch (ex) { errlog.note('orch-improve', 'chainEnd', ex); } }, 20000); });
  timer = setInterval(() => { try { if (reviewDue() && !state.snapshot().chains.length) review(false); } catch (ex) { errlog.note('orch-improve', 'reviewTimer', ex); } }, 3600000);
  // 2026-11-26 개선안 20261126182423_SELF(R254): 창을 연 뒤(다시 로드 포함) 짧은 지연으로 상시 분석 1회 확인. 실행 기록이 없거나 주기가 지났고 체인이 없을 때만 돎(reviewDue). 1시간 주기는 그대로
  firstTimer = setTimeout(firstReview, (opts && opts.firstReviewMs) || 120000); if (firstTimer.unref) firstTimer.unref();
  postTimer = setInterval(() => { closePostChecks(); trimDoneFix(); }, (opts && opts.postCheckMs) || 600000); if (postTimer.unref) postTimer.unref();
  trimDoneFix(); // 개선안 20261215023415_SELF: init 뒤 1회
}
// 개선안 20261215023415_SELF: 이미 반영된 공통 고침을 들고 있는 대기 안에서 그 고침 항목과 대상을 뺌. 대상이 겹쳐 병렬 묶음에 못 들어가던 안을 풀어 줌
//   조건 = 고친 안 applied + 소스에 그 줄이 있음 + 안이 pending, claimedBy 없음, before_after 가 '(n) ' 번호로 나뉨. 남는 직접 대상이 0개면 그대로 둠
//   끄기 = harness.json orch.trimDoneFix false(키가 없으면 켬)
// 개선안 20261217111246_SELF: 손 표 대신 doneProbe 를 가진 applied 안 목록(doneFixes). FIX_SEED = doneProbe 칸이 생기기 전에 반영된 안 1건(종전 표 그대로)
const FIX_SEED = [{
  id: '20261212192641_INC', src: 'tools/VibeManager/orch-improve.js', line: "if (i.status === 'acting' && !same) continue;", test: 'tools/VibeManager/test/t_orch_improve.js',
  srcPart: s => /linkIncidents/.test(s) && s.includes("if (i.status === 'acting' && !same) continue;"),
  testPart: s => /t_orch_improve\.js/.test(s) && /acting/.test(s) && /담당/.test(s),
}];
/** before_after 를 '(n) ' 번호로 나눔. 나눌 수 없으면 null. 반환 = { pre, parts: [{ n, text }] } */
function numberedParts(t) {
  const s = String(t || ''); const ms = [...s.matchAll(/(^|\s)\((\d+)\) /g)]; if (!ms.length) return null;
  const at = ms.map(m => m.index + m[1].length);
  return { pre: s.slice(0, at[0]), parts: at.map((a, k) => ({ n: ms[k][2], text: s.slice(a, k + 1 < at.length ? at[k + 1] : s.length) })) };
}
/** doneProbe 를 가진 applied 안을 고침 목록 형식으로. 항목 글에 has 줄 글이 있으면 그 항목을 이미 반영됨으로 봄. L = 안 목록 함수 */
function doneFixes(L) {
  let a = []; try { a = (L || list)(); } catch { a = []; }
  const out = [...FIX_SEED];
  for (const x of a) { if (!x || x.status !== 'applied' || out.some(f => f.id === x.id)) continue; const ps = probesOf(x); if (!ps.length) continue;
    const q = ps[0]; const hs = ps.map(p => String(p.has)); out.push({ id: x.id, src: pt.norm(String(q.file)), line: String(q.has), test: '', probes: ps, srcPart: s => hs.some(h => s.includes(h)), testPart: () => false }); }
  return out;
}
/** 반환 = 바꾼 안 id 목록. o = { list, get, save, root, fixes, addTests }(시험용) */
function trimDoneFix(o) {
  o = o || {}; const out = [];
  try {
    if (cfg().trimDoneFix === false) return out;
    const L = o.list || list, G = o.get || get, S = o.save || save, root = o.root || P().root, addT = o.addTests || addTestTargets;
    // 개선안 20261217111246_SELF: 대기 안 자체의 doneProbe 가 전부 소스에 있으면 대체로 닫음(타이머 판정)
    for (const pr of L()) {
      if (!pr || pr.status !== 'pending' || pr.claimedBy) continue; let d = null; try { d = doneOf(pr, { root, list: L }); } catch (ex) { errlog.note('orch-improve', 'trimDone', ex); } if (!d || !d.done) continue;
      pr.status = 'superseded'; if (d.by !== '소스') pr.supersededBy = d.by; delete pr.applyBy; delete pr.approvedWait;
      log(pr, 'VMO', `타이머 확인: 반영 뒤 있어야 할 줄이 소스에 이미 있음(${probeAt(d)}). ${d.by === '소스' ? '넣은 안 미확인' : `넣은 안 ${d.by}`}. 반영 전 대체`, { doneProbe: { by: d.by, at: probeAt(d) } }); S(pr); out.push(pr.id);
    }
    const fixes = (o.fixes || doneFixes(L)).filter(f => { const q = G(f.id); if (!q || q.status !== 'applied') return false; const ps = f.probes || [{ file: f.src, has: f.line }]; return ps.every(p => { let src = ''; try { src = fs.readFileSync(path.join(root, String(p.file)), 'utf8'); } catch { return false; } return src.includes(String(p.has)); }); });
    if (!fixes.length) return out;
    for (const pr of L()) {
      if (!pr || pr.status !== 'pending' || pr.claimedBy) continue;
      for (const f of fixes) {
        if ((pr.trimmed || []).includes(f.id)) continue;
        const sp = numberedParts(pr.before_after); if (!sp) continue;
        let hit = 0; const parts = sp.parts.map(p => { if (f.srcPart(p.text) || f.testPart(p.text)) { hit++; return { n: p.n, text: `(${p.n}) 이미 반영됨(${f.id}). 고치지 않음`, done: true }; } return p; });
        if (!hit) continue;
        const rest = [sp.pre, ...parts.filter(p => !p.done).map(p => p.text)].join(' ');
        const drop = [f.src, f.test].filter(t => t && !rest.includes(t.split('/').pop())).map(t => pt.norm(t).toLowerCase());
        const added = new Set((pr.testsAdded || []).map(t => pt.norm(t).toLowerCase()));
        const has = t => (pr.targets || []).some(x => pt.norm(x).toLowerCase() === t);
        const removed = drop.filter(has);
        let targets = pr.targets || [];
        if (removed.length) {
          targets = targets.filter(x => { const k = pt.norm(x).toLowerCase(); return !removed.includes(k) && !added.has(k); });
          if (!targets.length) continue; // 남는 직접 대상 0개 = 그대로 둠
        }
        const sep = /\s$/.test(sp.pre) || !sp.pre ? '' : ' ';
        pr.before_after = sp.pre + sep + parts.map(p => p.done ? p.text : p.text.replace(/\s+$/, '')).join(' ');
        let more = [];
        if (removed.length) { pr.targets = targets; pr.testsAdded = []; more = addT(pr) || []; }
        pr.trimmed = [...(pr.trimmed || []), f.id];
        log(pr, 'VMO', `이미 반영된 공통 고침(${f.id}) 항목 ${hit}개를 바꿈. 대상에서 뺀 파일: ${removed.length ? removed.join(', ') : '없음'}${removed.length ? `. 다시 더한 시험 ${more.length}개` : ''}`, { trimDone: { ref: f.id, removed } });
        S(pr); out.push(pr.id);
      }
    }
  } catch (ex) { errlog.note('orch-improve', 'trimDoneFix', ex); }
  return out;
}
// 개선안 20261130112708_SELF_3: 반영 뒤 확인 목록 중 파일로 잴 수 있는 항목을 닫음(orch-postcheck.js). 끄기 = orch.postCheckClose false
let postTimer = null;
function closePostChecks(o) { try { if (cfg().postCheckClose === false) return []; return require('./orch-postcheck').sweep(Object.assign({ list, get, save, log, orchDir: orchDir(), root: P().root, now: () => nowLocal(), fmt: nowLocal }, o || {})); } catch (ex) { errlog.note('orch-improve', 'closePostChecks', ex); return []; } }
let firstTimer = null;
function firstReview() { firstTimer = null; try { if (reviewDue() && !state.snapshot().chains.length) { review(false); return true; } } catch (ex) { errlog.note('orch-improve', 'firstReview', ex); } return false; }
function dispose() { if (timer) { clearInterval(timer); timer = null; } if (pumpTimer) { clearInterval(pumpTimer); pumpTimer = null; } if (firstTimer) { clearTimeout(firstTimer); firstTimer = null; } if (postTimer) { clearInterval(postTimer); postTimer = null; } started = false; }

module.exports = { trimDoneFix, get DONE_FIX() { return doneFixes(); }, doneOf, _endDone: endDone, _doneLines: doneLines, _doneFixes: doneFixes, _numberedParts: numberedParts, _dupEndOf: dupEndOf, _testOrCommentOnly: testOrCommentOnly, _noChangeMark: noChangeMark, _applyPerm: applyPerm, holdBack, similarOpen, laterOnSame, _priorLines: priorLines, _coPending: coPending, _alsoResolve: alsoResolve, _coSettle: coSettle, _laterRules: laterRules, _ruleLines: ruleLines, titleSim, realTargets, _laterFix: laterFix, _gateVerdict: gateVerdict, _settleCovered: settleCovered,_relatedEarly: relatedEarly, _earlyGate: earlyGate, EARLY_REVERT_MAX, closePostChecks, approveWave, waveLive, joinWave, shrinkWave, _waveCtx: waveCtx, _longrunLines: longrunLines, _longrunRequest: longrunRequest, planRelease, planLeft, isDeleteProposal, staleApplyCode, APPLY_CODE, _noteSkipped: noteSkipped, _applySet: applySet, _restoreTargets: restoreTargets, _aiWrote: aiWrote, _undoApply: undoApply, _backupTargets: backupTargets, _firstReview: firstReview, gatePromptLines, testTargetsFor, verifyItems, OBSERVE, codeInfo, loadTimes, appliedMsOf, effectiveMsOf, markEffective, reloadWait, _revertOutside: revertOutside, _gateKey: gateKey, gateNewBad, _gateNewBad: gateNewBad, _sameByRerun: sameByRerun, _preFailCause: preFailCause, _preFailText: preFailText, _flakyRecheck: flakyRecheck, CLAUDE_PROTECTED, pumpApprovals, recoverInterrupted, linkIncidents, IMPACT_RULE_BASE: IMPACT_RULE, impactRule, VERIFY_RULE, VERIFY_PRE, init, dispose, on, list, listAll, get, save, add, approve, reject, revert, review, reviewDue, digest, claudePurpose, claudeByPurpose, meta, changelogSelf, STATUS_KO, DEF };
// IMPACT_RULE 을 읽는 곳(orch-consult, orch-ladder, orch-vision, orch-selfcheck diagPrompt)이 같은 승인 문장을 받게 읽을 때마다 만든다(개선안 20261126180321_VISION_2)
Object.defineProperty(module.exports, 'IMPACT_RULE', { enumerable: true, get: impactRule });
