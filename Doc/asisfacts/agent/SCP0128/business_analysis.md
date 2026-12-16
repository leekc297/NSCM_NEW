# SCP0128 Safety Stock 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0128 |
| 클래스 | SCP0128_SafetyStock |
| 폼 Text 원문 | "Integration PSI" (Designer.cs:683) |
| 업무 대상 | SCP_OPMZ_SAFETY_STOCK 테이블 조회, 저장 |
| 관리 항목 | Grid 컬럼 기준 DIVISION_ID, OPMZ_PLAN_GR_ID, SCM_SITE_ID, STAGE, ITEM_ID, VALUE_TYPE, APL_QTY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN, VALUE_DESCRIPTION |
| 범위 | 조회 1건(SCP0128_GET_SAFETY_STOCK), 저장 1건(SCP0128_SAVE_SAFETY_STOCK), 저장 중 조회 1건(SCP0128_GET_SEARCH_INFO), 공통 콤보 1건(biz:CommonData.YesOrNo) |
| 업무 목적 원문 | 소스, 메타에 목적 기술 없음. 확인 필요 |
| 화면명 | 폼 Text "Integration PSI" 와 시트명 "Safety Stock" 이 다름. TB_FX_MenuItemInfo 1행 메뉴명 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls:176 에서 `biz:CommonData.YesOrNo` 호출, UsrComboBox.DataBind 로 CODE, NAME 바인딩함 | Y/N 콤보 목록 채워짐. 대상 콤보(cboValid, cboStage, cboType 중) 확인 필요 |
| 2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 처리 내용 확인 필요. RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 연결 확인 필요 |
| 3 | Model 버튼 클릭 | btnItemId_Click 실행, txtItemId.Text = itemId (줄 1107) | Model 입력란 값 바뀜. itemId 원천 확인 필요 |
| 4 | 조회 | FindButton → FindData_Main. ChangeSheet("SAFETY STOCK") (줄 402), GetCheckedListValue 3회 (줄 404, 405, 411), `SCP.SCP0128_GET_SAFETY_STOCK` 호출 (줄 432) | Safety Stock 시트에 결과 표시 |
| 5 | 행 추가 | Insert_Row:511 에서 GetCheckedListValue 호출 | 진입 버튼, 기본값 확인 필요 |
| 6 | 셀 붙여넣기 | SpdMain_ClipboardPasted:1123 에서 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 | Plan Group 셀에 CODE 저장 |
| 7 | 저장 | SaveButton → SaveData. SaveData:738 GetCheckedListValue, GetSearchInfo:205 `SCP.SCP0128_GET_SEARCH_INFO`, SaveData:800 `SCP.SCP0128_SAVE_SAFETY_STOCK`, FindData_Main:432 `SCP.SCP0128_GET_SAFETY_STOCK` | SCP_OPMZ_SAFETY_STOCK 등록, 수정, 삭제 후 재조회. 호출 순서 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo → 콤보 바인딩

[조회]
  FindButton → FindData_Main
    → ChangeSheet("SAFETY STOCK")
    → GetCheckedListValue (줄 404, 405, 411)
    → SCP.SCP0128_GET_SAFETY_STOCK → SP SCP0128_GET_SAFETY_STOCK
    → Safety Stock 시트 표시

