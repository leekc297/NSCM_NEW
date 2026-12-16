=== FILE: business_analysis.md ===
# SCP0097 SCP BOM(Elec) 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0097 |
| 화면 제목 | "SCP BOM(Elec)" (Designer.cs:375 Form Text 원문) |
| 도메인 | SCP Master |
| 클래스 | SCP0097_SCP_BOM_Elec |
| 업무 목적 | Division, Parent Item, Child Item 조건으로 SCP_MST_BOM_ELEC 를 조회하고 Grid 에서 고친 행을 SCP_MST_BOM_ELEC 에 저장함 |
| 범위 | 조회 1건(SCP.SCP0097_GET_SCP_BOM_ELEC), 저장 1건(SCP.SCP0097_SAVE_SCP_BOM_ELEC) |
| 범위 밖 | 삭제 전용 엔드포인트 없음. 외부 시스템 연계 없음 |
| 업무 담당 부서, 사용 주기 | 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:176 에서 시트 "SCP BOM Elec" 생성, SetSpreadInit:197 에서 메타 헤더 생성. OnShown:585 에서 NowGroupID, USER_ID 읽음 | 빈 Grid 와 13개 컬럼 헤더 표시함 |
| S2 | Division* 선택 | ClbDivision_SelectedIndexChanged 실행 | 처리 내용 확인 필요 |
| S3 | Parent Item, Child Item 입력 | txtParentID, txtChildID 여러 줄 입력 | 다건 입력 구분자 확인 필요 |
| S4 | 조회 버튼 | FindButton > Find_Data > FindData_Main. FindData_Main:289 GetCheckedListValue, :292 ChangeSheet(SpdSheet.shtMain), :307 SCP.SCP0097_GET_SCP_BOM_ELEC 호출 | SCP0097_GET_SCP_BOM_ELEC 결과를 spdMain 에 표시함 |
| S5 | Grid 셀 수정, 붙여넣기 | SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted 실행 | 변경 행 표시 방식 확인 필요 |
| S6 | 저장 버튼 | SaveButton > SaveData_Main. SaveData_Main:401 SCP.SCP0097_SAVE_SCP_BOM_ELEC 호출, :427 dtErr.Rows[0]["ERR_MESSAGE"] 읽음 | SCP_MST_BOM_ELEC MERGE 반영. FindData_Main 재조회함 |
| S7 | 편집 버튼 | EditButton:250 GetSheetInfo, :253 GetCheckedListValue 호출 | 엔드포인트 호출 없음. 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load → CreateSpread(AddSheet "SCP BOM Elec") → InitSpread(ChangeSheet 0, ChangeActiveSheet) → SetSpreadInit(SetSheetHeaderColumn, 헤더 1행) → OnShown(NowGroupID, USER_ID)
      ↓
[조회조건 입력] cboDivision → txtParentID → txtChildID
      ↓
[조회] FindButton → Find_Data → FindData_Main → SCP.SCP0097_GET_SCP_BOM_ELEC → SCP0097_GET_SCP_BOM_ELEC → spdMain 표시
      ↓
[Grid 수정] SpdMain_EditChange / SpdMain_Changed / SpdMain_ClipboardPasted
      ↓
[저장] SaveButton → SaveData_Main → SCP.SCP0097_SAVE_SCP_BOM_ELEC → SCP0097_SAVE_SCP_BOM_ELEC
      ↓
