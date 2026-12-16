# SCP0121 Plan Group Master 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0121 |
| 명칭 | Plan Group Master. 메인 폼 Text 원문 확인 필요 |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행 값 미추출) |
| 폼 | SCP0121_PlanGroupMaster(메인), SCP0121_PlanGroupInfoPopup("Plan Group Info"), SCP0121_OwnerPopup("Multi Owner Set") |
| 시트 | Plan Group Master, PlanGroupInfoPopup, Owner Base, Owner User |
| Grid 구성 | META(프레임워크) + 코드 헤더 스타일 변경 |

## 2. 화면 레이아웃

### 2-1. SCP0121_PlanGroupMaster

SplitContainer 없음. 상단 usrConditionPanel1 Dock Top 65px, 하단 spdMain. 폼 높이 미추출로 상하 비율 확인 필요.

```
SCP0121_PlanGroupMaster (폼 크기 확인 필요)
+------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  1093x65  HidePanel                 |
|  usrLayoutControl2  Dock Fill  1093x65                           |
|   layoutControlGroup2 1093x73                                    |
|   높이 25 항목: Division[cboDivision] 200, Plant[clbPlant] 166,  |
|     Building[clbBuilding] 166, Line[clbLine] 167, emptySpaceItem1 174 |
|   높이 28 항목: Plan Group[clbPlanGroup] 200, emptySpaceItem5 699, |
|     lciBtnPlanGroupReg[btnPlanGroupReg " Plan Group Reg."] 174   |
|   layoutControlItem5: Control, Text 미추출(clbOperation 후보)    |
+------------------------------------------------------------------+
| 조회·저장 버튼: FindButton, SaveButton 진입점. 배치 위치 확인 필요 |
+------------------------------------------------------------------+
| spdMain  parent this, Dock, Size 미추출                          |
|  spdMain_Sheet1 / 시트 Plan Group Master (11 컬럼)               |
+------------------------------------------------------------------+
usrLayoutControl1: parent 없음, Dock Fill 657x184. 배치 확인 필요
```

- 항목 좌표 미추출. 높이 25, 28 묶음은 Size 값 기준이며 줄 배치 확인 필요
- layoutControlGroup2 높이 73 이 usrConditionPanel1 높이 65 보다 큼

### 2-2. SCP0121_PlanGroupInfoPopup

SplitContainer 없음. 상 102px(16.7%) : 하 509px(83.3%), Designer 크기 기준.

```
SCP0121_PlanGroupInfoPopup "Plan Group Info"
+------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  1350x102  HidePanel   16.7%        |
|  usrLayoutControl2  Dock Fill 1350x102 / Root 1320x72            |
|   layoutControlItem2[lblDivision 311x22] 317x42                  |
|   emptySpaceItem1 16x42                                          |
|   layoutControlItem3[btnButtonList 951x36] 957x42                |
+------------------------------------------------------------------+
| spdMain  Dock Fill  1350x509                        83.3%        |
|  spdMain_Sheet1 / 시트 PlanGroupInfoPopup (8 컬럼)                |
+------------------------------------------------------------------+
usrLayoutControl1: parent 없음, Dock Fill 657x184. 배치 확인 필요
```

- 항목 좌우 순서는 좌표 미추출로 확인 필요

### 2-3. SCP0121_OwnerPopup

splMain 이 유일한 SplitContainer. Orientation 미설정이며 WinForms 기본값 Vertical 로 좌/우 분할임. Designer SplitterDistance 217 / Size 509x158 기준 좌 42.6%, 우 57.4%(분할선 폭 포함).

상하 배치는 Designer 크기 기준 pnlSearch 35 / splMain 158 / pnlBottom 28 = 221px, 비율 15.8% / 71.5% / 12.7%. Dock 값은 InitControl 174~182줄에서 실행 시 지정함. 실행 시 폼 크기 850x400(InitControl:184).

