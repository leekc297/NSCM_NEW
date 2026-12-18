# VMO 컨설팅 검토 2026-12-17 01:10:21

VM 은 시험 343개 파일 PASS 10299, FAIL 0(2026-12-17 01:04)으로 코드 회귀는 막고 있습니다. 다만 반영 게이트가 VM 밖 파일 변경 때마다 시험 전체를 다시 돌려 12-16 하루에 300초 초과가 8번 났고, 실행 중인 VM 의 옛 공용 모듈 때문에 작업 재개 감지기가 23:48, 01:05 두 번 오류를 냈습니다. 차주 UI/DB MODE 전에 화면 완료 게이트가 빈 화면 폴더 값으로 저장소 루트를 검사하는 빈틈을 막아야 합니다.

## 현황 진단
| 영역 | 판단 | 근거 |
|---|---|---|
| 시험 | 강점 | .vibe/orch/selfcheck/result.json S2(2026-12-17 01:04:50): 시험 파일 343/343 통과, PASS 10299, FAIL 0, 160.3초. 오래 걸린 시험은 t_orch_wave.js 86.3초, t_agent_after_result.js 78.6초 |
| 시험 | 약점 | result.json S2 flaky: t_orch_batch_yield.js 7일 15회 흔들림(마지막 2026-12-16 18:39), t_project_roundtrip.js 2회. 첫 실패 글은 'BATCH JOB 없음 + kick = R12 대기열에서 꺼냄'이라 사건 에이전트 상태(busy true)를 시험이 공유함 |
| 보완 | 위험 | result.json S13 U49: 2026-12-16 01:13~17:50 반영 게이트 8회가 300초 기준을 넘음(302~514초). 회차 상세마다 'VM 밖 파일 변경: tools/Harness/plan_state.json, tools/Docs/make_docs.py' 등으로 다시 잼 1~2회. orch-selfcheck.js:299 는 읽기 표 지문(deps.fp)이 VM 지문과 다르면 전체 재실행이고, :199 는 반영으로 VM 지문이 바뀐 실행에서 표를 다시 만들지만 :201 은 멈춘 실행(r.stopped)의 표를 버림 |
| VMO | 약점 | .vibe/orch/vm_errors.jsonl:970, 974(2026-12-16 23:48, 2026-12-17 01:05): orch-usercheck.reloadResumeMissing 'EK.userEnd is not a function', 설치 폴더 orch-usercheck.js:531. 설치본 orch-evkind.js:41, 48 에는 userEnd 가 있어 실행 중 프로세스가 옛 orch-evkind 를 쥐고 있음. orch-selfcheck.js:34, 38 HOT_MODULES, HOT_REINIT 에 orch-evkind.js 가 없음. orch-evkind.js 1~48줄에는 모듈 상태가 없음. missingLive(orch-selfcheck.js:112) 검사가 이 경우를 왜 놓쳤는지는 미확인 |
| VMO | 약점 | result.json S13 U3(01:04): 자동 반영 대기 173건, 줄 맨 앞 20261209194953_SELF 66분째, BATCH JOB B20261216_051801 run 1168분째. U43: 290/385, 시간당 14.9건, 남은 95건. open_proposals.md(01:05) 끝나지 않은 개선안 357건 |
| VMO | 약점 | result.json S9: 7일 변경 기록 orch-selfcheck.js 37건, orch-improve.js 33건, orch-usercheck.js 32건, orch-batch.js 20건. CHANGELOG.md:62~80 에서 chains win 저장을 23:43(20261214132701_SELF)과 00:01(20261214141734_SELF) 두 안이 같은 줄(orch-state.js:42, 245)에 반영함. 기능을 나눌 안 20261211160456_SELF(orch-applyq.js)는 대기 중 |
| 운영 | 위험 | result.json S7 hostBlock: 최근 60분 확장 멈춤 480초(13.3%), 57건, 최대 41000ms. 작업 이름별로 화면 전송 개선안 40건, 상황판 25건, BATCH JOB 25건, 역할 23건. 같은 원인 안 20261216235558_INC, 20261216005306_SELF, 20261214230646_VISION 이 대기 중 |
| 운영 | 약점 | result.json S13 U3 slotUse: 24시간 개선안 반영 376번 중 끊김 130, 창 다시 로드 88번. 이 셈은 orch-usercheck.js:62 가 프로세스 번호가 바뀔 때마다 다시 로드로 세는 방식이라 다른 VM 창 기록이 섞임. 대기 안 20261214050327_SELF 와 원인이 같음. 실제 끊김 건수는 미확인 |
| UI 개발 | 강점 | quick.json:1733~1742 새 화면 체인에 S8.feGate(optional false)와 S8.uiGate(ui_gate_runner.py G1~G11, 실패면 체인 멈춤)가 연결됨. steps.json:2573~2596. 2026-12-05 큰 그림 점검(vision/meta.json)의 'ui_gate_runner 참조 0건' 지적은 풀림 |
| UI 개발 | 위험 | steps.json:2591~2592 S8.uiGate 입력 dir 기본값 ''. workbench.js:2340 은 dir 에 api.pageDirOf(id) 를 넣고, workbench.js:716 은 register.json 이 없으면 경로를 만들지 못함. ui_gate_runner.py:642~645 는 Path('') 를 ROOT/'.' 로 바꾸고 is_dir() 가 참이라 저장소 루트를 화면 폴더로 검사함. 빈 인자가 실제로 넘어가는지는 미확인 |
| UI 개발 | 약점 | harness.json:15 repairScope DB_ONLY. result.json U35: 승인한 FE 안 3건(20261201155212_SELF, 20261202092746_INC, 20261203190022_SELF)이 '반영 대기(작업 모드)'로 17496~20879분째 대기 |
| CheckList | 위험 | .vibe/jobs 아래 2026-12 작업은 J20261201_200901, J20261202_135855 2개뿐. 그 뒤 VMW 업무 작업 기록 없음. VMU 체인으로 돌린 CheckList 실행 수는 이번에 세지 않아 미확인 |
| 파싱 | 미확인 | 이번에 AS-IS 파싱 산출물의 실행 기록을 읽지 않음. 지난 보고(consult/last.md:20)의 FACTS 해석 못 함 55건 이후 값은 미측정 |
| 분석 | 미확인 | 이번에 분석 산출물 생성 경로의 실행 기록을 읽지 않음 |
| DB 개발 | 미확인 | 이번에 DB 객체 생성, 클라우드 이관 도구의 실행 기록을 읽지 않음 |
| UI/UX | 약점 | result.json S13 U93: 2026-12-16 VMA 대화 3개(_공통 155114, 164639, 174351)에서 답변 4건이 한글 0자 영문. 예 'Now the rebuild. I'll check the build command options first.' 감지기 추가 안 20261213233153_SELF 는 대기 중이고 원인은 미확인 |

