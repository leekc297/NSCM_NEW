=== FILE: business_analysis.md ===
# SCP0132 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0132 |
| 클래스 | SCP0132_ConstraintOfShipmentQty |
| 도메인 | SCP, 06.UIL\GSCM.SCP.Forms.UIL\Master |
| 업무 목적 | 출하 수량 제약(Constraint Of Shipment Qty) 기준정보를 SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 에서 조회, 저장함. 업무 정의 문서 미확인 |
| 관리 항목 | Division, Plan Group, From Site, To Site, Item, Item Group, Stage, Valid From, Valid To 기준 Min Qty, Max Qty, Min/Max Qty(SAT), Min/Max Qty(SUN) 관리함. 그리드 컬럼 23개 기준임 |
| 엔드포인트 | 4개(조회 1, 저장 1, 조회조건 목록 1, 공통코드 1) |
| 소스 | SCP0132_ConstraintOfShipmentQty.cs 1125줄, SCP0132_ConstraintOfShipmentQty.Designer.cs 872줄 |
| 프로젝트 | SCP0132_ConstraintOfShipmentQty.csproj, .sln 미등록, current 로 취급함 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 진입 | Form_Load > InitControls(171) 에서 cboValid.DataBind 로 biz:CommonData.YesOrNo 호출함 | cboValid 에 YesOrNo 목록(CODE, NAME) 표시함 |
| S2 | Division 선택 변경 | cboDivision SelectedIndexChanged 에 ClbDivision_SelectedIndexChanged 연결됨 | 처리 내용 미확인 |
| S3 | Model 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 itemId 값을 넣음(cs:1048) | txtItemId 값 채움. itemId 출처 미확인 |
| S4 | 조회 버튼 클릭 | FindButton > FindData_Main 에서 ChangeSheet(438), GetCheckedListValue 3회(440~442) 뒤 SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 호출함(464) | spdMain 시트 CONSTRAINT OF SHIPMENT QTY 에 결과 표시함 |
| S5 | 그리드에 Plan Group 이름 붙여넣기 | SpdMain_ClipboardPasted 가 dtPlanGroup 에서 NAME 일치 행을 찾아 CODE 로 바꿈(cs:1112) | 셀 값이 Plan Group CODE 로 바뀜 |
| S6 | 저장 버튼 클릭 | SaveButton > SaveData(814) 에서 SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 호출함 | 저장 뒤 FindData_Main 재조회함 |
| S7 | 조회조건 목록 로드 | GetSearchInfo(217) 가 SCP.SCP0132_GET_SEARCH_INFO 호출함 | 호출 진입점 미확인. 결과셋과 목록 컨트롤 대응 미확인 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load → InitControls(171) → biz:CommonData.YesOrNo → cboValid 바인딩
  (GetSearchInfo(217) → SCP.SCP0132_GET_SEARCH_INFO 호출 시점 미확인)

[조회조건 입력]
  cboDivision 선택 → ClbDivision_SelectedIndexChanged (처리 미확인)
  btnItemId 클릭 → btnItemId_Click → txtItemId 값 채움
  dCalendar, clbModelGroup, cboValid, clbStage, clbPlanGroup, clbFromSite, clbToSite 입력

[조회]
  FindButton → FindData_Main → ChangeSheet(438) → GetCheckedListValue(440~442)
  → SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY(464) → spdMain 표시

[편집]
  spdMain 셀 편집, 붙여넣기 → SpdMain_ClipboardPasted(Plan Group NAME → CODE)

[저장]
  SaveButton → SaveData(814) → SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY
  → FindData_Main 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 * 표시 있음 | props.csv lblCombo1 "Division*"(434), lblPeriod "Period*"(530) | 필수 검증 코드 미추출, 확인 필요 |
