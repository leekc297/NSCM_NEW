# SCP0011 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L979) | GetBucketType | 979 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1134) | GetLastPlanVersion | 1134 | SCP.SCP0011_GET_LAST_PLAN_VERSION (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1217) | FindData_Model | 1217 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1218) | FindData_Model | 1218 | 주석 처리됨: SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1378) | FindData_Model_Parallel | 1378 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1425) | FindData_Model_Parallel | 1425 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_TITLE_PARAL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1494) | FindData_Model_Parallel | 1494 | SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1639) | FindData_Line | 1639 | SCP.SCP0011_GET_PRODUCTION_PLAN_LINE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1771) | Get_IsEditInfo | 1771 | SCP.SCP0011_GET_PLAN_EDIT_INFO |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2806) | SaveData_Line | 2806 | SCP.SCP0011_SAVE_PRODUCTION_PLAN_LINE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3256) | GetDivision | 3256 | SCM.SCM0001_GET_DIVISION (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3271) | SetChangedPeriod | 3271 | biz:CommonData.CommonDataList code=PERIOD_{p:value} (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3275) | SetChangedPeriod | 3275 | biz:CommonData.CommonDataList code=PERIOD2_{p:value} (진입점 미연결) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3311) | GetSpdTitle | 3311 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3372) | SaveChage_CalData | 3372 | SCP.PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L317) | InitializeComponent | 317 | btnCal.Click += btnCal_Click |
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L1174) | InitializeComponent | 1174 | Load += SCP0011_ProductionPlan_Load |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L175) | .ctor | 175 | Load += Form_Load |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L571) | InitEvent | 571 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L572) | InitEvent | 572 | spdLine.CellDoubleClick += spdLine_CellDoubleClick |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L574) | InitEvent | 574 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L575) | InitEvent | 575 | spdLine.TopChange += SpdLine_TopChange |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L577) | InitEvent | 577 | btnMeasure.Click += btnMeasure_Click |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L578) | InitEvent | 578 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L579) | InitEvent | 579 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L580) | InitEvent | 580 | btnItemId.Click += btnItemId_Click |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L582) | InitEvent | 582 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L583) | InitEvent | 583 | cboOperationGroup.SelectedIndexChanged += CboOperationGroup_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L584) | InitEvent | 584 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L585) | InitEvent | 585 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L586) | InitEvent | 586 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L587) | InitEvent | 587 | spdLine.SelectionChanged += SpdLine_SelectionChanged |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L590) | InitEvent | 590 | dsdmLine.Changed += SpdLine_Changed |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1124) | GetLastPlanVersion | 1124~1126 | cboPlanDate, cboPlanType, cboPlanSeq SelectedIndexChanged 해제 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1165) | GetLastPlanVersion | 1165~1167 | 같은 3종 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L513) | SetDataTableDateColumn | 513, 525 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L531) | SetDataTableQtyData | 531, 564 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2308) | SetFormationYield1 | 2308, 2327 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2339) | SetFormationYield | 2339, 2443 | SpdLine_Changed 해제, 재등록 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2456) | CalculateSum | 2456, 2568, 2576, 2693 | SpdLine_Changed 해제, 재등록 2회 |

## 3. Grid 정의
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L198) | DefineProperty | 198~199 | chkSum.Checked=false, SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L259) | CreateSpread | 259~266 | AddSheet Model, Line, GetSheetInfo, ChangeSheet |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L323) | InitSpread | 323, 340, 342 | Model 메타 헤더, 날짜 컬럼, 표시 설정 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L349) | InitSpread | 349~355 | Model ORIGIN_DIVISION_ID, ELECTRODE_TYPE `_isEE` 분기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L399) | InitSpread | 399, 404, 406 | Line 메타 헤더, 날짜 컬럼, 표시 설정 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L414) | InitSpread | 414~420 | Line ORIGIN_DIVISION_ID, ELECTRODE_TYPE `_isEE` 분기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L462) | InitSpreadDateColumn | 462~506 | 날짜 컬럼 DB 루프, 주말 글자색, 헤더 병합 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L647) | EditButton | 647, 676~696 | Line 시트 정보, 편집 정보 컬럼 읽기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L838) | cboBucketType_SelectedIndexChanged | 838~856 | SetSpreadColumn 호출 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L907) | chkSum_CheckedChanged | 907~918 | SetSpreadColumn 호출 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L933) | SetSpreadColumn | 933~965 | DAILY, WEEKLY, MONTHLY 컬럼 표시 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1250) | FindData_Model | 1250 | SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1538) | FindData_Model_Parallel | 1538 | SetSpreadColumn(siMain) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1676) | FindData_Line | 1676 | SetSpreadColumn(siLine) |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2897) | Set_FPOperationColor | 2897, 2912~2932 | Line 시트 정보, 편집 정보 컬럼 읽기 |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3053) | SetColumnModelVisible | 3053, 3056 | Operation Group A 표시, P 숨김 |
| [SCP0011_ProductionPlan.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.Designer.cs#L1103) | InitializeComponent | 1103~1106 | 헤더 기본 스타일 ColumnHeaderDefaultEnhanced |

## 4. 결과 컬럼 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L1145) | GetLastPlanVersion | 1145~1147 | PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2317) | SetFormationYield1 | 2317 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2371) | SetFormationYield | 2371 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2474) | CalculateSum | 2474, 2609 | measure |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L2857) | SaveData_Line | 2857 | ERR_MESSAGE |
| [SCP0011_ProductionPlan.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0011_ProductionPlan/SCP0011_ProductionPlan.cs#L3282) | SetChangedPeriod | 3282~3283 | FROM_VALUE, TO_VALUE |
