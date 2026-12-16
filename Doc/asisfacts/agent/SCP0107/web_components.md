# SCP0107 React/Wijmo 컴포넌트 매핑

## 1. 컨트롤 매핑 (메인 SCP0107_CAPA_TEEP_Report)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboVersion | UsrCombo | "Plan Month" (Division1) | 126×20 | Wijmo ComboBox | SelectedIndexChanged 있음 |
| cboVersionSeq | UsrCombo | "Version" (VersionSeq) | 87×20 | Wijmo ComboBox | SelectedIndexChanged 있음 |
| txtPlanType | TextBox | PlanType Text 미기재 | 37×21 | 읽기 전용 입력칸 | Enabled false |
| clbDivision | UsrCheckedList | Division Text 미기재 | 148×21 | Wijmo MultiSelect | getDivision:203 GetCheckedListValue |
| clbSite | UsrCheckedList | "Site" | 166×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbPlant | UsrCheckedList | "Plant" | 160×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbFactory | UsrCheckedList | "Building" | 246×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbLine | UsrCheckedList | "Line" | 265×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbOperation | UsrCheckedList | "Operation" | 133×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133×21 | Wijmo MultiSelect | 이벤트 배선 없음 |
| rgrpDivisionType | RadioGroup | lciDivisionType Text 미기재 | 292×24 | 라디오 그룹 | 항목 값 확인 필요 |
| btnColumn | UsrButton | layoutControlItem1 Text "layoutControlItem1", 버튼 Text 미기재 | 300×32(항목) | 버튼 | 머리글 갱신 호출 |
| spdMain | FpSpread | | | Wijmo FlexGrid | 시트 탭 _SHEETS 키별 |
| usrConditionPanel1 | UsrConditionPanel | | 1346×110 | 조회조건 영역 | HidePanel 유형 |

## 2. 컨트롤 매핑 (팝업 SCP0107_CAPAReportPopup)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| 폼 | Form | "CAPA Column Setting" | 600×400 | 모달 팝업 | InitControl:124 |
| spdBase | FpSpread | | 187×94 | Wijmo FlexGrid (좌측 원본 목록) | splMain.Panel1 |
| spdUser | FpSpread | | 181×94 | Wijmo FlexGrid (우측 선택 목록) | splMain.Panel2 |
| btnRight | Button | Text 미기재 | 40×26 | 이동 버튼 | pnlCenterButton |
| btnLeft | Button | Text 미기재 | 40×26 | 이동 버튼 | pnlCenterButton |
| usrButtonList1 | UsrButtonList | | 195×28 | 하단 버튼 영역(우측) | Dock Right |
| usrButtonList2 | UsrButtonList | | 188×28 | 없음 | Visible false |

## 3. 화면 배치

### 메인
- usrConditionPanel1 Dock Top, 높이 110. 아래 spdMain 배치
- spdMain Dock 값은 props.csv 778줄에서 잘려 확인 필요
- 조회조건 행 구성(LayoutControlItem 폭): Division 300, Plan Month 300, Version 155, PlanType 45, Site 300, Plant 300, Building 200, Line 250, Operation 200, Line Type 200, DivisionType 300, btnColumn 300
- usrLayoutControl1, layoutControlGroup1(657×184)은 parent 미기재. 화면 표시 여부 확인 필요

### 팝업
- splMain Orientation 은 props.csv 미기재. WinForms 기본값 Vertical 기준 좌/우 분할임
- 디자이너 값: 폭 509 중 SplitterDistance 217, 좌측 42.6%
- 실행 값: InitControl:127, 128 에 `this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth))`, `this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2)` 2개 식이 있음. iSplitter 값 확인 필요
- ResetWidth:377 은 `this.Width / 2 - iWidth2` 로 다시 계산함
- 우측 패널 안 pnlCenter(폭 42) Dock Left, 그 안 btnRight, btnLeft
- pnlBottom Dock Bottom, 높이 28

## 4. 시트별 Grid 컬럼 (grid_effective 기준)

### ASSEMBLY (표시 17, 숨김 8)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| ELTR_LN_TP_CD | Line Type | 필수 |
| MEASURE_NAME | Level 2 | 필수 |
| OPERATION_NAME | Operation Name | 필수 |
| BASE_QTY | Base | 기본 |
| BIZ_QTY | BP | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| LINE_NAME | Line Name | 기본 |
| MEASURE | Level 2 | 기본 |
| MEASURE_GROUP | Level 1 | 기본 |
| MEASURE_GROUP_NAME | Level 1 | 기본 |
| OPERATION_ID | Operation | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| PRE_QTY | RP | 기본 |
| SITE_NAME | Site Name | 기본 |
| FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ | Building, Line, Plant, Site, SORT_ORDER_NO, SORT_ORDER_NO_GR, Ver, Seq | 숨김 |

### ELTR (표시 16, 숨김 9)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| MEASURE_NAME | Level 2 | 필수 |
| OPERATION_NAME | Operation Name | 기본 |
| BASE_QTY, BIZ_QTY, COMPANY_ID, DIVISION_ID, FACTORY_NAME, LINE_NAME, MEASURE, MEASURE_GROUP, MEASURE_GROUP_NAME, OPERATION_ID, PFRSLT_QTY, PLANT_NAME, PRE_QTY, SITE_NAME | ASSEMBLY 와 같은 라벨 | 기본 |
| ELTR_LN_TP_CD | LineType | 숨김 |
| FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ | ASSEMBLY 와 같은 라벨 | 숨김 |

- 두 시트 MEASURE 행 28건씩(SCM_MST_SHEET_MEASURE)
- division 14종 표시 차이 없음
- 날짜 컬럼은 SP 가 만듦(메타에 없음). SP 실행 대조 차이 840건(grid_diff.csv)
- 머리글 3행, MergeKeyColumns 가 같은 라벨 이웃 컬럼을 병합함

### SpdBase (팝업, 코드 하드코딩)

| 컬럼 | 헤더 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME | ColumnName | 80 | 숨김(bVisible false) |
| COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | 표시 |

### SpdUser (팝업, 코드 하드코딩)

| 컬럼 | 헤더 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME | COLUMN_NAME | 80 | 숨김(bVisible false) |
| COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | 표시 |

- grid_effective 는 SpdBase, SpdUser 표시 2컬럼으로 집계함. 코드 인자 기준 표시 1컬럼이라 확인 필요

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 (파서) | 실제 연결 근거 |
|---|---|---|
| ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | SetQueryInfoGet:1598 SP 패턴 후보와 이름 일치. _SHEETS 키 확인 필요 |
| ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 같은 근거. _SHEETS 키 확인 필요 |
| SpdBase | 코드 하드코딩 전용(메타 없음) | CreateSpread:133 |
| SpdUser | 코드 하드코딩 전용(메타 없음) | CreateSpread:137 |
