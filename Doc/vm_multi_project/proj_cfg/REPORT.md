# 프로젝트 설정 해석기 전환 결과 (BATCH JOB B20261217_161711)

- 작성: 2026-12-18 02:57, 개선안 20261218025449_SELF
- 대상 = tools/VibeManager 의 NSCM 고정 값을 프로젝트 설정 해석기와 NSCM 팩으로 나누는 작업

## 표

- 고정 값 전수 표 = [NSCM_FIXED_TABLE.md](NSCM_FIXED_TABLE.md)
- 패턴 6개(P1 nscm-fe, nscm-be 64줄, P2 harness.json 78줄, P3 GSCM 21줄, P4 ZIOUI1 30줄, P5 Doc/verify 69줄, P6 C:\Projects\NSCM 8줄). 줄 수는 2026-12-17 23:2x 소스 기준

## 시험 결과

| 시험 | 명령 | 시각 | 결과 |
|---|---|---|---|
| 프로젝트 설정 해석기 | `node tools/VibeManager/test/t_proj_cfg.js` | 2026-12-18 02:56:22 | `ALL PASS 24/24` |
| VM 시험 전체 | `node tools/VibeManager/test/run_all.js tools/VibeManager` | 2026-12-18 02:41:34~02:44:08 | `ALL OK  파일 350/350  PASS 10913  FAIL 0  재실행 0  삭제 0  동시 8  동시실패 단독통과 0  154.5s` |

- VM 시험 전체는 직전 반영(20261217230712_SELF_2) 때 잰 값임. 이번 반영은 Doc 아래 문서 2개만 만들어 VM 코드 변경 없음. 묶음 끝에 VMO 게이트가 1회 다시 돌림

## 남은 NSCM 전용

NSCM 팩으로 옮기거나 해석기로 바꿀 곳. 이번 BATCH JOB 에서 고치지 않음.

| 위치 | 값 | 처리 |
|---|---|---|
| tools/VibeManager/extension.js:26, 105 | legacy 기본값 'nscm-fe' | 프로젝트 설정 FE 경로로 읽음 |
| tools/VibeManager/orch-dict.js:16 | NSCM_VAL(beLogDir 'nscm-be/logs', bePort 8080, fePort 5173, screenSync, checkerScan) | NSCM 팩 값으로 옮김 |
| tools/VibeManager/vibe-merge.js:55, 182, 469, 472, 484 | 55, 182 = 주석 안 nscm_values.json, NSCM. 469, 472, 484 = 자기 시험 자료 'nscm-fe' | 팩 시험 자료로 옮김 |
| tools/VibeManager/orch-busy.js:13 | FILE_RE 의 Doc/verify | 프로젝트 설정 검증 폴더로 읽음 |
| tools/VibeManager/orch-busy.js:80 | SHARED 의 Doc/verify/_ENGINE_MASTER.md, _checker_defects.md | NSCM 팩 공유 파일 목록으로 옮김 |
| tools/VibeManager/workbench.js:4629~4660 | pickFromAsisList(tools/DbConn/list_asis_programs.py, TB_FX_ProgramInfo UseYN=Y) | AS-IS 프로그램 목록 조회를 NSCM 팩 기능으로 옮김 |
| .claude/hooks/check-work-mode.ps1:15, 30, 47, 55 | NSCM_HARNESS_JSON, 'nscm-(fe\|be)' 정규식, 차단 문구 | 실행 hook 이라 사용자 승인 뒤 수정 |
| .claude/hooks/auto-improve-on-stop.js:16 | tools/Harness/harness.json 직접 경로 | 실행 hook 이라 사용자 승인 뒤 수정. nscm, GSCM 문자열은 0줄(2026-12-18 02:56 검색) |

## 다른 저장소 상태

| 대상 | 2026-12-18 02:55:57 측정 |
|---|---|
| nscm-fe | git status 0줄 |
| nscm-be | git status 0줄 |
| C:/Projects/SAMWON_PartnerERP | git status 17줄(2026-12-02 09:27~09:54 생긴 미커밋 변경, 마지막 커밋 2026-04-06 20:34). -uall 3887개 중 BATCH JOB 시작 2026-12-17 22:56:37 뒤 수정 0건, 최대 수정 시각 2026-12-02 09:54:17 |

- hold/RESUME_SAMWON_PB 없음(Doc/vm_multi_project, .vibe 아래 검색 0개, 2026-12-18 02:57). SAMWON PB 작업 보류 유지
- SAMWON 17줄의 커밋 여부는 SAMWON 작업 재개 때 정함
