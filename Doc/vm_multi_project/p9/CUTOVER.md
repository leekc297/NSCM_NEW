# P9 실제 이동 절차

- 개선안 20261209103425_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx 항목 26 · 작성 2026-12-09
- 대상: CORE, PACK 2,148파일을 C:\Projects\NSCM 에서 C:\Projects\VibeCore 로 옮기고 NSCM 은 참조로 바꿈(move_list.csv 이동 행 2,148, rehearsal_move.json list_move_rows)
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:505 P9 완료 조건 게이트 1~7, 되돌리기 절차 시험. :532 P9 는 실제 이동 전에 멈추고 사용자 승인을 받음
- 2026-12-09 기준 실제 이동은 하지 않았고, 시작 조건 4개 중 충족 0개(REPORT.md 미해결 절)

## 0. 시작 조건

| 번호 | 조건 | 2026-12-09 14:24 상태 |
|---|---|---|
| S1 | 리허설 게이트 1~6 통과(REPORT.md GATE 판정 절, p9/GATE_PASS 있음) | 미충족. 게이트 1 불합격, 게이트 2, 5 이동 뒤 측정 불합격 |
| S2 | p8, p10, p13 GATE_PASS 있음. 없으면 move_list.csv 를 다시 뽑고 리허설을 다시 함 | 미충족. 세 폴더 없음(precheck.md) |
| S3 | 사용자 이동 승인 | 미충족 |
| S4 | VibeCore 백업 원격 결정(leekc297 계정, 저장소 이름) | 미충족. 사용자 결정 대상(git_plan.md 4절) |

- 시작 조건이 바뀌면 move_list.csv, patches 를 다시 만들고 리허설 이동부터 다시 함. 리허설 순서는 rehearsal_env.md, rehearsal_move.json, rollback_test.json 에 있음

## 1. 멈춤

runtime_impact.md 4절 순서를 따름.

| 순번 | 할 일 | 확인 |
|---|---|---|
| 1-1 | 새 VMW 업무 작업, BATCH JOB 요청을 받지 않음 | VMO 상황판 BATCH JOB 진행 0건 |
| 1-2 | VMW 업무 작업 pauseAll. 실행 중 화면은 `.vibe/orch/stop_requests/<이름>.json` 에 `"action":"stop"` 요청 | `<이름>.done.json` 결과 |
| 1-3 | 반영 중 개선안이 끝나기를 기다림 | open_proposals.md 반영 중 0건 |
| 1-4 | harness.json orch.enabled false 로 VMO 감시 멈춤 | events.jsonl 새 감시 줄 없음 |
| 1-5 | VMU, VMA 창 체인을 중지 단추로 멈춤 | 창마다 실행 없음 |
| 1-6 | 서버를 VM 서버 서비스로 멈춤. orch-longrun 이 돌면 끝날 때까지 기다림 | VM 서버 서비스 상태 정지 |
| 1-7 | CheckList, 검증 실행 0건 확인 | 명령줄에 run_verify.py, checklist_run.py, row_run, e2e_suite, eg_chain, run-e2e, playwright test 가 있는 프로세스 0건 |
| 1-8 | VS Code 창을 닫음 | procs.jsonl 에서 start 뒤 end, kill 이 없는 pid 0건 |

- 프로세스는 taskkill, Stop-Process 로 끊지 않음. 서버 종료, VPN 프로세스(F5FltSrv) 종료는 하지 않음

## 2. 이동 전 기록

ROLLBACK.md 0절 3개를 남김. 결과 폴더 예 `C:\Projects\_p9_cutover\<일시>`(저장소 밖).

```
python -u Doc/vm_multi_project/p9/tools/p9_rollback.py tree --root C:\Projects\NSCM --label before --out <결과 폴더> --hash-list <해시 목록>
python -u Doc/vm_multi_project/p9/tools/p9_rollback.py snapshot --src C:\Projects\NSCM --home %USERPROFILE% --out <결과 폴더> --run --real
```

