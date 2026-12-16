# SCP0130 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0130 |
| 화면명 | Scheduled Reciept Information (프로젝트명 기준) |
| 폼 Text | "Integration PSI" (Designer.cs:698) |
| 클래스 | SCP0130_ScheduledRecieptInformation |
| 메뉴 위치 | 확인 필요 |
| 시트 | Virtual Bom, Scheduled Reciept Information |
| 컨트롤 | 29개 (controls.csv) |

## 2. 화면 레이아웃

props.csv 에 SplitContainer 0건임. Dock 2단(Top + Fill) 구성임.

```
SCP0130 (this, Text "Integration PSI")
│
├─ pnlCondition ─ UsrConditionPanel, Dock Top, 1415 x 75, 높이 11.6%, PanelType.HidePanel
│   └─ usrLayoutControl2 ─ Dock Fill, 1415 x 75
│       └─ layoutControlGroup2 ─ 1415 x 78 (controls.csv parent 공란)
│           ┌──────────────────────────────────────────────────────────────────────────┐
│           │ Division* [cboDivision]  Plan Group [clbPlanGroup]  Plant Site [clbSite]  │
│           │ Child Material [clbChildMaterial]  Parent Model [txtItemId][btnItemId]    │
│           │ From Date [datePicker]  Valid [cboValid]                                  │
│           │ emptySpaceItem1, 3, 4, 5, 6 (높이 58), emptySpaceItem7, 8 (높이 29)       │
│           └──────────────────────────────────────────────────────────────────────────┘
│           항목 행, 열 위치는 Location 값 없음. 확인 필요
│
├─ spdMain ─ FpSpread, Dock Fill, 1415 x 574, 높이 88.4%
│   ├─ 탭 1 "Virtual BOM" (메타 Virtual Bom, 초기 활성 InitSpread:444)
│   └─ 탭 2 "Scheduled Reciept Information"
│   (spdMain_Sheet1 = Designer 기본 SheetView, parent 공란)
│
└─ usrButton1 ─ UsrButton, 75 x 23, parent 없음. 배치 위치 확인 필요
```

- 비율 계산: 75 / (75 + 574) = 11.6%, 574 / (75 + 574) = 88.4%.

| 영역 | 컨트롤 | 비고 |
|---|---|---|
| 조회조건 | pnlCondition, usrLayoutControl2, cboDivision, clbPlanGroup, clbSite, clbChildMaterial, txtItemId, btnItemId, datePicker, cboValid | 항목 높이 29 |
| 버튼 | FindButton, SaveButton, EditButton | 프레임워크 공통 버튼 메서드. 화면 배치 확인 필요 |
| 그리드 | spdMain, spdMain_Sheet1 | 시트 2개 |
| 팝업 | btnItemId_Click | 팝업 호출 여부 확인 필요 |

| LayoutControlItem | 연결 컨트롤 | Size |
|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 |
| lblPlanGroup | clbPlanGroup | 250 x 29 |
| lblSite | clbSite | 270 x 29 |
| lblChildMaterial | clbChildMaterial | 270 x 29 |
| lblItemId | txtItemId | 270 x 29 |
| lblItemIdButton | btnItemId | 39 x 29 |
| layDate | datePicker | 180 x 29 |
| lblValid | cboValid | 180 x 29 |

## 3. 컨트롤 명세

라벨 열은 연결 LayoutControlItem 의 props.csv Text 원문임.

