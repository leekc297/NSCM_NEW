# SCP0106 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj | 1733 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj | 2490 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj | 4373 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.csproj | 1203 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 3037 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | MATCH_PATTERN | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY \| SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR \| SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| button:SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoGet | 3037 | SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | MATCH_PATTERN | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY \| SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR \| SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |
| button:SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveModel | 3078 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | MATCH_PATTERN | SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY \| SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR |
| button:SaveButton | SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveLine | 3277 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | MATCH_PATTERN | SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY \| SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR |
| event:this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > RefreshAll > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.cboProgressStatus.SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboSheetType.SelectedIndexChanged | cboSheetType_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.cboSheetType.SelectedIndexChanged | cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > RefreshAll > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > RefreshAll > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.clbFactory.SelectedIndexChanged | clbFactory_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.clbLine.SelectedIndexChanged | clbLine_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.clbPlant.SelectedIndexChanged | clbPlant_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.clbSite.SelectedIndexChanged | clbSite_SelectedIndexChanged > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > InitControls > RefreshAll > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > RefreshAll > RefreshOperation | 1420 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1601 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH | SP SCP0104_GET_SPREAD_TITLE |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 75 | biz:CommonData.YesOrNo | BIZ_MATCH |  |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 |  |  |  |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SP SCP0104_GET_SPREAD_TITLE | EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M |  |
| SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY\|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR | MATCH_PATTERN | 1 | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY \| SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR \| SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY | EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, INSERT:#TBLSCP0106_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0106_PLAN_TP, SELECT:#TBLSCP0106_DATE_COLS, INSERT:#TBLSCP0106_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0106_MEASURE_EDITABLE, SELECT:#TBLSCP0106_MEASURE_ALL, INSERT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, INSERT:#TBLSCP0106_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_V, REF:STRING_SPLIT, DELETE:#TBLSCP0106_RAW, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SELECT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:#TBLSCP0106_RAW, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, INSERT:#TBLSCP0106_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, INSERT:#TBLSCP0104_EQPUIPMENT_TEMP, SELECT:SCM_MST_EQUIPMENT_SN, SELECT:SCM_MMD_EQPT_PRDT_SPEED_SN, INSERT:#TBLSCP0104_EQPUIPMENT, SELECT:#TBLSCP0104_EQPUIPMENT_TEMP, INSERT:#TBLSCP0104_EQPUIPMENT_LINE, SELECT:#TBLSCP0104_EQPUIPMENT, INSERT:#TBLSCP_NICKNAME_ELTR, REF:FN_SCM0002_GET_CAPA_ITEM_POPUP, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, INSERT:#TBLSCP0106_RAW_KEYS_LINES, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_ITEM_SN, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY, INSERT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_TEMP, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_RAW_TEMP, INSERT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_ALL, SELECT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_ALL, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY |  |
| SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | MATCH_PATTERN | 1 | SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY \| SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR | EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN |  |
| SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY\|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | MATCH_PATTERN | 1 | SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY \| SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR | EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| ADJ_ULD_RT | _values | ADJ_ULD_RT |
| AfterSaveData | result.Tables[0].Rows[0] | result_code, result_cnt |
| AV_RT | _values | AV_RT |
| BM_RT | _values | BM_RT |
| CM_RT | _values | CM_RT |
| DAY_CNT | tbl.Rows[0] | DAY_CNT |
| GetCurrVersionProgessStatus | dtProgressStatusCurr.Rows[0] | PROG_STAT |
| GetMeasureIdx | tbl.Rows[0] | IDX |
| GetMeasureIndexOfTable | this._tblMeasure.Rows[r] | LOSS_CD, IDX |
| GetMeasureIndexOfTable | this._tblCurrMeasureSet.Rows[r] | MEASURE, IDX |
| GetValueFromMeasureTable | this._tblMeasure.Rows[r] | LOSS_CD |
| GetValueFromMeasureTable | this._tblCurrMeasureSet.Rows[r] | LOSS_CD |
| ID_RT | _values | ID_RT |
| Init | r | LOSS_CD, MEASURE |
| ITEM_CNT | _values | ITEM_CNT |
| LD_RT | _values | LD_RT |
| LINE_IDX | _values | LINE_IDX |
| MC_RT | _values | MC_RT |
| MR_RT | _values | MR_RT |
| NM_RT | _values | NM_RT |
| OP_RT | _values | OP_RT |
| PD_RT | _values | PD_RT |
| PF_RT | _values | PF_RT |
| PM_RT | _values | PM_RT |
| PP_RT | _values | PP_RT |
| PROD_CAPA_D | _values | PROD_CAPA_D |
| PROD_CAPA_D | t.Rows[0] | PROD_CAPA_D |
| PROD_CAPA_M | _values | PROD_CAPA_M |
| PROD_OP_RT | _values | PROD_OP_RT |
| QL_RT | _values | QL_RT |
| RefreshLine | _dt.Rows[i] | CODE, SEQ1, SEQ2 |
| RefreshOperation | dtTemp.Rows[i] | NAME |
| SCP_PROD_PLAN | _values | SCP_PROD_PLAN |
| SCP_PROD_PLAN_DDN | _values | SCP_PROD_PLAN_DDN |
| SD_RT | _values | SD_RT |
| SetLockColumnsAll | _tblOriginal.Rows[0] | SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM |
| SetLockColumnsOneRow | _tblOriginal.Rows[0] | SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM |
| SPEED_BASE_PPM | _values | SPEED_BASE_PPM |
| SPEED_PPM | _values | SPEED_PPM |
| TD_RT | _values | TD_RT |
| TEEP | _values | TEEP |
| THRY_CAPA_D | _values | THRY_CAPA_D |
| UD_RT | _values | UD_RT |
| WT_RT | _values | WT_RT |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| Init | .ctor:969, .ctor:1007, .ctor:1371, .ctor:1596, .ctor:2441, ShowItem:4312 | LookupService.Init | USER_ID |
| GetCheckedListValueNone | getDivision:229, getSite:623, getPlant:661, getFactory:685, getLine:709, getOperation:733, getElectrodeType:781 | CString.GetCheckedListValueNone | CODE |
| GetSpdTitle | RefreshSheetHeader:1832 | SpreadInfo.GetSpdTitle | COLUMN_NAME, SORT_ORDER_NO |
| SetSheetHeaderColumnSCP | RefreshSheetHeader:1834 | SpreadInfo.SetSheetHeaderColumnSCP | ATTRIBUTE1, ATTRIBUTE2, ATTRIBUTE3, ATTRIBUTE4, ATTRIBUTE5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG |
| SaveData | SaveButton:2661 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.btnColumn | Click | btnColumn_Click | InitializeComponent:212 |
| this | Load | Form_Load | .ctor:1078 |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:1859 |
| this.cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1860 |
| this.cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1861 |
| this.cboProgressStatus | SelectedIndexChanged | cboProgressStatus_SelectedIndexChanged | InitEvent:1862 |
| this.cboSheetType | SelectedIndexChanged | cboSheetType_SelectedIndexChanged | InitEvent:1863 |
| this.clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1864 |
| this.clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1865 |
| this.clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1866 |
| this.clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1867 |
| this.clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1868 |
| this.spdMain | KeyDown | spdMain_KeyDown | InitEvent:1873 |
| this.btnItemId | Click | btnItem_Click | InitEvent:1880 |
| this.chkShowRate | CheckedChanged | chkShowRate_CheckedChanged | InitEvent:1882 |
| this.rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1884 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | AfterFindData:2758 |
| _defaultDataModel | Changed | _defaultDataModel_Changed | AfterFindData:2761 |

