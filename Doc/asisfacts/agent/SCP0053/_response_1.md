=== FILE: analysis.md ===
# SCP0053 As-is 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0053 |
| 도메인 | SCP |
| 클래스 | SCP0053_SCPBOM |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj |
| 폼 Text 원문 | "Tac Time" (Designer.cs:626) |
| 시트 | SCP BOM 1개 |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0053_SCPBOM.cs | 677 |
| current | SCP0053_SCPBOM.Designer.cs | 690 |
| shared | 추출 결과 없음 | |
| legacy | 추출 결과 없음 | |

## 2. 기능 흐름
| 진입점 | 경로 | 호출 메서드 | 줄 | 엔드포인트 | 상태 |
|---|---|---|---:|---|---|
| FindButton | FindButton > Find_Data > FindData_Main | FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM | MATCH |
| SaveButton | SaveButton > SaveData_Main | SaveData_Main | 496 | SCP.SCP0053_SAVE_SCP_BOM | MATCH |
| SaveButton | SaveButton > SaveData_Main > FindData_Main | FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM | MATCH |

- 저장 뒤 FindData_Main 을 다시 호출해 재조회함
- 저장 오류 메시지는 dtErr.Rows[0]["ERR_MESSAGE"] 에서 읽음 (SaveData_Main:530)
- EditButton(279~282)은 GetSheetInfo, GetCheckedListValue 를 호출함. 엔드포인트 호출은 추출되지 않음

## 3. 엔드포인트
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 | EXEC 체인 |
|---|---|---:|---|---|---|
| SCP.SCP0053_GET_SCP_BOM | MATCH | 1 | SCP0053_GET_SCP_BOM | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_BOM_SN, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_ALTER_BOM (SELECT) | 없음 |
| SCP.SCP0053_SAVE_SCP_BOM | MATCH | 1 | SCP0053_SAVE_SCP_BOM | SCM_MST_ALTER_BOM (SELECT, UPDATE), SCM_MST_ALTER_BOM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_MST_ALTER_BOM_H |

- GET 임시 테이블 7개: #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW 외 SELECT 대상은 위 5개와 같음
- GET 참조 함수: STRING_SPLIT, FN_NEXT_DAY
- SAVE 참조 함수: SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL
- 주석 처리된 호출 0건

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnItemId | Click | btnItemId_Click | Designer.cs InitializeComponent:272 |
| this.spdMain | EditModeOff | SpdMain_EditModeOff | Designer.cs InitializeComponent:558 |
| this.spdMain | EditChange | SpdMain_EditChange | Designer.cs InitializeComponent:559 |
| this.spdMain | TextChanged | spdMain_TextChanged | Designer.cs InitializeComponent:560 |
| this | Load | Form_Load | .cs .ctor:97 |
| cboDivision | SelectedIndexChanged | ClbDivision_SelectedIndexChanged | .cs InitEvent:224 |
| clbPlantSite | SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | .cs InitEvent:225 |
| spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .cs InitEvent:227 |
| spdMain | TopChange | SpdMain_TopChange | .cs InitEvent:228 |
| spdMain | CellClick | SpdMain_CellClick | .cs InitEvent:229 |
| dsdmMain | Changed | SpdMain_Changed | .cs InitEvent:232 |
| spdMain | ClipboardPasted | SpdMain_ClipboardPasted | .cs InitEvent:234 |
| this.spdMain | ActiveSheetChanged | SpdMain_ActiveSheetChanged | .cs InitEvent:236 |

- btnItemId_Click 은 선택 값 sItemId 를 txtModelID.Text 에 넣음 (.cs:595)
- ClbPlantSite_SelectedIndexChanged 는 GetCheckedListValue 를 2회 호출함 (.cs:570, 574)
- SpdMain_ActiveSheetChanged 는 시트명이 "SCP BOM" 이면 ChangeSheet, ChangeActiveSheet 를 호출함 (.cs:641, 642)
- 나머지 핸들러 본문 동작은 추출되지 않음. 확인 필요