| R2 | 체크 목록 3개 값을 GetCheckedListValue 로 CODE 모아 조회 파라미터를 만듦 | FindData_Main:440, 441, 442 | 대상 컨트롤 3개 미확인 |
| R3 | 조회 SP 가 STRING_SPLIT 참조함 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 참조 객체 | 분할 대상 파라미터 미확인 |
| R4 | 저장 SP 가 SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 에 SELECT, INSERT, UPDATE, DELETE 함 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 참조 객체 | 행 상태별 분기 조건 미확인(SP 원문 미포함) |
| R5 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | 저장 SP 참조 객체 | 분할 대상 파라미터 미확인 |
| R6 | 저장 SP 가 SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH EXEC 함 | 저장 SP 참조 객체 | 기록 항목 미확인 |
| R7 | 저장 뒤 조회 재실행함 | flow.csv SaveButton > SaveData > FindData_Main | 확인됨 |
| R8 | 붙여넣은 Plan Group 이름을 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 | SpdMain_ClipboardPasted cs:1112 | 일치 이름 없을 때 처리 미확인, 대상 컬럼 미확인 |
| R9 | 그리드 라벨에 * 표시 컬럼 12개: DIVISION_ID, FROM_STE_ID, FROM_YYYYMMDD, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, SIPM_MAX_QTY, SIPM_MIN_QYT, STAGE, TO_STE_ID, TO_YYYYMMDD, VALID_YN | grid_effective.csv label | 저장 전 필수 검증 코드 미추출 |
| R10 | 조회 기간은 dCalendar(UsrDateRangePicker3) From~To 로 받음. 그리드 유효기간은 FROM_YYYYMMDD, TO_YYYYMMDD 컬럼임 | controls.csv, grid_effective.csv | Period 와 유효기간 비교 규칙 미확인. 버킷 규칙 없음 |
| R11 | 토요일, 일요일 수량 컬럼 4개 별도 있음: SAT_SIPM_MAX_QTY, SAT_SIPM_MIN_QTY, SUN_SIPM_MAX_QTY, SUN_SIPM_MIN_QTY | grid_effective.csv | 적용 규칙 미확인 |
| R12 | VAL_TP_CD(Type) 코드 값 목록 | grid_effective.csv | 미확인 |
| R13 | 필드 dtValidYn(50) 이 biz:CommonData.YesOrNo 를 받음 | endpoints.csv <field:dtValidYn> | 그리드 VALID_YN 연결 여부 미확인 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 기타 참조 | 화면설계서 §5 |
|---|---|---|---|---|---|---|
| biz:CommonData.YesOrNo | InitControls:171, <field:dtValidYn>:50 | 없음(Data.CallBizData) | 미확인 | 없음 | UsrComboBox.DataBind(CODE, NAME) | A01 |
| SCP.SCP0132_GET_SEARCH_INFO | GetSearchInfo:217 | SCP0132_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_MST_FINAL_ITEM | 없음 | 없음 | A08 |
| SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | FindData_Main:464 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | 없음 | STRING_SPLIT | A04, A05 |
| SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SaveData:814 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH(EXEC), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | A05 |

## 6. Division·권한별 변형

| 구분 | 내용 |
|---|---|
| 그리드 Division 변형 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 Division 각각 23컬럼 표시, 선택 컬럼 0개. 차이 없음 |
| 코드 Division 분기 | 분기 조건 판단불가 0건. Division 비교 분기 추출 0건 |
| Division 변경 처리 | ClbDivision_SelectedIndexChanged(InitEvent:358) 처리 미확인. RefreshPlanGroupByDivision(267), RefreshSiteByDivision(274), RefreshStageByDivision(294), RefreshStageByModelGroup(302), RefreshItemByDivision(310) 5개 메서드 있음. 핸들러 연결 미확인 |
| 권한 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. C/R/U/D 값 미확인 |
| 버튼 권한 분기 | FindButton, SaveButton, EditButton 대상 권한 분기 코드 추출 0건 |

## 7. 외부 인터페이스

추출된 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH 는 저장 SP 안에서 부르는 로그 SP 임.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo(217) 호출 진입점, SCP.SCP0132_GET_SEARCH_INFO 결과셋과 목록 컨트롤 대응 | flow.csv unreached |
| 2 | dtValidYn(50) 사용처 | flow.csv unreached |
| 3 | SaveButton:415 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(814)와 같은 메서드인지 확인 필요 | Fact Pack 4-2 |
| 4 | SP 3개 원문(분기 조건, 파라미터, 저장 행 구분) | 참조 객체만 추출됨 |
| 5 | ClbDivision_SelectedIndexChanged 처리, Refresh 메서드 5개 연결 | events.csv, Fact Pack 4-2 |
| 6 | FindData_Main:440~442 GetCheckedListValue 대상 컨트롤 3개 | Fact Pack 4-2 |
| 7 | btnItemId_Click itemId 출처, 팝업 화면ID | props.csv cs:1048 |
| 8 | PRE_KEY_VALUES 컬럼 용도 | grid_effective.csv |
| 9 | 컬럼명 SIPM_MIN_QYT 철자. Max 쪽은 SIPM_MAX_QTY 임 | grid_effective.csv |
| 10 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 11 | EditButton(404) 처리 | grid_code.csv GetSheetInfo 만 추출됨 |

