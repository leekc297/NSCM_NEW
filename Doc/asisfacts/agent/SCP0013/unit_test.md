# SCP0013 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0013-001 | 초기화 | 로그인, 메뉴 권한 있음 | 화면 열기 | 없음 | cboBucketType 에 DAILY, WEEKLY, MONTHLY 목록 표시됨 | Form_Load, GetBucketType, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0013-002 | 초기화 | 화면 열림 | 화면 열린 뒤 dCalendar 기간 확인 | 없음 | dCalendar 에 SP 결과 기간 설정됨 | Form_Load, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, SCM0001_GET_SCP_DAY_PERIOD |
| TC-SCP0013-003 | 초기화 | 화면 열림 | GetLastRange 호출 결과 확인 | 기본 cboDivision 값 | SCM0001_GET_SCP_DAILY_PLAN_PERIOD 결과로 기간 범위 설정됨. 반영 컨트롤 확인 필요 | Form_Load, GetLastRange, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD` |
| TC-SCP0013-004 | 초기화 | 화면 열림 | 사용자 컬럼 설정 조회 확인 | SCM_MST_TITLESET_USER 행 있는 사용자 | SCM_SYS_GET_SPREAD_TITLE 결과 1건 이상 반환됨 | Form_Load, GetSpdTitle2, `SCM.SCM_SYS_GET_SPREAD_TITLE`, SCM_SYS_GET_SPREAD_TITLE |
| TC-SCP0013-005 | 그리드 | 화면 열림 | spdMain 헤더 확인 | 없음 | 시트 Line 헤더 3행. LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 병합, "SUM" 병합 있음 | Line, CreateSpread, InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0013-006 | 그리드 | 화면 열림 | spdMain 메타 컬럼 표시 확인 | cboDivision = 81 | DIVISION_ID, SCM_SITE_DESCRIPTION, OPERATION_GROUP_NAME, OPERATION_ID, LINE_ID, ITEM_ID, MODEL_ID, NICK_NAME, MEASURE_NAME 표시. CP_KEY, FIX_KEY 등 숨김 12컬럼 미표시 | Line, SetSheetHeaderColumn |
| TC-SCP0013-007 | 그리드 | 화면 열림 | 날짜 컬럼 확인 | 토, 일 포함 기간 | "B_" 포함 컬럼 폭 0 숨김. 그 외 Num 폭 70. SAT 파랑, SUN 빨강 | Line, InitSpreadDateColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-008 | 그리드 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 결과 0행 | cboDivision 변경으로 InitSpread 실행 | SCM_SYS_CALENDAR_M 에 기간 행 없음 | 날짜 컬럼 생성 0건, 메타 컬럼만 표시. 오류 메시지 여부 확인 필요 | Line, InitSpreadDateColumn, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0013-009 | 조회 | cboDivision, cboOperationGroup, cboPlanDate, cboPlanType, cboPlanSeq 선택 | FindButton 클릭 | Division 81, Operation Group 확인 필요 | Line 데이터 표시. SetSpreadColumn, Set_Ratio 실행됨 | FindButton, FindData_Main, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, SCP0013_GET_PRODUCTION_PLAN_LINEBY |
| TC-SCP0013-010 | 조회 | TC-009 조건 | FindButton 클릭 후 편집 영역 색 확인 | 같음 | GET_PLAN_EDIT_INFO 결과 is_editable, edit_start_date 기준으로 Set_FPOperationColor 색 표시. 색 값 확인 필요 | FindButton, Get_IsEditInfo, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, SCP0013_GET_PLAN_EDIT_INFO |
| TC-SCP0013-011 | 조회 | 조건에 맞는 SCP_ANL_PRODUCTION_PLAN 행 없음 | FindButton 클릭 | 데이터 없는 txtItemId 값 | Line 데이터 0행. 헤더 유지. 안내 메시지 확인 필요 | FindButton, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| TC-SCP0013-012 | 조회 | Fix 저장된 행 있음 | FindButton 클릭 | FIX_KEY 값 있는 행 | FIX_KEY, YYYYMMDD 일치 셀에 Set_FixCellColor 색 표시 | Set_FixCellColor, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY` |
| TC-SCP0013-013 | 저장 | 조회 완료, 편집 가능 셀 있음 | spdMain 수량 수정 후 SaveButton 클릭 | p_qty 변경 1건 | 저장 전 SCP0013_GET_PLAN_TYPE_SAVE_YN 호출됨 | SaveButton, SaveData_Line_DT, Get_IsSaveYn, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN`, SCP0013_GET_PLAN_TYPE_SAVE_YN |
| TC-SCP0013-014 | 저장 | SAVE_YN 결과 저장 불가 | SaveButton 클릭 | 저장 불가 Plan Type | 저장 SP 호출 안 함. 차단 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-015 | 저장 | SAVE_YN 결과 저장 가능 | SaveButton 클릭 | p_qty 변경 1건 | SCP_ANL_PRODUCTION_PLAN 수량 반영. SCP_ANL_PRODUCTION_PLAN_H 이력 1건 이상 | SaveButton, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanLine], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine`, SCP0013_SAVE_PRODUCTION_PLAN_LINE_ROW_DATASET |
| TC-SCP0013-016 | 저장 | TC-015 저장 성공 | 저장 후 로그 테이블 확인 | 없음 | SCM_SYS_LOG_BATCH 행 추가됨. 이후 Line 재조회됨 | SaveButton, SCM_SYS_LOG_BATCH, `SCP.PR_SCM_SYS_LOG_BATCH`, PR_SCM_SYS_LOG_BATCH, FindData_Main |
| TC-SCP0013-017 | 저장 | SP 오류 반환 조건 | SaveButton 클릭 | 오류 유발 데이터 확인 필요 | result_code 오류값, err_code, err_message 표시. 재조회 여부 확인 필요 | SaveData_Line_DT, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` |
| TC-SCP0013-018 | 저장 | 조회 완료, btnFix 활성 | 셀 선택 후 btnFix 클릭 | 선택 셀 1건 | Get_IsSaveYn 호출 후 SCP_ANL_PRODUCTION_PLAN_FIX 반영. FIX_KEY 색 표시 | btnFix_Click, SaveData_FixInfo, `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveProductionPlanFix], `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0013-019 | 저장 | TC-018 실행 | Fix 후 이력, 로그 확인 | 없음 | SCP_ANL_PRODUCTION_PLAN_FIX_H, SCM_SYS_LOG_BATCH 행 추가. 로그 건수(화면 호출, SP 안 EXEC) 확인 필요 | btnFix_Click, `SCP.PR_SCM_SYS_LOG_BATCH`, SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET |
| TC-SCP0013-020 | 저장 | Fix SP 오류 조건 | btnFix 클릭 | 오류 유발 데이터 확인 필요 | result_code 오류값, err_message 표시. result_cnt 확인 | btnFix_Click, SaveData_FixInfo |
| TC-SCP0013-021 | 저장 | Fix 된 셀 있음 | 셀 선택 후 btnUnfix 클릭 | FIX_KEY 셀 1건 | Fix 해제 반영 후 재조회. p_active_flag 값 확인 필요 | btnUnfix_Click, SaveData_FixInfo, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanFix`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-022 | 이벤트 | 조회조건 선택 | btnNew 클릭 | TC-009 조건 | GET_PLAN_EDIT_INFO, GET_PLAN_TYPE_SAVE_YN, GET_PRODUCTION_PLAN_LINEBY 호출됨. FindButton 과 차이 확인 필요 | BtnNew_Click, `SCP.SCP0013_GET_PRODUCTION_PLAN_LINEBY`, `SCP.SCP0013_GET_PLAN_EDIT_INFO`, `SCP.SCP0013_GET_PLAN_TYPE_SAVE_YN` |
| TC-SCP0013-023 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | Line 헤더 재생성됨 | BtnMeasure_Click, InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-024 | 이벤트 | 화면 열림 | btnW26 클릭 | 없음 | dCalendar 기간 변경. 26주 기간 값 확인 필요 | BtnW26_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-025 | 이벤트 | 화면 열림 | btnW52 클릭 | 없음 | dCalendar 기간 변경. 52주 기간 값 확인 필요 | BtnW52_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-026 | 이벤트 | 화면 열림 | btnWLast 클릭 | 없음 | dCalendar 기간 변경. 기간 값 확인 필요 | BtnWLast_Click, GetDayRange, `SCP.SCM0001_GET_SCP_DAY_PERIOD` |
| TC-SCP0013-027 | 이벤트 | clbPlantSite, clbLine, cboElectrode 체크 | btnLoad 클릭 | 체크 값 1건 이상 | GetCheckedListValue 로 체크 값 읽음. 팝업 SCP0013_ProductionPlanLineLoadPopup 열림 여부 확인 필요 | BtnLoad_Click |
| TC-SCP0013-028 | 그리드 | 팝업 열림 | 팝업 Load 확인 | 본 화면 조건값(확인 필요) | LinLoad 데이터 표시 | Form_Load(팝업), FindDataMain, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP`, SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP |
| TC-SCP0013-029 | 그리드 | 팝업 열림 | spdMain 컬럼 확인 | 없음 | Plant Site(150), Building(160), Operation(150), Line(80) 4컬럼, 헤더 병합. 날짜 D_ 숨김, W_ 표시, M_ 숨김 | LinLoad, InitSpread, SetSpreadColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-030 | 이벤트 | 팝업 열림 | btnButtonList 클릭 | 없음 | LinLoad 재조회됨 | btnButtonList_UsrButtonList_Click_Detected, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| TC-SCP0013-031 | 조회 | 팝업 조건에 데이터 없음 | 팝업 Load | 데이터 없는 라인 | LinLoad 0행, 헤더 유지 | LinLoad, `SCM.SCP0013_PRODUCTION_PLAN_LINE_LOAD_POPUP` |
| TC-SCP0013-032 | 이벤트 | 조회 완료 | cboBucketType DAILY 선택 | DAILY, chkSum Checked true | D_ 표시, M_ 표시. W_ 최종값 확인 필요 | cboBucketType_SelectedIndexChanged, SetSpreadColumn, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-033 | 이벤트 | 조회 완료 | cboBucketType WEEKLY 선택 | WEEKLY, chkSum Checked true | D_ 숨김, W_ 표시, M_ 표시 | cboBucketType_SelectedIndexChanged, Line |
| TC-SCP0013-034 | 이벤트 | 조회 완료 | cboBucketType MONTHLY 선택 | MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged, Line |
| TC-SCP0013-035 | 이벤트 | chkSum 숨김 상태 | chkSum.Checked 값 변경(코드 시험) | false | WEEKLY 에서 M_ 숨김. 핸들러 처리 확인 필요 | chkSum_CheckedChanged, SetSpreadColumn |
| TC-SCP0013-036 | 이벤트 | 화면 열림 | chkAll 체크 변경 | true → false | Line 헤더 재생성됨. 표시 차이 확인 필요 | ChkAll_CheckedChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-037 | 이벤트 | cboDivision = EE | cboOperationGroup 변경 | "E" → 그 외 | UNIT, CELL_ID 표시 → 숨김 | CboOperationGroup_SelectedIndexChanged, InitSpread, Line |
| TC-SCP0013-038 | 이벤트 | 화면 열림 | cboDivision 변경 | 81 → 40 | 기간 재계산, Line 헤더 재생성, CELL_TYPE_GROUP_CODE, EXTRA_SPEC 표시 | CboDivision_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAILY_PLAN_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-039 | 이벤트 | 화면 열림 | clbPlantSite 선택 변경 | Plant Site 1건 | 서버 호출 없음. 화면 처리 확인 필요 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0013-040 | 이벤트 | 화면 열림 | cboPlanDate 변경 | 다른 Plan Date | Set_FixButtonEnabled 실행, btnFix 활성 변경, dCalendar 기간 변경 | CboPlanDate_SelectedIndexChanged, `SCP.SCM0001_GET_SCP_DAY_PERIOD`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-041 | 이벤트 | 화면 열림 | cboPlanType 변경 | 다른 Plan Type | Set_FixButtonEnabled 실행, Line 헤더 재생성 | CboPlanType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0013-042 | 이벤트 | 화면 열림 | cboPlanSeq 변경 | 다른 SEQ | dtPlanSeq 첫 행 CODE 기준 btnFix 활성 판정 | CboPlanSeq_SelectedIndexChanged, Set_FixButtonEnabled |
| TC-SCP0013-043 | 이벤트 | 화면 열림 | cboCellTypeGr 체크 변경 | Cell Type Gr 1건 | clbLine 목록 재구성됨 | CboCellTypeGr_SelectedIndexChanged, GetLineList, `SCP.SCP0013_GET_LINE_LIST`, SCP0013_GET_LINE_LIST |
| TC-SCP0013-044 | 이벤트 | 해당 Cell Type Gr 라인 없음 | cboCellTypeGr 체크 변경 | 라인 없는 값 | clbLine 0건 | CboCellTypeGr_SelectedIndexChanged, `SCP.SCP0013_GET_LINE_LIST` |
| TC-SCP0013-045 | 이벤트 | txtItemId 입력 가능 | btnItemId 클릭 | 확인 필요 | 서버 호출 없음. 처리 확인 필요 | btnItemId_Click |
| TC-SCP0013-046 | 그리드 | 조회 완료 | spdMain 날짜 셀 수량 수정 | 100 | 합계, 일 수량 재계산. 계산 중 SpdMain_Changed 재진입 없음 | SpdMain_Changed, CalculateSum, CalculateDailyQty, CalculateDailyQty2, Line |
| TC-SCP0013-047 | 이벤트 | 조회 완료 | spdMain 셀 클릭 | 아무 셀 | 처리 확인 필요 | SpdMain_CellClick |
| TC-SCP0013-048 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 아무 셀 | 처리 확인 필요 | SpdMain_CellDoubleClick |
| TC-SCP0013-049 | 이벤트 | 조회 완료, 행 50건 이상 | spdMain 세로 스크롤 | 없음 | 처리 확인 필요 | SpdMain_TopChange |
| TC-SCP0013-050 | 이벤트 | 조회 완료 | 엑셀 값 복사 후 spdMain 붙여넣기 | 숫자 3셀 | 붙여넣기 전 처리 확인 필요 | SpdMain_ClipboardPasting |
| TC-SCP0013-051 | 이벤트 | TC-050 | 붙여넣기 완료 후 값 확인 | 숫자 3셀 | 값 반영, 합계 재계산 여부 확인 필요 | SpdMain_ClipboardPasted |
| TC-SCP0013-052 | division | 화면 열림 | cboDivision 40 조회 | 40 | 기본 9컬럼 + CELL_TYPE_GROUP_CODE, EXTRA_SPEC 표시. ORIGIN_DIVISION_ID, ELECTRODE_TYPE, UNIT, CELL_ID 숨김 | Line, InitSpread 341~370 |
| TC-SCP0013-053 | division | 화면 열림 | cboDivision 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 각각 조회 | 7개 값 | 기본 9컬럼만 표시. 6컬럼 숨김 | Line, InitSpread |
| TC-SCP0013-054 | division | 화면 열림 | cboDivision EE 계열 조회 | EE, Operation Group "E" | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE, UNIT, CELL_ID 표시 | Line, InitSpread 354~361 |
| TC-SCP0013-055 | division | 화면 열림 | cboDivision EE 계열 조회 | EE_HD, Operation Group "E" 외 | 기본 9컬럼 + ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시. UNIT, CELL_ID 숨김 | Line, InitSpread 365, 366 |
| TC-SCP0013-056 | division | 팝업 열림 | division 40, 81, EE 로 팝업 열기 | 3개 값 | LinLoad 4컬럼 같음 | LinLoad |
| TC-SCP0013-057 | 그리드 | 조회 완료 | Operation Group 값 바꿔 SetColumnModelVisible 실행 | "A", "P" | "A" 표시, "P" 숨김. 대상 컬럼 확인 필요 | SetColumnModelVisible, Line |
| TC-SCP0013-058 | 초기화 | 진입점 확인 필요 | clbExtraSpec 목록 확인 | 없음 | SCM_MST_ITEM_SN 기준 Extra Spec 목록. 호출 시점 확인 필요 | GetExtraSpecAll, `SCP.SCP0013_GET_EXTRA_SPEC`, SCP0013_GET_EXTRA_SPEC |
| TC-SCP0013-059 | 초기화 | 진입점 확인 필요 | 최종 계획 버전 설정 확인 | cboDivision 81 | cboPlanDate, cboPlanType, cboPlanSeq 에 PLAN_START_YYYYMMDD, PLAN_TYPE, PLAN_SEQ 설정. 설정 중 콤보 핸들러 미실행 | GetLastPlanVersion, `SCP.SCP0011_GET_LAST_PLAN_VERSION`, SCP0011_GET_LAST_PLAN_VERSION |
| TC-SCP0013-060 | 초기화 | 화면 열림 | cboElectrode 목록 확인 | 없음 | LookupCommon 코드 목록 표시. 코드값 확인 필요 | dtElectrodeType, `biz:CommonData.CommonDataList` [code=LookupCommon] |
| TC-SCP0013-061 | 그리드 | 팝업 열림 | LinLoad Operation 콤보 목록 확인 | 없음 | LookupCommon SCP_PLAN_OPERATION 목록 표시 | dtOperation, `biz:CommonData.CommonDataList` [code=LookupCommon], LinLoad |
| TC-SCP0013-062 | 권한 | 조회 권한만 있는 사용자 | 화면 열고 SaveButton, btnFix, btnUnfix 확인 | TB_FX_GroupMenuAuth 그룹 1건 | 저장 버튼 비활성 여부 확인 필요 | TB_FX_GroupMenuAuth, SaveButton, btnFix_Click, btnUnfix_Click |
| TC-SCP0013-063 | 권한 | 저장 권한 있는 사용자 | TC-015 저장 후 이력 확인 | p_user_id | SCP_ANL_PRODUCTION_PLAN_H 에 로그인 사용자 기록 | SaveData_Line_DT, `SCP\Analysis\SCP0013_ProductionPlanLine#SaveProductionPlanLine` |

