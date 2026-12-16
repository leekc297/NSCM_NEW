# SCP0097 SCP BOM(Elec) 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0097 |
| 화면명 | "SCP BOM(Elec)" |
| 클래스 | SCP0097_SCP_BOM_Elec |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 값 미확인) |
| 화면 유형 | 조회조건 1행 + Grid 1개 |
| 시트 | SCP BOM Elec 1개 |
| 엔드포인트 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP.SCP0097_SAVE_SCP_BOM_ELEC |
| 팝업 | Fact Pack 에 없음 |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 없음. 분할은 Dock 과 Size 로 그림. 상하 비율은 높이 38 : 536 으로 계산함 (합계 574).

```
SCP0097 "SCP BOM(Elec)"  (this, 기준 폭 1267)
├─ [상단 6.6%] usrConditionPanel1   Dock Top, 1267x38, UsrPanelType HidePanel   ← 조회조건 영역
│   └─ usrLayoutControl2            Dock Fill, 1267x38, Text "usrLayoutControl2"
│       └─ layoutControlGroup2      1267x45
│           ├─ layoutControlItem1  "Division*"    218x25 → cboDivision  163x20
│           ├─ layoutControlItem5  "Parent Item"  250x25 → txtParentID  175x21
│           ├─ layoutControlItem6  "Child Item"   250x25 → txtChildID   186x21
│           └─ emptySpaceItem2 10x25, emptySpaceItem6 11x25, emptySpaceItem7 508x25  (배치 순서 확인 필요)
└─ [하단 93.4%] spdMain             Dock Fill, 1267x536                         ← Grid 영역
    └─ spdMain_Sheet1               시트 "SCP BOM Elec"

[부모 미확인] usrLayoutControl1     Dock Fill, 657x184
              └─ layoutControlGroup1 657x184
[부모 미확인] spdExcept_Sheet1      SheetView, Designer.cs:49 선언
```

| 영역 | 내용 |
|---|---|
| 조회조건 | usrConditionPanel1 1행. 가로 항목 폭 합 1247 (218+250+250+10+11+508), 패널 폭 1267 |
| 버튼 | FindButton, SaveButton, EditButton 은 Designer 컨트롤에 없음. 공통 툴바 위치 확인 필요 |
| Grid | spdMain 1개, 시트 1개 |
| 팝업 | 없음 |

controls.csv 에서 layoutControlItem1, 5, 6 의 parent 값은 비어 있음. 항목과 컨트롤 연결은 props.csv Control 속성(this.cboDivision, this.txtParentID, this.txtChildID)으로 그림.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 행 레이아웃 |
| layoutControlGroup2 | LayoutControlGroup | 없음 | 없음 | 해당없음 | 없음 | 조회조건 행 그룹 |
| cboDivision | UsrCombo | "Division*" (layoutControlItem1) | 확인 필요 | 라벨 * 표시. 검증 확인 필요 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| txtParentID | UsrMultiLineEditor | "Parent Item" (layoutControlItem5) | 확인 필요 | 확인 필요 | 없음 | 여러 줄 입력 |
| txtChildID | UsrMultiLineEditor | "Child Item" (layoutControlItem6) | 확인 필요 | 확인 필요 | 없음 | 여러 줄 입력 |
| layoutControlItem1 | LayoutControlItem | "Division*" | 없음 | 해당없음 | 없음 | 라벨 |
| layoutControlItem5 | LayoutControlItem | "Parent Item" | 없음 | 해당없음 | 없음 | 라벨 |
| layoutControlItem6 | LayoutControlItem | "Child Item" | 없음 | 해당없음 | 없음 | 라벨 |
| emptySpaceItem2 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 여백 10 |
| emptySpaceItem6 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 여백 11 |
| emptySpaceItem7 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 여백 508 |
| spdMain | FpSpread | 없음 | 빈 시트 | 해당없음 | SpdMain_EditChange, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasted, SpdMain_ActiveSheetChanged | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 "SCP BOM Elec" | 해당없음 | 없음 | FlexGrid 1개 |
| spdExcept_Sheet1 | SheetView | 없음 | 확인 필요 | 해당없음 | 없음 | 확인 필요 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | Dock Fill, 657x184 | 해당없음 | 없음 | 확인 필요 |
| layoutControlGroup1 | LayoutControlGroup | 없음 | 657x184 | 해당없음 | 없음 | 확인 필요 |
| dsdmMain | 확인 필요 | 없음 | 확인 필요 | 해당없음 | SpdMain_Changed | 확인 필요 |
| this | Form | "SCP BOM(Elec)" | 없음 | 해당없음 | Form_Load | 화면 페이지 |

## 4. 그리드 명세

시트 SCP BOM Elec. 메타 SCM_MST_SHEET_COLUMNS PROGRAM_ID SCP0097 13행. 헤더 1행 (SetSheetHeaderColumn(siMain, 1)). 행 순서는 grid_effective.csv 순서이고 메타 표시 순서는 확인 필요.

| 번호 | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 가능 |
|---:|---|---|---|---|---|---|
| 1 | CHILD_ITEM_ID | Child Item | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | CHILD_ITEM_NAME | Child Item Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 3 | CREATED_BY | Created By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | DIVISION_ID | Division | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 6 | ELECTRODE_TYPE | Electrode Type | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 7 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 8 | LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 9 | PARENT_ITEM_ID | Parent Item | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 10 | PARENT_ITEM_NAME | Parent Item Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 11 | SCP_YN | SCP YN | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 12 | STOCK_SUM | STOCK SUM | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 13 | USAGE | Usage | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- HARDCODED 컬럼 0건.
- 14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC.
- 타입, 편집 가능 여부, 폭, 정렬, 고정, 대문자 적용은 메타 CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, UPPERCASE_APPLY_FLAG 값 미확인.
- 헤더 스타일 코드 지정 4건 (Designer.cs:325~328): HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General.

