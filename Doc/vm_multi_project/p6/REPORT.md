# VM 멀티 프로젝트 P6 REPORT

- BATCH JOB B20261202_110738xxxxx, 항목 37개, 범위 확정 2026-12-04 19:36:53
- 작성 2026-12-04 22:24, 개선안 20261204194601_SELF(항목 33)
- 요청: VM 멀티 프로젝트 P6 생성 마법사와 스킬 표
- 완료 조건: 생성 시험 3종(전환, 신규, 유지보수), 있는 파일 덮기 0, TO-BE 제안 시험, 스킬 표 시험(내려받기 0), 게이트 1~6. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 501줄(P6 시험 기준), 443~450줄(게이트 기준). GATE_PASS 는 게이트 1~6 통과 때만 작성, 게이트 7 은 사용자 확인 대기(같은 플랜 530~531줄)

## 판정

- GATE_PASS 판정은 항목 35(20261204194602_SELF)에서 함. 이 보고서 작성 때 p6/GATE_PASS 없음(22:24:13 확인)
- 항목 35 는 게이트 3 결과 파일 pass false 로 GATE_PASS 를 만들지 않음. 22:57 다시 판정해 GATE_PASS 작성(GATE 판정 절)
- 생성 시험 3종, 덮기 0, TO-BE 제안 시험, 스킬 표 시험, 게이트 1, 2, 4, 5, 6 결과 파일 pass true
- 게이트 3 결과 파일 pass false. 3경우 종료 코드 1, 원인 rulesDir 1키(P5 게이트 3 과 같은 차이, P6 원인 차이 0). P5 는 같은 값을 '통과(P5 밖 차이)'로 판정함
- 결과 폴더 밖 변경, Git 동작 차이 0
- 게이트 7, 마법사 실화면은 사용자 확인 대기

## 1. 선행 조건

- Doc/vm_multi_project/p5/GATE_PASS 있음(2026-12-04 12:30 작성)

## 2. 구현 항목

| 순서 | 개선안 | 내용 | 상태 |
|---|---|---|---|
| 1 | 194526_SELF | 결정 목록 W1~W7 | 반영 |
| 2~5 | 194527, 194528, 194529, 194531_SELF | tools/catalog/ components.json, business_needs.json, stack_presets.json, scale_profiles.json | 반영 |
| 6~8 | 194554, 194544, 194545_SELF | 팩 pack.json 스킬 키, vm-skills.js, 스킬 받기 후보와 승인 뒤 설치 경로 | 반영 |
| 9 | 194541_SELF | 새 프로젝트 파일 틀 tools/VibeManager/templates/project/ | 반영 |
| 10, 11 | 194546, 194547_SELF | 단계별 스킬 목록, VS Code 설정 분류표 settings_class.csv | 반영 |
| 12 | 194548_SELF | harness.json 기본값과 프로젝트 덮어쓰기 | 36번이 대신함 |
| 13~22 | 194532, 194533, 194539, 194535~194538, 194540, 194542, 194543_SELF | 마법사 모델, AS-IS 훑기, 상속 미리보기, TO-BE 분석과 제안, AI 제안 호출부, 확정 결과, 생성 엔진, 팩 없음 표시, 생성 뒤 점검 | 반영 |
| 23~26 | 194549~194552_SELF | 마법사 화면 1~3, 스킬 표, extension.js, package.json 연결, 판 번호 3.0 | 반영 |
| 27 | 194553_SELF | 설치 폴더 반영 | 반영 |
| 28~30 | 194555, 194556, 194557_SELF | 생성 시험 3종, TO-BE 제안 시험, 스킬 표 시험 | 반영 |
| 31 | 194558_SELF | 게이트 1~6 측정 | 37번이 대신함 |
| 32 | 194559_SELF | 결과 폴더 밖 변경, Git 동작 차이 | 반영 |
| 33 | 194601_SELF | 이 보고서 | 이번 반영 |
| 34 | 194600_SELF | 문장 규칙 검사 | 반영(22:28:20, 위반 0) |
| 35 | 194602_SELF | GATE_PASS 판정 | 반영(GATE_PASS 미작성). 224306_SELF 가 다시 판정 |
| 36 | 204054_SELF | 12번 다시 반영(기본값 파일 신규 표시) | 반영 |
| 37 | 220457_SELF | 게이트 1~6 측정(게이트마다 앞쪽 실행) | 반영 |

