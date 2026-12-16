# SCP0131 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo
| AS-IS 컨트롤 | 타입 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" (lblCombo1) | 211x20 | 단일 선택 ComboBox, 필수 |
| txtItemId | UsrMultiLineEditor | "Model" (lblItemId) | 199x21 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem1" (lblItemIdButton) | 35x25 | Model 입력 보조 버튼. 클릭 시 txtItemId.Text 에 itemId 대입함 |
| cboValid | UsrComboBox | "Valid" (lblValid) | 113x20 | ComboBox, YesOrNo 코드 바인딩 확인 필요 |
| dCalendar | UsrDateRangePicker3 | "Period*" (lblPeriod) | 210x22 | 기간 From~To 선택, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" (lblPlanGroup) | 181x21 | 다중 선택 ComboBox(체크) |
| clbSite | UsrCheckedList | "SCM Site" (lblSite) | 184x21 | 다중 선택 ComboBox(체크) |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 "Sales Site Priority" | 1377x531 | Wijmo FlexGrid |
| pnlCondition | UsrConditionPanel | 없음 | 1377x43 | 조회조건 영역. UsrPanelType = HidePanel |

lblItemIdButton 라벨 원문 "layoutControlItem1" 은 디자이너 기본값임. 화면 표시 여부 확인 필요.

## 2. 화면 배치
SplitContainer 없음.

| 영역 | 컨트롤 | Dock | 높이 | 비율 |
|---|---|---|---:|---:|
| 상단 | pnlCondition | Top | 43 | 7.5% |
| 하단 | spdMain | Fill | 531 | 92.5% |

- 비율 계산: 43 / (43 + 531), 531 / (43 + 531)
- 조회조건 1줄 배치. 항목 너비: Division* 250, Model 240, 버튼 39, Valid 150, Period* 260, Plan Group 250, SCM Site 240. 사이 EmptySpaceItem 10 폭 6개
- 조회조건 왼쪽→오른쪽 순서는 Fact Pack 에 없음. 확인 필요
- usrLayoutControl1(657x184, Dock Fill)은 parent 미추출. 화면 표시 여부 확인 필요

## 3. 시트별 Grid 컬럼

### Sales Site Priority
연결 규칙: META+코드연결. 메타 테이블 SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0131, 14행.

| COLUMN_NAME | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| ITEM_ID | Model* | META | 기본 |
| SCM_SITE_ID | SCM site* | META | 기본 |
| PRIO_RANK | Priority* | META | 기본 |
| FROM_YYYYMMDD | Valid From* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

- 컬럼 순서, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 값은 Fact Pack 에 없음. dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요
- 코드 하드코딩 컬럼 0건
- 코드 변경: 컬럼 헤더 스타일 4건(HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General)
- division별 표시 차이 없음. 14개 division 전부 14컬럼
- PRE_KEY_VALUES 컬럼은 라벨이 컬럼명과 같음. 화면 표시 여부 확인 필요
- Plan Group* 셀은 붙여넣기 때 dtPlanGroup NAME → CODE 변환함(SpdMain_ClipboardPasted:1062)

## 4. 시트 연결 규칙
| 시트 | 생성 | 메타 연결 | 사용 메서드 |
|---|---|---|---|
| Sales Site Priority | CreateSpread:290 AddSheet | SetSheetHeaderColumnSCP@InitSpread:315 | InitSpread:303, FindData_Main:407 ChangeSheet |

시트 1개. 다른 시트와 연동 없음.
