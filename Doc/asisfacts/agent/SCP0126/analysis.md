# SCP0126 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0126 |
| 도메인 | SCP |
| 폼 Text | `SCP0126_CAPA` (SCP0126_CAPA.Designer.cs:760) |
| 팝업 | `SCP0126_NoWork_BatchPopup` (Text `No Work Batch Save Popup`), `SCP0126_SingleDatePopup` |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0126_CAPA\SCP0126_CAPA.csproj |
| .sln 등록 | 미등록(sln_registered=N). current 로 취급함 |
| 메인 시트 | 8개: No Work, Daily Capa, SOP/EOP, Ramp-up(From/To), Ramp-up(Interval), Preparation Rate, Utilization Rate, Yield(Elec.) |
| 팝업 시트 | 1개: No Work Popup |
| 엔드포인트 | 22개, 전부 MATCH |
| 주석 처리된 호출 | 1건 (`DM.Get_Division`) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 72 |
| current | Properties\Settings.Designer.cs | 31 |
| current | SCP0126_CAPA.cs | 4222 |
| current | SCP0126_CAPA.Designer.cs | 828 |
| current | SCP0126_NoWork_BatchPopup.cs | 536 |
| current | SCP0126_NoWork_BatchPopup.Designer.cs | 590 |
| current | SCP0126_SingleDatePopup.cs | 748 |
| current | SCP0126_SingleDatePopup.designer.cs | 427 |
| shared | 없음 | |
| legacy | 없음 (CSV 전 행 variant=current) | |

