=== FILE: analysis.md ===
# SCP0022 Formation AS-IS 분석서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0022 |
| 도메인 | SCP |
| 폼 클래스 | SCP0022_Formation |
| 폼 Text | "Formation" (Designer.cs:477) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 활성 엔드포인트 | 6건, 전부 MATCH |
| 주석 처리된 호출 | 1건 (1753줄) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs | 1921 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs | 524 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\Properties\AssemblyInfo.cs | 37 |
| shared | 추출 사실 없음 | |
| legacy | 추출 사실 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| FindButton | FindButton → FindData_Main | 1690 | `SCP.SCP0022_GET_FORMATION` | SCP0022_GET_FORMATION |
| FindButton | FindButton → FindData_Except | 1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | SCP0022_GET_FORMATION_EXCEPT |
| FindButton | FindButton → FindData_ExceptLT | 1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | SCP0022_GET_FORMATION_EXCEPT_LT |
| SaveButton | SaveButton → SaveData_Main | 845 | `SCP.SCP0022_SAVE_Formation` | SCP0022_SAVE_FORMATION |
| SaveButton | SaveButton → SaveExcept | 955 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | SCP0022_SAVE_FORMATION_EXCEPT |
| SaveButton | SaveButton → SaveExceptLT | 1097 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | SCP0022_SAVE_FORMATION_EXCEPT_LT |
| SaveButton | SaveButton → SaveData_Main → FindData_Main | 1690 | `SCP.SCP0022_GET_FORMATION` | SCP0022_GET_FORMATION |
| SaveButton | SaveButton → SaveExcept → FindData_Except | 1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | SCP0022_GET_FORMATION_EXCEPT |
| SaveButton | SaveButton → SaveExceptLT → FindData_ExceptLT | 1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | SCP0022_GET_FORMATION_EXCEPT_LT |

