=== FILE: business_analysis.md ===
# SCP0110 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0110 |
| 클래스 | SCP0110_GroupModelMapping |
| 폼 Text 원문 | "SCP0110_DemandGroupMaster" (Designer.cs:570) |
| 도메인 | SCP Master |
| 업무 목적 | 그룹 마스터(SCP_MST_ITEM_GROUP)를 관리하고 모델 목록(SCP_MST_ITEM_GROUP_DETAIL)에 그룹을 연결함 |
| 범위 | 그룹 조회·저장, 모델 목록 조회·저장 |
| 범위 밖 | FindData_Main(498)은 진입점에 연결되지 않음. 이관 대상 여부 확인 필요 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 가 DefineProperty 에서 `biz:CommonData.CommonDataList` [code=LineByOperation](152)를, InitControls 에서 `biz:CommonData.CommonDataList` [code=LookupCommon](201)을 호출함. SetChangedControl > RefreshModelList 가 `SCP.SCP0110_GET_MODEL_LIST`(219)를 호출함 | 조회조건 콤보 항목 구성, 모델 목록 조회 |
| S2 | 조회 조건 입력 후 조회 | FindButton > FindData_Main_Sub 가 `SCP.SCP0110_GET_GROUP_MASTER`(397) 다음 `SCP.SCP0110_GET_MODEL_LIST`(434)를 호출함 | spdMain(Group Name), spdSub(Model List) 표시 |
| S3 | 그룹 행 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub 가 `SCP.SCP0110_GET_MODEL_LIST`(573)를 호출함 | spdSub 재조회. 넘기는 키 컬럼 확인 필요 |
| S4 | Project 팝업 버튼 클릭 | btnProject_Click 이 txtProject.Text 에 sProject 를 넣음(988) | Project 조건 채움. 팝업 화면 확인 필요 |
| S5 | Model 팝업 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음(1010) | Model 조건 채움. 팝업 화면 확인 필요 |
| S6 | 그리드 편집 후 저장 | SaveButton > SaveData 가 `SCP.SCP0110_SAVE_GROUP_MASTER`(733) 다음 `SCP.SCP0110_SAVE_MODEL_LIST`(884)를 호출함. 이어서 RefreshModelList(219), FindData_Main_Sub(397, 434)로 재조회함 | 그룹, 모델 목록 저장 후 재표시 |
| S7 | 편집 버튼 클릭 | EditButton 이 포커스 Spread 가 spdMain 이면 333, spdSub 이면 349 줄에서 GetSheetInfo 로 시트 정보를 얻음 | 편집 대상 시트 결정. 이후 처리 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
   1. DefineProperty    → biz:CommonData.CommonDataList [code=LineByOperation]
   2. InitControls      → biz:CommonData.CommonDataList [code=LookupCommon]
   3. SetChangedControl → RefreshModelList → SCP.SCP0110_GET_MODEL_LIST

[조회]
  FindButton → FindData_Main_Sub
   1. SCP.SCP0110_GET_GROUP_MASTER → spdMain(Group Name)
   2. SCP.SCP0110_GET_MODEL_LIST   → spdSub(Model List)

[상세 조회]
  spdMain 더블클릭 → SpdMain_CellDoubleClick → FindData_Sub
   1. SCP.SCP0110_GET_MODEL_LIST → spdSub(Model List)

