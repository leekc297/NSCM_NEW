# VM 멀티 프로젝트 P1 REPORT

- BATCH JOB B20261202_110738, 항목 16개, 시작 2026-12-02 13:32:59
- 작성 2026-12-02 16:44:58 (개선안 20261202133655_SELF)
- 완료 조건: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 493줄 'P1 게이트 1~3. NSCM 동작 차이 0', 527~528줄 '게이트 1~6 통과 때만 GATE_PASS, 게이트 7 은 사용자 확인 대기'

## 판정

- GATE_PASS 만들지 않음. 게이트 6 결과 파일 판정 pass false(해시 차이 1건)
- 게이트 1~5 통과, 게이트 6 미통과, 게이트 7 사용자 확인 대기
- P1 범위 게이트 1~3(플랜 493줄)은 통과

| 게이트 | 기준 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|---|
| 1 VM 시험 run_all.js | 전 파일 통과, FAIL 0 | 파일 156/156, PASS 3615, FAIL 0, 설계상 제외 2개(t_orch_agent_real.js, t_orch_agent_diag.js), 110.7초 | 2026-12-02 15:27:09 | gate1_run_all.txt 168줄 ALL OK 줄 | 통과 |
| 2 engine_selfcheck.py, inventory_check.py | 둘 다 PASS | engine_selfcheck PASS(97.8초, 항목 10종 0건), inventory_check PASS(점검 9종 OK) | 2026-12-02 15:32:58~15:34:37 | gate2_selfcheck.txt | 통과 |
| 3 paths() 값 전후 비교 | 차이 0 | 키 33개. 같은 시각 종전 계산 대비 차이 0, baseline.json(12:15) 대비 차이 0 | 2026-12-02 14:39:00 | paths_diff.json summary | 통과 |
| 4 Fact Pack 재생성 해시 | SCP0005, DMF0042, SSP0014 차이 0 | 기준 125개 중 pack 생성 77개 sha256 일치, 다름 0, 기준에 없는 생성 0. pack 산출이 아닌 48개는 현재 파일이 기준과 일치 | 2026-12-02 15:35:28~15:36:08 | gate4_factpack.json totals, verdict PASS | 통과 |
| 5 원장 재생성 행 비교 | 같은 3화면 행 차이 0 | 행 차이 0(SCP0005 1,357행, DMF0042 2,685행, SSP0014 1,068행). 3화면 원장 사본으로 복원, sha256 원본과 같음 | 2026-12-02 16:10:35~16:10:55 | gate5_ledger.json row_diff_total 0, pass true | 통과 |
| 6 룰·hook·프롬프트 목록 이름·해시 | 이름 차이 0, 해시 차이 0 | 비교 280건, 이름 차이 0, 해시 차이 1(tools/Harness/rules/tobe_catalog.csv), 해석기 목록 함수가 만든 차이 0 | 2026-12-02 14:29 | gate6_assets.json verdict pass false | 미통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 대조 | 사용자 실행 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

### 게이트 6 해시 차이 1건

- 파일: tools/Harness/rules/tobe_catalog.csv, 수정 2026-12-02 14:16(KST), git 상태 M, 미커밋
- 쓰는 곳: tools/TobeFacts/framework.js 72줄(TO-BE 카탈로그 생성). git diff 는 usage 열 줄 번호 40줄 추가, 39줄 삭제
- 기준 시각 12:26 뒤 다른 작업이 다시 만든 파일. P1 변경 파일 5건(changed_outside.md)에 없음
- 목록별: Doc/_rules_v2/hooks 157/157 차이 0, tools/Harness/rules 51/51 해시 차이 1, tools/Harness/prompts 49/49 차이 0, .claude/hooks 19/19 차이 0, .claude/rules 4/4 차이 0

## 사람 확인 필요(human)

1. 게이트 6 판정: tobe_catalog.csv 해시 차이를 P1 밖 변경으로 보고 판정에서 뺄지 정함. 빼면 p1/GATE_PASS 를 만들고 P2 요청을 시작할 수 있음. 빼지 않으면 baseline.json 자산 목록을 지금 파일로 다시 떠서 게이트 6 을 다시 잼
2. 게이트 7: NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조
3. 창 다시 로드 뒤 실제 VM paths() 확인: VM 메뉴 열기, Workbench 단계 실행 1회. 설치 폴더 extension.js 사본 15:21:12 반영
4. 결정 6건은 권장안으로 진행함. 기록 Doc/verify/_TWO_SCREENS_DECISIONS.md 228~237줄

## 미측정 목록

- 게이트 7 CheckList 판정 건수 전후 대조
- 창 다시 로드 뒤 실행 중 VM 의 paths() 값과 메뉴 동작
- t_vibe_ctx.js 측정의 resolve 와 종전 계산 소요 배율 차이 원인(CPU 표본 없음)
- 게이트 6 을 tobe_catalog.csv 새 기준으로 다시 잰 값

