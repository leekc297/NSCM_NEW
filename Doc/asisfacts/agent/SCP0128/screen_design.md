# SCP0128 Safety Stock 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0128 |
| 화면 명칭 | Safety Stock (시트명 기준). 폼 Text 원문 "Integration PSI" |
| 클래스 | SCP0128_SafetyStock |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 소스 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.cs (1136줄), SCP0128_SafetyStock.Designer.cs (746줄) |
| 시트 | Safety Stock 1개 (코드 시트명 "SAFETY STOCK") |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv Dock, Size 와 controls.csv parent 체인 기준임.

```
this (Form Text "Integration PSI")
├─ pnlCondition        UsrConditionPanel  Dock Top   1415x75  HidePanel
│   └─ usrLayoutControl2  UsrLayoutControl  Dock Fill  1415x75
│       └─ layoutControlGroup2 1415x78
│           ├─ lblCombo1      "Division*"          → cboDivision  182x20
│           ├─ lblPlanGroup   "Plan Group"         → clbPlanGroup 181x21
│           ├─ lblSite        "SCM Site"           → clbSite      184x21
│           ├─ lblStage       "Stage"              → cboStage     146x20
│           ├─ lblItemId      "Model"              → txtItemId    184x21
│           ├─ lblItemIdButton "layoutControlItem1" → btnItemId   35x24
│           ├─ lblType        "Type"               → cboType      208x20
│           ├─ lblValid       "Valid"              → cboValid     86x20
│           ├─ lblPeriod      "Period*"            → dCalendar    210x22
│           └─ emptySpaceItem2, 3, 5, 6, 7
├─ spdMain             FpSpread           Dock Fill  1415x574
│   └─ spdMain_Sheet1  SheetView (시트 "SAFETY STOCK")
└─ usrButton1          UsrButton  75x23  parent 없음
```

```
+--------------------------------------------------------------------------+
| [조회조건] pnlCondition / usrLayoutControl2            높이 75  (11.6%)  |
|  Division* [cboDivision]  Plan Group [clbPlanGroup]  SCM Site [clbSite]  |
|  Stage [cboStage]  Model [txtItemId][btnItemId]  Type [cboType]          |
|  Valid [cboValid]  Period* [dCalendar From ~ To]                         |
+--------------------------------------------------------------------------+
| [그리드] spdMain / spdMain_Sheet1 "Safety Stock"       높이 574 (88.4%)  |
|                                                                          |
+--------------------------------------------------------------------------+
| [버튼] FindButton, SaveButton, EditButton: 프레임워크 툴바. 위치 확인 필요 |
| [팝업] btnItemId 클릭 → Model 입력. 팝업 형태 확인 필요                  |
```

- 비율: 75 / (75 + 574) = 11.6%, 574 / 649 = 88.4%
- 조회조건 항목 줄, 열 위치(Location) 미추출. 위 배치 순서 확인 필요
- usrButton1 은 parent 없음. 화면 배치 여부 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | 해당없음 | 해당없음 | 없음 | 조회조건 패널 (reference 화면 DMF0004~0006 공용 컴포넌트 확인 필요) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 해당없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 라벨 * 있음 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 확인 필요 | 없음 | 없음 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 확인 필요 | 없음 | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 확인 필요 | 없음 | btnItemId_Click 결과 반영 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (표시 여부 확인 필요) | 해당없음 | 해당없음 | btnItemId_Click | 버튼 + 입력 팝업 |
| cboType | UsrComboBox | "Type" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" | 확인 필요 | 없음 | 없음 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 라벨 * 있음 | 없음 | Wijmo InputDate 2개 또는 기간 컴포넌트 |
| usrButton1 | UsrButton | 없음 | 해당없음 | 해당없음 | 없음 | 배치 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 해당없음 | 해당없음 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 해당없음 | 해당없음 | 없음 | FlexGrid 시트 1개 |
| this | Form | "Integration PSI" | 해당없음 | 해당없음 | Form_Load | 화면 컴포넌트 |

- YesOrNo 바인딩(InitControls:176) 대상이 cboValid, cboStage, cboType 중 어느 것인지 확인 필요

## 4. 그리드 명세

### Safety Stock

| 항목 | 값 |
|---|---|
| 생성 | CreateSpread:286 AddSheet(spdMain, "SAFETY STOCK", 1, 1, 35). 인자 1, 1, 35 의미 확인 필요 |
| 메타 컬럼 생성 | InitSpread:311 SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| 연결 규칙 | META+코드연결 (메타 "Safety Stock", 코드 "SAFETY STOCK") |
| 헤더 스타일 | Designer 102~105: HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

