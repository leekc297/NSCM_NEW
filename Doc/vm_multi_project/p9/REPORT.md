# VM 멀티 프로젝트 P9 REPORT

- 개선안 20261209103425_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx 항목 26 · 작성 2026-12-09 14:30
- 범위: P9 VibeCore 분리 중 이동 계획과 리허설까지(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:549). 실제 이동은 사용자 승인 뒤(플랜 :532, :553)
- 완료 조건: 플랜 :505 게이트 1~7, 되돌리기 절차 시험. 게이트 7 은 사용자 확인 대기로 적고 판정에서 뺌(플랜 :532)

## GATE 판정

불합격. GATE_PASS 를 만들지 않음. 판정 시각 2026-12-09 15:34(개선안 20261209144631_SELF 재판정). 14:30 판정도 불합격.

재판정 조건: include 2건 반영 뒤 move_list.csv 이동 2,150행(quick.json 5588행, user_rules.json 15443행). 리허설 사본 패치 7묶음 15:14:26 적용 실패 0(%TEMP%\p9_rehearsal\patch_apply.json), 이동 결과 actions_copy.jsonl 15:14:54. 측정 명령 `python -u Doc/vm_multi_project/p9/tools/p9_gates.py --project %TEMP%\p9_rehearsal\NSCM --core %TEMP%\p9_rehearsal\VibeCore --out %TEMP%\p9_gates_1527 --ref Doc/vm_multi_project/p12 --gates 1,2,3,4,5,6` 종료 코드 1, compare.json match false.

| 항목 | 값 | 측정 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 게이트 1 VM 시험 run_all.js | 사본 254/270 파일 통과, PASS 6,549, FAIL 46. 실패 16파일 중 저장소에서도 실패하는 4파일(t_ai_gate.js, t_copilot_lm.js, t_spec_ctx.js, t_wb_donemark.js) 빼면 사본에만 12파일. 14:30 판정 28파일 → 12파일 | 15:28:17~15:30:26 | %TEMP%\p9_gates_1527\gate1_run_all.txt 5, 263~306줄 | 불합격 |
| 게이트 2 engine_selfcheck.py, inventory_check.py | inventory_check 종료 코드 0. engine_selfcheck 종료 코드 1, SELFTEST_JS 신규 실패 49, PY_COMPILE 0, PY_UNDEF 0. vibe_ctx 순환 import 오류는 나오지 않음 | 15:30:26~15:31:54 | %TEMP%\p9_gates_1527\gate2_selfcheck.txt 5, 22~43줄 | 불합격 |
| 게이트 3 paths() 전후 | 3경우 종료 코드 1, 1, 1. 종전 계산 대비 차이 3키(claudeModel, claudeModelSet, planModel). 기준 결과에 없는 차이 18. 13:39 통과 → 15:31 불합격 | 15:31:54 | %TEMP%\p9_gates_1527\gate3_paths.json | 불합격 |
| 게이트 4 Fact Pack 3화면 | pass true | 15:31:54~15:32:52 | %TEMP%\p9_gates_1527\gate4_factpack.json | 통과 |
| 게이트 5 원장 ledger.py 3화면 2회 | SCP0005 1,357행, DMF0042 2,685행, SSP0014 1,068행. 6회 종료 코드 0, 1회차 대 2회차 행 차이 0, 기준 대비 행 차이 0, 원본 원장 sha256 전후 같음 | 15:32:52~15:33:12 | %TEMP%\p9_gates_1527\run.log, gate5_ledger.json | 통과 |
| 게이트 6 합친 룰, hook 목록 | pass true | 15:33:13 | %TEMP%\p9_gates_1527\gate6_assets.json | 통과 |
| 게이트 7 NSCM 화면 1개 CheckList | 사용자 확인 대기 | - | - | 판정에서 뺌 |
| 되돌리기 절차 시험 | 359,787파일 대조, only_a 0, only_b 0, hash_diff 0, VibeCore 남은 파일 0 | 14:16:09~14:20:20 | rollback_test.json | 통과 |
| 결과 폴더 밖 변경 | 저장소 안 결과 폴더 밖 BATCH 변경 0건, 리허설 사본 2건 | 14:24 | changed_outside.md | 통과 |
| Git 동작 차이 | remote, credential, user 값 차이 0. P9 git 쓰기 0. 시작 뒤 커밋 1건은 사용자 VM Source Backup | 14:25:38 | git_same.md | 통과 |
| 문서 문장 규칙 | 새 문서 4개 위반 0 | 14:29:16 | _doc_style | 통과 |

