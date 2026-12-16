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
