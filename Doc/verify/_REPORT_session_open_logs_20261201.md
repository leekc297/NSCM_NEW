# 세션 미확인 13문장 로그·파일 확인 (개선안 20261201183137_SELF_2)

- 작성 2026-12-03 09:49. 대상 = _REPORT_session_open_20261201.md 부록 29, 96, 140, 154, 162, 163, 174, 192, 211, 246, 253, 254, 262번.
- 원문 줄 = ~/.claude/projects/c--Projects-NSCM/<세션 id>.jsonl 의 줄 번호. 세션 로그 전체 검색 = 1,618개 파일, 2,849,271,525바이트(09:44:25~09:44:48).
- 확인 스크립트와 출력 = _artifacts/_diagnostics/F4_session_open_logs/ (extract.py, scan.py, scan2.py, jobs.py, 출력 txt).

| 부록 번호 | 세션:줄 | 미확인 문장 요지 | 확인 결과 | 상태 | 근거 |
|---|---|---|---|---|---|
| 29 | 0af975be:14164 | 차등 검증 인자 187건을 asis_live_ingest.py 로 넘기면 줄어듦 | 연결 안 됨. asis_live_ingest.py 는 실측 인자를 param_hint.csv 후보로만 적고 값을 채우지 않음. 마지막 건수 187건(11-15 01:52). 지금 건수 미측정(_ingest_summary.csv 마지막 갱신 11-13 05:22, param_hints 합계 180) | 남음 | tools/Harness/_verify_next/asis_live_ingest.py:9 '값을 자동으로 채우지 않는다 — 후보 제시', Doc/asislive/_ingest_summary.csv 234행 |
| 96 | 0af975be:23923 | SCP0104_CHECK_CAPA_LINE_SOP_BY_ASSIGN_ASSEMBLY, _ELTR 를 다른 계층에서 부르는지 미확인 | 부르는 곳 0건. 화면 소스(06.UIL)와 FoxQuery(04.WSL) 0건. AS-IS DB SP 중 SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR 1706행에 _ELTR 호출이 있으나 주석 처리됨. _ASSEMBLY 를 부르는 SP 0건. TO-BE 매퍼 0건 | 닫힘 | GSCM 전체 grep 'CHECK_CAPA_LINE' 0건, Doc/asisfacts/db/modules grep 결과 3파일(자기 자신 2, SAVE_ELTR.sql:1706 '------ EXEC ...'), nscm-be/src/main/resources 0건 |
| 140 | 0af975be:47891 | SCP0111 v64 의견 21행 대조 안 함 | 지금도 안 함. SCP0111 폴더에 AI 검토 결과 파일(llm_*) 0개. 대조 자료 없음 | 남음 | Glob Doc/verify/SCP0111/llm_* 0건, 의견 백업 fixlist.csv.bak_20261119_v64op 만 있음 |
| 154 | 0af975be:56926 | asisfacts 의 _review, framework 폴더 만든 단계 미확인 | framework = facts_gridcols.py 가 spreadinfo_defaults.csv 를 씀(마지막 12-02 14:26). _review = 파일 2개(queryid_assign_scan_20261110.csv 11-10 17:24, 검수체크포인트_20261016.md 10-16 16:47)이고 tools 아래 이 폴더에 쓰는 코드 0건. _review 를 만든 세션 미확인 | 일부 닫힘 | tools/Harness/_verify_next/facts_gridcols.py:127, tools grep 'queryid_assign_scan' 0건 |
| 162 | 0af975be:59531 | eg_chain, sqllog_calls, asis_live_screen 결과 재사용 여부 미확인 | 11-30 SCP0005 실행(J20261130_220739)에서 AS-IS 실측 재사용함. asis_live_screen.py 1.2초(11-26 461.1초, 11-27 621.3초) | 닫힘 | .vibe/jobs/J20261130_220739/SCP0005.log:1147 '[재사용] SCP0005 직전 묶음(2026-11-27 12:22:40 · 82.7시간 전 · 원장 같음(d69b6aeb69f3deec ...))', Doc/verify/SCP0005/_timing.csv:1110 |
| 163 | 0af975be:59696 | 수정 뒤 6·7단계 소요 미측정 | 지금도 미측정. 11-30 실행은 1단계 3,849초, 2단계 135초로 끝나고 7단계는 열린 행 0으로 건너뜀. 6단계는 흐름에 없음. 11-26 08:20 뒤 SCP0005 를 포함한 다른 작업 2건(J20261130_214343, _215155)은 1단계 엔진 변경 게이트 실패로 멈춤 | 남음 | .vibe/jobs/J20261130_220739/job.json flow.steps(7단계 st=wait), SCP0005.log:1677 '7. 미검증 해소 게이트: 미검증 보완 반복 없음(열린 행 0)' |
| 174 | 0af975be:67756 | VMO 실행 로그에 '[Harness] 화면' 문구가 붙는지 미확인 | 11-26 16:49 뒤 시작한 세션 941개 중 문구가 붙은 세션 4개(661da06f, da6b4c16, 634e42e0, 5bc63647). 4개 모두 첫 지시가 '[작업 모드 = DB MODE' 로 시작함. 16:49 전에는 677개 중 258개 | 닫힘 | scan2.txt(세션 첫 시각 2026-11-26T07:49Z 기준 나눔). 로그 인용으로 걸린 f8d42097, 370a9a4d 2개 제외 |
| 192 | d1e7f3cd:122 | recheck.js 가 build_vsix.py:38 묶음 목록에 없음 | 11-19 고침. 최상위 .js 를 폴더에서 읽고 빠진 파일이면 멈춤. 설치 폴더 marisoft.vibe-manager-2.0.1 에 recheck.js 있음 | 닫힘 | tools/VibeManager/build_vsix.py:43-44, :50 '[ERROR] 묶을 파일 없음', Glob ~/.vscode/extensions/marisoft.vibe-manager-*/recheck.js 1건 |
| 211 | d1e7f3cd:9035 | 화면 진입 실패 사건 R13 자가 복구 실동작 미확인 | 실동작 기록 0건. 사건 파일명 R13 0건, 자가진단 집계 R13 0, 세션 로그 '"R13"' 0건 | 남음(사건 미발생) | .vibe/orch/incidents/*R13* 0건, .vibe/orch/selfcheck/result.json:544 '"R13": 0', scan.txt r13 count=0 |
| 246 | d1e7f3cd:25432 | stoppedOther 실데이터 내용, 점검 도중 파일이 바뀔 때 동작 미확인 | stoppedOther = digest.json 20곳 전부 빈 목록. 파일이 바뀐 회차 처리 = selfcheck history 의 stale 표시 57회(11-27 10:01 ~ 12-03 09:32) | 일부 닫힘 | digest.json grep '"stoppedOther": [' 뒤 값 있는 곳 0건, .vibe/orch/selfcheck/history.jsonl stale=true 57, false 0 |
| 253 | d1e7f3cd:27303 | 설정은 세션 시작 때 읽힘 | 다음 세션부터 호출됨. 12-03 00:19Z a02a1add 세션에서 PostToolUse:Edit 로 실행되고 exitCode 0 | 닫힘 | a02a1add.jsonl:747 hook_success '"command":"python C:/Projects/NSCM/.claude/hooks/check-vm-doc-style.py"', .claude/settings.json:85 |
| 254 | d1e7f3cd:27303 | 다음 세션부터 hook 이 불리는지 미확인 | 불림. '[문장 규칙 경고]' 추가 지시가 세션 로그 84곳에 있음(0a33d8ec, 0af975be, 391009a2, 43773dde, a02a1add 등) | 닫힘 | scan.txt hook_warn count=84, 0af975be.jsonl:86973 durationMs 590 |
| 262 | d1e7f3cd:32527 | trace_all 과 syn_check 실제 실행 안 함 | trace_all 은 11-29 옵션 검사 추가 뒤 실행 기록 없음(출력 _trace_all.csv 10-26 13:00). syn_check 는 화면 CheckList 안에서 실행됨(최근 SSP0046 12-02 14:42, SCP0028 12-01 20:14) | 일부 닫힘 | Doc/verify/_trace_all.csv 수정 시각 2026-10-26 13:00:46, Doc/verify/*/syn_check.csv 수정 시각 상위 5개 |

## 남은 항목

- 29번: 차등 검증 인자를 검증 입력으로 넘기는 연결이 없음. 지금 건수는 asis_live_ingest.py 전 화면 재실행 뒤 param_hint.csv 합계로 잼.
- 140번: SCP0111 AI 검토를 돌린 뒤 v64 의견 21행과 대조함.
- 154번: _review 폴더를 만든 세션은 세션 로그에서 'queryid_assign_scan_20261110' 쓰기 기록을 찾아 확인함.
- 163번: SCP0005 체인에서 6·7단계가 실제로 도는 회차의 job.json flow.steps[].sec 로 잼.
- 211번: R13 사건이 생긴 뒤 incidents 파일로 확인함.
- 262번: trace_all.py 는 실행 기록 없음. 실행하면 _trace_all.csv 와 화면별 추적 결과를 다시 씀.
