# SCP0127 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0127 |
| 화면 명칭 | 폼 Text 원문 "Integration PSI". 메뉴 표시명 확인 필요 |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| AS-IS 클래스 | SCP0127_PrecedeSafetyStockDay |
| 시트 | PRECEDE / SAFETY STOCK DAY 1개 |
| Grid 구성 방식 | META(SCM_MST_SHEET_COLUMNS 17행) + 코드 표시 변경 4건 |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer 없음. Dock Top, Dock Fill 상하 2단 배치임
- 높이 비율은 pnlCondition 75, spdMain 574 기준(합계 649)임

```
this (SCP0127_PrecedeSafetyStockDay, "Integration PSI")
├─ [상단 11.6%] pnlCondition  UsrConditionPanel  Dock=Top  1415x75  UsrPanelType=HidePanel
│   └─ usrLayoutControl2  UsrLayoutControl  Dock=Fill  1415x75
│       └─ layoutControlGroup2  1415x78
│           ├─ lblCombo1 "Division*"        250x29 → cboDivision   181x20
│           ├─ lblSite "SCM Site"           250x29 → clbSite       194x21
│           ├─ lblPlanGroup "Plan Group"    250x29 → clbPlanGroup  181x21
│           ├─ lblStage "Stage"             190x31 → cboStage      146x20
│           ├─ lblItemId "Model"            250x29 → txtItemId     194x21
│           ├─ lblItemIdButton "layoutControlItem1" 39x28 → btnItemId 35x24
│           ├─ lblType "Type"               260x27 → cboType       138x20
│           ├─ lblValid "Valid"             190x27 → cboValid      86x20
│           ├─ lblPeriod "Period*"          260x31 → dCalendar     210x22
│           └─ emptySpaceItem5 370x58, emptySpaceItem6 12x58, emptySpaceItem2 12x58,
│              emptySpaceItem3 12x58, emptySpaceItem7 39x30
└─ [하단 88.4%] spdMain  FpSpread  Dock=Fill  1415x574
    └─ spdMain_Sheet1  SheetView  → 시트 "PRECEDE / SAFETY STOCK DAY"

parent 없음: usrButton1  UsrButton  75x23 (표시 위치, 용도 확인 필요)
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2 | 항목 행, 열 위치(Location) 미추출. 배치 순서 확인 필요 |
| 버튼 | FindButton, SaveButton, EditButton | 프레임워크 공통 버튼. 화면 내 배치 확인 필요 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 1개 |
| 팝업 | btnItemId | Model 선택 팝업. 팝업 화면ID 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 확인 필요 | Y | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbSite | UsrCheckedList | "SCM Site" (lblSite) | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbPlanGroup | UsrCheckedList | "Plan Group" (lblPlanGroup) | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" (lblStage) | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 빈값 확인 필요 | 확인 필요 | btnItemId_Click 결과 입력 | 다중 행 입력 |
| btnItemId | UsrButton | "layoutControlItem1" (lblItemIdButton, Designer 기본값) | 없음 | 해당 없음 | btnItemId_Click | 팝업 호출 버튼 |
| cboType | UsrComboBox | "Type" (lblType) | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Valid" (lblValid) | 확인 필요 | 확인 필요 | 없음. `biz:CommonData.YesOrNo` 대상 여부 확인 필요 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" (lblPeriod) | 확인 필요 | Y | 없음 | Wijmo InputDate 2개 기간 입력 |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 해당 없음 | 없음 | 접기 가능한 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| spdMain | FpSpread | 없음 | 없음 | 해당 없음 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 PRECEDE / SAFETY STOCK DAY | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| usrButton1 | UsrButton | 없음 | 없음 | 해당 없음 | 없음 | 용도 확인 필요 |

## 4. 그리드 명세

### 시트 PRECEDE / SAFETY STOCK DAY

- 생성 CreateSpread:288 AddSheet, 헤더 1행
- 메타 연결 InitSpread:313 SetSheetHeaderColumnSCP (SCM_MST_SHEET_COLUMNS)
- 표시 순서는 메타 정렬 컬럼 미추출. 아래 행 순서 확인 필요
- 편집 가능 여부는 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출. 확인 필요

| 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| OPMZ_PLAN_GR_NAME | PLAN_GROUP_NAME | 확인 필요 | META | 14개 division 숨김 | 확인 필요 |
| SCM_SITE_ID | SCM site* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| STAGE | Stage* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALUE_TYPE | Type* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| TYPE_APPLY_DAY | Day* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 표시 | 확인 필요 |

- 14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- HARDCODED 컬럼 0건
- 코드 표시 변경 4건: Designer.cs:102 HorizontalAlignment General, 103 NoteIndicatorColor Red, 104 Parent ColumnHeaderDefaultEnhanced, 105 VerticalAlignment General (ColumnHeader 기본 스타일)

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls:178 콤보 바인딩, CreateSpread, InitSpread | `biz:CommonData.YesOrNo` | 콤보 항목, 시트 컬럼 생성 |
| FindButton | FindData_Main | ChangeSheet:404, GetCheckedListValue:406·407·413 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | 시트 PRECEDE / SAFETY STOCK DAY 바인딩 |
| SaveButton | SaveData | GetCheckedListValue:725, GetSearchInfo:207 | `SCP.SCP0127_GET_SEARCH_INFO` | 반영 방식 확인 필요 |
| SaveButton | SaveData | 786줄 저장 호출 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 반영 |
| SaveButton | SaveData > FindData_Main | 저장 뒤 재조회 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | 시트 재바인딩 |
| EditButton | EditButton:370 | GetSheetInfo 호출 | 없음 | 동작 확인 필요 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 호출 대상 미추출 | 미추출 | 확인 필요 |
| btnItemId 클릭 | btnItemId_Click | 1092줄 txtItemId.Text = itemId | 미추출 | txtItemId 값 설정 |
| spdMain 붙여넣기 | SpdMain_ClipboardPasted | 1110줄 dtPlanGroup NAME 비교 | 없음 | 셀 값 NAME → CODE |
| spdMain 스크롤 | SpdMain_TopChange | 본문 미추출 | 미추출 | 확인 필요 |
| spdMain 셀 클릭 | spdMain_CellClick | 본문 미추출 | 미추출 | 확인 필요 |
| spdMain 셀 더블클릭 | SpdMain_CellDoubleClick | 본문 미추출 | 미추출 | 확인 필요 |

## 6. 검증, 메시지

| 대상 | 검증 | 메시지 |
|---|---|---|
| cboDivision | 라벨 `*` 표시 필수 | 원문 확인 필요 |
| dCalendar | 라벨 `*` 표시 필수 | 원문 확인 필요 |
| 그리드 `*` 컬럼 9개 | 저장 전 필수 검증 위치 확인 필요 | 원문 확인 필요 |
| 저장 SP | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY 오류 반환 형식 확인 필요 | 원문 확인 필요 |

- Fact Pack 에 메시지 원문 없음

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_ProgramInfo | 1행 |
| 코드 버튼 | FindButton(R), SaveButton(C/U/D), EditButton(동작 확인 필요) |
| 삭제 | 저장 SP 가 DELETE 처리함. 행 삭제 진입점 확인 필요 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain, SetSheetHeaderColumnSCP | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 메타 기반 컬럼 생성 |
| 2 | UsrConditionPanel HidePanel | 접기 가능한 조회조건 영역 |
| 3 | UsrCheckedList clbSite, clbPlanGroup + GetCheckedListValue | 다중 선택 콤보, CODE 목록 파라미터 |
| 4 | SP 안 STRING_SPLIT(MSSQL) | Oracle 19c 변환 필요. 분리 함수 대체 확인 필요 |
| 5 | 저장 SP SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 문자열 배열 | Oracle PKG 다건 파라미터 방식 확인 필요 |
| 6 | SpdMain_ClipboardPasted NAME → CODE | FlexGrid 붙여넣기 이벤트에서 변환 |
| 7 | `biz:CommonData.YesOrNo` | 공통 코드 YesOrNo 조회 |
| 8 | btnItemId 팝업 | Model 선택 팝업 화면ID 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 표시명, 메뉴 위치 |
| 2 | 조회조건 항목 Location, TB_FX_SearchCondition 6행과 컨트롤 8개 차이 |
| 3 | cboStage, cboType, clbSite, clbPlanGroup 데이터 출처 |
| 4 | usrButton1 용도, parent |
| 5 | 그리드 컬럼 표시 순서, 셀 타입, 편집 가능 여부 |
| 6 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 본문 |
| 7 | EditButton:370, Insert_Row:513 진입 버튼 |
| 8 | lblItemIdButton "layoutControlItem1" 화면 표시 여부 |
