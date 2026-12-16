# SCP0132 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0132 |
| 클래스 | SCP0132_ConstraintOfShipmentQty |
| 도메인 | SCP, 06.UIL\GSCM.SCP.Forms.UIL\Master |
| 업무 목적 | 출하 수량 제약(Constraint Of Shipment Qty) 기준정보를 SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 에서 조회, 저장함. 업무 정의 문서 미확인 |
| 관리 항목 | Division, Plan Group, From Site, To Site, Item, Item Group, Stage, Valid From, Valid To 기준 Min Qty, Max Qty, Min/Max Qty(SAT), Min/Max Qty(SUN) 관리함. 그리드 컬럼 23개 기준임 |
| 엔드포인트 | 4개(조회 1, 저장 1, 조회조건 목록 1, 공통코드 1) |
| 소스 | SCP0132_ConstraintOfShipmentQty.cs 1125줄, SCP0132_ConstraintOfShipmentQty.Designer.cs 872줄 |
| 프로젝트 | SCP0132_ConstraintOfShipmentQty.csproj, .sln 미등록, current 로 취급함 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 진입 | Form_Load > InitControls(171) 에서 cboValid.DataBind 로 biz:CommonData.YesOrNo 호출함 | cboValid 에 YesOrNo 목록(CODE, NAME) 표시함 |
| S2 | Division 선택 변경 | cboDivision SelectedIndexChanged 에 ClbDivision_SelectedIndexChanged 연결됨 | 처리 내용 미확인 |
| S3 | Model 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 itemId 값을 넣음(cs:1048) | txtItemId 값 채움. itemId 출처 미확인 |
| S4 | 조회 버튼 클릭 | FindButton > FindData_Main 에서 ChangeSheet(438), GetCheckedListValue 3회(440~442) 뒤 SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 호출함(464) | spdMain 시트 CONSTRAINT OF SHIPMENT QTY 에 결과 표시함 |
| S5 | 그리드에 Plan Group 이름 붙여넣기 | SpdMain_ClipboardPasted 가 dtPlanGroup 에서 NAME 일치 행을 찾아 CODE 로 바꿈(cs:1112) | 셀 값이 Plan Group CODE 로 바뀜 |
| S6 | 저장 버튼 클릭 | SaveButton > SaveData(814) 에서 SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 호출함 | 저장 뒤 FindData_Main 재조회함 |
| S7 | 조회조건 목록 로드 | GetSearchInfo(217) 가 SCP.SCP0132_GET_SEARCH_INFO 호출함 | 호출 진입점 미확인. 결과셋과 목록 컨트롤 대응 미확인 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load → InitControls(171) → biz:CommonData.YesOrNo → cboValid 바인딩
  (GetSearchInfo(217) → SCP.SCP0132_GET_SEARCH_INFO 호출 시점 미확인)

[조회조건 입력]
  cboDivision 선택 → ClbDivision_SelectedIndexChanged (처리 미확인)
  btnItemId 클릭 → btnItemId_Click → txtItemId 값 채움
  dCalendar, clbModelGroup, cboValid, clbStage, clbPlanGroup, clbFromSite, clbToSite 입력

[조회]
  FindButton → FindData_Main → ChangeSheet(438) → GetCheckedListValue(440~442)
  → SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY(464) → spdMain 표시

[편집]
  spdMain 셀 편집, 붙여넣기 → SpdMain_ClipboardPasted(Plan Group NAME → CODE)

[저장]
  SaveButton → SaveData(814) → SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY
  → FindData_Main 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 * 표시 있음 | props.csv lblCombo1 "Division*"(434), lblPeriod "Period*"(530) | 필수 검증 코드 미추출, 확인 필요 |