## 5. Grid 구성
- 구성 방식: META(프레임워크) (+코드 표시/라벨 변경)
- 시트 생성: CreateSpread:195 AddSheet(spdMain, "SCP BOM", 1, 1, 30)
- 메타 컬럼 생성: SetSpreadInit:216 SetSheetHeaderColumn(siMain, 1). 조건 `if(sheetName.Equals("SCP BOM"))`
- 메타 행: SCM_MST_SHEET_COLUMNS 27건 (표시 18, 숨김 9)
- 코드 변경: Designer.cs:576~579 ColumnHeader 스타일 4건 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General). 컬럼 추가, 숨김 변경 없음

### 5-1. division별 차이
| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCP BOM | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |

- 14개 division 표시 컬럼 18개, 컬럼 구성 차이 없음
- 코드 분기 판단불가 0건

## 6. 확인 필요
| 항목 | 내용 |
|---|---|
| 폼 Text | "Tac Time" 으로 설정됨. 메뉴명(TB_FX_MenuItemInfo 1건)과 비교 확인 필요 |
| spdExcept_Sheet1 | SheetView 선언만 추출됨 (Designer.cs:59). 사용처 확인 필요 |
| usrLayoutControl1 | parent 없음, Size 657x184. 화면 배치 여부 확인 필요 |
| 수정 가능 컬럼 | 메타 추출에 편집 여부 컬럼 없음. 저장 대상 컬럼 확인 필요 |
| 시트 실행 결과 매칭 | SP 실행 결과와 매칭된 시트 없음 (grid 단계 미실행) |
| 핸들러 본문 | SpdMain_EditModeOff, SpdMain_EditChange, spdMain_TextChanged, Form_Load, ClbDivision_SelectedIndexChanged, SpdMain_CellDoubleClick, SpdMain_TopChange, SpdMain_CellClick, SpdMain_Changed, SpdMain_ClipboardPasted 동작 확인 필요 |
| btnItemId 팝업 | 호출하는 팝업 화면ID 확인 필요 |

=== FILE: source_links.md ===
# SCP0053 소스 링크

기준 경로: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.cs | FindData_Main | 387 | SCP.SCP0053_GET_SCP_BOM 호출 |
| SCP0053_SCPBOM.cs | SaveData_Main | 496 | SCP.SCP0053_SAVE_SCP_BOM 호출 |
| SCP0053_SCPBOM.cs | SaveData_Main | 530 | dtErr.Rows[0]["ERR_MESSAGE"] 읽음 |

## 2. 초기화, Grid
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.cs | .ctor | 97 | Load += Form_Load |
| SCP0053_SCPBOM.cs | DefineProperty | 116 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | SetChangedControl | 184 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | SetChangedControl | 189 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | CreateSpread | 195 | AddSheet "SCP BOM" |
| SCP0053_SCPBOM.cs | CreateSpread | 196 | GetSheetInfo |
| SCP0053_SCPBOM.cs | CreateSpread | 198 | ChangeSheet |
| SCP0053_SCPBOM.cs | InitSpread | 206 | ChangeSheet(0) |
| SCP0053_SCPBOM.cs | InitSpread | 207 | ChangeActiveSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 214 | ChangeSheet(0) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 215 | InitSheet(0) |
| SCP0053_SCPBOM.cs | SetSpreadInit | 216 | SetSheetHeaderColumn(siMain, 1) |
| SCP0053_SCPBOM.cs | EditButton | 279 | GetSheetInfo |
| SCP0053_SCPBOM.cs | EditButton | 282 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | FindData_Main | 366 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | FindData_Main | 369 | ChangeSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | FindData_Main | 371 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | OnShown | 669 | BaseForm.OnShown (NowGroupID, USER_ID) |

