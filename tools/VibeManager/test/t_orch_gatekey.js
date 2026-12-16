// 개선안 20261205112606_SELF: 게이트 반영 전후 비교(gateKey, gateNewBad)에서 시험 소요 초 값을 지움.
//   초 값만 다른 t_packs.js 실패 문장은 새 실패가 아니고, 실패 건수와 실패 줄이 늘거나 실패 팩 이름이 다르면 새 실패로 남는지 확인. 사용: node test/t_orch_gatekey.js <VibeManager 폴더>
const Module = require('module'); const path = require('path');
const orig = Module._load; Module._load = function (r, ...a) { return r === 'vscode' ? new Proxy({}, { get: () => function () { } }) : orig.call(this, r, ...a); };
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const { _gateKey: gateKey, _gateNewBad: gateNewBad } = require(path.join(dir, 'orch-improve'));
const line = (name, axis, sec) => `FAIL R1 팩 ${name}(${axis}) selftest 종료 코드 0 ${sec}s 오류 축 ${axis} 팩 이름 다름(${name})`;
const T = (fail, lines) => `S2 t_packs.js 실패: exit 1 · PASS 20 · FAIL ${fail} · ${lines.join(' / ')}`;
const G = t => ({ detail: [t], detailKeys: ['S2|t_packs.js'], keyText: [t] });
const pre = T(2, [line('powerbuilder', 'asisLang', '0.1'), line('sp-first', 'devMode', '1.9')]);
const postSec = T(2, [line('powerbuilder', 'asisLang', '0.3'), line('sp-first', 'devMode', '12.4')]);
chk('1 초 값만 다른 문장 gateKey 같음', gateKey(pre) === gateKey(postSec), gateKey(postSec));
chk('2 초 값만 다름 = 새 실패 0건', gateNewBad(G(pre), G(postSec)).length === 0, JSON.stringify(gateNewBad(G(pre), G(postSec))));
chk('3 키 없는 결과(detail 만)도 새 실패 0건', gateNewBad({ detail: [pre] }, { detail: [postSec] }).length === 0);
const postMore = T(3, [line('powerbuilder', 'asisLang', '0.2'), line('sp-first', 'devMode', '2.0'), line('express-mssql', 'tobeBe', '0.4')]);
chk('4 실패 건수와 실패 줄이 늘면(FAIL 2 → FAIL 3) 새 실패', gateNewBad(G(pre), G(postMore)).length === 1);
const postName = T(2, [line('powerbuilder', 'asisLang', '0.1'), line('db-first', 'devMode', '1.9')]);
chk('5 실패 팩 이름이 다르면 새 실패', gateNewBad(G(pre), G(postName)).length === 1);
chk('6 ms, 초 표기도 N초', gateKey('a 120ms b 2.5초 c 3 초') === gateKey('a 80ms b 0.4초 c 11 초'), gateKey('a 120ms b 2.5초 c 3 초'));
chk('7 파일 이름, 단어 안 숫자는 그대로(t_s2s.js, S2s, v1.2s)', gateKey('t_s2s.js S2s v1.2s') === 't_s2s.js S2s v1.2s', gateKey('t_s2s.js S2s v1.2s'));
chk('8 종전 동작 유지(PASS, FAIL 건수 · 줄 번호)', gateKey('S1 a.js: PASS 3 · FAIL 1 · 169, 170줄') === gateKey('S1 a.js: PASS 4 · FAIL 2 · 174줄'));
// 개선안 20261205120126_SELF: 300자에서 잘린 문장. 초 값 자릿수(0.9s, 10.1s)가 다르면 잘리는 위치가 밀림
const cut = t => t.slice(0, 300);
const three = s => T(3, [line('powerbuilder', 'asisLang', s), line('sp-first', 'devMode', s), line('express-mssql', 'tobeBe', s)]);
const c1 = cut(three('0.9')), c2 = cut(three('10.1'));
chk('9 시험 자료가 300자에서 잘리고 gateKey 문장이 다름', c1.length === 300 && c2.length === 300 && three('0.9').length > 300 && gateKey(c1) !== gateKey(c2));
chk('10 잘린 문장, 초 값 0.9s 와 10.1s = 새 실패 0건(앞뒤 바꿔도 같음)', gateNewBad(G(c1), G(c2)).length === 0 && gateNewBad(G(c2), G(c1)).length === 0, `새 실패 ${gateNewBad(G(c1), G(c2)).length}건`);
chk('11 키 없는 결과(detail 만)도 새 실패 0건', gateNewBad({ detail: [c1] }, { detail: [c2] }).length === 0);
const eng = t => ({ detail: [cut(`G-ENG ${t}`)], detailKeys: [], keyText: [] });
chk('12 키 없는 항목(G-ENG)도 새 실패 0건', gateNewBad(eng(three('0.9')), eng(three('10.1'))).length === 0);
const badAt = [];
for (let n = 0; n < 130; n++) { const pad = 'x'.repeat(n) + ' '; const a = G(cut(pad + three('0.9'))), b = G(cut(pad + three('10.1'))); if (gateNewBad(a, b).length || gateNewBad(b, a).length) badAt.push(n); }
chk('13 잘리는 자리 130곳(숫자, 건수, 단어 중간) 새 실패 0건', badAt.length === 0, badAt.length ? `어긋난 자리 ${badAt.length}곳: ${badAt.join(',')}` : '');
chk('14 잘린 문장이라도 앞쪽 실패 팩 이름이 다르면 새 실패', gateNewBad(G(c1), G(cut(three('10.1').replace(/sp-first/g, 'db-first')))).length === 1);
const two = T(2, [line('powerbuilder', 'asisLang', '0.9'), line('sp-first', 'devMode', '0.9')]);
chk('15 안 잘린 문장(실패 2줄)에 실패가 더해져 잘리면 새 실패', two.length < 300 && gateNewBad(G(two), G(c2)).length === 1);
chk('16 잘린 문장과 안 자른 같은 문장은 같은 실패', gateNewBad(G(c1), G(three('10.1'))).length === 0);
chk('17 300자보다 짧은 문장은 앞부분만 같아도 새 실패', gateNewBad(G(two), G(`${two} 추가`)).length === 1);
chk('18 빈칸 없는 긴 문장도 내용이 다르면 새 실패', gateNewBad(G(cut(`S2 ${'a'.repeat(400)}`)), G(cut(`S2 ${'b'.repeat(400)}`))).length === 1);
// 2026-12-14 사용자 지시 '반영 전후 비교 수정': 실행마다 바뀌는 개선안 번호, 사건 번호, 시각. 문장 = 12-14 t_orch_agent.js 되돌림 기록
const A = (id1, id2, fail, o) => `S2 t_orch_agent.js 실패: exit 1 · PASS 63 · FAIL ${fail} · FAIL ${(o && o.name) || '자동 반영 기준 밖 개선안 = 승인 대기'} · 사용자 확인 필요 Claude 조치 중단, 개선안 올림 · 원인 engine: sort_check.py:1 정렬 키 비교 결함 · 개선안 등록 ${id1}(승인 대기) / FAIL 같은 제목 2번 = 1건, 사건은 해결 그대로 Claude 조치 완료 · 원인 engine: c · 조치 중 나온 추가 항목 1건 등록(BATCH JOB 마무리 뒤 일괄): ${id2} / FAIL (마) 조치가 도는 중 되살리기`;
const a1 = A('20261214052603_INC', '20261214052605_INC', 3), a2 = A('20261214061020_INC', '20261214061022_INC_2', 3);
const K = (a, b) => gateNewBad(G(a), G(b)).length;
chk('19 개선안 번호만 다른 잘린 문장 = 새 실패 0건(앞뒤 바꿔도 같음)', a1.length > 300 && K(cut(a1), cut(a2)) === 0 && K(cut(a2), cut(a1)) === 0);
chk('20 안 잘린 문장, 키 없는 결과도 새 실패 0건', K(a1, a2) === 0 && gateNewBad({ detail: [cut(a1)] }, { detail: [cut(a2)] }).length === 0);
chk('21 문장은 같고 FAIL 3 → 4 = 새 실패(늘어난 실패가 300자 뒤), 4 → 3 은 0건', K(cut(a1), cut(A('20261214061020_INC', '20261214061022_INC', 4))) === 1 && K(cut(A('20261214061020_INC', '20261214061022_INC', 4)), cut(a1)) === 0);
chk('22 번호가 달라도 실패 이름이 다르면 새 실패', K(cut(a1), cut(A('20261214061020_INC', '20261214061022_INC', 3, { name: '자동 반영 기준 안 개선안 = 바로 반영' }))) === 1);
const s2 = t => `S2 t_x.js 실패: exit 1 · PASS 1 · FAIL 1 · FAIL 상태 ${t}`;
chk('23 사건 번호, 시각만 다르면 같은 실패', K(s2('20261214_061718_R12_ALL at 2026-12-14T06:23:26+09:00'), s2('20261214_071910_R12_ALL at 2026-12-14T07:01:02+09:00')) === 0);
chk('24 사건 규칙, 번호 종류가 다르면 새 실패', K(s2('20261214_061718_R12_ALL'), s2('20261214_061718_R7_ALL')) === 1 && K(s2('20261214061020_INC'), s2('20261214061020_SELF')) === 1);
chk('25 시험 밖 항목은 번호를 그대로 비교', gateKey('S8 20261214061020_INC 재발') !== gateKey('S8 20261214052603_INC 재발'));
chk('26 반영 전에 통과한 시험의 실패 = 새 실패', gateNewBad({ detail: [], detailKeys: [], keyText: [] }, G(cut(a1))).length === 1);
// 개선안 20261212215625_SELF: 실행마다 바뀌는 값을 같은 코드로 두 번 돌린 문장(a, b)의 차이로 찾음
const { _sameByRerun: same } = require(path.join(dir, 'orch-improve'));
const a3 = A('20261214071020_INC', '20261214071022_INC', 3);
chk('27 개선안 번호만 다른 3개(안 잘림) = 같은 실패', same(a1, a2, a3) === true);
const s3 = (pid, tmp, o) => `S2 t_x.js 실패: exit 1 · PASS 1 · FAIL ${(o && o.fail) || 2} · FAIL ${(o && o.name) || '잠금 파일'} pid=${pid} 폴더 C:/Temp/vm-${tmp}/lock.json 남음 / FAIL 둘째 확인`;
const p1 = s3(4120, 88121), p2 = s3(15332, 90233), p3 = s3(972, 91004);
chk('28 프로세스 번호, 임시 폴더 번호만 다른 3개 = 같은 실패(gateNewBad 만으로는 새 실패)', K(p1, p2) === 1 && same(p1, p2, p3) === true);
chk('29 FAIL 건수 3 → 4 = 새 실패', same(a1, A('20261214061020_INC', '20261214061022_INC', 4), A('20261214071020_INC', '20261214071022_INC', 4)) === false && same(p1, s3(15332, 90233, { fail: 3 }), s3(972, 91004, { fail: 3 })) === false);
chk('30 실패 이름이 다름 = 새 실패', same(p1, s3(15332, 90233, { name: '기록 파일' }), s3(972, 91004, { name: '기록 파일' })) === false);
chk('31 a 와 b 는 같고 pre 만 숫자가 다름(안이 바꾼 값) = 새 실패', same(p1, p2, p2) === false && same(p1, s3(15332, 88122), s3(972, 88122)) === false);
chk('32 300자에서 잘린 개선안 번호 문장 = 같은 실패', same(cut(a1), cut(a2), cut(a3)) === true);
const long = (pid, tail) => `${s3(pid, pid * 7)} ${'확인 '.repeat(40)}끝 ${tail || '마지막'} ${'뒤 '.repeat(60)}`;
const badCut = []; for (let n = 0; n < 130; n++) { const t = pid => cut(`S2 t_x.js 실패: ${'x'.repeat(n)} ${long(pid).slice(4)}`); if (!same(t(9), t(15332), t(972))) badCut.push(n); }
chk('33 자릿수가 달라 잘리는 자리가 밀려도 같은 실패(자리 130곳)', badCut.length === 0, badCut.join(','));
chk('34 잘린 문장 앞쪽 실패 이름이 다르면 새 실패', same(cut(a1), cut(A('20261214061020_INC', '20261214061022_INC', 3, { name: '다른 확인' })), cut(A('20261214071020_INC', '20261214071022_INC', 3, { name: '다른 확인' }))) === false);
chk('35 안 잘린 반영 전 문장에 실패 줄이 더해지면 새 실패', same(p1, `${p2} / FAIL 셋째`, `${p3} / FAIL 셋째`) === false && same(p1, cut(long(15332)), cut(long(972))) === false);
chk('36 반영 전 문장이나 다시 돌린 문장이 없으면 새 실패', same('', p2, p3) === false && same(p1, p2, '') === false && same(undefined, p2, p3) === false);
// 개선안 20261212152828_SELF: run_all.js 가 실패 줄을 200자에서 자르고 ' / ' 로 다음 줄을 붙임. 초 값 자릿수(0.9s, 10.1s)가 바뀌면 잘리는 위치가 밀려 문장 가운데가 달라짐
const longL = sec => `FAIL R2 팩 긴이름(asisLang) selftest 종료 코드 0 ${sec}s ${'설명 '.repeat(80)}`.slice(0, 200);
const L2 = (sec, o) => T(2, [longL(sec), `FAIL ${(o && o.name) || '둘째 확인'} ${sec}s`]);
const m1 = L2('0.9'), m2 = L2('10.1');
chk('37 200자에서 잘린 실패 줄 뒤에 다른 줄(300자 안), 0.9s 와 10.1s = 새 실패 0건(앞뒤 바꿔도 같음)', m1.length < 300 && longL('0.9').length === 200 && K(m1, m2) === 0 && K(m2, m1) === 0 && gateNewBad({ detail: [m1] }, { detail: [m2] }).length === 0, `${m1.length}자, 새 실패 ${K(m1, m2)}건`);
const L3 = (sec, o) => T(3, [longL(sec), `FAIL ${(o && o.name) || '둘째 확인'} ${sec}s ${'뒤 '.repeat(20)}`, `FAIL 셋째 ${sec}s ${'끝 '.repeat(30)}`]);
chk('38 200자에서 잘린 줄 뒤에 줄이 붙고 300자에서도 잘림, 0.9s 와 10.1s = 새 실패 0건', L3('0.9').length > 300 && K(cut(L3('0.9')), cut(L3('10.1'))) === 0 && K(cut(L3('10.1')), cut(L3('0.9'))) === 0, `새 실패 ${K(cut(L3('0.9')), cut(L3('10.1')))}건`);
chk('39 잘린 줄은 같고 뒤 줄 실패 이름이 다르면 새 실패', K(m1, L2('10.1', { name: '다른 확인' })) === 1 && K(cut(L3('0.9')), cut(L3('10.1', { name: '다른 확인' }))) === 1);
chk('40 잘린 줄 앞부분이 다르면 새 실패', K(m1, m2.replace('긴이름', '짧은이름')) === 1);
chk('41 반영 전 2줄, 반영 뒤 같은 2줄에 줄이 더 붙으면 새 실패', K(m1, `${m2} / FAIL 셋째`) === 1);
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