---

산출물 3개(`business_analysis.md`, `screen_design.md`, `unit_test.md`)를 위 구분자 형식으로 작성했습니다. 파일로 저장하지 않았고, 필수 조건 7개 기계 검사도 돌리지 않았습니다.

- **입력이 잘린 부분:** props.csv 가 191행 중 47행까지만 와서, 컨트롤 10개의 라벨이 '확인 필요'로 남았습니다. 대상은 cboPlanDate, cboPlanType, cboPlanSeq, cboBucketType, dCalendar, clbPlantSite, clbLine, txtItemId, txtModel, txtNickName 입니다. 1차 분석서에 원문이 있는 라벨(Division*, Operation Group*, Cell Type Gr, Electrode, Extra Spec, Sum, Line Assign, NEW)은 그 값을 썼습니다.
- **레이아웃:** props.csv 에 SplitContainer 가 없어서 분할 트리는 Dock 값과 parent 체인으로 그렸습니다. 팝업 비율 8.5%와 91.5%는 Size 값으로 계산했습니다. 본 화면은 spdMain 의 Dock과 Size가 없어 비율을 '확인 필요'로 두었습니다.
- **주석 처리 호출 10건:** 줄 번호만 범위 제외로 적었고, 기능 설명과 테스트 케이스에는 넣지 않았습니다.
- **진입점 미연결 엔드포인트:** `SCP.SCP0013_GET_EXTRA_SPEC`, `SCP.SCP0011_GET_LAST_PLAN_VERSION`, `biz:CommonData.CommonDataList` 는 조건 1, 6을 맞추려고 TC-058~061 을 만들었습니다. 사전조건에는 '진입점 확인 필요'를 적었습니다.
- **분석 중 발견한 사항:** Fix 저장 때 로그가 두 번 기록되는지 확인이 필요해 업무분석서 §8 10번에 올렸습니다. 화면이 `SCP.PR_SCM_SYS_LOG_BATCH` 를 부르고, SCP0024 SP 안에서도 PR_SCM_SYS_LOG_BATCH 를 EXEC 합니다.
