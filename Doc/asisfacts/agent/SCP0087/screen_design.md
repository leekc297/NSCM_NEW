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
