# SCP0123 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 기본값 | 변경 이벤트 | 비고 |
|---:|---|---|---|---|---|---|
| 1 | Division | cboDivision | UsrCombo | 확인 필요 | cboDivision_SelectedIndexChanged | 목록 원천 dtDivision_GM (LookupCommon) 확인 필요 |
| 2 | Plan Group | cboPlanGroup | UsrComboBox | 확인 필요 | CboPlanGroup_SelectedIndexChanged | RefreshPlanGroupByDivision:211. 사용자 그룹 기준 목록 후보 GetPlanGroupByUserID (NowGroupID, SCP0121_GET_SEARCH_INFO) 호출 여부 확인 필요 |
| 3 | Plan Date | cboPlanDate | UsrCombo | 확인 필요 | CboPlanDate_SelectedIndexChanged | RefreshPlanDate:220 |
| 4 | Plan Date | dpPlanDate_Days | UsrDatePicker | 오늘 날짜 (RefreshPlanDate:230) | DpPlanDate_Days_ValueChanged | cboPlanDate 와 표시 전환 조건 확인 필요 |

- 조회 인자는 FindData_Main:379, 380, 393 의 GetCheckedListValue(CODE) 값임. 인자 이름, 순서 확인 필요
- 순서는 Designer 위치값 미추출로 확인 필요

## 2. 액션별 호출 API 후보

### 2-1. 메인 폼

| 액션 | AS-IS 경로 | API 후보 (SP) | 비고 |
|---|---|---|---|
| 조회 | FindButton → FindData_Main → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | Plan Control 시트 |
| Grid 셀 클릭 | SpdMain_CellClick → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | 분기 조건 확인 필요 |
| Grid 셀 클릭 | SpdMain_CellClick → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN | Status 시트 |
| Grid 셀 클릭 | SpdMain_CellClick → SaveData | SCP0123_SAVE_PLAN_CTRL_ACTV_RUN | SaveData 호출 4곳 (1054, 1095, 1143, 1180줄) |
| Grid 셀 클릭 | SpdMain_CellClick → GoPage | UP_FX_GetGSCMAuthenticationMenuList | 메뉴 권한 확인 뒤 화면 이동. 대상 화면 값 원천 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL | |
| Grid 콤보 변경 | SpdMain_ComboSelChange → GetDataSet_Main | SCP0123_GET_PLAN_CONTROL | 콤보 컬럼 확인 필요 |
| Grid 키 입력 | SpdMain_KeyPress | 없음 | 처리 내용 확인 필요 |
| 상태 주기 조회 | timerStatus.Tick → CheckEngineStatus → FindData_Sub | SCP0123_GET_PLAN_ENGINE_RUN, SCP0123_GET_PLAN_CONTROL | Interval 확인 필요 |
| 조회조건 변경 | cboDivision, cboPlanGroup, cboPlanDate, dpPlanDate_Days 변경 | 없음 | 하위 콤보 재구성 (RefreshPlanGroupByDivision, RefreshPlanDate, RefreshPlanID) |

- CellClick 분기 컬럼 후보: CONFIRM (라벨 Action), DETAIL (라벨 Detail), LINK (라벨 Link), LINK_ADDRESS. 컬럼명 기준 후보이며 분기 원문 확인 필요

### 2-2. 팝업 SCP0123_PlanIDCreatePopup

| 액션 | AS-IS 경로 | API 후보 (SP) | 비고 |
|---|---|---|---|
| 팝업 열기 | Form_Load → InitControls | UP_FX_GetCommonDataList (LookupCommon) | 콤보 목록 |
| 팝업 열기 | Form_Load → InitControls → GetInitInfo | SCP0123_GET_PLAN_ID_CREATE_INFO | 결과 Set_PlanID_Info 로 화면 채움 |
| Create Plan | BtnCreatePlan_Click → SaveData | SCP0123_SAVE_PLAN_ID_CREATE | SCP_OPMZ_PLAN_M INSERT, 내부 SCP0123_SAVE_PLAN_CTRL_ACTV_RUN 실행 |
| Close | BtnClose_Click | 없음 | |
| 생산 기준 변경 | CboProdCd_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| 선적 기준 변경 | CboShipCd_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| No Frozen 체크 | ChkProdNoFrozen_CheckedChanged, ChkCellNoFrozen_CheckedChanged, ChkShipNoFrozen_CheckedChanged | 없음 | 종료일 입력 활성 변경 여부 확인 필요 |

SCP0123_GET_PLAN_ID_CREATE_INFO 결과 컬럼 (Set_PlanID_Info 206~233줄):

| 컬럼 | 줄 | 화면 대상 |
|---|---:|---|
| PROD_REF_SYS_DIVS_CD | 206 | 확인 필요 |
| PROD_REF_SYS_PLAN_ID | 207 | 확인 필요 |
| PMDU_PROD_FRZ_END_YYYYMMDD | 208 | 확인 필요 |
| CELL_PROD_FRZ_END_YYYYMMDD | 209 | 확인 필요 |
| SHIP_REF_SYS_DIVS_CD | 211 | 확인 필요 |
| SHIP_REF_SYS_PLAN_ID | 212 | 확인 필요 |
| SHIP_FRZ_END_YYYYMMDD | 213 | 확인 필요 |
| OPMZ_PRAM_TP_CD | 215 | 확인 필요 |
| OPMZ_PLAN_DESC | 216 | 확인 필요 |
| PLAN_END_YYYYMMDD | 219 | 확인 필요 |
| PROD_NO_FROZEN_YN | 223 | 확인 필요 |
| CELL_NO_FROZEN_YN | 228 | 확인 필요 |
| SHIP_NO_FROZEN_YN | 233 | 확인 필요 |

## 3. Division 별 Grid 변형

| 시트 | 컬럼 수 | division 차이 |
|---|---:|---|
| Plan Control | 22 | 14개 division 같음 |
| Status | 7 | 14개 division 같음 |

- 분기 코드 0건. 메타 1벌로 구성함

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0123 행 3건. C/R/U/D 값 미추출, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 6건. 조회조건 저장 항목 확인 필요 |
| 화면 이동 권한 | GoPage:816 이 UP_FX_GetGSCMAuthenticationMenuList 로 사용자 메뉴 권한 조회함 |
| 사용자 그룹 | GetPlanGroupByUserID:327 이 FoxUserInfoContext.Current.NowGroupID 읽음 |
| 저장 버튼 권한 | 저장 경로 2개 (Grid 셀 클릭 SaveData, 팝업 Create Plan). 버튼 권한 체크 코드 미추출, 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SpdMain_CellClick 분기 조건과 4개 API 대응 |
| 2 | 팝업을 여는 메인 폼 지점 |
| 3 | timerStatus Interval, 시작, 중지 조건 |
| 4 | Plan Date 조건 2개 (cboPlanDate, dpPlanDate_Days) 표시 전환 조건 |
| 5 | GetPlanGroupByUserID (SCP0121_GET_SEARCH_INFO) 호출 여부 |
| 6 | LookupCommon 마스터 코드 4건 값 |
| 7 | SaveData 호출 5곳의 PersonalSettingPopup.SaveData 해석 여부 (이름 충돌) |
| 8 | 팝업 라벨 미추출 컨트롤 13개 (props.csv 707줄 이후) |
| 9 | Plan Control 라벨=컬럼명 7건 숨김 여부 |
| 10 | 팝업 Form_Load 배선 2곳 (.ctor:70, 86) 생성자 구분 |
| 11 | TB_FX_GroupMenuAuth 3건 권한 값 |