```
SCP0121_OwnerPopup "Multi Owner Set"  실행 시 850x400
+------------------------------------------------------------------+
| pnlSearch  Dock Top  687x35                         15.8%        |
|  usrLabel1 "User ID(Name) :" 98x12 | txtSearch 194x21 | btnButtonList 59x25 |
+------------------------------+-----+-----------------------------+
| splMain  Dock Fill 509x158   |     |                    71.5%    |
| Panel1  42.6%                |Panel2  57.4%                      |
|  spdBase  Dock Fill 214x122  | pnlCenter  | spdUser  Dock Fill   |
|   spdBase_Sheet1             | Dock Left  |  224x122             |
|   시트 Owner Base            | 42x101     |  spdUser_Sheet1      |
|                              | pnlCenterButton 42x65 | 시트 Owner User |
|                              |  btnRight 40x26 |                  |
|                              |  btnLeft  40x26 |                  |
+------------------------------+------------+----------------------+
| pnlBottom  Dock Bottom  509x28                      12.7%        |
|  usrButtonList2 Dock Left 188x28 Visible false | usrButtonList1 Dock Right 118x28 |
+------------------------------------------------------------------+
```

| 분할 | 식 | 출처 |
|---|---|---|
| Designer | SplitterDistance 217 | OwnerPopup.Designer.cs:295 |
| 실행 시 1 | this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth)) | InitControl:188 |
| 실행 시 2 | this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2) | InitControl:189 |
| 크기 변경 | this.Width / 2 - iWidth2 | ResetWidth:256 |

- iSplitter 값, 188줄과 189줄 선택 조건 확인 필요

## 3. 컨트롤 명세

| 폼 | 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| 메인 | usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top | 해당 없음 | 없음 | 조회조건 영역 |
| 메인 | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 배치 |
| 메인 | usrLayoutControl1 | UsrLayoutControl | 미추출 | Dock Fill, parent 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| 메인 | cboDivision | UsrCombo | 확인 필요(LayoutControlItem 이름 Division, Text 미추출) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| 메인 | clbPlant | UsrCheckedList2 | "Plant" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbBuilding | UsrCheckedList2 | "Building" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbBuilding_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbOperation | UsrCheckedList2 | 확인 필요(props 잘림) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbLine | UsrCheckedList2 | "Line" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| 메인 | clbPlanGroup | UsrCheckedList2 | "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlanGroup_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | btnPlanGroupReg | UsrButton | " Plan Group Reg." | 120x24 | 해당 없음 | Click → BtnPlanGroupReg_Click | Button |
| 메인 | spdMain | FpSpread | 없음 | 미추출 | 해당 없음 | CellClick → spdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ClipboardPasted → SpdMain_ClipboardPasted | Wijmo FlexGrid |
| 메인 | spdMain_Sheet1 | SheetView | 시트 Plan Group Master(AddSheet:279) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| 메인 | imageList1 | ImageList | 없음 | 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| Plan Group Info | usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top 1350x102 | 해당 없음 | 없음 | 상단 영역 |
| Plan Group Info | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 상단 배치 |
| Plan Group Info | usrLayoutControl1 | UsrLayoutControl | 미추출 | Dock Fill, parent 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| Plan Group Info | lblDivision | Label | pDiVTxt(생성자 인자, .ctor:86) | 메인이 넘긴 값 | 해당 없음 | 없음 | 읽기 전용 텍스트 |
| Plan Group Info | btnButtonList | UsrButtonList | 버튼 구성 확인 필요 | 951x36 | 해당 없음 | UsrButtonList_Click_Detected → btnButtonList_UsrButtonList_Click_Detected | 버튼 영역 |
| Plan Group Info | spdMain | FpSpread | 없음 | Dock Fill 1350x509 | 해당 없음 | CellDoubleClick → SpdMain_CellDoubleClick | Wijmo FlexGrid |
| Plan Group Info | spdMain_Sheet1 | SheetView | 시트 PlanGroupInfoPopup(AddSheet:141) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Plan Group Info | 폼 this | Form | "Plan Group Info" | 없음 | 해당 없음 | Load → Form_Load, FormClosing → SCP0121_PlanGroupInfoPopup_FormClosing | 팝업 |
| Multi Owner Set | usrLabel1 | UsrLabel | "User ID(Name) :" | 98x12 | 해당 없음 | 없음 | 라벨 |
| Multi Owner Set | txtSearch | UsrTextBox | 없음 | 194x21 | 확인 필요 | 없음 | Wijmo InputMask 또는 input |
| Multi Owner Set | btnButtonList | UsrButtonList | 버튼 구성 확인 필요 | 59x25 | 해당 없음 | UsrButtonList_Click_Detected → btnButtonList_UsrButtonList_Click_Detected | 버튼 영역 |
| Multi Owner Set | spdBase | FpSpread | 없음 | Dock Fill | 해당 없음 | CellDoubleClick → spdBase_CellDoubleClick | Wijmo FlexGrid |
| Multi Owner Set | spdBase_Sheet1 | SheetView | 시트 Owner Base(AddSheet:152) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Multi Owner Set | spdUser | FpSpread | 없음 | Dock Fill | 해당 없음 | RowDragMove → spdUser_RowDragMove, CellDoubleClick → spdUser_CellDoubleClick, ButtonClicked → spdUser_ButtonClicked | Wijmo FlexGrid |
| Multi Owner Set | spdUser_Sheet1 | SheetView | 시트 Owner User(AddSheet:155) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Multi Owner Set | btnRight | Button | 미추출 | 40x26 | 해당 없음 | Click → btnRight_Click | Button |
| Multi Owner Set | btnLeft | Button | 미추출 | 40x26 | 해당 없음 | Click → btnLeft_Click | Button |
| Multi Owner Set | usrButtonList1 | UsrButtonList | 버튼 구성 확인 필요 | Dock Right 118x28 | 해당 없음 | UsrButtonList_Click_Detected → usrButtonList1_UsrButtonList_Click_Detected | 하단 버튼 영역 |
| Multi Owner Set | usrButtonList2 | UsrButtonList | 없음 | Dock Left 188x28, Visible false | 해당 없음 | 없음 | 구현 제외 후보 |
| Multi Owner Set | splMain | SplitContainer | 없음 | SplitterDistance 217 | 해당 없음 | 없음 | 좌우 분할 레이아웃 |
| Multi Owner Set | 폼 this | Form | "Multi Owner Set" | 850x400 | 해당 없음 | Load → Form_Load, SizeChanged → TitleSetForm_SizeChanged | 팝업 |

