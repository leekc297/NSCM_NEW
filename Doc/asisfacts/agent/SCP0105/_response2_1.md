=== FILE: business_analysis.md ===
# SCP0105 CAPA Speed Plan 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0105 |
| 클래스 | SCP0105_CAPA_Speed_Plan |
| 도메인 | SCP |
| 업무 목적 | CAPA Speed Plan 조회, 저장 |
| 대상 시트 | ASSEMBLY, ELTR 2개. 한 번에 1개만 표시함 |
| 범위 | 엔드포인트 4건, SP 매칭 6건 중 5건 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj. .sln 미등록, current 로 취급함 |
| 업무 정의 원문 | 소스, 메타에 없음. 현업 확인 필요 |

엔드포인트 원문 4건:

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > CreateSpread 가 시트 ASSEMBLY, ELTR 생성함. RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | 헤더 3행 그리드 표시. _sheet_idx 시트 1개만 보임 |
| 2 | Division, Plan Month, Version, Status 콤보 변경 | 4개 SelectedIndexChanged 핸들러 > BeforeFindData > RefreshSheetHeader 로 헤더 다시 받음 | 헤더 갱신. 데이터 조회 SP 호출 없음 |
| 3 | rgrpDivisionType 선택 변경 | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader | 헤더 갱신. 시트 전환 여부 확인 필요 |
| 4 | btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | 헤더 갱신 |
| 5 | Site, Plant, Building, Line, Operation 다중 선택 변경 | 핸들러 5개 연결됨. 엔드포인트 경로 미추출 | 확인 필요 |
| 6 | btnItemId 클릭 | btnItem_Click > ShowItem:3130 LookupService.Init(USER_ID) | 선택 결과 nicknames 를 txtItem.Text 에 넣음(3162). 팝업 데이터 출처 미추출 |
| 7 | 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet:2238 | SP 4종 후보 중 _sheet_name 값으로 1건 실행. 결과를 _sheet_idx 시트에 표시 |
| 8 | 셀 편집 | _defaultDataModel_Changed 발생. AfterFindData 에서 해제(2068) 후 재연결(2071)함 | 변경 감지 처리 내용 확인 필요 |
| 9 | 셀 클릭 | SpdMain_CellClick | 동작 미추출. 확인 필요 |
| 10 | 저장 | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave:2273 | SP 2종 후보 중 _division_type_name 값으로 1건 실행. AfterSaveData 가 result_code, result_cnt 읽음 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load → CreateSpread(AddSheet ASSEMBLY:1302, ELTR:1303) → InitSpread(_sheet_idx 시트만 Visible:1343)
  → RefreshSheetHeader → GetSpdTitle(SCP.SCP0104_GET_SPREAD_TITLE) → SetSheetHeaderColumnSCP(헤더 3행, SCM_MST_SHEET_COLUMNS)
  → RefreshColumnsVisible(_ASSIGN_PRIORITY Resizable=false, SetVisibleSheetColumn IsEditMode)

[조회조건 변경] cboDivision, cboVersion, cboVersionSeq, cboProgressStatus, rgrpDivisionType, btnColumn
  → BeforeFindData → RefreshSheetHeader → GetSpdTitle(SCP.SCP0104_GET_SPREAD_TITLE)

[조회] FindButton
  → FindData → FindDataMain → SetQueryInfoGet:2238
  → SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name}
  → AfterFindData(_defaultDataModel_Changed 해제 2068 → 재연결 2071)

