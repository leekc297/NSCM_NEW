# VM 멀티 프로젝트 P2 결과 폴더 밖 변경 판정

- 개선안 20261202194314_SELF, BATCH JOB B20261202_110738x 항목 16(20261202171759_SELF 대체)
- 시작 기준: BATCH 시작 2026-12-02 17:11:36. 시작 전 git status 기록이 없음. 끝 git status 줄 중 수정 시각이 17:11:36 이후인 줄을 시작 뒤 변경으로 셈
- 끝: 2026-12-02 19:46:32 git status --porcelain -uall 47,987줄, 이 중 수정 시각 17:11:36 이후 481줄
- 대조 스크립트: %TEMP%\p2_outside\p2_outside.py(저장소 밖, git 쓰기 명령 없음). 결과 p2_outside_before2.json
- 한계 1: 시작 전에 이미 M 이던 파일은 수정 시각으로만 셈. 17:11:36 전 변경과 뒤 변경을 줄 단위로 나누지 않음
- 한계 2: 원본 수정 시각을 그대로 가진 .bak 사본은 시각으로 잡히지 않음. 이름 태그로 따로 셈
- 결과 폴더 = Doc/vm_multi_project/p2

## 481줄 나눔

| 묶음 | 줄 |
|---|---|
| p2 결과 폴더 | 12 |
| P2 항목이 바꾼 결과 폴더 밖 파일 | 21 |
| .vibe/orch | 409 |
| 백업(.bak) | 15 |
| 다른 세션, VMO 기록, 검사 부산물 | 20 |
| 귀속 미확인 | 4 |

- 19:46:32 p2 결과 폴더 12줄에 REPORT.md(19:46:29, 항목 17 작성 중)가 들어 있음. 20261202171759_SELF 실패 보관본 .bak_failed 2개도 들어 있음

## P2 항목이 바꾼 결과 폴더 밖 파일 21건

| 파일 | git 상태 | 수정 시각 | 개선안 |
|---|---|---|---|
| tools/VibeManager/vm-projects.js | ?? | 18:27:22 | 171743 |
| tools/VibeManager/test/t_vm_projects.js | ?? | 18:28:05 | 171743 |
| tools/VibeManager/vibe-ctx.js | ?? | 17:55:20 | 171744 |
| tools/Harness/vibe_ctx.py | ?? | 17:54:20 | 171744 |
| tools/VibeManager/test/t_vibe_ctx.js | ?? | 17:54:35 | 171744 |
| tools/VibeManager/vm-state-key.js | ?? | 18:31:36 | 171745 |
| tools/VibeManager/test/t_state_key.js | ?? | 18:31:25 | 171745 |
| tools/VibeManager/workbench.js | M | 18:46:35 | 171747 |
| tools/VibeManager/test/t_wb_project_head.js | ?? | 18:47:18 | 171747 |
| tools/VibeManager/jobs.js | M | 18:56:00 | 171748 |
| tools/VibeManager/menu-view.js | M | 18:56:16 | 171748 |
| tools/VibeManager/prompt-panel.js | M | 18:55:01 | 171748 |
| tools/VibeManager/vm-project-switch.js | ?? | 19:02:22 | 171749 |
| tools/VibeManager/test/t_project_switch.js | ?? | 19:03:11 | 171749 |
| tools/VibeManager/orch-heal.js | M | 18:37:22 | 171750 |
| tools/VibeManager/test/t_orch_heal.js | M | 18:37:29 | 171750 |
| tools/VibeManager/extension.js | M | 19:11:28 | 171751 |
| tools/VibeManager/package.json | M | 19:10:19 | 171751 |
| tools/VibeManager/test/t_wb_load.js | M | 19:11:43 | 171751 |
| tools/VibeManager/test/t_project_roundtrip.js | ?? | 19:17:14 | 171752 |
| Doc/verify/_TWO_SCREENS_DECISIONS.md | M | 19:15:27 | 171753 |

- 개선안 번호는 20261202 뒤 6자리, 접미 _SELF 생략
- vibe/project.json 수정 시각 13:42:51(P1 작성 시각) 그대로. P2 변경 아님
- 설치 폴더 반영 171754 는 복사 0건(install_sha.md 11/11 같음)

## 개선안 changed_files 합과 대조

- 대상 개선안 18개(171743~171801, 171746 없음) 중 결과가 있는 16개 changed_files 합 32건 = 결과 폴더 밖 18건 + p2 폴더 14건
- p2 폴더 14건 중 2건(changed_outside.md, git_same.md)은 171759 실패 시도 기록. 지금 디스크에는 .bak_failed_20261202171759_SELF 이름으로 있음. 171759 를 빼면 12건
- 결과 폴더 밖: git 기준 21건, changed_files 기준 18건. 차이 3건
- changed_files 18건은 끝 git status 481줄 안에 있음(빠진 파일 0)

