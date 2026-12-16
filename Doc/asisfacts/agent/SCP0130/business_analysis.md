# SCP0130 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0130 |
| 클래스 | SCP0130_ScheduledRecieptInformation |
| 폼 Text | "Integration PSI" (Designer.cs:698) |
| 도메인 | SCP |
| 업무 대상 | 시트 2개에서 SCP_OPMZ_VIRTUAL_BOM, SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION 행을 조회, 저장함 |
| 업무 목적 원문 | Fact Pack 에 없음. 확인 필요 |
| 범위 | 조회조건 목록 SP 1개, 조회 SP 2개, 저장 SP 2개, 공통코드 1개 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj |
| 배포 상태 | .sln 미등록 프로젝트임 (files.csv sln_registered=N). 운영 사용 여부 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로, 표시명 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls:193 에서 cboValid 에 biz:CommonData.YesOrNo 바인딩함. InitSpread:444 에서 활성 시트를 "Virtual BOM" 으로 지정함 | cboValid 목록 표시, Virtual BOM 시트 활성 |
| 2 | 시트 탭 전환 | spdSub_ActiveSheetChanging 실행 뒤 SpdMain_ActiveSheetChanged → GetSearchInfo:245 에서 SCP.SCP0130_GET_SEARCH_INFO 호출함. btnItemId.Visible 을 true(1473) 또는 false(1488)로 바꿈. lblChildMaterial.Text 를 "Child Material"(1477) 또는 "Material"(1493)로 바꿈 | 조회조건 목록 갱신. 시트별 분기 조건 확인 필요 |
| 3 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 본문 미추출. 확인 필요 |
| 4 | Plan Group 변경 | CboPlanGroup_SelectedIndexChanged 실행 | 본문 미추출. 확인 필요 |
| 5 | Parent Model 버튼 클릭 | btnItemId_Click:1462 에서 txtItemId.Text = itemId | txtItemId 값 채움. itemId 출처 확인 필요 |
| 6 | From Date 변경 | DatePicker_ValueChanged 실행 | 본문 미추출. 확인 필요 |
| 7 | 조회 | FindButton → FindData_Main. _sActiveSheetName == "Virtual BOM" 이면 ChangeSheet Virtual BOM(578), 아니면 ChangeSheet Scheduled Reciept Information(586) 실행함. 596, 597, 599, 602 줄에서 GetCheckedListValue 로 CODE 를 읽고 619 줄에서 SP 호출함 | 활성 시트 grid 에 결과 표시 |
| 8 | grid 에 붙여넣기 | SpdMain_ClipboardPasted:1435 에서 dtPlanGroup 의 NAME 이 붙여넣은 셀 Text 와 같은 행의 CODE 를 읽음 | Plan Group 이름 → 코드 변환 |
| 9 | 저장 | SaveButton → SaveData. 952 줄 SCP.SCP0130_SVAE_VIRTUAL_BOM, 1223 줄 SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION 호출 뒤 FindData_Main 재실행함 | 저장 뒤 재조회 결과 표시 |
| 10 | 편집 버튼 | EditButton:537 에서 GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) 호출함 | 뒤 처리 미추출. 확인 필요 |
| 11 | 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange 실행 | 본문 미추출. 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls:193 → biz:CommonData.YesOrNo (cboValid)
  CreateSpread:393~394 AddSheet "Virtual BOM", "Scheduled Reciept Information"
  InitSpread:433 SetSheetHeaderColumnSCP → InitSpread:444 활성 시트 "Virtual BOM"
        ↓
[시트 전환]
  spdSub_ActiveSheetChanging → SpdMain_ActiveSheetChanged
  → GetSearchInfo:245 → SCP.SCP0130_GET_SEARCH_INFO
  → btnItemId.Visible 변경, lblChildMaterial.Text 변경
        ↓
[조회조건 입력]
  cboDivision → ClbDivision_SelectedIndexChanged
  clbPlanGroup → CboPlanGroup_SelectedIndexChanged
  clbSite, clbChildMaterial, txtItemId (btnItemId_Click), datePicker (DatePicker_ValueChanged), cboValid
        ↓
