# SSP0046 화면 컴포넌트 매핑

## 1. 메인 화면 컨트롤 → React/Wijmo

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division" (LayoutControlItem clbDivision) | 257×20 | Wijmo ComboBox | MyDivision 공통코드 |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 256×20 | Wijmo ComboBox | SSP0046_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY |
| drpPeriod | UsrDateRangePicker | Period 라벨 Text 확인 필요 | 180×20 | Wijmo InputDate 2개 | Enabled=false |
| clbPlantSite | UsrCheckedList | "Plant Site" (lblPlantSite) | 242×21 | Wijmo MultiSelect | 데이터 출처 확인 필요 |
| clbSalesSite | UsrCheckedList | "Sales Site" (lblSalesSite) | 242×21 | Wijmo MultiSelect | 데이터 출처 확인 필요 |
| clbTeam | UsrCheckedList | "Team" (lblTeam) | 306×21 | Wijmo MultiSelect | SelectedIndexChanged 있음 |
| clbCustomer | UsrCheckedList | "End Customer" (lblCustomer) | 247×21 | Wijmo MultiSelect | SelectedIndexChanged 있음 |
| txtProject | UsrMultiLineEditor | "Project" (lblProject) | 255×21 | 여러 값 입력 + 팝업 버튼 | btnProject와 한 쌍 |
| btnProject | UsrButton | 없음 | 39×21 | 아이콘 버튼 | btnProject_Click |
| txtItemId | UsrMultiLineEditor | "Model" (lblModel) | 255×21 | 여러 값 입력 + 팝업 버튼 | btnItemId와 한 쌍 |
| btnItemId | UsrButton | 없음 | 37×21 | 아이콘 버튼 | btnItemId_Click |
| chkSum | UsrCheckBox | "Sum" | 70×21 | 체크박스 | M_, W_ 합계 열 표시 |
| btnMeasure | UsrButton | 없음 | 34×21 | 버튼 | InitSpread 재실행 |
| btnColumn | UsrButton | 없음 | 40×21 | 버튼 | Visible=false |
| lblItemType | LayoutControlItem | "Item Type" | 297×24 | 확인 필요 | 연결 컨트롤 확인 필요 |
| chkETC | UsrCheckBox | 확인 필요 | 확인 필요 | 체크박스 | 소속 파일 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1284×95 | 조회조건 패널 | Dock Top, HidePanel |
| spdMain | FpSpread | 없음 | 1284×479 | Wijmo FlexGrid, 시트 탭 2개 | Dock Fill, Pack Biz, Cell Biz |
| imageList1 | ImageList | 없음 | 없음 | 해당 없음 | 사용처 확인 필요 |

layoutControlItem6(128×25), layoutControlItem7(146×25)의 연결 컨트롤은 props.csv에 없음. 확인 필요.

## 2. 팝업 컨트롤 → React/Wijmo