## 6. 컨트롤 (45개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 17 | Division, Division3, Division1, layoutControlItem8, layoutControlItem4, ucpSheetType, layoutControlItem6, lciItem, layoutControlItem10, lciDivisionType, VersionSeq, PlanType, layoutControlItem2, lciElectrodeType, lciOperation … |
| UsrCheckedList | 6 | clbLine, clbOperation, clbFactory, clbPlant, clbSite, clbElectrodeType |
| UsrCombo | 5 | cboDivision, cboVersion, cboProgressStatus, cboSheetType, cboVersionSeq |
| EmptySpaceItem | 3 | emptySpaceItem4, emptySpaceItem1, emptySpaceItem2 |
| UsrLayoutControl | 2 | usrLayoutControl1, usrLayoutControl2 |
| LayoutControlGroup | 2 | layoutControlGroup1, layoutControlGroup2 |
| UsrButton | 2 | btnColumn, btnItemId |
| TextBox | 2 | txtItem, txtPlanType |
| ImageList | 1 | imageList1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrCheckBox | 1 | chkShowRate |
| RadioGroup | 1 | rgrpDivisionType |
| FpSpread | 1 | spdMain |
| SheetView | 1 | spdMain_Sheet1 |

## 7. 확인 필요 (3건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|
| 3037 | SetQueryInfoGet | SCP.SCP0106_GET_CAPA_LOSS_PLAN_{?this._sheet_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=8 |
| 3078 | SetQueryInfoSaveModel | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_{?this._division_type_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=2 |
| 3277 | SetQueryInfoSaveLine | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name} | MATCH_PATTERN | 후보 복수 — 패턴 매칭, 실행 시 결정 · matches=2 |

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 372 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 8 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_MST_SHEET_COLUMNS | 226 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| dbo.SCM_MST_SHEET_MEASURE | 109 | dbmeta_dbo_SCM_MST_SHEET_MEASURE.csv |
| dbo.SCM_MST_TITLESET_USER | 244 | dbmeta_dbo_SCM_MST_TITLESET_USER.csv |
| dbo.TB_FX_Favorite | 4 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 5 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 12 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (1건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 3172 | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE | commented:NOT_IN_FOXQUERY |

## 10. Division별 Grid 정의 (메타 규칙 전개, 상세 grid_rule.csv)
규칙: DIVISION_ID 빈값=전체 / VISIBLE_FLAG·VALID_YN='Y' / USER_SELECTABLE_FLAG='N'=필수 / DEFAULT_FLAG='Y'=기본 / 그 외=선택. 셀 값은 `필수+기본/선택` 컬럼 수.

| 테이블 | 프로그램 | 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| SCM_MST_SHEET_COLUMNS | SCP0106 | 1ST_CUTOFF_LINE_ASSEMBLY | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | 1ST_CUTOFF_LINE_ELTR | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | 2ND_CUTOFF_LINE_ASSEMBLY | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 | 21/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | 2ND_CUTOFF_LINE_ELTR | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 | 22/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | CURRENT_ASSEMBLY | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 | 26/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | CURRENT_ELTR | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 | 30/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | CUTOFF_MODEL_ASSEMBLY | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 |
| SCM_MST_SHEET_COLUMNS | SCP0106 | CUTOFF_MODEL_ELTR | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 | 27/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | 1ST_CUTOFF_LINE_ASSEMBLY | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | 1ST_CUTOFF_LINE_ELTR | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | 2ND_CUTOFF_LINE_ASSEMBLY | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | 2ND_CUTOFF_LINE_ELTR | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 | 6/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | CURRENT_ASSEMBLY | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | CURRENT_ELTR | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | CUTOFF_MODEL_ASSEMBLY | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 | 25/0 |
| SCM_MST_SHEET_MEASURE | SCP0106 | CUTOFF_MODEL_ELTR | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 | 20/0 |

실제 SP 실행 결과 대조: 112개 시트×division 비교, 차이 6720건 (grid_diff.csv). 날짜 컬럼 등 SP가 생성하는 컬럼은 '메타에 없음'으로 표시됩니다.

## 11. 코드로 정의된 Grid — 구성 방식: **META(프레임워크) (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: {?kvp.Key}
- 메타 컬럼 생성 호출(프레임워크): SetSheetHeaderColumnSCP@RefreshSheetHeader:1834

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| ChangeColumnNameToCodeName |  | 1105 | 표시/라벨 변경 | set:ColumnName | ColumnName = CODE |  | if(tbl.Columns.Contains(codeColumnName)) |
| ChangeColumnNameToCodeName |  | 1110 | 표시/라벨 변경 | set:ColumnName | ColumnName = NAME |  | if(tbl.Columns.Contains(nameColumnName)) |
| RefreshColumnsVisible |  | 1899 | 표시/라벨 변경 | set:Resizable | Resizable = {?false} |  | for(c <= _si.GetMaxColumnIndex()) ⟫ if(colName.Contains("_ASSIGN_PRIORITY")) |
| RefreshColumnsVisible |  | 1909 | 표시/라벨 변경 | set:Resizable | Resizable = {?true} |  | for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains("_ASSIGN_PRIORITY")) ⟫ if(colName.Substring(0, 4).Equals("M_00")) ⟫ if(show) |
| RefreshColumnsVisible |  | 1915 | 표시/라벨 변경 | set:Resizable | Resizable = {?false} |  | for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains("_ASSIGN_PRIORITY")) ⟫ if(colName.Substring(0, 4).Equals("M_00")) ⟫ else!(show) |
| RefreshColumnsVisible |  | 1922 | 표시/라벨 변경 | set:Resizable | Resizable = {?true} |  | for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains("_ASSIGN_PRIORITY")) ⟫ else!(colName.Substring(0, 4).Equals("M_00")) ⟫ if(colName.Substring(0, 4).Equals("M_01") \|\| colName.Substring(0, 2).Equals("Y_")) |
| RefreshColumnsVisible |  | 1929 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  |  |
| EditButton |  | 2555 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | if(this.IsEditMode) |
| EditButton |  | 2556 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | if(this.IsEditMode) |
| EditButton |  | 2560 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | else!(this.IsEditMode) |
| EditButton |  | 2561 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | else!(this.IsEditMode) |
| EditButton |  | 2570 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | foreach(dateCol in _sheetDateColumns) ⟫ if(this.IsEditMode) |
| EditButton |  | 2574 | 표시/라벨 변경 | SetVisibleSheetColumn | {?GetSheetInfo(spdMain.Name, _sheet_idx)} |  | foreach(dateCol in _sheetDateColumns) ⟫ else!(this.IsEditMode) |
| InitializeComponent |  | 1079 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 1080 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 1081 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 1082 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1ST_CUTOFF_LINE_ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 |
| 1ST_CUTOFF_LINE_ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 |
| 2ND_CUTOFF_LINE_ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 |
| 2ND_CUTOFF_LINE_ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 |
| CURRENT_ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 | 26 |
| CURRENT_ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 |
| CUTOFF_MODEL_ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 | 25 |
| CUTOFF_MODEL_ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (6 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","<field:dtYesOrNo>","75","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshOperation","1420","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","GetSpdTitle","1601","ctor","fox","SCP.SCP0104_GET_SPREAD_TITLE","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","SetQueryInfoGet","3037","prop","fox","SCP.SCP0106_GET_CAPA_LOSS_PLAN_{?this._sheet_name}","SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR","MATCH_PATTERN","SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY","EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, INSERT:#TBLSCP0106_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0106_PLAN_TP, SELECT:#TBLSCP0106_DATE_COLS, INSERT:#TBLSCP0106_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0106_MEASURE_EDITABLE, SELECT:#TBLSCP0106_MEASURE_ALL, INSERT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, INSERT:#TBLSCP0106_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_V, REF:STRING_SPLIT, DELETE:#TBLSCP0106_RAW, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SELECT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:#TBLSCP0106_RAW, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, INSERT:#TBLSCP0106_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, INSERT:#TBLSCP0104_EQPUIPMENT_TEMP, SELECT:SCM_MST_EQUIPMENT_SN, SELECT:SCM_MMD_EQPT_PRDT_SPEED_SN, INSERT:#TBLSCP0104_EQPUIPMENT, SELECT:#TBLSCP0104_EQPUIPMENT_TEMP, INSERT:#TBLSCP0104_EQPUIPMENT_LINE, SELECT:#TBLSCP0104_EQPUIPMENT, INSERT:#TBLSCP_NICKNAME_ELTR, REF:FN_SCM0002_GET_CAPA_ITEM_POPUP, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, INSERT:#TBLSCP0106_RAW_KEYS_LINES, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_ITEM_SN, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY, INSERT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_TEMP, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_RAW_TEMP, INSERT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_ALL, SELECT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_ALL, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY","","matches=8"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","SetQueryInfoSaveModel","3078","prop","fox","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_{?this._division_type_name}","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR","MATCH_PATTERN","SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR","EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE","","matches=2"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","SetQueryInfoSaveLine","3277","prop","fox","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name}","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR","MATCH_PATTERN","SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR","EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN","","matches=2"
```

### FILE flow.csv (24 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.btnColumn.Click","btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.Load","Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.Load","Form_Load > InitControls > RefreshAll > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboDivision.SelectedIndexChanged","cboDivision_SelectedIndexChanged > RefreshAll > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboVersion.SelectedIndexChanged","cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboVersion.SelectedIndexChanged","cboVersion_SelectedIndexChanged > RefreshAll > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboVersionSeq.SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged > RefreshAll > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboVersionSeq.SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboProgressStatus.SelectedIndexChanged","cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboProgressStatus.SelectedIndexChanged","cboProgressStatus_SelectedIndexChanged > cboSheetType_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboSheetType.SelectedIndexChanged","cboSheetType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.cboSheetType.SelectedIndexChanged","cboSheetType_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.clbSite.SelectedIndexChanged","clbSite_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.clbPlant.SelectedIndexChanged","clbPlant_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.clbFactory.SelectedIndexChanged","clbFactory_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.clbLine.SelectedIndexChanged","clbLine_SelectedIndexChanged > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.rgrpDivisionType.SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle","GetSpdTitle","1601","SCP.SCP0104_GET_SPREAD_TITLE","MATCH","SP SCP0104_GET_SPREAD_TITLE","EXEC:SCP0104_GET_SPREAD_TITLE, REF:FN_SCP0104_GET_SPREAD_TITLE, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT:SCM_SYS_CALENDAR_M"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","event","this.rgrpDivisionType.SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged > RefreshAll > RefreshOperation","RefreshOperation","1420","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","button","FindButton","FindButton > FindData > FindDataMain > SetQueryInfoGet","SetQueryInfoGet","3037","SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR","MATCH_PATTERN","SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY","EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, INSERT:#TBLSCP0106_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0106_PLAN_TP, SELECT:#TBLSCP0106_DATE_COLS, INSERT:#TBLSCP0106_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0106_MEASURE_EDITABLE, SELECT:#TBLSCP0106_MEASURE_ALL, INSERT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, INSERT:#TBLSCP0106_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_V, REF:STRING_SPLIT, DELETE:#TBLSCP0106_RAW, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SELECT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:#TBLSCP0106_RAW, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, INSERT:#TBLSCP0106_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, INSERT:#TBLSCP0104_EQPUIPMENT_TEMP, SELECT:SCM_MST_EQUIPMENT_SN, SELECT:SCM_MMD_EQPT_PRDT_SPEED_SN, INSERT:#TBLSCP0104_EQPUIPMENT, SELECT:#TBLSCP0104_EQPUIPMENT_TEMP, INSERT:#TBLSCP0104_EQPUIPMENT_LINE, SELECT:#TBLSCP0104_EQPUIPMENT, INSERT:#TBLSCP_NICKNAME_ELTR, REF:FN_SCM0002_GET_CAPA_ITEM_POPUP, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, INSERT:#TBLSCP0106_RAW_KEYS_LINES, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_ITEM_SN, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY, INSERT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_TEMP, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_RAW_TEMP, INSERT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_ALL, SELECT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_ALL, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","button","SaveButton","SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveLine","SetQueryInfoSaveLine","3277","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR","MATCH_PATTERN","SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY | SP SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR","EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW_1, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_LN, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_CUTF, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_SCP_PROD_PLAN_DDN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","button","SaveButton","SaveButton > SaveData > SaveDataMain > SetQueryInfoGet","SetQueryInfoGet","3037","SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_1ST_CUTOFF_LINE_ELTR|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ASSEMBLY|SCP.SCP0106_GET_CAPA_LOSS_PLAN_2ND_CUTOFF_LINE_ELTR","MATCH_PATTERN","SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY | SP SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR | SP SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY","EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, INSERT:#TBLSCP0106_DATE_COLS, REF:FN_SCP0104_GET_SPREAD_TITLE, INSERT:#TBLSCP0106_PLAN_TP, SELECT:#TBLSCP0106_DATE_COLS, INSERT:#TBLSCP0106_MEASURE_ALL, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#TBLSCP0106_MEASURE_EDITABLE, SELECT:#TBLSCP0106_MEASURE_ALL, INSERT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:SCM_MST_SHEET_MEASURE, INSERT:#TBLSCP0104_CODE_ALL, SELECT:SCP_MST_CAPA_LINE, INSERT:#TBLSCP0104_SITE, SELECT:#TBLSCP0104_CODE_ALL, INSERT:#TBLSCP0104_COMPANY, INSERT:#TBLSCP0104_PLANT, INSERT:#TBLSCP0104_FACTORY, INSERT:#TBLSCP0104_LINE, INSERT:#TBLSCP0104_OPERATION, SELECT:SCM_MST_OPERATION_SN, SELECT:SCM_ADM_LOOKUP_MASTER, INSERT:#TBLSCP0106_RAW, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_V, REF:STRING_SPLIT, DELETE:#TBLSCP0106_RAW, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ASSEMBLY, SELECT:#TBLSCP0106_MEASURE_VISIBLE, SELECT:#TBLSCP0106_RAW, SELECT:SCM_SYS_CALENDAR_M, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, INSERT:#TBLSCP0106_EQP, SELECT:SCP_MST_CAPA_ELTR_LINE, INSERT:#TBLSCP0104_EQPUIPMENT_TEMP, SELECT:SCM_MST_EQUIPMENT_SN, SELECT:SCM_MMD_EQPT_PRDT_SPEED_SN, INSERT:#TBLSCP0104_EQPUIPMENT, SELECT:#TBLSCP0104_EQPUIPMENT_TEMP, INSERT:#TBLSCP0104_EQPUIPMENT_LINE, SELECT:#TBLSCP0104_EQPUIPMENT, INSERT:#TBLSCP_NICKNAME_ELTR, REF:FN_SCM0002_GET_CAPA_ITEM_POPUP, SELECT:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_V, INSERT:#TBLSCP0106_RAW_KEYS_LINES, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CURRENT_ELTR, SELECT:SCP_MST_FINAL_ITEM, SELECT:SCM_MST_ITEM_SN, EXEC:SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY, INSERT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_TEMP, SELECT:SCP_MST_CAPA_LOSS_PLAN_MDL_CUTF, INSERT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_RAW_TEMP, INSERT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_KEYS, SELECT:#TBLSCP0106_MEASURE, INSERT:#TBLSCP0106_RAW_ALL, SELECT:#TBLSCP0106_RAW_FULL_MEASURE, SELECT:#TBLSCP0106_RAW_ALL, DYNAMIC@SCP0106_GET_CAPA_LOSS_PLAN_CUTOFF_MODEL_ASSEMBLY"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","button","SaveButton","SaveButton > SaveData > SaveDataMain > SetQueryInfoSaveModel","SetQueryInfoSaveModel","3078","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY|SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR","MATCH_PATTERN","SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY | SP SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR","EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ASSEMBLY, EXEC:PR_SCM_SYS_LOG_BATCH, REF:SCM_ARR_SPL_CNT, INSERT:#T_SCP0106_DATE_COLUMNS, REF:STRING_SPLIT, INSERT:#T_SCP0106_DATE_VALUES_TEMP, SELECT:#T_SCP0106_DATE_COLUMNS, INSERT:#T_SCP0106_DATE_VALUES, SELECT:#T_SCP0106_DATE_VALUES_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, SELECT:#T_SCP0106_DATE_VALUES, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_LOSS_PLAN_MDL_BASE, INSERT:SCM_SYS_LOG_BATCH, EXEC:SCP0106_SAVE_CAPA_LOSS_PLAN_MODEL_ELTR, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_TEMP, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_RAW, DELETE:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, INSERT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, MERGE:SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL, SELECT:#T_SCP0106_SCP_MST_CAPA_ELTR_LOSS_PLAN_MDL_BASE"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","75","biz:CommonData.YesOrNo","BIZ_MATCH","",""
```

### FILE events.csv (18 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","212","this.btnColumn","Click","btnColumn_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan",".ctor","1078","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1859","this.cboDivision","SelectedIndexChanged","cboDivision_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1860","this.cboVersion","SelectedIndexChanged","cboVersion_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1861","this.cboVersionSeq","SelectedIndexChanged","cboVersionSeq_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1862","this.cboProgressStatus","SelectedIndexChanged","cboProgressStatus_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1863","this.cboSheetType","SelectedIndexChanged","cboSheetType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1864","this.clbSite","SelectedIndexChanged","clbSite_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1865","this.clbPlant","SelectedIndexChanged","clbPlant_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1866","this.clbFactory","SelectedIndexChanged","clbFactory_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1867","this.clbLine","SelectedIndexChanged","clbLine_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1868","this.clbOperation","SelectedIndexChanged","clbOperation_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1873","this.spdMain","KeyDown","spdMain_KeyDown","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1880","this.btnItemId","Click","btnItem_Click","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1882","this.chkShowRate","CheckedChanged","chkShowRate_CheckedChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitEvent","1884","this.rgrpDivisionType","SelectedIndexChanged","rgrpDivisionType_SelectedIndexChanged","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","AfterFindData","2758","_defaultDataModel","Changed","_defaultDataModel_Changed","-="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","AfterFindData","2761","_defaultDataModel","Changed","_defaultDataModel_Changed","+="
```

### FILE controls.csv (45 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","","32"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","imageList1","System.Windows.Forms.ImageList","","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","this","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","usrLayoutControl2","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","btnColumn","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbLine","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbOperation","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbFactory","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbPlant","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","cboDivision","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbSite","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","cboVersion","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","cboProgressStatus","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","cboSheetType","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","chkShowRate","GSCM.Windows.Forms.Controls.UsrCheckBox","usrLayoutControl2","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","clbElectrodeType","GSCM.Windows.Forms.Controls.UsrCheckedList","usrLayoutControl2","48"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","txtItem","System.Windows.Forms.TextBox","usrLayoutControl2","49"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","btnItemId","GSCM.Windows.Forms.Controls.UsrButton","usrLayoutControl2","50"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","cboVersionSeq","GSCM.Windows.Forms.Controls.UsrCombo","usrLayoutControl2","51"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","txtPlanType","System.Windows.Forms.TextBox","usrLayoutControl2","52"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","rgrpDivisionType","DevExpress.XtraEditors.RadioGroup","usrLayoutControl2","53"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlGroup2","DevExpress.XtraLayout.LayoutControlGroup","","54"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","Division","DevExpress.XtraLayout.LayoutControlItem","","55"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","Division3","DevExpress.XtraLayout.LayoutControlItem","","56"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","Division1","DevExpress.XtraLayout.LayoutControlItem","","57"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem8","DevExpress.XtraLayout.LayoutControlItem","","58"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem4","DevExpress.XtraLayout.LayoutControlItem","","59"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","ucpSheetType","DevExpress.XtraLayout.LayoutControlItem","","60"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem6","DevExpress.XtraLayout.LayoutControlItem","","61"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","lciItem","DevExpress.XtraLayout.LayoutControlItem","","62"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem10","DevExpress.XtraLayout.LayoutControlItem","","63"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","emptySpaceItem4","DevExpress.XtraLayout.EmptySpaceItem","","64"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","lciDivisionType","DevExpress.XtraLayout.LayoutControlItem","","65"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","VersionSeq","DevExpress.XtraLayout.LayoutControlItem","","66"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","PlanType","DevExpress.XtraLayout.LayoutControlItem","","67"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","68"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","lciElectrodeType","DevExpress.XtraLayout.LayoutControlItem","","69"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","lciOperation","DevExpress.XtraLayout.LayoutControlItem","","70"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","lciShowRate","DevExpress.XtraLayout.LayoutControlItem","","71"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","72"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","73"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","emptySpaceItem2","DevExpress.XtraLayout.EmptySpaceItem","","74"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","spdMain","FarPoint.Win.Spread.FpSpread","this","75"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","76"
```

### FILE props.csv (87 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","115","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","119","usrLayoutControl1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","128","layoutControlGroup1","Size","new System.Drawing.Size(657, 184)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","139","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","142","usrConditionPanel1","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","144","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","166","usrLayoutControl2","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","170","usrLayoutControl2","Size","new System.Drawing.Size(1346, 110)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","172","usrLayoutControl2","Text","""usrLayoutControl2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","206","btnColumn","Size","new System.Drawing.Size(24, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","247","clbLine","Size","new System.Drawing.Size(265, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","287","clbOperation","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","327","clbFactory","Size","new System.Drawing.Size(246, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","367","clbPlant","Size","new System.Drawing.Size(160, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","407","cboDivision","Size","new System.Drawing.Size(148, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","444","clbSite","Size","new System.Drawing.Size(166, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","484","cboVersion","Size","new System.Drawing.Size(126, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","521","cboProgressStatus","Size","new System.Drawing.Size(100, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","559","cboSheetType","Size","new System.Drawing.Size(80, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","566","chkShowRate","Checked","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","595","chkShowRate","Size","new System.Drawing.Size(296, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","598","chkShowRate","Text","""Show Rate Columns"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","634","clbElectrodeType","Size","new System.Drawing.Size(133, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","645","txtItem","Size","new System.Drawing.Size(175, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","679","btnItemId","Size","new System.Drawing.Size(24, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","718","cboVersionSeq","Size","new System.Drawing.Size(87, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","724","txtPlanType","Enabled","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","727","txtPlanType","Size","new System.Drawing.Size(37, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","741","rgrpDivisionType","Size","new System.Drawing.Size(292, 24)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","772","layoutControlGroup2","Size","new System.Drawing.Size(1346, 116)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","777","lciDivisionType","Control","this.rgrpDivisionType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","781","lciDivisionType","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","788","lciItem","Control","this.txtItem"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","794","lciItem","Size","new System.Drawing.Size(270, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","797","lciItem","Text","""Basic Nickname"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","804","layoutControlItem10","Control","this.btnItemId"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","811","layoutControlItem10","Size","new System.Drawing.Size(30, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","814","layoutControlItem10","Text","""layoutControlItem2"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","820","lciShowRate","Control","this.chkShowRate"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","826","lciShowRate","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","833","layoutControlItem1","Control","this.btnColumn"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","836","layoutControlItem1","Size","new System.Drawing.Size(141, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","846","emptySpaceItem1","Size","new System.Drawing.Size(641, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","851","Division","Control","this.cboDivision"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","857","Division","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","866","Division1","Control","this.cboVersion"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","872","Division1","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","875","Division1","Text","""Plan Month"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","882","VersionSeq","Control","this.cboVersionSeq"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","888","VersionSeq","Size","new System.Drawing.Size(155, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","891","VersionSeq","Text","""Version"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","898","PlanType","Control","this.txtPlanType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","904","PlanType","Size","new System.Drawing.Size(45, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","914","Division3","Control","this.cboProgressStatus"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","920","Division3","Size","new System.Drawing.Size(145, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","923","Division3","Text","""Status"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","930","ucpSheetType","Control","this.cboSheetType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","936","ucpSheetType","Size","new System.Drawing.Size(105, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","939","ucpSheetType","Text","""Status"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","950","emptySpaceItem2","Size","new System.Drawing.Size(491, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","955","layoutControlItem8","Control","this.clbSite"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","961","layoutControlItem8","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","964","layoutControlItem8","Text","""Site"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","971","layoutControlItem2","Control","this.clbPlant"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","976","layoutControlItem2","Size","new System.Drawing.Size(300, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","979","layoutControlItem2","Text","""Plant"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","986","layoutControlItem4","Control","this.clbFactory"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","991","layoutControlItem4","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","994","layoutControlItem4","Text","""Building"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1001","layoutControlItem6","Control","this.clbLine"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1006","layoutControlItem6","Size","new System.Drawing.Size(250, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1009","layoutControlItem6","Text","""Line"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1016","lciOperation","Control","this.clbOperation"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1021","lciOperation","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1024","lciOperation","Text","""Operation"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1031","lciElectrodeType","Control","this.clbElectrodeType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1037","lciElectrodeType","Size","new System.Drawing.Size(200, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1040","lciElectrodeType","Text","""Line Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1050","emptySpaceItem4","Size","new System.Drawing.Size(141, 32)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1057","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1062","spdMain","Size","new System.Drawing.Size(1346, 464)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1113","this","Text","""SCP0106_CAPA_Loss_Plan"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshPlanType","1237","txtPlanType","Text","_plan_type"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitSpread","1629","spdMain.Sheets[i]","Visible","(i == this._sheet_idx)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","SetVisibleElectrodeType","3460","lciItem","Text","ScpCapa.ItemNames.NICK_NAME"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","SetVisibleElectrodeType","3464","lciItem","Text","ItemNames.MODEL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","btnItem_Click","4343","txtItem","Text","nicknames"
```

### FILE grid_effective.csv (226 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IDX","IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_IDX","LINE_IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_END_YM","SCP_PRDN_PLAN_REF_END_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_ST_YM","SCP_PRDN_PLAN_REF_ST_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICK_NAME","Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IDX","IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_IDX","LINE_IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_END_YM","SCP_PRDN_PLAN_REF_END_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_ST_YM","SCP_PRDN_PLAN_REF_ST_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"1ST_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IDX","IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_IDX","LINE_IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_END_YM","SCP_PRDN_PLAN_REF_END_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_ST_YM","SCP_PRDN_PLAN_REF_ST_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICK_NAME","Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IDX","IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_IDX","LINE_IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_END_YM","SCP_PRDN_PLAN_REF_END_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SCP_PRDN_PLAN_REF_ST_YM","SCP_PRDN_PLAN_REF_ST_YM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO_GR","SORT_ORDER_NO_GR","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"2ND_CUTOFF_LINE_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DAY_CNT_BASE","DAY_CNT_BASE","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Line Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_CD","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_NM","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICK_NAME","Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Equipment Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","ELTR_TP_NM_EN","Equipment Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","EQUIPMENT_NAME","Equipment Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_CD","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_NM","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","ITEM_CNT","ITEM_CNT","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_IDX","LINE_IDX","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CURRENT_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Line Type","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_CD","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_NM","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Basic Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ASSEMBLY","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASE_QTY","Base","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","BASIC_NICK_NAME","Nickname","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","COMPANY_ID","Company","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","DIVISION_ID","Div","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","ELTR_LN_TP_CD","Equipment Type","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","ELTR_TP_NM_EN","LineType","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_ID","Building","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","FACTORY_NAME","Building Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_CD","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","IPRV_GOL_DIVS_NM","Improvement/Goal","META","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김","숨김"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_ID","Line","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","LINE_NAME","Line Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE","Level 2","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_GROUP_NAME","Level 1","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","MEASURE_NAME","Level 2","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","NICK_NAME","Model","META","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수","필수"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_ID","Operation","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","OPERATION_NAME","Operation Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PFRSLT_QTY","Result","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_ID","Plant","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","PLANT_NAME","Plant Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_ID","Site","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SITE_NAME","Site Name","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SORT_ORDER_NO","SORT_ORDER_NO","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_BASE_PPM","SPEED_BASE_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","SPEED_PPM","SPEED_PPM","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_ID","Ver","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
"CUTOFF_MODEL_ELTR","메타 정의만, 코드 미참조(미사용 가능)","VER_SEQ","Seq","META","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본","기본"
```

### FILE grid_code.csv (25 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","ChangeColumnNameToCodeName","1105","","OVERRIDE","set:ColumnName","HARDCODED","","","","CODE","ColumnName","if(tbl.Columns.Contains(codeColumnName))","""CODE"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","ChangeColumnNameToCodeName","1110","","OVERRIDE","set:ColumnName","HARDCODED","","","","NAME","ColumnName","if(tbl.Columns.Contains(nameColumnName))","""NAME"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","CreateSpread","1587","","SHEET","AddSheet","EXPR","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ {?kvp.Key} ¦ {?kvp.Key} ¦ 3 ¦ 1 ¦ 35","","foreach(kvp in this._SHEETS)","spdMain ¦ kvp.Key ¦ kvp.Key ¦ 3 ¦ 1 ¦ 35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitSpread","1632","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?_sheet_idx}","","","spdMain.Name ¦ _sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitSpread","1636","","SHEET","InitSheet","EXPR","","","","{?this._sheet_idx}","","","this._sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","InitSpread","1638","","SHEET","ChangeSheet","EXPR","","","","{?this._sheet_idx}","","","this._sheet_idx"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","MergeKeyColumns","1820","","OTHER","ColumnHeaderSpan","EXPR","","","","0 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","0 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","MergeKeyColumns","1821","","OTHER","ColumnHeaderSpan","EXPR","","","","1 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","1 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","MergeKeyColumns","1822","","OTHER","ColumnHeaderSpan","EXPR","","","","2 ¦ {?headers.First().Key} ¦ 1 ¦ {?headers.Count} ¦ 20 ¦ {?headers.First().Value} ¦ {?FPHAlign.Center}","iRow,iCol,iRowCount,iColCount,iHeight,sHeaderString,fph","for(c <= toIdx) ⟫ else!(_si.ActiveSheet.ColumnHeader.Columns[""1""].Label == _si.ActiveSheet.ColumnHeader.Columns[""1""- 1].Label) ⟫ if(headers.Count > 1)","2 ¦ headers.First().Key ¦ 1 ¦ headers.Count ¦ 20 ¦ headers.First().Value ¦ FPHAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshSheetHeader","1834","","META_BUILD","SetSheetHeaderColumnSCP","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ 3 ¦ {p:refreshAllColumn} ¦ {?_fixed_column_name}","siObj,iColumnHeaderRowCount,chkAll,datePreColumnName","","_si ¦ 3 ¦ refreshAllColumn ¦ _fixed_column_name"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshColumnsVisible","1899","","OVERRIDE","set:Resizable","EXPR","","","","{?false}","Resizable","for(c <= _si.GetMaxColumnIndex()) ⟫ if(colName.Contains(""_ASSIGN_PRIORITY""))","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshColumnsVisible","1909","","OVERRIDE","set:Resizable","EXPR","","","","{?true}","Resizable","for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains(""_ASSIGN_PRIORITY"")) ⟫ if(colName.Substring(0, 4).Equals(""M_00"")) ⟫ if(show)","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshColumnsVisible","1915","","OVERRIDE","set:Resizable","EXPR","","","","{?false}","Resizable","for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains(""_ASSIGN_PRIORITY"")) ⟫ if(colName.Substring(0, 4).Equals(""M_00"")) ⟫ else!(show)","false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshColumnsVisible","1922","","OVERRIDE","set:Resizable","EXPR","","","","{?true}","Resizable","for(c <= _si.GetMaxColumnIndex()) ⟫ else!(colName.Contains(""_ASSIGN_PRIORITY"")) ⟫ else!(colName.Substring(0, 4).Equals(""M_00"")) ⟫ if(colName.Substring(0, 4).Equals(""M_01"") || colName.Substring(0, 2).Equals(""Y_""))","true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","RefreshColumnsVisible","1929","","OVERRIDE","SetVisibleSheetColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ {?false} ¦ ?new List<string>() { DefColumns.VER_ID , DefColumns.VER_SEQ …","si,isEditMode,columnNames","","_si ¦ this.IsEditMode ¦ new List<string>() { DefColumns.VER_ID , DefColumns.VER_SEQ …"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2555","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ PFRSLT_QTY ¦ 140 ¦ {?true}","si,columnName,columnWidth,visible","if(this.IsEditMode)","_si ¦ DefColumns.PFRSLT_QTY ¦ DEF_DATE_COL_WIDTH_EDIT ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2556","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ BASE_QTY ¦ 140 ¦ {?true}","si,columnName,columnWidth,visible","if(this.IsEditMode)","_si ¦ DefColumns.BASE_QTY ¦ DEF_DATE_COL_WIDTH_EDIT ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2560","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ PFRSLT_QTY ¦ 80 ¦ {?true}","si,columnName,columnWidth,visible","else!(this.IsEditMode)","_si ¦ DefColumns.PFRSLT_QTY ¦ DEF_DATE_COL_WIDTH ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2561","","OVERRIDE","SetVisibleSheetColumn","HARDCODED","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ BASE_QTY ¦ 80 ¦ {?true}","si,columnName,columnWidth,visible","else!(this.IsEditMode)","_si ¦ DefColumns.BASE_QTY ¦ DEF_DATE_COL_WIDTH ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2570","","OVERRIDE","SetVisibleSheetColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ {?dateCol} ¦ 140 ¦ {?true}","si,columnName,columnWidth,visible","foreach(dateCol in _sheetDateColumns) ⟫ if(this.IsEditMode)","_si ¦ COLUMN_NAME ¦ DEF_DATE_COL_WIDTH_EDIT ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","SCP0106_CAPA_Loss_Plan","EditButton","2574","","OVERRIDE","SetVisibleSheetColumn","EXPR","","","","{?GetSheetInfo(spdMain.Name, _sheet_idx)} ¦ {?dateCol} ¦ 80 ¦ {?true}","si,columnName,columnWidth,visible","foreach(dateCol in _sheetDateColumns) ⟫ else!(this.IsEditMode)","_si ¦ COLUMN_NAME ¦ DEF_DATE_COL_WIDTH ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1079","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1080","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1081","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.Designer.cs","SCP0106_CAPA_Loss_Plan","InitializeComponent","1082","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
```

### FILE meta_reads.csv (148 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","SCP_PROD_PLAN_DDN","247","_values","SCP_PROD_PLAN_DDN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","SCP_PROD_PLAN","260","_values","SCP_PROD_PLAN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","SCP_PROD_PLAN","266","_values","SCP_PROD_PLAN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_CAPA_M","275","_values","PROD_CAPA_M","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_CAPA_M","281","_values","PROD_CAPA_M","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_CAPA_D","290","_values","PROD_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_CAPA_D","298","_values","PROD_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","THRY_CAPA_D","307","_values","THRY_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","THRY_CAPA_D","315","_values","THRY_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","TEEP","324","_values","TEEP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","TEEP","330","_values","TEEP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_OP_RT","339","_values","PROD_OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PROD_OP_RT","347","_values","PROD_OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","AV_RT","356","_values","AV_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","AV_RT","365","_values","AV_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","LD_RT","374","_values","LD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","LD_RT","383","_values","LD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","OP_RT","392","_values","OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","OP_RT","401","_values","OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PF_RT","410","_values","PF_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PF_RT","418","_values","PF_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","QL_RT","427","_values","QL_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","QL_RT","435","_values","QL_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","SD_RT","444","_values","SD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","SD_RT","452","_values","SD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","WT_RT","461","_values","WT_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","WT_RT","467","_values","WT_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","TD_RT","476","_values","TD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","TD_RT","483","_values","TD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","MC_RT","492","_values","MC_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","MC_RT","499","_values","MC_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","ID_RT","508","_values","ID_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","ID_RT","515","_values","ID_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","NM_RT","524","_values","NM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","NM_RT","531","_values","NM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","ADJ_ULD_RT","540","_values","ADJ_ULD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","ADJ_ULD_RT","546","_values","ADJ_ULD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","BM_RT","555","_values","BM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","BM_RT","562","_values","BM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","CM_RT","571","_values","CM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","CM_RT","578","_values","CM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PD_RT","587","_values","PD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PD_RT","594","_values","PD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PM_RT","603","_values","PM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PM_RT","610","_values","PM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","UD_RT","619","_values","UD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","UD_RT","626","_values","UD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PP_RT","635","_values","PP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","PP_RT","642","_values","PP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","MR_RT","651","_values","MR_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","MR_RT","658","_values","MR_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","GetValueFromMeasureTable","869","this._tblMeasure.Rows[r]","LOSS_CD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCurrentCapaMeasureSet","Init","942","r","LOSS_CD","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCapaMeasureSet","DAY_CNT","1442","tbl.Rows[0]","DAY_CNT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\AssemblyUtils.cs","AssemblyCapaMeasureSetLine","PROD_CAPA_D","1656","t.Rows[0]","PROD_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","DAY_CNT","284","tbl.Rows[0]","DAY_CNT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SCP_PROD_PLAN_DDN","362","_values","SCP_PROD_PLAN_DDN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","LINE_IDX","374","_values","LINE_IDX","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","ITEM_CNT","386","_values","ITEM_CNT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SCP_PROD_PLAN","399","_values","SCP_PROD_PLAN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SCP_PROD_PLAN","405","_values","SCP_PROD_PLAN","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SPEED_PPM","416","_values","SPEED_PPM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SPEED_PPM","422","_values","SPEED_PPM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SPEED_BASE_PPM","432","_values","SPEED_BASE_PPM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SPEED_BASE_PPM","438","_values","SPEED_BASE_PPM","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_CAPA_M","467","_values","PROD_CAPA_M","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_CAPA_M","473","_values","PROD_CAPA_M","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_CAPA_D","482","_values","PROD_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_CAPA_D","490","_values","PROD_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","THRY_CAPA_D","499","_values","THRY_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","THRY_CAPA_D","507","_values","THRY_CAPA_D","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","TEEP","518","_values","TEEP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","TEEP","524","_values","TEEP","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_OP_RT","533","_values","PROD_OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PROD_OP_RT","541","_values","PROD_OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","AV_RT","550","_values","AV_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","AV_RT","559","_values","AV_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","LD_RT","568","_values","LD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","LD_RT","577","_values","LD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","OP_RT","586","_values","OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","OP_RT","595","_values","OP_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PF_RT","604","_values","PF_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","PF_RT","612","_values","PF_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","QL_RT","621","_values","QL_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","QL_RT","629","_values","QL_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SD_RT","638","_values","SD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","SD_RT","646","_values","SD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","WT_RT","655","_values","WT_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","WT_RT","661","_values","WT_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","TD_RT","670","_values","TD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","TD_RT","677","_values","TD_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","MC_RT","686","_values","MC_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","MC_RT","693","_values","MC_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","ID_RT","702","_values","ID_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","ID_RT","709","_values","ID_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\EltrUtils.cs","EltrCurrentCapaMeasureSet","NM_RT","718","_values","NM_RT","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP010
… (truncated, 8488 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE commented_calls.csv (1 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0106_CAPA_Loss_Plan\SCP0106_CAPA_Loss_Plan.cs","3172","fox","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE","SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE","commented:NOT_IN_FOXQUERY"
```
