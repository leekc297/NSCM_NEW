# VM 멀티 프로젝트 P1 결과 폴더 밖 변경 판정

- 개선안 20261202133654_SELF_2, BATCH JOB B20261202_110738 항목 15
- 시작 전 기준: Doc/vm_multi_project/p0/_git_status_after.txt(2026-12-02 13:05:28 git status --porcelain 1,160줄). P1 시작 13:32:59 시점 기록이 없어 P0 끝 기록을 씀
- 끝: 2026-12-02 16:26:38 git status --porcelain 1,883줄
- 상태 줄 비교: 새로 생긴 줄 723, 없어진 줄 0
- 한계 1: 시작 전에 이미 M 이던 파일이 더 바뀐 경우는 상태 줄이 같아 잡히지 않음. 수정 시각 13:32:59 이후인 파일을 따로 셈(.vibe 263건, 그 밖 11건)
- 한계 2: 13:05:28~13:32:59 사이 변경도 새 줄에 섞임. 새 줄 723건 중 수정 시각이 13:32:59 전인 줄 39건(원본 수정 시각을 그대로 가진 .bak 사본 포함)
- 결과 폴더 = Doc/vm_multi_project/p1. 폴더가 P0 때부터 ?? Doc/vm_multi_project/ 한 줄이라 안쪽 파일은 디스크 목록으로 셈

## P1 항목이 바꾼 결과 폴더 밖 파일 5건

| 파일 | git 상태 | 개선안 | 확인 |
|---|---|---|---|
| vibe/project.json | ?? vibe/ | 20261202133644_SELF | 13:42:51 작성. vibe/ 안 파일 1개 |
| tools/VibeManager/vibe-ctx.js | ?? | 20261202133644_SELF_2 | 설치 폴더 사본 13:49:43, sha256 앞 12자리 11331908d0f7 저장소와 같음 |
| tools/Harness/vibe_ctx.py | ?? | 20261202133645_SELF | 설치 폴더 복사 대상 아님 |
| tools/VibeManager/extension.js | M | 20261202133646_SELF | git diff 15줄 추가 중 P1 9줄(70~81행 pathsCompute 가 vibe-ctx resolve 호출, 종전 식은 pathsLegacy). 나머지 6줄(12행, 683행, 784행, 838~839행)은 메모리 플랜 세션 변경(M2-1, M3, M2-4, 백업 extension.js.bak_20261202_mem). 설치 폴더 사본 15:21:12, sha256 d96743f702a2 저장소와 같음(두 변경 포함) |
| tools/VibeManager/test/t_vibe_ctx.js | ?? | 20261202133646_SELF_2 | 설치 폴더에 없음 |

- package.json 판 2.0.1 그대로. 설치 폴더 package.json sha256 fa1558edb99d 저장소와 같음
- 위 5개 밖에서 vibe-ctx, vibe_ctx 를 부르는 tools 파일 0건(16:3x git grep). 이름이 나오는 곳은 CHANGELOG.md, WORKLOG.md 기록뿐

## 각 개선안 changed_files 합과 대조

- 반영된 14개 개선안 changed_files 합 15건 = 결과 폴더 밖 5건 + p1 폴더 10건
- 결과 폴더 밖: git 상태 비교로 찾은 P1 파일 5건과 같음. 차이 0
- p1 폴더 안 파일 19개 중 changed_files 에 없는 9개

| 파일 | 수정 시각 | 사유 |
|---|---|---|
| gate2_selfcheck.txt | 15:34:48 | 20261202133650_SELF 첫 반영이 작성. 15:33:12 창 다시 로드로 반영 기록이 끊겨 재반영 결과가 already_applied, changed_files [] 로 남음 |
| gate4_factpack.json | 15:36:25 | 20261202133651_SELF, 위와 같은 사유 |
| gate5_ledger.json.bak_failed_20261202133651_SELF_2 | 16:00:01 | 20261202133651_SELF_2 15:59 1차 실패 결과 보관본 |
| gate5_backup/gate5_run.py, finalize.py, run.log | 16:10~16:11 | 20261202133651_SELF_2 실행 스크립트. 결과 note 에 대상 밖 파일로 적힘 |
| gate5_backup/SCP0005, DMF0042, SSP0014/verify_ledger.csv | 원본 시각 유지 | 같은 개선안 원장 사본(되돌리기용) |

