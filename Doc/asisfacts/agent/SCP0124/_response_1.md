=== FILE: analysis.md ===
# SCP0124 Plan Group Dashboard AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0124 |
| 도메인 | SCP |
| 폼 클래스 | SCP0124_PlanGroupDashboard |
| 폼 Text | "SCP0124_PlanGroupDashboard" (Designer.cs:411) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj |
| .sln 등록 | 미등록 (sln_registered=N, current 로 취급함) |
| 파일 구성 | current 5건, shared 0건, legacy 0건 (Fact Pack 1장 기준) |
| 활성 엔드포인트 | 4건 (FoxQuery 2건, biz 2건) |
| 주석 처리 호출 | 0건 |
| 저장, 삭제 엔드포인트 | 0건. 조회 전용 화면임 |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | SCP0124_PlanGroupDashboard.cs | 381 |
| current | SCP0124_PlanGroupDashboard.Designer.cs | 459 |
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 72 |
| current | Properties\Settings.Designer.cs | 31 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| this.Load | Form_Load > InitControls | 135 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| FindButton | FindButton > FindData_Main | 321 | `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | MATCH | SCP0124_GET_PLAN_GROUP_DASHBOARD |
| 진입점 미연결 | GetSearchInfo | 187 | `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | SCP0121_GET_SEARCH_INFO |
| 진입점 미연결 | 필드 dtProcessCdAll | 46 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | UP_FX_GetCommonDataList (코드분기) |

- GetSearchInfo 는 정적 파서가 진입점을 찾지 못함. RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225 에서 GetCheckedListValue 를 호출하므로 Division 변경 흐름에서 GetSearchInfo 를 부르는지 확인 필요
- dtProcessCdAll 필드 초기화 시점과 사용처 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (임시 테이블 제외) | 임시 테이블 | 함수, 내장 참조 |
|---|---|---:|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (DB 보강) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | 없음 | 없음 (DB 보강 없음) | 없음 | 없음 |
| `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | 1 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | 없음 |
| `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | MATCH | 1 | SCP0124_GET_PLAN_GROUP_DASHBOARD | SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL | #OPMZ_LAST_ACTV_CD | STRING_SPLIT, FN_CHAR_TO_DATE |

- 두 SP 의 INSERT 대상은 임시 테이블뿐임. 실 테이블 쓰기 없음

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:106 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:269 |
| cboPlanGroup | SelectedIndexChanged | `CboPlanGroup_SelectedIndexChanged` | InitEvent:270 |

- `ClbDivision_SelectedIndexChanged`, `CboPlanGroup_SelectedIndexChanged` 본문의 호출 메서드는 Fact Pack 에 없음. 확인 필요
- 조회 버튼은 프레임워크 FindButton → FindData_Main 으로 연결됨

## 5. 프레임워크 메타 소비 호출

| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:135 | UsrComboBox.DataBind | CODE, NAME |
| GetCheckedListValue | RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225, FindData_Main:301, FindData_Main:304 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumnSCP | SetSpreadInit:264 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |

- 화면 코드의 `row["COL"]`, `Field<T>("COL")` 직접 읽기 0건

## 6. Grid 구성 방식

구성 방식: META(프레임워크) (+코드 표시/라벨 변경)

| 항목 | 값 |
|---|---|
| Grid | spdMain (FpSpread), 시트 1개 |
| 시트명 | Plan Group Dashboard |
| 연결 규칙 | META+코드연결 |
| 시트 생성 | CreateSpread:240 AddSheet (SpdSheet.shtMain, 인자 1, 1, 30) |
| 헤더 생성 | SetSpreadInit:264 SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| 헤더 행 수 | 1 |
| 전체 체크 | false |
| 메타 행 | SCM_MST_SHEET_COLUMNS 13행 |
| 코드 표시 변경 | Designer.cs:376~379 헤더 스타일 4건 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General) |
| 코드 하드코딩 컬럼 | 0건 |

### Division별 차이
- 대상 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- 14개 division 표시 컬럼 13개로 같음. 13개 컬럼 기본(DEFAULT_FLAG='Y') 표시임
- division 비교 코드 분기 0건, 판단불가 분기 0건
- 실제 SP 실행 결과와 시트 매칭 미실행. SP 결과 컬럼과 메타 13개 컬럼 대조 확인 필요

