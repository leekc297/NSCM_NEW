# VM 멀티 프로젝트 P2 REPORT

- BATCH JOB B20261202_110738x, 항목 19개, 범위 확정 2026-12-02 17:11:36
- 작성 2026-12-02 19:46 (개선안 20261202171800_SELF)
- 요청: VM 멀티 프로젝트 P2 프로젝트 선택
- 선행: Doc/vm_multi_project/p1/GATE_PASS(17:05:28 판정)
- 완료 조건: 게이트 1~6 통과 때만 GATE_PASS 작성, 게이트 7 은 사용자 확인 대기(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 527~528줄)

## 판정

- 게이트 1~6 결과 파일 판정 통과, 게이트 7 사용자 확인 대기
- 항목 16 결과 폴더 밖 변경: P2 산출 21건, 그 밖 448줄(미확인 4 포함)은 P2 실패 사유 0(changed_outside.md 판정 절, 19:46:32 기준)
- 항목 16 Git 동작 차이: 원격 url, pushurl 변경 0, push 0, fetch 0, project.json git 항목 sha256 전후 같음(git_same.md, 19:47:56)
- GATE_PASS 2026-12-02 20:26:53 작성, 게이트 1~6과 왕복 시험 통과, 게이트 7 사용자 확인 대기(항목 18, 개선안 20261202171801_SELF)

| 게이트 | 기준 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|---|
| 1 VM 시험 run_all.js | 전 파일 통과, FAIL 0 | 파일 166/166, PASS 3936, FAIL 0, 재실행 0, 111.8초 | 2026-12-02 19:21:45 | gate1_run_all.txt 167줄 ALL OK 줄 | 통과 |
| 2 engine_selfcheck.py, inventory_check.py | 둘 다 PASS | engine_selfcheck PASS(94.6초, 항목 10종 0건, selftest JS 49개, PY 97개), inventory_check PASS(점검 9종 OK) | 2026-12-02 19:21:56~19:23:35 | gate2_selfcheck.txt | 통과 |
| 3 paths() 값 전후 비교 | 차이 0 | 키 33개, 3경우 차이 0. (가) 목록 파일 없음 33/33, (나) 목록 파일 lastSelected 시험 프로젝트 33/33, (다) VIBE_PROJECT = NSCM 루트 33/33 | 2026-12-02 19:16:15 | paths_diff.json summary diff_total 0 | 통과 |
| 4 Fact Pack 재생성 해시 | SCP0005, DMF0042, SSP0014 차이 0 | 기준 125개 중 pack 생성 77개 sha256 일치, 다름 0, 기준에 없는 생성 0. pack 산출이 아닌 48개는 현재 파일이 기준과 일치 | 2026-12-02 19:32:28~19:33:25 | gate4_factpack.json totals, verdict PASS | 통과 |
| 5 원장 재생성 행 비교 | 같은 3화면 행 차이 0 | 행 차이 0(SCP0005 1,357행, DMF0042 2,685행, SSP0014 1,068행). 3화면 원장 사본으로 복원, sha256 원본과 같음 | 2026-12-02 19:33:54~19:34:14 | gate5_ledger.json row_diff_total 0, pass true | 통과 |
| 6 룰·hook·프롬프트 목록 이름·해시 | 이름 차이 0, P2 변경이 만든 해시 차이 0 | 비교 280건, 이름 차이 0, 해시 차이 1(tools/Harness/rules/tobe_catalog.csv), 그중 P2 변경 원인 0, 해석기 원인 0 | 2026-12-02 19:34:54 | gate6_assets.json verdict pass true | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 대조 | 사용자 실행 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

### 게이트 6 해시 차이 1건

- tools/Harness/rules/tobe_catalog.csv, sha256 a74c7b3dc59b, 수정 2026-12-02 14:16(KST), git 상태 M
- P1 게이트 6 에서 이미 나온 차이(p1_known true)이고 P1 판정 17:05:28 에서 P1 밖 변경으로 판정에서 뺌
- P1 판정 뒤 다른 작업이 고친 파일 0건, 해석기 sha256 과 디스크 sha256 불일치 0건

## 왕복 시험 결과 (roundtrip.json)

