# SCP0130 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0130 |
| 도메인 | SCP |
| 클래스 | SCP0130_ScheduledRecieptInformation |
| 폼 Text | "Integration PSI" (Designer.cs:698) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0130_ScheduledRecieptInformation\SCP0130_ScheduledRecieptInformation.csproj |
| .sln 등록 | 미등록 전용 프로젝트임. files.csv sln_registered=N, current 로 취급함 |
| 파일 구성 | current 3개, shared 0개, legacy 0개 |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0130_ScheduledRecieptInformation.cs | 1625 |
| current | SCP0130_ScheduledRecieptInformation.Designer.cs | 762 |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load → InitControls | 193 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| event:this.spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged → GetSearchInfo | 245 | `SCP.SCP0130_GET_SEARCH_INFO` | MATCH | SCP0130_GET_SEARCH_INFO |
| button:FindButton | FindButton → FindData_Main | 619 | `SCP.SCP0130_GET_VIRTUAL_BOM` | MATCH | SCP0130_GET_VIRTUAL_BOM |
| button:FindButton | FindButton → FindData_Main | 619 | `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | MATCH | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| button:SaveButton | SaveButton → SaveData | 952 | `SCP.SCP0130_SVAE_VIRTUAL_BOM` | MATCH | SCP0130_SVAE_VIRTUAL_BOM |
| button:SaveButton | SaveButton → SaveData | 1223 | `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | MATCH | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |
| button:SaveButton | SaveButton → SaveData → FindData_Main | 619 | `SCP.SCP0130_GET_VIRTUAL_BOM` | MATCH | SCP0130_GET_VIRTUAL_BOM |
| button:SaveButton | SaveButton → SaveData → FindData_Main | 619 | `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | MATCH | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |

### 2-1. 단계별 처리
- 화면 진입: Form_Load → InitControls:193 에서 UsrComboBox.DataBind 로 CommonData.YesOrNo 를 바인딩함. UsrComboBox 컨트롤은 cboValid 1개임.
- 시트 전환: SpdMain_ActiveSheetChanged → GetSearchInfo:245 에서 SCP0130_GET_SEARCH_INFO 를 호출함. 같은 핸들러가 btnItemId.Visible 을 true(1473) 또는 false(1488)로, lblChildMaterial.Text 를 "Child Material"(1477) 또는 "Material"(1493)로 바꿈.
- 조회: FindData_Main 이 _sActiveSheetName == "Virtual BOM" 이면 ChangeSheet(Virtual BOM)(578), 아니면 ChangeSheet(Scheduled Reciept Information)(586)를 실행함. 596, 597, 599, 602 줄에서 GetCheckedListValue 로 CODE 를 읽고 619 줄에서 SP 를 호출함.
- 저장: SaveData 가 952 줄에서 SCP0130_SVAE_VIRTUAL_BOM, 1223 줄에서 SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION 을 호출한 뒤 FindData_Main 을 다시 실행함.
- 조회조건 연동 메서드: RefreshPlanGroupByDivision:322, RefreshSiteByPlanGroup:335, RefreshSiteByDivision:352, RefreshDivisionByItem:384 가 GetCheckedListValue 를 호출함. CopyPlantSite:306~307 이 row 의 CODE, NAME 을 읽음.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 객체 |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | InitControls:193 | 없음 | UsrComboBox.DataBind → Data.Common → Data.CallBizData |
| `SCP.SCP0130_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:245 | SCP0130_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM |
| `SCP.SCP0130_GET_VIRTUAL_BOM` | MATCH | 1 | FindData_Main:619 | SCP0130_GET_VIRTUAL_BOM | SELECT SCP_OPMZ_VIRTUAL_BOM, REF STRING_SPLIT |
| `SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION` | MATCH | 1 | FindData_Main:619 | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | SELECT SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM, REF STRING_SPLIT |
| `SCP.SCP0130_SVAE_VIRTUAL_BOM` | MATCH | 1 | SaveData:952 | SCP0130_SVAE_VIRTUAL_BOM | EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, SELECT SCM_MST_ITEM_SN, C1, MERGE/SELECT/UPDATE/DELETE SCP_OPMZ_VIRTUAL_BOM, INSERT SCM_SYS_LOG_BATCH |
| `SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION` | MATCH | 1 | SaveData:1223 | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, SELECT/INSERT/UPDATE/DELETE SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, INSERT SCM_SYS_LOG_BATCH |

