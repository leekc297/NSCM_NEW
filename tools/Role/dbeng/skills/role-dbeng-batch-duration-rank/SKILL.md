---
name: role-dbeng-batch-duration-rank
description: 배치 속도점검 회신([L2] 회차, [L1] END 설명, [L2-0] 대상별 값)으로 Doc/PERF_점검/BATCH/<도메인>/<대상>_진행순서_<일자>.md 순위표를 만들 때 쓴다. 손으로 표를 쓰지 않고 batch_duration_rank.py 를 돌린다. END 설명 [분:초] 보정, 첫 START ~ END 계산, 호출 1번 START 2번 묶음, 같은 값 같은 순위를 처리한다.
---

# 배치 회차 소요 순위표

## 근거 파일

- 생성기: tools/Role/dbeng/batch_duration_rank.py
- 시험: tools/Role/dbeng/test_batch_duration_rank.py, 고정 입력 tools/Role/dbeng/batch_duration_rank_fixture_20261204_1545.json
- 손으로 만든 기준 표: Doc/PERF_점검/BATCH/SCP/PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_진행순서_20261204.md:11-49 (결정 B3, B5, P11)
- 회차 SQL: Doc/PERF_점검/BATCH/SCP/BATCH_속도점검_PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36_20261204_1545.sql:147-226 ([L2], [L2-0])
- 회차 짝 맞춤, START 2번 기록 SP: role-dbeng-batch-log-runs 스킬 2~4절

## 1. 실행

회신 파일 실행(쉼표, 탭, | 구분, 머리 행 필요):

```
python tools/Role/dbeng/batch_duration_rank.py --runs <L2 결과> --end-desc <L1 END 행> --summary <L2-0 결과> --targets <대상 목록 파일 또는 쉼표 목록> --domain SCP --date 20261204 --name PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36
```

| 인자 | 머리 행 |
|---|---|
| --runs | PROGRAM_NAME, START_DATE, END_DATE, END_TYPE, ELAPSED_MIN |
| --end-desc | PROGRAM_NAME, EVENT_DATE, DESCRIPTION (END 행만. EVENT_DATE = 회차 END_DATE 인 회차에 붙음) |
| --summary | TARGET, RUNS, DONE_RUNS, ERR_RUNS, AVG_MIN, MAX_MIN, LAST_MIN (회차 행이 없는 대상에만 씀) |

고정 입력 JSON 으로 돌릴 때: `python tools/Role/dbeng/batch_duration_rank.py --json <파일> --out-dir <폴더>`.
같은 이름 파일이 있으면 --force 없이는 쓰지 않음. 손으로 만든 진행순서_20261204.md 는 --force 로 덮지 않음.

## 2. 계산 규칙

1. 회차 소요: END 설명 [분:초] 값을 먼저 씀. 대괄호 없는 시각(13:29:12)은 소요로 읽지 않음. 없으면 첫 START ~ END(ERROR) 시각 차. 시작, 종료 초가 둘 다 0 이면 분 단위로 보고 최대, 최근을 정수로 적음(기준 표 10위 4, 3).
2. START 2번 묶음: END 없는 START 바로 뒤 START 가 60초(--double-start-sec) 안이면 한 회차. KNOWN_DOUBLE_START(PR_SCP_XLS_PSI_GLOBAL_S, PR_SCP_RPT_GLOBAL_PSI_STD_DIO)는 간격과 무관하게 묶음. --double-start 를 주면 이 목록 대신 씀.
3. 평균 = 끝난 회차 소요 평균을 소수 1자리 반올림(0.5 올림). 최근 = 시작 시각이 가장 늦은 끝난 회차.
4. 순위 = 평균 큰 순서, 같으면 최대 큰 순서. 둘 다 같으면 같은 순위, 다음 순위는 건너뜀([L2-0] RANK). 같은 순위 안은 대상 이름 순.
5. 끝난 회차 없는 대상은 그 뒤, 로그 0건 대상은 맨 뒤에 대상 목록 순서로 적음.
6. 보정 칸: JSON note 가 있으면 그 글, 없으면 'END 설명 값 나열', '첫 START ~ END', '호출 1번 START 2번 묶음' 중 해당하는 것, 없으면 '없음'.

## 3. 고정 입력 JSON 형식

```json
{"domain": "SCP", "date": "20261204", "name": "...", "source_line": "근거 회신 글",
 "targets": ["대상", "..."],
 "data": {"대상": {"note": "보정 칸 글",
                  "runs": [{"start": "2026-12-01 09:00:00", "end": "...", "end_type": "END", "end_desc": "... [02:19]"},
                           {"end_type": "END", "end_mmss": "40:00"},
                           {"end_type": "END", "start_end_min": 4}],
                  "summary": {"runs": 9, "done_runs": 7, "err_runs": 4, "avg_min": "24.9", "max_min": "77.1", "last_min": "0.5"}}}}
```

## 4. 1545 고정 입력의 한계

- 2026-12-04 15:46 클라우드 회신 원문은 대화로 받아 저장 파일이 없음. 고정 입력은 진행순서 md 표에서 옮김.
- 회차 값으로 넣은 대상은 1위(END 설명 2개), 8위(END 설명 4개), 10위(분 단위 4, 3, 3) 3개. 나머지 23개는 [L2-0] 대상별 값이라 계산 시험은 순위, 서식만 확인함.
- 다음 회신부터 [L2], [L1] END 행, [L2-0] 결과를 Doc/PERF_점검/BATCH/<도메인>/ 아래 txt 로 저장해 두면 --runs 경로로 전 대상을 회차부터 다시 셀 수 있음.
