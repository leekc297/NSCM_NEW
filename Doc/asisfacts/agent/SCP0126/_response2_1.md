=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0126 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0126 |
| 화면명 | `SCP0126_CAPA` (폼 Text 원문) |
| 메뉴 위치 | 확인 필요 |
| 구성 | 메인 SCP0126_CAPA, 팝업 SCP0126_NoWork_BatchPopup(`No Work Batch Save Popup`), 팝업 SCP0126_SingleDatePopup |
| 시트 | 메인 8개(No Work, Daily Capa, SOP/EOP, Ramp-up(From/To), Ramp-up(Interval), Preparation Rate, Utilization Rate, Yield(Elec.)), 팝업 1개(No Work Popup) |
| Grid 구성 | HYBRID: 메타 SCM_MST_SHEET_COLUMNS 131행 + 코드 하드코딩, 코드 표시 변경 |

## 2. 화면 레이아웃

### 2-1. SCP0126_CAPA

props.csv 에 SplitContainer 없음. Dock 으로 상하 분할함.

```
SCP0126_CAPA (this)
├─ usrConditionPanel1   Dock=Top   1093x69   HidePanel      상 69 (12.0%)
│   └─ usrLayoutControl2   Dock=Fill  1093x69   (layoutControlGroup2 1130x69)
│       ├─ [조회조건] cboPlanGroup "Plan Group" 200 | cboDivision (라벨 확인 필요) 200
│       │            clbPlant "Plant" 200 | clbLine "Line" 200 | mrpPeriod "Period" 200
│       │            txtNickName "Nick Name" 200 | txtModel "Model" 200 | cboBucketType "Bucket" 200
│       ├─ [버튼]    btnExcelUpload "Excel upload" 100 | btnExcelForm "Excel Form" 100 | btnBatchSave "Batch Save" 100
│       └─ [여백]    emptySpaceItem1 361x25 | emptySpaceItem2 10x24
└─ spdMain   Dock=Fill   1093x505                              하 505 (88.0%)
    └─ spdMain_Sheet1 → 시트 8개 탭
usrLayoutControl1  Dock=Fill 657x184, parent 빈값. 배치 위치 확인 필요
```

- 조회조건 항목 높이 24, 25. 항목별 Location 미수록이라 줄 배치 확인 필요

### 2-2. SCP0126_NoWork_BatchPopup

```
SCP0126_NoWork_BatchPopup (this)
├─ usrConditionPanel1   Dock=Top   1034x70   HidePanel      상 70 (12.2%)
│   └─ usrLayoutControl2   Dock=Fill  1034x70   (layoutControlGroup2 1034x70)
│       ├─ [조회조건] drpPeriod "Period" 222 | clbDivision "Division" 160 | clbScmSite "Plant" 160
│       │            clbLine "Line" 160 | txtWeek "Week" 72
│       └─ [버튼]    btnButtonList 200x50
└─ spdMain   Dock=Fill   1034x504                              하 504 (87.8%)
    └─ spdMain_Sheet1 → 시트 No Work Popup
usrLayoutControl1  Dock=Fill 657x184, parent 빈값. 배치 위치 확인 필요
```

### 2-3. SCP0126_SingleDatePopup

```
SCP0126_SingleDatePopup (this)
└─ bg
    ├─ splitContainer1   Orientation, SplitterDistance, Size 확인 필요 (props.csv 잘림)
    │   ├─ Panel1
    │   │   └─ pnBack   Dock=Fill 281x182
    │   │       ├─ pn_Header → lblCaption
    │   │       ├─ pn_Controls → btn_PrevMonth | cmb_Years | cmb_Months | btn_NextMonth | label1 | label2
    │   │       ├─ dgv_Dates (일자 표)
    │   │       ├─ panel5
    │   │       └─ panel2
    │   └─ Panel2   Paint=splitContainer1_Panel2_Paint, 자식 컨트롤 없음
    ├─ panel1 → btnOK | btnCancel
    └─ panel4 → btnExit
```