[조회] FindButton → FindData_Main
  _sActiveSheetName == "Virtual BOM" → ChangeSheet:578 → 619 → SCP.SCP0130_GET_VIRTUAL_BOM
  그 외                              → ChangeSheet:586 → 619 → SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION
  (619 줄 SP 선택 조건 확인 필요)
        ↓
[편집] grid 입력, 붙여넣기 SpdMain_ClipboardPasted (Plan Group NAME → CODE)
        ↓
[저장] SaveButton → SaveData
  952  → SCP.SCP0130_SVAE_VIRTUAL_BOM
  1223 → SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION
  → FindData_Main 재조회
```

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R01 | Division 라벨에 * 표시 있음 | lblCombo1 Text "Division*" (Designer.cs:387) | 필수 검증 코드 미추출. 확인 필요 |
| R02 | 조회 대상 시트는 _sActiveSheetName 값으로 고름 | FindData_Main:578 if(_sActiveSheetName == "Virtual BOM"), 586 else | 확인함 |
| R03 | 619 줄 1곳에서 SP 2개 매칭됨 | endpoints.csv 619 줄 2행 | 시트별 SP 선택 방식 확인 필요 |
| R04 | 시트 초기화는 시트 이름으로 분기함 | InitSpread:413 if(spreadInfo.SheetName == "Virtual BOM"), 424 if(spreadInfo.SheetName == "Scheduled Reciept Information") | 확인함 |
| R05 | 시트 전환 시 btnItemId 표시, lblChildMaterial 라벨이 바뀜 | SpdMain_ActiveSheetChanged 1473, 1477, 1488, 1493 | 분기 조건 미추출. 확인 필요 |
| R06 | 조회조건 다중 선택 값은 CODE 로 전달함 | FindData_Main 596, 597, 599, 602 GetCheckedListValue (CODE) | 각 줄의 대상 컨트롤 확인 필요 |
| R07 | 조회조건 연동 메서드 4개가 있음 | RefreshPlanGroupByDivision:322, RefreshSiteByPlanGroup:335, RefreshSiteByDivision:352, RefreshDivisionByItem:384 | 호출 핸들러 확인 필요 |
| R08 | Plant Site 목록 복사 시 CODE, NAME 을 읽음 | CopyPlantSite:306, 307 | 호출 위치 확인 필요 |
| R09 | 붙여넣은 Plan Group 이름을 코드로 바꿈 | SpdMain_ClipboardPasted:1435 | 일치 이름 없을 때 처리 확인 필요 |
| R10 | Virtual Bom 시트 라벨 * 컬럼 7개: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID, ITEM_ID_CHILD, TO_EXPC_QTY, TO_YYYYMMDD | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R11 | Scheduled Reciept Information 시트 라벨 * 컬럼 6개: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID_CHILD, TO_EXPC_QTY, TO_YYYYMMDD | grid_effective.csv | 저장 전 필수 검증 코드 미추출. 확인 필요 |
| R12 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData > FindData_Main | 확인함 |
| R13 | 저장 SP 2개에 DELETE 문 있음. 행 삭제는 저장 SP 가 처리함 | endpoints.csv DELETE:SCP_OPMZ_VIRTUAL_BOM, DELETE:SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION | 화면 삭제 표시 방식 확인 필요 |
| R14 | 저장 SP 2개가 PR_SCM_SYS_LOG_BATCH 실행, SCM_SYS_LOG_BATCH INSERT 함 | endpoints.csv | 로그 기록 조건 확인 필요 |
| R15 | SCP0130_SVAE_VIRTUAL_BOM 이 SCM_MST_ITEM_SN 을 읽고 SCP_OPMZ_VIRTUAL_BOM 에 MERGE 함 | endpoints.csv | SCM_MST_ITEM_SN 사용 목적 확인 필요 |
| R16 | 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 문자열을 나눔 | endpoints.csv REF | 구분자, 인자 형식 확인 필요 |
| R17 | 조회 SP 2개가 STRING_SPLIT 을 참조함 | endpoints.csv REF:STRING_SPLIT | 분할 대상 파라미터 확인 필요 |
| R18 | 날짜 조건은 datePicker "From Date" 1개임. grid 날짜 컬럼은 TO_YYYYMMDD 이며 Virtual Bom "Valid To*", Scheduled Reciept Information "Arrival Date*" 라벨임 | props.csv 486, grid_effective.csv | From Date 비교 컬럼, 날짜 형식, 버킷 규칙 Fact Pack 에 없음. 확인 필요 |
| R19 | SP 내부 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 기타 참조 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:193 | 없음 | 공통 Biz 데이터 (UsrComboBox.DataBind → Data.Common → Data.CallBizData) | 없음 | 없음 |
| `SCP.SCP0130_GET_SEARCH_INFO` | GetSearchInfo:245 | SCP0130_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| `SCP.SCP0130_GET_VIRTUAL_BOM` | FindData_Main:619 | SCP0130_GET_VIRTUAL_BOM | SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | FindData_Main:619 | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM | 없음 | STRING_SPLIT |
| `SCP.SCP0130_SVAE_VIRTUAL_BOM` | SaveData:952 | SCP0130_SVAE_VIRTUAL_BOM | SCM_MST_ITEM_SN, C1, SCP_OPMZ_VIRTUAL_BOM | SCP_OPMZ_VIRTUAL_BOM (MERGE, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | SaveData:1223 | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION (INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- C1 이 테이블인지 SP 안의 별칭인지 미확인.
- 주석 처리 호출 0건 (commented_calls.csv 0행).

## 6. division·권한별 변형

| 구분 | 내용 | 근거 |
|---|---|---|
| grid 컬럼 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Scheduled Reciept Information 13컬럼, Virtual Bom 14컬럼 표시함. 차이 없음 | grid_effective.csv, Fact Pack 10장 |
| 코드 분기 | division 변수 비교 분기 0건 | Fact Pack 12장 |
| 메타 행 | SCM_MST_SHEET_COLUMNS 27행 = 13 + 14 | Fact Pack 8장 |
| 권한 | TB_FX_GroupMenuAuth 3행. C/R/U/D 값 미확인 | Fact Pack 8장 |
| 버튼 메서드 | FindButton, SaveButton, EditButton | flow.csv, grid_code.csv 537 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음.

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 프로젝트명 ScheduledRecieptInformation 불일치. 메뉴 표시명 확인 필요 | Designer.cs:698, TB_FX_MenuItemInfo 1행 |
| 2 | .sln 미등록 프로젝트의 운영 배포 여부 | files.csv sln_registered=N |
| 3 | FindData_Main:619 의 시트별 SP 선택 조건 | endpoints.csv 619 줄 2행 |
| 4 | SaveData:952, 1223 호출 조건. 활성 시트 기준 1개 호출인지 2개 호출인지 미확인 | flow.csv |
| 5 | SaveButton:548 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 매칭함. 오매칭 여부 | Fact Pack 4-2 |
| 6 | 코드 시트명 "Virtual BOM", 메타 시트명 "Virtual Bom" 대소문자 차이 | grid_code.csv 393, grid_effective.csv |
| 7 | SpdMain_ActiveSheetChanged 1473~1493 분기 조건 | props.csv |
| 8 | 핸들러 7개 본문과 Refresh* 메서드 4개 호출 관계 | events.csv |
| 9 | btnItemId_Click:1462 itemId 출처, 팝업 사용 여부 | props.csv |
| 10 | EditButton:537 GetSheetInfo 뒤 처리 | grid_code.csv |
| 11 | From Date 비교 컬럼, 날짜 버킷 규칙 | Fact Pack 에 없음 |
| 12 | C1 객체 종류 | endpoints.csv |
| 13 | TB_FX_GroupMenuAuth 3행 C/R/U/D 값 | Fact Pack 8장 |
| 14 | 메타 시트와 SP 실행 결과 매칭 시트 없음. grid 단계 미실행 | Fact Pack 10장 |
