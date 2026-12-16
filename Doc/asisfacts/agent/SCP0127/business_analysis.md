# SCP0127 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0127 |
| 클래스 | SCP0127_PrecedeSafetyStockDay |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:683) |
| 관리 대상 테이블 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY |
| 업무 목적 | Division, Plan Group, SCM Site, Stage, Model 단위로 Type, Day, 유효기간(Valid From, Valid To)을 조회하고 저장함. 업무 용어 정의(Precede, Safety Stock Day 구분 기준)는 확인 필요 |
| 범위 | 조회, 저장(INSERT, UPDATE, DELETE), 붙여넣기 시 Plan Group 이름 → 코드 변환 |
| 범위 밖 | 행 추가, 수정 진입 버튼(Insert_Row:513, EditButton:370)은 진입 경로 미확인 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0127_PrecedeSafetyStockDay\SCP0127_PrecedeSafetyStockDay.csproj, .sln 미등록 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls:178 에서 `biz:CommonData.YesOrNo` 호출, CreateSpread:288 시트 생성, InitSpread:313 메타 컬럼 생성 | 조회조건 콤보 바인딩, 시트 PRECEDE / SAFETY STOCK DAY 표시 |
| 2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행. RefreshPlanGroupByDivision:257, RefreshSiteByDivision:264, RefreshStageByDivision:280 호출 여부 확인 필요 | SCM Site, Plan Group, Stage 목록 갱신 여부 확인 필요 |
| 3 | Model 팝업 버튼 클릭 | btnItemId_Click:1092 | 선택한 itemId 를 txtItemId.Text 에 넣음 |
| 4 | 조회 | FindButton > FindData_Main. 404줄 ChangeSheet, 406·407·413줄 GetCheckedListValue 로 체크 목록 CODE 를 파라미터로 만듦. 434줄 `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` 호출 | SP SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY 결과를 시트에 바인딩 |
| 5 | 그리드 붙여넣기 | SpdMain_ClipboardPasted:1110 | 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 |
| 6 | 저장 | SaveButton > SaveData. 725줄 GetCheckedListValue, GetSearchInfo:207 `SCP.SCP0127_GET_SEARCH_INFO`, 786줄 `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY`, FindData_Main:434 재조회 | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 반영, SCM_SYS_LOG_BATCH 로그 기록, 재조회 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls(biz:CommonData.YesOrNo) → CreateSpread(AddSheet) → InitSpread(SetSheetHeaderColumnSCP)
[조건 입력]
  cboDivision 선택 → ClbDivision_SelectedIndexChanged(갱신 대상 확인 필요)
  btnItemId 클릭 → btnItemId_Click → txtItemId 값 설정
[조회]
  FindButton → FindData_Main → ChangeSheet("PRECEDE / SAFETY STOCK DAY")
             → GetCheckedListValue(CODE) → SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY → 시트 바인딩
[편집]
  셀 입력 또는 붙여넣기 → SpdMain_ClipboardPasted(Plan Group NAME → CODE)
