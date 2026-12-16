# SCP0129 Demand Exception 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0129 |
| 화면명 | Demand Exception (메타 SHEET_NAME 기준) |
| 폼 Text | "Integration PSI" (Designer.cs:671). 화면명과 다름. TO-BE 제목 확인 필요 |
| 클래스 | SCP0129_DemandException |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.csproj. .sln 미등록, current 로 취급함 |
| 업무 목적 | SCP_OPMZ_DEMAND_EXCEPTION 행을 조회하고 추가, 수정, 삭제 저장함. 업무 정의 문구는 Fact Pack 에 없음, 확인 필요 |
| 관리 항목 | 그리드 컬럼 16개 (DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, MODEL_TYPE_CD, FROM_YYYYMMDD, TO_YYYYMMDD, STOCK_EXCEPTION, VALID_YN, VALUE_DESCRIPTION, PRE_KEY_VALUES, CREATED_BY, CREATION_DATE, LAST_UPDATED_BY, LAST_UPDATE_DATE) |
| 테이블 키 | 미확인. 라벨 끝 '*' 컬럼 7개 (DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, FROM_YYYYMMDD, TO_YYYYMMDD) 있음 |
| 범위 | 엔드포인트 4개, SP 3개, 이벤트 핸들러 7개, 시트 1개 |
| 범위 밖 | 주석 처리 호출 0건. legacy 파일 Fact Pack 에 없음 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load → InitControls 가 cboValid 에 `biz:CommonData.YesOrNo` 바인딩함 (InitControls:174) | cboValid 에 YesOrNo 코드 목록 표시함. 다른 콤보 초기 데이터 출처 확인 필요 |
| S2 | Division 변경 | cboDivision SelectedIndexChanged → ClbDivision_SelectedIndexChanged 실행함 | 처리 본문 미추출. RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 호출 여부 확인 필요 |
| S3 | Model 선택 | btnItemId 클릭 → btnItemId_Click 실행함 | txtItemId.Text 에 itemId 넣음 (:1061). 띄우는 팝업 화면ID 확인 필요 |
| S4 | 조회 | FindButton → FindData_Main. ChangeSheet (:413), 체크 목록 CODE 읽기 (:415, :417, :424) 뒤 `SCP.SCP0129_GET_DEMAND_EXCEPTION` 호출함 (:440) | Demand Exception 시트에 결과 표시함 |
| S5 | 그리드 붙여넣기 | SpdMain_ClipboardPasted 실행함 | 붙여넣은 셀 Text 와 dtPlanGroup.NAME 이 같은 행의 CODE 로 셀 값 바꿈 (:1077) |
| S6 | 행 추가 | Insert_Row:518 이 체크 목록 CODE 읽음 | 진입 버튼 미추출, 확인 필요 |
| S7 | 수정 모드 | EditButton:379 가 spdMain 이 null 이 아니면 GetSheetInfo 호출함 | API 호출 없음 |
| S8 | 저장 | SaveButton → SaveData. 체크 목록 CODE 읽기 (:702), `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` 호출 (:759), GetSearchInfo 의 `SCP.SCP0128_GET_SEARCH_INFO` 호출 (:206), FindData_Main 재조회 (:440) | SCP_OPMZ_DEMAND_EXCEPTION 반영, SCM_SYS_LOG_BATCH 기록, 그리드 재조회함. SaveData 안 세 호출 순서 미확인 |
| S9 | 그리드 스크롤, 클릭, 더블클릭 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 실행함 | 처리 본문 미추출, 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]  Form_Load → InitControls → biz:CommonData.YesOrNo → cboValid
[조건 입력]  cboDivision 변경 → ClbDivision_SelectedIndexChanged (처리 확인 필요)
             btnItemId 클릭 → btnItemId_Click → 팝업 (화면ID 확인 필요) → txtItemId
[조회]       FindButton → FindData_Main → SCP.SCP0129_GET_DEMAND_EXCEPTION
             → SCP0129_GET_DEMAND_EXCEPTION → Demand Exception 시트
[편집]       Insert_Row (진입 확인 필요) / SpdMain_ClipboardPasted (Plan Group NAME → CODE)
[저장]       SaveButton → SaveData
               ├ SCP.SCP0129_SAVE_DEMAND_EXCEPTION → SCP0129_SAVE_DEMAND_EXCEPTION
               ├ GetSearchInfo → SCP.SCP0128_GET_SEARCH_INFO → SCP0128_GET_SEARCH_INFO
               └ FindData_Main → SCP.SCP0129_GET_DEMAND_EXCEPTION (재조회)
