=== FILE: analysis.md ===
# SCP0002 Line Master AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0002 |
| 도메인 | SCP |
| 클래스 | SCP0002_LineMaster |
| Form Text | "SCP0002_LineMaster" (Designer.cs:487) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.csproj |
| 활성 엔드포인트 | 5종 |
| 주석 처리된 호출 | 0건 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\Properties\AssemblyInfo.cs | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.cs | 1027 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.Designer.cs | 539 |
| shared | 없음 (Fact Pack 미추출) | |
| legacy | 없음 (Fact Pack 미추출) | |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| this.Load | Form_Load → InitControls | 146 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 확인 필요 |
| this.Load | Form_Load → InitControls → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| FindButton | FindButton → Find_Data → FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` | MATCH | SCP0002_GET_LINE_MASTER |
| FindButton | FindButton → Find_Data → Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | SCP0002_GET_LINE_MASTER_OSP |
| SaveButton | SaveButton → Save_Data | 674 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | MATCH | SCP0002_SAVE_LINE_MASTER_OSP |
| SaveButton | SaveButton → Save_Data → Find_Data → FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` | MATCH | SCP0002_GET_LINE_MASTER |
| SaveButton | SaveButton → Save_Data → Find_Data → Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | SCP0002_GET_LINE_MASTER_OSP |
| 진입점 미연결 | 필드 dtYesOrNo | 54 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 확인 필요 |

