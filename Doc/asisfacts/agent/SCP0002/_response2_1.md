=== FILE: business_analysis.md ===

# SCP0002 Line Master 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0002 |
| 클래스 | SCP0002_LineMaster |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.csproj |
| 조회 대상 | Plant 탭은 SCM_MST_LINE_SN 기준 라인 조회, Packer 탭은 SCM_MST_LINE_OSP 조회 |
| 저장 대상 | SCM_MST_LINE_OSP 1개 테이블. 이력 SCM_MST_LINE_OSP_H 기록 |
| 범위 포함 | 조회 조건 연쇄 갱신, Plant 탭 조회, Packer 탭 조회, Packer 행 추가, Packer 저장, 저장 뒤 재조회 |
| 범위 제외 | Line Master 시트. 메타 17행만 있고 코드 미참조 |
| 주석 처리 호출 | 0건 |
| 업무 목적 원문 | Fact Pack 에 업무 설명 없음. 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load → InitControls:146 에서 `biz:CommonData.YesOrNo` 를 cboValid 에 바인딩함. InitControls → SetChangedControl → RefreshOperationByBuilding:166 에서 `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] 호출함 | Plant 탭 활성(InitSpread:271~272). 조회 조건 목록 채움 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged → SetChangedControl → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출. 결과 반영 컨트롤 확인 필요 |
| S3 | Plant Site 변경 | ClbPlantSite_SelectedIndexChanged → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출 |
| S4 | Building 변경 | ClbBuilding_SelectedIndexChanged → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출 |
| S5 | Operation 변경 | ClbOperation_SelectedIndexChanged | 엔드포인트 호출 0건. 처리 내용 확인 필요 |
| S6 | 탭 전환 | SpdMain_ActiveSheetChanged. 시트명 "Plant" 면 ChangeSheet/ChangeActiveSheet(Plant), "Packer" 면 ChangeSheet/ChangeActiveSheet(Packer) 실행함. SetChangedControl → RefreshOperationByBuilding 호출함 | 활성 시트 전환. `biz:CommonData.CommonDataList` 재호출 |
| S7 | Plant 탭 조회 | FindButton → Find_Data → FindData_Plant:468 → `SCP.SCP0002_GET_LINE_MASTER` | Plant 시트 결과 표시 |
| S8 | Packer 탭 조회 | FindButton → Find_Data → Find_Packer:544 → `SCP.SCP0002_GET_LINE_MASTER_OSP` | Packer 시트 결과 표시 |
| S9 | Packer 행 추가 | Insert_Row:607. siMain 잠금 아님, 활성 시트 Packer 일 때 SCM_SITE_ID 셀을 콤보(dtPlantRowIns)로 바꿈 | 새 행 SCM_SITE_ID 콤보 선택. 행 추가 버튼 이름 확인 필요 |
| S10 | 그리드 콤보 선택 | SpdMain_ComboSelChange | 처리 내용 확인 필요 |
| S11 | 그리드 붙여넣기 | SpdMain_ClipboardPasted | 처리 내용 확인 필요 |
| S12 | 저장 | SaveButton → Save_Data:674 → `SCP.SCP0002_SAVE_LINE_MASTER_OSP` → Find_Data 재호출 | SCM_MST_LINE_OSP 반영, 재조회 결과 표시 |
| S13 | 편집 | EditButton:376. spdMain.ActiveSheetIndex 가 0 이 아닐 때 GetSheetInfo 호출 | 이후 처리 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls: cboValid ← biz:CommonData.YesOrNo
  → SetChangedControl → RefreshOperationByBuilding ← biz:CommonData.CommonDataList [code=LocationGroupByCapa]
  → InitSpread: Plant 탭 활성

[조회 조건 선택] cboDivision → clbPlantSite → clbBuilding → clbOperation → clbLine, cboValid
  (Refresh* 메서드 이름 기준 순서. 호출 순서 원문 확인 필요)

[탭 전환] SpdMain_ActiveSheetChanged → Plant / Packer 전환 → CommonDataList 재호출

[조회] FindButton → Find_Data
  → Plant 탭: FindData_Plant → SCP.SCP0002_GET_LINE_MASTER
  → Packer 탭: Find_Packer → SCP.SCP0002_GET_LINE_MASTER_OSP
  (Find_Data 분기 조건 확인 필요)

[편집] Packer 탭 행 추가(Insert_Row) → 셀 수정 → 붙여넣기(SpdMain_ClipboardPasted)

[저장] SaveButton → Save_Data → SCP.SCP0002_SAVE_LINE_MASTER_OSP → Find_Data 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R1 | 화면 시작 활성 시트는 Plant 임 | InitSpread:271~272 |
| R2 | sheetName 이 "Plant" 면 ChangeSheet(0), InitSheet(0). 그 외는 ChangeSheet(1), InitSheet(1) 임 | SetSpreadInit:279~285 |
| R3 | 메타 헤더 1행 생성함. SetSheetHeaderColumn(siMain, 1) | SetSpreadInit:287 |
| R4 | 탭 전환 분기는 ActiveSheet.SheetName 값 "Plant", "Packer" 2개임 | SpdMain_ActiveSheetChanged:312~323 |
| R5 | 행 추가 조건은 siMain != null, siMain.IsLock(siMain.SheetName) == false, 활성 시트 "Packer" 임 | Insert_Row:607 |
| R6 | Packer 새 행 SCM_SITE_ID 콤보는 CODE, NAME 컬럼 사용함 | Insert_Row:598~599 |
| R7 | 탭 전환 시 조회 조건 목록은 CODE, NAME 컬럼으로 바꿈 | SetChangedControl_Osp:245~246 |
| R8 | 조회 조건 체크 값은 CODE 컬럼 읽음 | GetCheckedListValue 173, 181, 189~192, 210~211 |
| R9 | 저장 SP 는 SCP0002_SAVE_LINE_MASTER_OSP 1개임. Plant 탭 저장 SP 없음 | endpoints.csv Save_Data:674 |
| R10 | 저장 SP 가 SCM_MST_LINE_OSP 를 UPDATE, INSERT 하고 SCM_MST_LINE_OSP_H 에 이력 INSERT 함 | endpoints.csv |
| R11 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 호출해 SCM_SYS_LOG_BATCH 에 로그 INSERT 함 | endpoints.csv |
| R12 | 저장 SP 에 DELETE 문 없음. 행 삭제 처리 방식 확인 필요 | endpoints.csv |
| R13 | 저장 뒤 Find_Data 재호출함 | flow.csv SaveButton 경로 |
| R14 | EditButton 은 spdMain != null 이고 ActiveSheetIndex != 0 일 때 GetSheetInfo 호출함 | EditButton:376 |
| R15 | 그리드 필수 판정은 USER_SELECTABLE_FLAG='N' 임. 메타 시트 3개 선택 컬럼 0건 | grid_rule 규칙 |
| R16 | SP 내부 분기 조건, 조회 조건 필수값, 입력값 검증, 날짜 및 버킷 규칙은 Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름 표

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 핸들러, 버튼 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 확인 필요 | 확인 필요 | 없음 | Form_Load → InitControls:146, 필드 dtYesOrNo:54 |
| `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN. REF STRING_SPLIT | 없음 | Form_Load, ClbDivision_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, SpdMain_ActiveSheetChanged |
| `SCP.SCP0002_GET_LINE_MASTER` | SCP0002_GET_LINE_MASTER | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION. REF FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION, STRING_SPLIT | 없음 | FindButton → FindData_Plant:468, SaveButton 뒤 재조회 |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | SCP0002_GET_LINE_MASTER_OSP | SCM_MST_LINE_OSP, SCM_MST_SITE. REF STRING_SPLIT | 없음 | FindButton → Find_Packer:544, SaveButton 뒤 재조회 |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | SCP0002_SAVE_LINE_MASTER_OSP | REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | UPDATE SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP_H, INSERT SCM_SYS_LOG_BATCH (EXEC PR_SCM_SYS_LOG_BATCH) | SaveButton → Save_Data:674 |