## 3. 이벤트
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 272 | btnItemId.Click += btnItemId_Click |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 558 | spdMain.EditModeOff += SpdMain_EditModeOff |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 559 | spdMain.EditChange += SpdMain_EditChange |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 560 | spdMain.TextChanged += spdMain_TextChanged |
| SCP0053_SCPBOM.cs | InitEvent | 224 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| SCP0053_SCPBOM.cs | InitEvent | 225 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| SCP0053_SCPBOM.cs | InitEvent | 227 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| SCP0053_SCPBOM.cs | InitEvent | 228 | spdMain.TopChange += SpdMain_TopChange |
| SCP0053_SCPBOM.cs | InitEvent | 229 | spdMain.CellClick += SpdMain_CellClick |
| SCP0053_SCPBOM.cs | InitEvent | 232 | dsdmMain.Changed += SpdMain_Changed |
| SCP0053_SCPBOM.cs | InitEvent | 234 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| SCP0053_SCPBOM.cs | InitEvent | 236 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| SCP0053_SCPBOM.cs | ClbPlantSite_SelectedIndexChanged | 570 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | ClbPlantSite_SelectedIndexChanged | 574 | GetCheckedListValue |
| SCP0053_SCPBOM.cs | btnItemId_Click | 595 | txtModelID.Text = sItemId |
| SCP0053_SCPBOM.cs | SpdMain_ActiveSheetChanged | 641 | ChangeSheet(SpdSheet.shtMain) |
| SCP0053_SCPBOM.cs | SpdMain_ActiveSheetChanged | 642 | ChangeActiveSheet(SpdSheet.shtMain) |

## 4. Designer 속성
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 107 | usrConditionPanel1 Dock Top |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 112 | usrConditionPanel1 HidePanel |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 165 | ucbAltBOM Text "Alter BOM" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 413 | layoutControlItem2 Text "Plant Site" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 427 | layoutControlItem1 Text "Division*" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 449 | layoutControlItem3 Text "Model" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 476 | layoutControlItem5 Text "Parent Item" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 491 | layoutControlItem6 Text "Child Item" |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 551 | spdMain Dock Fill |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 576~579 | ColumnHeader 스타일 4건 |
| SCP0053_SCPBOM.Designer.cs | InitializeComponent | 626 | 폼 Text "Tac Time" |

=== FILE: web_components.md ===
# SCP0053 Web 컴포넌트 매핑

## 1. 컨트롤 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | | 조회조건 영역 | HidePanel, Dock Top |
| cboDivision | UsrCombo | Division* | 단일 선택 콤보 | 필수 표시 * 있음 |
| clbPlantSite | UsrCheckedList | Plant Site | 다중 선택 콤보 | 값 = CODE (GetCheckedListValue) |
| txtModelID | UsrMultiLineEditor | Model | 여러 줄 입력 | btnItemId 결과가 채움 |
| btnItemId | UsrButton | 확인 필요 | 팝업 버튼 | 팝업 화면ID 확인 필요 |
| txtParentID | UsrMultiLineEditor | Parent Item | 여러 줄 입력 | |
| txtChildID | UsrMultiLineEditor | Child Item | 여러 줄 입력 | |
| ucbAltBOM | UsrCheckBox | Alter BOM | 체크박스 | 컨트롤 Text 원문 |
| spdMain | FpSpread | | Wijmo FlexGrid | 시트 SCP BOM |
| spdExcept_Sheet1 | SheetView | | 확인 필요 | 사용처 미확인 |
| usrLayoutControl1 | UsrLayoutControl | | 확인 필요 | parent 없음 |

## 2. 화면 배치
- SplitContainer 없음
- 상단: usrConditionPanel1 Dock Top, 높이 38
- 하단: spdMain Dock Fill, 1267x536
- 높이 비율 상단 38 : 하단 536 (약 6.6% : 93.4%)
- 조회조건 한 줄 순서(LayoutControlItem 정의 순): Plant Site(212), Division*(204), Model(221), btnItemId(43), Parent Item(217), Child Item(171), Alter BOM(116). 화면상 실제 순서는 Location 미추출로 확인 필요

## 3. 시트별 Grid 컬럼
시트: SCP BOM / 연결 규칙 META+코드연결 / 14개 division 동일

