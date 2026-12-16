# SCP0120 As-is 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0120 |
| 클래스 | SCP0120_ConstraintMgmt |
| 도메인 | SCP (06.UIL\GSCM.SCP.Forms.UIL\Master) |
| Form Text | "SCP0120_ConstraintMgmt" |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj |
| .sln 등록 | 미등록 (files.csv sln_registered=N), current 로 취급함 |
| 파일 구성 | current 4건, shared 0건, legacy 0건 |
| 화면 구성 | 조회조건 3개, Grid 2개 (spdMain 상단, spdSub 하단) |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs | 1013 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs | 437 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\Properties\AssemblyInfo.cs | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\Properties\Resources.Designer.cs | 72 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 메서드:줄 | 엔드포인트 | 상태 |
|---|---|---|---|---|
| event:this.Load | Form_Load > InitControls | InitControls:152 | `biz:CommonData.YesOrNo` | BIZ_MATCH |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | MATCH |
| button:FindButton | FindButton > FindData_Main | FindData_Main:399 | `SCP.SCP0120_GET_LOOKUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:630 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:631 | `SCP.SCP0120_DELETE_LOOKUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:632 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:747 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:748 | `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` | MATCH |
| button:SaveButton | SaveButton > SaveData | SaveData:749 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | MATCH |
| button:SaveButton | SaveButton > SaveData > FindData_Main | FindData_Main:399 | `SCP.SCP0120_GET_LOOKUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData > FindData_Sub | FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | MATCH |
| 진입점 미연결 | `<field:dtSystem>` | 필드 초기화:35 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH |
| 진입점 미연결 | `<field:dtYesOrNo>` | 필드 초기화:36 | `biz:CommonData.YesOrNo` | BIZ_MATCH |
| 진입점 미연결 | GetPlanGroupByUserID | GetPlanGroupByUserID:306 | `SCP.SCP0121_GET_SEARCH_INFO` | MATCH |

- 저장 흐름: SaveData 가 마스터 3건(630~632) → 상세 3건(747~749) 순서로 SP 를 호출하고 FindData_Main, FindData_Sub 로 재조회함
- 변경 행 추출: SaveData:634, SaveData:751 에서 FPExtensions.GetChanges 가 ROW_ID 를 읽음
- dtSystem, dtYesOrNo 는 클래스 필드 초기화식임. 정적 파서는 진입점 미연결로 분류함
- dtSystem 은 Lookup Type 시트 System* 콤보(LOOKUP_GROUP)의 데이터 소스임 (grid_code 191줄)
- dtYesOrNo 는 Valid, Admin* 콤보의 데이터 소스임 (grid_code 192, 203, 244줄)

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (EXEC 전이 포함) |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드분기) | SELECT SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 없음 | 미확인 |
| `SCP.SCP0121_GET_SEARCH_INFO` | MATCH | 1 | SCP0121_GET_SEARCH_INFO | SELECT SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN. 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0120_GET_LOOKUP_MASTER` | MATCH | 1 | SCP0120_GET_LOOKUP_MASTER | SELECT SCP_OPMZ_LOOKUP_MASTER |
| `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | MATCH | 1 | SCP0120_GET_LOOKUP_MASTER_DETAIL | SELECT SCP_OPMZ_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0120_SAVE_LOOKUP_MASTER` | MATCH | 2 | SCP0120_SAVE_LOOKUP_MASTER | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER, UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCP_OPMZ_LOOKUP_MASTER_H, INSERT SCM_SYS_LOG_BATCH. EXEC PR_SCM_SYS_LOG_BATCH, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| `SCP.SCP0120_DELETE_LOOKUP_MASTER` | MATCH | 1 | SCP0120_DELETE_LOOKUP_MASTER | SELECT/DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE SCP_OPMZ_LOOKUP_MASTER, INSERT SCM_SYS_LOG_BATCH. EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | MATCH | 2 | SCP0120_SAVE_LOOKUP_MASTER_DETAIL | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH. EXEC PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` | MATCH | 1 | SCP0120_DELETE_LOOKUP_MASTER_DETAIL | DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH. EXEC PR_SCM_SYS_LOG_BATCH |

- 주석 처리됨: SCP0120_ConstraintMgmt.cs:783 `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL` (commented:MATCH). 활성 집계에서 제외함
- 데이터 테이블은 SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 임. System* 콤보 원천은 SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 로 테이블이 다름

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 연결 엔드포인트 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:128 | `biz:CommonData.YesOrNo` (InitControls:152) |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | .ctor:129 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` (FindData_Sub:438) |