## 6. division, 권한별 변형

| 구분 | 사실 |
|---|---|
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| 표시 컬럼 수 | 14개 division 동일함. Line Master 12, Plant 12, Packer 8 |
| 코드 분기 | division 변수 비교 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출, 확인 필요 |
| 메뉴 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 사용자 저장값 | TB_FX_SearchCondition 98행, SCM_MST_TITLESET_USER 12행, TB_FX_Favorite 7행 |

## 7. 외부 인터페이스

Fact Pack 추출 0건.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| Q1 | `biz:CommonData.YesOrNo` SP, 참조 테이블 | endpoints.csv SP 빈칸 |
| Q2 | Find_Data 의 FindData_Plant, Find_Packer 분기 조건 | flow.csv 경로 2개만 있음 |
| Q3 | Plant 탭 편집, 저장 가능 여부 | 저장 SP OSP 1개 |
| Q4 | Packer 행 삭제 처리 | 저장 SP DELETE 0건 |
| Q5 | RefreshOperationByBuilding:166 결과 반영 컨트롤 | 원문 대조 필요 |
| Q6 | clbPlantSite, clbBuilding, clbLine 목록 데이터 출처 | Refresh* 메서드 엔드포인트 미추출 |
| Q7 | ClbOperation_SelectedIndexChanged, SpdMain_ComboSelChange, SpdMain_ClipboardPasted 처리 내용 | 엔드포인트 0건 |
| Q8 | 필드 dtYesOrNo:54 실행 시점 | 진입점 미연결 |
| Q9 | EditButton:376 이후 처리 | GetSheetInfo 호출만 추출 |
| Q10 | Line Master 메타 17행 폐기 여부 | 코드 참조 0건 |
| Q11 | SP 내부 분기, 필수값, 검증 규칙 | SP 본문 미추출 |
| Q12 | 업무 목적 원문 | Fact Pack 에 없음 |

