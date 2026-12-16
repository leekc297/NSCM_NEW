=== FILE: business_analysis.md ===
# SCP0039 Validation Master 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0039 |
| 클래스 | SCP0039_ValidationMaster |
| 폼 Text 원문 | "SCP0039_ValidationMaster" |
| 소스 경로 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster |
| 소스 파일 | SCP0039_ValidationMaster.cs 1376줄, SCP0039_ValidationMaster.Designer.cs 616줄, Properties\AssemblyInfo.cs 37줄 |
| 업무 목적 | 검증 항목 목록(Validation Info 시트)을 만들고, 항목별 프로시저 조회 결과를 오른쪽 그리드에 항목 이름의 시트로 표시함. 업무 정의 문서 미확인 |
| 범위 | 조회 전용. 저장, 삭제 호출 0건 |
| 주석 처리된 호출 | 0건 |
| 검증 항목 원천 | dtMasterValidation 의 SEGMENT2, SEGMENT4, SEGMENT5, ATTRIBUTE1~3. dtMasterValidation 을 SCM0003_GET_LOOKUP_MASTER_DETAIL 결과로 채우는지 확인 필요 |
| DB 메타 등록 | SCM_ADM_LOOKUP_MASTER_DETAIL 1행, SCM_MST_SHEET_COLUMNS 183행, TB_FX_GroupMenuAuth 9행, TB_FX_SearchCondition 10행, TB_FX_Favorite 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:269 가 spdMain 에 Validation Info 시트를 만듦. GetSearchInfo:248, getLookupMasterValidation:520, SetCalendar:1238, SetCalendar:1255 는 진입점 미연결이라 호출 시점 확인 필요 | Validation Info 행, 조회조건 목록이 채워지는 시점 확인 필요 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 처리 본문 확인 필요. RefreshPlanGroupByDivision:452 호출 여부 확인 필요 |
| S3 | Plan Group 체크 변경 | ClbPlanGroup_SelectedIndexChanged 실행 | 처리 본문 확인 필요 |
| S4 | Model / Nickname 옆 버튼 클릭 | btnItemId_Click_1:1333 실행 | txtItemId.Text 에 sItemId 값을 넣음. sItemId 출처 확인 필요 |
| S5 | Search 버튼 또는 프레임워크 조회 버튼 클릭 | BtnSearch_Click 또는 FindButton → FindDataAll:556 → FindData:623 | 결과 테이블 1개 이상이면 sheetName 시트로 ChangeSheet:648, ChangeActiveSheet:649 |
| S6 | Validation Info QUERY 컬럼 셀 클릭 | SpdMain_CellClick:990 → FindData:623 | 선택 항목 조회. QUERY 분기와 FindData 대응 확인 필요 |
| S7 | Validation Info OPEN 컬럼 셀 클릭 | SpdMain_CellClick → GoPage:1144, 메뉴 권한 조회 | PROGRAM_ID 화면 이동 여부 확인 필요. OPEN 분기와 GoPage 대응 확인 필요 |
| S8 | Validation Info QUERY, OPEN 외 셀 클릭 | SpdMain_CellClick:1000, 1001 | 해당 행 VALIDATION_TYPE 이름의 spdProjectRouteInfo 시트로 전환 |
| S9 | 화면 닫기 | SCP0039_ValidationMaster_FormClosing 실행 | 처리 본문 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load (.ctor:146, .ctor:161 2회 등록, 실행 횟수 확인 필요)
  → CreateSpread:269  spdMain 에 'Validation Info' 시트 생성
  → InitSpread:383    SetSheetHeaderColumn, SCM_MST_SHEET_COLUMNS 메타로 Validation Info 헤더 구성
  → (호출 시점 확인 필요) GetSearchInfo:248  SCP.SCP0121_GET_SEARCH_INFO
  → (호출 시점 확인 필요) getLookupMasterValidation:520  SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL
  → (호출 시점 확인 필요) SetCalendar:1238  biz:CommonData.CommonDataList [code=PERIOD_DEFAULT]
  → (호출 시점 확인 필요) SetCalendar:1255  biz:CommonData.CommonDataList [code=CalendarMonth]
  → (호출 시점 확인 필요) InsertBaseRow:820~851  dtMasterValidation → Validation Info 행
  → InsertBaseRow:876, 879  Validation Info 행마다 spdProjectRouteInfo 에 VALIDATION_TYPE 이름 시트 생성
  → InitSpread:427    VALIDATION_TYPE 시트 메타 헤더 구성

[조회]
  btnSearch.Click → BtnSearch_Click        ┐
  프레임워크 FindButton                    ┘→ FindDataAll:556  {?arg:pProcedureNm}
  → FindData:623  {p:pProcedureNm}
  → ds.Tables.Count > 0 → ChangeSheet:648, ChangeActiveSheet:649 (sheetName)