## 7. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo(187) 호출 경로 | 파서상 진입점 미연결 |
| 2 | dtProcessCdAll(46) 필드 사용처, LookupCommon 코드값 | 파서상 진입점 미연결 |
| 3 | `ClbDivision_SelectedIndexChanged`, `CboPlanGroup_SelectedIndexChanged` 본문 | Fact Pack 에 본문 없음 |
| 4 | InitControls:135 YesOrNo 바인딩 대상 컨트롤 | cboCompleted 후보. 코드 확인 필요 |
| 5 | FindData_Main:301, 304 GetCheckedListValue 대상 컨트롤과 SP 파라미터 순서 | Fact Pack 에 인자 없음 |
| 6 | Division 조회조건 라벨 | LayoutControlItem Division 의 Text 미추출 |
| 7 | AddSheet 인자 1, 1, 30 의미 | 프레임워크 시그니처 확인 필요 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 | 행 내용 Fact Pack 에 없음 |

=== FILE: source_links.md ===
# SCP0124 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:46](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L46) | 필드 dtProcessCdAll | 46 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0124_PlanGroupDashboard.cs:135](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L135) | InitControls | 135 | biz:CommonData.YesOrNo (UsrComboBox.DataBind) |
| [SCP0124_PlanGroupDashboard.cs:187](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L187) | GetSearchInfo | 187 | SCP.SCP0121_GET_SEARCH_INFO |
| [SCP0124_PlanGroupDashboard.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L321) | FindData_Main | 321 | SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L106) | .ctor | 106 | this.Load += Form_Load |
| [SCP0124_PlanGroupDashboard.cs:269](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L269) | InitEvent | 269 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0124_PlanGroupDashboard.cs:270](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L270) | InitEvent | 270 | cboPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |

## 3. 프레임워크 메타 소비 호출

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L216) | RefreshPlantIdByDivision | 216 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:225](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L225) | RefreshPlanGroupByDivision | 225 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L301) | FindData_Main | 301 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:304](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L304) | FindData_Main | 304 | GetCheckedListValue (CODE) |
| [SCP0124_PlanGroupDashboard.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L264) | SetSpreadInit | 264 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |

