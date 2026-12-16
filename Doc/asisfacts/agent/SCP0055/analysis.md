# SCP0055 Shipment(Allo) Report AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0055 |
| 도메인 | SCP |
| 클래스 | SCP0055_Shipment_Allo_Report |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0055_Shipment_Allo_Report\SCP0055_Shipment_Allo_Report.csproj |
| 시트 | Shipment(Allo) Report (spdMain, spdGap 2개 Spread 가 같은 시트명 사용) |
| Grid 구성 방식 | `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)` |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 34 |
| current | SCP0055_Shipment_Allo_Report.cs | 1516 |
| current | SCP0055_Shipment_Allo_Report.Designer.cs | 1448 |
| shared | 없음 (Fact Pack 기준) | |
| legacy | Fact Pack CSV 행 0건. 원본 CSV 확인 필요 | |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| Form Load | Form_Load > InitControls | 154 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |
| Form Load | Form_Load > InitControls > GetBucketType | 271 | DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH |
| 조회 버튼 FindButton | FindButton > FindData_Main > RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH |
| 조회 버튼 FindButton | FindButton > FindData_Main > RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH |
| 저장 버튼 SaveButton | SaveButton > SaveData_Main | 1274 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | MATCH |
| 저장 버튼 SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH |
| 저장 버튼 SaveButton | SaveButton > SaveData_Main > FindData_Main > RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH |
| 진입점 미연결 | SCM_SYS_LOG_BATCH | 1431 | SCP.PR_SCM_SYS_LOG_BATCH | MATCH |

- 저장 뒤 FindData_Main 을 다시 호출함. 재조회 SP 2개(PLAN, NOTE) 실행
- FindData_Main 이 InitSpreadDateColumn 을 2번 호출함. 579줄 spdMain 은 cboPlanDate 기준, 582줄 spdGap 은 cboGapDate 기준
- SCM_SYS_LOG_BATCH 메서드는 정적 추출 기준 호출하는 진입점 없음. 동적 호출 여부 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 |
|---|---|---:|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| DM.DM0003_GET_BUCKET_TYPE_CODE | MATCH | 1 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | MATCH | 1 | SCP0055_GET_SHIPMENT_ALLO_PLAN | 실테이블·뷰 13개, 임시 테이블 10개 (oracle_migration.md 2장) |
| SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | MATCH | 1 | SCP0055_GET_SHIPMENT_ALLO_NOTE | SCM_SHIP_ALLO_REPORT (SELECT) |
| SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | MATCH | 1 | SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SCM_SHIP_ALLO_REPORT (UPDATE, INSERT) |
| SCP.PR_SCM_SYS_LOG_BATCH | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH (INSERT) |

- FoxQuery 미등록 0건, 주석 처리된 호출 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this.clbTeam | SelectedIndexChanged | clbTeam_SelectedIndexChanged | Designer.cs InitializeComponent:536 |
| this | Load | Form_Load | .ctor:123 |
| this.btnModel_ID | Click | btnModel_ID_Click | InitEvent:408 |
| this.btnNickName | Click | btnNickName_Click | InitEvent:409 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | InitEvent:410 |
| this.cboBucketType | SelectedIndexChanged | cboBucketType_SelectedIndexChanged | InitEvent:411 |
| this.cboPlanDate | SelectedIndexChanged | cboPlanDate_SelectedIndexChanged | InitEvent:412 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | InitEvent:414 |
| cboOperationGroup | SelectedIndexChanged | CboBizType_SelectedIndexChanged | InitEvent:415 |
| cboPlanDate | SelectedIndexChanged | CboPlanDate_SelectedIndexChanged | InitEvent:416 |

- cboPlanDate 에 핸들러 2개 배선됨(412줄 cboPlanDate_SelectedIndexChanged, 416줄 CboPlanDate_SelectedIndexChanged). 실행 순서는 배선 순서(412 → 416)임
- cboOperationGroup 핸들러 이름은 CboBizType_SelectedIndexChanged 임
- cboBucketType_SelectedIndexChanged 는 1355줄에서 siMain 이 있으면 SetSpreadColumn 호출함
- CboPlanDate_SelectedIndexChanged 는 470줄에서 GetCheckedListValue 호출함

## 5. Grid 구성

구성 방식 `HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED (+코드 표시/라벨 변경)`.

| 구성 요소 | 내용 | 위치 |
|---|---|---|
| META | SCM_MST_SHEET_COLUMNS 6행(DEPT_ID, EXTRA_SPEC, FROM_SITE, NICK_NAME, SITE_ID, TEAM_NAME) | SetSpreadInit:401, InitSpreadDateColumn:188 |
| DB루프 (월 컬럼) | 조회 기간 월마다 AddNumColumn, 헤더 1행 yy/MM, 필드 yyMM, 폭 70 | InitSpreadDateColumn:200~239 |
| HARDCODED | SUBTOTAL(헤더 소계), GAP, 비고(텍스트, 폭 200, 최대 500자) | InitSpreadDateColumn:247~263 |
| 표시/라벨 변경 | 헤더 2행 Result, Plan, Total 지정. 폭 자동 맞춤(GetPreferredWidth + 10) | 203~236, 726, 727, 983, 1136 |

월 컬럼 분기 (dtBase 기준 월 비교):

| 조건 | 추가 컬럼 | 헤더 2행 |
|---|---|---|
| 기준월 이전 | 1개 | Result |
| 기준월 이후 | 1개 | Plan |
| 기준월과 같음 | 3개, 헤더 1행 3칸 병합(239줄) | Result, Plan, Total |

- 기준월 3개 컬럼의 필드명이 정적 추출 값으로 모두 dtCurrent.ToString("yyMM") 임. 원문 필드명 확인 필요
- dtBase 값 출처 확인 필요

### division 별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Shipment(Allo) Report | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |

- 14개 division 모두 고정 컬럼 9개(메타 6 + 코드 3), 차이 없음. 월 컬럼은 조회 기간으로 늘어나며 위 수에 포함 안 됨
- 메타 DIVISION_ID 분기 0건, 코드 division 분기 0건

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SCM_SYS_LOG_BATCH(1431줄) 호출 진입점 | flow.csv unreached |
| 2 | 메타 컬럼 FROM_SITE, TEAM_NAME 과 데이터 컬럼 SITE_NAME, DEPT_NAME 매핑 | RefreshGrid 822~918줄 row 읽기 |
| 3 | RefreshGrid 983줄 조건 dsResult.Tables.Count >= 4. 결과 테이블 4개 구성 | SP 원문 확인 필요 |
| 4 | RefreshOperationGroup, RefreshFromSite, RefreshTeam, RefreshGapDate, RefreshPlanDate 데이터 출처 | 엔드포인트는 LookupCommon 1건만 추출됨 |
| 5 | CboPlanType_SelectedIndexChanged(474줄), chkSum_CheckedChanged(1366줄) 배선 | events.csv 에 배선 없음, controls.csv 에 chkSum 없음 |
| 6 | btnModel_ID_Click, btnNickName_Click, SpdMain_CellDoubleClick 동작 | Fact Pack 에 본문 없음 |
| 7 | chkFCST 사용처와 라벨 | props.csv 잘림 |
| 8 | usrButton1 배치 위치 | parent 값 없음 |
| 9 | EditButton(502줄) 동작 | 엔드포인트 없음 |
| 10 | spdGap 데이터 채움 SP | RefreshGridGAP 1136줄만 추출, SP 미확인 |
