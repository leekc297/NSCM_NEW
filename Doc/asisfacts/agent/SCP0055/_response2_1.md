=== FILE: business_analysis.md ===
# SCP0055 Shipment(Allo) Report 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0055 |
| 화면명 | Shipment(Allo) Report |
| 도메인 | SCP |
| AS-IS 클래스 | SCP0055_Shipment_Allo_Report |
| AS-IS 소스 | SCP0055_Shipment_Allo_Report.cs 1,516줄, SCP0055_Shipment_Allo_Report.Designer.cs 1,448줄, AssemblyInfo.cs 34줄 |
| 업무 목적 | 출하 계획과 실적을 월 단위로 조회하고 비고를 저장함. 업무 정의 원문 확인 필요 |
| 조회 범위 | Operation Group, Division, Plan Date, Gap Date, Period(From~To 월) 기준. Bucket, From Site, Team, Cell Type GR, Model, Nick Name 으로 좁힘 |
| 저장 범위 | SCM_SHIP_ALLO_REPORT 에 UPDATE, INSERT 함. 저장 컬럼 확인 필요 |
| Grid | spdMain, spdGap 2개. 시트명 Shipment(Allo) Report 1개를 두 Grid 가 사용함 |
| 제외 | 주석 처리된 호출 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 실행. biz:CommonData.CommonDataList [code=LookupCommon] 1회, DM.DM0003_GET_BUCKET_TYPE_CODE 1회 호출 | 조회조건 콤보, 체크리스트 채움. cboBucketType 에 Bucket 코드 표시 |
| 2 | Team 목록 확인 | RefreshTeam 이 UserInfoContext.Current.NowGroupID 읽음(328, 330줄) | 로그인 그룹 기준 Team 목록 표시. 목록 조건 확인 필요 |
| 3 | 조회조건 변경 | cboDivision, cboOperationGroup, cboPlanDate, cboBucketType, clbTeam 변경 시 핸들러 실행 | 핸들러별 처리는 화면설계서 §5 참조 |
| 4 | 조회 | FindButton > FindData_Main. InitSpreadDateColumn 2회(579줄 spdMain, 582줄 spdGap) 뒤 RefreshGrid(779줄), RefreshNote(1049줄) 실행 | spdMain 에 계획, 실적 수량 표시. 비고 표시 |
| 5 | 비고 입력 후 저장 | SaveButton > SaveData_Main(1274줄) 이 SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN 호출 | SCM_SHIP_ALLO_REPORT UPDATE, INSERT. 이어서 FindData_Main 재실행으로 PLAN, NOTE 재조회 |
| 6 | Grid 더블클릭 | SpdMain_CellDoubleClick 실행 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
    → InitControls
        → biz:CommonData.CommonDataList [code=LookupCommon]   (154줄)
        → GetBucketType → DM.DM0003_GET_BUCKET_TYPE_CODE       (271줄)
        → RefreshOperationGroup / RefreshFromSite / RefreshTeam / RefreshGapDate / RefreshPlanDate
          (GetCheckedListValue 279, 295, 296, 325, 337, 346줄. 데이터 출처 확인 필요)

[조회]
  FindButton
    → FindData_Main
        → InitSpreadDateColumn(spdMain, cboPlanDate 기준)    (579줄)
        → InitSpreadDateColumn(spdGap, cboGapDate 기준)      (582줄)
        → RefreshGrid → SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN   (779줄)
        → RefreshNote → SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE   (1049줄)
    RefreshGridGAP(1136줄), MergeGrid(726, 727줄) 호출 위치 확인 필요

[저장]
  SaveButton
    → SaveData_Main → SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN    (1274줄)
    → FindData_Main → [조회] 2~5단계 반복

[진입점 미연결]
  SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH               (1431줄)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 라벨 끝 '*' 표시 조건 5개: Operation Group*, Division*, Plan Date*, Gap Date*, Period*. 코드 필수 검증 여부 확인 필요 | props.csv Text 829, 844, 870, 1012, 1078줄 |
