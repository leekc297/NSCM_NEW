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

console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
