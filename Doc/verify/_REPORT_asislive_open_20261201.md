# AS-IS 실측 초기(11-12~11-15) 원인 미확인 14문장 재확인

- 작성 2026-12-03 09:04. 개선안 20261201183137_SELF
- 대상: Doc/verify/_REPORT_session_open_20261201.md 부록 37, 38, 40, 42, 51, 55, 56, 57, 59, 60, 70, 82, 83, 84번(후속 F3)
- 읽은 자료: Doc/asislive 화면 폴더 latest.json, run.json, calls.json, acts.json, dump_load.json, dump_find.json, cond_compare.csv, _scen_run_fail.csv, _scen_run_windows.log, _scen_run_20261113_095219.log. AS-IS 소스 SCP0015_PlanManagement.cs, SCP0041_StockOSP.cs. 원문 답변 0af975be.jsonl 해당 줄
- 런처 실행 0회, DB 조회 0회. 판정은 위 파일에 남은 기록만 씀
- 판정: 닫힘 = 원인 또는 증상 해소를 파일 기록으로 확인함, 대상 제외 포함. 남음 = 원인 기록 없음

## 1. 집계

| 판정 | 문장 수 | 번호 |
|---|---|---|
| 닫힘 | 7 | 40, 42, 51, 56, 82, 83, 84 |
| 남음 | 7 | 37, 38, 55, 57, 59, 60, 70 |

## 2. 문장별 판정

