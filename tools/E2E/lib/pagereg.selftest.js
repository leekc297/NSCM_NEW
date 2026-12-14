// pagereg.emptyAnswered(2026-11-20 CheckList 속도 개선 B1): 조회 응답이 끝났고 전부 0행일 때만 true. 모르는 경우는 전부 false(종전대로 상한까지 대기) · 실패 1건이라도 있으면 exit 1
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const ts = require(path.join((() => { try { const c = require(path.join(__dirname, '..', '..', 'VibeManager', 'vibe-ctx.js')), r = c.projectRoot(), fe = ((((c.loadProject(r) || {}).data || {}).paths) || {}).fe || 'nscm-fe'; const d = path.isAbsolute(fe) ? fe : path.join(r, fe); return require('fs').existsSync(path.join(d, 'node_modules', 'typescript')) ? d : path.join(__dirname, '..', '..', '..', 'nscm-fe'); } catch { return path.join(ROOT, 'nscm-fe'); } })(), 'node_modules', 'typescript')); // VMO 20261202234727_SELF: FE 폴더 = vibe-ctx.js projectRoot + project.json paths.fe(NSCM = 종전 nscm-fe 폴더), 모듈 읽기 실패면 종전 경로. VMO 20261205185346_SELF: 그 폴더에 typescript 없으면 도구 저장소 nscm-fe
const src = fs.readFileSync(path.join(__dirname, 'pagereg.ts'), 'utf8');
const m = { exports: {} }; new Function('module', 'exports', 'require', ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText)(m, m.exports, require);
const { pageReg, emptyAnswered, waitReason, noteWait, WAIT_WHY_MAX, isStatusSet, isTitleSet, gridCalls } = m.exports;
let fail = 0; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) fail++; };
const now = Date.now(); const iso = ms => new Date(ms).toISOString();
const page = {}; const t0 = now - 5000;
const set = (calls, o = {}) => pageReg.set(page, Object.assign({ allCalls: calls, pendingProc: 0, lastProcReqAt: now - 4000 }, o));
const C = (o = {}) => Object.assign({ btn: 'SEARCH', at: iso(now - 4000), rows: 0, rowsSure: true, done: true, doneAt: now - 3000 }, o);
set([C()]); chk('응답 1건 0행 · 끝남 · 확실 = true', emptyAnswered(page, t0) === true);
set([C(), C({ sheet: 2 })]); chk('응답 2건 모두 0행 = true', emptyAnswered(page, t0) === true);
set([C(), C({ rows: 5 })]); chk('한 건이라도 행 있음 = false', emptyAnswered(page, t0) === false);
set([C({ done: false })]); chk('응답 처리 중 = false', emptyAnswered(page, t0) === false);
set([C({ rowsSure: false })]); chk('행 수를 확실히 못 셈(깊은 구조) = false', emptyAnswered(page, t0) === false);
set([C({ rows: null, rowsSure: undefined })]); chk('스트리밍·비JSON(rows null) = false', emptyAnswered(page, t0) === false);
set([C()], { pendingProc: 1 }); chk('진행 중 요청 있음 = false', emptyAnswered(page, t0) === false);
set([C()], { lastProcReqAt: now - 1000 }); chk('마지막 요청 뒤 2.5초 안 = false', emptyAnswered(page, t0) === false);
set([C()]); chk('waitRows 시작 2.5초 안 = false', emptyAnswered(page, now - 1000) === false);
set([C({ doneAt: now - 300 })]); chk('마지막 응답 1초 안 = false', emptyAnswered(page, t0) === false);
set([C({ at: iso(now - 120000) })]); chk('최근 60초 안 조회 응답 없음 = false', emptyAnswered(page, t0) === false);
set([C({ btn: 'SAVE' })]); chk('저장 응답만 있음 = false', emptyAnswered(page, t0) === false);
set([C(), C({ btn: 'SAVE', rows: 3 })]); chk('저장 응답은 판정에서 제외 = true', emptyAnswered(page, t0) === true);
chk('page 기록 없음 = false', emptyAnswered({}, t0) === false);
// 2026-11-20 20261120162234_SELF: 대기 사유 함수 waitReason, 기록 함수 noteWait(시험당 40건, 넘으면 waitWhyDrop)
set([C({ done: false })]); chk('사유: 응답 처리 중 = notDone', waitReason(page, t0) === 'notDone');
set([C()], { pendingProc: 1 }); chk('사유: 진행 중 요청 = pending', waitReason(page, t0) === 'pending');
set([C()]); chk('사유: 0행 확정 = empty', waitReason(page, t0) === 'empty');
chk('사유: 기록 없음 = noReg', waitReason({}, t0) === 'noReg');
set([C({ rows: 5 })]); chk('사유: 행 있는 응답 = rows', waitReason(page, t0) === 'rows');
set([C({ rowsSure: false })]); chk('사유: 행 수 못 셈 = notSure', waitReason(page, t0) === 'notSure');
set([C()]); chk('사유 empty 와 emptyAnswered true 일치', (waitReason(page, t0) === 'empty') === emptyAnswered(page, t0));
set([C()]); for (let i = 0; i < 41; i++) noteWait(page, { why: 'notDone', sec: 1, rows: 0, capSec: 120, capHit: false });
chk('기록 40건, 41건째는 waitWhyDrop 1', WAIT_WHY_MAX === 40 && pageReg.get(page).waitWhy.length === 40 && pageReg.get(page).waitWhyDrop === 1);
const pg2 = {}; noteWait(pg2, { why: 'noReg', sec: 1, rows: 0, capSec: 120, capHit: false }); chk('기록 없는 page = 남기지 않음', pageReg.get(pg2) === undefined);
// 2026-12-02 T791
chk('처리 상태 커서 = true', isStatusSet([{ MSG: 'SUCCESS', CODE: '0', EVENT: '0' }]) === true);
chk('데이터 1행 = false', isStatusSet([{ COMPANY_ID: 'GM00', CODE: '0' }]) === false);
chk('상태 2행 = false', isStatusSet([{ MSG: 'a', CODE: '0' }, { MSG: 'b', CODE: '0' }]) === false);
chk('CODE, NAME 콤보 1행 = false', isStatusSet([{ CODE: 'Y', NAME: 'Y' }]) === false);
chk('제목 조회 = true', isTitleSet({ o_rc1: [{ COLUMN_NAME: 'D_1', COLUMN_LABEL_NAME: '1' }], O_RESULT_CURSOR: [{ MSG: 'S', CODE: '0' }] }) === true);
chk('본 조회 = false', isTitleSet({ o_rc1: [{ COMPANY_ID: 'GM00' }] }) === false);
chk('0행 응답 = false', isTitleSet({ o_rc1: [], O_RESULT_CURSOR: [{ MSG: 'S', CODE: '0' }] }) === false);
set([C({ rows: 436, title: true }), C()]); chk('제목 조회 436행 + 본 조회 0행 = true', emptyAnswered(page, t0) === true);
set([C({ rows: 436, title: true }), C({ rows: 1 })]); chk('제목 조회 + 본 조회 1행 = false', emptyAnswered(page, t0) === false);
set([C({ rows: 436, title: true })]); chk('제목 조회만 = false', emptyAnswered(page, t0) === false);
set([C({ rows: 1, btn: 'GET_SCP_PERIOD', at: iso(now - 9000) }), C()]); chk('조회 버튼 앞의 기간 조회 1행은 제외 = true', emptyAnswered(page, t0) === true);
set([C(), C({ rows: 3, btn: 'GET_DETAIL', at: iso(now - 3500) })]); chk('조회 뒤 다른 조회에 행 있음 = false', emptyAnswered(page, t0) === false);
chk('gridCalls: SEARCH 없으면 전부', gridCalls([C({ btn: 'GET_A' }), C({ btn: 'GET_B' })]).length === 2);
// 2026-12-02 20261202070653_SELF: 앞 조회의 행은 0행 판정에서 뺌
const M = (o = {}) => C(Object.assign({ menu: 'SCP0005', sheet: 'M', dur: 500 }, o));
const prev = (o = {}) => M(Object.assign({ at: iso(now - 20000), doneAt: now - 19500 }, o));
set([prev({ rows: 5 }), M()]); chk('앞 조회 5행 뒤 같은 시트 0행 = empty', emptyAnswered(page, t0) === true && waitReason(page, t0) === 'empty');
set([prev(), M({ rows: 5 })]); chk('앞 조회 0행 뒤 5행 = 확정 안 함', emptyAnswered(page, t0) === false && waitReason(page, t0) === 'rows');
set([prev({ rows: 5 }), M()], { pendingProc: 1 }); chk('앞 조회 5행 뒤 0행이어도 진행 중 요청 = 확정 안 함', emptyAnswered(page, t0) === false && waitReason(page, t0) === 'pending');
set([prev({ rows: 5 }), M({ done: false, doneAt: undefined })]); chk('마지막 조회 응답 처리 중 = 확정 안 함', emptyAnswered(page, t0) === false && waitReason(page, t0) === 'notDone');
set([prev(), M({ rowsSure: false })]); chk('마지막 조회 행 수 못 셈 = 확정 안 함', emptyAnswered(page, t0) === false && waitReason(page, t0) === 'notSure');
set([prev(), M({ rows: null, rowsSure: undefined })]); chk('마지막 조회 실패 응답(rows null) = 확정 안 함', emptyAnswered(page, t0) === false);
set([prev({ rows: 5, sheet: 'A' }), prev({ rows: 3, btn: 'GET_DETAIL' }), M()]); chk('앞 조회의 다른 시트, 하위 조회 행은 제외 = true', emptyAnswered(page, t0) === true);
set([M({ rows: 5, sheet: 'A', at: iso(now - 4200), doneAt: now - 4100 }), M({ sheet: 'B' })]); chk('같은 클릭의 겹친 두 시트 조회 중 하나에 행 있음 = false', emptyAnswered(page, t0) === false);
set([M({ rows: 5, at: iso(now - 4200), doneAt: now - 4100 }), M()]); chk('같은 시트 겹친 두 조회 중 하나에 행 있음 = false', emptyAnswered(page, t0) === false);
set([prev({ rows: 5 }), M(), M({ rows: 2, btn: 'GET_DETAIL', at: iso(now - 3500) })]); chk('마지막 조회 뒤 하위 조회에 행 있음 = false', emptyAnswered(page, t0) === false);
set([prev({ rows: 5 }), M({ rows: 436, title: true }), M()]); chk('앞 조회 5행 + 제목 조회 436행 + 본 조회 0행 = true', emptyAnswered(page, t0) === true);
set([prev({ rows: 0 }), prev({ rows: 5, at: iso(now - 15000), doneAt: now - 14500 }), M({ rows: 436, title: true })]); chk('마지막이 제목 조회뿐이면 앞 본 조회 5행 유지 = false', emptyAnswered(page, t0) === false);
set([prev({ btn: 'GET_A', rows: 5 }), M({ btn: 'GET_A' })]); chk('SEARCH 없음: 같은 버튼은 마지막 응답만 = true', emptyAnswered(page, t0) === true);
// 2026-12-02 20261202070654_SELF: 대화상자에 막혀 조회 요청이 0건인 때의 조기 종료
const { blockedDialog, newDlgWatch, apiSince, BLOCK_MS } = m.exports; const Q = { lastProcReqAt: now - 90000, reqs: { api: 7 } }; const T = Date.now() - 12000;
const W = (o = {}) => Object.assign(newDlgWatch(page), { since: Date.now() - BLOCK_MS - 100 }, o);
set([], Q); chk('요청 0건 + 대화상자 10초 넘음 = 막힘', waitReason(page, T) === 'noResp' && blockedDialog(page, T, W(), 'From Site 값은 필수 입력 항목입니다') === true);
set([], Q); { const w = W(); chk('대화상자 없음 = 종전대로 상한까지(시간 다시 셈)', blockedDialog(page, T, w, '') === false && w.since === 0); }
set([], Object.assign({}, Q, { lastProcReqAt: now - 5000 })); chk('조회 요청이 나감(응답 없이 끊김 포함) = 막힘 아님', waitReason(page, T) === 'noResp' && blockedDialog(page, T, W(), '알림') === false);
set([], Object.assign({}, Q, { pendingProc: 1 })); chk('진행 중 요청 + 대화상자 = 막힘 아님', blockedDialog(page, T, W(), '알림') === false);
set([C()], Q); chk('조회 응답 있음 + 대화상자 = 막힘 아님', blockedDialog(page, T, W(), '알림') === false);
set([], Q); { const w = newDlgWatch(page); chk('대화상자가 막 뜸 = 아직 막힘 아님, 시각 기록', blockedDialog(page, T, w, '알림') === false && w.since > 0 && w.dlg === '알림'); }
set([], Q); { const w = W(); pageReg.get(page).reqs.api = 9; chk('/api/ 요청이 나감 = 시간 다시 셈, 요청 수 2', blockedDialog(page, T, w, '알림') === false && w.since === 0 && apiSince(page, w) === 2); Q.reqs.api = 7; }
chk('page 기록 없음 = 막힘 아님', blockedDialog({}, T, { since: 1, api: -1, api0: -1, dlg: '' }, '알림') === false);
// 2026-12-02 S3: 대상 그리드 시트를 알면 그 시트 응답만 봄. 그 시트 응답이 없으면 종전대로 전부
{
  const { ownSheet, nrmSheet } = m.exports;
  const mst = C({ sheet: 'Master', rows: 12 }), det = C({ sheet: 'Detail Grid', rows: 0 });
  set([mst, det]);
  chk('S3: 시트 모름 = 다른 시트 행 때문에 rows', waitReason(page, t0) === 'rows' && emptyAnswered(page, t0) === false);
  chk('S3: 대상 시트 0행 = empty', waitReason(page, t0, 'detail_grid') === 'empty' && emptyAnswered(page, t0, 'DetailGrid') === true);
  chk('S3: 대상 시트 행 있음 = rows', waitReason(page, t0, 'Master') === 'rows' && emptyAnswered(page, t0, 'Master') === false);
  chk('S3: 대상 시트 응답 없음 = 종전(전부)', waitReason(page, t0, 'Other') === 'rows' && ownSheet([mst, det], 'Other').length === 2);
  set([mst, C({ sheet: 'Detail Grid', rowsSure: false })]);
  chk('S3: 대상 시트 행 수 못 셈 = notSure', waitReason(page, t0, 'Detail Grid') === 'notSure');
  set([mst, det], { pendingProc: 1 });
  chk('S3: 진행 중 요청은 시트와 무관하게 pending', waitReason(page, t0, 'Detail Grid') === 'pending');
  set([C({ sheet: 'calendar', rows: 436, title: true }), C({ sheet: 'Shipment Working Day', rows: 0 })]);
  chk('S3: SSP0005 꼴(제목 436행 + 본 조회 0행) 대상 시트 = empty', waitReason(page, t0, 'Shipment Working Day') === 'empty');
  chk('S3: 이름 비교 = 영문, 숫자, 한글 소문자', nrmSheet('Biz Plan') === nrmSheet('biz_plan') && nrmSheet('') === '');
}
console.log(fail ? `SOME FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