### 차이 3건 귀속: 20261202171744_SELF 기록 누락

| 파일 | 수정 시각 | .bak_20261202_self1751 대비 차이 줄 | .bak_20261202_self1759 대비 차이 줄 |
|---|---|---|---|
| tools/VibeManager/vibe-ctx.js | 17:55:20 | 28 | 0 |
| tools/Harness/vibe_ctx.py | 17:54:20 | 45 | 0 |
| tools/VibeManager/test/t_vibe_ctx.js | 17:54:35 | 12 | 0 |

- .vibe/orch/proposals/20261202171744_SELF.json 163줄 "already_applied": true, 172줄 "changed_files": []
- 같은 파일 history: 86줄 반영 도중 창 다시 로드로 사본 복원(덮기 전 파일 vibe-ctx.js.bak_prerestore_20261202_175359), 96줄 백업 태그 20261202_self1759, 106줄 '대상 파일에 개선안 변경이 이미 들어가 있음'
- 세 파일은 self1751 백업 뒤, self1759 백업 전에 바뀜. 바뀐 내용은 171744 개선안 범위(해석 순서, VIBE_PROJECT). 재반영이 already_applied 로 끝나 changed_files 가 빈 채로 남음
- 기록 보완 필요 1건: 20261202171744_SELF result.changed_files 에 위 3개 파일 추가. 이번 대상 밖이라 고치지 않음

### 귀속 미확인 4건

| 파일 | git 상태 | 수정 시각 |
|---|---|---|
| tools/VibeManager/orch-watch.js | M | 17:14:43 |
| tools/VibeManager/test/t_gate_reuse.js | M | 17:13:35 |
| tools/VibeManager/test/t_need_asked.js | ?? | 17:15:18 |
| tools/Harness/gate_baseline.tsv | M | 18:23:43 |

- P2 개선안 changed_files, VMO 반영 기록(history files)에 없음. 작성 세션 미확인
- P2 범위 확정 17:11:43~17:16:13 와 앞 3건 수정 시각이 겹침. 범위 확정은 파일을 고치지 않는 단계라 P2 산출로 세지 않음

## 그 밖 변경(P2 산출 아님)

| 묶음 | 줄 | 근거 |
|---|---|---|
| .vibe/orch | 409 | VMO 자체 기록 |
| tools/VibeManager/user_checks.json, user_rules.json | 2 | 17:56:04 수정. VMO 사용자 지적, 지시 기록 |
| tools/VibeManager/CHANGELOG.md, WORKLOG.md | 2 | VMO 반영 기록. CHANGELOG.md 는 e0cb01f9 대상(BATCH 범위 줄) |
| tools/VibeManager/orch-agent.js, orch-selfcheck.js | 2 | 17:13:16~17:14:41. e0cb01f9 대상(BATCH 범위 줄) |
| 자비스 모드 작업 | 9 | orch-jarvis.js, test/t_orch_jarvis.js, orch-voice.js, voice/listen.ps1, voice/say.ps1, orchestra.js, orch-dict.js, Doc/VMO_JARVIS_MODE_PLAN_20261202.md, tools/Harness/plan_state.json. 근거 = 파일 이름, .bak_jarvis 태그, 계획 문서와 같은 수정 시각 17:41:02. orch-dict.js 는 시각 17:40:58 만 근거 |
| Doc/_doc_style | 4 | 문장 규칙 검사 결과(CHANGELOG, extension.js, jobs.js, workbench.js) |
| Doc/verify/_engine_selfcheck.json | 1 | 게이트 2 engine_selfcheck.py 결과(19:23:32) |

## 백업(.bak) 15줄

| 태그 | 개선안 | 줄 |
|---|---|---|
| .bak_20261202_self1751 | 171744 | 3 |
| .bak_20261202_self1759 | 171744 | 3 |
| .bak_prerestore_20261202_175359 | 171744 | 1 |
| .bak_20261202_self1836 | 171750 | 2 |
| .bak_failed_20261202171745_SELF | 171745 1차 실패 보관 | 2 |
| .bak_20261202_self1842 | 171747 | 1 |
| .bak_20261202_jarvis, .bak_20261202_dockflow | 자비스 모드 작업 | 3 |

- 원본 시각을 가진 P2 백업 사본은 이 15줄 밖에 더 있음. 개수는 이번에 세지 않음(미측정)

## 판정

- P2 결과 폴더 밖 변경 21건. changed_files 합 18건과 차이 3건은 171744 기록 누락이고 파일 변경은 개선안 범위 안
- 귀속 미확인 4건은 P2 changed_files, VMO 반영 기록에 없어 P2 산출로 세지 않음
- 그 밖 448줄(.vibe/orch 409, 백업 15, 다른 세션과 VMO 기록과 검사 결과 20, 미확인 4)은 GATE_PASS 판정(항목 18)에서 P2 실패 사유로 세지 않음
