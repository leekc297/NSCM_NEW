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