- Find_Data 가 FindData_Plant 와 Find_Packer 중 무엇을 부르는지 정하는 분기 조건은 Fact Pack 에 없음. 활성 시트 기준 분기 여부 확인 필요.
- 저장 SP 는 SCP0002_SAVE_LINE_MASTER_OSP 1개임. Plant 시트 저장 SP 없음.
- 저장 뒤 Find_Data 를 다시 호출함.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 확인 필요 | 경유 Data.Common → Data.CallBizData. 참조 테이블 확인 필요 |
| `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT SCM_MST_OPERATION_SN, REF STRING_SPLIT |
| `SCP.SCP0002_GET_LINE_MASTER` | MATCH | 1 | SCP0002_GET_LINE_MASTER | REF FN_GET_DIVISION_NAME, REF FN_GET_SCM_SITE_DESCRIPTION, SELECT SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION, REF STRING_SPLIT |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | 1 | SCP0002_GET_LINE_MASTER_OSP | SELECT SCM_MST_LINE_OSP, SCM_MST_SITE, REF STRING_SPLIT |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | MATCH | 1 | SCP0002_SAVE_LINE_MASTER_OSP | EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, INSERT SCM_MST_LINE_OSP_H, UPDATE SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP, INSERT SCM_SYS_LOG_BATCH |

- YesOrNo 호출 2건은 InitControls:146(UsrComboBox.DataBind 경유)과 필드 dtYesOrNo:54(Data.Common 경유)임.
- UsrComboBox 컨트롤은 cboValid 1개뿐임. InitControls:146 DataBind 대상은 cboValid 로 봄. 코드 원문 대조 확인 필요.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 호출 엔드포인트 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:114 | YesOrNo, CommonDataList |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:295 | CommonDataList |
| clbPlantSite | SelectedIndexChanged | `ClbPlantSite_SelectedIndexChanged` | InitEvent:296 | CommonDataList |
| clbBuilding | SelectedIndexChanged | `ClbBuilding_SelectedIndexChanged` | InitEvent:297 | CommonDataList |
| clbOperation | SelectedIndexChanged | `ClbOperation_SelectedIndexChanged` | InitEvent:298 | 없음. 처리 내용 확인 필요 |
| spdMain | ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | InitEvent:300 | CommonDataList |
| spdMain | ComboSelChange | `SpdMain_ComboSelChange` | InitEvent:301 | 없음. 처리 내용 확인 필요 |
| spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:302 | 없음. 처리 내용 확인 필요 |

- 조회 조건 연쇄 갱신 메서드: RefreshPlantSiteByDivision:173, RefreshBuildingByPlantSite:181, RefreshLine:189~192, RefreshtLineByPlantPacker:210~211. 해당 줄은 CString.GetCheckedListValue 로 체크 값(CODE)을 읽음. 각 목록의 데이터 출처 엔드포인트는 Fact Pack 에 없음.
- SpdMain_ActiveSheetChanged 는 시트 이름이 "Plant" 면 ChangeSheet/ChangeActiveSheet(Plant, 312~313), "Packer" 면 ChangeSheet/ChangeActiveSheet(Packer, 322~323) 실행함.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 항목 | 내용 |
|---|---|
| Spread | spdMain 1개 |
| 코드 생성 시트 | Plant(SpdSheet.shtMain, CreateSpread:255), Packer(SpdSheet.shtPacker, CreateSpread:258). AddSheet 인자 1, 1, 30 |
| 초기 활성 시트 | InitSpread:271~272 ChangeSheet(0) → ChangeActiveSheet(Plant) |
| 시트 초기화 | SetSpreadInit:279~280 Plant 면 ChangeSheet(0)/InitSheet(0), 284~285 그 외 ChangeSheet(1)/InitSheet(1) |
| 메타 컬럼 생성 | SetSpreadInit:287 SpreadInfo.SetSheetHeaderColumn(siMain, 1). 헤더 1행 |
| 메타 테이블 | SCM_MST_SHEET_COLUMNS 43행 (Line Master 17, Plant 17, Packer 9) |
| 코드 표시 변경 | Designer.cs:447~450 ColumnHeaderDefaultEnhanced 스타일 HorizontalAlignment General, NoteIndicatorColor Red, VerticalAlignment General |
| 코드 셀 타입 | Insert_Row:607 Packer 시트이고 잠금 아닐 때 SCM_SITE_ID 컬럼에 SetCellTypeCombo(dtPlantRowIns) |

| 시트 | 연결 규칙 | 메타 컬럼 | 표시 | 숨김 |
|---|---|---:|---:|---:|
| Line Master | 메타 정의만, 코드 미참조 | 17 | 12 | 5 |
| Plant | META+코드연결 | 17 | 12 | 5 |
| Packer | META+코드연결 | 9 | 8 | 1 |

### division별 차이

- 대상 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC.
- 14개 division 표시 컬럼 수 동일함. Line Master 12, Plant 12, Packer 8.
- 코드 분기 division 비교 0건. 분기 조건 판단불가 0건.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | `biz:CommonData.YesOrNo` 호출 SP, 참조 테이블 | Fact Pack 에 SP 없음 |
| 2 | Find_Data 의 Plant/Packer 분기 조건 | flow.csv 에 두 경로만 있음 |
| 3 | Plant 시트 저장 경로 | 저장 SP 는 OSP 1개뿐임. Plant 시트 읽기 전용 여부 미확인 |
| 4 | Line Master 시트 메타 17행 사용 여부 | 코드 참조 0건, 폐기 후보 |
| 5 | SetSheetHeaderColumn:287 이 Plant/Packer 분기 밖인지 | grid_code.csv 시트 힌트 1만 있음 |
| 6 | SpdMain_ComboSelChange, SpdMain_ClipboardPasted, ClbOperation_SelectedIndexChanged 처리 내용 | 엔드포인트 없음 |
| 7 | clbPlantSite, clbBuilding, clbLine 데이터 출처 | Refresh* 메서드 엔드포인트 미추출 |
| 8 | RefreshOperationByBuilding:166 결과를 채우는 컨트롤 | clbOperation 으로 봄. 원문 대조 필요 |
| 9 | 필드 dtYesOrNo:54 실행 시점 | 진입점 미연결로 분류됨 |
| 10 | usrLayoutControl1(657x184) 배치 위치 | parent 없음 |
| 11 | EditButton:376 처리 내용 | GetSheetInfo 호출만 추출됨 |
| 12 | 삭제 처리 | SAVE SP 에 DELETE 문 없음 |

=== FILE: source_links.md ===
# SCP0002 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:54](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L54) | 필드 dtYesOrNo | 54 | `biz:CommonData.YesOrNo` (Data.Common → Data.CallBizData) |
| [SCP0002_LineMaster.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L146) | InitControls | 146 | `biz:CommonData.YesOrNo` (UsrComboBox.DataBind) |
| [SCP0002_LineMaster.cs:166](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L166) | RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] |
| [SCP0002_LineMaster.cs:468](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L468) | FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` |
| [SCP0002_LineMaster.cs:544](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L544) | Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` |
| [SCP0002_LineMaster.cs:674](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L674) | Save_Data | 674 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP` |

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:114](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L114) | .ctor | 114 | this.Load += Form_Load |
| [SCP0002_LineMaster.cs:295](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L295) | InitEvent | 295 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L296) | InitEvent | 296 | clbPlantSite.SelectedIndexChanged += ClbPlantSite_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L297) | InitEvent | 297 | clbBuilding.SelectedIndexChanged += ClbBuilding_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:298](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L298) | InitEvent | 298 | clbOperation.SelectedIndexChanged += ClbOperation_SelectedIndexChanged |
| [SCP0002_LineMaster.cs:300](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L300) | InitEvent | 300 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0002_LineMaster.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L301) | InitEvent | 301 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0002_LineMaster.cs:302](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L302) | InitEvent | 302 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |

