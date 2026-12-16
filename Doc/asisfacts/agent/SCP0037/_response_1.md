=== FILE: analysis.md ===
# SCP0037 Operation LT AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0037 |
| 도메인 | SCP |
| 클래스 | SCP0037_OperationLT |
| 폼 Text | "SCP0037_OperationLT" (Designer.cs:461) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj |
| 시트 | Operation LT 1개 |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs | 981 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs | 510 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| button:FindButton | FindButton → FindData | 338 | `SCP.SCP0037_GET_OPERATION_LT` | MATCH | SCP0037_GET_OPERATION_LT |
| button:SaveButton | SaveButton → SaveData | 476 | `SCP.SCP0037_SAVE_OPERATION_LT` | MATCH | SCP0037_SAVE_OPERATION_LT |
| button:SaveButton | SaveButton → SaveData → FindData | 338 | `SCP.SCP0037_GET_OPERATION_LT` | MATCH | SCP0037_GET_OPERATION_LT |
| event:this.Load | Form_Load → InitControls | 178 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtPlantSiteByDivisionForSpread | 50 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtOperationLT | 55 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtYesOrNo | 56 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |

- 저장 뒤 FindData 재호출로 재조회함.
- 50, 55, 56줄 3건은 필드 초기화 식에서 호출됨. 파서가 진입점을 연결하지 못함. 호출 시점 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블·객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, STRING_SPLIT |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 없음 | DB 참조 확인 필요 |
| `SCP.SCP0037_GET_OPERATION_LT` | MATCH | 1 | SCP0037_GET_OPERATION_LT | SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, STRING_SPLIT, UF_FX_STRING_SPLIT |
| `SCP.SCP0037_SAVE_OPERATION_LT` | MATCH | 1 | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OPERATION_LT(MERGE), SCP_MST_OPERATION_LT_H(INSERT), SCM_SYS_LOG_BATCH(INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 주석 처리된 호출 0건.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:103 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:252 |
| cboLTOperation | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:253 |
| spdMain | CellClick | `SpdMain_CellClick` | InitEvent:254 |
| spdMain | ComboSelChange | `SpdMain_ComboSelChange` | InitEvent:255 |
| spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:256 |
| spdMain | KeyPress | `SpdMain_KeyPress` | InitEvent:257 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:259 |

- cboDivision, cboLTOperation 2개 콤보가 같은 핸들러 `ClbDivision_SelectedIndexChanged` 를 씀.
- `ClbDivision_SelectedIndexChanged` 가 LT Operation 값이 "PRE_INSP" 이면 INV_FLAG 컬럼 표시(856줄), 아니면 숨김(860줄)함.
- `SpdMain_CellClick` 은 신규 행(Action "I")이고 시트 잠금이 없을 때 SCM_SITE_ID, DIVISION_ID 셀 콤보를 설정함(586~653줄).
- `SpdMain_ClipboardPasted` 는 붙여넣은 DIVISION_ID 가 빈값이면 SCM_SITE_ID 콤보를 dtEmpty 로 설정함(785줄).
- `btnItemId_Click` 은 txtItemId.Text 에 itemId 를 넣음(843줄). itemId 출처 확인 필요.
- `SpdMain_ComboSelChange`, `SpdMain_KeyPress` 본문 동작은 Fact Pack 에 없음. 확인 필요.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- CreateSpread:230 에서 AddSheet 로 시트 "Operation LT" 생성. 인자 `spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30`. 숫자 인자 1, 1, 30 의 뜻 확인 필요.
- InitSpread:241 에서 SpreadInfo.SetSheetHeaderColumn 으로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성.
- InitSpread:246 에서 INV_FLAG 숨김.
- FindData:357 에서 LT Operation = "PRE_INSP" 이면 INV_FLAG 표시.
- Designer.cs:426~429 에서 헤더 스타일 지정(HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General).

### division별 차이

| 시트 | 메타 컬럼(필수+기본/선택) | 최종 표시 | 판단불가 |
|---|---|---:|---:|
| Operation LT | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 전부 13/0 | 12 | 1 (INV_FLAG) |

- division별 컬럼 차이 없음.
- 표시 차이는 LT Operation 콤보 값("PRE_INSP" 여부)으로만 생김. division 값과 무관함.
- 셀 콤보 데이터는 신규 행 LT Operation 값으로 갈림. "SLITTING"/"PRE_INSP", "OSP_LT", "CTP_LT", 그 외 4개 분기(SpdMain_CellClick 586, 605, 623, 644줄, setScmSiteId 893, 913, 931줄).

## 6. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 필드 50, 55, 56줄 | 공통 데이터 3건 호출 시점 확인 필요 |
| 2 | `biz:CommonData.YesOrNo` | 조회 SP, 테이블 미추출 |
| 3 | AddSheet 인자 1, 1, 30 | 의미 확인 필요 |
| 4 | `SpdMain_ComboSelChange`, `SpdMain_KeyPress` | 본문 동작 미추출 |
| 5 | SaveButton:304 SaveData | 메타 소비 메서드로 PersonalSettingPopup.SaveData 가 매칭됨. 화면 자체 SaveData(476줄)와 동일 여부 확인 필요 |
| 6 | DefineProperty 130~159줄 | OSP_YN, OPERATION_GROUP, DIVISION_ID 를 읽는 DataTable 확인 필요 |
| 7 | dtPlantSiteByDivisionForIns, dtMyDivisionIns, dtEmpty | 데이터 출처 확인 필요 |
| 8 | Division LayoutControlItem | Text 속성 미추출. 라벨 확인 필요 |
| 9 | usrLayoutControl1 | parent 없음, 657x184. 화면 배치 위치 확인 필요 |
| 10 | 컬럼 순서 | grid_effective 는 컬럼명 순 정렬. 메타 표시 순서 확인 필요 |
| 11 | 실제 SP 실행 결과 | 매칭 시트 없음. 실행 확인 필요 |

=== FILE: source_links.md ===
# SCP0037 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/`

## 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L50) | 필드 dtPlantSiteByDivisionForSpread | 50 | biz:CommonData.CommonDataList [code=PlantSiteByDivision] |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L55) | 필드 dtOperationLT | 55 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L56) | 필드 dtYesOrNo | 56 | biz:CommonData.YesOrNo |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L178) | InitControls | 178 | biz:CommonData.YesOrNo (UsrComboBox.DataBind, cboValid 추정) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L338) | FindData | 338 | SCP.SCP0037_GET_OPERATION_LT |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L476) | SaveData | 476 | SCP.SCP0037_SAVE_OPERATION_LT |

- 178줄 DataBind 대상 컨트롤은 Fact Pack 에 없음. cboValid 는 UsrComboBox 1개뿐이라 추정으로 적음. 확인 필요.

## 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L103) | .ctor | 103 | this.Load += Form_Load |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L252) | InitEvent | 252 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L253) | InitEvent | 253 | cboLTOperation.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L254) | InitEvent | 254 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L255) | InitEvent | 255 | spdMain.ComboSelChange += SpdMain_ComboSelChange |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L256) | InitEvent | 256 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L257) | InitEvent | 257 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L259) | InitEvent | 259 | this.btnItemId.Click += btnItemId_Click |

## Grid 구성, 컬럼 표시

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L230) | CreateSpread | 230 | AddSheet "Operation LT" |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L231) | CreateSpread | 231 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L232) | CreateSpread | 232 | ChangeSheet |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L239) | InitSpread | 239 | InitSheet(siMain.SheetName) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L241) | InitSpread | 241 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L246) | InitSpread | 246 | INV_FLAG Visible = false |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L277) | EditButton | 277 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L357) | FindData | 357 | LT Operation = "PRE_INSP" 이면 INV_FLAG Visible = true |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L856) | ClbDivision_SelectedIndexChanged | 856 | "PRE_INSP" 이면 INV_FLAG Visible = true |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L860) | ClbDivision_SelectedIndexChanged | 860 | 그 외 INV_FLAG Visible = false |
| [SCP0037_OperationLT.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.Designer.cs#L426) | InitializeComponent | 426~429 | 헤더 정렬 General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

## 셀 콤보 설정 (SetCellTypeCombo)

| 파일 | 메서드 | 줄 | 조건 | 데이터 |
|---|---|---:|---|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L586) | SpdMain_CellClick | 586 | SCM_SITE_ID, pLTOperation "SLITTING" 또는 "PRE_INSP" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L605) | SpdMain_CellClick | 605 | SCM_SITE_ID, "OSP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L623) | SpdMain_CellClick | 623 | SCM_SITE_ID, "CTP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L644) | SpdMain_CellClick | 644 | SCM_SITE_ID, 그 외 | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L653) | SpdMain_CellClick | 653 | DIVISION_ID 셀 | dtMyDivisionIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L785) | SpdMain_ClipboardPasted | 785 | DIVISION_ID 붙여넣기, 값 빈값 | dtEmpty |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L893) | setScmSiteId | 893 | "SLITTING" 또는 "PRE_INSP" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L913) | setScmSiteId | 913 | "OSP_LT" | dtPlantSiteByDivisionForIns |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L931) | setScmSiteId | 931 | 그 외 | dtPlantSiteByDivisionForIns |

