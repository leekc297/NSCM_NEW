=== FILE: analysis.md ===
# SCP0031 Global PSI AS-IS 분석서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0031 |
| 도메인 | SCP (Analysis) |
| 클래스 | SCP0031_GlobalPSI |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\SCP0031_GlobalPSI.csproj |
| 폼 Text | "Shipment Plan SEMI" (Designer.cs:938). 화면명 Global PSI와 다름. 메뉴 표시명은 확인 필요 |
| 시트 | Global PSI 1개 |
| 저장 기능 | 저장 엔드포인트 없음. 조회 전용 화면임 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0031_GlobalPSI\SCP0031_GlobalPSI.cs | 1181 |
| current | SCP0031_GlobalPSI\SCP0031_GlobalPSI.Designer.cs | 1008 |
| current | SCP0031_GlobalPSI\Properties\AssemblyInfo.cs | 34 |
| shared | 없음 | |
| legacy | 없음 | |

- SCP0031_GlobalPSI.cs 안에 클래스 SCPPlan 이 함께 있음. GetPeriodRange(1062~1063줄)가 HORIZON_END_DATE, DIFF_WEEK 를 읽음. 호출 엔드포인트는 추출되지 않아 확인 필요

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| Form_Load (this.Load) | Form_Load > InitControls > SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision] | BIZ_MATCH |
| Form_Load (this.Load) | Form_Load > InitControls > SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision] | BIZ_MATCH |
| Form_Load (this.Load) | Form_Load > InitControls > GetBucketType | 805 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH |
| Form_Load (this.Load) | Form_Load > CreateSpread > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| CboDivision_SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision] | BIZ_MATCH |
| CboDivision_SelectedIndexChanged | CboDivision_SelectedIndexChanged > SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision] | BIZ_MATCH |
| FindButton | FindButton > FindData_Main | 575 | SCP.SCP0031_GET_GLOBAL_PSI | MATCH |
| FindButton | FindButton > FindData_Main > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| btnMeasure_Click | btnMeasure_Click > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| CboBucketType_SelectedIndexChanged | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| ChkAll_CheckedChanged | ChkAll_CheckedChanged > InitSpread > GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |

- 조회 순서: FindData_Main 이 SCP0031_GET_GLOBAL_PSI 를 호출하고 InitSpread 로 헤더를 다시 만듦. 두 호출의 선후는 확인 필요
- FindData_Main:532 에서 GetCheckedListValue 로 CheckedList 의 CODE 값을 모아 조회 파라미터로 넘김. 대상 컨트롤은 확인 필요

