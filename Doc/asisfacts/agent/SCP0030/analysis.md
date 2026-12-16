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
