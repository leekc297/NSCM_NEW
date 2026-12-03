# 한 번 난 사건 11문장 로그 확인

- 작성 2026-12-03 09:48. 개선안 20261201183138_SELF_2
- 대상: _REPORT_session_open_20261201.md 부록 98, 110, 121, 131, 143, 146, 189, 197, 209, 239, 241번(후속 F6)
- 읽은 자료: 세션 기록 ~/.claude/projects/C--Projects-NSCM/<세션 id>.jsonl 원문 줄 앞 40줄, 뒤 8줄. 같은 시각 다른 세션 기록(시각 구간 + 낱말 검색). 저장소 로그, 판정 파일, 사내 DB(ZIOUI1, SCM_MGR) 조회 1회
- 검색 도구와 결과 파일: _artifacts/_diagnostics/ONEOFF_20261203/(search.py, run1.py, run2.py, t209.py, q239.py, 결과 s*.txt, w*.txt, t209.txt, q239.txt)
- 시각은 한국 시각. 세션 기록의 UTC 는 9시간을 더해 적음

## 1. 판정 기준

| 판정 | 기준 |
|---|---|
| 닫음 | 로그, 저장소 파일, DB 조회에서 원인이나 결과를 확인함 |
| 자료 없음 | 사건 기록은 남았으나 원인을 적은 로그가 없음. 더 볼 로그가 없어 닫음 |

## 2. 집계

| 판정 | 건수 | 번호 |
|---|---|---|
| 닫음 | 5 | 110, 131, 143, 197, 239 |
| 자료 없음 | 6 | 98, 121, 146, 189, 209, 241 |
| 합 | 11 | |

## 3. 문장별 결과

