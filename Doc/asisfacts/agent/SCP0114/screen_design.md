# SCP0114 CAPA LineMaster 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0114 |
| 화면명 | "CAPA LineMaster" |
| 도메인 | SCP |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 값 미추출) |
| AS-IS 클래스 | SCP0114_CAPA_LineMaster |
| AS-IS 본 | Master 본, Report 본 2개. 기준 본 확인 필요 |
| 그리드 구성 | HARDCODED. 메타 PROGRAM_ID 행 0건 |
| 시트 | Level1, Level2, Level3, Level4, Level5 |

## 2. 화면 레이아웃

### 2-1. Master 본 분할 트리

```
this "CAPA LineMaster"
+-- usrPanel  Dock Top, 1285x44, HidePanel
|   +-- usrLayoutControl2  Dock Fill, 1285x44
|       +-- Division(LayoutControlItem 209x29) -> cboDivision 161x20
|       +-- emptySpaceItem3 347x29, emptySpaceItem9 113x29, emptySpaceItem8 107x29, emptySpaceItem1 489x29
+-- splitContainer1  Dock Fill, Orientation Horizontal(상/하), 1285x558, SplitterDistance 271
    +-- Panel1 상단 높이 271 (48.6%)
    |   +-- panel4 Dock Left 468x271 -> spdLevel1 / Level1
    |   +-- panel5 Dock Left 454x271 -> spdLevel2 / Level2
    |   +-- panel6 Dock Fill 363x271 -> spdLevel3 / Level3
    +-- Panel2 하단 높이 283 (50.7%)
        +-- panel1 Dock Top 1285x37 -> usrLabel1 "Product Group", rgrpSearchLevel 304x22
        +-- panel2 Dock Left 468x246 -> spdLevel4 / Level4
        +-- panel3 Dock Fill 817x246 -> spdLevel5 / Level5
```

```
+--------------------------------------------------------------------------------+
| 조회조건 usrPanel  [Division: cboDivision]                       [조회][저장]  |
+--------------------------------------------------------------------------------+
| Level1 36.4%             | Level2 35.3%            | Level3 28.2%              |
| spdLevel1                | spdLevel2               | spdLevel3                 |
|                          |                         |                           |
+--------------------------------------------------------------------------------+
| Product Group ( rgrpSearchLevel )                                    높이 37  |
+--------------------------------------------------------------------------------+
| Level4 36.4%             | Level5 63.6%                                        |
| spdLevel4                | spdLevel5                                           |
+--------------------------------------------------------------------------------+
```

- 상단 좌→우 배치는 Level 번호 순으로 적음. Panel1.Controls.Add 순서 미추출이라 확인 필요
- 조회, 저장 버튼은 FindButton, SaveButton 진입점 기준임. 버튼 위치는 프레임워크 공통 영역이며 확인 필요

### 2-2. Report 본 분할 트리

```
this "CAPA LineMaster"
+-- usrPanel  Dock Top, 1836x66, HidePanel
|   +-- usrLayoutControl2  Dock Fill, 1836x66
|       +-- Division(LayoutControlItem 298x36) -> cboDivision 226x26
|       +-- emptySpaceItem3 123x36, emptySpaceItem9 162x36, emptySpaceItem8 153x36, emptySpaceItem1 1070x36
+-- splitContainer1  Dock Fill, Orientation Horizontal(상/하), 1836x840, SplitterDistance 410
    +-- Panel1 상단 높이 410 (48.8%)
    |   +-- splitContainer2  Dock Left, 1027x410, SplitterDistance 315
    |   |   +-- Panel1 -> spdLevel1 315x410 / Level1
    |   |   +-- Panel2 -> spdLevel2 706x410 / Level2
    |   +-- splitContainer3  Dock Fill, 809x410, SplitterDistance 285
    |       +-- Panel1 -> spdLevel3 285x410 / Level3
    |       +-- Panel2 -> spdLevel4 520x410 / Level4
    +-- Panel2 하단 높이 424 (50.5%)
        +-- spdLevel5 1836x424 / Level5
```

