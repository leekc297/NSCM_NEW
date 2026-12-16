# SCP0098 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0098 |
| 화면명 원문 | "Production Plan Line" (SCP0098_CAPAReprotSmall.Designer.cs:1025) |
| 메인 클래스 | SCP0098_CAPAReprotSmall |
| 팝업 클래스 | SCP0098_CopySelect_Popup (Text 원문 "Select Copy Type", 호출부 3733줄에서 "Copy Type" 으로 바꿈) |
| 업무 목적 | 라인, 품목, Measure 단위 Capa 값을 기간별로 조회하고 SCP_MST_CAPA, SCP_MST_CAPA_WORK 에 저장함. 전 주 또는 전 월 Capa 데이터를 금 주 또는 금 월로 복사함 |
| 목적 근거 | 저장 SP 3개의 MERGE 대상 테이블, 팝업 label_msg 원문 "Week : 전 주 데이터를 금 주로 복사\r\nMonth : 전 월 데이터를 금 월로 복사". 업무 목적 문구 원문은 없음 |
| 현행 진입점 | Form_Load, CboDivision_SelectedIndexChanged, FindButton, SaveButton, btnCopyData_Click, BtnMeasure_Click, cboBucketType_SelectedIndexChanged 7개 (엔드포인트 호출 경로 있음) |
| 범위 제외 | 진입점 미연결 5건: 필드 dtElectrodeType(52줄, code=LookupCommon), SaveData_CAPA(2764), SaveData_CAPA_PRODUCT_RATE(2832), SaveData_CAPA_PRODUCT_RATE_OLD(2900), SaveData_CAPA_WORK(2969). 현행 호출 경로 없음 |
| 주석 처리된 호출 | 0건 |

## 2. 사용자 시나리오

| 순 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 진입 | Form_Load > InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` 를 code PlantByDivisionOperation(1874), DATE_WEEKLY(1883), LineByOperation(1890)로 3회 호출함. GetLastRange 가 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(3075), GetDayRange 가 `SCP.SCM0001_GET_SCP_DAY_PERIOD`(3095)를 호출함. CreateSpread > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`(3040)을 호출함. GetSpdTitle2 가 `SCM.SCM_SYS_GET_SPREAD_TITLE`(3363)을 호출함 | 조회조건 후보값과 기간 기본값이 채워지고 시트 CAPA_SMALL 헤더가 만들어짐. cboDivision 은 Enabled=false(Form_Load:183) |
| 2 | Div 변경 | CboDivision_SelectedIndexChanged 가 SetChangedControl(공통코드 3종)과 GetLastRange(`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`)를 호출함 | 공통코드 결과와 기간 기본값이 다시 채워짐. code 별 대상 컨트롤은 확인 필요 |
| 3 | Bucket 변경 | cboBucketType_SelectedIndexChanged > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함 | Grid 날짜 컬럼이 다시 만들어짐 |
| 4 | Measure 버튼 클릭 | BtnMeasure_Click > InitSpread > SetSpreadInit > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함 | Grid 다시 초기화됨. Measure 선택 화면 여부는 확인 필요 |
| 5 | 조회 | FindButton > FindData_Main 이 SpdMain_Changed 연결을 떼고(644) `SCP.SCP0098_GET_CAPA_MobilityIT`(702)를 호출한 뒤 InitSpread 경로로 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 을 호출함. RowCount > 0 이면 SetSpreadColumn(753) 실행 후 SpdMain_Changed 를 다시 연결함(780) | 시트 CAPA_SMALL 에 조회 결과 표시 |
| 6 | 저장 | SaveButton > SaveDataFull 이 `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE`(2219) → `SCP.SCP0098_SAVE_SCP_CAPA`(2275) → `SCP.SCP0098_SAVE_SCP_CAPA_WORK`(2332) 순으로 호출한 뒤 FindData_Main 으로 재조회함 | SCP_MST_CAPA_WORK, SCP_MST_CAPA MERGE, SCM_SYS_LOG_BATCH 기록, Grid 재조회 |
| 7 | Copy Data 클릭 | btnCopyData_Click 이 SCP0098_CopySelect_Popup 을 띄움. 선택 후 `biz:AppService.GeneralRunProcedureCustomTable`(procedure=SCP0098_COPY_MONTH_WEEK) 경로로 `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK`(3762)를 실행함. result_code(3766), err_code(3773), err_message(3775)를 읽음. SCM_SYS_LOG_BATCH 메서드가 `SCP.PR_SCM_SYS_LOG_BATCH`(3336)를 호출한 뒤 FindData_Main 으로 재조회함 | SCP_MST_CAPA_WORK, SCP_MST_CAPA MERGE, 로그 기록, Grid 재조회 |
| 8 | 품목 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음(3411) | Material 입력값 채워짐. 팝업 종류 확인 필요 |
| 9 | Input 클릭 | btnInput_Click | 엔드포인트 호출 없음. 처리 내용 확인 필요 |
| 10 | Excel 클릭 | ExcelButton 이 select_popup 을 띄움(Text "SELECT Excel Export Option", 547) | 선택지와 출력 방식 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입] Form_Load
  1. 공통코드 3종 조회 (biz:CommonData.CommonDataList: PlantByDivisionOperation, DATE_WEEKLY, LineByOperation)
  2. 기간 기본값 조회 (SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD)
  3. 시트 CAPA_SMALL 생성 → 메타 헤더(SetSheetHeaderColumn) → 날짜 컬럼(SCP0009_GET_SHEET_CALENDAR_3SPAN)
  4. 컬럼 타이틀 조회 (SCM_SYS_GET_SPREAD_TITLE)
        │
