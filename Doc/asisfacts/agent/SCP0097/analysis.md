# SCP0097 SCP BOM(Elec) AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0097 |
| 도메인 | SCP (Master) |
| 화면 제목 | "SCP BOM(Elec)" (Designer.cs:375 Form Text) |
| 클래스 | SCP0097_SCP_BOM_Elec |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.csproj |
| 엔드포인트 | 2건 (조회 1, 저장 1), 상태 MATCH 2건 |
| 이벤트 배선 | 9건 |
| 컨트롤 | 17개 |
| Grid 시트 | 1개 (SCP BOM Elec) |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 주석 처리된 호출 | 0건 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.cs | 594 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\SCP0097_SCP_BOM_Elec.Designer.cs | 421 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0097_SCP_BOM_Elec\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | Fact Pack 에 없음 | |

## 2. 기능 흐름

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| FindButton | FindButton > Find_Data > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SCP0097_GET_SCP_BOM_ELEC |
| SaveButton | SaveButton > SaveData_Main | 401 | SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | SCP0097_SAVE_SCP_BOM_ELEC |
| SaveButton | SaveButton > SaveData_Main > FindData_Main | 307 | SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | SCP0097_GET_SCP_BOM_ELEC |

- 저장 뒤 FindData_Main 을 다시 호출해 재조회함. 재조회 실행 조건(저장 성공 시에만인지)은 확인 필요.
- SaveData_Main:427 에서 dtErr.Rows[0]["ERR_MESSAGE"] 를 읽음. 저장 SP 가 오류 메시지 결과셋을 돌려주는 구조임.
- FindData_Main:289 에서 GetCheckedListValue 를 호출하고, FindData_Main:292 에서 ChangeSheet(SpdSheet.shtMain) 를 호출함.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 객체 |
|---|---|---:|---|---|---|
| SCP.SCP0097_GET_SCP_BOM_ELEC | MATCH | 1 | FindData_Main:307 | SCP0097_GET_SCP_BOM_ELEC | SELECT SCM_MST_ITEM_SN, SELECT SCP_MST_BOM_ELEC, REF STRING_SPLIT |
| SCP.SCP0097_SAVE_SCP_BOM_ELEC | MATCH | 1 | SaveData_Main:401 | SCP0097_SAVE_SCP_BOM_ELEC | EXEC PR_SCM_SYS_LOG_BATCH, CREATE #SCP0097_SAVE_SCP_BOM_ELEC, INSERT #SPLIT_DATA, REF UF_FX_STRING_SPLIT, INSERT #SCP0097_SAVE_SCP_BOM_ELEC, SELECT #SPLIT_DATA, MERGE SCP_MST_BOM_ELEC, SELECT #SCP0097_SAVE_SCP_BOM_ELEC, INSERT SCM_SYS_LOG_BATCH |

- 저장 대상 실테이블은 SCP_MST_BOM_ELEC 1개이고 MERGE 로 반영함.
- DB 보강 정보 없음.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 처리 내용 |
|---|---|---|---|---|
| this.spdMain | EditChange | SpdMain_EditChange | Designer.cs InitializeComponent:309 | 핸들러 본문 Fact Pack 에 없음, 확인 필요 |
| this | Load | Form_Load | .cs .ctor:87 | 확인 필요 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | .cs InitEvent:205 | 확인 필요 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .cs InitEvent:207 | 확인 필요 |
| spdMain | TopChange | SpdMain_TopChange | .cs InitEvent:208 | 확인 필요 |
| spdMain | CellClick | SpdMain_CellClick | .cs InitEvent:209 | 확인 필요 |
| dsdmMain | Changed | SpdMain_Changed | .cs InitEvent:212 | 대상이 spdMain 이 아닌 dsdmMain 임. dsdmMain 정체 확인 필요 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | .cs InitEvent:214 | 확인 필요 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | .cs InitEvent:216 | ActiveSheet.SheetName == "SCP BOM Elec" 이면 ChangeSheet, ChangeActiveSheet(SpdSheet.shtMain) 호출함 (499~500줄) |

## 5. 프레임워크 메타 소비

| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| GetCheckedListValue | DefineProperty:106, EditButton:253, FindData_Main:289 | CString.GetCheckedListValue | CODE |
| SetSheetHeaderColumn | SetSpreadInit:197 | SpreadInfo.SetSheetHeaderColumn | ATTRIBUTE1~ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| OnShown | OnShown:585 | BaseForm.OnShown | NowGroupID, USER_ID |

## 6. Grid 구성

- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 시트: SCP BOM Elec 1개. 연결 규칙 META+코드연결임.
- 메타: SCM_MST_SHEET_COLUMNS 13행, PROGRAM_ID SCP0097.
- 시트 생성: CreateSpread:176 AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 30). 인자 1, 1, 30 의 뜻은 확인 필요.
- 헤더 생성: SetSpreadInit:195~197. sheetName.Equals("SCP BOM Elec") 조건에서 ChangeSheet(0), InitSheet(0), SetSheetHeaderColumn(siMain, 1) 호출함. 헤더 행 수 1.
- 코드 표시 변경: Designer.cs:325~328 에서 ColumnHeaderDefaultEnhanced 스타일 속성 4건 지정함(HorizontalAlignment General, NoteIndicatorColor Red, VerticalAlignment General).
- 하드코딩 컬럼 추가(Add*Column) 없음.
- spdExcept_Sheet1 SheetView 가 Designer.cs:49 에 선언됨. 코드 사용처 Fact Pack 에 없음, 확인 필요.

### division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCP BOM Elec | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |

- 14개 division 에서 13개 컬럼 표시 동일함. 필수 0개, 기본 13개, 선택 0개.
- 코드 분기의 division 비교 0건. 판단불가 분기 0건.

## 7. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 이벤트 핸들러 8개 처리 내용 (SpdMain_ActiveSheetChanged 제외) | 핸들러 본문 Fact Pack 에 없음 |
| 2 | 저장 후 재조회 실행 조건 | SaveButton > SaveData_Main > FindData_Main 경로만 있음 |
| 3 | EditButton 동작 | EditButton:250 GetSheetInfo, :253 GetCheckedListValue 만 있고 엔드포인트 없음 |
| 4 | GetCheckedListValue 대상 컨트롤 | DefineProperty:106, EditButton:253, FindData_Main:289 호출, 대상 미확인 |
| 5 | GET SP 결과 컬럼과 메타 13컬럼 일치 여부 | SP 실행 결과와 매칭되는 시트 없음 (grid 단계 미실행) |
| 6 | spdExcept_Sheet1 사용처 | Designer.cs:49 선언만 확인 |
| 7 | usrLayoutControl1 (657x184) 배치 위치 | parent 값 없음 |
| 8 | dsdmMain 객체 | Changed 이벤트 대상, 선언 위치 Fact Pack 에 없음 |
| 9 | 컬럼별 편집 가능 여부, 폭, 정렬 | SCM_MST_SHEET_COLUMNS 행 값 Fact Pack 에 없음 |
