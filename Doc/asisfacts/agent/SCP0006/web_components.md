# SCP0006 화면 구성 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1321×70, Dock Top | 조회 조건 패널 | UsrPanelType HidePanel |
| cboDivision | UsrCombo | "Division*" (layoutControlItem1) | 237×20 | Wijmo ComboBox | 라벨 * 표시, SelectedIndexChanged 이벤트 있음 |
| clbSalesSite | UsrCheckedList | "Sales Site" (layoutControlItem2) | 177×21 | Wijmo MultiSelect | SetChangedControl 에서 Enabled false |
| cboStatus | UsrComboBox | Text 미추출 (항목명 Status) | 185×20 | Wijmo ComboBox | InitControls:266 DataBind, YesOrNo |
| drpPeriod | UsrMonthRangePicker | Text 미추출 (항목명 Period) | 237×20 | 월 범위 선택 (InputDate 2개, selectionMode Month) | 기본값 PERIOD_ 공통코드 FROM_VALUE, TO_VALUE |
| txtItemId | UsrMultiLineEditor | Text 미추출 (항목명 Model) | 135×21 | 여러 줄 입력 + 팝업 버튼 | |
| btnItemId | UsrButton | Text 미추출 | 39×25 | 팝업 버튼 | 결과를 txtItemId 에 넣음 |
| txtProject | UsrMultiLineEditor | Text 미추출 (항목명 Project) | 143×21 | 여러 줄 입력 + 팝업 버튼 | SetChangedControl 에서 비움, 활성 전환 |
| btnProject | UsrButton | Text 미추출 | 39×25 | 팝업 버튼 | 결과를 txtProject 에 넣음 |
| btnAllFind | UsrButton | "Input All" | 98×25 | Button | FindButton 호출 |
| spdMain | FpSpread | 시트 Main | 1321×307 | Wijmo FlexGrid | 위쪽 |
| spdBOM | FpSpread | 시트 BOM Explosion | 556×311 | Wijmo FlexGrid | 아래 왼쪽 |
| spdPlant | FpSpread | 시트 Plant Assign | 761×311 | Wijmo FlexGrid (편집) | 아래 오른쪽 |

- Model, Project, Period, Status 의 LayoutControlItem.Text 는 props.csv 에 없음. 화면 표시 라벨 확인 필요.
- 빈 칸 항목 emptySpaceItem1~4 는 배치 여백임 (346×25, 427×25, 15×29, 186×29).

## 2. 화면 배치

| 영역 | 컨테이너 | 설정 | 크기 | 비율 |
|---|---|---|---|---|
| 조회 조건 | usrConditionPanel1 | Dock Top | 1321×70 | 높이 70 고정 |
| 본문 | splitContainer1 | Orientation Horizontal (상/하), SplitterDistance 307 | 1321×622 | 위 307 : 아래 311 (49.4% : 50.0%, 분할선 4) |
| 위 | splitContainer1.Panel1 | spdMain Dock Fill | 1321×307 | |
| 아래 | splitContainer1.Panel2 → splitContainer2 | Orientation 미지정 (WinForms 기본 Vertical, 좌/우), SplitterDistance 556 | 1321×311 | 왼쪽 556 : 오른쪽 761 (42.1% : 57.6%, 분할선 4) |
| 아래 왼쪽 | splitContainer2.Panel1 | spdBOM Dock Fill | 556×311 | |
| 아래 오른쪽 | splitContainer2.Panel2 | spdPlant Dock Fill | 761×311 | |

```
┌──────────────── 조회 조건 (70) ────────────────┐
├──────────────── Main (307) ───────────────────┤
├── BOM Explosion (556) ──┬── Plant Assign (761) ┤
└─────────────────────────┴──────────────────────┘
```

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

메타 규칙: SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0006. VISIBLE_FLAG·VALID_YN='Y' 이면 표시, USER_SELECTABLE_FLAG='N' 이면 필수, DEFAULT_FLAG='Y' 이면 기본, 그 외 선택.

