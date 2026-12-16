# SCP0001 TO-BE 설계 근거

## 1. 조회조건
| 라벨 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 데이터 |
|---|---|---|---|
| Division | clbDivision (UsrCheckedList) | MultiSelect | 원천 미추출. FindData_Main:636 에서 GetCheckedListValue(CODE) 로 값 전달 |
| Plant Site | txtPlantSite (TextBox) | Input | |
| Plant/Vendor | txtPlantVendor (TextBox) | Input | |
| Outsourcing | cboOutsourcing (UsrComboBox) | ComboBox | biz:CommonData.YesOrNo |
| Valid | cboValid (UsrComboBox) | ComboBox | biz:CommonData.YesOrNo |

- Division 변경 시 ClbDivision_SelectedIndexChanged 실행됨. 내부 동작 확인 필요.
- TB_FX_SearchCondition 에 SCP0001 30행 있음. 조회조건 저장값 구성 확인 필요.

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 진입점 | 호출 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | YesOrNo 2건 | 공통 콤보 API |
| 조회 | FindButton > FindData_Main | SCP0001_GET_PLANT_SITE | Plant Site 조회 |
| 상위 행 더블클릭 | SpdMain_CellDoubleClick | SCP0001_GET_LOCATION, DM0004_GET_SALES_SITE_CUSTOMER_DATA, SCP0001_GET_LOCATION_OSP, 공통코드 4건 | 하위 3시트 조회, 콤보 조회 |
| Link Plant Site Code 셀 클릭 | SpdMain_CellClick | CommonDataList_SCP_ALL LINK_PLANT_SITE_CODE | 콤보 조회 (SCM_SITE_ID, DIVISION_ID 전달) |
| Customer Division 변경 | Dsdm_Changed, SpdSub_ComboSelChange | SaleSiteByDivision, Data.UserSiteByEndCustomer | Site 콤보 조회 |
| Location(OSP) Plant 변경 | SpdSub_ComboSelChange:1938 | Data_SCP.Common StorageByDivPlant | Storage 콤보 조회 |
| 행 추가 | InsertRow | BLUtils.GetDivisionWithoutEE | Division 콤보, Frozen 기본값(dtPlanPeriod) |
| 편집 | EditButton | 시트 잠금 해제 | API 없음 |
| 저장 | SaveButton > SaveData | 저장 SP 4건 뒤 조회 4건 | 시트별 저장 API 4건 또는 일괄 저장 1건, 확인 필요 |
| 붙여넣기 | SpdSub_ClipboardPasted | 이름 → CODE 변환 | FE 처리 |

## 3. division별 Grid 변형
- 14개 division 표시 컬럼 수 동일함: Plant Site 27, Location 14, Customer 12, Location(OSP) 11.
- division 별 메타 분기 없음. division 은 콤보 데이터 필터(Customer SCM_SITE_ID, Location(OSP) STORAGE_ID)에만 쓰임.
- Plant Site 의 OPERATION_GROUP="W" 행은 OPERATION_GROUP, LOGISTIC_PLANT_ID 콤보를 별도 목록(dtProdTypeW, dtLogisticW)으로 바꿈(SetWarranty:716, 717).

## 4. 권한(C/R/U/D) 관련 사실
| 구분 | 사실 |
|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0001 13행. C/R/U/D 값 미확인 |
| R | FindButton 있음 |
| C | InsertRow 있음 (Plant Site, Customer 분기 확인됨, Location 분기 확인 필요) |
| U | EditButton, SaveButton 있음. 편집 가능 여부를 IsLock 으로 판정함 |
| D | 삭제 진입점 추출 0건. 저장 SP 의 삭제 처리 여부 확인 필요 |

- 상위 행 더블클릭 하위 조회는 IsLock=true(조회 상태)일 때만 실행됨.
- 셀 콤보 교체 8건은 IsLock=false(편집 상태)일 때만 실행됨.

## 5. 미확정 사항
| 번호 | 내용 |
|---:|---|
| 1 | 저장 SP 4건 호출 조건과 저장 API 분리 단위 |
| 2 | 하위 시트 조회 키 컬럼 |
| 3 | Data.UserSiteByEndCustomer, Data_SCP.Common(StorageByDivPlant), BLUtils.GetDivisionWithoutEE 처리 SP |
| 4 | Refresh* 메서드 5종 호출 데이터 |
| 5 | 엔드포인트 추출 0건 핸들러 10종(spdSub_ActiveSheetChanging, spdSub_EditChange, spdSub_TopChange, SpdMain_ComboSelChange, SpdMain_KeyPress, spdSub_CellClick, shtCustomerDataModel_Changed, SpdSub_ActiveSheetChanged, ClbDivision_SelectedIndexChanged, spdMainDsdm_Changed) 동작 |
| 6 | SpdSub_ComboSelChange 2번 등록, TO-BE 1회 실행 기준 |
| 7 | 컬럼 표시 순서 (SCM_MST_SHEET_COLUMNS 순서 컬럼 미추출) |
| 8 | 조회조건 5항목 배치 순서 |
