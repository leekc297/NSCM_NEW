# SCP0133 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0133 |
| 클래스 | SCP0133_WarehouseCapacity |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:720) |
| 메뉴명 | 확인 필요. TB_FX_MenuItemInfo 1행 대조 필요 |
| 업무 대상 | 창고 Capacity 마스터(SCP_OPMZ_WAREHOUSE_CAPACITY), 창고 모델 매핑 마스터(SCP_OPMZ_WAREHOUSE_ITEM_MAPPING) 조회, 저장 |
| 시트 | Warehouse Capacity, Warehouse Item Mapping. spdMain 1개에 시트 2개 |
| 범위 | 조회 2종, 저장 2종, 조회조건 목록 조회 1종, YesOrNo 공통코드 1종 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0133_WarehouseCapacity\SCP0133_WarehouseCapacity.csproj, .sln 미등록, current 로 취급함 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 순번 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls. 184줄 DataBind 로 biz:CommonData.YesOrNo 조회. 228줄 btnItemId.Visible = false | 조회조건 표시, btnItemId 숨김. InitSpread:462 에서 Warehouse Capacity 시트 활성. InitSpread 호출 위치 확인 필요 |
| 2 | Division 변경 | cboDivision SelectedIndexChanged → ClbDivision_SelectedIndexChanged | 하위 조건 갱신 여부 확인 필요 |
| 3 | Plan Group 변경 | clbPlanGroup SelectedIndexChanged → CboPlanGroup_SelectedIndexChanged | 하위 조건 갱신 여부 확인 필요 |
| 4 | Warehouse Capacity 시트에서 조회 | FindButton > FindData_Main. 603줄 ChangeSheet(Warehouse Capacity). 644줄 SCP.SCP0133_GET_WAREHOUSE_CAPACITY 호출 | 시트에 SCP_OPMZ_WAREHOUSE_CAPACITY 조회 결과 표시 |
| 5 | Warehouse Item Mapping 시트 탭 선택 | SpdMain_ActiveSheetChanged > GetSearchInfo:250, SCP.SCP0133_GET_SEARCH_INFO 호출. btnItemId.Visible 1421줄 false, 1437줄 true | 조회조건 목록 갱신, btnItemId 표시 전환. 1437줄 조건 확인 필요 |
| 6 | Warehouse Item Mapping 시트에서 조회 | FindButton > FindData_Main. 610줄 ChangeSheet(Warehouse Item Mapping). 644줄 SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING 호출 | 시트에 SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 조회 결과 표시 |
| 7 | btnItemId 클릭 | btnItemId_Click. 1361줄 txtItemId.Text = itemId | 선택한 모델이 txtItemId 에 입력됨. 팝업 화면명 확인 필요 |
| 8 | 그리드에 붙여넣기 | SpdMain_ClipboardPasted. 1294줄 dtPlanGroup 에서 NAME 이 셀 Text 와 같은 행의 CODE 읽음. 1309, 1310줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 | Plan Group 이름이 CODE 로 바뀜. 값을 쓰는 셀 위치 확인 필요 |
| 9 | 그리드 콤보 선택 | SpdMain_ComboSelChange. 1381, 1382줄 dtWarehouseTemp.Rows[0] 의 SCM_SITE_ID, STAGE 읽음 | Site, Stage 값 반영 위치 확인 필요 |
| 10 | Warehouse Capacity 저장 | SaveButton > SaveData_WhCapa:878, SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY 호출 → GetSearchInfo:250, SCP.SCP0133_GET_SEARCH_INFO 호출 | SCP_OPMZ_WAREHOUSE_CAPACITY 반영, 조회조건 목록 갱신 |
| 11 | Warehouse Item Mapping 저장 | SaveButton > SaveData_ItemMapping:1071, SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING 호출 → FindData_Main:644 재조회 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 반영, 시트 재조회 |