주석 처리됨 호출 0건, 확인 필요 엔드포인트 0건임.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인한 처리 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:149 | InitControls 호출, YesOrNo 바인딩 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:468 | 본문 미추출 |
| clbPlanGroup | SelectedIndexChanged | `CboPlanGroup_SelectedIndexChanged` | InitEvent:469 | 본문 미추출 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:471 | 본문 미추출 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:472 | 본문 미추출 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:473 | 본문 미추출 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:474 | 1435 줄에서 dtPlanGroup 의 NAME 이 붙여넣은 셀 Text 와 같은 행의 CODE 를 읽음 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:476 | 1462 줄에서 txtItemId.Text = itemId |
| this.spdMain | ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | InitEvent:478 | GetSearchInfo:245 호출, btnItemId.Visible, lblChildMaterial.Text 변경 |
| this.spdMain | ActiveSheetChanging | `spdSub_ActiveSheetChanging` | InitEvent:479 | 본문 미추출 |
| datePicker | ValueChanged | `DatePicker_ValueChanged` | InitEvent:481 | 본문 미추출 |

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- 시트 생성: CreateSpread:393 AddSheet "Virtual BOM", CreateSpread:394 AddSheet "Scheduled Reciept Information". 인자 뒤 값 1, 1, 30 의 의미는 확인 필요.
- 메타 컬럼 생성: SetSheetHeaderColumnSCP@InitSpread:433, SetSheetHeaderColumnSCP@SetSpreadInit:462. SCM_MST_SHEET_COLUMNS 의 COLUMN_NAME, COLUMN_LABEL_NAME, COLUMN_WIDTH, VISIBLE_FLAG, VALID_YN, CELL_CONTROL_OBJECT_TYPE_CODE 외 13개 컬럼을 읽음.
- 초기 활성 시트: InitSpread:444 ChangeActiveSheet "Virtual BOM".
- 코드 표시 변경: Designer.cs 103~106 줄 헤더 스타일 4건(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General). 컬럼 추가, 숨김 코드 없음.

| 시트 | 연결 규칙 | 메타 행 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Scheduled Reciept Information | META+코드연결 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Virtual Bom | META+코드연결 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

division별 차이 없음. 14개 division 에서 Scheduled Reciept Information 13컬럼, Virtual Bom 14컬럼이 기본 표시임. 메타 행 합계 27건이 SCM_MST_SHEET_COLUMNS 화면ID 행 27건과 일치함.

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Scheduled Reciept Information 불일치. 메뉴 표시명 확인 필요 | Designer.cs:698, TB_FX_MenuItemInfo 1행 |
| 2 | .sln 미등록 프로젝트. 운영 배포 대상 여부 확인 필요 | files.csv sln_registered=N |
| 3 | FindData_Main:619 한 줄에 SP 2개가 매칭됨. 활성 시트 이름으로 SP 를 고르는지 확인 필요 | endpoints.csv 619 줄 2행 |
| 4 | SaveData:952, 1223 두 SP 의 호출 조건. 활성 시트 기준 1개만 호출하는지 둘 다 호출하는지 확인 필요 | flow.csv |
| 5 | SaveButton:548 의 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 매칭함. 화면 자체 SaveData 와 다른 매칭이라 오매칭 여부 확인 필요 | 4-2 표 |
| 6 | 코드 시트명 "Virtual BOM", 메타 시트명 "Virtual Bom" 대소문자 차이. 메타 조회 시 대소문자 구분 여부 확인 필요 | grid_code.csv 393, grid_effective.csv |
| 7 | SpdMain_ActiveSheetChanged 1473~1493 분기 조건 미추출. 어느 시트에서 btnItemId 표시, "Child Material" 라벨인지 확인 필요 | props.csv |
| 8 | 메타 시트와 SP 실행 결과 매칭 시트 없음. grid 단계 미실행 | Fact Pack 10장 |
| 9 | usrButton1 parent 없음, 배치 위치와 용도 미확인 | controls.csv 57 |
| 10 | lblItemIdButton Text "layoutControlItem1" 라벨 표시 여부 확인 필요 | Designer.cs:516 |
| 11 | btnItemId_Click:1462 의 itemId 값 출처 미확인 | props.csv |
| 12 | EditButton:537 GetSheetInfo 호출 뒤 처리 미확인 | grid_code.csv |
| 13 | SCP0130_SVAE_VIRTUAL_BOM 참조 객체 C1 이 테이블인지 SP 내부 별칭인지 미확인 | endpoints.csv |
| 14 | 이벤트 핸들러 7개 본문 미추출. Refresh* 메서드 4개를 어느 핸들러가 부르는지 확인 필요 | 4장 |
| 15 | TB_FX_GroupMenuAuth 3행의 C/R/U/D 값 미확인 | Fact Pack 8장 |