| 시트 처리 | 위치 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:176 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30). 인자 1, 1, 30 의 뜻 확인 필요 |
| 시트 정보 | CreateSpread:177 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 시트 초기화 | InitSpread:187~188 | ChangeSheet(0), ChangeActiveSheet(SpdSheet.shtMain) |
| 헤더 생성 | SetSpreadInit:195~197 | sheetName.Equals("SCP BOM Elec") 일 때 ChangeSheet(0), InitSheet(0), SetSheetHeaderColumn(siMain, 1) |
| 조회 전 시트 전환 | FindData_Main:292 | ChangeSheet(SpdSheet.shtMain) |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load (.ctor:87 배선) | 처리 내용 확인 필요 | 없음 | 확인 필요 |
| 화면 표시 | OnShown:585 | NowGroupID, USER_ID 읽음 | 없음 | 확인 필요 |
| 조회 버튼 | FindButton > Find_Data > FindData_Main | :289 GetCheckedListValue, :292 ChangeSheet | SCP.SCP0097_GET_SCP_BOM_ELEC | spdMain 시트 SCP BOM Elec 표시 |
| 저장 버튼 | SaveButton > SaveData_Main | :401 저장 호출, :427 ERR_MESSAGE 확인 | SCP.SCP0097_SAVE_SCP_BOM_ELEC | FindData_Main 재조회 (SCP.SCP0097_GET_SCP_BOM_ELEC) |
| 편집 버튼 | EditButton | :250 GetSheetInfo, :253 GetCheckedListValue | 없음 | 확인 필요 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged (InitEvent:205) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 셀 편집 | SpdMain_EditChange (InitializeComponent:309) | 확인 필요 | 없음 | 확인 필요 |
| dsdmMain 변경 | SpdMain_Changed (InitEvent:212) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 셀 클릭 | SpdMain_CellClick (InitEvent:209) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 셀 더블클릭 | SpdMain_CellDoubleClick (InitEvent:207) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 스크롤 | SpdMain_TopChange (InitEvent:208) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 붙여넣기 | SpdMain_ClipboardPasted (InitEvent:214) | 확인 필요 | 없음 | 확인 필요 |
| spdMain 시트 전환 | SpdMain_ActiveSheetChanged (InitEvent:216) | ActiveSheet.SheetName == "SCP BOM Elec" 이면 ChangeSheet, ChangeActiveSheet(SpdSheet.shtMain) (499~500줄) | 없음 | 활성 시트 정보 전환 |

## 6. 검증, 메시지

| 번호 | 대상 | 내용 | 근거 |
|---:|---|---|---|
| V1 | cboDivision | 라벨 "Division*" 에 필수 표시 있음. 미선택 메시지 확인 필요 | layoutControlItem1 Text |
| V2 | 저장 결과 | dtErr.Rows[0]["ERR_MESSAGE"] 값을 읽음. 표시 문구, 판정 조건 확인 필요 | SaveData_Main:427 |
| V3 | 조회 결과 0건 메시지 | 확인 필요 | Fact Pack 에 없음 |
| V4 | 저장 전 확인 메시지 | 확인 필요 | Fact Pack 에 없음 |

## 7. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0097 4행. 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| R | FindButton 이 SCP.SCP0097_GET_SCP_BOM_ELEC 호출함 |
| C/U | SaveButton 이 SCP.SCP0097_SAVE_SCP_BOM_ELEC 호출함. MERGE 반영 |
| D | 삭제 엔드포인트 없음. MERGE 안 삭제 분기 확인 필요 |
| 사용자 정보 | OnShown:585 NowGroupID, USER_ID |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain, 시트 1개 | Wijmo FlexGrid 1개. 컬럼은 SCM_MST_SHEET_COLUMNS 메타 13행으로 구성함 |
| 2 | division 14개 표시 동일 | 메타 1벌로 구성함. division 분기 코드 없음 |
| 3 | UsrMultiLineEditor 2개 | 여러 줄 입력 컴포넌트. 구분자 규칙 확인 뒤 BE 파라미터 확정 |
| 4 | STRING_SPLIT (GET SP) | Oracle 19c 에 없는 함수임. Oracle 분할 방식으로 바꿈 |
| 5 | UF_FX_STRING_SPLIT, #SPLIT_DATA, #SCP0097_SAVE_SCP_BOM_ELEC | Oracle 대응 함수와 임시 저장 방식(GTT 등) 확인 필요 |
| 6 | MERGE SCP_MST_BOM_ELEC | Oracle MERGE 문법으로 바꿈 |
| 7 | ERR_MESSAGE 결과셋 | Oracle SP OUT 커서 또는 OUT 파라미터로 받음. 방식 확인 필요 |
| 8 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | Oracle 로그 SP 호출로 바꿈 |
| 9 | 헤더 스타일 Designer.cs:325~328 | FlexGrid 헤더 스타일로 옮김. NoteIndicatorColor Red 대응 확인 필요 |
| 10 | HidePanel 조회조건 | 접는 조회조건 패널 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | usrLayoutControl1, layoutControlGroup1 배치 위치 (parent 값 없음) |
| 2 | spdExcept_Sheet1 사용처 |
| 3 | dsdmMain 객체 정체 |
| 4 | emptySpaceItem2, 6, 7 배치 순서 |
| 5 | 이벤트 핸들러 8개 처리 내용 |
| 6 | EditButton 동작 |
| 7 | 컬럼 타입, 폭, 정렬, 편집 가능 여부, 표시 순서 |
| 8 | cboDivision 목록 원천과 초기값 |
| 9 | 버튼 배치 위치 |
| 10 | 메뉴 위치 |