되돌리기 절차 시험, 결과 폴더 밖 변경, Git 동작 차이, 문서 문장 규칙 4줄은 14:30 판정 값이고 15:34 재판정에서 다시 재지 않음.

### 15:34 재판정 실패 분류

나눔 기준: (가) 무관 변경, (나) 도구 부산물, (다) 실제 결함. 리허설 사본 준비 때 뺀 node_modules 때문인 실패는 (사) 사본 준비 차이로 따로 적음(rehearsal_env.md:15 제외 폴더 .git, node_modules, .gradle).

| 게이트 | 실패 | 근거 | 분류 |
|---|---|---|---|
| 1 | t_gen_db.js, t_gen_flow.js, t_gen_scale_diff.js 3파일. '도메인 팩 없음: MES (...\VibeCore\tools\packs\domain\mes\modules.csv)' | 사본 VibeCore\tools\Harness\generative\g2_scope.js:15 PACKS_DEFAULT = __dirname/../../packs/domain = VibeCore\tools\packs. 팩은 VibeCore\packs\domain\mes 에 있고 VibeCore\tools\packs 없음(15:34 ls) | (다) |
| 1 | t_task_pick_edge.js 'Cannot find module ...\VibeCore\tools\E2E\node_modules\playwright' | VibeCore\tools\E2E\node_modules 없음(15:34 ls) | (사) |
| 1 | t_packs.js 'selftest 종료 코드 1 ... Cannot find mo' | 12-13 확인 절 1 | (다) |
| 1 | t_vibe_ctx.js 'C1 준비: ...\VibeCore\vibe\project.json layout=null' | 12-13 확인 절 2 | (다) |
| 1 | t_vm_intro.js '측정 키 = 필수 10개 있음 ['rule.tobe']', t_vm_settings.js, t_vm_settings_env.js, t_claim_proposal.js, t_orch_selfcheck.js(161줄 TypeError), t_longsess.js 6파일 | 12-13 확인 절 3~8 | t_vm_settings.js (사), t_vm_settings_env.js, t_orch_selfcheck.js (다)와 (사), 나머지 3파일 (다) |
| 2 | SELFTEST_JS 신규 실패 49개(asisdelete.selftest.js 등) | asisdelete.selftest.js:4 가 <프로젝트>\nscm-fe\node_modules\typescript 를 읽음. 사본 NSCM\nscm-fe\node_modules 없음(15:34 ls). 나머지 48개는 하나씩 확인하지 않음 | (사) 1개 확인, 48개 미확인 |
| 3 | 3경우 종료 코드 1, 종전 계산 대비 claudeModel, claudeModelSet, planModel 3키 차이 | 저장소에서도 같은 3키 차이. 12-13 확인 절 게이트 3 | 판정 기준 |

(다) 항목과 게이트 2 미확인 48개가 남아 GATE_PASS 를 만들지 않음. (나) 도구 부산물에 해당하는 실패는 이번 재판정에 없음.

권장안
- G1 g2_scope.js:15 PACKS_DEFAULT 를 CORE 루트 packs\domain 으로 바꾸는 패치를 packs 또는 harness 패치 묶음에 넣음. 다시 리허설 뒤 t_gen_db.js, t_gen_flow.js, t_gen_scale_diff.js 3파일 통과로 확인
- G2 리허설 사본에 tools\E2E\node_modules, nscm-fe\node_modules 를 원본에서 연결(정션)하거나 복사하는 단계를 rehearsal_env.md 에 넣음. 실제 이동 때 두 폴더 위치를 CUTOVER.md 에 적음
- G3 미확인 8파일과 게이트 3 모델 3키는 저장소 실행과 사본 실행 출력을 나란히 비교함. 2026-12-13 확인 끝(개선안 20261209153724_SELF, 아래 절)

### 2026-12-13 원인 확인(개선안 20261209153724_SELF)

측정: 시험 8개를 저장소와 사본에서 1개씩 실행함(20:48~20:50). 사본 = %TEMP%\p9_rehearsal 의 12-09 15:14 패치 상태, 환경 변수 VIBE_PROJECT = 사본 NSCM, VIBE_CORE = 사본 VibeCore. 출력 원문 %TEMP%\p9_cause_2047\repo_*.txt, copy_*.txt. 원인은 시험 사본에서 조건 1개만 바꿔 다시 돌려 확인함(%TEMP%\p9_cause_exp.py, p9_cause_exp3.py, 20:51~20:53). 저장소와 리허설 사본 파일은 고치지 않음.

