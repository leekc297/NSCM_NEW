# P9 참조 바꿈 패치 묶음

- 개선안: 20261209103403_SELF
- 작성: 2026-12-09 12:53(diff, index.csv 생성 시각)
- 입력: [refs.csv](../refs.csv) 1569행, [refs_config.csv](../refs_config.csv) 36행, [move_list.csv](../move_list.csv)
- 생성기: [gen_patches.py](_gen/gen_patches.py) · 검증: [verify_patches.py](_gen/verify_patches.py)
- 저장소 적용: 하지 않음. P9 리허설 사본에서 `git apply` 로 적용함
- [ctx_core_root.diff](ctx_core_root.diff) 는 개선안 20261209103402_SELF 산출물이라 이 묶음에 넣지 않음

## 묶음

| diff | 파일 수 | 변경 행 | 그대로 행 | 수동 행 | 보류 행 |
|---|---|---|---|---|---|
| [vibemanager.diff](vibemanager.diff) | 21 | 21 | 15 | 50 | 0 |
| [harness.diff](harness.diff) | 347 | 482 | 418 | 33 | 0 |
| [e2e.diff](e2e.diff) | 18 | 13 | 49 | 9 | 0 |
| [docs.diff](docs.diff) | 10 | 15 | 45 | 2 | 0 |
| [packs.diff](packs.diff) | 20 | 23 | 12 | 2 | 0 |
| [tools_other.diff](tools_other.diff) | 49 | 66 | 223 | 26 | 0 |
| 설정(json, diff 없음) | 0 | 0 | 15 | 0 | 50 |

행 대응은 [index.csv](index.csv)에 있음. 칸: refs 번호, 파일, 줄, 묶음, diff 파일, 처리, 사유, 파일 이동(판정), refs 바꿀 식.

## 판정 기준

- 줄마다 경로 식을 해석해 기준점(파일 위치, 프로젝트 루트 변수, 도구 루트 변수)과 저장소 기준 위치를 구함.
- 파일과 대상이 같이 CORE 로 이동하면 상대 위치가 같아 그대로 둠. refs 바꿀 식이 tools_root() 인 `_HARNESS_DIR`, `TOOLS` 줄 대부분이 여기에 해당함.
- CORE 로 이동하는 파일이 프로젝트 자료(Doc, nscm-fe, GSCM, 프로젝트 루트)를 `__file__` 기준으로 가리키면 `vibe_ctx.project_root()` 또는 `vibe-ctx.js projectRoot()` 로 바꿈.
- 프로젝트 루트 변수 기준으로 CORE 도구(tools/DbConn 등)를 가리키면 `tools_root()` 로 바꿈.
- 대체값 줄(refs '프로젝트 루트(종전 대체값)') 181행은 파일이 이동이면 `RuntimeError` 로 바꿈.
- diff 절은 move_list 구분 '이동' 행 파일만 만듦. 바꿀 줄이 있어도 구분 '제외' 파일은 그대로, 목록 없음과 '남김' 파일은 수동으로 남김.
- move_list 에 없는 파일 = 가장 가까운 상위 폴더에 이동 파일이 있으면 이동으로 봄. 이 판정은 index '파일 이동(판정)' 칸 근거로만 쓰고 diff 절을 만들지 않음. 칸에 근거 폴더를 적음.
- 묶음 표 파일 수 = 각 diff 의 `diff --git` 줄 수(2026-12-16 측정).
- 문자열, 주석, 사용법 문구 안 경로는 그대로 둠.
- 해석하지 못한 식(함수 인자, 명령줄 인자, 다른 모듈 변수, 여러 줄 식)은 수동으로 남김.

## 적용 순서

1. P9 리허설 사본(이동 전 배치)에서 `git apply` 6묶음. 묶음 사이 같은 파일 없음(검증 diff_dup_files 0).
2. packs.diff 는 이동 뒤 배치(`VibeCore/packs/...`) 기준 상대 위치로 만듦. 이동 전에 적용해도 되지만 packs 아래 도구는 이동 뒤에 실행함.
3. NSCM 지금 배치에서 바꾼 식 값 = 종전 값(2026-12-09 확인: project_root `C:\Projects\NSCM`, tools_root `C:\Projects\NSCM\tools`, JS projectRoot 같음).

## 사본 시험 3건 실패 원인(2026-12-14, 개선안 20261209134434_SELF)

| 시험 | 원인 | 처리 | 사본 실행 값(2026-12-14 17:43 → 17:44) |
|---|---|---|---|
| t_unv_gate.js | 12-09 12:53 판 harness.diff 가 vibe_ctx.py 44줄 대체값을 자기 import 로 바꿈 | 생성기 RESOLVER_SELF 로 해결돼 있음(20261209132118_SELF). 지금 harness.diff 의 vibe_ctx.py 절은 머리 주석 1줄만 바꿈 | 통과 → 통과 |
| t_ops_struct.js | 같은 순환 import 로 project_root() 가 실패해 대체값 줄 RuntimeError 가 남 | 위와 같음 | 통과 → 통과 |
| t_vm_intro.js | 순환 import 해결 뒤에도 FAIL 4줄. vm_intro.py 98줄이 NSCM 에 남는 tobe_rule_registry.csv(stay_list.csv 2줄)를 tools_root() 에서 찾음 | [수동 절](manual/docs/vm_intro.py.diff) 추가, docs.diff 갱신. 프로젝트 루트 tools/Harness/rules 에서 읽음 | FAIL 4줄 → ALL PASS |

## 남은 일

| 번호 | 대상 | 행 수 | 내용 |
|---|---|---|---|
| F1 | 설정 json 보류 | 50 | harness.json, steps.json 등 절대 경로 값을 상대 경로로 바꾸려면 읽는 코드가 프로젝트 루트 기준으로 풀어야 함. 읽는 쪽 수정 선행 |
| F2 | cmd, ps1 | 18 | 프로젝트 루트 얻는 방법(VIBE_PROJECT 또는 vibe_ctx.py 출력) 정한 뒤 수정 |
| F3 | 수동(식 해석 안 됨) | 104 | vibemanager 50, harness 23, tools_other 19, e2e 8, docs 2, packs 2. index 사유 칸에 식 앞 70자 |
| F4 | 일부만 바꾼 줄 | 26 | 처리 '변경' 이고 사유에 '수동 남음' 이 있는 행 |
| F5 | 종전에도 없는 대상 경로 | 12 | `tools/tools/Docs` 등. 이동과 무관하게 지금도 없는 경로. 그대로 둠 |