=== FILE: screen_design.md ===

# SCP0002 Line Master 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0002 |
| 명칭 | "SCP0002_LineMaster" (Designer.cs:487 Form Text) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 도메인 | SCP |
| 화면 유형 | 조회 조건 + 탭 그리드 2개(Plant, Packer) |
| 활성 엔드포인트 | 5개 |

## 2. 화면 레이아웃

SplitContainer 0건. Dock 기준 상하 배치임.

| 영역 | 컨트롤 | parent | Dock | Size | 비율 |
|---|---|---|---|---|---:|
| 상단 조회 조건 | usrConditionPanel1 | this | Top | 1093x65 | 11.3% |
| 조회 조건 내부 | usrLayoutControl2 | usrConditionPanel1 | Fill | 1093x65 | |
| 하단 그리드 | spdMain | this | Fill | 1093x509 | 88.7% |
| 배치 미확인 | usrLayoutControl1 | 없음 | Fill | 657x184 | 확인 필요 |

비율은 높이 65, 509 합계 574 기준임.

```
+------------------------------------------------------------------ 1093 ---+
| usrConditionPanel1 (Dock Top, H 65, HidePanel)                            |
|  usrLayoutControl2 (Dock Fill) / layoutControlGroup2 1093x70              |
|  1줄 후보: [Division 239][Plant Site 195][Building 224][Operation 248]    |
|            [emptySpaceItem1 167]                       폭 합계 1073       |
|  2줄 후보: [Line 239][Valid 195][emptySpaceItem5 639]  폭 합계 1073       |
+---------------------------------------------------------------------------+
| spdMain (Dock Fill, H 509)                                                |
|  탭: [Plant] [Packer]                                                     |
|  Plant  = SpdSheet.shtMain   (CreateSpread:255)                           |
|  Packer = SpdSheet.shtPacker (CreateSpread:258)                           |
|                                                                           |
+---------------------------------------------------------------------------+
  버튼 영역: FindButton, SaveButton, EditButton (프레임워크 버튼. 위치 확인 필요)
  팝업: 추출 0건
```

