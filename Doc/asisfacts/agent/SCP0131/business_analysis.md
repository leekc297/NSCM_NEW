# SCP0131 Sales Site Priority 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0131 |
| 클래스 | SCP0131_SalesSitePriority |
| 도메인 | SCP |
| 관리 대상 | SCP_OPMZ_SALES_SITE_PRIORITY 테이블 조회, 등록, 수정, 삭제 |
| 관리 키 컬럼 | DIVISION_ID, OPMZ_PLAN_GR_ID, ITEM_ID, SCM_SITE_ID, PRIO_RANK, FROM_YYYYMMDD, TO_YYYYMMDD. 그리드 라벨에 '*' 표기 있음. PK 구성은 확인 필요 |
| 업무 목적 | Division, Plan Group, Model, SCM Site 단위로 Priority와 유효기간을 관리함. 업무 정의 원문은 Fact Pack 에 없어 확인 필요 |
| 범위 | 조회 1건, 저장 1건, 공통코드 조회 1건, 저장 전 SCP0128 조회 1건. 엔드포인트 4개, SP 3개 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0131_SalesSitePriority\SCP0131_SalesSitePriority.csproj. .sln 미등록이며 current 로 취급함 |
| 운영 배포 여부 | .sln 미등록 csproj 라서 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls:170 에서 `biz:CommonData.YesOrNo` 호출함 | YesOrNo 코드(CODE, NAME)가 콤보에 바인딩됨. 대상 컨트롤은 cboValid 로 추정되나 미확인 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행함 | Plan Group, SCM Site 목록 갱신 여부 확인 필요. RefreshPlanGroupByDivision:249, RefreshSiteByDivision:256 존재함 |
| S3 | Model 버튼 클릭 | btnItemId_Click 실행함 | 969줄에서 txtItemId.Text 에 itemId 대입함. 팝업 대상은 확인 필요 |
| S4 | 조회 | FindButton > FindData_Main:434 에서 `SCP.SCP0131_GET_SALES_SITE_PRIORITY` 호출함. 409, 410, 417줄에서 체크 목록 CODE 를 읽음 | SP SCP0131_GET_SALES_SITE_PRIORITY 결과가 시트 "Sales Site Priority" 에 표시됨 |
| S5 | 행 추가 | Insert_Row:512 에서 체크 목록 CODE 를 읽음 | 그리드에 새 행 추가됨. 진입 버튼과 기본값 확인 필요 |
| S6 | 셀 클릭 | spdMain_CellClick:872 에서 GetCheckedListValue 호출함 | 처리 내용 확인 필요 |
| S7 | Plan Group 붙여넣기 | SpdMain_ClipboardPasted:1062 에서 dtPlanGroup 의 NAME 이 셀 Text 와 같은 행의 CODE 를 읽음 | 붙여넣은 Plan Group 이름이 CODE 로 바뀜 |
| S8 | 저장 | SaveButton > SaveData 에서 GetSearchInfo:199 `SCP.SCP0128_GET_SEARCH_INFO`, SaveData:743 `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`, FindData_Main:434 `SCP.SCP0131_GET_SALES_SITE_PRIORITY` 호출함 | SCP_OPMZ_SALES_SITE_PRIORITY 에 INSERT, UPDATE, DELETE 반영됨. SCM_SYS_LOG_BATCH 에 로그 INSERT 됨. 저장 뒤 재조회됨 |
| S9 | 수정 버튼 | EditButton:373 에서 spdMain != null 조건으로 GetSheetInfo 호출함 | 편집 상태 전환 내용 확인 필요 |

## 3. 업무 흐름

