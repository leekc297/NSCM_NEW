---
name: role-4gl-asis-build
description: AS-IS GSCM 화면 1개를 BuildTools MSBuild 로 빌드하고 오류, 경고 코드를 JSON 으로 요약할 때 쓴다(asis_build.py). 화면ID로 06.UIL csproj 찾기, csproj 여러 개인 화면 고르기, 기존 빌드 로그만 요약, 종료코드, 기준 로그 값을 다룬다.
---

# AS-IS 화면 빌드 (2026-12-09 확인)

근거는 이 저장소 파일:라인. 도구 `tools/Role/4gl/asis_build.py`, 시험 `tools/Role/4gl/test_asis_build.py`.

## 1. 쓰는 법

- `python tools/Role/4gl/asis_build.py SCP0041` 화면 1개 빌드(asis_build.py 6줄).
- `--match <경로 일부>` csproj 후보 좁힘, `--all` 후보 전부 빌드, `--list` 후보만 출력, `--parse <로그>` 빌드 없이 기존 로그만 요약(7-9줄, 181-185줄).
- `--timeout` 기본 300초(34줄). 초과하면 그 빌드의 MSBuild 와 자식만 `taskkill /T` 로 끝냄(163-165줄).
- 출력은 stdout JSON 1개. 로그는 `GSCM/_build_logs/build_<ID>_<yyyymmdd_HHMMSS>.log`(11줄, 141줄).
- 종료코드(12줄): 0 빌드 오류 0개, 1 빌드 오류 있음 또는 시간 초과, 2 입력 오류(없는 화면ID, csproj 여러 개, MSBuild 없음).

## 2. csproj 찾기

- `GSCM/06.UIL` 아래 파일명이 `<ID>.csproj`, `<ID>_*.csproj`, `<ID>.*.csproj` 인 것(61-71줄). 화면ID 형식은 영문 2~4자 + 숫자 4자리(35줄).
- SCP0041 후보 1개: `GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0041_StockOSP/SCP0041_StockOSP.csproj`.
- SCP0049 후보 3개(FP.Forms.UIL CAPA 아래 2개, SCP.Forms.UIL Master 아래 1개). `--match` 나 `--all` 없이 돌리면 종료코드 2와 candidates 목록을 냄(210-212줄).

## 3. MSBuild 명령

- MSBuild 위치는 VS 2022 BuildTools 2곳만 찾음(30-33줄).
- 인자(146-154줄): `-t:Build`, Debug, AnyCPU, `SolutionDir=GSCM\`, `BuildProjectReferences=false`, `CustomAfterMicrosoftCommonTargets=tools/AsisLocal/skip_licx.targets`, 파일 로그 verbosity normal.
- licx 회피 targets 가 없으면 빌드하지 않고 종료코드 2(216-217줄). licx 내용은 role-4gl-asis-local 4절.
- 명령 원형은 `GSCM/_build_logs/build11_scp0041.log` 4줄(13줄). AS-IS 소스는 고치지 않음.

## 4. 로그 요약 규칙

- 오류, 경고 개수 = 로그 마지막 요약 줄 `오류 N개`, `경고 N개` 또는 영문 `N Error(s)`, `N Warning(s)`(37-39줄, 90-97줄).
- 코드별 건수 = 끝 요약 블록(`빌드했습니다.`, `빌드하지 못했습니다.` 줄 뒤)에서 앞 공백 2칸 진단 줄만 셈. MSB3277 이어지는 줄은 공백 0칸이라 빠지고 합계가 경고 개수와 같음(98-111줄).
- 요약 블록이 없으면(시간 초과, 중단) 로그 전체에서 같은 줄을 1번만 셈. 이때 counted_from = body(112-119줄).
- MSB3245 로 못 찾은 어셈블리 이름을 missing_assemblies_MSB3245 에 모음(120-124줄).
- 로그 인코딩은 utf-8-sig, cp949 순서로 읽음(74-82줄).

## 5. 기준 로그 값 (2026-12-09 `--parse` 실행)

| 로그 | 오류(줄) | 경고(줄) | 경고 코드 | MSB3245 어셈블리 |
|---|---|---|---|---|
| `GSCM/_build_logs/build12_scp0041.log` | 0개(228) | 2개(227) | MSB3245 1, MSB3277 1 | Newtonsoft.Json 6.0.0.0 |
| `GSCM/_build_logs/build10_scp0112.log` | 0개(280) | 4개(279) | MSB3245 2, MSB3277 1, CS0414 1 | Simplexcel, System.Core;TheOne.Windows.Forms.4.5 |

## 6. 시험

- `python tools/Role/4gl/test_asis_build.py` 기준 로그 2개 파싱, 입력 오류 3건(SCP9999, abc, SCP0049), SCP0041 후보 1개, 실제 빌드 2건(SCP0041, SCP0112)의 오류 개수가 기준과 같은지 봄(test_asis_build.py 41-75줄).
- `--no-build` 를 붙이면 빌드 시험을 건너뜀(39줄, 63-64줄).