[저장] SaveButton
  → SaveData → SaveDataMain → SetQueryInfoSave:2273
  → SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{_division_type_name}
  → AfterSaveData(result_code, result_cnt)
  → SetQueryInfoGet:2238 경로도 추출됨. 호출 순서 확인 필요
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회 SP 는 _sheet_name 값으로 결정함. 후보 CURRENT_ASSEMBLY, CURRENT_ELTR, 1ST_CUTOFF_ASSEMBLY, 1ST_CUTOFF_ELTR 4건 | SetQueryInfoGet:2238, matches=4 |
| R2 | 진행 단계 CURRENT, 1ST_CUTOFF 를 가르는 조건 미추출. GetCurrVersionProgessStatus:1061 이 PROG_STAT 읽음. 관계 확인 필요 | meta_reads.csv |
| R3 | 저장 SP 는 _division_type_name 값으로 결정함. 후보 ASSEMBLY, ELTR 2건 | SetQueryInfoSave:2273, matches=2 |
| R4 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR 는 SP 매칭 결과에 없음 | endpoints.csv sp_or_sql 3건 |
| R5 | 다중 선택 조건은 GetCheckedListValueNone 으로 CODE 값을 넘김. getDivision:225, getSite:361, getPlant:399, getFactory:423, getLine:447, getOperation:471, getElectrodeType:519 | 4-2 메타 소비 메서드 |
| R6 | 그리드 컬럼은 SCM_MST_SHEET_COLUMNS 메타로 만듦. 헤더 3행, 고정 컬럼 기준 _fixed_column_name | RefreshSheetHeader:1359 |
| R7 | 헤더 제목은 SCP0104_GET_SPREAD_TITLE 결과 COLUMN_NAME, SORT_ORDER_NO 로 받음 | RefreshSheetHeader:1357 |
| R8 | 날짜 컬럼은 조회 SP 가 만듦. 메타에 없음. SP 내부에서 #TBLSCP0105_DATE_COLS, SCM_SYS_CALENDAR_M 사용함 | endpoints.csv objects, grid_diff 1680건 |
| R9 | 컬럼명에 "_ASSIGN_PRIORITY" 가 들어가면 Resizable = false | RefreshColumnsVisible:1392 |
| R10 | 컬럼 표시는 SetVisibleSheetColumn(_si, this.IsEditMode, null) 로 정함. IsEditMode 결정 기준 확인 필요 | RefreshColumnsVisible:1396 |
| R11 | 저장 SP 는 날짜 컬럼 값을 나눠 #T_SCP0105_DATE_COLUMNS, #T_SCP0105_DATE_VALUES 에 담은 뒤 SCP_MST_CAPA_SPEED_PLAN 에 MERGE 함. TBLCHANGED 를 읽음 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R12 | 저장 SP 가 SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY 를 EXEC 함. 이어서 SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_LINE_SOP 읽음 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R13 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R14 | 저장 결과는 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정함. 메시지 문구 미추출 | AfterSaveData:2162, 2165 |
| R15 | 필수 입력값 검증 코드 미추출. 확인 필요 | 사실 없음 |
| R16 | ChangeColumnNameToCodeName 이 DataTable 컬럼명을 CODE, NAME 으로 바꿈 | 896, 901 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 |
|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common[case Type.YesOrNo] > Data.CallBizData | 확인 필요 | 없음 |
| SCP.SCP0104_GET_SPREAD_TITLE | SCP0104_GET_SPREAD_TITLE | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | 없음 |
| SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_MDL, SCM_MST_OPERATION_SN, SCM_SITE_HIERARCHY_CPS_V_SN, SCM_SITE_HIERARCHY_V_SN, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_MDL, SCP_MST_CAPA_DUMMY_CODE, SCP_MST_CAPA_ELTR_SPEED_PLAN_V, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, SCM_DNM_EQP_SPED_MMLY, SCP_MST_MDL_EQP_SPED, SCP_MST_CAPA_LINE_ASSIGN_CUTF. 함수 FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP, FN_SCP0105_GET_CAPA_MEASURE | 영구 테이블 없음. 임시 테이블 #TBLSCP0105_*, #TBLSCP0104_* 만 씀 |
| SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | TBLCHANGED, SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_ARR_SPL_CNT | SCP_MST_CAPA_SPEED_PLAN MERGE, SCM_SYS_LOG_BATCH INSERT |

- 조회 SP 읽기 목록은 SP 3개 합산임. SP별 구분 확인 필요
- 저장 읽기, 쓰기 목록은 SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY 기준임. SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 미추출
- 저장 objects 목록이 #TBLSCP0106_RAW_BASE_LN_ID_RT 에서 끝남. 목록 잘림 여부 확인 필요

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 14종 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
| 그리드 컬럼 | ASSEMBLY 31개, ELTR 29개. 14종 차이 없음 |
| SCM_MST_SHEET_MEASURE | ASSEMBLY 6행, ELTR 1행. 14종 차이 없음 |
| SP 실행 대조 | 28건(시트 2 × division 14), 차이 1680건. SP 생성 날짜 컬럼이 메타에 없어 생긴 차이 포함함 |
| rgrpDivisionType | 변경 시 헤더 갱신. _division_type_name, _sheet_idx 와 관계 확인 필요 |
| 권한 | 진입점 FindButton(R), SaveButton(U)만 있음. 신규, 삭제 진입점 없음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 값 확인 필요 |
| 편집 모드 | SetVisibleSheetColumn 에 IsEditMode 전달함. 결정 기준 확인 필요 |

## 7. 외부 인터페이스

