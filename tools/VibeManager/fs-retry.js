// 파일 쓰기 재시도(2026-11-26): Windows 에서 다른 프로세스(백신, 편집기, 다른 세션)가 파일을 잠깐 잡으면 writeFileSync 가 UNKNOWN, EBUSY, EPERM, EACCES 로 실패한다.
//   실측 vm_errors.jsonl 11-25 16:19 ~ 11-26 16:19: CHANGELOG.md 8건, WORKLOG.md 6건, digest.json 3건, step_stats.json 1건(모두 UNKNOWN open).
//   같은 쓰기를 250ms 간격으로 최대 6번 다시 한다(최대 1.5초 대기, 동기). 다른 오류 코드나 마지막 시도 실패는 그대로 던진다
const fs = require('fs');
const RETRY = new Set(['UNKNOWN', 'EBUSY', 'EPERM', 'EACCES']);
const sleep = ms => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { const t = Date.now() + ms; while (Date.now() < t) { /* 대기 */ } } };
// 2026-11-26 개선안 20261126190705_SELF: 재시도 끝 실패는 오류에 e.retry = { tries, ms } 를 붙여 던짐. orch-errlog.note 가 retry 필드로 남김(서명, 건수는 그대로)
const mark = (e, i, t0) => { try { if (e && typeof e === 'object' && RETRY.has(e.code)) e.retry = { tries: i, ms: Date.now() - t0 }; } catch { /* 고정 객체 */ } return e; };
function writeFileSyncRetry(file, data, opts, tries = 6, gapMs = 250) {
  const t0 = Date.now();
  for (let i = 1; ; i++) {
    try { return fs.writeFileSync(file, data, opts); }
    catch (e) { if (i >= tries || !RETRY.has(e && e.code)) throw mark(e, i, t0); sleep(gapMs); }
  }
}
/** 임시 파일 바꾸기도 같은 이유(대상 파일을 다른 프로세스가 잡음)로 EPERM, EBUSY 가 남. 같은 방식으로 다시 시도 */
function renameSyncRetry(from, to, tries = 6, gapMs = 250) {
  const t0 = Date.now();
  for (let i = 1; ; i++) {
    try { return fs.renameSync(from, to); }
    catch (e) { if (i >= tries || !RETRY.has(e && e.code)) throw mark(e, i, t0); sleep(gapMs); }
  }
}
/** 2026-12-01 개선안 20261130235424_SELF: 대상 파일을 제자리에서 덮어쓰지 않고 같은 폴더 <file>.<pid>.t 에 쓴 뒤 바꿈.
 *  바꾸기가 끝까지 실패하면 대상에 1번 직접 씀(대기 추가 없음). 그래도 실패하면 e.retry 를 붙여 던짐. 임시 파일은 성공, 실패와 관계없이 지움 */
function writeFileAtomic(file, data, opts) {
  const tmp = `${file}.${process.pid}.t`; const t0 = Date.now();
  try {
    writeFileSyncRetry(tmp, data, opts);
    try { renameSyncRetry(tmp, file); }
    catch (e) {
      const tries = ((e && e.retry && e.retry.tries) || 1) + 1;
      try { fs.writeFileSync(file, data, opts); } catch (e2) { throw mark(e2, tries, t0); }
    }
  } finally { try { fs.unlinkSync(tmp); } catch { /* 바꾸기 성공 = 임시 파일 없음 */ } }
}
/** 개선안 20261215023414_SELF: 반영 전 사본, 되돌리기의 복사도 UNKNOWN copyfile 로 1번에 실패함(12-14 13:32 workbench.js 복원 실패). 같은 방식으로 다시 시도.
 *  fs.copyFileSync 를 부를 때마다 찾으므로 시험에서 바꿔 끼운 함수도 탐 */
function copyFileSyncRetry(from, to, tries = 6, gapMs = 250) {
  const t0 = Date.now();
  for (let i = 1; ; i++) {
    try { return fs.copyFileSync(from, to); }
    catch (e) { if (i >= tries || !RETRY.has(e && e.code)) throw mark(e, i, t0); sleep(gapMs); }
  }
}
module.exports = { writeFileSyncRetry, renameSyncRetry, writeFileAtomic, copyFileSyncRetry, RETRY };