```
+--------------------------------------------------------------------------------+
| 조회조건 usrPanel  [Division: cboDivision]                       [조회][저장]  |
+--------------------------------------------------------------------------------+
| Level1 17.2% | Level2 38.5%               | Level3 15.5% | Level4 28.3%        |
| spdLevel1    | spdLevel2                  | spdLevel3    | spdLevel4           |
+--------------------------------------------------------------------------------+
| Level5 100%                                                                    |
| spdLevel5                                                                      |
+--------------------------------------------------------------------------------+
```

- splitContainer2, splitContainer3 Orientation 은 props.csv 에 없음. WinForms 기본값 Vertical(좌/우) 적용함
- 비율은 전체 폭 1836 기준임
- Report 본에 usrLabel1, rgrpSearchLevel 없음

### 2-3. 영역

| 영역 | Master | Report |
|---|---|---|
| 조회조건 | usrPanel(cboDivision), panel1(rgrpSearchLevel) | usrPanel(cboDivision) |
| 버튼 | FindButton, SaveButton | FindButton, SaveButton |
| 그리드 | spdLevel1~spdLevel5 | spdLevel1~spdLevel5 |
| 팝업 | 없음 | 없음 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 | 본 |
|---|---|---|---|---|---|---|---|
| this | Form | "CAPA LineMaster" | 없음 | 없음 | Form_Load | 화면 타이틀 | Master, Report |
| usrPanel | UsrConditionPanel | Text 없음 | Dock Top, HidePanel | 없음 | 없음 | 조회조건 패널 | Master, Report |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 없음 | 없음 | 조회조건 배치 영역 | Master, Report |
| Division | LayoutControlItem | Text 미추출 | Control = this.cboDivision | 없음 | 없음 | 조회조건 라벨 | Master, Report |
| cboDivision | UsrCombo | Text 없음 | 미추출 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox 또는 MultiSelect, 다중 선택 확인 필요 | Master, Report |
| usrLabel1 | UsrLabel | "Product Group" | 없음 | 없음 | 없음 | 라벨 | Master |
| rgrpSearchLevel | RadioGroup | Text 없음 | 항목, 기본값 미추출 | 확인 필요 | rgrpSearchLevel_SelectedIndexChanged | 라디오 그룹 | Master |
| spdLevel1 | FpSpread | Text 없음 | 시트 Level1 | 없음 | SpdLevel1_CellDoubleClick, spdAssign_Change, spdLevel1_ClipboardPasted, spdLevel1_CellClick, spdLevel1_ComboSelChange, spdAssign_ComboSelChange | Wijmo FlexGrid | Master, Report |
| spdLevel1_Sheet1 | SheetView | Text 없음 | Designer 기본 시트 | 없음 | 없음 | FlexGrid 컬럼 정의 | Master, Report |
| spdLevel2 | FpSpread | Text 없음 | 시트 Level2 | 없음 | SpdLevel2_CellDoubleClick, spdAssign_Change, spdLevel2_ClipboardPasted, spdLevel2_CellClick, spdLevel2_ComboSelChange, spdAssign_ComboSelChange | Wijmo FlexGrid | Master, Report |
| spdLevel2_Sheet1 | SheetView | Text 없음 | Designer 기본 시트 | 없음 | 없음 | FlexGrid 컬럼 정의 | Master, Report |
| spdLevel3 | FpSpread | Text 없음 | 시트 Level3 | 없음 | SpdLevel3_CellDoubleClick, spdAssign_Change, spdLevel3_ClipboardPasted, spdLevel3_CellClick, spdAssign_ComboSelChange | Wijmo FlexGrid | Master, Report |
| spdLevel3_Sheet1 | SheetView | Text 없음 | Designer 기본 시트 | 없음 | 없음 | FlexGrid 컬럼 정의 | Master, Report |
| spdLevel4 | FpSpread | Text 없음 | 시트 Level4 | 없음 | SpdLevel4_CellDoubleClick, spdAssign_Change, spdLevel4_ClipboardPasted, spdLevel4_CellClick, spdAssign_ComboSelChange | Wijmo FlexGrid | Master, Report |
| spdLevel4_Sheet1 | SheetView | Text 없음 | Designer 기본 시트 | 없음 | 없음 | FlexGrid 컬럼 정의 | Master, Report |
| spdLevel5 | FpSpread | Text 없음 | 시트 Level5 | 없음 | SpdLevel5_CellDoubleClick, spdAssign_Change, spdLevel5_ClipboardPasted, spdLevel5_CellClick, spdAssign_ComboSelChange | Wijmo FlexGrid | Master, Report |
| spdLevel5_Sheet1 | SheetView | Text 없음 | Designer 기본 시트 | 없음 | 없음 | FlexGrid 컬럼 정의 | Master, Report |
| emptySpaceItem1, emptySpaceItem3, emptySpaceItem8, emptySpaceItem9 | EmptySpaceItem | emptySpaceItem3, emptySpaceItem9 = "emptySpaceItem2" | 없음 | 없음 | 없음 | 여백 | Master, Report |
| splitContainer1, splitContainer2, splitContainer3, panel1~panel6 | SplitContainer, Panel | Text 없음 | §2 참조 | 없음 | 없음 | 분할 레이아웃 | §2 참조 |

