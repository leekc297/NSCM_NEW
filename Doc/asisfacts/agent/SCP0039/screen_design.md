# SCP0039 Validation Master 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0039 |
| 화면명 | Validation Master. 폼 Text 원문 "SCP0039_ValidationMaster" |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 화면 유형 | 조회 전용. 저장, 삭제 호출 0건 |
| 그리드 | 왼쪽 spdMain 1개 시트, 오른쪽 spdProjectRouteInfo 동적 시트 |
| 그리드 구성 방식 | 메타(SCM_MST_SHEET_COLUMNS) + 코드 DB 루프 + 코드 표시 변경 |

## 2. 화면 레이아웃

분할 트리(controls.csv parent, props.csv Dock, Size, SplitterDistance 기준)

```
this (SCP0039_ValidationMaster)
├─ usrConditionPanel1   Dock Top, 1093x41, UsrPanelType HidePanel        높이 41/574 = 7.1%
│  └─ usrLayoutControl2 Dock Fill, 1093x41, layoutControlGroup2 1093x49
│     ├─ Division       208x29 → cboDivision 160x20
│     ├─ lciPlanGroup   222x29 → clbPlanGroup 154x21
│     ├─ lblModel       289x29 → txtItemId 170x21
│     ├─ lciBtnItem      34x29 → btnItemId 30x25
│     ├─ emptySpaceItem1 196x29, emptySpaceItem2 10x29, emptySpaceItem3 10x29
│     └─ lciBtnSearch   100x24 → btnSearch 100x25
└─ splitContainer1      Dock Fill, 1093x533, SplitterDistance 400        높이 533/574 = 92.9%
   │                    Orientation 미지정 → WinForms 기본값 Vertical(좌/우)
   ├─ Panel1 (좌) spdMain             Dock Fill, 400x533   400/1093 = 36.6%
   └─ Panel2 (우) spdProjectRouteInfo Dock Fill, 689x533   689/1093 = 63.0%
       (400 + 689 = 1089, 나머지 4 = 분할선)

parent 없음: usrLayoutControl1 (Dock Fill, 657x184, layoutControlGroup1 657x184) 배치 위치 확인 필요
```

