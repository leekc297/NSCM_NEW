# SCP0022 Formation 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0022 |
| 화면명 | Formation |
| 폼 클래스 | SCP0022_Formation |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행 원문 미추출) |
| 그리드 구성 | 메타(SCM_MST_SHEET_COLUMNS 55행) + Designer.cs 헤더 스타일 변경 |
| 시트 | Formation (spdMain), Formation Except (spdExcept 탭 1), Formation Except LT (spdExcept 탭 2) |
| 엔드포인트 | `SCP.SCP0022_GET_FORMATION`, `SCP.SCP0022_GET_FORMATION_EXCEPT`, `SCP.SCP0022_GET_FORMATION_EXCEPT_LT`, `SCP.SCP0022_SAVE_Formation`, `SCP.SCP0022_SAVE_FORMATION_EXCEPT`, `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` |

## 2. 화면 레이아웃

### 2-1. 분할 트리 (controls.csv parent, props.csv 기준)

```
SCP0022_Formation (this)  높이 계산값 602 = 48 + 554
├─ usrConditionPanel1   Dock Top, 1084 x 48, UsrPanelType HidePanel        [조회조건 8.0%]
│   └─ usrLayoutControl2   Dock Fill, 1084 x 48, Text "usrLayoutControl2"
│       └─ layoutControlGroup2   1084 x 49 (parent 미추출)
│           ├─ Division             200 x 29, Text "Division*",   Control = cboDivision 145 x 20
│           ├─ layoutControlItem7   186 x 29, Text "Plant Site",  Control = clbPlantSite 127 x 21
│           ├─ lblItemId            150 x 29, Text "Material",    Control = txtItemId 100 x 21
│           ├─ layoutControlItem4    43 x 29, Text 없음,          Control = btnItemId 39 x 25
│           └─ emptySpaceItem1      485 x 29
└─ splitContainer1   Dock Fill, Orientation Horizontal, 1084 x 554, SplitterDistance 409
    ├─ Panel1 (상)  409 = 73.8%   spdMain    Dock Fill 1084 x 409   시트 Formation
    ├─ 분할선        4 = 0.7%
    └─ Panel2 (하)  141 = 25.5%   spdExcept  Dock Fill 1084 x 141   탭 Formation Except, Formation Except LT

parent 없음: usrButton1 (75 x 23), spdMain_Sheet1, spdExcept_Sheet1
```

- 비율 분모는 splitContainer1 높이 554. 분할선 제외 기준은 상 74.4%, 하 25.6%
- 조회조건 항목 폭 합계 1064, 그룹 폭 1084. 차이 20 미확인
- 조회조건 좌우 순서는 Location 미추출. 아래 그림은 Designer.cs 선언 순서(41~45줄)에서 emptySpaceItem1 을 끝으로 옮긴 배치이고 확인 필요

### 2-2. 텍스트 와이어프레임

```
+--------------------------------------------------------------------------------------------+
| Division* [cboDivision   v]  Plant Site [clbPlantSite v]  Material [txtItemId ][btnItemId]   (여백 485) |  48
+--------------------------------------------------------------------------------------------+
| spdMain : Formation                                                                        |
|                                                                                            |  409 (73.8%)
+============================================================================================+  분할선 4
| [Formation Except] [Formation Except LT]                                                   |
| spdExcept                                                                                  |  141 (25.5%)
+--------------------------------------------------------------------------------------------+
```

