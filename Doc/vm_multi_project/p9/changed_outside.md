# P9 결과 폴더 밖 변경 판정

- 개선안 20261209103425_SELF, BATCH JOB B20261202_110738xxxxxxxxxxxx 항목 26
- 측정 시각 2026-12-09 14:24
- 셈 기준: 이 BATCH 항목 1~25, 27~33 개선안의 result.changed_files 만 셈(개선안 before_after 지시). 항목 26 은 이 판정
- 읽은 파일: .vibe/orch/proposals/<개선안 id>.json 32개. 모은 목록 %TEMP%\p9_items.json, 분류 스크립트 %TEMP%\p9_changed.py
- 결과 폴더 = Doc/vm_multi_project/p9
- 결과: 저장소 안 결과 폴더 밖 BATCH 변경 0건

## changed_files 합

| 묶음 | 경로 수(중복 제거) |
|---|---|
| p9 결과 폴더 | 36 |
| 저장소 안, 결과 폴더 밖 | 0 |
| 저장소 밖 리허설 사본(%TEMP%\p9_rehearsal) | 2 |
| 합 | 38 |

- 저장소 밖 2건 = %TEMP%\p9_rehearsal\NSCM\tools\VibeManager\vibe-ctx.js, %TEMP%\p9_rehearsal\VibeCore\tools\VibeManager\vibe-ctx.js(개선안 20261209132229_SELF, 자기 참조 패치 제거). 리허설 사본이라 NSCM 저장소 파일이 아님
- p9 결과 폴더 36건은 지금 디스크에 있음(없는 파일 0건)

## 대체된 개선안 6건

| 개선안 | changed_files | 상태 |
|---|---|---|
| 20261209103409_SELF | 없음 | 20261209120007_SELF 로 대체, 그 뒤 20261209120714_SELF |
| 20261209103410_SELF | p9/gate1_run_all.txt | 되돌림(restored). 20261209131953_SELF 가 다시 씀 |
| 20261209103411_SELF | p9/gate2_selfcheck.txt | 되돌림. 지금 파일 없음 |
| 20261209103418_SELF | p9/gate3_paths.json | 되돌림. 20261209132229_SELF 가 다시 씀 |
| 20261209103420_SELF | p9/gate5_ledger.json | 되돌림. 지금 파일 없음 |
| 20261209103423_SELF | 없음 | 20261209141150_SELF 로 대체 |

- 대체된 개선안의 changed_files 도 결과 폴더 안 경로뿐임

## 이 판정에서 뺀 것

- .vibe/orch 기록, 세션 기록, VMO 백업(.bak_), 다른 작업 변경은 셈 기준 밖
- 다른 작업 VMO 반영 20261201113001_SELF 가 고치는 .claude/hooks/attach-context.ps1 은 이 BATCH 개선안 changed_files 에 없음
- 시작 뒤 NSCM 커밋 1건(BACKUP_20261209_104611)은 사용자 VM Source Backup 실행이고 git_same.md 2절에 적음