### 3-1. Main (spdMain)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| DIVISION_NAME | Division | META | 숨김 |
| ITEM_ID | Model | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| NO_DEMAND | NO_DEMAND | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 기본 |
| PROJECT_CODE | Project | META | 기본 |
| SALES_MODEL | Sales Model | META | 기본 |
| SCM_SITE_ID | Sales Site Code | META | 숨김 |
| SCM_SITE_NAME | Sales Site | META | 기본 |

- 메타 표시 8개, 14개 division 동일함.
- division 82: InitSpread 320, 323, 331행이 컬럼 3개를 숨김 (`col.Visible = !isDivision82`). 컬럼명 미추출.
- SetCalendar:429 월 컬럼(헤더 YYYYMM_NAME, 필드 YYYYMM, 숫자, 폭 75)이 붙는 시트 확인 필요.

### 3-2. BOM Explosion (spdBOM)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| ALT_PRIORITY | SCP PLAN | META | 기본 |
| CELL_TYPE | Cell Type | META | 기본 |
| DIVISION_ID | Division ID | META | 숨김 |
| ELECTRODE_TYPE | Electrode Type | META | 숨김 |
| ITEM_ID | Item Code | META | 기본 |
| ITEM_NAME | Item | META | 기본 |
| OPERATION_GROUP | Operation Group | META | 기본 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | META | 숨김 |
| PRIMARY_PLANT | Primary Plant | META | 기본 |
| PROJECT_CODE | Project | META | 숨김 |
| SCM_SITE_ID | Sales Site | META | 숨김 |

- 표시 6개, 14개 division 동일함.

### 3-3. Plant Assign (spdPlant)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| ITEM_ID | Item Code | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| PRIORITY | Priority* | META | 기본 |
| FROM_YYYYMMDD | FROM* | META | 기본 |
| TO_YYYYMMDD | TO* | META | 기본 |
| VALID_YN | Valid* | META | 기본 |
| CREATED_BY | Created By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | META | 선택 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | META | 선택 |
| DIVISION_ID | Division ID | META | 숨김 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | META | 숨김 (7개) |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | META | 숨김 |
| OPERATION_ID | OPERATION_ID | META | 숨김 |
| PLANT_ID | PLANT_ID | META | 숨김 |
| PRIORITY_SEQ | PRIORITY_SEQ | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| SCM_SITE_ID | SCM_SITE_ID | META | 숨김 |

- 메타 26행. 기본 10, 선택 2, 숨김 14. 14개 division 동일함.
- 컬럼 순서는 표시 구분별로 묶은 것임. 메타 SORT 순서는 Fact Pack 에 없음. 확인 필요.
- 컬럼별 셀 유형, 콤보, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE 값이 Fact Pack 에 없음. 확인 필요.

### 3-4. 공통 헤더 스타일 (Designer.cs)

| 줄 | 설정 |
|---|---|
| 628~631, 668~671, 750~753 | 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Main | META+코드연결 | CreateSpread:272 AddSheet, InitSpreadSite:562 ChangeSheet |
| BOM Explosion | META+코드연결 | CreateSpread:275 AddSheet, InitSpreadBOM:568 ChangeSheet |
| Plant Assign | META+코드연결 | CreateSpread:278 AddSheet, InitSpreadPlant:574 ChangeSheet |

| 동작 | 연결 |
|---|---|
| 조회 | Main 채움. AfterFindDataSite:586, 587 에서 BOM Explosion, Plant Assign 시트 정보를 가져옴 (초기화 동작 확인 필요) |
| Main 더블클릭 | 선택 행 기준 BOM Explosion 조회 (spdSite_CellDoubleClick > FindDataBOM) |
| BOM Explosion 더블클릭 | 선택 행 기준 Plant Assign 조회 (spdBOM_CellDoubleClick > FindDataPlant) |
| Plant Assign 더블클릭 | UsrCheckedListBox.LoadData (1439행). 대상 데이터 확인 필요 |
| Edit | EditButton:515, spdPlant 시트만 대상 |

- 더블클릭 시 넘기는 키 컬럼은 Fact Pack 에 없음. 확인 필요.
