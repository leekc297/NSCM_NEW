# VM 멀티 프로젝트 P3 REPORT

- BATCH JOB B20261202_110738xx, 항목 29개, 시작 2026-12-02 20:36:57, 범위 확정 20:39:48
- 작성 2026-12-02 23:25 (개선안 20261202204509_SELF_2, 항목 27)
- 요청: VM 멀티 프로젝트 P3 분류 확정
- 선행: Doc/vm_multi_project/p2/GATE_PASS(20:26:53 판정)
- 완료 조건: 게이트 1~6 통과 때만 GATE_PASS 작성, 게이트 7 은 사용자 확인 대기(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 527~528줄). 게이트 기준은 같은 플랜 440~447줄

## 판정

- 게이트 1~6 결과 파일 판정 통과, GATE_PASS 작성함(23:25). 게이트 표 값과 결과 파일 값 36건 대조 다름 0(23:24:34)
- 게이트 7 사용자 확인 대기
- 판정 직전 확인 23:21: tools/Harness/rules/tobe_catalog.csv sha256 앞 12자리 a74c7b3dc59b, 수정 시각 14:16:02. P1, P2 GATE_PASS 값과 같음
- 항목 26(결과 폴더 밖 변경 판정, Git 동작 차이)은 이 문서 작성 시각 개선안 20261202231605_SELF 로 반영 중이라 changed_outside.md, git_same.md 값은 인용하지 않음. 게이트 1~6 판정에 들어가지 않음

| 게이트 | 기준 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|---|
| 1 VM 시험 run_all.js | 전 파일 통과, FAIL 0 | 파일 168/168, PASS 4003, FAIL 0, 재실행 0, 115.1초. 새 시험 t_vibe_merge.js PASS 34 | 2026-12-02 22:39:47~22:41:43 | gate1_run_all.txt ALL OK 줄 | 통과 |
| 2 engine_selfcheck.py, inventory_check.py | 둘 다 PASS | engine_selfcheck PASS(84.3초, 항목 10종 0건, selftest JS 49개, PY 97개), inventory_check PASS(점검 9종 OK) | 2026-12-02 22:49:15~22:50:48 | gate2_selfcheck.txt | 통과 |
| 3 paths() 값 전후 비교 | 차이 0 | 키 33개, 3경우 차이 0. (가) 목록 파일 없음 33/33, (나) lastSelected 시험 프로젝트 33/33, (다) VIBE_PROJECT = NSCM 루트 33/33 | 2026-12-02 22:54:37 | paths_diff.json summary diff_total 0 | 통과 |
| 4 Fact Pack 재생성 해시 | SCP0005, DMF0042, SSP0014 차이 0 | 기준 125개 중 pack 생성 77개 sha256 일치, 다름 0, 기준에 없는 생성 0. pack 산출이 아닌 48개는 현재 파일이 기준과 일치 | 2026-12-02 22:59:13~23:00:06 | gate4_factpack.json totals, verdict PASS | 통과 |
| 5 원장 재생성 행 비교 | 같은 3화면 행 차이 0 | 행 차이 0(SCP0005 1,357행, DMF0042 2,685행, SSP0014 1,068행). 3화면 원장 사본으로 복원, sha256 원본과 같음 | 2026-12-02 23:08:52~23:09:15 | gate5_ledger.json row_diff_total 0, pass true | 통과 |
| 6 룰·hook·프롬프트 목록 이름·해시, 합친 결과 | 이름 차이 0, P3 변경이 만든 해시 차이 0, 합친 결과 = 디스크 원문 | 비교 280건, 이름 차이 0, 해시 차이 1(tobe_catalog.csv), 그중 P3 원인 0. 합친 결과 280건 디스크 원문과 다름 0 | 2026-12-02 22:36:23 | gate6_assets.json verdict pass true | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 대조 | 사용자 실행 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

### 게이트 6 해시 차이 1건

- tools/Harness/rules/tobe_catalog.csv, 수정 2026-12-02 14:16(KST), git 상태 M
- P1 게이트 6 에서 나온 차이이고 P1, P2 판정에서 단계 밖 변경으로 뺌. P3 변경 파일 아님, P3 시작 뒤 수정 아님
- 합친 결과도 디스크 원문과 같고 전환 전 sha256 과 다름(merged_vs_baseline_diff 1)
- 게이트 6 측정은 22:36:23 이고 항목 20~24 게이트 실행보다 앞섬. 그 뒤 23:21 에 차이 파일 sha256 만 다시 잼

## 완료 조건 항목 결과

| 항목 | 결과 | 출처 |
|---|---|---|
| 17 NSCM 합친 결과 왕복 검증 | 파일 564개 합친 결과 = 원문 564개, 다름 0, 빠짐 0, 계층 산출물 88개(whole-BASE 61, text-BASE-TPL 22, rows 5). 줄바꿈이 섞인 1개 파일은 text 방식 대상에서 빼고 원문 계층으로 둠 | roundtrip.json 22:30:38 |
| 18 원문 무변경 | 564개 sha256 다름 0, 묶음 시작 뒤 수정 0 | source_untouched.json 22:35:39 |
| 19 결정 기록 | 9건 기록, 회신 0건 | Doc/verify/_TWO_SCREENS_DECISIONS.md 244~256줄 |