- 개선안 번호는 20261204 뒤 6자리
- 이미 반영 6건(프로젝트 목록과 전환, 프로젝트별 .vibe, 창 상태 키, VMO 감시 1개 프로젝트, 팩 skills 읽기, project.json 쓰기 함수)은 BATCH 목록 10~15줄

## 3. P6 시험

| 시험 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 생성 시험 3종 | 전환, 신규, 유지보수 3/3 통과. 2회째 실행 새로 씀 0, 건너뜀 6(내용 다름 2), 파일 수 8 → 8 | 21:55:12~21:55:15 | create_test.json summary, results | 통과 |
| 있는 파일 덮기 | 덮은 파일 0, 시험 중 git 명령 0, 자식 프로세스 0, 저장소 git status 차이 0(49,767 → 49,767), ~/.vibe-manager/projects.json 전후 같음(없음) | 21:55:12~21:55:15 | create_test.json summary | 통과 |
| TO-BE 제안 시험 | 신규 MES 1종. 안 선택만(A), 안 선택 + 라디오 2개 + 직접 입력 1개(B) 각각 결과 파일 3개 생성, SCM 대비 MES 차이 15, 필요 기능 빠짐 0, AI 호출 0(빈 항목 0) | 12:55:11Z = 21:55:11 | tobe_test.json verify | 통과 |
| 스킬 표 시험 | 프로젝트 4개(NSCM 필요 6 설치 6, 전환 5 설치 5, 신규 5 설치 4 후보 mes-domain-guide, 유지보수 2 설치 1 후보 powerbuilder-datawindow). 승인 없는 받기 거부, 받기 실행 0, 외부 호출 0, 스킬 폴더 2개 sha256 전후 같음 | 12:57:49Z = 21:57:49 | skills_test.json | 통과 |
| 설치 폴더 반영 | P6 대상 tools/VibeManager 파일 25/25 sha256 같음, 불일치 0. 복사 13 | 21:48:58 | install_sha.md | 통과 |

- 측정 일자는 전부 2026-12-04. Z 표기는 결과 파일의 UTC 값
- 생성 시험 임시 폴더 %TEMP%\vm_p6_wizard, 결정 W6

## 4. 게이트 표

| 게이트 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 1 VM 시험 run_all.js | 파일 235/235, PASS 5837, FAIL 0, 종료 코드 0, 90.5초. P5 219/219 대비 실패 파일 0 | 22:07:46~22:09:17 | gate1_run_all.txt 1~8줄 | 통과 |
| 2 engine_selfcheck.py, inventory_check.py | 종료 코드 0, 0. 검사 10종 0건(신규 0), selftest JS 49개, PY 100개(DB 필요 4개 미실행), 83.6초 | 22:09:23~22:10:47 | gate2_selfcheck.txt 1~4줄 | 통과 |
| 3 paths() 전후 비교 | 3경우 키 33, 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키 차이로 종료 코드 1(파일 pass false), P6 원인 차이 0, P5 대비 차이 0 | 22:10:52~22:10:53 | gate3_paths.json diff_keys, p6_cause_diff | P6 원인 차이 0(파일 pass false) |
| 4 Fact Pack 재생성 해시(SCP0005, DMF0042, SSP0014) | 재생성 종료 코드 0, 생성 77개 기준과 같음, 다름 0, 기준에 없는 생성 0, 지금 폴더 다름 2(P6 밖). AsisFacts.exe sha256 P5 와 같음 | 22:10:58~22:11:47 | gate4_factpack.json pass | 통과 |
| 5 원장 재생성 행 비교(같은 3화면) | 1357, 2685, 1068행, 2회 행 차이 0, P5 행 수와 차이 0, verify_ledger.csv sha256 전후 같음 | 22:11:53~22:12:12 | gate5_ledger.json pass | 통과 |
| 6 룰, hook, 프롬프트 목록 이름과 해시 | 비교 280, 이름 차이 3, 해시 차이 11. P6 원인 이름 차이 0, 해시 차이 0, 해석기와 디스크 불일치 0, 1.2초 | 22:12:16 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | P6 변경 54건 = 개선안 changed_files 합 54건(p6 폴더 12, p6 밖 42), 차이 0 | 22:18:25, 다시 잼 22:20:38 | changed_outside.md 판정 절 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, project.json git 항목 d698f1c69556ae7c P5 와 같음, P6 반영 세션 push, fetch, 커밋 0 | 22:18:25, 다시 잼 22:20:38 | git_same.md | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