추출된 외부 시스템 연계 없음.

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | _sheet_name 결정 로직, CURRENT 와 1ST_CUTOFF 선택 조건 | SetQueryInfoGet:2238 |
| 2 | _division_type_name 결정 로직, rgrpDivisionType 과 관계 | SetQueryInfoSave:2273 |
| 3 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 | sp_or_sql 3건 |
| 4 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 | objects 에 EXEC 표지 없음 |
| 5 | 저장 뒤 SetQueryInfoGet 호출 순서 | flow.csv SaveButton 경로 2건 |
| 6 | SaveButton:2034 SaveData 가 PersonalSettingPopup.SaveData 로 해석된 건 | 이름 충돌 여부 확인 필요 |
| 7 | 콤보 4개, 다중 선택 6개 목록 데이터 출처 | 엔드포인트 미추출 |
| 8 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 변경 시 동작 | 핸들러 연결만 확인함 |
| 9 | SpdMain_CellClick, btnItem_Click 팝업 데이터 출처 | LookupService.Init 만 확인함 |
| 10 | dtYesOrNo(74) 사용처 | 진입점 미연결 |
| 11 | PROG_STAT 조회 출처 | GetCurrVersionProgessStatus:1061 |
| 12 | 저장 결과 메시지 문구, result_code 값 의미 | AfterSaveData |
| 13 | TBLCHANGED 정체 | 저장 SP objects |

=== FILE: screen_design.md ===
# SCP0105 CAPA Speed Plan 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0105 |
| 화면명 | SCP0105_CAPA_Speed_Plan (Form Text, Designer.cs:1010) |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행 값 미추출 |
| 화면 유형 | 조회조건 + 그리드 1개 + 시트 2개(ASSEMBLY, ELTR) |
| 그리드 구성 | META(프레임워크) + 코드 표시 변경 |

## 2. 화면 레이아웃

- props.csv 에 SplitContainer 행 0건. 분할은 Dock 으로만 구성함
- 상하 비율: usrConditionPanel1 높이 110, spdMain 높이 464. 합 574 기준 19% : 81%
- layoutControlGroup2 안 항목의 배치 순서는 Designer 좌표 미추출. 아래 항목 순서는 controls.csv 선언 순서임

```
SCP0105_CAPA_Speed_Plan (this)
├─ usrConditionPanel1   Dock=Top   1346×110   19%   UsrPanelType=HidePanel        [조회조건]
│   └─ usrLayoutControl2   Dock=Fill   1346×110   Text="usrLayoutControl2"
│       └─ layoutControlGroup2   1346×116   (parent 미추출)
│           ├─ Division            300×32   → cboDivision        148×20
│           ├─ Division1           300×32   → cboVersion         126×20   "Plan Month"
│           ├─ VersionSeq          155×96   → cboVersionSeq       87×20   "Version"
│           ├─ PlanType             45×32   → txtPlanType         37×21   Enabled=false
│           ├─ Division3           250×32   → cboProgressStatus  100×20   "Status"
│           ├─ lciDivisionType     300×32   → rgrpDivisionType   292×24
│           ├─ layoutControlItem8  300×32   → clbSite            166×21   "Site"
│           ├─ layoutControlItem2  300×32   → clbPlant           160×21   "Plant"
│           ├─ layoutControlItem4  200×32   → clbFactory         246×21   "Building"
│           ├─ layoutControlItem6  250×32   → clbLine            265×21   "Line"
│           ├─ lciOperation        200×32   → clbOperation       133×21   "Operation"
│           ├─ lciElectrodeType    200×32   → clbElectrodeType   133×21   "Line Type"
│           ├─ lciItem             270×32   → txtItem            175×24   "Basic Nickname"
│           ├─ layoutControlItem10  30×32   → btnItemId           24×24   [팝업 버튼]
│           ├─ layoutControlItem1  200×32   → btnColumn           24×24   [버튼]
│           ├─ emptySpaceItem6     741×32
│           ├─ emptySpaceItem1     491×32
│           └─ emptySpaceItem11    141×32
└─ spdMain   Dock=Fill   1346×464   81%                                                  [그리드]
    ├─ 시트 ASSEMBLY  (AddSheet:1302)
    └─ 시트 ELTR      (AddSheet:1303)

parent 미추출 컨트롤
- usrLayoutControl1   Dock=Fill   657×184, layoutControlGroup1 657×184
- fpSpread1           Dock=Fill   1346×481
- spdMain_Sheet1      SheetView. AddSheet 로 만든 시트 2개와 관계 확인 필요
- imageList1
```