- 해시 목록 = 이동 원장 src 경로 + 패치 대상 경로(리허설 2,217건, rollback_test.json hash_list)
- C:\Projects\VibeCore 는 없거나 빈 폴더여야 함. p9_move.py copy 는 대상에 있던 파일 원래 내용을 남기지 않음(ROLLBACK.md 0절)
- p9 도구, patches, move_list.csv 는 Doc/vm_multi_project/p9 에 있음. move_list.csv 이동 행에 없어 이동 뒤에도 그 자리에 남음

## 3. 패치 적용

리허설과 같은 순서로 NSCM 저장소에 적용함. 리허설은 패치를 이동 전에 적용했고(rehearsal_move.json patch.at 13:08:38, move.at 13:09:11) 되돌리기 리허설도 이 순서로 통과함(rollback_test.json D 단계).

```
cd C:\Projects\NSCM
git -c core.autocrlf=false apply --check Doc/vm_multi_project/p9/patches/<diff>
git -c core.autocrlf=false apply Doc/vm_multi_project/p9/patches/<diff>
git -c core.autocrlf=false apply --check -R Doc/vm_multi_project/p9/patches/<diff>
```

- 순서: ctx_core_root.diff, vibemanager.diff, harness.diff, e2e.diff, docs.diff, packs.diff, tools_other.diff
- diff 하나라도 --check 가 실패하면 멈추고 앞서 적용한 diff 를 역순으로 `apply -R` 함. 실패 원인은 이동 목록 작성 뒤 바뀐 원문임. 패치를 다시 만들고(patches/_gen/gen_patches.py, verify_patches.py) 리허설을 다시 함
- core.autocrlf=false 를 빼면 LF 파일이 CRLF 로 써져 되돌린 뒤 해시가 달라짐(ROLLBACK.md 0절, 자기 시험 hash_diff 1건 재현)

## 4. 이동

```
python -u Doc/vm_multi_project/p9/tools/p9_move.py copy --src C:\Projects\NSCM --dst C:\Projects\VibeCore --out <이동 결과 폴더>
python -u Doc/vm_multi_project/p9/tools/p9_move.py copy --src C:\Projects\NSCM --dst C:\Projects\VibeCore --out <이동 결과 폴더> --run --real
python -u Doc/vm_multi_project/p9/tools/p9_move.py delete --src C:\Projects\NSCM --dst C:\Projects\VibeCore --out <이동 결과 폴더> --run --real
```

- 첫 줄은 dry. plan_copy.csv 의 건너뜀이 0건이고 복사 행 수가 이동 행 수와 같을 때만 --run 으로 넘어감. 리허설 값 복사 2,148(rehearsal_move.json plan_count)
- 실제 이동에서는 --no-busy 를 쓰지 않음. 다른 작업이 고치는 파일은 건너뜀으로 남고, 건너뜀이 있으면 그 작업이 끝난 뒤 다시 dry 부터 함
- delete 뒤 확인: VibeCore 파일 수 2,148, NSCM 에서 이동 행 경로 0건(리허설 vibecore_files 2,148)
- 실패하면 6절 되돌림으로 감

## 5. settings 적용(사람)

settings_draft.md 3절 순서를 사람이 적용함. 실행 hook 스크립트와 .claude/settings.json 은 에이전트가 고치지 않음(VMO 승인 유지 대상).

