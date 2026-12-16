# SCP0017 Waterfall Production Plan 업무분석서

작성일 2026-12-15. 근거는 AsisFacts 정적 추출 Fact Pack(endpoints.csv 8행, flow.csv 20행, events.csv 14행, controls.csv 50행, grid_effective.csv 43행, grid_code.csv 56행)임. Fact Pack 에 없는 내용은 '확인 필요'로 적음.

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0017 |
| 클래스 | SCP0017_WaterfallProductionPlan |
| 도메인 | SCP Analysis |
| 대상 데이터 | 생산계획 SCP_ANL_PRODUCTION_PLAN_C, 생산실적 뷰 SCM_DNM_PRODUCT_RESULT_V |
| 조회 단위 | Division, Operation Group, Plant Site, Version, Period, Bucket(DAILY, WEEKLY, WEEKLY_ISO, MONTHLY) |
| 처리 유형 | 조회 전용. 활성 엔드포인트 8건 중 저장 호출 0건 |
| Waterfall 업무 정의 원문 | 확인 필요 |

범위에 드는 활성 엔드포인트 6종.

| 엔드포인트 | 진입 상태 |
|---|---|
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | FindButton 연결 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | Form_Load 외 이벤트 7건 연결 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | Form_Load 외 이벤트 7건 연결 |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 진입점 미연결(FindData_Line:1498) |
| SCM.SCM0001_GET_DIVISION | 진입점 미연결(GetDivision:2441) |
| biz:CommonData.CommonDataList | 진입점 미연결 3건(LookupCommon:301, PERIOD_:2456, PERIOD2_:2460) |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle. SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN 호출 | spdMain 에 MODEL 시트 생성. 헤더 3행, 고정 컬럼 뒤 날짜 컬럼 붙음 |
| 2 | Division 변경 | cboDivision_SelectedIndexChanged > InitSpread > GetSpdTitle | MODEL 컬럼 재구성. division 앞 2자리 EE 이면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |
| 3 | Operation Group 변경 | cboOperationGroup_SelectedIndexChanged > InitSpread > GetSpdTitle | MODEL 컬럼 재구성 |
| 4 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread_2 > GetSpdTitle, SetSpreadColumn | 날짜 컬럼과 합계 컬럼 표시 변경 |
| 5 | 조회 | FindButton > FindData_Model > SetQueryInfoGetModel. SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL 호출 | MODEL 시트에 결과 표시. 행이 1건 이상이면 AfterFindDataModel:1349 가 SetSpreadColumn 호출 |
| 6 | Sum 체크 변경 | chkSum_CheckedChanged > SetSpreadColumn | 합계 컬럼 표시, 숨김 전환 |
| 7 | 버튼 btnMeasure, btnColumn 클릭 | InitSpread > GetSpdTitle | 날짜 헤더 재구성. 버튼 업무 목적 확인 필요 |
| 8 | 버튼 btnItemId 클릭, Plant Site, Version, UOM 변경, Grid 더블클릭, 스크롤 | 엔드포인트 호출 추출 0건 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → CreateSpread (AddSheet MODEL, 헤더 3행)
  → InitSpread_2 → GetSpdTitle → SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN
  → SetSheetHeaderColumn2 (SCM_MST_SHEET_COLUMNS 메타)
  → InitSpreadDateColumn (Bucket = WEEKLY_ISO → ISO 분기 / 그 외 → NotISO 분기)
  → SetSpreadColumn (Bucket, chkSum 기준 표시)
[조회조건 입력] Division*, Operation Group*, Version*, Period* 외
[조회] FindButton → FindData_Model → SetQueryInfoGetModel
  → SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL
  → MODEL 시트 바인딩 → AfterFindDataModel (행 > 0 이면 SetSpreadColumn)
