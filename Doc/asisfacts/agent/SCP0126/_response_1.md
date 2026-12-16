=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0126 소스 링크

경로 기준: AS-IS 소스 루트 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L324) | GetSearchInfo | 324 | SCP.SCP0126_GET_CAPA_SEARCH_INFO |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L358) | GetPlanGroupByUserID | 358 | SCP.SCP0121_GET_SEARCH_INFO |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_DAILY_CAPA |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_NO_WORK_WEEK |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_NO_WORK |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_SOP_EOP |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_RAMP_UP |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_RAMP_UP_ITVL |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_PREP_RT |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_UTIL_RT |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1257) | FindData_Main | 1257 | SCP.SCP0126_GET_YLD_ELEC |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1550) | Save_NoWork | 1550 | SCP.SCP0126_SAVE_NO_WORK |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1736) | Save_NoWork_Week | 1736 | SCP.SCP0126_SAVE_NO_WORK_WEEK |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L2041) | Save_DailyCapa | 2041 | SCP.SCP0126_SAVE_DAILY_CAPA |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L2263) | Save_SopEop | 2263 | SCP.SCP0126_SAVE_SOP_EOP |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L2546) | Save_Rampup | 2546 | SCP.SCP0126_SAVE_RAMP_UP |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L2827) | Save_Rampup_Itvl | 2827 | SCP.SCP0126_SAVE_RAMP_UP_ITVL |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3096) | Save_PrepRt | 3096 | SCP.SCP0126_SAVE_PREP_RT |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3352) | Save_UtilRt | 3352 | SCP.SCP0126_SAVE_UTIL_RT |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3559) | Save_YieldElec | 3559 | SCP.SCP0126_SAVE_YLD_ELEC |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L152) | GetSearchInfo | 152 | SCP.SCP0126_GET_CAPA_SEARCH_INFO |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L411) | SaveData | 411 | SCP.SCP0126_SAVE_NO_WORK_BATCH |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L526) | GetDivision | 526 | SCM.SCM0001_GET_DIVISION |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L527) | GetDivision | 527 | DM.Get_Division 주석 처리됨, FoxQuery 미등록 |

