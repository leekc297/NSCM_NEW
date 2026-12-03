# P4 대상 목록 요약 (20261202234718_SELF)

작성: 2026-12-03 00:47 VMO 반영 재시도. 목록 = [targets.csv](targets.csv) 5,246행(대상 465, 제외 4,781).
범위: tools 아래 .py, .js, .mjs, .cjs, .ts, .ps1, .psm1 파일. node_modules, __pycache__ 폴더와 3MB 넘는 파일은 읽지 않음.
생성 스크립트: 저장소 밖 임시 파일(%TEMP%/p4_build/p4_build.py)로 돌림. 저장소에 남기지 않음.
1차 반영(00:04 판)은 자정 뒤 날짜에 걸린 VM 시험 t_log_retention.js 1건으로 되돌려짐. 이번 판은 00:46 소스 기준으로 다시 만듦.

## 1. 검색 패턴과 건수

ROOT 패턴 5종은 .py 에만, harness.json 패턴은 위 확장자 전체에 따로 돌림. 한 파일이 여러 패턴에 걸리면 targets.csv 의 patterns 열에 `;` 로 이어 적음.

| 패턴 | 정규식 요지 | 전체(제외 포함) | 대상 |
|---|---|---:|---:|
| R1 dirname 중첩 | `dirname(dirname(` | 87 | 14 |
| R2 join '..' | `join(... '..')`, `'../'` | 1,398 | 246 |
| R3 pathlib parents | `.parents[n]`, `.parent.parent` | 0 | 0 |
| R4 ROOT, REPO, HERE 변수 | 줄 앞 `ROOT…=`, `REPO…=`, `HERE…=` | 1,490 | 260 |
| R5 sys.path.insert | `sys.path.insert(`, `sys.path.append(` | 1,142 | 203 |
| H1 harness.json | `harness.json` | 3,984 | 192 |
| 합집합 | 파일 단위 | 5,246 | 465 |

합집합 5,246 = targets.csv 행 수 5,246. 대상 합집합 465 = status 대상 행 465.
ripgrep 으로 같은 정규식을 따로 돌려 패턴별 파일 집합을 대조함. .bak 아닌 파일 806건, .bak 4,440건에서 패턴 6종 차이 0건.
R3 은 tools 아래 Python 에서 0건. pathlib 로 상위 폴더를 구하는 도구 없음.

## 2. 제외

| 제외 사유 | 행 |
|---|---:|
| .bak 백업 파일 | 4,440 |
| _verify_next 사본 | 163 |
| _verify_next/_orig 사본 | 160 |
| _verify_next/_patch 사본 | 9 |
| _scratch 임시 폴더 | 8 |
| 실행 hook(tools/Harness/hooks) | 1 |

제외 4,781행 전부 exclude_reason 이 있음. 대상 465행 중 exclude_reason 이 있는 행 0건. _archive 폴더는 tools 아래에 없어 0건.

## 3. 종류별 건수 (대상 465파일)

ROOT 쪽 종류는 .py 310파일에 하나씩, harness.json 쪽 종류는 192파일에 하나씩 붙음. 두 쪽에 다 걸린 파일은 kind 열에 둘을 `;` 로 적음.