- 측정 일자는 전부 2026-12-04
- 게이트 1~6 은 항목 37(220457_SELF)이 구현 항목 1~30, 36 반영 뒤에 잼. 실행 전 CheckList, 검증 실행 중 0건(gate3~5 precheck busy 빈 목록)

### 게이트 3 차이 원인

- rulesDir 1키는 3경우 같음. 원인 개선안 20261202120659_SELF(package.json rulesDir 기본값). P5 게이트 3 에 같은 차이(p5_known true)
- extDir, claude 2키는 환경 차이로 판정에서 뺌

### 게이트 4, 6 차이 원인

- 게이트 4 지금 폴더 다름 2개: DMF0042 edit_expect.csv, lock_rules.csv 수정 00:24:44(P6 시작 전), P5 게이트 4 에 같은 차이
- 게이트 6 이름 차이 3건, 해시 차이 11건은 P5 게이트 6 결과에 이미 있던 차이. 해석기 vibe-ctx.js 는 P6 변경 파일(20:44:32 수정)이고 해석기 원인 해시 차이 0

## 5. 결정 목록

- Doc/verify/_TWO_SCREENS_DECISIONS.md 480~490줄 W1~W7(기능표 위치 tools/catalog, 필요 기능 초안 위치, 마법사 웹뷰 패널과 창 안 POPUP, settings 초안 .claude/settings.draft.json, 판 번호 3.0.0, 생성 시험 %TEMP%\vm_p6_wizard, 시험 때 AI 호출은 빈 항목만). 7건 사용자 회신 미확인, 권장안으로 진행

## 6. 미측정

| 항목 | 이유 | 확인 방법 |
|---|---|---|
| 마법사 실화면 | VS Code 창 다시 로드 필요(사용자 확인 항목) | 창 다시 로드 → 상태 표시줄 프로젝트 이름 → '새 프로젝트 만들기'로 마법사가 열리는지 확인 |
| 게이트 7 | 사용자 CheckList 실행 항목 | NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조 |
| 설치 폴더에서 tools/catalog, tools/packs 읽는 위치 | 224305_SELF 가 프로젝트 루트 기준으로 바꿈. 확인 스크립트 값 팩 폴더, 기능표 있음(install_sha.md 49줄, 22:50:13). 설치 폴더 extension.js, vm-wizard-panel.js sha256 저장소와 같음(22:56:58). 실화면 미확인 | 창 다시 로드 뒤 마법사 4번 TO-BE 안 카드 표시 확인 |

## 7. 걸린 시간

- 범위 확정 19:36:53 → 이 보고서 22:24, 2시간 47분(BATCH 진행 중, 항목 34, 35 남음)
- 오래 걸린 단계(결과 파일 기록 기준): 게이트 1 90.5초, 게이트 2 83.6초, 게이트 4 49초(22:10:58~22:11:47). 구현 항목별 소요는 이 결과 폴더에 기록 없음(미측정)

## 8. 남은 항목

- 게이트 7 사용자 CheckList 실행
- 마법사 실화면 사용자 확인

## GATE 판정

- 판정 2026-12-04 22:57, 개선안 20261204224306_SELF(BATCH JOB B20261202_110738xxxxxg1 항목 2). GATE_PASS 작성
- 실행 전 확인 22:54:29: 프로세스 423개 중 CheckList, 검증 실행 0건(%TEMP%\p6_gate_rejudge\out\precheck.json)
- 224305_SELF 가 extension.js, vm-wizard-panel.js, t_wizard_panel.js 를 바꿔 게이트 1, 3 을 다시 잼. p6_gates.py g1, g3 를 그대로 부르고 결과는 %TEMP%\p6_gate_rejudge\out 에 씀(4절 결과 파일은 덮지 않음)