- 줄 배치는 항목 폭 합계가 1073 으로 같은 조합 기준임. Designer Location 원문 미추출, 줄 순서와 항목 순서 확인 필요.
- usrLayoutControl1, layoutControlGroup1 (657x184) 은 parent 없음. 화면 표시 여부 확인 필요.

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당 없음 | 없음 | 배치 확인 뒤 결정 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType HidePanel | 해당 없음 | 없음 | 조회 조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회 조건 배치 그리드 |
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem 이름 Division, Text 미추출) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox 단일 선택 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbBuilding | UsrCheckedList | "Building" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbBuilding_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" | 목록 `biz:CommonData.YesOrNo`, 선택값 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox 단일 선택 |
| spdMain | FpSpread | 없음 | 활성 시트 Plant | 해당 없음 | ActiveSheetChanged → SpdMain_ActiveSheetChanged, ComboSelChange → SpdMain_ComboSelChange, ClipboardPasted → SpdMain_ClipboardPasted | Wijmo FlexGrid 2개 + 탭 |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | 해당 없음 | 없음 | 코드 생성 시트 Plant, Packer 와 관계 확인 필요 |

## 4. 그리드 명세

공통 사항
- 출처: SCM_MST_SHEET_COLUMNS 43행 (Line Master 17, Plant 17, Packer 9). 코드 하드코딩 컬럼 0건.
- 14개 division 표시 결과 동일함.
- 컬럼 순서는 grid_effective 알파벳 순 추출임. 표시 순서 확인 필요.
- 셀 타입은 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출. 확인 필요.
- 라벨 끝 '*' 표기 의미 확인 필요.
- 헤더 스타일: ColumnHeaderDefaultEnhanced 상속, HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red (Designer.cs:447~450).

### 4-1. Plant (SpdSheet.shtMain, META+코드연결, 표시 12 / 숨김 5)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| SCM_SITE_ID | Plant Site Code | 확인 필요 | META | 14개 기본 | 확인 필요 |
| SITE_DESCRIPTION | Plant Site | 확인 필요 | META | 14개 기본 | 확인 필요 |
| FACTORY_ID | Building Code* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| FACTORY_NAME | Building | 확인 필요 | META | 14개 기본 | 확인 필요 |
| OPERATION_ID | Operation Code* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| OPERATION_NAME | Operation | 확인 필요 | META | 14개 기본 | 확인 필요 |
| LINE_ID | Line Code* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| LINE_NAME | Line* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| LINE_SETUP_GROUP_ID | Line Setup Group | 확인 필요 | META | 14개 기본 | 확인 필요 |
| ELECTRODE_TYPE | Electrode Type | 확인 필요 | META | 14개 기본 | 확인 필요 |
| ACTIVE_FLAG | Valid* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| COMPANY_ID | COMPANY_ID* | 확인 필요 | META | 14개 숨김 | 해당 없음 |
| PLANT_ID | PLANT_ID* | 확인 필요 | META | 14개 숨김 | 해당 없음 |
| SITE_ID | SITE_ID* | 확인 필요 | META | 14개 숨김 | 해당 없음 |
| LOCATION_CODE | Location Code | 확인 필요 | META | 14개 숨김 | 해당 없음 |
| LOCATION_DESCRIPTION | Location | 확인 필요 | META | 14개 숨김 | 해당 없음 |

Plant 탭 저장 SP 없음. 편집 가능 여부 확인 필요.

### 4-2. Packer (SpdSheet.shtPacker, META+코드연결, 표시 8 / 숨김 1)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| SCM_SITE_ID | Plant Site Code* | 새 행 콤보 (SetCellTypeCombo, dtPlantRowIns) | META + 코드 셀 타입 | 14개 기본 | 새 행 콤보 선택. 기존 행 확인 필요 |
| SITE_DESCRIPTION | Plant Site | 확인 필요 | META | 14개 기본 | 확인 필요 |
| LINE_ID | Line Code* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| LINE_NAME | Line* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| RACK_YN | Rack* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| SCS_PROD_AMEND | SCS Prod Amend | 확인 필요 | META | 14개 기본 | 확인 필요 |
| VALID_YN | Valid* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| OPERATION_ID | OPERATION_ID | 확인 필요 | META | 14개 숨김 | 해당 없음 |

