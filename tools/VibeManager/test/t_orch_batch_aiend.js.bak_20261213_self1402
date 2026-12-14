// 2026-12-03 사용자 지시: BATCH JOB 에서 Claude 가 끝난 항목은 시간을 계속 세지 않고 끝난 시각까지 소요만 표기('AI 끝, 게이트 대기')
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : x); if (!c) ok = false; };
const B = require(path.join(dir, 'orch-batch'));
const t0 = Date.now() - 40 * 60000; // 승인 40분 전
const run = { status: 'applying', autoMs: t0, applyStartMs: t0 + 30 * 60000, history: [] };
const a = B.timesOf(run, run, '', Date.now());
chk('① AI 실행 중 = AI 가 고치는 중, 시간 셈', a.step === 'AI 가 고치는 중' && !a.fixed && a.sec >= 2399, JSON.stringify(a));
const fin = Object.assign({}, run, { aiEndMs: t0 + 36 * 60000 });
const b1 = B.timesOf(fin, fin, '', Date.now()); const b2 = B.timesOf(fin, fin, '', Date.now() + 600000);
chk('② AI 끝 = AI 끝, 게이트 대기 · 고정', b1.step === 'AI 끝, 게이트 대기' && b1.fixed === true, JSON.stringify(b1));
chk('② 소요 = 끝난 시각 - 시작(36분), 10분 뒤에도 같음', b1.sec === 2160 && b2.sec === 2160, `${b1.sec} / ${b2.sec}`);
const again = Object.assign({}, fin, { applyStartMs: t0 + 37 * 60000 }); // 다시 반영 시작(재시도) = 앞 AI 끝 시각 무시
chk('③ 재시도 반영 시작 뒤 = 다시 AI 가 고치는 중', B.timesOf(again, again, '', Date.now()).step === 'AI 가 고치는 중');
const html = require(path.join(dir, 'orchestra')).html({ root: 'C:/x', vibeDir: 'C:/x/.vibe', extDir: dir, language: 'ko' }, { tab: '' });
chk('④ 화면 = fixed 면 경과 시각을 세지 않음(bjT0 0)', /function bjT0\(r,now\)\{ if\(!\(r\.start>0\)\|\|r\.fixed\) return 0;/.test(html));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
