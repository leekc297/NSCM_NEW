# SCP0095 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L52) | 필드 dtCompanyAll | 52 | biz:CommonData.CommonDataList [code=COMPANY_EE] |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L393) | GetBucketType | 393 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L763) | FindDataMain | 763 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L799) | FindDataMainParallel | 799 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC (진입점 미연결) |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L830) | GetDayRange | 830 | SCP.SCM0001_GET_SCP_DAY_PERIOD |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L956) | GetSpdTitle | 956 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 이벤트 배선
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L297) | .ctor | 297 | this.Load += Form_Load |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L513) | InitEvent | 513 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L514) | InitEvent | 514 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L515) | InitEvent | 515 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L516) | InitEvent | 516 | btnItem_Id.Click += btnItem_Id_Click |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L517) | InitEvent | 517 | chkSum.CheckedChanged += chkSum_CheckedChanged |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L518) | InitEvent | 518 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L519) | InitEvent | 519 | spdMain.CellDoubleClick += spdMain_CellDoubleClick |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L520) | InitEvent | 520 | btnMeasure.Click += btnMeasure_Click |

## 3. Grid, 조회조건 코드
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L153) | getDivision | 153 | GetCheckedListValue, CODE |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L168) | getCompany | 168 | GetCheckedListValue, CODE |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L328) | DefineProperty | 328 | SetSpreadColumn(siMain) |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L338) | InitPlanType | 338~343 | r1, r2 의 CODE, NAME |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L354) | InitPlanType | 354 | esiPlanType.Text = MSG00411 |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L403) | CreateSpread | 403~407 | AddSheet(Global PSI Elec, 3, 1, 35), GetSheetInfo, ChangeSheet |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L414) | InitSpread_2 | 414~423 | InitSheet, GetSpdTitle, SetSheetHeaderColumn(siMain, 3), InitSpreadDateColumn, SetSpreadColumn |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L462) | InitSpreadDateColumn | 462~508 | 날짜 컬럼 DB루프, 주말 글자색, 헤더 병합 |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L717) | AfterFindDataParallel | 717~722 | COMPANY_ID, ELEC_MODEL, SORT_ORDER_NO, PSI |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L924) | Set_SumValues | 924 | MEASURE 컬럼 |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L967) | CboBucketType_SelectedIndexChanged | 967 | SetSpreadColumn(siMain) |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L973) | chkSum_CheckedChanged | 973 | SetSpreadColumn(siMain) |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L986) | SetSpreadColumn | 986~1018 | Bucket별 D_, W_, M_ 컬럼 Visible |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L1032) | btnItem_Id_Click | 1032 | txtItem_Id.Text = pop.ItemId |
| [SCP0095_GlobalPSI_Elec.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.cs#L1100) | spdMain_CellDoubleClick | 1100~1104 | SetManualCondition 5회 |

## 4. Designer 속성
| 파일 | 대상 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L140) | usrConditionPanel1 | 140~145 | Dock Top, Size 1129x92, HidePanel |
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L498) | chkSum | 498~503 | Text "Sum", Visible false |
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L612) | LayoutControlItem 라벨 | 612~830 | Division*, Plan-date*, Company, Elec Material, Period, Bucket, Report Type* |
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L873) | spdMain 헤더 스타일 | 873~876 | HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L902) | spdMain | 902~907 | Dock Fill, Size 1129x557 |
| [SCP0095_GlobalPSI_Elec.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0095_GlobalPSI_Elec/SCP0095_GlobalPSI_Elec.Designer.cs#L924) | this | 924 | Text "Shipment Request" |
