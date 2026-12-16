=== FILE: business_analysis.md ===
# SCP0087 MDM Class Master 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0087 |
| 화면명 | MDM Class Master (designer.cs:294 `this.Text`) |
| 클래스 | SCP0087_MDMClassMaster |
| 도메인 | SCP Master |
| 대상 테이블 | SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CLASS_SN, SCM_SYS_LOG_BATCH |
| 범위 | Class 목록 조회, 행 수정 저장, 저장 로그 기록, 저장 뒤 재조회 |
| 업무 목적 | SCM_MST_ITEM_CLASS_M 의 CLASS_ID별 ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 관리 대상임. 현업 업무 정의는 확인 필요 |
| 제외 | 행 추가, 행 삭제 호출 추출 없음. 기능 존재 여부 확인 필요 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 순번 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 실행 | Form_Load → InitControls:113 → `biz:CommonData.YesOrNo` 호출함 | cboUseFlag 에 YesOrNo 코드 바인딩됨 |
| 2 | 화면 실행 | CreateSpread:118 AddSheet, InitSpread:129 SetSheetHeaderColumn 실행함 | spdMain 에 시트 MDM Class Master 생성, 헤더 2행, 메타 23컬럼 구성됨. CreateSpread 호출 위치 확인 필요 |
| 3 | 조회조건 입력 뒤 조회 버튼 클릭 | FindButton → FindData_Main:216 → `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출함 | SP SCP0087_GET_MDM_CLASS_MASTER 결과가 spdMain 에 표시됨. 조회조건 전달 여부 확인 필요 |
| 4 | 그리드 값 수정 뒤 저장 버튼 클릭 | SaveButton → SaveData_Main:330 → `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] → `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` 호출함 | SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET 가 저장함 |
| 5 | 저장 결과 확인 | SaveData_Main:335 result_code 판정, 343/345 err_code, err_message 읽음 | 오류 코드, 오류 메시지 표시됨. 표시 문구 확인 필요 |
| 6 | 저장 로그 | SaveData_Main → SCM_SYS_LOG_BATCH:395 → `SCP.PR_SCM_SYS_LOG_BATCH` 호출함 | SCM_SYS_LOG_BATCH 에 1행 기록됨 |
| 7 | 저장 뒤 재조회 | SaveData_Main → FindData_Main:216 → `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출함 | spdMain 갱신됨 |
| 8 | 편집 버튼 클릭 | EditButton:159 GetSheetInfo 호출함 | 엔드포인트 호출 없음. 동작 범위 확인 필요 |

## 3. 업무 흐름도

```
[화면 실행]
  Form_Load
    → InitControls:113 → biz:CommonData.YesOrNo → cboUseFlag 바인딩
    → CreateSpread:118 AddSheet(MDM Class Master) → InitSpread:129 SetSheetHeaderColumn(헤더 2행)

[조회]
  FindButton → FindData_Main
    → ChangeSheet(MDM Class Master) :201
    → SCP.SCP0087_GET_MDM_CLASS_MASTER :216
    → spdMain 표시

[저장]
  SaveButton → SaveData_Main
    → 행 값 수집 :298~305 (CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE)
    → biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster] :330
    → SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster (SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET)
    → result_code 판정 :335 → 실패 시 err_code :343, err_message :345
    → SCM_SYS_LOG_BATCH :395 → SCP.PR_SCM_SYS_LOG_BATCH
    → FindData_Main :216 → SCP.SCP0087_GET_MDM_CLASS_MASTER 재조회
