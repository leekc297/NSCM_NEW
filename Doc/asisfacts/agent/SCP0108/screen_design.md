# SCP0108 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0108 |
| 명칭 | SCP0108_CAPA_LOB_Report (Form Text 원문, Designer.cs:1032) |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로 값 확인 필요 |
| 화면 유형 | 조회 전용 Report. 저장 엔드포인트 0건 |
| 그리드 구성 | META(프레임워크) + 코드 시트 추가(CURRENT, CUTOFF) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 값 없음. 분할은 Dock 으로만 구성함. Form 크기 미추출이라 두 영역 높이 합 574 를 기준으로 비율 계산함.

```
SCP0108 (Form, 기준 1346 x 574)
+-- usrConditionPanel1   Dock Top   1346x110   상단 19.2%   UsrPanelType HidePanel   [조회조건 영역]
|   +-- usrLayoutControl2   Dock Fill   1346x110
|       +-- layoutControlGroup2   1346x116
|           +-- Division (cboDivision)            300x32
|           +-- Division1 "Plan Month" (cboVersion)   300x32
|           +-- VersionSeq "Version" (cboVersionSeq)  155x96
|           +-- PlanType (txtPlanType)            45x96
|           +-- Division3 "Status" (cboProgressStatus)  250x32  Enabled false
|           +-- lciDivisionType (rgrpDivisionType)    300x32
|           +-- layoutControlItem8 "Site" (clbSite)   300x32
|           +-- layoutControlItem2 "Plant" (clbPlant)  300x32
|           +-- layoutControlItem4 "Building" (clbFactory)  200x32
|           +-- layoutControlItem6 "Line" (clbLine)   250x32
|           +-- lciOperation "Operation" (clbOperation)  200x32
|           +-- lciElectrodeType "Line Type" (clbElectrodeType)  200x32
|           +-- layoutControlItem11 "Basic Nickname" (txtItem)  270x32
|           +-- layoutControlItem10 "layoutControlItem2" (btnItemId)  30x32  [팝업 버튼]
|           +-- layoutControlItem9 "Bottleneck" (cboBottleneck)  200x32
|           +-- layoutControlItem1 (btnColumn)    141x32  [버튼 영역]
|           +-- emptySpaceItem4 641x32, emptySpaceItem1 491x32, emptySpaceItem2 141x32
+-- spdMain   Dock Fill   1346x464   하단 80.8%   [그리드 영역]
    +-- 시트 CURRENT   CreateSpread:1167 AddSheet
    +-- 시트 CUTOFF    CreateSpread:1168 AddSheet
    +-- spdMain_Sheet1 Designer SheetView, 코드 시트와 관계 확인 필요

부모 미확인: usrLayoutControl1 Dock Fill 657x184, layoutControlGroup1 657x184 (controls.csv parent 빈값)
팝업: btnItemId → ShowItem → LookupService (Nickname 선택)
```

- LayoutControlItem 의 Location 값 미추출. 행, 열 위치 확인 필요
- VersionSeq, PlanType 높이 96 은 32 x 3 행 높이와 같음
- 높이 32 항목 너비 합 4514 로 1346 x 3행에 들어가지 않음. 실제 배치 확인 필요

## 3. 컨트롤 명세

필수 입력 검증 코드 추출 없음. 필수여부 열은 근거가 없는 항목을 '확인 필요'로 적음.

| 컨트롤명 | 타입 | 라벨(Text 원문) | Size | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1346x110, Dock Top | HidePanel | 해당없음 | 없음 | 접이식 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1346x110, Dock Fill | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 없음 | 해당없음 | 없음 | 전환 대상 여부 확인 필요 |
| cboDivision | UsrCombo | 확인 필요 (항목명 Division, Text 미추출) | 148x20 | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" | 126x20 | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 87x20 | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (항목명 PlanType, Text 미추출) | 37x21 | Enabled false, RefreshPlanType:1015 _plan_type | 해당없음 | 없음 | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" | 100x20 | Enabled false | 해당없음 | 없음 | 읽기 전용 ComboBox |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType Text 미추출) | 292x24 | 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" | 166x21 | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 160x21 | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 246x21 | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 265x21 | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 133x21 | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133x21 | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname" | 175x24 | 빈값 확인 필요 | 확인 필요 | 값 대입 btnItem_Click:1610 | Input |
| btnItemId | UsrButton | "layoutControlItem2" (Designer 기본값, 화면 표시 확인 필요) | 24x24 | 없음 | 해당없음 | btnItem_Click | 팝업 버튼 |
| cboBottleneck | UsrComboBox | "Bottleneck" | 60x20 | 목록 `biz:CommonData.YesOrNo` (CODE, NAME) | 확인 필요 | 없음 | Wijmo ComboBox |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 Text 미추출) | 24x24 | 없음 | 해당없음 | btnColumn_Click | 컬럼 설정 버튼 |
| spdMain | FpSpread | 없음 | 1346x464, Dock Fill | 시트 CURRENT, CUTOFF | 해당없음 | spdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | Designer 기본 시트 | 해당없음 | 없음 | 코드 시트와 관계 확인 필요 |
| imageList1 | ImageList | 없음 | 없음 | 없음 | 해당없음 | 없음 | 사용처 확인 필요 |

