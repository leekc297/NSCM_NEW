# SCP0133 웹 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 라벨 줄 | 크기 | TO-BE 후보 |
|---|---|---|---:|---|---|
| cboDivision | UsrCombo | "Division*" | 410 | 181x20 | Wijmo ComboBox, 필수 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | 652 | 181x21 | Wijmo MultiSelect |
| clbSite | UsrCheckedList | "SCM Site" | 706 | 194x21 | Wijmo MultiSelect |
| cboStage | UsrComboBox | "Stage" | 467 | 79x20 | Wijmo ComboBox |
| clbWarehouse | UsrCheckedList2 | "Name" | 524 | 191x21 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" | 483 | 63x20 | Wijmo ComboBox, YesOrNo |
| dCalendar | UsrDateRangePicker3 | "Period*" | 499 | 210x22 | 기간 입력(시작, 끝), 필수 |
| txtItemId | UsrMultiLineEditor | "Model" | 539 | 154x21 | 여러 줄 입력 |
| btnItemId | UsrButton | "layoutControlItem1" | 554 | 33x25 | 모델 선택 팝업 버튼, 초기 숨김 |
| usrButton1 | UsrButton | 없음 | 없음 | 75x23 | 부모 없음, 표시 여부 확인 필요 |
| spdMain | FpSpread | 없음 | 없음 | 1415x574 | Wijmo FlexGrid + 시트 탭 2개 |
| pnlCondition | UsrConditionPanel | 없음 | 없음 | 1415x75 | 조회조건 영역, 접기 가능(HidePanel) |

- lblItemIdButton 라벨 원문 "layoutControlItem1" 은 기본 이름이 남은 값이며 화면 표시 여부 확인 필요
- 라벨 칸 폭: lblCombo1 250, lblPlanGroup 250, lblSite 500, lblWarehouse 250, lblStage 130, lblValid 110, lblPeriod 260, lblItemId 213, lblItemIdButton 37. 행, 열 위치는 Fact Pack 에 없음

## 2. 화면 배치
| 영역 | 컨트롤 | Dock | 크기 | 비율 |
|---|---|---|---|---:|
| 상 | pnlCondition > usrLayoutControl2 | Top > Fill | 1415x75 | 11.6% |
| 하 | spdMain | Fill | 1415x574 | 88.4% |

- props.csv 에 SplitContainer 없음. 상하 2단, 좌우 분할 없음
- 비율 = 75 : 574 (합 649)

## 3. 시트별 Grid 컬럼 (grid_effective 기준)
### 3-1. Warehouse Capacity (META+코드연결, 15컬럼)
| 컬럼 | 라벨 원문 | 필수 표시(*) | 표시 division |
|---|---|---|---|
| DIVISION_ID | Division* | Y | 14개 |
| OPMZ_PLAN_GR_ID | Plan Group* | Y | 14개 |
| SCM_SITE_ID | Site* | Y | 14개 |
| STAGE | Stage* | Y | 14개 |
| WH_NM | Warehouse Name* | Y | 14개 |
| MAX_CAPA | Max Capa* | Y | 14개 |
| FROM_YYYYMMDD | Valid From* | Y | 14개 |
| TO_YYYYMMDD | Valid To* | Y | 14개 |
| VALID_YN | Valid | N | 14개 |
| VALUE_DESCRIPTION | Description | N | 14개 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | N | 14개 |
| CREATED_BY | Create By | N | 14개 |
| CREATION_DATE | Creation Date | N | 14개 |
| LAST_UPDATED_BY | Last Update By | N | 14개 |
| LAST_UPDATE_DATE | Last Update Date | N | 14개 |

### 3-2. Warehouse Item Mapping (META+코드연결, 16컬럼)
| 컬럼 | 라벨 원문 | 필수 표시(*) | 표시 division |
|---|---|---|---|
| DIVISION_ID | Division* | Y | 14개 |
| OPMZ_PLAN_GR_ID | Plan Group* | Y | 14개 |
| SCM_SITE_ID | Site | N | 14개 |
| STAGE | Stage* | Y | 14개 |
| WH_NM | Warehouse Name* | Y | 14개 |
| ITEM_ID | Model* | Y | 14개 |
| STOR_PER | Storage Per* | Y | 14개 |
| STOR_LOC | Storage Loc | N | 14개 |
| STOR_LOC_NAME | Storage Loc | N | 81_UC 만 표시(코드 522/526줄) |
| VALID_YN | Valid | N | 14개 |
| VALUE_DESCRIPTION | Description | N | 14개 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | N | 14개 |
| CREATED_BY | Create By | N | 14개 |
| CREATION_DATE | Creation Date | N | 14개 |
| LAST_UPDATED_BY | Last Update By | N | 14개 |
| LAST_UPDATE_DATE | Last Update Date | N | 14개 |

- 컬럼 순서는 SCM_MST_SHEET_COLUMNS 정렬 값이 Fact Pack 에 없어 확인 필요
- 메타 규칙: 2개 시트 31행 전부 필수+기본, 선택 0
- STOR_LOC, STOR_LOC_NAME 라벨이 "Storage Loc" 으로 같음
- PRE_KEY_VALUES 는 메타상 표시 컬럼임. 실화면 표시 여부 확인 필요
- Warehouse Item Mapping 의 Site 만 * 없음, Warehouse Capacity 의 Site* 와 다름

### 3-3. division별 표시 컬럼 수
| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Warehouse Capacity | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Warehouse Item Mapping (grid_effective) | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |
| Warehouse Item Mapping (코드 526줄 반영) | 15 | 15 | 15 | 15 | 15 | 15 | 16 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

- grid_effective 는 IndexOf 분기를 평가하지 않아 16 으로 집계함. 실행 확인 필요

## 4. 시트 연결 규칙
| 항목 | 내용 |
|---|---|
| 시트 관계 | spdMain 1개에 탭 2개. 마스터-디테일 연결 없음 |
| 첫 활성 시트 | Warehouse Capacity (InitSpread:462) |
| 조회 | FindData_Main 이 활성 시트만 조회함(603, 610줄 분기) |
| 시트 전환 | ActiveSheetChanged 에서 GetSearchInfo 재호출, btnItemId 표시 전환(1421, 1437) |
| 붙여넣기 | Plan Group 이름 → CODE 변환(1294), dtWarehouseTemp 의 SCM_SITE_ID, STAGE 읽음(1309, 1310) |
| 콤보 선택 | dtWarehouseTemp 의 SCM_SITE_ID, STAGE 읽음(1381, 1382) |