| 영역 | 컨트롤 | 크기 |
|---|---|---|
| 조회조건 | usrConditionPanel1, usrLayoutControl2, cboDivision, clbPlantSite, txtItemId, btnItemId | 1084 x 48 |
| 버튼 | FindButton, SaveButton, EditButton (프레임워크 툴바), usrButton1 | 툴바 위치 미추출. usrButton1 배치 미확인 |
| 상단 그리드 | spdMain (spdMain_Sheet1) | 1084 x 409 |
| 하단 그리드 | spdExcept (spdExcept_Sheet1), 탭 2개 | 1084 x 141 |
| 팝업 | btnItemId_Click 이 여는 품목 선택 팝업 | 화면ID 미추출 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | Dock Top, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" (표시 라벨 아님) | Dock Fill | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y (라벨 *) | SelectedIndexChanged → CboDivision_SelectedIndexChanged | 단일 선택 콤보 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | 없음 | 다중 선택 콤보 (값 CODE) |
| txtItemId | UsrMultiLineEditor | "Material" | 확인 필요 | 확인 필요 | 없음 (btnItemId_Click 1892줄이 Text 대입) | 여러 줄 입력 |
| btnItemId | UsrButton | 없음 | 해당 없음 | 해당 없음 | Click → btnItemId_Click | 품목 선택 팝업 버튼 |
| usrButton1 | UsrButton | 없음 | 75 x 23, parent 없음 | 해당 없음 | 없음 | 확인 필요 |
| splitContainer1 | SplitContainer | 없음 | Horizontal, SplitterDistance 409 | 해당 없음 | 없음 | 상하 분할 레이아웃 |
| spdMain | FpSpread | 없음 | 시트 Formation | 해당 없음 | CellClick → SpdMain_CellClick, EditChange → SpdMain_EditChange, EditModeOff → SpdMain_EditModeOff, dsdmMain.Changed → SpdMain_Changed | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음 (AddSheet Formation 으로 대체 여부 확인 필요) |
| spdExcept | FpSpread | 없음 | 시트 Formation Except, Formation Except LT | 해당 없음 | EditChange → SpdExcept_EditChange, EditModeOff → SpdExcept_EditModeOff, dsdmExcept.Changed → SpdExcept_Changed, ActiveSheetChanged → SpdExcept_ActiveSheetChanged, ActiveSheetChanging → SpdExcept_ActiveSheetChanging | 탭 + Wijmo FlexGrid 2개 |
| spdExcept_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음 (AddSheet 로 대체 여부 확인 필요) |

레이아웃 항목: Division(LayoutControlItem, cboDivision), layoutControlItem7(clbPlantSite), lblItemId(txtItemId), layoutControlItem4(btnItemId), layoutControlGroup2(LayoutControlGroup), emptySpaceItem1(EmptySpaceItem).

## 4. 그리드 명세

공통 사항
- 출처: 55컬럼 META. HARDCODED 컬럼 0건
- Division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음
- 컬럼 순서는 grid_effective.csv 행 순서임. 메타 컬럼 순서값 미추출
- 셀 타입은 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요
- 편집 가능 여부는 EditButton, 이벤트 핸들러 본문 미추출로 확인 필요. 라벨 * 컬럼은 입력 필수 표시임
- 헤더 스타일: Designer.cs 392~395, 443~446줄 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced

### 4-1. Formation (spdMain, 메타 16행, 표시 15)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | ADD_LT_FORMATION | Formation Add L/T (Days) | META | 14종 기본 | 확인 필요 |
| 2 | CHAR_YIELD | Characteristic Yield(%) | META | 14종 기본 | 확인 필요 |
| 3 | CREATED_BY | Created By | META | 14종 기본 | 확인 필요 |
| 4 | CREATION_DATE | Creation Date | META | 14종 기본 | 확인 필요 |
| 5 | DIVISION_ID | Division | META | 14종 기본 | 확인 필요 |
| 6 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | META | 14종 기본 | 확인 필요 |
| 7 | FORMATION_YIELD | Formation Yield(%) | META | 14종 기본 | 확인 필요 |
| 8 | ITEM_ID | Material | META | 14종 기본 | 확인 필요 |
| 9 | LAST_UPDATE_DATE | Last Update Date | META | 14종 기본 | 확인 필요 |
| 10 | LAST_UPDATED_BY | Last Updated By | META | 14종 기본 | 확인 필요 |
| 11 | LT_FORMATION | Foramtion L/T (Days) | META | 14종 기본 | 확인 필요 |
| 12 | NICK_NAME | Nick Name | META | 14종 기본 | 확인 필요 |
| 13 | plant_site_id | PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 14 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |
| 15 | SHIPMENT_PIC_USER | Model PIC | META | 14종 기본 | 확인 필요 |
| 16 | SSP_MODIFY_YIELD | User Modify Yield(%) | META | 14종 기본 | 확인 필요 |

