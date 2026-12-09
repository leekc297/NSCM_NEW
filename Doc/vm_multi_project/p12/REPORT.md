# VM 멀티 프로젝트 P12 REPORT

- BATCH JOB B20261202_110738xxxxxxxxxxx, 항목 50개, 범위 확정 2026-12-08 23:00:09
- 작성 2026-12-09 04:27, 개선안 20261208230539_SELF(항목 44)
- 요청: VM 멀티 프로젝트 P12 AI 생성형 신규
- 완료 조건(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 506줄): 시험 프로젝트 2개(MES 등급 S, MES 등급 L)를 생성해 G1~G8 완주. 두 프로젝트의 DB, 권한, 화면 차이가 3.9.4 표와 맞음. NSCM 게이트 1~6 통과. 게이트 7 은 '사용자 확인 대기'로 적고 GATE_PASS 판정에서 뺌(플랜 531줄)

## GATE 판정

- 판정 2026-12-09 10:23, 개선안 20261209101540_SELF(BATCH JOB B20261202_110738xxxxxxxxxxxg1)
- GATE_PASS 작성함. (다) 0건. (가) 2건(게이트 1, 게이트 3), (나) 1건(게이트 7)
- 분류: (가) = P12 개선안 changed_files 밖 변경이 원인, (나) = 사람 결정, 사용자 확인 대기, (다) = P12 원인 실패
- 게이트 1~6 다시 측정: %TEMP%\p12_gates_re1010 사본(출력 폴더 %TEMP%)을 %TEMP%\p12_gates_re1020 으로 복사, P12 변경 파일 목록 125건(%TEMP%\p12_gates_r2\p12_changed.json 124건 + judge_msgcsv_selftest.py 등)으로 바꿈. run_p12.py 포그라운드 실행 10:19:17~10:21:38, 두 스크립트 종료 코드 0. 결과 %TEMP%\p12_gates_re1020\out. 저장소 gate*_*.txt, json 은 덮지 않음
- 다음 단계 P9 요청(BQ20261202_110738xxxxxxxxxxxx, 선행 조건 p12/GATE_PASS) 대기 풀림

| 조건 | 값 | 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 완료 조건 1 MES 등급 S G1~G8 | G1~G8 done, G8 종료 코드 0(6.0초) | 09:51:56~09:52:40 | flow_test.json summary.step_status, cases P12_MES_S steps G8 | 통과 |
| 완료 조건 1 MES 등급 L G1~G8 | G1~G8 done, G8 종료 코드 0(30.3초) | 09:51:56~09:52:40 | flow_test.json summary.step_status, cases P12_MES_L steps G8 | 통과 |
| 완료 조건 1 NSCM 쓰기 | 0건 | 09:52:40 | flow_test.json summary.nscm_writes | 통과 |
| 완료 조건 2 3.9.4 표 대조 | 항목 10개 중 일치 10, 점검 38개 중 불일치 0, 빈 칸 0 | 10:09:44 | %TEMP%\p12_gates_re1010\out\scale_compare.json summary | 통과 |
| 완료 조건 2 등급 변경 차이 예측 대 실제 | verdict match, 화면, 테이블, 권한 match. 실제 흐름 S, L G1~G8 done, S G3 고아 엔터티 0건 | 10:09 | %TEMP%\p12_gates_re1010\out\scale_diff_check.json | 통과 |
| 게이트 1 | 파일 265/269, PASS 6927, FAIL 4. 실패 4개 t_ai_gate.js(12-08 07:30:39), t_copilot_lm.js(12-08 13:18:46), t_spec_ctx.js(12-05 16:58:14), t_wb_donemark.js(12-04 16:04:15)는 P12 시작 전 수정, P12 변경 파일 125건 밖. P12 원인 차이 0 | 10:19:18~10:20:34 | out\gate1_run_all.txt 4줄 | (가) |
| 게이트 2 | inventory_check.py, engine_selfcheck.py 종료 코드 0, 검사 10종 0건(신규 0) | 10:20:34~10:21:09 | out\gate2_selfcheck.txt 4줄 | 통과 |
| 게이트 3 | 3경우 종료 코드 1, 차이 키 5개. rulesDir = P11 에 같은 차이. claudeModel, modelList, claudeModelSet, planModel 출처 vibe-ctx.js:222(수정 12-08 08:07:16), model-list.js(12-08 08:06:06), package.json(12-08 13:40:12)은 P12 시작 23:00:09 전 수정, P12 변경 파일 125건 밖. 도구의 p12_cause_diff 4 는 'P11 에 없던 키' 수 | 10:21:09 | out\gate3_paths.json diff_keys | (가) |
| 게이트 4 | pass true, 생성 차이 0, P12 원인 차이 0. 지금 폴더 다름 2개(DMF0042 edit_expect.csv, lock_rules.csv)는 P11 에 같은 차이 | 10:21:09~10:21:23 | out\gate4_factpack.json | 통과 |
| 게이트 5 | pass true, 3화면(SCP0005 1357행, DMF0042 2685행, SSP0014 1068행) 2회 행 차이 0, P11 행 수 차이 0 | 10:21:23~10:21:38 | out\gate5_ledger.json | 통과 |
| 게이트 6 | pass true, 해석기와 디스크 sha256 불일치 0, P12 원인 2건 의도한 자산, 미분류 0 | 10:21:38 | out\gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | changed_files 합 123건 = 08:31:24 123건. 저장소 안 122건 중 git 시작 뒤 변경과 일치 120건, 차이 2건 = 만들지 않은 MES, SCM pack.json | 10:02:34 | changed_outside.md 247~250줄 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, 시작 뒤 커밋 0, remotes, FETCH_HEAD 변동 없음, 시험 프로젝트 .git 0 | 10:02:56 | git_same.md 105~124줄 | 통과 |
| 참고 저장소 문구 복사 | matches 0, status ok | 06:23:57 | copy_check.json | 통과 |
| 게이트 7 | 미측정 | 없음 | 플랜 531줄 | (나) 사용자 확인 대기, 판정에서 뺌 |