```

- 저장 단계 안 세 호출(저장 SP, 로그, 재조회)의 실행 순서는 줄 번호만 추출됨. 순서 확인 필요
- result_code 실패 시 로그, 재조회 실행 여부 확인 필요

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | Use Flag 조회조건 선택값은 공통코드 YesOrNo 목록임 | InitControls:113, `biz:CommonData.YesOrNo`, UsrComboBox.DataBind CODE, NAME |
| R2 | 저장 시 행마다 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 5개 그리드 값과 USER_ID, PROGRAM_ID, DEBUG_MODE 3개 값을 SP 로 넘김 | SaveData_Main:298~305 |
| R3 | 저장 성공 판정 컬럼은 result_code 임. 성공 값 확인 필요 | SaveData_Main:335 |
| R4 | 저장 실패 시 err_code, err_message 를 읽음 | SaveData_Main:343, 345 |
| R5 | 저장 SP 가 SCM_MST_ITEM_CLASS_M 을 읽고 별칭 A 대상을 UPDATE 함. 별칭 A 테이블 확인 필요 | endpoints.csv objects |
| R6 | 저장 SP 안에서 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv objects |
| R7 | 화면 코드가 저장 뒤 PR_SCM_SYS_LOG_BATCH 를 별도 호출함. R6 로그와 중복 기록 여부 확인 필요 | SCM_SYS_LOG_BATCH:395 |
| R8 | 조회 SP SCP0087_GET_MDM_CLASS_MASTER 안에 INSERT:SCM_MST_ITEM_CLASS_M 있음. 실행 조건 확인 필요 | endpoints.csv objects |
| R9 | 조회 SP 가 SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_CLASS_M 을 읽음. 조인 조건 확인 필요 | endpoints.csv objects |
| R10 | 필수 입력값 검증 코드 추출 없음. 확인 필요 | Fact Pack 4장, 11장 |
| R11 | 날짜, 버킷 규칙 추출 없음 | Fact Pack 전체 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 화면 반영 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:113 | 없음 | 공통코드 YesOrNo (CODE, NAME) | 없음 | cboUseFlag |
| `SCP.SCP0087_GET_MDM_CLASS_MASTER` | FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_CLASS_M | SCM_MST_ITEM_CLASS_M (INSERT, 조건 확인 필요) | spdMain 시트 MDM Class Master |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] | SaveData_Main:330 | 없음 (아래 행으로 연결) | 없음 | 없음 | 없음 |
| `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | SaveData_Main:330 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SCM_MST_ITEM_CLASS_M | 별칭 A (UPDATE), SCM_SYS_LOG_BATCH (INSERT), PR_SCM_SYS_LOG_BATCH_CALL_TRAN (EXEC) | result_code, err_code, err_message |
| `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH:395 | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH (INSERT) | 없음 |

- `biz:AppService.GeneralRunProcedureCustomTable` 와 `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` 는 SaveData_Main:330 호출 1건을 Biz 메서드와 procedure 키 두 단계로 추출한 결과임
- 경유 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 그리드 컬럼 메타 출처는 SCM_MST_SHEET_COLUMNS 23행임 (InitSpread:129 SetSheetHeaderColumn)

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 표시 컬럼 23개로 같음 |
| 코드 division 분기 | 0건 |
| 권한 메타 | TB_FX_GroupMenuAuth 6행. 그룹별 C/R/U/D 값 확인 필요 |
| 메뉴, 프로그램 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 코드 권한 분기 | 0건 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | txtClassId, txtClassName, cboUseFlag 값의 SCP0087_GET_MDM_CLASS_MASTER 파라미터 전달 여부 | FindData_Main 파라미터 추출 없음 |
| 2 | SCP0087_GET_MDM_CLASS_MASTER 안 INSERT:SCM_MST_ITEM_CLASS_M 실행 조건 | endpoints.csv |
| 3 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET UPDATE:A 별칭 A 대상 테이블 | endpoints.csv |
| 4 | 저장 SP 행 단위 반복 호출 여부 | SaveData_Main:298~305, 330 |
| 5 | result_code 성공 값, 실패 시 메시지 문구 | SaveData_Main:335~345 |
| 6 | SaveData_Main 안 저장, 로그, 재조회 실행 순서 | 줄 번호 330, 395, 216 |
| 7 | 화면 PR_SCM_SYS_LOG_BATCH 호출과 SP 안 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 로그 중복 여부 | 4장 R6, R7 |
| 8 | EditButton:159 동작 범위 | GetSheetInfo 호출 1건 |
| 9 | TB_FX_GroupMenuAuth 6행 권한 값 | Fact Pack 8장 |
| 10 | TB_FX_SearchCondition SCP0087 1행 내용 | Fact Pack 8장 |
| 11 | 행 추가, 행 삭제 기능 유무 | 추출 없음 |

=== FILE: screen_design.md ===
# SCP0087 MDM Class Master 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0087 |
| 화면명 | MDM Class Master |
| 메뉴 위치 | SCP > Master. 상세 메뉴 경로 확인 필요 (TB_FX_MenuItemInfo 1행) |
| AS-IS 파일 | SCP0087_MDMClassMaster.cs 420줄, SCP0087_MDMClassMaster.designer.cs 335줄 |
| 이벤트 핸들러 | Form_Load (.ctor:89, this.Load `+=`) |
| 툴바 진입점 | FindButton, SaveButton, EditButton (프레임워크 툴바 메서드) |
| 그리드 시트 | MDM Class Master 1개 |

## 2. 화면 레이아웃

- SplitContainer 없음. Dock 배치만 있음
- 상하 비율은 높이 50 : 691 기준임

```
this (SCP0087, Text "MDM Class Master")
+----------------------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  2055x50  UsrPanelType HidePanel        상 6.7%      |
| +------------------------------------------------------------------------------+ |
| | usrLayoutControl2  Dock Fill  2055x50 / layoutControlGroup2 2055x52           | |
| |  [Class ID  txtClassId 145x23] [Class Name  txtClassName 146x23]             | |
| |  [Use Flag  cboUseFlag 80x23]  [emptySpaceItem1 1440x26]                      | |
| +------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------+
| spdMain  Dock Fill  2055x691                                         하 93.3%     |
|  spdMain_Sheet1 / 시트 MDM Class Master, 헤더 2행, 컬럼 23개                       |
+----------------------------------------------------------------------------------+
툴바(프레임워크): FindButton, SaveButton, EditButton. 위치 확인 필요
parent 없음: usrLayoutControl1 (Dock Fill, 657x184), layoutControlGroup1 (657x184), emptySpaceItem6 (90x10). 배치 위치 확인 필요
```

| 영역 | 컨트롤 | 내용 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2 | Class ID, Class Name, Use Flag 3항목. 좌우 순서는 Location 없음, designer.cs 정의 순서 168, 184, 209 기준으로 그림 |
| 버튼 | 프레임워크 툴바 | FindButton, SaveButton, EditButton |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 MDM Class Master |
| 팝업 | 없음 | 추출 없음 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당 없음 | 없음 | 배치 위치 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당 없음 | 없음 | 조회조건 영역 (접기) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| txtClassId | TextBox | "Class ID" (layoutClassId) | 확인 필요 | 확인 필요 | 없음 | 텍스트 입력 |
| txtClassName | TextBox | "Class Name" (layoutClassName) | 확인 필요 | 확인 필요 | 없음 | 텍스트 입력 |
| cboUseFlag | UsrComboBox | "Use Flag" (layoutControlItem6) | 확인 필요 | 확인 필요 | Form_Load → InitControls:113 바인딩 | Wijmo ComboBox, YesOrNo 코드 |
| spdMain | FpSpread | 없음 | 없음 | 해당 없음 | FindData_Main, SaveData_Main | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 MDM Class Master (SpdSheet.shtMain) | 없음 | 해당 없음 | CreateSpread:118, FindData_Main:201 ChangeSheet | FlexGrid 시트 1개 |

- layoutControlGroup1, layoutControlGroup2, layoutClassId, layoutClassName, layoutControlItem6, emptySpaceItem1, emptySpaceItem6, imageList1 은 배치용 컨트롤임. To-Be 대응 없음

## 4. 그리드 명세

### 시트 MDM Class Master

| 항목 | 내용 |
|---|---|
| 생성 | AddSheet CreateSpread:118 (인자 spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 2, 1, 30). 숫자 인자 의미 확인 필요 |
| 컬럼 구성 | SetSheetHeaderColumn InitSpread:129, SCM_MST_SHEET_COLUMNS 23행 |
| 헤더 | 2행. 상단 그룹 라벨 확인 필요 |
| 헤더 스타일 | HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced (designer.cs:245~248) |
| 하드코딩 컬럼 | 0건 |

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 | 저장 전달 |
|---|---|---|---|---|---|---|
| CLASS_ID | Class ID | 확인 필요 | META | 14개 기본 | 확인 필요 | Y |
| CLASS_NAME | Class Name | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| ITEM_TYPE | Item Type | 확인 필요 | META | 14개 기본 | 확인 필요 | Y |
| LEVEL | Level | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_1_ID | ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_1_CODE | Code | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_1_NAME | Name | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_2_ID | ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_2_CODE | Code | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_2_NAME | Name | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_3_ID | ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_3_CODE | Code | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_3_NAME | Name | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_4_ID | ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_4_CODE | Code | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| LEVEL_4_NAME | Name | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| PROCESS_GROUP | Process Group | 확인 필요 | META | 14개 기본 | 확인 필요 | Y |
| PROCESS_DETAIL | Process Detail | 확인 필요 | META | 14개 기본 | 확인 필요 | Y |
| USE_FLAG | Use Flag | 확인 필요 | META | 14개 기본 | 확인 필요 | Y |
| INSERT_ID | Insert ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| INSERT_TIME | Insert Time | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| UPDATE_ID | Update ID | 확인 필요 | META | 14개 기본 | 확인 필요 | N |
| UPDATE_TIME | Update Time | 확인 필요 | META | 14개 기본 | 확인 필요 | N |

- 표 순서는 컬럼명 묶음 기준임. 표시 순서는 SCM_MST_SHEET_COLUMNS 확인 필요
- 타입, 폭, 정렬, 편집 여부는 CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, CELL_COMBO_DATA_TYPE 메타 값 확인 필요
- 저장 전달 Y 는 SaveData_Main:298~302 에서 읽는 컬럼임

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | Form_Load | InitControls:113 콤보 바인딩 | `biz:CommonData.YesOrNo` | cboUseFlag |
| 화면 초기화 | CreateSpread, InitSpread | AddSheet:118, SetSheetHeaderColumn:129 | 없음 (SCM_MST_SHEET_COLUMNS 메타) | spdMain 시트 MDM Class Master |
| 조회 | FindButton → FindData_Main | ChangeSheet:201 뒤 조회 SP 호출:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | spdMain |
| 저장 | SaveButton → SaveData_Main | 행 값 수집:298~305, 저장 호출:330 | `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] | 없음 |
| 저장 | SaveButton → SaveData_Main | 저장 SP 실행:330, result_code 판정:335 | `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | result_code, err_code, err_message |
| 저장 | SaveButton → SaveData_Main → SCM_SYS_LOG_BATCH | 로그 기록:395 | `SCP.PR_SCM_SYS_LOG_BATCH` | 없음 |
| 저장 | SaveButton → SaveData_Main → FindData_Main | 재조회:216 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` | spdMain |
| 편집 | EditButton | GetSheetInfo:159 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 시점 | 검증 | 메시지 |
|---|---|---|
| 조회 전 | 조회조건 검증 추출 없음 | 확인 필요 |
| 저장 전 | 필수값, 변경 행 검증 추출 없음 | 확인 필요 |
| 저장 후 | result_code 판정 (SaveData_Main:335) | err_code, err_message 표시 (343, 345). 표시 방식 확인 필요 |

