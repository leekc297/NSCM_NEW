=== FILE: analysis.md ===
# SCP0114 CAPA LineMaster AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0114 |
| 도메인 | SCP |
| 클래스 | SCP0114_CAPA_LineMaster |
| 폼 Text | "CAPA LineMaster" |
| Grid 구성 방식 | HARDCODED (+코드 표시/라벨 변경) |
| 시트 | Level1, Level2, Level3, Level4, Level5 |
| 메타 Grid 정의 | 없음(PROGRAM_ID 행 0건) |

### 1-1. 파일 구성

| 구분 | 본 | 파일 | 줄수 |
|---|---|---|---:|
| current | Master 본 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0114_CAPA_LineMaster\SCP0114_CAPA_LineMaster.cs | 1934 |
| current | Master 본 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0114_CAPA_LineMaster\SCP0114_CAPA_LineMaster.Designer.cs | 689 |
| current | Master 본 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0114_CAPA_LineMaster\Properties\AssemblyInfo.cs | 37 |
| current | Report 본 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0114_CAPA_LineMaster\SCP0114_CAPA_LineMaster.cs | 1562 |
| current | Report 본 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0114_CAPA_LineMaster\SCP0114_CAPA_LineMaster.Designer.cs | 608 |
| current | Report 본 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0114_CAPA_LineMaster\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | Fact Pack 에 행 없음 | |
| legacy | 없음 | Fact Pack CSV 에 행 없음 | |

- csproj 2개(Master\SCP0114_CAPA_LineMaster.csproj, Report\SCP0114_CAPA_LineMaster.csproj) .sln 미등록, 둘 다 current 로 취급함
- 두 본의 클래스명 같음. 메뉴(TB_FX_ProgramInfo 1행)에 연결된 본은 확인 필요

## 2. 기능 흐름

### 2-1. Master 본

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| button:SaveButton | SaveButton > SaveData | 908 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER | MATCH | SCP0114_SAVE_CAPA_LINE_MASTER |
| button:SaveButton | SaveButton > SaveData > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:spdLevel1.CellDoubleClick | SpdLevel1_CellDoubleClick > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:spdLevel2.CellDoubleClick | SpdLevel2_CellDoubleClick > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:spdLevel3.CellDoubleClick | SpdLevel3_CellDoubleClick > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:spdLevel4.CellDoubleClick | SpdLevel4_CellDoubleClick > FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| 진입점 미연결 | <field:dtYesOrNo> | 89 | biz:CommonData.YesOrNo | BIZ_MATCH | 없음 |

### 2-2. Report 본

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| button:SaveButton | SaveButton > SaveData | 578 | SystemManager.UP_FX_SaveMenuItemInfo | MATCH | UP_FX_SaveMenuItemInfo |
| button:SaveButton | SaveButton > SaveData | 579 | SystemManager.UP_FX_DeleteMenuItemInfo | MATCH | UP_FX_DeleteMenuItemInfo |
| button:SaveButton | SaveButton > SaveData | 580 | SystemManager.UP_FX_SaveMenuItemInfo | MATCH | UP_FX_SaveMenuItemInfo |
| button:SaveButton | SaveButton > SaveData > FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:rgrpSearchLevel.SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged > FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| event:spdLevel1~4.CellDoubleClick | SpdLevel1~4_CellDoubleClick > FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | SCP0114_GET_CAPA_LINE_MASTER |
| 진입점 미연결 | <field:dtYesOrNo> | 88 | biz:CommonData.YesOrNo | BIZ_MATCH | 없음 |

- Report 본 rgrpSearchLevel 진입점은 flow.csv 에만 있음. Report 본 controls.csv 에 rgrpSearchLevel 없고 events.csv 배선 없음. 확인 필요
- Report 본 SaveData 에 SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 없음
- SpdLevel5_CellDoubleClick 은 두 본에서 배선됨. 엔드포인트 경로 없음

### 2-3. 주석 처리된 호출