- 분할 비율은 SplitterDistance 미수록으로 계산 못 함. 확인 필요

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrLayoutControl1 | UsrLayoutControl | 없음 | | | | 사용 여부 확인 필요 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | | | 조회조건 영역(접기) |
| usrLayoutControl2 | UsrLayoutControl | `usrLayoutControl2` | | | | 조회조건 Form 레이아웃 |
| cboPlanGroup | UsrComboBox | Plan Group | `NowGroupID` | 확인 필요 | CboPlanGroup_SelectedIndexChanged | Wijmo ComboBox |
| cboDivision | UsrCombo | 확인 필요 (LayoutControlItem 이름 `Division`, Text 행 없음) | 확인 필요 | 확인 필요 | ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlant | UsrCheckedList2 | Plant | 확인 필요 | 확인 필요 | ClbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 | Line | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| mrpPeriod | UsrMonthRangePicker | Period | 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate 2개(월) |
| txtNickName | UsrTextBox | Nick Name | 빈값 | 확인 필요 | 없음 | input text |
| txtModel | UsrTextBox | Model | 빈값 | 확인 필요 | 없음 | input text |
| cboBucketType | UsrCombo | Bucket | 확인 필요 (항목 drBucketDayRow, drBucketWeekhRow) | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| btnExcelUpload | UsrButton | Excel upload | | | BtnExcelUpload_Click | Button |
| btnExcelForm | UsrButton | Excel Form | | | BtnExcelForm_Click | Button |
| btnBatchSave | UsrButton | Batch Save | | | BtnBatchSave_Click | Button |
| spdMain | FpSpread (메인) | 없음 | 시트 8개 | | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ActiveSheetChanged, SpdMain_ActiveSheetChanging, SpdMain_ClipboardPasted, SpdMain_ComboSelChange | 탭 + Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | | | | FlexGrid 1개 |
| clbDivision | UsrCheckedList2 (팝업) | Division | Enabled=false | 확인 필요 | clbDivision_SelectedIndexChanged | Wijmo MultiSelect(비활성) |
| clbScmSite | UsrCheckedList2 (팝업) | Plant | 확인 필요 | 확인 필요 | ClbScmSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList2 (팝업) | Line | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtWeek | UsrTextBox (팝업) | Week | `"1"` | 확인 필요 | 없음 | input number |
| drpPeriod | UsrDateRangePicker3 (팝업) | Period | 확인 필요 | 확인 필요 | 없음 | Wijmo InputDate 2개 |
| btnButtonList | UsrButtonList (팝업) | 버튼 목록 확인 필요 | | | btnButtonList_UsrButtonList_Click_Detected | Button 묶음 |
| spdMain | FpSpread (팝업) | 없음 | 시트 No Work Popup | | SpdMain_CellClick, SCP0126_NoWork_BatchPopup_FormClosing(폼) | Wijmo FlexGrid |
| dgv_Dates | DataGridView | 없음 | | | dgvDates_CellEnter, dgv_Dates_SelectionChanged, dgv_Dates_MouseDoubleClick | Wijmo Calendar |
| cmb_Years | ComboBox | 확인 필요 | 확인 필요 | | cmb_Years_SelectedIndexChanged | Calendar 연도 선택 |
| cmb_Months | ComboBox | 확인 필요 | 확인 필요 | | cmb_Months_SelectedIndexChanged | Calendar 월 선택 |
| btn_PrevMonth | Button | 확인 필요 | | | btn_PrevMonth_Click | Calendar 이전 월 |
| btn_NextMonth | Button | 확인 필요 | | | btn_NextMonth_Click | Calendar 다음 월 |
| btnOK | Button | 확인 필요 | | | btnOK_Click | 확인 버튼 |
| btnCancel | Button | 확인 필요 | | | btnCancel_Click | 취소 버튼 |
| btnExit | Button | 확인 필요 | | | exitButton_Click | 팝업 닫기 |
| lblCaption, label1, label2 | Label | 확인 필요 | | | | 텍스트 |
| splitContainer1 | SplitContainer | 없음 | | | splitContainer1_Panel2_Paint | 레이아웃 div |

- 폼 이벤트: 메인 Form_Load, BatchPopup Form_Load, SCP0126_NoWork_BatchPopup_FormClosing, SingleDatePopup frmDatePicker_Load, frmDatePicker_Paint
- 비그리드 객체 이벤트: _defaultDataModel_Changed (InitEvent:751)

## 4. 그리드 명세

- 타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG 원문이 Fact Pack 에 없음. 메타 시트 8개 확인 필요
- 라벨 끝 `*` 은 메타 원문 표기임
- PRE_KEY_VALUES 는 메타 8개 시트에서 '기본' 표시. 화면 표시 여부 확인 필요

### 4-1. No Work (META, 헤더 1행, CreateSpread:595)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| CHK | V | 확인 필요 | META | 숨김 | 확인 필요 |
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| WEEK_NAME | Week* | 확인 필요 | META + 코드 | 폭 80 표시 | 확인 필요 |
| NO_WORK_DATE | Date* | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 80 | 확인 필요 |
| DAY_OF_WEEK | Day of Week | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 80 | 확인 필요 |
| OFF_TIME | Off Time(Day)* | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| NO_WORK_TYPE | Type | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| FIX | Fix | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 60 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META + 코드 | Bucket `W` 숨김, 그 외 60 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division 표시 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 Bucket `W` 14개, 그 외 18개.

### 4-2. Daily Capa (META, 헤더 1행, CreateSpread:596)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| YYYYMM | Month* | 확인 필요 | META | 전 division | 확인 필요 |
| CAPA | Capa* | 확인 필요 | META + 코드 | EE_UC 80, EE 계열 5개 숨김, 40·81 계열·82 80 | 확인 필요 |
| M_MIN | Coating Speed* | 확인 필요 | META + 코드 | EE 계열 6개 100, 그 외 숨김 | 확인 필요 |
| LANE | Lane* | 확인 필요 | META + 코드 | EE 계열 6개 60, 그 외 숨김 | 확인 필요 |
| WIDE_YN | Wide Y/N* | 확인 필요 | META + 코드 | EE 계열 6개 80, 그 외 숨김 | 확인 필요 |
| PRDN_OPER_RT | Efficiency(%) | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 EE_UC 18개, EE·EE_HD·EE_HG·EE_HM·EE_ST 17개, 40·81·81_HD·81_HG·81_HM·81_ST·81_UC·82 15개 (SetVisibleSheetColumns:764~782).

### 4-3. SOP/EOP (META, 헤더 1행, CreateSpread:597)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| TYPE | Type* | 확인 필요 | META | 전 division | 확인 필요 |
| DATE | Date* | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 16개.

### 4-4. Ramp-up(From/To) (META, 헤더 1행, CreateSpread:598)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| START_DATE | Start Date* | 확인 필요 | META | 전 division | 확인 필요 |
| END_DATE | End Date* | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY | Efficiency* | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 17개.

