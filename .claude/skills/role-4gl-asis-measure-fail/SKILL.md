---
name: role-4gl-asis-measure-fail
description: AS-IS 실측(런처) 실패 기록을 화면별로 모아 원인 5종(서버 미기동, IIS 미등록 앱, FoxQuery 미정의, DB 연결, 기타)으로 나눌 때 쓴다. fixlist.csv, CheckList 원장, 실행 로그, 런처 묶음 기록을 Grep 으로 손 대조하지 않고 asis_measure_fail.py 1회 실행으로 asis_measure_fail.csv 를 받는다.
---

# AS-IS 실측(런처) 실패 기록 모음 (2026-12-09 확인)

## 1. 실행

```
python tools/Role/4gl/asis_measure_fail.py                  # 27화면, Doc/verify/_proof_backlog.md '## 화면별' 표
python tools/Role/4gl/asis_measure_fail.py SCP0104 SSP0021  # 지정 화면
python tools/Role/4gl/asis_measure_fail.py --json           # 요약 JSON 1줄(rows, by_cause, etc_pct, per_screen)
python tools/Role/4gl/asis_measure_fail.py --no-asislive    # Doc/asislive 기록 빼고 Doc/verify, .vibe/logs 만
python tools/Role/4gl/test_asis_measure_fail.py             # 시험(SCP0104, SSP0021 고정 표본 행)
```

- 출력 `Doc/VMO_ROLES/4gl/asis_measure_fail.csv`. 열 화면ID, 파일:라인, 출처, 실패 문구, 원인 분류, 분류 근거.
- 읽기만 함. DB 접속 없음. 27화면 1회 5초(2026-12-09 07:38:44 → 07:38:49).
- 종료코드 0 정상, 2 대상 화면 0개.

## 2. 읽는 곳과 실패 판정

| 출처 | 파일 | 수집 조건 |
|---|---|---|
| fixlist | Doc/verify/<화면ID>/fixlist.csv | 런처 표지 앞뒤 300자 안에 실패 표지. 낱말 ERROR 는 판정 칸 값이라 실패 표지로 안 씀 |
| CheckList 원장 | Doc/verify/<화면ID>/verify_ledger.csv | fixlist 와 같음 |
| 실행 로그 | Doc/verify/<화면ID>/*.log | asis_live_run, screen, batch, auto, scen 단계 블록 안 실패 줄. 버튼 실행 결과 줄(`이름 · 실패 · 팝업 [`)은 블록 밖이어도 수집. 이름에 asislive 가 든 로그는 파일 전체가 런처 출력 |
| .vibe 런처 로그 | .vibe/logs/ 이름에 asis, iis 가 든 파일 | IIS 로그는 파일 전체, 나머지는 블록 기준. 파일 이름의 화면ID가 대상 밖이면 안 읽음 |
| 런처 일괄 표 | Doc/asislive/_summary.csv | status FAIL, ERROR |
| 런처 묶음 기록 | Doc/asislive/<화면ID>/screen_bundle.json | status ERROR note, rc 0 아닌 steps |

- 실패 0, 요청 실패 0 은 실패 아님.
- asis_live_rows.py rc=3 은 '판정 안 함 — 조건 다름' 이라 런처 실패에서 뺌(근거 Doc/verify/SCP0104/_run_20261117_op.log:1016-1017).
- 행 id 안 8086(V-13ae8086)은 런처 표지로 안 봄.

## 3. 원인 분류 규칙(위에서 먼저 맞는 것)

1. 서버 미기동: 미기동, 미응답, 로컬 서버, WinError 10061, refused, IIS Express 실패. 문구 원본 tools/AsisLive/asis_live_run.py:268, tools/AsisLive/asis_live_screen.py:322.
2. IIS 미등록 앱: HTTP 404, 리소스를 찾을 수 없, 미등록, nobin, GSCM.XIF.DW.WSL, GSCM.QA.Common.WSL, GSCM.SCP.Popup.WSL. 미등록 3개 근거 Doc/VMO_ROLES/4gl/RT20261208_232102_4gl_24_SCP0104_XIF_DW_측정제외.md.
3. FoxQuery 미정의: FoxQuery, foxquery_missing, 미정의.
4. DB 연결: SqlException, Login failed, ORA-, DPY-, TNS, Timeout expired, 실행 시간 초과.
5. 기타: 위 4종에 없음.

- `화면 열기 실패: no response within 180s (cmd=open)` 는 자동화 호스트 응답 없음이라 기타(서버 미기동 아님).

## 4. 27화면 결과(2026-12-09 07:38)

- 실패 행 17건, 문구 10종, 실패 있는 화면 7개(SCP0020, SCP0084, SCP0104, SSP0003, SSP0021, SSP0023, SSP0200).
- 서버 미기동 0, IIS 미등록 앱 0, FoxQuery 미정의 0, DB 연결 0, 기타 17. 기타 비율 100%.
- 기타 17건 내역: SCP0104 버튼 컨트롤 못 찾음(InvalidOperationException control not found) 10, rc 3 note 없음 4, SCP0084 기본 실측 실패(rc 3) 1, SSP0021, SSP0200 시간 초과 3600s 2.
- 독립 대조: 27화면 *.log 의 ` · 실패 · ` 줄 10, screen_bundle.json rc 0 아닌 단계 6 + status ERROR 1, _summary.csv FAIL, ERROR 27화면 0건. 합 17 일치.
- fixlist.csv, verify_ledger.csv 에서 수집 0건. 런처 실패를 행 문구로 남기지 않음.

## 5. 고칠 때

- 규칙을 바꾸면 test_asis_measure_fail.py 의 WANT 와 건수를 같이 고침. 오탐 표본 3종(asis_live_rows rc=3, PASS 행 '원 판정(ERROR)', 'SP 미존재(TO-BE/AS-IS 실측)')은 지우지 않음.