- 실행 2026-12-02 19:18:12, 시험 파일 tools/VibeManager/test/t_project_roundtrip.js, 결과 ALL PASS(PASS 18, FAIL 0)
- 순서: NSCM → RTTEST(빈 시험 프로젝트, 창 3개) → NSCM(창 3개)
- paths() 33키: 돌아온 뒤 NSCM 값 차이 0, 시험 프로젝트 쪽 경로 19키는 시험 폴더를 가리킴
- 창 상태 키 5개: NSCM 종전 키 값 차이 0, 시험 프로젝트 키 5개는 'RTTEST:' 이름 붙음, 잘못 붙은 키 0
- NSCM .vibe 파일 553개(사건 550, 작업 18): sha256 차이 0, 수정 시각 차이 0
- 시험 프로젝트 쪽 새 파일 3개(.vibe/orch/events.jsonl, .vibe/orch/state.json, .vibe/proc_registry.json), NSCM 으로 샌 파일 0, NSCM 아래 쓰기 0
- 다시 시작한 모듈 6개(proc-registry, orch-errlog, orch-events, server-service, orch-state, orch-watch)가 갈 때와 돌아올 때 각 프로젝트 루트를 받음

## 막기 시험 결과 (t_project_switch.js)

- 게이트 1 측정 PASS 25, FAIL 0(gate1_run_all.txt 161줄)
- 거절: 실행 중 체인 1개, VMW 작업 실행 중, BATCH JOB intake, scope, plan, run 단계, VMO 반영 중 안, 에이전트 처리 중, 상태 파일 읽기 오류. 거절 때 감시 멈춤, 다시 시작 호출 0회, VIBE_PROJECT 그대로
- 허용: BATCH JOB closed 단계
- 실패 되돌림: 새 프로젝트 감시 시작 실패 때 VIBE_PROJECT, 창 선택, 감시 루트가 원래 값으로 돌아오고 orch-errlog 에 기록
- 전환 3번 뒤 사건 리스너 수 = 처음 시작 뒤 수(4개)
- 목록에 없는 프로젝트, 지금 프로젝트로 전환 = 거절

## P2 변경 파일

| 개선안 | 변경 파일 |
|---|---|
| 1 프로젝트 목록 모듈 | tools/VibeManager/vm-projects.js(신규), test/t_vm_projects.js |
| 2 해석기 전역 선택 제거 | 고친 파일 0. vibe-ctx.js 116~131줄, vibe_ctx.py 316, 330~340줄, t_vibe_ctx.js C7 에 이미 들어가 있었음(18:02 확인) |
| 3 창 상태 키 함수 | tools/VibeManager/vm-state-key.js(신규), test/t_state_key.js |
| 4 Workbench, VMO 창 | tools/VibeManager/workbench.js, test/t_wb_project_head.js |
| 5 VMW, 사이드바 메뉴, 프롬프트 창 | tools/VibeManager/jobs.js, menu-view.js, prompt-panel.js |
| 6 전환 모듈 | tools/VibeManager/vm-project-switch.js(신규), test/t_project_switch.js |
| 7 orch-heal 구독 중복 | tools/VibeManager/orch-heal.js, test/t_orch_heal.js |
| 8 상태 표시줄, 선택 명령 | tools/VibeManager/extension.js, package.json, test/t_wb_load.js |
| 9 왕복 시험 | tools/VibeManager/test/t_project_roundtrip.js, Doc/vm_multi_project/p2/roundtrip.json |
| 10 결정 기록 | Doc/verify/_TWO_SCREENS_DECISIONS.md 238~242줄 |
| 11 설치 폴더 반영 | 복사 0. 반영 전 측정에서 11개 파일 sha256 이 저장소와 같음(install_sha.md 19:21:48, 같음 11/11) |
| 12~15 게이트 1~6 | p2/gate1_run_all.txt, gate2_selfcheck.txt, paths_diff.json, gate4_factpack.json, gate5_ledger.json, gate6_assets.json, gate5_backup/ 3화면 verify_ledger.csv |

- 결과 폴더 밖 변경 판정과 Git 동작 차이는 항목 16 결과 파일 changed_outside.md, git_same.md 에 적음

## 결정 5건

