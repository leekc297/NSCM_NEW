# SSP0046 ShipmentRequest 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SSP0046 |
| 화면명 | ShipmentRequest |
| 메뉴 위치 | 확인 필요 |
| 메인 클래스 | SSP0046_ShipmentRequest |
| 팝업 | P1 SSP0046_GetBODItemPrjRoutePopup, P2 SSP0046_ItembyDivisionPopupEx, P3 SSP0046_ProjectbyDivisionPopupEx, P4 SSP0046_TitleSetForm_Popup |
| Grid 구성 | HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경) |
| 시트 | Pack Biz, Cell Biz(메인), BOD Item Master(P1), ItemPopup(P2), ProjectPopup(P3), 0(P4) |

## 2. 화면 레이아웃

메인 화면에는 SplitContainer 없음. Dock 배치로 상하 분할함. 비율은 95 ÷ (95 + 479), 479 ÷ (95 + 479) 로 계산함.

```
SSP0046_ShipmentRequest (this)
├─ [상 16.6%] usrConditionPanel1  Dock Top, 1284×95, HidePanel          ← 조회조건 영역
│    └─ usrLayoutControl2  Dock Fill, 1284×95 (layoutControlGroup2 1284×95, 3줄)
│        1줄: cboDivision(Division) | cboBucketType(Bucket) | drpPeriod(Period) | ...
│        2줄: clbPlantSite(Plant Site) | clbSalesSite(Sales Site) | clbTeam(Team) | clbCustomer(End Customer)
│        3줄: txtProject + btnProject(Project) | txtItemId + btnItemId(Model) | lblItemType(Item Type) | chkSum(Sum) | btnMeasure | btnColumn(Visible=false)
│        ※ 줄별 배치 순서(Location)는 Fact Pack 에 없음. 줄 배정 확인 필요
├─ [하 83.4%] spdMain  Dock Fill, 1284×479                               ← 그리드 영역
│    ├─ 시트 Pack Biz (헤더 3행)
│    └─ 시트 Cell Biz (헤더 3행)
└─ usrLayoutControl1  Dock Fill, 657×184, parent 없음. 배치 확인 필요
버튼 영역: FindButton, SaveButton, InsertButton, EditButton 은 BaseForm 공통 버튼(화면 컨트롤 아님)
```

```
P1 SSP0046_GetBODItemPrjRoutePopup / P2 SSP0046_ItembyDivisionPopupEx / P3 SSP0046_ProjectbyDivisionPopupEx
├─ [상] usrConditionPanel1  parent this. 크기 확인 필요
│    └─ usrLayoutControl2
│        P1: btnButtonList
│        P2: txtItemID, clbDivision, clbScmSite, txtProject, clbTeam, clbEndCustomer, btnButtonList
│        P3: txtProject, clbDivision, clbTeam, clbEndCustomer, clbSalesSite, btnButtonList
├─ [하] spdMain  parent this (spdMain_Sheet1). 크기 확인 필요
└─ usrLayoutControl1  parent 없음
```

