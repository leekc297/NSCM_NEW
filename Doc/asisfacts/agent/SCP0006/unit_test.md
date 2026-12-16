# SCP0006 Project Route 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0006-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0006 열기 | 없음 | cboStatus 에 YesOrNo 코드 목록(CODE, NAME) 표시 | Form_Load > InitControls:266, `biz:CommonData.YesOrNo` |
| TC-SCP0006-002 | 초기화 | 로그인 완료 | 화면 열기 뒤 drpPeriod 값 확인 | 없음 | drpPeriod FROM, TO 가 공통코드 FROM_VALUE, TO_VALUE 와 같음 | Form_Load > InitControls:257, SetChangedPeriod:1112, `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT], [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] |
| TC-SCP0006-003 | 초기화 | 공통코드 PERIOD_{값} 행 없음 | 화면 열기 | 없음 | AS-IS 와 같은 기간 표시. PERIOD_DEFAULT 사용 여부 확인 | SetChangedPeriod:1112, `biz:CommonData.CommonDataList` |
| TC-SCP0006-004 | 초기화 | 로그인 완료 | 화면 열기 뒤 spdMain, spdBOM, spdPlant 헤더 확인 | 없음 | 시트 Main, BOM Explosion, Plant Assign 생성. 월 컬럼이 CalendarMonth 행 수만큼 생성 | CreateSpread:272, 275, 278, SetCalendar:419, 429, `biz:CommonData.CommonDataList` [code=CalendarMonth] |
| TC-SCP0006-005 | 초기화 | 로그인 완료 | 화면 열기. Load 핸들러 2개 실행 순서 기록 | 없음 | AS-IS 와 같은 초기 상태. SCP0006_ProjectRoute_Load 처리 내용 확인 | SCP0006_ProjectRoute_Load (Designer.cs:802), Form_Load (.ctor:193) |
| TC-SCP0006-006 | 초기화 | 로그인 완료 | 화면 열기 뒤 dtYesOrNo 사용처 확인 | 없음 | YesOrNo 데이터 사용처가 cboStatus 외에 없음 확인 | <field:dtYesOrNo>:54, `biz:CommonData.YesOrNo` |
| TC-SCP0006-007 | 조회 | division 82 선택 가능 계정 | cboDivision 82 선택, 조회 버튼 클릭 | cboDivision=82, drpPeriod 기본값 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` 호출. Main 채움 | FindButton > FindDataSite:726, SP SCP0006_GET_PROJECT_ROUTE_SITE_82, 시트 Main |
| TC-SCP0006-008 | 조회 | division 81 선택 가능 계정 | cboDivision 81 선택, 조회 버튼 클릭 | cboDivision=81, drpPeriod 기본값 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` 호출. Main 채움 | FindButton > FindDataSite:730, SP SCP0006_GET_PROJECT_ROUTE_SITE, 시트 Main |
| TC-SCP0006-009 | 조회 | 화면 열림 | cboDivision 비우고 조회 버튼 클릭 | cboDivision 빈 값 | 조회 SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | layoutControlItem1 "Division*", FindDataSite |
| TC-SCP0006-010 | 조회 | 결과 없는 조건 준비 | txtItemId 에 없는 Model 입력 뒤 조회 | txtItemId=존재하지 않는 값 | Main 0행. 오류 없음 | FindDataSite, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE`, 시트 Main |
| TC-SCP0006-011 | 조회 | SP 오류 유도 (DB 연결 끊김) | 조회 버튼 클릭 | cboDivision=81 | 오류 메시지 표시. Main 갱신 없음, 화면 멈춤 없음 | FindDataSite, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` |
| TC-SCP0006-012 | 이벤트 | 화면 열림, clbSalesSite 선택 | btnAllFind 클릭 | cboDivision=81, clbSalesSite 2개 체크 | FindButton 경로로 SITE SP 호출. Main 채움 | btnAllFind_Click:539 GetCheckedListValue, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` |
| TC-SCP0006-013 | 그리드 | division 81 조회 완료 | spdMain 헤더 확인 | 없음 | 표시 8개: Division, Model, Nick Name, NO_DEMAND, Plant/Item, Project, Sales Model, Sales Site. DIVISION_NAME, SCM_SITE_ID 숨김 | 시트 Main, SetSheetHeaderColumn@InitSpread:317, SCM_MST_SHEET_COLUMNS |
| TC-SCP0006-014 | division | division 82 조회 완료 | spdMain 헤더 확인 | cboDivision=82 | 메타 8개 중 3개 숨김. 대상 컬럼명은 AS-IS 실행 화면과 대조 | 시트 Main, InitSpread:320, 323, 331 (`col.Visible = !isDivision82`) |
| TC-SCP0006-015 | 이벤트 | division 82 로 Main 조회 완료 | spdMain 행 더블클릭 | Main 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 호출. BOM Explosion 채움. CalendarMonth 다시 조회 | spdSite_CellDoubleClick > FindDataBOM > GetQueryInfoGetBOM:757, SP SCP0006_GET_PROJECT_ROUTE_BOM_82, `biz:CommonData.CommonDataList` [code=CalendarMonth] |
| TC-SCP0006-016 | 이벤트 | division 81 로 Main 조회 완료 | spdMain 행 더블클릭 | Main 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` 호출. BOM Explosion 채움 | spdSite_CellDoubleClick > GetQueryInfoGetBOM:761, SP SCP0006_GET_PROJECT_ROUTE_BOM |
| TC-SCP0006-017 | 그리드 | BOM Explosion 조회 완료 | spdBOM 헤더 확인 | 없음 | 표시 6개: SCP PLAN, Cell Type, Item Code, Item, Operation Group, Primary Plant. 숨김 5개 | 시트 BOM Explosion, SetSheetHeaderColumn@InitSpread:362 |
| TC-SCP0006-018 | 조회 | BOM 데이터 없는 Main 행 준비 | spdMain 해당 행 더블클릭 | Main 1행 | BOM Explosion 0행. 오류 없음 | spdSite_CellDoubleClick, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, 시트 BOM Explosion |
| TC-SCP0006-019 | 이벤트 | BOM Explosion 조회 완료 | spdBOM 행 더블클릭 | BOM Explosion 1행 | `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` 호출. Plant Assign 채움 | spdBOM_CellDoubleClick > FindDataPlant > GetQueryInfoGetPlant:792, SP SCP0006_GET_PROJECT_ROUTE_PLANT |
| TC-SCP0006-020 | 그리드 | Plant Assign 조회 완료 | spdPlant 헤더 확인 | 없음 | 기본 10개 표시, 선택 2개(ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD), 숨김 14개(IS_PASS_N1 ~ N7 포함) | 시트 Plant Assign, SetSheetHeaderColumn@InitSpread:411 |
| TC-SCP0006-021 | 조회 | Plant 데이터 없는 BOM 행 준비 | spdBOM 해당 행 더블클릭 | BOM Explosion 1행 | Plant Assign 0행. 오류 없음 | spdBOM_CellDoubleClick, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT`, 시트 Plant Assign |
| TC-SCP0006-022 | 이벤트 | Plant Assign 조회 완료 | spdPlant 셀 더블클릭 | Plant Assign 1행 | UsrCheckedListBox 선택 목록 표시. 목록 데이터는 AS-IS 와 대조 | spdPlant_CellDoubleClick:1439 UsrCheckedListBox.LoadData, 시트 Plant Assign |
| TC-SCP0006-023 | 이벤트 | Plant Assign 조회 완료 | spdPlant 셀 값 변경 | PRIORITY 1 → 2 | AS-IS 와 같은 변경 처리. dsdm 대상 확인 | spdPlant_Change (dsdm.Changed, InitEvent:221) |
| TC-SCP0006-024 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → 82 | AS-IS 와 같은 조회조건 변화 (clbSalesSite, txtProject, btnProject 상태 포함) | ClbDivision_SelectedIndexChanged (InitEvent:225), SetChangedControl 1090~1100 |
| TC-SCP0006-025 | 이벤트 | 화면 열림 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택값 입력 | btnItemId_Click:1310 |
| TC-SCP0006-026 | 이벤트 | btnProject 활성 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택값 입력 | btnProject_Click:1287 |
| TC-SCP0006-027 | 초기화 | SetChangedControl 분기 1 조건 | 분기 1 조건 만들기 | 확인 필요 | clbSalesSite 비활성, txtProject 빈 값과 비활성, btnProject 비활성 | SetChangedControl:1090~1093 |
| TC-SCP0006-028 | 초기화 | SetChangedControl 분기 2 조건 | 분기 2 조건 만들기 | 확인 필요 | clbSalesSite 비활성, txtProject, btnProject 활성 | SetChangedControl:1098~1100 |
| TC-SCP0006-029 | 저장 | Plant Assign 조회 완료, Edit 클릭 | spdPlant 에서 PRIORITY 수정 뒤 저장 | division 81, PRIORITY 1 → 2 | `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` 호출. result_code 성공. SCM_MST_SITE_ITEM_PRIORITY 값 2. BOM Explosion, Plant Assign 다시 채움 | SaveButton > SaveDataPlant > GetQueryInfoSavePlant:823, SP SCP0006_SAVE_PROJECT_ROUTE_PLANT, AfterSaveDataPlant:650, 652, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` |
| TC-SCP0006-030 | division | division 82 Plant Assign 조회 완료 | 값 수정 뒤 저장 | division 82 | 저장 뒤 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 로 BOM Explosion 재조회 | SaveDataPlant > GetQueryInfoGetBOM:757, SP SCP0006_GET_PROJECT_ROUTE_BOM_82 |
| TC-SCP0006-031 | 저장 | Plant Assign 수정 | 저장 뒤 이력, 로그 테이블 조회 | 수정 1행 | SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH 에 행 추가 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT (PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, PR_SCM_SYS_LOG_BATCH) |
| TC-SCP0006-032 | 저장 | Plant Assign 행 1개 제외 조건 준비 | 저장 | 제외 대상 1행 | SCM_MST_SITE_ITEM_PRIORITY 에서 해당 행 DELETE. AS-IS 결과와 대조 | SP SCP0006_SAVE_PROJECT_ROUTE_PLANT DELETE SCM_MST_SITE_ITEM_PRIORITY |
| TC-SCP0006-033 | 저장 | dtChkSite 검증 실패 데이터 준비 | 저장 | Plant Site 1건 | SAVE SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | ChkPlantOs:1339~1341, checkValidN0:1492~1501, 시트 Plant Assign |
| TC-SCP0006-034 | 저장 | VALID_YN, ORG_TO_YYYYMMDD 검증 실패 데이터 준비 | 저장 | VALID_YN, ORG_TO_YYYYMMDD 조합 1건 | SAVE SP 호출 없음. AS-IS 와 같은 메시지 (원문 확인 필요) | checkValidN6:1872, 시트 Plant Assign |
| TC-SCP0006-035 | 저장 | SAVE SP 오류 반환 조건 준비 | 저장 | 수정 1행 | result_code 오류 판정. 오류 메시지 표시. 재조회 결과 변경 없음 | AfterSaveDataPlant:650, 652, `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` |
| TC-SCP0006-036 | 이벤트 | Plant Assign 조회 완료 | Edit 버튼 클릭 | 없음 | spdPlant 시트만 편집 상태. spdMain, spdBOM 변화 없음 | EditButton:515, 시트 Plant Assign |
| TC-SCP0006-037 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열기 뒤 저장 버튼 상태 확인 | 없음 | TB_FX_GroupMenuAuth 그룹 값과 같은 버튼 상태 | TB_FX_GroupMenuAuth 13행, FindButton, SaveButton |
| TC-SCP0006-038 | 조회 | 소스 검색 가능 | GetDayRange 호출 경로 검색, 화면 동작 전체 수행 중 호출 로그 확인 | 없음 | `SCP.GET_DATE_RANGE_1MONTH` 호출 0건 | GetDayRange:1134, `SCP.GET_DATE_RANGE_1MONTH` |

- 주석 처리 호출 0건. 해당 테스트 없음.