=== FILE: screen_design.md ===
# SCP0132 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0132 |
| 명칭 | SCP0132_ConstraintOfShipmentQty (Form Text, Designer.cs:801) |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행 있음, 경로 미추출) |
| 버튼 | FindButton, SaveButton, EditButton |
| 그리드 | spdMain 1개, 시트 CONSTRAINT OF SHIPMENT QTY 1개 |
| 그리드 구성 | META(SCM_MST_SHEET_COLUMNS 23행) + 코드 헤더 스타일 4건 |

## 2. 화면 레이아웃

SplitContainer 없음. Dock 기준 상/하 2분할임. 높이 합계 574 = pnlCondition 75 + spdMain 499.

```
SCP0132_ConstraintOfShipmentQty (this)
├─ [상단 13%] pnlCondition  UsrConditionPanel, Dock Top, 1377x75, HidePanel
│   └─ usrLayoutControl2  Dock Fill, 1377x75
│       └─ layoutControlGroup2  1377x78
│           ├─ lblCombo1 "Division*"      250x29 → cboDivision   189x20
│           ├─ lblItemId "Model"          260x29 → txtItemId     210x21
│           ├─ lblItemIdButton            39x58  → btnItemId     35x25
│           ├─ lblPeriod "Period*"        260x29 → dCalendar     210x22
│           ├─ lblModelGroup "Model Group" 250x58 → clbModelGroup 174x21
│           ├─ lblValid "Valid"           210x29 → cboValid      167x20
│           ├─ lblStage "Stage"           210x29 → clbStage      168x21
│           ├─ lblPlanGroup "Plan Group"  250x29 → clbPlanGroup  181x21
│           ├─ lblFromSite "From Site"    250x29 → clbFromSite   187x21
│           ├─ lblToSite "To Site"        250x29 → clbToSite     187x21
│           └─ emptySpaceItem1 58x58, emptySpaceItem6/2/3/4 10x58
├─ [하단 87%] spdMain  FpSpread, Dock Fill, 1377x499
│   └─ spdMain_Sheet1  시트 CONSTRAINT OF SHIPMENT QTY
└─ [위치 미확인] usrLayoutControl1  Dock Fill, 657x184 / layoutControlGroup1 657x184
```

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition > usrLayoutControl2 | 컨트롤 Location 미추출. 행 배치 순서 확인 필요 |
| 버튼 | FindButton, SaveButton, EditButton | 프레임워크 공통 버튼. 화면 Designer 미배치 |
| 그리드 | spdMain | Dock Fill |
| 팝업 | btnItemId | 팝업 화면ID 미확인 |
| 미배치 | usrLayoutControl1, layoutControlGroup1 | parent 값 없음. 사용 여부 확인 필요 |

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | 없음 | 해당없음 | 없음 | 확인 필요(위치 미확인) |
| pnlCondition | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널(접기) |
| usrLayoutControl2 | UsrLayoutControl | usrLayoutControl2 | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | Division* | 미확인 | * 표시 있음, 검증 코드 미추출 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| txtItemId | UsrMultiLineEditor | Model | 없음 | 없음 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | layoutControlItem1 | 없음 | 해당없음 | Click → btnItemId_Click | 아이콘 버튼 |
| cboValid | UsrComboBox | Valid | biz:CommonData.YesOrNo 바인딩(InitControls:171), 선택값 미확인 | 없음 | 없음 | Wijmo ComboBox |
| dCalendar | UsrDateRangePicker3 | Period* | 미확인 | * 표시 있음, 검증 코드 미추출 | 없음 | 기간 선택(From~To) |
| clbModelGroup | UsrCheckedList2 | Model Group | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbStage | UsrCheckedList2 | Stage | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| spdMain | FpSpread | 없음 | 없음 | 해당없음 | TopChange, CellClick, CellDoubleClick, ClipboardPasted, EditChange, KeyDown | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트 CONSTRAINT OF SHIPMENT QTY | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| clbPlanGroup | UsrCheckedList | Plan Group | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbFromSite | UsrCheckedList | From Site | 미확인 | 없음 | 없음 | Wijmo MultiSelect |
| clbToSite | UsrCheckedList | To Site | 미확인 | 없음 | 없음 | Wijmo MultiSelect |

