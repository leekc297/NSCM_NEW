# SCP0006 Project Route 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0006 |
| 화면명 | Project Route. 폼 Text 원문 "SCP0006_ProjectRoute" (Designer.cs:801) |
| 클래스 | SCP0006_ProjectRoute |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 |
| 시트 | Main, BOM Explosion, Plant Assign |
| 엔드포인트 | 9종 (FoxQuery 7, Biz 2) |
| 주석 처리 호출 | 0건 |

## 2. 화면 레이아웃

분할 트리. props.csv 의 Dock, Orientation, SplitterDistance, Size 와 controls.csv parent 기준임. SplitterWidth 는 지정 없음. WinForms 기본값 4 로 아래쪽, 오른쪽 크기를 계산함.

```
SCP0006_ProjectRoute (this, 폭 1321)
├─ usrConditionPanel1   Dock Top, 1321×70, UsrPanelType HidePanel        [조회조건 영역]
│   └─ usrLayoutControl2   Dock Fill, 1321×70
│       └─ layoutControlGroup2   1321×74
│           행 A (높이 29, 폭 합 1301)
│             layoutControlItem1 "Division*" 290  → cboDivision
│             layoutControlItem2 "Sales Site" 238 → clbSalesSite
│             Model 188 → txtItemId  + layoutControlItem11 43 → btnItemId   [팝업]
│             Project 196 → txtProject + layoutControlItem4 43 → btnProject [팝업]
│             layoutControlItem5 102 → btnAllFind "Input All"              [버튼]
│             emptySpaceItem3 15, emptySpaceItem4 186
│           행 B (높이 25, 폭 합 1301)
│             Period 290 → drpPeriod
│             Status 238 → cboStatus
│             emptySpaceItem1 346, emptySpaceItem2 427
└─ splitContainer1   Dock Fill, 1321×622, Orientation Horizontal (상/하), SplitterDistance 307
    ├─ Panel1 상 307 (49.4%)
    │   └─ spdMain  Dock Fill, 1321×307  → 시트 Main (spdMain_Sheet1)                 [그리드]
    └─ Panel2 하 311 (50.0%)
        └─ splitContainer2   Dock Fill, 1321×311, Orientation 미지정 → Vertical (좌/우), SplitterDistance 556
            ├─ Panel1 좌 556 (42.1%)
            │   └─ spdBOM  Dock Fill, 556×311 → 시트 BOM Explosion (spdBOM_Sheet1)    [그리드]
            └─ Panel2 우 761 (57.6%)
                └─ spdPlant Dock Fill, 761×311 → 시트 Plant Assign (spdPlant_Sheet1) [그리드, 편집]
```

```
┌──────────────────────── 조회조건 1321×70 ────────────────────────┐
│ Division* [▼] Sales Site [☑▼] Model [   ][..] Project [   ][..] [Input All] │
│ Period [YYYY-MM ~ YYYY-MM]  Status [▼]                                       │
├──────────────────────── Main 1321×307 ───────────────────────────┤
│                                                                  │
├──── BOM Explosion 556×311 ────┬──── Plant Assign 761×311 ─────────┤
│                               │                                   │
└───────────────────────────────┴───────────────────────────────────┘
```