[Validation Info 셀 클릭]
  spdMain.CellClick → SpdMain_CellClick
  → nCol == QUERY, 헤더 아님 → (확인 필요) FindData  {?arg:pProcedureNm}:990 → {p:pProcedureNm}:623
  → nCol == OPEN, 헤더 아님  → (확인 필요) GoPage:1144  MenuContainer.UP_FX_GetGSCMAuthenticationMenuList
  → 그 외                   → ChangeSheet:1000, ChangeActiveSheet:1001 (VALIDATION_TYPE)
  → 조회조건 활성 변경 1011~1014 true, 1027~1037 false (조건 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | dtMasterValidation 행마다 VALID_YN 을 읽어 Validation Info 행 대상 여부를 판정함. 판정 값 확인 필요 | InsertBaseRow:820 |
| R02 | Validation Info 컬럼 값 매핑: VALIDATION_TYPE ← SEGMENT2, SHEET_NAME ← SEGMENT2, IMPACT ← ATTRIBUTE3, PROGRAM_ID ← SEGMENT4, PROCEDURE_NAME ← SEGMENT5, CONSTRAINTS01 ← ATTRIBUTE1 | InsertBaseRow:827~833, 845~851 |
| R03 | COUNT 는 같은 줄에서 dtMasterValidation 컬럼을 읽지 않음. 채우는 값 확인 필요 | InsertBaseRow:828, 846 |
| R04 | ATTRIBUTE2 값을 읽은 뒤 827~833 블록과 845~851 블록이 같은 컬럼을 채움. 분기 조건 확인 필요 | InsertBaseRow:839 |
| R05 | Validation Info 행 수만큼(nRow < siMain.ActiveSheet.Rows.Count) spdProjectRouteInfo 에 VALIDATION_TYPE 값 이름의 시트를 만듦 | InsertBaseRow:876, 878, 879 |
| R06 | 시트 헤더: SheetName == "Validation Info" 이면 InitSpread:383, 그 외 시트는 InitSpread:427 에서 SetSheetHeaderColumn 호출. 메타 컬럼 VISIBLE_FLAG, VALID_YN, COLUMN_LABEL_NAME, COLUMN_WIDTH 등 19개를 읽음 | InitSpread:382, 383, 426, 427 |
| R07 | 조회 결과 테이블이 1개 이상일 때만 sheetName 시트로 전환함 | FindData:648, 649 조건 ds.Tables.Count > 0 |
| R08 | Validation Info 셀 클릭 분기: QUERY 컬럼 셀, OPEN 컬럼 셀, 그 외 셀 3갈래. 컬럼 헤더 클릭(e.ColumnHeader)은 QUERY, OPEN 분기에서 빠짐 | SpdMain_CellClick:1000, 1001 조건 |
| R09 | 조회조건 활성: SpdMain_CellClick 에서 cboDivision, clbPlanGroup, txtItemId, btnItemId 를 true(1011~1014) 또는 false(1027, 1032, 1036, 1037)로 바꿈. InitControls 에서 Division, lciPlanGroup 을 false(214, 215) 또는 true(223, 224)로 바꿈. 분기 조건 확인 필요 | props.csv |
| R10 | 팝업 여부 표시 규칙: IsPopup 아니면 IMPACT 숨김(너비 0), QUERY 70, OPEN 70. IsPopup 이면 IMPACT 70, QUERY 숨김, OPEN 숨김 | SetVisibleSheetColumns:463~465, 469~471 |
| R11 | 기간: PERIOD_DEFAULT 결과 첫 행 FROM_VALUE, TO_VALUE 를 읽음. CalendarMonth 결과 dtCalendar 행마다 숫자 컬럼 1개 추가(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, 병합 없음). 추가 대상 시트 확인 필요 | SetCalendar:1247, 1248, 1264 |
| R12 | 체크 목록 값은 GetCheckedListValue 가 CODE 컬럼을 읽어 만듦. 대상 컨트롤 확인 필요 | RefreshPlanGroupByDivision:452, FindDataAll:544, FindData:609, FindData:629 |
| R13 | 프로시저명은 FindData 파라미터 pProcedureNm 로 받음. 호출부 인자 식은 정적 결정 불가. Validation Info PROCEDURE_NAME(SEGMENT5) 값을 넘기는지 확인 필요 | FindDataAll:556, SpdMain_CellClick:990, FindData:623 |
| R14 | 필수 조회조건 검증 코드 미추출. 확인 필요 | 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `SCP.SCP0121_GET_SEARCH_INFO` | GetSearchInfo:248 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO (INSERT 후 SELECT) |
| `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL` | getLookupMasterValidation:520 | SCM0003_GET_LOOKUP_MASTER_DETAIL | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `{?arg:pProcedureNm}` | FindDataAll:556, SpdMain_CellClick:990 | 확인 필요 | 확인 필요 | 확인 필요 |
| `{p:pProcedureNm}` | FindData:623 | 호출부 인자 값에 따름. 확인 필요 | 확인 필요 | 확인 필요 |
| `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | GoPage:1144 | UP_FX_GetGSCMAuthenticationMenuList | TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT] | SetCalendar:1238 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M, 함수 FN_MULTY_TIME | 없음 |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | SetCalendar:1255 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M | 없음 |

- 영구 테이블 쓰기 0건
- SCP0121_GET_SEARCH_INFO 결과를 받는 컨트롤(cboDivision, clbPlanGroup 후보) 확인 필요

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| division 메타 | SCM_MST_SHEET_COLUMNS 17개 시트, 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 시트별 표시 컬럼 수 같음 |
| division 코드 분기 | 0건 |
| 시트명 division 표기 | Outsourcing Capacity [40], Tact Time(OSP) [82]. 메타 전개 결과 division 구분 없음. 해당 division 에서만 시트가 생기는지 확인 필요 |
| 표시 분기 | IsPopup 1개(R10) |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0039 9행. 그룹별 C/R/U/D 값 미확인 |
| 화면 이동 권한 | GoPage:1144 가 UP_FX_GetGSCMAuthenticationMenuList 로 TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION 을 조회함 |
| C, U, D 호출 | 0건 |

## 7. 외부 인터페이스

- 외부 시스템 호출 0건(정적 추출 기준)
- GoPage:1144 는 같은 시스템 안 다른 화면(PROGRAM_ID, SEGMENT4) 이동임

## 8. 미확정·확인 필요

| 번호 | 항목 | 확인 위치 |
|---:|---|---|
| 1 | `{?arg:pProcedureNm}` 인자 식과 실행 SP 목록 | FindDataAll:556, SpdMain_CellClick:990, SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 |
| 2 | 진입점 미연결 4건(GetSearchInfo:248, getLookupMasterValidation:520, SetCalendar:1238, 1255) 호출 시점 | Form_Load, InitControls, RefreshPlanGroupByDivision 본문 |
| 3 | Form_Load 2회 등록 실행 횟수 | .ctor:146, 161 |
| 4 | QUERY, OPEN 클릭과 FindData, GoPage 대응 | SpdMain_CellClick:990~1037 |
| 5 | VALID_YN 판정 값, ATTRIBUTE2 분기 조건, COUNT 값 출처 | InsertBaseRow:820, 828, 839 |
| 6 | VALIDATION_TYPE(SEGMENT2) 값과 메타 시트 16개 대응 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_COLUMNS 대조 |
| 7 | 월 컬럼 추가 대상 시트 | SetCalendar:1264 |
| 8 | ClbDivision_SelectedIndexChanged, ClbPlanGroup_SelectedIndexChanged, SCP0039_ValidationMaster_FormClosing 본문 | SCP0039_ValidationMaster.cs |
| 9 | InitControls, SpdMain_CellClick 활성 분기 조건 | InitControls:214~224, SpdMain_CellClick:1011~1037 |
| 10 | sItemId 출처(btnItemId_Click_1) | SCP0039_ValidationMaster.cs:1333 |
| 11 | FoxQuery 에 SEGMENT5 프로시저 등록 여부 | 미확인 |

=== FILE: screen_design.md ===
# SCP0039 Validation Master 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0039 |
| 화면명 | Validation Master. 폼 Text 원문 "SCP0039_ValidationMaster" |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 있음 |
| 화면 유형 | 조회 전용. 저장, 삭제 호출 0건 |
| 그리드 | 왼쪽 spdMain 1개 시트, 오른쪽 spdProjectRouteInfo 동적 시트 |
| 그리드 구성 방식 | 메타(SCM_MST_SHEET_COLUMNS) + 코드 DB 루프 + 코드 표시 변경 |

## 2. 화면 레이아웃

분할 트리(controls.csv parent, props.csv Dock, Size, SplitterDistance 기준)

```
this (SCP0039_ValidationMaster)
├─ usrConditionPanel1   Dock Top, 1093x41, UsrPanelType HidePanel        높이 41/574 = 7.1%
│  └─ usrLayoutControl2 Dock Fill, 1093x41, layoutControlGroup2 1093x49
│     ├─ Division       208x29 → cboDivision 160x20
│     ├─ lciPlanGroup   222x29 → clbPlanGroup 154x21
│     ├─ lblModel       289x29 → txtItemId 170x21
│     ├─ lciBtnItem      34x29 → btnItemId 30x25
│     ├─ emptySpaceItem1 196x29, emptySpaceItem2 10x29, emptySpaceItem3 10x29
│     └─ lciBtnSearch   100x24 → btnSearch 100x25
└─ splitContainer1      Dock Fill, 1093x533, SplitterDistance 400        높이 533/574 = 92.9%
   │                    Orientation 미지정 → WinForms 기본값 Vertical(좌/우)
   ├─ Panel1 (좌) spdMain             Dock Fill, 400x533   400/1093 = 36.6%
   └─ Panel2 (우) spdProjectRouteInfo Dock Fill, 689x533   689/1093 = 63.0%
       (400 + 689 = 1089, 나머지 4 = 분할선)

parent 없음: usrLayoutControl1 (Dock Fill, 657x184, layoutControlGroup1 657x184) 배치 위치 확인 필요
```

와이어프레임(조회조건 항목 순서는 Location 값 미추출이라 Designer 선언 순서로 그림. 순서 확인 필요)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [Division ▼ cboDivision] [Plan Group ☑ clbPlanGroup] [Model / Nickname txtItemId][btnItemId] ... [Search] │  조회조건 41
├────────────────────────┬─────────────────────────────────────────────────────┤
│ spdMain                │ spdProjectRouteInfo                                 │
│ 시트: Validation Info  │ 시트: Validation Info 행의 VALIDATION_TYPE 값마다 1개 │
│ VALIDATION_TYPE, COUNT │ 메타 후보 16개: BOD, BOD / BOD Item, BOM, ...       │
│ QUERY, OPEN ...        │                                                     │
│ 36.6%                  │ 63.0%                                               │
└────────────────────────┴─────────────────────────────────────────────────────┘
```

| 영역 | 구성 |
|---|---|
| 조회조건 | cboDivision, clbPlanGroup, txtItemId |
| 버튼 | btnItemId, btnSearch, 프레임워크 조회 버튼(FindButton) |
| 그리드 | spdMain(Validation Info), spdProjectRouteInfo(동적 시트) |
| 팝업 | btnItemId 클릭 시 팝업 여부 확인 필요. IsPopup 으로 화면이 팝업으로 열리는 경로 있음(SetVisibleSheetColumns:469~471) |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | Text 미추출 | Dock Fill, 657x184 | 해당 없음 | 없음 | 배치 위치 확인 후 결정 |
| usrConditionPanel1 | UsrConditionPanel | Text 미추출 | Dock Top, 1093x41, HidePanel | 해당 없음 | 없음 | 조회조건 영역 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill, 1093x41 | 해당 없음 | 없음 | 조회조건 행 배치 |
| cboDivision | UsrCombo | LayoutControlItem Division Text 미추출, 확인 필요 | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" (lciPlanGroup) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlanGroup_SelectedIndexChanged | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model / Nickname" (lblModel) | 빈 값. 확인 필요 | 확인 필요 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | Text 없음 | 30x25 | 해당 없음 | Click → btnItemId_Click_1 | 아이콘 버튼 |
| btnSearch | UsrButton | "Search" | 100x25 | 해당 없음 | Click → BtnSearch_Click | 조회 버튼 |
| spdMain | FpSpread | 없음 | Panel1, Dock Fill | 해당 없음 | CellClick → SpdMain_CellClick | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | 없음. 코드가 Validation Info 시트를 추가함 |
| spdProjectRouteInfo | FpSpread | 없음 | Panel2, Dock Fill | 해당 없음 | 없음 | Wijmo FlexGrid + 탭 |
| spdUserInfo_Sheet1 | SheetView | 없음 | Designer 기본 시트. 소속 FpSpread 확인 필요 | 해당 없음 | 없음 | 없음 |
| splitContainer1 | SplitContainer | 없음 | Dock Fill, SplitterDistance 400 | 해당 없음 | 없음 | 좌/우 분할 영역 |
| this | Form | "SCP0039_ValidationMaster" | 없음 | 해당 없음 | Load → Form_Load, FormClosing → SCP0039_ValidationMaster_FormClosing | 화면 컴포넌트 |

- emptySpaceItem2, emptySpaceItem3 Text 원문 "emptySpaceItem1". 여백 항목임
- 조회조건 활성 변경: InitControls:214, 215(Division, lciPlanGroup false), 223, 224(true). SpdMain_CellClick:1011~1014(cboDivision, clbPlanGroup, txtItemId, btnItemId true), 1027, 1032, 1036, 1037(false)

## 4. 그리드 명세

공통 사항

| 항목 | 내용 |
|---|---|
| 출처 | SCM_MST_SHEET_COLUMNS 183행(META). 코드 변경은 Validation Info 표시 변경 6건, SetCalendar 월 컬럼 1건 |
| 타입 | 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출. 확인 필요 |
| 편집 | 저장 호출 0건이라 편집 값 반영 경로 없음. 메타 편집 속성 미추출 |
| division별 표시 | 14개 division 같음. 아래 표시 열은 14개 공통 값 |
| 헤더 스타일 | Designer:424~427, 475~478 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
| 컬럼 순서 | 메타 정렬 컬럼 미추출. 아래는 컬럼명 순 |

### 4-1. Validation Info (spdMain, META+코드연결)

| 컬럼 | 헤더 | 출처 | 메타 표시 | 일반 화면 | IsPopup |
|---|---|---|---|---|---|
| VALIDATION_TYPE | Validation Type | META | 기본 | 표시 | 표시 |
| COUNT | Count | META | 기본 | 표시 | 표시 |
| IMPACT | Impact | META + 코드 | 기본 | 숨김, 너비 0 (463) | 표시, 너비 70 (469) |
| QUERY | Action | META + 코드 | 기본 | 표시, 너비 70 (464) | 숨김, 너비 0 (470) |
| OPEN | Action | META + 코드 | 기본 | 표시, 너비 70 (465) | 숨김, 너비 0 (471) |
| SHEET_NAME | SHEET_NAME | META | 기본 | 표시 | 표시 |
| PROGRAM_ID | PROGRAM_ID | META | 기본 | 표시 | 표시 |
| PROCEDURE_NAME | PROCEDURE_NAME | META | 기본 | 표시 | 표시 |
| CONSTRAINTS01 | CONSTRAINTS01 | META | 기본 | 표시 | 표시 |
| ACTION | Action | META | 숨김 | 숨김 | 숨김 |

- 표시 컬럼 수: 메타 9개, 일반 화면 8개, IsPopup 7개

### 4-2. spdProjectRouteInfo 동적 시트 (메타 정의만, 정적 파서 기준 코드 미참조)

시트 이름은 InsertBaseRow:876 에서 VALIDATION_TYPE 값으로 정함. 아래 16개 시트와 VALIDATION_TYPE 값 대응 확인 필요. SetCalendar:1264 월 숫자 컬럼(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, HARDCODED 아닌 DB 루프)이 붙는 시트 확인 필요.

BOD (표시 0, 숨김 12)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| CUSTOMER | Customer | META | 숨김 |
| DIVISION_ID | Division | META | 숨김 |
| FROM_CITY | From City | META | 숨김 |
| FROM_SITE_CODE | From Site | META | 숨김 |
| INCOTERMS | Incoterms | META | 숨김 |
| PRIORITY | Priority | META | 숨김 |
| ROUTE_CNT | Route Count | META | 숨김 |
| SAFETY_STOCK | Safety Stock | META | 숨김 |
| TO_CITY | To City | META | 숨김 |
| TO_SITE_CODE | To Site | META | 숨김 |
| TRANSPORT_MODE | Trans Mode | META | 숨김 |
| VMI_YN | To Site VMI | META | 숨김 |

BOD / BOD Item (표시 10)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |

BOM (표시 10, 숨김 3)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| PROJECT_OPERATION | PROJECT | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |
| SCM_SITE_NAME | Sales Site | META | 숨김 |

Capa : Line Assign, Capa : Tact Time, Outsourcing Capacity [40], Project Route (Elec), Tact Time(OSP) [82], PJT ROUTE (ELEC) (컬럼, 헤더 같음)

| 컬럼 | 헤더 | 출처 | 5개 시트 표시 | PJT ROUTE (ELEC) 표시 |
|---|---|---|---|---|
| DIVISION_ID | Division | META | 기본 | 숨김 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 | 숨김 |
| ITEM_ID | Model | META | 기본 | 숨김 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 | 숨김 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 | 숨김 |
| NICK_NAME | Nick Name | META | 기본 | 숨김 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 | 숨김 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 | 숨김 |
| QTY | QTY | META | 기본 | 숨김 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 | 숨김 |

CAPA : Yield (Formation) (표시 11)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| FROM_UI | FROM UI | META | 기본 |
| INCOTERMS_LINE | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| SALES_PLANT_SITE | SALES SITE | META | 기본 |
| YIELD | YIELD (INPUT DATA) | META | 기본 |

INTRANSIT INVENTORY (표시 15)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| BOD_ID | BOD | META | 기본 |
| DELIVERY_QTY | QTY | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| EXFACTORY_DATE | Ex-Factory Date | META | 기본 |
| F_DEST_ETA_DATE | Incoterms    F.Dest Date(ETA) | META | 기본 |
| INCOTERMS | INCOTERMS | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_CD | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_SITE | PLANT SITE | META | 기본 |
| RESULT_TYPE | RESULT TYPE | META | 기본 |
| SALES_SITE | SALES SITE | META | 기본 |
| SHIPMENT_NO | Shipment No | META | 기본 |

Line Assign (표시 12)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| CATEGORY | Category | META | 기본 |
| CHILD_ITEM_ID | Child Item | META | 기본 |
| COMPANY_ID | Company | META | 기본 |
| DESCRIPTION | Description | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| ITEM_ID | Material | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| OPERATION_ID | Operation ID | META | 기본 |
| PLANT_ID | Plant | META | 기본 |
| PROJECT_CODE | Project Code | META | 기본 |
| SHOP_GROUP_ID | Group | META | 기본 |
| SITE_ID | Site | META | 기본 |

Plan Group (표시 9)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | PLAN_GROUP | META | 기본 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 |

Project Route (표시 10, 숨김 4)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| INCOTERMS_LINE | INCOTERMS/LINE | META | 기본 |
| ITEM_ID | Model | META | 숨김 |
| MASTER_INVLD_CTN | VALID INFO | META | 기본 |
| MASTER_INVLD_MSG | ERROR MESSAGE | META | 기본 |
| MODEL_ID | Model | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| PLAN_GROUP | Basic Nick/PLAN GROUP | META | 기본 |
| PLANT_PER_ITEM | Plant/Item | META | 숨김 |
| PROJECT_CODE | Project | META | 숨김 |
| PROJECT_OPERATION | PROJECT/OPERATION ID | META | 기본 |
| QTY | QTY | META | 기본 |
| SALES_PLANT_SITE | SALES/PLANT SITE | META | 기본 |
| SCM_SITE_NAME | Sales Site | META | 숨김 |

Stock OSP (표시 10. DIVISION_ID 외 헤더는 컬럼명과 같음)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division | META | 기본 |
| SCM_SITE_ID | SCM_SITE_ID | META | 기본 |
| SITE_DESCRIPTION | SITE_DESCRIPTION | META | 기본 |
| W-1_ITEM_COUNT | W-1_ITEM_COUNT | META | 기본 |
| W-2_ITEM_COUNT | W-2_ITEM_COUNT | META | 기본 |
| W-3_ITEM_COUNT | W-3_ITEM_COUNT | META | 기본 |
| W-4_ITEM_COUNT | W-4_ITEM_COUNT | META | 기본 |
| W0 | W0 | META | 기본 |
| W0_ITEM_COUNT | W0_ITEM_COUNT | META | 기본 |
| W0_LAST_UPDATE_DATE | W0_LAST_UPDATE_DATE | META | 기본 |

Tact Time (표시 7)

| 컬럼 | 헤더 | 출처 | 표시 |
|---|---|---|---|
| BOM_MIN_DUE_DATE | Due Date | META | 기본 |
| DIVISION_ID | Division | META | 기본 |
| ITEM_ID | Model | META | 기본 |
| MODEL_SITE | Model Site | META | 기본 |
| NICK_NAME | Nick Name | META | 기본 |
| OPERATION_NAME | Operation | META | 기본 |
| PLANT_SITE_NAME | Plant Site | META | 기본 |

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 Load | Form_Load (.ctor:146, 161) | CreateSpread:269 Validation Info 시트 생성. 조회 4건 호출 시점 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL`, `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT], `biz:CommonData.CommonDataList` [code=CalendarMonth] (호출 경로 확인 필요) | spdMain Validation Info 행, spdProjectRouteInfo 시트(InsertBaseRow:876), 월 컬럼(SetCalendar:1264) |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| clbPlanGroup 변경 | ClbPlanGroup_SelectedIndexChanged | 본문 확인 필요 | 확인 필요 | 확인 필요 |
| btnItemId 클릭 | btnItemId_Click_1 | txtItemId.Text = sItemId (1333) | 없음 | txtItemId |
| btnSearch 클릭 | BtnSearch_Click | FindDataAll:556 → FindData:623 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | ds.Tables.Count > 0 이면 ChangeSheet:648, ChangeActiveSheet:649 |
| 프레임워크 조회 버튼 | FindButton | FindDataAll:556 → FindData:623 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | btnSearch 와 같음 |
| spdMain QUERY 셀 클릭 | SpdMain_CellClick | FindData 호출(990). 분기 대응 확인 필요 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}` | 해당 시트 결과 표시 |
| spdMain OPEN 셀 클릭 | SpdMain_CellClick | GoPage:1144 메뉴 권한 조회. 분기 대응 확인 필요 | `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | PROGRAM_ID 화면 이동 여부 확인 필요 |
| spdMain 그 외 셀 클릭 | SpdMain_CellClick | ChangeSheet:1000, ChangeActiveSheet:1001 | 없음 | spdProjectRouteInfo 활성 시트 = VALIDATION_TYPE |
| 화면 닫기 | SCP0039_ValidationMaster_FormClosing | 본문 확인 필요 | 없음 | 확인 필요 |

