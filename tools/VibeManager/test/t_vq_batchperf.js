// 2026-12-04 사용자 'BATCH JOB 에 대한 속도 개선 중에는 검증 쿼리 자동 회신 카드가 불필요' 시험
//   BATCH 실행 로그 회신, BATCH JOB 속도 개선 글이고 검증 쿼리 결과 줄(VQ|)이 없으면 자동 회신 없이 AI 로(prepare = null)
//   사용: node test/t_vq_batchperf.js <VibeManager 폴더>
'use strict';
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const v = require(path.join(dir, 'vq-route'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); if (!c) ok = false; };
const cases = [
  ['결과 회신 합니다.\n\n\n===== START BATCH_PR_SCP_XLS_PSI_GLOBAL_20261204_1613\nORA-30926', true],
  ['BATCH JOB 속도 개선 결과 회신', true],
  ['결과 회신\nVQ|A|1\n===== START BATCH_X', false],
  ['SSP0045 검증 쿼리 결과 회신\nVQ|x', false],
  ['ORA-00904 회신', false],
];
for (const [t, e] of cases) chk(`BATCH 속도 개선 판별 ${e ? '건너뜀' : '자동 회신'}: ${t.split('\n')[0].slice(0, 24)}`, v.batchPerf(t) === e, v.batchPerf(t));
v.prepare({}, { root: 'x' }, '', '결과 회신 합니다.\n===== START BATCH_A').then(r => {
  chk('BATCH 실행 로그 회신 = 자동 회신 없음(prepare null, python 안 띄움)', r === null, r);
  console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
});