### 4-5. Ramp-up(Interval) (META, 헤더 1행, CreateSpread:599)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_TYPE | Line Type* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| START_DATE | Start Date* | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL1 | Interval 1(Day)* | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY1 | Efficiency 1(%)* | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL2 | Interval 2(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY2 | Efficiency 2(%) | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL3 | Interval 3(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY3 | Efficiency 3(%) | 확인 필요 | META | 전 division | 확인 필요 |
| ITVL4 | Interval 4(Day) | 확인 필요 | META | 전 division | 확인 필요 |
| EFCY4 | Efficiency 4(%) | 확인 필요 | META | 전 division | 확인 필요 |
| DESC | Desc | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 23개. 컬럼 순서는 메타 SEQ 확인 필요.

### 4-6. Preparation Rate (META, 헤더 1행, CreateSpread:619, division `40` 만 생성)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 40 | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 40 | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 40 | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 40 | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 40 | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 40 | 확인 필요 |
| FROM_DATE | From Date* | 확인 필요 | META | 40 | 확인 필요 |
| TO_DATE | To Date* | 확인 필요 | META | 40 | 확인 필요 |
| PREP_RT | Preparation Rate(%)* | 확인 필요 | META | 40 | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 40 | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 40 | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 40 | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 13개. 40 외 13개 division 은 시트 없음.

### 4-7. Utilization Rate (META, 헤더 1행, CreateSpread:625)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_ID | Line ID* | 확인 필요 | META | 전 division | 확인 필요 |
| LINE_NAME | Line Name* | 확인 필요 | META | 전 division | 확인 필요 |
| OPERATION_ID | Operation* | 확인 필요 | META | 전 division | 확인 필요 |
| FROM_DATE | From Date* | 확인 필요 | META | 전 division | 확인 필요 |
| TO_DATE | To Date* | 확인 필요 | META | 전 division | 확인 필요 |
| UTIL_RT | Utilization Rate(%)* | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 13개.

### 4-8. Yield(Elec.) (META, 헤더 2행, CreateSpread:629)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| OPMZ_PLAN_GR_NAME | Plan Group | 확인 필요 | META | 전 division | 확인 필요 |
| DIVISION_ID | Division | 확인 필요 | META | 전 division | 확인 필요 |
| PLANT_ID | Plant* | 확인 필요 | META | 전 division | 확인 필요 |
| ITEM_ID | Item* | 확인 필요 | META | 전 division | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 전 division | 확인 필요 |
| YYYYMM | Month* | 확인 필요 | META | 전 division | 확인 필요 |
| ELEC_POST | Elec Post | 확인 필요 | META | 전 division | 확인 필요 |
| ASSY | Assy | 확인 필요 | META | 전 division | 확인 필요 |
| VALID_YN | Valid | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATED_BY | Last Updated By | 확인 필요 | META | 전 division | 확인 필요 |
| LAST_UPDATE_DATE | Last Update Date | 확인 필요 | META | 전 division | 확인 필요 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | 확인 필요 | META | 확인 필요 | 확인 필요 |

표시 컬럼 수 12개. 2행 헤더 묶음은 메타 ATTRIBUTE1~5 확인 필요 (SetSheetHeaderColumn@InitSpread:698).

### 4-9. No Work Popup (HARDCODED, BatchPopup InitSpread:192~196)

| 컬럼 | 헤더 | 타입 | 출처 | 폭 | 정렬 | 편집 |
|---|---|---|---|---:|---|---|
| SEQ | Seq | Text | HARDCODED | 60 | Right | 확인 필요 |
| DAY_OF_WEEK | Day Of Week | Text | HARDCODED | 100 | Center | 확인 필요 |
| OFF_TIME | Off Time(Day) | Text | HARDCODED | 100 | Right | 확인 필요 |
| NO_WORK_TYPE | Type | Text | HARDCODED | 200 | Left | 확인 필요 |
| DESC | Desc | Text | HARDCODED | 200 | Left | 확인 필요 |

표시 컬럼 수 5개, division 차이 없음.

## 5. 액션 명세