- SaveButton 이 SaveData_WhCapa, SaveData_ItemMapping 중 하나를 고르는 조건은 확인 필요
- SaveData_WhCapa 뒤 FindData_Main 호출은 Fact Pack 에 없음

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo (184줄)
  → btnItemId 숨김 (228줄)
  → 첫 활성 시트 Warehouse Capacity (InitSpread:461, 462)

[조회조건 입력]
  cboDivision 변경 → ClbDivision_SelectedIndexChanged
  clbPlanGroup 변경 → CboPlanGroup_SelectedIndexChanged
  Refresh 메서드 5종(RefreshPlanGroupByDivision:325, RefreshSiteByPlanGroup:338,
  RefreshSiteByDivision:355, RefreshStageByDivision:378, RefreshWarehouse:387/393) 호출 관계 확인 필요

[시트 전환]
  spdMain ActiveSheetChanged → SpdMain_ActiveSheetChanged
  → GetSearchInfo:250 → SCP.SCP0133_GET_SEARCH_INFO
  → btnItemId.Visible false(1421) 또는 true(1437)

[조회]
  FindButton → FindData_Main
  → 활성 시트 = "Warehouse Capacity" : ChangeSheet 603줄 → SCP.SCP0133_GET_WAREHOUSE_CAPACITY (644줄)
  → 그 외 : ChangeSheet 610줄 → SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING (644줄)

