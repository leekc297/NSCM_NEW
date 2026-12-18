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
{ // 개선안 20261218000227_SELF: 팩 이름 = <root>/vibe/project.json. 루트 project.json 은 읽지 않음. root 없으면 VIBE_PROJECT 루트
  const fs = require('fs'); const os = require('os'); const { execFileSync } = require('child_process');
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'vmo-dictpack-'));
  try {
    const pd = path.join(t, 'tools', 'packs', 'tobe-be', 'tmp-be'); fs.mkdirSync(pd, { recursive: true }); fs.writeFileSync(path.join(pd, 'contract.js'), "module.exports={tobeBe:{logDir(){return 'tmp-be/logs';}}};");
    fs.writeFileSync(path.join(t, 'project.json'), JSON.stringify({ packs: { tobeBe: 'tmp-be' }, tools: { screenSync: 'root/ss.py' } })); p._reset();
    chk('루트 project.json 은 읽지 않음', p.beLogDir(t) === 'nscm-be/logs' && p.screenSync(t) === 'tools/CommonSync/screen_sync.py', `${p.beLogDir(t)} ${p.screenSync(t)}`);
    fs.mkdirSync(path.join(t, 'vibe'), { recursive: true }); fs.writeFileSync(path.join(t, 'vibe', 'project.json'), JSON.stringify({ packs: { tobeBe: 'tmp-be' }, tools: { screenSync: 'x/ss.py', checkerScan: 'x/cs.py' } })); p._reset();
    chk('vibe/project.json 팩, 도구 값', p.beLogDir(t) === 'tmp-be/logs' && p.screenSync(t) === 'x/ss.py' && p.checkerScan(t) === 'x/cs.py', `${p.beLogDir(t)} ${p.screenSync(t)} ${p.checkerScan(t)}`);
    const code = `console.log(require(${JSON.stringify(path.join(dir, 'orch-dict'))}).pack.beLogDir())`;
    const env = { ...process.env, VIBE_PROJECT: t }; const env0 = { ...process.env }; delete env0.VIBE_PROJECT;
    const a = execFileSync(process.execPath, ['-e', code], { cwd: root, env, encoding: 'utf8' }).trim(); const b = execFileSync(process.execPath, ['-e', code], { cwd: root, env: env0, encoding: 'utf8' }).trim();
    chk('root 없음 = VIBE_PROJECT 루트, 없으면 NSCM 값', a === 'tmp-be/logs' && b === 'nscm-be/logs', `${a} / ${b}`);
  } finally { p._reset(); try { fs.rmSync(t, { recursive: true, force: true }); } catch { /* 임시 폴더 */ } }
}
console.log(`${pass}/${pass + fail} ${fail ? 'SOME FAIL' : 'ALL PASS'}`); process.exit(fail ? 1 : 0);
