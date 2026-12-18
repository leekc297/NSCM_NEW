# P9 리허설 환경 기록(1/2 조각)

기록 시각 2026-12-09 12:29. 사본 전체 해시는 2/2 조각에서 잼.

## 사본 경로

| 구분 | 경로 |
|---|---|
| 원본 | C:/Projects/NSCM |
| NSCM 사본 | %TEMP%/p9_rehearsal/NSCM (C:/Users/LG/AppData/Local/Temp/p9_rehearsal/NSCM) |
| VibeCore 빈 폴더 | %TEMP%/p9_rehearsal/VibeCore |
| 복사 스크립트 | Doc/vm_multi_project/p9/p9_copy_resume.py |
| 복사 오류 목록 | %TEMP%/p9_rehearsal/NSCM_copy_errors.txt |

제외 폴더: .git, node_modules, .gradle. 원본에 없는 사본 파일은 사본에서 지움. 원본은 읽기만 함.

## 복사 실행

명령: `python -u Doc/vm_multi_project/p9/p9_copy_resume.py C:/Projects/NSCM C:/Users/LG/AppData/Local/Temp/p9_rehearsal/NSCM --max-sec 480`

| 회차 | 나열 | 복사 | 건너뜀 | 사본에서 지움 | 오류 | 소요(초) | 결과 |
|---|---|---|---|---|---|---|---|
| 1 | 359,750 | 177,950 | 124,502 | 0 | 0 | 480.7 | done 302452/359750 |
| 2 | 359,763 | 57,328 | 302,435 | 0 | 0 | 462.3 | ALL DONE 359763/359763 · 12:26:31 |
| 3 | 359,779 | 45 | 359,734 | 0 | 0 | 40.3 | ALL DONE 359779/359779 · 12:28:00 |
| 4 | 359,787 | 19 | 359,768 | 0 | 0 | 36.9 | ALL DONE 359787/359787 · 12:29:08 |

1회차 건너뜀 124,502건은 앞 안(20261209103409_SELF) robocopy 가 남긴 사본 파일임.

## 파일 수 대조(제외 폴더 밖)

명령: `python -u Doc/vm_multi_project/p9/p9_copy_resume.py C:/Projects/NSCM C:/Users/LG/AppData/Local/Temp/p9_rehearsal/NSCM --count-only`

| 시각 | 원본 | 사본 | 원본에만 | 사본에만 | 일치 |
|---|---|---|---|---|---|
| 2026-12-09 12:26:59 | 359,778 | 359,763 | 15 | 0 | 아님 |
| 2026-12-09 12:28:14 | 359,781 | 359,779 | 2 | 0 | 아님 |
| 2026-12-09 12:29:20 | 359,787 | 359,787 | 0 | 0 | 일치 |

원본은 VMO, 다른 반영 세션이 쓰는 중이라 파일이 늘어남. 12:26:59 대조에서 원본에만 있던 17건은 .vibe/logs 2건, .vibe/orch/proposals 2건, .vibe/orch/snap 5건, Doc/_doc_style 3건, Doc/vm_multi_project/p9 5건이고 전부 복사 시작 뒤 생긴 파일임. 사본에만 있는 파일은 회차마다 0건.

## 패치 적용(줄바꿈 LF 유지)

Git 설정 core.autocrlf 가 true 라서 `git apply` 를 그대로 쓰면 패치가 고친 파일이 CRLF 로 저장됨. 사본에는 .git 이 없어 저장소 .gitattributes 도 적용되지 않음. 시험(t_vm_settings.js, t_vm_settings_env.js)이 extension.js 에서 `\n` 을 찾으므로 CRLF 사본에서 실패함.

적용: NSCM 사본 루트에서 패치 7개를 ctx_core_root, vibemanager, harness, e2e, docs, packs, tools_other 순서로 적용함. 패치 파일은 Doc/vm_multi_project/p9/patches/<이름>.diff.

- 확인: `git -c core.autocrlf=false apply --check <패치>`
- 적용: `git -c core.autocrlf=false apply <패치>`
- 되돌림 확인: `git -c core.autocrlf=false apply --check -R <패치>`
- 팩 시험 전 사본 갱신: 원본 tools/packs 를 %TEMP%/p9_rehearsal/VibeCore/packs 로 다시 복사한 뒤 packs.diff(또는 수동 절 patches/manual/packs/tobe-*.diff 4개, VibeCore 에서 `-p2`)를 적용함. NSCM 사본의 tools/packs 는 지운 뒤 팩 selftest 를 잼. 2026-12-16 18:54 반영 실패 원인 = 사본 oracle19c pack.json 이 12-04 판(799B)이라 tobeDb.compile 키 없음(원본 8466B)

%TEMP%/p9_tools/p9_rehearsal_apply.py, apply_1515.py 는 `git apply` 를 조건 없이 부름. 이 두 스크립트로 적용하면 아래 줄바꿈 확인에서 0건이 아님.