- 버튼 영역: 조회, 저장은 프레임워크 버튼 FindButton, SaveButton. 화면 안 버튼은 btnItemId, btnColumn 2개
- 팝업 영역: btnItemId 클릭 시 LookupService 팝업. 화면 정의 미추출
- VersionSeq 높이 96 은 행 3개(32×3) 크기임. 세로 3행 병합 여부 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | UsrPanelType=HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock=Fill | 해당없음 | 없음 | 조회조건 레이아웃 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | Dock=Fill, 657×184 | 해당없음 | 없음 | 확인 필요. parent 없음 |
| cboDivision | UsrCombo | 확인 필요(Division 항목 Text 없음) | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요(PlanType 항목 Text 없음) | Enabled=false. RefreshPlanType:1046 에서 _plan_type 표시 | 해당없음 | 없음 | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" | 확인 필요 | 확인 필요 | cboProgressStatus_SelectedIndexChanged | Wijmo ComboBox |
| rgrpDivisionType | RadioGroup | 확인 필요(lciDivisionType Text 없음) | 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname". SetVisibleElectrodeType 이 ItemNames.NICK_NAME(2478), ItemNames.MODEL(2485)로 바꿈 | 확인 필요 | 확인 필요 | 없음. btnItem_Click 결과를 받음 | Input + 팝업 버튼 |
| btnItemId | UsrButton | "layoutControlItem2"(layoutControlItem10 Text) | 없음 | 해당없음 | btnItem_Click | 아이콘 버튼 |
| btnColumn | UsrButton | 확인 필요(layoutControlItem1 Text 없음) | 없음 | 해당없음 | btnColumn_Click | 아이콘 버튼 |
| spdMain | FpSpread | 없음 | Dock=Fill, 시트 2개 | 해당없음 | SpdMain_CellClick, _defaultDataModel_Changed | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 확인 필요 | 해당없음 | 없음 | 확인 필요 |
| fpSpread1 | FpSpread | 없음 | Dock=Fill, 1346×481 | 해당없음 | 없음 | 확인 필요. parent 없음 |

## 4. 그리드 명세

공통 사항:
- 시트 ASSEMBLY, ELTR 를 CreateSpread 에서 AddSheet 로 만듦(1302, 1303). InitSpread:1343 에서 _sheet_idx 시트만 Visible
- 컬럼은 SetSheetHeaderColumnSCP(RefreshSheetHeader:1359)가 SCM_MST_SHEET_COLUMNS 로 만듦. 헤더 3행
- 출처는 전 컬럼 META. 코드 하드코딩 컬럼 없음
- division 14종 표시 결과 같음. 아래 판정은 14종 공통임
- 셀 타입, 편집 가능 여부: CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출, 확인 필요. 편집 모드는 SetVisibleSheetColumn(_si, this.IsEditMode, null) 로 정함
- 날짜 컬럼은 조회 SP 가 만듦. 메타에 없음
- 컬럼명에 "_ASSIGN_PRIORITY" 가 들어가면 Resizable = false(RefreshColumnsVisible:1392). 메타에 없는 SP 결과 컬럼임

### 4-1. ASSEMBLY (메타 32행, 표시 31)

| No | 컬럼 | 헤더 | 판정 | 출처 |
|---:|---|---|---|---|
| 1 | ELTR_LN_TP_CD | Line Type | 필수 | META |
| 2 | MEASURE_NAME | Measure | 필수 | META |
| 3 | NICK_NAME | Basic Nickname | 필수 | META |
| 4 | OPERATION_NAME | Operation Name | 필수 | META |
| 5 | BASE_EDITABLE_YN | BASE_EDITABLE_YN | 기본 | META |
| 6 | BASE_QTY | Base | 기본 | META |
| 7 | COMPANY_ID | Company | 기본 | META |
| 8 | DIVISION_ID | Div | 기본 | META |
| 9 | DUMMY_YN | Assign Dummy | 기본 | META |
| 10 | EDITABLE_YN | EDITABLE_YN | 기본 | META |
| 11 | ELTR_QTY | Base | 기본 | META |
| 12 | FACTORY_ID | Building | 기본 | META |
| 13 | FACTORY_NAME | Building Name | 기본 | META |
| 14 | IDX | IDX | 기본 | META |
| 15 | ITEM_ID | Model | 기본 | META |
| 16 | LINE_ID | Line | 기본 | META |
| 17 | LINE_NAME | Line Name | 기본 | META |
| 18 | MMS_CF | MMS_CF | 기본 | META |
| 19 | MSR_TP_CD | Measure | 기본 | META |
| 20 | NICK_NAME_DUMMY_YN | Dummy | 기본 | META |
| 21 | OPERATION_ID | Operation | 기본 | META |
| 22 | PFRSLT_QTY | Result | 기본 | META |
| 23 | PLANT_ID | Plant | 기본 | META |
| 24 | PLANT_NAME | Plant Name | 기본 | META |
| 25 | SITE_ID | Site | 기본 | META |
| 26 | SITE_NAME | Site Name | 기본 | META |
| 27 | SORT_ORDER_NO | SORT_ORDER_NO | 기본 | META |
| 28 | SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 | META |
| 29 | UI_UPD_YN | Dummy | 기본 | META |
| 30 | VER_ID | Ver | 기본 | META |
| 31 | VER_SEQ | Seq | 기본 | META |
| 32 | MEASURE_COLOR | MEASURE_COLOR | 숨김 | META |