## 4. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L240) | CreateSpread | 240 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30) |
| [SCP0124_PlanGroupDashboard.cs:241](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L241) | CreateSpread | 241 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0124_PlanGroupDashboard.cs:243](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L243) | CreateSpread | 243 | ChangeSheet |
| [SCP0124_PlanGroupDashboard.cs:252](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L252) | InitSpread | 252 | ChangeSheet(0) |
| [SCP0124_PlanGroupDashboard.cs:253](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L253) | InitSpread | 253 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0124_PlanGroupDashboard.cs:260](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L260) | SetSpreadInit | 260 | ChangeSheet(0), 조건 sheetName.Equals("Plan Group Dashboard") |
| [SCP0124_PlanGroupDashboard.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L261) | SetSpreadInit | 261 | InitSheet(0), 조건 동일 |
| [SCP0124_PlanGroupDashboard.cs:299](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.cs#L299) | FindData_Main | 299 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0124_PlanGroupDashboard.Designer.cs:376](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L376) | InitializeComponent | 376 | HorizontalAlignment = General |
| [SCP0124_PlanGroupDashboard.Designer.cs:377](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L377) | InitializeComponent | 377 | NoteIndicatorColor = Red |
| [SCP0124_PlanGroupDashboard.Designer.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L378) | InitializeComponent | 378 | Parent = "ColumnHeaderDefaultEnhanced" |
| [SCP0124_PlanGroupDashboard.Designer.cs:379](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L379) | InitializeComponent | 379 | VerticalAlignment = General |

## 5. 컨트롤 선언, 라벨

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0124_PlanGroupDashboard.Designer.cs:34](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L34) | 필드 선언 | 34 | usrConditionPanel1 (UsrConditionPanel) |
| [SCP0124_PlanGroupDashboard.Designer.cs:36](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L36) | 필드 선언 | 36 | dCalendar (UsrDateRangePicker3) |
| [SCP0124_PlanGroupDashboard.Designer.cs:37](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L37) | 필드 선언 | 37 | clbPlant (UsrCheckedList2) |
| [SCP0124_PlanGroupDashboard.Designer.cs:38](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L38) | 필드 선언 | 38 | cboPlanGroup (UsrComboBox) |
| [SCP0124_PlanGroupDashboard.Designer.cs:39](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L39) | 필드 선언 | 39 | cboCompleted (UsrComboBox) |
| [SCP0124_PlanGroupDashboard.Designer.cs:40](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L40) | 필드 선언 | 40 | cboDivision (UsrCombo) |
| [SCP0124_PlanGroupDashboard.Designer.cs:48](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L48) | 필드 선언 | 48 | spdMain (FpSpread) |
| [SCP0124_PlanGroupDashboard.Designer.cs:291](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L291) | InitializeComponent | 291 | layoutControlItem2.Text = "Completed" |
| [SCP0124_PlanGroupDashboard.Designer.cs:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L307) | InitializeComponent | 307 | layoutControlItem3.Text = "Plant" |
| [SCP0124_PlanGroupDashboard.Designer.cs:321](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L321) | InitializeComponent | 321 | layoutControlItem9.Text = "Plan Group" |
| [SCP0124_PlanGroupDashboard.Designer.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L335) | InitializeComponent | 335 | layoutControlItem6.Text = "Period*" |
| [SCP0124_PlanGroupDashboard.Designer.cs:342](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L342) | InitializeComponent | 342 | Division.Control = cboDivision |
| [SCP0124_PlanGroupDashboard.Designer.cs:411](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0124_PlanGroupDashboard/SCP0124_PlanGroupDashboard.Designer.cs#L411) | InitializeComponent | 411 | this.Text = "SCP0124_PlanGroupDashboard" |

=== FILE: web_components.md ===
# SCP0124 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 (컨트롤 / 항목) | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | 미추출 (LayoutControlItem 이름 Division) | 141x20 / 189x28 | Wijmo ComboBox | 변경 시 `ClbDivision_SelectedIndexChanged` 실행함 |
| dCalendar | UsrDateRangePicker3 | "Period*" | 230x22 / 280x28 | 기간 범위 입력 (InputDate 2개) | 라벨 * 표시로 필수 조건임 |
| clbPlant | UsrCheckedList2 | "Plant" | 164x21 / 200x28 | Wijmo MultiSelect | 체크 목록 |
| cboPlanGroup | UsrComboBox | "Plan Group" | 132x20 / 200x28 | Wijmo ComboBox | 변경 시 `CboPlanGroup_SelectedIndexChanged` 실행함 |
| cboCompleted | UsrComboBox | "Completed" | 26x20 / 94x28 | Wijmo ComboBox | YesOrNo 바인딩 대상 후보. 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x43 | 조회조건 영역 | Dock Top, PanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1093x43 | 조회조건 배치 | Dock Fill, 부모 usrConditionPanel1 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 110x49 | 여백 | 없음 |
| spdMain | FpSpread | 없음 | 1093x531 | Wijmo FlexGrid | Dock Fill, 시트 1개 |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | FlexGrid 데이터 영역 | 코드에서 "Plan Group Dashboard" 시트로 생성함 |
| usrLayoutControl1, layoutControlGroup1 | UsrLayoutControl, LayoutControlGroup | 없음 | 657x184 | 확인 필요 | 부모 컨트롤 미추출 |

## 2. 화면 배치

- SplitContainer 없음. Orientation, SplitterDistance 속성 0건
- 상단: usrConditionPanel1 (Dock Top, 높이 43)
- 하단: spdMain (Dock Fill, 높이 531)
- 상/하 높이 비율 43 : 531 (7.5% : 92.5%, Designer 기준 높이 합 574)
- 조회조건 항목 폭 합계: Period 280, Division 189, Plant 200, Plan Group 200, Completed 94
- 조회조건 항목 좌우 순서는 Fact Pack 에 Location 없음. 확인 필요

## 3. 시트별 Grid 컬럼

### Plan Group Dashboard

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 메타: SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0124, 13행
- 헤더 행 수 1, 전체 체크 컬럼 없음 (SetSheetHeaderColumnSCP 인자 chkAll=false)
- 코드 하드코딩 컬럼 0건

| 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---|---|---|---|
| COMPLETED_YN | Completed | META | 기본 |
| DIVISION_ID | Div. | META | 기본 |
| FP_TARGET_YN | FP Target Y/N | META | 기본 |
| LAST_UPDATE_DATE | Update time | META | 기본 |
| LAST_UPDATED_BY | Update User | META | 기본 |
| OPMZ_ACTV_CD | Actv CD | META | 기본 |
| OPMZ_ACTV_NAME | Progress Status | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group ID | META | 기본 |
| OPMZ_PLAN_GR_NAME | Plan Group | META | 기본 |
| OPMZ_PLAN_ID | Plan ID | META | 기본 |
| OPMZ_PRS_CD | Process CD | META | 기본 |
| OWNER | Owner | META | 기본 |
| PLAN_START_YYYYMMDD | Plan Date | META | 기본 |

- 컬럼 순서는 grid_effective.csv 정렬 순서임. 메타 표시 순서 컬럼 값은 Fact Pack 에 없음. 확인 필요
- COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, CELL_CONTROL_OBJECT_TYPE_CODE 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 에서 확인 필요

### Division별 표시 차이

| division | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 표시 컬럼 수 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

- division별 차이 없음

### 코드 표시 변경 (헤더 스타일)

| 줄 | 속성 | 값 |
|---:|---|---|
| 376 | HorizontalAlignment | CellHorizontalAlignment.General |
| 377 | NoteIndicatorColor | Color.Red |
| 378 | Parent | "ColumnHeaderDefaultEnhanced" |
| 379 | VerticalAlignment | CellVerticalAlignment.General |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 코드 사용 지점 |
|---|---|---|
| Plan Group Dashboard | META+코드연결 | CreateSpread:240 AddSheet, InitSpread:253 ChangeActiveSheet, SetSpreadInit:260~264 sheetName.Equals("Plan Group Dashboard") 조건에서 헤더 생성, FindData_Main:299 ChangeSheet |

- 시트 1개, 시트 간 연동(마스터, 디테일) 없음

=== FILE: oracle_migration.md ===
# SCP0124 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | 호출 지점 | EXEC 체인 | 실 테이블 SELECT | 임시 테이블 | 함수, 내장 참조 | 쓰기 |
|---|---|---|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GetSearchInfo:187 (진입점 미연결) | SCP0121_GET_SEARCH_INFO 1단 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN (11개) | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO (3개) | 없음 | 임시 테이블 INSERT만 |
| SCP0124_GET_PLAN_GROUP_DASHBOARD | FindData_Main:321 | SCP0124_GET_PLAN_GROUP_DASHBOARD 1단 | SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL (8개) | #OPMZ_LAST_ACTV_CD (1개) | STRING_SPLIT, FN_CHAR_TO_DATE | 임시 테이블 INSERT만 |

- 두 SP 내부에서 다른 SP 를 부르는 EXEC 전이 0건

## 2. 공통코드 분기

| 엔드포인트 | code | 처리 SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | YesOrNo | 없음 (DB 보강 없음) | 없음. 프레임워크 고정값 여부 확인 필요 |

- LookupCommon 으로 조회하는 LOOKUP_TYPE 값은 Fact Pack 에 없음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 SP 0건. 두 SP 상태 MATCH
- 화면 코드 직접 SQL 0건
- 주석 처리됨 호출 0건

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 사실 | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0124_GET_PLAN_GROUP_DASHBOARD | REF:STRING_SPLIT | MSSQL 내장 함수임. Oracle 에서 구분자 분리 방식(REGEXP_SUBSTR + CONNECT BY 또는 공용 분리 함수)으로 바꿈. 금지 키워드 잔존 0건 확인 필요 |
| 2 | SCP0124_GET_PLAN_GROUP_DASHBOARD | REF:FN_CHAR_TO_DATE | Oracle 에 같은 함수 존재 여부 확인 필요 |
| 3 | SCP0124_GET_PLAN_GROUP_DASHBOARD | #OPMZ_LAST_ACTV_CD | 임시 테이블 1개. WITH 절 또는 GTT 전환 대상임 |
| 4 | SCP0121_GET_SEARCH_INFO | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | 임시 테이블 3개. WITH 절 또는 GTT 전환 대상임 |
| 5 | SCP0124_GET_PLAN_GROUP_DASHBOARD | OPMZ_ACTIVITY | SCM_, SCP_ 접두어 없는 테이블임. Oracle 스키마, 동의어 존재 확인 필요 |
| 6 | SCP0121_GET_SEARCH_INFO | SP 이름 접두어 SCP0121 | 다른 화면과 공유 SP 임. TO-BE 에 이미 변환된 객체가 있으면 재사용 여부 확인 필요 |
| 7 | SCP0124_GET_PLAN_GROUP_DASHBOARD | GetCheckedListValue 2회 (FindData_Main:301, 304) | 체크 목록 값이 구분자 문자열로 넘어감. STRING_SPLIT 분리 대상 파라미터와 대응 확인 필요 |
| 8 | 메타 | SCM_MST_SHEET_COLUMNS 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 3행 | TO-BE 메타 테이블 이관 대상임 |
| 9 | 메타 | SCM_ADM_DB_SCRIPT_BACKUP 17행 | SP 변경 이력 백업 행임. 이관 대상 여부 확인 필요 |

## 5. 난이도 근거

| SP | 실 테이블 | 임시 테이블 | MSSQL 전용 참조 | 쓰기 |
|---|---:|---:|---|---|
| SCP0121_GET_SEARCH_INFO | 11 | 3 | 0건 | 없음 |
| SCP0124_GET_PLAN_GROUP_DASHBOARD | 8 | 1 | STRING_SPLIT 1건 | 없음 |

- 두 SP 조회 전용임. 트랜잭션 처리 없음
- SP 본문 줄수, 동적 SQL 사용 여부는 Fact Pack 에 없음. 확인 필요

=== FILE: tobe_design.md ===
# SCP0124 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 후보 | 필수 | 데이터 출처 |
|---:|---|---|---|---|---|
| 1 | 미추출 (항목 이름 Division) | cboDivision (UsrCombo) | ComboBox | 확인 필요 | 확인 필요 |
| 2 | Period* | dCalendar (UsrDateRangePicker3) | 기간 범위 입력 | 필수 (라벨 *) | 없음 |
| 3 | Plant | clbPlant (UsrCheckedList2) | MultiSelect | 확인 필요 | SCP.SCP0121_GET_SEARCH_INFO 후보. 확인 필요 |
| 4 | Plan Group | cboPlanGroup (UsrComboBox) | ComboBox | 확인 필요 | SCP.SCP0121_GET_SEARCH_INFO 후보 (SP 가 SCP_OPMZ_PLAN_GR_M 조회함). 확인 필요 |
| 5 | Completed | cboCompleted (UsrComboBox) | ComboBox | 확인 필요 | biz:CommonData.YesOrNo 후보 |

- 순번은 controls.csv 선언 순서가 아님. 화면 좌우 순서 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 비고 |
|---|---|---|---|
| 화면 로드 | Form_Load > InitControls:135 | biz:CommonData.YesOrNo | 콤보 바인딩 (CODE, NAME) |
| Division 변경 | ClbDivision_SelectedIndexChanged | SCP.SCP0121_GET_SEARCH_INFO 후보 | RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225 연결 여부 확인 필요 |
| Plan Group 변경 | CboPlanGroup_SelectedIndexChanged | 확인 필요 | 핸들러 본문 미추출 |
| 조회 | FindButton > FindData_Main:321 | SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD | 체크 목록 값 2개 전달 (301, 304줄) |
| 진입점 미연결 | 필드 dtProcessCdAll:46 | biz:CommonData.CommonDataList [code=LookupCommon] | TO-BE 포함 여부 확인 필요 |

- 저장, 삭제, 엑셀 업로드 엔드포인트 0건

## 3. Division별 Grid 변형

| 시트 | 연결 규칙 | 표시 컬럼 수 | division별 차이 |
|---|---|---:|---|
| Plan Group Dashboard | META+코드연결 | 13 | 없음 (14개 division 같음) |

- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 메타 13행으로 생성함
- 헤더 스타일 Designer.cs:376~379 4건은 FlexGrid 공용 헤더 스타일로 처리함

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_ProgramInfo | SCP0124 1행 |
| TB_FX_MenuItemInfo | SCP0124 1행 |
| TB_FX_GroupMenuAuth | SCP0124 3행. 그룹별 C/R/U/D 값 Fact Pack 에 없음, 확인 필요 |
| 코드 기능 | 조회(R) 1건. 생성(C), 수정(U), 삭제(D) 호출 0건 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | Division 조회조건 라벨과 콤보 데이터 출처 | Designer.cs Division 항목 Text, InitControls 본문 |
| 2 | GetSearchInfo(187) 호출 진입점 | `ClbDivision_SelectedIndexChanged`, RefreshPlantIdByDivision, RefreshPlanGroupByDivision 본문 |
| 3 | `CboPlanGroup_SelectedIndexChanged` 동작 | 핸들러 본문 |
| 4 | SCP0124_GET_PLAN_GROUP_DASHBOARD 파라미터 목록, 순서 | FindData_Main 299~321줄, SP 선언부 |
| 5 | Period 필수 검증 메시지 | FindData_Main 본문 |
| 6 | dtProcessCdAll(LookupCommon) 사용처 | 필드 46줄 참조 검색 |
| 7 | Grid 컬럼 순서, 폭, 정렬 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| 8 | SP 결과 컬럼과 메타 13개 컬럼 대조 | SP 실행 결과 (grid 단계 미실행) |
| 9 | 그룹별 메뉴 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv 3행 |
