=== FILE: analysis.md ===
# SCP0087 MDM Class Master AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0087 |
| 화면명 | MDM Class Master (designer.cs:294 `this.Text`) |
| 도메인 | SCP, Master 메뉴 |
| 클래스 | SCP0087_MDMClassMaster |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.csproj |
| 주석 처리된 호출 | 0건 |
| 정적 추출 확인 필요 | 0건 (Fact Pack 7장) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\Properties\AssemblyInfo.cs | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.cs | 420 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0087_MDMClassMaster\SCP0087_MDMClassMaster.designer.cs | 335 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 호출 경로 | 메서드:줄 | 엔드포인트 | 상태 | SP |
|---|---|---|---|---|---|
| event:this.Load | Form_Load → InitControls | InitControls:113 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| button:FindButton | FindButton → FindData_Main | FindData_Main:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | MATCH | SCP0087_GET_MDM_CLASS_MASTER |
| button:SaveButton | SaveButton → SaveData_Main | SaveData_Main:330 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] | BIZ_MATCH | 없음 |
| button:SaveButton | SaveButton → SaveData_Main | SaveData_Main:330 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | MATCH | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET |
| button:SaveButton | SaveButton → SaveData_Main → SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:395 | `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | PR_SCM_SYS_LOG_BATCH |
| button:SaveButton | SaveButton → SaveData_Main → FindData_Main | FindData_Main:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | MATCH | SCP0087_GET_MDM_CLASS_MASTER |

저장 버튼 순서는 저장 SP 호출, 배치 로그 기록, 재조회임. SaveData_Main 안에서 세 호출이 실행되는 순서는 Fact Pack 에 줄 번호만 있어 확인 필요.

## 3. 엔드포인트 전체 (5건)

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 (EXEC 전이 포함) | 경유 |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | 없음 | 없음 | UsrComboBox.DataBind[case Type.YesOrNo] > Data.Common > Data.CallBizData |
| `SCP.SCP0087_GET_MDM_CLASS_MASTER` | MATCH | 1 | SCP0087_GET_MDM_CLASS_MASTER | INSERT:SCM_MST_ITEM_CLASS_M, SELECT:SCM_MST_ITEM_CLASS_SN, SELECT:SCM_MST_ITEM_CLASS_M | FoxQuery 생성자 호출 |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] | BIZ_MATCH | 1 | 없음 | 없음 | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable |
| `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | MATCH | 1 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, UPDATE:A, SELECT:SCM_MST_ITEM_CLASS_M, INSERT:SCM_SYS_LOG_BATCH | 위 GeneralRunProcedureCustomTable 경유와 같음 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | MATCH | 1 | PR_SCM_SYS_LOG_BATCH | INSERT:SCM_SYS_LOG_BATCH | FoxQuery 생성자 호출 |

`biz:AppService.GeneralRunProcedureCustomTable` 와 `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` 는 SaveData_Main:330 호출 1건을 두 단계로 추출한 결과임. 앞은 Biz 메서드, 뒤는 procedure 키가 가리키는 SP임.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 위치 | 비고 |
|---|---|---|---|---|
| this | Load | Form_Load | .ctor:89 | `+=` 연결함 |

FindButton, SaveButton, EditButton 은 events.csv 에 없음. 프레임워크 툴바 버튼 메서드로 추출됨. EditButton(.cs:159)은 GetSheetInfo 호출만 있고 엔드포인트 호출 없음.

## 5. 저장 데이터 컬럼

| 메서드 | 대상 | 컬럼 | 줄 |
|---|---|---|---|
| SaveData_Main | dr | CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE | 298~305 |
| SaveData_Main | result.Rows[0] | result_code | 335 |
| SaveData_Main | result.Rows[0] | err_code, err_message | 343, 345 |

## 6. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | API | 인자 원문 |
|---:|---|---|---|
| 1 | CreateSpread:118 | AddSheet | spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 2 ¦ 1 ¦ 30 |
| 2 | CreateSpread:119 | GetSheetInfo | spdMain.Name ¦ spdMain.ActiveSheetIndex |
| 3 | CreateSpread:121 | ChangeSheet | 인자 없음 |
| 4 | InitSpread:128 | InitSheet | siMain.SheetName |
| 5 | InitSpread:129 | SetSheetHeaderColumn | siMain ¦ 2 (컬럼 헤더 2행) |
| 6 | FindData_Main:201 | ChangeSheet | SpdSheet.shtMain |

