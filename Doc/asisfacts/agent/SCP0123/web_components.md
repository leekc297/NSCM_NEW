# SCP0123 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

### 1-1. 메인 폼 SCP0123_PlanControl

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division | 175x20 | Wijmo ComboBox | 변경 시 cboDivision_SelectedIndexChanged |
| cboPlanGroup | UsrComboBox | Plan Group | 163x20 | Wijmo ComboBox | 변경 시 CboPlanGroup_SelectedIndexChanged |
| cboPlanDate | UsrCombo | Plan Date | 163x20 | Wijmo ComboBox | 변경 시 CboPlanDate_SelectedIndexChanged |
| dpPlanDate_Days | UsrDatePicker | Plan Date | 91x20 | Wijmo InputDate | 기본값 오늘 날짜 (RefreshPlanDate:230) |
| spdMain | FpSpread | 시트 Plan Control | 1192x341 | Wijmo FlexGrid | CellClick, CellDoubleClick, ComboSelChange, KeyPress |
| spdSub | FpSpread | 시트 Status | 1192x265 | Wijmo FlexGrid | 이벤트 배선 없음 |
| timerStatus | Timer | 없음 | | 주기 조회 (setInterval) | Tick 시 CheckEngineStatus, Interval 확인 필요 |
| imageList1 | ImageList | 없음 | | 아이콘 자원 | 사용처 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1192x39 | 조회조건 영역 | HidePanel |
| splitContainer1 | SplitContainer | 없음 | 1192x649 | 상하 분할 레이아웃 | 2장 참조 |

- GetCheckedListValue(CODE) 호출 8곳. 다중 선택 대상 컨트롤 미확인

### 1-2. 팝업 SCP0123_PlanIDCreatePopup

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | 패널 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|---|
| simpleLabelItem1 | SimpleLabelItem | Plan Info. | 199x38 | usrConditionPanel1 | 제목 라벨 |
| btnCreatePlan | UsrButton | Create Plan | 107x34 | usrConditionPanel1 | 버튼 |
| btnClose | UsrButton | Close | 107x34 | usrConditionPanel1 | 버튼 |
| txtFcstVersion | UsrTextBox | FCST Version | 275x20 | usrConditionPanel2 | 입력 상자 |
| txtPlanGroup | UsrTextBox | Plan Group | 275x20 | usrConditionPanel2 | 입력 상자 |
| txtHorizonStart | UsrTextBox | Plan Horizon | 108x20 | usrConditionPanel2 | 입력 상자 |
| dpHorizonEnd | UsrDatePicker | 확인 필요 | 확인 필요 | usrConditionPanel2 | Wijmo InputDate |
| simpleLabelItem2 | SimpleLabelItem | Prod. Frozen | 795x22 | usrConditionPanel3 | 구역 라벨 |
| cboProdCd | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel4 | Wijmo ComboBox |
| cboProdPlanID | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel4 | Wijmo ComboBox |
| txtProdStart | UsrTextBox | 확인 필요 (lciProdStart) | 확인 필요 | usrConditionPanel4 | 입력 상자 |
| dpProdEnd | UsrDatePicker | 확인 필요 (lciProdEnd) | 확인 필요 | usrConditionPanel4 | Wijmo InputDate |
| chkProdNoFrozen | UsrCheckBox | No Frozen | 144x20 | usrConditionPanel4 | 체크박스 |
| txtCellStart | UsrTextBox | 확인 필요 (lciCellStart) | 확인 필요 | usrConditionPanel4 | 입력 상자 |
| dpCellEnd | UsrDatePicker | 확인 필요 (lciCellEnd) | 146x20 | usrConditionPanel4 | Wijmo InputDate |
| chkCellNoFrozen | UsrCheckBox | No Frozen | 144x20 | usrConditionPanel4 | 체크박스 |
| simpleLabelItem3 | SimpleLabelItem | 확인 필요 | 확인 필요 | usrConditionPanel5 | 구역 라벨 |
| cboShipCd | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo ComboBox |
| cboShipPlanID | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo ComboBox |
| txtShipStart | UsrTextBox | 확인 필요 | 확인 필요 | usrConditionPanel6 | 입력 상자 |
| dpShipEnd | UsrDatePicker | 확인 필요 | 확인 필요 | usrConditionPanel6 | Wijmo InputDate |
| chkShipNoFrozen | UsrCheckBox | 확인 필요 | 확인 필요 | usrConditionPanel6 | 체크박스 |
| cboParameter | UsrCombo | 확인 필요 | 확인 필요 | usrConditionPanel7 | Wijmo ComboBox |
| txtDesc | UsrTextBox | 확인 필요 | 확인 필요 | usrConditionPanel7 | 입력 상자 |

- props.csv 707줄 이후 원문이 Fact Pack 에서 잘림. 라벨, 크기 '확인 필요' 항목은 props.csv 전체에서 다시 확인 필요

## 2. 화면 배치

### 2-1. 메인 폼