## 조회 조건 연쇄 (GetCheckedListValue, CODE 읽기)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L173) | RefreshPlantSiteByDivision | 173 | CString.GetCheckedListValue |
| [SCP0002_LineMaster.cs:181](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L181) | RefreshBuildingByPlantSite | 181 | CString.GetCheckedListValue |
| [SCP0002_LineMaster.cs:189](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L189) | RefreshLine | 189~192 | CString.GetCheckedListValue 4회 |
| [SCP0002_LineMaster.cs:210](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L210) | RefreshtLineByPlantPacker | 210~211 | CString.GetCheckedListValue 2회 |

## Grid 구성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:255](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L255) | CreateSpread | 255~256 | AddSheet(spdMain, SpdSheet.shtMain, 1, 1, 30), GetSheetInfo |
| [SCP0002_LineMaster.cs:258](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L258) | CreateSpread | 258~261 | AddSheet(spdMain, SpdSheet.shtPacker, 1, 1, 30), GetSheetInfo, ChangeSheet |
| [SCP0002_LineMaster.cs:271](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L271) | InitSpread | 271~272 | ChangeSheet(0), ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0002_LineMaster.cs:279](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L279) | SetSpreadInit | 279~285 | sheetName.Equals("Plant") 분기 ChangeSheet/InitSheet 0 또는 1 |
| [SCP0002_LineMaster.cs:287](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L287) | SetSpreadInit | 287 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0002_LineMaster.cs:312](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L312) | SpdMain_ActiveSheetChanged | 312~313 | Plant 시트 ChangeSheet, ChangeActiveSheet |
| [SCP0002_LineMaster.cs:322](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L322) | SpdMain_ActiveSheetChanged | 322~323 | Packer 시트 ChangeSheet, ChangeActiveSheet |
| [SCP0002_LineMaster.cs:376](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L376) | EditButton | 376 | GetSheetInfo, 조건 spdMain != null 이고 ActiveSheetIndex != 0 |
| [SCP0002_LineMaster.cs:449](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L449) | FindData_Plant | 449 | ChangeSheet(SpdSheet.shtMain) |
| [SCP0002_LineMaster.cs:523](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L523) | Find_Packer | 523 | ChangeSheet(SpdSheet.shtPacker) |
| [SCP0002_LineMaster.cs:607](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L607) | Insert_Row | 607 | SCM_SITE_ID SetCellTypeCombo(dtPlantRowIns), Packer 시트 |
| [SCP0002_LineMaster.Designer.cs:447](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L447) | InitializeComponent | 447~450 | ColumnHeaderDefaultEnhanced 정렬 General, NoteIndicatorColor Red |

