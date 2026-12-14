# 개념 재정립: CheckList 속도 구현 완료 판정 (개선안 20261204044431_VISION)

## 목적
CheckList 화면 1개 10분, 길어야 30분. 속도 개선은 판정 결과가 같은 대체 방법만 씀(목적 원장 checklistTime).

## 어긋남 근거
- purpose_ledger.json checklistTime D2, D3, D4 status open(12-04 조회). 구현 개선안 20261129154318/19/20_VISION 반영 11-29 16:04, 16:28, 16:51.
- Doc/verify/SCP0005/ledger_diff.json 12-01 08:29: 기준선 D4_before 대비 same false, changed 47, only_before 28, only_after 36.
- orch-worklist.js purposeContrast 는 same true 만 받았음. 차이가 나면 '전후 원장 대조 없음'으로 기다리기만 했고 차이 원인을 나누는 코드, 차이 난 시험을 되돌리는 코드가 없었음.
- 기준선(11-29)과 대조(12-01) 사이에 검사기 수정과 데이터 변경이 섞여 차이 행 원인을 가를 수 없었음.
- 효력 뒤 1판 소요: SCP0005 66.4분, SSP0014 69.2분, SSP0005 292.1분, DMF0042 418.2분. e2e 단계 41.7, 27.2, 202.6, 155.2분.

## 종전 개념
완료 조건 = 반영 전 기준선 원장과 며칠 뒤 측정 원장의 차이 0건. 차이가 나면 담당 없이 남은 구현으로 둠.

## 새 개념
1. 판정 동일성은 같은 검사기 지문, 같은 데이터 시점에서 종전 방식과 새 방식을 이어 돌린 두 원장의 대조로 정함.
   - 종전 방식 측정 뒤 `ledger_diff.py <ID> --save <이름> --mode old`
   - 이어서 새 방식 측정 뒤 `ledger_diff.py <ID> --stamp --mode new`
   - 대조 `ledger_diff.py <ID> --base <이름>`
   - 지문 파일 Doc/verify/<ID>/ledger_stamp.json(원장 SHA1 별 검사기 파일 SHA1, 측정 시작 시각, 방식)
2. 차이 행은 속도 방식, 검사기 변경, 데이터 변경, 미확인으로 나눔. 네 분류 합 = 차이 행 수.
   - 속도 방식: 검사기 지문 같음, 측정 시작 차 180분 이내, 방식 old → new
   - 검사기 변경: 검사기 지문 다름(방식 같음), 또는 행 정의(expected, oracle, method, asis_ref)가 바뀐 행
   - 데이터 변경: 검사기 지문 같음, 측정 시작 차 180분 초과, 방식 같음
   - 미확인: 지문 없음, 둘 이상 바뀜, 셋 다 같은데 판정이 다름
3. 속도 방식 원인 행이 있으면 그 시험(규칙)만 종전 방식으로 되돌리는 개선안 1건을 orch-worklist.js purposeTick 이 등록함.
4. 미확인 행이 남으면 항목을 open 으로 두고 목적 원장 항목 contrast 칸에 대조 근거(파일, 시각, 분류 수, 미확인 행 번호 50개까지)를 붙임.
5. 속도 방식 0행, 미확인 0행이면 done. doneWhy 에 원인 분류 수를 적음.

## 바뀐 파일
- tools/Harness/verify/ledger_diff.py: 지문 기록(--stamp, --save --mode), 차이 행 원인 분류(rows, cause_count, speed_rows), selftest 8건 추가
- tools/VibeManager/orch-worklist.js: contrastOf, revertProposal, purposeTick 분기(되돌림 안, 미확인 근거, done)
- tools/VibeManager/test/t_orch_worklist.js: --contrast 자식 시험 9건
- .vibe/orch/purpose_ledger.json: checklistTime.contrastRule

## 지금 상태
- D2, D3, D4 는 open 그대로. 이어 돌린 대조 측정이 아직 없음.
- 12-09 17:59 SCP0005 --base D4_before: 차이 91행 = 속도 방식 0, 검사기 변경 2, 데이터 변경 0, 미확인 89. 미확인 사유 = 기준선, 지금 원장 2개에 지문 없음.

## 되돌리기
반영 백업으로 orch-worklist.js, ledger_diff.py, t_orch_worklist.js, purpose_ledger.json 복원. 이 문서 삭제.