### 4-2. Formation Except (spdExcept 탭 1, 메타 20행, 표시 14)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | CHAR_YIELD | Characteristic Yield(%)* | META | 14종 기본 | 입력 필수 표시 |
| 2 | created_by | Created By | META | 14종 기본 | 확인 필요 |
| 3 | creation_date | Creation Date | META | 14종 기본 | 확인 필요 |
| 4 | division_id | Division | META | 14종 기본 | 확인 필요 |
| 5 | except_comment | Comment | META | 14종 기본 | 확인 필요 |
| 6 | formation_end_date | End Date* | META | 14종 기본 | 입력 필수 표시 |
| 7 | formation_start_date | Start Date* | META | 14종 기본 | 입력 필수 표시 |
| 8 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | META | 14종 기본 | 확인 필요 |
| 9 | formation_yield | Formation Yield(%)* | META | 14종 기본 | 입력 필수 표시 |
| 10 | item_id | Material | META | 14종 기본 | 확인 필요 |
| 11 | last_update_date | Last Update Date | META | 14종 기본 | 확인 필요 |
| 12 | last_updated_by | Last Updated By | META | 14종 기본 | 확인 필요 |
| 13 | nick_name | Nick Name | META | 14종 기본 | 확인 필요 |
| 14 | ORG_DIVISION_ID | ORG_DIVISION_ID | META | 14종 숨김 | 해당 없음 |
| 15 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | META | 14종 숨김 | 해당 없음 |
| 16 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | META | 14종 숨김 | 해당 없음 |
| 17 | ORG_ITEM_ID | ORG_ITEM_ID | META | 14종 숨김 | 해당 없음 |
| 18 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 19 | plant_site_id | PLANT_SITE_ID | META | 14종 숨김 | 해당 없음 |
| 20 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |

### 4-3. Formation Except LT (spdExcept 탭 2, 메타 19행, 표시 19)

| No | 컬럼 | 헤더 | 출처 | Division별 표시 | 편집 |
|---:|---|---|---|---|---|
| 1 | ADD_LT_FORMATION | Formation Add L/T (Days) | META | 14종 기본 | 확인 필요 |
| 2 | created_by | Created By | META | 14종 기본 | 확인 필요 |
| 3 | creation_date | Creation Date | META | 14종 기본 | 확인 필요 |
| 4 | DIVISION_ID | Division | META | 14종 기본 | 확인 필요 |
| 5 | except_comment | Comment | META | 14종 기본 | 확인 필요 |
| 6 | formation_end_date | End Date* | META | 14종 기본 | 입력 필수 표시 |
| 7 | formation_start_date | Start Date* | META | 14종 기본 | 입력 필수 표시 |
| 8 | ITEM_ID | Material | META | 14종 기본 | 확인 필요 |
| 9 | last_update_date | Last Update Date | META | 14종 기본 | 확인 필요 |
| 10 | last_updated_by | Last Updated By | META | 14종 기본 | 확인 필요 |
| 11 | LT_FORMATION | Foramtion L/T (Days)* | META | 14종 기본 | 입력 필수 표시 |
| 12 | NICK_NAME | Nick Name | META | 14종 기본 | 확인 필요 |
| 13 | ORG_DIVISION_ID | ORG_DIVISION_ID | META | 14종 기본 | 확인 필요 |
| 14 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | META | 14종 기본 | 확인 필요 |
| 15 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | META | 14종 기본 | 확인 필요 |
| 16 | ORG_ITEM_ID | ORG_ITEM_ID | META | 14종 기본 | 확인 필요 |
| 17 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | META | 14종 기본 | 확인 필요 |
| 18 | plant_site_id | PLANT_SITE_ID | META | 14종 기본 | 확인 필요 |
| 19 | plant_site_name | Plant Site | META | 14종 기본 | 확인 필요 |