[저장]
  SaveButton → SaveData_WhCapa:878 → SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY → GetSearchInfo:250 → SCP.SCP0133_GET_SEARCH_INFO
  SaveButton → SaveData_ItemMapping:1071 → SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING → FindData_Main:644 → GET SP 2종 중 1종
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| 1 | 조회 분기 | 활성 시트명이 "Warehouse Capacity" 이면 Warehouse Capacity 시트로 ChangeSheet 함. 그 외는 Warehouse Item Mapping 시트로 ChangeSheet 함 | grid_code FindData_Main:603, 610 |
| 2 | 조회 분기 | 644줄 1곳에 SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING 2개가 매칭됨. 분기와 SP 선택 연결은 확인 필요 | endpoints.csv 644 |
| 3 | 조회 파라미터 | FindData_Main:619 에서 GetCheckedListValue 로 체크 목록 CODE 를 읽음. 대상 컨트롤, SP 파라미터 매핑 확인 필요 | 4-2 표 |
| 4 | 조회 파라미터 | SCP0133_GET_WAREHOUSE_CAPACITY, SCP0133_GET_WAREHOUSE_ITEM_MAPPING 이 STRING_SPLIT 를 참조함. 분할 대상 파라미터, 구분 문자 확인 필요 | endpoints.csv |
| 5 | 필수값(조회) | 라벨 원문에 * 표시가 있는 조건은 "Division*"(cboDivision), "Period*"(dCalendar) 2개임. 검증 코드, 메시지 확인 필요 | props.csv 410, 499 |
| 6 | 필수값(그리드) | Warehouse Capacity 라벨 * 컬럼 8개: DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, WH_NM, MAX_CAPA, FROM_YYYYMMDD, TO_YYYYMMDD | grid_effective.csv |
| 7 | 필수값(그리드) | Warehouse Item Mapping 라벨 * 컬럼 7개: DIVISION_ID, OPMZ_PLAN_GR_ID, STAGE, WH_NM, ITEM_ID, STOR_PER. SCM_SITE_ID 는 라벨 "Site" 로 * 없음 | grid_effective.csv |
| 8 | 날짜 | Warehouse Capacity 유효기간 컬럼은 FROM_YYYYMMDD("Valid From*"), TO_YYYYMMDD("Valid To*") 임. 저장 형식, 기간 겹침 검증은 SP 본문 확인 필요 | grid_effective.csv |
| 9 | 날짜 | 조회 기간은 dCalendar(UsrDateRangePicker3) 시작, 끝 2값임. SP 파라미터 이름 확인 필요 | controls.csv 40 |
| 10 | division 표시 | Warehouse Item Mapping 시트에서 division 문자열에 "81_UC" 가 들어 있으면 STOR_LOC_NAME 을 폭 80 으로 표시함. 그 외는 폭 0 으로 숨김 | SetVisibleSheetColumns:522, 526 |
| 11 | division 표시 | 522줄 판정식 원문 `division.IndexOf("81_UC") >= 0`. EE_UC 는 "81_UC" 를 포함하지 않아 숨김 처리됨 | grid_code.csv 522 |
| 12 | 붙여넣기 변환 | Plan Group 셀에 붙여넣은 값은 dtPlanGroup 의 NAME 과 비교해 같은 행의 CODE 로 바뀜 | meta_reads.csv 1294 |
| 13 | 붙여넣기, 콤보 | dtWarehouseTemp 첫 행의 SCM_SITE_ID, STAGE 를 읽음. dtWarehouseTemp 를 채우는 위치 확인 필요 | meta_reads.csv 1309, 1310, 1381, 1382 |
| 14 | 저장 | SCP0133_SAVE_WAREHOUSE_CAPACITY 가 SCP_OPMZ_WAREHOUSE_CAPACITY 에 SELECT, INSERT, UPDATE, DELETE 를 실행함. 행 상태별 분기 조건 확인 필요 | endpoints.csv 878 |
| 15 | 저장 | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING 이 SCP_OPMZ_WAREHOUSE_ITEM_MAPPING 에 SELECT, INSERT, UPDATE, DELETE 를 실행함. 행 상태별 분기 조건 확인 필요 | endpoints.csv 1071 |
| 16 | 저장 | 저장 SP 2종이 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 다건 값 분할 방식 확인 필요 | endpoints.csv |
| 17 | 저장 로그 | 저장 SP 2종이 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv |
| 18 | 키 변경 | 시트 2개에 PRE_KEY_VALUES 컬럼이 있음. 키 변경 저장에 쓰는지 SP 본문 확인 필요 | grid_effective.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 | 쓰기 |
|---|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common → Data.CallBizData | InitControls:184, 필드 dtValidYn:52 | 확인 필요 | 없음 |
| SCP.SCP0133_GET_SEARCH_INFO | SCP0133_GET_SEARCH_INFO | GetSearchInfo:250 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_MST_FINAL_ITEM, #SCM_SITE | #SCM_SITE 임시 테이블 INSERT |
| SCP.SCP0133_GET_WAREHOUSE_CAPACITY | SCP0133_GET_WAREHOUSE_CAPACITY | FindData_Main:644 | SCP_OPMZ_WAREHOUSE_CAPACITY, STRING_SPLIT 참조 | 없음 |
| SCP.SCP0133_GET_WAREHOUSE_ITEM_MAPPING | SCP0133_GET_WAREHOUSE_ITEM_MAPPING | FindData_Main:644 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, STRING_SPLIT 참조 | 없음 |
| SCP.SCP0133_SAVE_WAREHOUSE_CAPACITY | SCP0133_SAVE_WAREHOUSE_CAPACITY | SaveData_WhCapa:878 | SCP_OPMZ_WAREHOUSE_CAPACITY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | SCP_OPMZ_WAREHOUSE_CAPACITY INSERT, UPDATE, DELETE. PR_SCM_SYS_LOG_BATCH EXEC, SCM_SYS_LOG_BATCH INSERT |
| SCP.SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SCP0133_SAVE_WAREHOUSE_ITEM_MAPPING | SaveData_ItemMapping:1071 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조 | SCP_OPMZ_WAREHOUSE_ITEM_MAPPING INSERT, UPDATE, DELETE. PR_SCM_SYS_LOG_BATCH EXEC, SCM_SYS_LOG_BATCH INSERT |