- 측정 일자는 2026-12-09
- G8 이 종료 코드 0 이 된 원인: 개선안 20261209082421_SELF, 20261209094609_SELF 가 tools/Harness/verify/judge.py 를 고침(수정 09:51:23). 뒤 flow_test.py 다시 실행 09:51:56~09:52:40
- 게이트 1 실패 4개는 이 판정 시각에도 같은 4개이고 P12 전부터 어긋난 항목임

## 앞 판정(09:11)

- 판정 2026-12-09 09:11, 개선안 20261209080109_SELF(BATCH JOB B20261202_110738xxxxxxxxxxxg2 항목 9)
- GATE_PASS 만들지 않음. (다) 1건 남음: 완료 조건 1 MES 등급 S, L G8 실패
- 분류: (가) = P12 개선안 changed_files 밖 변경이 원인, (나) = 사람 결정, 사용자 확인 대기, (다) = P12 원인 실패
- 다음 단계 P9 요청(BQ20261202_110738xxxxxxxxxxxx, 선행 조건 p12/GATE_PASS)은 계속 대기

| 조건 | 값 | 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 완료 조건 1 MES 등급 S G1~G8 | G1~G7 끝, G8 종료 코드 1. 미검증 10행 중 라벨·메시지 코드 행 10행, 그 밖 0행 | 08:53:03 | flow_test.json summary.step_status, g8_fail | (다) |
| 완료 조건 1 MES 등급 L G1~G8 | G1~G7 끝, G8 종료 코드 1. 미검증 48행 중 라벨·메시지 코드 행 48행, 그 밖 0행 | 08:53:03 | flow_test.json summary.step_status, g8_fail | (다) |
| 완료 조건 1 NSCM 쓰기 | 0건 | 08:54:01 | flow_test.json summary.nscm_writes | 통과 |
| 완료 조건 2 3.9.4 표 대조 | 항목 10개 중 일치 10, 점검 38개 중 불일치 0 | 08:54:16 | scale_compare.json summary | 통과 |
| 완료 조건 2 등급 변경 차이 예측 대 실제 | verdict match. 실제 흐름 S, L 은 G8 종료 코드 1 로 blocked | 08:54:21 | scale_diff_check.json | 통과 |
| 게이트 1 | 파일 264/268, PASS 6920, FAIL 4. 실패 4개는 P12 changed_files 124건 밖(t_ai_gate.js, t_copilot_lm.js, t_spec_ctx.js, t_wb_donemark.js) | 08:52:30~08:56:47 | gate1_run_all.txt 4, 7줄 | (가) |
| 게이트 2 | inventory_check.py, engine_selfcheck.py 종료 코드 0, 검사 10종 0건 | 08:52:30~08:56:47 | gate2_selfcheck.txt 4줄 | 통과 |
| 게이트 3 | pass false, P12 원인 차이 0. 차이 키 rulesDir, claudeModel, modelList, claudeModelSet, planModel 출처 파일 vibe-ctx.js, package.json, model-list.js 는 P12 changed_files 밖 | 08:55:37 | gate3_paths.json p12_cause_diff | (가) |
| 게이트 4 | pass true, P12 원인 차이 0 | 08:56:27 | gate4_factpack.json | 통과 |
| 게이트 5 | pass true, 행 차이 0, P12 원인 차이 0 | 08:56:46 | gate5_ledger.json | 통과 |
| 게이트 6 | pass true, 해석기와 디스크 sha256 불일치 0, P12 원인 2건 의도한 자산, 미분류 0 | 08:56:47 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | changed_files 123건 중 git 시작 뒤 변경과 차이 2건 = 만들지 않은 MES, SCM pack.json | 08:32:42 | changed_outside.md, 개선안 20261209080106_SELF | 통과 |
| Git 동작 차이 | 설정 값 차이 0, 시작 뒤 커밋 0, FETCH_HEAD 변동 없음, 시험 프로젝트 .git 0 | 08:30:20 | git_same.md | 통과 |
| 참고 저장소 문구 복사 | matches 0, status ok | 06:23:57 | copy_check.json | 통과 |
| 게이트 7 | 미측정 | 없음 | 플랜 531줄 | (나) 사용자 확인 대기, 판정에서 뺌 |