와이어프레임(조회조건 항목 순서는 Location 값 미추출이라 Designer 선언 순서로 그림. 순서 확인 필요)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Division ▼ cboDivision] [Plan Group ☑ clbPlanGroup] [Model / Nickname txtItemId][btnItemId] ... [Search] │  조회조건 41
├────────────────────────┬─────────────────────────────────────────────────────┤
│ spdMain                │ spdProjectRouteInfo                                 │
│ 시트: Validation Info  │ 시트: Validation Info 행의 VALIDATION_TYPE 값마다 1개 │
│ VALIDATION_TYPE, COUNT │ 메타 후보 16개: BOD, BOD / BOD Item, BOM, ...       │
│ QUERY, OPEN ...        │                                                     │
│ 36.6%                  │ 63.0%                                               │
└────────────────────────┴─────────────────────────────────────────────────────┘
```

| 영역 | 구성 |
|---|---|
| 조회조건 | cboDivision, clbPlanGroup, txtItemId |
| 버튼 | btnItemId, btnSearch, 프레임워크 조회 버튼(FindButton) |
| 그리드 | spdMain(Validation Info), spdProjectRouteInfo(동적 시트) |
| 팝업 | btnItemId 클릭 시 팝업 여부 확인 필요. IsPopup 으로 화면이 팝업으로 열리는 경로 있음(SetVisibleSheetColumns:469~471) |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | Text 미추출 | Dock Fill, 657x184 | 해당 없음 | 없음 | 배치 위치 확인 후 결정 |
| usrConditionPanel1 | UsrConditionPanel | Text 미추출 | Dock Top, 1093x41, HidePanel | 해당 없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill, 1093x41 | 해당 없음 | 없음 | 조회조건 행 배치 |
| cboDivision | UsrCombo | LayoutControlItem Division Text 미추출, 확인 필요 | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" (lciPlanGroup) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlanGroup_SelectedIndexChanged | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model / Nickname" (lblModel) | 빈 값. 확인 필요 | 확인 필요 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 없음 | 30x25 | 해당 없음 | Click → btnItemId_Click_1 | 아이콘 버튼 |
| btnSearch | UsrButton | "Search" | 100x25 | 해당 없음 | Click → BtnSearch_Click | 조회 버튼 |
| spdMain | FpSpread | 없음 | Panel1, Dock Fill | 해당 없음 | CellClick → SpdMain_CellClick | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음. 코드가 Validation Info 시트를 추가함 |
| spdProjectRouteInfo | FpSpread | 없음 | Panel2, Dock Fill | 해당 없음 | 없음 | Wijmo FlexGrid + 탭 |
| spdUserInfo_Sheet1 | SheetView | 없음 | Designer 기본 시트. 소속 FpSpread 확인 필요 | 해당 없음 | 없음 | 없음 |
| splitContainer1 | SplitContainer | 없음 | Dock Fill, SplitterDistance 400 | 해당 없음 | 없음 | 좌/우 분할 영역 |
| this | Form | "SCP0039_ValidationMaster" | 없음 | 해당 없음 | Load → Form_Load, FormClosing → SCP0039_ValidationMaster_FormClosing | 화면 컴포넌트 |

- emptySpaceItem2, emptySpaceItem3 Text 원문 "emptySpaceItem1". 여백 항목임
- 조회조건 활성 변경: InitControls:214, 215(Division, lciPlanGroup false), 223, 224(true). SpdMain_CellClick:1011~1014(cboDivision, clbPlanGroup, txtItemId, btnItemId true), 1027, 1032, 1036, 1037(false)

## 4. 그리드 명세

공통 사항

| 항목 | 내용 |
|---|---|
| 출처 | SCM_MST_SHEET_COLUMNS 183행(META). 코드 변경은 Validation Info 표시 변경 6건, SetCalendar 월 컬럼 1건 |
| 타입 | 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출. 확인 필요 |
| 편집 | 저장 호출 0건이라 편집 값 반영 경로 없음. 메타 편집 속성 미추출 |
| division별 표시 | 14개 division 같음. 아래 표시 열은 14개 공통 값 |
| 헤더 스타일 | Designer:424~427, 475~478 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| 컬럼 순서 | 메타 정렬 컬럼 미추출. 아래는 컬럼명 순 |

### 4-1. Validation Info (spdMain, META+코드연결)

| 컬럼 | 헤더 | 출처 | 메타 표시 | 일반 화면 | IsPopup |
|---|---|---|---|---|---|
| VALIDATION_TYPE | Validation Type | META | 기본 | 표시 | 표시 |
| COUNT | Count | META | 기본 | 표시 | 표시 |
| IMPACT | Impact | META + 코드 | 기본 | 숨김, 너비 0 (463) | 표시, 너비 70 (469) |
| QUERY | Action | META + 코드 | 기본 | 표시, 너비 70 (464) | 숨김, 너비 0 (470) |
| OPEN | Action | META + 코드 | 기본 | 표시, 너비 70 (465) | 숨김, 너비 0 (471) |
| SHEET_NAME | SHEET_NAME | META | 기본 | 표시 | 표시 |
| PROGRAM_ID | PROGRAM_ID | META | 기본 | 표시 | 표시 |
| PROCEDURE_NAME | PROCEDURE_NAME | META | 기본 | 표시 | 표시 |
| CONSTRAINTS01 | CONSTRAINTS01 | META | 기본 | 표시 | 표시 |
| ACTION | Action | META | 숨김 | 숨김 | 숨김 |

- 표시 컬럼 수: 메타 9개, 일반 화면 8개, IsPopup 7개

### 4-2. spdProjectRouteInfo 동적 시트 (메타 정의만, 정적 파서 기준 코드 미참조)

시트 이름은 InsertBaseRow:876 에서 VALIDATION_TYPE 값으로 정함. 아래 16개 시트와 VALIDATION_TYPE 값 대응 확인 필요. SetCalendar:1264 월 숫자 컬럼(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, HARDCODED 아닌 DB 루프)이 붙는 시트 확인 필요.

BOD (표시 0, 숨김 12)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| CUSTOMER | Customer | META | 숨김 |
| DIVISION_ID | Division | META | 숨김 |
| FROM_CITY | From City | META | 숨김 |
| FROM_SITE_CODE | From Site | META | 숨김 |
| INCOTERMS | Incoterms | META | 숨김 |
| PRIORITY | Priority | META | 숨김 |
| ROUTE_CNT | Route Count | META | 숨김 |
| SAFETY_STOCK | Safety Stock | META | 숨김 |
| TO_CITY | To City | META | 숨김 |
| TO_SITE_CODE | To Site | META | 숨김 |
| TRANSPORT_MODE | Trans Mode | META | 숨김 |
| VMI_YN | To Site VMI | META | 숨김 |

BOD / BOD Item (표시 10)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |

BOM (표시 10, 숨김 3)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| PROJECT_OPERATION | PROJECT | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |
| SCM_SITE_NAME | Sales Site | META | 숨김 |

Capa : Line Assign, Capa : Tact Time, Outsourcing Capacity [40], Project Route (Elec), Tact Time(OSP) [82], PJT ROUTE (ELEC) (컬럼, 헤더 같음)

| 컬럼 | 헤더 | 출처 | 5개 시트 표시 | PJT ROUTE (ELEC) 표시 |
|---|---|---|---|---|
| DIVISION_ID | Division | META | 기본 | 숨김 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 | 숨김 |
| ITEM_ID | Model | META | 기본 | 숨김 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 | 숨김 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 | 숨김 |
| NICK_NAME | Nick Name | META | 기본 | 숨김 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 | 숨김 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 | 숨김 |
| QTY | QTY | META | 기본 | 숨김 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 | 숨김 |

CAPA : Yield (Formation) (표시 11)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| FROM_UI | FROM UI | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |
| YIELD | YIELD (INPUT DATA) | META | 기본 |

INTRANSIT INVENTORY (표시 15)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| BOD_ID | BOD | META | 기본 |
| DELIVERY_QTY | QTY | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| EXFACTORY_DATE | Ex-Factory Date | META | 기본 |
| F_DEST_ETA_DATE | Incoterms    F.Dest Date(ETA) | META | 기본 |
| INCOTERMS | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CD | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_SITE | PLANT SITE | META | 기본 |
| RESULT_TYPE | RESULT TYPE | META | 기본 |
| SALES_SITE | SALES SITE | META | 기본 |
| SHIPMENT_NO | Shipment No | META | 기본 |

Line Assign (표시 12)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| CATEGORY | Category | META | 기본 |
| CHILD_ITEM_ID | Child Item | META | 기본 |
| COMPANY_ID | Company | META | 기본 |
| DESCRIPTION | Description | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| ITEM_ID | Material | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| OPERATION_ID | Operation ID | META | 기본 |
| PLANT_ID | Plant | META | 기본 |
| PROJECT_CODE | Project Code | META | 기본 |
| SHOP_GROUP_ID | Group | META | 기본 |
| SITE_ID | Site | META | 기본 |

Plan Group (표시 9)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | PLAN_GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 |

Project Route (표시 10, 숨김 4)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 |
| ITEM_ID | Model | META | 숨김 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| MODEL_ID | Model | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 |
| SCM_SITE_NAME | Sales Site | META | 숨김 |

Stock OSP (표시 10. DIVISION_ID 외 헤더는 컬럼명과 같음)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| SCM_SITE_ID | SCM_SITE_ID | META | 기본 |
| SITE_DESCRIPTION | SITE_DESCRIPTION | META | 기본 |
| W-1_ITEM_COUNT | W-1_ITEM_COUNT | META | 기본 |
| W-2_ITEM_COUNT | W-2_ITEM_COUNT | META | 기본 |
| W-3_ITEM_COUNT | W-3_ITEM_COUNT | META | 기본 |
| W-4_ITEM_COUNT | W-4_ITEM_COUNT | META | 기본 |
| W0 | W0 | META | 기본 |
| W0_ITEM_COUNT | W0_ITEM_COUNT | META | 기본 |
| W0_LAST_UPDATE_DATE | W0_LAST_UPDATE_DATE | META | 기본 |

Tact Time (표시 7)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| BOM_MIN_DUE_DATE | Due Date | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MODEL_SITE | Model Site | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| OPERATION_NAME | Operation | META | 기본 |
| PLANT_SITE_NAME | Plant Site | META | 기본 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load (.ctor:146, 161) | CreateSpread:269 Validation Info 시트 생성. 조회 4건 호출 시점 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL`, `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT], `biz:CommonData.CommonDataList` [code=CalendarMonth] (호출 경로 확인 필요) | spdMain Validation Info 행, spdProjectRouteInfo 시트(InsertBaseRow:876), 월 컬럼(SetCalendar:1264) |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| clbPlanGroup 변경 | ClbPlanGroup_SelectedIndexChanged | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| btnItemId 클릭 | btnItemId_Click_1 | txtItemId.Text = sItemId (1333) | 없음 | txtItemId |
| btnSearch 클릭 | BtnSearch_Click | FindDataAll:556 → FindData:623 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | ds.Tables.Count > 0 이면 ChangeSheet:648, ChangeActiveSheet:649 |
| 프레임워크 조회 버튼 | FindButton | FindDataAll:556 → FindData:623 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | btnSearch 와 같음 |
| spdMain QUERY 셀 클릭 | SpdMain_CellClick | FindData 호출(990). 분기 대응 확인 필요 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | 해당 시트 결과 표시 |
| spdMain OPEN 셀 클릭 | SpdMain_CellClick | GoPage:1144 메뉴 권한 조회. 분기 대응 확인 필요 | `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | PROGRAM_ID 화면 이동 여부 확인 필요 |
| spdMain 그 외 셀 클릭 | SpdMain_CellClick | ChangeSheet:1000, ChangeActiveSheet:1001 | 없음 | spdProjectRouteInfo 활성 시트 = VALIDATION_TYPE |
| 화면 닫기 | SCP0039_ValidationMaster_FormClosing | 본문 확인 필요 | 없음 | 확인 필요 |