[저장]
  SaveButton → SaveData
    → GetCheckedListValue (줄 738)
    → GetSearchInfo → SCP.SCP0128_GET_SEARCH_INFO → SP SCP0128_GET_SEARCH_INFO
    → SCP.SCP0128_SAVE_SAFETY_STOCK → SP SCP0128_SAVE_SAFETY_STOCK
    → FindData_Main → SCP.SCP0128_GET_SAFETY_STOCK (재조회)
  (SaveData 안 3개 호출 순서는 flow.csv 에 없음. 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회조건 Division, Period 라벨에 * 표시 있음 | props.csv lblCombo1 "Division*", lblPeriod "Period*" | 필수 검증 코드 미추출. 확인 필요 |
| R2 | Grid 컬럼 9개 라벨에 * 표시 있음: Division*, Plan Group*, SCM site*, Stage*, Model*, Type*, Qty*, Valid From*, Valid To* | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R3 | Plan Group, SCM Site 다중 선택값은 CString.GetCheckedListValue 로 CODE 값 전달함 | 4-2 메타 소비 메서드 | 구분자, 파라미터명 확인 필요 |
| R4 | Grid 붙여넣기 때 OPMZ_PLAN_GR_ID 셀 Text 가 dtPlanGroup NAME 과 같으면 CODE 로 바꿈 | SpdMain_ClipboardPasted:1123 | 일치 항목 없을 때 처리 확인 필요 |
| R5 | 저장 SP 한 개가 SCP_OPMZ_SAFETY_STOCK INSERT, UPDATE, DELETE 처리함 | endpoints.csv SCP0128_SAVE_SAFETY_STOCK | 행 상태 구분 값 확인 필요 |
| R6 | 저장 SP 가 SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH EXEC 함 | endpoints.csv | 로그 기록 조건 확인 필요 |
| R7 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조함 | endpoints.csv | 배열 파라미터 형식 확인 필요 |
| R8 | 조회 SP 가 SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M 을 읽고 STRING_SPLIT 참조함 | endpoints.csv SCP0128_GET_SAFETY_STOCK | 분기 조건 확인 필요 |
| R9 | 유효기간 컬럼은 FROM_YYYYMMDD, TO_YYYYMMDD 2개임 | grid_effective.csv | 기간 겹침 검증, 날짜 형식 검증 확인 필요 |
| R10 | Period 조회조건과 FROM_YYYYMMDD, TO_YYYYMMDD 비교 규칙 | 없음 | 확인 필요 |
| R11 | SP 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 기타 참조 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:176 | 없음 | 미추출 | 없음 | UsrComboBox.DataBind → Data.Common → Data.CallBizData |
| `SCP.SCP0128_GET_SEARCH_INFO` | GetSearchInfo:205 | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0128_GET_SAFETY_STOCK` | FindData_Main:432 | SCP0128_GET_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M | 없음 | STRING_SPLIT |
| `SCP.SCP0128_SAVE_SAFETY_STOCK` | SaveData:800 | SCP0128_SAVE_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK | SCP_OPMZ_SAFETY_STOCK (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | EXEC PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid division 변형 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 16개로 같음. 필수 0, 기본 16, 선택 0 |
| 코드 division 분기 | 0건 |
| Division 연쇄 갱신 | RefreshPlanGroupByDivision:255, RefreshSiteByDivision:262, RefreshStageByDivision:278 있음. ClbDivision_SelectedIndexChanged 연결 확인 필요 |
| 권한 | TB_FX_GroupMenuAuth 3행 있음. 그룹, C/R/U/D 값 미추출 |
| 코드 권한 분기 | 미추출 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. 저장 SP 의 SCM_SYS_LOG_BATCH, PR_SCM_SYS_LOG_BATCH 는 내부 로그임.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴명과 폼 Text "Integration PSI" 대조 | Designer.cs:683, TB_FX_MenuItemInfo 1행 |
| 2 | SaveButton:379 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(줄 738, 800)와 같은 메서드인지 | 4-2 메타 소비 메서드 |
| 3 | SaveData 안 GetSearchInfo, SCP0128_SAVE_SAFETY_STOCK, FindData_Main 호출 순서와 SCP0128_GET_SEARCH_INFO 결과 용도 | flow.csv |
| 4 | YesOrNo 바인딩 대상 콤보 | InitControls:176 |
| 5 | clbSite, clbPlanGroup, cboStage, cboType, cboDivision 데이터 원천 | endpoints.csv 에 없음 |
| 6 | 3개 SP 파라미터 목록, 분기 조건 | SP 본문 미포함 |
| 7 | 저장 전 필수값, 기간 검증 메시지 | 미추출 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| 9 | SCM_ADM_DB_SCRIPT_BACKUP 40행 내용 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
