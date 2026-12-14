# P9 되돌리기 절차

- 개선안: 20261209103404_SELF_2 · 작성 2026-12-09
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:505 P9 완료 조건 '되돌리기 절차 시험'
- 도구: [p9_rollback.py](tools/p9_rollback.py). 입력 = 이동 도구 [p9_move.py](tools/p9_move.py) 결과 폴더의 actions_copy.jsonl, actions_delete.jsonl
- 되돌리는 순서는 이동 순서의 반대임. 이동 순서 = 설치 폴더, settings 기록 → 패치 적용 → copy → delete → settings, 설치 폴더 전환

## 0. 이동 전에 할 일

되돌리기는 이동 전에 남긴 기록이 있어야 됨. 이동을 시작하기 전에 아래 3개를 남김.

| 순번 | 할 일 | 명령 | 확인 |
|---|---|---|---|
| 0-1 | 이동 전 NSCM 트리 해시 | `python -u Doc/vm_multi_project/p9/tools/p9_rollback.py tree --root <NSCM 루트> --label before --out <결과 폴더>` | 출력 `tree before files <n> sha256 <값>` |
| 0-2 | 설치 폴더, settings 기록 | `python -u Doc/vm_multi_project/p9/tools/p9_rollback.py snapshot --src <NSCM 루트> --home <홈> --out <결과 폴더> --run` (실제 홈이면 `--real`) | `<결과 폴더>/config_snapshot/manifest.json` 항목 수 = 설치 폴더 수 + settings 파일 수 |
| 0-3 | 이동 결과 폴더 비움 | `--out` 으로 줄 p9_move.py 결과 폴더를 새로 만듦 | actions_*.jsonl 없음 |

- 패치는 `git -c core.autocrlf=false apply <diff>` 로 적용함. 이 PC 전역 core.autocrlf 가 true 라(2026-12-09 `git config --get core.autocrlf` = true) 설정을 끄지 않으면 git apply 가 LF 파일을 CRLF 로 써서 되돌린 뒤 해시가 달라짐(자기 시험에서 hash_diff 1건 재현)
- p9_move.py 는 복사 전 대상에 파일이 있으면 덮어쓰고 원래 내용을 남기지 않음. VibeCore 대상 폴더는 빈 폴더에서 시작함(리허설 환경 기록 rehearsal_env.md 의 VibeCore 항목 수 0건)

## 1. 되돌리기 순서

모든 단계는 `--dry`(기본)로 먼저 돌려 rollback_<단계>.csv 를 보고, 건너뜀 0건이면 `--run` 으로 실행함. 루트가 C:\Projects\NSCM, C:\Projects\VibeCore, 실제 홈이면 `--real` 을 같이 씀.

| 순번 | 할 일 | 명령 | 확인 |
|---|---|---|---|
| 1 | VS Code 창, VMO 작업 멈춤 | VM 상황판 중지, CheckList 실행 0건 확인 | 실행 중 run_verify.py, checklist_run.py 0건 |
| 2 | 파일 제자리 | `p9_rollback.py restore --src <NSCM 루트> --dst <VibeCore 루트> --moves <이동 결과 폴더> --out <결과 폴더> --run` | 출력 `건너뜀`, `오류` 0건. 종료 코드 0. 다시 `--dry` 로 돌려 `같음` 만 나옴 |
| 3 | 패치 역적용 | `p9_rollback.py unpatch --src <NSCM 루트> --out <결과 폴더> --run` (적용한 diff 가 기본 6묶음과 다르면 `--patch <diff>` 를 적용 순서대로 여러 번) | 종료 코드 0. 다시 `--dry` 로 돌려 diff 마다 `같음` |
| 4 | 설치 폴더, settings | `p9_rollback.py config --home <홈> --out <결과 폴더> --run` | 행마다 `같음` 또는 `되돌림`. `오류` 0건 |
| 5 | 트리 해시 | `p9_rollback.py tree --root <NSCM 루트> --label after --out <결과 폴더>` 뒤 `p9_rollback.py compare --a <결과 폴더>/tree_before.json --b <결과 폴더>/tree_after.json --out <결과 폴더>` | 출력 `compare 같음`, 종료 코드 0 |
| 6 | VM 다시 로드 | VS Code 창 다시 로드 뒤 `.vibe/orch/activations.jsonl` 마지막 줄 extDir | extDir = 설치 폴더(install_plan.md 6절) |

- 2단계 restore 는 actions_delete.jsonl 로 지운 원본을 VibeCore 사본에서 되살리고, actions_copy.jsonl 로 복사한 대상을 지움. 대상 해시가 원장 해시와 다르면 그 파일은 건너뜀으로 남김(이동 뒤 VibeCore 에서 고친 파일). 건너뜀 파일은 csv 사유 칸을 보고 사람이 고친 내용을 NSCM 쪽에 옮길지 정함
- 3단계 unpatch 는 `git -c core.autocrlf=false apply -R --check` 가 통과한 diff 만 역적용함. 실패한 diff 는 정방향 --check 로 이미 패치 전 상태인지 보고 `같음` 또는 `건너뜀` 으로 적음
- 4단계 config 는 0-2 기록과 해시가 다른 설치 폴더를 지우고 기록 사본으로 바꿈. settings 는 파일을 기록 사본으로 덮음. settings_draft.md 4절 되돌리기(3줄 command)와 결과가 같음
- 5단계에서 다른 경로는 `<결과 폴더>/compare.json` 의 only_a, only_b, hash_diff 에 있음. 리허설 중 게이트가 쓴 로그 폴더(예 .vibe/logs)를 빼려면 before, after tree 에 같은 `--exclude <경로>` 를 줌

## 2. 리허설 순서(되돌리기 리허설 항목)

리허설 사본 `%TEMP%/p9_rehearsal/NSCM`, `%TEMP%/p9_rehearsal/VibeCore` 에서 1절 2~5단계를 실행함. `--home` 은 install_plan.md 4절 리허설 홈(`%TEMP%/p9_install_verify/home`)을 씀.

합격 기준: 5단계 compare 출력 `같음`. 이동 전 해시(0-1)는 리허설 이동 전에 남겨야 함.

## 3. 도구 시험 기록

| 시각 | 명령 | 결과 |
|---|---|---|
| 2026-12-09 13:10 | `python -u Doc/vm_multi_project/p9/tools/p9_rollback.py --selftest` | `selftest PASS 15 FAIL 0`. 패치 적용 → 이동 → 설치 폴더, settings 바꿈 → restore, unpatch, config → `compare 같음`(파일 6개) |
| 2026-12-09 13:12 | 소규모 리허설: 저장소 tools/Docs 27파일(move_list 이동 행 27행) 사본 + 실제 docs.diff + p9_move copy, delete + restore, unpatch | 이동 전 `45f3a53a…ad623` 27파일 → 이동 뒤 원본 0파일 → 되돌린 뒤 `45f3a53a…ad623` 27파일, VibeCore 남은 파일 0, `RESULT 같음` |

## 4. 되돌리기 도구 자체 되돌리기

이 문서와 tools/p9_rollback.py 파일 삭제.
