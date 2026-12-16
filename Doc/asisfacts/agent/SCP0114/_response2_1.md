=== FILE: business_analysis.md ===
# SCP0114 CAPA LineMaster 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0114 |
| 화면명 | "CAPA LineMaster" (폼 Text 원문) |
| 업무 목적 | Fact Pack 에 목적 문구 없음. 확인 필요 |
| 관리 대상 | Site, Company, Plant, Building, Line 5단계 기준정보. 그리드 헤더 원문 기준임 |
| 대상 테이블 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE |
| AS-IS 본 | Master 본 SCP0114_CAPA_LineMaster.cs 1934줄, Report 본 SCP0114_CAPA_LineMaster.cs 1562줄 |
| 기준 본 | 2개 csproj 가 .sln 미등록임. TB_FX_ProgramInfo 1행이 가리키는 본 확인 필요 |
| 범위 제외 | 주석 처리된 호출 4건(Master 1117, 1129, 1130, 1131줄)은 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 | 본 |
|---:|---|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread 가 Level1~Level5 시트 생성함. dtYesOrNo 가 biz:CommonData.YesOrNo 조회함 | 그리드 5개 빈 상태로 표시함. VALID_YN 콤보 목록 준비됨 | Master, Report |
| S2 | Division 선택 후 조회 버튼 클릭 | FindButton → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER → SCP0114_GET_CAPA_LINE_MASTER | 조회 결과 표시함. 결과가 들어가는 시트 범위 확인 필요 | Master 729줄, Report 442줄 |
| S3 | Division 변경 | cboDivision_SelectedIndexChanged → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함 | Master, Report |
| S4 | Product Group 라디오 변경 | rgrpSearchLevel_SelectedIndexChanged → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함 | Master |
| S5 | Level1~Level4 행 더블클릭 | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함. 넘기는 키 값 미추출 | Master, Report |
| S6 | Level5 행 더블클릭 | SpdLevel5_CellDoubleClick 실행 | 엔드포인트 경로 없음. 처리 확인 필요 | Master, Report |
| S7 | 셀 수정 후 저장 버튼 클릭 | SaveButton → SaveData → SCP.SCP0114_SAVE_CAPA_LINE_MASTER → SCP0114_SAVE_CAPA_LINE_MASTER → FindData | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE 에 INSERT, UPDATE 함. 저장 후 재조회함 | Master 908줄 |
| S8 | 저장 버튼 클릭 | SaveButton → SaveData → SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo → FindData | TB_FX_MENUITEMINFO MERGE, 메뉴 권한 테이블 6개 DELETE 함. 화면 저장 기능인지 확인 필요 | Report 578~580줄 |
| S9 | 그리드에 붙여넣기 | spdLevel1_ClipboardPasted ~ spdLevel5_ClipboardPasted 실행 | 핸들러 본문 미추출 | Master |
| S10 | 셀 값 변경 | spdAssign_Change 실행 | 핸들러 본문 미추출 | Master |
| S11 | 셀 클릭 | spdLevel1_CellClick ~ spdLevel5_CellClick 실행 | 핸들러 본문 미추출 | Report |
| S12 | 그리드 콤보 값 선택 | spdLevel1_ComboSelChange, spdLevel2_ComboSelChange, spdAssign_ComboSelChange 실행. spdAssign_ComboSelChange 1305줄이 _defaultDataModel_Changed 를 연결함 | _defaultDataModel_Changed 가 dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽음. 반영 결과 확인 필요 | Report |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
  → CreateSpread: AddSheet Level1, Level2, Level3, Level4, Level5
  → dtYesOrNo: biz:CommonData.YesOrNo

[조회]
  FindButton | cboDivision_SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged(Master)
  | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick
  → cboDivision.GetCheckedListValue(CODE)
  → FindData
  → SCP.SCP0114_GET_CAPA_LINE_MASTER
  → SCP0114_GET_CAPA_LINE_MASTER (SELECT SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE)
  → 그리드 표시

[저장 - Master 본]
  SaveButton
  → SaveData (GetChanges ROW_ID, dr["A"], spreadSeq, RegtUserID)
  → SCP.SCP0114_SAVE_CAPA_LINE_MASTER
  → SCP0114_SAVE_CAPA_LINE_MASTER
     (INSERT/UPDATE SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE, 로그 SCM_SYS_LOG_BATCH)
  → FindData 재조회