## 4. 그리드 명세

공통 사항:
- 메타 원천 SCM_MST_SHEET_COLUMNS 44행 (CURRENT 14, CUTOFF 15, MAIN 15)
- SetSheetHeaderColumnSCP(RefreshSheetHeader:1213)가 COLUMN_LABEL_NAME, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, VISIBLE_FLAG 등 메타 컬럼 19개로 헤더를 만듦. 헤더 행 3단
- 셀 타입(CELL_CONTROL_OBJECT_TYPE_CODE) 값 미추출. 타입 열은 확인 필요
- 저장 엔드포인트 0건. SetVisibleSheetColumns:1347 이 isEditMode=this.IsEditMode 로 호출함. 셀 편집 가능 여부 확인 필요
- 헤더 스타일: Designer 998~1001줄 HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General. 대상 시트 확인 필요
- division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 동일함
- AddSheet 인자 3, 1, 35 의미 확인 필요

### 4-1. CURRENT (META+코드연결, CreateSpread:1167)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPANY_ID | Company | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DIVISION_ID | Div | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| ELTR_LN_TP_CD | Line Type | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| LINE_NAME | Line Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| NICK_NAME | Basic Nickname | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| OPERATION_ID | Operation | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| PLANT_ID | Plant | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| PLANT_NAME | Plant Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_ID | Site | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_NAME | Site Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_ID | Ver | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_SEQ | Seq | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| 날짜 컬럼 | SP 결과 | 확인 필요 | SP 동적 SQL | 14/14 | 확인 필요 |

### 4-2. CUTOFF (META+코드연결, CreateSpread:1168)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPANY_ID | Company | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DIVISION_ID | Div | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DV | DV | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| ELTR_LN_TP_CD | Line Type | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| LINE_NAME | Line Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| NICK_NAME | Basic Nickname | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| OPERATION_ID | Operation | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| PLANT_ID | Plant | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| PLANT_NAME | Plant Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_ID | Site | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_NAME | Site Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_ID | Ver | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_SEQ | Seq | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| 날짜 컬럼 | SP 결과 | 확인 필요 | SP 동적 SQL | 14/14 | 확인 필요 |

### 4-3. MAIN (메타 정의만, 코드 미참조)

코드 참조 0건. 메타 15행 전부 숨김. 폐기 후보임.

| 컬럼 | 헤더 | 출처 | division별 표시 |
|---|---|---|---|
| COMPANY_ID | Company | META | 숨김 14/14 |
| DIVISION_ID | Div | META | 숨김 14/14 |
| ELTR_LN_TP_CD | Line Type | META | 숨김 14/14 |
| FACTORY_ID | Building | META | 숨김 14/14 |
| FACTORY_NAME | Building | META | 숨김 14/14 |
| LINE_ID | Line | META | 숨김 14/14 |
| LINE_NAME | Line | META | 숨김 14/14 |
| NICK_NAME | Basic Nickname | META | 숨김 14/14 |
| OPERATION_ID | Operation | META | 숨김 14/14 |
| PLANT_ID | Plant | META | 숨김 14/14 |
| PLANT_NAME | Plant | META | 숨김 14/14 |
| SITE_ID | Site | META | 숨김 14/14 |
| SITE_NAME | Site | META | 숨김 14/14 |
| VER_ID | Ver | META | 숨김 14/14 |
| VER_SEQ | Seq | META | 숨김 14/14 |

### 4-4. 코드 하드코딩 항목

| 메서드 | 줄 | 출처 | 내용 |
|---|---:|---|---|
| CreateSpread | 1167, 1168 | HARDCODED | AddSheet CURRENT, CUTOFF |
| InitSpread | 1199, 1203, 1205 | EXPR | GetSheetInfo(spdMain.Name, 0), InitSheet(_sheet_idx), ChangeSheet |
| ChangeColumnNameToCodeName | 890, 895 | HARDCODED | DataTable 컬럼명을 CODE, NAME 으로 바꿈. 그리드 컬럼 영향 확인 필요 |
| SetVisibleSheetColumns | 1347 | EXPR | SetVisibleSheetColumn, columnNames null |
| InitializeComponent | 1000 | HARDCODED | Parent "ColumnHeaderDefaultEnhanced" |