## 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.cs:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L245) | SetChangedControl_Osp | 245~246 | drRow, dr 의 CODE, NAME |
| [SCP0002_LineMaster.cs:598](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.cs#L598) | Insert_Row | 598~599 | drRow 의 CODE, NAME, dr 의 CODE |

## Designer 배치

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0002_LineMaster.Designer.cs:96](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L96) | InitializeComponent | 96~101 | usrConditionPanel1 Dock Top, 1093x65, HidePanel |
| [SCP0002_LineMaster.Designer.cs:350](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L350) | InitializeComponent | 350~417 | 조회 조건 LayoutControlItem 6개 Control, Text |
| [SCP0002_LineMaster.Designer.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L425) | InitializeComponent | 425~430 | spdMain Dock Fill, 1093x509 |
| [SCP0002_LineMaster.Designer.cs:487](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0002_LineMaster/SCP0002_LineMaster.Designer.cs#L487) | InitializeComponent | 487 | Form Text "SCP0002_LineMaster" |

=== FILE: web_components.md ===
# SCP0002 화면 구성 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem 이름 Division, Text 미추출) | 191x20 | 단일 선택 ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" | 134x21 | 다중 선택 MultiSelect |
| clbBuilding | UsrCheckedList | "Building" | 174x21 | 다중 선택 MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 185x21 | 다중 선택 MultiSelect |
| clbLine | UsrCheckedList | "Line" | 208x21 | 다중 선택 MultiSelect |
| cboValid | UsrComboBox | "Valid" | 161x20 | 단일 선택 ComboBox (YesOrNo) |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x65 | 조회 조건 영역 |
| spdMain | FpSpread | 없음 | 1093x509 | Wijmo FlexGrid + 시트 탭 2개 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184 | 배치 위치 확인 필요 |
| imageList1 | ImageList | 없음 | | 사용처 확인 필요 |

## 2. 화면 배치

- SplitContainer 없음. 분할 비율 값 없음.
- 상단: usrConditionPanel1 Dock Top, 높이 65. UsrPanelType HidePanel.
- 하단: spdMain Dock Fill, 높이 509.
- 높이 비율 65 : 509 (조회 조건 약 11%, Grid 약 89%, 1093 폭 기준 Designer 값).
- 조회 조건 LayoutControlGroup2 크기 1093x70. 항목 폭: Division 239, Plant Site 195, Building 224, Operation 248, Line 239, Valid 195.
- emptySpaceItem1 167x25, emptySpaceItem5 639x25. 2줄 배치로 봄. 줄 순서는 Designer 원문 Location 확인 필요.

## 3. 시트별 Grid 컬럼

출처: SCM_MST_SHEET_COLUMNS 메타 + grid_effective. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 동일함.

### Plant (META+코드연결, SpdSheet.shtMain, 표시 12 / 숨김 5)

| 컬럼 | 라벨 | 표시 |
|---|---|---|
| DIVISION_ID | Division* | 기본 |
| SCM_SITE_ID | Plant Site Code | 기본 |
| SITE_DESCRIPTION | Plant Site | 기본 |
| FACTORY_ID | Building Code* | 기본 |
| FACTORY_NAME | Building | 기본 |
| OPERATION_ID | Operation Code* | 기본 |
| OPERATION_NAME | Operation | 기본 |
| LINE_ID | Line Code* | 기본 |
| LINE_NAME | Line* | 기본 |
| LINE_SETUP_GROUP_ID | Line Setup Group | 기본 |
| ELECTRODE_TYPE | Electrode Type | 기본 |
| ACTIVE_FLAG | Valid* | 기본 |
| COMPANY_ID | COMPANY_ID* | 숨김 |
| PLANT_ID | PLANT_ID* | 숨김 |
| SITE_ID | SITE_ID* | 숨김 |
| LOCATION_CODE | Location Code | 숨김 |
| LOCATION_DESCRIPTION | Location | 숨김 |

- 컬럼 순서는 grid_effective 알파벳 순으로 추출됨. 메타 표시 순서 확인 필요.

### Packer (META+코드연결, SpdSheet.shtPacker, 표시 8 / 숨김 1)

| 컬럼 | 라벨 | 표시 | 코드 처리 |
|---|---|---|---|
| DIVISION_ID | Division* | 기본 | |
| SCM_SITE_ID | Plant Site Code* | 기본 | Insert_Row:607 행 추가 시 콤보 셀(dtPlantRowIns) |
| SITE_DESCRIPTION | Plant Site | 기본 | |
| LINE_ID | Line Code* | 기본 | |
| LINE_NAME | Line* | 기본 | |
| RACK_YN | Rack* | 기본 | |
| SCS_PROD_AMEND | SCS Prod Amend | 기본 | |
| VALID_YN | Valid* | 기본 | |
| OPERATION_ID | OPERATION_ID | 숨김 | |

### Line Master (메타 정의만, 코드 미참조)

- 메타 17행, 표시 12, 숨김 5. 컬럼, 라벨은 Plant 시트와 같음.
- 코드에 AddSheet, ChangeSheet 호출 없음. 화면에 시트가 만들어지지 않음. 폐기 후보임.

### 코드 표시 변경

- Designer.cs:447~450 헤더 스타일 ColumnHeaderDefaultEnhanced 상속. HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red.
- AddSheet 인자 1, 1, 30 의미(헤더 행 수, 고정 열 수 등)는 프레임워크 원문 확인 필요.

## 4. 시트 연결 규칙

| 순서 | 처리 | 위치 |
|---:|---|---|
| 1 | Plant, Packer 시트 생성 | CreateSpread:255, 258 |
| 2 | 시작 활성 시트 Plant | InitSpread:271~272 |
| 3 | 시트별 InitSheet 후 메타 헤더 생성 | SetSpreadInit:279~287 |
| 4 | 탭 전환 시 ChangeSheet, 조회 조건 갱신(SetChangedControl) | SpdMain_ActiveSheetChanged:312~323 |
| 5 | 조회 시 Plant 는 GET_LINE_MASTER, Packer 는 GET_LINE_MASTER_OSP | FindData_Plant:449/468, Find_Packer:523/544 |
| 6 | 저장 SP 는 Packer(SCM_MST_LINE_OSP)만 있음 | Save_Data:674 |

- 두 시트 사이 마스터-디테일 연결 없음. 탭 전환 방식임.
- 탭 전환 시 SetChangedControl_Osp:245~246 이 CODE, NAME 으로 조회 조건 목록을 바꿈. 대상 컨트롤 확인 필요.

=== FILE: oracle_migration.md ===
# SCP0002 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 용도 | 호출 위치 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0002_GET_LINE_MASTER | Plant 시트 조회 | FindData_Plant:468 | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION (SELECT), FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION, STRING_SPLIT (REF) | 없음 |
| SCP0002_GET_LINE_MASTER_OSP | Packer 시트 조회 | Find_Packer:544 | SCM_MST_LINE_OSP, SCM_MST_SITE (SELECT), STRING_SPLIT (REF) | 없음 |
| SCP0002_SAVE_LINE_MASTER_OSP | Packer 시트 저장 | Save_Data:674 | SCM_MST_LINE_OSP (UPDATE, INSERT), SCM_MST_LINE_OSP_H (INSERT), SCM_SYS_LOG_BATCH (INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL (REF) | PR_SCM_SYS_LOG_BATCH |
| UP_FX_GetCommonDataList | 공통코드 LocationGroupByCapa | RefreshOperationByBuilding:166 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN (SELECT), STRING_SPLIT (REF) | 없음 |
| 확인 필요 | 공통코드 YesOrNo | InitControls:146, 필드 dtYesOrNo:54 | 확인 필요 | 확인 필요 |

## 2. 공통코드 분기

| code | 경유 | SP | 테이블 |
|---|---|---|---|
| LocationGroupByCapa | Data.Common → Data.CallBizCommonData | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN |
| YesOrNo | Data.Common → Data.CallBizData | 확인 필요 | 확인 필요 |

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 키 3건(SCP.SCP0002_GET_LINE_MASTER, SCP.SCP0002_GET_LINE_MASTER_OSP, SCP.SCP0002_SAVE_LINE_MASTER_OSP) 상태 MATCH. 미등록 0건.
- 직접 호출 SP 0건.
- 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | SCP0002_GET_LINE_MASTER, SCP0002_GET_LINE_MASTER_OSP, UP_FX_GetCommonDataList 3개 SP 가 참조함. MSSQL 함수이므로 Oracle 분리 함수 또는 REGEXP_SUBSTR/CONNECT BY 로 바꿔야 함 |
| 2 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | SCP0002_SAVE_LINE_MASTER_OSP 배열 파라미터 분리 함수. Oracle 대응 객체 존재 여부 확인 필요 |
| 3 | FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION | SCP0002_GET_LINE_MASTER 참조 함수. Oracle 대응 객체 존재 여부 확인 필요 |
| 4 | SCM_MST_LINE_OSP_H | 저장 시 이력 INSERT. TO-BE 이력 테이블, 컬럼 확인 필요 |
| 5 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | 저장 SP 안에서 배치 로그 기록. TO-BE 로그 SP 이름 확인 필요 |
| 6 | 저장 방식 | UPDATE 후 INSERT 구조 추출됨. Oracle MERGE 전환 여부는 SP 원문 확인 필요 |
| 7 | 삭제 | SAVE SP 에 DELETE 없음. 삭제 처리 방식 확인 필요 |
| 8 | Plant 시트 저장 | SCM_MST_LINE_SN 저장 SP 없음. 읽기 전용 여부 확인 필요 |
| 9 | 그 밖 MSSQL 키워드 | DATEADD, ISNULL, GETDATE 등 사용 여부는 SP 원문 미추출. 원문 확인 필요 |

## 5. 난이도 근거

| SP | 근거 |
|---|---|
| SCP0002_GET_LINE_MASTER | SELECT 테이블 5개, 함수 3개(STRING_SPLIT 포함) |
| SCP0002_GET_LINE_MASTER_OSP | SELECT 테이블 2개, STRING_SPLIT 1개 |
| SCP0002_SAVE_LINE_MASTER_OSP | 쓰기 테이블 3개(UPDATE 1, INSERT 3문), 배열 분리 함수 2개, 하위 EXEC 1개 |

=== FILE: tobe_design.md ===
# SCP0002 TO-BE 설계 입력

## 1. 조회 조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 선택 | 값 출처 | 연쇄 |
|---:|---|---|---|---|---|
| 1 | 확인 필요 (항목명 Division) | cboDivision | 단일 | 확인 필요 | 변경 시 SetChangedControl → RefreshOperationByBuilding |
| 2 | Plant Site | clbPlantSite | 다중 | 확인 필요 (RefreshPlantSiteByDivision:173) | 변경 시 RefreshOperationByBuilding |
| 3 | Building | clbBuilding | 다중 | 확인 필요 (RefreshBuildingByPlantSite:181) | 변경 시 RefreshOperationByBuilding |
| 4 | Operation | clbOperation | 다중 | CommonDataList code=LocationGroupByCapa 로 봄, 확인 필요 | ClbOperation_SelectedIndexChanged 처리 확인 필요 |
| 5 | Line | clbLine | 다중 | 확인 필요 (RefreshLine:189~192, RefreshtLineByPlantPacker:210~211) | 없음 |
| 6 | Valid | cboValid | 단일 | YesOrNo (InitControls:146) | 없음 |

- 조회 조건 연쇄 순서: Division → Plant Site → Building → Operation → Line.
- 시트 탭 전환 시 SetChangedControl_Osp 가 조건 목록을 바꿈. Packer 탭 Line 목록은 RefreshtLineByPlantPacker 사용으로 봄, 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load → InitControls | 공통코드 YesOrNo, LocationGroupByCapa | Plant 탭 활성 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| Plant Site 변경 | ClbPlantSite_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| Building 변경 | ClbBuilding_SelectedIndexChanged | 공통코드 LocationGroupByCapa | |
| 탭 전환 | SpdMain_ActiveSheetChanged | 공통코드 LocationGroupByCapa | |
| 조회 (Plant 탭) | FindButton → Find_Data → FindData_Plant | SCP0002_GET_LINE_MASTER | 분기 조건 확인 필요 |
| 조회 (Packer 탭) | FindButton → Find_Data → Find_Packer | SCP0002_GET_LINE_MASTER_OSP | 분기 조건 확인 필요 |
| 행 추가 (Packer 탭) | Insert_Row | 없음 | SCM_SITE_ID 콤보 셀, 시트 잠금 시 실행 안 함 |
| 저장 | SaveButton → Save_Data | SCP0002_SAVE_LINE_MASTER_OSP, 저장 뒤 재조회 | Packer 데이터만 저장 |
| 편집 | EditButton | 없음 | ActiveSheetIndex != 0 일 때 GetSheetInfo. 처리 확인 필요 |
| Grid 콤보 선택 | SpdMain_ComboSelChange | 없음 | 처리 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 처리 확인 필요 |

## 3. division별 Grid 변형

- 14개 division 표시 컬럼 수 동일함. Plant 12, Packer 8.
- division 기준 코드 분기 0건.
- Line Master 시트는 메타 17행만 있고 코드 미참조임. TO-BE 시트 생성 대상에서 제외 여부 결정 필요.

## 4. 권한 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한. C/R/U/D 값 미추출, 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_SearchCondition | 98 | 사용자 조회 조건 저장값 |
| TB_FX_Favorite | 7 | 즐겨찾기 |
| SCM_MST_TITLESET_USER | 12 | 사용자 타이틀셋 |
| SCM_ADM_DB_SCRIPT_BACKUP | 4 | DB 스크립트 백업 |

- 버튼은 FindButton, SaveButton, EditButton 3개 추출됨. 행 추가, 삭제 버튼 이름은 확인 필요.
- Insert_Row:607 은 siMain.IsLock 이 false 일 때만 실행함.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | YesOrNo 공통코드 SP, 테이블 |
| 2 | Find_Data 탭별 분기 조건, 저장 뒤 재조회 범위 |
| 3 | Plant 탭 편집, 저장 가능 여부 |
| 4 | Packer 행 삭제 처리 방식 |
| 5 | Division 라벨 원문 |
| 6 | clbPlantSite, clbBuilding, clbLine 값 출처 |
| 7 | SpdMain_ComboSelChange, SpdMain_ClipboardPasted, ClbOperation_SelectedIndexChanged 처리 내용 |
| 8 | Line Master 메타 17행 폐기 여부 |
| 9 | 메타 컬럼 표시 순서, AddSheet 인자 1, 1, 30 의미 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 |