[저장 - Report 본]
  SaveButton
  → SaveData 578줄 SystemManager.UP_FX_SaveMenuItemInfo
  → SaveData 579줄 SystemManager.UP_FX_DeleteMenuItemInfo
  → SaveData 580줄 SystemManager.UP_FX_SaveMenuItemInfo
  → FindData 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 조회 조건 값은 cboDivision 의 CODE 값임 | GetCheckedListValue 호출: Master FindButton 348, cboDivision_SelectedIndexChanged 1839, rgrpSearchLevel_SelectedIndexChanged 1849 / Report FindButton 331, cboDivision_SelectedIndexChanged 1507 | 다중 선택 여부 확인 필요 |
| R2 | Division 변경 시 재조회함 | cboDivision_SelectedIndexChanged > FindData | 확인됨 |
| R3 | Product Group 변경 시 재조회함 | rgrpSearchLevel_SelectedIndexChanged > FindData | Master 본만 컨트롤 있음. 라디오 항목 미추출 |
| R4 | Level1~Level4 더블클릭 시 재조회함 | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick > FindData | 넘기는 키 값 확인 필요 |
| R5 | Level5 더블클릭은 조회 호출 없음 | SpdLevel5_CellDoubleClick 엔드포인트 경로 없음 | 처리 확인 필요 |
| R6 | 저장 후 재조회함 | SaveButton > SaveData > FindData | 확인됨 |
| R7 | 저장 대상은 변경 행임 | SaveData 581줄 GetChanges 가 ROW_ID 읽음. SaveData 가 dr["A"], spreadSeq, RegtUserID, row["A"] 읽음 | "A" 컬럼 의미 확인 필요 |
| R8 | 필수 입력 표시 헤더: Div*, Site*, Company*, Plant*, Building*, Line*, Valid Y/N*, UseYN* | InitSpread 헤더 원문 | 검증 코드 위치 확인 필요 |
| R9 | SCP0114_SAVE_CAPA_LINE_MASTER 는 INSERT 와 UPDATE 를 둘 다 실행함 | 참조 객체 INSERT:SCP_MST_CAPA_LINE, UPDATE:SCP_MST_CAPA_LINE, INSERT:SCP_MST_CAPA_ELTR_LINE, UPDATE:SCP_MST_CAPA_ELTR_LINE | INSERT, UPDATE 분기 조건 확인 필요 |
| R10 | 저장 SP 가 날짜 함수를 참조함 | REF:FN_WEEKOFDAY_DATE, REF:FN_MULTY_TIME, SELECT:CTE_DATE | 날짜·버킷 규칙 확인 필요 |
| R11 | 저장 SP 가 배열 문자열 분해 함수를 참조함 | REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL | 파라미터 구분자, 형식 확인 필요 |
| R12 | 저장 SP 가 동적 SQL 을 실행함 | EXEC:SP_EXECUTESQL | SQL 원문 확인 필요 |
| R13 | 저장 SP 가 실행 로그를 남김 | EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:SCM_SYS_LOG_BATCH | 확인됨 |
| R14 | 저장 SP 가 공통 룩업을 읽음 | SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL | 룩업 코드 확인 필요 |
| R15 | VALID_YN 콤보 목록은 YesOrNo 공통코드임 | dtYesOrNo, biz:CommonData.YesOrNo | 원천 테이블 확인 필요 |
| R16 | 하위 레벨 시트는 상위 레벨 키 컬럼을 포함함. Master 본은 Level2~Level5 의 상위 키를 숨김 | InitSpread Master 261~335, Report 246~318 | 확인됨 |
| R17 | 행 추가 시 SORT_ORDER 값을 읽음 | InsertRow Master 1212, Report 724 | 진입 버튼 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common → Data.CallBizData | 미추출 | 없음 | Master 89, Report 88 (dtYesOrNo) |
| SCP.SCP0114_GET_CAPA_LINE_MASTER | SCP0114_GET_CAPA_LINE_MASTER | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 없음 | Master FindData 729, Report FindData 442 |
| SCP.SCP0114_SAVE_CAPA_LINE_MASTER | SCP0114_SAVE_CAPA_LINE_MASTER | SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | INSERT, UPDATE SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE / INSERT SCM_SYS_LOG_BATCH | Master SaveData 908 |
| SystemManager.UP_FX_SaveMenuItemInfo | UP_FX_SaveMenuItemInfo | TB_FX_MENUITEMINFO | MERGE TB_FX_MENUITEMINFO | Report SaveData 578, 580 |
| SystemManager.UP_FX_DeleteMenuItemInfo | UP_FX_DeleteMenuItemInfo | 없음 | DELETE TB_FX_MENUTITLEINFO, TB_FX_MENUITEMINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION, TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION | Report SaveData 579 |