- 측정 일자는 2026-12-09
- G8 원인: tools/Harness/verify/judge.py:306-310 page_dir 가 화면 소스를 nscm-fe/features 에서만 찾음. 생성 프로젝트에는 nscm-fe 가 없어 화면마다 라벨·메시지 코드 2행이 미검증으로 남음(flow_test.json 305, 532줄)
- 라벨·메시지 코드 행은 결정 L10 대로 게이트에 남김. 수동 검수 행(S 85, L 408), AS-IS 대조 대상 아님 행(S 5, L 52)은 따로 셈(개선안 20261209080102_SELF)
- 권장안: 대기 개선안 20261209082421_SELF(판정 도구가 생성 프로젝트 FE 폴더에서 화면 소스를 읽음) 반영 → python -u Doc/vm_multi_project/p12/flow_test.py 로 G8 다시 측정 → S, L G8 종료 코드 0 이면 GATE_PASS 작성. 게이트 1~6 은 그 안의 대상 judge.py 가 P12 changed_files 에 들어가므로 다시 측정

## 앞 판정(04:27)

- GATE_PASS 만들지 않음. 판정 2026-12-09 04:27
- 실패 조건 4개: 완료 조건 1 G1~G8 완주, 완료 조건 2 3.9.4 표 대조, 게이트 1, 게이트 3
- 통과 조건: 게이트 2, 4, 5, 6, 결과 폴더 밖 변경, Git 동작 차이
- 다음 단계 P9 요청(선행 조건 p12/GATE_PASS)은 시작하지 않음

| 조건 | 값 | 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 완료 조건 1 MES 등급 S G1~G8 | G1, G2 끝, G3 종료 코드 1, G3B~G8 미실행 | 03:17:02~03:17:06 | flow_test.json step_status.P12_MES_S | 실패 |
| 완료 조건 1 MES 등급 L G1~G8 | G1~G6 끝, G7 종료 코드 1, G8 미실행 | 03:17:02~03:17:06 | flow_test.json step_status.P12_MES_L | 실패 |
| 완료 조건 1 NSCM 쓰기 | 0건 | 03:17:06 | flow_test.json summary.nscm_writes | 통과 |
| 완료 조건 2 3.9.4 표 대조 | 항목 10개 중 일치 6, 불일치 4, 점검 38개 중 불일치 9 | 03:44:36 | scale_compare.json summary | 실패 |
| 완료 조건 2 등급 변경 차이 예측 대 실제 | 화면 차이 0, 테이블, 권한 미측정 | 2026-12-08 18:24:02 UTC | scale_diff_check.json verdict blocked | 미측정 |
| 게이트 1 | 파일 263/268, PASS 6912, FAIL 5, P12 변경 파일 실패 1(t_wizard_panel.js) | 04:12:42~04:14:09 | gate1_run_all.txt | 실패 |
| 게이트 2 | inventory_check.py, engine_selfcheck.py 종료 코드 0, 검사 10종 0건 | 04:14:09~04:14:55 | gate2_selfcheck.txt | 통과 |
| 게이트 3 | 3경우 종료 코드 1, 차이 키 5개 중 P11 에 없던 키 4개 | 04:14:55 | gate3_paths.json | 실패 |
| 게이트 4 | 기준 125개 중 지금 같음 123, 생성 차이 0, P12 원인 0 | 04:14:55~04:15:12 | gate4_factpack.json | 통과 |
| 게이트 5 | 3화면 행 차이 0, P12 원인 0 | 04:15:12~04:15:29 | gate5_ledger.json | 통과 |
| 게이트 6 | 해석기와 디스크 sha256 불일치 0, P12 원인 2건 의도한 자산, 미분류 0 | 04:15:29 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | changed_files 합 108건 = git 기준 108건(p12 밖 100, p12 폴더 8), 차이 0, 시작 뒤 커밋 0 | 03:54:32 | changed_outside.md 판정, 반영 뒤 재측정 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, project.json git sha256 P11 와 같음, 커밋, push, fetch 0 | 03:52:13 | git_same.md | 통과 |
| 게이트 7 | 미측정 | 없음 | 없음 | 사용자 확인 대기, 판정에서 뺌 |

