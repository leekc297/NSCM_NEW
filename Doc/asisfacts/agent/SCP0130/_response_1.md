=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0130 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/`
- CS = SCP0130_ScheduledRecieptInformation.cs
- DS = SCP0130_ScheduledRecieptInformation.Designer.cs

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:193](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L193) | InitControls | 193 | biz:CommonData.YesOrNo, UsrComboBox.DataBind |
| [CS:245](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L245) | GetSearchInfo | 245 | SCP.SCP0130_GET_SEARCH_INFO |
| [CS:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L619) | FindData_Main | 619 | SCP.SCP0130_GET_VIRTUAL_BOM |
| [CS:619](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L619) | FindData_Main | 619 | SCP.SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| [CS:952](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L952) | SaveData | 952 | SCP.SCP0130_SVAE_VIRTUAL_BOM |
| [CS:1223](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1223) | SaveData | 1223 | SCP.SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:149](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L149) | .ctor | 149 | this.Load += Form_Load |
| [CS:468](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L468) | InitEvent | 468 | cboDivision.SelectedIndexChanged += ClbDivision_SelectedIndexChanged |
| [CS:469](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L469) | InitEvent | 469 | clbPlanGroup.SelectedIndexChanged += CboPlanGroup_SelectedIndexChanged |
| [CS:471](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L471) | InitEvent | 471 | spdMain.TopChange += SpdMain_TopChange |
| [CS:472](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L472) | InitEvent | 472 | spdMain.CellClick += spdMain_CellClick |
| [CS:473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L473) | InitEvent | 473 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:474](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L474) | InitEvent | 474 | spdMain.ClipboardPasted += SpdMain_ClipboardPasted |
| [CS:476](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L476) | InitEvent | 476 | btnItemId.Click += btnItemId_Click |
| [CS:478](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L478) | InitEvent | 478 | spdMain.ActiveSheetChanged += SpdMain_ActiveSheetChanged |
| [CS:479](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L479) | InitEvent | 479 | spdMain.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [CS:481](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L481) | InitEvent | 481 | datePicker.ValueChanged += DatePicker_ValueChanged |

## 3. 조회조건, 메타 소비

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L306) | CopyPlantSite | 306 | row.Field CODE |
| [CS:307](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L307) | CopyPlantSite | 307 | row.Field NAME |
| [CS:322](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L322) | RefreshPlanGroupByDivision | 322 | GetCheckedListValue |
| [CS:335](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L335) | RefreshSiteByPlanGroup | 335 | GetCheckedListValue |
| [CS:352](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L352) | RefreshSiteByDivision | 352 | GetCheckedListValue |
| [CS:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L384) | RefreshDivisionByItem | 384 | GetCheckedListValue |
| [CS:596](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L596) | FindData_Main | 596 | GetCheckedListValue |
| [CS:597](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L597) | FindData_Main | 597 | GetCheckedListValue |
| [CS:599](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L599) | FindData_Main | 599 | GetCheckedListValue |
| [CS:602](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L602) | FindData_Main | 602 | GetCheckedListValue |
| [CS:548](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L548) | SaveButton | 548 | SaveData 호출. 파서 매칭 PersonalSettingPopup.SaveData, 확인 필요 |
| [CS:1435](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1435) | SpdMain_ClipboardPasted | 1435 | dtPlanGroup NAME 비교 후 CODE 읽음 |

## 4. Grid 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:393](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L393) | CreateSpread | 393 | AddSheet SpdSheet.sht01VirtualBom |
| [CS:394](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L394) | CreateSpread | 394 | AddSheet SpdSheet.sht02Sir |
| [CS:396](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L396) | CreateSpread | 396 | GetSheetInfo Virtual BOM |
| [CS:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L399) | CreateSpread | 399 | GetSheetInfo Scheduled Reciept Information |
| [CS:402](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L402) | CreateSpread | 402 | ChangeSheet |
| [CS:413](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L413) | InitSpread | 413 | if(spreadInfo.SheetName == "Virtual BOM") InitSheet |
| [CS:424](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L424) | InitSpread | 424 | if(spreadInfo.SheetName == "Scheduled Reciept Information") InitSheet |
| [CS:433](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L433) | InitSpread | 433 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, "") |
| [CS:443](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L443) | InitSpread | 443 | ChangeSheet(0) |
| [CS:444](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L444) | InitSpread | 444 | ChangeActiveSheet SpdSheet.sht01VirtualBom |
| [CS:453](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L453) | SetSpreadInit | 453 | if(sheetName.Equals("Virtual BOM")) ChangeSheet(0) |
| [CS:454](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L454) | SetSpreadInit | 454 | InitSheet(0) |
| [CS:462](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L462) | SetSpreadInit | 462 | SetSheetHeaderColumnSCP(siObj, 1, false, "") |
| [CS:537](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L537) | EditButton | 537 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [CS:578](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L578) | FindData_Main | 578 | if(_sActiveSheetName == "Virtual BOM") ChangeSheet |
| [CS:586](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L586) | FindData_Main | 586 | else ChangeSheet SpdSheet.sht02Sir |
| [DS:103](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L103) | InitializeComponent | 103 | HorizontalAlignment = General |
| [DS:104](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L104) | InitializeComponent | 104 | NoteIndicatorColor = Red |
| [DS:105](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L105) | InitializeComponent | 105 | Parent = "ColumnHeaderDefaultEnhanced" |
| [DS:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L106) | InitializeComponent | 106 | VerticalAlignment = General |

## 5. 실행 중 컨트롤 속성 변경

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:1462](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1462) | btnItemId_Click | 1462 | txtItemId.Text = itemId |
| [CS:1473](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1473) | SpdMain_ActiveSheetChanged | 1473 | btnItemId.Visible = true |
| [CS:1477](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1477) | SpdMain_ActiveSheetChanged | 1477 | lblChildMaterial.Text = "Child Material" |
| [CS:1488](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1488) | SpdMain_ActiveSheetChanged | 1488 | btnItemId.Visible = false |
| [CS:1493](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.cs#L1493) | SpdMain_ActiveSheetChanged | 1493 | lblChildMaterial.Text = "Material" |
| [DS:698](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0130_ScheduledRecieptInformation/SCP0130_ScheduledRecieptInformation.Designer.cs#L698) | InitializeComponent | 698 | this.Text = "Integration PSI" |

=== FILE: web_components.md ===
# SCP0130 화면 컴포넌트

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | React/Wijmo 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division*" | ComboBox 단일 선택 | 라벨에 * 표시, 필수 여부 확인 필요 |
| clbPlanGroup | UsrCheckedList | "Plan Group" | MultiSelect | SelectedIndexChanged 연결 |
| clbSite | UsrCheckedList | "Plant Site" | MultiSelect | |
| clbChildMaterial | UsrCheckedList2 | "Child Material", 시트 전환 시 "Material" | MultiSelect | 라벨 변경 CS:1477, 1493 |
| txtItemId | UsrMultiLineEditor | "Parent Model" | 여러 줄 입력 | btnItemId_Click 이 값을 채움 |
| btnItemId | UsrButton | "layoutControlItem1" | 버튼 | 시트 전환 시 Visible true/false |
| datePicker | UsrDatePicker | "From Date" | InputDate | ValueChanged 연결 |
| cboValid | UsrComboBox | "Valid" | ComboBox | CommonData.YesOrNo 바인딩 |
| usrButton1 | UsrButton | 없음 | 미정 | parent 없음, 용도 확인 필요 |
| pnlCondition | UsrConditionPanel | 없음 | 조회조건 패널 | PanelType.HidePanel |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 조회조건 레이아웃 | |
| spdMain | FpSpread | 없음 | FlexGrid + 시트 탭 2개 | 시트 2개 |

## 2. 화면 배치

SplitContainer 없음. 상하 2단 구성임.

| 영역 | 컨트롤 | Dock | Size | 높이 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | pnlCondition | Top | 1415 x 75 | 11.6% |
| 하단 Grid | spdMain | Fill | 1415 x 574 | 88.4% |

- 비율 계산: 75 / (75 + 574), 574 / (75 + 574).
- 조회조건 항목 높이 29, 빈 공간 높이 58 임. 항목별 행, 열 위치는 Location 값이 없어 확인 필요.

| 항목 | 컨트롤 | Size |
|---|---|---|
| lblCombo1 | cboDivision | 250 x 29 |
| lblPlanGroup | clbPlanGroup | 250 x 29 |
| lblSite | clbSite | 270 x 29 |
| lblChildMaterial | clbChildMaterial | 270 x 29 |
| lblItemId | txtItemId | 270 x 29 |
| lblItemIdButton | btnItemId | 39 x 29 |
| layDate | datePicker | 180 x 29 |
| lblValid | cboValid | 180 x 29 |

## 3. 시트별 Grid 컬럼

컬럼 출처는 메타(SCM_MST_SHEET_COLUMNS)이고 코드 하드코딩 컬럼 없음. 14개 division 에서 표시 컬럼 같음. 표는 컬럼명 순이며 화면 표시 순서는 메타 원본 확인 필요.

### 3-1. Virtual Bom (14컬럼)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| ITEM_ID | Parent Item* | META | 기본 |
| ITEM_ID_CHILD | Child Item* | META | 기본 |
| TO_EXPC_QTY | Consume Qty* | META | 기본 |
| TO_YYYYMMDD | Valid To* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

### 3-2. Scheduled Reciept Information (13컬럼)

| 컬럼 | 라벨 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_ID | Division* | META | 기본 |
| OPMZ_PLAN_GR_ID | Plan Group* | META | 기본 |
| PLANT_SITE_ID | Plant Site* | META | 기본 |
| ITEM_ID_CHILD | Item* | META | 기본 |
| TO_EXPC_QTY | Qty* | META | 기본 |
| TO_YYYYMMDD | Arrival Date* | META | 기본 |
| VALID_YN | Valid | META | 기본 |
| VALUE_DESCRIPTION | Description | META | 기본 |
| PRE_KEY_VALUES | PRE_KEY_VALUES | META | 기본 |
| CREATED_BY | Create By | META | 기본 |
| CREATION_DATE | Creation Date | META | 기본 |
| LAST_UPDATED_BY | Last Update By | META | 기본 |
| LAST_UPDATE_DATE | Last Update Date | META | 기본 |

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Scheduled Reciept Information | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| Virtual Bom | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |

- PRE_KEY_VALUES 가 메타 기본 표시로 잡힘. 화면 숨김 처리 여부 확인 필요.
- 헤더 스타일: ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red (DS:103~106).

## 4. 시트 연결 규칙

| 순서 | 위치 | 처리 |
|---:|---|---|
| 1 | CreateSpread:393, 394 | AddSheet "Virtual BOM", "Scheduled Reciept Information" |
| 2 | InitSpread:413, 424, 433 | 시트 이름별 InitSheet, SetSheetHeaderColumnSCP 로 메타 컬럼 생성 |
| 3 | InitSpread:444 | 초기 활성 시트 "Virtual BOM" |
| 4 | spdSub_ActiveSheetChanging | 시트 전환 전 처리, 본문 미추출 |
| 5 | SpdMain_ActiveSheetChanged | GetSearchInfo:245 호출, btnItemId 표시, lblChildMaterial 라벨 변경 |
| 6 | FindData_Main:578, 586 | _sActiveSheetName 기준 ChangeSheet 후 619 줄 SP 호출 |

- 연결 규칙: 2개 시트 META+코드연결.
- 두 시트 공통 키 컬럼: DIVISION_ID, OPMZ_PLAN_GR_ID, PLANT_SITE_ID, ITEM_ID_CHILD.
- SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION 이 SCP_OPMZ_VIRTUAL_BOM 도 읽음. 시트 간 행 선택 연동은 코드에서 확인 못 함, 확인 필요.
- 메타 시트명 "Virtual Bom", 코드 시트명 "Virtual BOM" 대소문자 다름.

=== FILE: oracle_migration.md ===
# SCP0130 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 용도 | 참조 테이블 | EXEC 체인 | 기타 참조 |
|---|---|---|---|---|---|
| SCP0130_GET_SEARCH_INFO | GetSearchInfo:245 | 시트 전환 시 조회 | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM (SELECT) | 없음 | 없음 |
| SCP0130_GET_VIRTUAL_BOM | FindData_Main:619 | Virtual BOM 조회 | SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | FindData_Main:619 | 입고 예정 조회 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION, SCP_OPMZ_VIRTUAL_BOM (SELECT) | 없음 | STRING_SPLIT |
| SCP0130_SVAE_VIRTUAL_BOM | SaveData:952 | Virtual BOM 저장 | SCP_OPMZ_VIRTUAL_BOM (MERGE, SELECT, UPDATE, DELETE), SCM_MST_ITEM_SN (SELECT), C1 (SELECT), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SaveData:1223 | 입고 예정 저장 | SCP_OPMZ_SCHEDULED_RECIEPT_INFORMATION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

SP 이름 원문의 철자 SVAE, RECIEPT 는 AS-IS 그대로 기재함.

## 2. 공통코드 분기

| 코드 | 호출 경로 | 테이블 |
|---|---|---|
| CommonData.YesOrNo | InitControls:193 → UsrComboBox.DataBind → Data.Common(case Type.YesOrNo) → Data.CallBizData | 확인 필요 |

- cboValid 값 원천임. 코드값(Y/N) 목록과 테이블은 Fact Pack 에 없음.
- SCM_ADM_LOOKUP_MASTER_DETAIL 은 SCP0130_GET_SEARCH_INFO 가 읽음. 조회하는 LOOKUP 코드는 확인 필요.
- SCM_ADM_LOOKUP_MASTER_DETAIL_H 에 화면ID 값이 든 행 2건 있음. 내용 확인 필요.

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 엔드포인트 5개 MATCH, 미등록 0건임.
- 직접 SQL 호출 0건임.
- biz 호출 1건(CommonData.YesOrNo)은 FoxQuery 를 거치지 않는 프레임워크 공통 데이터 호출임.
- 주석 처리됨 호출 0건임.

## 4. Oracle 전환 확인 포인트

| No | 대상 SP | 항목 | 근거 |
|---:|---|---|---|
| 1 | SCP0130_GET_VIRTUAL_BOM, SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | STRING_SPLIT 사용. MSSQL 전용 함수라 Oracle 분리 방식으로 바꿔야 함 | REF:STRING_SPLIT |
| 2 | SCP0130_SVAE_VIRTUAL_BOM, SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조. Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 | REF |
| 3 | SCP0130_SVAE_VIRTUAL_BOM | MERGE 문 1건. MSSQL MERGE 구문을 Oracle MERGE INTO 구문으로 바꿔야 함 | MERGE:SCP_OPMZ_VIRTUAL_BOM |
| 4 | SCP0130_SVAE_VIRTUAL_BOM | C1 객체 정체 미확인. CTE 별칭이면 WITH 절 전환 대상임 | SELECT:C1 |
| 5 | 저장 SP 2개 | PR_SCM_SYS_LOG_BATCH 호출, SCM_SYS_LOG_BATCH INSERT. Oracle 쪽 SP, 테이블 존재 여부 확인 필요 | EXEC 체인 |
| 6 | SCP0130_SVAE_VIRTUAL_BOM | SCM_MST_ITEM_SN 조회 용도 미확인 | SELECT |
| 7 | 저장 SP 2개 | 여러 행을 문자열로 받아 분리 후 DML 하는 구조로 확인됨. TO-BE 파라미터 방식 결정 필요 | SCM_ARR_SPL_* 참조 |
| 8 | 전체 | SP 원문 본문은 Fact Pack 에 없음. 원문 기준 ISNULL, GETDATE 등 MSSQL 키워드 잔존 여부 확인 필요 | 없음 |

## 5. 난이도 근거

등급은 매기지 않고 사실만 적음.

| SP | DML 종류 수 | MSSQL 전용 요소 | 외부 SP 호출 | 참조 테이블 수 |
|---|---:|---|---|---:|
| SCP0130_GET_SEARCH_INFO | 0 | Fact Pack 기준 없음 | 없음 | 6 |
| SCP0130_GET_VIRTUAL_BOM | 0 | STRING_SPLIT | 없음 | 1 |
| SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION | 0 | STRING_SPLIT | 없음 | 2 |
| SCP0130_SVAE_VIRTUAL_BOM | 4 (MERGE, UPDATE, DELETE, INSERT) | MERGE 구문 | PR_SCM_SYS_LOG_BATCH | 3, C1 별도 |
| SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION | 3 (INSERT, UPDATE, DELETE) | Fact Pack 기준 없음 | PR_SCM_SYS_LOG_BATCH | 2 |

=== FILE: tobe_design.md ===
# SCP0130 TO-BE 설계 입력

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 값 원천 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 콤보 | 확인 필요 | SelectedIndexChanged 연결 |
| 2 | Plan Group | clbPlanGroup | 다중 선택 | 확인 필요 | SelectedIndexChanged 연결 |
| 3 | Plant Site | clbSite | 다중 선택 | 확인 필요 | CopyPlantSite 가 CODE, NAME 읽음 |
| 4 | Child Material / Material | clbChildMaterial | 다중 선택 | 확인 필요 | 활성 시트에 따라 라벨 바뀜 |
| 5 | Parent Model | txtItemId + btnItemId | 여러 줄 입력 + 버튼 | btnItemId_Click | 버튼은 시트에 따라 표시, 숨김 |
| 6 | From Date | datePicker | 날짜 | 없음 | ValueChanged 연결 |
| 7 | Valid | cboValid | 콤보 | CommonData.YesOrNo | |

- 표 순서는 Designer 컨트롤 선언 순서와 다를 수 있어 위치 확인 필요.
- SCP0130_GET_SEARCH_INFO 가 SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM 을 읽음. 조회조건 1~5 목록 원천 후보이며 컨트롤별 대응은 확인 필요.
- FindData_Main 596, 597, 599, 602 줄에서 GetCheckedListValue 4회 호출함. 어느 컨트롤 값인지 확인 필요.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 처리 | 호출 API 후보 |
|---|---|---|
| 화면 진입 | Form_Load → InitControls | CommonData.YesOrNo 공통코드 조회 |
| 시트 전환 | SpdMain_ActiveSheetChanged → GetSearchInfo | SCP0130_GET_SEARCH_INFO |
| 조회 (Virtual BOM 시트) | FindButton → FindData_Main | SCP0130_GET_VIRTUAL_BOM |
| 조회 (Scheduled Reciept Information 시트) | FindButton → FindData_Main | SCP0130_GET_SCHEDULED_RECIEPT_INFORMATION |
| 저장 (Virtual BOM) | SaveButton → SaveData:952 | SCP0130_SVAE_VIRTUAL_BOM, 저장 후 재조회 |
| 저장 (Scheduled Reciept Information) | SaveButton → SaveData:1223 | SCP0130_SAVE_SCHEDULED_RECIEPT_INFORMATION, 저장 후 재조회 |
| 편집 | EditButton:537 GetSheetInfo | 처리 내용 확인 필요 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 서버 호출 없음 확인. Refresh* 메서드 호출 여부 확인 필요 |
| Plan Group 변경 | CboPlanGroup_SelectedIndexChanged | 서버 호출 없음 확인. Refresh* 메서드 호출 여부 확인 필요 |
| Parent Model 버튼 | btnItemId_Click | txtItemId.Text 설정, itemId 출처 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | Plan Group NAME → CODE 변환을 FE 에서 처리함 |
| From Date 변경 | DatePicker_ValueChanged | 확인 필요 |
| Grid 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 확인 필요 |

- 시트별 SP 선택 방식(FindData_Main:619 한 줄, SaveData 952/1223)은 활성 시트 기준으로 정리함. AS-IS 분기 조건 원문 확인 필요.
- 서버 호출 없음 확인 = Fact Pack 엔드포인트 목록에 해당 핸들러 경로 없음.

## 3. division별 Grid 변형

- 변형 없음. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Scheduled Reciept Information 13컬럼, Virtual Bom 14컬럼 표시함.
- 코드 분기 판단불가 0건임.
- 시트 2개를 탭 2개로 구성하고 초기 탭은 Virtual BOM 임.

## 4. 권한

| 메타 테이블 | 화면ID 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | C/R/U/D 값 미확인 |
| TB_FX_ProgramInfo | 1 | 미확인 |
| TB_FX_MenuItemInfo | 1 | 미확인 |
| TB_FX_Favorite | 1 | 미확인 |

- 코드에 있는 버튼 메서드: FindButton, SaveButton, EditButton.
- 별도 삭제 버튼 메서드 없음. 저장 SP 2개에 DELETE 문이 있어 행 삭제는 저장 시 처리되는 구조로 확인됨. 화면에서 삭제 표시하는 방식은 확인 필요.

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | 메뉴 표시명. 폼 Text "Integration PSI", 프로젝트명 ScheduledRecieptInformation |
| 2 | .sln 미등록 프로젝트의 운영 사용 여부 |
| 3 | 저장 시 SP 2개 호출 조건 |
| 4 | SpdMain_ActiveSheetChanged 분기별 시트 대응 (btnItemId 표시, Child Material 라벨) |
| 5 | 핸들러 7개 본문과 Refresh* 메서드 4개 호출 관계 |
| 6 | PRE_KEY_VALUES 컬럼 화면 표시 여부 |
| 7 | 메타 시트명 "Virtual Bom" 과 코드 "Virtual BOM" 대소문자 처리 |
| 8 | TB_FX_GroupMenuAuth 3행 권한 값 |
| 9 | STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 의 Oracle 대응 방식 |
| 10 | usrButton1 용도 |
| 11 | BE API 이름. SP 철자 SVAE, RECIEPT 를 유지할지 결정 필요 |
