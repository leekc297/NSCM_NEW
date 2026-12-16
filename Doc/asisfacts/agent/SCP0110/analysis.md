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