## 조회 조건 값 읽기 (GetCheckedListValue)

| 파일 | 메서드 | 줄 |
|---|---|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L186) | SetChangedControl | 186, 187 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L323) | FindData | 323, 324, 327, 355 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L394) | InsertRow | 394, 395 |

## 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L130) | DefineProperty | 130~159 | CODE, NAME, OSP_YN, OPERATION_GROUP, DIVISION_ID 읽기 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L304) | SaveButton | 304 | SaveData 호출 |
| [SCP0037_OperationLT.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0037_OperationLT/SCP0037_OperationLT.cs#L843) | btnItemId_Click | 843 | txtItemId.Text = itemId |

=== FILE: web_components.md ===
# SCP0037 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 후보 |
|---|---|---|---|---|
| clbPlantSite | UsrCheckedList | "Plant Site" (layoutControlItem2) | 100x21 | Wijmo MultiSelect |
| cboDivision | UsrCombo | 라벨 미추출 (LayoutControlItem 이름 Division) | 113x20 | Wijmo ComboBox |
| cboValid | UsrComboBox | "Site Item Valid" (layoutControlItem9) | 87x20 | Wijmo ComboBox, YesOrNo 데이터 |
| txtItemId | UsrMultiLineEditor | "Material" (layoutControlItem1) | 118x21 | 여러 줄 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" (layoutControlItem5) | 39x25 | 버튼, txtItemId 옆 배치 |
| cboLTOperation | UsrCombo | "LT Operation" (LTOperation) | 101x20 | Wijmo ComboBox |
| spdMain | FpSpread | 없음 | 1093x533 | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트 "Operation LT" | | FlexGrid 1개 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1093x41 | 조회조건 영역, HidePanel 유형 |

- btnItemId 의 LayoutControlItem Text "layoutControlItem4" 는 디자이너 기본값. 화면 표시 여부 확인 필요.
- cboDivision 데이터 출처, cboLTOperation 데이터 출처는 Fact Pack 에 직접 연결 기록 없음. cboLTOperation 은 GetCheckedListValue(dtOperationLT, ...) 로 읽으므로 dtOperationLT(LookupCommon) 사용함.

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | 크기 |
|---|---|---|---|
| 상단 | usrConditionPanel1 → usrLayoutControl2 | Top | 1093x41 |
| 본문 | spdMain | Fill | 1093x533 |
| 미확인 | usrLayoutControl1 | Fill | 657x184 |

- SplitContainer 없음. 상하 배치는 Dock Top 41px, Dock Fill 533px 임. 높이 비율 41:533(약 7%:93%).
- 조회조건 1줄: emptySpaceItem1 184x29 포함 layoutControlGroup2 1093x49.
- 조회조건 항목 폭: Plant Site 161, Division 161, Site Item Valid 176, Material 166, 버튼 43, LT Operation 182.
- 조회조건 항목 좌우 순서는 Fact Pack 에 없음. 확인 필요.
- usrLayoutControl1 의 부모 컨트롤이 없음. 사용 여부 확인 필요.

## 3. 시트별 Grid 컬럼

### Operation LT

메타 규칙: SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0037, 14개 division 전부 13/0.

| 컬럼 | 라벨 원문 | 출처 | division 40~EE_UC 14개 | 코드 변경 |
|---|---|---|---|---|
| CREATED_BY | Created By | META | 기본 | 없음 |
| CREATION_DATE | Creation Date | META | 기본 | 없음 |
| DIVISION_ID | Division* | META | 기본 | 신규 행 셀 콤보 dtMyDivisionIns(653줄) |
| INV_FLAG | Inv Flag | META | 기본 | 숨김(246줄) → LT Operation "PRE_INSP" 이면 표시(357, 856줄), 아니면 숨김(860줄) |
| ITEM_ID | Material* | META | 기본 | 없음 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 | 없음 |
| LAST_UPDATED_BY | Last Updated By | META | 기본 | 없음 |
| LT_DAY | LT(Day)* | META | 기본 | 없음 |
| LT_OPERATION | LT Operation | META | 기본 | 없음 |
| NICK_NAME | Nick Name | META | 기본 | 없음 |
| PLANT_SITE_ID | Plant Site Code | META | 기본 | 없음 |
| SCM_SITE_ID | Plant Site* | META | 기본 | 신규 행 셀 콤보, LT Operation 값 4개 분기(586, 605, 623, 644줄). DIVISION_ID 빈값 붙여넣기 시 dtEmpty(785줄) |
| SITE_ITEM_VALID_YN | Site Item Valid | META | 기본 | 없음 |

- 최종 표시 12개 + INV_FLAG 1개 조건부(?1). 14개 division 같음.
- 표 순서는 컬럼명 순. 메타 표시 순서 확인 필요.
- 라벨 끝 '*' 컬럼 4개(DIVISION_ID, ITEM_ID, LT_DAY, SCM_SITE_ID). 필수 입력 표시로 쓰는지 확인 필요.
- 헤더 스타일: HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced"(Designer.cs:426~429).

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Operation LT | META+코드연결 | CreateSpread:230 AddSheet, CreateSpread:232 ChangeSheet, InitSpread:241 SetSheetHeaderColumn |

- 시트 1개라 시트 간 연결(마스터-디테일) 없음.

=== FILE: oracle_migration.md ===
# SCP0037 Oracle 전환 점검

## 1. 호출 SP 인벤토리

| SP | FoxQuery 키 | 호출 위치 | 참조 객체 | EXEC 체인 |
|---|---|---|---|---|
| SCP0037_GET_OPERATION_LT | SCP.SCP0037_GET_OPERATION_LT (MATCH) | FindData:338 | SELECT SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN / REF STRING_SPLIT, UF_FX_STRING_SPLIT | 없음 |
| SCP0037_SAVE_OPERATION_LT | SCP.SCP0037_SAVE_OPERATION_LT (MATCH) | SaveData:476 | CREATE, INSERT, SELECT #TBLDYNAMIC_SCP0037 / SELECT SCM_MST_SITE_ITEM_PRIORITY / MERGE SCP_MST_OPERATION_LT / INSERT SCP_MST_OPERATION_LT_H / INSERT SCM_SYS_LOG_BATCH / REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 하위 SP 3개(PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN) 전환 여부 확인 필요.
- INSERT SCP_MST_OPERATION_LT_H 를 SAVE SP 본문이 직접 하는지, PR_SCP_MST_OPERATION_LT_HIST 가 하는지 Fact Pack 에서 구분 안 됨. 확인 필요.

## 2. 공통코드 분기

| 엔드포인트 | code | SP | 테이블 |
|---|---|---|---|
| biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.CommonDataList | PlantSiteByDivision | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, REF STRING_SPLIT |
| biz:CommonData.YesOrNo | 없음 | CallBizData | 미추출 |

- LookupCommon 의 LOOKUP_TYPE 값은 미추출. 확인 필요.
- PlantSiteByDivision 이 UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP 중 어느 쪽으로 가는지 미확인.

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 0건. 엔드포인트 2건 MATCH.
- 직접 SQL 호출 0건.
- 주석 처리된 호출 0건.

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | AS-IS | 확인 포인트 |
|---:|---|---|---|
| 1 | SCP0037_GET_OPERATION_LT | STRING_SPLIT, UF_FX_STRING_SPLIT 참조 | MSSQL STRING_SPLIT 금지 키워드. Oracle 분리 함수로 대체 필요 |
| 2 | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037 임시 테이블 CREATE, INSERT, SELECT | Oracle GTT 또는 컬렉션으로 대체 필요 |
| 3 | SCP0037_SAVE_OPERATION_LT | MERGE SCP_MST_OPERATION_LT | Oracle MERGE 문법(세미콜론, WHEN NOT MATCHED 조건 위치) 점검 필요 |
| 4 | SCP0037_SAVE_OPERATION_LT | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | 배열 문자열 분리 함수. Oracle 대응 함수 존재 여부 확인 필요 |
| 5 | SCP0037_SAVE_OPERATION_LT | INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | 배치 로그 공통 SP. 전환 완료 여부 확인 필요 |
| 6 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | STRING_SPLIT 참조 | 공통 SP. TO-BE 공통 콤보 메타로 대체 여부 확인 필요 |
| 7 | SCM_MST_SITE_ITEM_PRIORITY | SAVE SP 가 SELECT | 저장 검증 또는 값 보완 용도. 본문 확인 필요 |

- SP 본문 원문은 Fact Pack 에 없음. ISNULL, GETDATE, NOLOCK 등 다른 MSSQL 키워드 잔존 여부는 미확인.
- 전환 난이도 근거: SAVE SP 가 임시 테이블 1개, MERGE 1개, 하위 EXEC 3개, 분리 함수 참조 2개를 씀. GET SP 는 테이블 4개 SELECT, 분리 함수 2개 참조함.

## 5. DB 메타

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 13 |
| dbo.TB_FX_SearchCondition | 50 |
| dbo.TB_FX_GroupMenuAuth | 13 |
| dbo.TB_FX_Favorite | 13 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_MST_SHEET_COLUMNS 13행은 Grid 컬럼 13개와 같음.
- SCM_ADM_DB_SCRIPT_BACKUP 4행 내용 미추출. 이전 SP 버전 여부 확인 필요.

=== FILE: tobe_design.md ===
# SCP0037 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 데이터 | 비고 |
|---:|---|---|---|---|---|
| 1 | Plant Site | clbPlantSite | 다중 선택 | 미추출 | GetCheckedListValue 로 CODE 읽음 |
| 2 | 라벨 미추출 | cboDivision | 단일 콤보 | 미추출 | 변경 시 ClbDivision_SelectedIndexChanged |
| 3 | Site Item Valid | cboValid | 단일 콤보 | biz:CommonData.YesOrNo | InitControls:178 DataBind |
| 4 | Material | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | 없음 | 버튼 클릭 시 txtItemId.Text 설정 |
| 5 | LT Operation | cboLTOperation | 단일 콤보 | dtOperationLT (LookupCommon) | 변경 시 INV_FLAG 표시 전환 |

- 순번은 controls.csv 순서 기준. 화면 좌우 순서 확인 필요.
- FindData 가 323, 324, 327, 355줄에서 GetCheckedListValue 로 조건 값을 읽음. SP 파라미터 이름은 미추출.
- TB_FX_SearchCondition 50행은 조회조건 저장값. 컨트롤별 대응 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load → InitControls | biz:CommonData.YesOrNo | 공통 콤보 조회 (YesOrNo) |
| 화면 열기 | 필드 50, 55줄 | biz:CommonData.CommonDataList (PlantSiteByDivision, LookupCommon) | 공통 콤보 조회 2건 |
| 조회 | FindButton → FindData | SCP0037_GET_OPERATION_LT | 조회 API 1건 |
| 저장 | SaveButton → SaveData → FindData | SCP0037_SAVE_OPERATION_LT → SCP0037_GET_OPERATION_LT | 저장 API 1건, 저장 뒤 조회 API 재호출 |
| 행 추가 | InsertRow | 없음 | FE 처리. 394, 395줄에서 조건 값 읽어 기본값 설정 추정, 확인 필요 |
| 수정 | EditButton | 없음 | FE 처리. 277줄 GetSheetInfo 호출 |
| Division, LT Operation 변경 | ClbDivision_SelectedIndexChanged | 없음 | FE 처리. INV_FLAG 표시 전환 |
| 신규 행 셀 클릭 | SpdMain_CellClick | 없음 | FE 처리. SCM_SITE_ID, DIVISION_ID 셀 콤보 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 처리. DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 비움 |
| 셀 콤보 변경 | SpdMain_ComboSelChange | 미추출 | 확인 필요 |
| 키 입력 | SpdMain_KeyPress | 미추출 | 확인 필요 |
| Material 버튼 | btnItemId_Click | 미추출 | itemId 출처 확인 필요 |

- API 경로, 메서드 이름은 TO-BE 명명 규약(`.claude/rules/01-be.md`) 기준으로 정함.

## 3. division별 Grid 변형

- 시트 Operation LT 1개, 컬럼 13개.
- 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 컬럼 구성 같음.
- 표시 차이는 LT Operation 값 1개로 결정함. "PRE_INSP" 이면 INV_FLAG 표시, 그 외 숨김.
- 신규 행 SCM_SITE_ID 콤보는 LT Operation 값으로 4개 분기함("SLITTING"/"PRE_INSP", "OSP_LT", "CTP_LT", 그 외). 분기별 데이터 필터 조건은 미추출.

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0037 13행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 버튼 진입점 | FindButton, SaveButton, EditButton, InsertRow |
| 삭제 버튼 | Fact Pack 에 없음 |
| 셀 잠금 | SpdMain_CellClick 이 siMain.IsLock(siMain.SheetName) == false 일 때만 셀 콤보 설정 |

- 그룹별 C/R/U/D 값은 미추출. TB_FX_GroupMenuAuth 원문 확인 필요.
- 삭제 기능 존재 여부 확인 필요. SAVE SP 가 MERGE 만 쓰고 DELETE 참조 없음.

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | cboDivision 라벨, 데이터 출처 |
| 2 | clbPlantSite 데이터 출처 |
| 3 | 조회조건 화면 순서 |
| 4 | GET, SAVE SP 파라미터 목록 |
| 5 | Grid 컬럼 표시 순서, 편집 가능 컬럼 |
| 6 | SpdMain_ComboSelChange, SpdMain_KeyPress 동작 |
| 7 | btnItemId_Click 의 itemId 출처(팝업 여부) |
| 8 | 필드 50, 55, 56줄 공통 데이터 호출 시점 |
| 9 | 그룹별 C/R/U/D 권한 값 |
| 10 | 삭제 기능 존재 여부 |
| 11 | AddSheet 인자 1, 1, 30 의미 |
| 12 | SCM_SITE_ID 콤보 분기별 데이터 필터 조건 |