[저장]
  SaveButton → SaveData
   1. SCP.SCP0110_SAVE_GROUP_MASTER
   2. SCP.SCP0110_SAVE_MODEL_LIST
   3. RefreshModelList  → SCP.SCP0110_GET_MODEL_LIST
   4. FindData_Main_Sub → SCP.SCP0110_GET_GROUP_MASTER → SCP.SCP0110_GET_MODEL_LIST
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회는 그룹(`SCP0110_GET_GROUP_MASTER`) 다음 모델 목록(`SCP0110_GET_MODEL_LIST`) 순서로 호출함 | FindData_Main_Sub 397, 434 |
| R2 | 저장은 그룹(`SCP0110_SAVE_GROUP_MASTER`) 다음 모델 목록(`SCP0110_SAVE_MODEL_LIST`) 순서로 호출하고 재조회함 | SaveData 733, 884, flow.csv |
| R3 | 저장 전 dtGroupMaster 행의 CODE, NAME 을 읽음 | SaveData 674, 675 |
| R4 | 저장 전 dtModelListAll 행의 PROJECT_CODE, GROUP_ID 를 읽음 | SaveData 849, 850 |
| R5 | R3, R4 값의 검증 조건, 오류 메시지 | 확인 필요 |
| R6 | Group Name 시트 GROUP_NAME 라벨 "Group Name*", OPERATION_GROUP 라벨 "Operation Group*" 에 "*" 표시 있음. 필수 검증 연결 여부 확인 필요 | grid_effective.csv |
| R7 | `SCP0110_SAVE_GROUP_MASTER` 는 SCP_MST_ITEM_GROUP 에 SELECT, UPDATE, INSERT, DELETE 를 하고 SCP_MST_ITEM_GROUP_DETAIL 에 UPDATE 를 함. DETAIL UPDATE 조건 확인 필요 | endpoints.csv |
| R8 | `SCP0110_SAVE_MODEL_LIST` 는 SCP_MST_ITEM_GROUP_DETAIL 에 SELECT, UPDATE 만 함. INSERT, DELETE 문 없음 | endpoints.csv |
| R9 | 저장 SP 2개는 PR_SCM_SYS_LOG_BATCH 를 호출하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv |
| R10 | 저장 SP 2개는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 구분자 문자열 파라미터 형식 확인 필요 | endpoints.csv |
| R11 | `SCP0110_GET_MODEL_LIST` 는 STRING_SPLIT 을 참조함. 다건 입력 조건(txtProject, txtItemId) 분리 여부 확인 필요 | endpoints.csv |
| R12 | 조회조건 체크 목록 값은 GetCheckedListValue 로 CODE 를 읽음. 호출 위치 DefineProperty:151, RefreshModelList:212, InitSpread:283·284, FindData_Main_Sub:382·383, FindData_Sub:558. 대상 컨트롤 확인 필요 | Fact Pack §4-2 |
| R13 | 날짜, 버킷 규칙 없음 | Fact Pack 에 날짜 조건 없음 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 | 쓰기 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LineByOperation] | UP_FX_GetCommonDataList (코드 분기) | DefineProperty:152 | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT 참조 | 없음 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList (코드 분기) | InitControls:201 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0110_GET_GROUP_MASTER` | SCP0110_GET_GROUP_MASTER | FindData_Main_Sub:397 | SCP_MST_ITEM_GROUP | 없음 |
| `SCP.SCP0110_GET_MODEL_LIST` | SCP0110_GET_MODEL_LIST | RefreshModelList:219, FindData_Main_Sub:434, FindData_Sub:573 | SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_ITEM_GROUP, SCP_MST_FINAL_ITEM, SCM_MST_PROJECT, STRING_SPLIT 참조 | 없음 |
| `SCP.SCP0110_SAVE_GROUP_MASTER` | SCP0110_SAVE_GROUP_MASTER | SaveData:733 | SCP_MST_ITEM_GROUP | SCP_MST_ITEM_GROUP(UPDATE, INSERT, DELETE), SCP_MST_ITEM_GROUP_DETAIL(UPDATE), SCM_SYS_LOG_BATCH(INSERT), PR_SCM_SYS_LOG_BATCH 호출 |
| `SCP.SCP0110_SAVE_MODEL_LIST` | SCP0110_SAVE_MODEL_LIST | SaveData:884 | SCP_MST_ITEM_GROUP_DETAIL | SCP_MST_ITEM_GROUP_DETAIL(UPDATE), SCM_SYS_LOG_BATCH(INSERT), PR_SCM_SYS_LOG_BATCH 호출 |

FindData_Main:498 의 `SCP.SCP0110_GET_GROUP_MASTER` 호출은 진입점이 없어 현행 흐름에서 뺌.

## 6. division, 권한별 변형

| 구분 | 내용 |
|---|---|
| division 분기 코드 | 0건 |
| Group Name 시트 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 5개로 같음. PRE_KEY_VALUES 숨김 |
| Model List 시트 | 14개 division 표시 컬럼 5개로 같음 |
| 메뉴 권한 | dbo.TB_FX_GroupMenuAuth 4행 있음. 그룹별 C/R/U/D 값 확인 필요 |
| 메뉴, 프로그램 등록 | dbo.TB_FX_MenuItemInfo 1행, dbo.TB_FX_ProgramInfo 1행, dbo.TB_FX_Favorite 1행 |
| 조회조건 저장 | dbo.TB_FX_SearchCondition 6행. 컬럼값 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH 는 내부 로그 기록 SP 임.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | SP 4개(`SCP0110_GET_MODEL_LIST`, `SCP0110_GET_GROUP_MASTER`, `SCP0110_SAVE_GROUP_MASTER`, `SCP0110_SAVE_MODEL_LIST`) 입력 파라미터 | SP 원문 |
| 2 | 저장 파라미터 구분자 형식(SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL) | SaveData 본문, SP 원문 |
| 3 | `SCP0110_SAVE_GROUP_MASTER` 의 DELETE 조건, SCP_MST_ITEM_GROUP_DETAIL UPDATE 조건 | SP 원문 |
| 4 | SaveData 검증 규칙, 메시지 원문 | SaveData 674~884 본문 |
| 5 | FindData_Main(498) 이관 여부 | 사용자 결정 |
| 6 | SaveButton:362 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData 로 연결함. 파서 매칭 오류 여부 | 소스 대조 |
| 7 | SpdMain_CellDoubleClick 이 FindData_Sub 로 넘기는 키 컬럼 | FindData_Sub 본문 |
| 8 | btnProject, btnItemId 팝업 화면ID | btnProject_Click, btnItemId_Click 본문 |
| 9 | 콤보 소스 LineByOperation, LookupCommon 과 cboDivision, cboOperationGroup 연결 | DefineProperty, InitControls 본문 |
| 10 | 메뉴 권한 4행의 C/R/U/D 값 | TB_FX_GroupMenuAuth 조회 |
| 11 | 행 추가, 삭제 버튼 존재 여부 | FindButton, SaveButton, EditButton 외 버튼 미확인 |

=== FILE: screen_design.md ===
# SCP0110 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0110 |
| 화면명 | SCP0110_DemandGroupMaster (폼 Text 원문) |
| 클래스 | SCP0110_GroupModelMapping |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 화면 구성 | 조회조건 영역 1개, 좌우 분할 그리드 2개 |

## 2. 화면 레이아웃

### 2-1. 분할 트리

```
this (폼)
├─ usrConditionPanel1   Dock=Top   1192×39   UsrPanelType=HidePanel
│   └─ usrLayoutControl1   Dock=Fill   1192×39
│       └─ layoutControlGroup1   1192×45
│           ├─ layoutControlItem4  210×25  "Division"         → cboDivision        162×20
│           ├─ layoutControlItem3  210×25  "Operation Group"  → cboOperationGroup  110×20
│           ├─ layoutControlItem2  245×25  "Group Name"       → txtGroupName       168×21
│           ├─ layoutControlItem8  210×25  "Project"          → txtProject         164×21
│           ├─ layoutControlItem6   43×25  "layoutControlItem4" → btnProject        39×21
│           ├─ layoutControlItem5  191×25  "Model"            → txtItemId          145×21
│           ├─ layoutControlItem9   43×25  "layoutControlItem4" → btnItemId         39×21
│           ├─ emptySpaceItem1      10×25
│           └─ emptySpaceItem3      10×25
└─ splitContainer1   Dock=Fill   1192×610   SplitterDistance=566
    ├─ Panel1 (좌) ─ spdMain   Dock=Fill  566×610  시트 spdMain_Sheet1 → "Group Name"
    └─ Panel2 (우) ─ spdSub    Dock=Fill  622×610  시트 spdSub_Sheet1  → "Model List"