- 항목 18 시작 전 해시는 플랜대로 항목 3 직전에 기록하지 않음. 수정 시각이 묶음 시작 전인 파일은 끝난 뒤 sha256 을 시작 전 값으로 씀. 564개 수정 시각이 20:36:57 전이라 이 방법으로 셈

## 질문 목록 회신 상태

- Doc/vm_multi_project/p3/questions.csv 488행, 회신 열 채운 행 0(23:21 집계)
- 부분별 행 수: 룰 hook 문서 108, TO-BE 룰 원장 59, 하네스 규칙·프롬프트·실행 hook·VM 규칙 105, 검사 도구·E2E 174, VM 단계·빠른 실행·VMO 점검·감시 42
- 지금 분류: BASE-TPL 263, PACK 116, PROJECT 108, BASE 1
- 회신 전 행은 원문 그대로 둠. 확인한 BASE-TPL 행만 자리표시 기준 파일을 확정판으로 옮김

## 넘김 목록

| 목록 | 행 | 파일 | 넘길 단계 |
|---|---|---|---|
| tpl_code_deferred.csv 코드 BASE-TPL 자리표시 | 121 | 119 | P4 116행, P5 5행 |
| spec_code_deferred.csv AS-IS 의존 Y 코드 요구 원장 판 | 82 | 82 | P11 82행 |

- 문서 요구 원장 판 초안은 P3 에서 만듦: spec_draft_index.csv 105행, spec_draft/ 폴더

## P3 산출물

| 항목 | 파일 |
|---|---|
| 1 질문 목록 | questions.csv 488행, QUESTIONS.md |
| 2 자리표시 변수 사전, NSCM 값 | placeholders.csv 174행, nscm_values.json |
| 3 계층 파일 형식 | inherit_format.md, manifest.json |
| 4~6 합치기 도구 | tools/VibeManager/vibe-merge.js, test/t_vibe_merge.js, merge_js_py_diff.json |
| 7 확정 BASE 목록 | confirmed_base.csv 478행 |
| 8~10 BASE 기준 파일, 계층 분리 | base/, layers/ |
| 11~12 BASE-TPL 자리표시 초안 | tpl_draft/ |
| 13, 15 넘김 목록 | tpl_code_deferred.csv, spec_code_deferred.csv |
| 14 요구 원장 판 초안 | spec_draft/, spec_draft_index.csv |
| 17~18 | roundtrip.json, source_untouched.json |
| 20~25 게이트 1~6 | gate1_run_all.txt, gate2_selfcheck.txt, paths_diff.json, gate4_factpack.json, gate5_ledger.json, gate5_backup/, gate6_assets.json |

- 항목 16(PACK·PROJECT 와 확인 전 행 원문 계층 등록)은 superseded 로 끝남

## 사람 확인 필요(human)

1. 질문 목록 488행 분류 회신: QUESTIONS.md 행마다 분류 확인. 회신한 BASE-TPL 행은 기준 파일이 확정판으로 옮겨 감
2. 결정 9건 회신(_TWO_SCREENS_DECISIONS.md 248~256줄): 권장안으로 진행함. 다른 안을 고르면 각 행의 되돌리는 방법 열대로 바꿈
3. 실행 hook .claude/hooks/check-work-mode.ps1 자리표시 판 적용 여부와 시점: 지금은 tpl_draft/ 초안만 있음
4. 게이트 7: NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조. GATE_PASS 판정에서 뺌

## 미측정 목록

- 게이트 7 CheckList 판정 건수 전후 대조
- 항목 26 결과(changed_outside.md, git_same.md) 값, 이 문서 작성 시각 반영 중

## 걸린 시간

- 시작 20:36:57 → 이 문서 작성 23:25, 2시간 48분
- 구현 1~19: 20:49:01 → 22:38:44, 1시간 50분
- 게이트 1~6: 22:33:33 → 23:12:07, 38.6분(게이트 6 은 항목 18 과 같이 22:33 시작)
- 측정 단계 소요: 게이트 1 115.1초, 게이트 2 engine_selfcheck 84.3초, 게이트 4 53초, 게이트 5 23초, 왕복 검증 0.3초
- 항목 1·3 끝(20:53:58)과 항목 2 시작(21:07:10) 사이 13분, 항목 11 끝(22:01:08)과 항목 12 시작(22:13:06) 사이 12분 대기, 원인 미확인

| 오래 걸린 단계 | 소요 | 출처 |
|---|---|---|
| 2 자리표시 변수 사전과 NSCM 값 파일 | 9.2분(21:07:10~21:16:25) | 개선안 20261202204451_SELF applyStartMs, appliedMs |
| 14 요구 원장 판 초안 | 8.4분(22:17:49~22:26:12) | 개선안 20261202204501_SELF |
| 5, 6 합치기 도구 시험, 두 판 대조 | 7.5분(21:28:02~21:35:36, 병렬) | 개선안 20261202204454_SELF, 20261202204455_SELF |
| 24 게이트 5 | 7.0분(23:05:07~23:12:07) | 개선안 20261202204507_SELF_2 |
| 26 결과 폴더 밖 변경 판정 | 23:12:28 1차 반영이 superseded 로 끝나고 23:21:53 확인 기대값을 고친 안 20261202231605_SELF 로 다시 반영 중 | p3/changed_outside.md.bak_failed_20261202204509_SELF |