| 번호 | 원문 줄 | 사건 | 판정 | 근거 |
|---|---|---|---|---|
| 98 | 0af975be:24471 | FE 개발 서버(5173) 11-16 10:30 내려감 | 자료 없음 | 첫 기록 0af975be:24399(10:30:51 ERR_CONNECTION_REFUSED). 세션 기록 1,597개에서 11-16 09:40~10:31 vite, 5173, taskkill, Stop-Process 명령 0건(0af975be 자기 확인 명령만). 11-15 09:00~11-16 10:30 vite.cmd 기동 명령 0건이라 띄운 프로세스의 출력 파일도 없음 |
| 110 | 0af975be:32925 | SSP0020 T-9808d603 진입점 집계 NA → PASS | 닫음 | 0af975be:32910 근거 문구 변경 'PASS:6, NOT_RUN:1, NOPATH:1' → 'PASS:8'. 03:13 판정과 08:22 판정 사이 05:26 에 mapping_trace.py 재집계 수정이 들어감(0af975be:32138). 1회차에 집계한 행을 2회차에 다시 계산하지 않던 결함이고, 같은 수정 뒤 NOT_RUN, NOPATH 가 남아 있던 SCP0104 진입점 집계 4행이 다시 계산됨(0af975be:32155). T-9808d603 한 행만 따로 잰 기록은 없음 |
| 121 | 0af975be:38640 | SCP0104 v36 부분 실행 뒤 차등 검증 180행 빠짐 | 자료 없음 | Doc/verify/SCP0104/_run_20261117_sop.log 358행 반입 180행, 591행 최종 3,174행(ERROR 14, FAIL 107, NA 1,235, PASS 1,818). 같은 로그에 Traceback, Errno, Error 0건. 같은 시각 16:33~16:46 다른 세션 기록은 3eef00a3 의 AS-IS 실측 도구 작업(Doc/verify/SCP0104/sheet_nav.json)뿐이고 원장 쓰기 명령 0건. 원장을 줄인 단계 기록 없음 |
| 131 | 0af975be:44688 | SCP0096 Plant Site 표시값 '?INFAC_40' 을 AS-IS 코드로 못 바꿈 | 닫음 | Doc/verify/SCP0096/_unverified_decisions.md:33. '?' 는 검사기 표시(combo_oracle.py:809 AS-IS 이름 대응 없음)임. TO-BE SCM_MST_SITE PL01279700_40-P 'INFAC_40' 문자 정상, AS-IS 에 이 행 없음. TO-BE 에만 있는 데이터 행이라 판정필요(CR-101). llm_review.md:9 에도 Division 40 AS-IS 18행, TO-BE 19행 차이 1행으로 적힘 |
| 143 | 0af975be:50511 | 10:12 반영 뒤 다른 세션이 judge.py, run_verify.py, llm_review.py 를 덮어썼는지 | 닫음 | 같은 세션 뒤 답 0af975be:50546(11-20 10:56) 덮어쓴 것 없음. 패치 대조 llm_review.py 19/19, judge.py 2/2, run_verify.py 5/6(1건은 그 세션의 10:15 수정). 11-20 10:12~11:30 다른 세션 기록에서 세 파일 쓰기 0건 |
| 146 | 0af975be:53628 | orchestra.js 첫 쓰기 'Invalid argument' | 자료 없음 | 0af975be:53522(11-20 19:16:25) p_glass.py:83 io.open(P, 'w') OSError Errno 22. 0af975be:53529 원본 바뀌지 않음(백업과 같음). 19:00~19:17 다른 세션 기록에서 orchestra.js 쓰기 0건(f2d03ff3 은 반영 기록 읽기, d1e7f3cd 는 요약 글). 파일을 잡은 프로세스 기록 없음. 같은 오류 기록 tools/Harness/verify/safe_io.py:5(11-13 SCP0028 e2e_results.json Errno 22) |
| 189 | 0af975be:76806 | session_work_state.json 쓰기 오류 때 파일을 잡은 프로세스 | 자료 없음 | 0af975be:76769(11-30 10:35:24) os.replace PermissionError WinError 5. 10:30~10:37 세션 기록 721개에서 session_work_scan 실행은 0af975be 1건. .vibe/orch/events.jsonl 10:3x session_work 기록 0건. VMO orch-sessionwork.js 가 같은 스크립트를 돌리지만 실행 시각 기록이 없음 |
| 197 | d1e7f3cd:2872 | DMF0042 반복 실행 주체(11-19 18:17~18:49 죽은 잠금 8회) | 닫음 | 9ee164e6:236(11-19 18:35), 26317e78:13314(18:47). Claude 턴 끝마다 도는 종료 hook harness-stop-gate.ps1 이 nscm-fe git status 로 DMF0042 를 바뀐 화면으로 잡아 run_verify.py DMF0042 --static 을 띄움. 26317e78:13398(18:53) DB MODE 기준선(gate_baseline.tsv) 방식으로 수정함 |
| 209 | d1e7f3cd:6732 | SSP0005 조회 응답 없음(120초 대기) | 자료 없음 | 작업 로그 폴더 .vibe/jobs/J20261120_011046 없음(삭제됨). Doc/verify/SSP0005/_test_timing.jsonl 실행 2026-11-19T17:16:57Z 59건 중 120초 넘은 조회 위치 smoke-extra.ts:652(2건), _verify.spec.ts:969, 1643, 1892, 2097, 2454, 2493, 2377, 2397. 기록 항목은 소요 ms 뿐이고 요청 본문, 응답 상태 없음 |
| 239 | d1e7f3cd:19471 | SCP0028 18:47 중지 실행이 남긴 시험 행 | 닫음 | 2026-12-03 09:47 ZIOUI1 SCM_MGR 조회. SCP_MST_SHIPMENT_LOT_SIZE(929행), SCP_MST_SHIPMENT_LOT_SIZE_H(1,319행)에서 11-20 18:00~20:00 수정, 생성 행 0건. 본 표 LAST_UPDATED_BY minyonglee1 행 0건. 이력 표 minyonglee1 행 4건은 마지막 수정 12-01 20:13 으로 11-20 실행과 무관함 |
| 241 | d1e7f3cd:21339 | t_resume_inner 1회 실패(11-26 16:34) | 자료 없음 | d1e7f3cd:21237 실패 항목 '끊기기 전: 첫 실행 + 1회차 뒤 재실행 = 2회 실행 1', 139.1초. d1e7f3cd:21267 혼자 2회 실행 FAIL 0. 같은 시각 0af975be:67192 기록에 run_all 16:24~16:29 실행이 있어 16:27~16:29 겹침. 실행 횟수가 1이 된 이유를 적은 로그 없음 |

## 4. 추가 확인 후보

- 98, 146, 189: 파일, 포트를 잡은 프로세스는 사건 때 기록하지 않으면 뒤에 찾을 수 없음. 같은 사건이 다시 나면 그때 프로세스 목록을 남기는 감지 추가 여부 미결정
- 209: 조회 대기 기록에 요청 본문과 응답 상태가 없음. 다음 SSP0005 측정 때 같은 위치 재발 여부 미측정