- 헤더 같은 쌍 3건: BASE_QTY, ELTR_QTY "Base" / MEASURE_NAME, MSR_TP_CD "Measure" / NICK_NAME_DUMMY_YN, UI_UPD_YN "Dummy"
- SCM_MST_SHEET_MEASURE 6행. 값 확인 필요

### 4-2. ELTR (메타 31행, 표시 29)

| No | 컬럼 | 헤더 | 판정 | 출처 |
|---:|---|---|---|---|
| 1 | ITEM_ID | Model | 필수 | META |
| 2 | NICK_NAME | Nickname | 필수 | META |
| 3 | BASE_QTY | Base | 기본 | META |
| 4 | COMPANY_ID | Company | 기본 | META |
| 5 | DIVISION_ID | Div | 기본 | META |
| 6 | ELTR_LN_TP_CD | Equipment Type* | 기본 | META |
| 7 | EQUIPMENT_ID | Equipment | 기본 | META |
| 8 | EQUIPMENT_NAME | Equipment Name | 기본 | META |
| 9 | FACTORY_ID | Building | 기본 | META |
| 10 | FACTORY_NAME | Building Name | 기본 | META |
| 11 | IDX | IDX | 기본 | META |
| 12 | LINE_ID | Line | 기본 | META |
| 13 | LINE_NAME | Line Name | 기본 | META |
| 14 | MEASURE_NAME | Measure | 기본 | META |
| 15 | MMS_CF | MMS_CF | 기본 | META |
| 16 | MSR_TP_CD | Measure | 기본 | META |
| 17 | NICK_NAME_DUMMY_YN | Dummy | 기본 | META |
| 18 | OPERATION_ID | Operation | 기본 | META |
| 19 | OPERATION_NAME | Operation Name | 기본 | META |
| 20 | PFRSLT_QTY | Result | 기본 | META |
| 21 | PLANT_ID | Plant | 기본 | META |
| 22 | PLANT_NAME | Plant Name | 기본 | META |
| 23 | SITE_ID | Site | 기본 | META |
| 24 | SITE_NAME | Site Name | 기본 | META |
| 25 | SORT_ORDER_NO | SORT_ORDER_NO | 기본 | META |
| 26 | SPEED_UNIT_GROUP_SEQ | SPEED_UNIT_GROUP_SEQ | 기본 | META |
| 27 | UI_UPD_YN | Dummy | 기본 | META |
| 28 | VER_ID | Ver | 기본 | META |
| 29 | VER_SEQ | Seq | 기본 | META |
| 30 | ELTR_TP_NM_EN | Equipment Type* | 숨김 | META |
| 31 | MEASURE_COLOR | MEASURE_COLOR | 숨김 | META |

- ELTR 에만 있음: EQUIPMENT_ID, EQUIPMENT_NAME, ELTR_TP_NM_EN
- ASSEMBLY 에만 있음: BASE_EDITABLE_YN, DUMMY_YN, EDITABLE_YN, ELTR_QTY
- ASSEMBLY 필수인 ELTR_LN_TP_CD, MEASURE_NAME, OPERATION_NAME 이 ELTR 에서는 기본임
- SCM_MST_SHEET_MEASURE 1행

## 5. 액션 명세

엔드포인트 원문:

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