| 컨트롤명 | 타입 | 라벨 | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| pnlCondition | UsrConditionPanel | 없음 | PanelType.HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당 없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | 라벨 * 표시. 검증 코드 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | ComboBox 단일 선택 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 확인 필요 | 아님 | SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | MultiSelect |
| clbSite | UsrCheckedList | "Plant Site" | 확인 필요 | 아님 | 없음 | MultiSelect |
| clbChildMaterial | UsrCheckedList2 | "Child Material" | 확인 필요. 시트 전환 시 라벨 "Material" (1493) | 아님 | 없음 | MultiSelect, 라벨 시트별 변경 |
| txtItemId | UsrMultiLineEditor | "Parent Model" | 확인 필요 | 아님 | 없음 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" | Visible 시트별 true(1473), false(1488) | 해당 없음 | Click → btnItemId_Click | 버튼, 시트별 표시 |
| datePicker | UsrDatePicker | "From Date" | 확인 필요 | 아님 | ValueChanged → DatePicker_ValueChanged | InputDate |
| cboValid | UsrComboBox | "Valid" | biz:CommonData.YesOrNo 목록. 선택값 확인 필요 | 아님 | 없음 | ComboBox |
| usrButton1 | UsrButton | 없음 | 확인 필요 | 해당 없음 | 없음 | 용도 확인 필요 |
| spdMain | FpSpread | 없음 | 활성 시트 "Virtual BOM" | 해당 없음 | TopChange, CellClick, CellDoubleClick, ClipboardPasted, ActiveSheetChanged, ActiveSheetChanging | Wijmo FlexGrid + 탭 2개 |
| spdMain_Sheet1 | SheetView | 없음 | Designer 기본 시트 | 해당 없음 | 없음 | CreateSpread:393~394 시트와 관계 확인 필요 |

- lblItemIdButton 라벨 "layoutControlItem1" 의 화면 표시 여부 확인 필요 (Designer.cs:516).

## 4. 그리드 명세

- 출처: SCM_MST_SHEET_COLUMNS 메타. 코드 추가 컬럼 0건.
- 표 순서는 grid_effective.csv 순서임. 화면 표시 순서 확인 필요.
- 타입 열: CELL_CONTROL_OBJECT_TYPE_CODE 값이 Fact Pack 에 없음. 확인 필요.
- 편집 열: 편집 잠금 코드 Fact Pack 에 없음. 확인 필요.
- 헤더 스타일: ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red (Designer.cs:103~106).

### 4-1. Virtual Bom (14컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID | Parent Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID_CHILD | Child Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본. 화면 숨김 여부 확인 필요 | 확인 필요 |
| TO_EXPC_QTY | Consume Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TO_YYYYMMDD | Valid To* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

### 4-2. Scheduled Reciept Information (13컬럼)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CREATED_BY | Create By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| CREATION_DATE | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| DIVISION_ID | Division* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| ITEM_ID_CHILD | Item* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| LAST_UPDATED_BY | Last Update By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| OPMZ_PLAN_GR_ID | Plan Group* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PLANT_SITE_ID | Plant Site* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 14개 division 기본. 화면 숨김 여부 확인 필요 | 확인 필요 |
| TO_EXPC_QTY | Qty* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| TO_YYYYMMDD | Arrival Date* | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| VALUE_DESCRIPTION | Description | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- 14개 division: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC. 표시 컬럼 수 차이 없음.

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| this.Load | `Form_Load` | InitControls:193 YesOrNo 바인딩, InitSpread:444 활성 시트 지정 | `biz:CommonData.YesOrNo` | cboValid 목록, Virtual BOM 탭 활성 |
| spdMain.ActiveSheetChanging | `spdSub_ActiveSheetChanging` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | GetSearchInfo:245 호출, btnItemId.Visible 변경, lblChildMaterial.Text 변경 | `SCP.SCP0130_GET_SEARCH_INFO` | 조회조건 목록, btnItemId 표시, 라벨 "Child Material" 또는 "Material" |
| FindButton | FindData_Main | _sActiveSheetName 기준 ChangeSheet(578, 586), GetCheckedListValue 4회, 619 줄 SP 호출 | `SCP.SCP0130_GET_VIRTUAL_BOM`, `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | 활성 시트 grid |
| SaveButton | SaveData | 952 줄, 1223 줄 SP 호출 뒤 FindData_Main | `SCP.SCP0130_SVAE_VIRTUAL_BOM`, `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | 저장 뒤 재조회 |
| EditButton | EditButton | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex):537 | 없음 | 확인 필요 |
| cboDivision.SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | 본문 미추출 | 없음 | 확인 필요 |
| clbPlanGroup.SelectedIndexChanged | `CboPlanGroup_SelectedIndexChanged` | 본문 미추출 | 없음 | 확인 필요 |
| btnItemId.Click | `btnItemId_Click` | txtItemId.Text = itemId (1462) | 없음 | txtItemId 값 |
| datePicker.ValueChanged | `DatePicker_ValueChanged` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.TopChange | `SpdMain_TopChange` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.CellClick | `spdMain_CellClick` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.CellDoubleClick | `SpdMain_CellDoubleClick` | 본문 미추출 | 없음 | 확인 필요 |
| spdMain.ClipboardPasted | `SpdMain_ClipboardPasted` | dtPlanGroup NAME 일치 행 CODE 읽음 (1435) | 없음 | Plan Group 셀 코드 값 |