## 7. 권한 (C/R/U/D)

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 6 | 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 |

- 코드 권한 분기 0건. FindButton, SaveButton, EditButton 버튼별 권한 매핑 확인 필요

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FarPoint FpSpread, 헤더 2행 | Wijmo FlexGrid, 컬럼 그룹 헤더 2행. LEVEL_1~LEVEL_4 그룹 라벨 확인 필요 |
| 컬럼 정의 | SCM_MST_SHEET_COLUMNS 메타 | 시트 컬럼 메타 조회 API |
| 콤보 | UsrComboBox.DataBind YesOrNo | 공통코드 조회 API, 코드 YesOrNo |
| 조회 SP | SCP0087_GET_MDM_CLASS_MASTER | Oracle 19c 변환 대상 |
| 저장 SP | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET, GeneralRunProcedureCustomTable 경유 | 저장 API 1건. 행 단위 호출 방식 확인 필요 |
| 저장 로그 | 화면에서 PR_SCM_SYS_LOG_BATCH 별도 호출 | 저장 API 안 처리 또는 별도 호출 결정 필요 |
| division | 14개 같은 23컬럼 | division 분기 없음 |
| 편집 버튼 | EditButton GetSheetInfo | 대응 기능 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 경로 |
| 2 | 조회조건 3항목 좌우 순서, 초기값, 필수 여부 |
| 3 | 조회조건 값의 조회 SP 전달 여부 |
| 4 | usrLayoutControl1 (657x184) 배치 위치 |
| 5 | 그리드 컬럼 표시 순서, 타입, 편집 가능 컬럼, 2행 헤더 그룹 라벨 |
| 6 | AddSheet 인자 2, 1, 30 의미 |
| 7 | 저장 결과 메시지 문구 |
| 8 | EditButton 동작 범위 |
| 9 | TB_FX_GroupMenuAuth 6행 권한 값 |