## 2. 이벤트 배선 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L193) | .ctor | 193 | this.Load += Form_Load |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L734) | InitEvent | 734~751 | cboDivision, cboPlanGroup, clbPlant, cboBucketType, btnExcelUpload, btnExcelForm, btnBatchSave, spdMain 6종, _defaultDataModel.Changed |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L95) | .ctor | 95 | this.Load += Form_Load |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L181) | InitEvent | 181~183 | spdMain.CellClick, FormClosing, clbScmSite.SelectedIndexChanged |
| [SCP0126_NoWork_BatchPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.Designer.cs#L237) | InitializeComponent | 237 | clbDivision.SelectedIndexChanged |
| [SCP0126_NoWork_BatchPopup.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.Designer.cs#L339) | InitializeComponent | 339 | btnButtonList.UsrButtonList_Click_Detected |
| [SCP0126_SingleDatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.cs#L113) | frmDatePicker_Load | 113, 131, 135, 137 | dgv_Dates, cmb_Months 핸들러 해제 후 재연결 |
| [SCP0126_SingleDatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.cs#L661) | dgv_Dates_SelectionChanged | 661, 665, 689, 693 | 핸들러 안 해제 후 재연결 |
| [SCP0126_SingleDatePopup.designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.designer.cs#L140) | InitializeComponent | 140~384 | dgv_Dates 3종, btn_NextMonth, btn_PrevMonth, cmb_Months, cmb_Years, btnCancel, Panel2.Paint, btnOK, btnExit, Load, Paint |

## 3. Grid 정의 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L595) | CreateSpread | 595~599 | AddSheet No Work, Daily Capa, SOP/EOP, Ramp-up(From/To), Ramp-up(Interval) |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L619) | CreateSpread | 619, 621 | AddSheet Preparation Rate, 조건 `division == "40"` |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L625) | CreateSpread | 625, 629 | AddSheet Utilization Rate, Yield(Elec.) (헤더 2행) |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L639) | CreateSpread | 639 | dtExptDiv SHEET_NAME 읽기 |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L661) | InitSpread | 661, 674, 698 | SetSheetHeaderColumn (1행, 1행, 2행) |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L728) | SetSpreadInit | 728 | SetSheetHeaderColumn |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L764) | SetVisibleSheetColumns | 764~782 | Daily Capa division별 CAPA, M_MIN, LANE, WIDE_YN 표시 |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L793) | SetVisibleSheetColumns | 793~806 | No Work Bucket별 WEEK_NAME, NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 표시 |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L1169) | FindData_Main | 1169~1233 | 활성 시트별 ChangeSheet 8개 |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3717) | ClbDivision_SelectedIndexChanged | 3717~3770 | dtExptDiv 기준 시트 재생성 |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L172) | CreateSpread | 172 | AddSheet No Work Popup |
| [SCP0126_NoWork_BatchPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_NoWork_BatchPopup.cs#L192) | InitSpread | 192~196 | AddTextColumn SEQ, DAY_OF_WEEK, OFF_TIME, NO_WORK_TYPE, DESC |
| [SCP0126_SingleDatePopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_SingleDatePopup.cs#L130) | frmDatePicker_Load | 130 | 로컬 AddGridViewColumns 호출 |

## 4. 데이터 컬럼 읽기 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L249) | InitControls | 249~292 | row, rowFix, drBucketDayRow, drBucketWeekhRow 의 CODE, NAME |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L346) | GetPlanGroupByUserID | 346 | FoxUserInfoContext.Current NowGroupID |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L394) | RefreshPlantIdByDivision | 394, 419 | ORG_DIVISION_ID, Plant NAME/CODE |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L439) | RefreshPlantIdByCombo | 439, 460 | ORG_DIVISION_ID, Plant NAME/CODE |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L480) | RefreshLine | 480, 499 | ORG_DIVISION_ID, Line NAME/CODE |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L518) | RefreshLineByCombo | 518, 533 | ORG_DIVISION_ID, Line NAME/CODE |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L570) | RefreshOperationByDivision | 570 | Operation NAME/CODE |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3876) | SpdMain_ComboSelChange | 3876, 3889 | Line NAME/CODE, LINE_NAME |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3920) | GetOperationByLine | 3920, 3927 | Plant CODE, OPERATION_ID |
| [SCP0126_CAPA.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0126_CAPA/SCP0126_CAPA.cs#L3970) | SpdMain_ClipboardPasted | 3970 | LINE_NAME |

=== FILE: web_components.md ===
# SCP0126 화면 컴포넌트

## 1. 컨트롤 → React/Wijmo 매핑

### 1-1. SCP0126_CAPA (메인)

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem `Division`, Text 행 없음) | 152x20 | Wijmo ComboBox |
| cboPlanGroup | UsrComboBox | Plan Group | 132x20 | Wijmo ComboBox |
| clbPlant | UsrCheckedList2 | Plant | 164x21 | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 169x21 | Wijmo MultiSelect |
| mrpPeriod | UsrMonthRangePicker | Period | 136x20 | Wijmo InputDate 2개 (월 선택) |
| txtNickName | UsrTextBox | Nick Name | 136x20 | input text |
| txtModel | UsrTextBox | Model | 159x20 | input text |
| cboBucketType | UsrCombo | Bucket | 85x20 | Wijmo ComboBox |
| btnExcelUpload | UsrButton | Excel upload | 96x20 | Button |
| btnExcelForm | UsrButton | Excel Form | 96x20 | Button |
| btnBatchSave | UsrButton | Batch Save | 96x20 | Button |
| spdMain | FpSpread (시트 8개) | | 1093x505 | 탭 + Wijmo FlexGrid |

### 1-2. SCP0126_NoWork_BatchPopup (Text `No Work Batch Save Popup`)

| 컨트롤 | AS-IS 유형 | 라벨 원문 | 크기 | 초기값 | TO-BE 컴포넌트 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList2 | Division | 156x21 | Enabled=false (InitControls:128) | Wijmo MultiSelect, 비활성 |
| clbScmSite | UsrCheckedList2 | Plant | 148x21 | | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 148x21 | | Wijmo MultiSelect |
| txtWeek | UsrTextBox | Week | 60x21 | "1" (InitControls:126) | input number |
| drpPeriod | UsrDateRangePicker3 | Period | 210x22 | | Wijmo InputDate 2개 |
| btnButtonList | UsrButtonList | | 196x46 | | Button 묶음 (버튼 목록 확인 필요) |
| spdMain | FpSpread (시트 No Work Popup) | | 1034x504 | | Wijmo FlexGrid |

### 1-3. SCP0126_SingleDatePopup

| 컨트롤 | AS-IS 유형 | 부모 | TO-BE 컴포넌트 |
|---|---|---|---|
| dgv_Dates | DataGridView | pnBack | Wijmo Calendar |
| cmb_Years | ComboBox | pn_Controls | Calendar 헤더 연도 선택 |
| cmb_Months | ComboBox | pn_Controls | Calendar 헤더 월 선택 |
| btn_PrevMonth, btn_NextMonth | Button | pn_Controls | Calendar 이전, 다음 월 |
| label1, label2, lblCaption | Label | pn_Controls, pn_Header | 라벨 Text 확인 필요 (props.csv 잘림) |
| btnOK, btnCancel | Button | panel1 | 팝업 확인, 취소 버튼 |
| btnExit | Button | panel4 | 팝업 닫기 |
| toolTip1 | ToolTip | | title 속성 |

- 날짜 반환 형식은 `yyyyMMdd` (enUS) 임 (btnOK_Click:626)

## 2. 화면 배치

| 화면 | 영역 | Dock | Size | 분할 |
|---|---|---|---|---|
| SCP0126_CAPA | usrConditionPanel1 (HidePanel) | Top | 1093x69 | 상 69 : 하 505 (12.0% : 88.0%) |
| SCP0126_CAPA | spdMain | Fill | 1093x505 | |
| BatchPopup | usrConditionPanel1 (HidePanel) | Top | 1034x70 | 상 70 : 하 504 (12.2% : 87.8%) |
| BatchPopup | spdMain | Fill | 1034x504 | |
| SingleDatePopup | splitContainer1 (부모 bg) | 확인 필요 | 확인 필요 | Orientation, SplitterDistance 는 props.csv 잘린 구간. 확인 필요 |
| SingleDatePopup | pnBack (splitContainer1.Panel1) | Fill | 281x182 | |

- 메인 조회조건 그룹 layoutControlGroup2 는 1130x69 임. 항목 높이 24~25 라 2줄 배치로 계산됨. 항목별 Location 은 Fact Pack 에 없음. 확인 필요
- 메인 조회조건 항목 폭: Plan Group, Division, Plant, Line, Period, Nick Name, Model, Bucket 200, 버튼 3개 100, emptySpaceItem1 361, emptySpaceItem2 10
- 팝업 조회조건 항목 폭: Period 222, btnButtonList 200, Division, Line, Plant 160, Week 72

## 3. 시트별 Grid 컬럼

grid_effective 기준. 라벨 끝 `*` 는 메타 원문 표기임. division 14개 전부 메타 '기본' 표시임. 코드 변경은 비고에 적음.

### 3-1. No Work

| 컬럼 | 라벨 | 비고 |
|---|---|---|
| CHK | V | 메타 숨김 |
| OPMZ_PLAN_GR_NAME | Plan Group | |
| DIVISION_ID | Division | |
| PLANT_ID | Plant* | |
| LINE_ID | Line ID* | |
| LINE_NAME | Line Name* | |
| LINE_TYPE | Line Type* | |
| OPERATION_ID | Operation* | |
| WEEK_NAME | Week* | 코드 표시 80 |
| NO_WORK_DATE | Date* | Bucket `W` 숨김, 그 외 표시 80 |
| DAY_OF_WEEK | Day of Week | Bucket `W` 숨김, 그 외 표시 80 |
| OFF_TIME | Off Time(Day)* | |
| NO_WORK_TYPE | Type | |
| DESC | Desc | |
| FIX | Fix | Bucket `W` 숨김, 그 외 표시 60 |
| VALID_YN | Valid | Bucket `W` 숨김, 그 외 표시 60 |
| LAST_UPDATED_BY | Last Updated By | |
| LAST_UPDATE_DATE | Last Update Date | |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 화면 표시 여부 확인 필요 |

표시 컬럼 수: Bucket `W` 14개, 그 외 18개.

### 3-2. Daily Capa

| 컬럼 | 라벨 | 비고 |
|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | |
| DIVISION_ID | Division | |
| PLANT_ID | Plant* | |
| LINE_ID | Line ID* | |
| LINE_NAME | Line Name* | |
| OPERATION_ID | Operation* | |
| ITEM_ID | Item* | |
| NICK_NAME | Nick Name | |
| YYYYMM | Month* | |
| CAPA | Capa* | EE 계열(EE_UC 제외) 숨김 |
| M_MIN | Coating Speed* | EE 계열 외 숨김 |
| LANE | Lane* | EE 계열 외 숨김 |
| WIDE_YN | Wide Y/N* | EE 계열 외 숨김 |
| PRDN_OPER_RT | Efficiency(%) | |
| VALID_YN | Valid | |
| LAST_UPDATED_BY | Last Updated By | |
| LAST_UPDATE_DATE | Last Update Date | |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 화면 표시 여부 확인 필요 |

| division | 표시 컬럼 수 (코드 분기 적용) | grid_effective 집계 |
|---|---:|---:|
| EE_UC | 18 | 18 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST | 17 | 18 |
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 15 | 18 |

- 조건 원문: `division.IndexOf("EE_UC") >= 0`, `division.IndexOf("EE") >= 0` (SetVisibleSheetColumns:764~782). 실행 확인 필요

### 3-3. SOP/EOP

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| TYPE | Type* |
| DATE | Date* |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 16개, division 차이 없음.

### 3-4. Ramp-up(From/To)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| START_DATE | Start Date* |
| END_DATE | End Date* |
| EFCY | Efficiency* |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 17개, division 차이 없음.

### 3-5. Ramp-up(Interval)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| LINE_TYPE | Line Type* |
| OPERATION_ID | Operation* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| START_DATE | Start Date* |
| ITVL1 | Interval 1(Day)* |
| EFCY1 | Efficiency 1(%)* |
| ITVL2 | Interval 2(Day) |
| EFCY2 | Efficiency 2(%) |
| ITVL3 | Interval 3(Day) |
| EFCY3 | Efficiency 3(%) |
| ITVL4 | Interval 4(Day) |
| EFCY4 | Efficiency 4(%) |
| DESC | Desc |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 23개, division 차이 없음. 컬럼 순서는 메타 SEQ 확인 필요.

### 3-6. Preparation Rate

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| OPERATION_ID | Operation* |
| FROM_DATE | From Date* |
| TO_DATE | To Date* |
| PREP_RT | Preparation Rate(%)* |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 13개. 시트는 `division == "40"` 일 때만 생성함 (CreateSpread:619).

### 3-7. Utilization Rate

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| LINE_ID | Line ID* |
| LINE_NAME | Line Name* |
| OPERATION_ID | Operation* |
| FROM_DATE | From Date* |
| TO_DATE | To Date* |
| UTIL_RT | Utilization Rate(%)* |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 13개, division 차이 없음.

### 3-8. Yield(Elec.)

| 컬럼 | 라벨 |
|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group |
| DIVISION_ID | Division |
| PLANT_ID | Plant* |
| ITEM_ID | Item* |
| NICK_NAME | Nick Name |
| YYYYMM | Month* |
| ELEC_POST | Elec Post |
| ASSY | Assy |
| VALID_YN | Valid |
| LAST_UPDATED_BY | Last Updated By |
| LAST_UPDATE_DATE | Last Update Date |
| PRE_KEY_VALUES | PRE_KEY_VALUES |

표시 컬럼 수 12개. 컬럼 헤더 2행 (AddSheet 인자 2, SetSheetHeaderColumn@InitSpread:698 인자 2). 2행 헤더 묶음 구성은 메타 ATTRIBUTE 컬럼 확인 필요.

### 3-9. No Work Popup (BatchPopup, 코드 하드코딩)

| 컬럼 | 라벨 | 폭 | 정렬 |
|---|---|---:|---|
| SEQ | Seq | 60 | Right |
| DAY_OF_WEEK | Day Of Week | 100 | Center |
| OFF_TIME | Off Time(Day) | 100 | Right |
| NO_WORK_TYPE | Type | 200 | Left |
| DESC | Desc | 200 | Left |

표시 컬럼 수 5개, 메타 없음 (InitSpread:192~196).

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 생성 위치 | 헤더 행 | 생성 조건 |
|---|---|---|---:|---|
| No Work | META+코드연결 | CreateSpread:595 | 1 | 없음 |
| Daily Capa | META+코드연결 | CreateSpread:596 | 1 | 없음 |
| SOP/EOP | META+코드연결 | CreateSpread:597 | 1 | 없음 |
| Ramp-up(From/To) | META+코드연결 | CreateSpread:598 | 1 | 없음 |
| Ramp-up(Interval) | META+코드연결 | CreateSpread:599 | 1 | 없음 |
| Preparation Rate | META+코드연결 | CreateSpread:619 | 1 | `division == "40"` |
| Utilization Rate | META+코드연결 | CreateSpread:625 | 1 | 없음 |
| Yield(Elec.) | META+코드연결 | CreateSpread:629 | 2 | 없음 |
| No Work Popup | 코드 하드코딩 전용(메타 없음) | BatchPopup CreateSpread:172 | 1 | 없음 |

- Division 변경 시 ClbDivision_SelectedIndexChanged 가 `dtExptDiv` 의 SHEET_NAME 으로 시트를 다시 만듦 (3717~3770). 제외 시트 목록 출처 확인 필요
- 시트 전환 이벤트 SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged 가 있음. TO-BE 탭 전환 시 같은 처리 필요. 처리 내용 확인 필요

=== FILE: oracle_migration.md ===
# SCP0126 Oracle 전환

## 1. 호출 SP 인벤토리

### 1-1. 조회 SP 12개

| SP | 호출 위치 | 주 테이블 | 참조 마스터 | MSSQL 전환 요소 |
|---|---|---|---|---|
| SCP0126_GET_CAPA_SEARCH_INFO | SCP0126_CAPA.cs:324, BatchPopup.cs:152 | SCP_MST_CAPA_LINE | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| SCP0121_GET_SEARCH_INFO | SCP0126_CAPA.cs:358 | SCP_OPMZ_PLAN_GR_M | GET_CAPA_SEARCH_INFO 와 같은 10개 | 임시 테이블 3개 (위와 같음). SCP0121 화면 SP 공용 |
| SCP0126_GET_DAILY_CAPA | FindData_Main:1257 | SCP_OPMZ_DDLY_CAPA | SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M | STRING_SPLIT. # 없는 DIVISION_INFO, PLAN_GR_LINE, LINE_MASTER 참조 |
| SCP0126_GET_NO_WORK_WEEK | FindData_Main:1257 | SCP_OPMZ_NO_WORK | SCM_SYS_CALENDAR_M, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_NO_WORK | FindData_Main:1257 | SCP_OPMZ_NO_WORK | GET_NO_WORK_WEEK 와 같음 | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_SOP_EOP | FindData_Main:1257 | SCP_OPMZ_SOP_EOP | SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_RAMP_UP | FindData_Main:1257 | SCP_OPMZ_RAMP_UP | GET_SOP_EOP 와 같음 | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_RAMP_UP_ITVL | FindData_Main:1257 | SCP_OPMZ_RAMP_UP_ITVL | GET_SOP_EOP 와 같음 | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_PREP_RT | FindData_Main:1257 | SCP_OPMZ_PREP_RT | SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_UTIL_RT | FindData_Main:1257 | SCP_OPMZ_UTIL_RT | GET_PREP_RT 8개 + SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR | STRING_SPLIT. PLAN_GROUP_LINE, LINE_MASTER 참조 |
| SCP0126_GET_YLD_ELEC | FindData_Main:1257 | SCP_OPMZ_YLD_ELEC | SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP, SCP_OPMZ_PLAN_GR_M | STRING_SPLIT. PLAN_GROUP_LINE 참조 |
| SCM0001_GET_DIVISION | BatchPopup.cs:526 | SCM_MST_DIVISION | 없음 | 없음 |

### 1-2. 저장 SP 10개

| SP | 호출 위치 | 대상 테이블 (작업) | EXEC 체인 | MSSQL 전환 요소 |
|---|---|---|---|---|
| SCP0126_SAVE_NO_WORK | Save_NoWork:1550 | SCP_OPMZ_NO_WORK (S/I/U/D) | PR_SCM_SYS_LOG_BATCH → SCM_SYS_LOG_BATCH(I) | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_NO_WORK_WEEK | Save_NoWork_Week:1736 | SCP_OPMZ_NO_WORK (S/I/D), SCM_SYS_CALENDAR_M (S) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_DAILY_CAPA | Save_DailyCapa:2041 | SCP_OPMZ_DDLY_CAPA (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_SOP_EOP | Save_SopEop:2263 | SCP_OPMZ_SOP_EOP (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_RAMP_UP | Save_Rampup:2546 | SCP_OPMZ_RAMP_UP (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_RAMP_UP_ITVL | Save_Rampup_Itvl:2827 | SCP_OPMZ_RAMP_UP_ITVL (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_PREP_RT | Save_PrepRt:3096 | SCP_OPMZ_PREP_RT (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_UTIL_RT | Save_UtilRt:3352 | SCP_OPMZ_UTIL_RT (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_YLD_ELEC | Save_YieldElec:3559 | SCP_OPMZ_YLD_ELEC (S/I/U/D) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0126_SAVE_NO_WORK_BATCH | BatchPopup SaveData:411 | SCP_OPMZ_NO_WORK (S/I/D) | PR_SCM_SYS_LOG_BATCH | 임시 테이블 #DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA (CREATE), #DIVISION_INFO. STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- S/I/U/D 는 SELECT, INSERT, UPDATE, DELETE 임
- 저장 SP 10개 전부 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함

### 1-3. 전환 요소 집계

| 요소 | SP 수 | SP |
|---|---:|---|
| STRING_SPLIT | 10 | GET_DAILY_CAPA, GET_NO_WORK_WEEK, GET_NO_WORK, GET_SOP_EOP, GET_RAMP_UP, GET_RAMP_UP_ITVL, GET_PREP_RT, GET_UTIL_RT, GET_YLD_ELEC, SAVE_NO_WORK_BATCH |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 10 | 저장 SP 10개 |
| # 임시 테이블 | 3 | SCP0126_GET_CAPA_SEARCH_INFO (3개), SCP0121_GET_SEARCH_INFO (3개), SCP0126_SAVE_NO_WORK_BATCH (5개) |
| # 없는 비마스터 이름 (DIVISION_INFO, PLAN_GR_LINE, PLAN_GROUP_LINE, LINE_MASTER) | 9 | 조회 SP 9개 (GET_DAILY_CAPA ~ GET_YLD_ELEC). CTE, 테이블 변수, 실테이블 중 무엇인지 원문 확인 필요 |

## 2. 공통코드 분기

| 항목 | 결과 |
|---|---|
| code=X → 테이블 분기 | Fact Pack 추출 결과 없음 |
| SCM_ADM_LOOKUP_MASTER_DETAIL 참조 SP | SCP0126_GET_CAPA_SEARCH_INFO, SCP0121_GET_SEARCH_INFO, SCP0126_GET_DAILY_CAPA, SCP0126_SAVE_NO_WORK_BATCH |
| SCP_OPMZ_LOOKUP_MASTER_DETAIL 참조 SP | SCP0126_GET_NO_WORK_WEEK, SCP0126_GET_NO_WORK, SCP0126_GET_PREP_RT, SCP0126_GET_UTIL_RT, SCP0126_GET_YLD_ELEC |
| SCM_ADM_LOOKUP_MASTER 참조 SP | SCP0126_GET_CAPA_SEARCH_INFO, SCP0121_GET_SEARCH_INFO |
| 화면ID 값 메타 행 | SCM_ADM_LOOKUP_MASTER_DETAIL 49행, SCM_ADM_LOOKUP_MASTER_DETAIL_H 124행 |
| 화면 코드 콤보 | InitControls:249~292 가 row, rowFix, drBucketDayRow, drBucketWeekhRow 의 CODE, NAME 으로 콤보를 채움. 원천 SP 결과셋 번호 확인 필요 |

- LOOKUP 조회 조건(LOOKUP_TYPE 등) 값은 SP 원문 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 항목 | 값 | 상태 |
|---|---|---|
| DM.Get_Division | BatchPopup.cs:527 | 주석 처리됨, FoxQuery 미등록. 전환 대상 아님 |
| 직접 SQL, 직접 호출 SP | 없음 | 엔드포인트 22개 전부 FoxQuery MATCH |

## 4. Oracle 전환 시 확인 포인트

| No | 대상 | 확인 내용 |
|---:|---|---|
| 1 | STRING_SPLIT 10개 SP | 구분자 문자열 분해를 Oracle 분해 함수로 바꾼 결과 행 수 AS-IS 와 대조 |
| 2 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 10개 SP | 배열 파라미터 분해 함수의 Oracle 대응 객체 존재 여부 확인 필요 |
| 3 | SCP0126_SAVE_NO_WORK_BATCH | 임시 테이블 5개(#DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA, #DIVISION_INFO)를 GTT 또는 WITH 절로 바꿈. 기간 x 요일 패턴 전개 결과 SCP_OPMZ_NO_WORK 행 수 대조 |
| 4 | SCP0126_SAVE_NO_WORK_WEEK | SCP_OPMZ_NO_WORK DELETE 후 INSERT 구조. SCM_SYS_CALENDAR_M 주차 기준 확인 |
| 5 | SCP0126_GET_CAPA_SEARCH_INFO, SCP0121_GET_SEARCH_INFO | 임시 테이블 3개 전환. 결과셋 개수와 순서가 화면 콤보(Division, Plant, Line, Operation)와 맞는지 확인 |
| 6 | 조회 SP 9개 | DIVISION_INFO, PLAN_GR_LINE, PLAN_GROUP_LINE, LINE_MASTER 정체 확인 필요 |
| 7 | 저장 SP 10개 | PR_SCM_SYS_LOG_BATCH Oracle 버전의 파라미터 순서 확인 |
| 8 | SCP0121_GET_SEARCH_INFO | SCP0121 화면 전환본과 공용 여부 결정 필요 |
| 9 | 메타 SCM_MST_SHEET_COLUMNS 131행 | 시트 8개 컬럼 메타 이관 확인. No Work Popup 시트는 메타 없음 |

### 4-1. 전환 항목 수 (사실 기준)

| SP | 임시 테이블 | STRING_SPLIT | 배열 분해 함수 | 로그 SP | 항목 계 |
|---|---:|---:|---:|---:|---:|
| SCP0126_SAVE_NO_WORK_BATCH | 5 | 1 | 2 | 1 | 9 |
| SCP0126_GET_CAPA_SEARCH_INFO | 3 | 0 | 0 | 0 | 3 |
| SCP0121_GET_SEARCH_INFO | 3 | 0 | 0 | 0 | 3 |
| SAVE 9개 (NO_WORK_BATCH 제외) | 0 | 0 | 2 | 1 | 3 |
| GET 9개 (FindData_Main) | 0 | 1 | 0 | 0 | 1 |
| SCM0001_GET_DIVISION | 0 | 0 | 0 | 0 | 0 |

- SP 본문 줄 수, 동적 SQL 여부는 Fact Pack 에 없음. 난이도 확정은 SP 원문 확인 뒤 함

=== FILE: tobe_design.md ===
# SCP0126 TO-BE 설계 입력

## 1. 조회조건

### 1-1. 메인

| 순서 | 컨트롤 | 라벨 | 유형 | 연동 |
|---:|---|---|---|---|
| 1 | cboPlanGroup | Plan Group | 단일 선택 | CboPlanGroup_SelectedIndexChanged |
| 2 | cboDivision | 확인 필요 | 단일 선택 | ClbDivision_SelectedIndexChanged. 시트 재생성, Plant, Line, Operation 목록 갱신 |
| 3 | clbPlant | Plant | 다중 선택 | ClbPlant_SelectedIndexChanged |
| 4 | clbLine | Line | 다중 선택 | |
| 5 | mrpPeriod | Period | 월 범위 | |
| 6 | txtNickName | Nick Name | 텍스트 | |
| 7 | txtModel | Model | 텍스트 | |
| 8 | cboBucketType | Bucket | 단일 선택 | cboBucketType_SelectedIndexChanged. No Work 컬럼 표시 변경 |

- 순서는 controls.csv 선언 순서가 아니라 화면 표시 위치 기준이어야 함. Location 값 확인 필요
- 콤보 원천: Division, Plant, Line, Operation 은 `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, Plan Group 은 `SCP.SCP0121_GET_SEARCH_INFO` 후보. 호출 경로 확인 필요
- Plan Group 기본값은 `FoxUserInfoContext.Current.NowGroupID` 를 씀 (GetPlanGroupByUserID:346)

### 1-2. BatchPopup

| 컨트롤 | 라벨 | 유형 | 초기값 |
|---|---|---|---|
| drpPeriod | Period | 일자 범위 | 확인 필요 |
| clbDivision | Division | 다중 선택 | 비활성 |
| clbScmSite | Plant | 다중 선택 | ClbScmSite_SelectedIndexChanged |
| clbLine | Line | 다중 선택 | |
| txtWeek | Week | 숫자 | 1 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러, 메서드 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | 확인 필요 (GetSearchInfo 진입점 미연결) | 조회조건 API 1개 (SCP0126_GET_CAPA_SEARCH_INFO, SCP0121_GET_SEARCH_INFO) |
| 조회 | FindButton > FindData_Main | 활성 시트 기준 GET 9개 중 1개 | 시트별 조회 API 9개 또는 시트 구분 파라미터 1개 API |
| 저장 (No Work, Bucket Day) | SaveButton > Save_NoWork | SCP0126_SAVE_NO_WORK | No Work 저장 API |
| 저장 (No Work, Bucket Week) | SaveButton > Save_NoWork_Week | SCP0126_SAVE_NO_WORK_WEEK | No Work 주 저장 API. Bucket 분기 확인 필요 |
| 저장 (Daily Capa) | Save_DailyCapa | SCP0126_SAVE_DAILY_CAPA | Daily Capa 저장 API |
| 저장 (SOP/EOP) | Save_SopEop | SCP0126_SAVE_SOP_EOP | SOP/EOP 저장 API |
| 저장 (Ramp-up(From/To)) | Save_Rampup | SCP0126_SAVE_RAMP_UP | Ramp-up 저장 API |
| 저장 (Ramp-up(Interval)) | Save_Rampup_Itvl | SCP0126_SAVE_RAMP_UP_ITVL | Ramp-up Interval 저장 API |
| 저장 (Preparation Rate) | Save_PrepRt | SCP0126_SAVE_PREP_RT | Preparation Rate 저장 API |
| 저장 (Utilization Rate) | Save_UtilRt | SCP0126_SAVE_UTIL_RT | Utilization Rate 저장 API |
| 저장 (Yield(Elec.)) | Save_YieldElec | SCP0126_SAVE_YLD_ELEC, 이후 FindData_Main 재조회 | Yield 저장 API + 재조회 |
| Batch Save | BtnBatchSave_Click | FindData_Main 조회 9개 | 팝업 열기 여부 확인 필요 |
| Excel upload | BtnExcelUpload_Click | 엔드포인트 없음 | FE 엑셀 읽기 후 Grid 반영. 메타 SCM_ADM_EXCEL_COLUMNS 1행 확인 필요 |
| Excel Form | BtnExcelForm_Click | 엔드포인트 없음 | FE 양식 내려받기 |
| 팝업 진입 | BatchPopup Form_Load > GetDivision | SCM0001_GET_DIVISION | Division 목록 API |
| 팝업 저장 | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | SCP0126_SAVE_NO_WORK_BATCH | No Work 일괄 저장 API |
| Grid 콤보 변경 | SpdMain_ComboSelChange | 없음 (dtLineCombo, dtLineAll 로컬 조회) | Line 선택 시 LINE_NAME 채움, Plant 기준 Operation 채움 (GetOperationByLine:3920) |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 붙여넣은 Line ID 로 LINE_NAME 채움 (3970) |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | SingleDatePopup 호출 여부 확인 필요. TO-BE 는 Grid 날짜 편집기 |

## 3. division별 Grid 변형 요약

| 시트 | 변형 조건 | 내용 |
|---|---|---|
| Daily Capa | `division.IndexOf("EE_UC") >= 0` | CAPA, M_MIN, LANE, WIDE_YN 표시 (18개) |
| Daily Capa | EE_UC 아님, `IndexOf("EE") >= 0` | CAPA 숨김 (17개) |
| Daily Capa | 그 외 (40, 81 계열 7개, 82) | M_MIN, LANE, WIDE_YN 숨김 (15개) |
| Preparation Rate | `division == "40"` | 40 에서만 시트 생성 |
| No Work | Bucket `W` | NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 숨김 (14개) |
| 전 시트 | Division 변경 | `dtExptDiv` SHEET_NAME 기준 시트 재구성. 출처 확인 필요 |

- TO-BE 는 메타(SCM_MST_SHEET_COLUMNS) 공통 Grid 에 위 조건을 화면 코드로 얹어야 함. division 별 메타 행으로 옮길지 결정 필요

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 (화면ID SCP0126) |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값은 CSV 원문 확인 필요 |
| 오버라이드 버튼 | FindButton, SaveButton, EditButton (메인 897줄, 팝업 243줄) |
| 삭제 버튼 | 오버라이드 추출 없음. 저장 SP 9개가 DELETE 를 포함하므로 행 삭제는 저장 안에서 처리함. 행 상태 구분 방식 확인 필요 |
| 팝업 버튼 | btnButtonList (UsrButtonList). 버튼 목록, 권한 연동 확인 필요 |

## 5. 미확정 사항

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | FindData_Main 시트별 SP 짝, No Work 의 NO_WORK / NO_WORK_WEEK 분기 | SCP0126_CAPA.cs 1160~1257 원문 |
| 2 | Batch Save 버튼이 BatchPopup 을 여는지 | BtnBatchSave_Click 원문 |
| 3 | 메인 진입 시 조회조건 SP 호출 경로 | Form_Load, InitControls 원문 |
| 4 | Save_* 8개 저장 뒤 재조회 여부 | 각 Save_* 원문 |
| 5 | Daily Capa division 표시 컬럼 수 15/17/18 | AS-IS 실행 확인 |
| 6 | `dtExptDiv` 시트 제외 목록 출처 | ClbDivision_SelectedIndexChanged:3717 원문 |
| 7 | 메인 Division 라벨 Text | SCP0126_CAPA.Designer.cs 531~540 원문 |
| 8 | SingleDatePopup 호출 위치, `cmb_Cal`, `lbl_Today_Click`, `tr_Mins_Scroll` | SCP0126_SingleDatePopup.cs, designer.cs 원문 |
| 9 | SingleDatePopup SplitContainer Orientation, SplitterDistance | props.csv 전체 |
| 10 | PRE_KEY_VALUES 표시 여부 | 메타 VISIBLE_FLAG, 실행 화면 |
| 11 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 12 | SaveButton:252 의 SaveData 대상 | 프레임워크 PersonalSettingPopup.SaveData 매칭은 이름 일치 결과임. 로컬 SaveData(BatchPopup.cs:411) 확인 |