1. 화면 열기 → Form_Load → InitControls → `biz:CommonData.YesOrNo`
2. 시트 생성 → CreateSpread:290 AddSheet("Sales Site Priority") → InitSpread:315 SetSheetHeaderColumnSCP 로 SCM_MST_SHEET_COLUMNS 메타 14컬럼 생성
3. 조회조건 입력 → cboDivision, txtItemId, cboValid, dCalendar, clbPlanGroup, clbSite
4. 조회 → FindData_Main → ChangeSheet("Sales Site Priority"):407 → `SCP.SCP0131_GET_SALES_SITE_PRIORITY`:434
5. 그리드 편집 → 행 추가(Insert_Row), 셀 입력, 붙여넣기(SpdMain_ClipboardPasted)
6. 저장 → SaveData → `SCP.SCP0128_GET_SEARCH_INFO`:199, `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY`:743, `SCP.SCP0131_GET_SALES_SITE_PRIORITY`:434
7. 6단계 3개 호출의 실행 순서는 Fact Pack 에 없음. 확인 필요

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 '*' 표기 있음 | props.csv lblCombo1 "Division*", lblPeriod "Period*" | 필수 검증 코드 미추출. 확인 필요 |
| R2 | Plan Group, SCM Site 는 다중 선택이며 체크된 CODE 를 조회 파라미터로 사용함 | GetCheckedListValue FindData_Main:409, 410, 417 | 줄별 대상 컨트롤 확인 필요 |
| R3 | 저장 때 체크 목록 CODE 를 사용함 | GetCheckedListValue SaveData:687 | 용도 확인 필요 |
| R4 | 행 추가 때 체크 목록 CODE 를 사용함 | GetCheckedListValue Insert_Row:512 | 기본값 채움 여부 확인 필요 |
| R5 | 그리드 Plan Group 셀 붙여넣기 때 NAME → CODE 변환함 | SpdMain_ClipboardPasted:1062, dtPlanGroup CODE, NAME | NAME 불일치 때 처리 확인 필요 |
| R6 | 저장 SP 는 SCP_OPMZ_SALES_SITE_PRIORITY 에 INSERT, UPDATE, DELETE 를 하고 PR_SCM_SYS_LOG_BATCH 로 SCM_SYS_LOG_BATCH 에 로그를 남김 | endpoints.csv SAVE 행 | 행 상태별 분기 조건 확인 필요 |
| R7 | 저장 SP 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함 | endpoints.csv SAVE 행 | 구분자 문자열로 여러 행을 넘기는지 확인 필요 |
| R8 | 조회 SP, SCP0128 SP 는 STRING_SPLIT 을 참조함 | endpoints.csv | 분할 대상 파라미터 확인 필요 |
| R9 | 저장 전 SCP0128_GET_SEARCH_INFO 를 호출함 | GetSearchInfo:199 | 결과 사용처, 검증 여부 확인 필요 |
| R10 | 유효기간 컬럼은 FROM_YYYYMMDD, TO_YYYYMMDD 2개임 | SCM_MST_SHEET_COLUMNS 메타 | From ≤ To 검증, 기간 중복 검증 여부 확인 필요 |
| R11 | 조회조건 Period 는 dCalendar(UsrDateRangePicker3) 1개 컨트롤로 From, To 를 받음 | controls.csv | SP 파라미터 형식(YYYYMMDD 여부) 확인 필요 |
| R12 | SP 내부 분기 조건(IF, CASE)은 Fact Pack 에 없음 | 없음 | 확인 필요 |

## 5. 데이터 흐름

| 액션 | 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|---|
| 화면 로드 | `biz:CommonData.YesOrNo` | 없음 | 확인 필요 | 없음 | InitControls:170 |
| 조회 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | SCP0131_GET_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | 없음 | FindData_Main:434 |
| 저장 전 조회 | `SCP.SCP0128_GET_SEARCH_INFO` | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | GetSearchInfo:199 |
| 저장 | `SCP.SCP0131_SAVE_SALES_SITE_PRIORITY` | SCP0131_SAVE_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | SaveData:743 |
| 저장 뒤 재조회 | `SCP.SCP0131_GET_SALES_SITE_PRIORITY` | SCP0131_GET_SALES_SITE_PRIORITY | SCP_OPMZ_SALES_SITE_PRIORITY | 없음 | FindData_Main:434 |

| SP | 내부 EXEC | 참조 함수 |
|---|---|---|
| SCP0128_GET_SEARCH_INFO | 없음 | STRING_SPLIT |
| SCP0131_GET_SALES_SITE_PRIORITY | 없음 | STRING_SPLIT |
| SCP0131_SAVE_SALES_SITE_PRIORITY | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. Division, 권한별 변형

| 구분 | 내용 |
|---|---|
| 그리드 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 전부 메타 14컬럼 기본 표시, 선택 컬럼 0개 |
| 코드 분기 | division 비교로 컬럼을 숨기거나 더하는 코드 0건 |
| 조회조건 | cboDivision 변경 때 ClbDivision_SelectedIndexChanged 실행함. division별 Plan Group, SCM Site 목록 차이는 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값은 Fact Pack 에 없어 확인 필요 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 메뉴 위치 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 사실 없음.

## 8. 미확정, 확인 필요

| No | 항목 | 내용 |
|---|---|---|
| Q1 | 저장 호출 순서 | GetSearchInfo:199, SaveData:743, FindData_Main:434 실행 순서 미추출 |
| Q2 | GetSearchInfo 용도 | SCP0128_GET_SEARCH_INFO 결과로 저장 전 검증을 하는지 미확인 |
| Q3 | SaveData 매칭 | SaveButton:384 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 클래스 SaveData(687, 743줄)와 이름이 같아 파서 오매칭 여부 확인 필요 |
| Q4 | YesOrNo 바인딩 대상 | InitControls:170 대상 컨트롤 미추출. UsrComboBox 타입은 cboValid 1개 |
| Q5 | SP 분기 조건 | SCP0131_SAVE_SALES_SITE_PRIORITY 의 INSERT, UPDATE, DELETE 판정 조건 미추출 |
| Q6 | 삭제 방식 | 삭제 버튼 경로 없음. 저장 SP DELETE 를 어떤 행 상태로 부르는지 확인 필요 |
| Q7 | PRE_KEY_VALUES | 그리드 메타 컬럼 PRE_KEY_VALUES 용도 확인 필요 |
| Q8 | 미추출 핸들러 본문 | SpdMain_TopChange, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged |
| Q9 | 메타 행 내용 | SCM_ADM_LOOKUP_MASTER_DETAIL_H 3행, SCM_ADM_DB_SCRIPT_BACKUP 12행, TB_FX_SearchCondition 4행 내용 미확인 |
| Q10 | SP 실행 결과 | grid 단계 미실행. 메타 14컬럼과 SP 결과 컬럼 대조 안 함 |