## 4. 그리드 명세

타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요. 표시 순서는 메타 SORT_ORDER_NO 미추출로 확인 필요하며 아래는 COLUMN_NAME 알파벳 순임.

### 4-1. Plan Group Master (메인 spdMain_Sheet1)

메타 생성 SetSheetHeaderColumnSCP@SetSpreadInit:306. 코드 변경 Designer 566~569 헤더 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div. | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 2 | FACTORY_ID | BLD ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 3 | FACTORY_NAME | BLD Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 4 | LINE_ID | Line ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 5 | LINE_NAME | Line Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 6 | OPERATION_ID | Operation ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 7 | OPMZ_PLAN_GR_ID | Plan Group | 확인 필요. 붙여넣기 NAME → CODE 변환 대상 후보 | META | 14개 division 기본 표시 | 확인 필요 |
| 8 | OPMZ_PLAN_GR_ITEM_ID | Model | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 9 | PLANT_ID | Plant | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 10 | PRE_PLAN_GR_ID | Pre_Plan Group | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 11 | PRE_PLAN_GR_ITEM_ID | Pre_Model | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |

### 4-2. PlanGroupInfoPopup (Plan Group Info spdMain_Sheet1)

메타 생성 SetSheetHeaderColumn@InitSpread:155. 코드 변경 Designer 269~272 헤더 스타일만 있음.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Create User | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 2 | OPMZ_PLAN_GR_DESC | Desc. | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 3 | OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 4 | OPMZ_PLAN_GR_NAME | Plan Group Name* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 5 | OPMZ_TGT_DIVS_CD | Type* | 확인 필요. 콤보 코드 원천 미확인 | META | 14개 division 기본 표시 | 확인 필요 |
| 6 | OWNER | Owner* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 7 | OWNER_NAME | Owner Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 8 | VALID_YN | Valid* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |

### 4-3. Owner Base, Owner User (Multi Owner Set)