| No | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---:|---|---|---|---|---|
| A1 | this.Load | Form_Load | CreateSpread > RefreshSheetHeader > GetSpdTitle | SCP.SCP0104_GET_SPREAD_TITLE | 시트 2개 생성, 헤더 3행 표시 |
| A2 | cboDivision 변경 | cboDivision_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신 |
| A3 | cboVersion 변경 | cboVersion_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신 |
| A4 | cboVersionSeq 변경 | cboVersionSeq_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신 |
| A5 | cboProgressStatus 변경 | cboProgressStatus_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신 |
| A6 | rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신. 시트 전환 확인 필요 |
| A7 | btnColumn 클릭 | btnColumn_Click | BeforeFindData > RefreshSheetHeader | SCP.SCP0104_GET_SPREAD_TITLE | 헤더 갱신 |
| A8 | clbSite 변경 | clbSite_SelectedIndexChanged | 미추출 | 미추출 | 확인 필요 |
| A9 | clbPlant 변경 | clbPlant_SelectedIndexChanged | 미추출 | 미추출 | 확인 필요 |
| A10 | clbFactory 변경 | clbFactory_SelectedIndexChanged | 미추출 | 미추출 | 확인 필요 |
| A11 | clbLine 변경 | clbLine_SelectedIndexChanged | 미추출 | 미추출 | 확인 필요 |
| A12 | clbOperation 변경 | clbOperation_SelectedIndexChanged | 미추출 | 미추출 | 확인 필요 |
| A13 | spdMain 셀 클릭 | SpdMain_CellClick | 미추출 | 미추출 | 확인 필요 |
| A14 | btnItemId 클릭 | btnItem_Click | ShowItem:3130 LookupService.Init(USER_ID) | 미추출 | txtItem.Text = nicknames(3162) |
| A15 | 그리드 데이터 변경 | _defaultDataModel_Changed | AfterFindData 에서 해제(2068) 후 재연결(2071) | 없음 | 변경 처리 확인 필요 |
| A16 | 조회 버튼 | FindButton | FindData > FindDataMain > SetQueryInfoGet:2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | _sheet_idx 시트에 결과 표시 |
| A17 | 저장 버튼 | SaveButton | SaveData > SaveDataMain > SetQueryInfoSave:2273 | SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | AfterSaveData 가 result_code, result_cnt 확인 |
| A18 | 저장 버튼 | SaveButton | SaveData > SaveDataMain > SetQueryInfoGet:2238 | SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | 재조회 순서 확인 필요 |
| A19 | 진입점 미연결 | 없음(field dtYesOrNo:74) | Data.Common[case Type.YesOrNo] > Data.CallBizData | biz:CommonData.YesOrNo | 사용처 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 조회 전 필수 검증 | 코드 미추출. 확인 필요 |
| 저장 결과 판정 | result.Tables[0].Rows[0] 의 result_code(2162), result_cnt(2165) |
| 메시지 문구 | 미추출. 확인 필요 |
| 헤더 셀 노트 표시 | NoteIndicatorColor = System.Drawing.Color.Red(Designer:968) |

## 7. 권한(C/R/U/D)

| 권한 | 사실 |
|---|---|
| C | 신규 행 추가 진입점 없음 |
| R | FindButton |
| U | SaveButton. SP 가 SCP_MST_CAPA_SPEED_PLAN 에 MERGE 함 |
| D | 삭제 진입점 없음 |
| 편집 모드 | SetVisibleSheetColumn 에 this.IsEditMode 전달(1396). 결정 기준 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_ProgramInfo 1행. 값 확인 필요 |
| 사용자 헤더 설정 | SCM_MST_TITLESET_USER 146행 |

## 8. To-Be 전환 메모

| 대상 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread spdMain, 시트 2개, Visible 로 1개만 표시 | Wijmo FlexGrid 1개. 시트 전환 시 컬럼 정의 교체 |
| 헤더 | SetSheetHeaderColumnSCP 3행 헤더 | FlexGrid columnHeaders 3행. SCP0104_GET_SPREAD_TITLE 결과로 날짜 헤더 구성 |
| 날짜 컬럼 | SP 결과 컬럼으로 생성, 메타 없음 | 조회 응답 컬럼으로 동적 생성 |
| 컬럼 크기 | _ASSIGN_PRIORITY 컬럼 Resizable=false | 해당 컬럼 allowResizing false |
| 다중 선택 | UsrCheckedList, GetCheckedListValueNone CODE | Wijmo MultiSelect, CODE 값 전달 |
| 조회 API | SetQueryInfoGet 키 4개 중 1개 | API 1개 안에서 SP 4종 중 1건 선택 |
| 저장 API | SetQueryInfoSave 키 2개 중 1개 | API 1개 안에서 SP 2종 중 1건 선택. 응답에 result_code, result_cnt 포함 |
| 변경 감지 | _defaultDataModel_Changed 해제 후 재연결 | FlexGrid CollectionView 변경 행 추적 |
| 임시 테이블 | #TBLSCP0105_*, #TBLSCP0104_*, #T_SCP0105_*, #TBLSCP0106_* | Oracle 19c 에 # 임시 테이블 없음. GTT 또는 WITH 절 변환 대상 |
| 문자열 분할 | SP 가 STRING_SPLIT 참조 | Oracle 19c 에 STRING_SPLIT 없음. 변환 대상 |
| 동적 SQL | DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, DYNAMIC@SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR | PL/SQL 동적 SQL 로 변환 대상 |
| 하위 SP | SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY, PR_SCM_SYS_LOG_BATCH EXEC | Oracle 쪽 같은 객체 존재 확인 필요 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | cboDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| 2 | layoutControlGroup2 안 항목 행, 열 배치 좌표 |
| 3 | usrLayoutControl1, fpSpread1, spdMain_Sheet1 사용 여부 |
| 4 | _sheet_name, _division_type_name, _sheet_idx 결정 로직 |
| 5 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 |
| 6 | 콤보 4개, 다중 선택 6개 목록 출처와 초기값 |
| 7 | clbSite, clbPlant, clbFactory, clbLine, clbOperation, SpdMain_CellClick 동작 |
| 8 | 셀 타입, 편집 가능 컬럼 |
| 9 | 저장 결과 메시지 문구 |

