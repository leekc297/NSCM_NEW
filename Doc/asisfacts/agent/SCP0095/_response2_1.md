=== FILE: business_analysis.md ===
# SCP0095 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0095 |
| 클래스 | SCP0095_GlobalPSI_Elec |
| 화면명 | Global PSI Elec (시트명 기준) |
| 폼 Text | "Shipment Request" (Designer.cs:924). 화면명과 다름, 확인 필요 |
| 업무 목적 | Elec Material(ELEC_MODEL) 단위 PSI 값을 Company, 기간, Bucket 기준으로 날짜 컬럼에 펼쳐 조회함 |
| 데이터 원천 | SCP_RPT_ELEC_PSI 를 SP SCP0095_GET_GLOBAL_PSI_ELEC 가 읽음 |
| 범위 | 조회 전용임. 저장, 삭제 엔드포인트 없음 |
| 호출 엔드포인트 | 5개 |
| 주석 처리된 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 진입 | Form_Load 가 InitControls, CreateSpread 실행. DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCM0001_GET_SCP_DAY_PERIOD, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 호출함 | Bucket 콤보 항목, Period 기본 기간, 시트 Global PSI Elec 헤더 생성됨 |
| 2 | Company 항목 표시 | 필드 dtCompanyAll 초기화 식이 biz:CommonData.CommonDataList [code=COMPANY_EE] 호출함 | Company 목록 채워짐. 실행 시점 확인 필요 |
| 3 | Plan-date* 변경 | CboPlanDate_SelectedIndexChanged 가 GetDayRange 실행. SCP.SCM0001_GET_SCP_DAY_PERIOD 호출함 | Period 기간 갱신됨. 반영 방식 확인 필요 |
| 4 | Bucket 변경 | CboBucketType_SelectedIndexChanged 가 siMain != null 일 때 SetSpreadColumn 호출함(967) | D_, W_, M_ 날짜 컬럼 표시 전환됨. 서버 호출 없음 |
| 5 | Sum 체크 변경 | chkSum_CheckedChanged 가 siMain != null 일 때 SetSpreadColumn 호출함(973) | M_ 컬럼 표시 전환됨. chkSum 은 Designer Visible false 라 화면 노출 확인 필요 |
| 6 | Elec Material 팝업 | btnItem_Id_Click 이 팝업을 열고 pop.ItemId 를 txtItem_Id.Text 에 넣음(1032) | 자재 ID 입력됨. 팝업 클래스 확인 필요 |
| 7 | Measure 버튼 클릭 | btnMeasure_Click 이 InitSpread 재실행. SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN 호출함 | 그리드 헤더, 날짜 컬럼 재구성됨 |
| 8 | 조회 버튼 클릭 | FindButton > FindData > FindDataMain(763) 이 SCP.SCP0095_GET_GLOBAL_PSI_ELEC 호출함 | 그리드에 결과 표시됨 |
| 9 | 셀 더블클릭 | spdMain_CellDoubleClick 이 SetManualCondition 5회 호출함(1100~1104) | 다른 화면에 조건 5개 전달함. 대상 화면 확인 필요 |
| 10 | Division* 변경 | CboDivision_SelectedIndexChanged 실행 | 처리 내용 추출 없음, 확인 필요 |
| 11 | 그리드 스크롤 | SpdMain_TopChange 실행 | 처리 내용 추출 없음, 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입]
  1. Form_Load
  2. InitControls
     2-1. GetBucketType(393)  : DM.DM0003_GET_BUCKET_TYPE_CODE
     2-2. GetDayRange(830)    : SCP.SCM0001_GET_SCP_DAY_PERIOD
     2-3. InitPlanType(338~354): cboPlanType 항목 r1, r2(CODE, NAME), esiPlanType 문구 MSG00411
  3. CreateSpread(403)        : AddSheet "Global PSI Elec"
  4. InitSpread > InitSpread_2
     4-1. InitSheet(414)
     4-2. GetSpdTitle(417, 956): SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN
     4-3. SetSheetHeaderColumn(419): 메타 컬럼, 헤더 3행
     4-4. InitSpreadDateColumn(421): 날짜 컬럼 추가, 헤더 병합
     4-5. SetSpreadColumn(423): Bucket, Sum 기준 표시 결정

[조건 입력]
  5. Division*, Plan-date*, Company, Elec Material, Period, Bucket, Report Type* 입력
  6. Plan-date* 변경 시 GetDayRange 재실행

[조회]
  7. FindButton > FindData > FindDataMain(763) : SCP.SCP0095_GET_GLOBAL_PSI_ELEC
  8. 결과 그리드 바인딩. Set_SumValues(924) 가 MEASURE 컬럼 읽음