| 영역 | 컨트롤 | 크기 (px) | 비율 |
|---|---|---|---|
| 전체 | splitContainer1 (Dock Fill, Orientation Horizontal) | 1192x649 | 100% |
| 상단 Panel1 | usrConditionPanel1 (Dock Top) + spdMain (Dock Fill) | 높이 380 (SplitterDistance) | 58.6% |
| 상단 조회조건 | usrConditionPanel1 | 높이 39 | Panel1 의 10.3% |
| 상단 Grid | spdMain | 높이 341 | Panel1 의 89.7% |
| 분할선 | | 높이 4 (649 - 380 - 265) | 0.6% |
| 하단 Panel2 | spdSub (Dock Fill) | 높이 265 | 40.8% |

조회조건 한 줄 배치 (layoutControlGroup1 1192x45): Division 223, Plan Group 231, Plan Date 224 (cboPlanDate), Plan Date 150 (dpPlanDate_Days), 빈 칸 344. 순서는 Designer 위치값 미추출로 확인 필요.

### 2-2. 팝업

| 순서 | 패널 (Dock Top) | 크기 | 내용 |
|---:|---|---|---|
| 1 | usrConditionPanel1 | 825x40 | Plan Info., Create Plan, Close |
| 2 | usrConditionPanel2 | 825x70 | FCST Version, Plan Group, Plan Horizon, dpHorizonEnd |
| 3 | usrConditionPanel3 | 825x30 | Prod. Frozen 라벨 |
| 4 | usrConditionPanel4 | 825x109 | 생산 기준 계획, Frozen 구간 (Prod, Cell) |
| 5 | usrConditionPanel5 | 확인 필요 | simpleLabelItem3 |
| 6 | usrConditionPanel6 | 확인 필요 | 선적 기준 계획, Frozen 구간 |
| 7 | usrConditionPanel7 | 확인 필요 | cboParameter, txtDesc |

## 3. 시트별 Grid 컬럼

구성: 메타 SCM_MST_SHEET_COLUMNS (PROGRAM_ID SCP0123) + 코드 헤더 스타일 변경. 코드 하드코딩 컬럼 0건. 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 같음.

### 3-1. Plan Control (spdMain, 22컬럼)

| 번호 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | ACTION_NAME | ACTION_NAME | META | 기본 |
| 2 | CONFIRM | Action | META | 기본 |
| 3 | CONFIRM_YN | CONFIRM_YN | META | 기본 |
| 4 | DETAIL | Detail | META | 기본 |
| 5 | DIVISION_ID | Div. | META | 기본 |
| 6 | LAST_UPDATE_DATE | Update Time | META | 기본 |
| 7 | LAST_UPDATED_BY | Update User | META | 기본 |
| 8 | LINK | Link | META | 기본 |
| 9 | LINK_ADDRESS | LINK_ADDRESS | META | 기본 |
| 10 | OPMZ_ACTV_CD | Activity Code | META | 기본 |
| 11 | OPMZ_ACTV_NAME | Activity Name | META | 기본 |
| 12 | OPMZ_ACTV_RUN_STAT_CD | OPMZ_ACTV_RUN_STAT_CD | META | 기본 |
| 13 | OPMZ_ACTV_RUN_STAT_NAME | OPMZ_ACTV_RUN_STAT_NAME | META | 기본 |
| 14 | OPMZ_ACTV_SEQ | Seq. | META | 기본 |
| 15 | OPMZ_PLAN_GR_ID | Plan Group ID | META | 기본 |
| 16 | OPMZ_PLAN_GR_NAME | Plan Gr. | META | 기본 |
| 17 | OPMZ_PLAN_ID | Plan ID | META | 기본 |
| 18 | OPMZ_PLAN_ID_INDP_YN | OPMZ_PLAN_ID_INDP_YN | META | 기본 |
| 19 | OPMZ_PRS_CD | Process CD | META | 기본 |
| 20 | OPMZ_TGT_DIVS_CD | Type | META | 기본 |
| 21 | OPTION_YN | OPTION_YN | META | 기본 |
| 22 | PLAN_START_YYYYMMDD | Plan Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 컬럼명 정렬 기준임. 메타 표시 순서 확인 필요
- 라벨이 컬럼명과 같은 7건 숨김 여부 미확인
- SetSheetHeaderColumnSCP 사용 (헤더 1행, 전체 체크 false)

### 3-2. Status (spdSub, 7컬럼)

| 번호 | 컬럼 | 라벨 원문 | 출처 | 표시 |
|---:|---|---|---|---|
| 1 | DETAILS | Details | META | 기본 |
| 2 | END_DATE | End Date | META | 기본 |
| 3 | PLAN_ID | Plan ID | META | 기본 |
| 4 | PROGRESS_CODE | Step | META | 기본 |
| 5 | PROGRESS_TEXT | Progress | META | 기본 |
| 6 | START_DATE | Start Date | META | 기본 |
| 7 | STATUS | Status | META | 기본 |

- SetSheetHeaderColumn 사용 (헤더 1행)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 데이터 SP | 갱신 시점 |
|---|---|---|---|
| Plan Control | META+코드연결 | SCP0123_GET_PLAN_CONTROL | 조회, spdMain CellClick, ComboSelChange, FindData_Sub 안 재조회 |
| Status | META+코드연결 | SCP0123_GET_PLAN_ENGINE_RUN | spdMain CellClick, CellDoubleClick, timerStatus Tick |

- Plan Control 행 선택값이 Status 조회 인자로 넘어가는지, 넘기는 컬럼 미추출. 확인 필요
- SP 결과 컬럼과 메타 시트 매칭 결과 없음 (grid 단계 미실행)