- btnItemId_Click(1307줄)도 txtItemId.Text 에 sItemId 를 넣지만 이벤트 연결 0건임

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 검증 | 코드 미추출. 확인 필요 |
| 결과 0건 처리 | ds.Tables.Count > 0 이 아니면 시트 전환 안 함(FindData:648). 메시지 출력 여부 확인 필요 |
| 오류 메시지 | 메시지 원문 미추출. 확인 필요 |
| 메시지 메타 | SCM_ADM_MSG 사용 여부 미확인 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| R | FindData, GetSearchInfo, getLookupMasterValidation, SetCalendar 조회 호출 |
| C, U, D | 호출 0건 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth SCP0039 9행. 그룹별 값 미확인 |
| 화면 이동 권한 | GoPage:1144 `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---|---|---|
| 1 | spdMain FarPoint 시트 Validation Info | Wijmo FlexGrid 1개. 메타 SCM_MST_SHEET_COLUMNS 헤더 사용 |
| 2 | spdProjectRouteInfo 시트를 VALIDATION_TYPE 값마다 AddSheet | 탭 + FlexGrid. 탭 목록은 Validation Info 행에서 만듦 |
| 3 | 프로시저명을 화면에서 pProcedureNm 로 넘겨 실행 | BE 가 SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 허용 목록 안에서만 실행 |
| 4 | SCP0121_GET_SEARCH_INFO 가 MSSQL 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 사용 | Oracle 19c 에 # 임시 테이블 문법 없음. WITH 절 또는 GTT 로 변환 |
| 5 | UP_FX_GetCommonDataList 가 FN_MULTY_TIME 사용 | Oracle 함수 변환 여부 확인 필요 |
| 6 | IsPopup 표시 분기(IMPACT, QUERY, OPEN) | 팝업 모드 prop 으로 컬럼 표시 전환 |
| 7 | QUERY, OPEN 헤더가 같은 "Action" | 셀 버튼 컬럼 2개. 헤더 원문 유지 |
| 8 | SetCalendar:1264 월 컬럼 동적 추가 | FlexGrid 컬럼 동적 생성. 대상 시트 확정 후 반영 |
| 9 | 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red | 공용 그리드 기본 스타일 사용 |
| 10 | 좌/우 400:689 | 분할 비율 36.6% : 63.0% |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | cboDivision 라벨 원문(Division LayoutControlItem Text) |
| 2 | 조회조건 항목 화면 순서(Location 미추출) |
| 3 | usrLayoutControl1 배치 위치, spdUserInfo_Sheet1 소속 그리드 |
| 4 | QUERY, OPEN 클릭과 FindData, GoPage 대응 |
| 5 | VALIDATION_TYPE 값과 메타 16개 시트 대응. BOD, PJT ROUTE (ELEC) 표시 컬럼 0개 시트 사용 여부 |
| 6 | Outsourcing Capacity [40], Tact Time(OSP) [82] 시트가 division 40, 82 에서만 생기는지 |
| 7 | 월 컬럼 대상 시트 |
| 8 | Form_Load 2회 등록 실행 횟수 |
| 9 | 메뉴 위치 |