- 툴바 메서드 FindButton, SaveButton, EditButton 은 += 배선 없음. 프레임워크 버튼 진입점으로 분류됨
- EditButton(349, 357줄)은 활성 Spread 이름(spdMain, spdSub)으로 GetSheetInfo 를 나눠 호출함. 엔드포인트 호출 없음

## 5. Grid 구성

구성 방식: `HARDCODED (+코드 표시/라벨 변경)`

| Spread | 시트 | 생성 위치 | 컬럼 수 | 숨김 컬럼 | 메타 |
|---|---|---|---:|---:|---|
| spdMain | Lookup Type | CreateSpread:169 AddSheet | 34 | 1 (LOOKUP_TYPE_KEY) | 없음 |
| spdSub | Lookup Values | CreateSpread:172 AddSheet, 175 ChangeSheet | 43 | 10 (SEGMENT1_KEY~SEGMENT10_KEY), SEGMENT10 폭 0 | 없음 |

- 컬럼 정의: InitSpread 188~222줄(Lookup Type), 234~279줄(Lookup Values)
- 분기 조건은 `spreadInfo.SheetName == "Lookup Type"`, `spreadInfo.SheetName == "Lookup Values"` 2개임. division 분기 없음
- division별 차이: 메타 테이블에 PROGRAM_ID 행 없음. division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Lookup Type 34개, Lookup Values 43개로 같음
- Designer 표시 변경: 116~119줄, 344~347줄에서 컬럼 헤더 스타일 Parent = ColumnHeaderDefaultEnhanced, NoteIndicatorColor = Red, 정렬 General 지정함
- FindData_Sub:467 에서 col.Visible = false 설정함. 대상 컬럼 미확인

## 6. 확인 필요

| 번호 | 위치 | 내용 |
|---:|---|---|
| 1 | GetPlanGroupByUserID:306 | 진입점 미연결로 분류됨. clbPlanGroup(Plan Group) 목록을 채우는 호출 지점 확인 필요 |
| 2 | InitControls:152 | UsrComboBox.DataBind(YesOrNo) 대상이 cboValid 인지 cboLookupGroup 인지 확인 필요 |
| 3 | Designer:48 cboLookupGroup | parent 없음, LayoutControlItem 연결 없음. 화면 표시 여부와 용도 확인 필요 |
| 4 | SaveButton:369 | SaveData 가 프레임워크 PersonalSettingPopup.SaveData 로도 연결됨. 화면 SaveData(630~749줄)와 같은 메서드인지 확인 필요 |
| 5 | SaveData:630, 632 / 747, 749 | 같은 SAVE SP 를 2번 호출함. 신규, 수정 구분 여부 확인 필요 |
| 6 | FindData_Main:382 | CString.GetCheckedListValue(CODE) 값이 SP 파라미터로 들어가는지 확인 필요 |
| 7 | FindData_Sub:512, 516 | dtPlanGroupAll.Rows[i]["NAME"] 사용 용도와 dtPlanGroupAll 원천 확인 필요 |
| 8 | FindData_Sub:467 | 숨김 처리 대상 컬럼 확인 필요 |
| 9 | InitSpread:267 | Lookup Values SEGMENT10 폭 0, bVisible true 로 정의됨. 화면 노출 여부 확인 필요 |
| 10 | SpdMain_CellDoubleClick | FindData_Sub 에 넘기는 키 컬럼 미확인 |
| 11 | DB 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 4행, SCM_ADM_LOOKUP_MASTER_DETAIL 1행 내용 미확인 |
