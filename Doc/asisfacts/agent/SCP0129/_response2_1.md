=== FILE: business_analysis.md ===
# SCP0129 Demand Exception 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0129 |
| 화면명 | Demand Exception (메타 SHEET_NAME 기준) |
| 폼 Text | "Integration PSI" (Designer.cs:671). 화면명과 다름. TO-BE 제목 확인 필요 |
| 클래스 | SCP0129_DemandException |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.csproj. .sln 미등록, current 로 취급함 |
| 업무 목적 | SCP_OPMZ_DEMAND_EXCEPTION 행을 조회하고 추가, 수정, 삭제 저장함. 업무 정의 문구는 Fact Pack 에 없음, 확인 필요 |
| 관리 항목 | 그리드 컬럼 16개 (DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, MODEL_TYPE_CD, FROM_YYYYMMDD, TO_YYYYMMDD, STOCK_EXCEPTION, VALID_YN, VALUE_DESCRIPTION, PRE_KEY_VALUES, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE) |
| 테이블 키 | 미확인. 라벨 끝 '*' 컬럼 7개 (DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, FROM_YYYYMMDD, TO_YYYYMMDD) 있음 |
| 범위 | 엔드포인트 4개, SP 3개, 이벤트 핸들러 7개, 시트 1개 |
| 범위 밖 | 주석 처리 호출 0건. legacy 파일 Fact Pack 에 없음 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load → InitControls 가 cboValid 에 `biz:CommonData.YesOrNo` 바인딩함 (InitControls:174) | cboValid 에 YesOrNo 코드 목록 표시함. 다른 콤보 초기 데이터 출처 확인 필요 |
| S2 | Division 변경 | cboDivision SelectedIndexChanged → ClbDivision_SelectedIndexChanged 실행함 | 처리 본문 미추출. RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 호출 여부 확인 필요 |
| S3 | Model 선택 | btnItemId 클릭 → btnItemId_Click 실행함 | txtItemId.Text 에 itemId 넣음 (:1061). 띄우는 팝업 화면ID 확인 필요 |
| S4 | 조회 | FindButton → FindData_Main. ChangeSheet (:413), 체크 목록 CODE 읽기 (:415, :417, :424) 뒤 `SCP.SCP0129_GET_DEMAND_EXCEPTION` 호출함 (:440) | Demand Exception 시트에 결과 표시함 |
| S5 | 그리드 붙여넣기 | SpdMain_ClipboardPasted 실행함 | 붙여넣은 셀 Text 와 dtPlanGroup.NAME 이 같은 행의 CODE 로 셀 값 바꿈 (:1077) |
| S6 | 행 추가 | Insert_Row:518 이 체크 목록 CODE 읽음 | 진입 버튼 미추출, 확인 필요 |
| S7 | 수정 모드 | EditButton:379 가 spdMain 이 null 이 아니면 GetSheetInfo 호출함 | API 호출 없음 |
| S8 | 저장 | SaveButton → SaveData. 체크 목록 CODE 읽기 (:702), `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` 호출 (:759), GetSearchInfo 의 `SCP.SCP0128_GET_SEARCH_INFO` 호출 (:206), FindData_Main 재조회 (:440) | SCP_OPMZ_DEMAND_EXCEPTION 반영, SCM_SYS_LOG_BATCH 기록, 그리드 재조회함. SaveData 안 세 호출 순서 미확인 |
| S9 | 그리드 스크롤, 클릭, 더블클릭 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 실행함 | 처리 본문 미추출, 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]  Form_Load → InitControls → biz:CommonData.YesOrNo → cboValid
[조건 입력]  cboDivision 변경 → ClbDivision_SelectedIndexChanged (처리 확인 필요)
             btnItemId 클릭 → btnItemId_Click → 팝업 (화면ID 확인 필요) → txtItemId
[조회]       FindButton → FindData_Main → SCP.SCP0129_GET_DEMAND_EXCEPTION
             → SCP0129_GET_DEMAND_EXCEPTION → Demand Exception 시트
[편집]       Insert_Row (진입 확인 필요) / SpdMain_ClipboardPasted (Plan Group NAME → CODE)
[저장]       SaveButton → SaveData
               ├ SCP.SCP0129_SAVE_DEMAND_EXCEPTION → SCP0129_SAVE_DEMAND_EXCEPTION
               ├ GetSearchInfo → SCP.SCP0128_GET_SEARCH_INFO → SCP0128_GET_SEARCH_INFO
               └ FindData_Main → SCP.SCP0129_GET_DEMAND_EXCEPTION (재조회)