| 컬럼 | 라벨 원문 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Div | META | 기본 |
| PLANT_ID | Plant Code | META | 기본 |
| MODEL_ID | Model | META | 기본 |
| MODEL_NAME | Model Name | META | 기본 |
| NLEVEL | BOM Level | META | 기본 |
| PARENT_ITEM_ID | Parent Item | META | 기본 |
| PARENT_ITEM_NAME | Parent Item Name | META | 기본 |
| CHILD_ITEM_ID | Child Item | META | 기본 |
| CHILD_ITEM_NAME | Child Item Name | META | 기본 |
| ALT_ID | Alt ID | META | 기본 |
| ALT_PRIORITY | Alt Priority | META | 기본 |
| SI_ALT_PRIORITY | Simulator Alt Priority | META | 기본 |
| SCP_PLAN_YN | SCP YN | META | 기본 |
| SI_SCP_YN | Simulator SCP YN | META | 기본 |
| COMMON_CELL_YN | Common Cell | META | 기본 |
| ECO_CODE | Eco Code | META | 기본 |
| EFF_START_DATE | Effective Start Date | META | 기본 |
| EFF_END_DATE | Effective End Date | META | 기본 |
| BOM_LEVEL | BOM Level | META | 숨김 |
| CHILD_ITEM | Child Item | META | 숨김 |
| CHILD_MATERIAL | Child Mateial | META | 숨김 |
| CHILD_MATERIAL_NAME | Child Mateial Name | META | 숨김 |
| DIVSION_ID | Div | META | 숨김 |
| PARENT_MATERIAL | Parent Mateial | META | 숨김 |
| PARENT_MATERIAL_NAME | Parent Mateial Name | META | 숨김 |
| PLANT_CD | Plant Code | META | 숨김 |
| SCP_YN | SCP YN | META | 숨김 |

- 표시 순서는 행 순서가 아님. SCM_MST_SHEET_COLUMNS 정렬 컬럼 확인 필요
- 코드 하드코딩 컬럼 0건
- 코드 변경은 ColumnHeader 스타일 4건뿐임 (정렬 General 2건, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced)
- 헤더 행 수 1 (SetSheetHeaderColumn 두 번째 인자)

## 4. 시트 연결 규칙
- SCP BOM 1개 시트. 연결 시트 없음
- AddSheet(CreateSpread:195) → SetSheetHeaderColumn(SetSpreadInit:216) 순서로 메타 컬럼 생성
- FindData_Main:369 와 SpdMain_ActiveSheetChanged:641 에서 SpdSheet.shtMain 으로 전환

=== FILE: oracle_migration.md ===
# SCP0053 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | FoxQuery 키 | 상태 | EXEC 체인 | 참조 테이블 | 임시 테이블 | 함수 |
|---|---|---|---|---|---|---|
| SCP0053_GET_SCP_BOM | SCP.SCP0053_GET_SCP_BOM | MATCH | 없음 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_BOM_SN, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_ALTER_BOM | #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW | STRING_SPLIT, FN_NEXT_DAY |
| SCP0053_SAVE_SCP_BOM | SCP.SCP0053_SAVE_SCP_BOM | MATCH | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_MST_ALTER_BOM_H | SCM_MST_ALTER_BOM (SELECT, UPDATE), SCM_MST_ALTER_BOM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) | 없음 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 2. 공통코드 분기
- SCP0053_GET_SCP_BOM 이 SCM_ADM_LOOKUP_MASTER_DETAIL 을 SELECT 함
- 조회하는 LOOKUP 코드값은 추출되지 않음. SP 원문 확인 필요
- code=X → 테이블 분기 추출 0건

## 3. FoxQuery 미등록, 직접호출 SP
- 미등록 0건. 엔드포인트 2건 MATCH
- 직접 SQL 호출 0건
- 주석 처리된 호출 0건

## 4. 전환 확인 포인트
| SP | 항목 | 내용 |
|---|---|---|
| SCP0053_GET_SCP_BOM | STRING_SPLIT | MSSQL 전용 함수. 절대 금지 ⑩ 대상. Oracle 분리 방식으로 바꿈 |
| SCP0053_GET_SCP_BOM | 임시 테이블 5개 | INSERT 후 SELECT 구조. GTT 또는 WITH 절 전환 대상 |
| SCP0053_GET_SCP_BOM | FN_NEXT_DAY | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분리 함수. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | PR_SCM_MST_ALTER_BOM_H | 이력 INSERT SP. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 SP. Oracle 전환본 존재 여부 확인 필요 |
| SCP0053_SAVE_SCP_BOM | 반환 | 오류 결과셋 ERR_MESSAGE 컬럼을 화면이 읽음 (SaveData_Main:530). OUT 파라미터 또는 커서로 같은 값 반환 필요 |
| SCP0053_SAVE_SCP_BOM | UPDATE 컬럼 | SCM_MST_ALTER_BOM 갱신 컬럼 미추출. 확인 필요 |

