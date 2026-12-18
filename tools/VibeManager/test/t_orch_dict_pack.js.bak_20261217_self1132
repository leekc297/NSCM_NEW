// t_orch_dict_pack.js : 점검 S10, S16, 감시 R6, R13 의 NSCM 값을 팩 계약 함수로 감싼 뒤 문구와 값이 반영 전과 같은지 봄
//   개선안 20261204105005_SELF(원안 20261204080748_SELF), 2026-12-04. 사용: node test/t_orch_dict_pack.js [VibeManager 폴더]
const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const root = path.resolve(dir, '..', '..');
let pass = 0, fail = 0; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, x || ''); if (c) pass++; else fail++; };
const d = require(path.join(dir, 'orch-dict'));
// 반영 전 사본(2026-12-04 10:55 node 로 S_DESC, R_DESC 출력)
const BEFORE = {
  S10: '용량(.vibe 로그, BE 파일 로그 nscm-be/logs, 백업, 스냅샷, 디스크 남은 용량)',
  S16: '검사기 판정 결함. 전 화면 원장의 판정 근거에서 검사기 결함 후보(한 글자 칸 이름, 같은 문구 반복, 재지 못한 행의 해당없음, 결과와 증거 어긋남, 칸 값 없음)와 미검증 상위 묶음을 찾고, 새로 생기거나 늘면 검사기 진단으로 개선안을 올림(tools/Harness/verify/checker_defect_scan.py, orch-checkerscan.js)',
  R6: '서버 포트만 열리고 HTTP 응답 없음 60초, 또는 체인 실행 중 서버 꺼짐',
  R13: '화면 진입 실패 반복. 실행 로그에 화면 진입 실패 5회 이상 또는 진입 확인 실패',
};
const p = d.pack || {};
chk('S10', d.S_DESC.S10[0] === BEFORE.S10 && typeof p.beLogDir === 'function' && p.beLogDir(root) === 'nscm-be/logs', `logDir ${p.beLogDir && p.beLogDir(root)}`);
chk('S16', d.S_DESC.S16[0] === BEFORE.S16 && typeof p.checkerScan === 'function' && p.checkerScan(root) === 'tools/Harness/verify/checker_defect_scan.py', `${p.checkerScan && p.checkerScan(root)}`);
chk('R6', d.R_DESC.R6[0] === BEFORE.R6 && typeof p.bePort === 'function' && p.bePort(root) === 8080 && p.fePort(root) === 5173, `(${p.bePort && p.bePort(root)}, ${p.fePort && p.fePort(root)})`);
chk('R13', d.R_DESC.R13[0] === BEFORE.R13 && typeof p.screenSync === 'function' && `python ${p.screenSync(root)} SCP0028` === 'python tools/CommonSync/screen_sync.py SCP0028', `(python ${p.screenSync && p.screenSync(root)} SCP0028)`);
console.log(`${pass}/${pass + fail} ${fail ? 'SOME FAIL' : 'ALL PASS'}`); process.exit(fail ? 1 : 0);
