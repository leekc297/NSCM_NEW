# VM 멀티 프로젝트 P4 REPORT

- BATCH JOB B20261202_110738xxx, 항목 25개, 범위 확정 2026-12-02 23:41:06, 마무리 2026-12-03 04:04:06
- GATE 판정 BATCH JOB B20261202_110738xxxg1, 항목 1개(개선안 20261203040814_SELF)
- 작성 2026-12-03 04:12
- 요청: VM 멀티 프로젝트 P4 도구의 맥락 읽기
- 완료 조건: 묶음마다 게이트 1~5(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 496줄). GATE_PASS 는 게이트 1~6 통과 때만 작성, 게이트 7 은 사용자 확인 대기(같은 플랜 527~528줄). 게이트 기준은 440~447줄

## 판정

- GATE_PASS 만들지 않음. 완료 조건 미충족 4건 중 3건이 남음('GATE 판정' 절 (다))
- 게이트 6 통과, 결과 폴더 밖 변경 차이 0, Git 설정 차이 0
- 게이트 1 은 묶음1 실패 처리, 게이트 2~5 는 묶음 1~6 미측정
- P5 는 p4/GATE_PASS 가 생길 때까지 시작하지 않음

## 1. 선행 조건

- Doc/vm_multi_project/p3/GATE_PASS 있음. 첫 줄 '2026-12-02 23:25 P3 GATE_PASS 판정 통과(게이트 1~6, 왕복 검증, 원문 무변경), 게이트 7 사용자 확인 대기'

## 2. 완료 조건 대조

| 항목 | 값 | 출처 |
|---|---|---|
| 대상 목록 | 대상 465파일. 플랜 228 대비 저장소 ROOT 계산 238, 플랜 207 대비 harness.json 읽기 대상 192 | targets_summary.md 5절 |
| 묶음1 검증 도구 | 183파일 반영 뒤 02:00:11 되돌림. 지금 변경 0 | B1/STOP, changed_outside.md 29줄 |
| 묶음2 E2E | 45파일(설정 5, lib 40) | changed_outside.md 41~42줄 |
| 묶음3 AsisLive | 28파일 | changed_outside.md 43줄 |
| 묶음4 DbConn | 5파일 | changed_outside.md 44줄 |
| 묶음5 Docs | 12파일 | changed_outside.md 45줄 |
| 묶음6 그 밖 | 83파일(tools/Harness 최상위 18, VM 코드 26, extension.js 1, package.json과 t_wb_load.js 2, 그 밖 폴더 36) | changed_outside.md 46~50줄 |
| 해석기와 결정 기록 | 6파일 | changed_outside.md 38~40줄, 51줄 |
| P4 밖 변경 합 | 179파일 = 묶음 원장 합 179, 차이 0 | changed_outside.md 101줄 |

## 3. 게이트 표

| 게이트 | 묶음 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|---|
| 1 VM 시험 run_all.js | 묶음1 | 게이트 도구 기록 rc 0, files_ok 0, pass false, why '마지막 JSON 줄 없음'. 같은 출력 RESULT 줄 실측 파일 169/169, PASS 4020, FAIL 0 | 01:58:16~02:00:09, 112.3초 | B1/gate1.json, b1_verify/gate1_actual.json | 실패 처리 |
| 1 VM 시험 run_all.js | 묶음 2~6 | 묶음별 측정 없음. 항목 19 반영 때 1회 ALL OK 169/169, PASS 4025, FAIL 0 | 03:14:56 | 개선안 20261202234731_SELF verify_result | 미측정 |
| 2 engine_selfcheck.py, inventory_check.py | 묶음 1~6 | 측정 없음 | 없음 | 없음 | 미측정 |
| 3 paths() 전후 비교 | 묶음 1~6 | 측정 없음 | 없음 | 없음 | 미측정 |
| 4 Fact Pack 재생성 해시 | 묶음 1~6 | 측정 없음 | 없음 | 없음 | 미측정 |
| 5 원장 재생성 행 비교 | 묶음 1~6 | 측정 없음 | 없음 | 없음 | 미측정 |
| 6 룰, hook, 프롬프트 목록 이름과 해시 | P4 전체 | 비교 280, 이름 차이 0, 해시 차이 1(tobe_catalog.csv, P1부터 단계 밖 변경), P4 원인 해시 차이 0, 해석기와 디스크 불일치 0 | 03:48:58 | gate6_assets.json verdict pass true | 통과 |
| 결과 폴더 밖 변경 | P4 전체 | P4 변경 179 = 묶음 원장 합 179, 차이 0. user_checks.json, user_rules.json 변경 0 | 03:59:07 | changed_outside.md | 통과 |
| Git 동작 차이 | P4 전체 | git 설정 값 차이 0, push 0, fetch 0, 커밋 0, project.json git 항목 sha256 앞 16자리 d698f1c69556ae7c | 03:59:07 | git_same.md | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 | 사용자 실행 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