- 엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀
- Report SaveData 578~580줄 site_kind 는 prop 임

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division | InitSpread 분기는 level 비교만 있음. division 비교 분기 없음 |
| division 컬럼 구성 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 컬럼 구성 같음 |
| 권한 메타 | dbo.TB_FX_GroupMenuAuth 3행. C/R/U/D 값 미추출 |
| 버튼 진입점 | FindButton, SaveButton 2개. 삭제 버튼 진입점 없음 |
| 본별 차이 | Master 본만 SCP.SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 있음. Report 본은 SystemManager 메뉴 SP 호출 있음 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연동 없음

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 기준 본 | Master, Report 중 TB_FX_ProgramInfo 1행이 가리키는 본 확인 필요 |
| 2 | Report SaveData 578~580 | SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo 가 화면 저장 기능인지 프레임워크 속성 해석 결과인지 확인 필요 |
| 3 | Report 저장 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 없음. 저장 대상 확인 필요 |
| 4 | SaveButton 메타 연결 | Master SaveButton 671, Report 388 → PersonalSettingPopup.SaveData 연결은 메서드명 일치 결과임. 화면 SaveData 와 구분 확인 필요 |
| 5 | Report rgrpSearchLevel | flow.csv 에만 진입점 있음. Report controls.csv, events.csv 에 없음 |
| 6 | 더블클릭 조회 조건 | FindData 에 넘기는 키 값 미추출 |
| 7 | SpdLevel5_CellDoubleClick | 엔드포인트 경로 없음 |
| 8 | SP 본문 | SCP0114_GET_CAPA_LINE_MASTER, SCP0114_SAVE_CAPA_LINE_MASTER 분기 조건, 파라미터 미추출 |
| 9 | YesOrNo 원천 | Data.CallBizData 대상 테이블 미추출 |
| 10 | 주석 처리 호출 | Master 1117(commented:EMPTY), 1129, 1130, 1131 제외함 |

=== FILE: screen_design.md ===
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