- 라벨 "Foramtion L/T (Days)" 철자는 메타 원문임
- Formation Except LT 13, 14, 15, 16, 17, 18번 컬럼은 Formation Except 에서 숨김이고 여기서는 기본 표시임. AS-IS 실행 화면 대조 필요

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load (.ctor:213) | CreateSpread AddSheet 272, 276, 277, InitSpread SetSheetHeaderColumn 304, 320, 335 | 없음 | 시트 3개 헤더 표시. Form_Load 에서 두 메서드로 이어지는 경로 확인 필요 |
| 조회 | FindButton | FindData_Main:1690 | `SCP.SCP0022_GET_FORMATION` | spdMain Formation 시트 |
| 조회 | FindButton | FindData_Except:1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | spdExcept Formation Except 탭 |
| 조회 | FindButton | FindData_ExceptLT:1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | spdExcept Formation Except LT 탭 |
| 조회 | FindButton | 651~666줄 ChangeSheet, ChangeActiveSheet | 없음 | 하단 활성 탭 전환. 분기 조건 확인 필요 |
| 저장 | SaveButton | SaveData_Main:845 → FindData_Main | `SCP.SCP0022_SAVE_Formation` → `SCP.SCP0022_GET_FORMATION` | Formation 재조회 |
| 저장 | SaveButton | SaveExcept:955 → ERR_MESSAGE(1020) → FindData_Except | `SCP.SCP0022_SAVE_FORMATION_EXCEPT` → `SCP.SCP0022_GET_FORMATION_EXCEPT` | Formation Except 재조회, 오류 시 ERR_MESSAGE 표시 |
| 저장 | SaveButton | SaveExceptLT:1097 → ERR_MESSAGE(1161) → FindData_ExceptLT | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` → `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | Formation Except LT 재조회, 오류 시 ERR_MESSAGE 표시 |
| 편집 | EditButton | 722줄 spdMain, 736줄 Formation Except, 745줄 Formation Except LT 조건으로 GetSheetInfo | 없음 | 활성 시트 편집 대상 결정 |
| btnItemId 클릭 | btnItemId_Click (InitEvent:349) | 품목 선택 팝업 | 없음 | 1892줄 txtItemId.Text = itemId |
| cboDivision 변경 | CboDivision_SelectedIndexChanged (InitEvent:350) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 클릭 | SpdMain_CellClick (InitEvent:353) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 입력 중 | SpdMain_EditChange (InitEvent:355) | 미추출 | 없음 | 확인 필요 |
| spdMain 셀 입력 종료 | SpdMain_EditModeOff (InitEvent:356) | 미추출 | 없음 | 확인 필요 |
| spdExcept 셀 입력 중 | SpdExcept_EditChange (InitEvent:358) | 미추출 | 없음 | 확인 필요 |
| spdExcept 셀 입력 종료 | SpdExcept_EditModeOff (InitEvent:359) | 미추출 | 없음 | 확인 필요 |
| dsdmMain 변경 | SpdMain_Changed (InitEvent:363) | 미추출 | 없음 | 확인 필요 |
| dsdmExcept 변경 | SpdExcept_Changed (InitEvent:366) | 미추출 | 없음 | 확인 필요 |
| spdExcept 탭 전환 후 | SpdExcept_ActiveSheetChanged (InitEvent:370) | 미추출 | 없음 | 확인 필요 |
| spdExcept 탭 전환 전 | SpdExcept_ActiveSheetChanging (InitEvent:371) | 미추출 | 없음 | 확인 필요 |

## 6. 검증, 메시지

