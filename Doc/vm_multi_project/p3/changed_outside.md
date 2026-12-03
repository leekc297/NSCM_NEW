# VM 멀티 프로젝트 P3 결과 폴더 밖 변경 판정

- 개선안 20261202231605_SELF, BATCH JOB B20261202_110738xx 항목 26. 20261202204509_SELF 의 확인 기대값(신규 도구 3개)을 측정값 2개로 고친 안
- 22:39 1차 시도와 23:15 2차 시도는 기대값 불일치로 되돌림. 보관본 .bak_failed_20261202204509_SELF 2개
- 시작 기준: BATCH 시작 2026-12-02 20:36:57. 시작 전 git status 기록이 없음. 끝 git status 줄 중 수정 시각이 20:36:57 이후인 줄을 시작 뒤 변경으로 셈
- 끝: 2026-12-02 23:22:22 git status --porcelain -uall 48,295줄, 이 중 수정 시각 20:36:57 이후 636줄
- 대조 스크립트: %TEMP%\p3_outside\p3_outside.py(저장소 밖, git 쓰기 명령 없음). 결과 p3_outside_before3.json
- 대상 개선안 25개: 항목 1~25(20261202204450~204508, 204502_SELF_2 는 superseded). 항목 26, 27 은 23:22:22 에 반영 전이라 changed_files 없음
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈. 20:36:57 전 변경과 뒤 변경을 줄 단위로 나누지 않음
- 한계 2: 원본 수정 시각을 그대로 가진 .bak 사본은 시각으로 잡히지 않음
- 결과 폴더 = Doc/vm_multi_project/p3

## 636줄 나눔

| 묶음 | 줄 |
|---|---|
| p3 결과 폴더 | 183 |
| P3 밖 변경 | 4 |
| .vibe/orch | 433 |
| 백업(.bak) | 3 |
| 다른 세션, VMO 기록, 검사 부산물 | 12 |
| 귀속 미확인 | 1 |

- 23:22:22 p3 결과 폴더 183줄에 이 파일과 git_same.md 는 아직 없음. 반영 뒤 재측정 값은 끝 절
- .vibe/orch 는 23:13:19 측정 425줄에서 8줄 늘어남. VMO 기록 파일이고 P3 산출 아님

## P3 밖 변경 4건

| 파일 | git 상태 | 수정 시각 | 개선안 | 종류 |
|---|---|---|---|---|
| tools/VibeManager/vibe-merge.js | ?? | 21:24:35 | 204453 | 신규 도구(합치기 JavaScript 판) |
| tools/Harness/vibe_merge.py | ?? | 21:32:50 | 204455 | 신규 도구(합치기 Python 판) |
| tools/VibeManager/test/t_vibe_merge.js | ?? | 21:31:39 | 204454 | 시험 |
| Doc/verify/_TWO_SCREENS_DECISIONS.md | M | 22:30:21 | 204504_SELF_2 | 결정 기록 |

- 개선안 번호는 20261202 뒤 6자리(접미 _SELF 생략)
- 신규 도구 2개, 시험 1개, 결정 기록 1개. 이번 안 확인 기대값과 같음
- 대상 개선안 25개 targets 중 결과 폴더 밖 항목도 위 4건(204453, 204454, 204455, 204504_SELF_2). 계획한 대상과 반영한 파일 일치
- 4건은 끝 git status 시작 뒤 636줄 안에 있음(빠진 파일 0)
- .vibe/tmp/tplcode_build.py, tplcode_verify.py 는 204500_SELF_2 가 남긴 생성, 검증 스크립트이고 changed_files 에 없음. changed_files 만 세는 요청 문단 기준에 따라 도구로 세지 않음
- vibe/project.json 수정 시각 13:42:51(P1 작성 시각) 그대로. P3 변경 아님

## 개선안 changed_files 합과 대조

- 대상 개선안 25개 changed_files 합 82건 = 결과 폴더 밖 4건 + p3 폴더 78건
- p3 폴더 78건 중 5건은 묶음 표기(base 아래 61개, spec_draft 아래 .spec.md 26개, tpl_draft 아래 hooks 11개, prompts 3개, rules 6개). 펼치면 107개 파일
- p3 폴더 시작 뒤 183줄 = changed_files 낱개 73건 + 묶음 107개 + confirmed_base.csv 1건 + 2차 시도 보관본 .bak_failed 2건