- 연결 이벤트 열은 본별 배선을 합친 값임. 본별 존재는 §5 액션 명세 참조
- CreateSpread 의 AddSheet 가 spdLevel1~spdLevel5 에 Level1~Level5 시트를 추가함(Master 206~219, Report 194~207). spdLevel1_Sheet1 등 Designer 기본 시트 사용 여부 확인 필요
- Master RefreshEnabled 1707~1711줄이 spdLevel1~spdLevel5 Enabled = true 설정함

## 4. 그리드 명세

- 출처: 전 컬럼 HARDCODED. META 행 0건
- division별 표시: 14개 division 차이 없음
- 편집 가능 여부: Locked 설정 미추출. 확인 필요
- 헤더 스타일: 시트마다 ColumnHeader HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" 설정함
- 폭/표시 값은 1차 분석서 기준임. Report Level3~Level5 일부 값은 grid_code.csv 잘림으로 확인 필요

### 4-1. Level1 (spdLevel1)

| 컬럼 | 헤더 Master | 헤더 Report | 타입 | 출처 | Master 폭/표시 | Report 폭/표시 | 줄 M/R | division별 표시 | 편집 |
|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | HARDCODED | 60 / Y | 60 / Y | 244 / 229 | 차이 없음 | 확인 필요 |
| SITE_ID | Site* | Site* | Text | HARDCODED | 60 / Y | 60 / Y | 245 / 230 | 차이 없음 | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | HARDCODED | 110 / Y | 110 / Y | 246 / 231 | 차이 없음 | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | HARDCODED | 60 / Y | 없음 | 247 / 없음 | 차이 없음 | 확인 필요 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | HARDCODED | 없음 | 60 / Y | 없음 / 232 | 차이 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | HARDCODED | 10 / N | 10 / N | 248 / 233 | 차이 없음 | 확인 필요 |

### 4-2. Level2 (spdLevel2)

| 컬럼 | 헤더 Master | 헤더 Report | 타입 | 출처 | Master 폭/표시 | Report 폭/표시 | 줄 M/R | division별 표시 | 편집 |
|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | HARDCODED | 60 / N | 60 / Y | 261 / 246 | 차이 없음 | 확인 필요 |
| SITE_ID | Site* | Site* | Text | HARDCODED | 60 / N | 60 / Y | 262 / 247 | 차이 없음 | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | HARDCODED | 110 / N | 110 / Y | 263 / 248 | 차이 없음 | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | HARDCODED | 100 / Y | 100 / Y | 264 / 249 | 차이 없음 | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | HARDCODED | 150 / Y | 150 / Y | 265 / 250 | 차이 없음 | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | HARDCODED | 60 / Y | 없음 | 266 / 없음 | 차이 없음 | 확인 필요 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | HARDCODED | 없음 | 60 / Y | 없음 / 251 | 차이 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | HARDCODED | 10 / N | 10 / N | 267 / 252 | 차이 없음 | 확인 필요 |

### 4-3. Level3 (spdLevel3)