| 번호 | 시험 | 저장소 FAIL 줄 | 사본 FAIL 줄 | 원인 | 확인 방법과 값 | 분류 |
|---|---|---|---|---|---|---|
| 1 | t_packs.js | 2(domain-scm 약어 검사, 사본과 다른 원인) | 4(팩 3, 합계 1) | react19-vite-tailwind, tanstack-table-v8: selftest.js 가 프로젝트 루트의 tools\packs\selftest_all.js 를 부름. 그 파일은 패치로 ..\tools\VibeManager\vibe-ctx.js 를 읽게 바뀌어 NSCM\tools\tools\VibeManager 를 찾음. oracle19c: selftest.py 가 프로젝트 루트에서 norm_rules.csv, port_pkg.md 를 찾는데 두 파일은 VibeCore 로 감 | react19 selftest.js:18, 40, 42, tanstack selftest.js:14, 23, 27, oracle19c selftest.py:35. oracle19c 실패는 12-09 출력에 없음 | (다) |
| 2 | t_vibe_ctx.js | 0 | 12 | 27줄 REPO = VM 폴더 두 단계 위. 사본에서 VibeCore 가 되어 vibe\project.json, 분류표, 팩을 찾지 못함(9줄). 나머지 K1 3줄은 VIBE_CORE 가 있으면 packsDirOf 가 임시 폴더 대신 VibeCore\packs 를 돌려줌 | REPO 를 사본 NSCM 으로 바꾸면 9줄 통과. VIBE_CORE 도 빼면 K1 3줄 통과. 이때 L1 projectRoot, P1 2줄이 새로 실패하고 그 원인은 미확인 | (다) |
| 3 | t_vm_intro.js | 0 | 4 | vm_intro.py:98 이 tools_root() 아래 Harness\rules\tobe_rule_registry.csv 를 읽음. 이 파일은 stay_list.csv 2줄에서 NSCM 에 남는 파일이라 rule.tobe 값이 빠짐 | 사본 tools_root() = VibeCore\tools, 파일 없음. 사본 NSCM 에는 있음 | (다) |
| 4 | t_vm_settings.js | 0 | 1 | 사본 extension.js 가 CRLF. 88줄 정규식은 \n 만 받음. Git core.autocrlf true 로 패치 대상 21개가 CRLF 로 바뀜(저장소 LF 20, CRLF 1) | 읽을 때 LF 로 바꾸면 ALL PASS | (사) |
| 5 | t_vm_settings_env.js | 0 | 2 | '진행 현황' 줄은 4번과 같은 줄바꿈. '뺀 항목' 줄은 rules\env.json, 00_ENV.md 를 VM 폴더에서 찾는데 두 파일은 NSCM 에 남음 | LF 로 바꾸면 '뺀 항목' 1줄만 남음. 이 줄의 패치는 patches\manual\vibemanager\test__t_vm_settings_env.js.diff 에 있고 사본에는 아직 적용 안 됨 | (사) 1줄, (다) 1줄 |
| 6 | t_claim_proposal.js | 0 | 5 | 패치가 claim_proposal.js:15 루트 계산을 vibe-ctx.js 불러오기로 바꿈. 시험은 claim_proposal.js, orch-busy.js 2개만 임시 폴더로 복사해 'Cannot find module vibe-ctx.js' 로 끝남 | 시험 호출에 --root <임시 폴더> 를 넣으면 ALL PASS | (다) |
| 7 | t_orch_selfcheck.js | 0 | 8, 161줄 TypeError | 5줄과 TypeError: 시험이 doc_style.py 만 임시 폴더로 복사해 vibe_ctx.py 를 불러오지 못하고 패치가 넣은 RuntimeError 로 끝남. tick 3줄: orch-dict.js:24 가 사본 NSCM\tools\packs 를 먼저 읽고, 거기 남은 springboot35-mybatis\contract.js 가 1번과 같은 NSCM\tools\tools 경로를 찾아 S5 실행 오류 사건이 1건 늘어남 | 임시 폴더에 Harness\vibe_ctx.py 를 넣으면 5줄과 TypeError 없어지고 tick 3줄만 남음. 늘어난 사건 제목 'S5 실행 오류: orch-dict.pack tobeBe' | (다) 5줄, (사) 3줄 |
| 8 | t_longsess.js | 0 | 1 | 패치가 82줄 기대값 글자 'C:\Projects\NSCM\tools' 를 toolsRoot() 호출로 바꿈. 입력은 /c/Projects/NSCM/tools 그대로라 사본 경로와 다름 | 기대값을 원래 글자로 되돌리면 ALL PASS | (다) |

