---
name: role-fe-fe-backlog-kind
description: FE 조치 대기 행(fixlist.csv layer=FE, action_needed=Y)을 증상 문구로 재측정 대상, 사용자 판정, 실측 차이로 나눠 화면별로 셀 때 씀. FE 코드 수정 대상 건수에서 '[근거 불충분]' 행을 빼야 할 때 tools/Role/fe/fe_backlog.py 의 '대기 종류' 열과 kind_per_screen 요약을 봄.
---

# FE 조치 대기 행 대기 종류

근거 파일(2026-12-09 확인)

- 분류 함수: `tools/Role/fe/fe_backlog.py` classify_kind(symptom, grade)
- 시험: `tools/Role/fe/test_fe_backlog.py` t_kind (2026-12-09 실행 FAIL 0건)
- 입력: `Doc/verify/<화면ID>/fixlist.csv` symptom, grade 열
- 출력: `Doc/VMO_ROLES/fe/fe_backlog.csv` '대기 종류' 열(원본줄 다음 칸)

## 판정 순서

1. 재측정 대상: symptom 에 '근거 불충분' 또는 '근거 부족'. 2026-12-09 전체 11행, 11행 DMF0082, grade '출처 미기록'. 실측 내용 없이 FAIL 로 남은 행이라 FE 코드를 고치기 전에 다시 잼.
2. 사용자 판정: symptom 이 '[사용자판정]' 으로 시작하거나 grade = '사람'. 2026-12-09 전체 7행(SCP0016 2, SCP0104 3, SCP0127 1, SSP0020 1).
3. 실측 차이: 그 밖. 2026-12-09 전체 215행.

symptom 중간에 '사용자 판정' 단어만 있는 행(SCP0096:19, SCP0111:35 스냅샷 행, grade 기계)은 실측 차이로 둠. 그래서 '사용자 판정' 은 앞머리 '[사용자판정]' 으로만 잡음.

## 쓰는 법

```
python tools/Role/fe/fe_backlog.py            # 전체 → 화면별 '재측정 대상 n · 사용자 판정 n · 실측 차이 n' 출력
python tools/Role/fe/fe_backlog.py DMF0082 --json   # kind_total, kind_per_screen 키
python tools/Role/fe/test_fe_backlog.py       # 시험
```

FE 코드 수정 대상 건수 = 실측 차이 + 사용자 판정. 재측정 대상은 재측정 쪽으로 넘김.

## 주의

- 요청 문장의 'DMF0082 fixlist.csv:296' 은 FX-DMF0082-293, action_needed=N 행이라 대기 행이 아님. 재측정 대상 시험은 바로 뒤 298줄(FX-DMF0082-295)을 씀.
- 원본줄은 csv 레코드 첫 물리 줄. Grep 줄 번호와 다를 수 있음(따옴표 안 줄바꿈).