| 본 | 줄 | 값 | 상태 |
|---|---:|---|---|
| Master | 1117 | 없음 | 주석 처리됨(commented:EMPTY) |
| Master | 1129 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER | 주석 처리됨 |
| Master | 1130 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER | 주석 처리됨 |
| Master | 1131 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER | 주석 처리됨 |

- 현행 기능 집계에서 제외함

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 본, 줄 | SP | 참조 테이블 |
|---|---|---:|---|---|---|
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 | Master 89, Report 88 | 없음(Data.Common → Data.CallBizData) | 확인 필요 |
| SCP.SCP0114_GET_CAPA_LINE_MASTER | MATCH | 2 | Master 729, Report 442 | SCP0114_GET_CAPA_LINE_MASTER | SELECT SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE |
| SCP.SCP0114_SAVE_CAPA_LINE_MASTER | MATCH | 1 | Master 908 | SCP0114_SAVE_CAPA_LINE_MASTER | INSERT, UPDATE SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE / INSERT SCM_SYS_LOG_BATCH / SELECT SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE |
| SystemManager.UP_FX_SaveMenuItemInfo | MATCH | 2 | Report 578, 580 | UP_FX_SaveMenuItemInfo | SELECT, MERGE TB_FX_MENUITEMINFO |
| SystemManager.UP_FX_DeleteMenuItemInfo | MATCH | 1 | Report 579 | UP_FX_DeleteMenuItemInfo | DELETE TB_FX_MENUTITLEINFO, TB_FX_MENUITEMINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION, TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION |

- SCP0114_SAVE_CAPA_LINE_MASTER 내부 EXEC: PR_SCM_SYS_LOG_BATCH, SP_EXECUTESQL, PR_SCM_SYS_LOG_BATCH_CALL_TRAN
- SCP0114_SAVE_CAPA_LINE_MASTER 내부 REF: FN_MULTY_TIME, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, FN_WEEKOFDAY_DATE
- Report 본 578~580 줄 site_kind 는 prop 임. 화면 저장 기능인지 확인 필요

## 4. 이벤트 배선

### 4-1. Master 본 (18건)

| 대상 | 이벤트 | 핸들러 | 줄 |
|---|---|---|---:|
| this | Load | Form_Load | 147 |
| spdLevel1 | CellDoubleClick | SpdLevel1_CellDoubleClick | 149 |
| spdLevel2 | CellDoubleClick | SpdLevel2_CellDoubleClick | 150 |
| spdLevel3 | CellDoubleClick | SpdLevel3_CellDoubleClick | 151 |
| spdLevel4 | CellDoubleClick | SpdLevel4_CellDoubleClick | 152 |
| spdLevel5 | CellDoubleClick | SpdLevel5_CellDoubleClick | 153 |
| spdLevel1~5 | Change | spdAssign_Change | 155~159 |
| cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | 161 |
| rgrpSearchLevel | SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged | 162 |
| spdLevel1 | ClipboardPasted | spdLevel1_ClipboardPasted | 163 |
| spdLevel2 | ClipboardPasted | spdLevel2_ClipboardPasted | 164 |
| spdLevel3 | ClipboardPasted | spdLevel3_ClipboardPasted | 165 |
| spdLevel4 | ClipboardPasted | spdLevel4_ClipboardPasted | 166 |
| spdLevel5 | ClipboardPasted | spdLevel5_ClipboardPasted | 167 |

### 4-2. Report 본 (20건)

| 대상 | 이벤트 | 핸들러 | 줄 |
|---|---|---|---:|
| this | Load | Form_Load | 138 |
| spdLevel1 | CellClick | spdLevel1_CellClick | 139 |
| spdLevel2 | CellClick | spdLevel2_CellClick | 140 |
| spdLevel3 | CellClick | spdLevel3_CellClick | 141 |
| spdLevel4 | CellClick | spdLevel4_CellClick | 142 |
| spdLevel5 | CellClick | spdLevel5_CellClick | 143 |
| spdLevel1 | ComboSelChange | spdLevel1_ComboSelChange | 144 |
| spdLevel2 | ComboSelChange | spdLevel2_ComboSelChange | 145 |
| spdLevel1~5 | CellDoubleClick | SpdLevel1_CellDoubleClick ~ SpdLevel5_CellDoubleClick | 147~151 |
| spdLevel1~5 | ComboSelChange | spdAssign_ComboSelChange | 153~157 |
| cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | 159 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | spdAssign_ComboSelChange 1305 |

