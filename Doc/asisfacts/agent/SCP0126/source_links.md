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
