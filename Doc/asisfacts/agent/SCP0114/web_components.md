# SCP0114 웹 컴포넌트 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨(원문) | TO-BE 후보 | 비고 |
|---|---|---|---|---|
| this | Form | "CAPA LineMaster" | 화면 타이틀 | 두 본 같음 |
| usrPanel | UsrConditionPanel | 없음 | 조회조건 영역 | Dock Top, HidePanel. Master 1285x44, Report 1836x66 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 조회조건 배치 | 내부 이름, 화면 표시 문구 아님 |
| cboDivision | UsrCombo | Division 항목 Text 미추출 | Wijmo ComboBox 또는 MultiSelect | GetCheckedListValue 호출 있음. 다중 선택 확인 필요 |
| Division | LayoutControlItem | Text 미추출 | 조회조건 라벨 | Control = this.cboDivision |
| emptySpaceItem1, 3, 8, 9 | EmptySpaceItem | "emptySpaceItem2"(3, 9 번) | 여백 | 화면 표시 없음 |
| usrLabel1 | UsrLabel | "Product Group" | 라벨 | Master 본만, panel1 안 |
| rgrpSearchLevel | RadioGroup | 항목 미추출 | 라디오 그룹 | Master 본만, 304x22 |
| spdLevel1 | FpSpread | Level1 | Wijmo FlexGrid | |
| spdLevel2 | FpSpread | Level2 | Wijmo FlexGrid | |
| spdLevel3 | FpSpread | Level3 | Wijmo FlexGrid | |
| spdLevel4 | FpSpread | Level4 | Wijmo FlexGrid | |
| spdLevel5 | FpSpread | Level5 | Wijmo FlexGrid | |
| splitContainer1~3, panel1~6 | SplitContainer, Panel | 없음 | 분할 레이아웃 | 2장 참조 |

## 2. 화면 배치

### 2-1. Master 본

| 컨테이너 | Orientation | Size | SplitterDistance | 분할 |
|---|---|---|---:|---|
| splitContainer1 | Horizontal(상/하) | 1285x558 | 271 | 상 271(48.6%) / 하 283(panel1 37 + panel2 246) |

| 위치 | 패널 | Dock | 폭 | 비율 | 시트 |
|---|---|---|---:|---:|---|
| 상단 왼쪽 | panel4 | Left | 468 | 36.4% | Level1 |
| 상단 가운데 | panel5 | Left | 454 | 35.3% | Level2 |
| 상단 오른쪽 | panel6 | Fill | 363 | 28.2% | Level3 |
| 하단 위 | panel1 | Top | 1285(높이 37) | 100% | usrLabel1 "Product Group", rgrpSearchLevel |
| 하단 왼쪽 | panel2 | Left | 468 | 36.4% | Level4 |
| 하단 오른쪽 | panel3 | Fill | 817 | 63.6% | Level5 |

### 2-2. Report 본

| 컨테이너 | 부모 | Orientation | Size | SplitterDistance | 분할 |
|---|---|---|---|---:|---|
| splitContainer1 | this | Horizontal(상/하) | 1836x840 | 410 | 상 410(48.8%) / 하 424(Level5) |
| splitContainer2 | splitContainer1.Panel1 | 미지정(좌/우) | 1027x410, Dock Left | 315 | Level1 315 / Level2 706 |
| splitContainer3 | splitContainer1.Panel1 | 미지정(좌/우) | 809x410, Dock Fill | 285 | Level3 285 / Level4 520 |

| 위치 | 시트 | 폭 | 전체 폭 1836 대비 |
|---:|---|---:|---:|
| 상단 1 | Level1 | 315 | 17.2% |
| 상단 2 | Level2 | 706 | 38.5% |
| 상단 3 | Level3 | 285 | 15.5% |
| 상단 4 | Level4 | 520 | 28.3% |
| 하단 | Level5 | 1836 | 100% |

- splitContainer2, 3 Orientation 은 props.csv 에 없음. WinForms 기본값 Vertical 로 좌/우 분할임

## 3. 시트별 Grid 컬럼

- 메타 규칙: 없음(PROGRAM_ID 메타 행 0건, 코드 하드코딩 전용)
- 표시 Y/N = AddTextColumn, AddComboColumn 의 bVisible
- division별 표시 차이 없음(grid_effective 14개 division 같은 값)
- R 칸 '확인 필요' = grid_code.csv 잘림

### 3-1. Level1

| 필드 | 헤더 M | 헤더 R | 유형 | M 폭/표시 | R 폭/표시 |
|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | 60 / Y | 60 / Y |
| SITE_ID | Site* | Site* | Text | 60 / Y | 60 / Y |
| SITE_NAME | Site Name | Site Name | Text | 110 / Y | 110 / Y |
| DUMMY_YN | Dummy | 없음 | Text | 60 / Y | 없음 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo, Center) | 없음 | 60 / Y |
| SORT_ORDER | SortOrder | SortOrder | Text | 10 / N | 10 / N |

