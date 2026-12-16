# SCP0128 Safety Stock AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0128 |
| 도메인 | SCP |
| 클래스 | SCP0128_SafetyStock |
| 폼 Text | "Integration PSI" (SCP0128_SafetyStock.Designer.cs:683) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.csproj |
| 솔루션 등록 | .sln 미등록 전용 프로젝트임. current 로 취급함 |
| 메뉴, 프로그램 메타 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행 |
| Grid 메타 | SCM_MST_SHEET_COLUMNS 16행 |
| 스크립트 백업 메타 | SCM_ADM_DB_SCRIPT_BACKUP 40행 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.cs | 1136 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\SCP0128_SafetyStock.Designer.cs | 746 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0128_SafetyStock\Properties\AssemblyInfo.cs | 37 |
| shared | 해당 파일 없음 | |
| legacy | 해당 파일 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load → InitControls | 176 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| button:FindButton | FindButton → FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | SCP0128_GET_SAFETY_STOCK |
| button:SaveButton | SaveButton → SaveData → GetSearchInfo | 205 | `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | SCP0128_GET_SEARCH_INFO |
| button:SaveButton | SaveButton → SaveData | 800 | `SCP.SCP0128_SAVE_SAFETY_STOCK` | MATCH | SCP0128_SAVE_SAFETY_STOCK |
| button:SaveButton | SaveButton → SaveData → FindData_Main | 432 | `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | SCP0128_GET_SAFETY_STOCK |

- SaveData 안의 3개 호출(GetSearchInfo, SCP0128_SAVE_SAFETY_STOCK, FindData_Main) 실행 순서는 Fact Pack 에 없음. 확인 필요
- `biz:CommonData.YesOrNo` 배선: UsrComboBox.DataBind[case Type.YesOrNo] → Data.Common → Data.CallBizData

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | 호출 위치 | SP | 참조 객체 (EXEC 전이 포함) |
|---|---|---:|---|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 1 | InitControls:176 | 없음 | 미추출 |
| `SCP.SCP0128_GET_SEARCH_INFO` | MATCH | 1 | GetSearchInfo:205 | SCP0128_GET_SEARCH_INFO | SELECT SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCP_OPMZ_VIRTUAL_BOM, REF STRING_SPLIT |
| `SCP.SCP0128_GET_SAFETY_STOCK` | MATCH | 1 | FindData_Main:432 | SCP0128_GET_SAFETY_STOCK | SELECT SCP_OPMZ_SAFETY_STOCK, SCP_OPMZ_PLAN_GR_M, REF STRING_SPLIT |
| `SCP.SCP0128_SAVE_SAFETY_STOCK` | MATCH | 1 | SaveData:800 | SCP0128_SAVE_SAFETY_STOCK | SELECT, INSERT, UPDATE, DELETE SCP_OPMZ_SAFETY_STOCK, INSERT SCM_SYS_LOG_BATCH, EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리된 호출 0건
- FoxQuery 미등록(MISSING) 호출 0건

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 등록 위치 | 추출된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:133 | InitControls 호출, InitControls:176 에서 YesOrNo 콤보 바인딩함 |
| this.spdMain | TopChange | `SpdMain_TopChange` | InitEvent:317 | 확인 필요 |
| this.spdMain | CellClick | `spdMain_CellClick` | InitEvent:318 | 확인 필요 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | InitEvent:319 | 확인 필요 |
| this.spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:320 | 붙여넣은 셀 Text 를 dtPlanGroup NAME 과 비교해 CODE 로 바꿈 (줄 1123) |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:321 | txtItemId.Text = itemId 설정함 (줄 1107). itemId 원천 확인 필요 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:324 | 확인 필요 |

Division 관련 메서드 3개가 있음. 이벤트 핸들러와 연결 여부는 Fact Pack 에 없음.

| 메서드 | 줄 | 사실 |
|---|---:|---|
| RefreshPlanGroupByDivision | 255 | CString.GetCheckedListValue 호출 (CODE) |
| RefreshSiteByDivision | 262 | CString.GetCheckedListValue 호출 (CODE) |
| RefreshStageByDivision | 278 | CString.GetCheckedListValue 호출 (CODE) |

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 단계 | 메서드:줄 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:286 | AddSheet(spdMain, SpdSheet.shtMain = "SAFETY STOCK", 1, 1, 35) |
| 시트 정보 | CreateSpread:287 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| 시트 전환 | CreateSpread:288 | ChangeSheet |
| 시트 초기화 | InitSpread:299 | InitSheet("SAFETY STOCK") |
| 메타 컬럼 생성 | InitSpread:311 | SetSheetHeaderColumnSCP(siMain, 1, false, "") |
| 조회 전 시트 전환 | FindData_Main:402 | ChangeSheet("SAFETY STOCK") |
| 편집 | EditButton:368 | if(spdMain != null) 조건에서 GetSheetInfo 호출 |
| 헤더 스타일 | Designer InitializeComponent:102~105 | HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General |

- SetSheetHeaderColumnSCP 가 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 메타 시트명 "Safety Stock", 코드 시트명 "SAFETY STOCK". 연결 규칙은 META+코드연결로 판정됨
- 코드에서 컬럼 추가, 숨김, 라벨 변경 0건. Designer 헤더 스타일 4건만 있음
- AddSheet 인자 1, 1, 35 의 의미 확인 필요

### Division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Safety Stock | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 |

- 14개 division 표시 컬럼 16개로 같음. 필수 0, 기본 16, 선택 0
- 분기 조건 판단불가 0건

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 폼 Text "Integration PSI" 와 화면명 Safety Stock 불일치. 메뉴명은 TB_FX_MenuItemInfo 1행 원문 확인 필요 | Designer.cs:683 |
| 2 | SaveButton:379 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. 화면 SaveData(줄 738, 800)와 같은 메서드인지 확인 필요 | 4-2 메타 소비 메서드 |
| 3 | SaveData 안에서 GetSearchInfo(SCP0128_GET_SEARCH_INFO) 호출 목적, 호출 순서 | flow.csv |
| 4 | YesOrNo 바인딩 대상 콤보(cboValid, cboStage, cboType 중) | InitControls:176 |
| 5 | clbSite, clbPlanGroup, cboStage, cboType 데이터 원천 SP | endpoints.csv 에 없음 |
| 6 | ClbDivision_SelectedIndexChanged 와 RefreshPlanGroupByDivision, RefreshSiteByDivision, RefreshStageByDivision 연결 | 줄 255, 262, 278 |
| 7 | Insert_Row(줄 511) 진입 버튼 | meta 4-2 |
| 8 | SpdMain_TopChange, spdMain_CellClick, SpdMain_CellDoubleClick 동작 | events.csv |
| 9 | usrButton1 parent 없음. 화면 배치 여부 | controls.csv:57 |
| 10 | Grid 컬럼 표시 순서, PRE_KEY_VALUES 컬럼 실제 표시 여부 | grid_effective.csv |
| 11 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