| 항목 | 내용 |
|---|---|
| 컬럼 생성 | CreateSheetHeaderColumn@InitSpread:169, GetSpdTitle 결과(DM.DMF0000_GET_COMMON_SPREAD_TITLE) 사용 |
| 메타 행 | SCM_MST_SHEET_COLUMNS 에 SCP0121 행 없음. 조회 PROGRAM_ID 확인 필요 |
| 코드 참조 컬럼 | UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN(SetTitleSet 420~425), SUB_TOTAL_FLAG(521줄) |

## 5. 액션 명세

| 폼 | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 메인 | this Load | Form_Load | 초기화(.ctor:104) | 없음 | 조회조건 적재 원천 확인 필요 |
| 메인 | FindButton | 없음(프레임워크 버튼) | FindData_PlanGroup:421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | Plan Group Master 시트 표시 |
| 메인 | SaveButton | 없음(프레임워크 버튼) | Save_Data:791 → FindData_PlanGroup | SCP.SCP0121_SAVE_PLAN_GROUP_LINE → SCP.SCP0121_GET_PLAN_GROUP_LINE | 저장 후 재조회 |
| 메인 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 하위 목록 갱신, 대응 메서드 확인 필요 | 없음 | 목록 갱신 범위 확인 필요 |
| 메인 | clbOperation SelectedIndexChanged | ClbOperation_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbPlant SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | RefreshBuildingByPlantId 대응 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbBuilding SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbPlanGroup SelectedIndexChanged | ClbPlanGroup_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | btnPlanGroupReg Click | BtnPlanGroupReg_Click | GetSearchInfo:169 | SCP.SCP0121_GET_SEARCH_INFO | Plan Group Info 팝업 열기 여부 확인 필요 |
| 메인 | spdMain CellClick | spdMain_CellClick | 추출 없음 | 없음 | 확인 필요 |
| 메인 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 추출 없음 | 없음 | 확인 필요 |
| 메인 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME → CODE 변환(958줄) | 없음 | 셀 값 CODE 로 바뀜 |
| Plan Group Info | this Load | Form_Load | FindData:225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | PlanGroupInfoPopup 시트 표시 |
| Plan Group Info | btnButtonList | btnButtonList_UsrButtonList_Click_Detected | SaveButton → SaveData:314 → FindData | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP → SCP.SCP0121_GET_PLAN_GROUP_POPUP | 저장 후 재조회 |
| Plan Group Info | spdMain CellDoubleClick | SpdMain_CellDoubleClick | Multi Owner Set 열기 후보 | 없음 | 확인 필요 |
| Plan Group Info | this FormClosing | SCP0121_PlanGroupInfoPopup_FormClosing | 추출 없음 | 없음 | 메인 재조회 여부 확인 필요 |
| Multi Owner Set | this Load | Form_Load | CreateSpread → InitSpread → GetSpdTitle:226, GetOwnerData:283 | DM.DMF0000_GET_COMMON_SPREAD_TITLE, SCP.SCP0121_GET_OWNER_DATA_POPUP | Owner Base, Owner User 컬럼 생성, 목록 표시 |
| Multi Owner Set | FindButton | 없음(버튼 ID) | GetOwnerData:283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | 목록 재표시 |
| Multi Owner Set | btnButtonList | btnButtonList_UsrButtonList_Click_Detected | GetOwnerData:283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | 목록 재표시 |
| Multi Owner Set | this SizeChanged | TitleSetForm_SizeChanged | 추출 없음. ResetWidth:256 호출 여부 확인 필요 | 없음 | splMain 분할 재계산 여부 확인 필요 |
| Multi Owner Set | spdBase CellDoubleClick | spdBase_CellDoubleClick | 추출 없음 | 없음 | 행 이동 여부 확인 필요 |
| Multi Owner Set | spdUser CellDoubleClick | spdUser_CellDoubleClick | 추출 없음 | 없음 | 행 이동 여부 확인 필요 |
| Multi Owner Set | spdUser RowDragMove | spdUser_RowDragMove | USER_SELECTABLE_FLAG 읽음(542줄) | 없음 | 순서 변경 조건 확인 필요 |
| Multi Owner Set | spdUser ButtonClicked | spdUser_ButtonClicked | SUB_TOTAL_FLAG 읽음(521줄) | 없음 | 확인 필요 |
| Multi Owner Set | btnRight Click | btnRight_Click | SetTitleSet 420~425 셀 대입 후보 | 없음 | 이동 방향 확인 필요 |
| Multi Owner Set | btnLeft Click | btnLeft_Click | 추출 없음 | 없음 | 이동 방향 확인 필요 |
| Multi Owner Set | usrButtonList1 | usrButtonList1_UsrButtonList_Click_Detected | 추출 없음 | 없음 | Plan Group Info OWNER 반환 여부 확인 필요 |

