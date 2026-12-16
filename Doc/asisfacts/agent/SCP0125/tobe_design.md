# SCP0125 TO-BE 설계 입력

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | TO-BE 후보 | 확인된 사실 | 미확인 |
|---|---|---|---|---|
| Division 항목 (Text 미기재) | cboDivision (UsrCombo) | MultiSelect 후보 | GetCheckedListValue 로 CODE 읽음 (RefreshPlanDate:256, RefreshVersionNo:283~284, RefreshSiteByDivision:294, SetVisibleSheetColumns:440, FindData_Main:564, 577, 593). SelectedIndexChanged 핸들러 있음 | 목록 출처, 다중 선택 여부, 라벨 원문 |
| MKT FCST Ver. | cboVersion (UsrComboBox) | ComboBox | Insert_Row:732 에서 dtVersionNo 를 DIVISION_ID, CODE 로 걸러 YYYYMMDD 읽음 | 목록 출처, dtVersionNo 와 관계 |
| Plan Date | cboPlanDate (UsrComboBox) | ComboBox | SelectedIndexChanged 핸들러 있음 | 목록 출처, 처리 내용 |
| Plan Date | dpPlanDate_Days (UsrDatePicker) | InputDate | 기본값 오늘 (268). 시트 변경 때 오늘로 다시 설정 (2039) | cboPlanDate 와 시트별 전환 여부 |
| Nick Name | txtNickName (UsrTextBox) | 텍스트 입력 | | SP 파라미터명 |
| Model | txtItem (UsrTextBox) | 텍스트 입력 | | SP 파라미터명 |

## 2. 액션별 호출 API 후보

API 후보는 SP 1:1 대응으로 적음. API 경로명은 미확정임.

| 액션 | AS-IS 진입 | 호출 SP | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load (.ctor:164) | CommonDataList LookupCommon 5건, SCP0125_GET_SEARCH_INFO 후보 | GetSearchInfo:241 진입점 미연결. 호출 시점 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 확인 필요 | RefreshPlanDate, RefreshVersionNo, RefreshSiteByDivision 연결 확인 필요 |
| Plan Date 변경 | CboPlanDate_SelectedIndexChanged | 확인 필요 | |
| 조회 MKT FCST | FindButton > FindData_Main (561, 659) | SCP0125_GET_MKT_FCST_ADJ | |
| 조회 Stock | FindData_Main (572, 659) | SCP0125_GET_STOCK_ADJ, SCP0125_GET_STOCK_ADJ_UC | 선택 조건 확인 필요 |
| 조회 Stock(Elec. Plant) | FindData_Main (588, 659) | SCP0125_GET_STOCK_ELEC_PLNT, SCP0125_GET_STOCK_ELEC_PLNT_UC | 선택 조건 확인 필요 |
| 조회 Elec. Demand | FindData_Main (603, 659) | SCP0125_GET_MKT_FCST_ELEC_DEMAND | |
| 조회 Stock(2nd OCV) | FindData_Main (612, 659) | SCP0125_GET_STOCK_SECOND_OCV | |
| 저장 MKT FCST | SaveButton > Save_Data (1100) | SCP0125_SAVE_MKT_FCST_ADJ | |
| 저장 Stock | SaveButton > Save_Data (1400) | SCP0125_SAVE_STOCK_ADJ | Stock(Elec. Plant) 저장 SP 확인 필요 |
| 저장 Elec. Demand | SaveButton > Save_Data (1661) | SCP0125_SAVE_MKT_FCST_ELEC_DEMAND | |
| 저장 Stock(2nd OCV) | SaveButton > Save_Data > Save_SecondOcv (1923) | SCP0125_SAVE_STOCK_SECOND_OCV | 저장 뒤 FindData_Main 재조회 |
| 행 추가 | Insert_Row (732) | 없음 | 버튼 연결 확인 필요 |
| 편집 | EditButton (516) | 없음 | 활성 시트 GetSheetInfo |
| 시트 변경 | SpdMain_ActiveSheetChanged, spdSub_ActiveSheetChanging | 없음 | dpPlanDate_Days 오늘로 설정. SetVisibleSheetColumns 재호출 여부 확인 필요 |
| 셀 콤보 선택 | SpdMain_ComboSelChange | 없음 (화면 내 변환) | NAME → CODE (dtFcstType, dtStockType), dtPlant PLANT_ID |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 (화면 내 변환) | NAME → CODE (dtFcstType, dtStockType) |
| 셀 클릭, 더블클릭 | spdMain_CellClick, SpdMain_CellDoubleClick | 확인 필요 | |

## 3. division별 Grid 변형 요약

| 시트 | 메타 컬럼 | division 40 | division 81_UC | 그 외 12개 |
|---|---:|---|---|---|
| MKT FCST | 22 | PROJECT_CODE_40 표시, PROJECT_CODE 숨김 (21) | PROJECT_CODE 표시, PROJECT_CODE_40 숨김 (21) | 81_UC 와 같음 (21) |
| Stock | 22 | LINE_ID, BEFORE_DEGAS 숨김 (20) | LINE_ID 폭 100, BEFORE_DEGAS 폭 80 표시 (22) | 40 과 같음 (20) |
| Stock(Elec. Plant) | 21 | 변형 없음 (21) | 변형 없음 (21) | 변형 없음 (21) |
| Elec. Demand | 18 | LINE_ID 폭 100 표시 (18) | 같음 | 같음 |
| Stock(2nd OCV) | 19 | 변형 없음 (19) | 같음 | 같음 |

TO-BE 는 메타 SCM_MST_SHEET_COLUMNS 행 102개 그대로 쓰고 위 표시 전환을 화면 코드 또는 메타 division 행으로 옮겨야 함. 방식 결정 필요.

## 4. 권한 (C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 미확인 |
| R | FindButton → GET SP 7개 |
| C, U, D | SaveButton → 저장 SP 4개. SP 마다 INSERT, UPDATE, DELETE 함 |
| 행 삭제 UI | 진입점 미추출. 저장 SP 안 DELETE 대상 행 표시 방식 확인 필요 |
| 저장 로그 | 저장 SP 4개가 SCM_SYS_LOG_BATCH 에 INSERT 함 |

## 5. 미확정 사항

1. GetSearchInfo (SCP0125_GET_SEARCH_INFO) 호출 시점, 결과 사용처.
2. _UC SP 2개 선택 조건.
3. Stock(Elec. Plant) 시트 저장 SP.
4. 저장 SP 3개(1100, 1400, 1661) 뒤 재조회 여부.
5. 공통코드 5건 LOOKUP 그룹 코드 값.
6. 조회조건 컨트롤 목록 출처 SP와 파라미터명 (cboDivision, cboVersion, cboPlanDate, txtNickName, txtItem, dpPlanDate_Days).
7. "Plan Date" 컨트롤 2개 시트별 표시 전환.
8. division 다중 선택 때 Grid 표시 전환 비교값.
9. 메타 시트명 STOCK, 코드 시트명 Stock 대소문자 차이 처리.
10. 권한 메타 5행 내용 (TB_FX_GroupMenuAuth 3, TB_FX_MenuItemInfo 1, TB_FX_ProgramInfo 1).
11. dtPlant, dtPlantSiteAll, dtVersionNo, drLine, dtTemp 데이터 출처.
12. Form_Load, spdMain_CellClick, SpdMain_CellDoubleClick, CboPlanDate_SelectedIndexChanged, spdSub_ActiveSheetChanging 처리 내용.