[후속]
  9. Bucket, Sum 변경 : SetSpreadColumn 재실행
 10. Measure 버튼    : InitSpread 재실행
 11. 셀 더블클릭      : SetManualCondition 5건 후 다른 화면 열기
```

## 4. 업무 규칙

### 4-1. 필수값
| 조건 | 근거 | 비고 |
|---|---|---|
| Division* | lblCombo1 Text "Division*" | 라벨 끝 * 기준임. 검증 코드 추출 없음 |
| Plan-date* | PlanDate Text "Plan-date*" | 라벨 끝 * 기준임 |
| Report Type* | lblCombo2 Text "Report Type*" | 라벨 끝 * 기준임 |
| Company, Elec Material, Period, Bucket | 라벨에 * 없음 | 필수 여부 확인 필요 |

### 4-2. 조건값 규칙
- Company 값은 GetCheckedListValue 가 CODE 컬럼을 읽어 만듦(getCompany:168)
- Division 값도 GetCheckedListValue 로 CODE 를 읽음(getDivision:153). cboDivision 타입은 UsrCombo 라 다중 선택 여부 확인 필요
- Report Type 항목은 r1, r2 행의 CODE, NAME 으로 구성함(InitPlanType:338~343). 출처 엔드포인트 없음, 확인 필요
- Period 기본 기간은 SCM0001_GET_SCP_DAY_PERIOD 결과임. SP 가 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽고 FN_MULTY_TIME, FN_WEEKOFDAY_DATE 를 참조함

### 4-3. 버킷 규칙(SetSpreadColumn 986~1018)
| _bucket_type | D_ 컬럼 | W_ 컬럼 | M_ 컬럼 | 그 외 컬럼 |
|---|---|---|---|---|
| DAILY | true(986) | 986 true 후 991 chkSum.Checked | chkSum.Checked(991) | 변경 없음 |
| WEEKLY | false(998) | true(1002) | chkSum.Checked(1007) | 변경 없음 |
| MONTHLY | false(1014) | false(1014) | true(1018) | true(1018) |

- Bucket 항목은 DM0003_GET_BUCKET_TYPE_CODE 결과임. 코드가 비교하는 값은 DAILY, WEEKLY, MONTHLY 3개임
- DAILY 의 986, 991 은 파서 조건에 else 표기가 없음. 두 if 가 차례로 실행되면 W_ 최종값은 chkSum.Checked 임. 원문 확인 필요
- MONTHLY 는 D_, W_ 가 아닌 컬럼 전부를 Visible true 로 바꿈(1018). 메타 숨김 컬럼 ORG_DIVISION_ID, PLANT_ID, UNIT 과 B_ 숨김 컬럼 포함 여부 확인 필요
- 루프 시작 컬럼 인덱스 추출 없음, 확인 필요

### 4-4. 날짜 컬럼 규칙(InitSpreadDateColumn)
- SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 컬럼 1개를 추가함
- COLUMN_NAME 에서 IndexOf("B_") > 0 이면 텍스트 컬럼, 폭 0, 숨김(462)
- 그 외는 숫자 컬럼, 폭 70, 표시(467)
- DAY_CODE 가 SAT 이면 헤더 글자 Blue, SUN 이면 Red(472)
- 헤더 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, SUM 헤더 병합(479~508)

### 4-5. 조회 SP 규칙(SCP0095_GET_GLOBAL_PSI_ELEC)
- Measure 행은 SCM_MST_SHEET_MEASURE 와 사용자 선택값 SCM_MST_TITLESET_USER 를 읽어 #T_SCP0095_MEASURE 에 넣음
- 원천 SCP_RPT_ELEC_PSI 를 #T_SCP0095_ELEC_RAW_ALL 에 넣고 단계별 임시 테이블 23개로 피벗, 합계, 재고(EOH) 계산함
- 리드타임은 SCP_MST_OPERATION_LT, SCM_MST_SITE 를 읽음
- STRING_SPLIT 참조 있음. 조건 문자열 분리 용도 확인 필요
- PR_SCM_SYS_LOG_BATCH 를 EXEC 함
- UPDATE:A 대상 테이블 별칭 A 의 실제 테이블 확인 필요
- SP 내부 분기 조건(IF, CASE) 추출 없음, 확인 필요

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 대상 | 호출 위치 | 화면설계서 §5 |
|---|---|---|---|---|---|
| biz:CommonData.CommonDataList [code=COMPANY_EE] | UP_FX_GetCommonDataList (코드 분기) | SCM_MST_COMPANY_SN | 없음 | 필드 dtCompanyAll:52 | A-02 |
| DM.DM0003_GET_BUCKET_TYPE_CODE | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:393 | A-01 |
| SCP.SCM0001_GET_SCP_DAY_PERIOD | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE(CTE) | 없음 | GetDayRange:830 | A-01, A-04 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:956 | A-01, A-08 |
| SCP.SCP0095_GET_GLOBAL_PSI_ELEC | SCP0095_GET_GLOBAL_PSI_ELEC | SCM_MST_PLAN, SCM_MST_SHEET_MEASURE, SCM_MST_TITLESET_USER, SCP_RPT_ELEC_PSI, SCM_SYS_CALENDAR_M, SCP_MST_OPERATION_LT, SCM_MST_SITE | 임시 테이블 #T_SCP0095_* 23개. EXEC PR_SCM_SYS_LOG_BATCH. UPDATE:A 대상 확인 필요 | FindDataMain:763 | A-09 |

- SCP.SCP0095_GET_GLOBAL_PSI_ELEC 는 FindDataMainParallel:799 에도 있음. 진입점 미연결이라 현행 흐름에서 뺌

## 6. Division, 권한별 변형

| 구분 | 사실 |
|---|---|
| Division 목록 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| SCM_MST_SHEET_COLUMNS | 14개 Division 필수+기본 11, 선택 0 |
| SCM_MST_SHEET_MEASURE | 14개 Division 필수+기본 8, 선택 1 |
| 코드 분기 | Division 기준 분기 없음. _bucket_type, chkSum 기준 분기만 있음 |
| TB_FX_GroupMenuAuth | 5행. 그룹별 C, R, U, D 플래그 값 추출 없음 |
| TB_FX_MenuItemInfo, TB_FX_ProgramInfo, TB_FX_Favorite | 각 1행 |
| TB_FX_SearchCondition | 21행. 저장 조건 항목 대조 확인 필요 |
| 코드 기준 기능 | R(조회)만 있음 |

## 7. 외부 인터페이스

- 추출된 외부 시스템 연동 없음
- 화면 간 연동: spdMain_CellDoubleClick 이 SetManualCondition(ControlName, ControlValue) 5건으로 다른 화면에 조건 전달함. 대상 화면ID 확인 필요

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Shipment Request" 와 화면명 Global PSI Elec 중 TO-BE 메뉴명 | Designer.cs:924 |
| 2 | 메뉴 위치 | TB_FX_MenuItemInfo 1행, 값 미추출 |
| 3 | Division*, Plan-date* 콤보 항목 출처 | 엔드포인트 없음 |
| 4 | Report Type* 항목 r1, r2 출처, MSG00411 문구 | InitPlanType:338~354 |
| 5 | dtCompanyAll 초기화 실행 시점 | 52 |
| 6 | FindDataMainParallel, AfterFindDataParallel 사용 여부 | 799, 717~722 |
| 7 | CboDivision_SelectedIndexChanged, SpdMain_TopChange 처리 내용 | InitEvent:513, 518 |
| 8 | spdMain_CellDoubleClick 대상 화면, 조건 5개 값 | 1100~1104 |
| 9 | btnItem_Id_Click 팝업 클래스 | 1032 |
| 10 | chkSum 기본 Checked 값, 숨김 상태에서 변경 경로 | Designer.cs:503 |
| 11 | DAILY W_ 컬럼 986, 991 처리 순서 | SetSpreadColumn |
| 12 | MONTHLY 1018 이 메타 숨김 컬럼을 표시로 바꾸는지 | SetSpreadColumn:1018 |
| 13 | SCP0095_GET_GLOBAL_PSI_ELEC 내부 분기 조건, UPDATE:A 대상 | SP 원문 |
| 14 | getDivision 이 UsrCombo 에 GetCheckedListValue 를 쓰는 동작 | getDivision:153 |
| 15 | SP 4개 TO-BE PKG 존재 여부 | 사내 ZIOUI1 미조회 |

=== FILE: screen_design.md ===
# SCP0095 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0095 |
| 화면명 | Global PSI Elec |
| 폼 Text | "Shipment Request". 화면명과 다름, 확인 필요 |
| 메뉴 위치 | 확인 필요 |
| 도메인 | SCP |
| AS-IS 파일 | SCP0095_GlobalPSI_Elec.cs(1110줄), SCP0095_GlobalPSI_Elec.Designer.cs(1000줄) |
| 화면 유형 | 조회 전용. 저장, 삭제 없음 |
| 시트 | Global PSI Elec 1개 |

## 2. 화면 레이아웃

- SplitContainer 없음. Dock 으로 상하 분할함
- 상단 usrConditionPanel1 높이 92, 하단 spdMain 높이 557. 합 649 기준 14.2% / 85.8% 임
- layoutControlGroup2 높이 118 이 패널 높이 92 보다 큼. 스크롤, 접힘 동작 확인 필요
- LayoutControlItem Location 추출 없음. 항목 줄 배치 확인 필요. 아래 항목은 Designer 선언 순서임

```
Form SCP0095 (폭 1129)
├─ usrConditionPanel1   Dock Top   1129x92   14.2%   PanelType HidePanel
│   ├─ usrLayoutControl2   Dock Fill   1129x92   Text "usrLayoutControl2"
│   │   └─ layoutControlGroup2   1129x118
│   │       ├─ lblCombo1 "Division*"        195x25   ctl: cboDivision   140x20
│   │       ├─ PlanDate "Plan-date*"        195x25   ctl: cboPlanDate   130x20
│   │       ├─ layoutControlItem7 "Company" 212x25   ctl: cboCompany    153x21
│   │       ├─ layoutControlItem4 (Text 없음) 43x29   ctl: btnItem_Id    39x25
│   │       ├─ lblItemId "Elec Material"    260x24   ctl: txtItem_Id    184x21
│   │       ├─ emptySpaceItem18             10x50
│   │       ├─ emptySpaceItem20             10x50
│   │       ├─ layoutControlItem14 "Period" 260x26   ctl: dCalendar     217x22
│   │       ├─ lblBucket "Bucket"           65x26    ctl: cboBucketType 20x20
│   │       ├─ emptySpaceItem3              261x24
│   │       ├─ layoutControlItem9 (Text 없음) 261x26 ctl: chkSum "Sum"  257x22  Visible false
│   │       ├─ emptySpaceItem19             43x21
│   │       ├─ emptySpaceItem1              65x24
│   │       ├─ emptySpaceItem2              10x50
│   │       ├─ layoutControlItem1 "layoutControlItem10" 43x26 ctl: btnMeasure 39x25
│   │       ├─ emptySpaceItem4              43x24
│   │       ├─ esiPlanType  904x24  Text MSG00411 (InitPlanType:354)
│   │       ├─ lblCombo2 "Report Type*"     212x25   ctl: cboPlanType   127x20
│   │       ├─ emptySpaceItem7              1109x24
│   │       └─ emptySpaceItem5              205x24
│   └─ usrCheckBox1 "Sum"   1105x65   Visible false
├─ spdMain   Dock Fill   1129x557   85.8%
│   └─ spdMain_Sheet1   시트 Global PSI Elec (CreateSpread:403 AddSheet)
└─ usrButton1   parent 없음   75x23
```

| 영역 | 컨트롤 | 내용 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2 | 조건 7개, Sum 체크, 팝업 버튼, Measure 버튼 |
| 버튼 | btnItem_Id, btnMeasure | 조회 버튼은 공통 툴바 FindButton 임 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 Global PSI Elec |
| 팝업 | btnItem_Id_Click 팝업 | 팝업 클래스 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당없음 | 없음 | 조회조건 그리드 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y | CboDivision_SelectedIndexChanged | wijmo ComboBox |
| cboPlanDate | UsrCombo | "Plan-date*" | 확인 필요 | Y | CboPlanDate_SelectedIndexChanged | wijmo ComboBox |
| cboCompany | UsrCheckedList | "Company" | 항목 biz:CommonData.CommonDataList [code=COMPANY_EE] | N | 없음 | wijmo MultiSelect |
| txtItem_Id | UsrMultiLineEditor | "Elec Material" | 빈값 | N | 없음 | 여러 줄 입력 |
| btnItem_Id | UsrButton | 없음 | 해당없음 | 해당없음 | btnItem_Id_Click | 팝업 버튼 |
| dCalendar | UsrDateRangePicker3 | "Period" | SCM0001_GET_SCP_DAY_PERIOD 결과 | 확인 필요 | 없음 | wijmo InputDate 2개(시작, 종료) |
| cboBucketType | UsrCombo | "Bucket" | 항목 DM0003_GET_BUCKET_TYPE_CODE. 선택값 확인 필요 | 확인 필요 | CboBucketType_SelectedIndexChanged | wijmo ComboBox |
| chkSum | UsrCheckBox | "Sum" | Visible false, Checked 확인 필요 | N | chkSum_CheckedChanged | 체크박스. 노출 여부 확인 필요 |
| btnMeasure | UsrButton | 없음(LayoutItem Text "layoutControlItem10") | 해당없음 | 해당없음 | btnMeasure_Click | 버튼 |
| cboPlanType | UsrCombo | "Report Type*" | 항목 r1, r2 CODE, NAME | Y | 없음 | wijmo ComboBox |
| usrCheckBox1 | UsrCheckBox | "Sum" | Visible false | 해당없음 | 없음 | 미사용 |
| usrButton1 | UsrButton | 없음 | parent 없음 | 해당없음 | 없음 | 미사용 |
| spdMain | FpSpread | 없음 | Dock Fill | 해당없음 | SpdMain_TopChange, spdMain_CellDoubleClick | wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 Global PSI Elec | 해당없음 | 없음 | FlexGrid 1개 |

## 4. 그리드 명세

### 4-1. 시트 Global PSI Elec 고정 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | Division별 표시 | 편집 |
|---|---|---|---|---|---|
| CELL_MODEL | Cell Material | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| COMPANY_ID | Company | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ELEC_MODEL | Elec Material | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ELECTRODE_TYPE | Elec Type | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| FROM_SITE | From Site | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| MEASURE_NAME | Measure | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| ORG_DIVISION_ID | Org.Div | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| PLANT_ID | plant | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| PSI | PSI | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| TO_SITE | To Site | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| UNIT | Unit | 확인 필요 | META | 14개 Division 숨김 | 확인 필요 |
| VALUE1 | Elec Stock<br>(Pancake) | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |
| VALUE2 | Elec Stock<br>(Assy) | 확인 필요 | META | 14개 Division 기본 | 확인 필요 |

- 메타 SCM_MST_SHEET_COLUMNS 14행. 표시 11개, 숨김 3개
- 컬럼 순서 SORT_ORDER_NO 값 추출 없음, 확인 필요
- 타입, 편집 여부는 SetSheetHeaderColumn 이 CELL_CONTROL_OBJECT_TYPE_CODE 등 메타로 정함. 값 미추출
- 저장 호출이 없어 편집 결과를 저장하는 경로 없음

### 4-2. 날짜 컬럼(코드 DB루프)

| 조건 | 타입 | 폭 | 표시 | 출처 |
|---|---|---:|---|---|
| COLUMN_NAME IndexOf("B_") > 0 | 텍스트(AddTextColumn) | 0 | 숨김 | SCP0009_GET_SHEET_CALENDAR_3SPAN |
| 그 외 | 숫자(AddNumColumn) | 70 | 표시 | SCP0009_GET_SHEET_CALENDAR_3SPAN |

- 헤더 3행(SetSheetHeaderColumn 인자 3)
- 0행 LARGE_CLASS_LABEL_NAME 병합, 높이 20
- 1행 SMALL_CLASS_LABEL_NAME 병합, 높이 20. 대분류 시작 컬럼에 "SUM" 2행 병합
- 2행 소분류 시작 컬럼에 "SUM". 높이 20 또는 30(486)
- DAY_CODE SAT 헤더 Blue, SUN 헤더 Red
- 헤더 스타일 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced(Designer.cs:873~876)

### 4-3. Measure 행

- SCM_MST_SHEET_MEASURE 10행. 14개 Division 필수+기본 8, 선택 1. 1행은 VISIBLE_FLAG 또는 VALID_YN 조건으로 제외됨
- 사용자 선택값 SCM_MST_TITLESET_USER 24행
- Measure 코드, 이름, 순서 추출 없음, 확인 필요

### 4-4. Bucket, Sum 표시

| Bucket | D_ | W_ | M_ |
|---|---|---|---|
| DAILY | 표시 | chkSum.Checked (986 후 991 적용, 원문 확인 필요) | chkSum.Checked |
| WEEKLY | 숨김 | 표시 | chkSum.Checked |
| MONTHLY | 숨김 | 숨김 | 표시 |

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A-01 | 화면 Load | Form_Load | InitControls > GetBucketType, GetDayRange. CreateSpread > InitSpread > InitSpread_2 > GetSpdTitle | DM.DM0003_GET_BUCKET_TYPE_CODE, SCP.SCM0001_GET_SCP_DAY_PERIOD, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | cboBucketType 항목, dCalendar 기간, 시트 Global PSI Elec 헤더 |
| A-02 | 필드 초기화 | dtCompanyAll(52) | 공통 데이터 COMPANY_EE 조회 | biz:CommonData.CommonDataList [code=COMPANY_EE] | cboCompany 항목. 실행 시점 확인 필요 |
| A-03 | cboDivision 변경 | CboDivision_SelectedIndexChanged | 처리 내용 확인 필요 | 없음 | 확인 필요 |
| A-04 | cboPlanDate 변경 | CboPlanDate_SelectedIndexChanged | GetDayRange 실행 | SCP.SCM0001_GET_SCP_DAY_PERIOD | dCalendar 기간 |
| A-05 | cboBucketType 변경 | CboBucketType_SelectedIndexChanged | siMain != null 이면 SetSpreadColumn | 없음 | D_, W_, M_ 컬럼 표시 |
| A-06 | chkSum 변경 | chkSum_CheckedChanged | siMain != null 이면 SetSpreadColumn | 없음 | M_, W_ 컬럼 표시 |
| A-07 | btnItem_Id 클릭 | btnItem_Id_Click | 팝업 열기 후 pop.ItemId 반영 | 없음 | txtItem_Id.Text |
| A-08 | btnMeasure 클릭 | btnMeasure_Click | InitSpread 재실행 | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 그리드 헤더, 날짜 컬럼 재구성 |
| A-09 | 조회(FindButton) | FindData > FindDataMain | 조회 SP 실행 후 바인딩, Set_SumValues | SCP.SCP0095_GET_GLOBAL_PSI_ELEC | spdMain 데이터 |
| A-10 | spdMain 스크롤 | SpdMain_TopChange | 처리 내용 확인 필요 | 없음 | 확인 필요 |
| A-11 | spdMain 셀 더블클릭 | spdMain_CellDoubleClick | SetManualCondition 5회(1100~1104) | 없음 | 다른 화면 열기. 대상 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Division*, Plan-date*, Report Type* 라벨에 * 있음 |
| 조회 전 검증 | 검증 코드 추출 없음, 확인 필요 |
| 안내 문구 | esiPlanType Text = MessageHelper.GetMessageInfo("MSG00411", UserInfoContext.Current[UserInfoProperites.Language]). 문구 내용 확인 필요 |
| 오류 메시지 | 추출 없음, 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| C(생성) | 호출 없음 |
| R(조회) | SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| U(수정) | 호출 없음 |
| D(삭제) | 호출 없음 |
| TB_FX_GroupMenuAuth | 5행. 플래그 값 확인 필요 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FarPoint FpSpread, 헤더 3행, ColumnHeaderSpan 병합 | Wijmo FlexGrid columnHeaders 3행, allowMerging 으로 병합함 |
| 날짜 컬럼 | SCP0009 결과 행마다 Add*Column | 조회 결과로 columns 배열 동적 생성함. B_ 컬럼은 visible false |
| Bucket, Sum 전환 | SetSpreadColumn 이 Visible 변경 | FE 에서 컬럼 visible 만 바꿈. 서버 재조회 없음 |
| 요일 색 | 헤더 ForeColor Blue, Red | formatItem 에서 헤더 셀 클래스 지정함 |
| 조회 SP | MSSQL 임시 테이블 #T_SCP0095_* 23개, STRING_SPLIT | Oracle 19c 에서 GTT 또는 WITH 절로 바꿈. STRING_SPLIT 은 Oracle 분리 구문으로 바꿈 |
| 함수 | FN_SCM_SYS_NVL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE | Oracle 함수 존재 여부 확인 필요 |
| 로그 | EXEC PR_SCM_SYS_LOG_BATCH | Oracle 동일 프로시저 존재 여부 확인 필요 |
| 미사용 컨트롤 | usrCheckBox1, usrButton1 | 구현 제외 대상. 확인 필요 |
| 진입점 미연결 | FindDataMainParallel, AfterFindDataParallel | 현행 기능에서 뺌. 사용 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, TO-BE 메뉴명(Global PSI Elec, Shipment Request) |
| 2 | 조회조건 줄 배치(Location 미추출), layoutControlGroup2 높이 118 과 패널 92 차이 |
| 3 | cboDivision, cboPlanDate, cboPlanType 항목 출처와 초기값 |
| 4 | chkSum 노출 여부, 기본 Checked 값 |
| 5 | DAILY W_ 컬럼 986, 991 처리 순서. MONTHLY 1018 숨김 컬럼 표시 여부 |
| 6 | 고정 컬럼 SORT_ORDER_NO, 타입, 편집 여부 |
| 7 | Measure 10행 코드, 이름 |
| 8 | btnItem_Id_Click 팝업 클래스 |
| 9 | spdMain_CellDoubleClick 대상 화면, 조건 5개 |
| 10 | CboDivision_SelectedIndexChanged, SpdMain_TopChange 처리 내용 |
| 11 | AddSheet 인자 3, 1, 35 의미 |

=== FILE: unit_test.md ===
# SCP0095 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0095-001 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboBucketType 목록 확인 | 없음 | cboBucketType 항목이 SCM_ADM_LOOKUP_MASTER_DETAIL 기준으로 채워짐. DAILY, WEEKLY, MONTHLY 포함됨 | Form_Load, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0095-002 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. dCalendar 시작, 종료일 확인 | 없음 | dCalendar 에 SP 결과 기간이 들어감 | Form_Load, SCP.SCM0001_GET_SCP_DAY_PERIOD, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-003 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. spdMain 헤더 확인 | 없음 | 시트 Global PSI Elec 생성됨. 헤더 3행, 날짜 컬럼이 SP 결과 행 수만큼 추가됨 | Form_Load, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN, Global PSI Elec |
| TC-SCP0095-004 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboCompany 목록 펼치기 | 없음 | SCM_MST_COMPANY_SN 기준 Company 목록 표시됨. 실행 시점 확인 필요 | biz:CommonData.CommonDataList [code=COMPANY_EE] |
| TC-SCP0095-005 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. cboPlanType 목록, esiPlanType 문구 확인 | 없음 | cboPlanType 항목이 r1, r2 의 CODE, NAME 으로 표시됨. esiPlanType 에 MSG00411 문구 표시됨. 문구 내용 확인 필요 | InitPlanType:338~354 |
| TC-SCP0095-006 | 초기화 | 로그인 완료 | SCP0095 메뉴 열기. chkSum, usrCheckBox1, usrButton1 노출 확인 | 없음 | chkSum, usrCheckBox1 화면에 안 보임. usrButton1 배치 없음 | Designer.cs:181, 503 |
| TC-SCP0095-007 | 초기화 | Form_Load 중 cboBucketType 값 설정 | SCP0095 메뉴 열기 | 없음 | siMain null 상태에서 SetSpreadColumn 미호출. 오류 없이 화면 열림 | CboBucketType_SelectedIndexChanged:967 |
| TC-SCP0095-008 | 조회 | 화면 진입 완료 | cboDivision, cboPlanDate, cboPlanType 선택 후 조회 버튼 클릭 | Division 81, Plan-date 최신, Report Type 첫 항목 | spdMain 에 조회 결과 바인딩됨. Measure 행, 날짜 컬럼 값 표시됨 | FindDataMain:763, SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-009 | 조회 | 화면 진입 완료 | cboCompany 2개 체크 후 조회 | Company 2건 | 선택 Company CODE 만 결과에 나옴. COMPANY_ID 컬럼 값 일치 | getCompany:168, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-010 | 조회 | 화면 진입 완료 | txtItem_Id 에 자재 ID 2줄 입력 후 조회 | 자재 ID 2건 | 입력 자재만 ELEC_MODEL 컬럼에 나옴. 줄 구분 처리 방식 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-011 | 조회 | 화면 진입 완료 | 데이터 없는 조건으로 조회 | txtItem_Id 존재하지 않는 자재 ID | spdMain 0행. 오류 없음. 안내 메시지 여부 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-012 | 조회 | SP 오류 유도 환경 | 조회 버튼 클릭 | 없음 | 오류 메시지 표시, 그리드 기존 데이터 처리 방식 확인 필요 | SCP.SCP0095_GET_GLOBAL_PSI_ELEC, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-013 | 조회 | 화면 진입 완료 | cboDivision 비운 채 조회 | Division 빈값 | 검증 코드 추출 없음. 기대 결과 확인 필요 | FindDataMain:763 |
| TC-SCP0095-014 | 조회 | 화면 진입 완료 | cboPlanType 비운 채 조회 | Report Type 빈값 | 검증 코드 추출 없음. 기대 결과 확인 필요 | FindDataMain:763 |
| TC-SCP0095-015 | 이벤트 | 화면 진입 완료 | cboDivision 값 변경 | 81 → EE | 처리 내용 확인 필요 | CboDivision_SelectedIndexChanged |
| TC-SCP0095-016 | 이벤트 | 화면 진입 완료 | cboPlanDate 값 변경 | 다른 Plan-date | dCalendar 기간이 새 SP 결과로 바뀜 | CboPlanDate_SelectedIndexChanged, SCP.SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-017 | 이벤트 | SP 결과 0행인 Plan-date 존재 | cboPlanDate 값 변경 | 기간 없는 Plan-date | dCalendar 처리 결과 확인 필요. 화면 오류 없음 | CboPlanDate_SelectedIndexChanged, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0095-018 | 이벤트 | 조회 완료, chkSum 미체크 | cboBucketType 을 DAILY 로 변경 | DAILY | D_ 컬럼 표시. M_ 컬럼 숨김. W_ 컬럼 표시 결과 확인 필요(986, 991) | CboBucketType_SelectedIndexChanged, SetSpreadColumn:986, 991 |
| TC-SCP0095-019 | 이벤트 | 조회 완료, chkSum 미체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | D_ 숨김, W_ 표시, M_ 숨김 | CboBucketType_SelectedIndexChanged, SetSpreadColumn:998, 1002, 1007 |
| TC-SCP0095-020 | 이벤트 | 조회 완료 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김. 그 외 컬럼 표시. ORG_DIVISION_ID, PLANT_ID, UNIT 표시 여부 확인 필요 | CboBucketType_SelectedIndexChanged, SetSpreadColumn:1014, 1018 |
| TC-SCP0095-021 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 | Checked true | M_ 컬럼 표시됨 | chkSum_CheckedChanged, SetSpreadColumn:1007 |
| TC-SCP0095-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY, chkSum 체크 | chkSum 체크 해제 | Checked false | M_ 컬럼 숨김 | chkSum_CheckedChanged, SetSpreadColumn:1007 |
| TC-SCP0095-023 | 이벤트 | 화면 진입 완료 | btnItem_Id 클릭 후 팝업에서 자재 선택 | 자재 1건 | txtItem_Id 에 pop.ItemId 값 들어감. 팝업 클래스 확인 필요 | btnItem_Id_Click:1032 |
| TC-SCP0095-024 | 이벤트 | 조회 완료, 행 100건 이상 | spdMain 세로 스크롤 | 없음 | 처리 내용 확인 필요. 오류 없음 | SpdMain_TopChange |
| TC-SCP0095-025 | 이벤트 | 조회 완료 | spdMain 데이터 셀 더블클릭 | 1행 날짜 셀 | 다른 화면 열림. 조건 5개 전달됨. 대상 화면, 조건값 확인 필요 | spdMain_CellDoubleClick:1100~1104 |
| TC-SCP0095-026 | 이벤트 | 화면 진입 완료 | btnMeasure 클릭 | 없음 | 그리드 헤더, 날짜 컬럼 재구성됨. 기존 조회 데이터 처리 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-027 | 이벤트 | SCP0009 결과 0행 환경 | btnMeasure 클릭 | 없음 | 날짜 컬럼 0개. 메타 컬럼만 표시. 오류 여부 확인 필요 | btnMeasure_Click, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-028 | 그리드 | 화면 진입 완료 | spdMain 고정 컬럼 헤더 확인 | Division 81 | Global PSI Elec 표시 11개(CELL_MODEL, COMPANY_ID, ELEC_MODEL, ELECTRODE_TYPE, FROM_SITE, MEASURE_NAME, NICK_NAME, PSI, TO_SITE, VALUE1, VALUE2). 숨김 3개(ORG_DIVISION_ID, PLANT_ID, UNIT) | Global PSI Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0095-029 | 그리드 | 화면 진입 완료 | VALUE1, VALUE2 헤더 확인 | 없음 | "Elec Stock<br>(Pancake)", "Elec Stock<br>(Assy)" 줄바꿈 표시됨 | Global PSI Elec, SCM_MST_SHEET_COLUMNS |
| TC-SCP0095-030 | 그리드 | 화면 진입 완료 | 날짜 컬럼 폭, 숨김 확인 | 없음 | COLUMN_NAME IndexOf("B_") > 0 컬럼 폭 0 숨김. 그 외 숫자 컬럼 폭 70 | Global PSI Elec, InitSpreadDateColumn:462, 467, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0095-031 | 그리드 | Period 안에 토요일, 일요일 포함 | 날짜 헤더 글자색 확인 | 없음 | SAT 헤더 Blue, SUN 헤더 Red | Global PSI Elec, InitSpreadDateColumn:472 |
| TC-SCP0095-032 | 그리드 | 화면 진입 완료 | 헤더 병합 확인 | 없음 | 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, "SUM" 헤더 병합됨 | Global PSI Elec, InitSpreadDateColumn:479~508 |
| TC-SCP0095-033 | 그리드 | 조회 완료 | Measure 행 확인 | Division 81 | 필수+기본 Measure 8행 표시. 선택 1행은 SCM_MST_TITLESET_USER 설정 따름 | Global PSI Elec, SCM_MST_SHEET_MEASURE, SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-034 | division | 화면 진입 완료 | cboDivision 40 선택 후 조회 | 40 | 고정 컬럼 표시 11개, Measure 필수+기본 8, 선택 1 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-035 | division | 화면 진입 완료 | cboDivision 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC 차례로 선택 후 조회 | 81 계열 6개 | 6개 Division 고정 컬럼 표시 11개, Measure 8/1 같음 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-036 | division | 화면 진입 완료 | cboDivision 82 선택 후 조회 | 82 | 고정 컬럼 표시 11개, Measure 8/1 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-037 | division | 화면 진입 완료 | cboDivision EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 차례로 선택 후 조회 | EE 계열 6개 | 6개 Division 고정 컬럼 표시 11개, Measure 8/1 같음 | Global PSI Elec, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |
| TC-SCP0095-038 | 권한 | TB_FX_GroupMenuAuth 5개 그룹 계정 | 그룹별 계정으로 SCP0095 열기 | 그룹 5개 | 조회 가능. 저장, 삭제 버튼 없음. 그룹별 플래그 결과 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0095_GET_GLOBAL_PSI_ELEC |

- 이벤트 핸들러 9개(Form_Load, CboDivision_SelectedIndexChanged, CboBucketType_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged, btnItem_Id_Click, chkSum_CheckedChanged, SpdMain_TopChange, spdMain_CellDoubleClick, btnMeasure_Click) 각 1건 이상 포함함
- 진입점 미연결 FindDataMainParallel 은 테스트 대상에서 뺌
- 주석 처리된 호출 0건