[저장]
  SaveButton → SaveData → GetSearchInfo(SCP.SCP0127_GET_SEARCH_INFO)
             → SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY → FindData_Main 재조회
  (SaveData 안 3개 호출 순서는 호출 지점 줄 번호 미추출, 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회조건 필수 표시 `*` 는 Division*, Period* 2개임. 미입력 시 검증 위치, 메시지는 확인 필요 | props.csv lblCombo1:377, lblPeriod:516 |
| R2 | 그리드 컬럼 라벨 `*` 표시 9개: DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, VALUE_TYPE, TYPE_APPLY_DAY, FROM_YYYYMMDD, TO_YYYYMMDD. 저장 전 필수 검증 위치(FE, SP)는 확인 필요 | grid_effective.csv |
| R3 | 다중 선택 조건(SCM Site, Plan Group, Stage 계열)은 CString.GetCheckedListValue 가 CODE 값을 모아 SP 에 넘김 | Fact Pack 4-2 |
| R4 | 조회 SP 와 저장 전 조회 SP 는 STRING_SPLIT 을 참조함. 다중 값 문자열을 분리해 조건으로 씀 | endpoints.csv objects |
| R5 | 저장 SP 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 다건 행 값을 구분자 문자열로 넘기는 방식 여부는 SP 원문 확인 필요 | endpoints.csv objects |
| R6 | 저장 SP 한 개가 SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY 에 INSERT, UPDATE, DELETE 를 처리함. 분기 조건(행 상태 플래그 등)은 SP 원문 확인 필요 | endpoints.csv objects |
| R7 | 저장 SP 는 PR_SCM_SYS_LOG_BATCH 를 호출하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv objects |
| R8 | 붙여넣기 셀 Text 가 dtPlanGroup NAME 과 같으면 CODE 로 바꿈. 일치 행이 없을 때 처리는 확인 필요 | meta_reads.csv:1110 |
| R9 | 유효기간은 FROM_YYYYMMDD, TO_YYYYMMDD 컬럼(YYYYMMDD)으로 관리함. Period 조건과 유효기간 비교 규칙(겹침, 포함)은 SP 원문 확인 필요 | grid_effective.csv |
| R10 | PRE_KEY_VALUES 컬럼이 시트에 표시됨. 저장 시 변경 전 키로 쓰는지 SP 원문 확인 필요 | grid_effective.csv |
| R11 | 저장 전 SP SCP0127_GET_SEARCH_INFO 는 SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM 을 읽음. 입력값 마스터 존재 검증 용도 여부 확인 필요 | endpoints.csv objects |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 없음 | 공통 코드(CODE, NAME) | 없음 | InitControls:178 |
| `SCP.SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY` | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY, SCP_OPMZ_PLAN_GR_M | 없음 | FindData_Main:434 |
| `SCP.SCP0127_GET_SEARCH_INFO` | SCP0127_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | GetSearchInfo:207 |
| `SCP.SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY` | SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY | SCP_OPMZ_PRECEDE_SAFETY_STOCK_DAY(INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH(INSERT, PR_SCM_SYS_LOG_BATCH) | SaveData:786 |

- 주석 처리된 호출 0건
- 엔드포인트 4개 호출 수 각 1회

## 6. division, 권한별 변형

| 구분 | 내용 |
|---|---|
| division 그리드 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 16개 같음 |
| division 분기 코드 | 0건 |
| division 조건 연동 | cboDivision 변경 시 ClbDivision_SelectedIndexChanged 실행. 갱신 대상 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴 표시명. 폼 Text "Integration PSI" 와 클래스명 PrecedeSafetyStockDay 다름. TB_FX_MenuItemInfo 확인 필요 | Designer.cs:683 |
| 2 | SaveData 안 GetSearchInfo, 저장 SP, FindData_Main 호출 순서와 GetSearchInfo 목적 | flow.csv |
| 3 | Fact Pack 4-2 에서 SaveButton:381 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 흐름 표는 같은 클래스 SaveData:786. 파서 해석 차이 확인 필요 | Fact Pack 4-2 |
| 4 | `biz:CommonData.YesOrNo` 바인딩 대상 콤보(cboValid 여부) | endpoints.csv |
| 5 | cboStage, cboType, clbSite, clbPlanGroup 데이터 출처 엔드포인트 미추출 | endpoints.csv |
| 6 | 저장 SP INSERT, UPDATE, DELETE 분기 조건, 필수값 검증 위치 | SP 원문 미확인 |
| 7 | Period 조건과 FROM_YYYYMMDD, TO_YYYYMMDD 비교 규칙 | SP 원문 미확인 |
| 8 | TB_FX_SearchCondition 6행과 조회조건 컨트롤 8개 차이 | Fact Pack 8 |
| 9 | SP 실행 결과 컬럼과 시트 컬럼 대조 미실행 | Fact Pack 10 |