## 3. 엔드포인트 목록

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=FromSiteByDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP (코드분기) | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION, STRING_SPLIT |
| `biz:CommonData.CommonDataList` [code=ToSiteByDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP (코드분기) | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION, STRING_SPLIT |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M |
| `SCP.SCP0031_GET_GLOBAL_PSI` | MATCH | 1 | SCP0031_GET_GLOBAL_PSI | SCP_ANL_PSI_GLOBAL, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_DNM_PRODUCT_RESULT_V, SCP_MST_FINAL_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_DNM_EXFACTORY_RESULT, DM_PLN_SALES_PLAN_RESULT, SCM_MST_DIVISION, FN_GET_DIVISION_DIV, UF_FX_STRING_SPLIT, STRING_SPLIT, 임시 테이블 #TBLDYNAMICPIVOT_SCP0031* 9종 |

- CommonDataList 2건은 SetChangedControl 425줄, 450줄에서 UserInfoContext.Current.NowGroupID 를 넘김. UP_FX_GetCommonDataList 와 UP_FX_GetCommonDataList_SCP 중 실제 호출 SP 는 확인 필요
- 주석 처리된 호출 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 호출 엔드포인트 |
|---|---|---|---|---|
| this.btnMeasure | Click | `btnMeasure_Click` | Designer InitializeComponent:405 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| this | Load | `Form_Load` | .ctor:151 | CommonDataList 2건, DM0003, SCP0009 |
| this.btnItem_Id | Click | `BtnItem_Id_Click` | InitEvent:330 | 추출 없음. 935줄에서 txtItemId.Text = itemId. 팝업 출처 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:331 | 추출 없음. 동작 확인 필요 |
| this.chkSum | CheckedChanged | `ChkSum_CheckedChanged` | InitEvent:332 | 없음. 880줄 siMain != null 이면 SetSpreadColumn |
| this.cboBucketType | SelectedIndexChanged | `CboBucketType_SelectedIndexChanged` | InitEvent:333 | SCP0009. 869줄 chkAll.Checked 이고 siMain != null 이면 SetSpreadColumn |
| this.chkAll | CheckedChanged | `ChkAll_CheckedChanged` | InitEvent:335 | SCP0009 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:337 | 추출 없음. 동작 확인 필요 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:339 | CommonDataList 2건 |
| cboPlanDate | SelectedIndexChanged | `CboPlanDate_SelectedIndexChanged` | InitEvent:340 | 추출 없음 |
| cboPlanType | SelectedIndexChanged | `CboPlanType_SelectedIndexChanged` | InitEvent:341 | 추출 없음 |
| cboPlanSeq | SelectedIndexChanged | `CboPlanSeq_SelectedIndexChanged` | InitEvent:342 | 추출 없음 |

- RefreshPlanDate:390, RefreshPlanType:397~398, RefreshPlanSeq:407~409 가 GetCheckedListValue 를 호출함. Plan-date, Plan-type, Seq 콤보 데이터 출처 SP 는 추출되지 않아 확인 필요
- 핸들러와 RefreshPlan* 메서드의 호출 관계는 확인 필요

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:232 | AddSheet(spdMain, "Global PSI", 3, 1, 20). 인자 3, 1, 20 의미 확인 필요 |
| 고정 컬럼 | InitSpread:244 | SetSheetHeaderColumn(spdInfo, 3). SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성, 헤더 3줄 |
| 날짜 컬럼 | InitSpread:245 → InitSpreadDateColumn:282~324 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과(dsSpdTitle)를 행 단위로 돌며 컬럼 추가 |
| 표시 제어 | InitSpread:247 → SetSpreadColumn:357~382 | cboBucketType 값과 chkSum 으로 D_, W_, M_ 컬럼 표시 결정 |

### 5-1. 날짜 컬럼 규칙 (InitSpreadDateColumn)

| 줄 | 조건 | 처리 |
|---:|---|---|
| 282 | COLUMN_NAME 안 "B_" 위치 > 0 | AddTextColumn, 폭 0, 숨김 |
| 286 | 위 조건 아님 | AddNumColumn, 폭 70, 표시 |
| 290 | DAY_CODE = SAT 또는 SUN | ForeColor SAT = Blue, SUN = Red |
| 296~324 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 값이 바뀌는 지점 | 헤더 0줄 대분류 병합, 1줄 소분류 병합, 구간 시작에 "SUM" 헤더 |

### 5-2. Bucket 별 컬럼 표시 (SetSpreadColumn)

| Bucket | D_ 컬럼 | W_ 컬럼 | M_ 컬럼 | 줄 |
|---|---|---|---|---|
| DAILY | 표시 | chkSum.Checked | chkSum.Checked | 357, 361 |
| WEEKLY | 숨김 | 표시 | chkSum.Checked | 366, 369, 373 |
| MONTHLY | 숨김 | 숨김 | 표시 | 378, 382 |

- DAILY 에서 W_ 컬럼은 357줄 true 설정 뒤 361줄 chkSum.Checked 로 다시 설정됨. 정적 분석 기준이며 실행 확인 필요

### 5-3. Division 별 차이

- 대상 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)
- SCM_MST_SHEET_COLUMNS 기본 15 / 선택 0, SCM_MST_SHEET_MEASURE 기본 16 / 선택 0. 14개 division 값 같음
- 최종 표시 컬럼 15개, division 별 차이 없음
- 코드 분기에 division 비교 없음. 분기 판단불가 0건
- SP 실행 결과와 매칭된 시트 없음. 실행 결과 컬럼 대조는 확인 필요

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Shipment Plan SEMI" 와 화면명 Global PSI 불일치 | Designer.cs:938 |
| 2 | Plan-date, Plan-type, Seq 콤보 데이터 출처 SP | RefreshPlanDate:390, RefreshPlanType:397, RefreshPlanSeq:407 엔드포인트 미추출 |
| 3 | SCPPlan.GetPeriodRange 호출 SP | cs:1062~1063 |
| 4 | BtnItem_Id_Click 팝업 화면 | cs:935 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 | InitEvent:331, 337 |
| 6 | btnMeasure 버튼 Text, Measure 선택 동작 여부 | Designer.cs:399, Text 속성 미추출 |
| 7 | usrButton1(75x23) 배치 위치, 용도 | parent 없음, LayoutControlItem 연결 없음 |
| 8 | CommonDataList 코드분기 실제 SP | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP |
| 9 | SCM_MST_SHEET_MEASURE 16행 Measure 명칭, 순서 | dbmeta CSV 내용 미포함 |
| 10 | AddSheet 인자 3, 1, 20 의미 | CreateSpread:232 |