```

SaveData 안 세 호출의 실행 순서는 flow.csv 에 없음. 확인 필요.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | 조회조건 라벨 "Division*", "Period*" 끝에 '*' 있음 | props.csv:367, :504 | 필수 검증 코드 위치 미확인 |
| R2 | 그리드 라벨 끝 '*' 컬럼 7개 (Division*, Plan Group*, SCM site*, Stage*, Model*, Valid From*, Valid To*) | grid_effective.csv | 저장 전 필수 검증 코드 미확인 |
| R3 | 붙여넣은 셀 Text 와 dtPlanGroup.NAME 이 같은 행의 CODE 로 셀 값 바꿈 | SpdMain_ClipboardPasted:1077 | 확인함. 같은 NAME 이 없을 때 처리 미확인 |
| R4 | 체크 목록 값은 CODE 로 읽음 (CString.GetCheckedListValue) | 호출 8곳: RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279, FindData_Main:415, :417, :424, Insert_Row:518, SaveData:702 | 확인함. 곳마다 읽는 컨트롤 미확인 |
| R5 | 저장 SP 1개가 SCP_OPMZ_DEMAND_EXCEPTION 을 SELECT, INSERT, UPDATE, DELETE 함 | endpoints.csv | 행 상태별 분기 조건 미확인 (SP 본문 없음) |
| R6 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 실행하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv | 확인함 |
| R7 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | endpoints.csv | 용도 미확인 |
| R8 | SCP0129_GET_DEMAND_EXCEPTION, SCP0128_GET_SEARCH_INFO 가 STRING_SPLIT 참조함 | endpoints.csv | 분할 대상 파라미터 미확인 |
| R9 | 기간 조건 dCalendar (UsrDateRangePicker3) From~To. 그리드 기간 컬럼 FROM_YYYYMMDD, TO_YYYYMMDD | controls.csv:41, grid_effective.csv | 기간 비교 방식, 기본값 미확인 |
| R10 | 주, 월 버킷 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |
| R11 | MODEL_TYPE_CD (Type) 14개 division 숨김 | grid_effective.csv | 확인함 |
| R12 | SaveButton:390 의 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 해석함. flow.csv 는 화면 SaveData:759 로 연결함 | Fact Pack 4-2 | 호출 대상 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 화면 액션 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:174 | 없음 (UsrComboBox.DataBind > Data.Common > Data.CallBizData) | 미확인 | 없음 | 화면 열기 |
| `SCP.SCP0128_GET_SEARCH_INFO` | GetSearchInfo:206 | `SCP0128_GET_SEARCH_INFO` | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | 저장 |
| `SCP.SCP0129_GET_DEMAND_EXCEPTION` | FindData_Main:440 | `SCP0129_GET_DEMAND_EXCEPTION` | SCP_OPMZ_DEMAND_EXCEPTION | 없음 | 조회, 저장 뒤 재조회 |
| `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | SaveData:759 | `SCP0129_SAVE_DEMAND_EXCEPTION` | SCP_OPMZ_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT, EXEC PR_SCM_SYS_LOG_BATCH) | 저장 |

SP 3개의 파라미터 목록과 결과셋 컬럼은 Fact Pack 에 없음. 확인 필요.

## 6. division, 권한별 변형

| 구분 | 사실 | 상태 |
|---|---|---|
| division 그리드 | 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 15개 같음 | 변형 없음 |
| division 분기 코드 | 판단불가 0건, 분기 코드 없음 | 확인함 |
| division 조회조건 | ClbDivision_SelectedIndexChanged 처리 본문 미추출 | 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행 | 그룹, C/R/U/D 값 미확인 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 메뉴 위치 미확인 |
| 조회조건 저장 | TB_FX_SearchCondition 5행 | 행 내용 미확인 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 사실 없음. SCM_SYS_LOG_BATCH 기록은 내부 로그 테이블임.