- spdLevel1, spdLevel2 ComboSelChange 에 핸들러 2개 배선됨(spdLevelN_ComboSelChange, spdAssign_ComboSelChange)
- _defaultDataModel_Changed 는 spdAssign_ComboSelChange 안에서 배선됨. dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽음(1351~1494 줄)

### 4-3. 핸들러 23개 본별 존재

| 핸들러 | Master | Report |
|---|---|---|
| Form_Load | O | O |
| SpdLevel1_CellDoubleClick | O | O |
| SpdLevel2_CellDoubleClick | O | O |
| SpdLevel3_CellDoubleClick | O | O |
| SpdLevel4_CellDoubleClick | O | O |
| SpdLevel5_CellDoubleClick | O | O |
| spdAssign_Change | O | X |
| cboDivision_SelectedIndexChanged | O | O |
| rgrpSearchLevel_SelectedIndexChanged | O | X |
| spdLevel1_ClipboardPasted | O | X |
| spdLevel2_ClipboardPasted | O | X |
| spdLevel3_ClipboardPasted | O | X |
| spdLevel4_ClipboardPasted | O | X |
| spdLevel5_ClipboardPasted | O | X |
| spdLevel1_CellClick | X | O |
| spdLevel2_CellClick | X | O |
| spdLevel3_CellClick | X | O |
| spdLevel4_CellClick | X | O |
| spdLevel5_CellClick | X | O |
| spdLevel1_ComboSelChange | X | O |
| spdLevel2_ComboSelChange | X | O |
| spdAssign_ComboSelChange | X | O |
| _defaultDataModel_Changed | X | O |

## 5. Grid 구성 방식

- 구성 방식: HARDCODED (+코드 표시/라벨 변경)
- CreateSpread 가 AddSheet 로 Level1~Level5 시트 생성함(Master 206~219, Report 194~207 줄). 인자 1 ¦ 1 ¦ 30 동일함
- InitSpread 가 if(level == 1~5) 분기로 AddTextColumn, AddComboColumn 호출함
- 표시/라벨 변경 = Designer InitializeComponent 의 ColumnHeader 스타일 설정(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General). 시트당 4건, 본당 20건
- 메타(PROGRAM_ID 행) 없음. 컬럼은 코드 하드코딩 전용임

### 5-1. 레벨별 컬럼 수

| 시트 | Master | Report |
|---|---:|---:|
| Level1 | 5 | 5 |
| Level2 | 7 | 7 |
| Level3 | 9 | 9 |
| Level4 | 11 | 11 |
| Level5 | 15 | 13 |

### 5-2. 본별 차이

| 항목 | Master | Report |
|---|---|---|
| DUMMY_YN(Dummy) | Level1~5 표시 | 없음 |
| VALID_YN 콤보 | Level5 만, 헤더 "Valid Y/N*", 폭 100 | Level1~5, 헤더 "UseYN*", 폭 60 |
| SHOP_GROUP_ID(Operation Group) | Level5 표시 | 없음 |
| 상위 레벨 키 컬럼 | Level2~5 에서 숨김(bVisible false) | Level2 표시, Level3 Div*, Site*, Site Name 표시. 나머지 확인 필요 |

### 5-3. division별 차이

- InitSpread 분기 조건은 level 비교만 있음. division 변수 비교 분기 없음
- grid_effective 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 값이 시트마다 15 (?15) 로 같음
- 15 는 level 분기를 시트로 연결하지 못해 Level1~5 컬럼을 합친 수임(COMPANY_ID, COMPANY_NAME, DIVISION_ID, DUMMY_YN, FACTORY_ID, FACTORY_NAME, LINE_ID, LINE_NAME, PLANT_ID, PLANT_NAME, SHOP_GROUP_ID, SITE_ID, SITE_NAME, SORT_ORDER, VALID_YN)
- 시트별 실제 컬럼은 5-1 표 기준임
- 판단불가(?) 6440건은 정적평가 미지원식임

