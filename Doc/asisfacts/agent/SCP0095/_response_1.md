=== FILE: analysis.md ===
# SCP0095 AS-IS 분석서

## 1. 화면 개요
| 항목 | 내용 |
|---|---|
| 화면ID | SCP0095 |
| 도메인 | SCP |
| 클래스 | SCP0095_GlobalPSI_Elec |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0095_GlobalPSI_Elec\SCP0095_GlobalPSI_Elec.csproj |
| 폼 Text | "Shipment Request" (Designer.cs:924). 화면명 Global PSI Elec 과 다름, 확인 필요 |
| 시트 | Global PSI Elec 1개 |
| 호출 엔드포인트 | 5개. 저장, 삭제 호출 없음 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 34 |
| current | SCP0095_GlobalPSI_Elec.cs | 1110 |
| current | SCP0095_GlobalPSI_Elec.Designer.cs | 1000 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| this.Load | Form_Load > InitControls > GetBucketType | 393 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH |
| this.Load | Form_Load > InitControls > GetDayRange | 830 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH |
| this.Load | Form_Load > CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle | 956 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| cboPlanDate.SelectedIndexChanged | CboPlanDate_SelectedIndexChanged > GetDayRange | 830 | SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH |
| btnMeasure.Click | btnMeasure_Click > InitSpread > InitSpread_2 > GetSpdTitle | 956 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH |
| FindButton | FindButton > FindData > FindDataMain | 763 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH |
| 진입점 미연결 | FindDataMainParallel | 799 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH |
| 진입점 미연결 | 필드 초기화 dtCompanyAll | 52 | biz:CommonData.CommonDataList [code=COMPANY_EE] | BIZ_MATCH |

- dtCompanyAll 은 필드 초기화 식임. 정적 추출에서 진입점이 연결되지 않음. 폼 생성 시점 실행 여부 확인 필요
- FindDataMainParallel(799)과 AfterFindDataParallel(717~722)을 호출하는 진입점 없음. 사용 여부 확인 필요

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 | 호출 위치 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=COMPANY_EE] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드 분기) | SCM_MST_COMPANY_SN | 필드 dtCompanyAll:52 |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | GetBucketType:393 |
| SCP.SCM0001_GET_SCP_DAY_PERIOD | MATCH | 1 | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE. 함수 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | GetDayRange:830 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | MATCH | 1 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | GetSpdTitle:956 |
| SCP.SCP0095_GET_GLOBAL_PSI_ELEC | MATCH | 2 | SCP0095_GET_GLOBAL_PSI_ELEC | SCM_MST_PLAN, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCP_RPT_ELEC_PSI, SCM_SYS_CALENDAR_M, SCP_MST_OPERATION_LT, SCM_MST_SITE. EXEC PR_SCM_SYS_LOG_BATCH. 임시 테이블 #T_SCP0095_* 23개 | FindDataMain:763, FindDataMainParallel:799 |

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 배선 위치 | 처리 내용 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:297 | InitControls, CreateSpread 호출. SP 3개 호출함 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:513 | 처리 내용 추출 없음, 확인 필요 |
| cboBucketType | SelectedIndexChanged | CboBucketType_SelectedIndexChanged | InitEvent:514 | siMain != null 이면 SetSpreadColumn 호출(967) |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:515 | GetDayRange 호출. SCM0001_GET_SCP_DAY_PERIOD 실행 |
| btnItem_Id | Click | btnItem_Id_Click | InitEvent:516 | 팝업 결과 pop.ItemId 를 txtItem_Id.Text 에 넣음(1032). 팝업 클래스 확인 필요 |
| chkSum | CheckedChanged | chkSum_CheckedChanged | InitEvent:517 | siMain != null 이면 SetSpreadColumn 호출(973) |
| spdMain | TopChange | SpdMain_TopChange | InitEvent:518 | 처리 내용 추출 없음, 확인 필요 |
| spdMain | CellDoubleClick | spdMain_CellDoubleClick | InitEvent:519 | SetManualCondition 5회 호출(1100~1104). 넘기는 화면ID, 조건값 확인 필요 |
| btnMeasure | Click | btnMeasure_Click | InitEvent:520 | InitSpread 재실행. SCP0009_GET_SHEET_CALENDAR_3SPAN 실행 |