| 컬럼 | 헤더 Master | 헤더 Report | 타입 | 출처 | Master 폭/표시 | Report 폭/표시 | 줄 M/R | division별 표시 | 편집 |
|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | HARDCODED | 60 / N | 60 / Y | 279 / 264 | 차이 없음 | 확인 필요 |
| SITE_ID | Site* | Site* | Text | HARDCODED | 60 / N | 60 / Y | 280 / 265 | 차이 없음 | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | HARDCODED | 110 / N | 110 / Y | 281 / 266 | 차이 없음 | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | HARDCODED | 100 / N | 확인 필요 | 282 / 267 | 차이 없음 | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | HARDCODED | 120 / N | 확인 필요 | 283 / 268 | 차이 없음 | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | HARDCODED | 60 / Y | 확인 필요 | 284 / 269 | 차이 없음 | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | HARDCODED | 120 / Y | 확인 필요 | 285 / 270 | 차이 없음 | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | HARDCODED | 60 / Y | 없음 | 286 / 없음 | 차이 없음 | 확인 필요 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | HARDCODED | 없음 | 확인 필요 | 없음 / 271 | 차이 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | HARDCODED | 10 / N | 확인 필요 | 287 / 272 | 차이 없음 | 확인 필요 |

### 4-4. Level4 (spdLevel4)

| 컬럼 | 헤더 Master | 헤더 Report | 타입 | 출처 | Master 폭/표시 | Report 폭/표시 | 줄 M/R | division별 표시 | 편집 |
|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | HARDCODED | 60 / N | 확인 필요 | 299 / 284 | 차이 없음 | 확인 필요 |
| SITE_ID | Site* | Site* | Text | HARDCODED | 60 / N | 확인 필요 | 300 / 285 | 차이 없음 | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | HARDCODED | 110 / N | 확인 필요 | 301 / 286 | 차이 없음 | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | HARDCODED | 100 / N | 확인 필요 | 302 / 287 | 차이 없음 | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | HARDCODED | 120 / N | 확인 필요 | 303 / 288 | 차이 없음 | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | HARDCODED | 60 / N | 확인 필요 | 304 / 289 | 차이 없음 | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | HARDCODED | 120 / N | 확인 필요 | 305 / 290 | 차이 없음 | 확인 필요 |
| FACTORY_ID | Building* | Building* | Text | HARDCODED | 130 / Y | 확인 필요 | 306 / 291 | 차이 없음 | 확인 필요 |
| FACTORY_NAME | Building Name | Building Name | Text | HARDCODED | 170 / Y | 확인 필요 | 307 / 292 | 차이 없음 | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | HARDCODED | 60 / Y | 없음 | 308 / 없음 | 차이 없음 | 확인 필요 |
| VALID_YN | 없음 | UseYN* | Combo(YesOrNo) | HARDCODED | 없음 | 확인 필요 | 없음 / 293 | 차이 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | HARDCODED | 10 / N | 확인 필요 | 309 / 294 | 차이 없음 | 확인 필요 |

### 4-5. Level5 (spdLevel5)

