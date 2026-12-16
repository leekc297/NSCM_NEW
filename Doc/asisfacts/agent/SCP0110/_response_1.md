=== FILE: analysis.md ===
# SCP0110 As-is 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0110 |
| 도메인 | SCP (Master) |
| 클래스 | SCP0110_GroupModelMapping |
| 폼 Text 원문 | "SCP0110_DemandGroupMaster" (Designer.cs:570) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\SCP0110_GroupModelMapping.csproj |
| 구버전 사본(legacy) | 없음 |
| 공용(shared) 파일 | 없음 |

### 1-1. 파일 구성
| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | Properties\Resources.Designer.cs | 64 |
| current | SCP0110_GroupModelMapping.cs | 1104 |
| current | SCP0110_GroupModelMapping.Designer.cs | 631 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| event:this.Load | Form_Load > DefineProperty | 152 | `biz:CommonData.CommonDataList` [code=LineByOperation] | BIZ_MATCH |
| event:this.Load | Form_Load > InitControls | 201 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH |
| event:this.Load | Form_Load > InitControls > SetChangedControl > RefreshModelList | 219 | `SCP.SCP0110_GET_MODEL_LIST` | MATCH |
| button:FindButton | FindButton > FindData_Main_Sub | 397 | `SCP.SCP0110_GET_GROUP_MASTER` | MATCH |
| button:FindButton | FindButton > FindData_Main_Sub | 434 | `SCP.SCP0110_GET_MODEL_LIST` | MATCH |
| button:SaveButton | SaveButton > SaveData | 733 | `SCP.SCP0110_SAVE_GROUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData | 884 | `SCP.SCP0110_SAVE_MODEL_LIST` | MATCH |
| button:SaveButton | SaveButton > SaveData > RefreshModelList | 219 | `SCP.SCP0110_GET_MODEL_LIST` | MATCH |
| button:SaveButton | SaveButton > SaveData > FindData_Main_Sub | 397 | `SCP.SCP0110_GET_GROUP_MASTER` | MATCH |
| button:SaveButton | SaveButton > SaveData > FindData_Main_Sub | 434 | `SCP.SCP0110_GET_MODEL_LIST` | MATCH |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | 573 | `SCP.SCP0110_GET_MODEL_LIST` | MATCH |
| 진입점 미연결 | FindData_Main | 498 | `SCP.SCP0110_GET_GROUP_MASTER` | MATCH |

- 조회: FindData_Main_Sub 가 GET_GROUP_MASTER(397) 다음 GET_MODEL_LIST(434) 순서로 호출함
- 저장: SaveData 가 SAVE_GROUP_MASTER(733) 다음 SAVE_MODEL_LIST(884)를 호출하고, 이어서 RefreshModelList, FindData_Main_Sub 로 재조회함
- 상세 조회: spdMain 더블클릭 시 FindData_Sub(573)가 GET_MODEL_LIST 호출함
- FindData_Main(498)은 진입점에 연결되지 않음. TO-BE 이관 대상 여부 확인 필요

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LineByOperation] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드분기) | SELECT SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL / REF STRING_SPLIT |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList (코드분기) | SELECT SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0110_GET_GROUP_MASTER` | MATCH | 2 | SCP0110_GET_GROUP_MASTER | SELECT SCP_MST_ITEM_GROUP |
| `SCP.SCP0110_GET_MODEL_LIST` | MATCH | 3 | SCP0110_GET_MODEL_LIST | SELECT SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_ITEM_GROUP, SCP_MST_FINAL_ITEM, SCM_MST_PROJECT / REF STRING_SPLIT |
| `SCP.SCP0110_SAVE_GROUP_MASTER` | MATCH | 1 | SCP0110_SAVE_GROUP_MASTER | SELECT, UPDATE, INSERT, DELETE SCP_MST_ITEM_GROUP / UPDATE SCP_MST_ITEM_GROUP_DETAIL / INSERT SCM_SYS_LOG_BATCH / EXEC PR_SCM_SYS_LOG_BATCH / REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0110_SAVE_MODEL_LIST` | MATCH | 1 | SCP0110_SAVE_MODEL_LIST | SELECT, UPDATE SCP_MST_ITEM_GROUP_DETAIL / INSERT SCM_SYS_LOG_BATCH / EXEC PR_SCM_SYS_LOG_BATCH / REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 주석 처리된 호출 0건
- 정적 추출 확인 필요 항목 0건

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdSub | ActiveSheetChanging | `spdSub_ActiveSheetChanging` | Designer.cs InitializeComponent:164 |
| this.spdSub | CellDoubleClick | `spdSub_CellDoubleClick` | Designer.cs InitializeComponent:165 |
| this.spdSub | ComboSelChange | `SpdSub_ComboSelChange` | Designer.cs InitializeComponent:166 |
| this.spdSub | EditChange | `spdSub_EditChange` | Designer.cs InitializeComponent:167 |
| this.spdSub | TopChange | `spdSub_TopChange` | Designer.cs InitializeComponent:168 |
| this.btnProject | Click | `btnProject_Click` | Designer.cs InitializeComponent:395 |
| this.btnItemId | Click | `btnItemId_Click` | Designer.cs InitializeComponent:432 |
| this | Load | `Form_Load` | .cs .ctor:106 |
| this.spdMain | CellDoubleClick | `SpdMain_CellDoubleClick` | .cs .ctor:108 |
| this.spdMain | KeyPress | `SpdMain_KeyPress` | .cs .ctor:110 |
| this.spdSub | KeyPress | `SpdMain_KeyPress` | .cs .ctor:114 |
| this.spdSub | ClipboardPasted | `SpdSub_ClipboardPasted` | .cs .ctor:115 |
| spdSub | ActiveSheetChanged | `SpdSub_ActiveSheetChanged` | .cs InitEvent:146 |
| dsdm | Changed | `Dsdm_Changed` | .cs CreateSpread:261 |
| dsdmMain | Changed | `spdMainDsdm_Changed` | .cs CreateSpread:264 |

- 이벤트 배선 15건, 핸들러 14종. `SpdMain_KeyPress` 1개를 spdMain, spdSub 가 같이 씀
- `btnProject_Click`(988)은 txtProject.Text 에 sProject 를, `btnItemId_Click`(1010)은 txtItemId.Text 에 sItemId 를 넣음. 띄우는 팝업 이름은 확인 필요
- `spdSub_CellDoubleClick`(1070)은 `if(!siSub.IsLock(siSub.SheetName))` 조건에서 ChangeSheet 호출함
- 나머지 핸들러 본문(ComboSelChange, EditChange, TopChange, ActiveSheetChanging/Changed, ClipboardPasted, Dsdm_Changed, spdMainDsdm_Changed)은 Fact Pack 에 없음. 확인 필요

## 5. Grid 구성 방식
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| Spread | 시트 | 생성 | 메타 컬럼 생성 호출 |
|---|---|---|---|
| spdMain | Group Name (SpdSheet.shtMain) | AddSheet CreateSpread:243 | SetSheetHeaderColumn InitSpread:274 |
| spdSub | Model List (SpdSheet.shtSub) | AddSheet CreateSpread:247, ChangeSheet 251·254·258 | SetSheetHeaderColumnSCP InitSpread:290 (chkAll=false) |

- 메타 테이블 SCM_MST_SHEET_COLUMNS 11행 (Group Name 6행, Model List 5행)
- 코드 변경 8건은 Designer.cs 128~131, 184~187 의 열 헤더 기본 스타일(ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red)임. 컬럼 추가, 숨김 코드 없음

### 5-1. division별 차이
| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Group Name | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Model List | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |

- 14개 division 표시 컬럼 수 같음. division 분기 코드 0건
- Group Name 의 PRE_KEY_VALUES 는 14개 division 에서 숨김임

## 6. 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | FindData_Main(498) TO-BE 이관 여부 | 진입점 미연결 |
| 2 | 4-2 표의 SaveButton:362 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData 로 연결함. 파서 매칭 오류 여부 | Fact Pack §4-2, flow.csv |
| 3 | 각 SP 입력 파라미터 목록 | Fact Pack 에 없음 |
| 4 | btnProject, btnItemId 팝업 화면 | Fact Pack 에 없음 |
| 5 | 행 추가, 삭제 버튼 존재 여부 | EditButton(333, 349)만 확인됨 |
| 6 | TB_FX_GroupMenuAuth 4행의 C/R/U/D 값 | 행 수만 있음 |
| 7 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 를 쓰는 저장 파라미터 구분자 | SP 본문 미포함 |

=== FILE: source_links.md ===
# SCP0110 소스 링크

기준 폴더: `06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0110_GroupModelMapping\`

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:152](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L152) | DefineProperty | 152 | biz:CommonData.CommonDataList [code=LineByOperation] |
| [SCP0110_GroupModelMapping.cs:201](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L201) | InitControls | 201 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [SCP0110_GroupModelMapping.cs:219](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L219) | RefreshModelList | 219 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L397) | FindData_Main_Sub | 397 | SCP.SCP0110_GET_GROUP_MASTER |
| [SCP0110_GroupModelMapping.cs:434](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L434) | FindData_Main_Sub | 434 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:498](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L498) | FindData_Main | 498 | SCP.SCP0110_GET_GROUP_MASTER (진입점 미연결) |
| [SCP0110_GroupModelMapping.cs:573](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L573) | FindData_Sub | 573 | SCP.SCP0110_GET_MODEL_LIST |
| [SCP0110_GroupModelMapping.cs:733](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L733) | SaveData | 733 | SCP.SCP0110_SAVE_GROUP_MASTER |
| [SCP0110_GroupModelMapping.cs:884](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L884) | SaveData | 884 | SCP.SCP0110_SAVE_MODEL_LIST |

## 2. 이벤트 배선
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.Designer.cs:164](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L164) | InitializeComponent | 164 | spdSub.ActiveSheetChanging += spdSub_ActiveSheetChanging |
| [SCP0110_GroupModelMapping.Designer.cs:165](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L165) | InitializeComponent | 165 | spdSub.CellDoubleClick += spdSub_CellDoubleClick |
| [SCP0110_GroupModelMapping.Designer.cs:166](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L166) | InitializeComponent | 166 | spdSub.ComboSelChange += SpdSub_ComboSelChange |
| [SCP0110_GroupModelMapping.Designer.cs:167](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L167) | InitializeComponent | 167 | spdSub.EditChange += spdSub_EditChange |
| [SCP0110_GroupModelMapping.Designer.cs:168](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L168) | InitializeComponent | 168 | spdSub.TopChange += spdSub_TopChange |
| [SCP0110_GroupModelMapping.Designer.cs:395](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L395) | InitializeComponent | 395 | btnProject.Click += btnProject_Click |
| [SCP0110_GroupModelMapping.Designer.cs:432](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L432) | InitializeComponent | 432 | btnItemId.Click += btnItemId_Click |
| [SCP0110_GroupModelMapping.cs:106](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L106) | .ctor | 106 | this.Load += Form_Load |
| [SCP0110_GroupModelMapping.cs:108](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L108) | .ctor | 108 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [SCP0110_GroupModelMapping.cs:110](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L110) | .ctor | 110 | spdMain.KeyPress += SpdMain_KeyPress |
| [SCP0110_GroupModelMapping.cs:114](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L114) | .ctor | 114 | spdSub.KeyPress += SpdMain_KeyPress |
| [SCP0110_GroupModelMapping.cs:115](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L115) | .ctor | 115 | spdSub.ClipboardPasted += SpdSub_ClipboardPasted |
| [SCP0110_GroupModelMapping.cs:146](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L146) | InitEvent | 146 | spdSub.ActiveSheetChanged += SpdSub_ActiveSheetChanged |
| [SCP0110_GroupModelMapping.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L261) | CreateSpread | 261 | dsdm.Changed += Dsdm_Changed |
| [SCP0110_GroupModelMapping.cs:264](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L264) | CreateSpread | 264 | dsdmMain.Changed += spdMainDsdm_Changed |

## 3. Grid 정의, 메타 소비
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:243](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L243) | CreateSpread | 243 | AddSheet spdMain, SpdSheet.shtMain (Group Name) |
| [SCP0110_GroupModelMapping.cs:247](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L247) | CreateSpread | 247 | AddSheet spdSub, SpdSheet.shtSub (Model List) |
| [SCP0110_GroupModelMapping.cs:251](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L251) | CreateSpread | 251, 254, 258 | ChangeSheet Model List |
| [SCP0110_GroupModelMapping.cs:274](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L274) | InitSpread | 274 | SetSheetHeaderColumn(spreadInfo, 1), 조건 SheetName == "Group Name" |
| [SCP0110_GroupModelMapping.cs:290](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L290) | InitSpread | 290 | SetSheetHeaderColumnSCP(spreadInfo, 1, false, ""), 조건 SheetName == "Model List" |
| [SCP0110_GroupModelMapping.cs:333](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L333) | EditButton | 333 | GetSheetInfo spdMain, 조건 fps.Name == "spdMain" |
| [SCP0110_GroupModelMapping.cs:349](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L349) | EditButton | 349 | GetSheetInfo spdSub, 조건 fps.Name == "spdSub" |
| [SCP0110_GroupModelMapping.cs:1070](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L1070) | spdSub_CellDoubleClick | 1070 | ChangeSheet, 조건 !siSub.IsLock(siSub.SheetName) |
| [SCP0110_GroupModelMapping.Designer.cs:128](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L128) | InitializeComponent | 128~131 | 헤더 스타일 HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |
| [SCP0110_GroupModelMapping.Designer.cs:184](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.Designer.cs#L184) | InitializeComponent | 184~187 | 헤더 스타일 HorizontalAlignment, NoteIndicatorColor, Parent, VerticalAlignment |

## 4. 컨트롤 값, 데이터 컬럼 사용
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0110_GroupModelMapping.cs:151](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L151) | DefineProperty | 151 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:174](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L174) | InitControls | 174, 177, 178 | dr, dataRow 의 CODE, NAME 읽음 |
| [SCP0110_GroupModelMapping.cs:212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L212) | RefreshModelList | 212 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:283](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L283) | InitSpread | 283, 284 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:362](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L362) | SaveButton | 362 | SaveData 호출 |
| [SCP0110_GroupModelMapping.cs:382](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L382) | FindData_Main_Sub | 382, 383 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:486](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L486) | FindData_Main | 486 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:558](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L558) | FindData_Sub | 558 | GetCheckedListValue |
| [SCP0110_GroupModelMapping.cs:674](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L674) | SaveData | 674, 675 | dtGroupMaster.Rows[k] 의 CODE, NAME 읽음 |
| [SCP0110_GroupModelMapping.cs:849](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L849) | SaveData | 849, 850 | dtModelListAll.Rows[k] 의 PROJECT_CODE, GROUP_ID 읽음 |
| [SCP0110_GroupModelMapping.cs:988](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L988) | btnProject_Click | 988 | txtProject.Text = sProject |
| [SCP0110_GroupModelMapping.cs:1010](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0110_GroupModelMapping/SCP0110_GroupModelMapping.cs#L1010) | btnItemId_Click | 1010 | txtItemId.Text = sItemId |

=== FILE: web_components.md ===
# SCP0110 Web 컴포넌트 매핑

## 1. 조회조건 컨트롤
| AS-IS 컨트롤 | 유형 | 라벨 원문 | Size | TO-BE 후보 |
|---|---|---|---|---|
| cboDivision | UsrCombo | "Division" (layoutControlItem4) | 162×20 | 콤보 (Wijmo ComboBox 계열) |
| cboOperationGroup | UsrComboBox | "Operation Group" (layoutControlItem3) | 110×20 | 콤보 |
| txtGroupName | TextBox | "Group Name" (layoutControlItem2) | 168×21 | 텍스트 입력 |
| txtProject | UsrMultiLineEditor | "Project" (layoutControlItem8) | 164×21 | 다건 입력 텍스트 |
| btnProject | UsrButton | "layoutControlItem4" (layoutControlItem6) | 39×21 | 팝업 버튼, txtProject 값 채움 |
| txtItemId | UsrMultiLineEditor | "Model" (layoutControlItem5) | 145×21 | 다건 입력 텍스트 |
| btnItemId | UsrButton | "layoutControlItem4" (layoutControlItem9) | 39×21 | 팝업 버튼, txtItemId 값 채움 |

- btnProject, btnItemId 의 LayoutControlItem.Text 원문은 "layoutControlItem4" 임. 화면 표시 여부 확인 필요
- 조건 영역 usrConditionPanel1: Dock Top, 1192×39, UsrPanelType HidePanel
- cboDivision, cboOperationGroup 의 콤보 소스 코드(LineByOperation, LookupCommon) 연결 위치는 확인 필요

## 2. 화면 배치
| 컨트롤 | 속성 | 값 |
|---|---|---|
| usrConditionPanel1 | Dock / Size | Top / 1192×39 |
| splitContainer1 | Dock / Size | Fill / 1192×610 |
| splitContainer1 | SplitterDistance | 566 |
| splitContainer1 | Orientation | props.csv 에 없음 (WinForms 기본값 Vertical) |
| spdMain (Panel1) | Dock / Size | Fill / 566×610 |
| spdSub (Panel2) | Dock / Size | Fill / 622×610 |

- 두 Spread 높이 610 으로 같고 폭 566 + 622 이므로 좌/우 분할임
- 좌 spdMain 566/1192 = 47.5%, 우 spdSub 622/1192 = 52.2%. 나머지 4px 는 분할 막대임

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

### 3-1. `Group Name` (spdMain, 좌측)
| 순번 | 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Div | META | 기본 |
| 2 | GROUP_ID | Group ID | META | 기본 |
| 3 | GROUP_NAME | Group Name* | META | 기본 |
| 4 | ONLY_STOCK | Only Stock | META | 기본 |
| 5 | OPERATION_GROUP | Operation Group* | META | 기본 |
| 6 | PRE_KEY_VALUES | PRE_KEY_VALUES | META | 숨김 |

- 메타 생성: SetSheetHeaderColumn(InitSpread:274)
- 컬럼 순서는 grid_effective.csv 행 순서임. 메타 표시 순서 컬럼값은 Fact Pack 에 없음. 확인 필요
- 셀 유형(콤보, 체크박스), 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미포함. 확인 필요

### 3-2. `Model List` (spdSub, 우측)
| 순번 | 컬럼 | 라벨 원문 | 출처 | 14개 division 표시 |
|---:|---|---|---|---|
| 1 | DIVISION_ID | Div | META | 기본 |
| 2 | GROUP_ID | Group | META | 기본 |
| 3 | ITEM_ID | Model | META | 기본 |
| 4 | PROJECT_CODE | Project Code | META | 기본 |
| 5 | PROJECT_NAME | Project Name | META | 기본 |

- 메타 생성: SetSheetHeaderColumnSCP(InitSpread:290), chkAll=false
- spdSub 에 ComboSelChange 핸들러가 있음. 콤보 셀 컬럼은 확인 필요 (GROUP_ID 후보, 메타 미확인)

### 3-3. 코드 하드코딩, division별 차이
- 코드로 추가하거나 숨기는 컬럼 0건
- 코드 변경은 열 헤더 스타일 8건(Designer.cs 128~131, 184~187)만 있음
- 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 표시 컬럼 수 5개로 같음

## 4. 시트 연결 규칙
| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| Group Name | META+코드연결 | AddSheet CreateSpread:243, InitSpread:274 |
| Model List | META+코드연결 | AddSheet CreateSpread:247, ChangeSheet 251·254·258, InitSpread:290 |

- 마스터 → 상세: spdMain 더블클릭(SpdMain_CellDoubleClick) 시 FindData_Sub 가 SCP0110_GET_MODEL_LIST 로 spdSub 조회함
- TO-BE: 좌측 FlexGrid 행 더블클릭 → 우측 FlexGrid 재조회. 넘기는 키 컬럼은 확인 필요

=== FILE: oracle_migration.md ===
# SCP0110 Oracle 전환

## 1. 호출 SP 인벤토리
| SP | 유형 | 호출 수 | 참조 테이블 | EXEC 체인 |
|---|---|---:|---|---|
| SCP0110_GET_GROUP_MASTER | 조회 | 2 (397, 498) | SCP_MST_ITEM_GROUP | 없음 |
| SCP0110_GET_MODEL_LIST | 조회 | 3 (219, 434, 573) | SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_ITEM_GROUP, SCP_MST_FINAL_ITEM, SCM_MST_PROJECT | 없음, REF STRING_SPLIT |
| SCP0110_SAVE_GROUP_MASTER | 저장 | 1 (733) | SCP_MST_ITEM_GROUP (SELECT, UPDATE, INSERT, DELETE), SCP_MST_ITEM_GROUP_DETAIL (UPDATE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP0110_SAVE_MODEL_LIST | 저장 | 1 (884) | SCP_MST_ITEM_GROUP_DETAIL (SELECT, UPDATE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- FoxQuery 키 SCP.SCP0110_GET_GROUP_MASTER, SCP.SCP0110_GET_MODEL_LIST, SCP.SCP0110_SAVE_GROUP_MASTER, SCP.SCP0110_SAVE_MODEL_LIST 4건 MATCH
- SAVE_GROUP_MASTER 가 SCP_MST_ITEM_GROUP 행 DELETE 와 SCP_MST_ITEM_GROUP_DETAIL UPDATE 를 같이 함. 그룹 삭제 시 상세 처리 순서는 SP 본문 확인 필요
- SAVE_MODEL_LIST 는 SCP_MST_ITEM_GROUP_DETAIL UPDATE 만 있음. INSERT, DELETE 없음

## 2. 공통코드 분기
| code | 호출 위치 | SP | 참조 테이블 |
|---|---|---|---|
| LineByOperation | DefineProperty:152 | UP_FX_GetCommonDataList | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, REF STRING_SPLIT |
| LookupCommon | InitControls:201 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |

- LookupCommon 으로 조회하는 LOOKUP 코드값은 Fact Pack 에 없음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP
- 미등록 0건
- 직접 호출 SP 0건
- 주석 처리된 호출 0건

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0110_GET_MODEL_LIST | MSSQL STRING_SPLIT 참조함. Oracle 분할 함수로 바꿔야 함 |
| 2 | UP_FX_GetCommonDataList [LineByOperation] | STRING_SPLIT 참조함. 공통 SP 전환 상태 확인 필요 |
| 3 | SCP0110_SAVE_GROUP_MASTER, SCP0110_SAVE_MODEL_LIST | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 구분자 문자열 파라미터를 나눔. Oracle 함수 존재 여부 확인 필요 |
| 4 | PR_SCM_SYS_LOG_BATCH | 저장 SP 2개가 호출함. Oracle 전환본 존재 여부 확인 필요 |
| 5 | SCP0110_SAVE_GROUP_MASTER | 한 SP 안에서 INSERT, UPDATE, DELETE 를 처리함. 트랜잭션, 예외 처리 구간 SP 본문 확인 필요 |
| 6 | SP 원문 | dbo.SCM_ADM_DB_SCRIPT_BACKUP 에 SCP0110 행 13건 있음. 최신 원문 기준 대조 필요 |

## 5. 난이도 근거
- MSSQL 전용 함수 참조 2곳 (GET_MODEL_LIST, UP_FX_GetCommonDataList 의 STRING_SPLIT)
- 사용자 정의 분할 함수 참조 2개 SP (SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL)
- 쓰기 대상 테이블 3개 (SCP_MST_ITEM_GROUP, SCP_MST_ITEM_GROUP_DETAIL, SCM_SYS_LOG_BATCH)
- SP 본문 줄 수, 동적 SQL 여부는 Fact Pack 에 없음. 확인 필요

=== FILE: tobe_design.md ===
# SCP0110 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 데이터 소스 |
|---:|---|---|---|---|
| 1 | Division | cboDivision | 콤보 | 확인 필요 |
| 2 | Operation Group | cboOperationGroup | 콤보 | 확인 필요 |
| 3 | Group Name | txtGroupName | 텍스트 | 없음 |
| 4 | Project | txtProject + btnProject | 다건 텍스트 + 팝업 | 팝업 화면 확인 필요 |
| 5 | Model | txtItemId + btnItemId | 다건 텍스트 + 팝업 | 팝업 화면 확인 필요 |

- 조건값 읽기: GetCheckedListValue 를 DefineProperty:151, RefreshModelList:212, InitSpread:283·284, FindData_Main_Sub:382·383, FindData_Sub:558 에서 호출함
- 공통코드 콤보 소스 2종: LineByOperation(DefineProperty:152), LookupCommon(InitControls:201)
- dbo.TB_FX_SearchCondition 에 SCP0110 행 6건 있음. 컬럼값 확인 필요

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 순서 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | CommonDataList[LineByOperation] → CommonDataList[LookupCommon] → SCP0110_GET_MODEL_LIST | 공통코드 조회 2건, 모델 목록 조회 1건 |
| 조회 | FindButton > FindData_Main_Sub | SCP0110_GET_GROUP_MASTER → SCP0110_GET_MODEL_LIST | 그룹 조회, 모델 목록 조회 |
| 그룹 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub | SCP0110_GET_MODEL_LIST | 모델 목록 조회 |
| 저장 | SaveButton > SaveData | SCP0110_SAVE_GROUP_MASTER → SCP0110_SAVE_MODEL_LIST → SCP0110_GET_MODEL_LIST → SCP0110_GET_GROUP_MASTER → SCP0110_GET_MODEL_LIST | 그룹 저장, 모델 저장, 재조회 |
| 편집 | EditButton | spdMain, spdSub 중 포커스 Spread 의 시트 정보 얻음 (333, 349) | FE 처리, API 없음 |
| Project 팝업 | btnProject_Click | txtProject.Text = sProject (988) | 팝업 화면 확인 필요 |
| Model 팝업 | btnItemId_Click | txtItemId.Text = sItemId (1010) | 팝업 화면 확인 필요 |
| 상세 Grid 붙여넣기 | SpdSub_ClipboardPasted | 확인 필요 | FE 처리 |
| 상세 Grid 콤보 변경 | SpdSub_ComboSelChange | 확인 필요 | FE 처리 |

- 저장 전 SaveData 가 dtGroupMaster 의 CODE, NAME(674~675)과 dtModelListAll 의 PROJECT_CODE, GROUP_ID(849~850)를 읽음. 검증 규칙 내용은 확인 필요
- FindData_Main(498)은 진입점 미연결. API 후보에서 뺌

## 3. division별 Grid 변형
| 시트 | 표시 컬럼 | division 차이 |
|---|---|---|
| Group Name | DIVISION_ID, GROUP_ID, GROUP_NAME, ONLY_STOCK, OPERATION_GROUP (PRE_KEY_VALUES 숨김) | 14개 division 같음 |
| Model List | DIVISION_ID, GROUP_ID, ITEM_ID, PROJECT_CODE, PROJECT_NAME | 14개 division 같음 |

- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 메타(11행)로 만듦. 코드 분기 0건

## 4. 권한 (C/R/U/D)
- dbo.TB_FX_GroupMenuAuth 에 SCP0110 행 4건 있음. 그룹별 C/R/U/D 값은 Fact Pack 에 없음. 확인 필요
- dbo.TB_FX_MenuItemInfo 1건, dbo.TB_FX_ProgramInfo 1건, dbo.TB_FX_Favorite 1건 있음
- 화면 버튼: FindButton, SaveButton, EditButton 확인됨. 행 추가, 삭제 버튼은 확인 필요

## 5. 미확정 사항
| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | SP 4개 입력 파라미터와 구분자 문자열 형식 | SP 원문, SaveData 본문 |
| 2 | Division, Operation Group 콤보 소스 연결 | InitControls, DefineProperty 본문 |
| 3 | 그룹 더블클릭 시 넘기는 키 컬럼 | FindData_Sub 본문 |
| 4 | Project, Model 팝업 화면ID | btnProject_Click, btnItemId_Click 본문 |
| 5 | 그룹 삭제 시 상세(SCP_MST_ITEM_GROUP_DETAIL) 처리 | SCP0110_SAVE_GROUP_MASTER 원문 |
| 6 | SaveButton:362 SaveData 의 PersonalSettingPopup.SaveData 매칭 | 파서 결과와 소스 대조 |
| 7 | GROUP_NAME, OPERATION_GROUP 라벨의 "*" 표시와 필수 검증 연결 | 메타 컬럼값, SaveData 본문 |
| 8 | 메뉴 권한 4건 값 | TB_FX_GroupMenuAuth 조회 |
