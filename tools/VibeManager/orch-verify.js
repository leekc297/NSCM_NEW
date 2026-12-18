// vm-hot: plain
// 2026-11-23 개념 재정립(사용자 지적 '반영실패가 계속 나오면 검사기 도출부터 승인까지 불필요한 토큰만 소모'): 개선안 검증을 항목 단위로 나누고 판정을 코드가 한다.
//   종전: verify 는 글 한 덩어리이고 반영한 AI 가 verified true/false 하나를 냈다. 항목 4개 중 2개가 반영 시점에 잴 수 없는 것이어도 false 가 되어 대상 파일을 전부 되돌렸다
//         (실측 11-19~11-23 반영 실패 35건 중 18건. 20261123000419_VISION 5회, 20261120183740_VISION, 20261121000456_SELF, 20261120005819_INC, 20261120115806_VISION_2)
//   지금: 항목마다 시점을 나눈다. apply = 반영할 때 실행, later = 반영 뒤 확인(다음 CheckList 실행, 창 다시 로드, 시간 경과, 사용자 실행), gate = VMO 게이트가 판정(run_all, 구문 검사, 정의 정합).
//         합격 판정은 apply 항목 결과만 쓴다. later 와 실행하지 못한 항목(blocked)은 반영 뒤 확인 목록으로 넘긴다. 실패(fail)가 1건이라도 있으면 종전처럼 되돌린다.
//   이 모듈은 파일을 읽거나 쓰지 않는다(글 분류와 판정만).
'use strict';

const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
// 반영 시점에 잴 수 없는 항목. 근거 사례는 test/t_orch_verify.js 에 원문으로 있다
const LATER = [
  // 'date 실행값'(시각 기록 규칙 문구)의 실행은 다음 실행이 아니다. '다음 실행값' 은 종전대로 반영 뒤 확인(개선안 20261130063644_SELF, 사례 20261129183457_SELF)
  [/다음(?:\s+\S+){0,3}?\s+(?:CheckList|체인|(?!(?<=\bdate\s+)실행값)실행|점검|진단|Overall Review)/, '다음 실행이 있어야 확인'],
  [/CheckList(?:\s*전체)?\s*(?:동시\s*)?(?:실행|시작|재수행|수행)\s*(?:뒤|후|에서)/, 'CheckList 실행이 있어야 확인'],
  // 'VM 다시 로드 뒤' 도 창 다시 로드(개선안 20261217231132_INC, 사례 20261217224657_SELF v1 expect)
  [/(?:창|VS ?Code|VM)\s*(?:창\s*)?다시\s*로드\s*(?:뒤|후|하면)/, '창 다시 로드 뒤 확인'],
  [/실가동|실제 가동/, '실가동 기록이 있어야 확인'],
  [/\d+\s*(?:시간|일)\s*(?:동안|이 지난 뒤|지난 뒤|경과 뒤)/, '시간이 지나야 확인'],
  [/(?:Source Backup|Download & Merge|업무 작업|작업 목록에서[^.]*)\s*(?:실행|시작)\s*(?:뒤|후)/, '사용자 실행이 있어야 확인'],
  [/사용자(?:가)?\s*(?:직접\s*)?(?:실행|확인)(?:한|하는|해야|\s*뒤|\s*후)/, '사용자 실행이 있어야 확인'],
];
// VMO 게이트가 반영 전후로 재는 항목. 게이트를 돌리는 안에서만 gate 로 분류한다
const GATE = [/run_all(?:\.js)?/, /구문 검사/, /정의 정합/];
// 반영 직전 실측값 기준 상대 기대값을 정한 항목 글(개선안 20261217175658_INC, 사례 20261216073354_SELF, 20261217023606_SELF)
const REL_ITEM = /반영 직전|실측값\s*\+\s*\d|다시 잰 값을 기준|상대 기대값|상대값/;
const GATE_ONLY = /^(?:node\s+)?(?:tools\/VibeManager\/)?(?:test\/)?run_all(?:\.js)?(?:\s+\S+)?\s*(?:전체\s*)?(?:통과|PASS|FAIL 0|ALL PASS)?[\s.,]*$/;
// ' · ' 로 이은 게이트 명령 조각(개선안 20261201055142_SELF, 원천 orch-userrule.js 사용자 지시 규칙 verify).
// 조각이 전부 아래 중 하나이고 run_all 이 1개 이상일 때만 gate. 다른 시험 파일, 건수, 문장이 섞이면 종전대로 apply
const GATE_PIECE_CHECK = /^node\s+--check\s+tools\/VibeManager\/[\w.\-\/]+\.js$/;
const GATE_PIECE_RUNALL = /^node\s+tools\/VibeManager\/test\/run_all\.js(?:\s+tools\/VibeManager)?(?:\s*(?:통과|PASS))?$/;
const GATE_PIECE_WEBVIEW = /^웹뷰 파일이면 node\s+tools\/VibeManager\/test\/t_webview_syntax\.js(?:\s+tools\/VibeManager)?$/;
function gatePieces(body) {
  const parts = body.split(/\s+·\s+/).map(s => s.replace(/[\s.]+$/, '').trim());
  if (parts.length < 2 || parts.some(s => !s)) return false;
  let runAll = 0;
  for (const s of parts) {
    if (GATE_PIECE_RUNALL.test(s)) runAll++;
    else if (!GATE_PIECE_CHECK.test(s) && !GATE_PIECE_WEBVIEW.test(s)) return false;
  }
  return runAll >= 1;
}

