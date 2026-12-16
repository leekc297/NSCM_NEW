# P0 기준선 결과 요약 (2026-12-02)

- 요청 BQ20261202_103955 항목 7, BATCH JOB B20261202_103955
- 작성 2026-12-02 12:53. 건수는 같은 폴더 결과 파일을 Python 으로 다시 읽어 셈
- 결과 폴더 `Doc/vm_multi_project/p0/`

## 1. 항목 1~6 건수

| 항목 | 결과 파일 | 건수 |
|---|---|---|
| 1 회귀 기준값 | baseline.json, p0_paths.js | paths 값 33키. run_all 138/138파일, PASS 2575, FAIL 0(11-30 10:32 기록 인용). engine_selfcheck PASS, inventory_check PASS(11-30 10:33 기록 인용) |
| 1 화면 3개 | baseline.json screens | Fact Pack 파일 SCP0005 41, DMF0042 44, SSP0014 40(.bak 각 1 별도). verify_ledger.csv 행 수 SCP0005 2,309 |
| 1 해시 목록 | baseline.json assets | 룰 hook 문서 160파일(.bak 3 제외 157), 하네스 규칙 144파일(.bak 93 제외 51), 프롬프트 29파일(.bak 19 제외 10), .claude/hooks 28파일(.bak 9 제외 19), .claude/rules 6파일(.bak 2 제외 4) |
| 2 Fact Pack 계약 | factpack_v1.json, factpack_header_variants.csv | CSV 종류 68(전체 18, 화면별 49, 화면 목록 1). 화면 폴더 445, 읽은 CSV 11,747개. 열 911개 = 공통 384, 확장_SCM메타 396, 확장_FarPoint 101, 확장_FoxQuery 30. 헤더가 다른 종류 2(cell_rules.csv 3판, dyn_columns.csv 2판), 변형 행 5 |
| 2 읽는 도구 | consumers.csv | 2,019행, 파일 303개, CSV 종류 92 |
| 3 자산 분류표 | asset_class.csv, asset_class_summary.md | 1,482행 = BASE 485, BASE-TPL 254, PACK 301, PROJECT 442(2026-12-16 08:14 asset_class.csv 갱신 기준). 확인 필요 Y 430, 미기재 357(부분표 2) |
| 4 PowerBuilder 대조 | pb_gap.md | 소스 3,865개(srd 2,352, srw 941, srf 349, sru 139, srs 64, srm 11, srp 6, srj 1, sra 1, zip 1). 표본 11개. 계약 보완 후보 7건. 판 표시 기준 2025 형식 0개 |
| 5 SAMWON 도구 검토 | samwon_tool_review.md | 계약 요소 10개 중 맞음 3(endpoints 결함 1 포함), 부분 5, 없음 2. 표본 3화면 대조 24건 중 일치 21, 출력 안 됨 2, 이름 잘림 1. 한글 SP 이름 20종이 3종으로 잘림 |
| 6 NSCM 고정 값 지도 | nscm_constants.csv | 15,830행, 파일 876개. 화면 ID 규칙 13,646, 폴더 이름 1,055(FEBE 569, GSCM 486), DB 이름 778, 계정 220, 경로 131 |

## 2. AS-IS 의존 Y 건수(신규 프로젝트 P11 규모)

| 부분표 | 행 | AS-IS 의존 Y |
|---|---:|---:|
| 1 룰 hook 157종 | 157 | 100 |
| 2 tobe_rule_registry | 357 | 279 |
| 3 하네스 규칙, 프롬프트, 실행 hook, .claude/rules, VM 규칙, user_rules, user_checks | 471 | 134 |
| 4 tools/Harness/verify, tools/E2E/lib, E2E 스펙 4종 | 313 | 205 |
| 5 steps.json, quick.json, VMO 점검 S, 감시 R | 143 | 27 |
| 합계 | 1,441 | 745 |

- 분류별 Y: BASE 75, BASE-TPL 112, PACK 220, PROJECT 338
- 요구 원장 판 기준 파일을 만들 대상(플랜 4.1절, Y 인 BASE·BASE-TPL) = 187행

## 3. 플랜에서 고칠 곳

### 3.1 계약 확장 열(플랜 3.3절)
- NSCM 전용 확장 열 3종 = FoxQuery 30열, FarPoint 101열, SCM 메타 396열. 확장 열이 있는 CSV 종류 33
- PowerBuilder 보완 후보 7건(pb_gap.md 5절): DataWindow 객체 종류, DataWindow 속성 식, 조상 열과 조상 스크립트 펼침, 사용자 이벤트 메시지와 call super 순서, 임베디드 SQL 을 endpoints kind 로, 창과 srd 연결 종류, 메뉴·파이프라인·빌드 설정 범위
- SAMWON 도구 고유 규칙(상속 해석, DW 역할 판정, 표준버튼 판정, 라벨 위치 판정)은 팩 확장 열로 둠(samwon_tool_review.md 3절)

