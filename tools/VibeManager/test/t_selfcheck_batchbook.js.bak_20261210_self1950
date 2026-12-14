// 2026-12-10 사용자 지시 'AI 작업이 이어지는 동안 배치 점검이 밀리는 구조': 실행 단계 배치 점검이 에이전트 쉼 조건과 무관하게 50초마다 도는지 원문 시험
//   실례 = 12-10 다시 로드 뒤 24분 만에 첫 배치 점검(autoApplyNext 안, 에이전트 쉼일 때만 호출)
'use strict';
const path = require('path'); const fs = require('fs');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : String(x || '').slice(0, 300)); if (!c) ok = false; };
const src = fs.readFileSync(path.join(dir, 'orch-selfcheck.js'), 'utf8');
const i = src.indexOf("lastBatchBook = Date.now()"); const k = src.indexOf("const ag0 = mod('orch-agent')");
chk('배치 실행 단계 점검 블록 있음', i > 0);
chk('에이전트 쉼 확인(orch-agent kick) 앞에 있음', i > 0 && k > 0 && i < k, `i=${i} k=${k}`);
const blk = i > 0 ? src.slice(src.lastIndexOf('if (!applying)', i), src.indexOf('\n', i) > 0 ? src.indexOf("errlog.note('orch-selfcheck', 'batchBook'", i) + 60 : i) : '';
chk('run 단계, 50초 간격 조건', /phase === 'run'/.test(blk) && /lastBatchBook >= 50000/.test(blk), blk);
chk('에이전트 없이(agent: null), 체인 시작 없이(chainNext: false) 장부만', /agent: null/.test(blk) && /chainNext: false/.test(blk), blk);
chk('반영 중(applying)에는 돌지 않음', /^if \(!applying\)/.test(blk), blk.slice(0, 80));
chk('문법 확인 = require 성공', (() => { try { require(path.join(dir, 'orch-selfcheck.js')); return true; } catch (e) { return String(e); } })() === true);
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
