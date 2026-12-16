# SCP0022 화면 구성요소 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 조회조건 패널 | Dock Top, 높이 48, UsrPanelType HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 조회조건 레이아웃 | 화면 표시 라벨 아님 |
| cboDivision | UsrCombo | "Division*" | 단일 선택 콤보 | 필수 표시(*), SelectedIndexChanged 이벤트 있음 |
| clbPlantSite | UsrCheckedList | "Plant Site" | 다중 선택 콤보 | 값 = CODE (GetCheckedListValue) |
| txtItemId | UsrMultiLineEditor | "Material" | 여러 줄 입력 | |
| btnItemId | UsrButton | 없음 | 팝업 호출 버튼 | Click → btnItemId_Click, 결과를 txtItemId 에 넣음 |
| usrButton1 | UsrButton | 없음 | 확인 필요 | 부모 없음, Size 75x23 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 여백 | 폭 485 |
| splitContainer1 | SplitContainer | 없음 | 상하 분할 레이아웃 | Orientation Horizontal |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | 시트 1개 (Formation) |
| spdExcept | FpSpread | 없음 | 탭 + Wijmo FlexGrid 2개 | 시트 2개 (Formation Except, Formation Except LT) |

- 조회조건 항목 크기: Division 200, Plant Site 186, Material 150, 버튼 43, 여백 485. 좌우 배치 순서 미추출

## 2. 화면 배치

| 영역 | 근거 | 크기 | 비율 |
|---|---|---|---:|
| 조회조건 | usrConditionPanel1 Dock Top | 1084 x 48 | 고정 |
| 상단 Grid (spdMain) | splitContainer1.Panel1, SplitterDistance 409 | 1084 x 409 | 74% |
| 하단 Grid (spdExcept) | splitContainer1.Panel2 | 1084 x 141 | 26% |

- splitContainer1 Orientation Horizontal 이므로 상/하 분할임. 전체 높이 554 중 상단 409, 하단 141, 나머지 4 는 분할선임
- 비율 계산: 409 / (409 + 141) = 74.4%

## 3. 시트별 Grid 컬럼

기준: grid_effective.csv. Division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 결과 같음. 코드 하드코딩 컬럼 0건. 라벨은 메타 원문 그대로임.

### 3-1. Formation (spdMain, 메타 16행, 표시 15)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | DIVISION_ID | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 숨김 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | ITEM_ID | Material | 기본 |
| 5 | NICK_NAME | Nick Name | 기본 |
| 6 | SHIPMENT_PIC_USER | Model PIC | 기본 |
| 7 | LT_FORMATION | Foramtion L/T (Days) | 기본 |
| 8 | ADD_LT_FORMATION | Formation Add L/T (Days) | 기본 |
| 9 | FORMATION_YIELD | Formation Yield(%) | 기본 |
| 10 | CHAR_YIELD | Characteristic Yield(%) | 기본 |
| 11 | SSP_MODIFY_YIELD | User Modify Yield(%) | 기본 |
| 12 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | 기본 |
| 13 | CREATED_BY | Created By | 기본 |
| 14 | CREATION_DATE | Creation Date | 기본 |
| 15 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 16 | LAST_UPDATE_DATE | Last Update Date | 기본 |

### 3-2. Formation Except (spdExcept 탭 1, 메타 20행, 표시 14)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | division_id | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 숨김 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | item_id | Material | 기본 |
| 5 | nick_name | Nick Name | 기본 |
| 6 | formation_start_date | Start Date* | 기본 |
| 7 | formation_end_date | End Date* | 기본 |
| 8 | formation_yield | Formation Yield(%)* | 기본 |
| 9 | CHAR_YIELD | Characteristic Yield(%)* | 기본 |
| 10 | FORMATION_TOTAL_YIELD | Formation Total Yield(%) | 기본 |
| 11 | except_comment | Comment | 기본 |
| 12 | created_by | Created By | 기본 |
| 13 | creation_date | Creation Date | 기본 |
| 14 | last_updated_by | Last Updated By | 기본 |
| 15 | last_update_date | Last Update Date | 기본 |
| 16 | ORG_DIVISION_ID | ORG_DIVISION_ID | 숨김 |
| 17 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | 숨김 |
| 18 | ORG_ITEM_ID | ORG_ITEM_ID | 숨김 |
| 19 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | 숨김 |
| 20 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | 숨김 |

### 3-3. Formation Except LT (spdExcept 탭 2, 메타 19행, 표시 19)

| No | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | DIVISION_ID | Division | 기본 |
| 2 | plant_site_id | PLANT_SITE_ID | 기본 |
| 3 | plant_site_name | Plant Site | 기본 |
| 4 | ITEM_ID | Material | 기본 |
| 5 | NICK_NAME | Nick Name | 기본 |
| 6 | formation_start_date | Start Date* | 기본 |
| 7 | formation_end_date | End Date* | 기본 |
| 8 | LT_FORMATION | Foramtion L/T (Days)* | 기본 |
| 9 | ADD_LT_FORMATION | Formation Add L/T (Days) | 기본 |
| 10 | except_comment | Comment | 기본 |
| 11 | created_by | Created By | 기본 |
| 12 | creation_date | Creation Date | 기본 |
| 13 | last_updated_by | Last Updated By | 기본 |
| 14 | last_update_date | Last Update Date | 기본 |
| 15 | ORG_DIVISION_ID | ORG_DIVISION_ID | 기본 |
| 16 | ORG_PLANT_SITE_ID | ORG_PLANT_SITE_ID | 기본 |
| 17 | ORG_ITEM_ID | ORG_ITEM_ID | 기본 |
| 18 | ORG_FORMATION_START_DATE | ORG_FORMATION_START_DATE | 기본 |
| 19 | ORG_FORMATION_END_DATE | ORG_FORMATION_END_DATE | 기본 |

- 표 컬럼 순서는 grid_effective.csv 행 순서와 다르게 업무 묶음으로 정리함. 메타 COLUMN 순서값은 Fact Pack 에 없음. 확인 필요
- Except LT 의 plant_site_id, ORG_* 5컬럼은 메타상 기본 표시임. Formation Except 는 같은 컬럼이 숨김. AS-IS 실행 화면 대조 필요
- 라벨 "Foramtion L/T (Days)" 철자는 메타 원문임
- 헤더 스타일: Designer.cs 392~395, 443~446 줄 HorizontalAlignment General, VerticalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced

## 4. 시트 연결 규칙

| 시트 | Spread | 연결 규칙 | 메타 생성 | 코드 사용 줄 |
|---|---|---|---|---|
| Formation | spdMain | META+코드연결 | InitSpread:304 | CreateSpread:272~273, EditButton:722 |
| Formation Except | spdExcept | META+코드연결 | InitSpread:320 | CreateSpread:276, 279, 282, 288, FindButton:651~652, 665~666, EditButton:736 |
| Formation Except LT | spdExcept | META+코드연결 | InitSpread:335 | CreateSpread:277, 280, 285, FindButton:658~659, EditButton:745 |

- 하단 두 시트는 spdExcept 한 Spread 의 탭임. 탭 전환 이벤트 SpdExcept_ActiveSheetChanging(371), SpdExcept_ActiveSheetChanged(370)
- 활성 탭 이름은 `_sActiveSheetName` 변수로 관리함 (EditButton 736, 745줄 조건)