### 게이트 1 묶음1 실패 처리 원인

- run_all.js 출력 172줄 'ALL OK 파일 169/169 PASS 4020 FAIL 0', 173줄 RESULT 줄 ok true(B1/gate1_run_all.txt)
- p4_bundle.py 게이트 1 이 'RESULT ' 접두어 줄을 읽지 못해 pass false 로 기록함. 묶음1 변경 때문에 실패한 시험 0건
- 실패 처리로 묶음1 183파일을 B1/ledger.json 사본으로 되돌리고 STOP 작성(b1_verify/gates_run.log 02:00:11)

## 4. GATE 판정

- (가) P4 와 관계없는 다른 작업 변경, GATE 판정에서 뺌
- (나) P4 작업 중 생긴 검사 부산물, GATE 판정에서 뺌
- (다) P4 완료 조건 미충족, GATE_PASS 를 막음

| 분류 | 대상 | 근거 |
|---|---|---|
| (가) | .vibe/orch 490줄 | VMO 자체 기록(changed_outside.md 72줄) |
| (가) | tools/VibeManager/orch-jarvis.js | 00:20:24 수정, 12-02 자비스 모드 작업 파일. P4 개선안 changed_files 에 없음 |
| (가) | tools/VibeManager/test/t_log_retention.js | 00:29:45 수정. P4 개선안 changed_files 에 없음. 쓴 작업 미확인 |
| (가) | NSCM .git/config gk- 키 | gk-last-accessed, gk-last-modified 시각만 바뀜. remote 절, [user] 절 값 같음(git_same.md 68~69줄) |
| (가) | tools/VibeManager/CHANGELOG.md, WORKLOG.md | VMO 반영 기록(03:53:36, 03:13:50) |
| (나) | Doc/_doc_style csv 3개 | extension.js, orch-jarvis.js, targets_summary.md 문장 검사 결과 |
| (나) | Doc/verify 검사 결과 2개 | _engine_selfcheck.json(01:54:54), _llm_effect.csv(01:38:19) |
| (나) | .vibe/b6_* 11개 | 묶음6 측정 부산물(02:50:02~02:57:30) |
| (나) | Doc/recon 5개 | 03:24 항목 24 확인 중 node tools/Recon/recon.js --help 가 본 실행으로 돌아 index.html, 대사표.md, 대사표_SP.csv, 대사표_시트.csv, 대사표_화면.csv 를 다시 씀(개선안 20261202234731_SELF_2 결과 note). changed_outside.md 83줄 '쓴 작업은 미확인'을 이 인용으로 정정함 |
| (다) | 묶음1 183파일 미반영 | 게이트 1 실패 처리로 되돌림, B1/STOP 있음 |
| (다) | 묶음 2~6 게이트 1~5 미실행 | B1/STOP 이 있어 p4_bundle.py 가 묶음 원장 작성을 거절함(개선안 20261202234727_SELF_2 결과 note). BATCH 목록에 번호 13, 15, 17, 19, 25 비어 있음 |
| (다) | B1 실패 뒤 묶음 2~6 진행 | STOP '다음 묶음 진행 안 함' 뒤 02:04~03:24 에 묶음 2~6 반영 |
| (다) | REPORT.md 없음 | 이번 작성으로 해소함 |

- (다) 4건 중 해소 1건, 남은 3건은 아래 사람 확인 1~3번

## 5. GATE_PASS 를 만들지 않은 이유

- (다) 3건이 남아 묶음마다 게이트 1~5 조건을 채우지 못함
- p4/GATE_PASS 가 없어 P5 요청은 선행 조건 대기 상태로 둠

## 사람 확인 필요(human)

1. 묶음1 183파일 재반영과 B1/STOP 삭제: 권장안은 p4_bundle.py 게이트 1 결과 줄 읽기 수정, STOP 삭제, 항목 7~9 재반영, 묶음1 게이트 1~5 재실행
2. 묶음 2~6 게이트 1~5: 권장안은 지금 반영을 두고 묶음1 재반영 뒤 묶음 2~6 원장을 만들어 묶음 순서대로 게이트 1~5 실행. 실패한 묶음만 되돌림
3. 묶음1 실패 뒤 묶음 2~6 진행: 권장안은 2번 게이트 결과로 판정. 되돌리기를 고르면 묶음 2~6 173파일을 반영 전으로 돌린 뒤 묶음 순서대로 다시 반영함

## 그 밖 사용자 확인 대기

- 게이트 7: NSCM 화면 1개 CheckList 실행 뒤 판정 건수 전후 대조. GATE_PASS 판정에서 뺌
- 실행 hook 3개 해석기 경유 초안(p4/hook_drafts) 적용 여부와 시점
- Doc/recon 5개 처리: 권장안은 그대로 두고 판정에서 뺌