```

SaveData 안 세 호출의 실행 순서는 flow.csv 에 없음. 확인 필요.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | 조회조건 라벨 "Division*", "Period*" 끝에 '*' 있음 | props.csv:367, :504 | 필수 검증 코드 위치 미확인 |
| R2 | 그리드 라벨 끝 '*' 컬럼 7개 (Division*, Plan Group*, SCM site*, Stage*, Model*, Valid From*, Valid To*) | grid_effective.csv | 저장 전 필수 검증 코드 미확인 |
| R3 | 붙여넣은 셀 Text 와 dtPlanGroup.NAME 이 같은 행의 CODE 로 셀 값 바꿈 | SpdMain_ClipboardPasted:1077 | 확인함. 같은 NAME 이 없을 때 처리 미확인 |
| R4 | 체크 목록 값은 CODE 로 읽음 (CString.GetCheckedListValue) | 호출 8곳: RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279, FindData_Main:415, :417, :424, Insert_Row:518, SaveData:702 | 확인함. 곳마다 읽는 컨트롤 미확인 |
| R5 | 저장 SP 1개가 SCP_OPMZ_DEMAND_EXCEPTION 을 SELECT, INSERT, UPDATE, DELETE 함 | endpoints.csv | 행 상태별 분기 조건 미확인 (SP 본문 없음) |
| R6 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 실행하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv | 확인함 |
| R7 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | endpoints.csv | 용도 미확인 |
| R8 | SCP0129_GET_DEMAND_EXCEPTION, SCP0128_GET_SEARCH_INFO 가 STRING_SPLIT 참조함 | endpoints.csv | 분할 대상 파라미터 미확인 |
| R9 | 기간 조건 dCalendar (UsrDateRangePicker3) From~To. 그리드 기간 컬럼 FROM_YYYYMMDD, TO_YYYYMMDD | controls.csv:41, grid_effective.csv | 기간 비교 방식, 기본값 미확인 |
| R10 | 주, 월 버킷 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |
| R11 | MODEL_TYPE_CD (Type) 14개 division 숨김 | grid_effective.csv | 확인함 |
| R12 | SaveButton:390 의 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 해석함. flow.csv 는 화면 SaveData:759 로 연결함 | Fact Pack 4-2 | 호출 대상 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 화면 액션 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:174 | 없음 (UsrComboBox.DataBind > Data.Common > Data.CallBizData) | 미확인 | 없음 | 화면 열기 |
| `SCP.SCP0128_GET_SEARCH_INFO` | GetSearchInfo:206 | `SCP0128_GET_SEARCH_INFO` | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | 저장 |
| `SCP.SCP0129_GET_DEMAND_EXCEPTION` | FindData_Main:440 | `SCP0129_GET_DEMAND_EXCEPTION` | SCP_OPMZ_DEMAND_EXCEPTION | 없음 | 조회, 저장 뒤 재조회 |
| `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | SaveData:759 | `SCP0129_SAVE_DEMAND_EXCEPTION` | SCP_OPMZ_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT, EXEC PR_SCM_SYS_LOG_BATCH) | 저장 |

SP 3개의 파라미터 목록과 결과셋 컬럼은 Fact Pack 에 없음. 확인 필요.

## 6. division, 권한별 변형

| 구분 | 사실 | 상태 |
|---|---|---|
| division 그리드 | 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 15개 같음 | 변형 없음 |
| division 분기 코드 | 판단불가 0건, 분기 코드 없음 | 확인함 |
| division 조회조건 | ClbDivision_SelectedIndexChanged 처리 본문 미추출 | 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행 | 그룹, C/R/U/D 값 미확인 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | 메뉴 위치 미확인 |
| 조회조건 저장 | TB_FX_SearchCondition 5행 | 행 내용 미확인 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 사실 없음. SCM_SYS_LOG_BATCH 기록은 내부 로그 테이블임.

## 8. 미확정, 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 화면 제목. 폼 Text "Integration PSI", 시트 이름 Demand Exception | Designer.cs:671 |
| 2 | SaveButton:390 SaveData 호출 대상 | Fact Pack 4-2, flow.csv |
| 3 | SaveData 안 `SCP.SCP0129_SAVE_DEMAND_EXCEPTION`, `SCP.SCP0128_GET_SEARCH_INFO`, `SCP.SCP0129_GET_DEMAND_EXCEPTION` 실행 순서 | flow.csv |
| 4 | Form_Load, Division 변경 때 GetSearchInfo 호출 여부 | flow.csv 에 SaveData 경로만 있음 |
| 5 | cboDivision, cboStage, clbPlanGroup, clbSite, dtPlanGroup 데이터 출처 | RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 |
| 6 | btnItemId_Click 팝업 화면ID | :1061 |
| 7 | Insert_Row:518 진입 버튼, 삭제 진입 버튼 | 진입점 미추출 |
| 8 | 저장 SP DELETE 실행 조건 | SP 본문 없음 |
| 9 | SP 3개 파라미터, 결과셋 | Fact Pack 에 없음 |
| 10 | TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 5행 값 | dbmeta csv 미첨부 |
| 11 | 필수 검증 메시지 원문 | Fact Pack 에 없음 |