- 저장 3종 모두 저장 뒤 같은 시트 조회 메서드를 다시 호출함
- FindButton 651~666줄에서 ChangeSheet, ChangeActiveSheet 로 하단 탭(Formation Except, Formation Except LT)을 전환함
- FindButton, SaveButton 이 3개 메서드를 한 번에 부르는지, 활성 시트 기준으로 1개만 부르는지 분기 조건 미추출. 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 메서드:줄 | SP | 참조 테이블 (SP 내부 EXEC 전이 포함) |
|---|---|---|---|---|
| `SCP.SCP0022_GET_FORMATION` | MATCH | FindData_Main:1690 | SCP0022_GET_FORMATION | SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SSP_MST_MODEL_USER, SCM_MST_SSO_USER_INFO, SCM_MST_SITE (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_GET_FORMATION_EXCEPT` | MATCH | FindData_Except:1767 | SCP0022_GET_FORMATION_EXCEPT | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCM_MST_SITE, SCM_MST_ITEM_SN (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | MATCH | FindData_ExceptLT:1817 | SCP0022_GET_FORMATION_EXCEPT_LT | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCM_MST_SITE, SCM_MST_ITEM_SN (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_SAVE_Formation` | MATCH | SaveData_Main:845 | SCP0022_SAVE_FORMATION | MERGE/INSERT SCP_MST_FORMATION, INSERT SCP_MST_FORMATION_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_VIRTUAL_SITE, EXEC PR_SCP_MST_FORMATION_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | MATCH | SaveExcept:955 | SCP0022_SAVE_FORMATION_EXCEPT | MERGE/INSERT/DELETE SCP_MST_FORMATION_EXCEPT, INSERT SCP_MST_FORMATION_EXCEPT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, EXEC PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | MATCH | SaveExceptLT:1097 | SCP0022_SAVE_FORMATION_EXCEPT_LT | MERGE/INSERT/DELETE SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, EXEC PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` 은 대소문자 혼용, SP 명은 SCP0022_SAVE_FORMATION 임
- 주석 처리됨: 1753줄 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 1건. 현행 호출은 1767줄임
- 저장 결과 오류 메시지 읽기: SaveExcept:1020, SaveExceptLT:1161 에서 `dtErr.Rows[0]["ERR_MESSAGE"]` 읽음. SaveData_Main 에는 ERR_MESSAGE 읽기 추출 없음

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:213 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:349 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:350 |
| this.spdMain | CellClick | `SpdMain_CellClick` | InitEvent:353 |
| this.spdMain | EditChange | `SpdMain_EditChange` | InitEvent:355 |
| this.spdMain | EditModeOff | `SpdMain_EditModeOff` | InitEvent:356 |
| this.spdExcept | EditChange | `SpdExcept_EditChange` | InitEvent:358 |
| this.spdExcept | EditModeOff | `SpdExcept_EditModeOff` | InitEvent:359 |
| dsdmMain | Changed | `SpdMain_Changed` | InitEvent:363 |
| dsdmExcept | Changed | `SpdExcept_Changed` | InitEvent:366 |
| this.spdExcept | ActiveSheetChanged | `SpdExcept_ActiveSheetChanged` | InitEvent:370 |
| this.spdExcept | ActiveSheetChanging | `SpdExcept_ActiveSheetChanging` | InitEvent:371 |

- btnItemId_Click 1892줄에서 txtItemId.Text 에 itemId 를 넣음. 호출하는 팝업 이름 미추출
- 핸들러 12개 내부 로직(엔드포인트 호출 없음)은 Fact Pack 범위 밖. 확인 필요

## 5. Grid 구성 방식

구성 방식: META(프레임워크) (+코드 표시/라벨 변경)

| Spread | 시트 | 생성 줄 | 메타 컬럼 생성 | 메타 행 | 표시 컬럼 |
|---|---|---:|---|---:|---:|
| spdMain | Formation | CreateSpread:272 | SetSheetHeaderColumn@InitSpread:304 | 16 | 15 |
| spdExcept | Formation Except | CreateSpread:276 | SetSheetHeaderColumn@InitSpread:320 | 20 | 14 |
| spdExcept | Formation Except LT | CreateSpread:277 | SetSheetHeaderColumn@InitSpread:335 | 19 | 19 |

- 메타 테이블 SCM_MST_SHEET_COLUMNS 55행 (16 + 20 + 19)
- SetSheetHeaderColumn 이 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 코드 변경은 Designer.cs 392~395줄, 443~446줄 헤더 스타일 4종(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음. 컬럼 추가, 숨김, 라벨 변경 코드 없음
- EditButton 722, 736, 745줄에서 활성 Spread 와 `_sActiveSheetName` ("Formation Except" / "Formation Except LT") 기준으로 시트 정보를 가져옴

### 5-1. Division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Formation | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Formation Except | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |
| Formation Except LT | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |

- Division 14종 표시 컬럼 수 같음. Division 분기 코드 0건
- 선택(USER_SELECTABLE) 컬럼 0건

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | FindButton, SaveButton 이 3개 시트 조회/저장을 모두 실행하는지, 활성 시트 1개만 실행하는지 | flow.csv 경로만 있고 분기 조건 미추출 |
| 2 | Formation Except LT 의 ORG_DIVISION_ID, ORG_ITEM_ID, ORG_PLANT_SITE_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE, plant_site_id 6컬럼 표시 여부 | 같은 컬럼이 Formation Except 에서는 숨김, Except LT 에서는 기본 표시임. AS-IS 실행 화면 확인 필요 |
| 3 | 1753줄 주석 처리된 GET_FORMATION_EXCEPT 호출 사유 | 1767줄 현행 호출과 같은 엔드포인트 |
| 4 | SaveData_Main 저장 오류 메시지 처리 | ERR_MESSAGE 읽기가 SaveExcept, SaveExceptLT 에만 있음 |
| 5 | btnItemId_Click 이 여는 품목 선택 팝업 화면ID | 1892줄 txtItemId.Text 대입만 추출 |
| 6 | SpdMain_CellClick 이 하단 시트 조회와 연결되는지 | 핸들러 본문 미추출 |
| 7 | 행 추가, 삭제 버튼 존재 여부 | SAVE_FORMATION_EXCEPT, SAVE_FORMATION_EXCEPT_LT SP 에 DELETE 문 있음. 화면 버튼 미추출 |

=== FILE: source_links.md ===
# SCP0022 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L845) | SaveData_Main | 845 | SCP.SCP0022_SAVE_Formation 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L955) | SaveExcept | 955 | SCP.SCP0022_SAVE_FORMATION_EXCEPT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1097) | SaveExceptLT | 1097 | SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1690) | FindData_Main | 1690 | SCP.SCP0022_GET_FORMATION 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1767) | FindData_Except | 1767 | SCP.SCP0022_GET_FORMATION_EXCEPT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1817) | FindData_ExceptLT | 1817 | SCP.SCP0022_GET_FORMATION_EXCEPT_LT 호출 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1753) | FindData_Except | 1753 | 주석 처리됨. SCP.SCP0022_GET_FORMATION_EXCEPT |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L213) | .ctor | 213 | Load += Form_Load |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L349) | InitEvent | 349 | btnItemId.Click += btnItemId_Click |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L350) | InitEvent | 350 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L353) | InitEvent | 353 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L355) | InitEvent | 355 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L356) | InitEvent | 356 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L358) | InitEvent | 358 | spdExcept.EditChange += SpdExcept_EditChange |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L359) | InitEvent | 359 | spdExcept.EditModeOff += SpdExcept_EditModeOff |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L363) | InitEvent | 363 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L366) | InitEvent | 366 | dsdmExcept.Changed += SpdExcept_Changed |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L370) | InitEvent | 370 | spdExcept.ActiveSheetChanged += SpdExcept_ActiveSheetChanged |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L371) | InitEvent | 371 | spdExcept.ActiveSheetChanging += SpdExcept_ActiveSheetChanging |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1892) | btnItemId_Click | 1892 | txtItemId.Text = itemId |

## 3. Grid 생성, 시트 전환

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L272) | CreateSpread | 272 | AddSheet spdMain, SpdSheet.shtMain ("Formation") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L273) | CreateSpread | 273 | GetSheetInfo spdMain.Name, 0 |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L276) | CreateSpread | 276 | AddSheet spdExcept, SpdSheet.shtExcept ("Formation Except") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L277) | CreateSpread | 277 | AddSheet spdExcept, SpdSheet.shtExceptLT ("Formation Except LT") |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L279) | CreateSpread | 279~280 | GetSheetInfo shtExcept, shtExceptLT |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L282) | CreateSpread | 282~292 | ChangeSheet shtExcept, shtExceptLT |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L302) | InitSpread | 302~304 | InitSheet, SetSheetHeaderColumn (Formation) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L318) | InitSpread | 318~320 | InitSheet, SetSheetHeaderColumn (Formation Except) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L333) | InitSpread | 333~335 | InitSheet, SetSheetHeaderColumn (Formation Except LT) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L651) | FindButton | 651~666 | ChangeSheet, ChangeActiveSheet (shtExcept, shtExceptLT) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L722) | EditButton | 722 | GetSheetInfo spdMain |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L736) | EditButton | 736 | GetSheetInfo spdExcept, _sActiveSheetName == "Formation Except" |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L745) | EditButton | 745 | GetSheetInfo spdExcept, _sActiveSheetName == "Formation Except LT" |

## 4. 조회 조건 값, 오류 메시지

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1656) | SetChangedControl | 1656 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1672) | FindData_Main | 1672~1673 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1736) | FindData_Except | 1736~1737 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1801) | FindData_ExceptLT | 1801~1802 | GetCheckedListValue (CODE) |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1020) | SaveExcept | 1020 | dtErr.Rows[0]["ERR_MESSAGE"] |
| [SCP0022_Formation.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.cs#L1161) | SaveExceptLT | 1161 | dtErr.Rows[0]["ERR_MESSAGE"] |

## 5. Designer

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L33) | 필드 선언 | 33~50 | 컨트롤 18개 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L299) | InitializeComponent | 299 | Division Text "Division*" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L313) | InitializeComponent | 313 | layoutControlItem7 Text "Plant Site" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L331) | InitializeComponent | 331 | lblItemId Text "Material" |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L354) | InitializeComponent | 354~364 | splitContainer1 Horizontal, Size 1084x554, SplitterDistance 409 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L392) | InitializeComponent | 392~395 | 헤더 스타일 4종 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L443) | InitializeComponent | 443~446 | 헤더 스타일 4종 |
| [SCP0022_Formation.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0022_Formation/SCP0022_Formation.Designer.cs#L477) | InitializeComponent | 477 | 폼 Text "Formation" |

=== FILE: web_components.md ===
# SCP0022 화면 구성요소 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 조회조건 패널 | Dock Top, 높이 48, UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 조회조건 레이아웃 | 화면 표시 라벨 아님 |
| cboDivision | UsrCombo | "Division*" | 단일 선택 콤보 | 필수 표시(*), SelectedIndexChanged 이벤트 있음 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 다중 선택 콤보 | 값 = CODE (GetCheckedListValue) |
| txtItemId | UsrMultiLineEditor | "Material" | 여러 줄 입력 | |
| btnItemId | UsrButton | 없음 | 팝업 호출 버튼 | Click → btnItemId_Click, 결과를 txtItemId 에 넣음 |
| usrButton1 | UsrButton | 없음 | 확인 필요 | 부모 없음, Size 75x23 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 여백 | 폭 485 |
| splitContainer1 | SplitContainer | 없음 | 상하 분할 레이아웃 | Orientation Horizontal |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | 시트 1개 (Formation) |
| spdExcept | FpSpread | 없음 | 탭 + Wijmo FlexGrid 2개 | 시트 2개 (Formation Except, Formation Except LT) |

- 조회조건 항목 크기: Division 200, Plant Site 186, Material 150, 버튼 43, 여백 485. 좌우 배치 순서 미추출

## 2. 화면 배치

| 영역 | 근거 | 크기 | 비율 |
|---|---|---|---:|
| 조회조건 | usrConditionPanel1 Dock Top | 1084 x 48 | 고정 |
| 상단 Grid (spdMain) | splitContainer1.Panel1, SplitterDistance 409 | 1084 x 409 | 74% |
| 하단 Grid (spdExcept) | splitContainer1.Panel2 | 1084 x 141 | 26% |

- splitContainer1 Orientation Horizontal 이므로 상/하 분할임. 전체 높이 554 중 상단 409, 하단 141, 나머지 4 는 분할선임
- 비율 계산: 409 / (409 + 141) = 74.4%

## 3. 시트별 Grid 컬럼

기준: grid_effective.csv. Division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 코드 하드코딩 컬럼 0건. 라벨은 메타 원문 그대로임.

### 3-1. Formation (spdMain, 메타 16행, 표시 15)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | DIVISION_ID | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 숨김 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | ITEM_ID | Material | 기본 |
| 5 | NICK_NAME | Nick Name | 기본 |
| 6 | SHIPMENT_PIC_USER | Model PIC | 기본 |
| 7 | LT_FORMATION | Foramtion L/T (Days) | 기본 |
| 8 | ADD_LT_FORMATION | Formation Add L/T (Days) | 기본 |
| 9 | FORMATION_YIELD | Formation Yield(%) | 기본 |
| 10 | CHAR_YIELD | Characteristic Yield(%) | 기본 |
| 11 | SSP_MODIFY_YIELD | User Modify Yield(%) | 기본 |
| 12 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | 기본 |
| 13 | CREATED_BY | Created By | 기본 |
| 14 | CREATION_DATE | Creation Date | 기본 |
| 15 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 16 | LAST_UPDATE_DATE | Last Update Date | 기본 |

### 3-2. Formation Except (spdExcept 탭 1, 메타 20행, 표시 14)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | division_id | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 숨김 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | item_id | Material | 기본 |
| 5 | nick_name | Nick Name | 기본 |
| 6 | formation_start_date | Start Date* | 기본 |
| 7 | formation_end_date | End Date* | 기본 |
| 8 | formation_yield | Formation Yield(%)* | 기본 |
| 9 | CHAR_YIELD | Characteristic Yield(%)* | 기본 |
| 10 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | 기본 |
| 11 | except_comment | Comment | 기본 |
| 12 | created_by | Created By | 기본 |
| 13 | creation_date | Creation Date | 기본 |
| 14 | last_updated_by | Last Updated By | 기본 |
| 15 | last_update_date | Last Update Date | 기본 |
| 16 | ORG_DIVISION_ID | ORG_DIVISION_ID | 숨김 |
| 17 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | 숨김 |
| 18 | ORG_ITEM_ID | ORG_ITEM_ID | 숨김 |
| 19 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | 숨김 |
| 20 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | 숨김 |

### 3-3. Formation Except LT (spdExcept 탭 2, 메타 19행, 표시 19)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | DIVISION_ID | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 기본 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | ITEM_ID | Material | 기본 |
| 5 | NICK_NAME | Nick Name | 기본 |
| 6 | formation_start_date | Start Date* | 기본 |
| 7 | formation_end_date | End Date* | 기본 |
| 8 | LT_FORMATION | Foramtion L/T (Days)* | 기본 |
| 9 | ADD_LT_FORMATION | Formation Add L/T (Days) | 기본 |
| 10 | except_comment | Comment | 기본 |
| 11 | created_by | Created By | 기본 |
| 12 | creation_date | Creation Date | 기본 |
| 13 | last_updated_by | Last Updated By | 기본 |
| 14 | last_update_date | Last Update Date | 기본 |
| 15 | ORG_DIVISION_ID | ORG_DIVISION_ID | 기본 |
| 16 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | 기본 |
| 17 | ORG_ITEM_ID | ORG_ITEM_ID | 기본 |
| 18 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | 기본 |
| 19 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | 기본 |

- 표 컬럼 순서는 grid_effective.csv 행 순서와 다르게 업무 묶음으로 정리함. 메타 COLUMN 순서값은 Fact Pack 에 없음. 확인 필요
- Except LT 의 plant_site_id, ORG_* 5컬럼은 메타상 기본 표시임. Formation Except 는 같은 컬럼이 숨김. AS-IS 실행 화면 대조 필요
- 라벨 "Foramtion L/T (Days)" 철자는 메타 원문임
- 헤더 스타일: Designer.cs 392~395, 443~446 줄 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced

## 4. 시트 연결 규칙

| 시트 | Spread | 연결 규칙 | 메타 생성 | 코드 사용 줄 |
|---|---|---|---|---|
| Formation | spdMain | META+코드연결 | InitSpread:304 | CreateSpread:272~273, EditButton:722 |
| Formation Except | spdExcept | META+코드연결 | InitSpread:320 | CreateSpread:276, 279, 282, 288, FindButton:651~652, 665~666, EditButton:736 |
| Formation Except LT | spdExcept | META+코드연결 | InitSpread:335 | CreateSpread:277, 280, 285, FindButton:658~659, EditButton:745 |

- 하단 두 시트는 spdExcept 한 Spread 의 탭임. 탭 전환 이벤트 SpdExcept_ActiveSheetChanging(371), SpdExcept_ActiveSheetChanged(370)
- 활성 탭 이름은 `_sActiveSheetName` 변수로 관리함 (EditButton 736, 745줄 조건)

=== FILE: oracle_migration.md ===
# SCP0022 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 구분 | 참조 테이블 | EXEC 체인 | 함수 |
|---|---|---|---|---|---|
| SCP0022_GET_FORMATION | SCP.SCP0022_GET_FORMATION | 조회 | SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SSP_MST_MODEL_USER, SCM_MST_SSO_USER_INFO, SCM_MST_SITE | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| SCP0022_GET_FORMATION_EXCEPT | SCP.SCP0022_GET_FORMATION_EXCEPT | 조회 | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| SCP0022_GET_FORMATION_EXCEPT_LT | SCP.SCP0022_GET_FORMATION_EXCEPT_LT | 조회 | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| SCP0022_SAVE_FORMATION | SCP.SCP0022_SAVE_Formation | 저장 | MERGE/INSERT SCP_MST_FORMATION, INSERT SCP_MST_FORMATION_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN | PR_SCP_MST_FORMATION_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0022_SAVE_FORMATION_EXCEPT | SCP.SCP0022_SAVE_FORMATION_EXCEPT | 저장, 삭제 | MERGE/INSERT/DELETE SCP_MST_FORMATION_EXCEPT, INSERT SCP_MST_FORMATION_EXCEPT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN | PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0022_SAVE_FORMATION_EXCEPT_LT | SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT | 저장, 삭제 | MERGE/INSERT/DELETE SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN | PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

### 1-1. 저장 SP 임시 테이블

| SP | 임시 테이블 |
|---|---|
| SCP0022_SAVE_FORMATION | #SCP_MST_FORMATION_VIRTUAL_SITE |
| SCP0022_SAVE_FORMATION_EXCEPT | #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE |
| SCP0022_SAVE_FORMATION_EXCEPT_LT | #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL |

- 임시 테이블명 "EXECPT" 철자는 원문임
- 파서 결과 UPDATE:TG, DELETE:TG 의 TG 는 별칭임. 실제 대상 테이블은 SP 원문 확인 필요

## 2. 공통코드 분기

- code=X → 테이블 분기 추출 사실 없음
- clbPlantSite 값은 GetCheckedListValue 가 CODE 컬럼을 읽어 만듦 (SetChangedControl:1656, FindData_Main:1672~1673, FindData_Except:1736~1737, FindData_ExceptLT:1801~1802). 콤보 원천 SQL 미추출

## 3. FoxQuery 미등록, 직접호출 SP

- 미등록 0건. 6개 엔드포인트 전부 MATCH
- 직접 SQL 호출 0건
- 주석 처리됨: 1753줄 SCP.SCP0022_GET_FORMATION_EXCEPT. 전환 대상에서 제외

## 4. Oracle 전환 확인 포인트

| No | 대상 SP | 항목 | 내용 |
|---:|---|---|---|
| 1 | GET 3종 | STRING_SPLIT | MSSQL 함수. Oracle 문자열 분할 공통 함수로 바꿔야 함 (CLAUDE.md 절대 금지 ⑩) |
| 2 | SAVE 3종 | 임시 테이블 5개 | `#` 임시 테이블을 GTT 또는 WITH 절로 바꿔야 함 |
| 3 | SAVE 3종 | MERGE | MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요. Oracle MERGE 에 없음 |
| 4 | SAVE 3종 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분할 함수. Oracle 이관 여부 확인 필요 |
| 5 | SAVE 3종 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_SYS_LOG_BATCH | 공통 로그 SP. 이관 여부 확인 필요 |
| 6 | SAVE 3종 | 이력 SP 3개 | PR_SCP_MST_FORMATION_HIST, PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCP_MST_FORMATION_EXCEPT_LT_HIST 이관 여부 확인 필요 |
| 7 | GET_FORMATION | SCM_MST_FINAL_ITEM_V | 뷰. Oracle 이관 여부 확인 필요 |
| 8 | GET 3종 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME | 스칼라 함수. 이관 여부 확인 필요 |
| 9 | SAVE_EXCEPT, SAVE_EXCEPT_LT | 오류 반환 | 화면이 결과 테이블 ERR_MESSAGE 를 읽음 (1020, 1161줄). Oracle SP 결과 커서에 같은 컬럼명 유지 필요 |
| 10 | SAVE_FORMATION | 엔드포인트 키 | 키 `SCP.SCP0022_SAVE_Formation` 대소문자 혼용. TO-BE SQL ID 는 대문자 통일 여부 결정 필요 |

## 5. 난이도 근거

| SP | 근거 | 난이도 |
|---|---|---|
| SCP0022_GET_FORMATION | 테이블 9개, 뷰 1개, STRING_SPLIT 1종 | 중 |
| SCP0022_GET_FORMATION_EXCEPT | 테이블 4개, STRING_SPLIT 1종 | 하 |
| SCP0022_GET_FORMATION_EXCEPT_LT | 테이블 4개, STRING_SPLIT 1종 | 하 |
| SCP0022_SAVE_FORMATION | MERGE, 임시 테이블 1개, EXEC 2개 | 중 |
| SCP0022_SAVE_FORMATION_EXCEPT | MERGE, DELETE, 임시 테이블 2개, EXEC 2개 | 중상 |
| SCP0022_SAVE_FORMATION_EXCEPT_LT | MERGE, DELETE, 임시 테이블 2개, EXEC 2개 | 중상 |

- 난이도는 Fact Pack 객체 수 기준임. SP 본문 줄 수, 동적 SQL 여부 미추출

=== FILE: tobe_design.md ===
# SCP0022 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 필수 | 값 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision (UsrCombo) | 단일 콤보 | Y (라벨 *) | Division 코드 |
| 2 | Plant Site | clbPlantSite (UsrCheckedList) | 다중 선택 콤보 | 확인 필요 | CODE 목록 |
| 3 | Material | txtItemId (UsrMultiLineEditor) + btnItemId | 여러 줄 입력 + 팝업 버튼 | 확인 필요 | 품목 ID 목록 |

- CboDivision_SelectedIndexChanged 가 Plant Site 목록을 다시 읽는지 미추출. 확인 필요
- 조회조건 저장값 TB_FX_SearchCondition 66행, 즐겨찾기 TB_FX_Favorite 52행 있음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 조회 (상단) | FindButton → FindData_Main | SCP0022_GET_FORMATION | Formation 조회 API 1건 |
| 조회 (하단 탭 1) | FindButton → FindData_Except | SCP0022_GET_FORMATION_EXCEPT | Formation Except 조회 API 1건 |
| 조회 (하단 탭 2) | FindButton → FindData_ExceptLT | SCP0022_GET_FORMATION_EXCEPT_LT | Formation Except LT 조회 API 1건 |
| 저장 (상단) | SaveButton → SaveData_Main → FindData_Main | SCP0022_SAVE_FORMATION → SCP0022_GET_FORMATION | Formation 저장 API, 저장 뒤 재조회 |
| 저장 (하단 탭 1) | SaveButton → SaveExcept → FindData_Except | SCP0022_SAVE_FORMATION_EXCEPT → SCP0022_GET_FORMATION_EXCEPT | Formation Except 저장 API, 저장 뒤 재조회, ERR_MESSAGE 표시 |
| 저장 (하단 탭 2) | SaveButton → SaveExceptLT → FindData_ExceptLT | SCP0022_SAVE_FORMATION_EXCEPT_LT → SCP0022_GET_FORMATION_EXCEPT_LT | Formation Except LT 저장 API, 저장 뒤 재조회, ERR_MESSAGE 표시 |
| 편집 | EditButton | 없음 | 활성 Grid 편집 모드 전환 (FE 전용) |
| 품목 선택 | btnItemId_Click | 없음 | 품목 선택 팝업, 결과를 Material 입력에 넣음 |
| 하단 탭 전환 | SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged | 없음 | 탭 전환 처리. 변경 행 확인 로직 여부 확인 필요 |
| 셀 편집 | SpdMain_EditChange, SpdMain_EditModeOff, SpdExcept_EditChange, SpdExcept_EditModeOff, SpdMain_Changed, SpdExcept_Changed | 없음 | 변경 행 표시, 값 검증. 검증 규칙 미추출 |
| 상단 셀 클릭 | SpdMain_CellClick | 없음 | 처리 내용 확인 필요 |

- API 경로, Controller 메서드명은 미확정
- 1753줄 GET_FORMATION_EXCEPT 호출은 주석 처리됨. API 후보에 넣지 않음

## 3. Division별 Grid 변형

| 시트 | 표시 컬럼 | Division 차이 |
|---|---:|---|
| Formation | 15 | 없음 (14종 같음) |
| Formation Except | 14 | 없음 (14종 같음) |
| Formation Except LT | 19 | 없음 (14종 같음) |

- Division 분기 코드 0건. 메타 SCM_MST_SHEET_COLUMNS 55행 그대로 이관하면 됨
- Formation Except LT 의 ORG_* 5컬럼, plant_site_id 표시 여부는 AS-IS 실행 확인 뒤 메타 VISIBLE_FLAG 결정

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. 행별 C/R/U/D 값 미추출 |
| 화면 버튼 | FindButton, SaveButton, EditButton 추출. 행 추가, 삭제 버튼 미추출 |
| 삭제 처리 | SAVE_FORMATION_EXCEPT, SAVE_FORMATION_EXCEPT_LT SP 에 DELETE 문 있음. SAVE_FORMATION 에 DELETE 없음 |

- TB_FX_GroupMenuAuth 13행 원문 조회 뒤 TO-BE 메뉴 버튼 권한(menu-button-dynamic-fetch) 반영 필요

## 5. 미확정 사항

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | 조회, 저장 버튼이 3시트 전체를 처리하는지 활성 시트만 처리하는지 | FindButton, SaveButton 본문 분기 확인 |
| 2 | Formation Except LT 숨김 컬럼 6개 표시 여부 | AS-IS 실행 화면 대조 |
| 3 | 품목 선택 팝업 화면ID | btnItemId_Click 본문 확인 |
| 4 | Plant Site 콤보 원천 SQL, Division 변경 시 재조회 여부 | CboDivision_SelectedIndexChanged 본문 확인 |
| 5 | 셀 편집 검증 규칙 (필수 * 컬럼: Start Date, End Date, Formation Yield(%), Characteristic Yield(%), Foramtion L/T (Days)) | SpdExcept_EditModeOff, SpdExcept_Changed 본문 확인 |
| 6 | SaveData_Main 오류 메시지 처리 | SaveData_Main 본문 확인 |
| 7 | usrButton1 용도 | Designer.cs 33, 101줄 이후 사용처 확인 |
| 8 | 그룹 권한 C/R/U/D 값 | TB_FX_GroupMenuAuth 13행 조회 |