| 번호 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 (붙여넣기 때 NAME → CODE) | META | 14개 division 기본 | 확인 필요 |
| 3 | SCM_SITE_ID | SCM site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | STAGE | Stage* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | ITEM_ID | Model* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 6 | VALUE_TYPE | Type* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 7 | APL_QTY | Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 8 | FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 9 | TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 10 | VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 11 | VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 12 | CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 13 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 14 | LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 15 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 16 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- HARDCODED 컬럼 0건, 코드 숨김 0건, 코드 라벨 변경 0건
- 표시 순서, 폭, 정렬, 셀 타입, 편집 여부는 SCM_MST_SHEET_COLUMNS 16행의 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 원문 확인 필요
- division 대상: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls:176 콤보 바인딩 | `biz:CommonData.YesOrNo` | 콤보 CODE, NAME 목록 |
| FindButton | FindData_Main | ChangeSheet:402, GetCheckedListValue 404/405/411 | `SCP.SCP0128_GET_SAFETY_STOCK` | spdMain Safety Stock 시트 |
| SaveButton | SaveData | GetCheckedListValue:738, GetSearchInfo:205 | `SCP.SCP0128_GET_SEARCH_INFO` | 결과 용도 확인 필요 |
| SaveButton | SaveData | 저장 호출:800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` | SCP_OPMZ_SAFETY_STOCK I/U/D |
| SaveButton | SaveData → FindData_Main | 재조회:432 | `SCP.SCP0128_GET_SAFETY_STOCK` | spdMain 갱신 |
| EditButton | EditButton:368 | if(spdMain != null) GetSheetInfo | 없음 | 확인 필요 |
| 행 추가 | Insert_Row:511 | GetCheckedListValue | 없음 | 진입 버튼 확인 필요 |
| spdMain TopChange | SpdMain_TopChange | 확인 필요 | 없음 | 확인 필요 |
| spdMain CellClick | spdMain_CellClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain CellDoubleClick | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| spdMain ClipboardPasted | SpdMain_ClipboardPasted | 셀 Text 를 dtPlanGroup NAME 과 비교 (줄 1123) | 없음 | 셀 값 CODE 로 변경 |
| btnItemId Click | btnItemId_Click | txtItemId.Text = itemId (줄 1107) | 없음 | txtItemId 값 변경 |
| cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 확인 필요 | 없음 | RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |

- SaveData 안 3개 엔드포인트 호출 순서 확인 필요
- SaveButton:379 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 확인 필요

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 | Division*, Period* 라벨 표시만 있음. 검증 코드, 메시지 원문 미추출 |
| Grid 필수 | 컬럼 라벨 * 9개. 저장 전 검증 코드, 메시지 원문 미추출 |
| 붙여넣기 변환 | Plan Group NAME 일치 시 CODE 변환. 불일치 처리 확인 필요 |
| 저장 확인, 완료 메시지 | 미추출 |

## 7. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹, 권한 값 미추출 |
| TB_FX_ProgramInfo | 1행 |
| R | FindButton → SCP0128_GET_SAFETY_STOCK |
| C/U/D | SaveButton → SCP0128_SAVE_SAFETY_STOCK 한 개가 INSERT, UPDATE, DELETE 처리 |
| 코드 권한 분기 | 미추출 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | TO-BE |
|---|---|---|
| Grid | FpSpread + SetSheetHeaderColumnSCP | Wijmo FlexGrid + SCM_MST_SHEET_COLUMNS 메타 컬럼 생성 |
| 조회조건 패널 | UsrConditionPanel HidePanel | 접이식 조회조건 패널 |
| 다중 선택 | UsrCheckedList, GetCheckedListValue CODE | Wijmo MultiSelect, CODE 배열 전달 |
| 기간 | UsrDateRangePicker3 | From, To 날짜 입력 |
| 붙여넣기 | ClipboardPasted 에서 NAME → CODE | FlexGrid pasted 이벤트에서 같은 변환 구현 |
| SP | MSSQL SP 3개, STRING_SPLIT 참조 | Oracle 19c PKG 전환. STRING_SPLIT 대체 필요 (절대 금지 ⑩) |
| 저장 배열 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 배열 분해 방식 확인 필요 |
| 저장 로그 | SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH | Oracle 로그 SP 대응 확인 필요 |
| 헤더 스타일 | NoteIndicatorColor Red | 메모 표시 사용 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, 메뉴명 |
| 2 | 조회조건 항목 배치 순서, 초기값 |
| 3 | YesOrNo 바인딩 대상 콤보와 나머지 콤보 데이터 원천 |
| 4 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 동작 |
| 5 | ClbDivision_SelectedIndexChanged 연쇄 갱신 범위 |
| 6 | usrButton1 사용 여부 |
| 7 | Grid 컬럼 순서, 셀 타입, 편집 여부, PRE_KEY_VALUES 표시 여부 |
| 8 | 저장 흐름 호출 순서와 SaveButton:379 매칭 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 |