## 6. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 메뉴 연결 본 | Master 본, Report 본 중 TB_FX_ProgramInfo 1행이 가리키는 어셈블리 확인 필요 |
| 2 | Report SaveData 578~580 | UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo 호출이 화면 저장인지 프레임워크 속성 해석 결과인지 확인 필요 |
| 3 | Report 저장 | SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 없음. Report 본 저장 대상 확인 필요 |
| 4 | SaveButton → PersonalSettingPopup.SaveData | 4-2 메타 소비 표 연결(Master SaveButton 671, Report 388)은 메서드명 일치 결과임. 화면 SaveData 와 구분 확인 필요 |
| 5 | Report rgrpSearchLevel | flow.csv 에만 진입점 있음. 컨트롤, 배선 없음 |
| 6 | SpdLevel5_CellDoubleClick | 엔드포인트 경로 없음. 동작 확인 필요 |
| 7 | Division 라벨 | LayoutControlItem Division 의 Text 미추출 |
| 8 | rgrpSearchLevel 항목 | 라디오 항목 값, 기본값 미추출. 옆 라벨 usrLabel1 Text "Product Group" |
| 9 | cboDivision 선택 방식 | GetCheckedListValue(CODE) 호출 있음(Master FindButton 348, cboDivision_SelectedIndexChanged 1839, rgrpSearchLevel_SelectedIndexChanged 1849 / Report FindButton 331, cboDivision_SelectedIndexChanged 1507). 다중 선택 여부 확인 필요 |
| 10 | SetSpreadNameToCode | CODE, NAME 읽음(Master 1533~1572, Report 821~860). 원본 DataTable 확인 필요 |
| 11 | InsertRow | SORT_ORDER 읽음(Master 1212, Report 724). 진입 버튼 확인 필요 |
| 12 | spdAssign_Change, ClipboardPasted, CellClick | 핸들러 본문 동작 Fact Pack 에 없음 |
| 13 | Report Level3~5 폭, 표시 | grid_code.csv 잘림. Fact Pack CSV 원본 확인 필요 |
| 14 | YesOrNo 공통코드 원천 테이블 | Data.CallBizData 대상 테이블 미추출 |

=== FILE: source_links.md ===
# SCP0114 소스 링크

- 경로 기준: AS-IS 소스 루트(GSCM)
- M = 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/
- R = 06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:89](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L89) | <field:dtYesOrNo> | 89 | biz:CommonData.YesOrNo (Data.Common Type.YesOrNo) |
| [M/SCP0114_CAPA_LineMaster.cs:729](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L729) | FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:908](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L908) | SaveData | 908 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [R/SCP0114_CAPA_LineMaster.cs:88](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L88) | <field:dtYesOrNo> | 88 | biz:CommonData.YesOrNo |
| [R/SCP0114_CAPA_LineMaster.cs:442](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L442) | FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| [R/SCP0114_CAPA_LineMaster.cs:578](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L578) | SaveData | 578 | SystemManager.UP_FX_SaveMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:579](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L579) | SaveData | 579 | SystemManager.UP_FX_DeleteMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:580](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L580) | SaveData | 580 | SystemManager.UP_FX_SaveMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:581](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L581) | SaveData | 581 | FPExtensions.GetChanges (ROW_ID) |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:1117](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1117) | 1117 | 주석 처리됨, 값 없음 |
| [M/SCP0114_CAPA_LineMaster.cs:1129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1129) | 1129 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:1130](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1130) | 1130 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:1131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1131) | 1131 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |

