=== FILE: business_analysis.md ===
# SCP0127 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0127 |
| 클래스 | SCP0127_PrecedeSafetyStockDay |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:683) |
| 관리 대상 테이블 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY |
| 업무 목적 | Division, Plan Group, SCM Site, Stage, Model 단위로 Type, Day, 유효기간(Valid From, Valid To)을 조회하고 저장함. 업무 용어 정의(Precede, Safety Stock Day 구분 기준)는 확인 필요 |
| 범위 | 조회, 저장(INSERT, UPDATE, DELETE), 붙여넣기 시 Plan Group 이름 → 코드 변환 |
| 범위 밖 | 행 추가, 수정 진입 버튼(Insert_Row:513, EditButton:370)은 진입 경로 미확인 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj, .sln 미등록 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls:178 에서 `biz:CommonData.YesOrNo` 호출, CreateSpread:288 시트 생성, InitSpread:313 메타 컬럼 생성 | 조회조건 콤보 바인딩, 시트 PRECEDE / SAFETY STOCK DAY 표시 |
| 2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행. RefreshPlanGroupByDivision:257, RefreshSiteByDivision:264, RefreshStageByDivision:280 호출 여부 확인 필요 | SCM Site, Plan Group, Stage 목록 갱신 여부 확인 필요 |
| 3 | Model 팝업 버튼 클릭 | btnItemId_Click:1092 | 선택한 itemId 를 txtItemId.Text 에 넣음 |
| 4 | 조회 | FindButton > FindData_Main. 404줄 ChangeSheet, 406·407·413줄 GetCheckedListValue 로 체크 목록 CODE 를 파라미터로 만듦. 434줄 `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` 호출 | SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 결과를 시트에 바인딩 |
| 5 | 그리드 붙여넣기 | SpdMain_ClipboardPasted:1110 | 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 |
| 6 | 저장 | SaveButton > SaveData. 725줄 GetCheckedListValue, GetSearchInfo:207 `SCP.SCP0127_GET_SEARCH_INFO`, 786줄 `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, FindData_Main:434 재조회 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 반영, SCM_SYS_LOG_BATCH 로그 기록, 재조회 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls(biz:CommonData.YesOrNo) → CreateSpread(AddSheet) → InitSpread(SetSheetHeaderColumnSCP)
[조건 입력]
  cboDivision 선택 → ClbDivision_SelectedIndexChanged(갱신 대상 확인 필요)
  btnItemId 클릭 → btnItemId_Click → txtItemId 값 설정
[조회]
  FindButton → FindData_Main → ChangeSheet("PRECEDE / SAFETY STOCK DAY")
             → GetCheckedListValue(CODE) → SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY → 시트 바인딩
[편집]
  셀 입력 또는 붙여넣기 → SpdMain_ClipboardPasted(Plan Group NAME → CODE)
[저장]
  SaveButton → SaveData → GetSearchInfo(SCP.SCP0127_GET_SEARCH_INFO)
             → SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY → FindData_Main 재조회
  (SaveData 안 3개 호출 순서는 호출 지점 줄 번호 미추출, 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회조건 필수 표시 `*` 는 Division*, Period* 2개임. 미입력 시 검증 위치, 메시지는 확인 필요 | props.csv lblCombo1:377, lblPeriod:516 |
| R2 | 그리드 컬럼 라벨 `*` 표시 9개: DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, VALUE_TYPE, TYPE_APPLY_DAY, FROM_YYYYMMDD, TO_YYYYMMDD. 저장 전 필수 검증 위치(FE, SP)는 확인 필요 | grid_effective.csv |
| R3 | 다중 선택 조건(SCM Site, Plan Group, Stage 계열)은 CString.GetCheckedListValue 가 CODE 값을 모아 SP 에 넘김 | Fact Pack 4-2 |
| R4 | 조회 SP 와 저장 전 조회 SP 는 STRING_SPLIT 을 참조함. 다중 값 문자열을 분리해 조건으로 씀 | endpoints.csv objects |
| R5 | 저장 SP 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 다건 행 값을 구분자 문자열로 넘기는 방식 여부는 SP 원문 확인 필요 | endpoints.csv objects |
| R6 | 저장 SP 한 개가 SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 에 INSERT, UPDATE, DELETE 를 처리함. 분기 조건(행 상태 플래그 등)은 SP 원문 확인 필요 | endpoints.csv objects |
| R7 | 저장 SP 는 PR_SCM_SYS_LOG_BATCH 를 호출하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv objects |
| R8 | 붙여넣기 셀 Text 가 dtPlanGroup NAME 과 같으면 CODE 로 바꿈. 일치 행이 없을 때 처리는 확인 필요 | meta_reads.csv:1110 |
| R9 | 유효기간은 FROM_YYYYMMDD, TO_YYYYMMDD 컬럼(YYYYMMDD)으로 관리함. Period 조건과 유효기간 비교 규칙(겹침, 포함)은 SP 원문 확인 필요 | grid_effective.csv |
| R10 | PRE_KEY_VALUES 컬럼이 시트에 표시됨. 저장 시 변경 전 키로 쓰는지 SP 원문 확인 필요 | grid_effective.csv |
| R11 | 저장 전 SP SCP0127_GET_SEARCH_INFO 는 SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM 을 읽음. 입력값 마스터 존재 검증 용도 여부 확인 필요 | endpoints.csv objects |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 없음 | 공통 코드(CODE, NAME) | 없음 | InitControls:178 |
| `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, SCP_OPMZ_PLAN_GR_M | 없음 | FindData_Main:434 |
| `SCP.SCP0127_GET_SEARCH_INFO` | SCP0127_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | GetSearchInfo:207 |
| `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT, PR_SCM_SYS_LOG_BATCH) | SaveData:786 |

- 주석 처리된 호출 0건
- 엔드포인트 4개 호출 수 각 1회

## 6. division, 권한별 변형

| 구분 | 내용 |
|---|---|
| division 그리드 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 16개 같음 |
| division 분기 코드 | 0건 |
| division 조건 연동 | cboDivision 변경 시 ClbDivision_SelectedIndexChanged 실행. 갱신 대상 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴 표시명. 폼 Text "Integration PSI" 와 클래스명 PrecedeSafetyStockDay 다름. TB_FX_MenuItemInfo 확인 필요 | Designer.cs:683 |
| 2 | SaveData 안 GetSearchInfo, 저장 SP, FindData_Main 호출 순서와 GetSearchInfo 목적 | flow.csv |
| 3 | Fact Pack 4-2 에서 SaveButton:381 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 흐름 표는 같은 클래스 SaveData:786. 파서 해석 차이 확인 필요 | Fact Pack 4-2 |
| 4 | `biz:CommonData.YesOrNo` 바인딩 대상 콤보(cboValid 여부) | endpoints.csv |
| 5 | cboStage, cboType, clbSite, clbPlanGroup 데이터 출처 엔드포인트 미추출 | endpoints.csv |
| 6 | 저장 SP INSERT, UPDATE, DELETE 분기 조건, 필수값 검증 위치 | SP 원문 미확인 |
| 7 | Period 조건과 FROM_YYYYMMDD, TO_YYYYMMDD 비교 규칙 | SP 원문 미확인 |
| 8 | TB_FX_SearchCondition 6행과 조회조건 컨트롤 8개 차이 | Fact Pack 8 |
| 9 | SP 실행 결과 컬럼과 시트 컬럼 대조 미실행 | Fact Pack 10 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0127 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0127-001 | 초기화 | 로그인, SCP0127 권한 보유 | 화면 열기 | 없음 | cboValid 에 YesOrNo 항목 표시. 바인딩 대상 콤보 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |
| TC-SCP0127-002 | 그리드 | TC-001 완료 | spdMain 헤더 확인 | 없음 | 시트 1개, 헤더 1행, 표시 컬럼 16개, OPMZ_PLAN_GR_NAME 숨김 | PRECEDE / SAFETY STOCK DAY, Form_Load |
| TC-SCP0127-003 | 그리드 | TC-001 완료 | spdMain 헤더 라벨 원문 대조 | 없음 | Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Day*, Valid From*, Valid To*, Valid, Description, PRE_KEY_VALUES, Create By, Creation Date, Last Update By, Last Update Date 표시 | PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-004 | 조회 | 데이터 존재 조건 | cboDivision, dCalendar 입력 → clbSite, clbPlanGroup, cboStage 선택 → FindButton | Division, Period, 체크 항목 CODE | 조회 결과 행 표시. 결과 컬럼과 시트 컬럼 일치 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-005 | 조회 | 데이터 없는 조건 | 조건 입력 → FindButton | 존재하지 않는 txtItemId 값 | 0행 표시, 오류 없음. 안내 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-006 | 조회 | SP 오류 유도 환경 | FindButton | SP 오류 반환 | 오류 메시지 표시, 시트 기존 값 유지 여부 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-007 | 조회 | TC-001 완료 | cboDivision 비움 → FindButton | Division 없음 | 조회 차단. 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-008 | 조회 | TC-001 완료 | dCalendar 비움 → FindButton | Period 없음 | 조회 차단. 메시지 원문 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-009 | 저장 | TC-004 완료 | 행 값 수정 → SaveButton | VALUE_DESCRIPTION 변경 | 저장 전 조회 호출. 호출 순서와 결과 반영 확인 필요 | `SCP.SCP0127_GET_SEARCH_INFO`, SCP0127_GET_SEARCH_INFO |
| TC-SCP0127-010 | 저장 | TC-004 완료 | 신규 행 입력 → SaveButton | `*` 컬럼 9개 값 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY INSERT 1건 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY |
| TC-SCP0127-011 | 저장 | TC-004 완료 | 기존 행 수정 → SaveButton | TYPE_APPLY_DAY 변경 | UPDATE 반영, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-012 | 저장 | TC-004 완료, 삭제 진입점 확인 뒤 | 행 삭제 → SaveButton | 삭제 대상 1행 | DELETE 반영. 삭제 진입점 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-013 | 저장 | TC-010 완료 | 저장 뒤 결과 확인 | 없음 | 시트 재조회, 저장 값 표시. SCM_SYS_LOG_BATCH 로그 1건 이상 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-014 | 저장 | 필수 컬럼 비운 행 | SaveButton | FROM_YYYYMMDD 빈값 | 저장 차단 또는 SP 오류. 검증 위치, 메시지 원문 확인 필요 | `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-015 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 다른 Division | clbSite, clbPlanGroup, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0127-016 | 이벤트 | TC-001 완료 | btnItemId 클릭 → 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 itemId 표시 | btnItemId_Click |
| TC-SCP0127-017 | 이벤트 | TC-004 완료 | spdMain Plan Group* 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup NAME 값 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted, PRECEDE / SAFETY STOCK DAY |
| TC-SCP0127-018 | 이벤트 | TC-004 완료 | spdMain 셀에 없는 이름 붙여넣기 | 목록에 없는 문자열 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0127-019 | 이벤트 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 오류 없음. 본문 동작 확인 필요 | SpdMain_TopChange |
| TC-SCP0127-020 | 이벤트 | TC-004 완료 | spdMain 셀 클릭 | 임의 셀 | 오류 없음. 본문 동작 확인 필요 | spdMain_CellClick |
| TC-SCP0127-021 | 이벤트 | TC-004 완료 | spdMain 셀 더블클릭 | 임의 셀 | 오류 없음. 본문 동작 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0127-022 | division | division 14개 계정 또는 선택 가능 | cboDivision 에 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 차례로 선택 → FindButton | division 14개 | division마다 표시 컬럼 16개 같음 | PRECEDE / SAFETY STOCK DAY, ClbDivision_SelectedIndexChanged |
| TC-SCP0127-023 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별 로그인 → FindButton, SaveButton | 그룹 3개 | C/R/U/D 값대로 버튼 활성. 값 확인 필요 | `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY`, `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` |
| TC-SCP0127-024 | 초기화 | `biz:CommonData.YesOrNo` 오류 유도 환경 | 화면 열기 | 공통 코드 조회 오류 | 오류 메시지 표시, 화면 열림 여부 확인 필요 | Form_Load, `biz:CommonData.YesOrNo` |

- 주석 처리된 호출 0건으로 제외 대상 TC 없음
- EditButton, Insert_Row 는 진입 버튼 미확인으로 TC 없음

---

`[LITE]` 산출물 3개는 파일로 저장하지 않고 이 응답 본문으로만 냈습니다. 필수 조건 7개는 작성 후 문서 안 문자열을 직접 대조했습니다. 결과는 아래와 같습니다.
- 엔드포인트 4개, SP 3개: business_analysis.md §5 표에 원문대로 있음
- 컨트롤 14개, 시트명, 핸들러 7개: screen_design.md §3, §4, §5에 원문대로 있음
- unit_test.md 근거 열: 핸들러 7개, 엔드포인트 4개, 시트 1개에 TC가 1건 이상씩 있음
- 기계 검사기와 tools/Docs/doc_style.py는 실행하지 않았습니다.

Fact Pack에 없는 항목은 지어내지 않고 '확인 필요'로 남겼습니다. 메시지 원문, 그리드 셀 타입, 권한 C/R/U/D 값, SP 분기 조건이 여기에 해당합니다.
