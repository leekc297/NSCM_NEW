---
name: role-fe-fe-backlog
description: Doc/verify/<화면ID>/fixlist.csv 에서 FE 조치 대기 행(layer=FE, action_needed=Y)을 화면별로 세거나 목록으로 뽑을 때 씀. Grep 정규식으로 세지 않고 tools/Role/fe/fe_backlog.py 를 돌려 Doc/VMO_ROLES/fe/fe_backlog.csv(가이드 파일 유무, 코드 근거 후보 파일:라인 포함)를 받음.
---

# FE 조치 대기 행 분류

근거 파일(2026-12-09 확인)

- 도구: `tools/Role/fe/fe_backlog.py`
- 시험: `tools/Role/fe/test_fe_backlog.py` (2026-12-09 실행 결과 FAIL 0건)
- 입력: `Doc/verify/<화면ID>/fixlist.csv`, 코드 근거 후보용 `Doc/tobefacts/files.csv`
- 출력: `Doc/VMO_ROLES/fe/fe_backlog.csv`

## 언제 씀

- FE 역할 작업에서 화면별 FE 조치 대기 건수, 가이드가 아직 없는 화면을 고를 때
- DB MODE 가이드(`role-fe-fe-guide` 스킬)를 쓰기 전에 대상 행 fix_id, row_id, 원본 줄을 뽑을 때
- fixlist.csv 를 Grep `,FE,.*,Y\s*$` 로 세지 않음. 따옴표 안 줄바꿈 레코드는 Grep 이 끝 줄에 걸려 줄 번호가 틀림(SSP0015 시작 줄 6, 11 을 Grep 은 10, 15 로 잡음)

## 실행

```
python -X utf8 tools/Role/fe/fe_backlog.py                 # 전체(Doc/verify/_backup_* 폴더 제외)
python -X utf8 tools/Role/fe/fe_backlog.py SCP0104 SSP0020  # 지정 화면만
  --out <경로>   출력 CSV 경로(기본 Doc/VMO_ROLES/fe/fe_backlog.csv)
  --no-code      코드 근거 후보 검색 생략
  --json         요약을 JSON 으로 출력
```

- 출력 요약 줄: `[fe_backlog] 화면 <행 있는 화면>/<읽은 화면> · FE 조치 대기 N행 → <출력 경로>`, 가이드 Glob 건수와 종류, 가이드 있는 행 수, 코드 근거 후보 있는 행 수, 칸 수 불일치 줄, fixlist 없는 화면
- 종료 코드는 항상 0. 건수 판정은 시험 파일이나 `--json` 요약으로 봄

## 읽는 규칙

- csv 모듈로 읽어 `layer` 칸이 `FE` 이고 `action_needed` 칸이 `Y` 인 행만 뽑음(fe_backlog.py 99줄)
- 원본줄 = 레코드 첫 물리 줄. 따옴표 안 줄바꿈이 있어도 시작 줄을 적음(fe_backlog.py 89~92줄)
- 머리 칸 수와 다른 레코드는 `bad_width` 에 줄 번호로 남김

## 출력 CSV 열

`화면ID, fix_id, row_id, 원본줄, target, asis_ref, apply, status, 가이드 파일 유무, 가이드 파일, 가이드 인용, 코드 근거 후보`

- 가이드 파일 유무: 아래 3곳 중 하나에 화면 가이드가 있으면 Y
  - `Doc/verify/<화면ID>/FE_GUIDE_*.md`
  - `Doc/gen/<화면ID>/*FE_GUIDE*.md`
  - `Doc/VMO_ROLES/fe/<화면ID>_*guide*.md`
- Glob `Doc/**/FE_GUIDE_*` 결과 중 `.md.bak` 사본과 `Doc/_doc_style/*.style.csv` 는 가이드로 치지 않음
- 가이드 인용: 행 본문에 적힌 `FE_GUIDE_<8자리>_<4자리>` 파일 이름
- 코드 근거 후보: `Doc/tobefacts/files.csv` 의 menu_id=<화면ID> 행 중 `features/` 아래 .ts, .tsx 파일에서 target, asis_ref 식별자를 찾은 `nscm-fe/<파일>:<줄>` 최대 3건. 후보일 뿐이라 판정 근거로 쓰지 않고 가이드 쓸 때 Read 로 다시 확인함

## 2026-12-09 실측값(test_fe_backlog.py)

- SCP0104: 9행, 원본줄 3, 4, 28, 50, 67, 69, 71, 86, 99. 3줄은 expected 칸 따옴표 안 쉼표가 있어도 칸 수 22
- 전체: 27화면 233행, 화면별 건수가 물리 줄 Grep 과 일치, 칸 수 불일치 0
- fe_21 요청 문장의 232행은 12-08, 12-09 실측에서 재현 안 됨(233행)
- 가이드 Glob `Doc/**/FE_GUIDE_*` 36파일 = 화면 가이드 원본 md 23, .bak 사본 2, style.csv 11
- SCP0104 만 돌린 출력: 9행 전부 가이드 Y, 코드 근거 후보 있는 행 8

## 시험

```
python -X utf8 tools/Role/fe/test_fe_backlog.py
```

- 항목: SCP0104 건수와 원본줄, 전체 27화면 건수 = Grep 실측, _backup_ 제외, SSP0015 여러 줄 레코드 시작 줄, 가이드 Glob 36파일 구성, 가이드 유무 칸 = 파일 존재, 합성 CSV 따옴표 안 쉼표와 줄바꿈, 출력 머리와 파일:라인 형식
- fixlist.csv 나 가이드 파일이 늘면 27화면, 36파일 기대값이 바뀜. 실패하면 Glob, Grep 으로 다시 재고 시험 기대값과 이 문서 실측값을 같이 고침
