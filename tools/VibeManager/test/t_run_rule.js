// 2026-12-18 개선안 20261217175805_SELF: run-rule.js NOTE 문구 시험
//   NOTE 에 한국어 문장 구('한국어로 씀'), 진행 문장 구('도구 호출 사이에 쓰는 한 줄 진행 문장')가 빠지면 FAIL
//   noteFor(text) 가 NOTE 를 앞에 두고, 속도 낱말이 있을 때만 PERF_NOTE 를 붙이는지 함께 확인
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const R = require(path.join(dir, 'run-rule'));

chk('① NOTE 문자열', typeof R.NOTE === 'string' && R.NOTE.length > 0, `길이 ${String(R.NOTE || '').length}`);
chk('② 한국어 문장 구', R.NOTE.includes('답변, 진행 보고, 알림 문장은 한국어로 씀'));
chk('③ 진행 문장 구', R.NOTE.includes('도구 호출 사이에 쓰는 한 줄 진행 문장') && R.NOTE.includes('도 한국어로 씀'));
chk('④ 한국어 구가 맨 앞', R.NOTE.indexOf('한국어로 씀') >= 0 && R.NOTE.indexOf('한국어로 씀') < R.NOTE.indexOf('[실행 룰 A-13'));
chk('⑤ A-13 본문 18) 까지 있음', R.NOTE.includes('[실행 룰 A-13') && R.NOTE.includes('18) '));
const plain = R.noteFor('SCP0031 CheckList 보완');
chk('⑥ 속도 낱말 없음 = NOTE 만', plain === R.NOTE);
const perf = R.noteFor('SCP0031 조회 속도 개선');
chk('⑦ 속도 낱말 있음 = NOTE 뒤 PERF_NOTE', perf.startsWith(R.NOTE) && perf.endsWith(R.PERF_NOTE));
chk('⑧ 빈 글 = NOTE 만', R.noteFor() === R.NOTE && R.perfNote(null) === '');

console.log(ok ? 'ALL OK' : 'SOME FAIL');
process.exit(ok ? 0 : 1);