[결과 확인] ERR_MESSAGE 확인 → FindData_Main 재조회
```

저장 뒤 재조회가 저장 성공일 때만 실행되는지 확인 필요.

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 은 필수 표시 라벨임 | layoutControlItem1 Text "Division*" | 화면 코드 검증 로직 확인 필요 |
| R2 | 조회 SP 가 입력 문자열을 STRING_SPLIT 으로 나눔 | SCP0097_GET_SCP_BOM_ELEC 참조 객체 REF:STRING_SPLIT | 나누는 대상 파라미터와 구분자 확인 필요 |
| R3 | 조회 SP 는 SCP_MST_BOM_ELEC 와 SCM_MST_ITEM_SN 을 읽음 | SELECT:SCP_MST_BOM_ELEC, SELECT:SCM_MST_ITEM_SN | 조인 조건 확인 필요 |
| R4 | 저장 SP 는 입력 문자열을 UF_FX_STRING_SPLIT 으로 나눠 #SPLIT_DATA 에 넣음 | REF:UF_FX_STRING_SPLIT, INSERT:#SPLIT_DATA | 파라미터 구성 확인 필요 |
| R5 | 저장 SP 는 #SCP0097_SAVE_SCP_BOM_ELEC 임시 테이블을 만들고 MERGE 로 SCP_MST_BOM_ELEC 에 반영함 | CREATE, INSERT, SELECT:#SCP0097_SAVE_SCP_BOM_ELEC, MERGE:SCP_MST_BOM_ELEC | MERGE 안 삭제 분기 유무 확인 필요 |
| R6 | 저장 SP 는 실행 로그를 남김 | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH | 로그 PROGRAM_NAME 값 확인 필요 |
| R7 | 저장 결과로 ERR_MESSAGE 컬럼 결과셋을 받음 | SaveData_Main:427 dtErr.Rows[0]["ERR_MESSAGE"] | 오류 판정 조건, 메시지 문구 확인 필요 |
| R8 | 저장 뒤 조회를 다시 실행함 | flow.csv SaveButton > SaveData_Main > FindData_Main | 실행 조건 확인 필요 |
| R9 | EditButton 은 fps 가 null 이 아니고 fps.Name == "spdMain", spdMain.ActiveSheetIndex == 0 일 때 GetSheetInfo 를 부름 | grid_code.csv EditButton:250 조건 원문 | 이후 처리 확인 필요 |
| R10 | 날짜, 버킷 규칙 | Fact Pack 에 없음 | 해당없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 임시 객체, 함수 |
|---|---|---|---|---|---|
| SCP.SCP0097_GET_SCP_BOM_ELEC | FindData_Main:307 | SCP0097_GET_SCP_BOM_ELEC | SCP_MST_BOM_ELEC, SCM_MST_ITEM_SN | 없음 | STRING_SPLIT |
| SCP.SCP0097_SAVE_SCP_BOM_ELEC | SaveData_Main:401 | SCP0097_SAVE_SCP_BOM_ELEC | #SPLIT_DATA, #SCP0097_SAVE_SCP_BOM_ELEC | SCP_MST_BOM_ELEC (MERGE), SCM_SYS_LOG_BATCH (INSERT) | UF_FX_STRING_SPLIT, PR_SCM_SYS_LOG_BATCH |

엔드포인트 2건 상태 MATCH. DB 보강 정보 없음.

## 6. division, 권한별 변형

| 항목 | 내용 |
|---|---|
| Grid division 변형 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 13개 동일함 |
| 코드 division 분기 | 0건 |
| 메타 | SCM_MST_SHEET_COLUMNS PROGRAM_ID SCP0097 13행. 필수 0, 기본 13, 선택 0 |
| 권한 메타 | TB_FX_GroupMenuAuth 4행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 권한 값 확인 필요 |
| 사용자 정보 | OnShown:585 에서 NowGroupID, USER_ID 사용함 |

## 7. 외부 인터페이스

Fact Pack 에 외부 인터페이스 없음.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Division 필수 검증 위치와 메시지 | FindData_Main 본문, SCP0097_GET_SCP_BOM_ELEC |
| 2 | Parent Item, Child Item 다건 입력 구분자 | txtParentID, txtChildID 값 전달 코드, STRING_SPLIT 인자 |
| 3 | 저장 대상 행 선정 기준, 파라미터 구성 | SaveData_Main 본문, UF_FX_STRING_SPLIT 인자 |
| 4 | MERGE 안 삭제 처리 유무 | SCP0097_SAVE_SCP_BOM_ELEC 본문 |
| 5 | 저장 뒤 재조회 조건 | SaveData_Main 본문 |
| 6 | 이벤트 핸들러 8개 처리 내용 (SpdMain_ActiveSheetChanged 제외) | 각 핸들러 본문 |
| 7 | EditButton 동작 | EditButton:250~253 이후 본문 |
| 8 | GetCheckedListValue 대상 컨트롤 | DefineProperty:106, EditButton:253, FindData_Main:289 |
| 9 | GET 결과 컬럼과 메타 13컬럼 일치 여부 | SCP0097_GET_SCP_BOM_ELEC 실행 결과 |
| 10 | dsdmMain 객체 정체 | 선언 위치 |
| 11 | 그룹별 C/R/U/D 값 | TB_FX_GroupMenuAuth 4행 |
| 12 | 메뉴 위치 | TB_FX_MenuItemInfo 1행 값 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0097 SCP BOM(Elec) 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0097-001 | 초기화 | SCP0097 메뉴 권한 있음 | 화면 열기 | 없음 | Form_Load 실행됨. spdMain 에 시트 SCP BOM Elec 1개 생성됨. 처리 내용은 AS-IS 확인 필요 | Form_Load, CreateSpread:176 |
| TC-SCP0097-002 | 초기화 | 화면 열림 | OnShown 뒤 사용자 정보 확인 | 로그인 사용자 | NowGroupID, USER_ID 값을 읽음 | OnShown:585 |
| TC-SCP0097-003 | 그리드 | 화면 열림 | spdMain_Sheet1 헤더 확인 | 없음 | 시트 SCP BOM Elec 헤더 1행, 13컬럼 (CHILD_ITEM_ID, CHILD_ITEM_NAME, CREATED_BY, CREATION_DATE, DIVISION_ID, ELECTRODE_TYPE, LAST_UPDATE_DATE, LAST_UPDATED_BY, PARENT_ITEM_ID, PARENT_ITEM_NAME, SCP_YN, STOCK_SUM, USAGE) 표시함 | SCP BOM Elec, SetSpreadInit:197 SetSheetHeaderColumn |
| TC-SCP0097-004 | 그리드 | 화면 열림 | spdMain 헤더 스타일 확인 | 없음 | 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red 적용됨 | SCP BOM Elec, Designer.cs:325~328 |
| TC-SCP0097-005 | division | division 40 사용자 | cboDivision 에서 40 선택 후 조회 | Division 40 | 시트 SCP BOM Elec 13컬럼 표시함 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-006 | division | division 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 사용자 | cboDivision 에서 division 별로 선택 후 조회 | 7개 division | division 7개 모두 13컬럼 표시, 컬럼 구성 TC-SCP0097-005 와 같음 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-007 | division | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 사용자 | cboDivision 에서 division 별로 선택 후 조회 | 6개 division | division 6개 13컬럼 표시, 컬럼 구성 TC-SCP0097-005 와 같음 | SCP BOM Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0097-008 | 조회 | SCP_MST_BOM_ELEC 에 대상 행 있음 | cboDivision 선택, txtParentID 입력, 조회 버튼 | Division, Parent Item 1건 | spdMain 에 조회 결과 표시함. 건수 AS-IS 와 같음 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC, FindData_Main:307 |
| TC-SCP0097-009 | 조회 | 대상 행 있음 | txtParentID, txtChildID 에 여러 줄 입력 후 조회 버튼 | Parent Item 2건, Child Item 2건 | 입력 품목 건수만큼 나눠 조회함. 구분자 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC (STRING_SPLIT) |
| TC-SCP0097-010 | 조회 | 대상 행 없음 | 없는 품목으로 조회 버튼 | Parent Item 미존재 코드 | spdMain 0행 표시. 메시지 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC |
| TC-SCP0097-011 | 조회 | 화면 열림 | cboDivision 비우고 조회 버튼 | Division 없음 | 필수 검증 동작 AS-IS 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, FindData_Main |
| TC-SCP0097-012 | 조회 | SP 오류 상황 준비 | 조회 버튼 | 오류 발생 조건 | 오류 메시지 표시, Grid 기존 값 처리 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC |
| TC-SCP0097-013 | 조회 | 화면 열림 | 조회 버튼 후 활성 시트 확인 | 없음 | 조회 전 ChangeSheet(SpdSheet.shtMain) 실행, 활성 시트 SCP BOM Elec | SCP BOM Elec, FindData_Main:292 |
| TC-SCP0097-014 | 저장 | 조회 결과 있음 | spdMain 셀 값 수정, 저장 버튼 | USAGE 값 변경 1행 | SCP_MST_BOM_ELEC 에 MERGE 반영. ERR_MESSAGE 오류 없음 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main:401 |
| TC-SCP0097-015 | 저장 | 조회 결과 있음 | spdMain 신규 행 입력, 저장 버튼 | PARENT_ITEM_ID, CHILD_ITEM_ID 신규 조합 1행 | SCP_MST_BOM_ELEC 에 행 추가됨. 행 추가 방식 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SCP0097_SAVE_SCP_BOM_ELEC (MERGE) |
| TC-SCP0097-016 | 저장 | 저장 SP 가 ERR_MESSAGE 를 돌려주는 데이터 준비 | 저장 버튼 | 오류 발생 행 | dtErr.Rows[0]["ERR_MESSAGE"] 값 표시. 재조회 실행 여부 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main:427 |
| TC-SCP0097-017 | 저장 | TC-SCP0097-014 저장 성공 | 저장 뒤 Grid 확인 | 없음 | FindData_Main 재조회, 수정 값 표시함 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP0097_GET_SCP_BOM_ELEC, SaveButton > SaveData_Main > FindData_Main |
| TC-SCP0097-018 | 저장 | TC-SCP0097-014 저장 성공 | SCM_SYS_LOG_BATCH 조회 | 없음 | 저장 실행 로그 1건 이상 기록됨 | SCP0097_SAVE_SCP_BOM_ELEC, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0097-019 | 저장 | 변경 행 없음 | 조회 뒤 수정 없이 저장 버튼 | 없음 | 동작, 메시지 AS-IS 확인 필요 | SCP.SCP0097_SAVE_SCP_BOM_ELEC, SaveData_Main |
| TC-SCP0097-020 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 40 → EE | ClbDivision_SelectedIndexChanged 실행. 처리 결과 AS-IS 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0097-021 | 이벤트 | 조회 결과 있음 | spdMain 셀 편집 시작 후 값 입력 | ELECTRODE_TYPE 값 | SpdMain_EditChange 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_EditChange |
| TC-SCP0097-022 | 이벤트 | 조회 결과 있음 | spdMain 셀 값 수정 뒤 셀 이동 | SCP_YN 값 | dsdmMain Changed 로 SpdMain_Changed 실행. 변경 행 표시 AS-IS 확인 필요 | SpdMain_Changed |
| TC-SCP0097-023 | 이벤트 | 조회 결과 있음 | spdMain 셀 클릭 | 1행 PARENT_ITEM_ID | SpdMain_CellClick 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_CellClick |
| TC-SCP0097-024 | 이벤트 | 조회 결과 있음 | spdMain 셀 더블클릭 | 1행 CHILD_ITEM_ID | SpdMain_CellDoubleClick 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0097-025 | 이벤트 | 조회 결과가 화면 행 수보다 많음 | spdMain 세로 스크롤 | 없음 | SpdMain_TopChange 실행. 처리 결과 AS-IS 확인 필요 | SpdMain_TopChange |
| TC-SCP0097-026 | 이벤트 | 조회 결과 있음 | 엑셀 2행 복사 후 spdMain 에 붙여넣기 | 2행 x USAGE | SpdMain_ClipboardPasted 실행. 붙여넣은 행 처리 AS-IS 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0097-027 | 이벤트 | 화면 열림 | spdMain 활성 시트 전환 발생 | 시트명 "SCP BOM Elec" | SpdMain_ActiveSheetChanged 실행, ChangeSheet, ChangeActiveSheet(SpdSheet.shtMain) 호출함 | SpdMain_ActiveSheetChanged, SCP BOM Elec |
| TC-SCP0097-028 | 이벤트 | spdMain 활성 시트 인덱스 0 | 편집 버튼 | 없음 | GetSheetInfo, GetCheckedListValue 호출. 이후 동작 AS-IS 확인 필요 | EditButton:250~253, SCP BOM Elec |
| TC-SCP0097-029 | 권한 | TB_FX_GroupMenuAuth 그룹 4행 준비 | 그룹별 사용자로 화면 열기, 조회 버튼, 저장 버튼 | 그룹 4개 | 그룹별 조회, 저장 가능 여부가 TB_FX_GroupMenuAuth 값과 같음. 값 확인 필요 | SCP.SCP0097_GET_SCP_BOM_ELEC, SCP.SCP0097_SAVE_SCP_BOM_ELEC, OnShown:585 |
