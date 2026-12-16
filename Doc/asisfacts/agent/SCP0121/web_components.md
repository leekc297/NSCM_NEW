# SCP0121 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

### 1-1. SCP0121_PlanGroupMaster (메인)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem Division, Text 미추출) | Wijmo ComboBox | 단일 선택, SelectedIndexChanged 있음 |
| clbPlant | UsrCheckedList2 | "Plant" | Wijmo MultiSelect | 다중 선택 |
| clbBuilding | UsrCheckedList2 | "Building" | Wijmo MultiSelect | 다중 선택 |
| clbOperation | UsrCheckedList2 | 확인 필요 (props 잘림) | Wijmo MultiSelect | 다중 선택 |
| clbLine | UsrCheckedList2 | "Line" | Wijmo MultiSelect | 다중 선택, SelectedIndexChanged 없음 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | Wijmo MultiSelect | 다중 선택 |
| btnPlanGroupReg | UsrButton | " Plan Group Reg." | Button | Plan Group Info 팝업 진입 후보 |
| spdMain | FpSpread | 시트 Plan Group Master | Wijmo FlexGrid | 붙여넣기 시 Plan Group NAME → CODE 변환 |
| usrConditionPanel1 | UsrConditionPanel | HidePanel | 조회조건 영역 | Dock Top |
| imageList1 | ImageList | - | 미사용 여부 확인 필요 | |

### 1-2. SCP0121_PlanGroupInfoPopup ("Plan Group Info")

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| lblDivision | Label | 생성자 인자 pDiVTxt | 읽기 전용 텍스트 | 메인에서 넘긴 Division 표시 |
| btnButtonList | UsrButtonList | 버튼 목록 확인 필요 | 버튼 영역 | 저장 경로 SaveButton > SaveData |
| spdMain | FpSpread | 시트 PlanGroupInfoPopup | Wijmo FlexGrid | 편집 Grid, CellDoubleClick 있음 |
| usrConditionPanel1 | UsrConditionPanel | HidePanel | 상단 영역 | Dock Top |

### 1-3. SCP0121_OwnerPopup ("Multi Owner Set")

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| usrLabel1 | UsrLabel | "User ID(Name) :" | 라벨 | |
| txtSearch | UsrTextBox | - | Wijmo InputText 또는 input | 검색어 |
| btnButtonList | UsrButtonList | 버튼 목록 확인 필요 | 버튼 영역 | GetOwnerData 조회 |
| spdBase | FpSpread | 시트 Owner Base | Wijmo FlexGrid | 후보 사용자 목록 |
| spdUser | FpSpread | 시트 Owner User | Wijmo FlexGrid | 선택 사용자 목록, 행 드래그 이동 있음 |
| btnRight | Button | 확인 필요 | Button | Base → User 이동 후보 |
| btnLeft | Button | 확인 필요 | Button | User → Base 이동 후보 |
| usrButtonList1 | UsrButtonList | 버튼 목록 확인 필요 | 하단 버튼 영역 | Dock Right |
| usrButtonList2 | UsrButtonList | - | 구현 제외 후보 | Visible false |

## 2. 화면 배치

| 폼 | 영역 | AS-IS 값 | 분할 |
|---|---|---|---|
| PlanGroupMaster | usrConditionPanel1 | Dock Top, Size 1093x65 | 상단 조회조건 65px |
| PlanGroupMaster | spdMain | 확인 필요 (props 잘림) | 하단 Grid |
| PlanGroupInfoPopup | usrConditionPanel1 | Dock Top, Size 1350x102 | 상 102 : 하 509 (16.7% : 83.3%) |
| PlanGroupInfoPopup | spdMain | Dock Fill, Size 1350x509 | |
| OwnerPopup | 폼 | InitControl:184 Size 850x400 | |
| OwnerPopup | pnlSearch | Dock Top, 687x35 | 상단 검색 |
| OwnerPopup | pnlBottom | Dock Bottom, 509x28 | 하단 버튼 |
| OwnerPopup | splMain | Dock Fill, Orientation 설정 없음, Designer SplitterDistance 217 / 폭 509 | 좌/우 분할, Designer 기준 좌 42.6% |
| OwnerPopup | splMain 실행 시 | InitControl:188~189 `this.Width / iSplitter - ...`, ResetWidth:256 `this.Width / 2 - iWidth2` | iSplitter 값 확인 필요, ResetWidth 기준 좌우 반분 |
| OwnerPopup | pnlCenter | splMain.Panel2 안 Dock Left, 42px | 좌 Grid 와 우 Grid 사이 이동 버튼 열 |