| 종류 | 파일 | 판정 기준 |
|---|---:|---|
| 저장소 ROOT 계산 | 238 | `__file__` 에서 올라가는 단계 수가 저장소 루트까지 깊이 이상, 또는 ROOT, REPO 변수에 상위 경로 계산 |
| 상위 폴더 상대 경로(저장소 ROOT 미만) | 9 | 1단계 이상 올라가지만 루트에 못 미침. 예: set_live_view.py 가 tools/Harness/harness.json 을 가리킴 |
| 절대 경로 고정 | 25 | `c:\Projects\NSCM` 문자열로 경로를 정함. 예: tools/Analysis/ssp_it_precheck/gen_kpi_sql.py 8줄 |
| 저장소 ROOT 가져옴(다른 모듈 값) | 13 | 형제 모듈의 ROOT 를 씀. 예: asis_live_fill.py 52줄 `R.ROOT`, ui_design_lookup.py 27줄 `U.ROOT` |
| 자기 폴더·형제 import | 24 | 자기 폴더만 sys.path 에 넣고 ROOT 를 쓰지 않음 |
| 경로 계산 아님(패턴 문자열 일치) | 1 | tools/Docs/test_ui_design.py 87줄 `'../x'` 는 화면 ID 형식 시험 입력값 |
| harness.json 실제 읽기 | 87 | 그 줄 또는 경로 변수를 쓰는 줄에 읽기 호출(readJson, json.load, readFileSync 등)이 있음 |
| harness.json 쓰기(시험 픽스처 등) | 89 | writeFileSync, json.dump 로 씀. 89건 전부 VM 시험(tools/VibeManager/test)이 임시 폴더에 만드는 파일임 |
| harness.json 문자열 언급(읽기 호출 없음) | 11 | 안내 문구, 오류 문구에만 나옴. 예: opinion_intake.py 239줄 |
| 주석 언급 | 5 | 주석, docstring 에만 나옴. 예: orch-postcheck.js 4줄 |

before_after 의 종류 4개(저장소 ROOT 계산, 자기 폴더·형제 import, harness.json 실제 읽기, 주석 언급)에 6개를 더함. 표본 대조에서 4개 틀로 분류하면 틀리는 파일이 나와 나눔(6절).
P4 에서 고칠 파일은 저장소 ROOT 계산 238, 다른 모듈 ROOT 13, 상위 폴더 상대 경로 9, 절대 경로 고정 25, harness.json 실제 읽기 87 임. 절대 경로 고정 25파일을 P4 범위에 넣을지는 플랜 결정 필요(추가 확인 후보).

## 4. 묶음별 건수 (대상)

| 묶음 | 저장소 ROOT 계산 | 그 밖 ROOT 종류 | harness.json 실제 읽기 | harness.json 그 밖 |
|---|---:|---:|---:|---:|
| 검증 도구(tools/Harness) | 181 | 16 | 39 | 5 |
| E2E | 1 | 1 | 3 | 0 |
| AsisLive | 27 | 6 | 2 | 0 |
| DbConn | 3 | 6 | 3 | 0 |
| Docs | 10 | 5 | 1 | 0 |
| 그 밖(VibeManager) | 0 | 0 | 36 | 100 |
| 그 밖(Analysis) | 11 | 28 | 0 | 0 |
| 그 밖(AsisFacts, AsisLocal, CloudPkg, CommonSync, Env, Recon, TobeFacts) | 5 | 10 | 3 | 0 |
| 합계 | 238 | 72 | 87 | 105 |

## 5. 플랜 228, 207 대조

플랜(Doc/VM_MULTI_PROJECT_PLAN_20261202.md 1.2절 28~29줄)은 2026-12-02 10:25~10:31 실측값이고 집계 명령과 파일 목록을 남기지 않음. 파일별 대조는 할 수 없어 실측 때 있던 파일 수로 맞춤.
실측 때 있던 파일 판정 근거는 3가지임. 수정 시각이 12-02 10:25 앞인 파일, 10:25 앞 .bak 이 있는 파일, 12-02 09:05 백업 커밋 008e3d077 에 추가된 파일.
실측 뒤 생성 판정 근거: 12-02 11:08 백업 커밋 6a9a2775f 에 없고 지금도 커밋 안 된 새 파일. 백업 커밋은 그 시각의 새 파일을 담음(커밋 안 된 .bak 아닌 새 파일 32건 중 11:08 앞 수정 파일 0건, 00:41 조회).