### 3.2 플랜 4.2절, 1.4절 수치와 실측

| 대상 | 플랜 | 실측 | 차이 |
|---|---:|---:|---|
| 룰 hook 문서 | 157 | 157 | 폴더 160파일 중 .bak 3 제외. 30_HOOK_DISPOSITION KEEP-RULE 70, KEEP-GATE 48, SKIP 27, REF 12 일치 |
| 하네스 규칙 | 51 | 51 | 폴더 144파일 중 .bak 93 제외 |
| 프롬프트 | 10 | 10 | 폴더 29파일 중 .bak 19 제외, 하위 폴더 1 별도 |
| 실행 hook | 14 | 19 | .claude/hooks .bak 제외 19파일 = README.md 1, 스크립트 18(이름 13종, ps1·sh 쌍 포함). settings.json 등록 건수 미측정 |
| TO-BE 룰 원장 | 357 | 357 | 없음 |
| .claude/rules | 4 | 4 | 없음 |
| VM 규칙 | 6 | 7 | tools/VibeManager/rules 에 00~50 6개와 env.json 1 |
| quick.json | 98 | 100 | 5그룹 합 |
| VMO 점검 S | 16 | 16 | 없음 |
| VMO 감시 R | 16 | 17 | orch-watch.js 17행 |
| steps.json | 10 | 10 | 없음 |
| run_all(4.3절 게이트 1) | 138 | 154 | 138 = 11-30 10:32 기록. VMO 반영 전 게이트 12-02 12:50:55 측정 154/154파일, PASS 3564, FAIL 0. P1 게이트 1 기준값을 어느 쪽으로 둘지 확인 필요 |

- 플랜 1.1절 고정 값 표와 nscm_constants.csv 파일 수 대조(2026-12-03 재집계). 칸 값 = 플랜 → csv, 같으면 한 값

| 폴더 | 파일 수 | nscm-fe·be | GSCM | 절대 경로 | DB 이름 | 화면 ID | 계정(csv 만) |
|---|---:|---:|---:|---:|---:|---:|---:|
| tools/VibeManager | 231 → 148 | 69 | 16 | 16 | 11 → 12 | 104 → 109 | 10 |
| tools/Harness | 348 → 524 | 44 → 90 | 54 → 112 | 10 → 11 | 48 → 122 | 223 → 452 | 29 |
| tools/E2E | 128 → 110 | 51 | 7 | 3 | 6 → 7 | 77 → 80 | 9 |
| tools/AsisFacts | 69 → 18 | 0 | 8 → 7 | 24 → 8 | 2 → 3 | 9 → 14 | 5 |
| tools/AsisLive | 37 → 19 | 0 | 9 | 0 | 0 → 1 | 16 | 2 |
| tools/DbConn | 25 → 27 | 1 | 1 | 7 | 11 | 20 → 22 | 3 |
| tools/Docs | 20 → 15 | 7 | 5 | 0 | 6 | 9 → 12 | 0 |
| tools/CommonSync | 4 | 4 | 0 | 1 | 0 | 2 | 0 |
| .claude/hooks | 14 → 11 | 6 | 0 | 5 | 1 | 2 → 4 | 0 |
| 합계(csv) | 876 | 228 | 157 | 51 | 163 | 711 | 58 |

- 집계 범위: nscm_constants.csv 15,830행, 파일 876개(.bak 0). 확장자 py 450, js 191, md 67, ts 50, csv 47, json 20, ps1 16, html 11, cs 8, cmd 6, sql 4, txt 3, sh 2, tsv 1. 칸별 값 = 폴더, 값 종류(폴더 이름은 세부 FEBE, GSCM)별 서로 다른 파일 수
- '파일 수' 열의 플랜 값 = 폴더 전체 파일 수, csv 값 = 고정 값이 1곳 이상 든 파일 수. 기준이 달라 차이로 보지 않음
- 플랜 1.1절 수치의 검색 패턴, 대상 확장자, .bak 포함 여부는 플랜에 기록 없음. nscm_constants.csv 를 만든 검색 패턴도 결과 폴더에 없음. 차이 원인 미확인
- 플랜 1.3절 'Fact Pack CSV(446화면)' 실측 = 화면 폴더 445 + `_index.csv` 1

