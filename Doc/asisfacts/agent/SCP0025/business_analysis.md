# SCP0025 Shipment Plan Fix 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0025 |
| 화면 제목 | "Shipment Plan Fix" (Designer.cs:849) |
| 목적 | SCP_ANL_SHIPMENT_PLAN_FIX 데이터 조회, Unfix 버튼 저장 처리임. 업무 정의 원문 없음, 현업 확인 필요 |
| 조회 범위 | Operation Group, Division, Bucket, Model, Electrode, Period 조건으로 SCP0025_GET_SHIPMENT_PLAN_FIX 조회함 |
| 저장 범위 | Unfix 1건. SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 실행 후 PR_SCM_SYS_LOG_BATCH 호출, 재조회함 |
| 시트 | Shipment Plan Fix 1개 |
| 엔드포인트 | 9개 (호출 위치 기준 11건) |
| SP | 7개, 공통 SP UP_FX_GetCommonDataList 별도 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. InitControls 에서 `biz:CommonData.CommonDataList` [code=LookupCommon] 2회(192, 195), `DM.DM0003_GET_BUCKET_TYPE_CODE`(227), `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`(729) 호출. CreateSpread 에서 `SCP.SCM0001_GET_SCP_DAY_PERIOD`(743), `biz:CommonData.CommonDataList` [code=SpreadTitle](280), `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`(1182) 호출 | 콤보 목록 설정, btnWLast 텍스트 "W" + dailyPlanPeriod(221), Period 설정, 시트 Shipment Plan Fix 헤더 생성 |
| S2 | Division 변경 | CboDivision_SelectedIndexChanged 실행. GetCheckedListValue(440) 후 `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` 호출 | btnWLast 텍스트 "W" + dailyPlanPeriod 로 바뀜(443) |
| S3 | W26, W52, W 버튼 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click 실행. GetDayRange 에서 `SCP.SCM0001_GET_SCP_DAY_PERIOD` 호출 | Period 값 설정. 버튼별 전달 파라미터 확인 필요 |
| S4 | Model 팝업 버튼 클릭 | BtnItem_Id_Click 실행. 팝업 화면 확인 필요 | txtItem_Id.Text = sItemId(1263) |
| S5 | 조회 버튼 클릭 | FindButton → FindData_Main. `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX`(541) 호출. InitSpread_2 에서 날짜 헤더를 `biz:CommonData.CommonDataList` [code=SpreadTitle], `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 로 다시 만듦 | 결과 행이 1건 이상이면 SetSpreadColumn(568) 실행 |
| S6 | Bucket 변경 | cboBucketType_SelectedIndexChanged 실행. siMain 이 있으면 SetSpreadColumn(1192) | 날짜 컬럼 표시 전환. 서버 호출 없음 |
| S7 | Sum 체크 변경 | chkSum_CheckedChanged 실행. siMain 이 있으면 SetSpreadColumn(1197) | W_, M_ 컬럼 표시 전환. 서버 호출 없음 |
| S8 | Unfix 버튼 클릭 | BtnUnfix_Click 실행. GetCheckedListValue(765), dtPlanExecYn.Rows[0] PLAN_STATUS 확인(766), SaveData_FixInfo_U 실행. `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] 로 `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix`(1097) 실행 | result_code, result_cnt, err_message 확인(1102~1112) 후 `SCP.PR_SCM_SYS_LOG_BATCH`(1156) 호출, FindData_Main 재조회 |
| S9 | 그리드 스크롤 | SpdMain_TopChange 실행 | 동작 확인 필요 |
| S10 | 그리드 셀 더블클릭 | SpdMain_CellDoubleClick 실행 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
Form_Load
  → InitControls
      → LookupCommon 192, 195 → 콤보 목록
      → GetBucketType → DM0003_GET_BUCKET_TYPE_CODE → cboBucketType 목록
      → GetLastRange → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → btnWLast 텍스트
  → CreateSpread
      → AddSheet(Shipment Plan Fix) → GetSheetInfo → ChangeSheet
      → GetDayRange → SCM0001_GET_SCP_DAY_PERIOD → dCalendar
      → InitSpread_2 → SetSheetHeaderColumn(메타 20행)
                     → GetSpdTitle → SpreadTitle, SCP0009_GET_SHEET_CALENDAR_3SPAN
                     → InitSpreadDateColumn → SetSpreadColumn
                     → division 앞 2자리 EE 판정 → 3개 컬럼 표시/숨김

[조회]
FindButton → FindData_Main → SCP0025_GET_SHIPMENT_PLAN_FIX
  → InitSpread_2 (날짜 헤더 재생성)
  → 결과 1건 이상 → SetSpreadColumn

