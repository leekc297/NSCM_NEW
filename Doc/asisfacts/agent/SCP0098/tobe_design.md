# SCP0098 TO-BE 설계 입력

## 1. 조회조건

| 순 | AS-IS 컨트롤 | 라벨 원문 | 필수 | 데이터 출처 | 연동 |
|---:|---|---|---|---|---|
| 1 | cboDivision | Div * | Y | 확인 필요 | 변경 시 Plant Site, Day Type 후보, Line 재조회(SetChangedControl) 및 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 기간 재설정. Form_Load:183 비활성 |
| 2 | clbPlantSite | Plant Site | N | 공통코드 PlantByDivisionOperation 후보 | ClbPlantSite_SelectedIndexChanged, 처리 내용 확인 필요 |
| 3 | dCalendar | Period* | Y | Form_Load 기본값 SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD | |
| 4 | clbLine | Line | N | 공통코드 LineByOperation 후보 | |
| 5 | txtItemId, btnItemId | Material | N | 품목 팝업(btnItemId_Click) | |
| 6 | txtNickName | Nick Name | N | 직접 입력 | |
| 7 | cboBucketType | Bucket | 확인 필요 | 확인 필요 | 변경 시 Grid 재초기화(SCP0009_GET_SHEET_CALENDAR_3SPAN). 라벨 항목 Enabled=false |
| 8 | btnMeasure | 없음 | | Measure 선택 | 클릭 시 Grid 재초기화 |
| 9 | cboCategory | Category | 확인 필요 | 확인 필요 | |
| 10 | cboDayWeek | Day Type | 확인 필요 | 공통코드 DATE_WEEKLY 후보 | |
| 11 | txtInpuValue, btnInput | Input Value, Input | | 직접 입력 | Grid 값 일괄 입력 후보, 확인 필요 |
| 12 | chkDetail | Detail | | 기본 Checked, 화면 숨김 | DAILY 에서 D_, M_ 컬럼 전환 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP 순서 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | UP_FX_GetCommonDataList(code 3종) → SCM0001_GET_SCP_DAILY_PLAN_PERIOD → SCM0001_GET_SCP_DAY_PERIOD → SCP0009_GET_SHEET_CALENDAR_3SPAN → SCM_SYS_GET_SPREAD_TITLE | 공통 콤보 API, 기간 기본값 API, Grid 헤더 캘린더 API, 컬럼 타이틀 API |
| Division 변경 | CboDivision_SelectedIndexChanged | UP_FX_GetCommonDataList(code 3종) → SCM0001_GET_SCP_DAILY_PLAN_PERIOD | 공통 콤보 API, 기간 기본값 API |
| Bucket 변경, Measure 선택 | cboBucketType_SelectedIndexChanged, BtnMeasure_Click | SCP0009_GET_SHEET_CALENDAR_3SPAN | Grid 헤더 캘린더 API |
| 조회 | FindButton | SCP0009_GET_SHEET_CALENDAR_3SPAN, SCP0098_GET_CAPA_MobilityIT | 조회 API 1건 |
| 저장 | SaveButton | SCP0098_SAVE_SCP_CAPA_PRODUCT_RATE → SCP0098_SAVE_SCP_CAPA → SCP0098_SAVE_SCP_CAPA_WORK → 재조회 | 저장 API 1건(3개 SP 한 트랜잭션 여부 확인 필요) |
| Copy Data | btnCopyData_Click | 팝업 Week/Month 선택 → SCP0098_COPY_MONTH_WEEK → PR_SCM_SYS_LOG_BATCH → 재조회 | 복사 API 1건, result_code, err_code, err_message 반환 |
| Excel | ExcelButton | 없음 | 팝업 "SELECT Excel Export Option" 선택지 확인 필요 |
| Input | btnInput_Click | 없음 | 화면 내 처리, 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasting, SpdMain_ClipboardPasted | 없음 | FlexGrid pasting, pasted 이벤트 |
| 셀 클릭, 더블클릭, 스크롤 | SpdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |

진입점 미연결 메서드 SaveData_CAPA, SaveData_CAPA_PRODUCT_RATE, SaveData_CAPA_PRODUCT_RATE_OLD, SaveData_CAPA_WORK, 필드 dtElectrodeType(LookupCommon)은 현행 호출 경로 없음. TO-BE 구현 대상에서 제외 후보임.

## 3. division별 Grid 변형

| 시트 | division 14개 표시 컬럼 수 | Measure 행 수 | 변형 |
|---|---:|---:|---|
| CAPA_SMALL | 10 | 4 | 없음 |

- 화면 변형 조건은 division 이 아니고 cboBucketType 값, chkDetail 값임.
- DAILY: D_ 표시(텍스트, 오른쪽 정렬), M_ 표시, W_ 숨김, PR_M_ 숨김. Detail 체크 시 D_ 표시, 해제 시 M_ 표시.
- DAILY 외 Bucket 규칙 확인 필요.
- 날짜 헤더 3단: 대분류(LARGE_CLASS_LABEL_NAME), 소분류(SMALL_CLASS_LABEL_NAME), "Capa/일" 또는 "SUM". 토요일 파랑, 일요일 빨강.

## 4. 권한 (C/R/U/D)

| 근거 | 내용 |
|---|---|
| TB_FX_ProgramInfo | 1행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_GroupMenuAuth | 3행. 그룹별 C/R/U/D 값 원문 확인 필요 |
| 화면 오버라이드 버튼 | FindButton, SaveButton, ExcelButton, EditButton |
| 화면 자체 버튼 | btnInput, btnCopyData. 권한 체크 코드 추출 없음, 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SetChangedControl 공통코드 3종과 대상 컨트롤 연결 |
| 2 | cboBucketType, cboCategory 데이터 출처와 값 목록 |
| 3 | btnInput_Click, ClbPlantSite_SelectedIndexChanged, SpdMain_Changed 처리 내용 |
| 4 | Copy 팝업 rbOpt1, rbOpt2 표시값(SetOption option_name) |
| 5 | 저장 SP 3개 호출 조건(변경 행 구분, Measure 별 분기) |
| 6 | SCM_MST_SHEET_MEASURE 4행 Measure 값 |
| 7 | grid_diff.csv 112건 내역 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 9 | btnMeasure 라벨 "layoutControlItem10" 화면 표시 여부 |