| R2 | 월 컬럼은 Period 시작월부터 dtTo 까지 1개월씩 만듦(while dtCurrent <= dtTo) | InitSpreadDateColumn 200~239줄 |
| R3 | dtBase 보다 이전 월은 컬럼 1개, 헤더 2행 'Result' | 200, 203, 204줄 |
| R4 | dtBase 보다 이후 월은 컬럼 1개, 헤더 2행 'Plan' | 209, 212, 213줄 |
| R5 | dtBase 와 같은 월은 컬럼 3개, 헤더 2행 'Result', 'Plan', 'Total'. 헤더 1행 3칸 병합 | 218~239줄 |
| R6 | 월 컬럼 헤더 1행 형식 yy/MM, 필드명 형식 yyMM, 폭 70 | 200, 209, 218, 225, 232줄 |
| R7 | spdMain 월 컬럼은 cboPlanDate 기준, spdGap 월 컬럼은 cboGapDate 기준 | FindData_Main 579, 582줄 |
| R8 | 고정 하드코딩 컬럼 SUBTOTAL(헤더 '소계'), GAP, 비고. 헤더 2행 병합 | 247~263줄 |
| R9 | 비고는 텍스트, 폭 200, 좌측 정렬, 최대 500자 | 261줄 |
| R10 | PLAN 결과 테이블이 4개 이상일 때만 SUBTOTAL 컬럼 폭을 내용에 맞춤(GetPreferredWidth + 10) | RefreshGrid 983줄 |
| R11 | spdMain, spdGap 의 0번 ~ DEPT_NAME 컬럼 폭을 내용에 맞춤 | MergeGrid 726, 727줄 |
| R12 | Team 목록은 로그인 사용자 NowGroupID 로 결정함 | RefreshTeam 328, 330줄 |
| R13 | dtBase 값 출처 확인 필요. 기준월 3컬럼 필드명이 정적 추출 기준 3개 모두 yyMM 형식으로 같음. 원문 확인 필요 | grid_code.csv 218, 225, 232줄 |
| R14 | SP 입력 파라미터, 분기 조건 원문 미확인. SP 본문 확인 필요 | Fact Pack 에 파라미터 없음 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | UP_FX_GetCommonDataList(code=LookupCommon 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | InitControls 154줄 |
| DM.DM0003_GET_BUCKET_TYPE_CODE | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType 271줄 |
| SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | SCP0055_GET_SHIPMENT_ALLO_PLAN | SCM_SYS_CALENDAR_M, TEMP_PLAN, SCP_PLAN_VERSION_V, SCM_MST_SITE, SCM_MST_ITEM_SN, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SSP_ANL_SHIP_CONFIRM | 임시 테이블 10개만 씀: #TMP_SCP0055_PLAN_FG, #TMP_SCP0055_PLAN_SEMI, #TMP_SCP0055_PLAN, #TMP_SCP0055_PLAN_TOTAL, #TMP_SCP0055_RESULT1, #TMP_SCP0055_RESULT2, #TMP_SCP0055_RESULT11, #TMP_SCP0055_RESULT22, #TMP_SCP0055_RESULT3, #TMP_SCP0055_PLAN_RESULT | RefreshGrid 779줄 |
| SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | SCP0055_GET_SHIPMENT_ALLO_NOTE | SCM_SHIP_ALLO_REPORT | 없음 | RefreshNote 1049줄 |
| SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SCP0055_SAVE_SHIPMENT_ALLO_PLAN | 없음 | SCM_SHIP_ALLO_REPORT(UPDATE, INSERT) | SaveData_Main 1274줄 |
| SCP.PR_SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH(INSERT) | SCM_SYS_LOG_BATCH 1431줄, 진입점 미연결 |

- SCP0055_GET_SHIPMENT_ALLO_PLAN 이 STRING_SPLIT 을 참조함. Oracle 전환 대상임
- TEMP_PLAN 은 '#' 없이 SELECT 대상으로 추출됨. 실테이블, CTE 여부 확인 필요
- RefreshGrid 가 결과 행에서 읽는 컬럼 8개: SITE_NAME, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME, YYYYMMDD, QTY(822~918줄)
- PLAN 결과 테이블 4개 각각의 용도 확인 필요

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| division | 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 고정 컬럼 9개로 같음. 메타 DIVISION_ID 분기 0건, 코드 division 분기 0건 |
| 월 컬럼 | Period, dtBase 로 개수 결정. division 영향 없음 |
| Team 목록 | NowGroupID 기준으로 달라짐 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 11행. C/R/U/D 값 확인 필요 |
| 버튼 메서드 | FindButton, SaveButton, EditButton(502줄). Delete 메서드 0건 |
| OnShown | 1458줄에서 NowGroupID, USER_ID 읽음. 권한 판정 사용 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SCM_SYS_LOG_BATCH(1431줄) 호출 진입점 | flow.csv unreached |
| 2 | 콤보 데이터 출처: Operation Group, Division, Plan Date, Gap Date, Cell Type GR, From Site, Team | 엔드포인트는 LookupCommon 1건만 추출됨 |
| 3 | dtBase 출처, 기준월 3컬럼 필드명 | grid_code.csv 218~236줄 |
| 4 | PLAN 결과 테이블 4개 구성 | RefreshGrid 983줄 |
| 5 | 메타 FROM_SITE, TEAM_NAME 과 결과 SITE_NAME, DEPT_NAME 매핑 | meta_reads.csv |
| 6 | spdGap 데이터 채움 SP, GAP 계산식 | RefreshGridGAP 1136줄 |
| 7 | 저장 대상 컬럼, UPDATE/INSERT 분기 조건 | SP 원문 미확인 |
| 8 | 필수 조건 검증 메시지 원문 | Fact Pack 에 메시지 없음 |
| 9 | 배선 없는 메서드 CboPlanType_SelectedIndexChanged(474줄), chkSum_CheckedChanged(1366줄) | events.csv 배선 없음 |
| 10 | TB_FX_SearchCondition 190행 기본값 반영 항목 | dbmeta 파일 |

=== FILE: screen_design.md ===
# SCP0055 Shipment(Allo) Report 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0055 |
| 화면명 | Shipment(Allo) Report |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음 |
| 화면 유형 | 조회조건 + 탭 2개(Grid 2개) |
| 시트 | Shipment(Allo) Report |
| Grid 구성 방식 | HYBRID: META(프레임워크) + DB루프(코드) + HARDCODED |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer 0건. 분할은 Dock 으로 구성함
- parent 체인: this → usrConditionPanel1(Dock Top) → usrLayoutControl2(Dock Fill) → 조회조건 컨트롤 19개
- parent 체인: this → tabControl1(Dock Fill) → tabPage1 → spdMain(Dock Fill), tabPage2 → spdGap
- 상하 비율: 조건 영역 97px 고정, 나머지 탭 영역. spdMain 높이 549px 기준 상 15%, 하 85%(97 / 646). 탭 머리 높이 미포함
- 폼 전체 크기, tabControl1 크기, spdGap 크기는 props.csv 잘림으로 확인 필요
- usrButton1(75x23)은 parent 값 없음. 배치 확인 필요

```
┌──────────────────────────────────────────────────────────────────────┐
│ usrConditionPanel1 (Dock Top, 1453x97, HidePanel)                    │
│ └ usrLayoutControl2 (Dock Fill, 1453x97)                             │
│   Operation Group* [cboOperationGroup]  Division* [cboDivision]      │
│   Plan Date* [cboPlanDate] [ulPlanType_Seq1]                         │
│   Gap Date* [cboGapDate] [ulPlanType_Seq2]                           │
│   Period* [umpMonthFrom] ~ [umpMonthTo]   Bucket [cboBucketType]     │
│   From Site [clbFromSite]  Team  [clbTeam]  Cell Type GR [cboCellTypeGr] │
│   Model [txtModel_ID][btnModel_ID]  Nick Name [txtNickName][btnNickName] │
│   [chkFCST]                                                          │
│   (컨트롤 행·열 배치 좌표는 Designer.cs Location 확인 필요)            │
├──────────────────────────────────────────────────────────────────────┤ 97px
│ tabControl1 (Dock Fill)                                              │
│ ┌ tabPage1 ┬ tabPage2 ┐  (탭 제목 확인 필요)                          │
│ │ spdMain (Dock Fill, 1439x549) / spdMain_Sheet1                     │
│ │   시트 Shipment(Allo) Report                                        │
│ │ spdGap (tabPage2) / spdGap_Sheet1                                  │
│ │   시트 Shipment(Allo) Report                                        │
└──────────────────────────────────────────────────────────────────────┘
팝업: btnModel_ID, btnNickName 클릭 시 열리는 팝업 여부 확인 필요
툴바 버튼: FindButton(조회), SaveButton(저장), EditButton(502줄)
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, 1453x97, HidePanel | 해당 없음 | 없음 | 접이식 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | usrLayoutControl2 | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboOperationGroup | UsrCombo | Operation Group* | 확인 필요 | Y(라벨 표시) | CboBizType_SelectedIndexChanged | ComboBox |
| cboDivision | UsrCombo | Division* | 확인 필요 | Y(라벨 표시) | CboDivision_SelectedIndexChanged | ComboBox |
| cboPlanDate | UsrCombo | Plan Date* | 확인 필요 | Y(라벨 표시) | cboPlanDate_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged | ComboBox |
| cboGapDate | UsrCombo | Gap Date* | 확인 필요 | Y(라벨 표시) | 없음 | ComboBox |
| umpMonthFrom | UsrMonthPicker | Period* | 확인 필요 | Y(라벨 표시) | 없음 | InputDate 월 선택 |
| umpMonthTo | UsrMonthPicker | ~ | 확인 필요 | Y(Period 범위) | 없음 | InputDate 월 선택 |
| cboBucketType | UsrCombo | Bucket | 확인 필요 | N | cboBucketType_SelectedIndexChanged | ComboBox |
| clbFromSite | UsrCheckedList2 | From Site | 확인 필요 | N | 없음 | MultiSelect |
| clbTeam | UsrCheckedList2 | Team (끝 공백 1자) | 확인 필요 | N | clbTeam_SelectedIndexChanged | MultiSelect |
| cboCellTypeGr | UsrCombo | Cell Type GR | 확인 필요 | N | 없음 | ComboBox |
| txtModel_ID | UsrMultiLineEditor | Model | 확인 필요 | N | 없음 | 여러 줄 입력 |
| btnModel_ID | UsrButton | 확인 필요(layoutControlItem4 Text 없음) | 해당 없음 | 해당 없음 | btnModel_ID_Click | Button |
| txtNickName | UsrMultiLineEditor | Nick Name | 확인 필요 | N | 없음 | 여러 줄 입력 |
| btnNickName | UsrButton | layoutControlItem4 (layoutControlItem5 Text 원문) | 해당 없음 | 해당 없음 | btnNickName_Click | Button |
| ulPlanType_Seq1 | UsrLabel | 확인 필요 | 확인 필요 | 해당 없음 | 없음 | Label |
| ulPlanType_Seq2 | UsrLabel | 확인 필요 | 확인 필요 | 해당 없음 | 없음 | Label |
| chkFCST | UsrCheckBox | 확인 필요(props.csv 잘림) | 확인 필요 | N | 없음 | CheckBox |
| usrButton1 | UsrButton | 확인 필요 | 75x23 | 해당 없음 | 없음 | 확인 필요 |
| spdMain | FpSpread | 해당 없음 | Dock Fill, 1439x549 | 해당 없음 | SpdMain_CellDoubleClick | FlexGrid |
| spdMain_Sheet1 | SheetView | Shipment(Allo) Report | 해당 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdGap | FpSpread | 해당 없음 | 크기 확인 필요 | 해당 없음 | 없음 | FlexGrid |
| spdGap_Sheet1 | SheetView | Shipment(Allo) Report | 해당 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |

- Form_Load 는 폼(this) Load 에 배선됨(.ctor 123줄)
- 필수 Y 는 라벨 '*' 기준임. 코드 검증 여부 확인 필요

## 4. 그리드 명세

### 4.1 시트 Shipment(Allo) Report (spdMain_Sheet1, spdGap_Sheet1 공통)

헤더 2행. CreateSpread 374줄(spdMain), 378줄(spdGap) 에서 같은 시트명으로 AddSheet 함.

| 순서 | 컬럼 | 헤더 1행 | 헤더 2행 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|---|
| 1 | FROM_SITE | From Site | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | SITE_ID | SITE_ID | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | EXTRA_SPEC | Extra Spec | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | NICK_NAME | Nick Name | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | DEPT_ID | DEPT_ID | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | TEAM_NAME | Team | 확인 필요 | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 가변 | yyMM(기준월 이전) | yy/MM | Result | 숫자, 폭 70 | HARDCODED 루프 | 14개 같음 | 확인 필요 |
| 가변 | yyMM(기준월) | yy/MM, 3칸 병합 | Result, Plan, Total | 숫자, 폭 70, 3컬럼 | HARDCODED 루프 | 14개 같음 | 확인 필요 |
| 가변 | yyMM(기준월 이후) | yy/MM | Plan | 숫자, 폭 70 | HARDCODED 루프 | 14개 같음 | 확인 필요 |
| 7 | SUBTOTAL | 소계(2행 병합) | 병합 | 숫자, 폭 70 | HARDCODED | 14개 같음 | 확인 필요 |
| 8 | GAP | GAP(2행 병합) | 병합 | 숫자, 폭 70 | HARDCODED | 14개 같음 | 확인 필요 |
| 9 | 비고 | 비고(2행 병합) | 병합 | 텍스트, 폭 200, 좌측, 최대 500자 | HARDCODED | 14개 같음 | 확인 필요. 저장 SP 대상 컬럼 미확인 |

- 메타 6컬럼 순서는 grid_effective.csv 행 순서와 다름. SCM_MST_SHEET_COLUMNS 표시 순서 확인 필요
- 메타 컬럼 폭, 정렬, 형식은 SCM_MST_SHEET_COLUMNS 원본 확인 필요
- spdMain 월 컬럼은 cboPlanDate 기준, spdGap 월 컬럼은 cboGapDate 기준(FindData_Main 579, 582줄)
- 셀 메모 표시 색 Red(Designer 1140, 1256줄). RefreshNote 결과 연결 여부 확인 필요
- 결과 행 데이터 컬럼 SITE_NAME, DEPT_NAME, YYYYMMDD, QTY 를 메타 컬럼에 매핑하는 규칙 확인 필요

### 4.2 division별 표시 컬럼 수

| division | 고정 컬럼 수 |
|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 9 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 9 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitControls. 콤보, 체크리스트 채움 | biz:CommonData.CommonDataList, DM.DM0003_GET_BUCKET_TYPE_CODE | 조회조건 목록 표시 |
| 조회 버튼 | FindButton > FindData_Main | InitSpreadDateColumn 2회, RefreshGrid, RefreshNote | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | spdMain, spdGap 컬럼 재구성, 데이터 표시 |
| 저장 버튼 | SaveButton > SaveData_Main | 저장 뒤 FindData_Main 재실행 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN, 이어서 PLAN, NOTE | 저장 후 재조회 |
| 편집 버튼 | EditButton(502줄) | GetSheetInfo 호출 | 없음 | 확인 필요 |
| clbTeam 선택 변경 | clbTeam_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| btnModel_ID 클릭 | btnModel_ID_Click | 확인 필요 | 없음 | 확인 필요 |
| btnNickName 클릭 | btnNickName_Click | 확인 필요 | 없음 | 확인 필요 |
| spdMain 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | siMain 있으면 SetSpreadColumn(1355줄) | 없음 | spdMain 컬럼 재구성 |
| cboPlanDate 변경 1 | cboPlanDate_SelectedIndexChanged | 412줄 배선. 처리 확인 필요 | 없음 | 확인 필요 |
| cboPlanDate 변경 2 | CboPlanDate_SelectedIndexChanged | 416줄 배선. GetCheckedListValue(470줄) | 없음 | 확인 필요 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| cboOperationGroup 변경 | CboBizType_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| 진입점 미연결 | SCM_SYS_LOG_BATCH(1431줄) | 로그 INSERT | SCP.PR_SCM_SYS_LOG_BATCH | 화면 반영 없음. 호출 위치 확인 필요 |

- cboPlanDate 핸들러 2개 실행 순서는 배선 순서 412 → 416줄임

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Operation Group*, Division*, Plan Date*, Gap Date*, Period* |
| 필수 검증 코드 | 확인 필요 |
| 비고 길이 | 최대 500자(261줄) |
| Period From/To 선후 검증 | 확인 필요 |
| 메시지 원문 | Fact Pack 에 없음. 확인 필요 |

## 7. 권한

| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 11 | C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 |
| TB_FX_Favorite | 36 | 즐겨찾기 |

- R: FindButton, C/U: SaveButton. Delete 메서드 0건
- Team 목록은 NowGroupID 기준(RefreshTeam 328, 330줄)

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 조건 패널 | UsrConditionPanel HidePanel | 공용 접이식 조회조건 패널 |
| 탭 | tabControl1, tabPage1, tabPage2 | 탭 2개. 탭 제목 확인 필요 |
| Grid | FpSpread 2개, 헤더 2행 | Wijmo FlexGrid 2개. 헤더 2행은 columnGroups 로 구성 |
| 기준월 3칸 병합 | ColumnHeaderSpan 239줄 | columnGroups 상위 헤더 yy/MM 아래 Result, Plan, Total |
| 소계, GAP, 비고 2행 병합 | ColumnHeaderSpan 250, 257, 263줄 | 단일 컬럼 헤더 2행 병합 |
| 월 컬럼 | 코드 루프 | FE 가 Period, dtBase 로 컬럼 정의 생성. dtBase 출처 확인 뒤 확정 |
| 컬럼 폭 자동 | GetPreferredWidth + 10 | FlexGrid autoSizeColumns |
| 셀 메모 | NoteIndicatorColor Red | 셀 표시 + 툴팁. 연결 여부 확인 뒤 확정 |
| 임시 테이블 | #TMP_SCP0055_* 10개 | Oracle GTT 또는 WITH 절 |
| STRING_SPLIT | SCP0055_GET_SHIPMENT_ALLO_PLAN 참조 | Oracle 분리 구현. 프로젝트 공통 함수 확인 필요 |
| 결과 테이블 4개 | dsResult.Tables | SYS_REFCURSOR OUT 4개 |
| 핸들러 2개 | cboPlanDate 412, 416줄 | 변경 핸들러 1개로 합치고 순서 유지 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치, 탭 2개 제목 |
| 2 | 컨트롤 초기값. TB_FX_SearchCondition 190행 반영 항목 |
| 3 | btnModel_ID, ulPlanType_Seq1, ulPlanType_Seq2, chkFCST, usrButton1 라벨과 용도 |
| 4 | btnModel_ID_Click, btnNickName_Click, SpdMain_CellDoubleClick, clbTeam_SelectedIndexChanged, CboDivision_SelectedIndexChanged, CboBizType_SelectedIndexChanged, cboPlanDate_SelectedIndexChanged 처리 |
| 5 | 편집 가능 컬럼, 저장 대상 컬럼 |
| 6 | spdGap 채움 SP, GAP 계산식 |
| 7 | 배선 없는 CboPlanType_SelectedIndexChanged(474줄), chkSum_CheckedChanged(1366줄) |

=== FILE: unit_test.md ===
# SCP0055 Shipment(Allo) Report 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0055-001 | 초기화 | 로그인 완료 | 메뉴에서 SCP0055 열기 | 없음 | cboOperationGroup, cboDivision, cboPlanDate, cboGapDate, cboCellTypeGr, clbFromSite, clbTeam 목록 채움. LookupCommon 호출 1회 | Form_Load, biz:CommonData.CommonDataList, UP_FX_GetCommonDataList |
| TC-SCP0055-002 | 초기화 | TC-001 완료 | cboBucketType 목록 펼침 | 없음 | 목록 값이 SCM_ADM_LOOKUP_MASTER_DETAIL Bucket 코드와 같음 | Form_Load, DM.DM0003_GET_BUCKET_TYPE_CODE, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0055-003 | 초기화 | 그룹 다른 사용자 2명 | 각 사용자로 화면 열고 clbTeam 목록 비교 | NowGroupID 2종 | 목록이 NowGroupID 별 AS-IS 결과와 같음 | RefreshTeam 328, 330줄 |
| TC-SCP0055-004 | 초기화 | TC-001 완료 | usrLayoutControl2 라벨 확인 | 없음 | 'Operation Group*', 'Division*', 'Plan Date*', 'Gap Date*', 'Period*', '~', 'Bucket', 'From Site', 'Team ', 'Cell Type GR', 'Model', 'Nick Name' 표시 | props.csv Text |
| TC-SCP0055-005 | 조회 | 데이터 있는 Plan Date | 조회조건 입력 후 조회 | cboOperationGroup, cboDivision, cboPlanDate, cboGapDate, umpMonthFrom~umpMonthTo 3개월 | spdMain 행 수, 수량이 AS-IS 와 같음 | FindButton, SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP0055_GET_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-006 | 조회 | 비고 저장 이력 있는 조건 | 조회 | TC-005 와 같음 | spdMain 비고 값이 SCM_SHIP_ALLO_REPORT 와 같음 | RefreshNote, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE, SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-007 | 조회 | 데이터 없는 조건 | 조회 | 데이터 없는 clbFromSite 선택 | spdMain 0행. 오류 없음. 월 컬럼은 Period 기준으로 생성 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-008 | 조회 | PLAN SP 오류 발생 상태 | 조회 | TC-005 와 같음 | 오류 메시지 표시. 메시지 원문 AS-IS 와 같음(원문 확인 필요) | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-009 | 조회 | TC-001 완료 | '*' 조건 1개씩 비우고 조회 | cboPlanDate 빈값 | AS-IS 실측 동작과 같음. 검증 메시지 원문 확인 필요 | FindButton, props.csv 870줄 |
| TC-SCP0055-010 | 그리드 | TC-005 완료 | spdMain 헤더 확인 | 없음 | 시트 Shipment(Allo) Report. FROM_SITE, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, TEAM_NAME, 월 컬럼, SUBTOTAL(소계), GAP, 비고 표시 | Shipment(Allo) Report, SCM_MST_SHEET_COLUMNS, InitSpreadDateColumn 247~263줄 |
| TC-SCP0055-011 | 그리드 | 기준월 이전 월 포함 Period | 조회 | umpMonthFrom 기준월 2개월 전 | 이전 월 컬럼 1개씩, 헤더 1행 yy/MM, 2행 Result | Shipment(Allo) Report, InitSpreadDateColumn 200~204줄 |
| TC-SCP0055-012 | 그리드 | 기준월 이후 월 포함 Period | 조회 | umpMonthTo 기준월 2개월 뒤 | 이후 월 컬럼 1개씩, 헤더 2행 Plan | Shipment(Allo) Report, InitSpreadDateColumn 209~213줄 |
| TC-SCP0055-013 | 그리드 | 기준월 포함 Period | 조회 | 기준월 포함 3개월 | 기준월 컬럼 3개, 헤더 1행 3칸 병합, 2행 Result, Plan, Total | Shipment(Allo) Report, InitSpreadDateColumn 218~239줄 |
| TC-SCP0055-014 | 그리드 | cboPlanDate, cboGapDate 다른 값 | 조회 후 tabPage2 열기 | cboGapDate 다른 버전 | spdGap 월 컬럼이 cboGapDate 기준. spdMain 은 cboPlanDate 기준 | spdGap_Sheet1, FindData_Main 579, 582줄 |
| TC-SCP0055-015 | 그리드 | TC-005 완료 | SUBTOTAL, GAP, 0번~DEPT_NAME 컬럼 폭 확인 | 없음 | 내용 폭 + 10 으로 맞춤. SUBTOTAL 은 결과 테이블 4개 이상일 때 | RefreshGrid 983줄, RefreshGridGAP 1136줄, MergeGrid 726, 727줄 |
| TC-SCP0055-016 | 그리드 | TC-005 완료 | spdMain 비고 셀에 501자 입력 | 501자 문자열 | 500자까지 입력됨 | Shipment(Allo) Report, InitSpreadDateColumn 261줄 |
| TC-SCP0055-017 | 저장 | 비고 저장 이력 있는 행 | 비고 수정 후 저장 | 비고 'TEST_UPD' | SCM_SHIP_ALLO_REPORT 해당 행 UPDATE. 재조회 후 'TEST_UPD' 표시 | SaveButton, SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN, SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-018 | 저장 | 비고 이력 없는 행 | 비고 입력 후 저장 | 비고 'TEST_INS' | SCM_SHIP_ALLO_REPORT 1행 INSERT. UPDATE/INSERT 분기 조건 확인 필요 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN, SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-019 | 저장 | TC-017 완료 | 저장 뒤 호출 순서 확인 | 없음 | SAVE 1회 뒤 PLAN 1회, NOTE 1회 호출 | SaveData_Main, SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| TC-SCP0055-020 | 저장 | SAVE SP 오류 발생 상태 | 비고 수정 후 저장 | 비고 'TEST_ERR' | 오류 메시지 표시. SCM_SHIP_ALLO_REPORT 변경 0건 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| TC-SCP0055-021 | 저장 | SCM_SYS_LOG_BATCH 행 수 기록 | 조회, 저장 각 1회 실행 | TC-017 과 같음 | SCM_SYS_LOG_BATCH 증가 건수가 AS-IS 실측과 같음. 진입점 확인 필요 | SCP.PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH 1431줄 |
| TC-SCP0055-022 | 이벤트 | TC-001 완료 | clbTeam 항목 선택 변경 | Team 1개 체크 | AS-IS 실측 동작과 같음 | clbTeam_SelectedIndexChanged |
| TC-SCP0055-023 | 이벤트 | TC-001 완료 | btnModel_ID 클릭 | txtModel_ID 빈값 | AS-IS 실측 동작과 같음. 팝업 여부 확인 필요 | btnModel_ID_Click |
| TC-SCP0055-024 | 이벤트 | TC-001 완료 | btnNickName 클릭 | txtNickName 빈값 | AS-IS 실측 동작과 같음. 팝업 여부 확인 필요 | btnNickName_Click |
| TC-SCP0055-025 | 이벤트 | TC-005 완료 | spdMain 데이터 셀 더블클릭 | 첫 행 월 컬럼 | AS-IS 실측 동작과 같음 | SpdMain_CellDoubleClick |
| TC-SCP0055-026 | 이벤트 | TC-005 완료 | cboBucketType 값 변경 | 다른 Bucket 코드 | spdMain 컬럼 재구성(SetSpreadColumn) | cboBucketType_SelectedIndexChanged 1355줄 |
| TC-SCP0055-027 | 이벤트 | 조회 전 | cboBucketType 값 변경 | 다른 Bucket 코드 | siMain 없음. 컬럼 재구성 없음, 오류 없음 | cboBucketType_SelectedIndexChanged 1355줄 |
| TC-SCP0055-028 | 이벤트 | TC-001 완료 | cboPlanDate 값 변경 | 다른 Plan Date | 핸들러 412 → 416줄 순서 실행. ulPlanType_Seq1 등 결과가 AS-IS 와 같음 | cboPlanDate_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged 470줄 |
| TC-SCP0055-029 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | 81 → EE | AS-IS 실측 동작과 같음 | CboDivision_SelectedIndexChanged |
| TC-SCP0055-030 | 이벤트 | TC-001 완료 | cboOperationGroup 값 변경 | 다른 Operation Group | AS-IS 실측 동작과 같음 | CboBizType_SelectedIndexChanged |
| TC-SCP0055-031 | division | cboDivision 81 | 조회 | division 81 | 고정 컬럼 9개 표시 | Shipment(Allo) Report, grid_effective.csv |
| TC-SCP0055-032 | division | cboDivision EE | 조회 | division EE | 고정 컬럼 9개 표시. TC-031 과 같은 컬럼 | Shipment(Allo) Report, grid_effective.csv |
| TC-SCP0055-033 | 권한 | TB_FX_GroupMenuAuth 조회 권한만 있는 그룹 | 화면 열기, 조회, 저장 시도 | 그룹 1개 | 조회 가능. 저장 가능 여부가 TB_FX_GroupMenuAuth 값과 같음 | TB_FX_GroupMenuAuth, FindButton, SaveButton |