- 시트명 SpdSheet.shtMain 값은 MDM Class Master임
- 컬럼은 SCM_MST_SHEET_COLUMNS 메타 23행으로 만듦
- designer.cs:245~248 에서 ColumnHeader 기본 스타일 4건 설정함 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)
- 코드 하드코딩 컬럼 없음

### 6-1. division별 차이

| 시트 | 연결 규칙 | 메타(필수+기본/선택) | 최종 표시 컬럼 수 | division 수 |
|---|---|---|---:|---:|
| MDM Class Master | META+코드연결 | 23/0 | 23 | 14 |

40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 의 컬럼 구성이 같음. 코드 division 분기 0건, 판단불가 0건.

## 7. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 조회 SP SCP0087_GET_MDM_CLASS_MASTER 안에 INSERT:SCM_MST_ITEM_CLASS_M 있음. 실행 조건 확인 필요 | endpoints.csv 참조 객체 |
| 2 | 저장 SP UPDATE:A 의 별칭 A 대상 테이블 미확인 | endpoints.csv 참조 객체 |
| 3 | 조회조건 txtClassId, txtClassName, cboUseFlag 값이 조회 SP 파라미터로 넘어가는지 미확인 | Fact Pack 에 FindData_Main 파라미터 없음 |
| 4 | 저장 SP 이름이 ROW_DATASET 임. 행 단위 반복 호출 여부 미확인 | SaveData_Main:298~305, 330 |
| 5 | AddSheet 인자 2, 1, 30 의 의미 미확인 | grid_code.csv CreateSpread:118 |
| 6 | SP 실행 결과와 매칭되는 시트 없음. grid 단계 미실행 또는 시트명 불일치 | Fact Pack 10장 |
| 7 | 메타 컬럼 순서, 2행 헤더 상단 그룹 라벨 미확인 | grid_effective.csv 에 순서, 그룹 정보 없음 |
| 8 | EditButton(.cs:159) 동작 범위 미확인 | GetSheetInfo 호출 1건만 추출됨 |

=== FILE: source_links.md ===
# SCP0087 소스 링크

