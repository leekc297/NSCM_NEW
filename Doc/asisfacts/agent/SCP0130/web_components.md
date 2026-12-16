# SCP0130 화면 컴포넌트

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | ComboBox 단일 선택 | 라벨에 * 표시, 필수 여부 확인 필요 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | MultiSelect | SelectedIndexChanged 연결 |
| clbSite | UsrCheckedList | "Plant Site" | MultiSelect | |
| clbChildMaterial | UsrCheckedList2 | "Child Material", 시트 전환 시 "Material" | MultiSelect | 라벨 변경 CS:1477, 1493 |
| txtItemId | UsrMultiLineEditor | "Parent Model" | 여러 줄 입력 | btnItemId_Click 이 값을 채움 |
| btnItemId | UsrButton | "layoutControlItem1" | 버튼 | 시트 전환 시 Visible true/false |
| datePicker | UsrDatePicker | "From Date" | InputDate | ValueChanged 연결 |
| cboValid | UsrComboBox | "Valid" | ComboBox | CommonData.YesOrNo 바인딩 |
| usrButton1 | UsrButton | 없음 | 미정 | parent 없음, 용도 확인 필요 |
| pnlCondition | UsrConditionPanel | 없음 | 조회조건 패널 | PanelType.HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 조회조건 레이아웃 | |
| spdMain | FpSpread | 없음 | FlexGrid + 시트 탭 2개 | 시트 2개 |

## 2. 화면 배치

SplitContainer 없음. 상하 2단 구성임.

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | pnlCondition | Top | 1415 x 75 | 11.6% |
| 하단 Grid | spdMain | Fill | 1415 x 574 | 88.4% |

- 비율 계산: 75 / (75 + 574), 574 / (75 + 574).
- 조회조건 항목 높이 29, 빈 공간 높이 58 임. 항목별 행, 열 위치는 Location 값이 없어 확인 필요.

| 항목 | 컨트롤 | Size |
|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 |
| lblPlanGroup | clbPlanGroup | 250 x 29 |
| lblSite | clbSite | 270 x 29 |
| lblChildMaterial | clbChildMaterial | 270 x 29 |
| lblItemId | txtItemId | 270 x 29 |
| lblItemIdButton | btnItemId | 39 x 29 |
| layDate | datePicker | 180 x 29 |
| lblValid | cboValid | 180 x 29 |

## 3. 시트별 Grid 컬럼

컬럼 출처는 메타(SCM_MST_SHEET_COLUMNS)이고 코드 하드코딩 컬럼 없음. 14개 division 에서 표시 컬럼 같음. 표는 컬럼명 순이며 화면 표시 순서는 메타 원본 확인 필요.

### 3-1. Virtual Bom (14컬럼)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| ITEM_ID | Parent Item* | META | 기본 |
| ITEM_ID_CHILD | Child Item* | META | 기본 |
| TO_EXPC_QTY | Consume Qty* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

### 3-2. Scheduled Reciept Information (13컬럼)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| ITEM_ID_CHILD | Item* | META | 기본 |
| TO_EXPC_QTY | Qty* | META | 기본 |
| TO_YYYYMMDD | Arrival Date* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Scheduled Reciept Information | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Virtual Bom | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

- PRE_KEY_VALUES 가 메타 기본 표시로 잡힘. 화면 숨김 처리 여부 확인 필요.
- 헤더 스타일: ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red (DS:103~106).

## 4. 시트 연결 규칙

| 순서 | 위치 | 처리 |
|---:|---|---|
| 1 | CreateSpread:393, 394 | AddSheet "Virtual BOM", "Scheduled Reciept Information" |
| 2 | InitSpread:413, 424, 433 | 시트 이름별 InitSheet, SetSheetHeaderColumnSCP 로 메타 컬럼 생성 |
| 3 | InitSpread:444 | 초기 활성 시트 "Virtual BOM" |
| 4 | spdSub_ActiveSheetChanging | 시트 전환 전 처리, 본문 미추출 |
| 5 | SpdMain_ActiveSheetChanged | GetSearchInfo:245 호출, btnItemId 표시, lblChildMaterial 라벨 변경 |
| 6 | FindData_Main:578, 586 | _sActiveSheetName 기준 ChangeSheet 후 619 줄 SP 호출 |

- 연결 규칙: 2개 시트 META+코드연결.
- 두 시트 공통 키 컬럼: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID_CHILD.
- SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION 이 SCP_OPMZ_VIRTUAL_BOM 도 읽음. 시트 간 행 선택 연동은 코드에서 확인 못 함, 확인 필요.
- 메타 시트명 "Virtual Bom", 코드 시트명 "Virtual BOM" 대소문자 다름.
