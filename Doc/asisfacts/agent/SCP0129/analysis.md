# SCP0129 Demand Exception AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0129 |
| 도메인 | SCP |
| 클래스 | SCP0129_DemandException |
| 폼 Text | "Integration PSI" (Designer.cs:671) |
| 시트 | Demand Exception (메타 SHEET_NAME), 코드상 이름 DEMAND EXCEPTION (SpdSheet.shtMain) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.csproj |
| .sln 등록 | 미등록 (sln_registered=N), current 로 취급함 |
| 메뉴 메타 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행, TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 5행 |
| 주석 처리된 호출 | 0건 |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.cs | 1090 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\SCP0129_DemandException.Designer.cs | 733 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0129_DemandException\Properties\AssemblyInfo.cs | 37 |
| shared | Fact Pack 표에 없음 | |
| legacy | Fact Pack 표에 없음 (files.csv 미첨부, 확인 필요) | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 174 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 (UsrComboBox.DataBind > Data.Common > Data.CallBizData) |
| button:FindButton | FindButton > FindData_Main | 440 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | SCP0129_GET_DEMAND_EXCEPTION |
| button:SaveButton | SaveButton > SaveData | 759 | `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | MATCH | SCP0129_SAVE_DEMAND_EXCEPTION |
| button:SaveButton | SaveButton > SaveData > GetSearchInfo | 206 | `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 440 | `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | SCP0129_GET_DEMAND_EXCEPTION |

- 저장 경로에서 SaveData 가 GetSearchInfo 와 FindData_Main 을 호출함. 저장 뒤 재조회 경로임.
- GetSearchInfo 는 화면ID SCP0128 의 SP SCP0128_GET_SEARCH_INFO 를 호출함.
- Form_Load, Division 변경 경로에서 GetSearchInfo 를 부르는지는 flow.csv 에 없음. 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 테이블, 객체 |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | InitControls:174 | 없음 | 없음 |
| `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:206 | SCP0128_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0129_GET_DEMAND_EXCEPTION` | MATCH | 1 | FindData_Main:440 | SCP0129_GET_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (SELECT), STRING_SPLIT (REF) |
| `SCP.SCP0129_SAVE_DEMAND_EXCEPTION` | MATCH | 1 | SaveData:759 | SCP0129_SAVE_DEMAND_EXCEPTION | SCP_OPMZ_DEMAND_EXCEPTION (SELECT, INSERT, UPDATE, DELETE), SCM_SYS_LOG_BATCH (INSERT), EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 확인된 처리 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:134 | InitControls 호출, cboValid YesOrNo 바인딩 (InitControls:174) |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:327 | 처리 내용 확인 필요 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:328 | 처리 내용 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:329 | 처리 내용 확인 필요 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:330 | 붙여넣은 셀 Text 를 dtPlanGroup 의 NAME 과 비교해 CODE 로 바꿈 (:1077) |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:331 | txtItemId.Text = itemId (:1061). 호출 팝업 확인 필요 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:334 | 처리 내용 확인 필요 |

- cboDivision 컨트롤 유형은 UsrCombo 이고 핸들러 이름 접두어는 Clb 임.
- Division 별 갱신 메서드 RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 가 있음. ClbDivision_SelectedIndexChanged 에서 호출하는지 확인 필요.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | 처리 |
|---|---|---|
| 1 | CreateSpread:296 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 1, 1, 35). 시트 이름 DEMAND EXCEPTION |
| 2 | CreateSpread:297 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 3 | CreateSpread:298 | ChangeSheet |
| 4 | InitSpread:309 | InitSheet(SpdSheet.shtMain) |
| 5 | InitSpread:321 | SpreadInfo.SetSheetHeaderColumnSCP(siMain, 1, false, "") 로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성 |
| 6 | FindData_Main:413 | ChangeSheet(SpdSheet.shtMain) 뒤 조회 |
| 7 | EditButton:379 | if(spdMain != null) 조건에서 GetSheetInfo 호출 |

- 코드 표시 변경은 Designer.cs:101~104 ColumnHeader 스타일 4건뿐임 (HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General). 컬럼 추가, 숨김 코드 없음.
- 메타 행 16건 중 표시 15건, 숨김 1건 (MODEL_TYPE_CD).

### 5-1. division별 차이

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Demand Exception | META+코드연결 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |

- 14개 division 표시 컬럼 15개로 같음. division 분기 코드 없음 (판단불가 0건).

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Demand Exception 불일치. TO-BE 화면 제목 기준 | Designer.cs:671 |
| 2 | SaveButton:390 의 SaveData 를 파서가 PersonalSettingPopup.SaveData 로 해석함. flow.csv 는 화면 자체 SaveData:759 로 연결함. 실제 호출 대상 확인 필요 | 4-2 표 |
| 3 | GetSearchInfo (SCP0128_GET_SEARCH_INFO) 가 Form_Load, Division 변경 때 호출되는지 | flow.csv 에 SaveData 경로만 있음 |
| 4 | dtPlanGroup, Site, Stage 목록 데이터 출처 | RefreshPlanGroupByDivision:256, RefreshSiteByDivision:263, RefreshStageByDivision:279 |
| 5 | btnItemId_Click 이 띄우는 Model 선택 팝업 이름 | :1061 |
| 6 | Insert_Row:518 을 부르는 버튼 | 진입점 미추출 |
| 7 | usrButton1 (75x23) 부모 없음. 화면 표시 여부 | controls.csv:56 |
| 8 | PRE_KEY_VALUES 컬럼이 메타상 표시(기본)임. 실제 화면 표시 여부 | grid_effective.csv |
| 9 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick, ClbDivision_SelectedIndexChanged 처리 내용 | Fact Pack 에 본문 없음 |
| 10 | SP 파라미터 목록 3건 | Fact Pack 에 없음 |