경로 기준은 AS-IS 소스 루트임.

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0087_MDMClassMaster.cs:89](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L89) | .ctor | 89 | this.Load += Form_Load |
| [SCP0087_MDMClassMaster.cs:113](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L113) | InitControls | 113 | cboUseFlag.DataBind, `biz:CommonData.YesOrNo` 호출 |
| [SCP0087_MDMClassMaster.cs:118](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L118) | CreateSpread | 118 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 2, 1, 30) |
| [SCP0087_MDMClassMaster.cs:119](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L119) | CreateSpread | 119 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0087_MDMClassMaster.cs:121](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L121) | CreateSpread | 121 | ChangeSheet |
| [SCP0087_MDMClassMaster.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L128) | InitSpread | 128 | InitSheet(siMain.SheetName) |
| [SCP0087_MDMClassMaster.cs:129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L129) | InitSpread | 129 | SetSheetHeaderColumn(siMain, 2), 메타 컬럼 생성 |
| [SCP0087_MDMClassMaster.cs:159](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L159) | EditButton | 159 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0087_MDMClassMaster.cs:201](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L201) | FindData_Main | 201 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0087_MDMClassMaster.cs:216](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L216) | FindData_Main | 216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출 |
| [SCP0087_MDMClassMaster.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L298) | SaveData_Main | 298~305 | dr 컬럼 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE 설정 |
| [SCP0087_MDMClassMaster.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L330) | SaveData_Main | 330 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] 호출 |
| [SCP0087_MDMClassMaster.cs:330](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L330) | SaveData_Main | 330 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` → SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET |
| [SCP0087_MDMClassMaster.cs:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L335) | SaveData_Main | 335 | result.Rows[0]["result_code"] 읽음 |
| [SCP0087_MDMClassMaster.cs:343](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L343) | SaveData_Main | 343 | result.Rows[0]["err_code"] 읽음 |
| [SCP0087_MDMClassMaster.cs:345](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L345) | SaveData_Main | 345 | result.Rows[0]["err_message"] 읽음 |
| [SCP0087_MDMClassMaster.cs:395](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.cs#L395) | SCM_SYS_LOG_BATCH | 395 | `SCP.PR_SCM_SYS_LOG_BATCH` 호출 |
| [SCP0087_MDMClassMaster.designer.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L87) | InitializeComponent | 87~93 | usrConditionPanel1 Dock Top, Size 2055x50, HidePanel |
| [SCP0087_MDMClassMaster.designer.cs:168](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L168) | InitializeComponent | 168~177 | layoutClassId, txtClassId, "Class ID" |
| [SCP0087_MDMClassMaster.designer.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L184) | InitializeComponent | 184~194 | layoutClassName, txtClassName, "Class Name" |
| [SCP0087_MDMClassMaster.designer.cs:209](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L209) | InitializeComponent | 209~214 | layoutControlItem6, cboUseFlag, "Use Flag" |
| [SCP0087_MDMClassMaster.designer.cs:222](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L222) | InitializeComponent | 222~228 | spdMain Dock Fill, Size 2055x691 |
| [SCP0087_MDMClassMaster.designer.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L245) | InitializeComponent | 245~248 | ColumnHeader 스타일 4건 |
| [SCP0087_MDMClassMaster.designer.cs:294](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0087_MDMClassMaster/SCP0087_MDMClassMaster.designer.cs#L294) | InitializeComponent | 294 | this.Text = "MDM Class Master" |

엔드포인트 호출 지점 4곳(113, 216, 330, 395)이 표에 있음. 330 은 엔드포인트 2건을 가리킴.

=== FILE: web_components.md ===
# SCP0087 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 2055x50, HidePanel | 조회조건 영역 (접기 지원) |
| txtClassId | TextBox | "Class ID" (layoutClassId) | 145x23, 항목 210x26 | 텍스트 입력 |
| txtClassName | TextBox | "Class Name" (layoutClassName) | 146x23, 항목 232x26 | 텍스트 입력 |
| cboUseFlag | UsrComboBox | "Use Flag" (layoutControlItem6) | 80x23, 항목 147x26 | Wijmo ComboBox, YesOrNo 코드 바인딩 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 MDM Class Master | 2055x691 | Wijmo FlexGrid, 헤더 2행 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 1440x26 | 조회조건 줄 여백 |
| emptySpaceItem6 | EmptySpaceItem | 없음 | 90x10 | 여백 |
| usrLayoutControl1, layoutControlGroup1 | UsrLayoutControl, LayoutControlGroup | 없음 | 657x184 | 배치 위치 확인 필요 |
| usrLayoutControl2, layoutControlGroup2 | UsrLayoutControl, LayoutControlGroup | 없음 | 2055x50, 2055x52 | 조회조건 레이아웃 |
| imageList1 | ImageList | 없음 | 없음 | 대응 없음 |

조회조건 항목의 좌우 순서는 props.csv 에 Location 이 없어 확인 필요. designer.cs 정의 순서는 Class ID(168), Class Name(184), Use Flag(209)임.

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상 | usrConditionPanel1 | Top | 50 | 6.7% |
| 하 | spdMain | Fill | 691 | 93.3% |

SplitContainer 없음. 좌우 분할 없음. 비율은 높이 50 : 691 기준 계산함.

## 3. 시트별 Grid 컬럼

### MDM Class Master

- 연결 규칙: META+코드연결
- 컬럼 출처: SCM_MST_SHEET_COLUMNS 23행, 코드 하드코딩 0건
- 헤더: SetSheetHeaderColumn 헤더 2행 (InitSpread:129)
- division 14개 (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 23컬럼 같음

| 컬럼 | 라벨 원문 | 출처 | division 표시 |
|---|---|---|---|
| CLASS_ID | Class ID | META | 14개 기본 |
| CLASS_NAME | Class Name | META | 14개 기본 |
| ITEM_TYPE | Item Type | META | 14개 기본 |
| LEVEL | Level | META | 14개 기본 |
| LEVEL_1_ID | ID | META | 14개 기본 |
| LEVEL_1_CODE | Code | META | 14개 기본 |
| LEVEL_1_NAME | Name | META | 14개 기본 |
| LEVEL_2_ID | ID | META | 14개 기본 |
| LEVEL_2_CODE | Code | META | 14개 기본 |
| LEVEL_2_NAME | Name | META | 14개 기본 |
| LEVEL_3_ID | ID | META | 14개 기본 |
| LEVEL_3_CODE | Code | META | 14개 기본 |
| LEVEL_3_NAME | Name | META | 14개 기본 |
| LEVEL_4_ID | ID | META | 14개 기본 |
| LEVEL_4_CODE | Code | META | 14개 기본 |
| LEVEL_4_NAME | Name | META | 14개 기본 |
| PROCESS_GROUP | Process Group | META | 14개 기본 |
| PROCESS_DETAIL | Process Detail | META | 14개 기본 |
| USE_FLAG | Use Flag | META | 14개 기본 |
| INSERT_ID | Insert ID | META | 14개 기본 |
| INSERT_TIME | Insert Time | META | 14개 기본 |
| UPDATE_ID | Update ID | META | 14개 기본 |
| UPDATE_TIME | Update Time | META | 14개 기본 |

- 표 순서는 컬럼명 묶음 기준임. 실제 표시 순서는 SCM_MST_SHEET_COLUMNS 확인 필요
- LEVEL_n 컬럼 라벨이 ID, Code, Name 으로 같음. 2행 헤더 상단 그룹 라벨 확인 필요
- 컬럼 폭, 정렬, 편집 여부, 콤보 타입은 메타 컬럼 COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값 확인 필요
- 저장 시 읽는 컬럼은 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 5개임 (SaveData_Main:298~302)
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (designer.cs:245~248)

## 4. 시트 연결 규칙

| 시트 | 생성 | 전환 | 메타 연결 |
|---|---|---|---|
| MDM Class Master | AddSheet CreateSpread:118 | ChangeSheet CreateSpread:121, FindData_Main:201 | SetSheetHeaderColumn InitSpread:129 |

시트 1개. 시트 간 마스터-상세 연결 없음.

=== FILE: oracle_migration.md ===
# SCP0087 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 엔드포인트 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0087_GET_MDM_CLASS_MASTER | FindData_Main:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | SELECT SCM_MST_ITEM_CLASS_M, SELECT SCM_MST_ITEM_CLASS_SN, INSERT SCM_MST_ITEM_CLASS_M | 없음 |
| SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SaveData_Main:330 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | SELECT SCM_MST_ITEM_CLASS_M, UPDATE A (별칭), INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| PR_SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:395 | `SCP.PR_SCM_SYS_LOG_BATCH` | INSERT SCM_SYS_LOG_BATCH | 없음 |

참조 테이블 3개: SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CLASS_SN, SCM_SYS_LOG_BATCH.

## 2. 저장 SP 파라미터와 결과

| 구분 | 컬럼 | 근거 |
|---|---|---|
| 입력 | CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE | SaveData_Main:298~305 |
| 결과 | result_code, err_code, err_message | SaveData_Main:335, 343, 345 |

## 3. 공통코드 분기

| 컨트롤 | 코드 | 경로 | 대상 테이블 |
|---|---|---|---|
| cboUseFlag | Type.YesOrNo | UsrComboBox.DataBind → Data.Common → Data.CallBizData (`biz:CommonData.YesOrNo`) | Fact Pack 에 없음, 확인 필요 |

콤보는 CODE, NAME 컬럼을 읽음 (UsrComboBox.DataBind).

## 4. FoxQuery 미등록, 직접호출 SP

- FoxQuery 미등록 SP 없음. 엔드포인트 5건 상태가 MATCH 3건, BIZ_MATCH 2건임
- 저장은 FoxQuery 직접 호출 대신 AppService.GeneralRunProcedureCustomTable 에 procedure 키 SaveMDMClassMaster 를 넘겨 SP 를 부름
- 주석 처리된 호출 0건

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0087_GET_MDM_CLASS_MASTER | 조회 SP 에 INSERT SCM_MST_ITEM_CLASS_M 있음. 조회 중 쓰기 조건과 트랜잭션 처리 확인 필요 |
| 2 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | UPDATE 대상이 별칭 A 로만 추출됨. 실제 테이블 확인 필요 |
| 3 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출함. Oracle 쪽 동일 SP 존재와 자율 트랜잭션 여부 확인 필요 |
| 4 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 결과 컬럼 result_code, err_code, err_message 를 화면이 읽음. Oracle 결과 커서 컬럼명 대소문자 맞춤 필요 |
| 5 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 행 단위 호출인지, 화면이 행마다 반복 호출하는지 확인 필요 |
| 6 | PR_SCM_SYS_LOG_BATCH | 저장 SP 안에서 CALL_TRAN 으로 로그를 남기고 화면도 395줄에서 별도로 로그를 남김. 로그 중복 기록 여부 확인 필요 |
| 7 | SCP0087_GET_MDM_CLASS_MASTER | 조회 파라미터 목록 Fact Pack 에 없음. MSSQL 원문 확인 필요 |

## 6. 난이도

- 하. 근거: SP 3개, 참조 테이블 3개, EXEC 체인 1단계(PR_SCM_SYS_LOG_BATCH_CALL_TRAN), division 분기 0건
- SP 본문은 Fact Pack 에 없음. 동적 SQL, MSSQL 전용 함수 사용 여부 미확인

=== FILE: tobe_design.md ===
# SCP0087 TO-BE 설계 근거

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | 유형 | 데이터 | 비고 |
|---|---|---|---|---|
| Class ID | txtClassId | TextBox | 자유 입력 | SP 파라미터 연결 확인 필요 |
| Class Name | txtClassName | TextBox | 자유 입력 | SP 파라미터 연결 확인 필요 |
| Use Flag | cboUseFlag | UsrComboBox | YesOrNo 공통코드 | 기본값 확인 필요 |

- 조회조건 패널 유형 HidePanel (designer.cs:93)
- TB_FX_SearchCondition 에 SCP0087 행 1건 있음. 내용 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load → InitControls:113 | 없음 (`biz:CommonData.YesOrNo`) | 공통코드 조회 API, 코드 YesOrNo |
| 화면 진입 | CreateSpread:118, InitSpread:129 | 없음 (SCM_MST_SHEET_COLUMNS 메타) | 시트 컬럼 메타 조회 API |
| 조회 | FindButton → FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | 조회 API 1건 |
| 저장 | SaveButton → SaveData_Main:330 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 저장 API 1건 |
| 저장 | SaveData_Main → SCM_SYS_LOG_BATCH:395 | PR_SCM_SYS_LOG_BATCH | 저장 API 안에서 처리하거나 별도 로그 API, 결정 필요 |
| 저장 | SaveData_Main → FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | 저장 뒤 조회 API 재호출 |
| 편집 | EditButton:159 | 없음 | 그리드 편집 모드 전환, 동작 확인 필요 |

- 저장 대상 컬럼 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 에 USER_ID, PROGRAM_ID, DEBUG_MODE 를 더해 SP 로 넘김
- 저장 결과 판정은 result_code, 오류 표시는 err_code, err_message 사용함
- API URL, 명명은 BE 규약 적용, 미정

## 3. division별 Grid 변형

- 시트 MDM Class Master 1개, 컬럼 23개
- 14개 division 구성 같음. division 분기 처리 불필요함
- 헤더 2행 구성. LEVEL_1~LEVEL_4 그룹마다 ID, Code, Name 하위 컬럼 있음. 상단 그룹 라벨 확인 필요

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 6 | 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |

- 코드 안 권한 분기 추출 0건
- 툴바 버튼 진입점 FindButton, SaveButton, EditButton 3개. 버튼별 권한 매핑 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 조회 SP 파라미터와 조회조건 3개 연결 |
| 2 | 조회 SP 안 INSERT SCM_MST_ITEM_CLASS_M 동작 조건 |
| 3 | 저장 SP UPDATE 대상 테이블 (별칭 A) |
| 4 | 저장 SP 행 단위 반복 호출 여부 |
| 5 | 화면 395줄 로그와 저장 SP 안 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 로그 중복 여부 |
| 6 | 그리드 컬럼 표시 순서, 폭, 편집 가능 컬럼 |
| 7 | EditButton 동작 범위 |
| 8 | usrLayoutControl1(657x184) 배치 위치 |
| 9 | TB_FX_GroupMenuAuth 6행 권한 값 |