=== FILE: source_links.md ===
# SCP0031 소스 링크

경로 기준: AS-IS 소스 루트 `06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0031_GlobalPSI\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L425) | SetChangedControl | 425 | biz:CommonData.CommonDataList [code=FromSiteByDivision], NowGroupID 전달 |
| [SCP0031_GlobalPSI.cs:450](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L450) | SetChangedControl | 450 | biz:CommonData.CommonDataList [code=ToSiteByDivision], NowGroupID 전달 |
| [SCP0031_GlobalPSI.cs:575](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L575) | FindData_Main | 575 | SCP.SCP0031_GET_GLOBAL_PSI |
| [SCP0031_GlobalPSI.cs:805](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L805) | GetBucketType | 805 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [SCP0031_GlobalPSI.cs:827](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L827) | GetSpdTitle | 827 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.Designer.cs:405](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L405) | InitializeComponent | 405 | btnMeasure.Click += btnMeasure_Click |
| [SCP0031_GlobalPSI.cs:151](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L151) | .ctor | 151 | Load += Form_Load |
| [SCP0031_GlobalPSI.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L330) | InitEvent | 330 | btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0031_GlobalPSI.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L331) | InitEvent | 331 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0031_GlobalPSI.cs:332](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L332) | InitEvent | 332 | chkSum.CheckedChanged += ChkSum_CheckedChanged |
| [SCP0031_GlobalPSI.cs:333](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L333) | InitEvent | 333 | cboBucketType.SelectedIndexChanged += CboBucketType_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L335) | InitEvent | 335 | chkAll.CheckedChanged += ChkAll_CheckedChanged |
| [SCP0031_GlobalPSI.cs:337](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L337) | InitEvent | 337 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0031_GlobalPSI.cs:339](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L339) | InitEvent | 339 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:340](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L340) | InitEvent | 340 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:341](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L341) | InitEvent | 341 | cboPlanType.SelectedIndexChanged += CboPlanType_SelectedIndexChanged |
| [SCP0031_GlobalPSI.cs:342](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L342) | InitEvent | 342 | cboPlanSeq.SelectedIndexChanged += CboPlanSeq_SelectedIndexChanged |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:232](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L232) | CreateSpread | 232 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 3, 1, 20) |
| [SCP0031_GlobalPSI.cs:233](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L233) | CreateSpread | 233~234 | GetSheetInfo, ChangeSheet |
| [SCP0031_GlobalPSI.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L241) | InitSpread | 241 | InitSheet(SpdSheet.shtMain) |
| [SCP0031_GlobalPSI.cs:242](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L242) | InitSpread | 242 | GetSpdTitle 호출 |
| [SCP0031_GlobalPSI.cs:244](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L244) | InitSpread | 244 | SetSheetHeaderColumn(spdInfo, 3) |
| [SCP0031_GlobalPSI.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L245) | InitSpread | 245 | InitSpreadDateColumn(spdInfo, spdInfo.nIdxData) |
| [SCP0031_GlobalPSI.cs:247](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L247) | InitSpread | 247 | SetSpreadColumn(siMain) |
| [SCP0031_GlobalPSI.cs:282](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L282) | InitSpreadDateColumn | 282 | "B_" 컬럼 AddTextColumn 폭 0 숨김 |
| [SCP0031_GlobalPSI.cs:286](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L286) | InitSpreadDateColumn | 286 | AddNumColumn 폭 70 |
| [SCP0031_GlobalPSI.cs:290](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L290) | InitSpreadDateColumn | 290 | SAT Blue, SUN Red |
| [SCP0031_GlobalPSI.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L296) | InitSpreadDateColumn | 296~324 | ColumnHeaderSpan 대분류, 소분류, "SUM" 병합 12건 |
| [SCP0031_GlobalPSI.cs:357](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L357) | SetSpreadColumn | 357~361 | DAILY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:366](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L366) | SetSpreadColumn | 366~373 | WEEKLY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L378) | SetSpreadColumn | 378~382 | MONTHLY 표시 규칙 |
| [SCP0031_GlobalPSI.cs:869](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L869) | CboBucketType_SelectedIndexChanged | 869 | chkAll.Checked, siMain != null 이면 SetSpreadColumn |
| [SCP0031_GlobalPSI.cs:880](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L880) | ChkSum_CheckedChanged | 880 | siMain != null 이면 SetSpreadColumn |
| [SCP0031_GlobalPSI.Designer.cs:892](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L892) | InitializeComponent | 892~895 | 헤더 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 데이터 컬럼 읽기, 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0031_GlobalPSI.cs:181](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L181) | InitControls | 181~189 | dr, dataRow 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:390](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L390) | RefreshPlanDate | 390 | GetCheckedListValue |
| [SCP0031_GlobalPSI.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L397) | RefreshPlanType | 397~398 | GetCheckedListValue 2건 |
| [SCP0031_GlobalPSI.cs:407](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L407) | RefreshPlanSeq | 407~409 | GetCheckedListValue 3건 |
| [SCP0031_GlobalPSI.cs:420](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L420) | SetChangedControl | 420 | GetCheckedListValue |
| [SCP0031_GlobalPSI.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L432) | SetChangedControl | 432~442 | From Site 결과 dr1, drRow, drtmp 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:457](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L457) | SetChangedControl | 457~467 | To Site 결과 dr1, drRow, drtmp 의 CODE, NAME |
| [SCP0031_GlobalPSI.cs:532](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L532) | FindData_Main | 532 | GetCheckedListValue 조회 파라미터 |
| [SCP0031_GlobalPSI.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L634) | Set_SumValues | 634 | dsBinding.Tables[0].Columns["measure"] |
| [SCP0031_GlobalPSI.cs:935](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L935) | BtnItem_Id_Click | 935 | txtItemId.Text = itemId |
| [SCP0031_GlobalPSI.cs:1062](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.cs#L1062) | SCPPlan.GetPeriodRange | 1062~1063 | HORIZON_END_DATE, DIFF_WEEK |
| [SCP0031_GlobalPSI.Designer.cs:938](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0031_GlobalPSI/SCP0031_GlobalPSI.Designer.cs#L938) | InitializeComponent | 938 | 폼 Text "Shipment Plan SEMI" |

=== FILE: web_components.md ===
# SCP0031 화면 구성 (React, Wijmo)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 182x20 | Wijmo ComboBox, 필수 |
| dCalendar | UsrDateRangePicker3 | "Period*" (layoutControlItem7) | 210x22 | 기간 입력 (InputDate 2개), 필수 |
| cboPlanDate | UsrCombo | "Plan-date*" (PlanDate) | 172x20 | Wijmo ComboBox, 필수 |
| cboPlanType | UsrCombo | "Plan-type*" (PlanType) | 151x20 | Wijmo ComboBox, 필수 |
| cboPlanSeq | UsrCombo | "Seq*" (SEQ) | 105x20 | Wijmo ComboBox, 필수 |
| txtItemId | UsrMultiLineEditor | "Material" (lblItemId) | 168x21 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 라벨 없음 (layoutControlItem4) | 39x25 | 품목 선택 팝업 버튼 |
| btnMeasure | UsrButton | 라벨 없음 (layoutControlItem3) | 39x25 | 버튼. Text, 용도 확인 필요 |
| txtNickName | TextBox | "Nick Name" (layoutControlItem13) | 76x25 | 텍스트 입력 |
| clbFromSite | UsrCheckedList2 | "From Site" (layoutControlItem1) | 191x21 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList2 | "To Site" (lblToSite) | 162x21 | Wijmo MultiSelect |
| cboBucketType | UsrCombo | "Bucket" (lblBucket) | 129x20 | Wijmo ComboBox (DAILY, WEEKLY, MONTHLY) |
| chkAll | UsrCheckBox | "ALL" (layoutControlItem5) | 33x20 | 체크박스 |
| chkSum | UsrCheckBox | "Sum" (layoutControlItem2) | 280x20 | 체크박스 |
| spdMain | FpSpread | 시트 "Global PSI" | 1415x574 | Wijmo FlexGrid, 컬럼 헤더 3줄 병합 |
| usrButton1 | UsrButton | 없음 | 75x23 | LayoutControlItem 연결 없음. 사용 여부 확인 필요 |

## 2. 화면 배치

- SplitContainer 없음
- 상/하 2단. pnlCondition Dock Top 높이 75, spdMain Dock Fill 높이 574
- 높이 비율 조회조건 11.6%, Grid 88.4% (75 / 649, 574 / 649). 폭 1415
- pnlCondition UsrPanelType = HidePanel
- 조회조건 2줄. 높이 29 항목 8개(lblCombo1, lblItemId, layoutControlItem3, layoutControlItem4, emptySpaceItem1, layoutControlItem13, lblToSite, layoutControlItem1), 높이 26 항목 8개(PlanDate, PlanType, SEQ, layoutControlItem2, lblBucket, emptySpaceItem3, layoutControlItem5, layoutControlItem7). 줄별 폭 합 1395
- 줄 안 좌우 순서는 Location 미추출로 확인 필요

## 3. 시트별 Grid 컬럼

### 3-1. Global PSI 고정 컬럼 (SCM_MST_SHEET_COLUMNS, grid_effective 기준)

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division | 기본 |
| DEPT_NAME | Team | 기본 |
| ITEM_ID | Material | 기본 |
| NICK_NAME | Nick Name | 기본 |
| CELL_ITEM_ID | Cell Item ID | 기본 |
| CELL_QTY_PACK | Cell qty/Pack | 기본 |
| FROM_SITE_DESCRIPTION | From Site | 기본 |
| TO_SITE_DESCRIPTION | To Site | 기본 |
| FROM_BOH_QTY | BOH (From Site) | 기본 |
| TO_BOH_QTY | BOH (To Site) | 기본 |
| INCOTERMS | Incoterms | 기본 |
| LT_DAY | L/T(Day) | 기본 |
| TRANSPORT_MODE_LINE | Trans Mode or Line | 기본 |
| OPERATION_GROUP_NAME | Operation Group | 기본 |
| measure_label | Measure | 기본 |
| OPERATION_GROUP | Operation Group | 숨김 |
| measure | Measure | 숨김 |
| MEASURE_COLOR | MEASURE_COLOR | 숨김 |
| MEASURE_ORDER_NO | MEASURE_ORDER_NO | 숨김 |

- 컬럼 순서는 grid_effective 행 순서와 다름. SORT_ORDER_NO 기준 순서는 확인 필요
- 메타 행 19건, 표시 15건, 숨김 4건

### 3-2. 날짜 컬럼 (코드 DB 루프)

- 출처 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과의 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME
- COLUMN_NAME 안 "B_" 위치 > 0 이면 텍스트 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70
- 토요일 글자색 Blue, 일요일 Red
- 헤더 0줄 대분류, 1줄 소분류, 2줄 COLUMN_LABEL_NAME. 대분류, 소분류 구간 시작에 "SUM" 헤더
- 컬럼 태그 접두어 D_, W_, M_ 로 Bucket 별 표시 결정

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | chkSum 체크 시 표시 | chkSum 체크 시 표시 |
| WEEKLY | 숨김 | 표시 | chkSum 체크 시 표시 |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-3. Measure 행

- SCM_MST_SHEET_MEASURE 16행. 14개 division 같음
- Measure 명칭, 순서, MEASURE_COLOR 값은 dbmeta CSV 원문 확인 필요
- Set_SumValues(634줄)가 measure 컬럼 기준으로 합계 처리함. 합계 규칙은 확인 필요

### 3-4. Division 별 표시 차이

- 14개 division 표시 컬럼 15개로 같음. 차이 없음

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Global PSI | META+코드연결 | CreateSpread:232 AddSheet, InitSpread:244 SetSheetHeaderColumn, InitSpread:245 InitSpreadDateColumn |

- 시트 1개. 다른 시트, 팝업 Grid 연결 없음

=== FILE: oracle_migration.md ===
# SCP0031 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블, 함수 | EXEC 체인 |
|---|---|---|---|
| SCP0031_GET_GLOBAL_PSI | FindData_Main:575 | SCP_ANL_PSI_GLOBAL, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_DNM_PRODUCT_RESULT_V, SCP_MST_FINAL_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_DNM_EXFACTORY_RESULT, DM_PLN_SALES_PLAN_RESULT, SCM_MST_DIVISION, FN_GET_DIVISION_DIV, UF_FX_STRING_SPLIT, STRING_SPLIT | 하위 SP EXEC 없음. 동적 SQL 있음 (DYNAMIC@SCP0031_GET_GLOBAL_PSI) |
| DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:805 | SCM_ADM_LOOKUP_MASTER_DETAIL | 하위 EXEC 없음 |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:827 | SCM_SYS_CALENDAR_M | 하위 EXEC 없음 |

### 1-1. SCP0031_GET_GLOBAL_PSI 임시 테이블 (9종)

| 임시 테이블 | 작업 |
|---|---|
| #TBLDYNAMICPIVOT_SCP0031 | CREATE, INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_RESULT | CREATE, INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_NICKITEM | INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_RANK | INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_ITEM | INSERT |
| #TBLDYNAMICPIVOT_SCP0031_MEASURE | INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_TEMP | INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_LOAD | INSERT, SELECT |
| #TBLDYNAMICPIVOT_SCP0031_FNL | INSERT, SELECT |

- UPDATE:A 1건 있음. 별칭 대상 UPDATE 구문 형식은 원문 확인 필요

## 2. 공통코드 분기

| code | 호출 | SP | 테이블 |
|---|---|---|---|
| FromSiteByDivision | SetChangedControl:425 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION, STRING_SPLIT |
| ToSiteByDivision | SetChangedControl:450 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION, STRING_SPLIT |

- 두 코드 모두 NowGroupID 를 넘기고 TB_FX_USERGROUPAUTHEXTENTION 으로 사용자 그룹 권한 Site 를 거름. 두 SP 중 실제 분기 SP 는 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건. 엔드포인트 3건 MATCH, biz 2건 BIZ_MATCH
- 직접 SQL 호출 0건
- 엔드포인트 미추출 지점 4곳: RefreshPlanDate:390, RefreshPlanType:397, RefreshPlanSeq:407, SCPPlan.GetPeriodRange:1062. 호출 SP 확인 필요
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0031_GET_GLOBAL_PSI | STRING_SPLIT 사용. MSSQL 키워드 잔존 금지 대상. UF_FX_STRING_SPLIT 대체 함수와 함께 Oracle 함수로 바꿔야 함 |
| 2 | SCP0031_GET_GLOBAL_PSI | 동적 피벗 SQL. Bucket, Period 에 따라 날짜 컬럼 수가 바뀜. Oracle 컬럼 1000개 한도(ORA-01792) 기간 점검 필요 |
| 3 | SCP0031_GET_GLOBAL_PSI | # 임시 테이블 9종을 GTT 또는 WITH 절로 바꿔야 함 |
| 4 | SCP0031_GET_GLOBAL_PSI | UPDATE:A 별칭 UPDATE. Oracle MERGE 또는 서브쿼리 UPDATE 전환 여부 원문 확인 필요 |
| 5 | SCP0031_GET_GLOBAL_PSI | FN_GET_DIVISION_DIV 함수 Oracle 존재 여부 확인 필요 |
| 6 | SCP0031_GET_GLOBAL_PSI | SCM_MST_TITLESET_USER 를 읽음. 사용자별 Title 설정(메타 128행) 반영 방식 확인 필요 |
| 7 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | STRING_SPLIT 사용 |
| 8 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL 단일 조회 |
| 9 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M 단일 조회. 결과 컬럼 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 를 FE 가 그대로 씀 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0031_GET_GLOBAL_PSI | 상 | 참조 테이블 14개, 임시 테이블 9종, 동적 SQL, STRING_SPLIT 2종, 별칭 UPDATE |
| DM0003_GET_BUCKET_TYPE_CODE | 하 | 테이블 1개 SELECT |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 하 | 테이블 1개 SELECT |
| UP_FX_GetCommonDataList(_SCP) | 중 | 테이블 2개, STRING_SPLIT, 코드분기 |

=== FILE: tobe_design.md ===
# SCP0031 TO-BE 설계 초안

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 |
|---:|---|---|---|---|
| 1 | Division* | cboDivision | Y | InitControls CODE, NAME. SP 확인 필요 |
| 2 | Period* | dCalendar | Y | 기간 기본값 확인 필요 |
| 3 | Plan-date* | cboPlanDate | Y | 확인 필요 |
| 4 | Plan-type* | cboPlanType | Y | 확인 필요 |
| 5 | Seq* | cboPlanSeq | Y | 확인 필요 |
| 6 | Material | txtItemId + btnItem_Id | N | 여러 줄 입력, 품목 팝업 |
| 7 | Nick Name | txtNickName | N | 직접 입력 |
| 8 | From Site | clbFromSite | N | CommonDataList code=FromSiteByDivision |
| 9 | To Site | clbToSite | N | CommonDataList code=ToSiteByDivision |
| 10 | Bucket | cboBucketType | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE |
| 11 | ALL | chkAll | N | 체크박스 |
| 12 | Sum | chkSum | N | 체크박스 |

- 순서는 LayoutControlItem 높이 기준 그룹이며 좌우 배치 순서는 확인 필요
- 필수 여부는 라벨 끝 "*" 기준임

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | DM.DM0003_GET_BUCKET_TYPE_CODE, CommonDataList 2건, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, Site 목록 조회 2건, 날짜 헤더 조회 |
| Division 변경 | CboDivision_SelectedIndexChanged | CommonDataList FromSiteByDivision, ToSiteByDivision | Site 목록 재조회 |
| Plan-date, Plan-type, Seq 변경 | CboPlanDate/CboPlanType/CboPlanSeq_SelectedIndexChanged | 미추출 | 하위 콤보 재조회. SP 확인 필요 |
| 조회 | FindButton > FindData_Main | SCP.SCP0031_GET_GLOBAL_PSI, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 1건 + 날짜 헤더 조회 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회, 컬럼 표시 재적용 |
| ALL 체크 | ChkAll_CheckedChanged | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회 |
| Sum 체크 | ChkSum_CheckedChanged | 없음 | FE 컬럼 표시만 바꿈 |
| btnMeasure 클릭 | btnMeasure_Click | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회. 버튼 용도 확인 필요 |
| 품목 버튼 | BtnItem_Id_Click | 없음 | 품목 선택 팝업 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미추출 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미추출 | 확인 필요 |

## 3. Grid 변형 요약

- 시트 Global PSI 1개. 고정 컬럼 19개(표시 15, 숨김 4) + 날짜 컬럼(SCP0009 결과 행 수만큼)
- Measure 행 16개(SCM_MST_SHEET_MEASURE)
- 14개 division 표시 컬럼 15개 같음. division 별 변형 없음
- Bucket 별 D_, W_, M_ 컬럼 표시 규칙 3가지와 chkSum 연동은 web_components.md 3-2 표 기준

## 4. 권한(C/R/U/D)

- 저장, 삭제, 수정 엔드포인트 0건. 조회(R) 기능만 있음
- TB_FX_GroupMenuAuth 12행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 그룹별 권한 값은 원문 확인 필요
- From Site, To Site 목록은 NowGroupID 기준 TB_FX_USERGROUPAUTHEXTENTION 으로 사용자 그룹 Site 만 보여 줌
- TB_FX_SearchCondition 873행(조회조건 저장), TB_FX_Favorite 85행 있음. TO-BE 조회조건 저장 기능 반영 여부 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 화면명 "Shipment Plan SEMI"(폼 Text)와 Global PSI 중 메뉴 표시명 |
| 2 | Plan-date, Plan-type, Seq 콤보 SP, 연쇄 갱신 순서 |
| 3 | Period 기본값, SCPPlan.GetPeriodRange(HORIZON_END_DATE, DIFF_WEEK) 사용처 |
| 4 | btnMeasure Text, Measure 선택 기능 여부 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 6 | Measure 16행 명칭, 순서, 색상(MEASURE_COLOR) |
| 7 | Set_SumValues 합계 규칙 |
| 8 | DAILY 에서 W_ 컬럼 최종 표시값(357줄 true, 361줄 chkSum.Checked) 실행 확인 |
| 9 | SP 실행 결과 컬럼과 메타 19행 대조. grid 단계 미실행 |
| 10 | usrButton1 사용 여부 |
