---
name: role-fe-fe-guide
description: DB MODE 에서 nscm-fe 를 고치지 않고 FE 수정 가이드(md)를 쓸 때 씀. 이 저장소 FE_GUIDE 틀(머리 목록, G 항목, 6개 소제목 순서), 쓰는 자리 Doc/VMO_ROLES/fe/, 문장 규칙 검사 tools/Docs/doc_style.py, 틀 시험 tools/Role/fe/test_fe_guide.py 를 담음.
---

# FE 수정 가이드 작성 (DB MODE)

근거 파일(2026-12-08 확인, 2026-12-09 틀 시험 재실행 PASS)

- 틀 원본 1: `Doc/verify/SCP0104/FE_GUIDE_20261118_1030.md` (G1~G10 고칠 항목, G11~G13 고치지 않는 항목)
- 틀 원본 2: `Doc/verify/SCP0111/FE_GUIDE_20261119_1340.md` (G9 1건)
- 문장 검사: `tools/Docs/doc_style.py` (위 2건 12-08 검사 결과 위반 0)
- 틀 시험: `tools/Role/fe/test_fe_guide.py`
- 작성 예: `Doc/VMO_ROLES/fe/SSP0200_FE_GUIDE_20261208.md`

## 언제 씀

- `tools/Harness/harness.json` repairScope 가 DB_ONLY(DB MODE)일 때 FE 결함을 가이드로 넘길 때
- nscm-fe, nscm-be 파일은 고치지 않음. 실행 hook `check-work-mode` 가 막음

## 쓰는 자리와 파일 이름

- VMO FE 역할 작업: `Doc/VMO_ROLES/fe/<화면ID>_FE_GUIDE_<YYYYMMDD>.md`
- CheckList 보완 작업에서 쓴 기존 가이드는 `Doc/verify/<화면ID>/FE_GUIDE_<YYYYMMDD_HHMM>.md` 에 있음. 앞 판은 지우지 않고 새 판에서 앞 판 파일 이름과 항목 번호를 적음(SCP0111 6~8줄)
- 어느 화면에 가이드가 있는지, 가이드 없는 FE 조치 대기 행이 몇 건인지는 `role-fe-fe-backlog` 스킬의 `tools/Role/fe/fe_backlog.py` 로 뽑음

## 근거 자료 먼저 읽기

- `Doc/verify/<화면ID>/fixlist.csv`: layer 열이 FE 인 행이 FE 대상. 열 fix_id, row_id, rule_id, symptom, expected, asis_ref, change, verify, status
- 30만 자 넘는 화면이 있음(SSP0200 343,481바이트). 통째로 Read 하지 않고 python csv 로 layer, rule_id 를 걸러 뽑음
- `Doc/verify/<화면ID>/action_summary.csv`, `verify_ledger.csv`, `static_verdicts.csv` 가 있으면 같이 봄(SCP0104 6줄)
- FE 줄 번호는 지금 파일을 Read 해서 적음. 원장에 적힌 줄 번호를 그대로 옮기지 않음(SCP0104 G2 110줄: 원장 줄 번호가 다른 코드를 가리킴)
- AS-IS 원문 줄도 Read 로 확인한 줄만 적음. 못 따라간 호출 경로는 '미확인'

## 틀

### 머리

```
# <화면ID> <화면 이름> FE 수정 가이드 (YYYY-MM-DD HH:MM)

- 대상 화면: <화면ID> <화면 이름>, <탭, 그리드, 팝업, 버튼>
- 항목: N건(G1~Gn 고칠 항목, Gm~ 고치지 않는 항목)
- 작업 모드 DB MODE라서 FE는 고치지 않고 이 가이드만 남김
- 근거 원장: `Doc/verify/<화면ID>/...`(파일 시각)
- FE 줄 번호는 MM-DD HH:MM 현재 파일 기준. 폴더 `nscm-fe/features/...`(아래 표에서 `<폴더>/` 로 줄임)
- AS-IS 원문 폴더 `GSCM/06.UIL/...`
```

- '대상 화면:', '항목:' 두 줄은 2건에 있음. 나머지 줄은 해당할 때만 씀(DB 쪽 적용 사실, 반영 전 주의, 앞 판과 관계)

