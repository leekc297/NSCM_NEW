# SCP0002 화면 구성 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem 이름 Division, Text 미추출) | 191x20 | 단일 선택 ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" | 134x21 | 다중 선택 MultiSelect |
| clbBuilding | UsrCheckedList | "Building" | 174x21 | 다중 선택 MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 185x21 | 다중 선택 MultiSelect |
| clbLine | UsrCheckedList | "Line" | 208x21 | 다중 선택 MultiSelect |
| cboValid | UsrComboBox | "Valid" | 161x20 | 단일 선택 ComboBox (YesOrNo) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x65 | 조회 조건 영역 |
| spdMain | FpSpread | 없음 | 1093x509 | Wijmo FlexGrid + 시트 탭 2개 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184 | 배치 위치 확인 필요 |
| imageList1 | ImageList | 없음 | | 사용처 확인 필요 |

## 2. 화면 배치

- SplitContainer 없음. 분할 비율 값 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 65. UsrPanelType HidePanel.
- 하단: spdMain Dock Fill, 높이 509.
- 높이 비율 65 : 509 (조회 조건 약 11%, Grid 약 89%, 1093 폭 기준 Designer 값).
- 조회 조건 LayoutControlGroup2 크기 1093x70. 항목 폭: Division 239, Plant Site 195, Building 224, Operation 248, Line 239, Valid 195.
- emptySpaceItem1 167x25, emptySpaceItem5 639x25. 2줄 배치로 봄. 줄 순서는 Designer 원문 Location 확인 필요.

## 3. 시트별 Grid 컬럼

출처: SCM_MST_SHEET_COLUMNS 메타 + grid_effective. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 동일함.

### Plant (META+코드연결, SpdSheet.shtMain, 표시 12 / 숨김 5)

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division* | 기본 |
| SCM_SITE_ID | Plant Site Code | 기본 |
| SITE_DESCRIPTION | Plant Site | 기본 |
| FACTORY_ID | Building Code* | 기본 |
| FACTORY_NAME | Building | 기본 |
| OPERATION_ID | Operation Code* | 기본 |
| OPERATION_NAME | Operation | 기본 |
| LINE_ID | Line Code* | 기본 |
| LINE_NAME | Line* | 기본 |
| LINE_SETUP_GROUP_ID | Line Setup Group | 기본 |
| ELECTRODE_TYPE | Electrode Type | 기본 |
| ACTIVE_FLAG | Valid* | 기본 |
| COMPANY_ID | COMPANY_ID* | 숨김 |
| PLANT_ID | PLANT_ID* | 숨김 |
| SITE_ID | SITE_ID* | 숨김 |
| LOCATION_CODE | Location Code | 숨김 |
| LOCATION_DESCRIPTION | Location | 숨김 |

- 컬럼 순서는 grid_effective 알파벳 순으로 추출됨. 메타 표시 순서 확인 필요.

### Packer (META+코드연결, SpdSheet.shtPacker, 표시 8 / 숨김 1)

| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| DIVISION_ID | Division* | 기본 | |
| SCM_SITE_ID | Plant Site Code* | 기본 | Insert_Row:607 행 추가 시 콤보 셀(dtPlantRowIns) |
| SITE_DESCRIPTION | Plant Site | 기본 | |
| LINE_ID | Line Code* | 기본 | |
| LINE_NAME | Line* | 기본 | |
| RACK_YN | Rack* | 기본 | |
| SCS_PROD_AMEND | SCS Prod Amend | 기본 | |
| VALID_YN | Valid* | 기본 | |
| OPERATION_ID | OPERATION_ID | 숨김 | |

### Line Master (메타 정의만, 코드 미참조)

- 메타 17행, 표시 12, 숨김 5. 컬럼, 라벨은 Plant 시트와 같음.
- 코드에 AddSheet, ChangeSheet 호출 없음. 화면에 시트가 만들어지지 않음. 폐기 후보임.

### 코드 표시 변경

- Designer.cs:447~450 헤더 스타일 ColumnHeaderDefaultEnhanced 상속. HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red.
- AddSheet 인자 1, 1, 30 의미(헤더 행 수, 고정 열 수 등)는 프레임워크 원문 확인 필요.

## 4. 시트 연결 규칙

| 순서 | 처리 | 위치 |
|---:|---|---|
| 1 | Plant, Packer 시트 생성 | CreateSpread:255, 258 |
| 2 | 시작 활성 시트 Plant | InitSpread:271~272 |
| 3 | 시트별 InitSheet 후 메타 헤더 생성 | SetSpreadInit:279~287 |
| 4 | 탭 전환 시 ChangeSheet, 조회 조건 갱신(SetChangedControl) | SpdMain_ActiveSheetChanged:312~323 |
| 5 | 조회 시 Plant 는 GET_LINE_MASTER, Packer 는 GET_LINE_MASTER_OSP | FindData_Plant:449/468, Find_Packer:523/544 |
| 6 | 저장 SP 는 Packer(SCM_MST_LINE_OSP)만 있음 | Save_Data:674 |

- 두 시트 사이 마스터-디테일 연결 없음. 탭 전환 방식임.
- 탭 전환 시 SetChangedControl_Osp:245~246 이 CODE, NAME 으로 조회 조건 목록을 바꿈. 대상 컨트롤 확인 필요.