| R2 | 체크 목록 3개 값을 GetCheckedListValue 로 CODE 모아 조회 파라미터를 만듦 | FindData_Main:440, 441, 442 | 대상 컨트롤 3개 미확인 |
| R3 | 조회 SP 가 STRING_SPLIT 참조함 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY 참조 객체 | 분할 대상 파라미터 미확인 |
| R4 | 저장 SP 가 SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY 에 SELECT, INSERT, UPDATE, DELETE 함 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY 참조 객체 | 행 상태별 분기 조건 미확인(SP 원문 미포함) |
| R5 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | 저장 SP 참조 객체 | 분할 대상 파라미터 미확인 |
| R6 | 저장 SP 가 SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH EXEC 함 | 저장 SP 참조 객체 | 기록 항목 미확인 |
| R7 | 저장 뒤 조회 재실행함 | flow.csv SaveButton > SaveData > FindData_Main | 확인됨 |
| R8 | 붙여넣은 Plan Group 이름을 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 | SpdMain_ClipboardPasted cs:1112 | 일치 이름 없을 때 처리 미확인, 대상 컬럼 미확인 |
| R9 | 그리드 라벨에 * 표시 컬럼 12개: DIVISION_ID, FROM_STE_ID, FROM_YYYYMMDD, ITEM_ID, MDL_GR_NM, OPMZ_PLAN_GR_ID, SIPM_MAX_QTY, SIPM_MIN_QYT, STAGE, TO_STE_ID, TO_YYYYMMDD, VALID_YN | grid_effective.csv label | 저장 전 필수 검증 코드 미추출 |
| R10 | 조회 기간은 dCalendar(UsrDateRangePicker3) From~To 로 받음. 그리드 유효기간은 FROM_YYYYMMDD, TO_YYYYMMDD 컬럼임 | controls.csv, grid_effective.csv | Period 와 유효기간 비교 규칙 미확인. 버킷 규칙 없음 |
| R11 | 토요일, 일요일 수량 컬럼 4개 별도 있음: SAT_SIPM_MAX_QTY, SAT_SIPM_MIN_QTY, SUN_SIPM_MAX_QTY, SUN_SIPM_MIN_QTY | grid_effective.csv | 적용 규칙 미확인 |
| R12 | VAL_TP_CD(Type) 코드 값 목록 | grid_effective.csv | 미확인 |
| R13 | 필드 dtValidYn(50) 이 biz:CommonData.YesOrNo 를 받음 | endpoints.csv <field:dtValidYn> | 그리드 VALID_YN 연결 여부 미확인 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 기타 참조 | 화면설계서 §5 |
|---|---|---|---|---|---|---|
| biz:CommonData.YesOrNo | InitControls:171, <field:dtValidYn>:50 | 없음(Data.CallBizData) | 미확인 | 없음 | UsrComboBox.DataBind(CODE, NAME) | A01 |
| SCP.SCP0132_GET_SEARCH_INFO | GetSearchInfo:217 | SCP0132_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY, SCP_MST_FINAL_ITEM | 없음 | 없음 | A08 |
| SCP.SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | FindData_Main:464 | SCP0132_GET_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | 없음 | STRING_SPLIT | A04, A05 |
| SCP.SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SaveData:814 | SCP0132_SAVE_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY | SCP_OPMZ_CONSTRAINT_OF_SHIPMENT_QTY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH(EXEC), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | A05 |

## 6. Division·권한별 변형

| 구분 | 내용 |
|---|---|
| 그리드 Division 변형 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 Division 각각 23컬럼 표시, 선택 컬럼 0개. 차이 없음 |
| 코드 Division 분기 | 분기 조건 판단불가 0건. Division 비교 분기 추출 0건 |
| Division 변경 처리 | ClbDivision_SelectedIndexChanged(InitEvent:358) 처리 미확인. RefreshPlanGroupByDivision(267), RefreshSiteByDivision(274), RefreshStageByDivision(294), RefreshStageByModelGroup(302), RefreshItemByDivision(310) 5개 메서드 있음. 핸들러 연결 미확인 |
| 권한 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. C/R/U/D 값 미확인 |
| 버튼 권한 분기 | FindButton, SaveButton, EditButton 대상 권한 분기 코드 추출 0건 |

## 7. 외부 인터페이스

추출된 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH 는 저장 SP 안에서 부르는 로그 SP 임.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo(217) 호출 진입점, SCP.SCP0132_GET_SEARCH_INFO 결과셋과 목록 컨트롤 대응 | flow.csv unreached |
| 2 | dtValidYn(50) 사용처 | flow.csv unreached |
| 3 | SaveButton:415 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(814)와 같은 메서드인지 확인 필요 | Fact Pack 4-2 |
| 4 | SP 3개 원문(분기 조건, 파라미터, 저장 행 구분) | 참조 객체만 추출됨 |
| 5 | ClbDivision_SelectedIndexChanged 처리, Refresh 메서드 5개 연결 | events.csv, Fact Pack 4-2 |
| 6 | FindData_Main:440~442 GetCheckedListValue 대상 컨트롤 3개 | Fact Pack 4-2 |
| 7 | btnItemId_Click itemId 출처, 팝업 화면ID | props.csv cs:1048 |
| 8 | PRE_KEY_VALUES 컬럼 용도 | grid_effective.csv |
| 9 | 컬럼명 SIPM_MIN_QYT 철자. Max 쪽은 SIPM_MAX_QTY 임 | grid_effective.csv |
| 10 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 11 | EditButton(404) 처리 | grid_code.csv GetSheetInfo 만 추출됨 |
