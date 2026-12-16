# SCP0013 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | TO-BE 컴포넌트 | 필수 | 초기값 출처 | 변경 시 동작 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | ComboBox | Y | 확인 필요 | 기간 재계산(`SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`), Grid 헤더 재생성 |
| 2 | cboOperationGroup | Operation Group* | ComboBox | Y | 확인 필요 | Grid 헤더 재생성 |
| 3 | cboPlanDate | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, 기간 재계산(`SCP.SCM0001_GET_SCP_DAY_PERIOD`), Grid 헤더 재생성 |
| 4 | cboPlanType | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, Grid 헤더 재생성 |
| 5 | cboPlanSeq | 확인 필요 | ComboBox | 확인 필요 | 확인 필요 | Fix 버튼 활성 판정, Grid 헤더 재생성 |
| 6 | cboBucketType | 확인 필요 | ComboBox | 확인 필요 | `DM.DM0003_GET_BUCKET_TYPE_CODE` | Grid 헤더 재생성, 버킷 컬럼 표시 |
| 7 | dCalendar | 확인 필요 | 기간 입력 | 확인 필요 | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | |
| 8 | clbPlantSite | 확인 필요 | MultiSelect | 확인 필요 | 확인 필요 | ClbPlantSite_SelectedIndexChanged, 호출 API 없음 |
| 9 | cboCellTypeGr | Cell Type Gr | MultiSelect | N | 확인 필요 | Line 목록 재조회(`SCP.SCP0013_GET_LINE_LIST`) |
| 10 | clbLine | 확인 필요 | MultiSelect | 확인 필요 | `SCP.SCP0013_GET_LINE_LIST` | |
| 11 | cboElectrode | Electrode | MultiSelect | N | LookupCommon 코드 확인 필요 | |
| 12 | clbExtraSpec | Extra Spec | MultiSelect | N | `SCP.SCP0013_GET_EXTRA_SPEC` (진입점 확인 필요) | |
| 13 | txtItemId + btnItemId | 확인 필요 | 입력 + 버튼 | N | | btnItemId_Click, 호출 API 없음 |
| 14 | txtModel | 확인 필요 | 입력 | N | | |
| 15 | txtNickName | 확인 필요 | 입력 | N | | |
| 16 | chkAll | ALL | checkbox | N | | Grid 헤더 재생성 |
| 17 | chkSum | Sum | checkbox (숨김, 기본 체크) | N | | M_, W_ 컬럼 표시 |
| 18 | chkLineAssign | Line Assign | checkbox (숨김, 기본 체크) | N | | 확인 필요 |

조회 SP 파라미터 목록은 Fact Pack 에 없음. SCP0013_GET_PRODUCTION_PLAN_LINEBY 본문 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | 핸들러 | 호출 API 후보 (순서는 경로 기준) | 화면 후처리 |
|---|---|---|---|
| 화면 진입 | Form_Load | `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCM.SCM_SYS_GET_SPREAD_TITLE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Grid 생성 |
| 조회 | FindButton | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | Set_Ratio, Set_FixCellColor(FIX_KEY), Set_FPOperationColor, SetSpreadColumn |
| NEW | BtnNew_Click | `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` | 동작 차이(조회와 비교) 확인 필요 |
| 저장 | SaveButton | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` → SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET → `SCP.PR_SCM_SYS_LOG_BATCH` → 재조회 | result_code, err_code, err_message 처리 |
| Fix | btnFix_Click | `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` → SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET → `SCP.PR_SCM_SYS_LOG_BATCH` → 재조회 | result_code, result_cnt, err_message 처리 |
| Unfix | btnUnfix_Click | Fix 와 같은 API | p_active_flag 값 확인 필요 |
| Measure | BtnMeasure_Click | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | Grid 헤더 재생성 |
| W26, W52, W | BtnW26_Click, BtnW52_Click, BtnWLast_Click | `SCP.SCM0001_GET_SCP_DAY_PERIOD` | 기간 설정 |
| Load% | BtnLoad_Click | 팝업 연결 확인 필요 | |
| 팝업 진입, 팝업 조회 | Form_Load, btnButtonList_UsrButtonList_Click_Detected | `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | LinLoad Grid |
| Grid 값 변경 | SpdMain_Changed | 없음 | CalculateSum, CalculateDailyQty, CalculateDailyQty2 화면 계산 |
| 붙여넣기 | SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | 없음 | 확인 필요 |
| 셀 클릭, 더블클릭, 스크롤 | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 확인 필요 |

TO-BE 엔드포인트 경로와 Controller 이름은 미확정임.

## 3. division별 Grid 변형 요약

| 시트 | division | 표시 컬럼(메타 기본 기준) | 추가 조건 |
|---|---|---|---|
| Line | 40 | 기본 9컬럼 + CELL_TYPE_GROUP_CODE, EXTRA_SPEC | |
| Line | 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 기본 9컬럼 | |
| Line | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE | Operation Group "E" 이면 UNIT, CELL_ID 추가 |
| LinLoad | 14개 division | 하드코딩 4컬럼 | 차이 없음 |

기본 9컬럼: DIVISION_ID, SCM_SITE_DESCRIPTION, OPERATION_GROUP_NAME, OPERATION_ID, LINE_ID, ITEM_ID, MODEL_ID, NICK_NAME, MEASURE_NAME. 위 표는 코드 분기 조건 대입 결과이고 division 변수 출처는 확인 필요. 파서 집계는 40 = 12 (판단불가 5), 그 외 = 11 (판단불가 5)임.

날짜 컬럼은 division 무관하게 cboBucketType, chkSum 으로 표시가 바뀜.

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 권한 컬럼 값은 Fact Pack 에 없음, 확인 필요 |
| 저장 가능 판정 | 저장, Fix, Unfix 앞에 `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` 호출함 |
| 편집 가능 판정 | `SCP.SCP0013_GET_PLAN_EDIT_INFO` 결과 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq, new_edit_mode 를 EditButton, Set_FPOperationColor 에서 읽음 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 cboPlanDate, cboPlanType, cboPlanSeq 변경 때 실행되고 dtPlanSeq.Rows[0] CODE 를 읽음 |
| 사용자 기록 | 저장 파라미터 p_user_id, p_program_id 있음 |
| 기타 메타 | TB_FX_SearchCondition 4814행, TB_FX_Favorite 317행, SCM_MST_TITLESET_USER 37행 |

## 5. 미확정 사항

| # | 항목 |
|---:|---|
| 1 | 조회조건 라벨 원문 10건(cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName) |
| 2 | spdMain Dock, Size 와 본 화면 Grid 영역 비율 |
| 3 | GetExtraSpecAll, GetLastPlanVersion 호출 진입점 |
| 4 | BtnLoad_Click 와 팝업 연결, 넘기는 조건값 |
| 5 | btnFix 와 btnUnfix 의 p_active_flag 값 |
| 6 | SetColumnModelVisible 대상 컬럼 |
| 7 | DAILY 버킷 W_ 컬럼 최종 표시값 |
| 8 | dtElectrodeType LookupCommon 코드값 |
| 9 | Fix 저장 때 PR_SCM_SYS_LOG_BATCH 화면 호출과 SP 안 호출 중복 여부 |
| 10 | 조회 SP 파라미터 목록, 동적 피벗 컬럼 수 |
| 11 | 메뉴 권한 C/R/U/D 값 |
| 12 | usrButton1 용도 |
