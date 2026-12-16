# SCP0126 TO-BE 설계 입력

## 1. 조회조건

### 1-1. 메인

| 순서 | 컨트롤 | 라벨 | 유형 | 연동 |
|---:|---|---|---|---|
| 1 | cboPlanGroup | Plan Group | 단일 선택 | CboPlanGroup_SelectedIndexChanged |
| 2 | cboDivision | 확인 필요 | 단일 선택 | ClbDivision_SelectedIndexChanged. 시트 재생성, Plant, Line, Operation 목록 갱신 |
| 3 | clbPlant | Plant | 다중 선택 | ClbPlant_SelectedIndexChanged |
| 4 | clbLine | Line | 다중 선택 | |
| 5 | mrpPeriod | Period | 월 범위 | |
| 6 | txtNickName | Nick Name | 텍스트 | |
| 7 | txtModel | Model | 텍스트 | |
| 8 | cboBucketType | Bucket | 단일 선택 | cboBucketType_SelectedIndexChanged. No Work 컬럼 표시 변경 |

- 순서는 controls.csv 선언 순서가 아니라 화면 표시 위치 기준이어야 함. Location 값 확인 필요
- 콤보 원천: Division, Plant, Line, Operation 은 `SCP.SCP0126_GET_CAPA_SEARCH_INFO`, Plan Group 은 `SCP.SCP0121_GET_SEARCH_INFO` 후보. 호출 경로 확인 필요
- Plan Group 기본값은 `FoxUserInfoContext.Current.NowGroupID` 를 씀 (GetPlanGroupByUserID:346)

### 1-2. BatchPopup

| 컨트롤 | 라벨 | 유형 | 초기값 |
|---|---|---|---|
| drpPeriod | Period | 일자 범위 | 확인 필요 |
| clbDivision | Division | 다중 선택 | 비활성 |
| clbScmSite | Plant | 다중 선택 | ClbScmSite_SelectedIndexChanged |
| clbLine | Line | 다중 선택 | |
| txtWeek | Week | 숫자 | 1 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러, 메서드 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | 확인 필요 (GetSearchInfo 진입점 미연결) | 조회조건 API 1개 (SCP0126_GET_CAPA_SEARCH_INFO, SCP0121_GET_SEARCH_INFO) |
| 조회 | FindButton > FindData_Main | 활성 시트 기준 GET 9개 중 1개 | 시트별 조회 API 9개 또는 시트 구분 파라미터 1개 API |
| 저장 (No Work, Bucket Day) | SaveButton > Save_NoWork | SCP0126_SAVE_NO_WORK | No Work 저장 API |
| 저장 (No Work, Bucket Week) | SaveButton > Save_NoWork_Week | SCP0126_SAVE_NO_WORK_WEEK | No Work 주 저장 API. Bucket 분기 확인 필요 |
| 저장 (Daily Capa) | Save_DailyCapa | SCP0126_SAVE_DAILY_CAPA | Daily Capa 저장 API |
| 저장 (SOP/EOP) | Save_SopEop | SCP0126_SAVE_SOP_EOP | SOP/EOP 저장 API |
| 저장 (Ramp-up(From/To)) | Save_Rampup | SCP0126_SAVE_RAMP_UP | Ramp-up 저장 API |
| 저장 (Ramp-up(Interval)) | Save_Rampup_Itvl | SCP0126_SAVE_RAMP_UP_ITVL | Ramp-up Interval 저장 API |
| 저장 (Preparation Rate) | Save_PrepRt | SCP0126_SAVE_PREP_RT | Preparation Rate 저장 API |
| 저장 (Utilization Rate) | Save_UtilRt | SCP0126_SAVE_UTIL_RT | Utilization Rate 저장 API |
| 저장 (Yield(Elec.)) | Save_YieldElec | SCP0126_SAVE_YLD_ELEC, 이후 FindData_Main 재조회 | Yield 저장 API + 재조회 |
| Batch Save | BtnBatchSave_Click | FindData_Main 조회 9개 | 팝업 열기 여부 확인 필요 |
| Excel upload | BtnExcelUpload_Click | 엔드포인트 없음 | FE 엑셀 읽기 후 Grid 반영. 메타 SCM_ADM_EXCEL_COLUMNS 1행 확인 필요 |
| Excel Form | BtnExcelForm_Click | 엔드포인트 없음 | FE 양식 내려받기 |
| 팝업 진입 | BatchPopup Form_Load > GetDivision | SCM0001_GET_DIVISION | Division 목록 API |
| 팝업 저장 | btnButtonList_UsrButtonList_Click_Detected > SaveButton > SaveData | SCP0126_SAVE_NO_WORK_BATCH | No Work 일괄 저장 API |
| Grid 콤보 변경 | SpdMain_ComboSelChange | 없음 (dtLineCombo, dtLineAll 로컬 조회) | Line 선택 시 LINE_NAME 채움, Plant 기준 Operation 채움 (GetOperationByLine:3920) |
| Grid 붙여넣기 | SpdMain_ClipboardPasted | 없음 | 붙여넣은 Line ID 로 LINE_NAME 채움 (3970) |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | SingleDatePopup 호출 여부 확인 필요. TO-BE 는 Grid 날짜 편집기 |