- 엔드포인트 이름은 업무분석서 §5 와 같음.

## 6. 검증·메시지

| No | 항목 | 내용 |
|---:|---|---|
| 1 | 조회조건 필수 | Division 라벨 "Division*". 검증 코드, 메시지 원문 Fact Pack 에 없음. 확인 필요 |
| 2 | grid 필수 | 헤더 * 컬럼 Virtual Bom 7개, Scheduled Reciept Information 6개. 저장 전 검증 코드 확인 필요 |
| 3 | 메시지 원문 | Fact Pack 추출 0건. 확인 필요 |

## 7. 권한

| 메타 테이블 | 화면ID 행 수 | C/R/U/D |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 미확인 |
| TB_FX_ProgramInfo | 1 | 미확인 |
| TB_FX_MenuItemInfo | 1 | 미확인 |
| TB_FX_Favorite | 1 | 미확인 |

- 코드 버튼 메서드: FindButton, SaveButton, EditButton. 삭제 버튼 메서드 없음.

## 8. To-Be 전환 메모

| No | AS-IS | To-Be |
|---:|---|---|
| 1 | spdMain FpSpread 시트 2개 | Wijmo FlexGrid + 탭 2개. 초기 탭 Virtual BOM |
| 2 | SetSheetHeaderColumnSCP (InitSpread:433, SetSpreadInit:462) 메타 컬럼 생성 | SCM_MST_SHEET_COLUMNS 메타 27행 기준 컬럼 생성 |
| 3 | 코드 시트명 "Virtual BOM", 메타 시트명 "Virtual Bom" | Oracle 문자열 비교는 대소문자 구분함. 메타 조회 키 대소문자 처리 결정 필요 |
| 4 | UsrCheckedList, UsrCheckedList2 | MultiSelect. 전달 값 CODE |
| 5 | SpdMain_ClipboardPasted NAME → CODE 변환 | FlexGrid 붙여넣기 이벤트에서 FE 가 변환함 |
| 6 | 조회 SP 2개 STRING_SPLIT 참조 | MSSQL 함수임. Oracle 변환 대상 |
| 7 | 저장 SP 2개 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | Oracle 함수 존재 여부 확인 필요 |
| 8 | SCP0130_SVAE_VIRTUAL_BOM MERGE 문 | Oracle MERGE 문법으로 변환 |
| 9 | SP명 철자 SVAE, RECIEPT | BE API 이름 유지 여부 결정 필요 |
| 10 | PRE_KEY_VALUES 기본 표시 | 숨김 처리 여부 결정 필요 |
| 11 | btnItemId, lblChildMaterial 시트별 변경 | 탭 전환 이벤트에서 버튼 표시, 라벨 변경 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메뉴 위치, 표시명 |
| 2 | 조회조건 항목 행, 열 위치 |
| 3 | usrButton1 배치 위치, 용도 |
| 4 | spdMain_Sheet1 과 CreateSpread 시트 관계 |
| 5 | grid 컬럼 표시 순서, 셀 타입, 편집 가능 여부 |
| 6 | SpdMain_ActiveSheetChanged 분기별 시트 대응 |
| 7 | 핸들러 7개 본문 (ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged, SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, spdSub_ActiveSheetChanging, DatePicker_ValueChanged) |
| 8 | btnItemId_Click itemId 출처 |
| 9 | 저장 SP 2개 호출 조건 |
| 10 | TB_FX_GroupMenuAuth 3행 권한 값 |
