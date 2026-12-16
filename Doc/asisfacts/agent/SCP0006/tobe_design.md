# SCP0006 TO-BE 설계 기초

## 1. 조회 조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 | 데이터 | 필수 | 비고 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | ComboBox | 미추출 | 필수 (라벨 *) | 값에 따라 _82 SP 분기, Main 컬럼 3개 숨김 |
| 2 | clbSalesSite | Sales Site | MultiSelect | 미추출 | 확인 필요 | 선택값 GetCheckedListValue (FindDataSite:688, 689) |
| 3 | cboStatus | 미추출 (항목명 Status) | ComboBox | biz:CommonData.YesOrNo | 확인 필요 | |
| 4 | drpPeriod | 미추출 (항목명 Period) | 월 범위 | CommonDataList PERIOD_ 코드 FROM_VALUE, TO_VALUE | 확인 필요 | 기본값 설정 SetChangedPeriod:1112 |
| 5 | txtItemId + btnItemId | 미추출 (항목명 Model) | 여러 줄 입력 + 팝업 | 팝업 미추출 | 확인 필요 | |
| 6 | txtProject + btnProject | 미추출 (항목명 Project) | 여러 줄 입력 + 팝업 | 팝업 미추출 | 확인 필요 | SetChangedControl 에서 비움, 활성 전환 |

- clbSalesSite 는 SetChangedControl 두 분기(1090, 1098행)에서 Enabled false 임. 활성화되는 조건 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 (SP) | 결과 시트 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls, CreateSpread | 공통코드 YesOrNo, CommonDataList PERIOD_, CalendarMonth | 조건 초기화, Grid 생성 |
| 조회 | FindButton > FindDataSite | division 82: SCP0006_GET_PROJECT_ROUTE_SITE_82 / 그 외: SCP0006_GET_PROJECT_ROUTE_SITE | Main |
| Input All | btnAllFind_Click > FindButton | 조회와 같음 | Main |
| Main 더블클릭 | spdSite_CellDoubleClick > FindDataBOM | division 82: SCP0006_GET_PROJECT_ROUTE_BOM_82 / 그 외: SCP0006_GET_PROJECT_ROUTE_BOM, CommonDataList CalendarMonth | BOM Explosion |
| BOM Explosion 더블클릭 | spdBOM_CellDoubleClick > FindDataPlant | SCP0006_GET_PROJECT_ROUTE_PLANT | Plant Assign |
| Plant Assign 더블클릭 | spdPlant_CellDoubleClick | UsrCheckedListBox.LoadData 대상 미추출 | 선택 목록 |
| Edit | EditButton:515 | 없음 | Plant Assign |
| 저장 | SaveButton > SaveDataPlant | SCP0006_SAVE_PROJECT_ROUTE_PLANT, 저장 뒤 SCP0006_GET_PROJECT_ROUTE_BOM(_82), SCP0006_GET_PROJECT_ROUTE_PLANT | Plant Assign, BOM Explosion |
| Model 팝업 | btnItemId_Click | 미추출 | txtItemId |
| Project 팝업 | btnProject_Click | 미추출 | txtProject |
| Division 변경 | ClbDivision_SelectedIndexChanged | 미추출 | 조회 조건 |

- 저장 전 검증: ChkPlantOs, checkValidN0 ~ checkValidN6. Plant Assign 숨김 컬럼 IS_PASS_N1~N7 과 연결 여부 확인 필요.
- 저장 결과 판정: result_code, result_cnt.
- SCP.GET_DATE_RANGE_1MONTH 는 진입점 미연결이라 API 후보에서 뺌. 사용처 확인 뒤 결정함.

## 3. division별 Grid 변형

| 시트 | division 82 | 그 외 13개 division |
|---|---|---|
| Main | 메타 8개 중 3개 숨김 (InitSpread 320, 323, 331행, 컬럼명 미추출) | 메타 8개 표시 |
| BOM Explosion | 6개, 조회 SP _82 | 6개, 조회 SP 기본 |
| Plant Assign | 10개 + 선택 2개 | 같음 |

- 메타 SCM_MST_SHEET_COLUMNS 는 14개 division 에 같은 컬럼 수를 정의함. division 82 차이는 코드와 SP 로만 생김.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 13행 |
| TB_FX_Favorite | 44행 |
| TB_FX_SearchCondition | 165행 |
| 코드 버튼 | FindButton(R), SaveButton(U), EditButton(U) 오버라이드 있음 |
| 신규, 삭제 버튼 | 코드 오버라이드 미추출 |

- TB_FX_GroupMenuAuth 13행의 그룹별 C/R/U/D 값은 Fact Pack 에 없음. dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요.
- 저장 SP 가 SCM_MST_SITE_ITEM_PRIORITY 를 INSERT, UPDATE, DELETE 함. 화면에 삭제 버튼이 없어도 저장 한 번에 행 삭제가 일어남.

## 5. 미확정 사항

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Main 숨김 컬럼 3개 이름 | SCP0006_ProjectRoute.cs:320, 323, 331 |
| 2 | _82 분기 조건 원문 | SCP0006_ProjectRoute.cs:726, 757 앞 조건문 |
| 3 | 월 컬럼(SetCalendar) 대상 시트 | SCP0006_ProjectRoute.cs:419, 429 |
| 4 | Model, Project, Period, Status 라벨 원문 | Designer.cs LayoutControlItem Text |
| 5 | Model, Project 팝업 화면과 데이터 | btnItemId_Click, btnProject_Click |
| 6 | cboDivision, clbSalesSite 데이터 출처 | InitControls |
| 7 | 저장 검증 N0~N7 규칙과 메시지 원문 | checkValidN0 ~ checkValidN6, ChkPlantOs |
| 8 | dtChkSite 조회 SP | ChkPlantOs:1339 |
| 9 | Plant Assign 더블클릭 선택 목록 | spdPlant_CellDoubleClick:1439 |
| 10 | dsdm.Changed 처리 내용 | spdPlant_Change |
| 11 | Load 핸들러 2개 실행 순서 | SCP0006_ProjectRoute_Load, Form_Load |
| 12 | 그룹별 메뉴 권한 값 | TB_FX_GroupMenuAuth 13행 |
| 13 | 메타 컬럼 순서, 셀 유형, 콤보 | SCM_MST_SHEET_COLUMNS 47행 |