tick 3줄의 (사) 근거: 리허설 이동은 copy 단계까지라 사본 NSCM\tools\packs 에 패치된 원본이 남아 있음. 원본을 지운 뒤 값은 미측정.

게이트 3 모델 3키

| 키 | 종전 계산(p0_paths.js) | vibe-ctx.js | 저장소와 사본 |
|---|---|---|---|
| claudeModel | 빈 값 | claude-opus-5-5 | 같음 |
| claudeModelSet | 키 없음 | 빈 값 | 같음 |
| planModel | 키 없음 | 빈 값 | 같음 |

- 값의 출처: 2026-12-08 사용자 지시로 vibe-ctx.js:259 claudeModel 이 설정이 비면 모델 목록의 최상위 Opus 를 돌려주고, claudeModelSet, planModel 키가 늘어남. p0_paths.js:144 는 종전 식 그대로임. VibeCore 이동과 무관함
- 기준 기록도 같음: p12\gate3_paths.json 2026-12-09 09:42:30 3경우 종료 코드 1, 차이 3키
- 13:39 통과와 15:31 불합격이 갈린 까닭: 비교식이 다름. 13:39 는 %TEMP%\p9_g3\g3_paths.js 로 vibe-ctx.js 이동 전후 값을 비교했고, 15:31 은 p9_gates.py 가 종전 계산 대비 차이 0 을 요구함. 저장소에서 재도 차이 3키라 불합격임
- 기준에 없는 차이 18키: 사본 루트 글자를 C:\Projects\NSCM 으로 바꾸면 18키 값이 baseline.json 과 같음. 사본 경로 차이임

남은 일: (다) 시험과 팩 경로 패치, 게이트 3 판정식은 추가 개선안으로 올림. 줄바꿈은 20261213202508_SELF 에 있음. 게이트 1, 3 판정은 다시 리허설하기 전까지 불합격 그대로임.

## 14:30 판정 실패 원인

### 게이트 1 사본에만 있는 실패 28파일

- quick.json 없음 12파일, user_rules.json 없음 1파일: 사본 VibeCore\tools\VibeManager 에 두 파일이 없고 사본 NSCM 쪽에만 있음. move_list.csv 에 tools/VibeManager/quick.json, user_rules.json 행 0건(14:31 조회). 시험과 VM 코드는 VM 폴더 기준으로 읽음
- tools\packs 없음 7파일: move_list.csv 는 tools/packs/ 164행 중 이동 127행을 VibeCore 기준 packs/<축>/<팩> 으로 옮김(core_root_design.md:19). 실패한 시험은 VibeCore\tools\packs 를 찾음
- vibe_ctx 순환 import 1파일(t_unv_gate.js), vibe_ctx project_root() 대체값 실패 2파일(t_ops_struct.js, t_vm_intro.js)
- 원인 확인 안 한 실패 5파일: t_task_pick_edge.js(VibeCore\tools\E2E\node_modules\playwright 없음), t_vibe_ctx.js, t_claim_proposal.js, t_orch_selfcheck.js, t_vm_settings.js
- 근거: gate1_run_all.txt '사본에만 있는 실패 28건' 절

### 게이트 2

- 13:15:06 이동 뒤 engine_selfcheck 종료 코드 1. harness.diff 가 vibe_ctx.py 44, 304, 816줄을 자기 import 로 바꿔 순환 import 가 남
- 20261209132118_SELF 가 패치 생성기에서 해석기 자신을 빼고 harness.diff 를 다시 만듦(verify_patches.py pass true, 변경 615). 리허설 사본에 다시 적용한 뒤 engine_selfcheck 재측정은 하지 않음(그 개선안 note '다음 조각에서 함')

### 게이트 5

