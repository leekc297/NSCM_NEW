# SCP0011 Production Plan 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0011 |
| 화면명 | Production Plan |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미추출) |
| AS-IS 클래스 | SCP0011_ProductionPlan |
| 시트 | Model(spdMain), Line(spdLine) |
| Grid 구성 | 메타(SetSheetHeaderColumn) + 코드 DB 루프(InitSpreadDateColumn) + 코드 표시 변경 |
| 프레임워크 버튼 | FindButton(조회), SaveButton(저장) |

## 2. 화면 레이아웃

분할 근거: props.csv `usrConditionPanel1` Dock Top 1192x97, `splitContainer1` Dock Fill, Orientation Horizontal, Size 1192x552, SplitterDistance 331. controls.csv parent 체인 `this → usrConditionPanel1 → usrLayoutControl2`, `this → splitContainer1 → Panel1(spdMain) / Panel2(spdLine)`. 높이 합계 649(97 + 552) 기준 비율임. Form Size 원문 미추출.

```
this  SCP0011_ProductionPlan "Production Plan"  1192 x 649
+--------------------------------------------------------------------------+
| usrConditionPanel1  Dock Top, HidePanel, 1192x97            (14.9%)      |
|  + usrLayoutControl2  Dock Fill, 1192x97                                 |
|     + layoutControlGroup2  1192x98                                       |
|       [조회조건 영역]                                                    |
|        Division* cboDivision      Operation Group* cboOperationGroup     |
|        Plan-date* cboPlanDate     Plan-type* cboPlanType   Seq* cboPlanSeq|
|        Period* dCalendar          Plant Site clbPlantSite                |
|        Electrode cboElectrode     Material txtItemId [btnItemId]         |
|        Model txtModelId           Nick Name txtNickName                  |
|        Bucket cboBucketType       Sum chkSum   All chkAll                |
|        [btnMeasure]  [btnCal "Calculate"]                                |
|       (컨트롤 좌표 미추출, 줄 배치 순서 확인 필요)                       |
+--------------------------------------------------------------------------+
| splitContainer1  Dock Fill, Orientation Horizontal, 1192x552 (85.1%)     |
|  +-- Panel1  SplitterDistance 331  (분할 안 60.0%, 전체 51.0%) --------+ |
|  |  spdMain  Dock Fill 1192x331  / spdMain_Sheet1 / 시트 Model         | |
|  +-- 분할선 4  (552 - 331 - 217, 0.7%) --------------------------------+ |
|  +-- Panel2  높이 217  (분할 안 39.3%, 전체 33.4%) --------------------+ |
|  |  spdLine  Dock Fill 1192x217  / spdLine_Sheet1 / 시트 Line          | |
|  +---------------------------------------------------------------------+ |
+--------------------------------------------------------------------------+
배치 없음: usrButton1 (parent 없음, 75x23)
팝업: btnItemId(Material 입력), btnMeasure(Measure 선택) 팝업 본문 미추출
좌/우 분할 없음
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top | 해당 없음 | 없음 | 조회조건 접기 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 필수 | CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboOperationGroup | UsrCombo | "Operation Group*" | 확인 필요 | 필수 | CboOperationGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanDate | UsrCombo | "Plan-date*" | SCP0011_GET_LAST_PLAN_VERSION PLAN_START_YYYYMMDD (호출자 확인 필요) | 필수 | CboPlanDate_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanType | UsrCombo | "Plan-type*" | 같은 SP PLAN_TYPE (호출자 확인 필요) | 필수 | CboPlanType_SelectedIndexChanged | Wijmo ComboBox |
| cboPlanSeq | UsrCombo | "Seq*" | 같은 SP PLAN_SEQ (호출자 확인 필요) | 필수 | CboPlanSeq_SelectedIndexChanged | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 확인 필요 | 필수 | 없음 | 기간 InputDate 2개 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| cboElectrode | UsrCheckedList | "Electrode" | 확인 필요 | 선택 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Material" | 빈값 | 선택 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 미추출 | 해당 없음 | 해당 없음 | btnItemId_Click | 버튼 + 입력 팝업 |
| txtModelId | TextBox | "Model" | 빈값 | 선택 | 없음 | InputText |
| txtNickName | TextBox | "Nick Name" | 빈값 | 선택 | 없음 | InputText |
| cboBucketType | UsrCombo | "Bucket" | 확인 필요 | 선택 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | Designer:502 true, DefineProperty:198 false. 확인 필요 | 선택 | chkSum_CheckedChanged | CheckBox |
| chkAll | UsrCheckBox | "All" (컨트롤 Text "ALL") | 확인 필요 | 선택 | 없음. cboBucketType_SelectedIndexChanged 분기 조건 | CheckBox |
| btnMeasure | UsrButton | Text 미추출 | 해당 없음 | 해당 없음 | btnMeasure_Click | 버튼 + Measure 선택 팝업 |
| btnCal | UsrButton | "Calculate" | 해당 없음 | 해당 없음 | btnCal_Click | 버튼 |
| usrButton1 | UsrButton | 없음 | 배치 없음 | 해당 없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 시트 Model | Dock Fill 1192x331 | 해당 없음 | SpdMain_CellDoubleClick, SpdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Designer 시트. 코드 AddSheet 이름 Model | 헤더 3행, 인자 3, 1, 35 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdLine | FpSpread | 시트 Line | Dock Fill 1192x217 | 해당 없음 | spdLine_CellDoubleClick, SpdLine_TopChange, SpdLine_SelectionChanged | Wijmo FlexGrid (편집) |
| spdLine_Sheet1 | SheetView | Designer 시트. 코드 AddSheet 이름 Line | 헤더 3행, 인자 3, 1, 35 | 해당 없음 | dsdmLine.Changed → SpdLine_Changed | FlexGrid 컬럼 정의 |

- LayoutControlItem 17건, EmptySpaceItem 7건, layoutControlGroup2, splitContainer1 은 배치용이라 표에서 뺌

## 4. 그리드 명세

### 4-1. 시트 Model (spdMain)
| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Div | 미추출 | META | 14개 표시 | 확인 필요 |
| DIVISION_NAME | Div | 미추출 | META | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 미추출 | META + 코드 349, 354 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META + 코드 350, 355 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 미추출 | META | 14개 표시 | 확인 필요 |
| OPERATION_ID | OPERATION_ID | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_ID | Plant Site Id | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 미추출 | META | 14개 표시 | 확인 필요 |
| MODEL_ID | Model | 미추출 | META | 14개 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 미추출 | META | 14개 표시 | 확인 필요 |
| ITEM_ID | Material | 미추출 | META | 14개 표시 | 확인 필요 |
| MEASURE_NAME | Measure | 미추출 | META | 14개 표시 | 확인 필요 |
| KEY_IDX | KEY_IDX | 미추출 | META | 숨김 | 확인 필요 |
| FROM_YYYYMMDD | FROM_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| TO_YYYYMMDD | TO_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_TYPE | PLAN_TYPE | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_SEQ | PLAN_SEQ | 미추출 | META | 숨김 | 확인 필요 |
| D_, W_, M_ 날짜 컬럼 | COLUMN_LABEL_NAME | 숫자(AddNumColumn 폭 70) | DB 루프(SCP0009_GET_SHEET_CALENDAR_3SPAN) | Bucket, Sum 규칙 | 확인 필요 |
| B_ 포함 컬럼 | COLUMN_LABEL_NAME | 문자(AddTextColumn 폭 0) | DB 루프 | 숨김 | 확인 필요 |

- 표시 컬럼 수 `_isEE` true 9, false 7
- 컬럼 순서는 SORT_ORDER_NO 기준이며 값 미추출. 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출
- Measure 행 SCM_MST_SHEET_MEASURE MODEL 6행

### 4-2. 시트 Line (spdLine)
| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Div | 미추출 | META | 14개 표시 | 확인 필요 |
| DIVISION_NAME | Div | 미추출 | META | 숨김 | 확인 필요 |
| ORIGIN_DIVISION_ID | Origin Div | 미추출 | META + 코드 414, 419 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META + 코드 415, 420 | `_isEE` true 표시, false 숨김 | 확인 필요 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 숨김 | 확인 필요 |
| OPERATION_GROUP_NAME | Operation Group | 미추출 | META | 14개 표시 | 확인 필요 |
| OPERATION_ID | Operation | 미추출 | META | 14개 표시 | 확인 필요 |
| SCM_SITE_ID | Plant Site Id | 미추출 | META | 숨김 | 확인 필요 |
| SCM_SITE_DESCRIPTION | Plant Site | 미추출 | META | 14개 표시 | 확인 필요 |
| LINE_ID | Line | 미추출 | META | 14개 표시 | 확인 필요 |
| LINE_NAME | Line | 미추출 | META | 숨김 | 확인 필요 |
| MODEL_ID | Model | 미추출 | META | 14개 표시 | 확인 필요 |
| NICK_NAME | Nick Name | 미추출 | META | 14개 표시 | 확인 필요 |
| ITEM_ID | Material | 미추출 | META | 14개 표시 | 확인 필요 |
| MEASURE | Measure | 미추출 | META | 숨김 | 확인 필요 |
| MEASURE_NAME | Measure | 미추출 | META | 14개 표시 | 확인 필요 |
| PLAN_START_YYYYMMDD | PLAN_START_YYYYMMDD | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_TYPE | PLAN_TYPE | 미추출 | META | 숨김 | 확인 필요 |
| PLAN_SEQ | PLAN_SEQ | 미추출 | META | 숨김 | 확인 필요 |
| D_, W_, M_ 날짜 컬럼 | COLUMN_LABEL_NAME | 숫자(AddNumColumn 폭 70) | DB 루프(SCP0009_GET_SHEET_CALENDAR_3SPAN) | Bucket, Sum 규칙 | SCP0011_GET_PLAN_EDIT_INFO 결과 기준. 셀 범위 확인 필요 |
| B_ 포함 컬럼 | COLUMN_LABEL_NAME | 문자(AddTextColumn 폭 0) | DB 루프 | 숨김 | 확인 필요 |

- 표시 컬럼 수 `_isEE` true 11, false 9
- Measure 행 SCM_MST_SHEET_MEASURE LINE 3행

### 4-3. 날짜 컬럼 헤더 (두 시트 같음)
| 헤더 행 | 내용 | 근거 |
|---|---|---|
| 1행 | LARGE_CLASS_LABEL_NAME 병합, 묶음 첫 칸 "SUM"(2행까지 병합) | 477, 478, 505, 506 |
| 2행 | SMALL_CLASS_LABEL_NAME 병합, 묶음 첫 칸 "SUM" | 483, 484, 492, 493, 503, 504 |
| 3행 | COLUMN_LABEL_NAME | 462, 466 |
| 글자색 | DAY_CODE SAT 파랑, SUN 빨강 | 470 |

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | 화면 열기 (this.Load) | Form_Load | InitControls → GetBucketType. CreateSpread → InitSpread → GetSpdTitle | DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | cboBucketType 항목, Model, Line 시트 헤더와 날짜 컬럼 |
| A02 | 화면 열기 (this.Load) | SCP0011_ProductionPlan_Load | 본문 미추출 | 추출 0건 | 확인 필요 |
| A03 | 조회 FindButton | 프레임워크 FindButton | FindData_Model_Parallel → FindData_Line → InitSpread | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1378, 1494), SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL(1425), SCP.SCP0011_GET_PRODUCTION_PLAN_LINE(1639), SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN(3311) | spdMain(Model), spdLine(Line). Model 0행이면 SetSpreadColumn 생략(1538) |
| A04 | 저장 SaveButton | 프레임워크 SaveButton | SaveData_Line → 조회 재실행 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE(2806), 이후 A03 엔드포인트 | 성공 시 재조회. 오류 시 dtErr.Rows[0] ERR_MESSAGE 읽음 |
| A05 | btnCal 클릭 | btnCal_Click | SaveChage_CalData → 조회 재실행 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND(3372), 이후 A03 엔드포인트 | 재계산 뒤 재조회 |
| A06 | spdMain 더블클릭 | SpdMain_CellDoubleClick | FindData_Line, Get_IsEditInfo | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP.SCP0011_GET_PLAN_EDIT_INFO | spdLine 재조회, EditButton, Set_FPOperationColor 가 편집 정보 읽음 |
| A07 | btnMeasure 클릭 | btnMeasure_Click | InitSpread → GetSpdTitle | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 시트 재구성 |
| A08 | cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn(838, 848, 855, 856) | 없음 | D_, W_, M_ 컬럼 표시 전환 |
| A09 | chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(907, 911, 917, 918) | 없음 | M_ 컬럼(DAILY 는 W_ 포함) 표시 전환 |
| A10 | spdLine 값 변경 | SpdLine_Changed | 계산 메서드 관계 확인 필요 | 없음 | 확인 필요 |
| A11 | spdLine 더블클릭 | spdLine_CellDoubleClick | 본문 미추출 | 추출 0건 | 확인 필요 |
| A12 | spdMain 세로 스크롤 | SpdMain_TopChange | 본문 미추출 | 추출 0건 | 두 Grid 동기화 여부 확인 필요 |
| A13 | spdLine 세로 스크롤 | SpdLine_TopChange | 본문 미추출 | 추출 0건 | 확인 필요 |
| A14 | spdLine 선택 변경 | SpdLine_SelectionChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A15 | btnItemId 클릭 | btnItemId_Click | 본문 미추출 | 추출 0건 | txtItemId 반영 여부 확인 필요 |
| A16 | cboDivision 변경 | CboDivision_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A17 | cboOperationGroup 변경 | CboOperationGroup_SelectedIndexChanged | 본문 미추출. SetColumnModelVisible A 표시, P 숨김 연결 여부 확인 필요 | 추출 0건 | 확인 필요 |
| A18 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A19 | cboPlanType 변경 | CboPlanType_SelectedIndexChanged | 본문 미추출 | 추출 0건 | 확인 필요 |
| A20 | cboPlanSeq 변경, 최종 버전 세팅 | CboPlanSeq_SelectedIndexChanged, GetLastPlanVersion(진입점 미연결) | GetLastPlanVersion 이 콤보 3종 이벤트 해제 → 값 세팅 → 재연결 | SCP.SCP0011_GET_LAST_PLAN_VERSION | cboPlanDate, cboPlanType, cboPlanSeq |
| A21 | 진입점 미연결 | FindData_Model | Model 단건 조회, SetSpreadColumn(1250) | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL(1217) | spdMain. 사용 여부 확인 필요 |
| A22 | 진입점 미연결 | GetDivision | 본문 미추출 | SCM.SCM0001_GET_DIVISION(3256) | 반영 컨트롤 확인 필요 |
| A23 | 진입점 미연결 | SetChangedPeriod | code PERIOD_{p:value}, PERIOD2_{p:value} 조회 | biz:CommonData.CommonDataList(3271, 3275) | Rows[0] FROM_VALUE, TO_VALUE. 반영 컨트롤 확인 필요 |

## 6. 검증, 메시지

| 구분 | 내용 |
|---|---|
| 필수 표시 | Division*, Operation Group*, Plan-date*, Plan-type*, Seq*, Period* 6건 |
| 누락 검증 메시지 | 원문 미추출 |
| 저장 오류 | SaveData_Line:2857 dtErr.Rows[0] ERR_MESSAGE 읽음. 표시 방식 확인 필요 |
| Calculate 오류 | 처리 코드 미추출 |
| 편집 차단 | SCP0011_GET_PLAN_EDIT_INFO is_editable, confirm_yn, edit_start_date, date_chk 등 사용. 차단 메시지 미추출 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0011 행 13건. C/R/U/D 값 미추출 |
| R | FindButton 조회 |
| U | SaveButton 저장(SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE), btnCal Calculate(SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND). 버튼 권한 연결 미추출 |
| C, D | 화면 버튼 없음. SAVE SP 안에 SCP_ANL_PRODUCTION_PLAN MERGE, DELETE 있음 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| Grid | FarPoint FpSpread 2개, 헤더 3행 | Wijmo FlexGrid 2개, columnHeaders 3행 병합 |
| 날짜 컬럼 | InitSpreadDateColumn DB 루프 AddNumColumn, AddTextColumn | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과로 컬럼 동적 생성. B_ 컬럼 visible false |
| 표시 전환 | SetSpreadColumn Tag 접두어 D_, W_, M_ | FE 컬럼 visible 전환, API 호출 없음 |
| 주말 색 | ForeColor Blue, Red | 헤더 셀 class 지정 |
| `_isEE` 분기 | 코드 하드코딩 | division 메타 행 분리 또는 공용 판정 함수 선택 필요 |
| 임시테이블 | #TBLDYNAMICPIVOT_SCP0011_01, _02, _03, _NICKITEM, #ISUZU, #JV_ESS_LINE_MAP 등 | Oracle GTT 또는 WITH 절 |
| 동적 SQL | SP_EXECUTESQL, DYNAMIC 피벗 | EXECUTE IMMEDIATE 또는 SYS_REFCURSOR. 피벗 컬럼 1000개 한도 확인 필요 |
| 문자열 분리 | STRING_SPLIT, FN_SCM_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 분리 함수로 변환 |
| 이벤트 해제 | SpdLine_Changed, 콤보 3종 -= / += | 계산 중 플래그로 재진입 차단 |
| 병렬 조회 | FindData_Model_Parallel MODEL 2회 + TITLE_PARAL | 호출 차이 확인 뒤 API 수 결정 |
| 주석 호출 | 1218줄 1건 | 전환 대상 아님 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 컨트롤 좌표, 줄 배치 |
| 3 | btnMeasure, btnItemId Text, usrButton1 용도 |
| 4 | chkSum 초기값 |
| 5 | 메타 컬럼 순서(SORT_ORDER_NO), 컬럼 타입 |
| 6 | Model, Line 편집 가능 컬럼과 셀 범위 |
| 7 | `_isEE` 결정 조건 |
| 8 | 핸들러 11종 본문(A02, A10~A19) |
| 9 | 진입점 미연결 4개 메서드 호출자 |
| 10 | Model, Line 연결 키 |
