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
