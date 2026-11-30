# VMO 컨설팅 검토 2026-11-29 21:04:05

11-29 20:57 자가진단은 실패 0, 경고 6(S6, S9, S10, S13, S15, S16)이고 시험은 129파일 2311건 통과(19:26). 11-27 12:57 뒤 창 로드 기록이 없어 반영한 VMO 안 18건이 효력 대기이고, 그중 계획 기록 정리가 돌지 않아 plan_state.json 남은 항목 4개가 20:57 이후 조회에서도 CheckList 시작을 막는 상태임. 검사기 보완 뒤 재측정 대기(T652 2,360행/20화면 외)는 세기만 하고 화면에 보여 주는 곳이 없어 이번 안에 넣음.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| 파싱 | 약점 | CHANGELOG 11-29 19:26 facts_scan 묶음 16, 예외 31, UNRESOLVED 55. 잠금 사실은 L1 344, L2 121, L3 21, L4 27, 묶음 107(18:16 측정). L1 344 는 11-28 과 같은 값. |
| 분석 | 약점 | checker_scan.json 11-29 07:32(원장 58개 119,498행): X-LOC ERROR 293행/12화면, X-ROW ERROR 290행/28화면. 11-28 컨설팅과 같은 값. |
| UI 개발 | 위험 | set_scope.py:86-88 은 작업 모드를 바꿀 때 harness.json 전체를 json.dump 로 다시 씀. 나머지 설정 도구 set_live_view, set_llm_review, set_harness_flag, set_auto_improve_scope, set_vmo_rerun 은 값만 바꾸고 줄을 유지함(각 파일 설명). 생성 전 점검 new_screen_precheck.py 결과 파일은 4화면뿐이고 전부 2026-11-11 측정. |
| DB 개발 | 약점 | A6 TO-BE 프로시저 배선 없음 ERROR 103행/10화면(result.json S16 11-29 20:57). 11-27 컨설팅과 같은 값. |
| 보완 | 위험 | activations.jsonl 마지막 로드 2026-11-27T12:57:42, S8 waitingReload 18, S6 창 로드 대기 107건. csv, md 만 고친 19:26 절에도 'VS Code 실화면(창 다시 로드 필요)'가 남음. 이 문구를 고친 안(20261129062846_SELF, orch-improve.js:732-734)이 효력 대기이기 때문임. |
| 시험 | 약점 | S2 129파일 2311건 통과, 324.7초. history.jsonl 11-29 17:27:02, 17:48:20, 18:12:04, 18:40:59, 18:59:06, 19:16:07 반영 전 게이트 6회 합계 1,987.6초(반영 뒤 게이트 시각은 CHANGELOG 17:41~19:26 반영 시각과 대조). |
| CheckList | 위험 | tools/Harness/plan_state.json 계획 20261128171003_SELF(상태 superseded) todo 4건. workbench.js:1282 가 남은 항목이 있으면 체인을 시작하지 않음. 정리 기능 20261129140130_VISION 은 반영됐지만 orch-selfcheck.js:1040 호출이라 창 로드 전에는 돌지 않음. 화면 1판 시간은 DMF0042 418.2분(11-26 17:39, vision/meta.json), 목표 30분(harness.json checklistTargetMin). |
| CheckList | 위험 | awaiting_rerun: T652 2,360행/20화면, T657 949행/19화면, T659 650행/20화면, T687 292행. 화면 측정 시각 대부분 11-14~11-15. 이 값을 읽는 VM 코드 0건(Grep tools/VibeManager/*.js). |
| CheckList | 약점 | T691(_checker_defects.md:888, 11-28 13:0x 보완, 사본 재판정 622행 해당없음, 269행 ERROR 유지)이 checker_scan_fixed.csv 에 없어 D1 687행/4화면이 새 결함 후보로 남음. |
| VMO | 강점 | S7 7일 사건 207건 처리 207, 사람 확인 0. S14 개입 304건 중 ok 294, 오판 0(result.json 20:57). |
| VMO | 약점 | S13 U11 반영 실패 사람 판단 대기 2건(20261128235138_SELF, 20261126153056_SELF). |
| UI/UX | 약점 | S6 경고 840건(11-28 컨설팅 757건), 확인 처리 0건. 표시 59개 중 28개가 같은 문구 'VS Code 실화면(창 다시 로드 필요).'(Grep result.json). orch-selfcheck.js:288 이 앞 59건을 1건 1줄로 냄. |
| 운영 | 위험 | S10 20:57: nscm-be/logs 243.1GB(42파일), .vibe/logs 56.6GB, 그중 2026-11-23T11-24-48_NSCM_BE.log 54.1GB 상한 없음. nscm.20261114 사본 6개가 각 23.8GB. 정리 안 20261126223020_SELF_2 는 pending. bakRepo 2,180개(11-28 1,848개). C: 여유 1,139.9GB. |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 대체된 안의 계획 기록 4건을 창 로드 없이 정리 | CheckList 시작과 화면 측정 명령이 막힌 상태 | python tools/Harness/plan_state.py status 남은 항목 수(지금 4), events.jsonl plan.release 줄 |
| 지금 | VS Code 창 다시 로드(사용자) | S8 효력 대기 18건 | activations.jsonl 다음 로드 시각, S8 waitingReload |
| 지금 | 재측정 대기 화면 순서 표시 | 검사기를 고친 뒤 다시 재지 않은 화면을 고를 근거가 화면에 없음 | S16/RERUN 항목의 행 수와 화면 수 |
| 지금 | 반영 전 게이트 시험 재사용 | 같은 파일 상태의 시험을 반복한 것으로 본 구간이 6회 1,987.6초(지문 일치는 미확인) | history.jsonl '개선안 반영 게이트' 회차 초와 reused 표시 수 |
| 지금 | S6 같은 문구 묶음 표시 | 경고 840건, 같은 문구 28줄 | S6 items 수, info.total |
| 다음 | 작업 모드 전환이 harness.json 다른 줄을 바꾸지 않게 함 | 전환 날 설정 파일 전체가 바뀜 | 전환 전후 바뀐 줄 수 |
| 다음 | 생성 전 점검에서 '원문으로 값 결정 불가' 예외를 FAIL 과 나눠 표시 | SCP0039 endpoints.csv 4, 6행은 facts_scan_ignore.csv 7행의 예외인데 new_screen_precheck.py:66 은 예외를 읽지 않음 | SCP0039, FP01991 precheck R3 결과 |
| 다음 | UI/DB MODE 첫 화면에서 자동 보완 체인 화면 최종 게이트 실측 | 게이트 단계는 11-29 반영, 실행 기록은 이번에 확인하지 않음(미확인) | events.jsonl scope.change 줄, 체인 게이트 단계 결과 |
| 다음 | 정기 무거운 점검이 게이트에서 방금 잰 시험을 다시 돌리는지 확인 | 18:23:50 게이트 뒤 18:29:56 정기 점검 340.3초 | history.jsonl 회차별 ran, sec |
| 나중 | S6 '창 로드 뒤 화면 확인만 남음' 428건 처리 기준 | 11-28 과 같은 428건, 확인 0건 | S6 groups.loaded, confirmed |
| 나중 | 7일 지난 .bak_ 사본 정리 경로 | orch-selfcheck.js:376 은 개수만 셈. 2,180개 | S10 bakRepo, bakInstalled |
| 나중 | BE 로그 사본 정리 안(20261126223020_SELF_2) 판단 | pending, 사본 11개 | S10 beLogsGB |

## 이번에 올린 개선안
1. 컨설팅: 대체되거나 되돌린 안의 계획 기록을 창 로드 없이 정리하는 명령(tools/Harness/plan_release.js) 추가와 1회 실행 (20261129210405_VISION) · fix · 대상 tools/Harness/plan_release.js, tools/VibeManager/test/t_plan_release_cli.js, tools/Harness/README.md
2. 컨설팅: 반영 전 게이트가 같은 파일 상태에서 이미 통과한 시험 결과(S1, S2, S4)를 기준선으로 다시 씀 (20261129210406_VISION) · core · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/orch-improve.js, tools/VibeManager/test/t_gate_reuse.js
3. 컨설팅: 작업 모드 전환(set_scope.py)이 harness.json 의 repairScope 값만 바꾸고 다른 줄과 줄바꿈을 유지 (20261129210407_VISION) · fix · 대상 tools/Harness/verify/set_scope.py
4. 컨설팅: checker_scan_fixed.csv 에 화면, 대상 칸을 추가해 T691 보완분을 재측정 대기로 나누고, 읽지 못한 행을 출력에 표시 (20261129210408_VISION) · fix · 대상 tools/Harness/verify/checker_defect_scan.py, tools/Harness/rules/checker_scan_fixed.csv, Doc/verify/_checker_defects.md
5. 컨설팅: 재측정 대기 화면 순서(화면별 행 수, 측정 시각, 재측정 또는 재판정 구분)를 자가진단 S16 에 1줄로 표시 (20261129210410_VISION) · fix · 대상 tools/Harness/verify/checker_defect_scan.py, tools/VibeManager/orch-checkerscan.js, tools/VibeManager/test/t_checkerscan.js
6. 컨설팅: 자가진단 S6 미확인 목록에서 같은 문구를 1줄로 묶고 다음 행동(창 다시 로드 1회로 풀리는 건수)을 먼저 표시 (20261129210411_VISION) · fix · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_s6_group.js