## 3. division별 Grid 변형 요약

| 시트 | 변형 조건 | 내용 |
|---|---|---|
| Daily Capa | `division.IndexOf("EE_UC") >= 0` | CAPA, M_MIN, LANE, WIDE_YN 표시 (18개) |
| Daily Capa | EE_UC 아님, `IndexOf("EE") >= 0` | CAPA 숨김 (17개) |
| Daily Capa | 그 외 (40, 81 계열 7개, 82) | M_MIN, LANE, WIDE_YN 숨김 (15개) |
| Preparation Rate | `division == "40"` | 40 에서만 시트 생성 |
| No Work | Bucket `W` | NO_WORK_DATE, DAY_OF_WEEK, VALID_YN, FIX 숨김 (14개) |
| 전 시트 | Division 변경 | `dtExptDiv` SHEET_NAME 기준 시트 재구성. 출처 확인 필요 |

- TO-BE 는 메타(SCM_MST_SHEET_COLUMNS) 공통 Grid 에 위 조건을 화면 코드로 얹어야 함. division 별 메타 행으로 옮길지 결정 필요

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_ProgramInfo | 1행 (화면ID SCP0126) |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값은 CSV 원문 확인 필요 |
| 오버라이드 버튼 | FindButton, SaveButton, EditButton (메인 897줄, 팝업 243줄) |
| 삭제 버튼 | 오버라이드 추출 없음. 저장 SP 9개가 DELETE 를 포함하므로 행 삭제는 저장 안에서 처리함. 행 상태 구분 방식 확인 필요 |
| 팝업 버튼 | btnButtonList (UsrButtonList). 버튼 목록, 권한 연동 확인 필요 |

## 5. 미확정 사항

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | FindData_Main 시트별 SP 짝, No Work 의 NO_WORK / NO_WORK_WEEK 분기 | SCP0126_CAPA.cs 1160~1257 원문 |
| 2 | Batch Save 버튼이 BatchPopup 을 여는지 | BtnBatchSave_Click 원문 |
| 3 | 메인 진입 시 조회조건 SP 호출 경로 | Form_Load, InitControls 원문 |
| 4 | Save_* 8개 저장 뒤 재조회 여부 | 각 Save_* 원문 |
| 5 | Daily Capa division 표시 컬럼 수 15/17/18 | AS-IS 실행 확인 |
| 6 | `dtExptDiv` 시트 제외 목록 출처 | ClbDivision_SelectedIndexChanged:3717 원문 |
| 7 | 메인 Division 라벨 Text | SCP0126_CAPA.Designer.cs 531~540 원문 |
| 8 | SingleDatePopup 호출 위치, `cmb_Cal`, `lbl_Today_Click`, `tr_Mins_Scroll` | SCP0126_SingleDatePopup.cs, designer.cs 원문 |
| 9 | SingleDatePopup SplitContainer Orientation, SplitterDistance | props.csv 전체 |
| 10 | PRE_KEY_VALUES 표시 여부 | 메타 VISIBLE_FLAG, 실행 화면 |
| 11 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 12 | SaveButton:252 의 SaveData 대상 | 프레임워크 PersonalSettingPopup.SaveData 매칭은 이름 일치 결과임. 로컬 SaveData(BatchPopup.cs:411) 확인 |