### 3.3 위치와 조건
- Fact Pack 계약 위치: 플랜 3.3절 `CORE/contracts/factpack_v1.json` → 이번 `Doc/vm_multi_project/p0/factpack_v1.json`. P1 이후 CORE 로 옮김(사람 결정 회신 대기, 권장안으로 진행)
- 분류표 위치: 플랜 4.2절 `CORE/inherit/asset_class.csv` → 이번 `Doc/vm_multi_project/p0/asset_class.csv`. P3 에서 옮길 때 기준 정함
- GATE_PASS 조건: 플랜 6.1절 = 게이트 1~6 통과, 이번 요청 = 결과 파일 7종 있음. 6.1절 문구 정정 후보
- 플랜 4.2절 '스펙 4종' 정의 없음. 이번에 gen-e2e.js 산출 목록 smoke, crud, auth, authcrud 로 봄(asset_class 부분표 4). 플랜에 적을 후보
- P7 SAMWON 파서: 한글 이름 `\w` 결함 수정을 흡수 범위에 넣음(samwon_tool_review.md 4절)

## 4. P1 대상 파일

| 구분 | 파일 | 근거 |
|---|---|---|
| 신규 | vibe-ctx.js | 플랜 3.5절. 폴더 위치는 플랜에 없음, 확인 필요 |
| 신규 | vibe_ctx.py | 플랜 3.5절. 폴더 위치는 플랜에 없음, 확인 필요 |
| 신규 | vibe/project.json(NSCM) | 플랜 3.4절. 저장소에 `vibe/` 폴더 없음(12:53 확인) |
| 수정 | tools/VibeManager/extension.js | 57행 findRoot, 64행 기본 루트 `C:\Projects\NSCM`, 70행 paths, 71행 pathsCompute, 76행 기본값 `nscm-fe` |
| 참조 | tools/VibeManager/package.json | 366행부터 vibeManager.toolsDir 등 설정 기본값. paths 값 출처(baseline.json paths.sources) |
| 게이트 기준 | Doc/vm_multi_project/p0/p0_paths.js, baseline.json paths.values 33키 | P1 게이트 3 전후 비교 |

## 5. 미측정

- run_all, engine_selfcheck, inventory_check 는 P0 에서 다시 돌리지 않음. 11-30 기록 인용
- 게이트 4, 5(화면 3개 Fact Pack, 원장 재생성 전후 비교)는 P0 에서 재생성 안 함. 기준값만 저장
- .claude/settings.json 에 등록된 실행 hook 수
- asset_class 부분표 2(tobe_rule_registry 357행) 확인 필요 칸 미기재. BASE-TPL 기준을 쓰면 59행이 더해짐
- 플랜 1.1절 수치와 nscm_constants.csv 파일 수 차이 원인. 수치 대조표는 3.2절, 플랜 수치의 검색 기준은 기록 없음
- PowerBuilder 2025 가 저장할 때 쓰는 판 표시 값(2025 미설치). samwon_erp_export.zip 내용
- SAMWON 도구의 한글 테이블명, 컨트롤명 잘림 건수. 도구 재실행 결과와 저장소 JSON 일치 여부

## 6. 게이트 7

- 사용자 CheckList 실행 뒤 판정 건수 전후 대조: 사용자 확인 대기. GATE_PASS 판정에서 뺌(플랜 6.1절)

## 7. 사람 결정 3건(회신 대기, 권장안으로 진행)

| 항목 | 권장안 |
|---|---|
| 진행 기록과 결정 목록 위치 | p0 폴더 안에 남기고 plan_state 는 쓰지 않음 |
| Fact Pack 계약 파일 위치 | p0 에 두고 P1 이후 CORE 로 옮김 |
| PowerBuilder 2025 형식 판정 기준 | 판 표시 기준 2025 형식 0개로 적고 한계를 pb_gap.md 에 적음 |

## 8. GATE_PASS 작성(2026-12-02 13:21:36, 사용자 승인)

- 13:05:28 검사에서 p0 밖 변경 3건으로 GATE_PASS 미작성. 사용자가 통과로 판정함
- tools/VibeManager/user_checks.json, user_rules.json: 11:37 사용자 지시 기록(U40, R340). P0 산출 아님
- Doc/vm_multi_project/p0/_doc_style/samwon_tool_review.md.style.csv(12-03 07:55 p0 폴더로 이동): P0 항목 16 문장 규칙 검사 결과 파일. 결과 파일 7종에 영향 없음
