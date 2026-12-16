# SCP0030 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | LayoutControlItem | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|
| clbDivision | UsrCheckedList | "Division" | layoutControlItem4 | Wijmo MultiSelect | SelectedIndexChanged 이벤트 있음 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | lCI_Plan_group | Wijmo MultiSelect | |
| clbFromSite | UsrCheckedList | "From Site" | layoutControlItem7 | Wijmo MultiSelect | |
| clbToSite | UsrCheckedList | "To Site" | layoutControlItem2 | Wijmo MultiSelect | |
| clbTransMode | UsrCheckedList | "Trans Mode" | layoutControlItem6 | Wijmo MultiSelect | 데이터 소스 dtTransMode 연결 확인 필요 |
| clbIncoterms | UsrCheckedList | "Incoterms" | layoutControlItem8 | Wijmo MultiSelect | 데이터 소스 dtIncoterms 연결 확인 필요 |
| cboValidYN | UsrCombo | "BOD Item Valid" | layoutControlItem3 | Wijmo ComboBox | 데이터 소스 dtValidYN 연결 확인 필요 |
| txtItemId | UsrMultiLineEditor | "Model" | layoutControlItem1 | 여러 줄 입력 텍스트 | btnItemId_Click 이 값 채움 |
| btnItemId | UsrButton | "layoutControlItem4" (항목 Text 원문) | layoutControlItem5 | 버튼 | 라벨 표시 여부 확인 필요 |
| txtNickName | TextBox | "Nick Name" | layoutControlItem13 | 텍스트 입력 | |
| spdMain | FpSpread | 없음 | 없음 | Wijmo FlexGrid + 시트 탭 | 시트 2개 |

- 조회 조건 컨테이너: usrConditionPanel1 (UsrPanelType HidePanel) 안 usrLayoutControl2 (1168x69)
- 빈 칸: emptySpaceItem1 480x25, emptySpaceItem3 273x28
- usrLayoutControl1 (657x184) 부모 미확인

## 2. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 비율 |
|---|---|---|---|---:|
| 상 | usrConditionPanel1 | Top | 1168x69 | 11.7% |
| 하 | spdMain | Fill | 1168x523 | 88.3% |

- props.csv 에 SplitContainer 0건. 상/하 구성은 Dock Top + Dock Fill 임
- 비율은 높이 69 : 523 (합계 592) 기준 계산값임
- 좌/우 분할 없음

## 3. 시트별 Grid 컬럼

구성: 메타(SCM_MST_SHEET_COLUMNS, PROGRAM_ID SCP0030) + 코드 표시 변경(헤더 정렬 General, NoteIndicatorColor Red). 코드 하드코딩 컬럼 0건.

### 3-1. BOD ITEM

메타 37행, 표시 32개, 숨김 5개. division 14개 동일함. 헤더 행 1 (InitSpread:384).

| 번호 | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | BOD_ID | BOD_ID | 기본 |
| 2 | BOD_ITEM_VALID | BOD Item Valid | 기본 |
| 3 | BOD_VALID | BOD Valid | 기본 |
| 4 | CREATED_BY | Created By | 기본 |
| 5 | CREATION_DATE | Creation Date | 기본 |
| 6 | CUSTOMER | Customer | 기본 |
| 7 | DAYS_FRI | Fri | 기본 |
| 8 | DAYS_MON | Mon | 기본 |
| 9 | DAYS_SAT | Sat | 기본 |
| 10 | DAYS_SUN | Sun | 기본 |
| 11 | DAYS_THU | Thu | 기본 |
| 12 | DAYS_TUE | Tue | 기본 |
| 13 | DAYS_WED | Wed | 기본 |
| 14 | DIVISION_ID | Division | 기본 |
| 15 | FROM_CITY | From City | 기본 |
| 16 | FROM_SITE_CODE | From Site | 기본 |
| 17 | FROM_YYYYMMDD | FROM* | 기본 |
| 18 | INCOTERMS | Incoterms | 기본 |
| 19 | ITEM_ID | Model | 기본 |
| 20 | LAST_UPDATE_DATE | Last Update Date | 기본 |
| 21 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 22 | LEAD_TIME | Lead Time | 기본 |
| 23 | MERGE_DATE | MERGE_DATE | 숨김 |
| 24 | NICK_NAME | Nick Name | 기본 |
| 25 | OPMZ_PLAN_GR_NAME | Plan Group | 기본 |
| 26 | ORG_FROM_YYYYMMDD | ORG_FROM_YYYYMMDD | 숨김 |
| 27 | ORG_TO_YYYYMMDD | ORG_TO_YYYYMMDD | 숨김 |
| 28 | PRIORITY | Priority | 기본 |
| 29 | RANK | RANK | 숨김 |
| 30 | ROUTE_ID | Route Id | 기본 |
| 31 | ROUTE_VALID | Route Valid | 기본 |
| 32 | SAFETY_STOCK | Safety Stock | 기본 |
| 33 | SEQ | SEQ | 숨김 |
| 34 | TO_CITY | To City | 기본 |
| 35 | TO_SITE_CODE | To Site | 기본 |
| 36 | TO_YYYYMMDD | TO* | 기본 |
| 37 | TRANSPORT_MODE | Trans Mode | 기본 |

- 컬럼 순서는 grid_effective.csv 정렬(컬럼명순)임. 화면 표시 순서는 메타 정렬 컬럼 기준이며 미확인

### 3-2. Excluded Item

메타 14행, 표시 14개, 숨김 0개. division 14개 동일함. 헤더 행 2 (InitSpread:399).

| 번호 | 컬럼 | 라벨 | 표시 |
|---:|---|---|---|
| 1 | BOD_EX_FROM_YYYYMMDD | From* | 기본 |
| 2 | BOD_EX_TO_YYYYMMDD | To* | 기본 |
| 3 | BOD_ID | BOD ID* | 기본 |
| 4 | DIVISION_ID | Division* | 기본 |
| 5 | FROM_SITE_NAME | From Site | 기본 |
| 6 | INCOTERMS | Incoterms | 기본 |
| 7 | ITEM_ID | Model* | 기본 |
| 8 | LAST_UPDATE_DATE | Last Update Date | 기본 |
| 9 | LAST_UPDATED_BY | Last Updated By | 기본 |
| 10 | OPMZ_PLAN_GR_NAME | Plan Group | 기본 |
| 11 | PRE_KEY_VALUES | PRE_KEY_VALUES | 기본 |
| 12 | TO_SITE_NAME | To Site | 기본 |
| 13 | TRANSPORT_MODE | Trans Mode | 기본 |
| 14 | VALID_YN | Valid | 기본 |

- PRE_KEY_VALUES 가 표시 컬럼(VISIBLE_FLAG Y)으로 등록됨. 저장 키 보관용 여부 확인 필요

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 시트 키 | AddSheet 인자 | 조회 SP | 저장 SP | 변경 감지 |
|---|---|---|---|---|---|---|
| BOD ITEM | META+코드연결 | SpdSheet.shtMain | 1, 1, 35 | SCP0030_GET_BOD_ITEM | SCP0030_SAVE_BOD_ITEM | dsdm.Changed |
| Excluded Item | META+코드연결 | SpdSheet.shtExcluded | 2, 1, 60 | SCP0030_GET_BOD_EXCLUDED_ITEM | SCP0030_SAVE_BOD_EXCLUDED_ITEM | dsdmExcept.Changed |

- 시트 전환 이벤트 3개: ActiveSheetChanging, ActiveSheetChanged, SheetTabClick
- EditButton:606 이 활성 시트 인덱스로 시트 정보를 가져옴