```
P4 SSP0046_TitleSetForm_Popup
├─ splMain  SplitContainer. Orientation, SplitterDistance, Size 는 props.csv 잘린 구간. 확인 필요
│    ├─ [좌] spdBase (spdBase_Sheet1, 시트 0)
│    └─ [우] spdUser (spdUser_Sheet1, 시트 0)
├─ pnlCenter, pnlCenterButton  btnRight, btnLeft
└─ pnlBottom  usrButtonList1, usrButtonList2
※ 컨트롤별 parent 는 controls.csv 잘린 구간. 위 배치 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 소속 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrLayoutControl1 | F1, P1~P3 | UsrLayoutControl | 없음 | Dock Fill, F1 657×184 | 해당 없음 | 없음 | 레이아웃 컨테이너 |
| usrConditionPanel1 | F1, P1~P3 | UsrConditionPanel | 없음 | Dock Top, F1 1284×95, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | F1, P1~P3 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill, F1 1284×95 | 해당 없음 | 없음 | 조회조건 그리드 레이아웃 |
| btnMeasure | F1 | UsrButton | 없음 | 34×21 | 해당 없음 | btnMeasure_Click | 버튼 |
| cboDivision | F1 | UsrCombo | "Division" | 257×20. MyDivision 첫 값 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | F1 | UsrCheckBox | "Sum" | 70×21. 체크 초기값 확인 필요 | 아님 | chkSum_CheckedChanged | 체크박스 |
| clbPlantSite | F1 | UsrCheckedList | "Plant Site" | 242×21 | 확인 필요 | 없음 | Wijmo MultiSelect |
| btnColumn | F1 | UsrButton | 없음 | 40×21, Visible=false | 해당 없음 | btnColumn_Click | 숨김 버튼. 이관 여부 확인 필요 |
| btnProject | F1 | UsrButton | 없음 | 39×21 | 해당 없음 | btnProject_Click | 팝업 아이콘 버튼 |
| txtProject | F1 | UsrMultiLineEditor | "Project" | 255×21 | 확인 필요 | 없음 | 여러 값 입력 |
| txtProject | P2 | UsrMultiLineEditor | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 여러 값 입력 |
| txtProject | P3 | TextBox | 확인 필요 | 확인 필요 | 확인 필요 | txtProject_KeyDown | 입력 |
| btnItemId | F1 | UsrButton | 없음 | 37×21 | 해당 없음 | btnItemId_Click | 팝업 아이콘 버튼 |
| cboBucketType | F1 | UsrCombo | "Bucket" | 256×20. 값 DAILY, WEEKLY, MONTHLY | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| drpPeriod | F1 | UsrDateRangePicker | 확인 필요 | 180×20, Enabled=false | 확인 필요 | 없음 | Wijmo InputDate 2개(비활성) |
| clbSalesSite | F1, P3 | UsrCheckedList | F1 "Sales Site", P3 확인 필요 | F1 242×21 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItemId | F1 | UsrMultiLineEditor | "Model" | 255×21 | 확인 필요 | 없음 | 여러 값 입력 |
| clbCustomer | F1 | UsrCheckedList | "End Customer" | 247×21 | 확인 필요 | clbCustomer_SelectedIndexChanged | Wijmo MultiSelect |
| clbTeam | F1, P2, P3 | UsrCheckedList | F1 "Team", P2, P3 확인 필요 | F1 306×21 | 확인 필요 | F1 clbTeam_SelectedIndexChanged | Wijmo MultiSelect |
| spdMain | F1, P1~P3 | FpSpread | 없음 | F1 Dock Fill 1284×479 | 해당 없음 | F1: spdMain_CellDoubleClick, spdMain_ComboSelChange, spdMain_TopChange, spdMain_KeyUp. P1~P3: spdMain_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet1 | F1, P1~P3 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| btnButtonList | P1~P3 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | btnButtonList_UsrButtonList_Click_Detected | 팝업 버튼 영역 |
| txtItemID | P2 | TextBox | 확인 필요 | 확인 필요 | 확인 필요 | txtItemID_KeyDown | 입력 |
| clbDivision | P2, P3 | UsrCheckedList | 확인 필요 | MyDivision 목록 | 확인 필요 | P2 clbDivision_SelectedIndexChanged | Wijmo MultiSelect |
| clbScmSite | P2 | UsrCheckedList | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbEndCustomer | P2, P3 | UsrCheckedList | 확인 필요 | P2 EndCustomerByDivision40 목록 | 확인 필요 | 없음 | Wijmo MultiSelect |
| chkETC | 확인 필요 | UsrCheckBox | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 체크박스. 소속 확인 필요 |
| usrButtonList2 | P4 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | 없음 | 확인 필요 |
| usrButtonList1 | P4 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | usrButtonList1_UsrButtonList_Click_Detected | 저장 버튼 영역 |
| spdBase | P4 | FpSpread | 없음 | 시트 0, Locked=true(190행) 대상 확인 필요 | 해당 없음 | spdBase_CellDoubleClick | Wijmo FlexGrid(좌) |
| spdBase_Sheet1 | P4 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| spdUser | P4 | FpSpread | 없음 | 시트 0 | 해당 없음 | spdUser_RowDragMove, spdUser_RowDragMoveCompleted, spdUser_CellDoubleClick, spdUser_ButtonClicked | Wijmo FlexGrid(우), 행 끌어 옮기기 |
| spdUser_Sheet1 | P4 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| btnRight | P4 | Button | 확인 필요 | 확인 필요 | 해당 없음 | btnRight_Click | 이동 버튼 |
| btnLeft | P4 | Button | 확인 필요 | 확인 필요 | 해당 없음 | btnLeft_Click | 이동 버튼 |
| lblItemType | F1 | LayoutControlItem | "Item Type" | 297×24 | 확인 필요 | 없음 | 연결 컨트롤 확인 필요 |

라벨 "Division", "Bucket", "Plant Site" 는 1차 분석서 기준이며 props.csv 원문 줄은 잘린 구간임.

## 4. 그리드 명세

### 4-1. Pack Biz, Cell Biz (F1 spdMain, META+코드연결)

AddSheet(…, 3, 1, 40) F1 263, 268행. 헤더 3행. CreateSheetHeaderColumn F1 280, 284, 304행. 두 시트 열 구성 같음.

| 컬럼 | 헤더 원문 | 타입 | 출처 | 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 | 40, 81_HG, EE 계열 | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| END_CUSTOMER | End Customer | 콤보 확인 필요 | META | 표시(필수) | 메타 없음 | 변경 시 FROM_SITE 갱신 |
| TEAM_NAME_KO | Team | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| LAST_UPDATED_BY | Requestor | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| FCST_TYPE | FCST Type* | 콤보(FCST_TYPE 공통코드) | META + 코드 | 표시(기본) | 메타 없음 | 확인 필요 |
| FROM_SITE | From ( Plant )* | 콤보 | META + 코드 | 표시(기본) | 메타 없음 | 변경 시 MEASURE 갱신 |
| TO_SITE | To ( Sales-Site )* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| INCOTERMS | Incoterms* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| TR_MODE | Trans Mode* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| PROJECT_CODE | Project Code* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| MEASURE | Measure* | 콤보(Measure, MktFcstEditMeasure) | META + 코드 | 표시(기본) | 메타 없음 | 확인 필요 |
| BOD_ID | BOD ID* | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| MEASURE_COLOR | MEASUR_COLOR | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| SHIP_FROZEN | SSP0046 | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| D_*, W_*, M_* | SCM_SYS_CALENDAR_M 날짜 | 수량 | `SSP0046_GET_SPREAD_TITLE` 결과 | Bucket, Sum 체크 따라 표시 | 확인 필요 | 확인 필요 |

- SCM_MST_SHEET_MEASURE Cell Biz 12건, Pack Biz 10건(81, 81_HM, 81_ST, 81_UC, 82). 81_HD Measure 메타 없음
- COLUMN_NAME 에 "B_" 포함(위치 1 이상) 열 숨김
- DAY_CODE SAT 머리글 Blue, SUN 머리글 Red
- LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 기준 머리글 병합, 묶음마다 "SUM" 머리글 1열
- ColumnFooter Visible=true(InitSpreadFooterSum 293행)

### 4-2. BOD Item Master (P1 spdMain, HARDCODED)

AddSheet(…, 2, 1, 30) P1 198행. 24열 중 표시 15열. DAYS_MON~DAYS_SUN 위 "Voyage" 병합 머리글(249행). 14개 division 같음.

| 컬럼 | 헤더 원문 | 타입 | 출처 | 폭 | 표시 | 편집 |
|---|---|---|---|---:|---|---|
| LOCK | LOCK | Text | HARDCODED | 90 | 숨김 | 확인 필요 |
| FROM_SITE | FROM_SITE | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROM_DIVISION_ID | FROM_DIVISION_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROM_SITE_NAME | From Site | Text | HARDCODED | 140 | 표시 | 확인 필요 |
| TO_SITE | TO_SITE | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| TO_DIVISION_ID | TO_DIVISION_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| TO_SITE_NAME | To Site | Text | HARDCODED | 140 | 표시 | 확인 필요 |
| ITEM_ID | Model | Text | HARDCODED | 150 | 표시 | 확인 필요 |
| PRIORITY | Priority | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| BOD_ID | BOD_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROZEN_YYYYMMDD | FROZEN_YYYYMMDD | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| INCOTERMS | Incoterms | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| TRANSPORT_MODE | Trans Mode | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| BOD_ITEM_VALID | BOD Item Valid | Text | HARDCODED | 60 | 표시 | 확인 필요 |
| DAYS_MON~DAYS_SUN | Mon, Tue, Wed, Thu, Fri, Sat, Sun | Text | HARDCODED | 45 | 표시 | 확인 필요 |
| LEAD_TIME | L/T(Day) | Text | HARDCODED | 90 | 표시 | 확인 필요 |
| END_CUSTOMER | END_CUSTOMER | Text | HARDCODED | 90 | 숨김 | 확인 필요 |
| DEPT_NAME_KO | DEPT_NAME_KO | Text | HARDCODED | 90 | 숨김 | 확인 필요 |

### 4-3. ItemPopup (P2 spdMain, META+코드연결, 14개 division 표시 13열)

| 컬럼 | 헤더 원문 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_NAME | Division | META | 표시 |
| DEPT_NAME_KO | Team | META | 표시 |
| END_CUSTOMER | End Customer | META | 표시 |
| PROJECT_CODE | Project Code | META | 표시 |
| PROJECT_NAME | Project | META | 표시 |
| ITEM_ID | Model Code | META | 표시 |
| ITEM_NAME | Model | META | 표시 |
| NICK_NAME | Nick Name | META | 표시 |
| ITEM_TYPE_NAME | Type | META | 표시 |
| ITEM_CLASS_NAME | Module Type | META | 표시 |
| SCM_SITE_ID | Sales Site Code | META | 표시 |
| SITE_DESCRIPTION | Sales Site | META | 표시 |
| CURRENCY | Currency | META | 표시 |
| DIVISION_ID | Division Code | META | 숨김 |
| DEPT_ID | Team Code | META | 숨김 |
| ITEM_TYPE | Type Code | META | 숨김 |

타입, 편집 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 확인 필요.

### 4-4. ProjectPopup (P3 spdMain, META+코드연결, 14개 division 표시 10열)

| 컬럼 | 헤더 원문 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_NAME | Division | META | 표시 |
| DEPT_NAME_KO | Team | META | 표시 |
| END_CUSTOMER | End Customer | META | 표시 |
| BIZ_TYPE_NAME | Biz.Type | META | 표시 |
| PROJECT_CODE | Project Code | META | 표시 |
| PROJECT_NAME | Project | META | 표시 |
| PROJECT_OWNER | Owner | META | 표시 |
| PROJECT_STATUS | Status | META | 표시 |
| PROJECT_VER_SEQ | Version Seq | META | 표시 |
| CURRENCY | Currency | META | 표시 |
| BIZ_TYPE | Biz.Type Code | META | 숨김 |
| DEPT_ID | Team Code | META | 숨김 |
| DIVISION_ID | Division Code | META | 숨김 |

### 4-5. 시트 0 (P4 spdBase, spdUser, HARDCODED, 9열)

| 컬럼 | 헤더 원문 | 179~188행 정의 | 197~206행 정의(spdUser) |
|---|---|---|---|
| COLUMN_NAME | ColumnName | Text | Text |
| LARGE_CLASS_LABEL_NAME | LargeClass | Text | Text |
| SMALL_CLASS_LABEL_NAME | SmallClass | Text | Text |
| COLUMN_LABEL_NAME | Column, Measure 구분 머리글 | Text | Text, Locked(208행) |
| SORT_METHOD_CODE | Sort | Text | Text |
| SORT_ORDER_NO | Seq | Num | Num |
| USER_SORT_METHOD_CODE | Sort | Text | Combo, 편집 가능 배경색(209행) |
| SUB_TOTAL_FLAG | Sub Total | Check | Check, 편집 가능 배경색(209행) |
| USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG | Text | Text |

179~188행 정의는 190행에서 시트 전체 Locked=true. 대상 Spread 확인 필요. COLUMN_LABEL_NAME 헤더 원문은 grid_code.csv 183, 201행 값임.

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A-01 | F1 this.Load | Form_Load | InitControls, GetBucketType, CreateSpread > InitSpread > GetSpdTitle | `biz:CommonData.CommonDataList` [code=MyDivision], [code=Measure], `SSP.SSP0046_GET_BUCKET_TYPE_CODE`, `SSP.SSP0046_GET_SPREAD_TITLE` | cboDivision, cboBucketType 채움. Pack Biz, Cell Biz 머리글 생성 |
| A-02 | 조회(BaseForm) | FindButton | FindData > InitSpread > GetSpdTitle | [code=Measure], `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE` | spdMain 결과 표시 |
| A-03 | 저장(BaseForm) | SaveButton | SaveData(913행) > FindData | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, 이어서 `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE` | 저장 뒤 재조회 |
| A-04 | 행 추가(BaseForm) | InsertButton | InsertRow. IsLock(SheetName) == false 일 때만 | [code=FCST_TYPE], [code=Measure] | 새 행 추가 |
| A-05 | 편집(BaseForm) | EditButton | GetSSPUserCheck | `SSP.SSP0002_GET_USER_INFO_LIST` | 사용자 그룹 확인. 반영 위치 확인 필요 |
| A-06 | btnMeasure Click | btnMeasure_Click | InitSpread > GetSpdTitle | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-07 | cboDivision 변경 | cboDivision_SelectedIndexChanged | GetCheckedListValue(1103, 1114, 1119행), NowGroupID, InitSpread | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-08 | chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(2163행) | 없음 | M_ 열 표시 전환 |
| A-09 | btnColumn Click | btnColumn_Click | InitSpread > GetSpdTitle. btnColumn Visible=false | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-10 | btnProject Click | btnProject_Click | txtProject.Text = sProjectCode(2115행) | 팝업 연결 확인 필요 | txtProject 값 설정 |
| A-11 | btnItemId Click | btnItemId_Click | txtItemId.Text = sItemId(2141행) | 팝업 연결 확인 필요 | txtItemId 값 설정 |
| A-12 | cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn(1153행) > EditButton > GetSSPUserCheck | `SSP.SSP0002_GET_USER_INFO_LIST` | D_, W_, M_ 열 표시 전환 |
| A-13 | clbCustomer 변경 | clbCustomer_SelectedIndexChanged | NowGroupID 읽음(1145행) | 없음 | 갱신 대상 확인 필요 |
| A-14 | clbTeam 변경 | clbTeam_SelectedIndexChanged | NowGroupID 읽음(1133, 1137행) | 없음 | 갱신 대상 확인 필요 |
| A-15 | F1 spdMain 더블클릭 | spdMain_CellDoubleClick | 머리글 M_ 이면 W_ 표시 전환, D_ 숨김. W_ 이면 D_ 표시 전환 | 없음 | 열 펼침, 접음 |
| A-16 | F1 spdMain 콤보 변경 | spdMain_ComboSelChange | END_CUSTOMER 변경 시 FROM_SITE 콤보, FROM_SITE 변경 시 MEASURE 콤보 다시 채움 | [code=MktFcstEditMeasure] | 행 콤보 목록 갱신 |
| A-17 | F1 spdMain 스크롤 | spdMain_TopChange | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-18 | F1 spdMain 키 입력 | spdMain_KeyUp | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-19 | dsdmPack, dsdmCell Changed | spdMain_Changed | 1771, 1833행 공통코드 조회 | [code=DefaultBucketDay] | 반영 방식 확인 필요 |
| A-20 | 진입점 미연결 | GetBizTypebyDivision(2305행) | 호출 경로 없음 | `SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-21 | P1 this.Load | Form_Load | FindData | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | BOD Item Master 표시 |
| A-22 | P1 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | 조회는 FindButton > FindData. 핸들러 처리 확인 필요 | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | BOD Item Master 재조회 |
| A-23 | P1 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-24 | P2 this.Load | Form_Load | InitControls, FindData > InitSpread > GetSpdTitle | [code=MyDivision], [code=EndCustomerByDivision40], `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 표시 |
| A-25 | P2 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | FindData > InitSpread > GetSpdTitle | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 재조회 |
| A-26 | P2 txtItemID KeyDown | txtItemID_KeyDown | FindButton > FindData | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 재조회. 키 조건 확인 필요 |
| A-27 | P2 clbDivision 변경 | clbDivision_SelectedIndexChanged | GetDivisionbyScmSite | `SSP.SSP0046_GET_SITE_BY_DIVISION` | clbScmSite 갱신 확인 필요 |
| A-28 | P2 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-29 | P2 진입점 미연결 | GetDivision(559), GetTeambyDivision(590), GetEndCustomerbyDivision(604) | 호출 경로 없음 | `SSP.SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-30 | P3 this.Load | Form_Load | InitControls, FindData > InitSpread > GetSpdTitle | [code=MyDivision], `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 표시 |
| A-31 | P3 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | FindData > InitSpread > GetSpdTitle | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 재조회 |
| A-32 | P3 txtProject KeyDown | txtProject_KeyDown | FindButton > FindData | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 재조회. 키 조건 확인 필요 |
| A-33 | P3 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-34 | P3 진입점 미연결 | GetDivision(534), GetTeambyDivision(547), GetEndCustomerbyDivision(561), GetScmSitebyDivision(576) | 호출 경로 없음 | `SSP.SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION`, `SSP.SSP0046__GET_SITE_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-35 | P4 생성 | .ctor | GetTitleSet | `SSP.SSP0046_GET_TITLESET_POPUP` | spdBase, spdUser 채움 |
| A-36 | P4 this.Load | TitleSetForm_Load | ResetWidth(217~218행) 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-37 | P4 크기 변경 | TitleSetForm_SizeChanged | ResetWidth 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-38 | P4 usrButtonList1 | usrButtonList1_UsrButtonList_Click_Detected | SaveTitleSet. COLUMN_NAME, USER_SORT_METHOD_CODE, SUB_TOTAL_FLAG 전송 | `SSP.SSP0046_SET_TITLESET_POPUP` | SCM_MST_TITLESET_USER 저장 |
| A-39 | P4 spdBase 더블클릭 | spdBase_CellDoubleClick | SetTitleSet(290~411행) 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-40 | P4 spdUser 더블클릭 | spdUser_CellDoubleClick | SetTitleSet 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-41 | P4 spdUser 행 끌기 | spdUser_RowDragMove | USER_SELECTABLE_FLAG 읽음(630행) | 없음 | 이동 허용 판정 확인 필요 |
| A-42 | P4 spdUser 행 끌기 끝 | spdUser_RowDragMoveCompleted | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-43 | P4 spdUser 버튼 | spdUser_ButtonClicked | SUB_TOTAL_FLAG 읽음(592행) | 없음 | 확인 필요 |
| A-44 | P4 btnRight Click | btnRight_Click | SetTitleSet 호출 여부 확인 필요 | 없음 | spdBase → spdUser 이동 확인 필요 |
| A-45 | P4 btnLeft Click | btnLeft_Click | SetTitleSet 호출 여부 확인 필요 | 없음 | spdUser → spdBase 이동 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 행 추가 잠금 | siMain.IsLock(SheetName) == true 이면 InsertRow 실행 안 함. 메시지 원문 확인 필요 |
| 필수 머리글 | Division*, FCST Type*, From ( Plant )*, To ( Sales-Site )*, Incoterms*, Trans Mode*, Project Code*, Model*, Measure*, BOD ID*. 저장 전 검증 코드 확인 필요 |
| 메시지 원문 | Fact Pack 에 메시지 원문 없음. 확인 필요 |
| 저장 오류 | SP 오류 처리 방식 확인 필요. SCM_SYS_LOG_BATCH 에 기록함 |

