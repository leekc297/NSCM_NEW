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