```

- splitContainer1 Orientation 은 props.csv 에 없음. WinForms 기본값 Vertical 로 보고 좌우 분할로 그림. spdMain, spdSub 높이 610 같고 폭 566 + 622 = 1188 이라 좌우 분할과 맞음. 차이 4px 은 분할 막대임
- 좌우 비율: spdMain 566/1192 = 47.5%, spdSub 622/1192 = 52.2%
- 상하 비율: 조회조건 39/649 = 6.0%, 그리드 610/649 = 94.0%
- 조회조건 항목 폭 합 1172(빈칸 2개 포함), layoutControlGroup1 폭 1192. 항목 배치 순서, 줄 수는 Fact Pack 에 없음. 위 순서는 props.csv 줄 순서이며 확인 필요

### 2-2. 와이어프레임

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Division [cboDivision ▼] Operation Group [cboOperationGroup ▼]               │
│ Group Name [txtGroupName      ] Project [txtProject   ][…] Model [txtItemId ][…]│  6.0%
├──────────────────────────────────────┬───────────────────────────────────────┤
│ spdMain : Group Name                 │ spdSub : Model List                   │
│ Div | Group ID | Group Name* |       │ Div | Group | Model |                 │
│ Only Stock | Operation Group*        │ Project Code | Project Name           │  94.0%
│                                      │                                       │
│            47.5%                     │            52.2%                      │
└──────────────────────────────────────┴───────────────────────────────────────┘
 조회, 저장, 편집 버튼 = 프레임워크 공용 버튼(FindButton, SaveButton, EditButton)
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(props.csv Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 확인 필요 | 해당없음 | 없음 | 조회조건 배치 영역 |
| cboDivision | UsrCombo | "Division" | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox. 다중 선택 여부 확인 필요 |
| cboOperationGroup | UsrComboBox | "Operation Group" | 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtGroupName | TextBox | "Group Name" | 빈값 | 확인 필요 | 없음 | 텍스트 입력 |
| txtProject | UsrMultiLineEditor | "Project" | 빈값 | 확인 필요 | 없음 | 다건 입력 텍스트 |
| btnProject | UsrButton | "layoutControlItem4" (layoutControlItem6) | 해당없음 | 해당없음 | btnProject_Click | 팝업 버튼 |
| txtItemId | UsrMultiLineEditor | "Model" | 빈값 | 확인 필요 | 없음 | 다건 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" (layoutControlItem9) | 해당없음 | 해당없음 | btnItemId_Click | 팝업 버튼 |
| spdMain | FpSpread | 없음 | 빈 시트 | 해당없음 | SpdMain_CellDoubleClick, SpdMain_KeyPress | Wijmo FlexGrid (좌) |
| spdMain_Sheet1 | SheetView | 시트명 "Group Name" (AddSheet CreateSpread:243) | 해당없음 | 해당없음 | spdMainDsdm_Changed (dsdmMain, 연결 확인 필요) | FlexGrid 컬럼 정의 |
| spdSub | FpSpread | 없음 | 빈 시트 | 해당없음 | spdSub_ActiveSheetChanging, spdSub_CellDoubleClick, SpdSub_ComboSelChange, spdSub_EditChange, spdSub_TopChange, SpdMain_KeyPress, SpdSub_ClipboardPasted, SpdSub_ActiveSheetChanged | Wijmo FlexGrid (우) |
| spdSub_Sheet1 | SheetView | 시트명 "Model List" (AddSheet CreateSpread:247) | 해당없음 | 해당없음 | Dsdm_Changed (dsdm, 연결 확인 필요) | FlexGrid 컬럼 정의 |

- btnProject, btnItemId 의 라벨 원문 "layoutControlItem4" 표시 여부 확인 필요
- 초기값 "빈값"은 Designer 에 Text 설정이 없는 컨트롤임

## 4. 그리드 명세

### 4-1. Group Name (spdMain)

| 순번 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | GROUP_ID | Group ID | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 3 | GROUP_NAME | Group Name* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | ONLY_STOCK | Only Stock | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | OPERATION_GROUP | Operation Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 6 | PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 숨김 | 해당없음 |

- 생성: AddSheet CreateSpread:243, SetSheetHeaderColumn InitSpread:274
- 셀 타입, 편집 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값이 Fact Pack 에 없어 확인 필요

### 4-2. Model List (spdSub)

| 순번 | 컬럼 | 헤더 원문 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 2 | GROUP_ID | Group | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 3 | ITEM_ID | Model | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 4 | PROJECT_CODE | Project Code | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| 5 | PROJECT_NAME | Project Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 생성: AddSheet CreateSpread:247, ChangeSheet CreateSpread:251·254·258, SetSheetHeaderColumnSCP InitSpread:290 (chkAll=false)
- spdSub 에 SpdSub_ComboSelChange 가 있음. 콤보 셀 컬럼 확인 필요
- HARDCODED 컬럼 0건. 코드 변경은 열 헤더 스타일 8건(Designer.cs 128~131, 184~187: ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red)뿐임

## 5. 액션 명세

| 액션 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | DefineProperty → InitControls → SetChangedControl → RefreshModelList | `biz:CommonData.CommonDataList` [code=LineByOperation], `biz:CommonData.CommonDataList` [code=LookupCommon], `SCP.SCP0110_GET_MODEL_LIST` | 콤보 항목(CODE, NAME), spdSub |
| 조회 | FindButton | FindData_Main_Sub | `SCP.SCP0110_GET_GROUP_MASTER` → `SCP.SCP0110_GET_MODEL_LIST` | spdMain, spdSub |
| 저장 | SaveButton | SaveData → RefreshModelList → FindData_Main_Sub | `SCP.SCP0110_SAVE_GROUP_MASTER` → `SCP.SCP0110_SAVE_MODEL_LIST` → `SCP.SCP0110_GET_MODEL_LIST` → `SCP.SCP0110_GET_GROUP_MASTER` → `SCP.SCP0110_GET_MODEL_LIST` | spdMain, spdSub 재조회 |
| 편집 | EditButton | 포커스 Spread 의 GetSheetInfo(333, 349) | 없음 | 확인 필요 |
| 그룹 더블클릭 | SpdMain_CellDoubleClick | FindData_Sub | `SCP.SCP0110_GET_MODEL_LIST` | spdSub |
| spdMain, spdSub 키 입력 | SpdMain_KeyPress | 확인 필요 | 없음 | 확인 필요 |
| Project 팝업 | btnProject_Click | 팝업 결과 sProject 를 txtProject.Text 에 넣음(988) | 없음 | txtProject |
| Model 팝업 | btnItemId_Click | 팝업 결과 sItemId 를 txtItemId.Text 에 넣음(1010) | 없음 | txtItemId |
| 모델 그리드 더블클릭 | spdSub_CellDoubleClick | `if(!siSub.IsLock(siSub.SheetName))` 이면 ChangeSheet(1070) | 없음 | spdSub 시트 |
| 모델 그리드 콤보 변경 | SpdSub_ComboSelChange | 확인 필요 | 없음 | 확인 필요 |
| 모델 그리드 편집 | spdSub_EditChange | 확인 필요 | 없음 | 확인 필요 |
| 모델 그리드 스크롤 | spdSub_TopChange | 확인 필요 | 없음 | 확인 필요 |
| 모델 그리드 붙여넣기 | SpdSub_ClipboardPasted | 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 전 | spdSub_ActiveSheetChanging | 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 후 | SpdSub_ActiveSheetChanged | InitEvent:146 에서 연결. 처리 확인 필요 | 없음 | 확인 필요 |
| 데이터 변경 | Dsdm_Changed | CreateSpread:261 에서 dsdm 에 연결. 처리 확인 필요 | 없음 | 확인 필요 |
| 데이터 변경 | spdMainDsdm_Changed | CreateSpread:264 에서 dsdmMain 에 연결. 처리 확인 필요 | 없음 | 확인 필요 |

- 이벤트 배선 15건, 핸들러 14종. SpdMain_KeyPress 1개를 spdMain(.ctor:110), spdSub(.ctor:114)가 같이 씀
- FindData_Main(498)의 `SCP.SCP0110_GET_GROUP_MASTER` 호출은 진입점 미연결이라 액션에서 뺌

## 6. 검증, 메시지

| 대상 | 내용 |
|---|---|
| Group Name 시트 GROUP_NAME, OPERATION_GROUP | 헤더에 "*" 표시. 필수 검증 연결 확인 필요 |
| SaveData 그룹 행 | dtGroupMaster 의 CODE, NAME 읽음(674, 675). 검증 조건 확인 필요 |
| SaveData 모델 행 | dtModelListAll 의 PROJECT_CODE, GROUP_ID 읽음(849, 850). 검증 조건 확인 필요 |
| 메시지 원문 | Fact Pack 에 없음. 확인 필요 |

## 7. 권한

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0110 4행. C/R/U/D 값 확인 필요 |
| 화면 버튼 | FindButton, SaveButton, EditButton 확인됨 |
| 행 추가, 삭제 버튼 | 확인 필요 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be |
|---:|---|---|
| 1 | FpSpread spdMain, spdSub 좌우 분할 566:622 | Wijmo FlexGrid 2개 좌우 배치, 비율 47.5:52.5 |
| 2 | SetSheetHeaderColumn, SetSheetHeaderColumnSCP 메타 컬럼 생성 | SCM_MST_SHEET_COLUMNS 메타(11행) 기반 컬럼 생성 공용 처리 사용 |
| 3 | `SCP0110_GET_MODEL_LIST`, UP_FX_GetCommonDataList 의 STRING_SPLIT | Oracle 19c 문법으로 바꿈. MSSQL 키워드 잔존 금지 |
| 4 | 저장 SP 2개의 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 구분자 파라미터 | 구분자 형식 확인 뒤 BE 저장 파라미터 정의 |
| 5 | dbo. 메타 테이블(TB_FX_*) | NSCM 메뉴, 권한 메타로 이관 |
| 6 | UsrMultiLineEditor 다건 입력 + 팝업 버튼 | 다건 입력 컴포넌트 + 팝업. 팝업 화면ID 확인 필요 |
| 7 | SpdMain_CellDoubleClick 행 더블클릭 상세 조회 | FlexGrid 행 더블클릭 이벤트로 우측 그리드 재조회 |
| 8 | spdSub 시트 잠금 확인 뒤 ChangeSheet(1070) | 편집 잠금 처리 방식 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | splitContainer1 Orientation 값 (props.csv 에 없음) |
| 2 | 조회조건 항목 배치 순서, 줄 수 |
| 3 | btnProject, btnItemId 팝업 화면ID |
| 4 | 그리드 셀 타입, 편집 가능 컬럼, 콤보 컬럼 |
| 5 | SpdMain_KeyPress, SpdSub_ComboSelChange, spdSub_EditChange, spdSub_TopChange, spdSub_ActiveSheetChanging, SpdSub_ActiveSheetChanged, SpdSub_ClipboardPasted, Dsdm_Changed, spdMainDsdm_Changed 본문 |
| 6 | EditButton 이후 처리 |
| 7 | 메뉴 위치, 권한 C/R/U/D 값 |
| 8 | FindData_Main(498) 이관 여부 |
| 9 | SaveButton:362 PersonalSettingPopup.SaveData 매칭 오류 여부 |

=== FILE: unit_test.md ===
# SCP0110 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0110-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | SCP0110 화면 열기 | 없음 | 호출 순서 CommonDataList[LineByOperation] → CommonDataList[LookupCommon] → GET_MODEL_LIST 임. 오류 없이 열림 | Form_Load, `biz:CommonData.CommonDataList` [code=LineByOperation], `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-002 | 초기화 | TC-001 | cboDivision, cboOperationGroup 목록 펼치기 | 없음 | LookupCommon 결과의 CODE, NAME 으로 콤보 항목 구성됨. 대상 콤보 확인 필요 | Form_Load, `biz:CommonData.CommonDataList` [code=LookupCommon], InitControls:174~178 |
| TC-SCP0110-003 | 초기화 | TC-001 | 화면 열기 직후 spdSub 확인 | 없음 | RefreshModelList 결과가 spdSub 에 표시됨 | Form_Load, `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_MODEL_LIST, Model List |
| TC-SCP0110-004 | 그리드 | TC-001 | spdMain 헤더 확인 | 없음 | 헤더 Div, Group ID, Group Name*, Only Stock, Operation Group* 5개 표시. PRE_KEY_VALUES 숨김 | Group Name, SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumn InitSpread:274 |
| TC-SCP0110-005 | 그리드 | TC-001 | spdSub 헤더 확인 | 없음 | 헤더 Div, Group, Model, Project Code, Project Name 5개 표시 | Model List, SCM_MST_SHEET_COLUMNS, SetSheetHeaderColumnSCP InitSpread:290 |
| TC-SCP0110-006 | 조회 | TC-001 | cboDivision 선택, FindButton 클릭 | cboDivision 값 1건 | GET_GROUP_MASTER 결과 spdMain, GET_MODEL_LIST 결과 spdSub 표시. 호출 순서 397 → 434 | FindButton, `SCP.SCP0110_GET_GROUP_MASTER`, `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_GROUP_MASTER, Group Name, Model List |
| TC-SCP0110-007 | 조회 | TC-001 | txtGroupName, cboOperationGroup 입력 후 FindButton 클릭 | 그룹명 1건, Operation Group 1건 | 조건에 맞는 그룹만 spdMain 에 표시. 파라미터 전달 방식 확인 필요 | `SCP.SCP0110_GET_GROUP_MASTER`, SP SCP0110_GET_GROUP_MASTER |
| TC-SCP0110-008 | 조회 | TC-001 | txtProject, txtItemId 에 줄바꿈으로 2건씩 입력 후 FindButton 클릭 | Project 2건, Model 2건 | 입력한 Project, Model 행만 spdSub 에 표시. 분리 규칙 확인 필요 | `SCP.SCP0110_GET_MODEL_LIST`, SP SCP0110_GET_MODEL_LIST (STRING_SPLIT 참조) |
| TC-SCP0110-009 | 조회 | TC-001 | 없는 그룹명으로 FindButton 클릭 | txtGroupName 에 미등록 값 | spdMain 0행, spdSub 0행. 오류 없음 | `SCP.SCP0110_GET_GROUP_MASTER`, `SCP.SCP0110_GET_MODEL_LIST`, Group Name, Model List |
| TC-SCP0110-010 | 조회 | GET_GROUP_MASTER 오류 응답 상태 | FindButton 클릭 | 없음 | 오류 메시지 표시, spdMain 이전 값 유지 여부 확인. 메시지 원문 확인 필요 | `SCP.SCP0110_GET_GROUP_MASTER` |
| TC-SCP0110-011 | 조회 | GET_MODEL_LIST 오류 응답 상태 | FindButton 클릭 | 없음 | 오류 메시지 표시. spdSub 처리 확인 필요 | `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-012 | 이벤트 | TC-006 결과 spdMain 1행 이상 | spdMain 행 더블클릭 | 그룹 행 1건 | FindData_Sub 가 GET_MODEL_LIST 호출, 선택 그룹의 모델이 spdSub 에 표시 | SpdMain_CellDoubleClick, `SCP.SCP0110_GET_MODEL_LIST`, Model List |
| TC-SCP0110-013 | 이벤트 | 모델 연결 없는 그룹 행 있음 | spdMain 해당 행 더블클릭 | 모델 0건 그룹 | spdSub 0행. 오류 없음 | SpdMain_CellDoubleClick, `SCP.SCP0110_GET_MODEL_LIST` |
| TC-SCP0110-014 | 저장 | TC-006 결과 spdMain 1행 이상 | EditButton 클릭, spdMain GROUP_NAME 수정, SaveButton 클릭 | GROUP_NAME 변경값 | SAVE_GROUP_MASTER → SAVE_MODEL_LIST 호출 뒤 재조회. SCP_MST_ITEM_GROUP 값 바뀜, SCM_SYS_LOG_BATCH 1행 이상 추가 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, SP SCP0110_SAVE_GROUP_MASTER, Group Name |
| TC-SCP0110-015 | 저장 | TC-006 결과 spdSub 1행 이상 | EditButton 클릭, spdSub GROUP_ID 변경, SaveButton 클릭 | GROUP_ID 다른 그룹값 | SCP_MST_ITEM_GROUP_DETAIL 의 해당 모델 GROUP_ID 바뀜. 재조회 결과 반영 | SaveButton, `SCP.SCP0110_SAVE_MODEL_LIST`, SP SCP0110_SAVE_MODEL_LIST, Model List |
| TC-SCP0110-016 | 저장 | TC-014 | spdMain GROUP_NAME 을 비우고 SaveButton 클릭 | GROUP_NAME 빈값 | 저장 차단 여부, 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, Group Name (헤더 Group Name*) |
| TC-SCP0110-017 | 저장 | SAVE_GROUP_MASTER 오류 응답 상태 | 수정 후 SaveButton 클릭 | GROUP_NAME 변경값 | 오류 메시지 표시. SAVE_MODEL_LIST 호출 여부 확인 필요 | `SCP.SCP0110_SAVE_GROUP_MASTER`, `SCP.SCP0110_SAVE_MODEL_LIST` |
| TC-SCP0110-018 | 저장 | 변경 행 없음 | SaveButton 클릭 | 없음 | 저장 SP 호출 여부, 안내 메시지 확인 필요 | SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER`, `SCP.SCP0110_SAVE_MODEL_LIST` |
| TC-SCP0110-019 | 이벤트 | TC-001 | btnProject 클릭, 팝업에서 Project 선택 | Project 1건 | 선택값이 txtProject 에 들어감 | btnProject_Click (988) |
| TC-SCP0110-020 | 이벤트 | TC-001 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | 선택값이 txtItemId 에 들어감 | btnItemId_Click (1010) |
| TC-SCP0110-021 | 이벤트 | TC-006 | spdMain 셀 선택 후 키 입력 | 영문자 1자 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdMain_KeyPress (spdMain .ctor:110), Group Name |
| TC-SCP0110-022 | 이벤트 | TC-006 | spdSub 셀 선택 후 키 입력 | 영문자 1자 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdMain_KeyPress (spdSub .ctor:114), Model List |
| TC-SCP0110-023 | 이벤트 | TC-006, EditButton 클릭 | spdSub 에 Excel 2행 붙여넣기 | ITEM_ID, GROUP_ID 2행 | AS-IS 결과와 같음. 처리 내용 확인 필요 | SpdSub_ClipboardPasted, Model List |
| TC-SCP0110-024 | 이벤트 | TC-006, EditButton 클릭 | spdSub 콤보 셀 값 변경 | 콤보 값 1건 | AS-IS 결과와 같음. 콤보 컬럼, 처리 내용 확인 필요 | SpdSub_ComboSelChange, Model List |
| TC-SCP0110-025 | 이벤트 | TC-006, EditButton 클릭 | spdSub 셀 값 입력 | 문자 1건 | AS-IS 결과와 같음. 처리 내용 확인 필요 | spdSub_EditChange, Model List |
| TC-SCP0110-026 | 이벤트 | spdSub 화면 높이보다 많은 행 | spdSub 세로 스크롤 | 없음 | AS-IS 결과와 같음. 처리 내용 확인 필요 | spdSub_TopChange |
| TC-SCP0110-027 | 이벤트 | TC-001 | spdSub 시트 전환 | 없음 | 전환 전 처리 실행. 처리 내용 확인 필요 | spdSub_ActiveSheetChanging |
| TC-SCP0110-028 | 이벤트 | TC-001 | spdSub 시트 전환 | 없음 | 전환 뒤 처리 실행. 처리 내용 확인 필요 | SpdSub_ActiveSheetChanged (InitEvent:146) |
| TC-SCP0110-029 | 이벤트 | TC-006, 시트 잠금 해제 상태 | spdSub 셀 더블클릭 | 없음 | `if(!siSub.IsLock(siSub.SheetName))` 조건 참이면 ChangeSheet 실행 | spdSub_CellDoubleClick (1070), Model List |
| TC-SCP0110-030 | 이벤트 | TC-006, 시트 잠금 상태 | spdSub 셀 더블클릭 | 없음 | ChangeSheet 실행 안 함 | spdSub_CellDoubleClick (1070) |
| TC-SCP0110-031 | 이벤트 | TC-006, EditButton 클릭 | spdSub 값 변경 | 문자 1건 | dsdm 변경 처리 실행. 처리 내용 확인 필요 | Dsdm_Changed (CreateSpread:261) |
| TC-SCP0110-032 | 이벤트 | TC-006, EditButton 클릭 | spdMain 값 변경 | 문자 1건 | dsdmMain 변경 처리 실행. 처리 내용 확인 필요 | spdMainDsdm_Changed (CreateSpread:264) |
| TC-SCP0110-033 | 이벤트 | TC-006 | spdMain 포커스 후 EditButton 클릭, spdSub 포커스 후 EditButton 클릭 | 없음 | 포커스 Spread 의 시트 정보 사용(333, 349). 이후 처리 확인 필요 | EditButton, Group Name, Model List |
| TC-SCP0110-034 | division | division 40 계정, division EE 계정 | 각 계정으로 FindButton 클릭 | 없음 | 두 division 모두 Group Name 5컬럼, Model List 5컬럼 표시. 컬럼 차이 없음 | Group Name, Model List, SCM_MST_SHEET_COLUMNS |
| TC-SCP0110-035 | division | division 82 계정 | 화면 열기 | 없음 | LineByOperation 콤보 목록이 division 82 기준으로 구성됨. 필터 조건 확인 필요 | `biz:CommonData.CommonDataList` [code=LineByOperation], DefineProperty:152 |
| TC-SCP0110-036 | 권한 | 조회 권한만 있는 그룹 계정 | 화면 열기, SaveButton 확인 | 없음 | SaveButton 비활성 여부 확인. TB_FX_GroupMenuAuth 4행 값 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, `SCP.SCP0110_SAVE_GROUP_MASTER` |

- 근거 열 확인: 핸들러 14종(Form_Load, SpdMain_CellDoubleClick, SpdMain_KeyPress, btnProject_Click, btnItemId_Click, spdSub_ActiveSheetChanging, spdSub_CellDoubleClick, SpdSub_ComboSelChange, spdSub_EditChange, spdSub_TopChange, SpdSub_ClipboardPasted, SpdSub_ActiveSheetChanged, Dsdm_Changed, spdMainDsdm_Changed), 엔드포인트 5개, 시트 2개(Group Name, Model List)
- FindData_Main(498)은 진입점 미연결이라 케이스 없음. 주석 처리 호출 0건
