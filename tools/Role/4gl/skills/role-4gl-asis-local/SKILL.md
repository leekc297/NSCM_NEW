---
name: role-4gl-asis-local
description: AS-IS GSCM 로컬 실행 환경(런처 ClientConfig 주소, 04.WSL 로컬 사본과 IIS Express 8086, FoxQuery 미정의 보충, licx 빌드 실패 회피, 환경 점검) 사실과 근거 파일:라인. AS-IS 화면을 로컬에서 띄우거나 빌드, 점검할 때 먼저 읽음.
---

# AS-IS 로컬 실행 환경 (2026-12-08 확인)

근거는 이 저장소 파일:라인. 값이 바뀌면 `python tools/Role/4gl/test_skill_asis_local.py` 가 FAIL 을 냄.

## 1. 런처 접속 주소

- 실행본 `GSCM/02.Launcher/GSCM.Launcher/bin/Debug/ClientConfig.xml:5` = `baseUrl="http://localhost:8086/"`
- 원본 `GSCM/02.Launcher/GSCM.Launcher/ClientConfig.xml:5` = `baseUrl="http://165.244.95.186/"`
- `GSCM/02.Launcher/GSCM.Launcher/GSCM.Launcher.csproj:114` `<Content Include="ClientConfig.xml">`, 115줄 `PreserveNewest`. 런처를 다시 빌드할 때 원본이 bin/Debug 사본보다 새것이면 165.244.95.186 으로 덮어씀. 빌드 뒤 5줄 baseUrl 을 다시 확인함.
- 원본 ClientConfig 는 고치지 않음(AS-IS 원본 수정 금지).

## 2. 웹 서비스 로컬 사본과 IIS Express

- `tools/AsisLocal/make_local_wsl.py:15-16` 원본 `GSCM/04.WSL` 을 `GSCM/_asis_local/04.WSL` 로 복사함. 원본은 고치지 않음.
- 같은 파일 45-51줄: 사본 Framework.config 의 LGCE_SCMDEV, LGCE_FPDEV_TR 연결만 `.env.asis` AS-IS DB 로 바꿈.
- 같은 파일 70-73줄: `GSCM/_asis_local/apps.txt` 를 `이름|경로|bin 또는 nobin` 으로 씀. bin 폴더에 dll 이 없으면 nobin.
- apps.txt 현재 bin 20줄, nobin 3줄: `GSCM.QA.Common.WSL`(12줄), `GSCM.SCP.Popup.WSL`(19줄), `GSCM.XIF.DW.WSL`(23줄).
- `GSCM/_asis_local/applicationhost.config:157-177` 에 루트 1개와 bin 앱 20개만 등록됨. nobin 3개는 등록 없음. 178줄 바인딩 `*:8086:localhost`.
- 기동 `tools/AsisLocal/asis_iis.cmd:9` = IIS Express `/site:AsisLocal`.

## 3. FoxQuery 미정의 보충 순서

1. `tools/AsisLocal/audit_foxquery.py` 소스 호출 id 와 사본 foxml 정의를 대조함. 결과 `GSCM/_build_logs/foxquery_missing.csv`(18줄 OUT).
2. `tools/AsisLocal/gen_foxquery_supplement.py:29` 위 csv 에서 `db_proc_in` 이 있는 행만 읽음. 18줄 대상 `GSCM/_asis_local/04.WSL/FoxQuery`(사본에만 보충). 19줄 `--apply` 없으면 미리보기만. 파라미터 매핑이 안 되면 생성하지 않음(3-4줄).
- 원본 `GSCM/04.WSL/FoxQuery` 는 고치지 않음.

## 4. licx 빌드 실패 회피

- `tools/AsisLocal/skip_licx.targets:5` `<EmbeddedResource Remove="**\*.licx" />`. 적용은 `-p:CustomAfterMicrosoftCommonTargets=<이 파일>` 로만 함(2-3줄). 소스는 고치지 않음.
- 적용 전 `GSCM/_build_logs/build11_scp0041.log:3378` error MSB6006 `"lc.exe"이(가) 종료되었습니다`, 3449줄 `오류 1개`.
- 적용 후 `GSCM/_build_logs/build12_scp0041.log:228` `오류 0개`(227줄 경고 2개, Newtonsoft.Json 참조 MSB3245).

## 5. 환경 점검

- `python tools/AsisLocal/asis_env_check.py [화면ID]` 읽기 전용(8줄).
- 27줄 `PORT = 8086`. 54줄 서버 미기동이면 종료코드 5.
- 63-66줄 bin/Debug ClientConfig 의 주석을 뺀 baseUrl 에 `localhost:8086` 이 있는지 봄.
- 71-76줄 사본 *.config 의 Data Source 가 `.env.asis` 서버뿐인지 봄.
- 종료코드(7줄): 0 정상, 2 FAIL, 3 미측정, 5 로컬 서버 미기동.
- 29-30줄 제외 화면 9개(SSP0060, SSP0020, SCP0049, FP00599, FP00608, FP02846, SCM0010, SCP0200, SCP0034).