| 번호 | 원문 줄 | 문장 | 판정 | 근거 | 남은 일 |
|---|---|---|---|---|---|
| 37 | 0af975be.jsonl:6118 | SCP0095·SCP0100 열기 실패와 FP00631 "시스템 오류"는 원인을 확인하지 못했습니다 | 남음 | SCP0095 실측 5회 FAIL, 최근 SCP0095/run_20261113_115536_acts/acts.json 'no response within 180s (cmd=open)'. SCP0100 실측 5회 FAIL, 최근 SCP0100/run_20261113_120146_acts/acts.json 'TimeoutException: UI thread busy (modal dialog?)'. 두 화면 run.json dialogs 0건, shots 0건이라 막힌 창 문구 기록 없음. 11-13 12:01 뒤 실측 0회. FP00631 은 FP 제외(0af975be.jsonl:6277) | 런처로 두 화면을 열어 막힌 창 제목과 문구 기록. 후속 개선안 1 |
| 38 | 0af975be.jsonl:6277 | 열기 실패 3개: DMF0081(프로시저가 개발 DB에 없음), SCP0095, SCP0100(원인 미확인) | 남음 | DMF0081 은 tools/Harness/rules/vmw_screen_rules.csv:5 exclude '사용하지 않는 메뉴(USE_YN N)' 2026-11-30 사용자 등록으로 대상 제외. SCP0095, SCP0100 은 37번과 같음 | 37번과 같음 |
| 40 | 0af975be.jsonl:6489 | SCP0111의 Plan date가 반영되지 않은 원인은 아직 확인하지 않았습니다 | 닫힘 | SCP0111/run_20261119_121314/dump_load.json, dump_find.json cboPlanDate 목록 맨 위 '2026-08-17 (W34)', '2026-09-07' 항목 0건. TO-BE 값 20260907(SCP0111/cond_target.json)이 AS-IS 목록에 없어 기본값 20260817 로 조회함(cond_compare.csv plan_start_yyyymmdd 20260817, 20260907 DIFF). 원인은 AS-IS 개발 DB 계획일 목록과 TO-BE 값 차이임 | 없음 |
| 42 | 0af975be.jsonl:6611 | 컨트롤 값은 바뀌지만 화면이 조회 때 다른 내부 값을 쓰는 것으로 보이며, 원인은 확인하지 않았습니다 | 닫힘 | SCP0111 은 40번과 같음. SCP0041 은 11-16 06:21 dCalendar 20220101 지정 뒤 SCP0041_GET_PACK_HOLD_STOCK 인자 p_from_yyyymmdd 20220101, p_to_yyyymmdd 20261231 로 호출됨(SCP0041/run_20261116_062234_acts_msgcell/acts.json:183~193). 두 시트가 dCalendar 1개를 같이 씀(SCP0041_StockOSP.cs:642, 715). SCP0041/cond_compare.csv Pack Hold Stock 기간 DIFF 2행은 11-14 23:43 실행에 PACK_HOLD 호출 0건이라 Osp Stock 호출과 짝지은 값임 | 없음 |
| 51 | 0af975be.jsonl:7682 | 실패 24개: 원인은 아직 확인하지 않았습니다 | 닫힘 | 24개는 실행 중간(11-13 08:42) 값. 끝난 뒤 Doc/asislive/_scen_run_fail.csv 50행, why 칸 '컨트롤 없음' 50건 | 컨트롤별 원인은 60번 |
| 55 | 0af975be.jsonl:7973 | 6개와 10개가 각 1회(11:38~11:39) 있었는데, 제목이 붙은 창은 메인 창과 진행 표시 창뿐이었고 나머지 제목 없는 창이 무엇인지는 확인하지 못했습니다 | 남음 | _scen_run_windows.log:212~213 11:38:58 창 10, 11:39:28 창 6. 480줄 중 창 4개 이상은 이 2줄뿐. 그 시각 실행 화면은 SCP0037(_scen_run_20261113_095219.log:266~268, 11:38:43 시작). btnItemId 가 Material by Division Popup 9,616행을 열었고 ProgressForm 은 '창 핸들을 만들기 전까지 컨트롤에서 Invoke 또는 BeginInvoke를 호출할 수 없습니다' 기록(SCP0037/run_20261113_113843_acts/acts.json). 로그가 제목 없는 창의 클래스를 적지 않아 창 종류 기록 없음 | 런처로 SCP0037 btnItemId 1회 실행하며 창 클래스 기록. 후속 개선안 2 |
| 56 | 0af975be.jsonl:7973 | 정확한 유형별 수는 아직 집계하지 않았습니다 | 닫힘 | _scen_run_fail.csv 50행이 '컨트롤 없음' 1유형 50건 | 없음 |
| 57 | 0af975be.jsonl:8198 | 다만 사용 중인 Excel 안에 문서가 열리는 경우는 아직 실행으로 확인하지 못했습니다 | 남음 | Doc/asislive 화면 폴더 acts.json Excel 기록 39건. automation true 37건은 런처가 새로 띄운 Excel 이고 37건 closed true. automation false 2건은 SSP0200/run_20261114_224120_acts_pre_cboChangeReason_i1 에서 사용자 문서 SSP0020_Delegate_CheckList_v2.xlsx 를 닫지 않고 남긴 기록. 런처 문서가 사용 중 Excel 안에 열린 기록 0건 | 사용 중 Excel 을 띄운 채 SSP0023 formDown 1회 실행해 tools/AsisLive/excel_guard.ps1 close 결과 확인. 후속 개선안 3 |
| 59 | 0af975be.jsonl:8198 | 미확인: 12:57처럼 사용 중이신 Excel 안에 문서가 열리는 경우입니다 | 남음 | 57번과 같음 | 57번과 같음 |
| 60 | 0af975be.jsonl:8198 | 원인 분류는 아직 하지 않았습니다 | 남음 | _scen_run_fail.csv 50건을 화면 실측 덤프(dump_*.json, controls.json)와 화면 폴더 소스에 대조함. 덤프에 있는 3건은 layoutControlItem3, layoutControlItem7 같은 레이아웃 항목 이름(DMF0021 2건, DMF0048 1건). 덤프에 없는 47건 중 Designer 선언 17건, 소스 다른 줄에만 있음 15건, 화면 폴더 소스에 없음 15건(SCM0014, SSP0006, SSP0011, SSP0027 은 화면 폴더 이름 불일치로 소스 0바이트). 뒤 실행 acts.json 에서 같은 컨트롤 누름 성공 0건. Designer 선언 17건이 실측 덤프에 없는 이유는 컨트롤마다 확인하지 않음 | 47건 컨트롤마다 팝업 소속, 탭 숨김, 동적 생성 여부를 소스로 확인. 후속 개선안 4 |
| 70 | 0af975be.jsonl:9221 | 미확인 2건: smoke 결과 파일이 이번 실행에서 갱신되지 않았고, 조회조건 Ver. | 남음 | SCP0016 CheckList v23(11-13) 다른 세션 보고 인용. Ver. 라벨은 Doc/UI_CHECKLIST/SCP0016_ShipmentPlanFgWaterfall_CheckList_v24.xlsx(11-14 11:10) 전 시트 셀에서 '_Ver.' 0건이라 증상 없어짐. smoke 결과 파일은 Doc/e2e/results/SCP0016/results.json 임(엔진 점검 세션 21c90110.jsonl:953, 11-13 16:58 기록 '[FAIL] results.json 이 이번 실행(2026-11-13T06:28:22.528Z) 에서 갱신되지 않았습니다'). 같은 실행 단계 1 에서 'Error: UNKNOWN: unknown error, open ...\Doc\e2e\results\SCP0016\results.json' 발생(21c90110.jsonl:930), smoke 3건 중 2 passed. 실행 로그 Doc/e2e/logs/SCP0016/run_20261113_152822_smoke.log(11-13 15:31:01). 지금 results.json, _summary.csv 갱신 시각 11-14 09:43:52, 09:43:55 라 뒤 실행에서 다시 씀. 11-13 파일 열기 오류(UNKNOWN) 원인은 미확인 | 경로·갱신 시각 확인함(12-10). results.json 열기 오류 원인은 미확인으로 남김 |
| 82 | 0af975be.jsonl:13342 | 화면 덤프에는 항목이 있었는데 이번 실행에서 비어 있던 원인은 미확인입니다 | 닫힘 | SCP0015 cboPlanWeek 목록은 Year 를 고를 때 채움(SCP0015_PlanManagement.cs:1626 CboPlanYear_SelectedIndexChanged → RefreshPlanWeek 934~948). 화면 열 때 덤프 run_20261113_045703/dump_load.json cboPlanYear, cboPlanWeek item_count 0. 조회 뒤 dump_find.json Year 2026, Plan Date '20261019-W43' 항목 있음. 11-14 16:05 실행 run_20261114_160539_acts_pre_cboPlanWeek_i0/acts.json 은 division 빈 값, Year 지정 없이 cboPlanWeek=i0 만 지정해 'combo index out of range: 0/0' | 없음 |
| 83 | 0af975be.jsonl:13742 | 실행할 때 콤보 항목이 0개였고 원인은 미확인입니다 | 닫힘 | 82번과 같음 | 없음 |
| 84 | 0af975be.jsonl:14164 | 이번에는 다른 실행과 겹치지 않았는데도 같은 결과라 원인은 미확인입니다 | 닫힘 | 원문 줄 문장 대상은 DMF0081 화면 열기 180초 무응답 6회. DMF0081 은 vmw_screen_rules.csv:5 exclude '사용하지 않는 메뉴(USE_YN N)' 2026-11-30 사용자 등록으로 대상 제외. 열기 실패 원인 자체는 미확인 | 없음 |

## 3. 미확인

- 런처를 실행하지 않아 37, 38, 55, 57, 59번은 11-13~11-16 기록으로만 판정함
- 60번 소스 대조는 화면 폴더 이름이 화면ID로 시작하는 .cs 만 읽음. 팝업과 공용 컨트롤 소스는 읽지 않음
- 0af975be 세션 판정표(Doc/verify/_REPORT_session_open_20261201.md) 부록 판정 칸은 고치지 않음
