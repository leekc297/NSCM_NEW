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