| 컬럼 | 헤더 Master | 헤더 Report | 타입 | 출처 | Master 폭/표시 | Report 폭/표시 | 줄 M/R | division별 표시 | 편집 |
|---|---|---|---|---|---|---|---|---|---|
| DIVISION_ID | Div* | Div* | Text | HARDCODED | 60 / N | 확인 필요 | 321 / 306 | 차이 없음 | 확인 필요 |
| SITE_ID | Site* | Site* | Text | HARDCODED | 60 / N | 확인 필요 | 322 / 307 | 차이 없음 | 확인 필요 |
| SITE_NAME | Site Name | Site Name | Text | HARDCODED | 110 / N | 확인 필요 | 323 / 308 | 차이 없음 | 확인 필요 |
| COMPANY_ID | Company* | Company* | Text | HARDCODED | 100 / N | 확인 필요 | 324 / 309 | 차이 없음 | 확인 필요 |
| COMPANY_NAME | Company Name | Company Name | Text | HARDCODED | 120 / N | 확인 필요 | 325 / 310 | 차이 없음 | 확인 필요 |
| PLANT_ID | Plant* | Plant* | Text | HARDCODED | 60 / N | 확인 필요 | 326 / 311 | 차이 없음 | 확인 필요 |
| PLANT_NAME | Plant Name | Plant Name | Text | HARDCODED | 120 / N | 확인 필요 | 327 / 312 | 차이 없음 | 확인 필요 |
| FACTORY_ID | Building* | Building* | Text | HARDCODED | 100 / N | 확인 필요 | 328 / 313 | 차이 없음 | 확인 필요 |
| FACTORY_NAME | Building Name | Building Name | Text | HARDCODED | 150 / N | 확인 필요 | 329 / 314 | 차이 없음 | 확인 필요 |
| LINE_ID | Line* | Line* | Text | HARDCODED | 150 / Y | 확인 필요 | 330 / 315 | 차이 없음 | 확인 필요 |
| LINE_NAME | Line Name | Line Name | Text | HARDCODED | 180 / Y | 확인 필요 | 331 / 316 | 차이 없음 | 확인 필요 |
| SHOP_GROUP_ID | Operation Group | 없음 | Text | HARDCODED | 120 / Y | 없음 | 332 / 없음 | 차이 없음 | 확인 필요 |
| DUMMY_YN | Dummy | 없음 | Text | HARDCODED | 60 / Y | 없음 | 333 / 없음 | 차이 없음 | 확인 필요 |
| VALID_YN | Valid Y/N* | UseYN* | Combo(YesOrNo) | HARDCODED | 100 / Y | 확인 필요 | 334 / 317 | 차이 없음 | 확인 필요 |
| SORT_ORDER | SortOrder | SortOrder | Text | HARDCODED | 10 / N | 확인 필요 | 335 / 318 | 차이 없음 | 확인 필요 |

### 4-6. 시트별 컬럼 수

| 시트 | Master | Report |
|---|---:|---:|
| Level1 | 5 | 5 |
| Level2 | 7 | 7 |
| Level3 | 9 | 9 |
| Level4 | 11 | 11 |
| Level5 | 15 | 13 |

- grid_effective.csv 의 시트별 15 (?15) 값은 level 분기를 시트로 연결하지 못해 Level1~Level5 컬럼을 합친 수임. 위 표 기준으로 설계함

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 | 본 |
|---|---|---|---|---|---|
| 화면 열기 | Form_Load | CreateSpread, InitSpread 로 Level1~Level5 구성함 | 없음 | 그리드 5개 컬럼 표시 | Master, Report |
| 화면 생성 | dtYesOrNo 필드 | Data.Common → Data.CallBizData | biz:CommonData.YesOrNo | VALID_YN 콤보 목록 | Master 89, Report 88 |
| 조회 버튼 | FindButton | FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 조회 결과 그리드 표시. 대상 시트 확인 필요 | Master 729, Report 442 |
| 저장 버튼 | SaveButton | SaveData → FindData | SCP.SCP0114_SAVE_CAPA_LINE_MASTER, SCP.SCP0114_GET_CAPA_LINE_MASTER | 저장 후 재조회 | Master 908 |
| 저장 버튼 | SaveButton | SaveData → FindData | SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo, SCP.SCP0114_GET_CAPA_LINE_MASTER | 메뉴 정보 변경 후 재조회. 화면 저장 여부 확인 필요 | Report 578~580 |
| Division 변경 | cboDivision_SelectedIndexChanged | GetCheckedListValue(CODE) → FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master 1839, Report 1507 |
| Product Group 변경 | rgrpSearchLevel_SelectedIndexChanged | GetCheckedListValue(CODE) → FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master 1849 |
| Level1 더블클릭 | SpdLevel1_CellDoubleClick | FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master, Report |
| Level2 더블클릭 | SpdLevel2_CellDoubleClick | FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master, Report |
| Level3 더블클릭 | SpdLevel3_CellDoubleClick | FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master, Report |
| Level4 더블클릭 | SpdLevel4_CellDoubleClick | FindData | SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회 | Master, Report |
| Level5 더블클릭 | SpdLevel5_CellDoubleClick | 본문 미추출 | 없음 | 확인 필요 | Master, Report |
| 셀 변경 | spdAssign_Change | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level1 붙여넣기 | spdLevel1_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level2 붙여넣기 | spdLevel2_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level3 붙여넣기 | spdLevel3_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level4 붙여넣기 | spdLevel4_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level5 붙여넣기 | spdLevel5_ClipboardPasted | 본문 미추출 | 없음 | 확인 필요 | Master |
| Level1 셀 클릭 | spdLevel1_CellClick | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level2 셀 클릭 | spdLevel2_CellClick | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level3 셀 클릭 | spdLevel3_CellClick | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level4 셀 클릭 | spdLevel4_CellClick | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level5 셀 클릭 | spdLevel5_CellClick | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level1 콤보 선택 | spdLevel1_ComboSelChange | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level2 콤보 선택 | spdLevel2_ComboSelChange | 본문 미추출 | 없음 | 확인 필요 | Report |
| Level1~Level5 콤보 선택 | spdAssign_ComboSelChange | 1305줄에서 _defaultDataModel.Changed 배선함 | 없음 | 확인 필요 | Report |
| 데이터 모델 변경 | _defaultDataModel_Changed | dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽음 | 없음 | 확인 필요 | Report |

