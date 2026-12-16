# SCP0037 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| clbPlantSite | UsrCheckedList | "Plant Site" (layoutControlItem2) | 100x21 | Wijmo MultiSelect |
| cboDivision | UsrCombo | 라벨 미추출 (LayoutControlItem 이름 Division) | 113x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Site Item Valid" (layoutControlItem9) | 87x20 | Wijmo ComboBox, YesOrNo 데이터 |
| txtItemId | UsrMultiLineEditor | "Material" (layoutControlItem1) | 118x21 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" (layoutControlItem5) | 39x25 | 버튼, txtItemId 옆 배치 |
| cboLTOperation | UsrCombo | "LT Operation" (LTOperation) | 101x20 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 1093x533 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 "Operation LT" | | FlexGrid 1개 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x41 | 조회조건 영역, HidePanel 유형 |

- btnItemId 의 LayoutControlItem Text "layoutControlItem4" 는 디자이너 기본값. 화면 표시 여부 확인 필요.
- cboDivision 데이터 출처, cboLTOperation 데이터 출처는 Fact Pack 에 직접 연결 기록 없음. cboLTOperation 은 GetCheckedListValue(dtOperationLT, ...) 로 읽으므로 dtOperationLT(LookupCommon) 사용함.

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 |
|---|---|---|---|
| 상단 | usrConditionPanel1 → usrLayoutControl2 | Top | 1093x41 |
| 본문 | spdMain | Fill | 1093x533 |
| 미확인 | usrLayoutControl1 | Fill | 657x184 |

- SplitContainer 없음. 상하 배치는 Dock Top 41px, Dock Fill 533px 임. 높이 비율 41:533(약 7%:93%).
- 조회조건 1줄: emptySpaceItem1 184x29 포함 layoutControlGroup2 1093x49.
- 조회조건 항목 폭: Plant Site 161, Division 161, Site Item Valid 176, Material 166, 버튼 43, LT Operation 182.
- 조회조건 항목 좌우 순서는 Fact Pack 에 없음. 확인 필요.
- usrLayoutControl1 의 부모 컨트롤이 없음. 사용 여부 확인 필요.

## 3. 시트별 Grid 컬럼

### Operation LT

메타 규칙: SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0037, 14개 division 전부 13/0.

| 컬럼 | 라벨 원문 | 출처 | division 40~EE_UC 14개 | 코드 변경 |
|---|---|---|---|---|
| CREATED_BY | Created By | META | 기본 | 없음 |
| CREATION_DATE | Creation Date | META | 기본 | 없음 |
| DIVISION_ID | Division* | META | 기본 | 신규 행 셀 콤보 dtMyDivisionIns(653줄) |
| INV_FLAG | Inv Flag | META | 기본 | 숨김(246줄) → LT Operation "PRE_INSP" 이면 표시(357, 856줄), 아니면 숨김(860줄) |
| ITEM_ID | Material* | META | 기본 | 없음 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 | 없음 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 | 없음 |
| LT_DAY | LT(Day)* | META | 기본 | 없음 |
| LT_OPERATION | LT Operation | META | 기본 | 없음 |
| NICK_NAME | Nick Name | META | 기본 | 없음 |
| PLANT_SITE_ID | Plant Site Code | META | 기본 | 없음 |
| SCM_SITE_ID | Plant Site* | META | 기본 | 신규 행 셀 콤보, LT Operation 값 4개 분기(586, 605, 623, 644줄). DIVISION_ID 빈값 붙여넣기 시 dtEmpty(785줄) |
| SITE_ITEM_VALID_YN | Site Item Valid | META | 기본 | 없음 |

- 최종 표시 12개 + INV_FLAG 1개 조건부(?1). 14개 division 같음.
- 표 순서는 컬럼명 순. 메타 표시 순서 확인 필요.
- 라벨 끝 '*' 컬럼 4개(DIVISION_ID, ITEM_ID, LT_DAY, SCM_SITE_ID). 필수 입력 표시로 쓰는지 확인 필요.
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced"(Designer.cs:426~429).

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Operation LT | META+코드연결 | CreateSpread:230 AddSheet, CreateSpread:232 ChangeSheet, InitSpread:241 SetSheetHeaderColumn |

- 시트 1개라 시트 간 연결(마스터-디테일) 없음.