## 3. 진입점, 조회조건 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:348](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L348) | FindButton | 348 | GetCheckedListValue (CODE) |
| [M/SCP0114_CAPA_LineMaster.cs:671](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L671) | SaveButton | 671 | SaveData 호출 |
| [M/SCP0114_CAPA_LineMaster.cs:1839](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1839) | cboDivision_SelectedIndexChanged | 1839 | GetCheckedListValue (CODE) |
| [M/SCP0114_CAPA_LineMaster.cs:1849](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1849) | rgrpSearchLevel_SelectedIndexChanged | 1849 | GetCheckedListValue (CODE) |
| [R/SCP0114_CAPA_LineMaster.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L331) | FindButton | 331 | GetCheckedListValue (CODE) |
| [R/SCP0114_CAPA_LineMaster.cs:388](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L388) | SaveButton | 388 | SaveData 호출 |
| [R/SCP0114_CAPA_LineMaster.cs:1507](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1507) | cboDivision_SelectedIndexChanged | 1507 | GetCheckedListValue (CODE) |

## 4. 이벤트 배선

| 파일 | 줄 | 배선 |
|---|---|---|
| [M/SCP0114_CAPA_LineMaster.cs:147](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L147) | 147 | Load += Form_Load |
| [M/SCP0114_CAPA_LineMaster.cs:149](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L149) | 149~153 | spdLevel1~5.CellDoubleClick += SpdLevel1~5_CellDoubleClick |
| [M/SCP0114_CAPA_LineMaster.cs:155](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L155) | 155~159 | spdLevel1~5.Change += spdAssign_Change |
| [M/SCP0114_CAPA_LineMaster.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L161) | 161 | cboDivision.SelectedIndexChanged |
| [M/SCP0114_CAPA_LineMaster.cs:162](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L162) | 162 | rgrpSearchLevel.SelectedIndexChanged |
| [M/SCP0114_CAPA_LineMaster.cs:163](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L163) | 163~167 | spdLevel1~5.ClipboardPasted |
| [R/SCP0114_CAPA_LineMaster.cs:138](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L138) | 138 | Load += Form_Load |
| [R/SCP0114_CAPA_LineMaster.cs:139](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L139) | 139~143 | spdLevel1~5.CellClick |
| [R/SCP0114_CAPA_LineMaster.cs:144](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L144) | 144~145 | spdLevel1~2.ComboSelChange += spdLevel1~2_ComboSelChange |
| [R/SCP0114_CAPA_LineMaster.cs:147](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L147) | 147~151 | spdLevel1~5.CellDoubleClick |
| [R/SCP0114_CAPA_LineMaster.cs:153](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L153) | 153~157 | spdLevel1~5.ComboSelChange += spdAssign_ComboSelChange |
| [R/SCP0114_CAPA_LineMaster.cs:159](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L159) | 159 | cboDivision.SelectedIndexChanged |
| [R/SCP0114_CAPA_LineMaster.cs:1305](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1305) | 1305 | _defaultDataModel.Changed += _defaultDataModel_Changed |