- spdLevel1, spdLevel2 ComboSelChange 에 핸들러 2개 배선됨(spdLevelN_ComboSelChange, spdAssign_ComboSelChange)
- 엔드포인트 이름은 업무분석서 §5, 단위테스트 근거 열과 같음

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 입력 | 헤더 '*' 컬럼: DIVISION_ID, SITE_ID, COMPANY_ID, PLANT_ID, FACTORY_ID, LINE_ID, VALID_YN. 검증 코드 위치 확인 필요 |
| 메시지 원문 | Fact Pack 에 메시지 원문 없음. 확인 필요 |
| 빈 결과 처리 | 미추출 |
| 오류 처리 | 미추출 |

## 7. 권한

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| dbo.TB_FX_GroupMenuAuth | 3 | C/R/U/D 값 미추출 |
| dbo.TB_FX_MenuItemInfo | 1 | 컬럼 값 미추출 |
| dbo.TB_FX_ProgramInfo | 1 | 연결 어셈블리 미추출 |

- 버튼 진입점: FindButton(R), SaveButton(C/U). 삭제 버튼 진입점 없음
- 권한별 버튼 활성 규칙 미추출

## 8. To-Be 전환 메모

| 대상 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread 5개, InitSpread level 분기 하드코딩 | Wijmo FlexGrid 5개. 컬럼은 §4 표 기준. 기준 본 결정 뒤 DUMMY_YN, SHOP_GROUP_ID, VALID_YN 포함 범위 확정함 |
| VALID_YN 콤보 | AddComboColumn + dtYesOrNo | FlexGrid DataMap + 공통코드 YesOrNo |
| 조회조건 | UsrCombo GetCheckedListValue | Wijmo ComboBox 또는 MultiSelect. 다중 선택 여부 확인 뒤 결정함 |
| 레이아웃 | SplitContainer 분할 | §2 비율 기준 분할 영역 |
| 조회 SP | SCP0114_GET_CAPA_LINE_MASTER (MSSQL) | Oracle 19c 변환. 결과셋 수와 레벨별 API 분리 여부는 SP 결과셋 확인 뒤 정함 |
| 저장 SP | SCP0114_SAVE_CAPA_LINE_MASTER, SP_EXECUTESQL 동적 SQL | Oracle EXECUTE IMMEDIATE 또는 정적 SQL 로 바꿈. SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 대응 함수 확인 필요 |
| 로그 | PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | Oracle 로그 프로시저 대응 확인 필요 |
| 메뉴 SP | UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo (Report) | 화면 기능 여부 확인 전까지 설계 대상에서 보류함 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 기준 본(Master, Report) 선택 |
| 2 | Report SaveButton 메뉴 SP 호출 성격 |
| 3 | Division 라벨 원문, cboDivision 다중 선택 여부 |
| 4 | rgrpSearchLevel 항목, 기본값 |
| 5 | 더블클릭 재조회 조건 값, SpdLevel5_CellDoubleClick 동작 |
| 6 | Report Level3~Level5 컬럼 폭, 표시 |
| 7 | 컬럼 편집 가능 여부 |
| 8 | 상단 그리드 좌→우 배치 순서 |
| 9 | 메시지 원문 |