[Unfix]
BtnUnfix_Click → PLAN_STATUS 확인
  → SaveData_FixInfo_U → p_* 15개 파라미터 행 생성(1009~1023 또는 1046~1060)
  → SaveShipmentPlanFix → SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET
  → result_code, result_cnt, err_message 확인
  → PR_SCM_SYS_LOG_BATCH
  → FindData_Main 재조회
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R1 | 필수값 | 라벨에 * 표시 3개: "Operation Group*", "Division*", "Period*". 코드 검증 로직 미추출, 확인 필요 | props.csv 598, 610, 835 |
| R2 | 버킷 | DAILY 선택 시 D_ 표시. W_ 는 1206 에서 표시 후 1210 에서 chkSum.Checked 로 덮어씀. M_ 는 chkSum.Checked | SetSpreadColumn 1206, 1210 |
| R3 | 버킷 | WEEKLY 선택 시 D_ 숨김, W_ 표시, M_ 는 chkSum.Checked | SetSpreadColumn 1215, 1218, 1222 |
| R4 | 버킷 | MONTHLY 선택 시 D_, W_ 숨김. 그 외 컬럼 전체 표시. 루프 시작 인덱스 미확인 | SetSpreadColumn 1227, 1230 |
| R5 | 버킷 | Bucket 목록 원천은 DM0003_GET_BUCKET_TYPE_CODE 이고 SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 비교 코드값 DAILY, WEEKLY, MONTHLY | GetBucketType 227, SetSpreadColumn |
| R6 | 날짜 | 날짜 컬럼은 GetSpdTitle 결과 행마다 생성함. COLUMN_NAME 에 "B_" 포함이면 문자 컬럼 폭 0 숨김, 그 외 숫자 컬럼 폭 70 | InitSpreadDateColumn 374, 378 |
| R7 | 날짜 | DAY_CODE "SAT" 글자색 파랑, "SUN" 빨강 | InitSpreadDateColumn 382 |
| R8 | 날짜 | 헤더 0행 LARGE_CLASS_LABEL_NAME, 1행 SMALL_CLASS_LABEL_NAME 병합. 대분류, 소분류마다 "SUM" 헤더 병합 | InitSpreadDateColumn 388~416 |
| R9 | 날짜 | 조회 기간 버튼 W26, W52, W 는 SCM0001_GET_SCP_DAY_PERIOD 호출함. SP 가 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_MULTY_TIME, FN_WEEKOFDAY_DATE 를 참조함. 버튼별 기간 값 확인 필요 | GetDayRange 743 |
| R10 | 날짜 | W 버튼 텍스트는 "W" + dailyPlanPeriod. dailyPlanPeriod 는 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과이며 SP 가 SCM_MST_DIVISION 을 읽음 | InitControls 221, CboDivision_SelectedIndexChanged 443 |
| R11 | division | division 앞 2자리가 "EE" 가 아니면 ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김, "EE" 이면 표시 | InitSpread_2 264~272 |
| R12 | 저장 전 검증 | Unfix 전 dtPlanExecYn.Rows[0] PLAN_STATUS 확인함. 판정 값, 조회 SP 미추출, 확인 필요 | BtnUnfix_Click 766 |
| R13 | 저장 | 저장 파라미터 15개: p_active_flag, p_division_id, p_operation_group, p_item_id, p_to_site, p_from_site, p_bod_id, p_yyyymmdd, p_project_code, p_incoterms, p_qty, p_origin_from_division_id, p_origin_to_division_id, p_electrode_type, p_created_by. 생성 블록 2개(1009, 1046) 분기 조건 확인 필요 | SaveData_FixInfo_U |
| R14 | 저장 결과 | result_code, result_cnt 확인 후 오류면 err_message 사용함. 코드값별 처리 확인 필요 | SaveData_FixInfo_U 1102, 1105, 1110, 1112 |
| R15 | 조회 후 | 조회 결과 행이 0건이면 SetSpreadColumn(568) 실행 안 함 | FindData_Main 568 if(tran.Tables[0].Rows.Count > 0) |
| R16 | 콤보 | clbElecType Enabled false(205, 881), true(209, 885) 전환함. 조건 확인 필요 | props.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | InitControls:192, 195 |
| `biz:CommonData.CommonDataList` [code=SpreadTitle] | UP_FX_GetCommonDataList | SCM_MST_SHEET_COLUMNS | 없음 | GetSpdTitle:280 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType:227 |
| `SCP.SCP0025_GET_SHIPMENT_PLAN_FIX` | SCP0025_GET_SHIPMENT_PLAN_FIX | SCP_ANL_SHIPMENT_PLAN_FIX, SCP_MST_BOD_N_V, SCM_SYS_CALENDAR_M, SCM_MST_DIVISION. 참조 FN_GET_DIVISION_DIV, STRING_SPLIT, 동적 SQL | 임시 #TBLDYNAMICPIVOT_SCP0025 (CREATE, INSERT) | FindData_Main:541 |
| `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | SCM_MST_DIVISION | 없음 | GetLastRange:729 |
| `SCP.SCM0001_GET_SCP_DAY_PERIOD` | SCM0001_GET_SCP_DAY_PERIOD | SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE. 참조 FN_MULTY_TIME, FN_WEEKOFDAY_DATE | 없음 | GetDayRange:743 |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveShipmentPlanFix] | 아래 행 SP 실행 | DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > CommonRunProcedure2 > _innerRunProcedureCustomTable | 아래 행 | SaveData_FixInfo_U:1097 |
| `SCP\Analysis\SCP0025_ShipmentPlanFix#SaveShipmentPlanFix` | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET | SCP_PLAN_INFO, SCM_MST_PLAN, SCM_MST_PLAN_DETAIL, SCM_MST_DIVISION, BOD_ITEM, SCP_MST_BOD, SCP_MST_BOD_ITEM, SCM_MST_BUCKET, SCP_ANL_SHIPMENT_PLAN_FIX, SCM_MST_PLANT_SN, SCM_MST_SITE. 참조 FN_GET_JV_REAL_ESS_VIRTUAL_SITE_MAP | INSERT SCP_ANL_SHIPMENT_PLAN_FIX_H, INSERT SCM_SYS_LOG_BATCH, DELETE 별칭 A(대상 테이블 확인 필요), 임시 #JV_ESS_SCM_SITE_MAP, #DIVISION_LAST_PLAN_INFO, #BOD_ITEM. 내부 EXEC PR_SCM_SYS_LOG_BATCH | SaveData_FixInfo_U:1097 |
| `SCP.PR_SCM_SYS_LOG_BATCH` | PR_SCM_SYS_LOG_BATCH | 없음 | INSERT SCM_SYS_LOG_BATCH | SCM_SYS_LOG_BATCH:1156 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 | GetSpdTitle:1182 |