## 6. 검증·메시지

| No | 대상 | 내용 |
|---:|---|---|
| 1 | PlanGroupInfoPopup 헤더 * 4개 | Plan Group Name*, Type*, Owner*, Valid*. 검증 코드 위치 확인 필요 |
| 2 | SpdMain_ClipboardPasted | dtPlanGroup 에 NAME 일치 행이 없을 때 FirstOrDefault 결과 처리 확인 필요 |
| 3 | 메시지 원문 | Fact Pack 에 메시지 문자열 없음. 조회 0건, 저장 성공, 저장 오류 메시지 원문 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | SCP_OPMZ_PLAN_GR_M(SCP0121_SAVE_PLAN_GROUP_POPUP), SCP_OPMZ_PLAN_GR_LINE_M(SCP0121_SAVE_PLAN_GROUP_LINE) |
| R | GET SP 5개 |
| U | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_GR_LINE_M |
| D | SCP_OPMZ_PLAN_GR_LINE_M 만 있음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 버튼 권한 값 확인 필요 |
| 코드 참조 | InitControls:146 NowGroupID. 사용 목적 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | To-Be 전환 대상 |
|---:|---|---|
| 1 | FpSpread AddSheet + SCM_MST_SHEET_COLUMNS 메타 | Wijmo FlexGrid, 메타 조회로 컬럼 생성함 |
| 2 | UsrCheckedList2 5개 | Wijmo MultiSelect. 상하위 연동은 Refresh 메서드 대응 확인 후 정함 |
| 3 | SpdMain_ClipboardPasted NAME → CODE | FlexGrid 붙여넣기 이벤트에서 같은 변환 구현함 |
| 4 | spdUser_RowDragMove | FlexGrid 행 끌기 허용 설정, USER_SELECTABLE_FLAG 조건 구현함 |
| 5 | splMain SplitContainer | 좌우 분할 레이아웃 42.6% : 57.4%, 실행 시 식은 iSplitter 확인 후 정함 |
| 6 | STRING_SPLIT(DMF0000_GET_COMMON_SPREAD_TITLE, SCP0121_GET_OWNER_DATA_POPUP, SCP0121_GET_PLAN_GROUP_LINE) | Oracle 19c 에 없는 함수. 대체 구현 대상임 |
| 7 | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO, #TEMP_PLAN_GROUP_LINE | MSSQL 임시 테이블. Oracle GTT 또는 WITH 절 전환 대상임 |
| 8 | UF_FX_STRING_SPLITFORIN, FN_GET_DIVISION_YN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 쪽 함수 존재 여부 확인 필요 |
| 9 | PR_SCM_SYS_LOG_BATCH, SCP0121_SCP_OPMZ_PLAN_GR_M_HIST | Oracle 하위 SP 전환 여부 확인 필요 |
| 10 | usrButtonList2 Visible false | 구현 제외 후보 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메인 폼 Text, cboDivision, clbOperation 라벨 원문(props.csv 1,397자 잘림) |
| 2 | 메인 spdMain Dock, Size, 상하 비율 |
| 3 | 조회조건 항목 좌표, 줄 배치 |
| 4 | btnButtonList, usrButtonList1 버튼 구성 |
| 5 | Grid 컬럼 타입, 편집 가능 여부, 표시 순서 |
| 6 | Owner Base, Owner User 컬럼 정의 |
| 7 | 팝업 여는 위치(BtnPlanGroupReg_Click, SpdMain_CellDoubleClick)와 반환 값 |
| 8 | 메시지 원문 |