- 목록 컨트롤 7개(cboDivision, clbModelGroup, clbStage, clbPlanGroup, clbFromSite, clbToSite, cboValid 제외 6개) 값 출처는 SCP.SCP0132_GET_SEARCH_INFO 후보임. 대응 미확인.

## 4. 그리드 명세

시트: CONSTRAINT OF SHIPMENT QTY (코드 시트명 "Constraint Of Shipment Qty", AddSheet CreateSpread:317, 헤더 1행, 35)

| 순번 | 컬럼 | 헤더 | 타입 | 출처 | Division별 표시 | 편집 가능 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Created By | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 2 | CREATION_DATE | Creation Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 3 | DIVISION_ID | Division* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 4 | FROM_STE_ID | From Site* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 5 | FROM_YYYYMMDD | Valid From* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 6 | ITEM_ID | Item* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 7 | LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 8 | LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 9 | MDL_GR_NM | Item Group* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 10 | OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 12 | SAT_SIPM_MAX_QTY | Max Qty(SAT) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 13 | SAT_SIPM_MIN_QTY | Min Qty(SAT) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 14 | SIPM_MAX_QTY | Max Qty* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 15 | SIPM_MIN_QYT | Min Qty* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 16 | STAGE | Stage* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 17 | SUN_SIPM_MAX_QTY | Max Qty(SUN) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 18 | SUN_SIPM_MIN_QTY | Min Qty(SUN) | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 19 | TO_STE_ID | To Site* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 20 | TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 21 | VAL_TP_CD | Type | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 22 | VALID_YN | Valid* | 확인 필요 | META | 14개 기본 | 확인 필요 |
| 23 | VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 기본 | 확인 필요 |