### 고칠 항목

제목 `## G<번호>. <고칠 내용> (<검증 행 id>)`. 괄호는 SCP0104 에 있고 SCP0111 G9 에 없음. 검증 행 id 가 있으면 적음. 소제목 순서:

1. `### 무엇이 문제인지`: 화면 문구, 컬럼명, AS-IS/TO-BE 건수, 실측 일시, 원장 상태
2. `### AS-IS 동작`: 파일 이름과 줄 번호. 파일 1개면 소제목 괄호에 파일 이름을 적음
3. `### 고칠 곳`: 표 `| 파일 | 줄 | 내용 |`. 표 아래에 고치지 않는 근처 코드와 그 이유
4. `### 변경 전`: 괄호에 파일과 줄. 지금 코드를 그대로 옮김
5. `### 변경 후`: 일부만 보이면 `(예시)`. 코드 주석에 AS-IS 근거 줄(`cs:줄`)
6. `### 확인 방법`: 번호 목록. 화면 조작, 기대 건수, 검증 행 id 가 통과로 바뀌는지

- 6개 소제목은 2건의 고칠 항목 11건 전부 이 순서임. 빼거나 순서를 바꾸지 않음
- 파일 여러 개를 바꾸면 `변경 후` 안에서 파일 이름 한 줄과 코드 블록을 이어 씀(SCP0104 G10)

### 고치지 않는 항목

- 제목 끝 괄호에 '고치지 않음'. 예 `## G12. 새 행 Div 칸 후보 목록 (T-dba78bc7, 고치지 않음)`
- 소제목 없이 목록만: 원장 요지, 원장 결과와 사용자 판정, 근거 줄, 마지막 줄 '고치지 않음'

## 같은 기능을 이미 구현한 화면 찾기

- 가이드 코드는 같은 feature 폴더의 앞선 구현과 같은 모양으로 씀(CLAUDE.md 원칙 2 '한 사람이 개발한 것처럼')
- 예: AS-IS NumberCellType NegativeRed(음수 빨강)는 `shipment-change-history/components/ShipmentChangeHistoryGrid.tsx` 117~126줄 formatItem 에서 `e.cell.style.color` 로 처리하고 색 상수는 `shipment-change-history.constants.ts` 82줄 `'#FF0000'`

## 문장 규칙 검사

```
python tools/Docs/doc_style.py <가이드.md> [--out <폴더>] [--quiet]
```

- 출력 1줄: `<파일 이름> | 문장 N | 위반 N | <규칙별 건수>`. 위반이 있으면 종료 코드 1, 없으면 0
- 위반 행이 있을 때만 `Doc/_doc_style/<파일 이름>.style.csv` 를 씀(`--out` 으로 폴더 바꿈). 열: 시트, 위치(L줄 번호), 규칙, 걸린 표현, 고치는 법, 문장, 분류
- 예전에 만든 `.style.csv` 는 '분류' 열 없이 6열임(예 `Doc/_doc_style/FE_GUIDE_20261118_1030.md.style.csv`)
- 코드 블록 안 줄도 검사함. 코드 주석도 규칙 18개를 따름
- 정본 규칙 `tools/VibeManager/rules/50_DOC_STYLE.md`

## 틀 시험

```
python -X utf8 tools/Role/fe/test_fe_guide.py <가이드.md> [<가이드.md> ...]
```

- 인자 없이 돌리면 `Doc/VMO_ROLES/fe/SSP0200_FE_GUIDE_20261208.md` 를 봄(2026-12-09 결과: 고칠 항목 1, 고치지 않는 항목 0, 문장 규칙 위반 0, PASS)
- 기존 가이드 2건에서 소제목 순서를 뽑아 같은지 먼저 봄
- 대상 가이드의 머리 2줄, G 제목 형식, 고칠 항목 소제목 6개 순서, 고치지 않는 항목에 소제목 없음을 봄
- doc_style.py 위반 0건을 봄. 하나라도 어긋나면 종료 코드 1
- 콘솔 한글이 깨지면 `-X utf8` 로 돌림