## 8. 미확정, 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 화면 제목. 폼 Text "Integration PSI", 시트 이름 Demand Exception | Designer.cs:671 |
| 2 | SaveButton:390 SaveData 호출 대상 | Fact Pack 4-2, flow.csv |
| 3 | SaveData 안 `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, `SCP.SCP0128_GET_SEARCH_INFO`, `SCP.SCP0129_GET_DEMAND_EXCEPTION` 실행 순서 | flow.csv |
| 4 | Form_Load, Division 변경 때 GetSearchInfo 호출 여부 | flow.csv 에 SaveData 경로만 있음 |
| 5 | cboDivision, cboStage, clbPlanGroup, clbSite, dtPlanGroup 데이터 출처 | RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 |
| 6 | btnItemId_Click 팝업 화면ID | :1061 |
| 7 | Insert_Row:518 진입 버튼, 삭제 진입 버튼 | 진입점 미추출 |
| 8 | 저장 SP DELETE 실행 조건 | SP 본문 없음 |
| 9 | SP 3개 파라미터, 결과셋 | Fact Pack 에 없음 |
| 10 | TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 5행 값 | dbmeta csv 미첨부 |
| 11 | 필수 검증 메시지 원문 | Fact Pack 에 없음 |

=== FILE: screen_design.md ===
# SCP0129 Demand Exception 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0129 |
| 화면명 | Demand Exception |
| 폼 Text | "Integration PSI" (Designer.cs:671). 제목 결정 확인 필요 |
| 도메인 | SCP |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미첨부) |
| AS-IS 파일 | SCP0129_DemandException.cs 1090줄, SCP0129_DemandException.Designer.cs 733줄 |
| 시트 | Demand Exception 1개 (코드 시트 이름 DEMAND EXCEPTION) |

## 2. 화면 레이아웃

SplitContainer 0건 (props.csv 에 Orientation, SplitterDistance 없음). Dock 2개로 상하 분할함. 분모는 pnlCondition 높이 75 + spdMain 높이 574 = 649 임. 폼 Size 는 props.csv 에 없음.

### 2-1. 분할 트리 (controls.csv parent 체인)

```
this (SCP0129_DemandException)
├─ pnlCondition      UsrConditionPanel  Dock Top   1415 x 75   11.6%  UsrPanelType HidePanel
│  └─ usrLayoutControl2  UsrLayoutControl  Dock Fill  1415 x 75  (layoutControlGroup2 1415 x 78)
│     ├─ cboDivision   UsrCombo             182 x 20   lblCombo1 "Division*"
│     ├─ clbPlanGroup  UsrCheckedList       181 x 21   lblPlanGroup "Plan Group"
│     ├─ clbSite       UsrCheckedList       184 x 21   lblSite "SCM Site"
│     ├─ cboStage      UsrComboBox          211 x 20   lblStage "Stage"
│     ├─ txtItemId     UsrMultiLineEditor   184 x 21   lblItemId "Model"
│     ├─ btnItemId     UsrButton             35 x 24   lblItemIdButton "layoutControlItem1"
│     ├─ cboValid      UsrComboBox          101 x 20   lblValid "Valid"
│     └─ dCalendar     UsrDateRangePicker3  210 x 22   lblPeriod "Period*"
└─ spdMain           FpSpread           Dock Fill  1415 x 574  88.4%
   └─ spdMain_Sheet1  SheetView  → 시트 Demand Exception
(부모 없음) usrButton1  UsrButton  75 x 23
```

### 2-2. 텍스트 와이어프레임

```
┌──────────────────────────────────────────────────────────────── 1415 ┐
│ pnlCondition / usrLayoutControl2                       높이 75 (11.6%) │
│  Division* [cboDivision ▼]   Plan Group [clbPlanGroup ▼]               │
│  SCM Site [clbSite ▼]        Stage [cboStage ▼]                        │
│  Model [txtItemId      ][btnItemId]   Valid [cboValid ▼]               │
│  Period* [dCalendar From ~ To]                                         │
├────────────────────────────────────────────────────────────────────────┤
│ spdMain / spdMain_Sheet1 : Demand Exception           높이 574 (88.4%) │
│  Division* | Plan Group* | SCM site* | Stage* | Model* | Valid From* … │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

조회조건 행, 열 배치는 LayoutControlItem 좌표가 props.csv 에 없어 미확인임. 와이어프레임의 조건 줄 배치는 확인 필요. LayoutControlItem 크기 원문은 2-3 표에 둠.

### 2-3. 조회조건 LayoutControlItem 크기