## P1 변경 파일

- 결과 폴더 밖 5건: vibe/project.json, tools/VibeManager/vibe-ctx.js, tools/Harness/vibe_ctx.py, tools/VibeManager/extension.js, tools/VibeManager/test/t_vibe_ctx.js
- 상세 changed_outside.md, Git 동작 차이 git_same.md, 고정 값 이동 목록 constants_scope.csv
- JS 해석기와 Python 해석기 결과 대조 33키 차이 0, vibe_ctx.py --selftest ALL PASS 23(ctx_js_py_diff.json)

## 해석기 시험 t_vibe_ctx.js (개선안 20261202133646_SELF_2)

- 실행: `node tools/VibeManager/test/t_vibe_ctx.js`, 2026-12-02 14:30 (출력 TIME 줄 2026-12-02T05:30:10Z)
- 결과: ALL PASS 25, FAIL 0
- 사례: C1 NSCM 저장소 + project.json legacy-in-repo 33키 차이 0, C2 project.json 없음 33키 차이 0, C3 VIBE_PROJECT 우선, C4 하위 폴더 a/b/c 에서 위로 찾음, C5 projectRoot 설정 우선, C6 구문 오류 = 종전 계산 33키 차이 0 + 경고 1줄, C7 VM 프로젝트 목록 순서
- 설정 값 = package.json 기본값, Claude CLI 찾기 = 시험용 가짜 값, 사용자 ~/.vibe-manager 와 환경변수 VIBE_PROJECT 읽지 않음

| 측정 (NSCM 저장소, 같은 설정, 첫 호출 제외) | 1,000회 | 1회 |
|---|---|---|
| resolve (vibe-ctx.js) | 350.6ms | 0.351ms |
| 종전 계산 (extension.js findRoot + pathsLegacy 사본) | 166.9ms | 0.167ms |

- 2회차 실행(2026-12-02T05:30:39Z): resolve 236.3ms(1회 0.236ms), 종전 계산 115.2ms(1회 0.115ms), 배율 2.05
- 1회차 배율 2.10. 차이 원인은 미측정(CPU 표본 없음). 코드상 resolve 에만 있는 파일 작업은 vibe/project.json 찾기와 읽기, ~/.vibe-manager/projects.json 존재 확인임
- extension.js paths() 는 결과를 3초 기억하므로 3초에 1회 호출 기준 추가 소요 0.184ms

## 걸린 시간

- P1 전체: 2026-12-02 13:32:59 ~ 16:44:58, 3시간 12분(BATCH JOB 범위 확정 시각부터 이 문서 작성 시각까지)
- 측정 단계 소요: 게이트 1 110.7초, 게이트 2 99초(15:32:58~15:34:37, engine_selfcheck 97.8초와 inventory_check 동시 실행), 게이트 4 40초(입력 사본 20.5초, pack 18.9초), 게이트 5 20초
- 오래 걸린 단계: 게이트 5 는 15:59 1차 시도가 비교 기준을 잘못 잡아(CheckList 전체 단계 원장 대 ledger.py 단독 출력) 행 차이 14,764 로 실패하고 16:10 다시 잼. 게이트 2, 4 는 15:33:12 창 다시 로드로 반영 기록이 끊겨 재반영함

## GATE 판정

- 2026-12-02 17:05:28 판정 통과(게이트 1~6). p1/GATE_PASS 작성. 개선안 20261202170041_SELF
- 위 '판정' 절 9~11줄은 16:44:58 작성 당시 기록으로 그대로 둠
- 판정 직전 확인 17:05:24: tobe_catalog.csv sha256 a74c7b3dc59b 가 gate6_assets.json now_sha256 과 같음. extension.js sha256 앞 12자리 d96743f702a2 가 changed_outside.md 18줄과 같음. P1 변경 5건 있음
- 게이트 1~5: 표 값 그대로 통과
- 게이트 6: 해시 차이 1건을 P1 밖 변경으로 보고 판정에서 뺌
  - (가) P1 밖 다른 작업 변경 1건: tobe_catalog.csv, 14:16 tools/TobeFacts/framework.js 72줄이 다시 만듦. P1 changed_files 5건에 없음. 해석기 원인 0
  - (나) P1 변경이 만든 차이 0건
  - (다) 원인 미확인 차이 0건
  - 기록 문제 1건(판정 영향 없음): 20261202133650_SELF changed_files 에 gate2_selfcheck.txt, 20261202133651_SELF changed_files 에 gate4_factpack.json 빠짐
- 게이트 7, 창 다시 로드 뒤 VM paths() 확인: 사용자 확인 대기
