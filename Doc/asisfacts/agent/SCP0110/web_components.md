# SCP0110 Web 컴포넌트 매핑

## 1. 조회조건 컨트롤
| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division" (layoutControlItem4) | 162×20 | 콤보 (Wijmo ComboBox 계열) |
| cboOperationGroup | UsrComboBox | "Operation Group" (layoutControlItem3) | 110×20 | 콤보 |
| txtGroupName | TextBox | "Group Name" (layoutControlItem2) | 168×21 | 텍스트 입력 |
| txtProject | UsrMultiLineEditor | "Project" (layoutControlItem8) | 164×21 | 다건 입력 텍스트 |
| btnProject | UsrButton | "layoutControlItem4" (layoutControlItem6) | 39×21 | 팝업 버튼, txtProject 값 채움 |
| txtItemId | UsrMultiLineEditor | "Model" (layoutControlItem5) | 145×21 | 다건 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" (layoutControlItem9) | 39×21 | 팝업 버튼, txtItemId 값 채움 |

- btnProject, btnItemId 의 LayoutControlItem.Text 원문은 "layoutControlItem4" 임. 화면 표시 여부 확인 필요
- 조건 영역 usrConditionPanel1: Dock Top, 1192×39, UsrPanelType HidePanel
- cboDivision, cboOperationGroup 의 콤보 소스 코드(LineByOperation, LookupCommon) 연결 위치는 확인 필요

## 2. 화면 배치
| 컨트롤 | 속성 | 값 |
|---|---|---|
| usrConditionPanel1 | Dock / Size | Top / 1192×39 |
| splitContainer1 | Dock / Size | Fill / 1192×610 |
| splitContainer1 | SplitterDistance | 566 |
| splitContainer1 | Orientation | props.csv 에 없음 (WinForms 기본값 Vertical) |
| spdMain (Panel1) | Dock / Size | Fill / 566×610 |
| spdSub (Panel2) | Dock / Size | Fill / 622×610 |

- 두 Spread 높이 610 으로 같고 폭 566 + 622 이므로 좌/우 분할임
- 좌 spdMain 566/1192 = 47.5%, 우 spdSub 622/1192 = 52.2%. 나머지 4px 는 분할 막대임

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

### 3-1. `Group Name` (spdMain, 좌측)
| 순번 | 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Div | META | 기본 |
| 2 | GROUP_ID | Group ID | META | 기본 |
| 3 | GROUP_NAME | Group Name* | META | 기본 |
| 4 | ONLY_STOCK | Only Stock | META | 기본 |
| 5 | OPERATION_GROUP | Operation Group* | META | 기본 |
| 6 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 숨김 |

- 메타 생성: SetSheetHeaderColumn(InitSpread:274)
- 컬럼 순서는 grid_effective.csv 행 순서임. 메타 표시 순서 컬럼값은 Fact Pack 에 없음. 확인 필요
- 셀 유형(콤보, 체크박스), 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미포함. 확인 필요

### 3-2. `Model List` (spdSub, 우측)
| 순번 | 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Div | META | 기본 |
| 2 | GROUP_ID | Group | META | 기본 |
| 3 | ITEM_ID | Model | META | 기본 |
| 4 | PROJECT_CODE | Project Code | META | 기본 |
| 5 | PROJECT_NAME | Project Name | META | 기본 |

- 메타 생성: SetSheetHeaderColumnSCP(InitSpread:290), chkAll=false
- spdSub 에 ComboSelChange 핸들러가 있음. 콤보 셀 컬럼은 확인 필요 (GROUP_ID 후보, 메타 미확인)

### 3-3. 코드 하드코딩, division별 차이
- 코드로 추가하거나 숨기는 컬럼 0건
- 코드 변경은 열 헤더 스타일 8건(Designer.cs 128~131, 184~187)만 있음
- 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 수 5개로 같음

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Group Name | META+코드연결 | AddSheet CreateSpread:243, InitSpread:274 |
| Model List | META+코드연결 | AddSheet CreateSpread:247, ChangeSheet 251·254·258, InitSpread:290 |

- 마스터 → 상세: spdMain 더블클릭(SpdMain_CellDoubleClick) 시 FindData_Sub 가 SCP0110_GET_MODEL_LIST 로 spdSub 조회함
- TO-BE: 좌측 FlexGrid 행 더블클릭 → 우측 FlexGrid 재조회. 넘기는 키 컬럼은 확인 필요