- 13:33:11 ledger.py 가 VibeCore 사본에서 시작하자마자 'RuntimeError: vibe_ctx project_root() 실패: VibeCore 이동 뒤 __file__ 기준 대체값은 프로젝트 루트가 아님(P9 20261209103403_SELF)' 로 끝남. 패치 묶음이 넣은 대체값 검사가 실행 맥락에 프로젝트 루트를 넘기지 않는 호출에서 멈춤
- 20261209133535_SELF 가 비교 못 한 화면이 있으면 행 차이를 미정으로 적게 판정을 고침(p9_gates.py selftest PASS 14). 고친 판정으로 2026-12-09 15:33:12 다시 재어 통과(gate5_ledger.json)

## 통과 항목 근거

- 이동 목록 2,148행, 패치 7묶음 리허설 적용 종료 코드 0(rehearsal_move.json 13:08:38~13:09:35)
- 되돌리기 리허설: 패치 7개 적용, copy, delete 뒤 restore 되살림 2,148, 삭제 2,148, unpatch 역적용 7, 트리 sha256 990db406…3ca 전후 같음(rollback_test.json)
- 한계: 해시 목록 밖 357,570파일은 경로와 크기만 대조함

## BATCH 항목 결과

- 33건 중 반영 26건, 대체 6건, 이 항목 1건
- 대체 6건: 20261209103409_SELF, 103410, 103411, 103418, 103420, 103423. 각각 대체 개선안이 반영됨. 103411(게이트 2)이 남긴 gate2_selfcheck.txt 는 되돌려져 지금 없음. 103420(게이트 5)이 남긴 gate5_ledger.json 도 되돌려졌고, 2026-12-09 15:33:12 측정 기록으로 다시 만듦
- 사람 결정 3건(선행 단계 미완료, 이동 승인, VibeCore 원격과 settings 적용)은 BATCH 목록 머리의 권장안으로 진행함. 실제 이동은 하지 않음

## 미해결

| 번호 | 항목 | 맡을 곳 |
|---|---|---|
| H1 | 게이트 1 사본에만 있는 실패 28파일. quick.json, user_rules.json, tools\packs 위치를 이동 목록과 VM 코드 중 어느 쪽에 맞출지 정하고 리허설을 다시 함 | VMO 개선안 |
| H2 | 게이트 2 패치 다시 만든 뒤 리허설 사본 재적용과 engine_selfcheck 재측정 | VMO 개선안 |
| H3 | 게이트 5 ledger.py 의 vibe_ctx project_root() 실패. 2026-12-09 15:33:12 재측정 통과로 끝남(gate5_ledger.json). 2026-12-13 뒤 바뀐 패치의 값은 미측정이고 '다시 판정하는 방법' 2~3번에서 다시 잼 | 끝남 |
| H4 | 게이트 7 NSCM 화면 1개 CheckList 판정 건수 전후 대조 | 사용자 |
| H5 | p8, p10, p13 GATE_PASS 없음. 생기면 move_list.csv 다시 뽑고 리허설 다시 함 | 사용자 결정 |
| H6 | 실제 이동 승인, VibeCore 원격 저장소 생성, settings.json 3줄 적용 | 사용자 |

## 다시 판정하는 방법

1. H1~H3 개선안을 반영함
2. 리허설 사본을 rehearsal_env.md 순서로 다시 만들고 rehearsal_move.json 순서로 패치와 이동을 다시 함
3. `python -u Doc/vm_multi_project/p9/tools/p9_gates.py --project %TEMP%\p9_rehearsal\NSCM --core %TEMP%\p9_rehearsal\VibeCore --out <폴더> --ref Doc/vm_multi_project/p12 --gates 1,2,3,4,5,6`
4. 게이트 1~6 통과면 이 표를 고치고 GATE_PASS 1줄을 씀. 그 뒤 실제 이동은 CUTOVER.md 순서

## 문장 규칙 검사

- 명령 `python tools/Docs/doc_style.py Doc/vm_multi_project/p9/CUTOVER.md Doc/vm_multi_project/p9/REPORT.md Doc/vm_multi_project/p9/changed_outside.md Doc/vm_multi_project/p9/git_same.md --out Doc/vm_multi_project/p9/_doc_style`
- 1차 14:27 위반 3건(CUTOVER.md 소개 문장 1, 번역투 1, REPORT.md 수식어 1), 2차 위반 1건(CUTOVER.md 틀 1). 문장을 고친 뒤 14:29:16 4개 파일 위반 0
- 보고 csv: _doc_style 폴더