| 팝업 | 컨트롤 | AS-IS 유형 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| P1 BOD Item | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P1 BOD Item | spdMain | FpSpread | FlexGrid | 시트 BOD Item Master |
| P2 Item | txtItemID | TextBox | 입력 | KeyDown 시 조회 |
| P2 Item | clbDivision | UsrCheckedList | MultiSelect | 변경 시 SSP0046_GET_SITE_BY_DIVISION |
| P2 Item | clbScmSite | UsrCheckedList | MultiSelect | 라벨 lblScmSite Text 확인 필요 |
| P2 Item | txtProject | UsrMultiLineEditor | 여러 값 입력 | 라벨 lblProject Text 확인 필요 |
| P2 Item | clbTeam | UsrCheckedList | MultiSelect | 라벨 Team Text 확인 필요 |
| P2 Item | clbEndCustomer | UsrCheckedList | MultiSelect | EndCustomerByDivision40 공통코드 |
| P2 Item | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P2 Item | spdMain | FpSpread | FlexGrid | 시트 ItemPopup |
| P3 Project | txtProject | TextBox | 입력 | KeyDown 시 조회 |
| P3 Project | clbDivision | UsrCheckedList | MultiSelect | MyDivision 공통코드 |
| P3 Project | clbTeam | UsrCheckedList | MultiSelect | 라벨 Text 확인 필요 |
| P3 Project | clbEndCustomer | UsrCheckedList | MultiSelect | 라벨 Text 확인 필요 |
| P3 Project | clbSalesSite | UsrCheckedList | MultiSelect | 라벨 lblSalesSite Text 확인 필요 |
| P3 Project | btnButtonList | UsrButtonList | 팝업 버튼 영역 | FindData 호출 |
| P3 Project | spdMain | FpSpread | FlexGrid | 시트 ProjectPopup |
| P4 TitleSet | spdBase | FpSpread | FlexGrid 왼쪽 | 시트 0 |
| P4 TitleSet | spdUser | FpSpread | FlexGrid 오른쪽, 행 끌어 옮기기 | 시트 0 |
| P4 TitleSet | btnRight, btnLeft | Button | 이동 버튼 2개 | 좌우 목록 이동 |
| P4 TitleSet | usrButtonList1 | UsrButtonList | 저장 버튼 영역 | SSP0046_SET_TITLESET_POPUP |
| P4 TitleSet | usrButtonList2 | UsrButtonList | 확인 필요 | 이벤트 배선 없음 |
| P4 TitleSet | pnlBottom, pnlCenter, pnlCenterButton | Panel | 레이아웃 영역 | 크기 확인 필요 |
| P4 TitleSet | splMain | SplitContainer | 좌우 분할 영역 | 분할 값 확인 필요 |

## 3. 화면 배치

| 화면 | 영역 | 값 | 비율 |
|---|---|---|---|
| 메인 | 상단 조회조건 usrConditionPanel1 | Dock Top, 1284×95 | 높이 16.6% |
| 메인 | 하단 Grid spdMain | Dock Fill, 1284×479 | 높이 83.4% |
| 메인 | 조회조건 줄 수 | 항목 높이 25, emptySpaceItem8 10×75 | 3줄 |
| P1~P3 | 상단 usrConditionPanel1 Dock Top, 하단 spdMain | 크기 값 props.csv 잘린 구간 | 확인 필요 |
| P4 | splMain Orientation, SplitterDistance, Size | props.csv 잘린 구간 | 확인 필요 |

비율은 95 ÷ (95 + 479), 479 ÷ (95 + 479)로 계산함. 메인 화면에는 SplitContainer가 없음. 조회조건 항목 배치 순서(Location)는 Fact Pack에 없음.

조회조건 LayoutControlItem 폭: Division 303, Bucket 316, Period 236, Plant Site 303, Sales Site 303, Team 359, End Customer 346, Project 316, Model 309, Item Type 297, Sum 61, btnColumn 44, btnProject 43, btnItemId 41, btnMeasure 38.

## 4. 시트별 Grid 컬럼

### 4-1. Pack Biz, Cell Biz (메인 spdMain)

헤더 3행, 메타 SCM_MST_SHEET_COLUMNS + 코드 표시 변경. 두 시트 메타 열 구성 같음.

| COLUMN_NAME | 라벨 원문 | 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 | 40, 81_HG, EE 계열 |
|---|---|---|---|
| DIVISION_ID | Division* | 필수 | 메타 없음 |
| END_CUSTOMER | End Customer | 필수 | 메타 없음 |
| TEAM_NAME_KO | Team | 필수 | 메타 없음 |
| LAST_UPDATED_BY | Requestor | 필수 | 메타 없음 |
| FCST_TYPE | FCST Type* | 기본 | 메타 없음 |
| FROM_SITE | From ( Plant )* | 기본 | 메타 없음 |
| TO_SITE | To ( Sales-Site )* | 기본 | 메타 없음 |
| INCOTERMS | Incoterms* | 기본 | 메타 없음 |
| TR_MODE | Trans Mode* | 기본 | 메타 없음 |
| PROJECT_CODE | Project Code* | 기본 | 메타 없음 |
| ITEM_ID | Model* | 기본 | 메타 없음 |
| NICK_NAME | Nick Name | 기본 | 메타 없음 |
| MEASURE | Measure* | 기본 | 메타 없음 |
| BOD_ID | BOD ID* | 숨김 | 메타 없음 |
| MEASURE_COLOR | MEASUR_COLOR | 숨김 | 메타 없음 |
| SHIP_FROZEN | SSP0046 | 숨김 | 메타 없음 |

