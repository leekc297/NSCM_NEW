=== FILE: analysis.md ===
# SCP0030 BOD ITEM 화면 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0030 |
| 클래스 | SCP0030_BOD_ITEM |
| 도메인 | SCP (Master) |
| Form Text | "SCP0030_BOD_ITEM" (Designer.cs:727) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj |
| 시트 | BOD ITEM, Excluded Item (spdMain 1개에 시트 2개) |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.cs | 1931 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.Designer.cs | 793 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| FindButton | FindButton > FindData_Main | 674 | `SCP.SCP0030_GET_BOD_ITEM` | SCP0030_GET_BOD_ITEM |
| FindButton | FindButton > FindData_Sub | 771 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | SCP0030_GET_BOD_EXCLUDED_ITEM |
| SaveButton | SaveButton > SaveData_Main | 987 | `SCP.SCP0030_SAVE_BOD_ITEM` | SCP0030_SAVE_BOD_ITEM |
| SaveButton | SaveButton > SaveData_Main > FindData_Main | 674 | `SCP.SCP0030_GET_BOD_ITEM` | SCP0030_GET_BOD_ITEM |
| SaveButton | SaveButton > SaveData_Sub | 1168 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` | SCP0030_SAVE_BOD_EXCLUDED_ITEM |
| SaveButton | SaveButton > SaveData_Sub > FindData_Sub | 771 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | SCP0030_GET_BOD_EXCLUDED_ITEM |
| 진입점 미연결 | 필드 dtIncoterms | 55 | `biz:CommonData.CommonDataList` [code=LookupCommon] | |
| 진입점 미연결 | 필드 dtTransMode | 56 | `biz:CommonData.CommonDataList` [code=LookupCommon] | |
| 진입점 미연결 | 필드 dtValidYN | 57 | `biz:CommonData.YesOrNo` | |
| 진입점 미연결 | GetSearchInfo | 836 | `SCP.SCP0130_GET_SEARCH_INFO` | SCP0130_GET_SEARCH_INFO |

- 저장 뒤 같은 시트 조회 SP 재호출함 (SaveData_Main → FindData_Main, SaveData_Sub → FindData_Sub)
- FindButton 1회에 조회 SP 2개 호출함 (BOD ITEM, Excluded Item)
- GetSearchInfo 호출 진입점은 정적 추출에서 찾지 못함. 확인 필요

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 2 | UP_FX_GetCommonDataList (코드 분기) | SELECT SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | 없음 | 미추출 |
| `SCP.SCP0030_GET_BOD_ITEM` | MATCH | 1 | SCP0030_GET_BOD_ITEM | STRING_SPLIT, 동적 SQL (참조 테이블 미추출) |
| `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | MATCH | 1 | SCP0030_GET_BOD_EXCLUDED_ITEM | SELECT SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCP_OPMZ_BOD_EXCLUDED_ITEM, SCP_MST_FINAL_ITEM, STRING_SPLIT |
| `SCP.SCP0130_GET_SEARCH_INFO` | MATCH | 1 | SCP0130_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM |
| `SCP.SCP0030_SAVE_BOD_ITEM` | MATCH | 1 | SCP0030_SAVE_BOD_ITEM | MERGE SCP_MST_BOD_ITEM, INSERT SCP_MST_BOD_ITEM_H, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCP_MST_BOD_ITEM_HIST, EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` | MATCH | 1 | SCP0030_SAVE_BOD_EXCLUDED_ITEM | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리된 호출 0건
- FoxQuery 미등록 엔드포인트 0건 (fox 5건 MATCH)

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:159 |
| clbDivision | SelectedIndexChanged | `cboDivision_SelectedIndexChanged` | InitEvent:178 |
| spdMain | TopChange | `SpdMain_TopChange` | InitEvent:180 |
| spdMain | CellClick | `SpdMain_CellClick` | InitEvent:181 |
| btnItemId | Click | `btnItemId_Click` | InitEvent:182 |
| dsdm | Changed | `spdMain_Change` | InitEvent:185 |
| this.spdMain | ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | InitEvent:188 |
| this.spdMain | ActiveSheetChanging | `spdSub_ActiveSheetChanging` | InitEvent:189 |
| dsdmExcept | Changed | `spdMain_Change` | InitEvent:192 |
| this.spdMain | SheetTabClick | `spdMain_SheetTabClick` | InitEvent:193 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:195 |

- dsdm, dsdmExcept 두 데이터 소스의 Changed 이벤트가 같은 핸들러 `spdMain_Change` 에 연결됨
- ActiveSheetChanging 핸들러 이름은 spdSub 접두어이나 배선 대상은 this.spdMain 임
- `btnItemId_Click` 이 txtItemId.Text 에 sItemId 값을 넣음 (SCP0030_BOD_ITEM.cs:1656)
- `SpdMain_CellDoubleClick` 이 dtItem.Rows[0]["OPERATION_GROUP"] 을 읽음 (SCP0030_BOD_ITEM.cs:1820)

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:340 | AddSheet BOD ITEM (SpdSheet.shtMain, 인자 1, 1, 35) |
| 시트 생성 | CreateSpread:341 | AddSheet Excluded Item (SpdSheet.shtExcluded, 인자 2, 1, 60) |
| 시트 전환 | CreateSpread:344, 348, 352 | ChangeSheet BOD ITEM, Excluded Item, 식 1건 |
| 메타 헤더 | InitSpread:384 | SetSheetHeaderColumn, 조건 SheetName == "BOD ITEM", 헤더 행 1 |
| 메타 헤더 | InitSpread:399 | SetSheetHeaderColumn, 조건 SheetName == "Excluded Item", 헤더 행 2 |
| 표시 변경 | Designer.cs:633~636 | 컬럼 헤더 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General |
| 시트 정보 | EditButton:606 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |

- 메타 테이블 SCM_MST_SHEET_COLUMNS 51행 (BOD ITEM 37행, Excluded Item 14행)
- SetSheetHeaderColumn 이 읽는 메타 컬럼 19개: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 코드에서 컬럼을 하드코딩으로 추가하거나 division 으로 숨기는 구문 0건

### 5-1. division별 차이

| 시트 | 메타 행 | 숨김 | 표시 컬럼 | division 14개 차이 |
|---|---:|---:|---:|---|
| BOD ITEM | 37 | 5 (MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ) | 32 | 없음 |
| Excluded Item | 14 | 0 | 14 | 없음 |

- division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- 선택 컬럼(USER_SELECTABLE) 0건, 분기 조건 판단불가 0건

## 6. 조회 조건 값 수집

GetCheckedListValue (CString.GetCheckedListValue, 메타 컬럼 CODE) 호출 위치 8곳:

| 메서드 | 줄 |
|---|---|
| getDivision | 246 |
| Insert_Row | 582 |
| FindData_Main | 645, 646, 647, 648, 649, 652 |

## 7. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo(`SCP.SCP0130_GET_SEARCH_INFO`) 호출 진입점 | flow.csv unreached |
| 2 | dtIncoterms, dtTransMode, dtValidYN 이 바인딩되는 컨트롤 | 필드 선언(55~57)만 추출됨 |
| 3 | SCP0030_GET_BOD_ITEM 동적 SQL 안의 참조 테이블 | DYNAMIC@SCP0030_GET_BOD_ITEM, 테이블 미추출 |
| 4 | SpdMain_CellDoubleClick 의 dtItem 데이터 출처 SP | 1820줄 OPERATION_GROUP 읽기만 추출됨 |
| 5 | btnItemId_Click 의 sItemId 값 출처(팝업 여부) | 1656줄 대입만 추출됨 |
| 6 | FindData_Main 645~652 줄의 GetCheckedListValue 6건이 각각 어느 컨트롤 값인지 | 줄 번호만 추출됨 |
| 7 | AddSheet 인자 35, 60 의 의미 | grid_code.csv 340, 341 |
| 8 | EditButton, Insert_Row 의 툴바 버튼 연결 여부 | 메서드 이름만 추출됨 |
| 9 | usrLayoutControl1(657x184) 부모 컨테이너 | controls.csv parent 빈값 |
| 10 | SpdMain_TopChange, SpdMain_CellClick, SpdMain_ActiveSheetChanged, spdSub_ActiveSheetChanging, spdMain_SheetTabClick, cboDivision_SelectedIndexChanged 본문 동작 | 배선만 추출됨 |

=== FILE: source_links.md ===
# SCP0030 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L55) | 필드 dtIncoterms | 55 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L56) | 필드 dtTransMode | 56 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L57) | 필드 dtValidYN | 57 | biz:CommonData.YesOrNo |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L674) | FindData_Main | 674 | SCP.SCP0030_GET_BOD_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L771) | FindData_Sub | 771 | SCP.SCP0030_GET_BOD_EXCLUDED_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L836) | GetSearchInfo | 836 | SCP.SCP0130_GET_SEARCH_INFO |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L987) | SaveData_Main | 987 | SCP.SCP0030_SAVE_BOD_ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1168) | SaveData_Sub | 1168 | SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L159) | .ctor | 159 | this.Load += Form_Load |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L178) | InitEvent | 178 | clbDivision.SelectedIndexChanged += cboDivision_SelectedIndexChanged |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L180) | InitEvent | 180 | spdMain.TopChange += SpdMain_TopChange |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L181) | InitEvent | 181 | spdMain.CellClick += SpdMain_CellClick |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L182) | InitEvent | 182 | btnItemId.Click += btnItemId_Click |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L185) | InitEvent | 185 | dsdm.Changed += spdMain_Change |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L188) | InitEvent | 188 | this.spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L189) | InitEvent | 189 | this.spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L192) | InitEvent | 192 | dsdmExcept.Changed += spdMain_Change |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L193) | InitEvent | 193 | this.spdMain.SheetTabClick += spdMain_SheetTabClick |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L195) | InitEvent | 195 | this.spdMain.CellDoubleClick += SpdMain_CellDoubleClick |

## 3. Grid, 메타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L246) | getDivision | 246 | GetCheckedListValue |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L340) | CreateSpread | 340 | AddSheet BOD ITEM (1, 1, 35) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L341) | CreateSpread | 341 | AddSheet Excluded Item (2, 1, 60) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L343) | CreateSpread | 343 | GetSheetInfo BOD ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L344) | CreateSpread | 344 | ChangeSheet BOD ITEM |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L347) | CreateSpread | 347 | GetSheetInfo Excluded Item |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L348) | CreateSpread | 348 | ChangeSheet Excluded Item |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L352) | CreateSpread | 352 | ChangeSheet (식) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L379) | InitSpread | 379 | InitSheet, 조건 SheetName == "BOD ITEM" |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L384) | InitSpread | 384 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L398) | InitSpread | 398 | InitSheet, 조건 SheetName == "Excluded Item" |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L399) | InitSpread | 399 | SetSheetHeaderColumn(spreadInfo, 2) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L582) | Insert_Row | 582 | GetCheckedListValue |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L606) | EditButton | 606 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L645) | FindData_Main | 645~649, 652 | GetCheckedListValue 6건 |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1656) | btnItemId_Click | 1656 | txtItemId.Text = sItemId |
| [SCP0030_BOD_ITEM.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.cs#L1820) | SpdMain_CellDoubleClick | 1820 | dtItem.Rows[0]["OPERATION_GROUP"] |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L633) | InitializeComponent | 633~636 | 컬럼 헤더 정렬, NoteIndicatorColor, Parent |

## 4. 화면 배치 (Designer.cs)

| 파일 | 줄 | 내용 |
|---|---:|---|
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L110) | 110, 113 | usrConditionPanel1 Dock Top, 1168x69 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L115) | 115 | usrConditionPanel1 UsrPanelType HidePanel |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L467) | 467~603 | 조회 조건 LayoutControlItem 라벨 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L611) | 611, 616 | spdMain Dock Fill, 1168x523 |
| [SCP0030_BOD_ITEM.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0030_BOD_ITEM/SCP0030_BOD_ITEM.Designer.cs#L706) | 706~714 | lCI_Plan_group → clbPlanGroup, "Plan Group" |

=== FILE: web_components.md ===
# SCP0030 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | LayoutControlItem | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | layoutControlItem4 | Wijmo MultiSelect | SelectedIndexChanged 이벤트 있음 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | lCI_Plan_group | Wijmo MultiSelect | |
| clbFromSite | UsrCheckedList | "From Site" | layoutControlItem7 | Wijmo MultiSelect | |
| clbToSite | UsrCheckedList | "To Site" | layoutControlItem2 | Wijmo MultiSelect | |
| clbTransMode | UsrCheckedList | "Trans Mode" | layoutControlItem6 | Wijmo MultiSelect | 데이터 소스 dtTransMode 연결 확인 필요 |
| clbIncoterms | UsrCheckedList | "Incoterms" | layoutControlItem8 | Wijmo MultiSelect | 데이터 소스 dtIncoterms 연결 확인 필요 |
| cboValidYN | UsrCombo | "BOD Item Valid" | layoutControlItem3 | Wijmo ComboBox | 데이터 소스 dtValidYN 연결 확인 필요 |
| txtItemId | UsrMultiLineEditor | "Model" | layoutControlItem1 | 여러 줄 입력 텍스트 | btnItemId_Click 이 값 채움 |
| btnItemId | UsrButton | "layoutControlItem4" (항목 Text 원문) | layoutControlItem5 | 버튼 | 라벨 표시 여부 확인 필요 |
| txtNickName | TextBox | "Nick Name" | layoutControlItem13 | 텍스트 입력 | |
| spdMain | FpSpread | 없음 | 없음 | Wijmo FlexGrid + 시트 탭 | 시트 2개 |

- 조회 조건 컨테이너: usrConditionPanel1 (UsrPanelType HidePanel) 안 usrLayoutControl2 (1168x69)
- 빈 칸: emptySpaceItem1 480x25, emptySpaceItem3 273x28
- usrLayoutControl1 (657x184) 부모 미확인

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 비율 |
|---|---|---|---|---:|
| 상 | usrConditionPanel1 | Top | 1168x69 | 11.7% |
| 하 | spdMain | Fill | 1168x523 | 88.3% |

- props.csv 에 SplitContainer 0건. 상/하 구성은 Dock Top + Dock Fill 임
- 비율은 높이 69 : 523 (합계 592) 기준 계산값임
- 좌/우 분할 없음

## 3. 시트별 Grid 컬럼

구성: 메타(SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0030) + 코드 표시 변경(헤더 정렬 General, NoteIndicatorColor Red). 코드 하드코딩 컬럼 0건.

### 3-1. BOD ITEM

메타 37행, 표시 32개, 숨김 5개. division 14개 동일함. 헤더 행 1 (InitSpread:384).

| 번호 | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | BOD_ID | BOD_ID | 기본 |
| 2 | BOD_ITEM_VALID | BOD Item Valid | 기본 |
| 3 | BOD_VALID | BOD Valid | 기본 |
| 4 | CREATED_BY | Created By | 기본 |
| 5 | CREATION_DATE | Creation Date | 기본 |
| 6 | CUSTOMER | Customer | 기본 |
| 7 | DAYS_FRI | Fri | 기본 |
| 8 | DAYS_MON | Mon | 기본 |
| 9 | DAYS_SAT | Sat | 기본 |
| 10 | DAYS_SUN | Sun | 기본 |
| 11 | DAYS_THU | Thu | 기본 |
| 12 | DAYS_TUE | Tue | 기본 |
| 13 | DAYS_WED | Wed | 기본 |
| 14 | DIVISION_ID | Division | 기본 |
| 15 | FROM_CITY | From City | 기본 |
| 16 | FROM_SITE_CODE | From Site | 기본 |
| 17 | FROM_YYYYMMDD | FROM* | 기본 |
| 18 | INCOTERMS | Incoterms | 기본 |
| 19 | ITEM_ID | Model | 기본 |
| 20 | LAST_UPDATE_DATE | Last Update Date | 기본 |
| 21 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 22 | LEAD_TIME | Lead Time | 기본 |
| 23 | MERGE_DATE | MERGE_DATE | 숨김 |
| 24 | NICK_NAME | Nick Name | 기본 |
| 25 | OPMZ_PLAN_GR_NAME | Plan Group | 기본 |
| 26 | ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 |
| 27 | ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 |
| 28 | PRIORITY | Priority | 기본 |
| 29 | RANK | RANK | 숨김 |
| 30 | ROUTE_ID | Route Id | 기본 |
| 31 | ROUTE_VALID | Route Valid | 기본 |
| 32 | SAFETY_STOCK | Safety Stock | 기본 |
| 33 | SEQ | SEQ | 숨김 |
| 34 | TO_CITY | To City | 기본 |
| 35 | TO_SITE_CODE | To Site | 기본 |
| 36 | TO_YYYYMMDD | TO* | 기본 |
| 37 | TRANSPORT_MODE | Trans Mode | 기본 |

- 컬럼 순서는 grid_effective.csv 정렬(컬럼명순)임. 화면 표시 순서는 메타 정렬 컬럼 기준이며 미확인

### 3-2. Excluded Item

메타 14행, 표시 14개, 숨김 0개. division 14개 동일함. 헤더 행 2 (InitSpread:399).

| 번호 | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | BOD_EX_FROM_YYYYMMDD | From* | 기본 |
| 2 | BOD_EX_TO_YYYYMMDD | To* | 기본 |
| 3 | BOD_ID | BOD ID* | 기본 |
| 4 | DIVISION_ID | Division* | 기본 |
| 5 | FROM_SITE_NAME | From Site | 기본 |
| 6 | INCOTERMS | Incoterms | 기본 |
| 7 | ITEM_ID | Model* | 기본 |
| 8 | LAST_UPDATE_DATE | Last Update Date | 기본 |
| 9 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 10 | OPMZ_PLAN_GR_NAME | Plan Group | 기본 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | 기본 |
| 12 | TO_SITE_NAME | To Site | 기본 |
| 13 | TRANSPORT_MODE | Trans Mode | 기본 |
| 14 | VALID_YN | Valid | 기본 |

- PRE_KEY_VALUES 가 표시 컬럼(VISIBLE_FLAG Y)으로 등록됨. 저장 키 보관용 여부 확인 필요

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 시트 키 | AddSheet 인자 | 조회 SP | 저장 SP | 변경 감지 |
|---|---|---|---|---|---|---|
| BOD ITEM | META+코드연결 | SpdSheet.shtMain | 1, 1, 35 | SCP0030_GET_BOD_ITEM | SCP0030_SAVE_BOD_ITEM | dsdm.Changed |
| Excluded Item | META+코드연결 | SpdSheet.shtExcluded | 2, 1, 60 | SCP0030_GET_BOD_EXCLUDED_ITEM | SCP0030_SAVE_BOD_EXCLUDED_ITEM | dsdmExcept.Changed |

- 시트 전환 이벤트 3개: ActiveSheetChanging, ActiveSheetChanged, SheetTabClick
- EditButton:606 이 활성 시트 인덱스로 시트 정보를 가져옴

=== FILE: oracle_migration.md ===
# SCP0030 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 용도 | 호출 위치 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|---|
| SCP0030_GET_BOD_ITEM | BOD ITEM 조회 | FindData_Main:674 | 미추출 (동적 SQL) | 없음 | STRING_SPLIT, DYNAMIC@SCP0030_GET_BOD_ITEM |
| SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 조회 | FindData_Sub:771 | SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCP_OPMZ_BOD_EXCLUDED_ITEM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_GET_SEARCH_INFO | 조회 조건 정보 | GetSearchInfo:836 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | |
| SCP0030_SAVE_BOD_ITEM | BOD ITEM 저장 | SaveData_Main:987 | MERGE SCP_MST_BOD_ITEM, INSERT SCP_MST_BOD_ITEM_H, INSERT SCM_SYS_LOG_BATCH | PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0030_SAVE_BOD_EXCLUDED_ITEM | Excluded Item 저장 | SaveData_Sub:1168 | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- SCP0130_GET_SEARCH_INFO 는 SCP0130 화면 이름의 SP 를 SCP0030 이 호출함. 호출 진입점 미연결 (flow.csv unreached)

## 2. 공통코드 분기

| 필드 | 줄 | 엔드포인트 | code | 처리 SP | 테이블 |
|---|---:|---|---|---|---|
| dtIncoterms | 55 | biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| dtTransMode | 56 | biz:CommonData.CommonDataList | LookupCommon | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| dtValidYN | 57 | biz:CommonData.YesOrNo | YesOrNo | 미추출 (Data.CallBizData) | 미추출 |

- LookupCommon 2건의 LOOKUP_TYPE 값 미추출. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 |
|---|---:|
| FoxQuery MATCH | 5 |
| FoxQuery 미등록 | 0 |
| 직접 SQL 호출 | 0 |
| 주석 처리된 호출 | 0 |

## 4. 메타 데이터

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 51 |
| dbo.TB_FX_SearchCondition | 72 |
| dbo.TB_FX_GroupMenuAuth | 12 |
| dbo.TB_FX_Favorite | 15 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 129 |

## 5. Oracle 전환 확인 포인트

| SP | 난이도 | 근거 | 확인 포인트 |
|---|---|---|---|
| SCP0030_GET_BOD_ITEM | 상 | 동적 SQL 1건, STRING_SPLIT 사용, 참조 테이블 미추출 | 동적 SQL 원문 확인 필요. STRING_SPLIT → Oracle 분리 함수 또는 CONNECT BY/JSON_TABLE 치환 |
| SCP0030_GET_BOD_EXCLUDED_ITEM | 중 | SELECT 테이블 6개, STRING_SPLIT 사용 | STRING_SPLIT 치환. 조인 조건 원문 확인 필요 |
| SCP0130_GET_SEARCH_INFO | 중 | SELECT 테이블 6개 | SCP0130 화면과 공용 여부 확인 필요 |
| SCP0030_SAVE_BOD_ITEM | 상 | MERGE 1건, EXEC 체인 2개, 이력 테이블 INSERT, SCM_ARR_SPL_CNT/VAL 배열 분리 | MSSQL MERGE 문법 → Oracle MERGE (WHEN NOT MATCHED BY SOURCE 사용 여부 확인 필요). PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN 전환 여부 확인 필요 |
| SCP0030_SAVE_BOD_EXCLUDED_ITEM | 중 | INSERT, UPDATE, DELETE 1개 테이블, EXEC 1개, SCM_ARR_SPL_CNT/VAL | PR_SCM_SYS_LOG_BATCH 전환 여부 확인 필요. PRE_KEY_VALUES 컬럼으로 키 변경 UPDATE 처리 여부 확인 필요 |

- 저장 SP 2개가 SCM_SYS_LOG_BATCH 에 로그를 남김. TO-BE 로그 PKG 와 맞출 대상임
- 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열을 나눔. TO-BE 저장 파라미터 방식(행 단위 또는 배열) 확인 필요
- MSSQL 키워드 잔존 검사 대상: STRING_SPLIT 2개 SP (SCP0030_GET_BOD_ITEM, SCP0030_GET_BOD_EXCLUDED_ITEM)

=== FILE: tobe_design.md ===
# SCP0030 TO-BE 설계 입력

## 1. 조회 조건

| 순번 | AS-IS 컨트롤 | 라벨 원문 | 유형 | 값 수집 | 데이터 소스 |
|---:|---|---|---|---|---|
| 1 | clbDivision | Division | 다중 선택 | GetCheckedListValue (getDivision:246) | 미확인 |
| 2 | clbPlanGroup | Plan Group | 다중 선택 | 확인 필요 | 미확인 |
| 3 | clbFromSite | From Site | 다중 선택 | 확인 필요 | 미확인 |
| 4 | clbToSite | To Site | 다중 선택 | 확인 필요 | 미확인 |
| 5 | clbTransMode | Trans Mode | 다중 선택 | 확인 필요 | dtTransMode (LookupCommon) 연결 확인 필요 |
| 6 | clbIncoterms | Incoterms | 다중 선택 | 확인 필요 | dtIncoterms (LookupCommon) 연결 확인 필요 |
| 7 | cboValidYN | BOD Item Valid | 단일 콤보 | 확인 필요 | dtValidYN (YesOrNo) 연결 확인 필요 |
| 8 | txtItemId | Model | 여러 줄 입력 + 버튼 btnItemId | btnItemId_Click 값 대입 | 미확인 |
| 9 | txtNickName | Nick Name | 텍스트 | 확인 필요 | 없음 |

- FindData_Main 645~649, 652 줄에서 GetCheckedListValue 6건 호출. 다중 선택 컨트롤 6개(clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms)와 1:1 대응 여부 확인 필요
- 순번은 controls.csv 선언 순서와 다름. 화면 배치 순서는 LayoutControl 좌표 미추출로 확인 필요
- TB_FX_SearchCondition 72행 있음. 저장된 조회 조건 기본값 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 조회 | FindButton > FindData_Main | SCP0030_GET_BOD_ITEM | BOD ITEM 조회 API |
| 조회 | FindButton > FindData_Sub | SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 조회 API |
| 저장 (BOD ITEM) | SaveButton > SaveData_Main > FindData_Main | SCP0030_SAVE_BOD_ITEM → SCP0030_GET_BOD_ITEM | BOD ITEM 저장 API, 저장 뒤 재조회 |
| 저장 (Excluded Item) | SaveButton > SaveData_Sub > FindData_Sub | SCP0030_SAVE_BOD_EXCLUDED_ITEM → SCP0030_GET_BOD_EXCLUDED_ITEM | Excluded Item 저장 API, 저장 뒤 재조회 |
| 조회 조건 정보 | GetSearchInfo | SCP0130_GET_SEARCH_INFO | 진입점 확인 필요 |
| 공통코드 | dtIncoterms, dtTransMode | CommonData.CommonDataList (LookupCommon) | 공통 콤보 API |
| 공통코드 | dtValidYN | CommonData.YesOrNo | 공통 Y/N 콤보 |
| 행 추가 | Insert_Row | 없음 | Grid 행 추가 (582줄에서 Division 값 사용 여부 확인 필요) |
| Model 버튼 | btnItemId_Click | 미추출 | 팝업 여부 확인 필요 |
| 셀 더블클릭 | SpdMain_CellDoubleClick | 미추출 (OPERATION_GROUP 읽음) | 확인 필요 |
| Division 변경 | cboDivision_SelectedIndexChanged | 미추출 | 하위 조건 재조회 여부 확인 필요 |
| 시트 전환 | SpdMain_ActiveSheetChanged, spdSub_ActiveSheetChanging, spdMain_SheetTabClick | 미추출 | 변경 행 확인 처리 여부 확인 필요 |

- SaveButton 경로가 SaveData_Main, SaveData_Sub 2개임. 활성 시트 기준으로 하나만 호출하는지 둘 다 호출하는지 확인 필요

## 3. division별 Grid 변형

| 시트 | 표시 컬럼 | division 14개 차이 | 숨김 컬럼 |
|---|---:|---|---|
| BOD ITEM | 32 | 없음 | MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ |
| Excluded Item | 14 | 없음 | 없음 |

- 메타 DIVISION_ID 분기 0건, 코드 division 분기 0건
- 라벨 끝 '*' 컬럼: BOD ITEM 2개 (FROM*, TO*), Excluded Item 5개 (From*, To*, BOD ID*, Division*, Model*). 필수 입력 표시 여부 확인 필요
- 숨김 컬럼 ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD 는 저장 시 원래 키 값 전달 용도 여부 확인 필요

## 4. 권한(C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 12행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| 코드 권한 분기 | 추출 0건 |
| 버튼별 C/R/U/D 값 | 미확인 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSearchInfo(SCP0130_GET_SEARCH_INFO) 호출 시점 |
| 2 | dtIncoterms, dtTransMode, dtValidYN 과 조회 조건 컨트롤 연결 |
| 3 | SCP0030_GET_BOD_ITEM 동적 SQL 참조 테이블과 반환 컬럼 |
| 4 | SpdMain_CellDoubleClick 의 dtItem 조회 SP 와 OPERATION_GROUP 사용처 |
| 5 | btnItemId_Click 팝업 화면과 반환 값 |
| 6 | 저장 시 시트 2개 처리 순서 |
| 7 | AddSheet 인자 35, 60 의미 |
| 8 | Excluded Item 의 PRE_KEY_VALUES 표시 여부 (메타 VISIBLE_FLAG Y) |
| 9 | TB_FX_GroupMenuAuth 12행의 그룹별 권한 값 |
