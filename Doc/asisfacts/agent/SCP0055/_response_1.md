=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0055 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/` (아래 CS = SCP0055_Shipment_Allo_Report.cs, DS = SCP0055_Shipment_Allo_Report.Designer.cs)

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:154](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L154) | InitControls | 154 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [CS:271](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L271) | GetBucketType | 271 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [CS:779](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L779) | RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN |
| [CS:1049](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1049) | RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| [CS:1274](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1274) | SaveData_Main | 1274 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| [CS:1431](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1431) | SCM_SYS_LOG_BATCH | 1431 | SCP.PR_SCM_SYS_LOG_BATCH (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:536](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L536) | InitializeComponent | 536 | clbTeam.SelectedIndexChanged += clbTeam_SelectedIndexChanged |
| [CS:123](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L123) | .ctor | 123 | Load += Form_Load |
| [CS:408](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L408) | InitEvent | 408 | btnModel_ID.Click += btnModel_ID_Click |
| [CS:409](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L409) | InitEvent | 409 | btnNickName.Click += btnNickName_Click |
| [CS:410](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L410) | InitEvent | 410 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:411](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L411) | InitEvent | 411 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [CS:412](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L412) | InitEvent | 412 | cboPlanDate.SelectedIndexChanged += cboPlanDate_SelectedIndexChanged |
| [CS:414](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L414) | InitEvent | 414 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [CS:415](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L415) | InitEvent | 415 | cboOperationGroup.SelectedIndexChanged += CboBizType_SelectedIndexChanged |
| [CS:416](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L416) | InitEvent | 416 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:374](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L374) | CreateSpread | 374 | spdMain AddSheet SpdSheet.shtMain, 인자 2, 1, 30 |
| [CS:378](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L378) | CreateSpread | 378 | spdGap AddSheet SpdSheet.shtMain, 인자 2, 1, 30 |
| [CS:390](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L390) | InitSpread | 390 | ChangeActiveSheet SpdSheet.shtMain |
| [CS:401](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L401) | SetSpreadInit | 401 | SetSheetHeaderColumn(siObj, 1) 메타 컬럼 생성 |
| [CS:188](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L188) | InitSpreadDateColumn | 188 | SetSheetHeaderColumn(spdInfo, 2) |
| [CS:200](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L200) | InitSpreadDateColumn | 200~204 | 기준월 이전 월 컬럼, 헤더 Result |
| [CS:209](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L209) | InitSpreadDateColumn | 209~213 | 기준월 이후 월 컬럼, 헤더 Plan |
| [CS:218](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L218) | InitSpreadDateColumn | 218~239 | 기준월 3컬럼 Result, Plan, Total, 헤더 병합 |
| [CS:247](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L247) | InitSpreadDateColumn | 247~250 | SUBTOTAL, 헤더 "소계" |
| [CS:254](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L254) | InitSpreadDateColumn | 254~257 | GAP |
| [CS:261](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L261) | InitSpreadDateColumn | 261~263 | 비고, 텍스트, 최대 500자 |
| [CS:502](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L502) | EditButton | 502 | GetSheetInfo(spdMain) |
| [CS:579](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L579) | FindData_Main | 579 | InitSpreadDateColumn(siMain, cboPlanDate) |
| [CS:582](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L582) | FindData_Main | 582 | InitSpreadDateColumn(siGap, cboGapDate) |
| [CS:726](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L726) | MergeGrid | 726~727 | DEPT_NAME 까지 컬럼 폭 자동 맞춤 (svMain, svGap) |
| [CS:983](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L983) | RefreshGrid | 983 | 결과 테이블 4개 이상일 때 SUB_TOTAL 폭 맞춤 |
| [CS:1136](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1136) | RefreshGridGAP | 1136 | GAP 폭 맞춤 |
| [CS:1355](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1355) | cboBucketType_SelectedIndexChanged | 1355 | SetSpreadColumn(siMain) |
| [CS:1366](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1366) | chkSum_CheckedChanged | 1366 | SetSpreadColumn(siMain), 배선 미확인 |
| [DS:1139](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1139) | InitializeComponent | 1139~1142 | spdMain 헤더 스타일, NoteIndicatorColor Red |
| [DS:1255](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1255) | InitializeComponent | 1255~1258 | spdGap 헤더 스타일, NoteIndicatorColor Red |

## 4. 데이터·메타 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:279](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L279) | RefreshOperationGroup | 279 | GetCheckedListValue |
| [CS:295](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L295) | RefreshFromSite | 295~296 | GetCheckedListValue 2회 |
| [CS:325](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L325) | RefreshTeam | 325~330 | GetCheckedListValue, UserInfoContext.Current.NowGroupID (328, 330) |
| [CS:337](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L337) | RefreshGapDate | 337 | GetCheckedListValue |
| [CS:346](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L346) | RefreshPlanDate | 346 | GetCheckedListValue |
| [CS:470](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L470) | CboPlanDate_SelectedIndexChanged | 470 | GetCheckedListValue |
| [CS:474](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L474) | CboPlanType_SelectedIndexChanged | 474 | GetCheckedListValue, 배선 미확인 |
| [CS:822](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L822) | RefreshGrid | 822~828 | SITE_NAME, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME |
| [CS:848](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L848) | RefreshGrid | 848~854 | SITE_NAME, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME, YYYYMMDD, QTY |
| [CS:913](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L913) | RefreshGrid | 913~918 | SITE_NAME, EXTRA_SPEC, NICK_NAME, DEPT_NAME, YYYYMMDD, QTY |
| [CS:1458](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1458) | OnShown | 1458 | BaseForm.OnShown, NowGroupID, USER_ID |

## 5. 조회조건 라벨 (Designer)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:829](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L829) | InitializeComponent | 829 | lblCombo "Operation Group*" |
| [DS:844](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L844) | InitializeComponent | 844 | lblCombo1 "Division*" |
| [DS:858](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L858) | InitializeComponent | 858 | lblItemId "Model" |
| [DS:870](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L870) | InitializeComponent | 870 | PlanDate "Plan Date*" |
| [DS:895](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L895) | InitializeComponent | 895 | lblBucket "Bucket" |
| [DS:968](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L968) | InitializeComponent | 968 | layoutControlItem2 "From Site" |
| [DS:990](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L990) | InitializeComponent | 990 | layoutControlItem8 "Cell Type GR" |
| [DS:1001](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1001) | InitializeComponent | 1001 | layoutControlItem12 "Team " |
| [DS:1012](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1012) | InitializeComponent | 1012 | layoutControlItem3 "Gap Date*" |
| [DS:1043](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1043) | InitializeComponent | 1043 | layoutControlItem1 "Nick Name" |
| [DS:1078](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1078) | InitializeComponent | 1078 | layoutControlItem7 "Period*" |
| [DS:1091](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1091) | InitializeComponent | 1091 | layoutControlItem6 "~" |

=== FILE: web_components.md ===
# SCP0055 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboOperationGroup | UsrCombo | Operation Group* | ComboBox | 필수 표시 |
| cboDivision | UsrCombo | Division* | ComboBox | 필수 표시 |
| cboPlanDate | UsrCombo | Plan Date* | ComboBox | 필수 표시, 핸들러 2개 |
| cboGapDate | UsrCombo | Gap Date* | ComboBox | 필수 표시 |
| umpMonthFrom | UsrMonthPicker | Period* | InputDate (월 선택) | 필수 표시 |
| umpMonthTo | UsrMonthPicker | ~ | InputDate (월 선택) | Period 끝 월 |
| cboBucketType | UsrCombo | Bucket | ComboBox | DM0003_GET_BUCKET_TYPE_CODE |
| clbFromSite | UsrCheckedList2 | From Site | MultiSelect | |
| clbTeam | UsrCheckedList2 | Team  | MultiSelect | 원문 라벨 끝 공백 1자 |
| cboCellTypeGr | UsrCombo | Cell Type GR | ComboBox | |
| txtModel_ID | UsrMultiLineEditor | Model | 여러 줄 입력 + 버튼 | |
| btnModel_ID | UsrButton | 확인 필요 | Button | btnModel_ID_Click |
| txtNickName | UsrMultiLineEditor | Nick Name | 여러 줄 입력 + 버튼 | |
| btnNickName | UsrButton | layoutControlItem4 (LayoutControlItem 텍스트 원문) | Button | 라벨 표시 여부 확인 필요 |
| ulPlanType_Seq1 | UsrLabel | 확인 필요 | Label | |
| ulPlanType_Seq2 | UsrLabel | 확인 필요 | Label | |
| chkFCST | UsrCheckBox | 확인 필요 | CheckBox | props.csv 잘림 |
| usrButton1 | UsrButton | 확인 필요 | 확인 필요 | parent 없음, 75x23 |
| spdMain | FpSpread | 탭 제목 확인 필요 | FlexGrid | tabPage1 |
| spdGap | FpSpread | 탭 제목 확인 필요 | FlexGrid | tabPage2 |
| tabControl1 | TabControl | | TabPanel | 탭 2개 |

## 2. 화면 배치

- SplitContainer 없음. 분할 비율 해당 없음
- usrConditionPanel1: Dock Top, 1453x97, HidePanel 유형
- usrLayoutControl2: 조건 패널 안 Dock Fill, 1453x97
- tabControl1: Dock Fill. 조건 패널 아래 나머지 영역
- spdMain: tabPage1 안 Dock Fill, 1439x549
- spdGap: tabPage2 안. 크기 값 확인 필요
- 폼 전체 크기 확인 필요 (props.csv 잘림)

## 3. 시트별 Grid 컬럼

### Shipment(Allo) Report

연결 규칙 META+코드연결. spdMain, spdGap 이 같은 시트명으로 AddSheet 함(374, 378줄). 헤더 2행.

| 순서 | 컬럼 | 라벨 | 출처 | 형식 | 비고 |
|---:|---|---|---|---|---|
| 1 | FROM_SITE | From Site | META 기본 | 확인 필요 | |
| 2 | SITE_ID | SITE_ID | META 기본 | 확인 필요 | |
| 3 | EXTRA_SPEC | Extra Spec | META 기본 | 확인 필요 | |
| 4 | NICK_NAME | Nick Name | META 기본 | 확인 필요 | |
| 5 | DEPT_ID | DEPT_ID | META 기본 | 확인 필요 | |
| 6 | TEAM_NAME | Team | META 기본 | 확인 필요 | |
| 가변 | yyMM | 1행 yy/MM, 2행 Result 또는 Plan | 코드 루프 | 숫자, 폭 70 | 기준월 이전 Result, 이후 Plan |
| 가변 | yyMM | 1행 yy/MM 3칸 병합, 2행 Result, Plan, Total | 코드 루프 | 숫자, 폭 70 | 기준월 3컬럼 |
| 7 | SUBTOTAL | 소계 | 코드 하드코딩 | 숫자, 폭 70 | 헤더 2행 병합 |
| 8 | GAP | GAP | 코드 하드코딩 | 숫자, 폭 70 | 헤더 2행 병합 |
| 9 | 비고 | 비고 | 코드 하드코딩 | 텍스트, 폭 200, 좌측 정렬, 최대 500자 | 헤더 2행 병합 |

- 메타 6컬럼 순서는 grid_effective.csv 행 순서와 다름. 메타 표시 순서 확인 필요
- 메타 컬럼 폭, 정렬, 형식은 SCM_MST_SHEET_COLUMNS 원본 확인 필요

### division 별 표시 차이

| division | 고정 컬럼 수 |
|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 9 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 9 |

- 14개 division 차이 없음

## 4. 시트 연결 규칙

- spdMain 월 컬럼은 cboPlanDate 기준, spdGap 월 컬럼은 cboGapDate 기준으로 만듦 (579, 582줄)
- MergeGrid 가 두 Grid 모두 DEPT_NAME 컬럼까지 폭을 맞춤 (726, 727줄)
- 셀 메모 표시 색 Red 지정 (Designer 1140, 1256줄). RefreshNote 결과와 연결 여부 확인 필요
- spdMain 더블클릭 시 SpdMain_CellDoubleClick 실행. 동작 확인 필요

=== FILE: oracle_migration.md ===
# SCP0055 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 엔드포인트 | 작업 | 참조 객체 |
|---|---|---|---|
| DM0003_GET_BUCKET_TYPE_CODE | DM.DM0003_GET_BUCKET_TYPE_CODE | SELECT | SCM_ADM_LOOKUP_MASTER_DETAIL |
| SCP0055_GET_SHIPMENT_ALLO_PLAN | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | SELECT, 임시 테이블 INSERT | 2장 |
| SCP0055_GET_SHIPMENT_ALLO_NOTE | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | SELECT | SCM_SHIP_ALLO_REPORT |
| SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | UPDATE, INSERT | SCM_SHIP_ALLO_REPORT |
| PR_SCM_SYS_LOG_BATCH | SCP.PR_SCM_SYS_LOG_BATCH | INSERT | SCM_SYS_LOG_BATCH |

- EXEC 체인: 5개 SP 모두 자기 자신 EXEC 만 추출됨. 다른 SP 호출 0건

## 2. SCP0055_GET_SHIPMENT_ALLO_PLAN 참조 객체

| 분류 | 객체 | 건수 |
|---|---|---:|
| 실테이블·뷰 | SCM_SYS_CALENDAR_M, SCP_PLAN_VERSION_V, SCM_MST_SITE, SCM_MST_ITEM_SN, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SSP_ANL_SHIP_CONFIRM | 13 |
| 임시 테이블 | #TMP_SCP0055_PLAN_FG, #TMP_SCP0055_PLAN_SEMI, #TMP_SCP0055_PLAN, #TMP_SCP0055_PLAN_TOTAL, #TMP_SCP0055_RESULT1, #TMP_SCP0055_RESULT2, #TMP_SCP0055_RESULT11, #TMP_SCP0055_RESULT22, #TMP_SCP0055_RESULT3, #TMP_SCP0055_PLAN_RESULT | 10 |
| 함수 | STRING_SPLIT | 1 |
| 기타 | TEMP_PLAN (테이블, CTE, 별칭 중 무엇인지 확인 필요) | 1 |

## 3. 공통코드 분기

| 호출 | code | 처리 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |

- InitControls 154줄 1건. 어느 콤보에 채우는지 확인 필요

## 4. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 0건. 엔드포인트 6개 모두 MATCH 또는 BIZ_MATCH
- 직접 SQL 호출 0건

## 5. 전환 확인 포인트

| 번호 | SP | 확인 포인트 | 근거 |
|---:|---|---|---|
| 1 | SCP0055_GET_SHIPMENT_ALLO_PLAN | STRING_SPLIT 은 MSSQL 함수. Oracle 분리 처리로 바꿔야 함 (절대 금지 ⑩) | REF:STRING_SPLIT |
| 2 | SCP0055_GET_SHIPMENT_ALLO_PLAN | 임시 테이블 10개를 GTT 또는 WITH 절로 바꿀지 결정 필요 | INSERT:#TMP_* 10건 |
| 3 | SCP0055_GET_SHIPMENT_ALLO_PLAN | 결과셋 4개 이상 반환. 화면이 Tables.Count >= 4 로 분기함. Oracle 커서 수 맞춰야 함 | RefreshGrid 983줄 |
| 4 | SCP0055_GET_SHIPMENT_ALLO_PLAN | 결과 컬럼 YYYYMMDD, QTY 를 화면이 월 컬럼(yyMM)으로 펼침. 피벗 위치(DB 또는 FE) 결정 필요 | RefreshGrid 848~918줄 |
| 5 | SCP0055_GET_SHIPMENT_ALLO_PLAN | SCP_PLAN_VERSION_V 가 뷰인지, Oracle 에 있는지 확인 필요 | 이름 _V |
| 6 | SCP0055_SAVE_SHIPMENT_ALLO_PLAN | UPDATE 후 INSERT 구조. MERGE 전환 후보. 키 컬럼 확인 필요 | UPDATE, INSERT SCM_SHIP_ALLO_REPORT |
| 7 | SCP0055_GET_SHIPMENT_ALLO_NOTE | SCM_SHIP_ALLO_REPORT 조회 키 확인 필요 | SELECT:SCM_SHIP_ALLO_REPORT |
| 8 | PR_SCM_SYS_LOG_BATCH | 화면 진입점에서 호출되지 않음. 전환 대상 포함 여부 확인 필요 | flow.csv unreached |
| 9 | DM0003_GET_BUCKET_TYPE_CODE | 다른 화면(DM)과 공용. 기존 전환본 재사용 여부 확인 필요 | 엔드포인트 접두 DM. |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0055_GET_SHIPMENT_ALLO_PLAN | 상 | 실테이블·뷰 13개, 임시 테이블 10개, STRING_SPLIT 1건, 결과셋 4개 이상 |
| SCP0055_SAVE_SHIPMENT_ALLO_PLAN | 중 | 테이블 1개 UPDATE, INSERT |
| SCP0055_GET_SHIPMENT_ALLO_NOTE | 하 | 테이블 1개 SELECT |
| DM0003_GET_BUCKET_TYPE_CODE | 하 | 테이블 1개 SELECT |
| PR_SCM_SYS_LOG_BATCH | 하 | 테이블 1개 INSERT |

=== FILE: tobe_design.md ===
# SCP0055 TO-BE 설계 기초

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | 필수 표시 | 입력 형식 | 데이터 출처 |
|---:|---|---|---|---|---|
| 1 | cboOperationGroup | Operation Group* | Y | 단일 선택 | 확인 필요 (RefreshOperationGroup) |
| 2 | cboDivision | Division* | Y | 단일 선택 | 확인 필요 |
| 3 | cboPlanDate | Plan Date* | Y | 단일 선택 | 확인 필요 (RefreshPlanDate) |
| 4 | cboGapDate | Gap Date* | Y | 단일 선택 | 확인 필요 (RefreshGapDate) |
| 5 | umpMonthFrom, umpMonthTo | Period* ~ | Y | 월 범위 | 없음 |
| 6 | cboBucketType | Bucket | N | 단일 선택 | DM0003_GET_BUCKET_TYPE_CODE |
| 7 | clbFromSite | From Site | N | 다중 선택 | 확인 필요 (RefreshFromSite) |
| 8 | clbTeam | Team  | N | 다중 선택 | 확인 필요 (RefreshTeam, NowGroupID 사용) |
| 9 | cboCellTypeGr | Cell Type GR | N | 단일 선택 | 확인 필요 |
| 10 | txtModel_ID, btnModel_ID | Model | N | 여러 줄 입력 + 버튼 | 버튼 동작 확인 필요 |
| 11 | txtNickName, btnNickName | Nick Name | N | 여러 줄 입력 + 버튼 | 버튼 동작 확인 필요 |
| 12 | chkFCST | 확인 필요 | N | 체크 | 확인 필요 |

- 필수 표시는 라벨 끝 '*' 기준. 코드 필수 검증 여부 확인 필요
- 조회조건 기본값 TB_FX_SearchCondition 190행. 화면 반영 항목 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | UP_FX_GetCommonDataList (LookupCommon), DM0003_GET_BUCKET_TYPE_CODE | 공통코드 API, Bucket 코드 API |
| 조회 | FindButton > FindData_Main | SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP0055_GET_SHIPMENT_ALLO_NOTE | 조회 API 1건에서 SP 2개 호출, 또는 API 2건 (결정 필요) |
| 저장 | SaveButton > SaveData_Main | SCP0055_SAVE_SHIPMENT_ALLO_PLAN 후 조회 SP 2개 | 저장 API, 성공 후 조회 재호출 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | FE 컬럼 재구성 (SetSpreadColumn) |
| Plan Date 변경 | cboPlanDate_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged | 없음 | FE 처리. 핸들러 2개 동작 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Operation Group 변경 | CboBizType_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Team 변경 | clbTeam_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Model 버튼 | btnModel_ID_Click | 확인 필요 | 확인 필요 |
| Nick Name 버튼 | btnNickName_Click | 확인 필요 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |
| 로그 기록 | SCM_SYS_LOG_BATCH (진입점 미연결) | PR_SCM_SYS_LOG_BATCH | 화면 기능 포함 여부 확인 필요 |

- API 이름, URL 은 `.claude/rules/01-be.md` 명명 규약으로 정함

## 3. division 별 Grid 변형

- 시트 Shipment(Allo) Report 1개, 14개 division 모두 고정 컬럼 9개
- 메타 6컬럼 전부 기본 표시, 필수 0, 선택 0
- 가변 컬럼은 Period 와 기준월로 정해짐. division 영향 없음
- Grid 2개(Main, Gap)가 같은 컬럼 정의 사용. 월 컬럼 기준 콤보만 다름 (Plan Date, Gap Date)

## 4. 권한

| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 11 | 그룹별 메뉴 권한. C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 36 | 즐겨찾기 |

- 코드 버튼 메서드: FindButton(R), SaveButton(C/U), EditButton. Delete 메서드 추출 0건
- OnShown 1458줄이 NowGroupID, USER_ID 를 읽음. 권한 판정 사용 여부 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 콤보 5종(Operation Group, Division, Plan Date, Gap Date, Cell Type GR) 데이터 출처 |
| 2 | 저장 대상 컬럼. 비고(최대 500자) 외 수정 가능 컬럼 확인 필요 |
| 3 | spdGap 데이터 채움 방식과 GAP 계산식 |
| 4 | 기준월 dtBase 출처, 기준월 3컬럼 필드명 |
| 5 | SP 결과셋 4개 각각의 용도 |
| 6 | 메타 FROM_SITE, TEAM_NAME 과 결과 SITE_NAME, DEPT_NAME 매핑 |
| 7 | chkFCST, ulPlanType_Seq1, ulPlanType_Seq2, usrButton1 용도 |
| 8 | 배선 없는 메서드 CboPlanType_SelectedIndexChanged, chkSum_CheckedChanged 처리 |
| 9 | 탭 2개 제목 |