| No | 대상 | 검증 | 메시지 | 근거 |
|---:|---|---|---|---|
| V1 | cboDivision | 필수 표시 | 원문 미추출 | 라벨 "Division*" |
| V2 | Formation Except 입력 필수 컬럼 4개 | formation_start_date, formation_end_date, formation_yield, CHAR_YIELD | 원문 미추출 | 메타 라벨 * |
| V3 | Formation Except LT 입력 필수 컬럼 3개 | formation_start_date, formation_end_date, LT_FORMATION | 원문 미추출 | 메타 라벨 * |
| V4 | Formation Except 저장 | SP 오류 반환 | dtErr.Rows[0]["ERR_MESSAGE"] 값 | SaveExcept:1020 |
| V5 | Formation Except LT 저장 | SP 오류 반환 | dtErr.Rows[0]["ERR_MESSAGE"] 값 | SaveExceptLT:1161 |
| V6 | Formation 저장 | 오류 처리 | ERR_MESSAGE 읽기 없음. 확인 필요 | meta_reads.csv |

## 7. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출 |
| 화면 버튼 | FindButton(R), SaveButton(C, U), EditButton 추출. 행 추가, 삭제 버튼 미추출 |
| 삭제 | SCP0022_SAVE_FORMATION_EXCEPT, SCP0022_SAVE_FORMATION_EXCEPT_LT 에 DELETE 있음. SCP0022_SAVE_FORMATION 에 DELETE 없음 |

## 8. To-Be 전환 메모

| AS-IS | To-Be | 비고 |
|---|---|---|
| spdMain (FpSpread, 시트 1개) | Wijmo FlexGrid 1개 | 메타 SCM_MST_SHEET_COLUMNS Formation 16행 이관 |
| spdExcept (FpSpread, 시트 2개) | 탭 + Wijmo FlexGrid 2개 | 탭 전환 전, 후 처리는 SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged 본문 확인 뒤 결정 |
| EditChange, EditModeOff | FlexGrid cellEditEnding, cellEditEnded | 검증 규칙 미추출 |
| dsdmMain.Changed, dsdmExcept.Changed | CollectionView 변경 추적(trackChanges) | 변경 행 표시 방식 확인 필요 |
| splitContainer1 Horizontal 409:141 | 상하 분할 영역 73.8% : 25.5% | 분할선 4 |
| clbPlantSite CODE 목록 | 다중 선택 콤보 값 배열 | GetCheckedListValue 구분자 확인 필요 |
| STRING_SPLIT (조회 SP 3종) | Oracle 문자열 분리 함수 또는 컬렉션 | MSSQL 함수 잔존 금지 |
| 임시 테이블 #SCP_MST_FORMATION_VIRTUAL_SITE 등 5개 | Oracle GTT 또는 WITH 절 | SAVE SP 3종 |
| MERGE + 이력 _H INSERT + HIST SP | Oracle MERGE + 이력 INSERT | PR_SCP_MST_FORMATION_HIST, PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCP_MST_FORMATION_EXCEPT_LT_HIST 전환 대상 |
| 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` | API 경로, SP 명 대문자 통일 | SP 명 SCP0022_SAVE_FORMATION |
| 메뉴 버튼 권한 | TB_FX_GroupMenuAuth 13행 이관, menu-button-dynamic-fetch | 값 조회 필요 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회조건 좌우 순서, 그룹 폭 차이 20 |
| 3 | usrButton1 용도, 배치 |
| 4 | spdMain_Sheet1, spdExcept_Sheet1 가 AddSheet 시트로 대체되는지 |
| 5 | FindButton, SaveButton 시트 분기 조건 |
| 6 | 이벤트 핸들러 12개 내부 처리 |
| 7 | 셀 타입, 편집 가능 컬럼 |
| 8 | Formation Except LT 6컬럼 표시 여부 |
| 9 | 품목 선택 팝업 화면ID |
| 10 | 행 삭제 방법 |
| 11 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출은 현행 기능에서 제외함. 주석 사유 미확인 |