- 조회조건 행 구분은 LayoutControlItem 높이(29, 25)와 행별 폭 합 1301 로 그림. 행 안 순서는 Location 미추출. 확인 필요.
- usrLayoutControl1 (657×184, Dock Fill)과 layoutControlGroup1 (657×184)은 parent 미추출. 화면 배치 위치 확인 필요.
- 팝업 영역: btnItemId, btnProject 팝업 화면 미추출. spdPlant_CellDoubleClick 이 여는 UsrCheckedListBox 목록 대상 미추출.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text 원문) | 크기 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657×184 | 없음 | 해당 없음 | 없음 | 확인 필요 (배치 위치 미추출) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1321×70 | HidePanel | 해당 없음 | 없음 | 조회조건 패널 (접기 지원) |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1321×70 | 없음 | 해당 없음 | 없음 | 조회조건 그리드 배치 |
| cboDivision | UsrCombo | "Division*" (layoutControlItem1) | 237×20 | 미추출 | 필수 (라벨 *) | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbSalesSite | UsrCheckedList | "Sales Site" (layoutControlItem2) | 177×21 | 미추출. SetChangedControl 1090, 1098행 Enabled false | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboStatus | UsrComboBox | 미추출 (항목명 Status) | 185×20 | `biz:CommonData.YesOrNo` DataBind (CODE, NAME). 선택값 미추출 | 확인 필요 | 없음 | Wijmo ComboBox |
| drpPeriod | UsrMonthRangePicker | 미추출 (항목명 Period) | 237×20 | PERIOD_ 공통코드 FROM_VALUE, TO_VALUE | 확인 필요 | 없음 | Wijmo InputDate 2개 (selectionMode Month) |
| txtItemId | UsrMultiLineEditor | 미추출 (항목명 Model) | 135×21 | 빈 값 | 확인 필요 | btnItemId_Click 결과 입력 | 여러 줄 입력 + 팝업 버튼 |
| btnItemId | UsrButton | 미추출 | 39×25 | 활성 | 해당 없음 | btnItemId_Click | 팝업 버튼 |
| txtProject | UsrMultiLineEditor | 미추출 (항목명 Project) | 143×21 | 빈 값. SetChangedControl 1091행에서 비움 | 확인 필요 | btnProject_Click 결과 입력 | 여러 줄 입력 + 팝업 버튼 |
| btnProject | UsrButton | 미추출 | 39×25 | SetChangedControl 1093행 false, 1100행 true | 해당 없음 | btnProject_Click | 팝업 버튼 |
| btnAllFind | UsrButton | "Input All" | 98×25 | 활성 | 해당 없음 | btnAllFind_Click | Button |
| spdMain | FpSpread | 시트 Main | 1321×307 | 빈 시트 | 해당 없음 | spdSite_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | Main | 없음 | 메타 10행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdBOM | FpSpread | 시트 BOM Explosion | 556×311 | 빈 시트 | 해당 없음 | spdBOM_CellDoubleClick | Wijmo FlexGrid |
| spdBOM_Sheet1 | SheetView | BOM Explosion | 없음 | 메타 11행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| spdPlant | FpSpread | 시트 Plant Assign | 761×311 | 빈 시트 | 해당 없음 | spdPlant_CellDoubleClick, spdPlant_Change (dsdm.Changed) | Wijmo FlexGrid (편집) |
| spdPlant_Sheet1 | SheetView | Plant Assign | 없음 | 메타 26행 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |

- 배치 컨테이너 splitContainer1, splitContainer2 와 LayoutControlItem 9개, EmptySpaceItem 4개는 2장 분할 트리에 적음.
- Model, Project, Period, Status 의 LayoutControlItem Text 는 props.csv 에 없음. 화면 표시 라벨 확인 필요.

## 4. 그리드 명세

공통: 메타 SCM_MST_SHEET_COLUMNS, PROGRAM_ID=SCP0006, 47행. SetSheetHeaderColumn (InitSpread:317, 362, 411)이 메타를 읽어 컬럼을 만듦. 셀 타입(CELL_CONTROL_OBJECT_TYPE_CODE), 콤보(CELL_COMBO_DATA_TYPE), 편집 여부, 정렬 순서 값은 Fact Pack 에 없어 타입, 편집 열을 미추출로 적음. 표시 열 값은 14개 division 동일함.

### 4-1. Main (spdMain)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division | 미추출 | META | 기본 | 미추출 |
| DIVISION_NAME | Division | 미추출 | META | 숨김 | 미추출 |
| ITEM_ID | Model | 미추출 | META | 기본 | 미추출 |
| NICK_NAME | Nick Name | 미추출 | META | 기본 | 미추출 |
| NO_DEMAND | NO_DEMAND | 미추출 | META | 기본 | 미추출 |
| PLANT_PER_ITEM | Plant/Item | 미추출 | META | 기본 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 기본 | 미추출 |
| SALES_MODEL | Sales Model | 미추출 | META | 기본 | 미추출 |
| SCM_SITE_ID | Sales Site Code | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_NAME | Sales Site | 미추출 | META | 기본 | 미추출 |

- division 82: InitSpread 320, 323, 331행이 컬럼 3개를 `col.Visible = !isDivision82` 로 숨김. 컬럼명 미추출. grid_effective 집계(8개)에 반영 안 됨.

### 4-2. BOM Explosion (spdBOM)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| ALT_PRIORITY | SCP PLAN | 미추출 | META | 기본 | 미추출 |
| CELL_TYPE | Cell Type | 미추출 | META | 기본 | 미추출 |
| DIVISION_ID | Division ID | 미추출 | META | 숨김 | 미추출 |
| ELECTRODE_TYPE | Electrode Type | 미추출 | META | 숨김 | 미추출 |
| ITEM_ID | Item Code | 미추출 | META | 기본 | 미추출 |
| ITEM_NAME | Item | 미추출 | META | 기본 | 미추출 |
| OPERATION_GROUP | Operation Group | 미추출 | META | 기본 | 미추출 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | 미추출 | META | 숨김 | 미추출 |
| PRIMARY_PLANT | Primary Plant | 미추출 | META | 기본 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_ID | Sales Site | 미추출 | META | 숨김 | 미추출 |

