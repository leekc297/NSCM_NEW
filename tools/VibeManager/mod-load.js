// vm-hot: plain
// 개선안 20261218040529_SELF(2026-12-18): 옛 판 의존 모듈 확인을 orch-selfcheck mod() 밖 모듈 불러오기에도 적용.
//   12-18 03:05 orch-userrule.js:102 'require(...).feBeAlt is not a function'. 확인은 orch-selfcheck mod() 에만 있었고
//   다른 모듈 mod() 가 먼저 require 하면 새 판 파일이 옛 판 의존 모듈을 붙잡음.
//   load(caller, n, dir) = orch-selfcheck 가 이미 불러져 있을 때만 그 모듈의 coldLoadWait 로 확인. 걸리면 errlog 1회, null.
//   엔진 프로세스처럼 orch-selfcheck 가 없으면 확인 없이 require.
'use strict';
const path = require('path');
let errlog = { note() { return null; } }; try { errlog = require('./orch-errlog'); } catch { /* 오류 기록 모듈 없음 */ }
const noted = new Set();
function selfcheck() {
  let key = ''; try { key = require.resolve('./orch-selfcheck'); } catch { return null; }
  const m = require.cache[key]; const ex = m && m.exports;
  return ex && typeof ex.coldLoadWait === 'function' ? ex : null;
}
/** 모듈 불러오기. caller = 오류 기록 이름, n = 모듈 이름, dir = 시험용 폴더 */
function load(caller, n, dir) {
  const sc = selfcheck();
  if (sc) {
    let why = ''; try { why = sc.coldLoadWait(n, dir); } catch (e) { errlog.note(caller, `coldLoadWait ${n}`, e); }
    if (why) { if (!noted.has(why)) { noted.add(why); errlog.note(caller, `require ${n}`, new Error(why)); } return null; }
  }
  try { return dir ? require(path.join(dir, n)) : require(`./${n}`); } catch (e) { errlog.note(caller, `require ${n}`, e); return null; }
}
module.exports = { load };