## 5. 액션 명세

| 액션 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitDatasAll → RefreshBottleneck | `biz:CommonData.YesOrNo` | cboBottleneck 목록 |
| 화면 열기 | Form_Load | CreateSpread → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 시트 CURRENT, CUTOFF 헤더 |
| 조회 버튼 | FindButton | FindData → FindDataMain → SetQueryInfoGet:1448 | `SCP.SCP0108_GET_CAPA_LOB_CURRENT` | spdMain 데이터. 대상 시트 확인 필요 |
| 조회 버튼 | FindButton | FindData → FindDataMain → SetQueryInfoGet:1452 | `SCP.SCP0108_GET_CAPA_LOB` | spdMain 데이터. 대상 시트 확인 필요 |
| btnColumn 클릭 | btnColumn_Click | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboDivision 변경 | cboDivision_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboVersion 변경 | cboVersion_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboVersionSeq 변경 | cboVersionSeq_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성. 시트 전환 확인 필요 |
| clbSite 변경 | clbSite_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbPlant 변경 | clbPlant_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbFactory 변경 | clbFactory_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbLine 변경 | clbLine_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbOperation 변경 | clbOperation_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| btnItemId 클릭 | btnItem_Click | ShowItem → LookupService.Init(USER_ID) | 추출 없음 | txtItem.Text = nicknames (1610줄) |
| spdMain 스크롤 | spdMain_TopChange | 확인 필요 | 추출 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 사실 |
|---|---|
| 조회조건 필수 검증 | 추출 없음, 확인 필요 |
| 메시지 원문 | 추출 없음, 확인 필요 |
| 빈 결과 처리 | 추출 없음, 확인 필요 |
| 비활성 컨트롤 | txtPlanType, cboProgressStatus, Division3 Enabled false |

## 7. 권한(C/R/U/D)

| 구분 | 사실 |
|---|---|
| C, U, D | 엔드포인트 0건 |
| R | `SCP.SCP0108_GET_CAPA_LOB_CURRENT`, `SCP.SCP0108_GET_CAPA_LOB`, `SCP.SCP0104_GET_SPREAD_TITLE`, `biz:CommonData.YesOrNo` |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행. 그룹별 값 확인 필요 |
| 버튼 권한 제어 코드 | 추출 없음 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be 안 |
|---:|---|---|
| 1 | FpSpread 1개에 시트 CURRENT, CUTOFF | FlexGrid 2개 또는 탭 전환. 시트 선택 규칙(_sheet_idx) 확인 뒤 정함 |
| 2 | 헤더 3단(SetSheetHeaderColumnSCP) | FlexGrid columnHeaders 3행 + 병합 |
| 3 | SP 동적 SQL 날짜 컬럼 | Oracle 동적 SQL 로 바꿈. 날짜 컬럼 수가 Oracle SELECT 컬럼 한도 1000(ORA-01792) 안인지 점검함 |
| 4 | STRING_SPLIT 2개 SP | MSSQL 키워드라 Oracle 분리 함수로 바꿈 |
| 5 | # 임시 테이블 (CURRENT SP 13개, LOB SP 13개) | GTT 또는 WITH 절로 바꿈 |
| 6 | 메타 SCM_MST_SHEET_COLUMNS CURRENT 14행, CUTOFF 15행 | 같은 메타로 컬럼 생성 |
| 7 | MAIN 메타 15행 | 코드 미참조, 이관 제외 여부 결정 필요 |
| 8 | UsrConditionPanel HidePanel | 접이식 조회조건 패널 |
| 9 | UsrCheckedList 6개 | MultiSelect. CODE 값 수집 방식 유지 |
| 10 | biz:CommonData.YesOrNo | 공통 Y/N 콤보 |
| 11 | LookupService Nickname 팝업 | 공통 Lookup 팝업. 조회 엔드포인트 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | SP 2개 선택 조건과 시트 CURRENT, CUTOFF 대응 |
| 2 | cboDivision, txtPlanType, btnColumn, rgrpDivisionType 라벨 원문 |
| 3 | rgrpDivisionType 항목 값 |
| 4 | LayoutControlItem 행, 열 위치 |
| 5 | usrLayoutControl1, layoutControlGroup1 부모 |
| 6 | spdMain_Sheet1 과 코드 시트 관계, 헤더 스타일 대상 시트 |
| 7 | clbSite, clbPlant, clbFactory, clbLine, clbOperation, spdMain_TopChange 동작 |
| 8 | 셀 타입, 편집 가능 여부 |
| 9 | 조회조건 초기값, 필수값, 메시지 |
| 10 | 메뉴 위치 |