### 4-3. Plant Assign (spdPlant)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| ITEM_ID | Item Code | 미추출 | META | 기본 | 미추출 |
| PLANT_SITE_ID | Plant Site* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| PRIORITY | Priority* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| FROM_YYYYMMDD | FROM* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| TO_YYYYMMDD | TO* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| VALID_YN | Valid* | 미추출 | META | 기본 | 미추출. 라벨 * 표시 |
| CREATED_BY | Created By | 미추출 | META | 기본 | 미추출 |
| CREATION_DATE | Creation Date | 미추출 | META | 기본 | 미추출 |
| LAST_UPDATED_BY | Last Updated By | 미추출 | META | 기본 | 미추출 |
| LAST_UPDATE_DATE | Last Update Date | 미추출 | META | 기본 | 미추출 |
| ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 미추출 | META | 선택 | 미추출 |
| ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 미추출 | META | 선택 | 미추출 |
| DIVISION_ID | Division ID | 미추출 | META | 숨김 | 미추출 |
| IS_PASS_N1 ~ IS_PASS_N7 | N1 ~ N7 | 미추출 | META | 숨김 (7개) | 미추출 |
| OPERATION_GROUP_ID | OPERATION_GROUP_ID | 미추출 | META | 숨김 | 미추출 |
| OPERATION_ID | OPERATION_ID | 미추출 | META | 숨김 | 미추출 |
| PLANT_ID | PLANT_ID | 미추출 | META | 숨김 | 미추출 |
| PRIORITY_SEQ | PRIORITY_SEQ | 미추출 | META | 숨김 | 미추출 |
| PROJECT_CODE | Project | 미추출 | META | 숨김 | 미추출 |
| SCM_SITE_ID | SCM_SITE_ID | 미추출 | META | 숨김 | 미추출 |

- 메타 26행. 기본 10, 선택 2, 숨김 14.

### 4-4. 시트 미확정 컬럼

| 컬럼 | 헤더 | 타입 | 출처 | 표시 | 시트 |
|---|---|---|---|---|---|
| YYYYMM (CalendarMonth 행 수만큼) | YYYYMM_NAME 값 | 숫자 (AddNumColumn), 폭 75, FPMerge.None | DB루프 SetCalendar:429 | Visible true | 확인 필요. SetCalendar 호출 419행이 Plant Assign 메타 생성 411행 뒤에 있음 |

### 4-5. 헤더 스타일 (Designer.cs)

628~631, 668~671, 750~753행: 헤더 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced.

## 5. 액션 명세

