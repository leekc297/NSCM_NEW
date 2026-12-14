// BATCH JOB 이름 = 요청 이름, 옆에 같이 등록한 요청 전체 진척율(orch-batch projOf, 2026-12-03 사용자 지시). 임시 폴더
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..')); const B = require(path.join(dir, 'orch-batch'));
let ok = true; const chk = (n, c, x) => { console.log(c ? 'PASS' : 'FAIL', n, c ? '' : (x === undefined ? '' : JSON.stringify(x))); if (!c) ok = false; };
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bproj-')); const vibeDir = path.join(root, '.vibe');
B.init({ paths: () => ({ root, vibeDir }) });
const H = [
  { id: 'B20261202_110738', topic: '요청' }, { id: 'B20261202_110738g1', topic: '요청' }, { id: 'B20261202_110738x', topic: '요청' },
  { id: 'B20261202_110738xx', topic: '요청' }, { id: 'B20261202_110738xxx', topic: '요청' }, { id: 'B20261202_110738xxxg1', topic: '요청' },
  { id: 'B20261203_041816', topic: '속도' }, { id: 'B20261130_104034', topic: '요청' }];
const q = [
  { id: 'BQ20261202_110738xxxx', title: 'VM 멀티 프로젝트 P5 팩 구분(NSCM)', after: 'Doc/p4/GATE_PASS' },
  { id: 'BQ20261202_110738xxxxx', title: 'VM 멀티 프로젝트 P6 생성 마법사와 스킬 표', after: 'Doc/p5/GATE_PASS' },
  { id: 'BQ20261202_110738xxxxxx', title: 'VM 멀티 프로젝트 P7 SAMWON 팩', after: 'Doc/p6/GATE_PASS' },
  { id: 'BQ20261203_090000', title: '다른 요청' }];
let j = B.projOf({ id: 'B20261203_045209', topic: '보완' }, q, H);
chk('보완 BATCH JOB 진행 중 = 줄 첫 요청 묶음(선행 파일 없음)', j && j.title === 'VM 멀티 프로젝트 P5 팩 구분(NSCM)' && j.done === 4 && j.total === 7 && j.pct === 57 && !j.running && !j.ready, j);
chk('GATE 판정, 다른 바탕, 속도 BATCH JOB 은 세지 않음', j.done === 4);
chk('묶음 이름 = 제목 앞 공통 단어', j.group === 'VM 멀티 프로젝트', j.group);
fs.mkdirSync(path.join(root, 'Doc', 'p4'), { recursive: true }); fs.writeFileSync(path.join(root, 'Doc', 'p4', 'GATE_PASS'), '');
j = B.projOf(null, q, H); chk('선행 파일이 생기면 다음 차례', j.ready === true && j.title.includes('P5'), j);
j = B.projOf({ id: 'B20261202_110738xxxx', topic: '요청', req: q[0] }, q.slice(1), H);
chk('요청 BATCH JOB 진행 중 = 그 요청 이름, 진행 1건 포함', j.running && j.title.includes('P5') && j.done === 4 && j.total === 7, j);
j = B.projOf({ id: 'B20261202_110738xxxg1', topic: '요청', req: { id: 'BQ20261202_110738xxx', title: 'VM 멀티 프로젝트 P4 도구의 맥락 읽기 GATE 판정' } }, q, H);
chk('GATE 판정 중 = 그 요청 이름(GATE 판정 뗌), 진행 수에 안 넣음', j.gate && j.title === 'VM 멀티 프로젝트 P4 도구의 맥락 읽기' && j.total === 7, j);
chk('요청 1건뿐인 묶음 = 표시 안 함', B.projOf(null, [q[3]], H) === null);
chk('요청 없음 = 표시 안 함', B.projOf({ id: 'B1', topic: '보완' }, [], H) === null);
try { fs.rmSync(root, { recursive: true, force: true }); } catch { }
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
