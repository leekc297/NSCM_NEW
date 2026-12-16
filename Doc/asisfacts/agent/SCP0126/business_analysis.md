# SCP0126 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0126 |
| 폼 Text | `SCP0126_CAPA` (SCP0126_CAPA.Designer.cs:760) |
| 업무 목적 | Plan Group, Division, Plant, Line 단위로 CAPA 기준 정보 8종을 조회하고 저장함 |
| 관리 대상 8종 | No Work, Daily Capa, SOP/EOP, Ramp-up(From/To), Ramp-up(Interval), Preparation Rate, Utilization Rate, Yield(Elec.) |
| 저장 테이블 | SCP_OPMZ_NO_WORK, SCP_OPMZ_DDLY_CAPA, SCP_OPMZ_SOP_EOP, SCP_OPMZ_RAMP_UP, SCP_OPMZ_RAMP_UP_ITVL, SCP_OPMZ_PREP_RT, SCP_OPMZ_UTIL_RT, SCP_OPMZ_YLD_ELEC |
| 팝업 | SCP0126_NoWork_BatchPopup(Text `No Work Batch Save Popup`, No Work 일괄 저장), SCP0126_SingleDatePopup(일자 1건 선택) |
| 범위 | 메인 화면 1개, 팝업 2개, 엔드포인트 22개, SP 22개 |
| 제외 | SCP0126_NoWork_BatchPopup.cs 527줄 주석 처리 호출 1건. 현행 기능에서 제외함 |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행, 값 미수록) |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S01 | 화면 진입 | Form_Load 실행. 시트 8개 생성(CreateSpread:595~629). 조회조건 목록은 `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, Plan Group 은 `SCP.SCP0121_GET_SEARCH_INFO` 로 채움. 두 호출의 진입 경로는 확인 필요 | 조회조건 콤보에 목록 표시, Plan Group 에 `NowGroupID` 기본값 설정 |
| S02 | Division 변경 | ClbDivision_SelectedIndexChanged 실행. `dtExptDiv` 의 SHEET_NAME 기준으로 시트 재구성(3717~3770) | 시트 목록 변경. Preparation Rate 는 division `40` 일 때만 생성 |
| S03 | Bucket 변경 | cboBucketType_SelectedIndexChanged 실행 | No Work 시트 표시 컬럼 변경 (`W` 14개, 그 외 18개) |
| S04 | 시트 선택 후 조회 | FindButton → FindData_Main:1257. 활성 시트 1개 기준으로 조회 엔드포인트 1개 호출 | 활성 시트에 결과 표시 |
| S05 | 행 입력, 수정, 삭제 후 저장 | SaveButton → 시트별 Save_* 메서드 → 저장 SP 1개 | 대상 테이블 INSERT, UPDATE, DELETE. SCM_SYS_LOG_BATCH 에 로그 INSERT |
| S06 | Yield(Elec.) 저장 | Save_YieldElec → `SCP.SCP0126_SAVE_YLD_ELEC` → FindData_Main 재조회 | 저장 후 재조회 결과 표시 |
| S07 | Batch Save 클릭 | BtnBatchSave_Click → FindData_Main | 조회 9개 경로 추출됨. BatchPopup 을 여는 코드는 확인 필요 |
| S08 | 팝업에서 일괄 저장 | btnButtonList_UsrButtonList_Click_Detected → SaveButton → SaveData:411 → `SCP.SCP0126_SAVE_NO_WORK_BATCH` | SCP_OPMZ_NO_WORK DELETE, INSERT. 로그 INSERT |
| S09 | Grid Line 콤보 선택 | SpdMain_ComboSelChange. `dtLineAll` 에서 LINE_NAME 조회, GetOperationByLine:3920 | 같은 행의 LINE_NAME, OPERATION_ID 채움 |
| S10 | Grid 붙여넣기 | SpdMain_ClipboardPasted(3970) | 붙여넣은 Line ID 기준 LINE_NAME 채움 |
| S11 | 엑셀 양식 받기, 엑셀 올리기 | BtnExcelForm_Click, BtnExcelUpload_Click. 엔드포인트 없음 | 처리 내용 확인 필요. 메타 SCM_ADM_EXCEL_COLUMNS 1행 있음 |
| S12 | 일자 선택 | SCP0126_SingleDatePopup. btnOK_Click:626 | `yyyyMMdd` 형식 일자 반환. 팝업 호출 위치 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입] Form_Load
   → 시트 8개 생성 (CreateSpread)
   → 조회조건 목록 (SCP.SCP0126_GET_CAPA_SEARCH_INFO, SCP.SCP0121_GET_SEARCH_INFO) ※ 호출 경로 확인 필요
[조건 변경] cboDivision → 시트 재구성 / cboBucketType → No Work 컬럼 변경
[조회] FindButton → FindData_Main:1257 → 활성 시트 조회 SP 1개
[편집] Grid 입력, 붙여넣기(SpdMain_ClipboardPasted), Line 콤보(SpdMain_ComboSelChange)
[저장] SaveButton → Save_* 1개 → 저장 SP → PR_SCM_SYS_LOG_BATCH
   → Save_YieldElec 은 FindData_Main 재조회
[일괄 저장] BatchPopup Form_Load → SCM.SCM0001_GET_DIVISION
   → btnButtonList → SaveData:411 → SCP.SCP0126_SAVE_NO_WORK_BATCH
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---|---|---|
| R01 | 조회는 활성 시트 1개만 대상임. `_sActiveSheetName` 값으로 ChangeSheet 분기 | FindData_Main 1169~1233, 1257 |
| R02 | No Work 조회 SP 는 `SCP0126_GET_NO_WORK`, `SCP0126_GET_NO_WORK_WEEK` 2개임. Bucket `W` 분기 여부 확인 필요 | endpoints.csv FindData_Main:1257 |
| R03 | No Work 저장 SP 는 `SCP0126_SAVE_NO_WORK`(Save_NoWork:1550), `SCP0126_SAVE_NO_WORK_WEEK`(Save_NoWork_Week:1736) 2개임. 선택 조건 확인 필요 | flow.csv |
| R04 | No Work 시트에서 `bucketType == "W"` 이면 NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 숨김. 그 외는 4개 표시 | SetVisibleSheetColumns 793~806 |
| R05 | Daily Capa 시트에서 `division.IndexOf("EE_UC") >= 0` 이면 CAPA, M_MIN, LANE, WIDE_YN 표시함 | SetVisibleSheetColumns 764~767 |
| R06 | R05 가 아니고 `division.IndexOf("EE") >= 0` 이면 CAPA 숨김, M_MIN, LANE, WIDE_YN 표시함 | 772~775 |
| R07 | R05, R06 둘 다 아니면 CAPA 표시, M_MIN, LANE, WIDE_YN 숨김 | 779~782 |
| R08 | Preparation Rate 시트는 `division == "40"` 일 때만 생성함 | CreateSpread:619 |
| R09 | Division 변경 시 `dtExptDiv` 의 SHEET_NAME 으로 시트를 다시 만듦. `dtExptDiv` 출처 확인 필요 | ClbDivision_SelectedIndexChanged 3717~3770 |
| R10 | Plan Group 기본값은 `FoxUserInfoContext.Current.NowGroupID` 임 | GetPlanGroupByUserID:346 |
| R11 | Plant, Line, Operation 목록 갱신 메서드는 `ORG_DIVISION_ID` 를 읽음 | RefreshPlantIdByDivision:394, RefreshLine:480 |
| R12 | 저장 SP 10개는 `PR_SCM_SYS_LOG_BATCH` 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv |
| R13 | 저장 SP 10개는 `SCM_ARR_SPL_CNT`, `SCM_ARR_SPL_VAL` 을 참조함. 저장 파라미터 구분자 형식 확인 필요 | endpoints.csv |
| R14 | `SCP0126_SAVE_NO_WORK_WEEK` 은 SCP_OPMZ_NO_WORK 에 UPDATE 없이 DELETE, INSERT 만 있음 | endpoints.csv |
| R15 | 조회 SP 9개와 `SCP0126_SAVE_NO_WORK_BATCH` 는 `STRING_SPLIT` 을 참조함. 분리 대상 파라미터 확인 필요 | endpoints.csv |
| R16 | `SCP0126_SAVE_NO_WORK_BATCH` 는 임시 테이블 #DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA, #DIVISION_INFO 를 만들고 SCP_OPMZ_NO_WORK 를 DELETE 후 INSERT 함 | endpoints.csv |
| R17 | BatchPopup 진입 시 txtWeek 초기값 `"1"`, clbDivision Enabled=false | InitControls:126, 128 |
| R18 | Grid Line 콤보 선택 시 LINE_NAME 은 `dtLineAll.Select("CODE = '" + lineId + "'")` 결과로 채움 | SpdMain_ComboSelChange |
| R19 | Grid 붙여넣기 시 Line ID 로 LINE_NAME 채움 | SpdMain_ClipboardPasted:3970 |
| R20 | SingleDatePopup 반환 일자 형식 `yyyyMMdd` (enUS) | btnOK_Click:626 |
| R21 | Yield(Elec.) 시트 헤더 2행. 나머지 7개 메타 시트 헤더 1행 | InitSpread:698 |
| R22 | 그리드 라벨 끝 `*` 은 메타 COLUMN_LABEL_NAME 원문 표기임. 입력 필수 검증 여부 확인 필요 | SCM_MST_SHEET_COLUMNS |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|
| `SCP.SCP0126_GET_CAPA_SEARCH_INFO` | `SCP0126_GET_CAPA_SEARCH_INFO` | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0121_GET_SEARCH_INFO` | `SCP0121_GET_SEARCH_INFO` | 위 10개 + SCP_OPMZ_PLAN_GR_M | 임시 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0126_GET_DAILY_CAPA` | `SCP0126_GET_DAILY_CAPA` | SCP_OPMZ_DDLY_CAPA, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M | 없음 |
| `SCP.SCP0126_GET_NO_WORK_WEEK` | `SCP0126_GET_NO_WORK_WEEK` | SCP_OPMZ_NO_WORK, SCM_SYS_CALENDAR_M, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP | 없음 |
| `SCP.SCP0126_GET_NO_WORK` | `SCP0126_GET_NO_WORK` | GET_NO_WORK_WEEK 와 같은 9개 | 없음 |
| `SCP.SCP0126_GET_SOP_EOP` | `SCP0126_GET_SOP_EOP` | SCP_OPMZ_SOP_EOP, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M | 없음 |
| `SCP.SCP0126_GET_RAMP_UP` | `SCP0126_GET_RAMP_UP` | SCP_OPMZ_RAMP_UP + GET_SOP_EOP 의 마스터 8개 | 없음 |
| `SCP.SCP0126_GET_RAMP_UP_ITVL` | `SCP0126_GET_RAMP_UP_ITVL` | SCP_OPMZ_RAMP_UP_ITVL + GET_SOP_EOP 의 마스터 8개 | 없음 |
| `SCP.SCP0126_GET_PREP_RT` | `SCP0126_GET_PREP_RT` | SCP_OPMZ_PREP_RT, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCP_OPMZ_PLAN_GR_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP | 없음 |
| `SCP.SCP0126_GET_UTIL_RT` | `SCP0126_GET_UTIL_RT` | SCP_OPMZ_UTIL_RT + GET_PREP_RT 마스터 8개 + SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR | 없음 |
| `SCP.SCP0126_GET_YLD_ELEC` | `SCP0126_GET_YLD_ELEC` | SCP_OPMZ_YLD_ELEC, SCM_MST_ITEM_SN, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCP_OPMZ_PLAN_GR_LINE_M, SCM_MST_ITEM_LINE_ASSIGN_SN, SCM_SYS_CALENDAR_M, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCP_OPMZ_SOP_EOP, SCP_OPMZ_PLAN_GR_M | 없음 |
| `SCP.SCP0126_SAVE_NO_WORK` | `SCP0126_SAVE_NO_WORK` | SCP_OPMZ_NO_WORK | SCP_OPMZ_NO_WORK(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_NO_WORK_WEEK` | `SCP0126_SAVE_NO_WORK_WEEK` | SCM_SYS_CALENDAR_M, SCP_OPMZ_NO_WORK | SCP_OPMZ_NO_WORK(I/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_DAILY_CAPA` | `SCP0126_SAVE_DAILY_CAPA` | SCP_OPMZ_DDLY_CAPA | SCP_OPMZ_DDLY_CAPA(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_SOP_EOP` | `SCP0126_SAVE_SOP_EOP` | SCP_OPMZ_SOP_EOP | SCP_OPMZ_SOP_EOP(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_RAMP_UP` | `SCP0126_SAVE_RAMP_UP` | SCP_OPMZ_RAMP_UP | SCP_OPMZ_RAMP_UP(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_RAMP_UP_ITVL` | `SCP0126_SAVE_RAMP_UP_ITVL` | SCP_OPMZ_RAMP_UP_ITVL | SCP_OPMZ_RAMP_UP_ITVL(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_PREP_RT` | `SCP0126_SAVE_PREP_RT` | SCP_OPMZ_PREP_RT | SCP_OPMZ_PREP_RT(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_UTIL_RT` | `SCP0126_SAVE_UTIL_RT` | SCP_OPMZ_UTIL_RT | SCP_OPMZ_UTIL_RT(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_YLD_ELEC` | `SCP0126_SAVE_YLD_ELEC` | SCP_OPMZ_YLD_ELEC | SCP_OPMZ_YLD_ELEC(I/U/D), SCM_SYS_LOG_BATCH(I) |
| `SCP.SCP0126_SAVE_NO_WORK_BATCH` | `SCP0126_SAVE_NO_WORK_BATCH` | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_NO_WORK | SCP_OPMZ_NO_WORK(I/D), SCM_SYS_LOG_BATCH(I), 임시 #DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA, #DIVISION_INFO |
| `SCM.SCM0001_GET_DIVISION` | `SCM0001_GET_DIVISION` | SCM_MST_DIVISION | 없음 |

- I, U, D 는 INSERT, UPDATE, DELETE 임
- 조회 SP 안의 이름 DIVISION_INFO, PLAN_GR_LINE, PLAN_GROUP_LINE, LINE_MASTER 는 테이블 목록에서 뺌. 실체(CTE 또는 테이블) 확인 필요
- `SCP.SCP0121_GET_SEARCH_INFO` 는 SCP0121 화면 SP 를 같이 씀
- 엔드포인트 이름은 화면설계서 §5, 단위테스트 근거 열과 같음

## 6. Division·권한별 변형

| 대상 | division | 변형 |
|---|---|---|
| Daily Capa | EE_UC | CAPA, M_MIN, LANE, WIDE_YN 표시. 표시 컬럼 18개 |
| Daily Capa | EE, EE_HD, EE_HG, EE_HM, EE_ST | CAPA 숨김. 표시 컬럼 17개 |
| Daily Capa | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | M_MIN, LANE, WIDE_YN 숨김. 표시 컬럼 15개 |
| Preparation Rate | 40 | 시트 생성 |
| Preparation Rate | 40 외 13개 | 시트 없음 |
| 전 시트 | Division 변경 시 | `dtExptDiv` SHEET_NAME 기준 재구성. 제외 시트 목록 확인 필요 |

- 메타 SCM_MST_SHEET_COLUMNS 는 division 14개에서 컬럼 수가 같음. 차이는 코드 분기에서만 생김
- grid_effective 는 Daily Capa 14개 division 을 18개, Preparation Rate 14개 division 을 13개로 집계함. 코드 분기와 시트 생성 조건이 반영되지 않은 값임. `division` 변수 값 실행 확인 필요

| 권한 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 오버라이드 버튼 | FindButton, SaveButton, EditButton (메인 897줄, 팝업 243줄) |
| 삭제 버튼 | 오버라이드 없음. 저장 SP 9개에 DELETE 있음. 행 상태 구분 방식 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 없음
- 엑셀 파일 입출력 2건: BtnExcelForm_Click, BtnExcelUpload_Click. 메타 SCM_ADM_EXCEL_COLUMNS 1행

## 8. 미확정·확인 필요

| No | 항목 | 확인 위치 |
|---:|---|---|
| 1 | FindData_Main:1257 의 시트별 조회 엔드포인트 짝 | SCP0126_CAPA.cs 1160~1257 |
| 2 | No Work 조회 GET_NO_WORK, GET_NO_WORK_WEEK 선택 조건 | 같은 위치 |
| 3 | No Work 저장 Save_NoWork, Save_NoWork_Week 선택 조건 | SaveButton 원문 |
| 4 | BtnBatchSave_Click 이 BatchPopup 을 여는지 | BtnBatchSave_Click 원문 |
| 5 | GetSearchInfo(324, 152), GetPlanGroupByUserID(358) 호출 경로 | Form_Load, InitControls 원문 |
| 6 | Save_* 8개의 저장 후 재조회 여부 | 각 Save_* 원문 |
| 7 | `dtExptDiv` 출처, SHEET_NAME 값 | ClbDivision_SelectedIndexChanged:3717 |
| 8 | Daily Capa division 별 표시 컬럼 15, 17, 18개 | AS-IS 실행 |
| 9 | SaveButton:252 의 SaveData 대상. 프레임워크 PersonalSettingPopup.SaveData 매칭은 이름 일치 결과임 | BatchPopup.cs:411 |
| 10 | 엑셀 업로드 처리 범위, 대상 시트 | BtnExcelUpload_Click 원문 |
| 11 | SingleDatePopup 호출 위치 | SpdMain_CellDoubleClick 원문 |
| 12 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 13 | 저장 전 필수값, 중복 검증 로직과 메시지 | Save_* 원문 |