[표시 조정] chkSum, cboBucketType, chkALL 변경 → SetSpreadColumn 또는 헤더 재구성
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | 필수 조회조건은 라벨 끝 '*' 4건임. Division*, Operation Group*, Version*, Period* | props.csv 890, 904, 928, 956줄 |
| R02 | 필수값 누락 시 검증 메시지 문구, 검사 위치 | 확인 필요 |
| R03 | MODEL 시트에서 division 앞 2자리가 EE 가 아니면 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김. EE 이면 표시 | InitSpread:632, 633, 637, 638 |
| R04 | Bucket 이 WEEKLY_ISO 이면 InitSpreadDateColumnISO, 그 외는 InitSpreadDateColumnNotISO 로 날짜 컬럼 생성 | InitSpreadDateColumn:708, 712 |
| R05 | ISO 날짜 컬럼은 폭 100, 헤더 0행 MMDD_LABEL_NAME, 1행 COLUMN_LABEL_NAME, 2행 "SUM" | InitSpreadDateColumnISO:747~755 |
| R06 | NotISO 날짜 컬럼은 폭 70, 헤더 0행 LARGE_CLASS_LABEL_NAME 병합, 1행 SMALL_CLASS_LABEL_NAME 병합, 2행 "SUM" | InitSpreadDateColumnNotISO:823~864 |
| R07 | NotISO 날짜 컬럼 DAY_CODE SAT 글자색 파랑, SUN 빨강 | InitSpreadDateColumnNotISO:827 |
| R08 | COLUMN_NAME 안 "B_" 위치가 0보다 큰 행은 AddNumColumn 분기에서 빠짐. 그 행 처리 내용 확인 필요 | InitSpreadDateColumnNotISO:823 조건 |
| R09 | Bucket DAILY: isDaily 또는 isWeekly 컬럼 표시, isMonthly 또는 isWeekly 컬럼은 chkSum.Checked 값으로 표시. isWeekly 조건 겹침의 적용 순서 확인 필요 | SetSpreadColumn:1175, 1180 |
| R10 | Bucket WEEKLY: isDaily 숨김, isWeekly 표시, isMonthly 는 chkSum.Checked 값 | SetSpreadColumn:1189, 1193, 1198 |
| R11 | Bucket WEEKLY_ISO: isWeeklyISO 컬럼만 표시 | SetSpreadColumn:1205 |
| R12 | Bucket MONTHLY: isMonthly 컬럼만 표시 | SetSpreadColumn:1211 |
| R13 | Bucket 변경 시 chkALL 체크 상태이고 현재 또는 이전 Bucket 이 WEEKLY_ISO 이면 SetSheetHeaderColumn2, InitSpreadDateColumn 재호출. chkALL 미체크면 SetSpreadColumn 만 호출 | cboBucketType_SelectedIndexChanged:1036~1048 |
| R14 | _operation_group 값 A 이면 컬럼 표시, P 이면 숨김. 대상 컬럼, 호출 위치 확인 필요 | SetColumnModelVisible:2314, 2317 |
| R15 | 조회 결과 행이 1건 이상일 때만 AfterFindDataModel 이 SetSpreadColumn 호출 | AfterFindDataModel:1349 |
| R16 | GetSpdTitle(2518)이 ISO SP, 비ISO SP 중 어느 쪽을 부르는지 정하는 조건 | 확인 필요 |
| R17 | Designer 초기값 chkGap Checked true, chkSum Checked true. chkGap, chkALL, chkSum Visible false | props.csv 590, 623, 701, 706, 739줄 |
| R18 | SetChangedPeriod 가 공통코드 결과 첫 행 FROM_VALUE, TO_VALUE 를 기간값으로 읽음. 적용 대상 컨트롤 확인 필요 | meta_reads.csv 2467, 2468줄 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 대상 |
|---|---|---|---|
| SCP.SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_SYS_CALENDAR_M, SCP_ANL_PRODUCTION_PLAN_C, SCM_MST_DIVISION, SCM_DNM_PRODUCT_RESULT_V, SCM_MST_SITE, SCP_MST_ITEM_CELL_CF. 함수 FN_GET_DIVISION_DIV, FN_GET_DIVISION_NAME, FN_GET_ITEM_PROD_OP, FN_GET_ITEM_LIKE_CONDITION, STRING_SPLIT | 임시표 #TBLDYNAMICPIVOT_SCP0017_* 18종, UPDATE:A(별칭 대상 확인 필요), 동적 SQL |
| SCP.SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_ANL_PRODUCTION_PLAN_C, SCM_SYS_CALENDAR_M | 임시표 #TBLDYNAMICPIVOT_SCP0017_02, 동적 SQL |
| SCM.SCM0001_GET_DIVISION | SCM0001_GET_DIVISION | SCM_MST_DIVISION | 없음 |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO | SCM_SYS_CALENDAR_M | 임시표 #T_M, #T_W, #T_D, #T_WHOLE |
| SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 |
| biz:CommonData.CommonDataList [code=LookupCommon] | UP_FX_GetCommonDataList(코드분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| biz:CommonData.CommonDataList [code=PERIOD_{p:value}] | 확인 필요 | 확인 필요 | 없음 |
| biz:CommonData.CommonDataList [code=PERIOD2_{p:value}] | 확인 필요 | 확인 필요 | 없음 |

실 테이블 쓰기는 0건임. 화면설계서 §5 액션 명세, 단위테스트 근거 열이 같은 엔드포인트 이름을 씀.

## 6. division·권한별 변형

| 구분 | division | MODEL 표시 컬럼 수 | LINE 메타 표시 컬럼 수 |
|---|---|---:|---:|
| EE 외 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 10 | 12 |
| EE 계열 | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 12 | 12 |

MODEL 차이 2컬럼은 ORIGIN_DIVISION_ID, ELECTRODE_TYPE 임. MEASURE 행은 SCM_MST_SHEET_MEASURE 기준 MODEL 4건, LINE 3건이고 14개 division 같음. MEASURE 행 이름은 확인 필요.

권한 메타 행 수: TB_FX_GroupMenuAuth 13, TB_FX_MenuItemInfo 1, TB_FX_ProgramInfo 1, TB_FX_Favorite 12, TB_FX_SearchCondition 274. 그룹별 C/R/U/D 값은 확인 필요. 저장 호출이 없어 C, U, D 권한 사용처 추출 0건임.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle(2518) ISO, 비ISO SP 선택 조건 | 같은 줄 2건 추출 |
| 2 | FindData_Line(1498), SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL 호출 경로와 TO-BE 전환 여부 | 진입점 미연결. spdLine 컨트롤 controls.csv 에 없음 |
| 3 | GetDivision(2441) 호출 경로. Division 콤보 목록 출처 | 진입점 미연결 |
| 4 | SetChangedPeriod(2456, 2460) 공통코드 PERIOD_, PERIOD2_ 값과 SP | DB 보강 없음 |
| 5 | dtElectrodeType(301) LookupCommon 코드값 | 진입점 미연결 |
| 6 | InitUOM(461~466) CODE, NAME 데이터 출처 | meta_reads.csv 에 receiver r1, r2 만 있음 |
| 7 | 필수값 검증 메시지 문구 | 추출 0건 |
| 8 | Waterfall 업무 정의, GAP 계산식(#TBLDYNAMICPIVOT_SCP0017_GAP) | SP 본문 미포함 |
| 9 | 주석 처리 호출 4건(1225, 2495, 2532, 2537줄) 현행 기능에서 제외함 | commented_calls.csv |