| 조건 | 값 | 측정 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 생성 시험 3종, 덮기 0 | 3/3, 덮은 파일 0, 저장소 git status 차이 0 | 21:55:12~21:55:15 | create_test.json summary | 통과 |
| TO-BE 제안 시험 | verify.pass true | 21:55:11 | tobe_test.json | 통과 |
| 스킬 표 시험 | pass true, 받기 실행 0 | 21:57:49 | skills_test.json | 통과 |
| 게이트 1 다시 잼 | 파일 235/235, PASS 5843, FAIL 0, 종료 코드 0. 앞 측정 PASS 5837 대비 +6(t_wizard_panel.js 68 → 74) | 22:54:29~22:55:55 | out\gate1_run_all.txt 4줄 | 통과 |
| 게이트 2 | 종료 코드 0, 0, 검사 10종 0건 | 22:09:23~22:10:47 | gate2_selfcheck.txt 4줄 | 통과 |
| 게이트 3 다시 잼 | 3경우 키 33, 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키, 종료 코드 1, 1, 1, P6 원인 차이 0, P5 대비 차이 0 | 22:55:55~22:55:56 | out\gate3_paths.json | 다른 작업 차이만 |
| 게이트 4 | pass true | 22:10:58~22:11:47 | gate4_factpack.json | 통과 |
| 게이트 5 | pass true | 22:11:53~22:12:12 | gate5_ledger.json | 통과 |
| 게이트 6 | pass true | 22:12:16 | gate6_assets.json | 통과 |
| 결과 폴더 밖 변경 다시 잼 | P6 변경 58 = changed_files 합 58, 차이 0 | 22:56:06 | changed_outside.md 'GATE 판정 전 다시 잼' 절 | 통과 |
| Git 동작 차이 다시 잼 | remote, user, credential 값 차이 0, project.json git 같음, push, fetch, 커밋 0 | 22:56:06 | 같은 절 | 통과 |
| 설치 폴더 마법사 읽는 위치 | 224305_SELF 반영. 설치 폴더 2파일 sha256 저장소와 같음 | 22:50:13, 22:56:58 | install_sha.md 45~57줄, sha256sum | 통과 |

- 게이트 2, 4~6 은 224305_SELF 변경 파일과 관계없는 검사라 22:09~22:12 값을 씀. 게이트 6 해석기 vibe-ctx.js 는 224305_SELF 가 고치지 않음
- 게이트 7, 마법사 실화면은 사용자 확인 대기라 판정에서 뺌(플랜 530~531줄)

### 실패, 차이 항목 나눔

| 나눔 | 항목 | 근거 |
|---|---|---|
| (가) 다른 작업 | 게이트 3 rulesDir 1키, 3경우 종료 코드 1 | 원인 20261202120659_SELF(package.json rulesDir 기본값). P5 gate3_paths.json diff_keys 에 같은 키(p5_known true). P4 GATE_PASS 4줄, P5 GATE_PASS 6줄이 같은 차이를 다른 작업으로 나눔 |
| (가) 다른 작업 | 게이트 4 지금 폴더 다름 2개(DMF0042 edit_expect.csv, lock_rules.csv) | 수정 00:24:44, P6 시작 19:36:53 전. P5 게이트 4 에 같은 차이 |
| (가) 다른 작업 | 게이트 6 이름 차이 3, 해시 차이 11 | P5 게이트 6 결과에 있던 차이. P6 원인 0 |
| (가) 다른 작업 | NSCM .git/config 수정 22:55:52 | gk- 2줄만 바뀜. remote, user, credential 값 차이 0 |
| (나) 검사 도구 부산물 | Doc/verify/_engine_selfcheck.json 22:10:47 | 게이트 2 끝 시각과 같음 |
| (나) 검사 도구 부산물 | Doc/_doc_style/workbench.js.style.csv 21:33:55 | doc_style.py 결과 csv |
| (나) 검사 도구 부산물 | tools/Harness/plan_state.json 21:13:07, tools/VibeManager/CHANGELOG.md 22:52:33, WORKLOG.md 22:27:45 | plan_state.py 기록, VMO 반영 기록 |
| (다) 결과 결함 | 0행 | 194602_SELF 때 남은 설치 폴더 마법사 경로 1건은 224305_SELF 로 반영, 설치 폴더 sha256 같음 |

- 194602_SELF 는 게이트 3 결과 파일 pass false 만 보고 GATE_PASS 를 만들지 않음. 이번 판정은 P4, P5 와 같은 기준으로 rulesDir 차이를 다른 작업으로 나눔. 결정 목록 Doc/verify/_TWO_SCREENS_DECISIONS.md 'P6 GATE 다시 판정' 절
- 되돌리기: p6/GATE_PASS 삭제