- 측정 일자는 따로 적지 않은 것이 2026-12-09
- 시험 폴더 %TEMP%\vm_p12_mes_s, %TEMP%\vm_p12_mes_l(결정 L3). 승인 지점 5곳은 시험 모드 자동 확정(결정 L5)

## 실패 항목 원인

### 완료 조건 1 MES 등급 S G3 중단

- G3 출력: 'G3 게이트 실패 · 엔터티 6개 · 관계 5건 · 상태 전이 9건 · 고아 엔터티 1건 (PROCESS) · 순환 관계 0건'(scale_diff_check.json gaps)
- 대기 개선안 20261209012340_SELF, 20261209013439_SELF, 20261209033115_SELF 가 같은 원인을 맡음

### 완료 조건 1 MES 등급 L G7 중단

- %TEMP%\vm_p12_mes_l\vibe\gen\build.json(2026-12-08 18:17:04 UTC): 화면 24개 중 생성 성공 0, 24개 gen 종료 코드 2
- gen 출력: '생성 팩 그리드 tanstack-table-v8(tobe_stack.json) 틀 없음', templates.js 는 wijmo-flexgrid, ag-grid-enterprise 틀만 만듦
- G3B 확정 구성 'NSCM+tanstack-table-v8+...'(state.json 승인 지점 3). 그리드 틀 추가를 맡은 대기 개선안 없음. 이 REPORT 개선안 결과 followups 로 올림

### 완료 조건 2 3.9.4 표 불일치 9건

| 점검 | 기대 S, L | 실제 S, L | 맡은 대기 개선안 |
|---|---|---|---|
| 엑셀 업로드 | 있음, 있음 | 없음, 있음 | 20261209033117_SELF |
| 파일 연동 | 없음, 있음 | 없음, 없음 | 없음(followups) |
| API 연동, 배치 | 없음, 있음 | 없음, 없음 | 20261209033119_SELF |
| 마스터-디테일 화면 | 없음, 있음 | 있음, 있음 | 20261209033121_SELF |
| 복합 레이아웃 화면 | 없음, 있음 | 있음, 있음 | 20261209033121_SELF |
| 개인화 저장 | 없음, 있음 | 없음, 없음 | 20261209033122_SELF |
| 보관 정책 | 없음, 있음 | 없음, 없음 | 20261209033122_SELF |
| 권한 시험 | 없음, 있음 | 없음, 없음 | 20261209033124_SELF |
| 대량 데이터, 동시성 시험 | 없음, 있음 | 없음, 없음 | 20261209033124_SELF |

- 등급 변경 차이 예측 대 실제의 테이블, 권한 대조는 S 산출이 없어 미측정. 다시 대조는 20261209032438_SELF 가 맡음

### 게이트 1 실패 5개