### 3-2. Level2

| 필드 | 헤더 M | 헤더 R | 유형 | M 폭/표시 | R 폭/표시 |
|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | 60 / N | 60 / Y |
| SITE_ID | Site* | Site* | Text | 60 / N | 60 / Y |
| SITE_NAME | Site Name | Site Name | Text | 110 / N | 110 / Y |
| COMPANY_ID | Company* | Company* | Text | 100 / Y | 100 / Y |
| COMPANY_NAME | Company Name | Company Name | Text | 150 / Y | 150 / Y |
| DUMMY_YN | Dummy | 없음 | Text | 60 / Y | 없음 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo, Center) | 없음 | 60 / Y |
| SORT_ORDER | SortOrder | SortOrder | Text | 10 / N | 10 / N |

### 3-3. Level3

| 필드 | 헤더 M | 헤더 R | 유형 | M 폭/표시 | R 폭/표시 |
|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | 60 / N | 60 / Y |
| SITE_ID | Site* | Site* | Text | 60 / N | 60 / Y |
| SITE_NAME | Site Name | Site Name | Text | 110 / N | 110 / Y |
| COMPANY_ID | Company* | Company* | Text | 100 / N | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | 120 / N | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | 60 / Y | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | 120 / Y | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | 60 / Y | 없음 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | 10 / N | 확인 필요 |

### 3-4. Level4

| 필드 | 헤더 M | 헤더 R | 유형 | M 폭/표시 | R 폭/표시 |
|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | 60 / N | 확인 필요 |
| SITE_ID | Site* | Site* | Text | 60 / N | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | 110 / N | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | 100 / N | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | 120 / N | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | 60 / N | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | 120 / N | 확인 필요 |
| FACTORY_ID | Building* | Building* | Text | 130 / Y | 확인 필요 |
| FACTORY_NAME | Building Name | Building Name | Text | 170 / Y | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | 60 / Y | 없음 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | 10 / N | 확인 필요 |

### 3-5. Level5

| 필드 | 헤더 M | 헤더 R | 유형 | M 폭/표시 | R 폭/표시 |
|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | 60 / N | 확인 필요 |
| SITE_ID | Site* | Site* | Text | 60 / N | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | 110 / N | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | 100 / N | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | 120 / N | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | 60 / N | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | 120 / N | 확인 필요 |
| FACTORY_ID | Building* | Building* | Text | 100 / N | 확인 필요 |
| FACTORY_NAME | Building Name | Building Name | Text | 150 / N | 확인 필요 |
| LINE_ID | Line* | Line* | Text | 150 / Y | 확인 필요 |
| LINE_NAME | Line Name | Line Name | Text | 180 / Y | 확인 필요 |
| SHOP_GROUP_ID | Operation Group | 없음 | Text | 120 / Y | 없음 |
| DUMMY_YN | Dummy | 없음 | Text | 60 / Y | 없음 |
| VALID_YN | Valid Y/N* | UseYN* | Combo(YesOrNo, Center) | 100 / Y | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | 10 / N | 확인 필요 |

### 3-6. 헤더 스타일

- 시트마다 ColumnHeader HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" 설정함
- '*' 붙은 헤더(Div*, Site*, Company*, Plant*, Building*, Line*, Valid Y/N*, UseYN*)는 원문 그대로 둠. 필수 입력 검증 코드 위치 확인 필요

## 4. 시트 연결 규칙

| 시트 | 키 컬럼 추가 | 연결 이벤트 | 결과 |
|---|---|---|---|
| Level1 | DIVISION_ID, SITE_ID | SpdLevel1_CellDoubleClick | FindData → SCP0114_GET_CAPA_LINE_MASTER |
| Level2 | + COMPANY_ID | SpdLevel2_CellDoubleClick | FindData → SCP0114_GET_CAPA_LINE_MASTER |
| Level3 | + PLANT_ID | SpdLevel3_CellDoubleClick | FindData → SCP0114_GET_CAPA_LINE_MASTER |
| Level4 | + FACTORY_ID | SpdLevel4_CellDoubleClick | FindData → SCP0114_GET_CAPA_LINE_MASTER |
| Level5 | + LINE_ID | SpdLevel5_CellDoubleClick | 엔드포인트 경로 없음 |

- 하위 레벨 시트는 상위 레벨 키 컬럼을 포함함. Master 본은 상위 키를 숨김
- 더블클릭 시 FindData 에 넘기는 조건 값은 Fact Pack 에 없음. 확인 필요
- Report 본 CellClick(Level1~5) 동작은 엔드포인트 없음. 핸들러 본문 확인 필요
- Master 본 RefreshEnabled(1707~1711) 가 spdLevel1~5 Enabled = true 설정함
