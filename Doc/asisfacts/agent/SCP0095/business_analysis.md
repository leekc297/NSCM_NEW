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