권장안으로 진행함. 기록 Doc/verify/_TWO_SCREENS_DECISIONS.md 238~242줄, 회신 미확인.

| 결정 | 선택 |
|---|---|
| 프로젝트 선택 범위 | 창마다 선택. 창 안 값 = VIBE_PROJECT 와 workspaceState, 목록 파일 lastSelected 는 새 창 기본값으로만 씀 |
| NSCM 상태 키 이름 | 종전 이름 유지, NSCM 상태 키에 프로젝트 이름을 붙이지 않음 |
| 패널 제목 | VM#n, VMO, VMW 유지, 프로젝트 이름은 패널 머리 줄에 표시 |
| VM 판 번호 | 2.0.1 유지, 3.0.0 은 P6 프로젝트 만들기 마법사 반영 때 올림 |
| 설치 폴더 반영 | 저장소에서 바뀐 파일만 설치 폴더에 복사하고 sha256 비교 |

## 사람 확인 필요(human)

1. 창 다시 로드 뒤 실제 VM 확인: BATCH JOB 이 끝난 뒤 창을 다시 로드하고 상태 표시줄 프로젝트 이름, VM, VMW, VMO 머리 표시, 빈 시험 프로젝트로 바꿨다 NSCM 으로 돌아오기 1회 확인. 확인하면 아래 미측정 2줄이 '확인'으로 바뀜
2. 설치 폴더 반영 승인(항목 11): 19:21:48 측정에서 11개 파일이 이미 같아 복사하지 않음. 승인 여부는 이후 바뀌는 파일 복사에 씀
3. 게이트 7: NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조. GATE_PASS 판정에서 뺌
4. VM 판 번호 올리는 시점(결정 D7): 권장안 = P2 는 2.0.1 유지, P6 때 3.0.0. 지금 올리면 VSIX 다시 만들기와 설치가 필요함

## 미측정 목록

- 실제 창 전환: BATCH JOB 이 도는 동안 전환이 막혀 실행 중 VM 에서 프로젝트를 바꿔 보지 않음. 시험은 가짜 모듈로 잰 t_project_switch.js, t_project_roundtrip.js 만 있음
- 창 다시 로드 뒤 표시: 상태 표시줄 프로젝트 항목, VM, VMW, VMO 머리 줄 프로젝트 이름
- 게이트 7 CheckList 판정 건수 전후 대조
- 항목 16 결과는 측정 끝남. 판정 절에 changed_outside.md(P2 실패 사유 0), git_same.md(push 0, fetch 0) 값 인용

## 걸린 시간

- 범위 확정 17:11:36 → 이 문서 작성 19:46, 2시간 34분
- 범위 확정 17:11:43~17:16:13, 4분 30초
- 구현 1~10: 18:02:06 → 19:20:37, 1시간 18분. 반영 시작이 범위 확정 뒤 46분 지나 시작한 원인 미확인
- 설치 폴더 대조, 게이트 1~3: 19:15:01 → 19:25:54, 병렬 실행
- 게이트 4~6: 19:30:00 → 19:37:18, 7.3분
- 측정 단계 소요: 게이트 1 111.8초, 게이트 2 engine_selfcheck 94.6초, 게이트 4 57초(입력 사본 41.7초, pack 14.3초), 게이트 5 20초

| 오래 걸린 단계 | 소요 | 출처 |
|---|---|---|
| 4 Workbench, VMO 창 반영 | 7.9분(18:42:36~18:50:32) | 개선안 20261202171747_SELF applyStartMs, appliedMs |
| 15 게이트 4~6 | 7.3분(19:30:00~19:37:18) | 개선안 20261202171758_SELF |
| 1 프로젝트 목록 모듈 | 6.3분(18:24:08~18:30:26) | 개선안 20261202171743_SELF |
| 16 결과 폴더 밖 변경 판정 | 19:37:34 1차 반영이 superseded 로 끝나고 19:43:14 검증 기대값을 고친 안 20261202194314_SELF 로 다시 반영, 6.1분(19:44:35~19:50:42) 끝 | p2/changed_outside.md.bak_failed_20261202171759_SELF, 개선안 20261202194314_SELF applyStartMs, appliedMs |