## 6. division·권한별 변형

| 구분 | 대상 | 변형 내용 | 근거 |
|---|---|---|---|
| 비EE division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID 숨김. 표시 고정 컬럼 11개 | InitSpread_2 264~266, grid_effective |
| EE division | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 위 3개 컬럼 표시. 표시 고정 컬럼 14개 | InitSpread_2 270~272, grid_effective |
| 메타 | 14개 division 공통 | SCM_MST_SHEET_COLUMNS 필수+기본 14, 선택 0. division 차이는 코드 분기에서만 생김 | Fact Pack 10장 |
| 여러 division 선택 | 미확인 | GetCheckedListValue(261) 결과의 Substring(0, 2) 판정 대상 확인 필요 | InitSpread_2 261 |
| 권한 | TB_FX_GroupMenuAuth 13행 | C/R/U/D 값 미확인. btnUnfix 권한 제어 코드 Fact Pack 에 없음 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 메뉴 위치 확인 필요 | Fact Pack 8장 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | InitSpread(289~338) 호출자 미확인. 하드코딩 16컬럼 사용 여부 확인 필요 | grid_code.csv, flow.csv |
| 2 | Unfix 전 PLAN_STATUS 조회 원천과 차단 값 미확인 | meta_reads 766 |
| 3 | SaveData_FixInfo_U 파라미터 블록 1009~1023, 1046~1060 분기 조건 미확인 | meta_reads.csv |
| 4 | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET 내부 EXEC PR_SCM_SYS_LOG_BATCH 와 화면 1156 호출로 로그 2회 기록 여부 미확인 | endpoints.csv |
| 5 | 저장 SP 의 DELETE 별칭 A 대상 테이블 미확인 | endpoints.csv objects |
| 6 | LookupCommon 192, 195 조회 코드값과 대상 콤보 미확인 | endpoints.csv |
| 7 | FindData_Main 517, 520, 522 GetCheckedListValue 대상 컨트롤 미확인 | Fact Pack 4-2 |
| 8 | clbElecType Enabled 전환 조건, SetOperationGroupByDivision 호출자 미확인 | props.csv 205, 209, 881, 885 |
| 9 | Set_FixReason(FIX_REASON, 698), Set_SumValues(measure, 813~814) 호출 시점 미확인 | meta_reads.csv |
| 10 | SpdMain_TopChange, SpdMain_CellDoubleClick 동작 미확인 | events.csv |
| 11 | btnItem_Id 팝업 화면ID 미확인 | props.csv 1263 |
| 12 | W26, W52, W 버튼이 GetDayRange 에 넘기는 값 미확인 | flow.csv |
| 13 | 업무 목적 정의, Unfix 업무 의미 현업 확인 필요 | Fact Pack 에 업무 설명 없음 |
| 14 | 실제 SP 실행 결과와 매칭된 시트 없음. 그리드 실측 미실행 | Fact Pack 10장 |