## 5. Grid 구성 방식
구성 방식: `HYBRID: META(프레임워크) + DB루프(코드) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | 구분 | 내용 |
|---:|---|---|---|
| 1 | CreateSpread:403 | 코드 | AddSheet 로 시트 Global PSI Elec 생성. 인자 3, 1, 35 |
| 2 | InitSpread_2:414 | 코드 | InitSheet(siMain.SheetName) |
| 3 | InitSpread_2:417 | 프레임워크 | GetSpdTitle 로 COLUMN_NAME, SORT_ORDER_NO 조회 |
| 4 | InitSpread_2:419 | 메타 | SetSheetHeaderColumn(siMain, 3). SCM_MST_SHEET_COLUMNS 기준 컬럼 생성, 헤더 3행 |
| 5 | InitSpreadDateColumn:462, 467 | DB루프 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 날짜 컬럼 추가 |
| 6 | InitSpreadDateColumn:472 | 표시 변경 | DAY_CODE 가 SAT 이면 Blue, SUN 이면 Red 글자색 |
| 7 | InitSpreadDateColumn:479~508 | 헤더 병합 | 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, SUM 헤더 병합 |
| 8 | SetSpreadColumn:986~1018 | 표시 변경 | Bucket 값, chkSum 상태로 D_, W_, M_ 컬럼 표시 결정 |

날짜 컬럼 추가 규칙(InitSpreadDateColumn):
- COLUMN_NAME 에서 `IndexOf("B_") > 0` 이면 AddTextColumn, 폭 0, 숨김(462)
- 그 외는 AddNumColumn, 폭 70, 표시(467)

SetSpreadColumn 표시 규칙:
| _bucket_type | 컬럼 Tag | Visible | 줄 |
|---|---|---|---:|
| DAILY | D_ 또는 W_ 로 시작 | true | 986 |
| DAILY | M_ 또는 W_ 로 시작 | chkSum.Checked | 991 |
| WEEKLY | D_ 로 시작 | false | 998 |
| WEEKLY | W_ 로 시작 | true | 1002 |
| WEEKLY | M_ 로 시작 | chkSum.Checked | 1007 |
| MONTHLY | D_ 또는 W_ 로 시작 | false | 1014 |
| MONTHLY | 그 외 | true | 1018 |

- DAILY 에서 W_ 컬럼이 986, 991 두 조건에 걸림. if/else if 구조 여부 원문 확인 필요
- chkSum 은 Designer 에서 Visible false(503). 기본 Checked 값 확인 필요

## 6. Division별 차이
| 구분 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SHEET_COLUMNS 필수+기본/선택 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 | 11/0 |
| SHEET_MEASURE 필수+기본/선택 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 | 8/1 |
| 최종 표시 컬럼 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 |

- Division 14개 컬럼, Measure 구성 같음
- 코드 분기는 _bucket_type, chkSum 기준임. Division 기준 분기 없음
- SP 실행 결과와 매칭된 시트 없음. 실행 결과 컬럼 대조 확인 필요

## 7. 코드가 읽는 데이터 컬럼
| 메서드:줄 | 대상 | 컬럼 |
|---|---|---|
| InitPlanType:338~343 | r1, r2 | CODE, NAME |
| AfterFindDataParallel:717~722 | r | COMPANY_ID, ELEC_MODEL, SORT_ORDER_NO, PSI |
| Set_SumValues:924 | dsBinding.Tables[0].Columns | MEASURE |
| getDivision:153, getCompany:168 | GetCheckedListValue | CODE |
| spdMain_CellDoubleClick:1100~1104 | SetManualCondition | ControlName, ControlValue |

## 8. 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Shipment Request" 와 화면명 Global PSI Elec 차이 | Designer.cs:924 |
| 2 | cboPlanType(Report Type*) 항목 r1, r2 의 출처. 엔드포인트 없음 | InitPlanType:338~343 |
| 3 | esiPlanType Text MSG00411 문구 내용 | InitPlanType:354 |
| 4 | dtCompanyAll 필드 초기화 실행 시점 | 52 |
| 5 | FindDataMainParallel, AfterFindDataParallel 사용 여부 | 799, 717 |
| 6 | CboDivision_SelectedIndexChanged, SpdMain_TopChange 처리 내용 | InitEvent:513, 518 |
| 7 | spdMain_CellDoubleClick 이 여는 화면, 넘기는 조건 5개 | 1100~1104 |
| 8 | btnItem_Id_Click 팝업 클래스 | 1032 |
| 9 | chkSum 숨김 상태 기본 Checked 값, DAILY W_ 컬럼 조건 겹침 | Designer.cs:503, 986, 991 |
| 10 | AddSheet 인자 1, 35 의미 | CreateSpread:403 |
| 11 | SCP0095 SP 내 UPDATE:A 대상 테이블 | SP 원문 |

=== FILE: source_links.md ===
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

=== FILE: web_components.md ===
# SCP0095 화면 컴포넌트 매핑

## 1. 조회조건 컨트롤
| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | Division* | 140x20 | wijmo ComboBox | 필수 표시 * |
| cboPlanDate | UsrCombo | Plan-date* | 130x20 | wijmo ComboBox | 변경 시 SCM0001_GET_SCP_DAY_PERIOD 호출 |
| cboCompany | UsrCheckedList | Company | 153x21 | wijmo MultiSelect | 항목 COMPANY_EE 공통 데이터. 값 CODE |
| txtItem_Id | UsrMultiLineEditor | Elec Material | 184x21 | 여러 줄 입력 + 팝업 버튼 | |
| btnItem_Id | UsrButton | 라벨 없음 | 39x25 | 팝업 버튼 | 결과 pop.ItemId 반영 |
| dCalendar | UsrDateRangePicker3 | Period | 217x22 | wijmo InputDate 2개(시작, 종료) | 기간 기본값 SCM0001 결과. 반영 방식 확인 필요 |
| cboBucketType | UsrCombo | Bucket | 20x20 | wijmo ComboBox | 항목 DM0003_GET_BUCKET_TYPE_CODE. 값 DAILY, WEEKLY, MONTHLY 사용 |
| cboPlanType | UsrCombo | Report Type* | 127x20 | wijmo ComboBox | 항목 출처 확인 필요 |
| esiPlanType | EmptySpaceItem | MSG00411 | 904x24 | 안내 문구 영역 | 문구 내용 확인 필요 |
| chkSum | UsrCheckBox | Sum | 257x22 | 체크박스 | Designer Visible false |
| btnMeasure | UsrButton | 라벨 없음(LayoutItem Text "layoutControlItem10") | 39x25 | 버튼 | Measure 설정 후 Grid 재구성 |
| usrCheckBox1 | UsrCheckBox | Sum | 1105x65 | 미사용 | Visible false. 배치 위치 확인 필요 |
| usrButton1 | UsrButton | 없음 | 75x23 | 미사용 | parent 없음 |

## 2. 화면 배치
- SplitContainer 없음
- usrConditionPanel1: Dock Top, 1129x92, PanelType HidePanel
- spdMain: Dock Fill, 1129x557
- 상하 분할 비율: 조회조건 92 / Grid 557 = 14.2% / 85.8%
- layoutControlGroup2 Size 1129x118. 패널 높이 92 보다 큼, 스크롤 여부 확인 필요

조회조건 줄 구성(LayoutControlItem 폭 기준):
| 항목 | 폭 |
|---|---:|
| Division* | 195 |
| Plan-date* | 195 |
| Company | 212 |
| Elec Material | 260 |
| 팝업 버튼 | 43 |
| Period | 260 |
| Bucket | 65 |
| Sum | 261 |
| Measure 버튼 | 43 |
| Report Type* | 212 |

행 위치(Location) 추출 없음. 줄 배치 확인 필요.

## 3. 시트 Global PSI Elec

### 3-1. 메타 컬럼(SCM_MST_SHEET_COLUMNS 14행)
| COLUMN_NAME | 라벨 | 14개 Division 표시 |
|---|---|---|
| CELL_MODEL | Cell Material | 기본 |
| COMPANY_ID | Company | 기본 |
| ELEC_MODEL | Elec Material | 기본 |
| ELECTRODE_TYPE | Elec Type | 기본 |
| FROM_SITE | From Site | 기본 |
| MEASURE_NAME | Measure | 기본 |
| NICK_NAME | Nick Name | 기본 |
| ORG_DIVISION_ID | Org.Div | 숨김 |
| PLANT_ID | plant | 숨김 |
| PSI | PSI | 기본 |
| TO_SITE | To Site | 기본 |
| UNIT | Unit | 숨김 |
| VALUE1 | Elec Stock<br>(Pancake) | 기본 |
| VALUE2 | Elec Stock<br>(Assy) | 기본 |

- 표시 11개, 숨김 3개. Division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 같음
- 컬럼 순서는 SORT_ORDER_NO 기준. 값 추출 없음, 확인 필요
- VALUE1, VALUE2 라벨은 줄바꿈 포함 원문임

### 3-2. Measure 행(SCM_MST_SHEET_MEASURE 10행)
- 14개 Division 필수+기본 8, 선택 1. 나머지 1행은 VISIBLE_FLAG 또는 VALID_YN 조건 제외
- Measure 코드, 이름 추출 없음, 확인 필요
- 사용자별 선택값은 SCM_MST_TITLESET_USER(24행)에서 SP 가 읽음

### 3-3. 날짜 컬럼(코드 DB루프)
| 조건 | 컴포넌트 처리 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME IndexOf("B_") > 0 | 텍스트 컬럼 | 0 | 숨김 |
| 그 외 | 숫자 컬럼 | 70 | 표시 |
| DAY_CODE SAT | 헤더 글자색 Blue | | |
| DAY_CODE SUN | 헤더 글자색 Red | | |

- 출처: SCP0009_GET_SHEET_CALENDAR_3SPAN 결과의 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME
- 헤더 3행. 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, SUM 헤더 병합(1행 2칸 높이 또는 2행)
- Wijmo FlexGrid columnHeaders 3행 + allowMerging 으로 구현 후보

### 3-4. Bucket, Sum 표시 규칙
| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | 표시(991 조건과 겹침, 확인 필요) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

### 3-5. 헤더 스타일(Designer.cs:873~876)
- HorizontalAlignment General, VerticalAlignment General
- NoteIndicatorColor Red
- Parent ColumnHeaderDefaultEnhanced

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Global PSI Elec | META+코드연결 | CreateSpread:403 AddSheet 시트명과 메타 SHEET_NAME 일치. InitSpread_2:419 SetSheetHeaderColumn 메타 사용 |

- 시트 1개, 하위 시트 없음
- 셀 더블클릭 시 SetManualCondition 으로 다른 화면 조건 전달(1100~1104). 대상 화면 확인 필요

=== FILE: oracle_migration.md ===
# SCP0095 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| SP | 호출 메서드:줄 | 영구 테이블 | EXEC, 함수 | 임시 테이블 |
|---|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | GetBucketType:393 | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| SCM0001_GET_SCP_DAY_PERIOD | GetDayRange:830 | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | CTE_DATE(CTE) |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | GetSpdTitle:956 | SCM_SYS_CALENDAR_M | 없음 | 없음 |
| SCP0095_GET_GLOBAL_PSI_ELEC | FindDataMain:763, FindDataMainParallel:799 | SCM_MST_PLAN, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCP_RPT_ELEC_PSI, SCM_SYS_CALENDAR_M, SCP_MST_OPERATION_LT, SCM_MST_SITE | EXEC PR_SCM_SYS_LOG_BATCH, FN_SCM_SYS_NVL, STRING_SPLIT | 23개 |

### 1-1. SCP0095_GET_GLOBAL_PSI_ELEC 임시 테이블 23개
| 묶음 | 임시 테이블 |
|---|---|
| Measure | #T_SCP0095_MEASURE |
| 원본, 집계 | #T_SCP0095_ELEC_RAW_ALL, #T_SCP0095_ELEC_RAW, #T_SCP0095_ELEC_DATA, #T_SCP0095_ELEC_DATA_ALL, #T_SCP0095_ELEC_DATA_SUM |
| 피벗 | #T_SCP0095_ELEC_PIVOT(CREATE 문), #T_SCP0095_ELEC_PIVOT_SUM |
| LT | #T_SCP0095_ELEC_LT_RAW, #T_SCP0095_ELEC_LT_RAW_ALL, #T_SCP0095_ELEC_LT_FIRST, #T_SCP0095_ELEC_LT_ETC |
| ELEC EOH | #T_SCP0095_ELEC_RAW_EOH, #T_SCP0095_ELEC_DATA_EOH_SUB, #T_SCP0095_ELEC_DATA_EOH |
| EOH | #T_SCP0095_EOH_RAW_EOH, #T_SCP0095_EOH_RAW, #T_SCP0095_EOH_RAW_SUB, #T_SCP0095_EOH_RAW_DATE_SUB1 ~ SUB5 |

- DML: UPDATE 2건(A 별칭, #T_SCP0095_EOH_RAW_DATE_SUB4), DELETE 1건(#T_SCP0095_EOH_RAW_DATE_SUB4)
- UPDATE:A 대상 테이블 원문 확인 필요
- 영구 테이블 쓰기는 PR_SCM_SYS_LOG_BATCH 로그 호출 1건. 그 외 영구 테이블 INSERT, UPDATE, DELETE 없음

## 2. 공통코드 분기
| 호출 | code | 분기 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | COMPANY_EE | UP_FX_GetCommonDataList | SCM_MST_COMPANY_SN |

- 경로: Data.Common[case Type.COMPANY_EE] > Data.CallBizCommonData
- cboCompany 항목 출처. getCompany:168 에서 CODE 값 사용

## 3. FoxQuery 미등록, 직접 호출 SP
- FoxQuery 키 5개 상태 MATCH 4개, BIZ_MATCH 1개. 미등록 0건
- 직접 SQL 문자열 호출 0건
- cboPlanType 항목(InitPlanType:338~343)은 엔드포인트 추출 없음. 코드 내 DataTable 구성 여부 확인 필요

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 사실 | 확인 내용 |
|---:|---|---|---|
| 1 | SCP0095_GET_GLOBAL_PSI_ELEC | #임시 테이블 23개 | GTT 또는 WITH 절 전환 방식 결정 |
| 2 | SCP0095_GET_GLOBAL_PSI_ELEC | REF STRING_SPLIT | MSSQL 전용 함수. 절대 금지 ⑩ 대상. Oracle 분리 함수 또는 REGEXP_SUBSTR + CONNECT BY 로 바꿈 |
| 3 | SCP0095_GET_GLOBAL_PSI_ELEC | CREATE #T_SCP0095_ELEC_PIVOT | 날짜 컬럼 동적 생성 여부 원문 확인 필요. 동적 피벗이면 Oracle 1000칸 한도(ORA-01792) 점검 |
| 4 | SCP0095_GET_GLOBAL_PSI_ELEC | FN_SCM_SYS_NVL | Oracle 함수 존재 여부 미확인 |
| 5 | SCP0095_GET_GLOBAL_PSI_ELEC | EXEC PR_SCM_SYS_LOG_BATCH | 조회 SP 안 로그 쓰기. Oracle 측 PR_SCM_SYS_LOG_BATCH 존재 여부 미확인 |
| 6 | SCP0095_GET_GLOBAL_PSI_ELEC | SCM_MST_TITLESET_USER 24행, SCM_MST_SHEET_MEASURE 10행 | 사용자별 Measure 선택 반영 로직 이관 확인 |
| 7 | SCM0001_GET_SCP_DAY_PERIOD | CTE_DATE, FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 재귀 CTE 여부 원문 확인 필요. 함수 2개 Oracle 존재 여부 미확인 |
| 8 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M 단일 조회 | 결과 컬럼 COLUMN_NAME, COLUMN_LABEL_NAME, DAY_CODE, LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 유지 |
| 9 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL 단일 조회 | 코드값 DAILY, WEEKLY, MONTHLY 유지. 화면 SetSpreadColumn 비교값임 |
| 10 | 4개 SP 공통 | TO-BE PKG 존재 여부 | 사내 ZIOUI1 대상 조회 미실행, 미확인 |

## 5. 난이도 근거
| SP | 근거 |
|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | 테이블 1개 SELECT |
| SCP0009_GET_SHEET_CALENDAR_3SPAN | 테이블 1개 SELECT |
| SCM0001_GET_SCP_DAY_PERIOD | 테이블 2개, 함수 2개, CTE 1개 |
| SCP0095_GET_GLOBAL_PSI_ELEC | 영구 테이블 7개, 임시 테이블 23개, STRING_SPLIT, CREATE 1건, UPDATE 2건, DELETE 1건 |

=== FILE: tobe_design.md ===
# SCP0095 TO-BE 설계 기초

## 1. 조회조건
| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | Y | 확인 필요 | 변경 이벤트 처리 내용 확인 필요 |
| 2 | Plan-date* | cboPlanDate | Y | 확인 필요 | 변경 시 Period 기간 조회(SCM0001_GET_SCP_DAY_PERIOD) |
| 3 | Company | cboCompany | N | COMPANY_EE, SCM_MST_COMPANY_SN | 다중 선택, 값 CODE |
| 4 | Elec Material | txtItem_Id + btnItem_Id | N | 팝업 pop.ItemId | 여러 줄 입력 |
| 5 | Period | dCalendar | 확인 필요 | SCM0001_GET_SCP_DAY_PERIOD | 시작, 종료 |
| 6 | Bucket | cboBucketType | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE | DAILY, WEEKLY, MONTHLY |
| 7 | Report Type* | cboPlanType | Y | 확인 필요 | 항목 r1, r2 의 CODE, NAME |
| 8 | Sum | chkSum | N | 체크 값 | AS-IS Visible false. TO-BE 노출 여부 확인 필요 |

- 필수 여부는 라벨 끝 * 기준임. 조회 전 검증 코드 추출 없음, 확인 필요
- TB_FX_SearchCondition 21행 존재. 조건 저장, 복원 항목 대조 확인 필요

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAY_PERIOD, SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, 기간 조회, 날짜 헤더 조회 3건 |
| Company 항목 | 필드 dtCompanyAll | biz:CommonData.CommonDataList [code=COMPANY_EE] | 공통 콤보 조회 |
| Plan-date 변경 | CboPlanDate_SelectedIndexChanged | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 |
| Division 변경 | CboDivision_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | 없음 | FE 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | FE 컬럼 표시 전환 |
| Elec Material 팝업 | btnItem_Id_Click | 없음 | 팝업 화면 확인 필요 |
| Measure 버튼 | btnMeasure_Click | SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회 + Grid 재구성 |
| 조회 | FindButton > FindData > FindDataMain | SCP0095_GET_GLOBAL_PSI_ELEC | 메인 조회 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 없음 | 다른 화면 열기 + 조건 5개 전달. 대상 확인 필요 |

- FindDataMainParallel(799)은 진입점 없음. TO-BE 반영 대상 여부 확인 필요

## 3. Division별 Grid 변형
- Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 고정 컬럼 11개 표시, 3개 숨김(ORG_DIVISION_ID, PLANT_ID, UNIT)
- Measure 필수+기본 8, 선택 1. Division 간 차이 없음
- 컬럼 변형은 Bucket 값과 Sum 체크로만 생김
  - DAILY: D_ 표시, W_ 표시, M_ 는 Sum 체크 따름
  - WEEKLY: D_ 숨김, W_ 표시, M_ 는 Sum 체크 따름
  - MONTHLY: D_, W_ 숨김, 나머지 표시
- 날짜 컬럼 중 IndexOf("B_") > 0 컬럼은 폭 0 숨김
- 헤더 3행 병합, 토요일 Blue, 일요일 Red

## 4. 권한
| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 5행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| TB_FX_Favorite | 1행 |
| 저장, 삭제 호출 | 없음 |

- 코드 기준 기능은 R(조회)만 있음
- 그룹별 C, U, D 플래그 값 추출 없음, 확인 필요

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | 화면명 Global PSI Elec 과 폼 Text "Shipment Request" 중 TO-BE 메뉴명 |
| 2 | Report Type* 항목 출처, MSG00411 문구 |
| 3 | Division*, Plan-date* 콤보 항목 출처 |
| 4 | Sum 체크박스 노출 여부, 기본값 |
| 5 | DAILY W_ 컬럼 조건 겹침(986, 991) 처리 결과 |
| 6 | 셀 더블클릭 대상 화면, 전달 조건 5개 |
| 7 | Elec Material 팝업 화면 |
| 8 | SpdMain_TopChange 처리 내용 |
| 9 | Measure 10행 코드, 이름, 표시 순서 |
| 10 | 고정 컬럼 SORT_ORDER_NO 순서 |
| 11 | SP 실행 결과와 메타 시트 컬럼 대조. grid 단계 미실행 |
| 12 | 4개 SP TO-BE PKG 존재 여부. 사내 ZIOUI1 미조회 |