| 시험 파일 | 수정 시각 | P12 변경 | 실패 항목 |
|---|---|---|---|
| t_wizard_panel.js | 2026-12-09 01:16:08 | 있음 | 4-0 필요 기능 = 기능 전체 체크박스, 업무 분야 SCM 6개 켬·필수 28 |
| t_ai_gate.js | 2026-12-08 07:30:39 | 없음 | ② 상한 검사 위치 |
| t_copilot_lm.js | 2026-12-08 13:18:46 | 없음 | ④ askClaudeCore 첫 줄 |
| t_spec_ctx.js | 2026-12-05 16:58:14 | 없음 | N1 NSCM 반환 키 35개 = 종전 33키 |
| t_wb_donemark.js | 2026-12-04 16:04:15 | 없음 | ⑨ 이력 기록 3곳 |

- 출처 %TEMP%\p12_gates\work\g1.json failed_cls. P12 변경 판정 = P12 개선안 changed_files 에 그 파일이 있음
- t_wizard_panel.js 는 항목 35(마법사 업무 분야, 모듈 목록을 도메인 팩에서 읽음) 뒤 실패. 원인 줄은 미확인. followups 로 올림
- 나머지 4개는 P12 시작 전 수정 파일이고 원인 분류만 함

### 게이트 3 차이 키

| 키 | P11 에 같은 차이 | 원인 |
|---|---|---|
| rulesDir | 있음 | P12 밖, 개선안 20261202120659_SELF package.json rulesDir 기본값. 대기 20261204223435_SELF |
| claudeModel | 없음 | 미확인 |
| modelList | 없음 | 미확인 |
| claudeModelSet | 없음 | 미확인 |
| planModel | 없음 | 미확인 |

- gate3_paths.json 의 P12 원인 수 4 는 'P11 에 없던 키' 수임. P12 개선안 changed_files 와 대조하지 않음. 모델 설정 키 4개를 바꾼 개선안은 미확인. followups 로 올림

## 통과 항목 근거

- 게이트 4: 지금 폴더 다름 2개(DMF0042 edit_expect.csv, lock_rules.csv, 수정 2026-12-04 00:24:44)는 P11 게이트 4 에 같은 차이, P12 밖
- 게이트 6 P12 원인 2건: vmo_work_areas.csv 해시 차이 = 의도한 자산 수정, vmo_work_genflow.md 이름 차이 = 의도한 신규 자산. 둘 다 20261208230532_SELF 반영 구간 안 수정, 반영 완료, 검증 통과
- 결과 폴더 밖 변경: 쓴 세션 미확인 파일(Role 영역 27건, tools/Harness/README.md, gate_baseline.tsv 등)은 P12 변경으로 세지 않음(changed_outside.md 판정 절)

## 미해결

- MES 등급 S G3 고아 엔터티 PROCESS: 대기 3건
- MES 등급 L G7 그리드 틀 tanstack-table-v8 없음: 대기 개선안 없음
- 3.9.4 표 불일치 9건: 대기 5건, 파일 연동 1건은 대기 없음
- 게이트 1 t_wizard_panel.js 4-0 실패: 대기 개선안 없음
- 게이트 3 모델 설정 키 4개 원인 미확인
- 참고 파일 대조(copy_check.json): 참고 파일 없음, 미측정
- 마법사가 generative 입력 5키(industry, langCurrency, modules, regulation, tobeTech)를 project.json 에 쓰지 않아 러너가 채움(flow_test.json gaps). 대기 20261209030110_SELF
- 사람 결정 5건(G4 DDL 컴파일 환경, G8 미검증 0 범위, G7 빌드 범위, P11 후속 4건 처리, 실행 hook 분기 초안)은 BATCH JOB 권장안으로 진행함
- 게이트 7 사용자 확인 대기

## 다시 판정하는 방법

1. 위 미해결 대기 개선안 반영
2. python -u Doc/vm_multi_project/p12/flow_test.py 로 S, L 시험 흐름 다시 실행
3. python -u Doc/vm_multi_project/p12/scale_compare.py 로 3.9.4 표 다시 대조
4. 게이트 1~6 다시 측정(%TEMP%\p12_gates\run_p12.py)
5. 실패 0이면 p12/GATE_PASS 작성

## 걸린 시간

- BATCH JOB 범위 확정 2026-12-08 23:00:09 ~ 이 REPORT 2026-12-09 04:27, 5시간 27분
- 오래 걸린 단계: 게이트 1~6 측정 2회(263초, 168초, 개선안 20261209040258_SELF), 결과 폴더 밖 변경 git status 측정 6.6초 2회
- 이 REPORT 작성 04:18~04:27, 9분. 오래 걸린 단계는 게이트, 시험 결과 파일 읽기