- 14개 Division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 각각 23컬럼, 차이 없음.
- 순번은 grid_effective.csv 행 순서임. 메타 표시 순서 미추출.
- HARDCODED 컬럼 0개. 코드 변경은 헤더 스타일 4건(Designer.cs:604~607: HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음.
- 타입, 폭, 정렬, 편집 여부는 SetSheetHeaderColumnSCP(InitSpread:344)가 읽는 CELL_CONTROL_OBJECT_TYPE_CODE, CELL_COMBO_DATA_TYPE, COLUMN_WIDTH, HORIZONTAL_ALIGN_CODE, FIXED_FLAG, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, UPPERCASE_APPLY_FLAG 값으로 정해짐. 값은 dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv 확인 필요.

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A01 | this Load | Form_Load | InitControls(171) 호출, cboValid.DataBind | biz:CommonData.YesOrNo | cboValid 목록 |
| A02 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 처리 미확인. Refresh 메서드 5개 연결 미확인 | 미확인 | 미확인 |
| A03 | btnItemId Click | btnItemId_Click | txtItemId.Text = itemId (cs:1048) | 미확인 | txtItemId |
| A04 | FindButton | FindData_Main | ChangeSheet(438), GetCheckedListValue(440~442) | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | spdMain 시트 CONSTRAINT OF SHIPMENT QTY |
| A05 | SaveButton | SaveData(814) → FindData_Main | 저장 뒤 재조회 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY → SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | spdMain 재조회 |
| A06 | EditButton | EditButton(404) | spdMain != null 이면 GetSheetInfo 호출함. 이후 처리 미확인 | 없음 | 미확인 |
| A07 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME 일치 행 CODE 로 셀 값 변경(cs:1112) | 없음 | 붙여넣은 셀 |
| A08 | 진입점 미확인 | GetSearchInfo(217) | 조회조건 목록 데이터 조회 | SCP.SCP0132_GET_SEARCH_INFO | 목록 컨트롤 대응 미확인 |
| A09 | spdMain TopChange | SpdMain_TopChange | 미확인 | 미확인 | 미확인 |
| A10 | spdMain CellClick | spdMain_CellClick | 미확인 | 미확인 | 미확인 |
| A11 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 미확인 | 미확인 | 미확인 |
| A12 | spdMain EditChange | SpdMain_EditChange | 미확인 | 미확인 | 미확인 |
| A13 | spdMain KeyDown | SpdMain_KeyDown | 미확인 | 미확인 | 미확인 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회조건 필수 표시 | cboDivision "Division*", dCalendar "Period*". 검증 코드 미추출 |
| 그리드 필수 표시 | * 라벨 12개(DIVISION_ID, FROM_STE_ID, FROM_YYYYMMDD, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, SIPM_MAX_QTY, SIPM_MIN_QYT, STAGE, TO_STE_ID, TO_YYYYMMDD, VALID_YN). 저장 전 검증 코드 미추출 |
| 메시지 원문 | 추출 0건. 확인 필요 |
| 붙여넣기 불일치 | dtPlanGroup 에 NAME 없을 때 처리 미확인 |

## 7. 권한(C/R/U/D)

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 있음 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 있음 |
| TB_FX_Favorite | 1 | 즐겨찾기 1건 |

- FindButton, SaveButton, EditButton 권한 분기 코드 추출 0건.

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, SetSheetHeaderColumnSCP 메타 구성 | Wijmo FlexGrid, SCM_MST_SHEET_COLUMNS 23행 메타 그대로 사용 |
| 붙여넣기 | SpdMain_ClipboardPasted NAME → CODE | FlexGrid pasted 처리에 Plan Group NAME → CODE 변환 넣음 |
| 다중 선택 | UsrCheckedList, UsrCheckedList2 5개, GetCheckedListValue CODE 모음 | Wijmo MultiSelect 5개, 선택 CODE 목록 전달 |
| 조회 SP | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 가 STRING_SPLIT 참조 | Oracle 19c 에 STRING_SPLIT 없음. 분할 로직 변환 필요 |
| 저장 SP | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 대응 함수 존재 여부 확인 필요 |
| 로그 | PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH | Oracle 측 동일 객체 존재 여부 확인 필요 |
| 조회조건 패널 | UsrConditionPanel HidePanel | 접기 가능한 조회조건 패널 |
| 컬럼명 | SIPM_MIN_QYT | 철자 유지 여부 결정 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | 조회조건 컨트롤 행 배치 순서(Location 미추출) |
| 2 | usrLayoutControl1, layoutControlGroup1 위치와 사용 여부 |
| 3 | GetSearchInfo 호출 시점, 목록 컨트롤별 결과셋 대응 |
| 4 | 핸들러 6개(SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_EditChange, SpdMain_KeyDown, ClbDivision_SelectedIndexChanged) 처리 내용 |
| 5 | btnItemId 팝업 화면ID, itemId 출처 |
| 6 | 그리드 컬럼 타입, 폭, 편집 여부, 표시 순서 |
| 7 | EditButton 처리 |
| 8 | SaveButton:415 SaveData 매칭 대상 |
| 9 | 메시지 원문 |

=== FILE: unit_test.md ===
# SCP0132 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0132-001 | 초기화 | 메뉴 권한 있음 | 화면을 엶 | 없음 | cboValid 에 YesOrNo 목록(CODE, NAME) 표시됨 | Form_Load, biz:CommonData.YesOrNo |
| TC-SCP0132-002 | 초기화 | 화면 열림 | pnlCondition, usrLayoutControl2 영역 확인 | 없음 | 조회조건 라벨 Division*, Model, Period*, Model Group, Valid, Stage, Plan Group, From Site, To Site 표시됨 | Form_Load |
| TC-SCP0132-003 | 초기화 | 화면 열림 | 조회조건 목록 컨트롤 cboDivision, clbModelGroup, clbStage, clbPlanGroup, clbFromSite, clbToSite 펼침 | 없음 | 목록 값 AS-IS 와 일치함. 호출 시점은 AS-IS 실측으로 확정 | SCP.SCP0132_GET_SEARCH_INFO, SCP0132_GET_SEARCH_INFO |
| TC-SCP0132-004 | division | 화면 열림 | cboDivision 값 변경 | Division 81 → 82 | 목록 컨트롤 갱신 범위 AS-IS 와 일치함. 처리 내용 확인 필요 | ClbDivision_SelectedIndexChanged |
| TC-SCP0132-005 | 이벤트 | 화면 열림 | btnItemId 클릭 후 값 선택 | Item 1건 | txtItemId 에 선택 값 들어감 | btnItemId_Click |
| TC-SCP0132-006 | 조회 | 저장 데이터 있음 | cboDivision, dCalendar 입력 후 FindButton 클릭 | Division 81, Period 당월 1일~말일 | spdMain 에 결과 행 표시됨. 행 수 AS-IS 와 일치함 | FindData_Main, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-007 | 조회 | 저장 데이터 있음 | clbPlanGroup, clbFromSite, clbToSite, clbModelGroup, clbStage 다중 선택 후 FindButton 클릭 | 목록별 2건 선택 | 선택 CODE 조건 결과만 표시됨. 행 수 AS-IS 와 일치함 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-008 | 조회 | 저장 데이터 있음 | cboValid, txtItemId 입력 후 FindButton 클릭 | Valid Y, Model 1건 | 조건 일치 행만 표시됨 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-009 | 조회 | 조건 일치 데이터 0건 | FindButton 클릭 | 존재하지 않는 Model 값 | spdMain 0행 표시됨. 메시지 원문 AS-IS 와 일치함 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-010 | 조회 | 화면 열림 | cboDivision 미선택 상태로 FindButton 클릭 | Division 빈 값 | AS-IS 실측 동작과 일치함. 기대결과 확인 필요 | FindData_Main, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-011 | 그리드 | 조회 완료 | spdMain_Sheet1 헤더 확인 | Division 81 | 시트 CONSTRAINT OF SHIPMENT QTY 에 23컬럼(CREATED_BY ~ VALUE_DESCRIPTION) 헤더 원문대로 표시됨 | CONSTRAINT OF SHIPMENT QTY |
| TC-SCP0132-012 | division | 조회 완료 | Division 바꿔가며 조회 후 컬럼 수 확인 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 Division 각각 23컬럼 표시됨 | CONSTRAINT OF SHIPMENT QTY |
| TC-SCP0132-013 | 저장 | 조회 완료 | spdMain 신규 행 추가 후 필수 컬럼 입력, SaveButton 클릭 | DIVISION_ID, FROM_STE_ID, TO_STE_ID, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, STAGE, FROM_YYYYMMDD, TO_YYYYMMDD, SIPM_MIN_QYT, SIPM_MAX_QTY, VALID_YN 값 | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 1건 INSERT, SCM_SYS_LOG_BATCH 기록, 재조회 뒤 행 표시됨 | SaveData, SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-014 | 저장 | 조회 완료 | 기존 행 SIPM_MAX_QTY 수정 후 SaveButton 클릭 | SIPM_MAX_QTY 값 변경 | 해당 행 UPDATE, 재조회 뒤 변경 값 표시됨 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY, SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-015 | 저장 | 조회 완료 | 기존 행 삭제 후 SaveButton 클릭 | 1행 | 해당 행 DELETE, 재조회 뒤 행 없음 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-016 | 저장 | 조회 완료 | 필수 컬럼 빈 값으로 SaveButton 클릭 | FROM_STE_ID 빈 값 | 저장 오류 응답, 메시지 원문 AS-IS 와 일치함. 데이터 변경 없음 | SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |
| TC-SCP0132-017 | 이벤트 | 조회 완료 | spdMain Plan Group 셀에 이름 붙여넣기 | dtPlanGroup NAME 1건 | 셀 값이 해당 CODE 로 바뀜 | SpdMain_ClipboardPasted |
| TC-SCP0132-018 | 이벤트 | 조회 완료 | spdMain 에 dtPlanGroup 에 없는 이름 붙여넣기 | 없는 NAME | AS-IS 실측 동작과 일치함. 기대결과 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0132-019 | 이벤트 | 조회 결과 50행 이상 | spdMain 세로 스크롤 | 스크롤 이동 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_TopChange |
| TC-SCP0132-020 | 이벤트 | 조회 완료 | spdMain 셀 1회 클릭 | 1행 셀 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | spdMain_CellClick |
| TC-SCP0132-021 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 1행 셀 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0132-022 | 이벤트 | 조회 완료 | spdMain 셀 값 입력 | SIPM_MIN_QYT 값 입력 | AS-IS 실측 동작과 일치함. 처리 내용 확인 필요 | SpdMain_EditChange |
| TC-SCP0132-023 | 이벤트 | 조회 완료 | spdMain 셀 선택 후 키 입력 | Delete, Ctrl+C, Ctrl+V | AS-IS 실측 동작과 일치함. 처리 키 확인 필요 | SpdMain_KeyDown |
| TC-SCP0132-024 | 권한 | TB_FX_GroupMenuAuth 3행 그룹 계정 | 그룹별 로그인 후 FindButton, SaveButton 사용 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 사용 가능 여부 일치함. 권한 값 확인 필요 | SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY, SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY |

- 미확인 기대결과 8건(TC-004, 010, 018, 019, 020, 021, 022, 023)은 AS-IS 실측 뒤 확정함.
- 주석 처리 호출 0건. 해당 TC 없음.