### 4-3. Line Master (메타 정의만, 코드 미참조)

- 메타 17행, 표시 12, 숨김 5. 컬럼, 헤더는 Plant 와 같음.
- AddSheet, ChangeSheet 호출 0건. 화면에 탭 생성 안 함. 폐기 후보임.

## 5. 액션 명세

| 버튼, 이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load | InitControls, SetChangedControl, InitSpread | `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | cboValid 목록, 조회 조건 목록, Plant 탭 활성 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | SetChangedControl → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` | 반영 컨트롤 확인 필요 |
| clbPlantSite 변경 | ClbPlantSite_SelectedIndexChanged | RefreshOperationByBuilding | `biz:CommonData.CommonDataList` | 반영 컨트롤 확인 필요 |
| clbBuilding 변경 | ClbBuilding_SelectedIndexChanged | RefreshOperationByBuilding | `biz:CommonData.CommonDataList` | 반영 컨트롤 확인 필요 |
| clbOperation 변경 | ClbOperation_SelectedIndexChanged | 확인 필요 | 없음 | 확인 필요 |
| 탭 전환 | SpdMain_ActiveSheetChanged | 시트명 "Plant" → ChangeSheet/ChangeActiveSheet(Plant). "Packer" → ChangeSheet/ChangeActiveSheet(Packer). SetChangedControl → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` | 활성 시트 전환, 조회 조건 목록 갱신 |
| 그리드 콤보 선택 | SpdMain_ComboSelChange | 확인 필요 | 없음 | 확인 필요 |
| 그리드 붙여넣기 | SpdMain_ClipboardPasted | 확인 필요 | 없음 | 확인 필요 |
| FindButton (Plant 탭) | Find_Data → FindData_Plant | ChangeSheet(Plant):449 뒤 조회 | `SCP.SCP0002_GET_LINE_MASTER` | Plant 시트 |
| FindButton (Packer 탭) | Find_Data → Find_Packer | ChangeSheet(Packer):523 뒤 조회 | `SCP.SCP0002_GET_LINE_MASTER_OSP` | Packer 시트 |
| SaveButton | Save_Data | 저장 뒤 Find_Data 재호출 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, 재조회 `SCP.SCP0002_GET_LINE_MASTER`, `SCP.SCP0002_GET_LINE_MASTER_OSP` | Packer 저장 반영, 재조회 결과 표시 |
| 행 추가 | Insert_Row | 잠금 아님, Packer 탭일 때 SCM_SITE_ID 콤보 셀 지정 | 없음 | 새 행 추가 |
| EditButton | EditButton | ActiveSheetIndex != 0 일 때 GetSheetInfo | 없음 | 확인 필요 |
| 진입점 미연결 | 필드 dtYesOrNo:54 | Data.Common → Data.CallBizData | `biz:CommonData.YesOrNo` | 실행 시점 확인 필요 |

## 6. 검증, 메시지

| 항목 | 내용 |
|---|---|
| 행 추가 차단 | siMain.IsLock(siMain.SheetName) == true 면 Insert_Row:607 처리 안 함 |
| 행 추가 대상 시트 | 활성 시트 "Packer" 일 때만 SCM_SITE_ID 콤보 지정 |
| 조회 조건 필수값 | 확인 필요 |
| 저장 전 검증 | 확인 필요 |
| 메시지 원문 | Fact Pack 추출 0건. 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| 그룹 메뉴 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출, 확인 필요 |
| 버튼 | FindButton, SaveButton, EditButton 추출. 행 추가, 삭제 버튼 이름 확인 필요 |
| 시트 잠금 | Insert_Row 가 siMain.IsLock 값을 확인함. 잠금 설정 출처 확인 필요 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | spdMain FpSpread 시트 2개 (Plant, Packer) | Wijmo FlexGrid 2개 + 탭 |
| 2 | SCM_MST_SHEET_COLUMNS 43행 | Plant 17행, Packer 9행 컬럼 메타 이관함. Line Master 17행 이관 여부 결정 필요 |
| 3 | UsrCheckedList 4개 (clbPlantSite, clbBuilding, clbOperation, clbLine) | Wijmo MultiSelect. 체크 값 CODE 컬럼 사용 |
| 4 | Packer SCM_SITE_ID SetCellTypeCombo(dtPlantRowIns) | 새 행 SCM_SITE_ID 컬럼 DataMap. CODE, NAME 매핑 |
| 5 | SP 3개와 UP_FX_GetCommonDataList 가 STRING_SPLIT 참조 | Oracle 19c 에 STRING_SPLIT 없음. 문자열 분리 함수로 변환 필요 |
| 6 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 객체 존재 여부 확인 필요 |
| 7 | usrConditionPanel1 HidePanel | 조회 조건 접기 동작 확인 필요 |
| 8 | 헤더 NoteIndicatorColor Red | 셀 메모 표시 사용 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴 위치 |
| 2 | 조회 조건 줄 배치, 항목 순서 (Designer Location 미추출) |
| 3 | usrLayoutControl1, spdMain_Sheet1 사용 여부 |
| 4 | cboDivision 라벨 원문, 조회 조건 초기값, 필수 여부 |
| 5 | 그리드 컬럼 표시 순서, 셀 타입, 편집 가능 컬럼 |
| 6 | Find_Data 탭별 분기 조건 |
| 7 | ClbOperation_SelectedIndexChanged, SpdMain_ComboSelChange, SpdMain_ClipboardPasted, EditButton 처리 |
| 8 | 검증 메시지 원문 |
| 9 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 |
| 10 | AddSheet 인자 1, 1, 30 의미 |

=== FILE: unit_test.md ===

# SCP0002 Line Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0002-001 | 초기화 | 로그인, SCP0002 메뉴 권한 있음 | SCP0002 화면 열기 | 없음 | cboValid 에 YesOrNo 목록 표시함. spdMain 활성 탭 Plant 임 | Form_Load, InitControls:146, `biz:CommonData.YesOrNo`, Plant |
| TC-SCP0002-002 | 초기화 | TC-001 상태 | 화면 열기 뒤 clbOperation 목록 확인 | 없음 | LocationGroupByCapa 공통코드 호출 1회 발생함. 반영 컨트롤은 AS-IS 실측값과 같음 | Form_Load, `biz:CommonData.CommonDataList`, UP_FX_GetCommonDataList |
| TC-SCP0002-003 | 그리드 | TC-001 상태 | spdMain 탭 목록 확인 | 없음 | 탭 2개 Plant, Packer 표시함. Line Master 탭 없음 | Line Master, Plant, Packer, CreateSpread:255, 258 |
| TC-SCP0002-004 | 이벤트 | TC-001 상태 | cboDivision 값 변경 | Division 81 → 82 | CommonDataList 재호출함. clbPlantSite, clbBuilding, clbOperation 목록 변경 결과가 AS-IS 실측값과 같음 | ClbDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-005 | 이벤트 | cboDivision 선택됨 | clbPlantSite 항목 체크 변경 | Plant Site 1건 체크 | CommonDataList 재호출함. 목록 변경 결과가 AS-IS 실측값과 같음 | ClbPlantSite_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-006 | 이벤트 | clbPlantSite 체크됨 | clbBuilding 항목 체크 변경 | Building 1건 체크 | CommonDataList 재호출함. clbOperation 목록이 AS-IS 실측값과 같음 | ClbBuilding_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0002-007 | 이벤트 | clbBuilding 체크됨 | clbOperation 항목 체크 변경 | Operation 1건 체크 | 엔드포인트 호출 0건. clbLine 목록 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | ClbOperation_SelectedIndexChanged |
| TC-SCP0002-008 | 이벤트 | Plant 탭 활성 | spdMain 에서 Packer 탭 선택 | 없음 | Packer 시트 활성. CommonDataList 재호출함. 조회 조건 목록이 CODE, NAME 기준으로 바뀜 | SpdMain_ActiveSheetChanged:322~323, SetChangedControl_Osp:245~246, `biz:CommonData.CommonDataList`, Packer |
| TC-SCP0002-009 | 이벤트 | Packer 탭 활성 | spdMain 에서 Plant 탭 선택 | 없음 | Plant 시트 활성. CommonDataList 재호출함 | SpdMain_ActiveSheetChanged:312~313, `biz:CommonData.CommonDataList`, Plant |
| TC-SCP0002-010 | 이벤트 | Packer 탭 행 추가됨 | 새 행 SCM_SITE_ID 콤보에서 값 선택 | Plant Site Code 1건 | 선택 뒤 셀 값 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | SpdMain_ComboSelChange, Packer |
| TC-SCP0002-011 | 이벤트 | Packer 탭 조회됨 | 엑셀 2행 복사 뒤 spdMain 에 붙여넣기 | 2행 8컬럼 | 붙여넣기 뒤 행 상태, 셀 값이 AS-IS 실측값과 같음 (처리 내용 확인 필요) | SpdMain_ClipboardPasted, Packer |
| TC-SCP0002-012 | 조회 | Plant 탭 활성, 조회 조건 선택됨 | FindButton 클릭 | Division 81, Valid Y | Plant 시트에 결과 표시함. 행 수가 SP 실행 결과와 같음 | FindButton, FindData_Plant:468, `SCP.SCP0002_GET_LINE_MASTER`, SCP0002_GET_LINE_MASTER, Plant |
| TC-SCP0002-013 | 조회 | Packer 탭 활성, 조회 조건 선택됨 | FindButton 클릭 | Division 81, Valid Y | Packer 시트에 결과 표시함. 행 수가 SP 실행 결과와 같음 | FindButton, Find_Packer:544, `SCP.SCP0002_GET_LINE_MASTER_OSP`, SCP0002_GET_LINE_MASTER_OSP, Packer |
| TC-SCP0002-014 | 조회 | Plant 탭 활성 | 데이터 없는 조건으로 FindButton 클릭 | clbLine 에 없는 Line 조합 | Plant 시트 0행 표시함. 오류 없음. 안내 메시지 원문 확인 필요 | `SCP.SCP0002_GET_LINE_MASTER`, Plant |
| TC-SCP0002-015 | 조회 | Packer 탭 활성, SP 오류 유발 환경 | FindButton 클릭 | SP 권한 제거 또는 SP 오류 응답 | 오류 메시지 표시함. 기존 그리드 상태 유지 여부가 AS-IS 실측값과 같음 | `SCP.SCP0002_GET_LINE_MASTER_OSP`, Packer |
| TC-SCP0002-016 | 그리드 | TC-012 조회됨 | Plant 시트 컬럼 표시 확인 | 없음 | 표시 12개 DIVISION_ID, SCM_SITE_ID, SITE_DESCRIPTION, FACTORY_ID, FACTORY_NAME, OPERATION_ID, OPERATION_NAME, LINE_ID, LINE_NAME, LINE_SETUP_GROUP_ID, ELECTRODE_TYPE, ACTIVE_FLAG. 숨김 5개 COMPANY_ID, PLANT_ID, SITE_ID, LOCATION_CODE, LOCATION_DESCRIPTION | Plant, SetSheetHeaderColumn:287, SCM_MST_SHEET_COLUMNS |
| TC-SCP0002-017 | 그리드 | TC-013 조회됨 | Packer 시트 컬럼 표시 확인 | 없음 | 표시 8개 DIVISION_ID, SCM_SITE_ID, SITE_DESCRIPTION, LINE_ID, LINE_NAME, RACK_YN, SCS_PROD_AMEND, VALID_YN. 숨김 OPERATION_ID 1개 | Packer, SetSheetHeaderColumn:287, SCM_MST_SHEET_COLUMNS |
| TC-SCP0002-018 | 그리드 | Packer 탭 활성, 시트 잠금 아님 | 행 추가 실행 | 없음 | 새 행 추가함. SCM_SITE_ID 셀이 콤보이고 목록은 CODE, NAME 임 | Insert_Row:598~607, Packer |
| TC-SCP0002-019 | 그리드 | Packer 탭 활성, 시트 잠금 상태 | 행 추가 실행 | 없음 | 행 추가 안 함 | Insert_Row:607, Packer |
| TC-SCP0002-020 | 저장 | TC-013 조회됨 | Packer 기존 행 RACK_YN 수정 뒤 SaveButton 클릭 | RACK_YN Y → N | SCM_MST_LINE_OSP UPDATE, SCM_MST_LINE_OSP_H INSERT, SCM_SYS_LOG_BATCH INSERT 발생함. 저장 뒤 재조회 결과에 N 표시함 | SaveButton, Save_Data:674, `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP, `SCP.SCP0002_GET_LINE_MASTER_OSP`, Packer |
| TC-SCP0002-021 | 저장 | TC-018 새 행 있음 | 새 행 필수 컬럼 입력 뒤 SaveButton 클릭 | SCM_SITE_ID 콤보 선택, LINE_ID, LINE_NAME, RACK_YN, VALID_YN 입력 | SCM_MST_LINE_OSP INSERT 1건 발생함. 재조회 결과에 새 행 표시함 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP, Packer |
| TC-SCP0002-022 | 저장 | Packer 탭 수정 행 있음, SP 오류 유발 환경 | SaveButton 클릭 | 중복 키 또는 SP 오류 응답 | 오류 메시지 표시함. SCM_MST_LINE_OSP 변경 0건. 메시지 원문 확인 필요 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, SCP0002_SAVE_LINE_MASTER_OSP |
| TC-SCP0002-023 | 저장 | Plant 탭 조회됨 | Plant 셀 수정 시도 뒤 SaveButton 클릭 | ELECTRODE_TYPE 값 변경 | SCM_MST_LINE_SN 변경 0건. 저장 뒤 Find_Data 재조회 결과가 AS-IS 실측값과 같음 (Plant 저장 경로 확인 필요) | SaveButton, `SCP.SCP0002_SAVE_LINE_MASTER_OSP`, `SCP.SCP0002_GET_LINE_MASTER`, SCP0002_GET_LINE_MASTER, Plant |
| TC-SCP0002-024 | 이벤트 | Packer 탭 활성 (ActiveSheetIndex 1) | EditButton 클릭 | 없음 | GetSheetInfo 호출함. 이후 화면 변화가 AS-IS 실측값과 같음 (처리 내용 확인 필요) | EditButton:376, Packer |
| TC-SCP0002-025 | 권한 | 권한 그룹별 시험 계정 준비 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 상태 확인 | TB_FX_GroupMenuAuth 13행 그룹 | 버튼 활성 상태가 그룹 권한값과 같음 (C/R/U/D 값 확인 필요) | TB_FX_GroupMenuAuth, FindButton, SaveButton |
| TC-SCP0002-026 | division | division 14개 시험 계정 준비 | division 별로 Plant, Packer 탭 조회 뒤 표시 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 표시 컬럼 Plant 12, Packer 8 동일함 | Plant, Packer, grid_effective.csv |

<br>

| 근거 항목 | TC-ID |
|---|---|
| Form_Load | 001, 002 |
| ClbDivision_SelectedIndexChanged | 004 |
| ClbPlantSite_SelectedIndexChanged | 005 |
| ClbBuilding_SelectedIndexChanged | 006 |
| ClbOperation_SelectedIndexChanged | 007 |
| SpdMain_ActiveSheetChanged | 008, 009 |
| SpdMain_ComboSelChange | 010 |
| SpdMain_ClipboardPasted | 011 |
| `biz:CommonData.YesOrNo` | 001 |
| `biz:CommonData.CommonDataList` | 002, 004, 005, 006, 008, 009 |
| `SCP.SCP0002_GET_LINE_MASTER` | 012, 014, 023 |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | 013, 015, 020 |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | 020, 021, 022, 023 |
| Line Master | 003 |
| Plant | 001, 003, 009, 012, 014, 016, 023, 026 |
| Packer | 003, 008, 010, 011, 013, 015, 017~022, 024, 026 |

주석 처리 호출 0건이라 해당 테스트 케이스 없음.