| 플랜 항목 | 플랜 | 지금 | 실측 때 있음 | 실측 뒤 생성 | 미확인 |
|---|---:|---:|---:|---:|---:|
| ROOT 상대 계산 Python(저장소 ROOT 계산) | 228 | 238 | 235(수정 시각 221, .bak 13, 백업 커밋 1) | 3 | 0 |
| harness.json 읽는 파일(대상) | 207 | 192 | 181(수정 시각 154, .bak 27) | 11 | 0 |
| harness.json 언급 사본(_verify_next, 실행 hook) | 포함 여부 미확인 | 43 | 43 | 0 | 0 |

파일마다 판정은 targets.csv plan_compare 열에 1줄씩 적음(228 대조 238행, 207 대조 192행, 사본 43행, 빈 칸 0행).

차이 원인:
- 228 → 238 중 3건: e2e_reuse.py, vibe_ctx.py, vibe_merge.py 가 실측 뒤 생성됨.
- 228 → 238 중 7건: 실측 때 있던 파일 235건이 228보다 7건 많음. 플랜 집계 기준과 이번 판정 기준 차이임. 어느 7파일인지는 플랜 집계 명령 기록이 없어 미확인.
- 207 → 192 중 11건: log-retention.js, orch-mem.js, vibe-ctx.js, vibe_ctx.py, VM 시험 7파일(t_log_retention, t_need_asked, t_orch_backup_gen, t_orch_batch_retry, t_orch_batch_yield, t_preflight_batch_deps, t_vibe_ctx)이 실측 뒤 생성됨.
- 207 → 192 중 26건: 실측 때 있던 대상 181건이 207보다 26건 적음. 플랜이 대상에서 뺀 사본 43건 중 26건 이상을 함께 셈. 어느 26파일인지 미확인.
- 사본까지 세면 실측 때 있던 파일 224건이 207보다 17건 많음. 플랜이 뺀 17건은 미확인.
- 플랜 기준 재현 시도: 228 쪽 후보 15종(같은 줄 `__file__` 과 dirname, ROOT 변수 등) 결과 61~626건, 207 쪽 후보 7종(확장자, 사본, 주석, VM 시험 제외 등) 결과 115~221건. 228, 207 과 같은 값 없음.
- 플랜의 '읽는 파일'에는 harness.json 을 쓰기만 하는 VM 시험 89건과 문구, 주석에만 적은 16건이 섞임. P4 에서 고칠 대상은 실제 읽기 87건.

## 6. 표본 대조

1차 표본 20파일(대상 행 6번째부터 23행 간격): 걸린 줄 원문을 읽어 대조함. 18파일 일치, 2파일 불일치. asis_live_fill.py 는 형제 모듈의 R.ROOT 를 쓰는데 자기 폴더·형제 import 로 분류됨. test_ui_design.py 는 경로 계산이 없는데 자기 폴더·형제 import 로 분류됨.
규칙 수정: 다른 모듈 ROOT 사용(`R.ROOT` 형태)을 다른 모듈 ROOT 로 분류, sys.path 와 `__file__` 이 없는 파일은 경로 계산 아님으로 분류, 절대 경로 판정을 다른 모듈 ROOT 판정 앞에 둠. 바뀐 대상 10행(asis_live_batch.py 등 다른 모듈 ROOT 9, test_ui_design.py 1)은 원문 줄을 읽어 확인함. 수정 뒤 1차 표본 20파일 일치.
2차 표본 20파일(대상 행 18번째부터 23행 간격, 1차와 겹치지 않음): 20파일 일치.
00:04 판 표본 2차례(1번째, 12번째부터)에서 고친 규칙(시험 쓰기, 문구 언급, 저장소 깊이 비교)은 이번 판에도 그대로 들어 있음.

## 7. 열 설명

file, ext, lines(걸린 줄, 30개까지), kind, group, patterns, up_levels(`__file__` 또는 ROOT 변수 줄에서 올라가는 단계 수, 계산 못 하면 빈칸), uses___file__, status(대상, 제외), exclude_reason, modified(수정 시각), plan_compare.
