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
