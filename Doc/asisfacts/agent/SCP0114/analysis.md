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