### confirmed_base.csv 1건: 20261202204456_SELF 기록 누락

- 수정 시각은 시작 뒤. .vibe/orch/proposals/20261202204456_SELF.json result.already_applied true, changed_files []
- 항목 7(확정 BASE 목록) 산출 파일이고 결과 폴더 안이라 판정에 영향 없음
- 기록 보완 1건: 20261202204456_SELF result.changed_files 에 Doc/vm_multi_project/p3/confirmed_base.csv 추가. 이번 대상 밖이라 고치지 않음

### 귀속 미확인 1건

| 파일 | git 상태 | 수정 시각 |
|---|---|---|
| tools/Harness/gate_baseline.tsv | M | 21:01:04 |

- P3 개선안 changed_files, VMO 반영 기록에 없음. P2 판정에서도 귀속 미확인(18:23:43). 쓰는 세션 미확인

## 그 밖 변경(P3 산출 아님)

| 묶음 | 줄 | 근거 |
|---|---|---|
| .vibe/orch | 433 | VMO 자체 기록 |
| tools/VibeManager/CHANGELOG.md, WORKLOG.md | 2 | VMO 반영 기록(23:12:07, 22:29:27) |
| BATCH 재시도 작업 | 3 | orch-batch.js, orchestra.js, test/t_orch_batch_retry.js(20:55:34~20:57:09). 204451_SELF 결과 note 에 '다른 작업 파일(orch-batch.js, t_orch_batch_retry.js)은 건드리지 않음' |
| 자비스 모드 작업 | 2 | orch-jarvis.js, test/t_orch_jarvis.js(20:54:29). .bak_20261202_bjhover 와 같은 시각 |
| .vibe/tmp 생성, 검증 스크립트 | 2 | tplcode_build.py, tplcode_verify.py(21:24:18~21:24:27). 204500_SELF_2 결과 note 에 '남김' |
| Doc/_doc_style 문장 규칙 검사 결과 | 2 | inherit_format.md.style.csv(20:51:17, 204452_SELF), changed_outside.md.style.csv(22:42:56, 이 항목 1차 시도) |
| Doc/verify/_engine_selfcheck.json | 1 | 게이트 2 engine_selfcheck.py 결과(22:50:45, 항목 21) |

- user_checks.json, user_rules.json 은 시작 뒤 수정 없음(0줄)

## 백업(.bak) 3줄

| 파일 | 수정 시각 | 작업 |
|---|---|---|
| tools/VibeManager/orch-batch.js.bak_20261202_retry | 20:55:08 | BATCH 재시도 작업 |
| tools/VibeManager/orchestra.js.bak_20261202_retry | 20:55:20 | BATCH 재시도 작업 |
| tools/VibeManager/orch-jarvis.js.bak_20261202_bjhover | 20:54:29 | 자비스 모드 작업 |

## 판정

- P3 밖 변경 4건: 신규 도구 2개(vibe-merge.js, vibe_merge.py), 시험 1개(t_vibe_merge.js), 결정 기록 1개(_TWO_SCREENS_DECISIONS.md). 계획한 targets 4건, 확인 기대값과 같음
- 4건 밖 P3 산출 0건. 그 밖 449줄(.vibe/orch 433, 백업 3, 다른 세션과 VMO 기록과 검사 부산물 12, 미확인 1)은 GATE_PASS 판정(항목 27)에서 P3 실패 사유로 세지 않음
- confirmed_base.csv 기록 누락 1건은 결과 폴더 안 파일이라 판정에 영향 없음

## 반영 뒤 재측정

- 23:23:26 git status 48,297줄, 시작 뒤 638줄. P3 밖 변경 4건 반영 전과 같음, 빠진 파일 0
- 늘어난 2줄: p3/changed_outside.md, p3/git_same.md. 2건 결과 폴더 안. 그 밖 묶음 줄 수 반영 전과 같음
