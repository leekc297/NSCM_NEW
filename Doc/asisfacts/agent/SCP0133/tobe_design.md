# SCP0133 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 필수 | 연쇄 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | N | 변경 시 CboPlanGroup_SelectedIndexChanged |
| 3 | SCM Site | clbSite | 다중 선택 | N | RefreshSiteByDivision:355, RefreshSiteByPlanGroup:338 |
| 4 | Stage | cboStage | 단일 선택 | N | RefreshStageByDivision:378 |
| 5 | Name | clbWarehouse | 다중 선택 | N | RefreshWarehouse:387, 393 |
| 6 | Valid | cboValid | 단일 선택, YesOrNo | N | 없음 |
| 7 | Period* | dCalendar | 기간 | Y | 없음 |
| 8 | Model | txtItemId + btnItemId | 여러 줄 입력 + 팝업 | N | btnItemId 초기 숨김, 시트 전환 시 표시 전환 |

- Refresh 메서드 5종과 핸들러 2종의 호출 관계, 데이터 출처는 확인 필요
- 조회조건별 SP 파라미터 매핑은 Fact Pack 에 없음

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 경로 | SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > InitControls | biz:CommonData.YesOrNo | 공통코드 조회 API |
| 시트 전환 | SpdMain_ActiveSheetChanged > GetSearchInfo | SCP0133_GET_SEARCH_INFO | 조회조건 목록 조회 1건 |
| 조회(Warehouse Capacity) | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_CAPACITY | 시트 1 조회 1건 |
| 조회(Warehouse Item Mapping) | FindButton > FindData_Main | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | 시트 2 조회 1건 |
| 저장(Warehouse Capacity) | SaveButton > SaveData_WhCapa | SCP0133_SAVE_WAREHOUSE_CAPACITY | 시트 1 저장 1건, 저장 후 GetSearchInfo 재호출 |
| 저장(Warehouse Item Mapping) | SaveButton > SaveData_ItemMapping | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | 시트 2 저장 1건, 저장 후 FindData_Main 재조회 |
| 모델 선택 | btnItemId_Click | 없음 | 모델 팝업, 결과를 txtItemId 에 넣음(1361) |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 처리. Plan Group 이름 → CODE 변환, Site, Stage 값 읽기 |
| Grid 콤보 선택 | SpdMain_ComboSelChange | 없음 | FE 처리. Site, Stage 값 읽기 |

- API 경로, 메서드명은 미확정. SP 1개당 API 1개 기준 후보임

## 3. division별 Grid 변형 요약
| 시트 | 변형 | 대상 division |
|---|---|---|
| Warehouse Capacity | 없음, 15컬럼 | 14개 |
| Warehouse Item Mapping | STOR_LOC_NAME 표시(폭 80), 16컬럼 | 81_UC |
| Warehouse Item Mapping | STOR_LOC_NAME 숨김(폭 0), 15컬럼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |

- 판정식 원문: division.IndexOf("81_UC") >= 0 (SetVisibleSheetColumns:522)
- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 31행을 메타로 이관함

## 4. 권한(C/R/U/D) 관련 사실
| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행, 권한 값 확인 필요 |
| TB_FX_Favorite | 1행 |
| R | FindButton → GET SP 2종 |
| C/U/D | SaveButton → SAVE SP 2종, 각 SP 안에 INSERT, UPDATE, DELETE 있음 |
| 편집 | EditButton:560 존재, 동작 확인 필요 |

- 행 추가, 삭제 버튼과 행 상태 구분 방식은 Fact Pack 에 없음

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | 화면명. 폼 Text "Integration PSI" 와 Warehouse Capacity 중 메뉴 기준 이름 확인 필요 |
| 2 | FindData_Main:644 에서 SP 2개를 고르는 조건 |
| 3 | GetSearchInfo 결과(dtPlanGroup, dtWarehouseTemp 연결 여부)와 조회조건 연쇄 데이터 출처 |
| 4 | btnItemId 표시 조건(1437줄) |
| 5 | Grid 컬럼 순서, 편집 가능 여부, 콤보 데이터(CELL_COMBO_DATA_TYPE) 값 |
| 6 | PRE_KEY_VALUES 컬럼 표시 여부와 키 변경 저장 방식 |
| 7 | dsdmMain, dsdmExcept 정체와 SpdMain_Changed 동작 |
| 8 | usrButton1 사용 여부 |
| 9 | YesOrNo 공통코드 원천 테이블 |
| 10 | TB_FX_GroupMenuAuth 3행 권한 값 |