| 트리거 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 메인 진입 | Form_Load | 시트 8개 생성, 조회조건 초기화 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, `SCP.SCP0121_GET_SEARCH_INFO` (호출 경로 확인 필요) | cboDivision, clbPlant, clbLine, cboPlanGroup 목록 |
| cboDivision 변경 | ClbDivision_SelectedIndexChanged | `dtExptDiv` SHEET_NAME 으로 시트 재구성 | 없음 | spdMain 시트 목록 |
| cboPlanGroup 변경 | CboPlanGroup_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| clbPlant 변경 | ClbPlant_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| cboBucketType 변경 | cboBucketType_SelectedIndexChanged | No Work 컬럼 표시 변경 | 없음 | No Work 14개 또는 18개 |
| 조회(FindButton) | FindData_Main:1257 | 활성 시트 1개 조회 | `SCP.SCP0126_GET_NO_WORK`, `SCP.SCP0126_GET_NO_WORK_WEEK`, `SCP.SCP0126_GET_DAILY_CAPA`, `SCP.SCP0126_GET_SOP_EOP`, `SCP.SCP0126_GET_RAMP_UP`, `SCP.SCP0126_GET_RAMP_UP_ITVL`, `SCP.SCP0126_GET_PREP_RT`, `SCP.SCP0126_GET_UTIL_RT`, `SCP.SCP0126_GET_YLD_ELEC` | 활성 시트 |
| 저장(SaveButton), No Work | Save_NoWork:1550 | 변경 행 저장 | `SCP.SCP0126_SAVE_NO_WORK` | 재조회 여부 확인 필요 |
| 저장, No Work | Save_NoWork_Week:1736 | 변경 행 저장 | `SCP.SCP0126_SAVE_NO_WORK_WEEK` | 재조회 여부 확인 필요 |
| 저장, Daily Capa | Save_DailyCapa:2041 | 변경 행 저장 | `SCP.SCP0126_SAVE_DAILY_CAPA` | 재조회 여부 확인 필요 |
| 저장, SOP/EOP | Save_SopEop:2263 | 변경 행 저장 | `SCP.SCP0126_SAVE_SOP_EOP` | 재조회 여부 확인 필요 |
| 저장, Ramp-up(From/To) | Save_Rampup:2546 | 변경 행 저장 | `SCP.SCP0126_SAVE_RAMP_UP` | 재조회 여부 확인 필요 |
| 저장, Ramp-up(Interval) | Save_Rampup_Itvl:2827 | 변경 행 저장 | `SCP.SCP0126_SAVE_RAMP_UP_ITVL` | 재조회 여부 확인 필요 |
| 저장, Preparation Rate | Save_PrepRt:3096 | 변경 행 저장 | `SCP.SCP0126_SAVE_PREP_RT` | 재조회 여부 확인 필요 |
| 저장, Utilization Rate | Save_UtilRt:3352 | 변경 행 저장 | `SCP.SCP0126_SAVE_UTIL_RT` | 재조회 여부 확인 필요 |
| 저장, Yield(Elec.) | Save_YieldElec:3559 | 변경 행 저장 후 FindData_Main | `SCP.SCP0126_SAVE_YLD_ELEC` | 재조회 결과 |
| btnBatchSave | BtnBatchSave_Click | FindData_Main 호출. 팝업 열기 확인 필요 | 조회 9개와 같음 | 확인 필요 |
| btnExcelUpload | BtnExcelUpload_Click | 엑셀 읽기 | 없음 | 확인 필요 |
| btnExcelForm | BtnExcelForm_Click | 양식 내려받기 | 없음 | 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick | 처리 확인 필요 | 없음 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | SingleDatePopup 호출 여부 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 전 | SpdMain_ActiveSheetChanging | 처리 확인 필요 | 없음 | 확인 필요 |
| 시트 전환 후 | SpdMain_ActiveSheetChanged | `_sActiveSheetName` 갱신 여부 확인 필요 | 없음 | 확인 필요 |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | Line ID 로 LINE_NAME 채움 | 없음 | LINE_NAME |
| Grid 콤보 선택 | SpdMain_ComboSelChange | LINE_NAME, OPERATION_ID 채움 | 없음 | LINE_NAME, OPERATION_ID |
| 데이터 모델 변경 | _defaultDataModel_Changed | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 진입 | Form_Load (BatchPopup) | InitControls → GetDivision:526 | `SCM.SCM0001_GET_DIVISION` | clbDivision 목록 |
| 팝업 조회조건 | GetSearchInfo:152 (진입점 미연결) | Plant, Line 목록 | `SCP.SCP0126_GET_CAPA_SEARCH_INFO` | clbScmSite, clbLine |
| 팝업 Division 변경 | clbDivision_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 Plant 변경 | ClbScmSite_SelectedIndexChanged | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 Grid 클릭 | SpdMain_CellClick (BatchPopup) | 처리 확인 필요 | 없음 | 확인 필요 |
| 팝업 버튼 | btnButtonList_UsrButtonList_Click_Detected | SaveButton → SaveData:411 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` | SCP_OPMZ_NO_WORK |
| 팝업 닫기 | SCP0126_NoWork_BatchPopup_FormClosing | 처리 확인 필요 | 없음 | 확인 필요 |
| 일자 팝업 진입 | frmDatePicker_Load | SelectionChanged, cmb_Months 이벤트 해제(113, 131) 후 재연결(135, 137) | 없음 | 달력 표시 |
| 일자 팝업 그리기 | frmDatePicker_Paint, splitContainer1_Panel2_Paint | 화면 그리기 | 없음 | 없음 |
| 일자 셀 이동 | dgvDates_CellEnter | 처리 확인 필요 | 없음 | 확인 필요 |
| 일자 선택 변경 | dgv_Dates_SelectionChanged | 핸들러 안 661/665, 689/693 해제·재연결 | 없음 | 선택 일자 |
| 일자 더블클릭 | dgv_Dates_MouseDoubleClick | 처리 확인 필요 | 없음 | 확인 필요 |
| 다음 월, 이전 월 | btn_NextMonth_Click, btn_PrevMonth_Click | 월 이동 | 없음 | dgv_Dates |
| 월, 연도 변경 | cmb_Months_SelectedIndexChanged, cmb_Years_SelectedIndexChanged | 달력 갱신 | 없음 | dgv_Dates |
| 확인 | btnOK_Click | `yyyyMMdd` 반환 (626) | 없음 | 호출 셀 |
| 취소, 닫기 | btnCancel_Click, exitButton_Click | 팝업 닫기 | 없음 | 값 변경 없음 |

## 6. 검증·메시지

| 구분 | 내용 |
|---|---|
| 조회조건 필수값 | Fact Pack 에 검증 코드, 메시지 키 없음. 확인 필요 |
| 저장 전 검증 | Save_* 8개 메서드 본문 미수록. 확인 필요 |
| 저장 SP 오류 메시지 | 미수록. 확인 필요 |
| 그리드 `*` 라벨 | 메타 원문 표기. 입력 필수 검증 연결 여부 확인 필요 |
| 팝업 저장 검증 | SaveData:411 본문 미수록. 확인 필요 |

## 7. 권한(C/R/U/D)

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 메인 오버라이드 | FindButton, SaveButton, EditButton (897줄) |
| 팝업 오버라이드 | FindButton, SaveButton, EditButton (243줄) |
| 삭제 | 별도 버튼 없음. 저장 SP 안 DELETE |
| btnButtonList | 버튼 목록, 권한 연동 확인 필요 |
| btnExcelUpload, btnExcelForm, btnBatchSave | 권한 연동 코드 미수록. 확인 필요 |

## 8. To-Be 전환 메모

| AS-IS | To-Be |
|---|---|
| FpSpread 시트 8개 (spdMain_Sheet1) | 탭 8개 + Wijmo FlexGrid. 탭 전환 시 SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged 처리 이관 |
| SetSheetHeaderColumn (메타 SCM_MST_SHEET_COLUMNS) | Oracle 메타 공통 Grid. Daily Capa, No Work 표시 분기는 화면 코드에 둠. division 별 메타 행 전환은 결정 필요 |
| Preparation Rate 생성 조건 `division == "40"` | 탭 표시 조건 |
| Yield(Elec.) 2행 헤더 | FlexGrid columnGroups |
| SpdMain_ComboSelChange | FlexGrid DataMap + cellEditEnded 에서 LINE_NAME, OPERATION_ID 채움 |
| SpdMain_ClipboardPasted | FlexGrid pasted 이벤트 |
| SCP0126_SingleDatePopup | Grid 날짜 편집기(InputDate). 반환 형식 `yyyyMMdd` 유지 |
| UsrConditionPanel HidePanel | 접히는 조회조건 영역 |
| 조회 SP 9개, `SCP0126_SAVE_NO_WORK_BATCH` 의 `STRING_SPLIT` | Oracle 분리 함수 또는 컬렉션 파라미터로 변환 |
| 저장 SP 10개의 `SCM_ARR_SPL_CNT`, `SCM_ARR_SPL_VAL` | Oracle 함수 존재 확인 필요 |
| 임시 테이블 #DATERANGE, #PATTERNWEEK, #PATTERNTEMP, #PATTERNDATA, #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | GTT 또는 WITH 절 |
| dbo 메타 TB_FX_* | NSCM 메뉴, 버튼 권한 메타 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | cboDivision 라벨 Text (SCP0126_CAPA.Designer.cs 531~540) |
| 2 | 조회조건 항목별 Location, 줄 배치 |
| 3 | usrLayoutControl1 (메인, 팝업) 배치 위치 |
| 4 | splitContainer1 Orientation, SplitterDistance, Size |
| 5 | SingleDatePopup 버튼, 라벨 Text |
| 6 | `cmb_Cal` (props.csv 310, 514, 528, 573, 614, 626, 714줄), `lbl_Today_Click`, `tr_Mins_Scroll` 배선 |
| 7 | btnButtonList 버튼 목록 |
| 8 | 메타 시트 8개 컬럼 타입, 편집 가능 여부, PRE_KEY_VALUES 표시 |
| 9 | FindData_Main 시트별 엔드포인트 짝 |
| 10 | 핸들러 본문 미수록 12개: CboPlanGroup_SelectedIndexChanged, ClbPlant_SelectedIndexChanged, SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_ActiveSheetChanging, SpdMain_ActiveSheetChanged, _defaultDataModel_Changed, clbDivision_SelectedIndexChanged, ClbScmSite_SelectedIndexChanged, SCP0126_NoWork_BatchPopup_FormClosing, dgvDates_CellEnter, dgv_Dates_MouseDoubleClick |

=== FILE: unit_test.md ===
# SCP0126 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0126-001 | 초기화 | 로그인, SCP0126 권한 있음 | 메뉴에서 화면 열기 | 없음 | spdMain 에 시트 생성. cboDivision, clbPlant, clbLine 목록 표시 | Form_Load, `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, SCP0126_GET_CAPA_SEARCH_INFO |
| TC-SCP0126-002 | 초기화 | 로그인 사용자 NowGroupID 있음 | 화면 열고 cboPlanGroup 값 확인 | 없음 | cboPlanGroup 값 = NowGroupID | GetPlanGroupByUserID, `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO |
| TC-SCP0126-003 | 초기화 | 메인 화면 열림 | BatchPopup 열기 | 없음 | clbDivision 목록 표시, 비활성. txtWeek = 1 | Form_Load(BatchPopup), `SCM.SCM0001_GET_DIVISION`, SCM0001_GET_DIVISION |
| TC-SCP0126-004 | 초기화 | BatchPopup 열림 | clbScmSite, clbLine 목록 확인 | 없음 | Plant, Line 목록 표시. GetSearchInfo:152 호출 경로 확인 필요 | GetSearchInfo, `SCP.SCP0126_GET_CAPA_SEARCH_INFO` |
| TC-SCP0126-005 | 조회 | cboBucketType Day, 시트 No Work 선택 | 조회 클릭 | cboDivision 81, mrpPeriod 1개월 | No Work 결과 표시. 엔드포인트 짝 확인 필요 | No Work, FindData_Main, `SCP.SCP0126_GET_NO_WORK`, SCP0126_GET_NO_WORK |
| TC-SCP0126-006 | 조회 | cboBucketType `W`, 시트 No Work | 조회 클릭 | cboDivision 81 | No Work 주 단위 결과 표시 | No Work, `SCP.SCP0126_GET_NO_WORK_WEEK`, SCP0126_GET_NO_WORK_WEEK |
| TC-SCP0126-007 | 조회 | 시트 Daily Capa | 조회 클릭 | cboDivision 81, mrpPeriod 1개월 | Daily Capa 결과 표시 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA`, SCP0126_GET_DAILY_CAPA |
| TC-SCP0126-008 | 조회 | 시트 SOP/EOP | 조회 클릭 | cboDivision 81 | SOP/EOP 결과 표시, 컬럼 16개 | SOP/EOP, `SCP.SCP0126_GET_SOP_EOP`, SCP0126_GET_SOP_EOP |
| TC-SCP0126-009 | 조회 | 시트 Ramp-up(From/To) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 17개 | Ramp-up(From/To), `SCP.SCP0126_GET_RAMP_UP`, SCP0126_GET_RAMP_UP |
| TC-SCP0126-010 | 조회 | 시트 Ramp-up(Interval) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 23개 | Ramp-up(Interval), `SCP.SCP0126_GET_RAMP_UP_ITVL`, SCP0126_GET_RAMP_UP_ITVL |
| TC-SCP0126-011 | 조회 | cboDivision 40, 시트 Preparation Rate | 조회 클릭 | mrpPeriod 1개월 | 결과 표시, 컬럼 13개 | Preparation Rate, `SCP.SCP0126_GET_PREP_RT`, SCP0126_GET_PREP_RT |
| TC-SCP0126-012 | 조회 | 시트 Utilization Rate | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 13개 | Utilization Rate, `SCP.SCP0126_GET_UTIL_RT`, SCP0126_GET_UTIL_RT |
| TC-SCP0126-013 | 조회 | 시트 Yield(Elec.) | 조회 클릭 | cboDivision 81 | 결과 표시, 컬럼 12개, 헤더 2행 | Yield(Elec.), `SCP.SCP0126_GET_YLD_ELEC`, SCP0126_GET_YLD_ELEC |
| TC-SCP0126-014 | 조회 | 시트 Daily Capa | 데이터 없는 조건으로 조회 | txtModel 에 없는 모델값 | 0행 표시. 안내 메시지 확인 필요 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-015 | 조회 | 시트 SOP/EOP, SP 오류 발생 환경 | 조회 클릭 | cboDivision 81 | 오류 메시지 표시, 화면 종료 없음. 메시지 문구 확인 필요 | SOP/EOP, `SCP.SCP0126_GET_SOP_EOP` |
| TC-SCP0126-016 | 조회 | 시트 No Work 조회 결과 있음 | txtNickName 입력 후 조회 | txtNickName 1건 값 | NICK_NAME 조건 반영 결과. 조건 적용 SP 확인 필요 | No Work, `SCP.SCP0126_GET_NO_WORK` |
| TC-SCP0126-017 | 저장 | No Work 조회됨, cboBucketType Day | 행 추가, 수정, 삭제 후 저장 | OFF_TIME, NO_WORK_TYPE | SCP_OPMZ_NO_WORK 반영, SCM_SYS_LOG_BATCH INSERT | No Work, Save_NoWork, `SCP.SCP0126_SAVE_NO_WORK`, SCP0126_SAVE_NO_WORK |
| TC-SCP0126-018 | 저장 | No Work 조회됨, cboBucketType `W` | 행 수정 후 저장 | WEEK_NAME, OFF_TIME | SCP_OPMZ_NO_WORK DELETE, INSERT. 로그 INSERT | No Work, Save_NoWork_Week, `SCP.SCP0126_SAVE_NO_WORK_WEEK`, SCP0126_SAVE_NO_WORK_WEEK |
| TC-SCP0126-019 | 저장 | Daily Capa 조회됨 | 행 추가, 수정, 삭제 후 저장 | CAPA, PRDN_OPER_RT | SCP_OPMZ_DDLY_CAPA 반영, 로그 INSERT | Daily Capa, Save_DailyCapa, `SCP.SCP0126_SAVE_DAILY_CAPA`, SCP0126_SAVE_DAILY_CAPA |
| TC-SCP0126-020 | 저장 | SOP/EOP 조회됨 | 행 추가 후 저장 | TYPE, DATE | SCP_OPMZ_SOP_EOP 반영, 로그 INSERT | SOP/EOP, Save_SopEop, `SCP.SCP0126_SAVE_SOP_EOP`, SCP0126_SAVE_SOP_EOP |
| TC-SCP0126-021 | 저장 | Ramp-up(From/To) 조회됨 | 행 수정 후 저장 | START_DATE, END_DATE, EFCY | SCP_OPMZ_RAMP_UP 반영, 로그 INSERT | Ramp-up(From/To), Save_Rampup, `SCP.SCP0126_SAVE_RAMP_UP`, SCP0126_SAVE_RAMP_UP |
| TC-SCP0126-022 | 저장 | Ramp-up(Interval) 조회됨 | 행 수정 후 저장 | ITVL1, EFCY1 | SCP_OPMZ_RAMP_UP_ITVL 반영, 로그 INSERT | Ramp-up(Interval), Save_Rampup_Itvl, `SCP.SCP0126_SAVE_RAMP_UP_ITVL`, SCP0126_SAVE_RAMP_UP_ITVL |
| TC-SCP0126-023 | 저장 | cboDivision 40, Preparation Rate 조회됨 | 행 수정 후 저장 | FROM_DATE, TO_DATE, PREP_RT | SCP_OPMZ_PREP_RT 반영, 로그 INSERT | Preparation Rate, Save_PrepRt, `SCP.SCP0126_SAVE_PREP_RT`, SCP0126_SAVE_PREP_RT |
| TC-SCP0126-024 | 저장 | Utilization Rate 조회됨 | 행 수정 후 저장 | UTIL_RT | SCP_OPMZ_UTIL_RT 반영, 로그 INSERT | Utilization Rate, Save_UtilRt, `SCP.SCP0126_SAVE_UTIL_RT`, SCP0126_SAVE_UTIL_RT |
| TC-SCP0126-025 | 저장 | Yield(Elec.) 조회됨 | 행 수정 후 저장 | ELEC_POST, ASSY | SCP_OPMZ_YLD_ELEC 반영, 로그 INSERT, 자동 재조회 | Yield(Elec.), Save_YieldElec, `SCP.SCP0126_SAVE_YLD_ELEC`, SCP0126_SAVE_YLD_ELEC, FindData_Main |
| TC-SCP0126-026 | 저장 | Daily Capa 조회됨, SP 오류 발생 환경 | 행 수정 후 저장 | CAPA | 오류 메시지 표시, 변경 행 유지. 문구 확인 필요 | Daily Capa, `SCP.SCP0126_SAVE_DAILY_CAPA` |
| TC-SCP0126-027 | 저장 | Ramp-up(From/To) 조회됨 | 변경 없이 저장 | 없음 | SP 호출 여부, 메시지 확인 필요 | Ramp-up(From/To), `SCP.SCP0126_SAVE_RAMP_UP` |
| TC-SCP0126-028 | 저장 | BatchPopup 열림 | drpPeriod, clbScmSite, clbLine, txtWeek 입력, spdMain 행 입력 후 btnButtonList 저장 클릭 | drpPeriod 1개월, txtWeek 1 | SCP_OPMZ_NO_WORK DELETE, INSERT. 로그 INSERT | No Work Popup, btnButtonList_UsrButtonList_Click_Detected, SaveData, `SCP.SCP0126_SAVE_NO_WORK_BATCH`, SCP0126_SAVE_NO_WORK_BATCH |
| TC-SCP0126-029 | 저장 | BatchPopup 열림, SP 오류 발생 환경 | btnButtonList 저장 클릭 | drpPeriod 1개월 | 오류 메시지 표시. 문구 확인 필요 | `SCP.SCP0126_SAVE_NO_WORK_BATCH` |
| TC-SCP0126-030 | 이벤트 | 화면 열림 | cboDivision 값 변경 | 81 → 40 | 시트 재구성, Preparation Rate 시트 생성 | ClbDivision_SelectedIndexChanged, Preparation Rate |
| TC-SCP0126-031 | 이벤트 | 화면 열림 | cboPlanGroup 값 변경 | 다른 Plan Group 1건 | 처리 결과 확인 필요 | CboPlanGroup_SelectedIndexChanged |
| TC-SCP0126-032 | 이벤트 | 화면 열림 | clbPlant 체크 변경 | Plant 1건 | 처리 결과 확인 필요 | ClbPlant_SelectedIndexChanged |
| TC-SCP0126-033 | 이벤트 | 시트 No Work 활성 | cboBucketType 변경 | Day → `W` | NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 숨김 | cboBucketType_SelectedIndexChanged, No Work |
| TC-SCP0126-034 | 이벤트 | 시트 No Work 활성 | cboBucketType 변경 | `W` → Day | 위 4개 컬럼 표시 (80, 80, 60, 60) | cboBucketType_SelectedIndexChanged, No Work |
| TC-SCP0126-035 | 이벤트 | 화면 열림 | btnExcelUpload 클릭 후 파일 선택 | 엑셀 1개 | 그리드 반영 범위 확인 필요 | BtnExcelUpload_Click |
| TC-SCP0126-036 | 이벤트 | 화면 열림 | btnExcelForm 클릭 | 없음 | 양식 파일 내려받기. 컬럼 구성 확인 필요 | BtnExcelForm_Click |
| TC-SCP0126-037 | 이벤트 | 화면 열림 | btnBatchSave 클릭 | 없음 | FindData_Main 호출. BatchPopup 열림 여부 확인 필요 | BtnBatchSave_Click, FindData_Main |
| TC-SCP0126-038 | 이벤트 | 시트 조회됨 | spdMain 셀 클릭 | 1행 | 처리 결과 확인 필요 | SpdMain_CellClick |
| TC-SCP0126-039 | 이벤트 | SOP/EOP 조회됨 | spdMain DATE 셀 더블클릭 | 1행 | SingleDatePopup 열림 여부 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0126-040 | 이벤트 | 시트 No Work 활성 | Daily Capa 탭 클릭 | 없음 | 전환 전 처리 확인 필요 | SpdMain_ActiveSheetChanging |
| TC-SCP0126-041 | 이벤트 | 시트 No Work 활성 | Daily Capa 탭 클릭 후 조회 | 없음 | 조회 대상 = Daily Capa | SpdMain_ActiveSheetChanged, Daily Capa |
| TC-SCP0126-042 | 이벤트 | Daily Capa 조회됨 | spdMain LINE_ID 칸에 Line ID 붙여넣기 | Line ID 1건 | LINE_NAME 자동 채움 | SpdMain_ClipboardPasted |
| TC-SCP0126-043 | 이벤트 | Daily Capa 행 추가 | spdMain Line 콤보 선택 | Line 1건 | LINE_NAME, OPERATION_ID 채움 | SpdMain_ComboSelChange |
| TC-SCP0126-044 | 이벤트 | 시트 조회됨 | 셀 값 변경 | 1셀 | 처리 결과 확인 필요 | _defaultDataModel_Changed |
| TC-SCP0126-045 | 이벤트 | BatchPopup 열림 | clbDivision 변경 시도 | 없음 | 비활성으로 변경 안 됨. 핸들러 처리 확인 필요 | clbDivision_SelectedIndexChanged |
| TC-SCP0126-046 | 이벤트 | BatchPopup 열림 | clbScmSite 체크 변경 | Plant 1건 | clbLine 목록 갱신 여부 확인 필요 | ClbScmSite_SelectedIndexChanged |
| TC-SCP0126-047 | 이벤트 | BatchPopup 행 있음 | spdMain 셀 클릭 | 1행 | 처리 결과 확인 필요 | SpdMain_CellClick(BatchPopup), No Work Popup |
| TC-SCP0126-048 | 이벤트 | BatchPopup 열림 | 창 닫기 | 없음 | 팝업 종료. 처리 확인 필요 | SCP0126_NoWork_BatchPopup_FormClosing |
| TC-SCP0126-049 | 이벤트 | SingleDatePopup 열림 | 팝업 표시 확인 | 없음 | 현재 월 달력 표시 | frmDatePicker_Load |
| TC-SCP0126-050 | 이벤트 | SingleDatePopup 열림 | 창 다시 그리기 | 없음 | 오류 없이 표시 | frmDatePicker_Paint, splitContainer1_Panel2_Paint |
| TC-SCP0126-051 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 셀 이동 | 날짜 1개 | 처리 결과 확인 필요 | dgvDates_CellEnter |
| TC-SCP0126-052 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 날짜 선택 | 날짜 1개 | 선택 일자 바뀜, 이벤트 중복 실행 없음 | dgv_Dates_SelectionChanged |
| TC-SCP0126-053 | 이벤트 | SingleDatePopup 열림 | dgv_Dates 더블클릭 | 날짜 1개 | 처리 결과 확인 필요 | dgv_Dates_MouseDoubleClick |
| TC-SCP0126-054 | 이벤트 | SingleDatePopup 열림 | btn_NextMonth 클릭 | 없음 | 다음 월 달력 표시 | btn_NextMonth_Click |
| TC-SCP0126-055 | 이벤트 | SingleDatePopup 열림 | btn_PrevMonth 클릭 | 없음 | 이전 월 달력 표시 | btn_PrevMonth_Click |
| TC-SCP0126-056 | 이벤트 | SingleDatePopup 열림 | cmb_Months 변경 | 월 1개 | 선택 월 달력 표시 | cmb_Months_SelectedIndexChanged |
| TC-SCP0126-057 | 이벤트 | SingleDatePopup 열림 | cmb_Years 변경 | 연도 1개 | 선택 연도 달력 표시 | cmb_Years_SelectedIndexChanged |
| TC-SCP0126-058 | 이벤트 | SingleDatePopup 날짜 선택됨 | btnOK 클릭 | 2026-12-15 | `20261215` 반환, 팝업 닫힘 | btnOK_Click |
| TC-SCP0126-059 | 이벤트 | SingleDatePopup 열림 | btnCancel 클릭 | 없음 | 값 변경 없이 닫힘 | btnCancel_Click |
| TC-SCP0126-060 | 이벤트 | SingleDatePopup 열림 | btnExit 클릭 | 없음 | 값 변경 없이 닫힘 | exitButton_Click |
| TC-SCP0126-061 | division | cboDivision EE_UC, Daily Capa 조회 | 컬럼 확인 | 없음 | CAPA, M_MIN, LANE, WIDE_YN 표시. 18개 | Daily Capa, SetVisibleSheetColumns, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-062 | division | cboDivision EE, Daily Capa 조회 | 컬럼 확인 | 없음 | CAPA 숨김. 17개 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-063 | division | cboDivision 81, Daily Capa 조회 | 컬럼 확인 | 없음 | M_MIN, LANE, WIDE_YN 숨김. 15개 | Daily Capa, `SCP.SCP0126_GET_DAILY_CAPA` |
| TC-SCP0126-064 | division | cboDivision 82 | 시트 탭 확인 | 없음 | Preparation Rate 시트 없음 | Preparation Rate, ClbDivision_SelectedIndexChanged |
| TC-SCP0126-065 | division | cboDivision 40 | 시트 탭 확인 | 없음 | Preparation Rate 시트 있음 | Preparation Rate, CreateSpread |
| TC-SCP0126-066 | 그리드 | No Work 조회됨, Bucket Day | 컬럼 헤더 확인 | 없음 | 헤더 18개 메타 라벨 원문과 일치 | No Work |
| TC-SCP0126-067 | 그리드 | Yield(Elec.) 조회됨 | 헤더 확인 | 없음 | 헤더 2행. 묶음 구성 메타 ATTRIBUTE 확인 필요 | Yield(Elec.) |
| TC-SCP0126-068 | 그리드 | BatchPopup 열림 | spdMain 헤더 확인 | 없음 | Seq, Day Of Week, Off Time(Day), Type, Desc 5개. 폭 60, 100, 100, 200, 200 | No Work Popup |
| TC-SCP0126-069 | 그리드 | Utilization Rate, Ramp-up(Interval) 조회됨 | 컬럼 헤더 확인 | 없음 | 각 13개, 23개 메타 라벨 원문과 일치 | Utilization Rate, Ramp-up(Interval) |
| TC-SCP0126-070 | 권한 | 조회 권한만 있는 그룹 사용자 | 화면 열고 저장 시도 | 없음 | 저장 버튼 상태 확인 필요 (TB_FX_GroupMenuAuth 3행 값 확인 필요) | SaveButton, `SCP.SCP0126_SAVE_NO_WORK` |

- 주석 처리 호출(SCP0126_NoWork_BatchPopup.cs 527줄)은 테스트 대상에서 제외함
- 핸들러 32개, 엔드포인트 22개, 시트 9개가 근거 열에 1건 이상 있음
