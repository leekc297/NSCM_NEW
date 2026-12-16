# SCP0106 소스 링크

링크 기준 = AS-IS 소스 루트. 폴더 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/`.

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L75) | 필드 `dtYesOrNo` | 75 | `biz:CommonData.YesOrNo`. 진입점 미연결 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1420) | RefreshOperation | 1420 | `biz:CommonData.CommonDataList` [code=LookupCommon] |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1601) | GetSpdTitle | 1601 | `SCP.SCP0104_GET_SPREAD_TITLE` |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3037) | SetQueryInfoGet | 3037 | `SCP.SCP0106_GET_CAPA_LOSS_PLAN_{?this._sheet_name}`. 후보 8 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3078) | SetQueryInfoSaveModel | 3078 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_{?this._division_type_name}`. 후보 2 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3172) | SaveDataMain 부근 | 3172 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE`. 주석 처리됨 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3277) | SetQueryInfoSaveLine | 3277 | `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name}`. 후보 2 |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.Designer.cs#L212) | InitializeComponent | 212 | btnColumn.Click += btnColumn_Click |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1078) | .ctor | 1078 | Load += Form_Load |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1859) | InitEvent | 1859~1868 | cboDivision, cboVersion, cboVersionSeq, cboProgressStatus, cboSheetType, clbSite, clbPlant, clbFactory, clbLine, clbOperation SelectedIndexChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1873) | InitEvent | 1873 | spdMain.KeyDown += spdMain_KeyDown |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1880) | InitEvent | 1880 | btnItemId.Click += btnItem_Click |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1882) | InitEvent | 1882 | chkShowRate.CheckedChanged += chkShowRate_CheckedChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1884) | InitEvent | 1884 | rgrpDivisionType.SelectedIndexChanged += rgrpDivisionType_SelectedIndexChanged |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L2758) | AfterFindData | 2758, 2761 | _defaultDataModel.Changed 해제 뒤 재연결 |

## 3. Grid 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1105) | ChangeColumnNameToCodeName | 1105, 1110 | ColumnName = CODE, NAME |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1587) | CreateSpread | 1587 | `_SHEETS` 키마다 AddSheet |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1629) | InitSpread | 1629~1638 | 시트 Visible, GetSheetInfo, InitSheet, ChangeSheet |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1820) | MergeKeyColumns | 1820~1822 | 헤더 0~2행 병합 |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1832) | RefreshSheetHeader | 1832, 1834 | GetSpdTitle, SetSheetHeaderColumnSCP |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1899) | RefreshColumnsVisible | 1899~1929 | Resizable, SetVisibleSheetColumn |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L2555) | EditButton | 2555~2574 | PFRSLT_QTY, BASE_QTY, 날짜 컬럼 폭 140/80 |
| [Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.Designer.cs#L1079) | InitializeComponent | 1079~1082 | 헤더 정렬 General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 4. 조회 조건 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L229) | getDivision | 229 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L623) | getSite | 623 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L661) | getPlant | 661 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L685) | getFactory | 685 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L709) | getLine | 709 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L733) | getOperation | 733 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L781) | getElectrodeType | 781 | GetCheckedListValueNone |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L1237) | RefreshPlanType | 1237 | txtPlanType.Text = _plan_type |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L3460) | SetVisibleElectrodeType | 3460, 3464 | lciItem.Text = ScpCapa.ItemNames.NICK_NAME 또는 ItemNames.MODEL |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L4312) | ShowItem | 4312 | LookupService.Init |
| [SCP0106_CAPA_Loss_Plan.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/SCP0106_CAPA_Loss_Plan.cs#L4343) | btnItem_Click | 4343 | txtItem.Text = nicknames |

## 5. 측정값 계산 클래스

| 파일 | 클래스 | 줄 | 내용 |
|---|---|---:|---|
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L247) | AssemblyCurrentCapaMeasureSet | 247~658 | SCP_PROD_PLAN_DDN, SCP_PROD_PLAN, PROD_CAPA_M, PROD_CAPA_D, THRY_CAPA_D, TEEP, PROD_OP_RT, *_RT 19종 속성 |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L869) | AssemblyCurrentCapaMeasureSet | 869, 942 | LOSS_CD 로 측정 테이블 조회 |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L1442) | AssemblyCapaMeasureSet | 1442 | DAY_CNT |
| [AssemblyUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/AssemblyUtils.cs#L1656) | AssemblyCapaMeasureSetLine | 1656 | PROD_CAPA_D |
| [EltrUtils.cs](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0106_CAPA_Loss_Plan/EltrUtils.cs#L284) | EltrCurrentCapaMeasureSet | 284~709 이후 | DAY_CNT, LINE_IDX, ITEM_CNT, SPEED_PPM, SPEED_BASE_PPM 외 ASSEMBLY 와 같은 측정값. 709 이후 행은 Fact Pack 에서 잘림 |
