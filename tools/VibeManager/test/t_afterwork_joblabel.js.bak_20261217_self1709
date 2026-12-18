// 2026-12-03 개선안 20261202141410_VISION 시험: 작업 목록 끝 보고를 화면 결과로 요약
//   전: '작업 목록 X 끝(done · 실패 1)' → 후: '끝(실패 1/1)' · 섞임 '끝(성공 2, 실패 1 / 3)' · 전부 성공 '끝(성공 3/3)' · 취소 '끝(취소)'
//   job.status 영어 코드(done 등)는 문장에 들어가지 않음
//   사용: node test/t_afterwork_joblabel.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (!c) ok = false; };
const aw = require(path.join(dir, 'orch-afterwork'));
const lab = 'CheckList 전체기능 재점검';
const t = (status, counts) => aw.topicOf([{ type: 'job.end', label: lab, status, counts }]);
const allFail = t('done', { fail: 1 });
chk('전부 실패 = 끝(실패 1/1)', allFail.includes(`작업 목록 ${lab} 끝(실패 1/1)`), allFail);
const mixed = t('done', { done: 2, fail: 1 });
chk('섞임 = 끝(성공 2, 실패 1 / 3)', mixed.includes('끝(성공 2, 실패 1 / 3)'), mixed);
const allOk = t('done', { done: 2, warn: 1 });
chk('전부 성공(경고 포함) = 끝(성공 3/3)', allOk.includes('끝(성공 3/3)'), allOk);
const cancel = t('stopped', { done: 1, cancel: 2 });
chk('취소 = 끝(취소)', cancel.includes('끝(취소)'), cancel);
const cancelAll = t('done', { cancel: 2 });
chk('화면 전부 중지 = 끝(취소)', cancelAll.includes('끝(취소)'), cancelAll);
const other = t('done', { done: 1, hold: 1, skip: 1 });
chk('확인 필요·건너뜀 = 따로 셈', other.includes('끝(성공 1, 사람 확인 필요 1, 건너뜀 1 / 3)'), other);
chk('영어 상태 코드 없음', ![allFail, mixed, allOk, cancel, other].some(s => /\b(done|stopped)\b/.test(s)));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