| 항목 | 연결 컨트롤 | Size | 근거 |
|---|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 | props.csv:365 |
| lblPlanGroup | clbPlanGroup | 250 x 29 | props.csv:655 |
| lblSite | clbSite | 240 x 29 | props.csv:601 |
| lblStage | cboStage | 260 x 27 | props.csv:416 |
| lblItemId | txtItemId | 240 x 29 | props.csv:400 |
| lblItemIdButton | btnItemId | 39 x 28 | props.csv:473 |
| lblValid | cboValid | 150 x 58 | props.csv:487 |
| lblPeriod | dCalendar | 260 x 31 | props.csv:502 |
| emptySpaceItem2~7 | 없음 | 296x58, 10x58, 10x58, 10x58, 130x58, 39x30 | props.csv:378~462 |

### 2-4. 영역

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2 | HidePanel 유형 |
| 버튼 | 공통 툴바 FindButton, SaveButton, EditButton | 툴바 위치는 프레임워크 기준, Designer 에 없음 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 1개 |
| 팝업 | btnItemId_Click 이 띄우는 Model 선택 팝업 | 화면ID 확인 필요 |
| 미배치 | usrButton1 | 부모 없음, 표시 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | 미확인 | Y (라벨 '*') | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 미확인 | N | 없음 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 미확인 | N | 없음 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 미확인 | N | 없음 | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | "Model" | 미확인 | N | btnItemId_Click 이 값 넣음 | 여러 줄 입력 공용 컴포넌트 (이름 확인 필요) |
| btnItemId | UsrButton | "layoutControlItem1" | 없음 | 없음 | Click → btnItemId_Click | 팝업 호출 버튼. 라벨 표시 여부 확인 필요 |
| cboValid | UsrComboBox | "Valid" | `biz:CommonData.YesOrNo` 목록, 선택값 미확인 | N | Form_Load (InitControls:174) | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | "Period*" | 미확인 | Y (라벨 '*') | 없음 | 기간 선택 공용 컴포넌트 |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 없음 | 없음 | 조회조건 접기 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 없음 | 없음 | 조회조건 레이아웃 |
| usrButton1 | UsrButton | 미추출 | 없음 | 없음 | 없음 | 미사용 후보. 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 없음 | TopChange → SpdMain_TopChange, CellClick → spdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ClipboardPasted → SpdMain_ClipboardPasted | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 Demand Exception | 없음 | 없음 | FlexGrid 1개로 통합 |

## 4. 그리드 명세

### 4-1. 시트 Demand Exception

| 항목 | 값 |
|---|---|
| 연결 규칙 | META+코드연결 |
| 생성 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35) CreateSpread:296. 인자 1, 1, 35 의미 미확인 |
| 메타 적용 | SetSheetHeaderColumnSCP(siMain, 1, false, "") InitSpread:321. 헤더 행 1, chkAll false, datePreColumnName 빈값 |
| 메타 테이블 | SCM_MST_SHEET_COLUMNS 16행 |
| 코드 변경 | Designer.cs:101~104 ColumnHeader 스타일 4건 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General) |
| 표시 컬럼 | 15개 (14개 division 같음) |

### 4-2. 컬럼

컬럼 순서는 grid_effective.csv 행 순서임. 화면 표시 순서 (COLUMN_SEQ) 는 Fact Pack 에 없어 확인 필요. 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값이 없어 미확인임.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Create By | 미확인 | META | 14개 기본 | 미확인 |
| 2 | CREATION_DATE | Creation Date | 미확인 | META | 14개 기본 | 미확인 |
| 3 | DIVISION_ID | Division* | 미확인 | META | 14개 기본 | 미확인 |
| 4 | FROM_YYYYMMDD | Valid From* | 미확인 | META | 14개 기본 | 미확인 |
| 5 | ITEM_ID | Model* | 미확인 | META | 14개 기본 | 미확인 |
| 6 | LAST_UPDATE_DATE | Last Update Date | 미확인 | META | 14개 기본 | 미확인 |
| 7 | LAST_UPDATED_BY | Last Update By | 미확인 | META | 14개 기본 | 미확인 |
| 8 | MODEL_TYPE_CD | Type | 미확인 | META | 14개 숨김 | 미확인 |
| 9 | OPMZ_PLAN_GR_ID | Plan Group* | 미확인 | META | 14개 기본 | 붙여넣기 때 NAME → CODE 변환 (SpdMain_ClipboardPasted:1077) |
| 10 | PRE_KEY_VALUES | PRE_KEY_VALUES | 미확인 | META | 14개 기본 | 미확인. 표시 여부 확인 필요 |
| 11 | SCM_SITE_ID | SCM site* | 미확인 | META | 14개 기본 | 미확인 |
| 12 | STAGE | Stage* | 미확인 | META | 14개 기본 | 미확인 |
| 13 | STOCK_EXCEPTION | Stock Exception | 미확인 | META | 14개 기본 | 미확인 |
| 14 | TO_YYYYMMDD | Valid To* | 미확인 | META | 14개 기본 | 미확인 |
| 15 | VALID_YN | Valid | 미확인 | META | 14개 기본 | 미확인 |
| 16 | VALUE_DESCRIPTION | Description | 미확인 | META | 14개 기본 | 미확인 |