## 5. 난이도 근거
| SP | 근거 |
|---|---|
| SCP0053_GET_SCP_BOM | 참조 테이블 6개, 임시 테이블 5개, MSSQL 함수 STRING_SPLIT 1건 |
| SCP0053_SAVE_SCP_BOM | 참조 테이블 3개, 하위 SP 2개, 사용자 함수 2개 |

- SP 본문 줄수, 파라미터 수는 미추출. 확인 필요

=== FILE: tobe_design.md ===
# SCP0053 TO-BE 설계

## 1. 조회조건
| 컨트롤 | 라벨 원문 | 형태 | 필수 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | 단일 콤보 | Y (라벨 * 표시) | 변경 시 ClbDivision_SelectedIndexChanged 처리 |
| clbPlantSite | Plant Site | 다중 선택 | 확인 필요 | 값 CODE. 변경 시 ClbPlantSite_SelectedIndexChanged 처리 |
| txtModelID | Model | 여러 줄 입력 + 팝업 버튼 btnItemId | 확인 필요 | 팝업 결과 sItemId 입력 |
| txtParentID | Parent Item | 여러 줄 입력 | 확인 필요 | |
| txtChildID | Child Item | 여러 줄 입력 | 확인 필요 | |
| ucbAltBOM | Alter BOM | 체크박스 | 확인 필요 | SP 파라미터 매핑 확인 필요 |

- 저장 조회조건 TB_FX_SearchCondition 27건 있음

## 2. 액션별 API 후보
| 액션 | AS-IS 경로 | API 후보 | 비고 |
|---|---|---|---|
| 조회 | FindButton > Find_Data > FindData_Main | SCP0053_GET_SCP_BOM 조회 API | |
| 저장 | SaveButton > SaveData_Main | SCP0053_SAVE_SCP_BOM 저장 API | ERR_MESSAGE 반환 처리 |
| 저장 후 재조회 | SaveData_Main > FindData_Main | SCP0053_GET_SCP_BOM 조회 API | |
| 편집 | EditButton | 엔드포인트 없음 | 시트 편집 상태 전환. 동작 확인 필요 |
| Model 팝업 | btnItemId_Click | 확인 필요 | 팝업 화면ID 미확인 |
| Plant Site 변경 | ClbPlantSite_SelectedIndexChanged | 엔드포인트 없음 | |
| Division 변경 | ClbDivision_SelectedIndexChanged | 엔드포인트 없음 | 동작 확인 필요 |
| 셀 편집, 붙여넣기 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted | 엔드포인트 없음 | 변경 행 표시 처리. 동작 확인 필요 |

## 3. division별 Grid 변형
- 시트 SCP BOM 1개, 14개 division 표시 컬럼 18개로 같음
- division별 분기 코드 0건
- 메타 숨김 컬럼 9개(BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN)는 TO-BE 메타에서 숨김 유지

## 4. 권한
- TB_FX_GroupMenuAuth 14건, TB_FX_ProgramInfo 1건, TB_FX_MenuItemInfo 1건 있음
- 그룹별 C/R/U/D 값은 미추출. 확인 필요
- 버튼 진입점: FindButton, SaveButton, EditButton
- OnShown:669 에서 NowGroupID, USER_ID 사용

## 5. 미확정 사항
| 항목 | 내용 |
|---|---|
| 화면명 | 폼 Text "Tac Time". 메뉴명 확인 필요 |
| 수정 가능 컬럼 | 저장 대상 컬럼 미추출 |
| ucbAltBOM 파라미터 | SP 인자 매핑 미추출 |
| spdExcept_Sheet1 | 사용처 미확인 |
| btnItemId 팝업 | 팝업 화면ID 미확인 |
| 컬럼 순서 | SCM_MST_SHEET_COLUMNS 정렬 컬럼 미추출 |
| FN_NEXT_DAY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 전환본 존재 여부 미확인 |