## 5. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L206) | CreateSpread | 206~221 | AddSheet Level1~5, ChangeSheet 221 |
| [M/SCP0114_CAPA_LineMaster.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L240) | InitSpread | 240~248 | level 1 컬럼 5개 |
| [M/SCP0114_CAPA_LineMaster.cs:257](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L257) | InitSpread | 257~267 | level 2 컬럼 7개 |
| [M/SCP0114_CAPA_LineMaster.cs:276](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L276) | InitSpread | 276~287 | level 3 컬럼 9개 |
| [M/SCP0114_CAPA_LineMaster.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L296) | InitSpread | 296~309 | level 4 컬럼 11개 |
| [M/SCP0114_CAPA_LineMaster.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L318) | InitSpread | 318~335 | level 5 컬럼 15개, VALID_YN 콤보 334 |
| [R/SCP0114_CAPA_LineMaster.cs:194](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L194) | CreateSpread | 194~209 | AddSheet Level1~5, ChangeSheet 209 |
| [R/SCP0114_CAPA_LineMaster.cs:225](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L225) | InitSpread | 225~233 | level 1 컬럼 5개, VALID_YN 콤보 232 |
| [R/SCP0114_CAPA_LineMaster.cs:242](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L242) | InitSpread | 242~252 | level 2 컬럼 7개, VALID_YN 콤보 251 |
| [R/SCP0114_CAPA_LineMaster.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L261) | InitSpread | 261~272 | level 3 컬럼 9개, VALID_YN 콤보 271 |
| [R/SCP0114_CAPA_LineMaster.cs:284](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L284) | InitSpread | 284~294 | level 4 컬럼 11개, VALID_YN 콤보 293 |
| [R/SCP0114_CAPA_LineMaster.cs:306](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L306) | InitSpread | 306~318 | level 5 컬럼 13개, VALID_YN 콤보 317 |
| [M/SCP0114_CAPA_LineMaster.Designer.cs:282](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.Designer.cs#L282) | InitializeComponent | 282~285, 343~346, 404~407, 461~464, 518~521 | ColumnHeader 스타일 설정 |
| [R/SCP0114_CAPA_LineMaster.Designer.cs:285](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.Designer.cs#L285) | InitializeComponent | 285~288, 337~340, 409~412, 457~460, 509~512 | ColumnHeader 스타일 설정 |

## 6. 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 대상, 컬럼 |
|---|---|---|---|
| [M/SCP0114_CAPA_LineMaster.cs:1212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1212) | InsertRow | 1212 | row SORT_ORDER |
| [M/SCP0114_CAPA_LineMaster.cs:1533](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1533) | SetSpreadNameToCode | 1533~1572 | r CODE, NAME |
| [M/SCP0114_CAPA_LineMaster.cs:1707](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1707) | RefreshEnabled | 1707~1711 | spdLevel1~5.Enabled = true |
| [R/SCP0114_CAPA_LineMaster.cs:553](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L553) | SaveData | 553, 558, 559, 570 | dr A, spreadSeq, RegtUserID / row A |
| [R/SCP0114_CAPA_LineMaster.cs:724](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L724) | InsertRow | 724 | row SORT_ORDER |
| [R/SCP0114_CAPA_LineMaster.cs:821](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L821) | SetSpreadNameToCode | 821~860 | r CODE, NAME |
| [R/SCP0114_CAPA_LineMaster.cs:1351](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1351) | _defaultDataModel_Changed | 1351~1494 | dtFilterSpread.Rows[0] NAME, rows[0] CODE (각 5회) |

=== FILE: web_components.md ===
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

=== FILE: oracle_migration.md ===
# SCP0114 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 본, 줄 | 동작 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0114_GET_CAPA_LINE_MASTER | Master 729, Report 442 | 조회 | SELECT SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 없음 |
| SCP0114_SAVE_CAPA_LINE_MASTER | Master 908 | 저장 | INSERT, UPDATE SCP_MST_CAPA_LINE / INSERT, UPDATE SCP_MST_CAPA_ELTR_LINE / INSERT SCM_SYS_LOG_BATCH / SELECT SCM_ADM_LOOKUP_MASTER_DETAIL / SELECT CTE_DATE / REF FN_MULTY_TIME, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, FN_WEEKOFDAY_DATE | PR_SCM_SYS_LOG_BATCH, SP_EXECUTESQL, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| UP_FX_SaveMenuItemInfo | Report 578, 580 | 메뉴 항목 저장 | SELECT, MERGE TB_FX_MENUITEMINFO | 없음 |
| UP_FX_DeleteMenuItemInfo | Report 579 | 메뉴 항목 삭제 | DELETE TB_FX_MENUTITLEINFO, TB_FX_MENUITEMINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION, TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION | 없음 |

- FoxQuery 키: SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP.SCP0114_SAVE_CAPA_LINE_MASTER, SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo. 상태 MATCH 4건
- Master 1129~1131 줄 SCP0114_SAVE_CAPA_LINE_MASTER 호출 3건은 주석 처리됨. 인벤토리 집계 제외함
- UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo 는 Report 본 SaveData 의 prop 호출 지점임. 화면 기능 여부 확인 필요

## 2. 공통코드 분기

| 코드 | 호출 | 경로 | 원천 테이블 |
|---|---|---|---|
| YesOrNo | biz:CommonData.YesOrNo (Master 89, Report 88) | Data.Common[case Type.YesOrNo] → Data.CallBizData | 확인 필요 |

- 사용처: VALID_YN 콤보 컬럼(Master Level5 "Valid Y/N*", Report Level1~5 "UseYN*")
- 필드 초기화(<field:dtYesOrNo>)라 진입점 미연결로 분류됨

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 호출 없음(엔드포인트 5건 중 MATCH 4건, BIZ_MATCH 1건)
- 화면 코드의 SQL 문자열 직접 호출 없음
- SCP0114_SAVE_CAPA_LINE_MASTER 내부 SP_EXECUTESQL 동적 SQL 1개 이상 있음. 문장 수 확인 필요

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0114_SAVE_CAPA_LINE_MASTER SP_EXECUTESQL | EXECUTE IMMEDIATE 또는 DBMS_SQL 로 바꿈. 동적 SQL 원문, 바인드 변수 확인 필요 |
| 2 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 문자열 배열 분할 함수. Oracle 쪽 같은 이름 함수 존재 확인 필요 |
| 3 | FN_MULTY_TIME, FN_WEEKOFDAY_DATE | Oracle 쪽 함수 존재, 반환형 확인 필요 |
| 4 | CTE_DATE | WITH 절 이름. 재귀 CTE 여부 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 SP. CALL_TRAN 이름으로 별도 트랜잭션 호출 여부 확인 필요(Oracle 은 AUTONOMOUS_TRANSACTION 대응) |
| 6 | SCM_ADM_LOOKUP_MASTER_DETAIL | 조회 조건 컬럼 확인 필요 |
| 7 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 저장 SP 가 두 테이블 INSERT, UPDATE 함. 분기 조건 확인 필요. 조회 SP 는 두 테이블 SELECT |
| 8 | UP_FX_SaveMenuItemInfo MERGE | Oracle MERGE 문법으로 바꿈. 키 컬럼 확인 필요 |
| 9 | UP_FX_DeleteMenuItemInfo | 6개 테이블 DELETE 순서, 트랜잭션 범위 확인 필요 |
| 10 | 저장 파라미터 | Report SaveData 가 dr["A"], spreadSeq, RegtUserID 읽음(553~570 줄). Master SaveData 파라미터는 Fact Pack 에 없음 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0114_GET_CAPA_LINE_MASTER | 하 | SELECT 2개 테이블, EXEC 없음 |
| SCP0114_SAVE_CAPA_LINE_MASTER | 상 | SP_EXECUTESQL 동적 SQL, 분할 함수 2개, 사용자 함수 2개, CTE, 로그 SP 2개, 테이블 2개 INSERT·UPDATE |
| UP_FX_SaveMenuItemInfo | 하 | SELECT, MERGE 1개 테이블 |
| UP_FX_DeleteMenuItemInfo | 하 | DELETE 6개 테이블, EXEC 없음 |

=== FILE: tobe_design.md ===
# SCP0114 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 유형 | 라벨 | 값 읽기 | 변경 시 동작 | 본 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | LayoutControlItem Division, Text 미추출 | GetCheckedListValue → CODE | cboDivision_SelectedIndexChanged → FindData 재조회 | Master, Report |
| rgrpSearchLevel | RadioGroup | usrLabel1 "Product Group" | GetCheckedListValue 호출 위치 1849(Master) | rgrpSearchLevel_SelectedIndexChanged → FindData 재조회 | Master |

- 조회조건 패널 위치: Master 본은 usrPanel(Division) 1곳과 하단 panel1(Product Group) 1곳으로 나뉨
- rgrpSearchLevel 항목, 기본값 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 | 대응 SP |
|---|---|---|---|
| 조회 버튼 | FindButton > FindData | 조회 API 1개 | SCP0114_GET_CAPA_LINE_MASTER |
| 저장 버튼 | SaveButton > SaveData > FindData | 저장 API 1개, 저장 뒤 조회 API 재호출 | SCP0114_SAVE_CAPA_LINE_MASTER (Master 908) |
| 저장 버튼(Report 본) | SaveButton > SaveData | 확인 필요 | UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo (Report 578~580) |
| Division 변경 | cboDivision_SelectedIndexChanged > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Product Group 변경 | rgrpSearchLevel_SelectedIndexChanged > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Level1~4 더블클릭 | SpdLevel1~4_CellDoubleClick > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Level5 더블클릭 | SpdLevel5_CellDoubleClick | 없음 | 경로 없음 |
| 붙여넣기 | spdLevel1~5_ClipboardPasted (Master) | FE 처리 | 없음 |
| 셀 변경 | spdAssign_Change (Master) | FE 처리 | 없음 |
| 셀 클릭 | spdLevel1~5_CellClick (Report) | FE 처리 | 없음 |
| 콤보 변경 | spdLevel1~2_ComboSelChange, spdAssign_ComboSelChange, _defaultDataModel_Changed (Report) | FE 처리 | 없음 |
| 행 추가 | InsertRow (Master 1212, Report 724) | FE 처리 | 없음, SORT_ORDER 읽음 |
| VALID_YN 콤보 | dtYesOrNo | 공통코드 조회 API | biz:CommonData.YesOrNo |

- 주석 처리된 Master 1129~1131 SCP0114_SAVE_CAPA_LINE_MASTER 호출은 설계 대상에서 제외함
- 조회 API 를 레벨별로 나눌지 1회로 받을지는 SP 결과셋 수 확인 뒤 정함

## 3. division별 Grid 변형

- division 분기 없음. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 같은 컬럼 구성임
- 변형은 level 분기 5개뿐임

| 시트 | Master 컬럼 수 | Report 컬럼 수 | 표시 컬럼(Master) |
|---|---:|---:|---|
| Level1 | 5 | 5 | DIVISION_ID, SITE_ID, SITE_NAME, DUMMY_YN |
| Level2 | 7 | 7 | COMPANY_ID, COMPANY_NAME, DUMMY_YN |
| Level3 | 9 | 9 | PLANT_ID, PLANT_NAME, DUMMY_YN |
| Level4 | 11 | 11 | FACTORY_ID, FACTORY_NAME, DUMMY_YN |
| Level5 | 15 | 13 | LINE_ID, LINE_NAME, SHOP_GROUP_ID, DUMMY_YN, VALID_YN |

- 기준 본 결정 뒤 컬럼 정의를 확정함. Master 본은 DUMMY_YN, SHOP_GROUP_ID 있음. Report 본은 Level1~5 VALID_YN("UseYN*") 있음

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| dbo.TB_FX_MenuItemInfo | 1 | 메뉴 항목. 컬럼 값 미추출 |
| dbo.TB_FX_ProgramInfo | 1 | 프로그램 정보. 연결 어셈블리 확인 필요 |
| dbo.TB_FX_GroupMenuAuth | 3 | 그룹 메뉴 권한 3행. C/R/U/D 값 미추출 |
| dbo.TB_FX_Favorite | 3 | 즐겨찾기 3행 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 11 | 스크립트 백업 11행 |

- 화면 코드에 버튼 진입점 FindButton, SaveButton 2개 있음. 삭제 버튼 진입점 없음
- 권한 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요

## 5. 미확정 사항

| 번호 | 항목 | 상태 |
|---:|---|---|
| 1 | 기준 본(Master, Report) 선택 | 확인 필요 |
| 2 | Report 본 저장 버튼의 메뉴 SP 호출 성격 | 확인 필요 |
| 3 | Division 라벨 원문, 다중 선택 여부 | 확인 필요 |
| 4 | rgrpSearchLevel 항목, 기본값 | 확인 필요 |
| 5 | 더블클릭 재조회 조건 값 | 확인 필요 |
| 6 | Level5 더블클릭 동작 | 확인 필요 |
| 7 | Report Level3~5 컬럼 폭, 표시 | 확인 필요 |
| 8 | 필수 표시('*') 헤더 검증 로직 위치 | 확인 필요 |
| 9 | YesOrNo 공통코드 원천 테이블 | 확인 필요 |
| 10 | GroupMenuAuth 3행 C/R/U/D 값 | 확인 필요 |
| 11 | SCP0114_SAVE_CAPA_LINE_MASTER 동적 SQL 원문 | 확인 필요 |
