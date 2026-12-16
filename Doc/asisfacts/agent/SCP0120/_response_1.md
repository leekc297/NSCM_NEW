=== FILE: analysis.md ===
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

=== FILE: source_links.md ===
# SCP0120 소스 링크

기준 경로: 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\

## 1. 엔드포인트 호출 지점 (12건)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.cs:35](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L35) | `<field:dtSystem>` | 35 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0120_ConstraintMgmt.cs:36](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L36) | `<field:dtYesOrNo>` | 36 | `biz:CommonData.YesOrNo` |
| [SCP0120_ConstraintMgmt.cs:152](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L152) | InitControls | 152 | `biz:CommonData.YesOrNo` (UsrComboBox.DataBind) |
| [SCP0120_ConstraintMgmt.cs:306](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L306) | GetPlanGroupByUserID | 306 | `SCP.SCP0121_GET_SEARCH_INFO` |
| [SCP0120_ConstraintMgmt.cs:399](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L399) | FindData_Main | 399 | `SCP.SCP0120_GET_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:438](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L438) | FindData_Sub | 438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:630](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L630) | SaveData | 630 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:631](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L631) | SaveData | 631 | `SCP.SCP0120_DELETE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:632](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L632) | SaveData | 632 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| [SCP0120_ConstraintMgmt.cs:747](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L747) | SaveData | 747 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:748](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L748) | SaveData | 748 | `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` |
| [SCP0120_ConstraintMgmt.cs:749](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L749) | SaveData | 749 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` |

주석 처리됨: [SCP0120_ConstraintMgmt.cs:783](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L783) `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL`

## 2. 이벤트 배선, 메서드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L128) | .ctor | 128 | this.Load += Form_Load |
| [SCP0120_ConstraintMgmt.cs:129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L129) | .ctor | 129 | this.spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0120_ConstraintMgmt.cs:169](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L169) | CreateSpread | 169 | spdMain AddSheet "Lookup Type" |
| [SCP0120_ConstraintMgmt.cs:172](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L172) | CreateSpread | 172 | spdSub AddSheet "Lookup Values" |
| [SCP0120_ConstraintMgmt.cs:175](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L175) | CreateSpread | 175 | ChangeSheet |
| [SCP0120_ConstraintMgmt.cs:185](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L185) | InitSpread | 185~222 | Lookup Type 컬럼 34개 |
| [SCP0120_ConstraintMgmt.cs:231](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L231) | InitSpread | 231~279 | Lookup Values 컬럼 43개 |
| [SCP0120_ConstraintMgmt.cs:295](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L295) | GetPlanGroupByUserID | 295 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:349](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L349) | EditButton | 349 | fps.Name == "spdMain" 일 때 GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:357](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L357) | EditButton | 357 | fps.Name == "spdSub" 일 때 GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:369](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L369) | SaveButton | 369 | SaveData 호출 |
| [SCP0120_ConstraintMgmt.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L382) | FindData_Main | 382 | CString.GetCheckedListValue (CODE) |
| [SCP0120_ConstraintMgmt.cs:384](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L384) | FindData_Main | 384 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:446](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L446) | FindData_Sub | 446 | spdSub GetSheetInfo |
| [SCP0120_ConstraintMgmt.cs:467](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L467) | FindData_Sub | 467 | col.Visible = false |
| [SCP0120_ConstraintMgmt.cs:483](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L483) | FindData_Sub | 483 | FoxUserInfoContext.Current.NowGroupID |
| [SCP0120_ConstraintMgmt.cs:512](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L512) | FindData_Sub | 512 | dtPlanGroupAll.Rows[i]["NAME"] |
| [SCP0120_ConstraintMgmt.cs:516](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L516) | FindData_Sub | 516 | dtPlanGroupAll.Rows[i]["NAME"] |
| [SCP0120_ConstraintMgmt.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L634) | SaveData | 634 | FPExtensions.GetChanges (ROW_ID), 마스터 |
| [SCP0120_ConstraintMgmt.cs:751](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.cs#L751) | SaveData | 751 | FPExtensions.GetChanges (ROW_ID), 상세 |

## 3. Designer 컨트롤, 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0120_ConstraintMgmt.Designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L33) | 필드 선언 | 33~48 | 컨트롤 16개 선언 |
| [SCP0120_ConstraintMgmt.Designer.cs:77](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L77) | InitializeComponent | 77 | splitContainer1 Orientation Horizontal |
| [SCP0120_ConstraintMgmt.Designer.cs:87](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L87) | InitializeComponent | 87~88 | splitContainer1 Size 1162x658, SplitterDistance 406 |
| [SCP0120_ConstraintMgmt.Designer.cs:116](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L116) | InitializeComponent | 116~119 | spdMain 헤더 스타일 |
| [SCP0120_ConstraintMgmt.Designer.cs:150](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L150) | InitializeComponent | 150 | usrConditionPanel1 PanelType.HidePanel |
| [SCP0120_ConstraintMgmt.Designer.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L283) | InitializeComponent | 283 | layoutControlItem1 Text "Lookup Type" |
| [SCP0120_ConstraintMgmt.Designer.cs:297](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L297) | InitializeComponent | 297 | layoutControlItem5 Text "Valid" |
| [SCP0120_ConstraintMgmt.Designer.cs:313](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L313) | InitializeComponent | 313 | layoutControlItem2 Text "Plan Group" |
| [SCP0120_ConstraintMgmt.Designer.cs:344](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L344) | InitializeComponent | 344~347 | spdSub 헤더 스타일 |
| [SCP0120_ConstraintMgmt.Designer.cs:378](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L378) | InitializeComponent | 378 | cboLookupGroup Size 182x20 |
| [SCP0120_ConstraintMgmt.Designer.cs:389](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0120_ConstraintMgmt/SCP0120_ConstraintMgmt.Designer.cs#L389) | InitializeComponent | 389 | this.Text "SCP0120_ConstraintMgmt" |

=== FILE: web_components.md ===
# SCP0120 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| clbPlanGroup | UsrCheckedList2 | "Plan Group" (layoutControlItem2) | 182x21 | Wijmo MultiSelect | 체크 값 CODE 를 조회 파라미터로 씀 (FindData_Main:382) |
| cboValid | UsrComboBox | "Valid" (layoutControlItem5) | 80x20 | Wijmo ComboBox | YesOrNo 바인딩 대상 여부 확인 필요 |
| txtLookupType | UsrTextBox | "Lookup Type" (layoutControlItem1) | 245x20 | input text | |
| cboLookupGroup | UsrComboBox | 라벨 없음 | 182x20 | 확인 필요 | parent 없음, 화면 배치 미확인 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1162x41 | 조회조건 영역 | PanelType.HidePanel |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 1162x41 | 조회조건 레이아웃 | |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 "Lookup Type" | 1162x365 | Wijmo FlexGrid | 편집, 더블클릭 시 하단 조회 |
| spdSub / spdSub_Sheet1 | FpSpread / SheetView | 시트 "Lookup Values" | 1162x248 | Wijmo FlexGrid | 편집 |
| splitContainer1 | SplitContainer | 없음 | 1162x658 | 상하 분할 레이아웃 | |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 452x25 | 빈 칸 | |

## 2. 화면 배치

| 영역 | 근거 | 높이 | 비율 |
|---|---|---:|---:|
| 상단 Panel1 | splitContainer1 Orientation Horizontal, SplitterDistance 406 | 406px | 61.7% |
| 분할선 | 658 - 406 - 248 | 4px | 0.6% |
| 하단 Panel2 | spdSub Size 1162x248 | 248px | 37.7% |

- 상단 Panel1: usrConditionPanel1 Dock Top 41px, spdMain Dock Fill 365px
- 하단 Panel2: spdSub Dock Fill
- 조회조건 행 폭: Plan Group 250, Valid 114, Lookup Type 326, 빈 칸 452 (합 1142, 그룹 폭 1162)
- 조회조건 좌우 순서: Designer 선언 순서는 clbPlanGroup, cboValid, txtLookupType 임. 좌표 미확인

## 3. 시트별 Grid 컬럼

메타 행 없음. 컬럼 전부 코드 하드코딩임. division 14개 표시 컬럼 수 같음 (Lookup Type 34, Lookup Values 43). 병합 전부 FPMerge.None.

### 3-1. Lookup Type (spdMain, InitSpread 188~222)

| 순번 | 줄 | 헤더 | 필드 | 유형 | 폭 | 표시 | 정렬 | 콤보 원천 |
|---:|---:|---|---|---|---:|---|---|---|
| 1 | 188 | Lookup TypeKey | LOOKUP_TYPE_KEY | Text | 160 | 숨김 | | |
| 2 | 189 | Lookup Type* | LOOKUP_TYPE | Text | 160 | 표시 | | |
| 3 | 190 | Description* | DESCRIPTION | Text | 220 | 표시 | | |
| 4 | 191 | System* | LOOKUP_GROUP | Combo | 80 | 표시 | Center | dtSystem (LookupCommon, CConstVariable.System) |
| 5 | 192 | Valid | VALID_YN | Combo | 50 | 표시 | Center | dtYesOrNo |
| 6 | 193 | Segment1* | SEGMENT1 | Text | 120 | 표시 | | |
| 7 | 194 | Segment2* | SEGMENT2 | Text | 120 | 표시 | | |
| 8 | 195 | Segment3* | SEGMENT3 | Text | 120 | 표시 | | |
| 9 | 196 | Segment4* | SEGMENT4 | Text | 120 | 표시 | | |
| 10 | 197 | Segment5* | SEGMENT5 | Text | 120 | 표시 | | |
| 11 | 198 | Segment6* | SEGMENT6 | Text | 120 | 표시 | | |
| 12 | 199 | Segment7* | SEGMENT7 | Text | 120 | 표시 | | |
| 13 | 200 | Segment8* | SEGMENT8 | Text | 120 | 표시 | | |
| 14 | 201 | Segment9* | SEGMENT9 | Text | 120 | 표시 | | |
| 15 | 203 | Admin* | SEGMENT10 | Combo | 50 | 표시 | Center | dtYesOrNo |
| 16 | 204 | Attribute1 | ATTRIBUTE1 | Text | 120 | 표시 | | |
| 17 | 205 | Attribute2 | ATTRIBUTE2 | Text | 120 | 표시 | | |
| 18 | 206 | Attribute3 | ATTRIBUTE3 | Text | 120 | 표시 | | |
| 19 | 207 | Attribute4 | ATTRIBUTE4 | Text | 120 | 표시 | | |
| 20 | 208 | Attribute5 | ATTRIBUTE5 | Text | 120 | 표시 | | |
| 21 | 209 | Attribute6 | ATTRIBUTE6 | Text | 120 | 표시 | | |
| 22 | 210 | Attribute7 | ATTRIBUTE7 | Text | 120 | 표시 | | |
| 23 | 211 | Attribute8 | ATTRIBUTE8 | Text | 120 | 표시 | | |
| 24 | 212 | Attribute9 | ATTRIBUTE9 | Text | 120 | 표시 | | |
| 25 | 213 | Attribute10 | ATTRIBUTE10 | Text | 120 | 표시 | | |
| 26 | 214 | Attribute11 | ATTRIBUTE11 | Text | 120 | 표시 | | |
| 27 | 215 | Attribute12 | ATTRIBUTE12 | Text | 120 | 표시 | | |
| 28 | 216 | Attribute13 | ATTRIBUTE13 | Text | 120 | 표시 | | |
| 29 | 217 | Attribute14 | ATTRIBUTE14 | Text | 120 | 표시 | | |
| 30 | 218 | Attribute15 | ATTRIBUTE15 | Text | 120 | 표시 | | |
| 31 | 219 | Created By | CREATED_BY | Text | 100 | 표시 | Center | |
| 32 | 220 | Creation Date | CREATION_DATE | DateTime | 160 | 표시 | Center | |
| 33 | 221 | Last Updated By | LAST_UPDATED_BY | Text | 100 | 표시 | Center | |
| 34 | 222 | Last Update Date | LAST_UPDATE_DATE | DateTime | 160 | 표시 | Center | |

- 헤더 끝 * 표시 13개: Lookup Type*, Description*, System*, Segment1*~Segment9*, Admin*
- SEGMENT10 헤더는 "Admin*" 이고 YesOrNo 콤보임

### 3-2. Lookup Values (spdSub, InitSpread 234~279)

| 순번 | 줄 | 헤더 | 필드 | 유형 | 폭 | 표시 | 정렬 | 콤보 원천 |
|---:|---:|---|---|---|---:|---|---|---|
| 1 | 234 | Lookup Type* | LOOKUP_TYPE | Text | 160 | 표시 | | |
| 2 | 235 | Segment1 | SEGMENT1 | Text | 120 | 표시 | | |
| 3 | 236 | Segment2 | SEGMENT2 | Text | 120 | 표시 | | |
| 4 | 237 | Segment3 | SEGMENT3 | Text | 120 | 표시 | | |
| 5 | 238 | Segment4 | SEGMENT4 | Text | 120 | 표시 | | |
| 6 | 239 | Segment5 | SEGMENT5 | Text | 120 | 표시 | | |
| 7 | 240 | Segment6 | SEGMENT6 | Text | 120 | 표시 | | |
| 8 | 241 | Segment7 | SEGMENT7 | Text | 120 | 표시 | | |
| 9 | 242 | Segment8 | SEGMENT8 | Text | 120 | 표시 | | |
| 10 | 243 | Segment9 | SEGMENT9 | Text | 120 | 표시 | | |
| 11 | 244 | Valid | VALID_YN | Combo | 50 | 표시 | Center | dtYesOrNo |
| 12 | 245 | Attribute1 | ATTRIBUTE1 | Text | 120 | 표시 | | |
| 13 | 246 | Attribute2 | ATTRIBUTE2 | Text | 120 | 표시 | | |
| 14 | 247 | Attribute3 | ATTRIBUTE3 | Text | 120 | 표시 | | |
| 15 | 248 | Attribute4 | ATTRIBUTE4 | Text | 120 | 표시 | | |
| 16 | 249 | Attribute5 | ATTRIBUTE5 | Text | 120 | 표시 | | |
| 17 | 250 | Attribute6 | ATTRIBUTE6 | Text | 120 | 표시 | | |
| 18 | 251 | Attribute7 | ATTRIBUTE7 | Text | 120 | 표시 | | |
| 19 | 252 | Attribute8 | ATTRIBUTE8 | Text | 120 | 표시 | | |
| 20 | 253 | Attribute9 | ATTRIBUTE9 | Text | 120 | 표시 | | |
| 21 | 254 | Attribute10 | ATTRIBUTE10 | Text | 120 | 표시 | | |
| 22 | 255 | Attribute11 | ATTRIBUTE11 | Text | 120 | 표시 | | |
| 23 | 256 | Attribute12 | ATTRIBUTE12 | Text | 120 | 표시 | | |
| 24 | 257 | Attribute13 | ATTRIBUTE13 | Text | 120 | 표시 | | |
| 25 | 258 | Attribute14 | ATTRIBUTE14 | Text | 120 | 표시 | | |
| 26 | 259 | Attribute15 | ATTRIBUTE15 | Text | 120 | 표시 | | |
| 27 | 260 | Display Seq | DISPLAY_SEQ | Text | 60 | 표시 | Center | |
| 28 | 261 | Description | DESCRIPTION | Text | 120 | 표시 | | |
| 29 | 262 | Created By | CREATED_BY | Text | 100 | 표시 | Center | |
| 30 | 263 | Creation Date | CREATION_DATE | DateTime | 160 | 표시 | Center | |
| 31 | 264 | Last Updated By | LAST_UPDATED_BY | Text | 100 | 표시 | Center | |
| 32 | 265 | Last Update Date | LAST_UPDATE_DATE | DateTime | 160 | 표시 | Center | |
| 33 | 267 | Segment10 | SEGMENT10 | Text | 0 | 표시 (폭 0) | | |
| 34 | 270 | Segment1 | SEGMENT1_KEY | Text | 120 | 숨김 | | |
| 35 | 271 | Segment2 | SEGMENT2_KEY | Text | 120 | 숨김 | | |
| 36 | 272 | Segment3 | SEGMENT3_KEY | Text | 120 | 숨김 | | |
| 37 | 273 | Segment4 | SEGMENT4_KEY | Text | 120 | 숨김 | | |
| 38 | 274 | Segment5 | SEGMENT5_KEY | Text | 120 | 숨김 | | |
| 39 | 275 | Segment6 | SEGMENT6_KEY | Text | 120 | 숨김 | | |
| 40 | 276 | Segment7 | SEGMENT7_KEY | Text | 120 | 숨김 | | |
| 41 | 277 | Segment8 | SEGMENT8_KEY | Text | 120 | 숨김 | | |
| 42 | 278 | Segment9 | SEGMENT9_KEY | Text | 120 | 숨김 | | |
| 43 | 279 | Segment10 | SEGMENT10_KEY | Text | 120 | 숨김 | | |

- LOOKUP_GROUP(System), LOOKUP_TYPE_KEY 컬럼 없음
- SEGMENT1~SEGMENT9 헤더에 * 없음. Lookup Type 시트와 다름
- 헤더 라벨 Segment1~Segment9 가 Segment 표시 컬럼과 _KEY 숨김 컬럼에 같이 쓰임
- FindData_Sub:467 에서 컬럼 숨김을 추가로 적용함. 대상 미확인

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lookup Type | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |
| Lookup Values | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 |

- 차이 없음. 판단불가 분기 0건

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 연결 |
|---|---|---|
| Lookup Type | 코드 하드코딩 전용(메타 없음) | 마스터. 조회 SP SCP0120_GET_LOOKUP_MASTER |
| Lookup Values | 코드 하드코딩 전용(메타 없음) | 상세. spdMain CellDoubleClick → FindData_Sub → SCP0120_GET_LOOKUP_MASTER_DETAIL |

- 마스터 행 더블클릭 시 상세 시트를 조회함. 넘기는 키 컬럼 미확인
- 저장 순서: 마스터(Lookup Type) → 상세(Lookup Values) → 마스터, 상세 재조회

=== FILE: oracle_migration.md ===
# SCP0120 Oracle 전환

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 동작 | 참조 테이블 | EXEC 체인 |
|---|---|---|---|---|
| SCP0121_GET_SEARCH_INFO | GetPlanGroupByUserID:306 | 조회 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 없음. 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO INSERT 후 SELECT |
| SCP0120_GET_LOOKUP_MASTER | FindData_Main:399 | 조회 | SELECT SCP_OPMZ_LOOKUP_MASTER | 없음 |
| SCP0120_GET_LOOKUP_MASTER_DETAIL | FindData_Sub:438 | 조회 | SELECT SCP_OPMZ_LOOKUP_MASTER_DETAIL | 없음 |
| SCP0120_SAVE_LOOKUP_MASTER | SaveData:630, 632 | 저장 | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER, UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCP_OPMZ_LOOKUP_MASTER_H, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| SCP0120_DELETE_LOOKUP_MASTER | SaveData:631 | 삭제 | SELECT/DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE SCP_OPMZ_LOOKUP_MASTER, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |
| SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SaveData:747, 749 | 저장 | INSERT/UPDATE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |
| SCP0120_DELETE_LOOKUP_MASTER_DETAIL | SaveData:748 | 삭제 | DELETE SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |

- 주석 처리됨: SCP0120_ConstraintMgmt.cs:783 `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL`. 전환 대상 아님
- SCP_OPMZ_LOOKUP_MASTER_H INSERT 는 SCP0120_SAVE_LOOKUP_MASTER 전이 객체에 포함됨. SCP0120_SCP_OPT_LOOKUP_MASTER_HIST 가 직접 INSERT 하는지 미확인

## 2. 공통코드 분기

| 호출 | 분기 | 경로 | 테이블 |
|---|---|---|---|
| `biz:CommonData.CommonDataList` | code=LookupCommon | Data.Common → Data.CallBizCommonData → UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.YesOrNo` | Type.YesOrNo | Data.Common → Data.CallBizData | 미확인 |