## P1 개선안 반영 백업(VMO 생성)

- tools/VibeManager/extension.js.bak_20261202_self1416
- tools/VibeManager/test/t_chain_abort.js.bak_20261202_self1416, t_orch_selfcheck.js.bak_20261202_self1416, t_wb_load.js.bak_20261202_self1416(20261202133646_SELF 대상 4개)
- Doc/verify/_TWO_SCREENS_DECISIONS.md.bak_20261202_self1621(이 항목)

## 그 밖 변경(P1 산출 아님)

| 묶음 | 새 상태 줄 | 근거 |
|---|---|---|
| .vibe/orch | 104 | VMO 자체 기록. 이미 M 이던 .vibe 파일 중 13:32:59 뒤 수정 263건도 같음 |
| .vibe 그 밖 | 9 | VM 작업 기록 |
| tools/VibeManager/user_checks.json, user_rules.json | 0(이미 M) | 14:51:01 수정. 시작 뒤 추가 행 U42(14:04 SSP0046 CheckList 실패 지적), R344(13:47), R345(13:49 신규 TO-BE 구성 제안 지시). VMO 사용자 지적, 지시 기록 |
| 다른 세션 대상 파일(CheckList 속도 0af975be, VMO 백업 e0cb01f9) | 26 | run_verify.py, e2e_shard.py, tools/E2E/lib, _trace.spec.ts, orch-proptarget.js, orch-selfcheck.js 와 .bak 사본 |
| tools/VibeManager 그 밖 | 39 | 메모리 플랜 세션 32줄(orch-mem.js, proc-registry.js, test/t_proc_registry.js, M 13개, .bak_20261202_mem 16개), test/t_orch_batch.js M 1줄, .bak_20261202_gate 2줄, P1 백업 4줄 |
| 이미 M 이던 tools/VibeManager 파일 | 0(이미 M) | 13:32:59 뒤 수정 CHANGELOG.md, WORKLOG.md, orch-improve.js, orch-watch.js, orchestra.js, workbench.js, user_checks.json, user_rules.json. P1 대상 아님 |
| Doc/tobefacts | 402 | 사실 재추출(SSP0046 포함) |
| Doc/verify | 55 | SSP0046 49, 공용 기록 6. U42 CheckList 작업 |
| Doc/e2e | 42 | 실행 계정 기록 _run.acct 29, SSP0046 결과, 요약 |
| Doc/asisfacts | 13 | SSP0046 등 AS-IS 사실 |
| Doc/golden, Doc/gen | 5 | SSP0046 |
| tools/Harness | 11 | 다른 세션 검사 도구. 이미 M 이던 gate_baseline.tsv 16:23:39, _engine_selfcheck.json 16:22:13 도 P1 대상 아님 |
| tools/E2E, tools/AsisFacts/obj | 6 | 검사기 보완, 빌드 부산물 |
| Doc/_doc_style | 4 | 문장 규칙 검사 부산물(extension.js, VM_MULTI_PROJECT_PLAN, VM_MEMORY_PLAN, CHECKLIST_SPEED_ROOT) |
| Doc/db, Doc/VM_MEMORY_PLAN_20261202.md | 2 | DB 점검, 메모리 플랜 문서 |

## 판정

- P1 결과 폴더 밖 변경 = 5건, 각 개선안 changed_files 합과 같음
- P1 밖 변경 718건은 다른 세션, VMO 기록, 검사 부산물. GATE_PASS 판정(항목 16)에서 P1 실패 사유로 세지 않음
- 기록 보완 필요 1건: 20261202133650_SELF, 20261202133651_SELF 의 changed_files 에 gate2_selfcheck.txt, gate4_factpack.json 이 빠짐(창 다시 로드로 첫 반영 기록 끊김)