## 개선 로드맵
| 시점 | 항목 | 이유 | 효과 측정 |
|---|---|---|---|
| 지금 | 반영 게이트에서 읽기 표를 다시 만드는 실행은 VM 밖 파일 변경으로 멈추지 않게 하고, 끝난 뒤 바뀐 파일을 읽은 시험만 다시 돌림(개선안 1) | 12-16 하루 게이트 300초 초과 8회가 모두 'VM 밖 파일 변경' 재측정을 거침(result.json U49) | result.json S13 U49 fail 건수(지금 8건/일), events.jsonl selfcheck 의 staleWhy 'VM 밖 파일 변경' 건수, S2 info.extRerun.tests 수 |
| 지금 | 상태 없는 공용 모듈 orch-evkind.js 를 바로 다시 읽기 목록에 넣음(개선안 2) | 작업 재개 감지기 오류 2회(vm_errors.jsonl:970, 974). 감지기가 판정을 못 해 사용자 지적 U13 이 감시되지 않음 | vm_errors.jsonl 서명 'orch-usercheck.reloadResumeMissing / EK.userEnd is not a function' 건수(지금 2건), result.json S13/U13/err 유무 |
| 지금 | BATCH JOB B20261216_051801 남은 95건 마무리 | U43 시간당 14.9건, run 1168분째. 끝나야 이번 컨설팅 안이 반영 차례에 들어감 | .vibe/orch/batch.json endedN/385, batch_history.jsonl 마무리 줄 |
| 지금 | 다중 창 다시 로드 오집계 안(20261214050327_SELF) 반영 뒤 끊긴 반영 실제 건수 다시 셈 | 24시간 반영 376번 중 끊김 130, 다시 로드 88번은 다른 창 pid 가 섞인 값이라 반영 끊김 원인 판단 근거로 쓸 수 없음 | result.json S13 U3 slotUse 의 끊긴 반영 수와 창 다시 로드 수, 반영 전후 비교 |
| 다음 | UI/DB MODE 전환 직후 화면 1개로 새 화면 체인(생성 → FE 게이트 → 화면 완료 게이트 → CheckList)을 끝까지 실행 | S8.uiGate 가 체인에 연결된 뒤 실행 기록이 없음. 화면 폴더 값 전달(workbench.js:2340)은 실측으로만 확인할 수 있음 | events.jsonl chain.end ok, _artifacts/_gate_reports 보고서의 G1~G11 상태, 단계별 실패 건수 |
| 다음 | 작업 모드 때문에 기다리는 FE 승인 안 3건 반영 | UI/DB MODE 전환으로 막는 조건이 없어짐(result.json U35 3건) | U3 approvedQueue 건수(지금 3건) |
| 다음 | t_orch_batch_yield.js 흔들림 원인 확인 | 7일 15회. 실패 글에 사건 에이전트 busy true 가 찍혀 시험이 실제 상태를 공유함 | result.json S2 flaky 의 이 파일 횟수(지금 15회/7일) |
| 나중 | orch-selfcheck.js, orch-improve.js, orch-usercheck.js 역할 나누기 | 7일 변경 37, 33, 32건이고 같은 줄을 연속 두 안이 고친 사례가 있음(CHANGELOG.md:62~80) | S9 파일별 7일 변경 건수, 묶음 반영 단독 처리(selfcheck.solo) 건수 |

## 이번에 올린 개선안
1. 반영 게이트에서 읽기 표를 다시 만드는 시험 실행은 VM 밖 파일 변경으로 멈추지 않고, 끝난 뒤 새 표로 바뀐 파일을 읽은 시험만 다시 돌림 (20261217011022_VISION) · fix · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_gate_reuse.js
2. 상태 없는 공용 모듈 orch-evkind.js 를 바로 다시 읽기 목록(HOT_MODULES)에 넣어 작업 재개 감지기 오류를 없앰 (20261217011026_VISION) · fix · 대상 tools/VibeManager/orch-selfcheck.js, tools/VibeManager/test/t_orch_hotreload.js
3. 화면 완료 게이트(ui_gate_runner.py)가 빈 화면 폴더 값이나 nscm-fe 페이지 밖 경로를 받으면 저장소 루트를 검사하지 않고 오류로 끝남 (20261217011027_VISION) · fix · 대상 _artifacts/_diagnostics/ui_gate_runner.py, tools/Harness/verify/test_ui_gate_page_arg.py

## 역할 담당자 과제
- 2건을 역할 큐에 넣음(VMO 역할 탭)

## BATCH JOB 연결
- 요청 BQ20261217_011027: 이번에 올린 개선안 3건