- LookupCommon 호출 인자에 CConstVariable.System 이 들어감 (grid_code 191줄). 값 미확인

## 3. FoxQuery 미등록, 직접 호출 SP

| 구분 | 건수 |
|---|---:|
| FoxQuery 미등록 | 0 |
| 직접 호출 SP | 0 |
| FoxQuery MATCH | 7 |
| BIZ_MATCH | 2 |

## 4. 전환 확인 포인트

| 번호 | 대상 | 확인 내용 |
|---:|---|---|
| 1 | SCP0121_GET_SEARCH_INFO | MSSQL 임시 테이블 3개(#DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO) 사용함. GTT 또는 WITH 절 전환 필요 |
| 2 | SCP0121_GET_SEARCH_INFO | 참조 테이블 11개. SCP0121 화면과 공용 SP 임. 화면 단독 수정 금지 대상 여부 확인 필요 |
| 3 | PR_SCM_SYS_LOG_BATCH | 저장, 삭제 SP 4개가 호출함. Oracle 공통 로그 SP 존재 여부 확인 필요 |
| 4 | SCP0120_SAVE_LOOKUP_MASTER | 하위 SP SCP0120_SCP_OPT_LOOKUP_MASTER_HIST 함께 전환 필요. 마스터 저장 시 SCP_OPMZ_LOOKUP_MASTER_DETAIL 도 UPDATE 함 |
| 5 | SCP0120_DELETE_LOOKUP_MASTER | 상세 SELECT → 상세 DELETE → 마스터 DELETE 순서 유지 필요 |
| 6 | SaveData 630~632, 747~749 | 마스터 3건, 상세 3건 호출 트랜잭션 단위 미확인 |
| 7 | FindData_Main, FindData_Sub, GetPlanGroupByUserID | FoxUserInfoContext.Current.NowGroupID 를 사용함 (384, 483, 295줄). SP 파라미터 전달 여부 확인 필요 |
| 8 | 테이블 구분 | 데이터 SCP_OPMZ_LOOKUP_*, 콤보 SCM_ADM_LOOKUP_* 로 다름. TO-BE 테이블 매핑 확인 필요 |

## 5. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0120_GET_LOOKUP_MASTER | 하 | 단일 테이블 SELECT, EXEC 없음 |
| SCP0120_GET_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 SELECT, EXEC 없음 |
| SCP0120_DELETE_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 DELETE, 로그 SP 1개 |
| SCP0120_SAVE_LOOKUP_MASTER_DETAIL | 하 | 단일 테이블 INSERT/UPDATE, 로그 SP 1개 |
| SCP0120_DELETE_LOOKUP_MASTER | 중 | 테이블 2개 DELETE 순서, 로그 SP 1개 |
| SCP0120_SAVE_LOOKUP_MASTER | 중 | 테이블 3개 변경, 하위 SP 2개 |
| SCP0121_GET_SEARCH_INFO | 중 | 참조 테이블 11개, 임시 테이블 3개 |

=== FILE: tobe_design.md ===
# SCP0120 TO-BE 설계

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 데이터 소스 | 비고 |
|---:|---|---|---|---|---|
| 1 | Plan Group | clbPlanGroup (UsrCheckedList2) | MultiSelect | SCP0121_GET_SEARCH_INFO 후보 (GetPlanGroupByUserID:306) | 체크 CODE 를 조회에 씀. 호출 진입점 미확인 |
| 2 | Valid | cboValid (UsrComboBox) | ComboBox | YesOrNo 후보 | DataBind 대상 확인 필요 |
| 3 | Lookup Type | txtLookupType (UsrTextBox) | input text | 없음 | |
| 없음 | 라벨 없음 | cboLookupGroup (UsrComboBox) | 확인 필요 | 미확인 | 레이아웃 미배치 |

- 순서는 Designer 선언 순서 기준임. 좌표 미확인
- usrConditionPanel1 PanelType.HidePanel. 조회조건 접기 기능 여부 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | API 후보 | 요청 데이터 |
|---|---|---|---|---|
| 화면 로드 | Form_Load > InitControls | `biz:CommonData.YesOrNo` | 공통코드 YesOrNo 조회 | 없음 |
| 화면 로드 | 필드 dtSystem | `biz:CommonData.CommonDataList` (LookupCommon) | 공통코드 LookupCommon 조회 | CConstVariable.System 값 미확인 |
| Plan Group 목록 | GetPlanGroupByUserID | SCP0121_GET_SEARCH_INFO | Plan Group 콤보 조회 | NowGroupID |
| 조회 | FindButton > FindData_Main | SCP0120_GET_LOOKUP_MASTER | 마스터 조회 | Plan Group CODE 목록, Valid, Lookup Type, NowGroupID 후보 |
| 마스터 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub | SCP0120_GET_LOOKUP_MASTER_DETAIL | 상세 조회 | 선택 행 키 미확인 |
| 행 추가/삭제 | EditButton | 없음 | FE 처리 | spdMain, spdSub 중 포커스 Grid |
| 저장 | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER, SCP0120_DELETE_LOOKUP_MASTER | 마스터 저장 | GetChanges 변경 행 (ROW_ID) |
| 저장 | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER_DETAIL, SCP0120_DELETE_LOOKUP_MASTER_DETAIL | 상세 저장 | GetChanges 변경 행 (ROW_ID) |
| 저장 후 | SaveData > FindData_Main, FindData_Sub | 조회 SP 2개 | 재조회 | 직전 조회조건 |

- 주석 처리됨: `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL` (783줄). API 후보에서 제외함

## 3. division별 Grid 변형

| 시트 | 컬럼 수 | division 차이 |
|---|---:|---|
| Lookup Type | 34 (숨김 1) | 없음 (14개 division 같음) |
| Lookup Values | 43 (숨김 10, 폭 0 1) | 없음 (14개 division 같음) |

- 메타 행 없음. 컬럼 정의를 TO-BE 메타로 등록할지 결정 필요
- 필수 표시(*) 컬럼: Lookup Type 시트 13개, Lookup Values 시트 1개 (Lookup Type*)

## 4. 권한 (C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0120 행 3건. 그룹, C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 4건. 저장 조회조건 내용 미확인 |
| TB_FX_Favorite | 1건 |
| 코드 내 권한 분기 | 추출 결과 없음 |
| 사용자 그룹 사용 | NowGroupID 3곳 (295, 384, 483줄) |
| Admin* 컬럼 | Lookup Type 시트 SEGMENT10, YesOrNo 콤보. 권한 연동 여부 미확인 |

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | GetPlanGroupByUserID 호출 진입점, Plan Group 목록 원천 |
| 2 | cboValid, cboLookupGroup 중 YesOrNo DataBind 대상, cboLookupGroup 용도 |
| 3 | SaveData 630, 632 와 747, 749 의 같은 SAVE SP 2회 호출 구분 |
| 4 | 더블클릭 시 상세 조회 키 컬럼 |
| 5 | FindData_Sub:467 숨김 컬럼, 512/516줄 dtPlanGroupAll NAME 용도 |
| 6 | Lookup Values SEGMENT10 폭 0 컬럼 노출 여부 |
| 7 | 마스터, 상세 저장 트랜잭션 단위 |
| 8 | TB_FX_GroupMenuAuth 3건, TB_FX_SearchCondition 4건 값 |
| 9 | YesOrNo 공통코드 원천 테이블 |