## 3. 시트별 Grid 컬럼

### 3-1. Plan Group Master

메타 SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumnSCP@SetSpreadInit:306. 14개 division 11개 컬럼 기본 표시, 선택 컬럼 0개.

| No | COLUMN_NAME | 라벨 | 출처 |
|---:|---|---|---|
| 1 | DIVISION_ID | Div. | META |
| 2 | FACTORY_ID | BLD ID | META |
| 3 | FACTORY_NAME | BLD Name | META |
| 4 | LINE_ID | Line ID | META |
| 5 | LINE_NAME | Line Name | META |
| 6 | OPERATION_ID | Operation ID | META |
| 7 | OPMZ_PLAN_GR_ID | Plan Group | META |
| 8 | OPMZ_PLAN_GR_ITEM_ID | Model | META |
| 9 | PLANT_ID | Plant | META |
| 10 | PRE_PLAN_GR_ID | Pre_Plan Group | META |
| 11 | PRE_PLAN_GR_ITEM_ID | Pre_Model | META |

- 순서는 grid_effective.csv 알파벳 순임. 표시 순서는 메타 SORT_ORDER_NO 확인 필요
- 코드 변경: Designer 566~569 헤더 스타일만 있음. 컬럼 추가, 숨김 없음

### 3-2. PlanGroupInfoPopup

메타 SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumn@InitSpread:155. 14개 division 8개 컬럼 기본 표시, 선택 컬럼 0개.

| No | COLUMN_NAME | 라벨 | 출처 |
|---:|---|---|---|
| 1 | CREATED_BY | Create User | META |
| 2 | OPMZ_PLAN_GR_DESC | Desc. | META |
| 3 | OPMZ_PLAN_GR_ID | Plan Group ID | META |
| 4 | OPMZ_PLAN_GR_NAME | Plan Group Name* | META |
| 5 | OPMZ_TGT_DIVS_CD | Type* | META |
| 6 | OWNER | Owner* | META |
| 7 | OWNER_NAME | Owner Name | META |
| 8 | VALID_YN | Valid* | META |

- 라벨 끝 * 4건 (Plan Group Name, Type, Owner, Valid) 원문 그대로임. 필수 입력 검증 위치 확인 필요
- 코드 변경: Designer 269~272 헤더 스타일만 있음

### 3-3. Owner Base, Owner User

- CreateSheetHeaderColumn@InitSpread:169 이 DMF0000_GET_COMMON_SPREAD_TITLE 결과로 컬럼 생성함
- SCP0121 메타 행 없음. 컬럼 목록 확인 필요
- 코드에서 참조하는 컬럼 키: UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN (SetTitleSet 420~425), SUB_TOTAL_FLAG (521줄)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Plan Group Master | META+코드연결 | AddSheet:279, ChangeSheet:282, 403, ChangeActiveSheet:292, 335 |
| PlanGroupInfoPopup | META+코드연결 | AddSheet:141, InitSheet:150 |
| Owner Base | 코드 생성, 컬럼은 DMF0000 결과 | AddSheet:152 |
| Owner User | 코드 생성, 컬럼은 DMF0000 결과 | AddSheet:155, ChangeSheet:158 |