// 확인할 내용이 없는 조각. 앞 문장을 안 돌렸다는 표시뿐이라 항목으로 세지 않는다(개선안 20261130063644_SELF, 사례 20261129165758_SELF verify 끝 '미실행.')
const FRAGMENT = new RegExp(`^(?:(?:[${CIRC}]|\\(?\\d{1,2}\\)|단계\\s*\\d+\\s*:)\\s*)?\\(?(?:반영 전\\s*)?(?:미실행|미측정|미확인)\\)?[\\s.,]*$`);

const one = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

/** 문장으로 나눈다. 작은따옴표 인용 안에서 끝난 마침표에서는 나누지 않는다(예: '반영 실패. 검증 실패') */
function sentences(t) {
  const out = [];
  for (const p of String(t).split(/(?<=[^\d\s]\.)\s+(?=\S)/)) { const prev = out[out.length - 1]; if (prev != null && (prev.match(/'/g) || []).length % 2 === 1) out[out.length - 1] = `${prev} ${p}`; else out.push(p); }
  return out;
}

/** verify 글을 항목 글 배열로 나눈다. 번호(① · 1) · 단계 1:)가 있으면 번호로, 없으면 문장으로 나눈다 */
function splitText(verify) {
  const t = one(verify); if (!t) return [];
  let parts = null;
  if (new RegExp(`[${CIRC}]`).test(t)) parts = t.split(new RegExp(`\\s*(?=[${CIRC}])`));
  else if (/(?:^|[\s·,.])\(?\d{1,2}\)\s/.test(t) && /(?:^|[\s·,.])\(?2\)\s/.test(t)) parts = t.split(/(?:^|(?<=[\s·,.]))\s*(?=\(?\d{1,2}\)\s)/);
  else if (/단계\s*\d+\s*:/.test(t) && /단계\s*2\s*:/.test(t)) parts = t.split(/\s*(?=단계\s*\d+\s*:)/);
  else parts = sentences(t);
  const out = [];
  for (let p of parts) { p = one(p).replace(/^[·,]\s*/, '').replace(/\s*[·,]$/, ''); if (p.replace(/[^\w가-힣]/g, '').length < 2) continue; out.push(p); }
  // 번호로 나눴을 때 번호 앞 머리말(예: '반영 전 값: ...')이 따로 떨어지면 첫 항목에 붙인다
  if (out.length > 1 && !new RegExp(`^(?:[${CIRC}]|\\(?\\d{1,2}\\)|단계\\s*\\d+\\s*:)`).test(out[0]) && new RegExp(`^(?:[${CIRC}]|\\(?\\d{1,2}\\)|단계\\s*\\d+\\s*:)`).test(out[1])) { out[1] = `${out[0]} ${out[1]}`; out.shift(); }
  return out;
}

// 개선안 20261205140646_SELF: BATCH JOB 작업 항목(work, 조사, 측정, 문서 작성)의 기대값이 산출물 밖 상태의 절대값이면 작업이 찾은 결과로 본다.
//   사례: 20261204230943_SELF '위반 0', 20261202234725_SELF_2 'run_all FAIL 0, ... 차이 0' = 결함을 찾아 적은 작업이 반영 실패로 되돌려짐
const RESULT = /(?:위반|FAIL|차이)\s*\d+|통과|PASS/;
const CHANGE = /\d\s*(?:건|개|행)?\s*→\s*(?:반영 뒤\s*)?\d/; // '3 → 0' 은 이 안이 바꾼 값이라 종전대로 apply
// 작업 항목의 산출물 자리. 코드, 룰을 고치는 안은 work 표시를 받지 않음(검증 실패가 합격으로 바뀌지 않게)
const WORK_OUT = /^(?:Doc|_analysis|\.vibe)\//i; const WORK_NOT = /^Doc\/_rules/i;
const tpath = t => String(t == null ? '' : t).replace(/\\/g, '/').replace(/\s*\([^)]*\)\s*$/, '').trim().replace(/^\.\//, '');
/** 작업 항목인가: work true 이고 대상이 전부 결과 파일 자리 */
function isWork(o) { const t = ((o && o.targets) || []).map(tpath).filter(Boolean); return !!(o && o.work === true && t.length && t.every(x => WORK_OUT.test(x) && !WORK_NOT.test(x) && !x.includes('..'))); }
/** 항목 글이 산출물 파일, 폴더 이름을 들면 산출물 자체의 확인(존재, 형식) */
const namesOutput = (t, targets) => (targets || []).some(x => { const b = tpath(x).replace(/\/+$/, '').split('/').pop(); return b.length >= 3 && t.includes(b); });

/** 항목 1개의 시점. opt.work = 작업 항목, opt.targets = 그 산출물. 반환 { when: 'apply'|'later'|'gate'|'result', why } */
function classify(text, opt) {
  const t = one(text);
  for (const [re, why] of LATER) if (re.test(t)) return { when: 'later', why };
  if (opt && opt.gated) {
    const body = t.replace(new RegExp(`^(?:[${CIRC}]|\\(?\\d{1,2}\\)|단계\\s*\\d+\\s*:)\\s*`), '');
    if (GATE_ONLY.test(body) || gatePieces(body) || (GATE.some(re => re.test(body)) && body.length <= 60 && !/t_[a-z0-9_]+\.js/i.test(body))) return { when: 'gate', why: 'VMO 게이트가 반영 전후로 판정' };
  }
  if (opt && opt.work && RESULT.test(t) && !CHANGE.test(t) && !namesOutput(t, opt.targets)) return { when: 'result', why: '작업이 찾은 결과, 합격 판정에서 뺌' };
  return { when: 'apply', why: '' };
}

/** verify 글 → 항목 배열 [{ n, text, when, why }]. opt.gated = 반영 뒤 VMO 게이트를 돌리는 안 */
function items(verify, opt) {
  const out = [];
  for (const part of splitText(verify)) for (const text of splitMixed(part)) out.push(text);
  // 조각뿐인 글은 항목을 남긴다(빼면 항목 0건 = verified 값만으로 합격)
  const kept = out.filter(t => !FRAGMENT.test(one(t)));
  return (kept.length ? kept : out).map((text, i) => Object.assign({ n: i + 1, text: text.slice(0, 600) }, classify(text, opt)));
}
const laterAt = t => { let at = -1; for (const [re] of LATER) { const m = re.exec(t); if (m && (at < 0 || m.index < at)) at = m.index; } return at; };
/** 한 항목 안에 지금 잴 수 있는 확인과 반영 뒤 확인이 섞여 있으면 나눈다(지금 잴 수 있는 부분을 반영 뒤 확인으로 넘기지 않으려고).
 *  예: '삭제 뒤 Test-Path 3개 모두 False, 다음 S10 점검에 세 key 없음' → 앞은 apply, 뒤는 later */
function splitMixed(part) {
  if (laterAt(part) < 0) return [part];
  const out = [];
  for (const sen of sentences(part)) {
    const at = laterAt(sen); if (at < 0) { out.push(sen); continue; }
    const head = sen.slice(0, at); const cut = Math.max(head.lastIndexOf(', '), head.lastIndexOf(' · '), head.lastIndexOf('. '));
    const a = cut > 0 ? one(sen.slice(0, cut)) : ''; const b = cut > 0 ? one(sen.slice(cut + 1).replace(/^[·,\s]+/, '')) : sen;
    if (a.replace(/^(?:[①-⑳]|\(?\d{1,2}\)|단계\s*\d+\s*:)\s*/, '').replace(/[^\w가-힣]/g, '').length >= 8) { out.push(a); out.push(b); } else out.push(sen);
  }
  return out.filter(x => one(x).replace(/[^\w가-힣]/g, '').length >= 2);
}

/** 반영 지시문에 넣는 줄. 항목이 없으면 빈 배열 */
function promptLines(list, opt) {
  if (!list || !list.length) return [];
  const fixOn = !!(opt && opt.expectFix) && list.some(x => x.when === 'apply');
  const ko = { apply: '반영할 때 실행', later: '반영 뒤 확인(지금 실행하지 않음)', gate: 'VMO 게이트가 판정(지금 실행하지 않음)', result: '반영할 때 실행' };
  return [
    '[검증 항목] verify 를 항목으로 나눈 것이다. 합격 판정은 "반영할 때 실행" 항목만 쓴다. 나머지는 실행하지 않고 판정에서 뺀다.',
    ...list.map(x => `  v${x.n} (${ko[x.when]}${x.why ? `, ${x.why}` : ''}) ${x.text}`),
    '결과 JSON 의 verify_items 에 "반영할 때 실행" 항목마다 { "n": 번호, "result": "pass|fail|blocked", "note": "실행한 명령과 출력 요약" } 를 적는다.',
    'pass = 실행했고 기대와 맞음. fail = 실행했고 기대와 다름. blocked = 지금 실행할 수 없음(CheckList 실행, 창 다시 로드, 시간 경과, 사용자 실행, 권한 차단이 필요). blocked 는 note 에 사유를 적는다. 실행할 수 있는 항목을 blocked 로 내지 않는다.',
    'verified 는 "반영할 때 실행" 항목에 fail 이 없으면 true 로 낸다. 반영 뒤 확인 항목과 blocked 항목 때문에 false 로 내지 않는다.',
    'VM 이 돌아야 바뀌는 .vibe 상태 값은 expect 로 바꾸지 않고 blocked 로 낸다.',
    ...(fixOn ? [
      // 개선안 20261218025417_INC: 편집 전에 반영할 때 실행 항목마다 반영 전 값을 재어 적게 함(조건부 지시만으로는 편집 뒤에야 어긋남을 알았음)
      '[반영 전 측정] 대상 파일을 고치기 전에 "반영할 때 실행" 항목마다 반영 전 값을 재고 응답 글 한 줄로 [반영 전 측정] {"n":번호,"pre":"측정값","reach":true|false} 를 적는다. reach = before_after 의 변경만으로 기대값이 나오는지. reach false 면 바로 [기대값 확인]도 적는다.',
      '[기대값 확인] 대상 파일을 고치기 전에 "반영할 때 실행" 항목마다 기대값이 before_after 의 변경만으로 나오는지 확인한다. 나올 수 없으면 대상 파일을 고치기 전에 응답 글 한 줄로 [기대값 확인] {"n":번호,"was":"적힌 기대값","now":"바로잡은 기대값","pre":"반영 전 측정값","quote":"before_after 원문","why":"파일:줄 또는 명령 출력"} 을 적는다.',
      '편집 뒤에 잰 값에 맞춰 기대값을 바꾸지 않는다. 대상 파일은 Edit, Write 로 고친다. 바로잡은 항목은 verify_items 에 "expect": "now 원문" 을 함께 적고, 바로잡은 기대값과 기존 기대의 차이는 followups 에 1건으로 적는다.',
    ] : []),
    ...(list.some(x => x.when === 'result') ? ['"작업이 찾은 결과" 항목도 실행하고 verify_items 에 적는다. 기대와 다르면 fail 로 내고 note 에 찾은 결함과 파일:줄을 적는다. 이 fail 은 반영 실패가 아니므로 산출물을 지우거나 되돌리지 않는다. 산출물을 만들었으면 applied 를 true 로 낸다. 찾은 결함은 고치지 않고 followups 에 "finding": 항목 번호를 넣어 적는다(targets = 고칠 파일).'] : []),
  ];
}

/** 반영 결과 판정. list = items() 결과, out = 반영한 AI 의 결과 JSON, opt.gated = 게이트를 돌리는 안.
 *  반환 { verified, legacy, pass, fails[], blocked[], later[], gate[], post[], results, findings[], why } post = 반영 뒤 확인 목록(later + blocked)
 *  results = 통과한 작업 결과 항목 수, findings = 기대와 다른 작업 결과(합격 판정에 쓰지 않음) */
function judge(list, out, opt) {
  const gated = !!(opt && opt.gated); const o = out || {};
  const later = (list || []).filter(x => x.when === 'later'); const gate = (list || []).filter(x => x.when === 'gate'); const apply = (list || []).filter(x => x.when === 'apply'); const result = (list || []).filter(x => x.when === 'result');
  const base = { legacy: false, pass: 0, fails: [], blocked: [], later, gate, post: later.map(x => ({ n: x.n, text: x.text, why: x.why })), results: 0, findings: [], why: '' };
  // 항목이 없거나(verify 빈 글) AI 가 항목 결과를 내지 않았으면 종전 판정(verified 값)
  if (!list || !list.length) return Object.assign(base, { legacy: true, verified: o.verified === true, why: 'verify 항목 없음' });
  const res = Array.isArray(o.verify_items) ? o.verify_items : null;
  if (!res) {
    if (!apply.length && !result.length) return Object.assign(base, { verified: true, why: '반영할 때 실행할 항목 없음' });
    return Object.assign(base, { legacy: true, verified: o.verified === true, why: '항목 결과 없음, verified 값으로 판정' });
  }
  const by = new Map(); for (const r of res) { const n = Number(r && r.n); if (n) by.set(n, r); }
  const missing = []; const fixes = gated && opt && opt.fixes instanceof Map ? opt.fixes : new Map(); base.expectFixed = []; base.relExpect = []; base.preMismatch = [];
  // 개선안 20261218025417_INC: 첫 편집 전 [반영 전 측정] (expectFixes 가 fixes.pre 로 붙임, 또는 opt.pre). 게이트가 있는 안만
  const preM = !gated ? new Map() : (opt && opt.pre instanceof Map ? opt.pre : (fixes.pre instanceof Map ? fixes.pre : new Map()));
  // 개선안 20261217175658_INC: verify 가 반영 직전 실측값 기준 상대 기대값을 정했으면 그 규칙대로 적은 expect 는 바로잡음이 아님.
  //   규칙 문장이 다른 항목으로 나뉘는 사례(20261216073354_SELF v1 expect, 규칙은 v2)라 같은 verify 의 apply 항목 전체에서 찾음
  const relRule = apply.some(y => REL_ITEM.test(one(y.text)));
  for (const x of apply) {
    const r = by.get(x.n); let v = r ? String(r.result || '').toLowerCase() : '';
    if (v === 'pass' && r && r.expect != null && String(r.expect).trim() && relRule && !fixes.has(x.n)) base.relExpect.push({ n: x.n, expect: one(r.expect) });
    // 개선안 20261213000000_SELF: 바로잡은 기대값(expect)은 인정된 항목이고 expect 가 now 와 같을 때만 통과. 인정 안 된 바로잡음으로 낸 pass 는 fail
    else if (v === 'pass' && r && r.expect != null && String(r.expect).trim()) {
      const f = fixes.get(x.n);
      if (f && one(r.expect) === one(f.now)) base.expectFixed.push({ n: x.n, was: f.was, now: f.now, pre: f.pre, why: f.why });
      // 개선안 20261217231132_INC: 항목이 .vibe/ 상태 값을 재고 expect 가 반영 뒤 확인 사유(LATER)면 실패 대신 실행 못 함(사례 20261217224657_SELF v1)
      else if (!f && /\.vibe\//.test(one(x.text)) && laterAt(one(r.expect)) >= 0) { v = 'blocked'; r.note = `반영 뒤 확인(VM 상태 값, expect '${one(r.expect).slice(0, 120)}'). ${one(r.note)}`; }
      else { v = 'fail'; r.note = `${f ? '바로잡은 기대값과 결과 expect 가 다름' : '기대값 바로잡음 인정 안 됨'}. ${one(r.note)}`; }
    }
    if (v === 'pass') base.pass++;
    else if (v === 'fail') base.fails.push({ n: x.n, text: x.text, note: one(r.note).slice(0, 300) });
    else if (v === 'blocked') { base.blocked.push({ n: x.n, text: x.text, note: one(r.note).slice(0, 300) }); base.post.push({ n: x.n, text: x.text, why: one(r.note).slice(0, 200) || '반영할 때 실행하지 못함' }); }
    else missing.push(x.n);
  }
  for (const x of result) {
    const r = by.get(x.n); const v = r ? String(r.result || '').toLowerCase() : ''; const note = one(r && r.note);
    if (v === 'pass') base.results++;
    else if (v === 'fail') base.findings.push({ n: x.n, text: x.text, note: note.slice(0, 600) });
    else { if (v === 'blocked') base.blocked.push({ n: x.n, text: x.text, note: note.slice(0, 300) }); base.post.push({ n: x.n, text: x.text, why: note.slice(0, 200) || (v === 'blocked' ? '반영할 때 실행하지 못함' : '작업 결과를 내지 않음') }); }
  }
  // 개선안 20261218025417_INC: 편집 전에 reach false 로 잰 fail 은 다른 실행 항목 통과가 1건 이상이면 기대값 바로잡음 대상(blocked)으로 받음.
  //   측정이 없거나 reach true 면 종전대로 fail(사례 20261217230712_SELF_2 v3)
  if (base.fails.length && base.pass >= 1 && preM.size) {
    const keep = [];
    for (const f of base.fails) {
      const m = preM.get(f.n);
      if (!m || m.reach !== false) { keep.push(f); continue; }
      const why = `기대값이 반영 전부터 어긋남, 반영 전 측정 ${m.pre}`.slice(0, 200);
      base.blocked.push({ n: f.n, text: f.text, note: `${why}. ${f.note}`.slice(0, 300) }); base.post.push({ n: f.n, text: f.text, why });
      base.preMismatch.push({ n: f.n, text: f.text, pre: m.pre, note: f.note });
      base.findings.push({ n: f.n, text: f.text, note: `${why}. ${f.note}`.slice(0, 600), preMismatch: true, pre: m.pre });
    }
    base.fails = keep;
  }
  if (base.fails.length) return Object.assign(base, { verified: false, why: `실행한 항목 실패 ${base.fails.length}건(v${base.fails.map(f => f.n).join(', v')})` });
  if (missing.length && o.verified !== true) return Object.assign(base, { verified: false, why: `결과가 없는 항목 v${missing.join(', v')}` });
  // 실행한 항목이 하나도 없으면 게이트가 있는 안만 합격(게이트가 없는 안은 확인된 것이 없음)
  if (apply.length && !base.pass && !missing.length && !gated) return Object.assign(base, { verified: false, why: `반영할 때 실행한 항목 0건(실행 못 함 ${base.blocked.length}건), 게이트 없음` });
  return Object.assign(base, { verified: true, why: '' });
}

// 개선안 20261213000000_SELF: 반영 세션이 편집 전에 적은 [기대값 확인] 글을 조건을 확인해 인정한다
const FIX_TAG = '[기대값 확인]';
const WRITE_CMD = /(?:^|[^>])>>?\s*\S|\bsed\s+-i|Set-Content|Out-File|Add-Content|\bcp\s|\bmv\s|Copy-Item|Move-Item|writeFile|write_text|\.write\(|\btee\b|\brm\s|Remove-Item|unlink/;
const PRE_TAG = '[반영 전 측정]';
/** 글에서 tag 뒤 첫 JSON 객체를 뽑는다. 반환 [{ at, o }] */
function tagClaims(texts, tag) {
  const out = [];
  for (const t of texts || []) {
    const s = String(t && t.text || ''); let i = s.indexOf(tag);
    while (i >= 0) {
      const b = s.indexOf('{', i); let o = null;
      if (b >= 0) { let d = 0, q = false, e = -1; for (let k = b; k < s.length; k++) { const c = s[k]; if (q) { if (c === '\\') k++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) { e = k; break; } } } if (e > b) { try { o = JSON.parse(s.slice(b, e + 1)); } catch { o = null; } } }
      if (o && typeof o === 'object' && !Array.isArray(o)) out.push({ at: Number(t.at) || 0, o });
      i = s.indexOf(tag, i + tag.length);
    }
  }
  return out;
}
const numN = n => (typeof n === 'number' || (typeof n === 'string' && /^\s*\d+\s*$/.test(n))) && Number.isInteger(Number(n)) && Number(n) > 0;
/** 글에서 [기대값 확인] JSON 을 뽑는다. 반환 [{ at, o }]
 *  개선안 20261218025417_INC: n 이 숫자이고 was 또는 now 칸이 있는 객체만(끝 보고 글의 followups 객체를 바로잡음으로 읽어 'vNaN' 이 나왔음) */
function fixClaims(texts) {
  return tagClaims(texts, FIX_TAG).filter(({ o }) => numN(o.n) && (o.was != null || o.now != null));
}
/** 개선안 20261218025417_INC: 첫 편집 전 [반영 전 측정] 줄을 반영할 때 실행 항목 n 별로 모은다(같은 n 은 편집 전 마지막 줄).
 *  opt.firstWrite = 대상 첫 편집 줄(없으면 info.ops 의 가장 앞 줄). 반환 Map(n → { n, pre, reach, at }) */
function preMeasures(info, list, opt) {
  const out = new Map();
  if (!info || !info.ok || !Array.isArray(info.texts)) return out;
  let firstWrite = opt && opt.firstWrite != null ? Number(opt.firstWrite) : NaN;
  if (!Number.isFinite(firstWrite)) { const ats = (info.ops || []).map(op => Number(op.at)).filter(Boolean); firstWrite = ats.length ? Math.min(...ats) : Infinity; }
  const apply = new Set((list || []).filter(x => x.when === 'apply').map(x => x.n));
  for (const { at, o } of tagClaims(info.texts, PRE_TAG)) {
    if (!numN(o.n) || !(at < firstWrite)) continue;
    const n = Number(o.n); if (!apply.has(n)) continue;
    const reach = o.reach === false || String(o.reach).toLowerCase() === 'false' ? false : (o.reach === true || String(o.reach).toLowerCase() === 'true' ? true : null);
    out.set(n, { n, pre: one(o.pre).slice(0, 300), reach, at });
  }
  return out;
}
/** 인정된 바로잡음. pr = 개선안, info = orch-undo readOps 결과, list = items() 결과, opt.changed = 반영 중 바뀐 대상 파일(저장소 기준 경로), opt.enabled false = 끔.
 *  반환 { fixes: Map(n → { n, was, now, pre, quote, why, at }), rejected: [{ n, why }] } */
function expectFixes(pr, info, list, opt) {
  const res = { fixes: new Map(), rejected: [], pre: new Map() };
  if (opt && opt.enabled === false) return res;
  if (!info || !info.ok || !Array.isArray(info.texts)) return res;
  const low = s => tpath(s).toLowerCase();
  const tg = ((pr && pr.targets) || []).map(low).filter(Boolean); const tgSet = new Set(tg);
  const baseOf = f => f.split('/').pop();
  const writes = [];
  for (const op of info.ops || []) if (tgSet.has(low(op.file)) && Number(op.at)) writes.push({ file: low(op.file), at: Number(op.at) });
  for (const sh of info.shellAt || []) { const c = String(sh.cmd || ''); if (!WRITE_CMD.test(c)) continue; for (const f of tg) { const b = baseOf(f); if (b.length >= 3 && c.includes(b)) writes.push({ file: f, at: Number(sh.at) || 0 }); } }
  const firstWrite = writes.length ? Math.min(...writes.map(w => w.at)) : Infinity;
  // 개선안 20261218025417_INC: 반영 전 측정은 judge 가 쓰도록 fixes Map 에 붙임(호출처 orch-improve.js 는 fixes 만 넘김)
  //   대상이 바뀌었는데 쓴 줄을 못 찾으면 첫 편집 시점을 모르므로 측정도 인정하지 않음
  const changed = ((opt && opt.changed) || []).map(low).filter(f => tgSet.has(f));
  const unseen = changed.filter(f => !writes.some(w => w.file === f));
  if (!unseen.length) res.pre = preMeasures(info, list, { firstWrite }); res.fixes.pre = res.pre;
  const claims = fixClaims(info.texts); if (!claims.length) return res;
  const ba = one(pr && pr.before_after);
  const apply = new Map((list || []).filter(x => x.when === 'apply').map(x => [x.n, x]));
  for (const { at, o } of claims) {
    const n = Number(o.n); const was = one(o.was), now = one(o.now), pre = one(o.pre), quote = one(o.quote), why = one(o.why);
    const no = w => res.rejected.push({ n, why: w });
    if (!apply.has(n)) { no('반영할 때 실행 항목 아님'); continue; }
    if (unseen.length) { no(`대상이 바뀌었는데 실행 기록에서 쓴 줄을 찾지 못함: ${unseen.slice(0, 3).join(', ')}`); continue; }
    if (!(at < firstWrite)) { no('대상 파일 편집 뒤에 적음'); continue; }
    if (quote.length < 10 || !ba.includes(quote)) { no('quote 가 before_after 에 없음'); continue; }
    if (!was || !one(apply.get(n).text).includes(was)) { no('was 가 항목 글에 없음'); continue; }
    if (!now || now === was || !pre || !why) { no('now, pre, why 가 비었거나 now 가 was 와 같음'); continue; }
    if (!res.fixes.has(n)) res.fixes.set(n, { n, was, now, pre, quote, why, at });
  }
  return res;
}

/** 이력 한 줄에 넣는 요약 */
function summary(j) {
  if (!j) return '';
  const a = []; if (j.pass) a.push(`실행 통과 ${j.pass}건`); if (j.fails && j.fails.length) a.push(`실패 ${j.fails.length}건`); if (j.blocked && j.blocked.length) a.push(`실행 못 함 ${j.blocked.length}건`); if (j.later && j.later.length) a.push(`반영 뒤 확인 ${j.later.length}건`); if (j.gate && j.gate.length) a.push(`게이트 판정 ${j.gate.length}건`);
  if (j.expectFixed && j.expectFixed.length) a.push(`기대값 바로잡음 ${j.expectFixed.length}건`);
  if (j.preMismatch && j.preMismatch.length) a.push(`기대값 반영 전부터 어긋남 ${j.preMismatch.length}건`);
  const fd = (j.findings || []).filter(f => !f.preMismatch);
  if (j.results) a.push(`작업 결과 통과 ${j.results}건`); if (fd.length) a.push(`찾은 결함 ${fd.length}건`);
  return a.join(', ');
}

const FILE_REF = /(?:[\w.\-가-힣]+\/)+[\w.\-가-힣]+\.[A-Za-z]{1,5}(?!\w)/g;
/** 찾은 결함 → 추가 항목(followups). 반영한 AI 가 같은 번호(finding)로 이미 낸 것은 뺀다. 대상 = note 에 적힌 파일, 없으면 산출물 */
function findingFollowups(findings, out, pr) {
  const done = new Set(((out && Array.isArray(out.followups) && out.followups) || []).map(f => Number(f && f.finding)).filter(Boolean));
  return (findings || []).filter(f => !done.has(f.n)).map(f => {
    // 개선안 20261218025417_INC: 반영 전부터 어긋난 기대값 = 기대값 바로잡기 추가 항목
    if (f.preMismatch) return { finding: f.n, title: `기대값 바로잡기 v${f.n}: ${one(pr.title).slice(0, 140)}`, evidence: `작업 ${pr.id} 검증 항목 v${f.n} '${f.text.slice(0, 300)}'. 편집 전 [반영 전 측정] ${f.pre} (reach false). 결과: ${f.note}`, targets: (pr.targets || []).map(tpath), before_after: `기대값 '${f.text.slice(0, 200)}' → 반영 전 측정 ${String(f.pre).slice(0, 150)} 기준으로 before_after 변경만으로 나오는 값`, verify: f.text, rollback: '고친 기대값을 원래 글로 되돌림', impact: 'fix' };
    const files = [...new Set(f.note.match(FILE_REF) || [])].slice(0, 10);
    return { finding: f.n, title: `작업 결과 결함 v${f.n}: ${one(pr.title).slice(0, 140)}`, evidence: `작업 ${pr.id} 검증 항목 v${f.n} '${f.text.slice(0, 300)}' 결과: ${f.note || '기대와 다름(내용 없음)'}`, targets: files.length ? files : (pr.targets || []).map(tpath), before_after: `${f.note.slice(0, 200) || '기대와 다른 값(산출물 참고)'} → ${f.text.slice(0, 200)}`, verify: f.text, rollback: '고친 파일을 반영 전 사본으로 되돌림', impact: 'fix' };
  });
}

module.exports = { splitText, classify, items, promptLines, judge, summary, isWork, findingFollowups, expectFixes, fixClaims, preMeasures, LATER };