- 엔드포인트 이름은 화면설계서 §5, 단위테스트 근거 열과 같음
- 호출 경로별 진입점: SCP.SCP0133_GET_SEARCH_INFO 는 SpdMain_ActiveSheetChanged, SaveData_WhCapa 2곳. GET SP 2종은 FindButton, SaveData_ItemMapping 2곳

## 6. division, 권한별 변형

| 구분 | 대상 | 내용 | 근거 |
|---|---|---|---|
| division | Warehouse Capacity | 14개 division 15컬럼, 변형 없음 | grid_effective.csv |
| division | Warehouse Item Mapping | 81_UC 16컬럼. STOR_LOC_NAME 폭 80 표시 | SetVisibleSheetColumns:522 |
| division | Warehouse Item Mapping | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 15컬럼. STOR_LOC_NAME 폭 0 숨김 | SetVisibleSheetColumns:526 |
| division | 판정 값 | SetVisibleSheetColumns:515 GetCheckedListValue 결과를 씀. 여러 division 선택 때 문자열 형태 확인 필요 | 4-2 표 |
| division | 집계 차이 | grid_effective.csv 는 IndexOf 분기를 평가하지 않아 Warehouse Item Mapping 을 14개 division 16 으로 집계함. 실행 확인 필요 | grid_effective.csv |
| 권한 | TB_FX_ProgramInfo | 1행 | DB 메타 |
| 권한 | TB_FX_MenuItemInfo | 1행 | DB 메타 |
| 권한 | TB_FX_GroupMenuAuth | 3행. 그룹별 권한 값 확인 필요 | DB 메타 |
| 권한 | TB_FX_Favorite | 1행 | DB 메타 |
| 권한 | R | FindButton → GET SP 2종 | flow.csv |
| 권한 | C, U, D | SaveButton → SAVE SP 2종. SP 안에 INSERT, UPDATE, DELETE 있음 | flow.csv |
| 권한 | 편집 | EditButton:560 에서 GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) 호출. 동작 확인 필요 | grid_code.csv 560 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음
- PR_SCM_SYS_LOG_BATCH, SCM_SYS_LOG_BATCH 는 내부 실행 로그임

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 화면명. 폼 Text "Integration PSI" 와 클래스명 WarehouseCapacity 불일치. 메뉴명 대조 필요 | Designer.cs:720 |
| 2 | FindData_Main:644 1곳에서 SP 2개를 고르는 조건 | endpoints.csv 644 |
| 3 | SaveButton 이 SaveData_WhCapa, SaveData_ItemMapping 을 고르는 조건 | flow.csv |
| 4 | Refresh 메서드 5종 데이터 출처. 엔드포인트 매칭 없음 | 4-2 표 |
| 5 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 본문 호출 메서드 | events.csv 480, 481 |
| 6 | dtPlanGroup, dtWarehouseTemp 를 채우는 위치와 GetSearchInfo:250 결과 연결 | meta_reads.csv |
| 7 | btnItemId.Visible = true(1437줄) 조건 | props.csv 1437 |
| 8 | 필드 dtValidYn:52 YesOrNo 사용처. 진입점 미연결 | flow.csv unreached |
| 9 | 184줄 DataBind 대상 UsrComboBox. cboValid, cboStage 2개 중 미확인 | 4-2 표 |
| 10 | YesOrNo 공통코드 원천 테이블 | endpoints.csv 184 |
| 11 | 조회조건별 SP 파라미터 매핑 | Fact Pack 에 없음 |
| 12 | 저장 SP 2종 행 상태 분기, 검증 조건, 오류 메시지 | SP 본문 미수집 |
| 13 | PRE_KEY_VALUES 용도 | grid_effective.csv |
| 14 | TB_FX_GroupMenuAuth 3행 권한 값 | DB 메타 |
| 15 | dsdmMain, dsdmExcept 유형, 생성 위치 | InitEvent:497, 500 |