- 표시 13열, 숨김 3열
- 날짜 열은 SSP0046_GET_SPREAD_TITLE이 SCM_SYS_CALENDAR_M에서 만듦. Tag 앞글자 D_(일), W_(주), M_(월)
- Bucket별 표시: DAILY = D_, W_ 표시, M_ 은 Sum 체크 따름. WEEKLY = D_ 숨김, W_ 표시, M_ 은 Sum 체크 따름. MONTHLY = D_, W_ 숨김, M_ 표시
- COLUMN_NAME에 "B_" 포함 열(위치 1 이상) 숨김
- DAY_CODE SAT 머리글 Blue, SUN 머리글 Red
- LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 기준 머리글 병합, 병합 묶음마다 "SUM" 머리글 1열
- 머리글 더블클릭 시 M_ → W_ 전환, W_ → D_ 전환
- ColumnFooter 표시(합계 행)
- 콤보 열: FCST_TYPE(FCST_TYPE 공통코드), MEASURE(Measure 또는 MktFcstEditMeasure), FROM_SITE(END_CUSTOMER 선택값 기준)
- SCM_MST_SHEET_MEASURE: Cell Biz 12건, Pack Biz 10건. 81_HD에는 Measure 메타 없음. Measure 이름 목록 확인 필요

### 4-2. ItemPopup (P2 spdMain, 14개 division 같음)

| COLUMN_NAME | 라벨 원문 | 표시 |
|---|---|---|
| DIVISION_NAME | Division | 필수 |
| DEPT_NAME_KO | Team | 필수 |
| END_CUSTOMER | End Customer | 필수 |
| PROJECT_CODE | Project Code | 필수 |
| PROJECT_NAME | Project | 필수 |
| ITEM_ID | Model Code | 필수 |
| ITEM_NAME | Model | 필수 |
| NICK_NAME | Nick Name | 필수 |
| ITEM_TYPE_NAME | Type | 필수 |
| ITEM_CLASS_NAME | Module Type | 필수 |
| SCM_SITE_ID | Sales Site Code | 필수 |
| SITE_DESCRIPTION | Sales Site | 필수 |
| CURRENCY | Currency | 필수 |
| DIVISION_ID | Division Code | 숨김 |
| DEPT_ID | Team Code | 숨김 |
| ITEM_TYPE | Type Code | 숨김 |

### 4-3. ProjectPopup (P3 spdMain, 14개 division 같음)

| COLUMN_NAME | 라벨 원문 | 표시 |
|---|---|---|
| DIVISION_NAME | Division | 필수 |
| DEPT_NAME_KO | Team | 필수 |
| END_CUSTOMER | End Customer | 필수 |
| BIZ_TYPE_NAME | Biz.Type | 필수 |
| PROJECT_CODE | Project Code | 필수 |
| PROJECT_NAME | Project | 필수 |
| PROJECT_OWNER | Owner | 필수 |
| PROJECT_STATUS | Status | 필수 |
| PROJECT_VER_SEQ | Version Seq | 필수 |
| CURRENCY | Currency | 필수 |
| BIZ_TYPE | Biz.Type Code | 숨김 |
| DEPT_ID | Team Code | 숨김 |
| DIVISION_ID | Division Code | 숨김 |

### 4-4. BOD Item Master (P1 spdMain, 코드 하드코딩)

헤더 2행, 머리글 높이 30.