14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. HARDCODED 컬럼 0건.

## 5. 액션 명세

| 액션 | 트리거 | 핸들러, 메서드 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 화면 열기 | this.Load | Form_Load → InitControls:174 | cboValid DataBind | `biz:CommonData.YesOrNo` | cboValid 목록 |
| 조회 | FindButton | FindData_Main | ChangeSheet (:413), 체크 목록 CODE 읽기 (:415, :417, :424) | `SCP.SCP0129_GET_DEMAND_EXCEPTION` (SP SCP0129_GET_DEMAND_EXCEPTION) | Demand Exception 시트 |
| 저장 | SaveButton | SaveData | 체크 목록 CODE 읽기 (:702) | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` (SP SCP0129_SAVE_DEMAND_EXCEPTION) | SCP_OPMZ_DEMAND_EXCEPTION, SCM_SYS_LOG_BATCH |
| 저장 뒤 검색 정보 | SaveButton | SaveData → GetSearchInfo | 호출 순서 미확인 | `SCP.SCP0128_GET_SEARCH_INFO` (SP SCP0128_GET_SEARCH_INFO) | 반영 대상 미확인 |
| 저장 뒤 재조회 | SaveButton | SaveData → FindData_Main | 재조회 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | Demand Exception 시트 |
| 수정 | EditButton | EditButton:379 | spdMain 이 null 이 아니면 GetSheetInfo | 없음 | 시트 정보 갱신 |
| 행 추가 | 확인 필요 | Insert_Row:518 | 체크 목록 CODE 읽기 | 없음 | 새 행 |
| Division 변경 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 본문 미추출 | 확인 필요 | 확인 필요 |
| Model 선택 | btnItemId Click | btnItemId_Click | 팝업 반환 itemId 입력 (:1061) | 없음 | txtItemId |
| 붙여넣기 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME 일치 행 CODE 로 변환 (:1077) | 없음 | 붙여넣은 셀 |
| 스크롤 | spdMain TopChange | SpdMain_TopChange | 본문 미추출 | 확인 필요 | 확인 필요 |
| 셀 클릭 | spdMain CellClick | spdMain_CellClick | 본문 미추출 | 확인 필요 | 확인 필요 |
| 셀 더블클릭 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 본문 미추출 | 확인 필요 | 확인 필요 |

## 6. 검증, 메시지

| No | 검증 | 근거 | 메시지 원문 |
|---|---|---|---|
| V1 | cboDivision 필수 | 라벨 "Division*" | 미확인 |
| V2 | dCalendar 필수 | 라벨 "Period*" | 미확인 |
| V3 | 그리드 '*' 컬럼 7개 필수 | grid_effective.csv 라벨 | 미확인 |
| V4 | Plan Group 붙여넣기 이름 불일치 | SpdMain_ClipboardPasted:1077 | 미확인 |
| V5 | 저장 SP 오류 반환 | SCP0129_SAVE_DEMAND_EXCEPTION | 미확인 |

검증 코드 위치와 메시지 원문은 Fact Pack 에 없음.

## 7. 권한

| 구분 | 사실 |
|---|---|
| R | FindButton → `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| C, U, D | SaveButton → `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`. SP 1개가 INSERT, UPDATE, DELETE 처리함 |
| 그룹 권한 | TB_FX_GroupMenuAuth 3행. 그룹 ID, 권한 값 미확인 |
| 삭제 버튼 | 진입점 미추출. 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | TO-BE |
|---:|---|---|
| 1 | FpSpread spdMain, SheetView spdMain_Sheet1 | Wijmo FlexGrid 1개 |
| 2 | SetSheetHeaderColumnSCP + SCM_MST_SHEET_COLUMNS 16행 | TO-BE 컬럼 메타로 이관. MODEL_TYPE_CD 숨김 유지 |
| 3 | SpdMain_ClipboardPasted NAME → CODE 변환 | FlexGrid 붙여넣기 이벤트에서 같은 변환. Plan Group 목록 출처 확인 필요 |
| 4 | UsrCheckedList clbPlanGroup, clbSite | Wijmo MultiSelect, 값은 CODE 로 전달 |
| 5 | UsrConditionPanel HidePanel | 조회조건 접기 패널 |
| 6 | STRING_SPLIT 참조 (SCP0128_GET_SEARCH_INFO, SCP0129_GET_DEMAND_EXCEPTION) | MSSQL 함수. Oracle 19c 분할 방식으로 바꿈 |
| 7 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 (SCP0129_SAVE_DEMAND_EXCEPTION) | Oracle 객체 존재 여부 확인 필요 |
| 8 | dbo 스키마 메타 테이블 | Oracle 스키마 이관 대상 확인 필요 |
| 9 | 폼 Text "Integration PSI" | 화면 제목 결정 필요 |
| 10 | usrButton1 부모 없음 | 이관 제외 후보. 확인 필요 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회조건 컨트롤 좌표, 행 배치 |
| 2 | 컬럼 표시 순서, 셀 타입, 폭, 정렬, 편집 가능 여부 |
| 3 | PRE_KEY_VALUES 표시 여부, 저장 SP 사용 방식 |
| 4 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged 처리 |
| 5 | Model 팝업 화면ID |
| 6 | Insert_Row 진입 버튼, 삭제 진입 버튼 |
| 7 | SaveButton:390 SaveData 호출 대상 |
| 8 | 검증 메시지 원문 |
| 9 | 메뉴 위치, 그룹 권한 값 |