## 7. 권한(C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | InsertButton 재정의 있음 |
| R | FindButton 재정의 있음 |
| U | SaveButton, EditButton 재정의 있음. EditButton 이 `SSP0002_GET_USER_INFO_LIST` 호출함 |
| D | DeleteButton 재정의 사실 없음. 확인 필요 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행 |
| Division | [code=MyDivision] 이 TB_FX_USERGROUPAUTHEXTENTION 참조함 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread, 시트 탭 2개(Pack Biz, Cell Biz) | Wijmo FlexGrid, 탭 2개 |
| 머리글 | 헤더 3행, SetSpreadHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging |
| 날짜 열 | Tag D_, W_, M_ 표시 전환 | 열 visible 토글. Bucket, Sum 체크, 머리글 더블클릭 규칙 같게 구현 |
| 합계 | ColumnFooter Visible=true | columnFooters 합계 행 |
| 조회조건 | UsrCheckedList, UsrMultiLineEditor | Wijmo MultiSelect, 여러 값 입력 |
| 임시 테이블 | `SSP0046_GET_SHIPMENT_REQUEST` #TBL_LOC, #TBLDYNAMIC_* 8종, `SSP0046_SAVE_SHIPMENT_REQUEST` #TBLDYNAMIC_SSP0046_SHPIMENTREQ | Oracle GTT 또는 WITH 절 |
| 문자열 분할 | STRING_SPLIT, UF_FX_STRING_SPLIT, UF_FX_STRING_SPLITFORIN | Oracle 분할 함수로 교체 |
| XML 파라미터 | `SSP0046_GET_SITE_BY_DIVISION`, `SSP0046_GET_TEAM_BY_DIVISION`, `SSP0046_GET_CUSTOMER_BY_DIVISION` 의 VALUE, NODES | XMLTABLE |
| 동적 SQL | DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST 피벗 | 날짜 칸 수가 Oracle 1000칸 한도를 넘는지 확인 필요 |
| 미존재 SP | `SSP0046_GET_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION`, `SSP.SSP0046__GET_SITE_BY_DIVISION` | 진입점 미연결. 이관 제외 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---|---|
| U-01 | 메뉴 위치 |
| U-02 | P4 splMain Orientation, SplitterDistance, Size 와 P1~P4 컨트롤 크기 |
| U-03 | 조회조건 줄별 배치 순서 |
| U-04 | drpPeriod 라벨, 기본 기간 |
| U-05 | lblItemType, layoutControlItem6, layoutControlItem7, chkETC 연결 |
| U-06 | 메인 화면에서 P1~P4 여는 위치 |
| U-07 | 메타 없는 division 8개 메인 그리드 동작 |
| U-08 | spdMain_TopChange, spdMain_KeyUp, P1~P3 spdMain_CellDoubleClick, P4 핸들러 7개 본문 동작 |
| U-09 | Bucket DAILY W_ 열 최종 표시값 |
