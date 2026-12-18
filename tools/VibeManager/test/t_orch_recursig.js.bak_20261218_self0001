// 재발 서명(orch-recursig.js) 시험. 개선안 20261201231418_INC: 읽지 못한 조건 unparsed · 입장 추월 조건 overtook · 종전 조건 결과 그대로
'use strict';
const path = require('path');
const rs = require(path.join(__dirname, '..', 'orch-recursig'));
let ok = true; const chk = (name, cond, info) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` | ${info || ''}`}`); if (!cond) ok = false; };

// events.jsonl 13207, 13208, 13219, 13231행(2026-12-01 20:15~20:32) 원문
const S13207 = { at: '2026-12-01T20:15:10+09:00', ms: 1796123710983, type: 'wait.start', src: 'py', pid: 15436, script: 'run_verify.py', kind: 'admit', screen: 'SCP0028', why: '다른 화면(SSP0005)이 방금 시작해 부하 상승 대기 중(65초 남음)', max_sec: 14400 };
const S13208 = { at: '2026-12-01T20:15:20+09:00', ms: 1796123720736, type: 'wait.start', src: 'py', pid: 38848, script: 'run_verify.py', kind: 'admit', screen: 'SSP0014', why: '다른 화면(SSP0005)이 방금 시작해 부하 상승 대기 중(56초 남음)', max_sec: 14400 };
const E13219 = { at: '2026-12-01T20:16:25+09:00', ms: 1796123785940, type: 'wait.end', src: 'py', pid: 38848, script: 'run_verify.py', kind: 'admit', screen: 'SSP0014', sec_wait: 60, gave_up: false, why: '실행 중 2개(SCP0028,SSP0005)' };
const E13231 = { at: '2026-12-01T20:32:21+09:00', ms: 1796124741461, type: 'wait.end', src: 'py', pid: 15436, script: 'run_verify.py', kind: 'admit', screen: 'SCP0028', sec_wait: 900, gave_up: false, why: '실행 중 2개(SSP0005,SSP0014)' };
const real = [S13207, S13208, E13219, E13231];

// 1) 이벤트 조건 글 정규화
const n1 = rs.norm({ events: ['overtook admit', 'overtook kind=admit', { type: 'overtook', kind: 'admit' }] });
chk('overtook 글, 객체 3가지 = 조건 1개(kind admit)', n1 && n1.events.length === 1 && n1.events[0].type === 'overtook' && n1.events[0].kind === 'admit' && !n1.unparsed, JSON.stringify(n1));
const n2 = rs.norm({ rules: ['R4'], events: ['입장 대기 중 늦게 온 화면이 먼저 끝남'] });
chk('한글로 시작하는 조건 = unparsed 1건, 이벤트 조건 0', n2 && n2.events.length === 0 && Array.isArray(n2.unparsed) && n2.unparsed.length === 1 && n2.unparsed[0] === '입장 대기 중 늦게 온 화면이 먼저 끝남', JSON.stringify(n2));
const n3 = rs.norm({ rules: ['R4'], events: [{ type: '', kind: 'admit' }] });
chk('type 빈 객체 = unparsed 1건', n3 && n3.events.length === 0 && n3.unparsed && n3.unparsed.length === 1, JSON.stringify(n3));
chk('읽지 못한 조건만 있는 서명 = null(종전과 같음, 재발 0건으로 세지 않음)', rs.norm({ events: ['한글 조건'] }) === null);
chk('unparsed 는 셈에 들지 않음', rs.hits({ rules: ['R4'], events: ['한글 조건'] }, { incidents: [], events: real, sinceMs: 0 }).n === 0);

// 2) 추월 재현(13207, 13208, 13219, 13231)
const SIG = { events: ['overtook admit'] };
const h = rs.hits(SIG, { incidents: [], events: real, sinceMs: 0 });
chk('13207, 13208, 13219, 13231행 재현 = 추월 1건(SSP0014 가 SCP0028 앞지름)', h.n === 1 && h.events === 1 && h.items[0].type === 'overtook' && h.items[0].screen === 'SSP0014' && h.items[0].over.join() === 'SCP0028' && h.items[0].ms === E13219.ms, JSON.stringify(h));
chk('kind 빈 조건도 같은 1건', rs.hits({ events: [{ type: 'overtook' }] }, { incidents: [], events: real, sinceMs: 0 }).n === 1);
chk('kind 다르면 0건(dbwin)', rs.hits({ events: ['overtook dbwin'] }, { incidents: [], events: real, sinceMs: 0 }).n === 0);
chk('효력 시각이 13219 뒤면 0건', rs.hits(SIG, { incidents: [], events: real, sinceMs: E13219.ms + 1 }).n === 0);

// 3) 순서를 지킨 표본 = 0건
const inOrder = [S13207, S13208, Object.assign({}, E13231, { ms: E13219.ms - 1000 }), E13219];
chk('먼저 온 SCP0028 이 먼저 끝남 = 0건', rs.hits(SIG, { incidents: [], events: inOrder, sinceMs: 0 }).n === 0);
const gaveUp = [S13207, S13208, Object.assign({}, E13219, { gave_up: true }), E13231];
chk('늦은 화면이 포기(gave_up true)로 끝남 = 0건', rs.hits(SIG, { incidents: [], events: gaveUp, sinceMs: 0 }).n === 0);
const gone = [S13207, { type: 'wait.gone', ms: S13208.ms - 1, src: 'py', pid: 15436, kind: 'admit', screen: 'SCP0028' }, S13208, E13219];
chk('먼저 온 대기가 wait.gone 으로 끝난 뒤 = 0건', rs.hits(SIG, { incidents: [], events: gone, sinceMs: 0 }).n === 0);
const stale = [Object.assign({}, S13207, { max_sec: 60 }), S13208, E13219];
chk('먼저 온 대기가 max_sec(60초) 지나 끝 기록 없음 = 0건', rs.hits(SIG, { incidents: [], events: stale, sinceMs: 0 }).n === 0);
const two = [S13207, Object.assign({}, S13207, { pid: 1, screen: 'SSP0005', ms: S13207.ms + 1 }), S13208, E13219];
chk('두 화면을 앞질러도 wait.end 1줄 = 1건', (() => { const r = rs.hits(SIG, { incidents: [], events: two, sinceMs: 0 }); return r.n === 1 && r.items[0].over.length === 2; })());
chk('추월 조건 2개(admit, 종류 무관)가 같은 줄 = 1건', rs.hits({ events: ['overtook admit', { type: 'overtook' }] }, { incidents: [], events: real, sinceMs: 0 }).n === 1);

// 4) 종전 조건(type, noRunId, running) 결과 그대로
const OLD = { rules: ['R14', 'R5|gone'], events: ['user.stop runId 없음 실행 중', 'wait.start'] };
const no = rs.norm(OLD);
chk('종전 조건 정규화 형태 그대로(kind, unparsed 필드 없음)', no && no.events.length === 2 && JSON.stringify(no.events) === JSON.stringify([{ type: 'user.stop', noRunId: true, running: true }, { type: 'wait.start', noRunId: false, running: false }]) && !('unparsed' in no), JSON.stringify(no));
const t0 = 1000; const old = [{ type: 'chain.start', ms: t0, wb: 9, screen: 'TST0099', runId: 'TST0099_x' }, { type: 'user.stop', ms: t0 + 5, wb: 9, screen: 'TST0099', runId: '' }, { type: 'chain.end', ms: t0 + 10, wb: 9, screen: 'TST0099', runId: 'TST0099_x' }, { type: 'user.stop', ms: t0 + 20, wb: 9, screen: 'TST0099', runId: '' }].concat(real);
const ho = rs.hits(OLD, { incidents: [{ rule: 'R14', ms: 5 }, { rule: 'R5', sig: 'R5|gone|chain|c', ms: 6 }, { rule: 'R5', sig: 'R5|reloadcut|vm', ms: 7 }], events: old, sinceMs: 0 });
chk('종전 조건 표본: 사건 2 · user.stop 실행 중 1 · wait.start 2 = 5건', ho.n === 5 && ho.rules.R14 === 1 && ho.rules['R5|gone'] === 1 && ho.events === 3 && ho.items.filter(i => i.type === 'wait.start').length === 2, JSON.stringify(ho));

// 5) 개선안 20261210013334_SELF: 넓은 조건 broad · 미측정 · 기준선 base
const U8 = { rules: ['R12'], events: [{ type: 'incident', noRunId: false, running: false }] }; // 20261202091416_SELF 서명 원문
const nb = rs.norm(U8);
chk('R12 단독, type incident = broad 2건(rules, events 는 그대로 저장)', nb && JSON.stringify(nb.broad) === JSON.stringify(['rule:R12', 'event:incident']) && nb.rules.join() === 'R12' && nb.events.length === 1, JSON.stringify(nb));
chk("'R12|S5' = broad · 'R12|S5|writeOpen' = broad 아님", JSON.stringify(rs.norm({ rules: ['R12|S5', 'R12|S5|writeOpen'] }).broad) === JSON.stringify(['rule:R12|S5']));
chk('종전 서명(R14, R5|gone, user.stop) = broad 필드 없음', !('broad' in rs.norm(OLD)));
const incU = [{ rule: 'R12', sig: 'R12|S5|writeOpen', ms: 5000 }, { rule: 'R12', sig: 'R12|S13|U21', ms: 6000 }];
const hu = rs.hits(U8, { incidents: incU, events: [{ type: 'incident', ms: 5000 }], sinceMs: 4000, nowMs: 8000 });
chk('넓은 조건뿐인 서명 = unmeasured, n 0, recur false', hu.unmeasured === true && hu.n === 0 && hu.recur === false && hu.items.length === 0, JSON.stringify(hu));
const hm = rs.hits({ rules: ['R12', 'R14'] }, { incidents: incU.concat([{ rule: 'R14', ms: 7000 }]), sinceMs: 4000, nowMs: 8000 });
chk('넓은 조건 + 좁은 조건 = 좁은 조건만 셈(R14 1), broad 표시', hm.n === 1 && hm.rules.R14 === 1 && !hm.rules.R12 && !hm.unmeasured && hm.broad.join() === 'rule:R12', JSON.stringify(hm));
const incB = [{ rule: 'R14', ms: 1500 }, { rule: 'R14', ms: 2500 }, { rule: 'R14', ms: 4500 }];
const hb = rs.hits({ rules: ['R14'] }, { incidents: incB, sinceMs: 4000, nowMs: 6000 });
chk('효력 뒤 1건 ≤ 효력 전 같은 길이 구간(2000~3999) 1건 = recur false', hb.n === 1 && hb.base === 1 && hb.recur === false && hb.baseFrom === 2000 && hb.baseTo === 3999, JSON.stringify(hb));
const hb2 = rs.hits({ rules: ['R14'] }, { incidents: incB.concat([{ rule: 'R14', ms: 5000 }]), sinceMs: 4000, nowMs: 6000 });
chk('효력 뒤 2건 > 기준선 1건 = recur true', hb2.n === 2 && hb2.base === 1 && hb2.recur === true, JSON.stringify(hb2));
chk('효력 시각 0 = 기준선 0, n 그대로', (() => { const r = rs.hits(OLD, { incidents: [{ rule: 'R14', ms: 5 }], events: [], sinceMs: 0 }); return r.n === 1 && r.base === 0 && r.recur === true; })());
const hc = rs.hits({ events: ['wait.start'] }, { incidents: [], events: [{ type: 'wait.start', ms: 5000 }], sinceMs: 4000, nowMs: 6000 });
chk('이벤트 조건인데 events 첫 줄이 기준 구간 시작(2000)보다 늦음 = baseCut', hc.baseCut === true && hc.n === 1, JSON.stringify(hc));

// 6) 개선안 20261212181926_INC: 칸=값(where) 저장과 셈, 읽지 못한 글이 남은 조건 = unparsed. 표본 = events.jsonl selfcheck 줄(2026-12-12 17:10~18:09 8줄, 2026-12-10 13:07:05 1줄)
const GATE = '개선안 반영 게이트';
const s1212 = [1797063012477, 1797063984134, 1797064077191, 1797064290955, 1797064506849, 1797065285783, 1797065414804, 1797066547221].map(ms => ({ ms, type: 'selfcheck', src: 'vm', pid: 29720, why: GATE, fail: 3, stale: false, staleWhy: '', restaleNo: 0 }));
const s1210 = { ms: 1796875625346, type: 'selfcheck', src: 'vm', pid: 63848, why: `${GATE}(점검 중 VM 파일 변경, 다시 잼)`, ran: ['S1', 'S2', 'S4'], stale: true, staleWhy: 'VM 파일 변경', restaleNo: 2 };
const W = { events: [{ type: 'selfcheck', where: { stale: true, restaleNo: 2 } }] }; const cnt = (sig, evs) => rs.hits(sig, { incidents: [], events: evs, sinceMs: 0 }).n;
chk('12-12 selfcheck 8줄(stale false)에 where stale true, restaleNo 2 = 0건', s1212.length === 8 && cnt(W, s1212) === 0);
chk('12-10 13:07:05 줄(stale true, restaleNo 2) = 1건', cnt(W, [s1210]) === 1);
chk('where 없는 종전 서명 = type 만 셈(8건)', cnt({ events: [{ type: 'selfcheck', noRunId: false, running: false }] }, s1212) === 8);
const RAW = 'selfcheck why 개선안 반영 게이트 restaleNo 2 stale true'; const nr = rs.norm({ rules: ['R14'], events: [RAW] });
chk('칸 이름과 값을 띄어 쓴 원문 = events 0개, unparsed 1개(원문)', nr.events.length === 0 && nr.unparsed && nr.unparsed.length === 1 && nr.unparsed[0] === RAW, JSON.stringify(nr));
const nt = rs.norm({ events: [`selfcheck stale=true restaleNo=2 why="${GATE}"`] });
chk("글 '칸=값' = where 저장(참거짓, 숫자, 따옴표 글자), unparsed 없음", nt && !nt.unparsed && JSON.stringify(nt.events) === JSON.stringify([{ type: 'selfcheck', noRunId: false, running: false, where: { stale: true, restaleNo: 2, why: GATE } }]), JSON.stringify(nt));
chk('글자 값은 포함 비교 = 1건, 다른 글자 = 0건', cnt(nt, [s1210]) === 1 && cnt({ events: ['selfcheck why=정기'] }, [s1210]) === 0);
chk('숫자는 같은 값만(restaleNo 22 는 2 아님), 칸 없는 줄 = 0건', cnt(W, [Object.assign({}, s1210, { restaleNo: 22 })]) === 0 && cnt(W, [{ type: 'selfcheck', ms: 1 }]) === 0);
chk('where 만 다른 조건 2개 = 2개 저장, 칸 순서만 다른 조건 = 1개', rs.norm({ events: ['selfcheck stale=true', 'selfcheck stale=false'] }).events.length === 2 && rs.norm({ events: ['selfcheck stale=true restaleNo=2', 'selfcheck restaleNo=2 stale=true'] }).events.length === 1);
chk('저장한 서명을 다시 norm 해도 같음', JSON.stringify(rs.norm(nt)) === JSON.stringify(nt));
const un = rs.norm({ rules: ['R14'], events: [{ type: 'selfcheck', stale: true }, { type: 'selfcheck', where: { ran: ['S1'] } }, { type: 'overtook', kind: 'admit', where: { gave_up: false } }, 'overtook admit 뒤 실패', 'selfcheck why='] });
chk('where 밖 칸, 읽지 못한 값, 남은 글 = unparsed 5개, events 0개', un.events.length === 0 && un.unparsed.length === 5, JSON.stringify(un));
chk('runId 없음, 실행 중과 칸=값을 같이 적음', JSON.stringify(rs.norm({ events: ['user.stop runId 없음 실행 중 wb=9'] }).events) === JSON.stringify([{ type: 'user.stop', noRunId: true, running: true, where: { wb: 9 } }]));
{ const fs = require('fs'); const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  chk('작성 안내에 where 예가 있고 사건 조치, 사다리 진단이 그 안내를 씀', /where:\{stale:true, restaleNo:2\}/.test(rs.EVENT_NOTE) && ['orch-agent.js', 'orch-ladder.js'].every(f => /orch-recursig'\)\.EVENT_NOTE/.test(rd(f)))); }

// 개선안 20261212213934_INC: 한글, 공백이 든 사건 서명 규칙(20261210_202327_R12_ALL 'R12|S13|U21|대상 어긋남')
{ const s = rs.norm({ rules: ['R12|S13|U21|대상 어긋남'] });
  chk('한글 규칙 = rules 1개, unparsed 없음, broad 아님', s && s.rules.length === 1 && s.rules[0] === 'R12|S13|U21|대상 어긋남' && !('unparsed' in s) && !('broad' in s), JSON.stringify(s));
  const incs = [{ rule: 'R12', sig: 'R12|S13|U21|대상 어긋남|20261212213934_INC|1797000000000', ms: 5000 }, { rule: 'R12', sig: 'R12|S13|U21|게이트 시험|20261211080113_INC|1797000000001', ms: 5000 }];
  const h = rs.hits({ rules: ['R12|S13|U21|대상 어긋남'] }, { incidents: incs, events: [], sinceMs: 0 });
  chk('sig 대상 어긋남 사건 1건 셈, 게이트 시험 사건은 세지 않음', h.n === 1 && h.rules['R12|S13|U21|대상 어긋남'] === 1 && h.items.length === 1, JSON.stringify(h));
  const u = rs.norm({ rules: ['U21 다시 남'], funcs: ['orch-usercheck.js:applyFailCause'] });
  chk("'U21 다시 남' = rules 0개, unparsed 1개(원문)", u && u.rules.length === 0 && u.unparsed && u.unparsed.length === 1 && u.unparsed[0] === 'U21 다시 남', JSON.stringify(u));
  chk('읽지 못한 규칙만 있는 서명 = null(셈 0)', rs.norm({ rules: ['U21 다시 남'] }) === null);
  chk('빈 칸, 줄바꿈 든 규칙은 버리고 unparsed', (() => { const z = rs.norm({ rules: ['R12||x', 'R12|a\nb', 'R14'] }); return z.rules.join() === 'R14' && z.unparsed.length === 2; })());
  chk('넓은 조건 판정 그대로(R12|S13 = broad)', (rs.norm({ rules: ['R12|S13'] }).broad || []).join() === 'rule:R12|S13'); }
// 7) 개선안 20261214231131_SELF(L4 원장 20261213190743_VISION 단계 1): 20261211160454_SELF 조건 원문 2개(.vibe/logs/2026-12-11T15-57-16_claude_orch.log:244)
//    종전 저장값 {type: selfcheck.autoapply} 1개가 반영 시도 46줄 전부를 셈. 지금은 세지 않고 unparsed 로 남아야 함
{ const A = "selfcheck.autoapply ok true 이고 title 에 '와 같음' 또는 '기존 안과 같음'"; const B = 'selfcheck.autoapply ok true 이고 같은 selfKey FU|<부모 id> 안이 앞서 applied';
  const F = [{ file: 'orch-improve.js', fn: 'similarOpen' }, { file: 'orch-improve.js', fn: 'add' }, { file: 'orch-history.js', fn: 'fixKindOf' }, { file: 'orch-history.js', fn: 'fixKindOfProposal' }];
  const s = rs.norm({ rules: [], funcs: F, events: [A, B] });
  chk('20261211160454_SELF 조건 원문 2개 = events 0개, unparsed 2개(원문)', s && s.events.length === 0 && s.unparsed && s.unparsed.length === 2 && s.unparsed[0] === A && s.unparsed[1] === B, JSON.stringify(s));
  const auto = [1, 2, 3].map(i => ({ ms: 1797000000000 + i, type: 'selfcheck.autoapply', ok: true, title: '반영 시도' }));
  chk('그 서명으로 selfcheck.autoapply 3줄 = 0건', rs.hits(s, { incidents: [], events: auto, sinceMs: 0 }).n === 0); }

// 8) 개선안 20261217011611_INC: 이벤트 조건이 있는 서명의 R12|S13|U숫자 = 증상 규칙(셈 제외, symptom 표시). 표본 = 20261216020317_INC 서명, U49 사건 7건(20261216_234913_R12_ALL_2 ~ 234915)
{ const SIG = { rules: ['R12|S13|U49'], events: [{ type: 'selfcheck', where: { stale: true, staleWhy: 'plan_state.json' } }] };
  const T = 1797000000000; const since = T; const now = T + 100000;
  const u49 = [0, 1, 2, 3, 4, 5, 6].map(i => ({ id: `20261216_23491${3 + (i % 3)}_R12_ALL_${i}`, rule: 'R12', sig: 'R12|S13|U49|x', ms: T + 1000 + i, detail: 'U49 다른 원인' }));
  const other = { ms: T + 2000, type: 'selfcheck', stale: true, staleWhy: 'tools/Docs/make_docs.py', restaleNo: 1 };
  const evFirst = { ms: T - 200000, type: 'chain.start', screen: 'X' };
  const h0 = rs.hits(SIG, { incidents: u49, events: [evFirst, other], sinceMs: since, nowMs: now });
  chk('U49 사건 7건 + staleWhy make_docs.py 줄 = n0, recur false, symptom rule:R12|S13|U49', h0.n === 0 && h0.recur === false && !h0.rules['R12|S13|U49'] && (h0.symptom || []).join() === 'rule:R12|S13|U49', JSON.stringify(h0));
  const ps = [1, 2, 3].map(i => ({ ms: T + 3000 + i, type: 'selfcheck', stale: true, staleWhy: 'plan_state.json 변경' }));
  const h1 = rs.hits(SIG, { incidents: u49, events: [evFirst, other].concat(ps), sinceMs: since, nowMs: now });
  chk('plan_state.json 줄 효력 뒤 3건, 기준 0건 = n3, base0, recur true', h1.n === 3 && h1.base === 0 && h1.recur === true && h1.events === 3, JSON.stringify(h1));
  const h2 = rs.hits({ rules: ['R12|S13|U49'] }, { incidents: u49, events: [], sinceMs: since, nowMs: now });
  chk('이벤트 조건 없는 R12|S13|U49 서명 = U49 사건 7건 셈(종전), symptom 없음', h2.n === 7 && h2.rules['R12|S13|U49'] === 7 && !('symptom' in h2), JSON.stringify(h2));
  const h3 = rs.hits({ rules: ['R12|S13|U49|x'], events: SIG.events }, { incidents: u49, events: [evFirst, other], sinceMs: since, nowMs: now });
  chk('넷째 칸 있는 규칙(R12|S13|U49|x)은 이벤트 조건과 함께여도 셈(7건)', h3.n === 7 && !('symptom' in h3), JSON.stringify(h3));
  const h4 = rs.hits({ rules: ['R12|S13|U49'], events: [{ type: 'incident' }] }, { incidents: u49, events: [], sinceMs: since, nowMs: now });
  chk('넓은 이벤트 조건(incident)뿐이면 증상 처리 안 함(U49 7건 셈)', h4.n === 7 && !('symptom' in h4), JSON.stringify(h4)); }

// 9) 개선안 20261217112232_INC: selfcheck.autoapply where 칸이 ok, status 뿐이면 넓은 조건. 표본 = 20261217043754_INC 서명, 효력 뒤 원인 부류 '검증' 실패 3줄, 게이트 시험 사건 0건
{ const T = 1797100000000; const since = T; const now = T + 100000;
  const SIG = { rules: ['R12|S13|U21|게이트 시험'], events: [{ type: 'selfcheck.autoapply', noRunId: false, running: false, where: { ok: false, status: 'apply-failed' } }] };
  const fails = [1, 2, 3].map(i => ({ ms: T + 1000 + i, type: 'selfcheck.autoapply', ok: false, status: 'apply-failed', id: `P${i}`, cause: '검증' }));
  const other = { id: '20261217_100000_R12_ALL', rule: 'R12', sig: 'R12|S13|U21|대상 어긋남|x|1', ms: T + 2000 };
  const h = rs.hits(SIG, { incidents: [other], events: [{ ms: T - 200000, type: 'chain.start', screen: 'X' }].concat(fails), sinceMs: since, nowMs: now });
  chk("'검증' 실패 3줄 + 게이트 시험 사건 0건 = n0, recur false, broad event:selfcheck.autoapply", h.n === 0 && h.recur === false && (h.broad || []).join() === 'event:selfcheck.autoapply' && !h.unmeasured, JSON.stringify(h));
  chk('where {ok:false} 만 있어도 broad', (rs.norm({ events: [{ type: 'selfcheck.autoapply', where: { ok: false } }] }).broad || []).join() === 'event:selfcheck.autoapply');
  chk('where 없는 selfcheck.autoapply 는 종전대로 broad 아님', !('broad' in rs.norm({ events: [{ type: 'selfcheck.autoapply' }] })));
  const n2 = rs.norm({ events: [{ type: 'selfcheck.autoapply', where: { ok: false, status: 'apply-failed', id: 'X' } }] });
  chk("where {ok:false,status:'apply-failed',id:'X'} 는 broad 아님", n2 && !('broad' in n2), JSON.stringify(n2));
  const h2 = rs.hits({ events: [{ type: 'selfcheck.autoapply', where: { ok: false, status: 'apply-failed', id: 'P2' } }] }, { incidents: [], events: fails, sinceMs: since, nowMs: now });
  chk('id 칸이 있는 조건은 그대로 셈(P2 1건)', h2.n === 1 && h2.events === 1, JSON.stringify(h2));
  const gi = { id: '20261217_100100_R12_ALL', rule: 'R12', sig: 'R12|S13|U21|게이트 시험|y|1', ms: T + 3000 };
  const h3 = rs.hits(SIG, { incidents: [other, gi], events: fails, sinceMs: since, nowMs: now });
  chk('게이트 시험 사건 1건 = 규칙으로 1건 셈', h3.n === 1 && h3.rules['R12|S13|U21|게이트 시험'] === 1 && h3.events === 0, JSON.stringify(h3)); }

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
