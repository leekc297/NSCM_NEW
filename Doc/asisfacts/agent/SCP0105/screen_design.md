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