- btnItemId_Click(1307줄)도 txtItemId.Text 에 sItemId 를 넣지만 이벤트 연결 0건임

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 검증 | 코드 미추출. 확인 필요 |
| 결과 0건 처리 | ds.Tables.Count > 0 이 아니면 시트 전환 안 함(FindData:648). 메시지 출력 여부 확인 필요 |
| 오류 메시지 | 메시지 원문 미추출. 확인 필요 |
| 메시지 메타 | SCM_ADM_MSG 사용 여부 미확인 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| R | FindData, GetSearchInfo, getLookupMasterValidation, SetCalendar 조회 호출 |
| C, U, D | 호출 0건 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth SCP0039 9행. 그룹별 값 미확인 |
| 화면 이동 권한 | GoPage:1144 `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---|---|---|
| 1 | spdMain FarPoint 시트 Validation Info | Wijmo FlexGrid 1개. 메타 SCM_MST_SHEET_COLUMNS 헤더 사용 |
| 2 | spdProjectRouteInfo 시트를 VALIDATION_TYPE 값마다 AddSheet | 탭 + FlexGrid. 탭 목록은 Validation Info 행에서 만듦 |
| 3 | 프로시저명을 화면에서 pProcedureNm 로 넘겨 실행 | BE 가 SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 허용 목록 안에서만 실행 |
| 4 | SCP0121_GET_SEARCH_INFO 가 MSSQL 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 사용 | Oracle 19c 에 # 임시 테이블 문법 없음. WITH 절 또는 GTT 로 변환 |
| 5 | UP_FX_GetCommonDataList 가 FN_MULTY_TIME 사용 | Oracle 함수 변환 여부 확인 필요 |
| 6 | IsPopup 표시 분기(IMPACT, QUERY, OPEN) | 팝업 모드 prop 으로 컬럼 표시 전환 |
| 7 | QUERY, OPEN 헤더가 같은 "Action" | 셀 버튼 컬럼 2개. 헤더 원문 유지 |
| 8 | SetCalendar:1264 월 컬럼 동적 추가 | FlexGrid 컬럼 동적 생성. 대상 시트 확정 후 반영 |
| 9 | 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red | 공용 그리드 기본 스타일 사용 |
| 10 | 좌/우 400:689 | 분할 비율 36.6% : 63.0% |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | cboDivision 라벨 원문(Division LayoutControlItem Text) |
| 2 | 조회조건 항목 화면 순서(Location 미추출) |
| 3 | usrLayoutControl1 배치 위치, spdUserInfo_Sheet1 소속 그리드 |
| 4 | QUERY, OPEN 클릭과 FindData, GoPage 대응 |
| 5 | VALIDATION_TYPE 값과 메타 16개 시트 대응. BOD, PJT ROUTE (ELEC) 표시 컬럼 0개 시트 사용 여부 |
| 6 | Outsourcing Capacity [40], Tact Time(OSP) [82] 시트가 division 40, 82 에서만 생기는지 |
| 7 | 월 컬럼 대상 시트 |
| 8 | Form_Load 2회 등록 실행 횟수 |
| 9 | 메뉴 위치 |

=== FILE: unit_test.md ===
# SCP0039 Validation Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0039-001 | 초기화 | SCP0039 메뉴 권한 있는 계정 로그인 | SCP0039 화면 열기 | 없음 | spdMain 에 Validation Info 시트 생성됨. 헤더는 SCM_MST_SHEET_COLUMNS 메타 기준임 | Form_Load, CreateSpread:269, InitSpread:383, Validation Info |
| TC-SCP0039-002 | 초기화 | TC-001 과 같음 | 화면 열기 후 Validation Info 행 수 확인 | 없음 | Validation Info 행 중복 없음. 행 수가 AS-IS 실행 결과와 같음 | Form_Load (.ctor:146, .ctor:161 2회 등록) |
| TC-SCP0039-003 | 초기화 | TC-001 과 같음 | 화면 열기 후 cboDivision, clbPlanGroup 목록 확인 | 없음 | 목록 값이 SCP0121_GET_SEARCH_INFO 결과와 같음. 반영 컨트롤 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO, GetSearchInfo:248 |
| TC-SCP0039-004 | 초기화 | SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0039 검증 항목 1건 이상 | 화면 열기 후 spdMain Validation Info 행 확인 | 없음 | 행마다 VALIDATION_TYPE, SHEET_NAME = SEGMENT2, IMPACT = ATTRIBUTE3, PROGRAM_ID = SEGMENT4, PROCEDURE_NAME = SEGMENT5, CONSTRAINTS01 = ATTRIBUTE1 | `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL`, SCM0003_GET_LOOKUP_MASTER_DETAIL, InsertBaseRow:827~833, 845~851 |
| TC-SCP0039-005 | 초기화 | 검증 항목 중 VALID_YN 값이 다른 행 2건 | 화면 열기 후 Validation Info 행 확인 | VALID_YN 'Y' 1건, 'N' 1건 | 표시 행이 AS-IS 와 같음. 판정 값 확인 필요 | InsertBaseRow:820, Validation Info |
| TC-SCP0039-006 | 초기화 | 검증 항목 중 ATTRIBUTE2 값이 다른 행 2건 | 화면 열기 후 두 행 COUNT, IMPACT 값 확인 | ATTRIBUTE2 값 2종 | 두 행 값이 AS-IS 와 같음. 분기 조건 확인 필요 | InsertBaseRow:839 |
| TC-SCP0039-007 | 초기화 | Validation Info 행 1건 이상 | 화면 열기 후 spdProjectRouteInfo 시트 탭 확인 | 없음 | Validation Info 행마다 VALIDATION_TYPE 값 이름의 시트 1개 | InsertBaseRow:876, 879, InitSpread:427 |
| TC-SCP0039-008 | 초기화 | PERIOD_DEFAULT 공통 코드 등록 | 화면 열기 후 기간 값 확인 | 없음 | 기간이 PERIOD_DEFAULT 결과 FROM_VALUE ~ TO_VALUE 와 같음 | `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT], UP_FX_GetCommonDataList, SetCalendar:1238, 1247, 1248 |
| TC-SCP0039-009 | 그리드 | TC-008 과 같음 | 월 컬럼 붙는 시트에서 컬럼 확인 | 없음 | CalendarMonth 결과 행마다 숫자 컬럼 1개(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75). 대상 시트 확인 필요 | `biz:CommonData.CommonDataList` [code=CalendarMonth], SetCalendar:1255, 1264 |
| TC-SCP0039-010 | 초기화 | TC-001 과 같음 | 화면 열기 후 cboDivision, clbPlanGroup 활성 상태 확인 | 없음 | 활성 상태가 AS-IS 와 같음. InitControls 분기 조건 확인 필요 | InitControls:214, 215, 223, 224 |
| TC-SCP0039-011 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 40 → 82 | clbPlanGroup 목록이 AS-IS 와 같게 바뀜. 처리 본문 확인 필요 | ClbDivision_SelectedIndexChanged, RefreshPlanGroupByDivision:452 |
| TC-SCP0039-012 | 이벤트 | 화면 열림, clbPlanGroup 목록 2건 이상 | clbPlanGroup 체크 변경 | Plan Group 1건 체크 | 화면 상태가 AS-IS 와 같음. 처리 본문 확인 필요 | ClbPlanGroup_SelectedIndexChanged |
| TC-SCP0039-013 | 이벤트 | 화면 열림 | btnItemId 클릭 후 값 선택 | Model 1건 | txtItemId 에 선택 값이 들어감 | btnItemId_Click_1:1333 |
| TC-SCP0039-014 | 조회 | Validation Info 행 1건 이상 | 조회조건 입력 후 btnSearch 클릭 | Division 81, Plan Group 1건 | Validation Info 행마다 PROCEDURE_NAME 프로시저 조회. 결과 테이블 1개 이상인 시트로 전환 | BtnSearch_Click, `{?arg:pProcedureNm}`, `{p:pProcedureNm}`, FindDataAll:556, FindData:623, 648, 649 |
| TC-SCP0039-015 | 조회 | TC-014 과 같음 | 프레임워크 조회 버튼 클릭 | TC-014 과 같음 | 결과가 TC-014 과 같음 | FindButton, FindDataAll:556, `{p:pProcedureNm}` |
| TC-SCP0039-016 | 조회 | 결과 0건이 되는 조회조건 | btnSearch 클릭 | 데이터 없는 Model 값 | 결과 테이블 0개면 시트 전환 안 함. 메시지 여부 AS-IS 와 같음 | BtnSearch_Click, FindData:648 조건 ds.Tables.Count > 0 |
| TC-SCP0039-017 | 조회 | PROCEDURE_NAME 이 DB 에 없는 프로시저인 검증 항목 1건 | btnSearch 클릭 | 없음 | 오류 메시지, 그리드 상태가 AS-IS 와 같음. 오류 처리 코드 확인 필요 | `{?arg:pProcedureNm}`, `{p:pProcedureNm}`, FindData:623 |
| TC-SCP0039-018 | 이벤트 | 조회 완료, Validation Info 행 1건 이상 | spdMain QUERY 컬럼 셀 클릭 | Validation Info 1행 | 해당 행 프로시저 조회 결과가 VALIDATION_TYPE 시트에 표시됨. 분기 대응 확인 필요 | SpdMain_CellClick:990, `{?arg:pProcedureNm}`, `{p:pProcedureNm}` |
| TC-SCP0039-019 | 이벤트 | PROGRAM_ID 값 있는 Validation Info 행, 해당 화면 권한 있음 | spdMain OPEN 컬럼 셀 클릭 | Validation Info 1행 | PROGRAM_ID 화면이 열림. 분기 대응 확인 필요 | SpdMain_CellClick, GoPage:1144, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList`, UP_FX_GetGSCMAuthenticationMenuList |
| TC-SCP0039-020 | 권한 | PROGRAM_ID 화면 권한 없는 그룹 계정 | spdMain OPEN 컬럼 셀 클릭 | Validation Info 1행 | 화면 이동 결과, 메시지가 AS-IS 와 같음 | GoPage:1144, `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList`, TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION |
| TC-SCP0039-021 | 이벤트 | 조회 완료 | spdMain VALIDATION_TYPE 컬럼 셀 클릭 | Validation Info 1행 | spdProjectRouteInfo 활성 시트가 해당 행 VALIDATION_TYPE 시트로 바뀜 | SpdMain_CellClick:1000, 1001 |
| TC-SCP0039-022 | 이벤트 | 조회 완료 | spdMain QUERY, OPEN 컬럼 헤더 클릭 | 헤더 2곳 | 프로시저 조회, 화면 이동 없음 | SpdMain_CellClick 조건 !e.ColumnHeader |
| TC-SCP0039-023 | 이벤트 | 조회 완료 | spdMain 셀 클릭 후 cboDivision, clbPlanGroup, txtItemId, btnItemId 활성 확인 | QUERY 셀, OPEN 셀, 그 외 셀 | 활성 상태가 AS-IS 와 같음. 분기 조건 확인 필요 | SpdMain_CellClick:1011~1014, 1027, 1032, 1036, 1037 |
| TC-SCP0039-024 | 이벤트 | 화면 열림 | 화면 닫기 | 없음 | 화면이 닫힘. 닫기 처리가 AS-IS 와 같음. 본문 확인 필요 | SCP0039_ValidationMaster_FormClosing |
| TC-SCP0039-025 | 그리드 | 일반 메뉴로 화면 열림 | spdMain 컬럼 확인 | 없음 | 표시 8개. IMPACT 숨김, QUERY 너비 70, OPEN 너비 70, ACTION 숨김. QUERY, OPEN 헤더 "Action" | Validation Info, SetVisibleSheetColumns:463~465 |
| TC-SCP0039-026 | 그리드 | 팝업으로 화면 열림(IsPopup) | spdMain 컬럼 확인 | 없음 | 표시 7개. IMPACT 너비 70, QUERY 숨김, OPEN 숨김 | Validation Info, SetVisibleSheetColumns:469~471 |
| TC-SCP0039-027 | 그리드 | VALIDATION_TYPE 값 BOD 행 있음(확인 필요) | BOD 시트 컬럼 확인 | 없음 | 표시 컬럼 0개, 숨김 12개 | BOD |
| TC-SCP0039-028 | 그리드 | VALIDATION_TYPE 값 BOD / BOD Item 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. INCOTERMS_LINE 헤더 "INCOTERMS", SALES_PLANT_SITE 헤더 "SALES SITE" | BOD / BOD Item |
| TC-SCP0039-029 | 그리드 | VALIDATION_TYPE 값 BOM 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. PLANT_PER_ITEM, PROJECT_CODE, SCM_SITE_NAME 숨김. PROJECT_OPERATION 헤더 "PROJECT" | BOM |
| TC-SCP0039-030 | 그리드 | VALIDATION_TYPE 값 Capa : Line Assign 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. INCOTERMS_LINE 헤더 "INCOTERMS/LINE" | Capa : Line Assign |
| TC-SCP0039-031 | 그리드 | VALIDATION_TYPE 값 Capa : Tact Time 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Capa : Tact Time |
| TC-SCP0039-032 | 그리드 | VALIDATION_TYPE 값 CAPA : Yield (Formation) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 11개. FROM_UI "FROM UI", YIELD "YIELD (INPUT DATA)" 포함 | CAPA : Yield (Formation) |
| TC-SCP0039-033 | 그리드 | VALIDATION_TYPE 값 INTRANSIT INVENTORY 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 15개. F_DEST_ETA_DATE 헤더 "Incoterms    F.Dest Date(ETA)" | INTRANSIT INVENTORY |
| TC-SCP0039-034 | 그리드 | VALIDATION_TYPE 값 Line Assign 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 12개. ITEM_ID 헤더 "Material" | Line Assign |
| TC-SCP0039-035 | 그리드 | VALIDATION_TYPE 값 Outsourcing Capacity [40] 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Outsourcing Capacity [40] |
| TC-SCP0039-036 | 그리드 | VALIDATION_TYPE 값 PJT ROUTE (ELEC) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 컬럼 0개, 숨김 10개 | PJT ROUTE (ELEC) |
| TC-SCP0039-037 | 그리드 | VALIDATION_TYPE 값 Plan Group 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 9개. PLAN_GROUP 헤더 "PLAN_GROUP", MASTER_INVLD_CTN 없음 | Plan Group |
| TC-SCP0039-038 | 그리드 | VALIDATION_TYPE 값 Project Route 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. MODEL_ID 표시, ITEM_ID, PLANT_PER_ITEM, PROJECT_CODE, SCM_SITE_NAME 숨김 | Project Route |
| TC-SCP0039-039 | 그리드 | VALIDATION_TYPE 값 Project Route (Elec) 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Project Route (Elec) |
| TC-SCP0039-040 | 그리드 | VALIDATION_TYPE 값 Stock OSP 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. W0, W0_ITEM_COUNT, W-1~W-4_ITEM_COUNT, W0_LAST_UPDATE_DATE 헤더가 컬럼명과 같음 | Stock OSP |
| TC-SCP0039-041 | 그리드 | VALIDATION_TYPE 값 Tact Time 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 7개. BOM_MIN_DUE_DATE 헤더 "Due Date" | Tact Time |
| TC-SCP0039-042 | 그리드 | VALIDATION_TYPE 값 Tact Time(OSP) [82] 행 있음(확인 필요) | 시트 컬럼 확인 | 없음 | 표시 10개. 컬럼, 헤더가 Capa : Line Assign 과 같음 | Tact Time(OSP) [82] |
| TC-SCP0039-043 | division | 14개 division 계정 또는 cboDivision 값 14개 | division 마다 화면 열기, 조회, 시트별 표시 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 시트별 표시 컬럼 수 같음. division 코드 분기 0건 | SCM_MST_SHEET_COLUMNS, Validation Info, BtnSearch_Click |
| TC-SCP0039-044 | division | cboDivision 40, 82 | division 40, 82 로 각각 조회 후 spdProjectRouteInfo 시트 탭 확인 | Division 40, Division 82 | Outsourcing Capacity [40], Tact Time(OSP) [82] 시트 생성 여부가 AS-IS 와 같음 | Outsourcing Capacity [40], Tact Time(OSP) [82], InsertBaseRow:876 |
| TC-SCP0039-045 | 권한 | TB_FX_GroupMenuAuth SCP0039 9행 중 1개 그룹 계정 | 화면 열기 후 저장, 삭제 버튼과 호출 확인 | 없음 | 저장, 삭제 호출 0건. 조회만 됨 | TB_FX_GroupMenuAuth, BtnSearch_Click |
