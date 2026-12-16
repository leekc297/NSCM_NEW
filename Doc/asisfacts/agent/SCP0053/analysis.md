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