=== FILE: unit_test.md ===
# SCP0087 MDM Class Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0087-001 | 초기화 | 공통코드 YesOrNo 등록됨 | SCP0087 화면 실행함. cboUseFlag 목록 펼침 | 없음 | cboUseFlag 에 YesOrNo 코드 CODE, NAME 표시됨. 초기 선택값 확인 필요 | Form_Load, InitControls:113, `biz:CommonData.YesOrNo` |
| TC-SCP0087-002 | 초기화 | SCM_MST_SHEET_COLUMNS SCP0087 23행 등록됨 | SCP0087 화면 실행함. spdMain 헤더 확인함 | 없음 | spdMain 에 시트 MDM Class Master 생성됨. 헤더 2행 표시됨 | Form_Load, `MDM Class Master`, CreateSpread:118, InitSpread:129 SetSheetHeaderColumn |
| TC-SCP0087-003 | 그리드 | TC-SCP0087-002 완료 | spdMain_Sheet1 컬럼 헤더 23개 확인함 | 없음 | CLASS_ID(Class ID), CLASS_NAME(Class Name), ITEM_TYPE(Item Type), LEVEL(Level), LEVEL_1~LEVEL_4 의 ID, Code, Name, PROCESS_GROUP(Process Group), PROCESS_DETAIL(Process Detail), USE_FLAG(Use Flag), INSERT_ID, INSERT_TIME, UPDATE_ID, UPDATE_TIME 23개 표시됨. 표시 순서는 메타 기준 확인 필요 | `MDM Class Master`, SCM_MST_SHEET_COLUMNS 23행 |
| TC-SCP0087-004 | 조회 | SCM_MST_ITEM_CLASS_M 데이터 1건 이상 있음 | 조회조건 비움. FindButton 클릭함 | txtClassId 빈값, txtClassName 빈값, cboUseFlag 기본값 | SCP0087_GET_MDM_CLASS_MASTER 결과 행 수와 spdMain 행 수 같음 | FindButton, FindData_Main:216, `SCP.SCP0087_GET_MDM_CLASS_MASTER`, SCP0087_GET_MDM_CLASS_MASTER |
| TC-SCP0087-005 | 조회 | SCM_MST_ITEM_CLASS_M 데이터 있음 | txtClassId, txtClassName 입력, cboUseFlag 선택 뒤 FindButton 클릭함 | txtClassId 존재 CLASS_ID, txtClassName 존재 이름, cboUseFlag Y | 조회조건 3개 SP 파라미터 전달 여부 확인 뒤 기대 행 수 확정함. 확인 필요 | FindData_Main:216, `SCP.SCP0087_GET_MDM_CLASS_MASTER` |
| TC-SCP0087-006 | 조회 | 없는 CLASS_ID 준비함 | txtClassId 에 없는 값 입력 뒤 FindButton 클릭함 | txtClassId ZZZZ_NOT_EXIST | spdMain 0행 표시됨. 0건 안내 메시지 확인 필요 | `SCP.SCP0087_GET_MDM_CLASS_MASTER`, `MDM Class Master` |
| TC-SCP0087-007 | 조회 | SCM_MST_ITEM_CLASS_M 조회 전 건수 기록함 | FindButton 클릭 뒤 SCM_MST_ITEM_CLASS_M 건수 다시 셈 | 없음 | 조회 SP 안 INSERT:SCM_MST_ITEM_CLASS_M 실행 조건과 증가 건수 확인 필요 | `SCP.SCP0087_GET_MDM_CLASS_MASTER`, SCP0087_GET_MDM_CLASS_MASTER |
| TC-SCP0087-008 | 조회 | DB 연결 끊김 또는 SP 오류 상태 준비함 | FindButton 클릭함 | 없음 | 오류 메시지 표시됨. 문구 확인 필요. spdMain 기존 값 유지 여부 확인 필요 | `SCP.SCP0087_GET_MDM_CLASS_MASTER` |
| TC-SCP0087-009 | 저장 | TC-SCP0087-004 조회 완료 | spdMain 1행 USE_FLAG 값 바꾼 뒤 SaveButton 클릭함 | USE_FLAG Y → N | result_code 성공 판정됨. SCM_MST_ITEM_CLASS_M 해당 CLASS_ID USE_FLAG N 저장됨. 성공 값 확인 필요 | SaveButton, SaveData_Main:330, `biz:AppService.GeneralRunProcedureCustomTable`, `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster`, SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET |
| TC-SCP0087-010 | 저장 | TC-SCP0087-004 조회 완료 | spdMain 1행 ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL 값 바꾼 뒤 SaveButton 클릭함. SP 수신 파라미터 로그 확인함 | ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL 변경값 | CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE 8개 값 전달됨. PROGRAM_ID, DEBUG_MODE 값 확인 필요 | SaveData_Main:298~305, `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` |
| TC-SCP0087-011 | 저장 | SP 가 실패 result_code 를 돌려주는 데이터 준비함. 조건 확인 필요 | 해당 행 수정 뒤 SaveButton 클릭함 | 실패 유발 값 확인 필요 | err_code, err_message 표시됨. SCM_MST_ITEM_CLASS_M 값 바뀌지 않음 | SaveData_Main:335, 343, 345, `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` |
| TC-SCP0087-012 | 저장 | SCM_SYS_LOG_BATCH 저장 전 건수 기록함 | TC-SCP0087-009 저장 수행 뒤 SCM_SYS_LOG_BATCH 건수 다시 셈 | 없음 | 화면 호출분 1행 추가됨. 저장 SP 안 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 기록분 포함 총 증가 건수 확인 필요 | SCM_SYS_LOG_BATCH:395, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH |
| TC-SCP0087-013 | 저장 | TC-SCP0087-009 저장 수행함 | 저장 완료 뒤 spdMain 값 확인함 | 없음 | 재조회 실행되어 spdMain 에 USE_FLAG N, UPDATE_ID, UPDATE_TIME 갱신값 표시됨. 갱신 컬럼 확인 필요 | SaveData_Main → FindData_Main:216, `SCP.SCP0087_GET_MDM_CLASS_MASTER` |
| TC-SCP0087-014 | 이벤트 | TC-SCP0087-004 조회 완료 | EditButton 클릭함 | 없음 | 엔드포인트 호출 없음. 그리드 편집 상태 변화 확인 필요 | EditButton:159 GetSheetInfo |
| TC-SCP0087-015 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 계정 준비함 | division 계정마다 로그인 뒤 SCP0087 화면 실행함 | division 14개 | 14개 division 에서 spdMain 컬럼 23개 같게 표시됨 | `MDM Class Master`, grid_effective.csv 23컬럼 |
| TC-SCP0087-016 | 권한 | TB_FX_GroupMenuAuth SCP0087 6행 그룹 계정 준비함 | 그룹 계정마다 로그인 뒤 FindButton, SaveButton, EditButton 활성 상태 확인함 | 그룹 6개 | 그룹별 C/R/U/D 값과 버튼 활성 상태 일치함. 권한 값 확인 필요 | TB_FX_GroupMenuAuth 6행, `SCP.SCP0087_GET_MDM_CLASS_MASTER`, `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` |