=== FILE: unit_test.md ===
# SCP0129 Demand Exception 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0129-001 | 초기화 | 메뉴 권한 있음 | SCP0129 화면 열기 | 없음 | cboValid 에 YesOrNo 코드 목록 표시함 | Form_Load, InitControls:174, `biz:CommonData.YesOrNo` |
| TC-SCP0129-002 | 초기화 | 화면 열림 | pnlCondition, spdMain 높이 확인 | 없음 | pnlCondition 75 (11.6%), spdMain 574 (88.4%) 배치됨. usrLayoutControl2 에 조회조건 8개 표시함 | Form_Load, props.csv:512, :515, :135 |
| TC-SCP0129-003 | 그리드 | 화면 열림 | spdMain 시트 이름, 컬럼 헤더 확인 | 없음 | 시트 Demand Exception 1개. 표시 컬럼 15개, MODEL_TYPE_CD (Type) 숨김. 헤더 원문은 화면설계서 §4-2 와 같음 | Demand Exception, InitSpread:321 SetSheetHeaderColumnSCP |
| TC-SCP0129-004 | division | 사용자 division 바꿔 접속 가능 | division 14개 각각 화면 열기 → spdMain 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 15개로 같음 | Demand Exception, grid_effective.csv |
| TC-SCP0129-005 | 조회 | SCP_OPMZ_DEMAND_EXCEPTION 에 대상 행 있음 | cboDivision 선택, dCalendar 기간 입력 → 조회 | Division 1건, Period From~To | Demand Exception 시트에 결과 행 표시함 | FindData_Main:440, `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-006 | 조회 | 조건에 맞는 행 0건 | cboDivision, dCalendar 입력 → 조회 | 행 없는 기간 | 그리드 0행 표시함. 안내 메시지 원문 확인 필요 | `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-007 | 조회 | SP 오류 상황 준비 | 조회 | 오류 유발 조건 | 오류 메시지 표시함. 메시지 원문, 그리드 유지 여부 확인 필요 | `SCP.SCP0129_GET_DEMAND_EXCEPTION`, SCP0129_GET_DEMAND_EXCEPTION |
| TC-SCP0129-008 | 조회 | 화면 열림 | cboDivision 빈값 → 조회 | Division 없음 | 필수 검증 동작 확인 필요 (라벨 "Division*") | FindData_Main, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-009 | 조회 | 화면 열림 | clbPlanGroup, clbSite 2건씩 체크 → 조회 | Plan Group 2건, SCM Site 2건 | 체크한 CODE 로 조회함. 결과 OPMZ_PLAN_GR_ID, SCM_SITE_ID 가 체크 값 안에 있음 | FindData_Main:415, :417, :424, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-010 | 조회 | 화면 열림 | cboValid 값 선택 → 조회 | Valid 1건 | VALID_YN 조건 반영 여부 확인 필요 | `biz:CommonData.YesOrNo`, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-011 | 저장 | 조회 완료 | 새 행 추가 → '*' 컬럼 7개 입력 → 저장 | 새 행 1건 | SCP_OPMZ_DEMAND_EXCEPTION INSERT 1건, SCM_SYS_LOG_BATCH INSERT, 그리드 재조회함 | SaveData:759, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION, Insert_Row:518 |
| TC-SCP0129-012 | 저장 | 조회 행 있음 | 행 1건 STOCK_EXCEPTION, VALUE_DESCRIPTION 수정 → 저장 | 수정 1건 | SCP_OPMZ_DEMAND_EXCEPTION UPDATE 1건, LAST_UPDATED_BY, LAST_UPDATE_DATE 갱신 여부 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-013 | 저장 | 조회 행 있음 | 행 1건 삭제 표시 → 저장 | 삭제 1건 | SCP_OPMZ_DEMAND_EXCEPTION DELETE 1건. 삭제 진입 방법 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-014 | 저장 | 저장할 행 있음 | 저장 | 변경 1건 | GetSearchInfo 가 검색 정보 조회함. FindData_Main 이 재조회함. 호출 순서 확인 필요 | GetSearchInfo:206, `SCP.SCP0128_GET_SEARCH_INFO`, SCP0128_GET_SEARCH_INFO, `SCP.SCP0129_GET_DEMAND_EXCEPTION` |
| TC-SCP0129-015 | 저장 | 그리드 변경 0건 | 저장 | 없음 | SP 호출 여부, 안내 메시지 확인 필요 | SaveData, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` |
| TC-SCP0129-016 | 저장 | '*' 컬럼 1개 빈 새 행 | 저장 | ITEM_ID 빈값 | 필수 검증 동작, 메시지 원문 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, Demand Exception |
| TC-SCP0129-017 | 저장 | SP 오류 상황 준비 | 저장 | 오류 유발 행 | 오류 메시지 표시함. 반영 0건. 메시지 원문 확인 필요 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, SCP0129_SAVE_DEMAND_EXCEPTION |
| TC-SCP0129-018 | 이벤트 | 화면 열림 | cboDivision 값 바꿈 | Division 1건 → 다른 1건 | clbPlanGroup, clbSite, cboStage 목록 갱신 여부 확인 필요 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:256 |
| TC-SCP0129-019 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 itemId 표시함. 팝업 화면ID 확인 필요 | btnItemId_Click:1061 |
| TC-SCP0129-020 | 그리드 | 조회 완료, dtPlanGroup 로드됨 | spdMain OPMZ_PLAN_GR_ID 셀에 Plan Group 이름 붙여넣기 | dtPlanGroup.NAME 일치 값 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted:1077, Demand Exception |
| TC-SCP0129-021 | 그리드 | 조회 완료 | spdMain OPMZ_PLAN_GR_ID 셀에 없는 이름 붙여넣기 | dtPlanGroup 에 없는 문자열 | 처리 결과 확인 필요 | SpdMain_ClipboardPasted:1077 |
| TC-SCP0129-022 | 그리드 | 조회 결과 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 처리 내용 확인 필요 | SpdMain_TopChange |
| TC-SCP0129-023 | 그리드 | 조회 완료 | spdMain 셀 1개 클릭 | 없음 | 처리 내용 확인 필요 | spdMain_CellClick |
| TC-SCP0129-024 | 그리드 | 조회 완료 | spdMain 셀 1개 더블클릭 | 없음 | 처리 내용 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0129-025 | 이벤트 | 조회 완료 | EditButton 클릭 | 없음 | spdMain 시트 정보 다시 읽음 (GetSheetInfo). API 호출 없음 | EditButton:379, Demand Exception |
| TC-SCP0129-026 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별 계정으로 조회, 저장 | 그룹 3개 | 그룹 권한 값대로 조회, 저장 가능 여부 갈림. 권한 값 확인 필요 | TB_FX_GroupMenuAuth, `SCP.SCP0129_GET_DEMAND_EXCEPTION`, `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` |

주석 처리 호출 0건이라 해당 테스트 케이스 없음.