줄바꿈 확인: 이동(p9_move.py copy) 뒤, 연결 전에 실행함. 저장소는 LF 인데 사본은 CRLF 인 파일 수가 0이어야 다음 단계로 감. 0이 아니면 사본을 다시 복사하고 위 명령으로 다시 적용함.

- CORE 사본: `python -u %TEMP%/p9_tools/eol_diff.py C:/Projects/NSCM %TEMP%/p9_rehearsal/VibeCore tools/VibeManager`
- NSCM 사본: `python -u %TEMP%/p9_tools/eol_diff.py C:/Projects/NSCM %TEMP%/p9_rehearsal/NSCM tools`

출력 첫 줄 `count <건수>` 뒤에 해당 파일 경로가 한 줄씩 나옴.

| 측정 | 대상 | 저장소 LF, 사본 CRLF 파일 수 | 시각 |
|---|---|---|---|
| 기존 사본(`git apply` 그대로 적용) | VibeCore/tools/VibeManager | 24(test 12) | 2026-12-16 08:59:45 |
| tools/VibeManager 만 복사 → `git apply --reject` | %TEMP%/p9_eol_check/NSCM_rejplain | 21(test 11) | 2026-12-16 09:01 |
| tools/VibeManager 만 복사 → `git -c core.autocrlf=false apply --reject` | %TEMP%/p9_eol_check/NSCM_rejlf | 0 | 2026-12-16 09:01:49 |

범위 측정 명령: `python -u %TEMP%/p9_tools/eol_scoped.py C:/Projects/NSCM %TEMP%/p9_eol_check <rejplain|rejlf>`. 지금 ctx_core_root.diff, vibemanager.diff 는 현재 소스와 어긋난 절이 있어 `--reject` 로 맞는 절만 적용해 잼.

## node_modules 연결(정션)

시험이 읽는 원본 모듈 폴더를 사본에 정션으로 연결함. 복사하지 않음. 순서는 복사 → 패치 → 이동(p9_move.py copy) → 연결 → 게이트 실행.

연결: `python -u Doc/vm_multi_project/p9/p9_copy_resume.py C:/Projects/NSCM C:/Users/LG/AppData/Local/Temp/p9_rehearsal/NSCM --link-modules --core C:/Users/LG/AppData/Local/Temp/p9_rehearsal/VibeCore`

해제: 같은 명령에서 `--link-modules` 를 `--unlink-modules` 로 바꿈. 정션만 지우고 원본 폴더는 남김.

| 사본 자리 | 원본 | 읽는 시험 |
|---|---|---|
| NSCM/nscm-fe/node_modules | C:/Projects/NSCM/nscm-fe/node_modules | tools/E2E/lib/*.selftest.js(typescript) |
| NSCM/tools/E2E/node_modules | C:/Projects/NSCM/tools/E2E/node_modules | 프로젝트 쪽에서 도는 E2E 도구 |
| VibeCore/tools/E2E/node_modules | C:/Projects/NSCM/tools/E2E/node_modules | t_task_pick_edge.js(playwright), evalguard.selftest.js(typescript) |

- 사본을 지우거나 다시 복사하기 전에 해제함. 정션 안에 쓰거나 지우면 원본이 바뀜
- 사본에서 npm, pnpm install 을 실행하지 않음. 원본 node_modules 가 바뀜
- 파일 수 대조(--count-only)와 p9_rollback.py 트리 해시는 node_modules 를 빼므로 연결 뒤에도 값이 같음
- VibeCore 빈 폴더 확인은 연결 전에 함

사본에서 시험을 파일별로 실행한 결과(VIBE_PROJECT, VIBE_CORE = 사본 경로).

| 시험 | 연결 전 2026-12-13 20:43:14 | 연결 뒤 2026-12-13 20:44:55 |
|---|---|---|
| VibeCore/tools/E2E/lib/*.selftest.js 47개 | 실패 47(모듈 없음 47) | 실패 7(모듈 없음 0) |
| t_task_pick_edge.js | 실패(playwright 모듈 없음) | 모듈 읽음. 인자에 NSCM 사본 루트를 주면 통과, VM 폴더만 주면 실패 |

연결 뒤 실패 7개는 CORE 사본에 없는 .ts 파일을 읽음. condplan(smoke-extra.ts), langlock(langlock.ts), nscm.required(nscm.ts), pagereg(pagereg.ts), popk3(popupprobe.ts), rowlink(rowlink.ts), rowlink.u5(rowlink.ts). .ts 파일 6개는 stay_list.csv 에서 NSCM 에 남는 파일임.

## 리허설 전 확인

| 항목 | 결과 | 확인 시각 |
|---|---|---|
| %TEMP%/p9_rehearsal/VibeCore 항목 수 | 0건(빈 폴더) | 2026-12-09 12:26:59 |
| CheckList·검증 프로세스(run_verify.py, checklist_run.py, row_run, e2e_suite, eg_chain, run-e2e, playwright test) | 0건(프로세스 388개 중) | 2026-12-09 12:26:59 |
| 복사 오류 목록 | 0바이트 | 2026-12-09 12:26:59 |

프로세스 확인 명령: `python %TEMP%/p9_tools/proc_check.py`