=== FILE: unit_test.md ===
# SCP0105 CAPA Speed Plan 단위테스트

근거 엔드포인트 원문:

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0105-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | 화면 SCP0105 열기 | 없음 | 시트 ASSEMBLY, ELTR 생성됨. _sheet_idx 시트 1개만 표시됨. 헤더 3행 표시됨 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE, ASSEMBLY, ELTR |
| TC-SCP0105-002 | 초기화 | TC-SCP0105-001 완료 | txtPlanType 상태 확인 | 없음 | txtPlanType 입력 불가. _plan_type 값 표시됨 | Form_Load, RefreshPlanType:1046 |
| TC-SCP0105-003 | 초기화 | SCP0104_GET_SPREAD_TITLE 오류 응답 상태 | 화면 SCP0105 열기 | 없음 | 오류 처리 동작 미추출. AS-IS 실측으로 확인 필요 | Form_Load, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-004 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 다른 값 1건 | 헤더 다시 받음. 데이터 조회 SP 호출 없음 | cboDivision_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-005 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 값 1건 | 헤더 다시 받음. 날짜 헤더가 바뀐 월 기준으로 표시됨 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-006 | 이벤트 | 화면 열림 | cboVersionSeq 값 변경 | Version 다른 값 1건 | 헤더 다시 받음 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-007 | 이벤트 | 화면 열림 | cboProgressStatus 값 변경 | Status 다른 값 1건 | 헤더 다시 받음 | cboProgressStatus_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-008 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | 다른 라디오 항목 1건 | 헤더 다시 받음. 표시 시트 ASSEMBLY, ELTR 전환 여부 기록 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE, ASSEMBLY, ELTR |
| TC-SCP0105-009 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 헤더 다시 받음 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-010 | 이벤트 | 화면 열림 | clbSite 항목 체크 변경 | Site 1건 | 정적 추출 엔드포인트 없음. 하위 목록 clbPlant 변화 여부 AS-IS 실측 확인 필요 | clbSite_SelectedIndexChanged |
| TC-SCP0105-011 | 이벤트 | 화면 열림 | clbPlant 항목 체크 변경 | Plant 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbPlant_SelectedIndexChanged |
| TC-SCP0105-012 | 이벤트 | 화면 열림 | clbFactory 항목 체크 변경 | Building 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbFactory_SelectedIndexChanged |
| TC-SCP0105-013 | 이벤트 | 화면 열림 | clbLine 항목 체크 변경 | Line 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbLine_SelectedIndexChanged |
| TC-SCP0105-014 | 이벤트 | 화면 열림 | clbOperation 항목 체크 변경 | Operation 1건 | 정적 추출 엔드포인트 없음. 동작 AS-IS 실측 확인 필요 | clbOperation_SelectedIndexChanged |
| TC-SCP0105-015 | 이벤트 | 조회 결과 1행 이상 | spdMain 셀 클릭 | 데이터 셀 1개 | 동작 미추출. AS-IS 실측 확인 필요 | SpdMain_CellClick |
| TC-SCP0105-016 | 이벤트 | 화면 열림 | btnItemId 클릭 후 팝업에서 항목 선택 | Nickname 1건 | 선택 값이 txtItem 에 들어감 | btnItem_Click, ShowItem:3130, btnItem_Click:3162 |
| TC-SCP0105-017 | 이벤트 | 조회 2회 실행 | 셀 값 1개 수정 | 수치 1건 | _defaultDataModel_Changed 가 수정 1건당 1회 발생함 | _defaultDataModel_Changed, AfterFindData:2068, AfterFindData:2071 |
| TC-SCP0105-018 | 조회 | _sheet_name 이 CURRENT_ASSEMBLY 가 되는 조건. 결정 로직 확인 필요 | 조회조건 입력 후 FindButton | Plan Month, Version, Site 1건 | ASSEMBLY 시트에 결과 표시. 날짜 컬럼 표시됨 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-019 | 조회 | _sheet_name 이 CURRENT_ELTR 가 되는 조건 | 조회조건 입력 후 FindButton | Plan Month, Version, Line Type 1건 | ELTR 시트에 결과 표시 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, ELTR |
| TC-SCP0105-020 | 조회 | _sheet_name 이 1ST_CUTOFF_ASSEMBLY 가 되는 조건 | 조회조건 입력 후 FindButton | Status 1ST CUTOFF 해당 값 | ASSEMBLY 시트에 결과 표시 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-021 | 조회 | _sheet_name 이 1ST_CUTOFF_ELTR 가 되는 조건 | 조회조건 입력 후 FindButton | Status 1ST CUTOFF 해당 값 | SP 매칭 결과 없음. SP 존재 여부와 오류 응답 표시 확인 필요 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, ELTR |
| TC-SCP0105-022 | 조회 | 데이터 0건 조건 | FindButton | 데이터 없는 Plan Month | 그리드 0행. 헤더 3행 유지. 오류 없음 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, ASSEMBLY |
| TC-SCP0105-023 | 조회 | 조회 SP 오류 응답 상태 | FindButton | 정상 조회조건 | 오류 표시 방식 미추출. AS-IS 실측 확인 필요 | FindButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR |
| TC-SCP0105-024 | 저장 | ASSEMBLY 조회 결과 있음, IsEditMode 편집 가능 | 날짜 셀 1개 수정 후 SaveButton | 수치 1건 | SCP_MST_CAPA_SPEED_PLAN 에 MERGE 됨. SCM_SYS_LOG_BATCH 에 1행 INSERT 됨. result_code, result_cnt 반환됨 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, ASSEMBLY |
| TC-SCP0105-025 | 저장 | ELTR 조회 결과 있음 | 날짜 셀 1개 수정 후 SaveButton | 수치 1건 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 실행됨. 반영 테이블은 참조 객체 미추출로 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, ELTR |
| TC-SCP0105-026 | 저장 | ASSEMBLY 저장 SP 가 오류 result_code 반환하는 데이터 | SaveButton | 오류 유발 값 1건 | AfterSaveData 가 result_code 로 실패 판정함. 메시지 문구 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR, AfterSaveData:2162 |
| TC-SCP0105-027 | 저장 | 수정 행 없음 | SaveButton | 없음 | 동작 미추출. AS-IS 실측 확인 필요 | SaveButton, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |
| TC-SCP0105-028 | 저장 | TC-SCP0105-024 실행 | 저장 직후 그리드 확인 | 없음 | 재조회 실행 여부와 순서 기록. 저장 값이 그리드에 남음 | SaveButton, SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR, SetQueryInfoGet:2238 |
| TC-SCP0105-029 | 그리드 | ASSEMBLY 시트 표시 | 컬럼 목록 확인 | 없음 | 표시 컬럼 31개. 필수 ELTR_LN_TP_CD, MEASURE_NAME, NICK_NAME, OPERATION_NAME 표시. MEASURE_COLOR 숨김 | ASSEMBLY, SCP.SCP0104_GET_SPREAD_TITLE, RefreshSheetHeader:1359 |
| TC-SCP0105-030 | 그리드 | ELTR 시트 표시 | 컬럼 목록 확인 | 없음 | 표시 컬럼 29개. 필수 ITEM_ID, NICK_NAME 표시. ELTR_TP_NM_EN, MEASURE_COLOR 숨김 | ELTR, SCP.SCP0104_GET_SPREAD_TITLE, RefreshSheetHeader:1359 |
| TC-SCP0105-031 | 그리드 | 조회 결과에 _ASSIGN_PRIORITY 포함 컬럼 있음 | 해당 컬럼 폭 조절 시도 | 마우스 드래그 | 폭 변경 안 됨 | ASSEMBLY, RefreshColumnsVisible:1392 |
| TC-SCP0105-032 | 그리드 | 화면 열림 | 시트 표시 상태 확인 | 없음 | ASSEMBLY, ELTR 중 _sheet_idx 시트 1개만 보임 | ASSEMBLY, ELTR, InitSpread:1343 |
| TC-SCP0105-033 | division | division 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 계정 또는 cboDivision 값 | division 14종 각각 화면 열고 컬럼 수 확인 | cboDivision 14종 | 14종 ASSEMBLY 31개, ELTR 29개로 같음 | cboDivision_SelectedIndexChanged, ASSEMBLY, ELTR, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0105-034 | 권한 | 조회 권한만 있는 계정. TB_FX_GroupMenuAuth 값 확인 필요 | 화면 열고 셀 편집, SaveButton 시도 | 없음 | IsEditMode 값에 맞춰 SetVisibleSheetColumn 적용됨. 저장 차단 여부 기록 | SaveButton, RefreshColumnsVisible:1396, SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR |
| TC-SCP0105-035 | 권한 | 화면 열림 | 툴바 버튼 확인 | 없음 | FindButton, SaveButton 만 동작. 신규, 삭제 진입점 없음 | FindButton, SaveButton |
| TC-SCP0105-036 | 초기화 | 화면 열림 | dtYesOrNo 사용 위치 확인 | 없음 | 이벤트 경로에서 호출 없음. 사용처 확인 필요 | biz:CommonData.YesOrNo, field dtYesOrNo:74 |