| 버튼 / 이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls, CreateSpread > InitSpread > SetCalendar | `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] (257), `biz:CommonData.YesOrNo` (266), `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] (1112), `biz:CommonData.CommonDataList` [code=CalendarMonth] (419) | cboStatus, drpPeriod 초기값, 시트 3개 생성 |
| 화면 Load | SCP0006_ProjectRoute_Load | 본문 미추출 | 미추출 | 확인 필요 |
| 필드 초기화 | <field:dtYesOrNo> | 진입점 미연결 | `biz:CommonData.YesOrNo` (54) | 확인 필요 |
| 조회 (프레임워크 FindButton) | FindButton | FindDataSite. division 분기 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` (726), `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` (730) | Main. AfterFindDataSite 586, 587행 BOM Explosion, Plant Assign 시트 정보 가져옴 |
| btnAllFind "Input All" | btnAllFind_Click | GetCheckedListValue (539) 뒤 FindButton 호출 | `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` | Main |
| spdMain 셀 더블클릭 | spdSite_CellDoubleClick | InitSpread > SetCalendar, FindDataBOM. division 분기 | `biz:CommonData.CommonDataList` [code=CalendarMonth], `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` (757), `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` (761) | BOM Explosion |
| spdBOM 셀 더블클릭 | spdBOM_CellDoubleClick | FindDataPlant | `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` (792) | Plant Assign |
| spdPlant 셀 더블클릭 | spdPlant_CellDoubleClick | UsrCheckedListBox.LoadData (1439) | 없음 | 선택 목록 표시. 대상 데이터 미추출 |
| dsdm 값 변경 | spdPlant_Change | 본문 미추출. dsdm 객체 정체 미확인 | 없음 | 확인 필요 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 본문 미추출 | 미추출 | 확인 필요 |
| btnItemId | btnItemId_Click | 팝업 결과 입력 | 미추출 | txtItemId.Text = sItemId (1310) |
| btnProject | btnProject_Click | 팝업 결과 입력 | 미추출 | txtProject.Text = sProjectCode (1287) |
| Edit (프레임워크 EditButton) | EditButton:515 | spdPlant 시트만 대상 | 없음 | Plant Assign 편집 상태 |
| 저장 (프레임워크 SaveButton) | SaveButton | SaveDataPlant > SaveData. 검증 ChkPlantOs, checkValidN0 ~ N6 뒤 저장. 저장 뒤 재조회 | `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` (823), `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82`, `SCP.SCP0006_GET_PROJECT_ROUTE_BOM`, `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` | AfterSaveDataPlant result_code, result_cnt 판정. BOM Explosion, Plant Assign 다시 채움 |
| 진입점 미연결 | GetDayRange | 호출 경로 없음 | `SCP.GET_DATE_RANGE_1MONTH` (1134) | 없음. 미사용 여부 확인 필요 |

## 6. 검증, 메시지

| 대상 | 검증 | 근거 | 메시지 원문 |
|---|---|---|---|
| cboDivision | 필수 (라벨 "Division*") | layoutControlItem1 | 미추출 |
| Plant Assign 필수 라벨 5개 | Plant Site*, Priority*, FROM*, TO*, Valid* | 메타 라벨 | 미추출 |
| Plant Assign 저장 | ChkPlantOs. dtChkSite packer_item_id_suffix, company_id, division_id | 1339~1341행 | 미추출 |
| Plant Assign 저장 | checkValidN0. dtChkSite packer_item_id_suffix, company_id, division_id, site_id | 1492~1501행 | 미추출 |
| Plant Assign 저장 | checkValidN6. VALID_YN, ORG_TO_YYYYMMDD | 1872행 | 미추출 |
| Plant Assign 저장 | checkValidN1 ~ N5 | 메서드명 범위만 확인. 본문 미추출 | 미추출 |
| 저장 결과 | result_code, result_cnt | AfterSaveDataPlant:650, 652 | 미추출 |

## 7. 권한 (C/R/U/D)

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | 13행. 그룹별 C/R/U/D 값 미추출 |
| TB_FX_ProgramInfo, TB_FX_MenuItemInfo | 각 1행 |
| 코드 버튼 | FindButton(R), SaveButton(U), EditButton(U) |
| 신규, 삭제 버튼 | 코드 미추출 |
| 저장 SP 삭제 | SCM_MST_SITE_ITEM_PRIORITY DELETE 있음. 삭제 버튼 없이 저장으로 삭제 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread 3개, SplitContainer 2단 분할 | FlexGrid 3개. 상/하 49.4% : 50.0%, 하단 좌/우 42.1% : 57.6% 분할 유지 |
| SetSheetHeaderColumn 메타 컬럼 생성 | SCM_MST_SHEET_COLUMNS 메타 기반 FlexGrid 컬럼 생성 공용 모듈 사용 |
| SetCalendar AddNumColumn 월 컬럼 | CalendarMonth 결과로 FlexGrid 동적 숫자 컬럼 생성. 대상 시트 확정 뒤 반영 |
| isDivision82 컬럼 숨김 | division 값으로 컬럼 visible 지정. 대상 컬럼 3개 확정 필요 |
| 헤더 NoteIndicatorColor Red | FlexGrid 에 같은 속성 없음. 표시 방식 확인 필요 |
| UsrCheckedList, UsrMonthRangePicker | MultiSelect, 월 선택 InputDate 2개 |
| SP 임시 테이블(#TBLDYNAMICPIVOT_*, #TBLSCP0006_SAVE_*) | Oracle GTT 또는 WITH 절로 전환 |
| STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 문자열 분리 함수로 전환. MSSQL 키워드 잔존 금지 |
| 동적 SQL 피벗 (DYNAMIC@SITE, SITE_82) | EXECUTE IMMEDIATE 또는 REF CURSOR. 월 컬럼 수 Oracle 1000 컬럼 한도 확인 |
| 더블클릭 연쇄 조회 Main → BOM Explosion → Plant Assign | FlexGrid 행 더블클릭 이벤트로 같은 순서 유지 |

## 9. 미확정

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | 조회조건 행 안 순서, 라벨 Model, Project, Period, Status 원문 | Designer.cs LayoutControlItem Location, Text |
| 2 | usrLayoutControl1 배치 위치 | Designer.cs Controls.Add |
| 3 | Main 숨김 컬럼 3개, _82 분기 조건 | InitSpread:320, 323, 331 / 726, 757행 |
| 4 | 월 컬럼 대상 시트 | SetCalendar:419, 429 |
| 5 | 그리드 셀 타입, 편집 여부, 컬럼 순서 | SCM_MST_SHEET_COLUMNS 47행 |
| 6 | 팝업 화면 (btnItemId_Click, btnProject_Click, spdPlant_CellDoubleClick) | 1287, 1310, 1439행 |
| 7 | spdPlant_Change, ClbDivision_SelectedIndexChanged, SCP0006_ProjectRoute_Load 본문 | InitEvent:221, 225 / Designer.cs:802 |
| 8 | 검증 메시지 원문 | ChkPlantOs, checkValidN0 ~ N6, AfterSaveDataPlant |
| 9 | 더블클릭 때 넘기는 키 컬럼 | FindDataBOM, FindDataPlant |
