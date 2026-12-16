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
