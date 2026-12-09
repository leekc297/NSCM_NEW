# 바뀐 대상 0개 반영 기록 보완 (RT20261209_070239_consultant_38, 2026-12-09)

## 현상
- 20261209053332_SELF 가 05:55:59 에 tools/packs/domain/mes/entities.csv 를 고침. cl_records.jsonl:1204 files 3개.
- 같은 원인 20261209012340_SELF(06:04:32), 20261209013439_SELF(06:08:43)가 뒤에 반영 실행됨. status applied, cl_records.jsonl:1205 files [].
- CHANGELOG 되돌리기 줄이 '또는 (설치 폴더는 같은 태그).' 로 빔.
- 반영 기록 전체 대조(tools/Role/consultant/noop_apply.js, 2026-12-09 07:0x 실행): files 0건 반영 82건, 되돌리기 줄 빈칸 82건, 같은 대상을 먼저 고친 안이 있는 행 24건, 없는 행 58건.

## 원인
- orch-improve.js:1011 이 사본과 바이트가 같은 대상을 kept 에서 뺌.
- :1013 backs 가 빈 배열이 됨.
- :1030 되돌리기 줄이 빈 목록을 그대로 씀.
- 바뀐 대상 0개 반영을 따로 적는 분기 없음.

## 고칠 내용
패치 파일: [CHANGELOG_NOOP_orch-improve_20261209.patch](Doc/VMO_ROLES/consultant/CHANGELOG_NOOP_orch-improve_20261209.patch)

| 위치(현재 줄) | 변경 전 | 변경 후 |
|---|---|---|
| clRecord :992 | head, id, kind, files, open, reverted 만 씀 | o.noop 이면 noop true, dupOf(없으면 빈 값) 추가 |
| changelogSelf 앞 | 없음 | lastFixerOf(rels, selfId) 추가. cl_records 를 뒤에서부터 읽어 되돌림, noop, 자기 id 를 빼고 대상과 files 가 겹치는 첫 id 반환 |
| :1003 | noop 변수 없음 | noop=false, dupOf='' |
| :1013 뒤 | 없음 | files 0개이고 사본과 같은 대상 1개 이상이면 noop=true, dupOf=lastFixerOf(같은 대상), pr.noop, pr.dupOf 기록 |
| :1027 뒤 | 없음 | '- 이미 반영됨: 바뀐 대상 0개. 같은 대상을 마지막으로 고친 개선안 <id 또는 미확인>.' 줄 |
| :1030 | backs 0개여도 '또는 (설치 폴더는 같은 태그).' | backs 0개면 '- 되돌리기: 되돌릴 변경 없음.' |
| :1032 | clRecord 에 noop 없음 | noop, dupOf 전달 |

- 상태값은 applied 유지함. orch-history.js:160~185 applyRecords 는 head, id, kind, files, open 만 읽어 noop, dupOf 를 더해도 해석 변화 없음.
- pr.dupOf 는 orch-improve.js:975 save(cur) 로 proposals/<id>.json 에 남음.

## 시험
- 시험 파일: [t_changelog_noop.js](tools/Role/consultant/t_changelog_noop.js). VM 반영 자리 tools/VibeManager/test/t_changelog_noop.js.
- 실행: `node tools/VibeManager/test/t_changelog_noop.js` (인자 없으면 위 폴더를 VibeManager 로 씀)

| 대상 | t_changelog_noop.js | t_orch_improve.js |
|---|---|---|
| 현재 tools/VibeManager | PASS 3, FAIL 12 | PASS 99, ALL PASS |
| %TEMP%/vm_noop(패치 적용 사본, 시험 파일을 사본 test/ 에 둠) | PASS 15, ALL PASS | PASS 99, ALL PASS |

- t_orch_improve.js 를 사본 폴더 인자로 repo test/ 에서 돌리면 FAIL 1건(CHANGELOG 쓰기 실패 대기 파일). 시험이 require('../fs-retry') 로 repo 모듈을 바꿔치기해 사본 orch-improve 가 다른 fs-retry 를 씀. 시험 위치 차이이고 패치와 무관함.
- git apply --check 는 승인 필요로 미실행.

## 반영 절차
1. orch-improve.js 를 고치기 직전 다시 읽고 패치 hunk 4개를 적용함.
2. t_changelog_noop.js 를 tools/VibeManager/test/ 로 복사함.
3. `node tools/VibeManager/test/t_changelog_noop.js`, `node tools/VibeManager/test/t_orch_improve.js` 실행. 둘 다 ALL PASS.
4. 되돌리기: orch-improve.js.bak_<tag> 복원, test/t_changelog_noop.js 삭제.

## 남은 항목
- 반영 대기 줄에 세우기 전 같은 원인 안을 실행 없이 닫는 대조는 이번 패치에 없음. 같은 원인 판정 기준(대상 겹침만으로 닫을지, 제목, selfKey 까지 볼지)이 정해지지 않음. 입구 후보 orch-improve.js:835 approveHeld 시작부.
- 앞선 기록 없는 noop 58건은 dupOf 를 채울 근거가 없음. 새 기록은 noop true, dupOf 빈 값, CHANGELOG '미확인'으로 남음.
- 기존 cl_records 82건은 고치지 않음.