[조건 변경] Div → 공통코드 3종 + SCM0001_GET_SCP_DAILY_PLAN_PERIOD
            Bucket, Measure → SCP0009_GET_SHEET_CALENDAR_3SPAN (Grid 재초기화)
        │
[조회] FindButton → SCP0098_GET_CAPA_MobilityIT → Grid 표시 (DAILY 표시 규칙 적용)
        │
[편집] Grid 셀 수정, 붙여넣기 (SpdMain_Changed, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted)
        │
[저장] SaveButton → SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK → 재조회
        │
[복사] btnCopyData_Click → 팝업(Week/Month) → SCP0098_COPY_MONTH_WEEK → 결과 확인 → PR_SCM_SYS_LOG_BATCH → 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | Div, Period 는 필수임. 라벨 원문 "Div *", "Period*" | props.csv Designer.cs:728, 766 |
| R02 | 화면 진입 후 cboDivision 은 비활성임 | Form_Load:183 Enabled=false |
| R03 | Bucket 라벨 항목 lblBucket 은 Enabled=false 임 | Designer.cs:869 |
| R04 | 저장 SP 호출 순서는 SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK 임. 저장 후 재조회함 | SaveDataFull 2219, 2275, 2332, FindData_Main 702 |
| R05 | 저장 SP 3개는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 배열 파라미터 구분자 형식은 확인 필요 | endpoints.csv objects |
| R06 | 저장 SP 3개와 복사 SP 는 SCM_SYS_LOG_BATCH 에 로그를 남김. 저장 SP 는 PR_SCM_SYS_LOG_BATCH, 복사 SP 는 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함 | endpoints.csv objects |
| R07 | 저장 SP 별 대상 행 구분 조건(변경 행, Measure 값)은 미추출. 확인 필요 | SaveDataFull |
| R08 | 복사 구분은 Week(전 주 → 금 주), Month(전 월 → 금 월) 2종임 | 팝업 label_msg 원문 |
| R09 | 복사 결과는 result.Rows[0] 의 result_code, err_code, err_message 로 판정함. 성공 코드 값은 확인 필요 | meta_reads.csv 3766, 3773, 3775 |
| R10 | 조회 중에는 SpdMain_Changed 를 뗌(644) 그리고 조회 후 다시 붙임(780) | events.csv |
| R11 | 조회 결과 RowCount > 0 일 때만 SetSpreadColumn 을 실행함 | grid_code.csv FindData_Main:753 |
| R12 | 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 숫자 컬럼(폭 75)으로 만듦. COLUMN_NAME 의 1번째 이후 위치에 "B_" 가 있으면 만들지 않음 | InitSpreadDateColumn:336 |
| R13 | DAY_CODE "SAT" 컬럼은 Blue, "SUN" 컬럼은 Red 글자색임 | InitSpreadDateColumn:340 |
| R14 | Bucket "DAILY" 일 때 D_ 컬럼 표시(텍스트 셀, 오른쪽 정렬), M_ 컬럼 표시, W_ 컬럼 숨김, PR_M_ 컬럼 숨김 | SetSpreadColumn:3234~3249 |
| R15 | Bucket "DAILY" 일 때 SetLayout 은 D_ 컬럼 표시 = chkDetail.Checked, M_ 컬럼 표시 = !isDetail 로 설정함 | SetLayout:3202, 3204 |
| R16 | DAILY 외 Bucket 값의 컬럼 규칙은 미추출. 확인 필요 | grid_code.csv |
| R17 | 날짜 헤더 3단: 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME, 2행 "Capa/일" 또는 "SUM" | InitSpreadDateColumn:348~383 |
| R18 | 시트 Tag = string.Format(GetNowMonth(), "월\r\nCapa/일(OEE 반영)") | SetSpreadInit:279 |
| R19 | 기간 기본값은 SCM0001_GET_SCP_DAILY_PLAN_PERIOD(SCM_MST_DIVISION 조회)와 SCM0001_GET_SCP_DAY_PERIOD(SCM_SYS_CALENDAR_M, FN_MULTY_TIME, FN_WEEKOFDAY_DATE)로 정함. 계산식은 확인 필요 | endpoints.csv |
| R20 | GetDayRange 는 GetCheckedListValue(3091)로 체크 목록 CODE 를 파라미터로 씀. 대상 컨트롤 확인 필요 | Fact Pack 4-2 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 진입점 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` | UP_FX_GetCommonDataList | PlantByDivisionOperation: SCM_MST_SITE. DATE_WEEKLY: SCP_PLAN_VERSION_V, SCM_SYS_CALENDAR_M, SCP_PLN_INTERFACE_YN. LineByOperation: SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | Form_Load, CboDivision_SelectedIndexChanged |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | Form_Load |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | Form_Load, FindButton, SaveButton, btnCopyData_Click, BtnMeasure_Click, cboBucketType_SelectedIndexChanged |
| `SCM.SCM_SYS_GET_SPREAD_TITLE` | SCM_SYS_GET_SPREAD_TITLE | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | Form_Load |
| `SCP.SCP0098_GET_CAPA_MobilityIT` | SCP0098_GET_CAPA_MobilityIT | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ITEM_M_SN, SCM_LINE_HIERARCHY_V_SN, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, SCP_MST_CAPA_WORK, SCM_SYS_CALENDAR_M, SCP_MST_CAPA, SCM_MST_FACTORY_SN | 임시 테이블 23개(#TMP_*, #TARGET_MEASURES, #SCP_MST_CAPA_YYYYMMDD, #SCP_MST_CAPA_YYYYMMDD_CALC). 동적 SQL 있음 | FindButton, SaveButton, btnCopyData_Click |
| `SCP.SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE` | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE | 없음 | MERGE SCP_MST_CAPA_WORK, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `SCP.SCP0098_SAVE_SCP_CAPA` | SCP0098_SAVE_SCP_CAPA | 없음 | MERGE SCP_MST_CAPA, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `SCP.SCP0098_SAVE_SCP_CAPA_WORK` | SCP0098_SAVE_SCP_CAPA_WORK | 없음 | MERGE SCP_MST_CAPA_WORK, INSERT SCM_SYS_LOG_BATCH | SaveButton |
| `biz:AppService.GeneralRunProcedureCustomTable` | procedure=SCP0098_COPY_MONTH_WEEK (DataNoSql.ExcuteProcedure 경유) | 아래 행과 같음 | 아래 행과 같음 | btnCopyData_Click |
| `SCP\Master\SCP0098_CAPAReprotSmall#SCP0098_COPY_MONTH_WEEK` | SCP0098_COPY_MONTH_WEEK | SCM_SYS_CALENDAR_M, SCP_MST_CAPA_WORK, SCP_MST_CAPA | MERGE SCP_MST_CAPA_WORK, MERGE SCP_MST_CAPA, INSERT SCM_SYS_LOG_BATCH(PR_SCM_SYS_LOG_BATCH_CALL_TRAN) | btnCopyData_Click |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | btnCopyData_Click |

엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀.

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 |
| SCM_MST_SHEET_COLUMNS | 14개 division 표시 10, 선택 0, 숨김 9. 차이 없음 |
| SCM_MST_SHEET_MEASURE | 14개 division 4행. 차이 없음 |
| 코드 분기 | division 비교 분기 없음. 표시 분기 조건은 cboBucketType 값, 컬럼명 접두어, chkDetail 값임 |
| SP 실행 결과 대조 | 차이 112건(grid_diff.csv). 날짜 컬럼처럼 SP 가 만드는 컬럼이 '메타에 없음'으로 잡힘. 행별 내역 미첨부, 확인 필요 |
| 권한 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 오버라이드 버튼 | FindButton, SaveButton, ExcelButton, EditButton |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 미추출, 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SetChangedControl 1874, 1883, 1890 의 code 별 대상 컨트롤(clbPlantSite, cboDayWeek, clbLine 후보) | 엔드포인트만 추출됨 |
| 2 | cboBucketType, cboCategory 데이터 출처와 값 목록 | 미추출 |
| 3 | DAILY 외 Bucket 값 컬럼 표시 규칙 | grid_code.csv DAILY case 만 있음 |
| 4 | 저장 SP 3개 호출 조건과 한 트랜잭션 여부 | SaveDataFull |
| 5 | SCP0098_COPY_MONTH_WEEK 성공 result_code 값, 실패 시 메시지 | 3766~3775 |
| 6 | btnInput_Click, ClbPlantSite_SelectedIndexChanged, ChkDetail_CheckedChanged, btnItemId_Click, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_ClipboardPasting, SpdMain_ClipboardPasted, SpdMain_Changed, MeasureSetForm_SizeChanged 처리 내용 | 엔드포인트 호출 미추출 |
| 7 | GetSpdTitle2(SCM_SYS_GET_SPREAD_TITLE) 결과 사용처 | 3363 |
| 8 | SCM_MST_SHEET_MEASURE 4행 MEASURE 값 | dbmeta CSV 원문 미첨부 |
| 9 | 팝업 rbOpt1, rbOpt2 표시값(SetOption option_name) | Popup.cs:100, 102 |
| 10 | ExcelButton 팝업 "SELECT Excel Export Option" 선택지 | .cs:547 |
| 11 | 진입점 미연결 5건 폐기 여부 | §1 범위 제외 |
| 12 | grid_diff.csv 112건 내역 | 미첨부 |
| 13 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | dbmeta CSV 원문 미첨부 |
| 14 | 메뉴 위치 | TB_FX_MenuItemInfo 원문 미첨부 |
