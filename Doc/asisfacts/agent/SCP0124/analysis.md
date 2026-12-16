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