경로 앞부분은 전부 `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0126_CAPA\` 임.

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 줄 | 엔드포인트 |
|---|---|---:|---|
| button:FindButton | FindButton > FindData_Main | 1257 | `SCP.SCP0126_GET_DAILY_CAPA`, `SCP.SCP0126_GET_NO_WORK_WEEK`, `SCP.SCP0126_GET_NO_WORK`, `SCP.SCP0126_GET_SOP_EOP`, `SCP.SCP0126_GET_RAMP_UP`, `SCP.SCP0126_GET_RAMP_UP_ITVL`, `SCP.SCP0126_GET_PREP_RT`, `SCP.SCP0126_GET_UTIL_RT`, `SCP.SCP0126_GET_YLD_ELEC` |
| event:btnBatchSave.Click | BtnBatchSave_Click > FindData_Main | 1257 | 위 9개와 같음 |
| button:SaveButton | SaveButton > Save_NoWork | 1550 | `SCP.SCP0126_SAVE_NO_WORK` |
| button:SaveButton | SaveButton > Save_NoWork_Week | 1736 | `SCP.SCP0126_SAVE_NO_WORK_WEEK` |
| button:SaveButton | SaveButton > Save_DailyCapa | 2041 | `SCP.SCP0126_SAVE_DAILY_CAPA` |
| button:SaveButton | SaveButton > Save_SopEop | 2263 | `SCP.SCP0126_SAVE_SOP_EOP` |
| button:SaveButton | SaveButton > Save_Rampup | 2546 | `SCP.SCP0126_SAVE_RAMP_UP` |
| button:SaveButton | SaveButton > Save_Rampup_Itvl | 2827 | `SCP.SCP0126_SAVE_RAMP_UP_ITVL` |
| button:SaveButton | SaveButton > Save_PrepRt | 3096 | `SCP.SCP0126_SAVE_PREP_RT` |
| button:SaveButton | SaveButton > Save_UtilRt | 3352 | `SCP.SCP0126_SAVE_UTIL_RT` |
| button:SaveButton | SaveButton > Save_YieldElec | 3559 | `SCP.SCP0126_SAVE_YLD_ELEC` |
| button:SaveButton | SaveButton > Save_YieldElec > FindData_Main | 1257 | 조회 9개 재호출 |
| 팝업 event:this.Load | Form_Load > InitControls > GetDivision | 526 | `SCM.SCM0001_GET_DIVISION` |
| 팝업 event:btnButtonList | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | 411 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` |
| 팝업 button:SaveButton | SaveButton > SaveData | 411 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` |
| 진입점 미연결 | GetSearchInfo (SCP0126_CAPA.cs) | 324 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO` |
| 진입점 미연결 | GetSearchInfo (SCP0126_NoWork_BatchPopup.cs) | 152 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO` |
| 진입점 미연결 | GetPlanGroupByUserID | 358 | `SCP.SCP0121_GET_SEARCH_INFO` |

- 조회 9개는 FindData_Main 의 1257줄 한 곳에서 호출됨. FindData_Main 1169~1233줄이 `_sActiveSheetName` 값으로 ChangeSheet 를 나눔. 활성 시트 1개 기준으로 엔드포인트 1개를 고르는 구조임. 시트와 엔드포인트의 짝은 정적 추출로 확정하지 못함. 확인 필요
- No Work 시트에 엔드포인트 2개(`SCP.SCP0126_GET_NO_WORK`, `SCP.SCP0126_GET_NO_WORK_WEEK`)가 있음. Bucket(`cboBucketType`) 값 `W` 로 나뉘는지 확인 필요
- 저장 뒤 재조회 경로는 Save_YieldElec 1건만 추출됨. 나머지 Save_* 8개의 재조회 여부 확인 필요
- BtnBatchSave_Click 경로에서는 FindData_Main 만 추출됨. `SCP0126_NoWork_BatchPopup` 을 여는 코드는 Fact Pack 에 없음. 확인 필요
- 메인 Form_Load 에서 출발하는 엔드포인트 경로는 추출되지 않음. GetSearchInfo, GetPlanGroupByUserID 는 진입점 미연결로 나옴. RefreshPlantIdByDivision:394, RefreshLine:480 등이 `dtTemp.Rows[0]["ORG_DIVISION_ID"]` 를 읽으므로 어딘가에서 호출됨. 실제 호출 경로 확인 필요

## 3. 엔드포인트 전체 표

| 엔드포인트 | 구분 | 상태 | 호출 수 | SP | 참조 테이블 (임시 테이블, 함수 제외) |
|---|---|---|---:|---|---|
| `SCP.SCP0126_GET_CAPA_SEARCH_INFO` | 조회조건 | MATCH | 2 | SCP0126_GET_CAPA_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN |
| `SCP.SCP0121_GET_SEARCH_INFO` | 조회조건 | MATCH | 1 | SCP0121_GET_SEARCH_INFO | 위 10개 + SCP_OPMZ_PLAN_GR_M |
| `SCP.SCP0126_GET_DAILY_CAPA` | 조회 | MATCH | 1 | SCP0126_GET_DAILY_CAPA | SCP_OPMZ_DDLY_CAPA, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| `SCP.SCP0126_GET_NO_WORK_WEEK` | 조회 | MATCH | 1 | SCP0126_GET_NO_WORK_WEEK | SCP_OPMZ_NO_WORK, SCM_SYS_CALENDAR_M, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP |
| `SCP.SCP0126_GET_NO_WORK` | 조회 | MATCH | 1 | SCP0126_GET_NO_WORK | GET_NO_WORK_WEEK 와 같은 9개 |
| `SCP.SCP0126_GET_SOP_EOP` | 조회 | MATCH | 1 | SCP0126_GET_SOP_EOP | SCP_OPMZ_SOP_EOP, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M |
| `SCP.SCP0126_GET_RAMP_UP` | 조회 | MATCH | 1 | SCP0126_GET_RAMP_UP | SCP_OPMZ_RAMP_UP + GET_SOP_EOP 의 마스터 8개 |
| `SCP.SCP0126_GET_RAMP_UP_ITVL` | 조회 | MATCH | 1 | SCP0126_GET_RAMP_UP_ITVL | SCP_OPMZ_RAMP_UP_ITVL + GET_SOP_EOP 의 마스터 8개 |
| `SCP.SCP0126_GET_PREP_RT` | 조회 | MATCH | 1 | SCP0126_GET_PREP_RT | SCP_OPMZ_PREP_RT, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP |
| `SCP.SCP0126_GET_UTIL_RT` | 조회 | MATCH | 1 | SCP0126_GET_UTIL_RT | SCP_OPMZ_UTIL_RT + GET_PREP_RT 마스터 8개 + SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR |
| `SCP.SCP0126_GET_YLD_ELEC` | 조회 | MATCH | 1 | SCP0126_GET_YLD_ELEC | SCP_OPMZ_YLD_ELEC, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP, SCP_OPMZ_PLAN_GR_M |
| `SCP.SCP0126_SAVE_NO_WORK` | 저장 | MATCH | 1 | SCP0126_SAVE_NO_WORK | SCP_OPMZ_NO_WORK(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_NO_WORK_WEEK` | 저장 | MATCH | 1 | SCP0126_SAVE_NO_WORK_WEEK | SCM_SYS_CALENDAR_M(S), SCP_OPMZ_NO_WORK(S/I/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_DAILY_CAPA` | 저장 | MATCH | 1 | SCP0126_SAVE_DAILY_CAPA | SCP_OPMZ_DDLY_CAPA(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_SOP_EOP` | 저장 | MATCH | 1 | SCP0126_SAVE_SOP_EOP | SCP_OPMZ_SOP_EOP(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_RAMP_UP` | 저장 | MATCH | 1 | SCP0126_SAVE_RAMP_UP | SCP_OPMZ_RAMP_UP(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_RAMP_UP_ITVL` | 저장 | MATCH | 1 | SCP0126_SAVE_RAMP_UP_ITVL | SCP_OPMZ_RAMP_UP_ITVL(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_PREP_RT` | 저장 | MATCH | 1 | SCP0126_SAVE_PREP_RT | SCP_OPMZ_PREP_RT(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_UTIL_RT` | 저장 | MATCH | 1 | SCP0126_SAVE_UTIL_RT | SCP_OPMZ_UTIL_RT(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_YLD_ELEC` | 저장 | MATCH | 1 | SCP0126_SAVE_YLD_ELEC | SCP_OPMZ_YLD_ELEC(S/I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_NO_WORK_BATCH` | 팝업 저장 | MATCH | 1 | SCP0126_SAVE_NO_WORK_BATCH | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL(S), SCP_OPMZ_NO_WORK(S/I/D), SCM_SYS_LOG_BATCH(I) |
| `SCM.SCM0001_GET_DIVISION` | 팝업 조회조건 | MATCH | 1 | SCM0001_GET_DIVISION | SCM_MST_DIVISION |

- S/I/U/D 는 SELECT, INSERT, UPDATE, DELETE 임
- 저장 SP 10개는 전부 `PR_SCM_SYS_LOG_BATCH` 를 EXEC 함
- `SCP.SCP0121_GET_SEARCH_INFO` 는 SCP0121 화면 SP 를 빌려 씀

## 4. 이벤트 배선

### 4-1. SCP0126_CAPA (메인)

| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:193 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | InitEvent:734 |
| cboPlanGroup | SelectedIndexChanged | CboPlanGroup_SelectedIndexChanged | InitEvent:735 |
| clbPlant | SelectedIndexChanged | ClbPlant_SelectedIndexChanged | InitEvent:736 |
| cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:737 |
| btnExcelUpload | Click | BtnExcelUpload_Click | InitEvent:738 |
| btnExcelForm | Click | BtnExcelForm_Click | InitEvent:739 |
| btnBatchSave | Click | BtnBatchSave_Click | InitEvent:740 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:742 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:743 |
| spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | InitEvent:744 |
| spdMain | ActiveSheetChanging | SpdMain_ActiveSheetChanging | InitEvent:745 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | InitEvent:746 |
| spdMain | ComboSelChange | SpdMain_ComboSelChange | InitEvent:747 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | InitEvent:751 |

- cboDivision 은 UsrCombo 인데 핸들러 이름은 `Clb` 로 시작함. 원문 그대로 둠

### 4-2. SCP0126_NoWork_BatchPopup

| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:95 |
| clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | Designer InitializeComponent:237 |
| btnButtonList | UsrButtonList_Click_Detected | btnButtonList_UsrButtonList_Click_Detected | Designer InitializeComponent:339 |
| spdMain | CellClick | SpdMain_CellClick | InitEvent:181 |
| this | FormClosing | SCP0126_NoWork_BatchPopup_FormClosing | InitEvent:182 |
| clbScmSite | SelectedIndexChanged | ClbScmSite_SelectedIndexChanged | InitEvent:183 |

### 4-3. SCP0126_SingleDatePopup

| 대상 | 이벤트 | 핸들러 | 위치 | 비고 |
|---|---|---|---|---|
| dgv_Dates | CellEnter | dgvDates_CellEnter | designer:140 | |
| dgv_Dates | SelectionChanged | dgv_Dates_SelectionChanged | designer:141 | frmDatePicker_Load:113 에서 해제, :135 에서 재연결. 핸들러 안 661/665, 689/693 에서 해제 후 재연결 |
| dgv_Dates | MouseDoubleClick | dgv_Dates_MouseDoubleClick | designer:142 | |
| btn_NextMonth | Click | btn_NextMonth_Click | designer:204 | |
| btn_PrevMonth | Click | btn_PrevMonth_Click | designer:217 | |
| cmb_Months | SelectedIndexChanged | cmb_Months_SelectedIndexChanged | designer:232 | frmDatePicker_Load:131 해제, :137 재연결 |
| cmb_Years | SelectedIndexChanged | cmb_Years_SelectedIndexChanged | designer:246 | |
| btnCancel | Click | btnCancel_Click | designer:288 | |
| splitContainer1.Panel2 | Paint | splitContainer1_Panel2_Paint | designer:307 | |
| btnOK | Click | btnOK_Click | designer:323 | |
| btnExit | Click | exitButton_Click | designer:356 | |
| this | Load | frmDatePicker_Load | designer:383 | |
| this | Paint | frmDatePicker_Paint | designer:384 | |

- 고유 핸들러 32개임
- `lbl_Today_Click`, `tr_Mins_Scroll` 메서드가 props.csv 에 있으나 events.csv 에 배선 없음. 확인 필요
- `cmb_Cal` 은 props.csv(310, 514, 528, 573, 614, 626, 714줄)에 나오지만 controls.csv 에 없음. 확인 필요
- SingleDatePopup 을 여는 메인 코드 위치는 Fact Pack 에 없음. 확인 필요

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)`

| 시트 | 연결 규칙 | 메타 컬럼 수 | 코드 정의 |
|---|---|---:|---|
| No Work | META+코드연결 | 18 (CHK 숨김 제외) | AddSheet CreateSpread:595, Bucket 별 표시 변경 793~806 |
| Daily Capa | META+코드연결 | 18 | AddSheet CreateSpread:596, division 별 표시 변경 764~782 |
| SOP/EOP | META+코드연결 | 16 | AddSheet CreateSpread:597 |
| Ramp-up(From/To) | META+코드연결 | 17 | AddSheet CreateSpread:598 |
| Ramp-up(Interval) | META+코드연결 | 23 | AddSheet CreateSpread:599 |
| Preparation Rate | META+코드연결 | 13 | AddSheet CreateSpread:619, 조건 `division == "40"` |
| Utilization Rate | META+코드연결 | 13 | AddSheet CreateSpread:625 |
| Yield(Elec.) | META+코드연결 | 12 | AddSheet CreateSpread:629, 헤더 2행 |
| No Work Popup | 코드 하드코딩 전용(메타 없음) | 0 | AddTextColumn 5개 (BatchPopup InitSpread:192~196) |

- 메타 헤더 생성: SetSheetHeaderColumn@InitSpread:661 (No Work, 헤더 1행), @InitSpread:674 (Yield(Elec.) 외, 1행), @InitSpread:698 (Yield(Elec.), 2행), @SetSpreadInit:728 (1행)
- 메타 출처: SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0126 131행
- ClbDivision_SelectedIndexChanged 3717~3770줄이 `dtExptDiv.Rows[i]["SHEET_NAME"]` 로 시트를 다시 만듦(AddSheet 3736, 3740, 3758, 3762). `dtExptDiv` 를 채우는 출처는 Fact Pack 에 없음. 확인 필요

### 5-1. division별 차이

메타(10장)는 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 같은 컬럼 수임. 차이는 코드에서만 생김.

| 시트 | 조건 (원문) | CAPA | M_MIN | LANE | WIDE_YN |
|---|---|---|---|---|---|
| Daily Capa | `division.IndexOf("EE_UC") >= 0` | 표시 80 | 표시 100 | 표시 60 | 표시 80 |
| Daily Capa | 위 아님, `division.IndexOf("EE") >= 0` | 숨김 | 표시 100 | 표시 60 | 표시 80 |
| Daily Capa | 둘 다 아님 | 표시 80 | 숨김 | 숨김 | 숨김 |

| 시트 | 조건 (원문) | WEEK_NAME | NO_WORK_DATE | DAY_OF_WEEK | VALID_YN | FIX |
|---|---|---|---|---|---|---|
| No Work | `bucketType == "W"` | 표시 80 | 숨김 | 숨김 | 숨김 | 숨김 |
| No Work | 그 외 | 표시 80 | 표시 80 | 표시 80 | 표시 60 | 표시 60 |

| 시트 | 조건 | 시트 생성 |
|---|---|---|
| Preparation Rate | `division == "40"` (CreateSpread:619) | 40 만 생성. 나머지 13개 division 은 시트 없음 |

- grid_effective 는 Daily Capa 를 14개 division 전부 18 로 집계함. grid_code 의 분기를 적용하면 EE_UC 18, EE·EE_HD·EE_HG·EE_HM·EE_ST 17, 40·81·81_HD·81_HG·81_HM·81_ST·81_UC·82 15 임. `division` 변수에 들어가는 값과 `IndexOf` 판정 실행 확인 필요
- grid_effective 는 Preparation Rate 를 14개 division 전부 13 으로 집계함. 시트 생성 조건이 반영되지 않음

## 6. 주석 처리된 호출

| 파일 | 줄 | 값 | 상태 |
|---|---:|---|---|
| SCP0126_NoWork_BatchPopup.cs | 527 | DM.Get_Division | 주석 처리됨, FoxQuery 미등록 |

- 현행 기능 아님. 같은 메서드 GetDivision:526 은 `SCM.SCM0001_GET_DIVISION` 을 호출함

## 7. 확인 필요 항목

| No | 항목 | 근거 |
|---:|---|---|
| 1 | FindData_Main:1257 의 시트별 엔드포인트 짝 | 9개가 같은 줄에서 추출됨 |
| 2 | No Work 조회 시 GET_NO_WORK, GET_NO_WORK_WEEK 선택 조건 | Bucket 값 `W` 분기 미확인 |
| 3 | BtnBatchSave_Click 이 BatchPopup 을 여는지 | flow.csv 에 FindData_Main 만 있음 |
| 4 | GetSearchInfo(324, 152), GetPlanGroupByUserID(358) 호출 경로 | 진입점 미연결로 추출됨 |
| 5 | Save_* 8개의 저장 뒤 재조회 여부 | Save_YieldElec 경로만 추출됨 |
| 6 | Daily Capa division별 표시 컬럼 수 | grid_effective 18, 코드 분기 적용 15/17/18 |
| 7 | `dtExptDiv` 출처와 SHEET_NAME 값 | ClbDivision_SelectedIndexChanged:3717 |
| 8 | SaveButton:252 의 `SaveData` 프레임워크 매칭(PersonalSettingPopup.SaveData) | 화면 로컬 SaveData(BatchPopup.cs:411)와 이름 같음 |
| 9 | 메인 Division LayoutControlItem 라벨 | props.csv 에 Text 행 없음 |
| 10 | SingleDatePopup 호출 위치, `cmb_Cal` 컨트롤, `lbl_Today_Click`, `tr_Mins_Scroll` 배선 | controls.csv, events.csv 에 없음 |
| 11 | PRE_KEY_VALUES 컬럼 화면 표시 | 메타 8개 시트 전부 '기본' |