| 줄 | 필드 | 헤더 원문 | 폭 | 표시 | 정렬 |
|---:|---|---|---:|---|---|
| 208 | LOCK | LOCK | 90 | 숨김 | Center |
| 209 | FROM_SITE | FROM_SITE | 110 | 숨김 | Left |
| 210 | FROM_DIVISION_ID | FROM_DIVISION_ID | 110 | 숨김 | Left |
| 211 | FROM_SITE_NAME | From Site | 140 | 표시 | Left |
| 212 | TO_SITE | TO_SITE | 110 | 숨김 | Left |
| 213 | TO_DIVISION_ID | TO_DIVISION_ID | 110 | 숨김 | Left |
| 214 | TO_SITE_NAME | To Site | 140 | 표시 | Left |
| 215 | ITEM_ID | Model | 150 | 표시 | Left |
| 216 | PRIORITY | Priority | 70 | 표시 | Center |
| 217 | BOD_ID | BOD_ID | 110 | 숨김 | Left |
| 218 | FROZEN_YYYYMMDD | FROZEN_YYYYMMDD | 110 | 숨김 | Left |
| 219 | INCOTERMS | Incoterms | 70 | 표시 | Left |
| 220 | TRANSPORT_MODE | Trans Mode | 70 | 표시 | Left |
| 221 | BOD_ITEM_VALID | BOD Item Valid | 60 | 표시 | Center |
| 222~228 | DAYS_MON ~ DAYS_SUN | Mon, Tue, Wed, Thu, Fri, Sat, Sun | 45 | 표시 | Center |
| 229 | LEAD_TIME | L/T(Day) | 90 | 표시 | Right |
| 230 | END_CUSTOMER | END_CUSTOMER | 90 | 숨김 | Right |
| 231 | DEPT_NAME_KO | DEPT_NAME_KO | 90 | 숨김 | Right |

24열 중 표시 15열, 숨김 9열. DAYS_MON부터 7열 위에 "Voyage" 병합 머리글(249행). grid_effective는 숨김 여부를 빼고 24열로 셈.

### 4-5. 시트 0 (P4 spdBase, spdUser)

| 필드 | 헤더 원문 | 179~188행 정의 | 197~206행 정의 |
|---|---|---|---|
| COLUMN_NAME | ColumnName | Text | Text |
| LARGE_CLASS_LABEL_NAME | LargeClass | Text | Text |
| SMALL_CLASS_LABEL_NAME | SmallClass | Text | Text |
| COLUMN_LABEL_NAME | Column \|\| Measure | Text | Text, Locked(208행) |
| SORT_METHOD_CODE | Sort | Text | Text |
| SORT_ORDER_NO | Seq | Num | Num |
| USER_SORT_METHOD_CODE | Sort | Text | Combo, 편집 가능 배경색(209행) |
| SUB_TOTAL_FLAG | Sub Total | Check | Check, 편집 가능 배경색(209행) |
| USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG | Text | Text |

179~188행 정의는 190행에서 시트 전체 Locked=true. 208~209행이 spdUser.Sheets[0]를 읽으므로 197~206행 정의가 spdUser임. 179~188행 대상 Spread는 확인 필요.

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 | 메타 열 생성 | 코드 보정 |
|---|---|---|---|
| Pack Biz | META+코드연결 | CreateSheetHeaderColumn F1 280/284/304행 | SetSpreadHeaderSpan, SetSpreadColumn, CellDoubleClick |
| Cell Biz | META+코드연결 | 같음 | 같음 |
| ItemPopup | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE 결과 | 확인 필요 |
| ProjectPopup | META+코드연결 | SSP0046_GET_COMMON_SPREAD_TITLE_EX 결과 | 확인 필요 |
| BOD Item Master | 코드 하드코딩 전용 | 없음 | AddTextColumn 24개 |
| 0 | 코드 하드코딩 전용 | 없음 | InitSheet 9열 2벌 |

CreateSheetHeaderColumn이 읽는 메타 컬럼: CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, LARGE_CLASS_LABEL_NAME, PROGRAM_ID, SHEET_NAME, SMALL_CLASS_LABEL_NAME, UPPERCASE_APPLY_FLAG, VALID_YN.