=== FILE: unit_test.md ===
# SCP0114 CAPA LineMaster 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0114-001 | 초기화 | Master 본 메뉴 권한 있음 | 화면 열기 | 없음 | spdLevel1~spdLevel5 에 Level1~Level5 시트 생성됨. 컬럼은 화면설계서 §4 Master 값과 일치함 | Form_Load |
| TC-SCP0114-002 | 초기화 | Report 본 메뉴 권한 있음 | 화면 열기 | 없음 | spdLevel1~spdLevel5 에 Level1~Level5 시트 생성됨. 컬럼은 화면설계서 §4 Report 값과 일치함 | Form_Load |
| TC-SCP0114-003 | 초기화 | 화면 열림 | spdLevel5 VALID_YN 셀 콤보 열기 | 없음 | YesOrNo 공통코드 목록 표시함. 목록 값 확인 필요 | biz:CommonData.YesOrNo |
| TC-SCP0114-004 | 조회 | Master 본, 데이터 있는 Division 존재 | cboDivision 선택 후 FindButton 클릭 | Division 코드 1건 | SCP0114_GET_CAPA_LINE_MASTER 실행되고 그리드에 결과 표시함 | SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-005 | 조회 | Report 본, 데이터 있는 Division 존재 | cboDivision 선택 후 FindButton 클릭 | Division 코드 1건 | SCP0114_GET_CAPA_LINE_MASTER 실행되고 그리드에 결과 표시함 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-006 | 조회 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE 에 행 없는 Division 준비 | cboDivision 선택 후 FindButton 클릭 | 행 없는 Division 코드 | spdLevel1~spdLevel5 0행 표시함. 안내 메시지 원문 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-007 | 조회 | SCP0114_GET_CAPA_LINE_MASTER 오류 발생 조건 준비 | FindButton 클릭 | 오류 유발 값 | 오류 메시지 표시하고 화면 유지함. 메시지 원문 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-008 | 저장 | Master 본, 조회 완료 | spdLevel5 행 1건 Line Name 수정 후 SaveButton 클릭 | LINE_NAME 변경값 | SCP0114_SAVE_CAPA_LINE_MASTER 실행됨. SCP_MST_CAPA_LINE 또는 SCP_MST_CAPA_ELTR_LINE 반영, SCM_SYS_LOG_BATCH 1건 이상 기록 후 재조회함 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER, SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-009 | 저장 | Master 본, 조회 완료 | spdLevel5 신규 행 입력 후 SaveButton 클릭 | LINE_ID, LINE_NAME, VALID_YN | INSERT 반영 후 재조회 결과에 신규 행 표시함 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-010 | 저장 | Master 본, SCP0114_SAVE_CAPA_LINE_MASTER 오류 발생 조건 준비 | 행 수정 후 SaveButton 클릭 | 오류 유발 값 | 오류 메시지 표시함. 테이블 변경 없음. 메시지 원문 확인 필요 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-011 | 저장 | Report 본, 조회 완료 | SaveButton 클릭 | 변경 행 1건 | SaveData 578, 580줄 호출 기록. TB_FX_MENUITEMINFO 변경 건수 기록함. 화면 저장 기능 여부 확인 필요 | SystemManager.UP_FX_SaveMenuItemInfo, UP_FX_SaveMenuItemInfo |
| TC-SCP0114-012 | 저장 | Report 본, 조회 완료 | SaveButton 클릭 | 변경 행 1건 | SaveData 579줄 호출 기록. TB_FX_MENUITEMINFO 등 메뉴 권한 테이블 6개 DELETE 건수 기록함. 화면 저장 기능 여부 확인 필요 | SystemManager.UP_FX_DeleteMenuItemInfo, UP_FX_DeleteMenuItemInfo |
| TC-SCP0114-013 | 이벤트 | Master 본, 화면 열림 | cboDivision 값 변경 | 다른 Division 코드 | FindData 실행되고 재조회함 | cboDivision_SelectedIndexChanged, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-014 | 이벤트 | Report 본, 화면 열림 | cboDivision 값 변경 | 다른 Division 코드 | FindData 실행되고 재조회함 | cboDivision_SelectedIndexChanged |
| TC-SCP0114-015 | 이벤트 | Master 본, 화면 열림 | rgrpSearchLevel 항목 변경 | 라디오 항목 1개. 항목 값 확인 필요 | FindData 실행되고 재조회함 | rgrpSearchLevel_SelectedIndexChanged, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-016 | 이벤트 | 조회 완료, spdLevel1 행 있음 | spdLevel1 행 더블클릭 | Level1 행 1건 | FindData 실행되고 재조회함. 넘기는 키 값 확인 필요 | SpdLevel1_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-017 | 이벤트 | 조회 완료, spdLevel2 행 있음 | spdLevel2 행 더블클릭 | Level2 행 1건 | FindData 실행되고 재조회함 | SpdLevel2_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-018 | 이벤트 | 조회 완료, spdLevel3 행 있음 | spdLevel3 행 더블클릭 | Level3 행 1건 | FindData 실행되고 재조회함 | SpdLevel3_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-019 | 이벤트 | 조회 완료, spdLevel4 행 있음 | spdLevel4 행 더블클릭 | Level4 행 1건 | FindData 실행되고 재조회함 | SpdLevel4_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-020 | 이벤트 | 조회 완료, spdLevel5 행 있음 | spdLevel5 행 더블클릭 | Level5 행 1건 | SCP0114_GET_CAPA_LINE_MASTER 호출 없음. 처리 내용 확인 필요 | SpdLevel5_CellDoubleClick |
| TC-SCP0114-021 | 이벤트 | Master 본, 조회 완료 | spdLevel1~spdLevel5 셀 값 1건씩 수정 | 셀 값 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdAssign_Change |
| TC-SCP0114-022 | 이벤트 | Master 본, 조회 완료 | spdLevel1 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel1_ClipboardPasted |
| TC-SCP0114-023 | 이벤트 | Master 본, 조회 완료 | spdLevel2 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel2_ClipboardPasted |
| TC-SCP0114-024 | 이벤트 | Master 본, 조회 완료 | spdLevel3 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel3_ClipboardPasted |
| TC-SCP0114-025 | 이벤트 | Master 본, 조회 완료 | spdLevel4 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel4_ClipboardPasted |
| TC-SCP0114-026 | 이벤트 | Master 본, 조회 완료 | spdLevel5 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel5_ClipboardPasted |
| TC-SCP0114-027 | 이벤트 | Report 본, 조회 완료 | spdLevel1 셀 클릭 | Level1 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel1_CellClick |
| TC-SCP0114-028 | 이벤트 | Report 본, 조회 완료 | spdLevel2 셀 클릭 | Level2 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel2_CellClick |
| TC-SCP0114-029 | 이벤트 | Report 본, 조회 완료 | spdLevel3 셀 클릭 | Level3 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel3_CellClick |
| TC-SCP0114-030 | 이벤트 | Report 본, 조회 완료 | spdLevel4 셀 클릭 | Level4 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel4_CellClick |
| TC-SCP0114-031 | 이벤트 | Report 본, 조회 완료 | spdLevel5 셀 클릭 | Level5 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel5_CellClick |
| TC-SCP0114-032 | 이벤트 | Report 본, 조회 완료 | spdLevel1 VALID_YN 콤보 값 변경 | Y → N | spdLevel1_ComboSelChange, spdAssign_ComboSelChange 2개 실행됨. 처리 내용 확인 필요 | spdLevel1_ComboSelChange |
| TC-SCP0114-033 | 이벤트 | Report 본, 조회 완료 | spdLevel2 VALID_YN 콤보 값 변경 | Y → N | spdLevel2_ComboSelChange, spdAssign_ComboSelChange 2개 실행됨. 처리 내용 확인 필요 | spdLevel2_ComboSelChange |
| TC-SCP0114-034 | 이벤트 | Report 본, 조회 완료 | spdLevel3 VALID_YN 콤보 값 변경 | Y → N | spdAssign_ComboSelChange 실행되고 1305줄에서 _defaultDataModel.Changed 배선함 | spdAssign_ComboSelChange |
| TC-SCP0114-035 | 이벤트 | TC-SCP0114-034 완료 | spdLevel3 셀 값 변경 | 셀 값 | dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽고 반영함. 반영 결과 확인 필요 | _defaultDataModel_Changed |
| TC-SCP0114-036 | 그리드 | 화면 열림 | spdLevel1 헤더 확인 | 없음 | Master: Div*, Site*, Site Name, Dummy 표시, SortOrder 숨김. Report: Div*, Site*, Site Name, UseYN* 표시, SortOrder 숨김 | Level1 |
| TC-SCP0114-037 | 그리드 | 화면 열림 | spdLevel2 헤더 확인 | 없음 | Master: Company*, Company Name, Dummy 표시. Div*, Site*, Site Name, SortOrder 숨김. Report: 컬럼 7개 | Level2 |
| TC-SCP0114-038 | 그리드 | 화면 열림 | spdLevel3 헤더 확인 | 없음 | Master: Plant*, Plant Name, Dummy 표시. 상위 키 5개, SortOrder 숨김. Report: 컬럼 9개 | Level3 |
| TC-SCP0114-039 | 그리드 | 화면 열림 | spdLevel4 헤더 확인 | 없음 | Master: Building*, Building Name, Dummy 표시. 상위 키 7개, SortOrder 숨김. Report: 컬럼 11개 | Level4 |
| TC-SCP0114-040 | 그리드 | 화면 열림 | spdLevel5 헤더 확인 | 없음 | Master: Line*, Line Name, Operation Group, Dummy, Valid Y/N* 표시, 컬럼 15개. Report: 컬럼 13개 | Level5 |
| TC-SCP0114-041 | division | Division 14개 조회 데이터 준비 | cboDivision 을 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 순서로 바꾸며 FindButton 클릭 | Division 14개 | 14개 division 에서 Level1~Level5 컬럼 구성 같음 | Level1, Level2, Level3, Level4, Level5, cboDivision_SelectedIndexChanged |
| TC-SCP0114-042 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 준비 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 활성 확인 | 그룹 3개 | GroupMenuAuth C/R/U/D 값대로 버튼 활성함. 권한 값 미추출, 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