| 순번 | 할 일 | 확인 |
|---|---|---|
| 5-1 | VibeCore 의 tools/Harness/hooks 스크립트 3개에 프로젝트 루트 계산을 넣음 | `$env:NSCM_GATE_DRYRUN=1` 로 harness-stop-gate.ps1 실행, TARGETS 줄 종전과 같음 |
| 5-2 | .claude/hooks 경로 줄을 settings_draft.md 2.2 표대로 고침 | check-plan-before-test.ps1 `--selftest`, auto-improve-on-stop.js 시험 통과 |
| 5-3 | check-vm-doc-style.py 11줄은 결정 전까지 지금 경로 그대로 둠 | settings_draft.md 3절 4번 |
| 5-4 | settings.json 80, 102, 113줄 command 3줄을 settings_draft.md 1절 표대로 한 번에 바꿈 | VS Code 창 다시 로드 뒤 화면 파일 저장 1회, 화면ID 프롬프트 1회, 대화 종료 1회에서 hook 실행 |

## 6. 설치 전환

install_plan.md 5절 순서를 따름.

| 순번 | 할 일 | 확인 |
|---|---|---|
| 6-1 | 이동 전 NSCM VM 기준 `sync_install.js --dry` | 다름 0 |
| 6-2 | orch-selfcheck.js:63 vmDir 을 install_plan.md 3절대로 고침 | `node --check`, S3 결과 다름 0 |
| 6-3 | VibeCore 의 sync_install.js `--dry` 를 실제 설치 폴더 대상으로 실행 | 다름 0 |
| 6-4 | VS Code 창 다시 로드 | `.vibe/orch/activations.jsonl` 마지막 줄 extDir = 설치 폴더 |

- VibeCore Git 초기화와 .gitignore 는 git_plan.md 2, 3절을 따름. 원격 생성과 push 는 사용자가 지시할 때만 함(leekc297 계정)

## 7. 게이트 1~6

```
python -u Doc/vm_multi_project/p9/tools/p9_gates.py --project C:\Projects\NSCM --core C:\Projects\VibeCore --out <게이트 결과 폴더> --ref Doc/vm_multi_project/p12 --gates 1,2,3,4,5,6
```

| 게이트 | 합격 기준 |
|---|---|
| 1 VM 시험 run_all.js | 이동 전 저장소 실패 파일 밖 새 실패 0 |
| 2 engine_selfcheck.py, inventory_check.py | 두 도구 종료 코드 0, 검사 10종 0건 |
| 3 paths() 전후 | 설계 밖 차이 0, 불러오기 오류 0 |
| 4 Fact Pack 3화면 재생성 | 생성 차이 0, 기준에 없는 생성 0 |
| 5 원장 ledger.py 3화면 2회 | 비교 못 한 화면 0, 행 차이 0 |
| 6 합친 룰, hook 목록 | 빠진 이름 0, sha256 불일치 0, 해석기와 디스크 불일치 0 |

- 실행 전 1-7 확인을 다시 함. p9_gates.py 는 CheckList, 검증 실행이 있으면 멈춤
- 하나라도 불합격이면 9절 되돌림

## 8. 사용자 CheckList 1화면(게이트 7)

- 사용자가 NSCM 화면 1개 CheckList 를 실행해 판정 건수(PASS, FAIL, 미검증)를 이동 전 값과 대조함
- 이동 전 값은 이동 전에 같은 화면 CheckList 결과 파일(Doc/UI_CHECKLIST)에서 적어 둠
- 에이전트는 CheckList 를 실행하지 않음

## 9. 확정 또는 되돌림

| 결과 | 할 일 |
|---|---|
| 게이트 1~7 통과 | 1절 멈춘 순서의 반대로 재개(runtime_impact.md 5절). NSCM 이동 파일 삭제 커밋은 git_plan.md 5절, 사용자 지시 때만 함 |
| 하나라도 불합격 | ROLLBACK.md 1절 2~6단계 실행. restore → unpatch → config → tree after, compare. compare 출력 `같음` 확인 뒤 재개 |

- 되돌리기 리허설 값: 359,787파일 대조, only_a 0, only_b 0, hash_diff 0, VibeCore 남은 파일 0(rollback_test.json 14:20:01)
- 되돌린 뒤 실패 원인은 개선안으로 올리고 리허설부터 다시 함
