# SCP0120 화면 Fact Pack

> AsisFacts 정적 추출 결과. 본문 표는 현행(current/only) 파일 기준이며, 구버전 사본(legacy)은 CSV 에 함께 있습니다.
> ⚠ .sln 미등록 전용 프로젝트(current 로 취급 · files.csv sln_registered=N): 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj

## 1. 파일 구성
| 구분 | 파일 | 프로젝트 | 줄수 |
|---|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\Properties\AssemblyInfo.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\Properties\Resources.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj | 72 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj | 1013 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj | 437 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| button:FindButton | FindButton > FindData_Main | 399 | SCP.SCP0120_GET_LOOKUP_MASTER | MATCH | SP SCP0120_GET_LOOKUP_MASTER |
| button:SaveButton | SaveButton > SaveData > FindData_Main | 399 | SCP.SCP0120_GET_LOOKUP_MASTER | MATCH | SP SCP0120_GET_LOOKUP_MASTER |
| button:SaveButton | SaveButton > SaveData > FindData_Sub | 438 | SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL | MATCH | SP SCP0120_GET_LOOKUP_MASTER_DETAIL |
| button:SaveButton | SaveButton > SaveData | 630 | SCP.SCP0120_SAVE_LOOKUP_MASTER | MATCH | SP SCP0120_SAVE_LOOKUP_MASTER |
| button:SaveButton | SaveButton > SaveData | 631 | SCP.SCP0120_DELETE_LOOKUP_MASTER | MATCH | SP SCP0120_DELETE_LOOKUP_MASTER |
| button:SaveButton | SaveButton > SaveData | 632 | SCP.SCP0120_SAVE_LOOKUP_MASTER | MATCH | SP SCP0120_SAVE_LOOKUP_MASTER |
| button:SaveButton | SaveButton > SaveData | 747 | SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL | MATCH | SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL |
| button:SaveButton | SaveButton > SaveData | 748 | SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL | MATCH | SP SCP0120_DELETE_LOOKUP_MASTER_DETAIL |
| button:SaveButton | SaveButton > SaveData | 749 | SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL | MATCH | SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL |
| event:this.Load | Form_Load > InitControls | 152 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| event:this.spdMain.CellDoubleClick | SpdMain_CellDoubleClick > FindData_Sub | 438 | SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL | MATCH | SP SCP0120_GET_LOOKUP_MASTER_DETAIL |
| unreached:(진입점 미연결) | <field:dtSystem> | 35 | biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH |  |
| unreached:(진입점 미연결) | <field:dtYesOrNo> | 36 | biz:CommonData.YesOrNo | BIZ_MATCH |  |
| unreached:(진입점 미연결) | GetPlanGroupByUserID | 306 | SCP.SCP0121_GET_SEARCH_INFO | MATCH | SP SCP0121_GET_SEARCH_INFO |

## 3. 엔드포인트 목록
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 (SP 내부 EXEC 전이 포함) | DB 보강 |
|---|---|---:|---|---|---|
| biz:CommonData.CommonDataList [code=LookupCommon] | BIZ_MATCH | 1 |  |  | 코드분기 UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER, UP_FX_GetCommonDataList:SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL |
| biz:CommonData.YesOrNo | BIZ_MATCH | 2 |  |  |  |
| SCP.SCP0120_DELETE_LOOKUP_MASTER | MATCH | 1 | SP SCP0120_DELETE_LOOKUP_MASTER | EXEC:SCP0120_DELETE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL | MATCH | 1 | SP SCP0120_DELETE_LOOKUP_MASTER_DETAIL | EXEC:SCP0120_DELETE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0120_GET_LOOKUP_MASTER | MATCH | 1 | SP SCP0120_GET_LOOKUP_MASTER | EXEC:SCP0120_GET_LOOKUP_MASTER, SELECT:SCP_OPMZ_LOOKUP_MASTER |  |
| SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL | MATCH | 1 | SP SCP0120_GET_LOOKUP_MASTER_DETAIL | EXEC:SCP0120_GET_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL |  |
| SCP.SCP0120_SAVE_LOOKUP_MASTER | MATCH | 2 | SP SCP0120_SAVE_LOOKUP_MASTER | EXEC:SCP0120_SAVE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:SCP0120_SCP_OPT_LOOKUP_MASTER_HIST, INSERT:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_H |  |
| SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL | MATCH | 2 | SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL | EXEC:SCP0120_SAVE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH |  |
| SCP.SCP0121_GET_SEARCH_INFO | MATCH | 1 | SP SCP0121_GET_SEARCH_INFO | EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN |  |

## 4. DB 메타/데이터 컬럼 사용 (`row["COL"]`, `Field<T>("COL")`)
| 메서드 | 대상 | 컬럼 |
|---|---|---|
| FindData_Main | TheOne.Security.FoxUserInfoContext.Current | NowGroupID |
| FindData_Sub | TheOne.Security.FoxUserInfoContext.Current | NowGroupID |
| FindData_Sub | dtPlanGroupAll.Rows[i] | NAME |
| GetPlanGroupByUserID | TheOne.Security.FoxUserInfoContext.Current | NowGroupID |

### 4-2. 호출하는 프레임워크 메타 소비 메서드 (DB 값으로 Grid/컨트롤 속성 결정)
| 호출 메서드 | 호출 위치 | 프레임워크 구현 | 읽는 메타 컬럼 |
|---|---|---|---|
| DataBind | InitControls:152 | UsrComboBox.DataBind | CODE, NAME |
| SaveData | SaveButton:369 | PersonalSettingPopup.SaveData | DefaultGroupID, Default_GroupID, Language, TimeZone, USER_ID |
| GetCheckedListValue | FindData_Main:382 | CString.GetCheckedListValue | CODE |
| GetChanges | SaveData:634, SaveData:751 | FPExtensions.GetChanges | ROW_ID |

## 5. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this | Load | Form_Load | .ctor:128 |
| this.spdMain | CellDoubleClick | SpdMain_CellDoubleClick | .ctor:129 |

## 6. 컨트롤 (16개, 상세는 controls.csv)
| 유형 | 개수 | 컨트롤 |
|---|---:|---|
| LayoutControlItem | 3 | layoutControlItem1, layoutControlItem5, layoutControlItem2 |
| FpSpread | 2 | spdMain, spdSub |
| SheetView | 2 | spdMain_Sheet1, spdSub_Sheet1 |
| UsrComboBox | 2 | cboValid, cboLookupGroup |
| SplitContainer | 1 | splitContainer1 |
| UsrConditionPanel | 1 | usrConditionPanel1 |
| UsrLayoutControl | 1 | usrLayoutControl1 |
| UsrCheckedList2 | 1 | clbPlanGroup |
| UsrTextBox | 1 | txtLookupType |
| LayoutControlGroup | 1 | layoutControlGroup1 |
| EmptySpaceItem | 1 | emptySpaceItem1 |

## 7. 확인 필요 (0건)
| 줄 | 메서드 | 값 | 상태 | 비고 |
|---:|---|---|---|---|

## 8. DB 메타 데이터 (화면ID가 값으로 들어있는 메타 테이블 행)
| 메타 테이블 | 행 수 | 파일 |
|---|---:|---|
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 61 | dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL.csv |
| dbo.SCM_ADM_LOOKUP_MASTER_DETAIL_H | 1 | dbmeta_dbo_SCM_ADM_LOOKUP_MASTER_DETAIL_H.csv |
| dbo.TB_FX_Favorite | 1 | dbmeta_dbo_TB_FX_Favorite.csv |
| dbo.TB_FX_GroupMenuAuth | 3 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
| dbo.TB_FX_MenuItemInfo | 1 | dbmeta_dbo_TB_FX_MenuItemInfo.csv |
| dbo.TB_FX_ProgramInfo | 1 | dbmeta_dbo_TB_FX_ProgramInfo.csv |
| dbo.TB_FX_SearchCondition | 4 | dbmeta_dbo_TB_FX_SearchCondition.csv |

## 9. 주석/비활성 처리된 호출 (1건, 활성 집계 제외)
| 줄 | 값 | 상태 |
|---:|---|---|
| 783 | SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL | commented:MATCH |

## 10. Division별 Grid 정의
메타 테이블에 이 화면 PROGRAM_ID 행이 없습니다.

## 11. 코드로 정의된 Grid — 구성 방식: **HARDCODED (+코드 표시/라벨 변경)** (상세 grid_code.csv)
메타만으로는 화면이 결정되지 않습니다. 아래 코드 정의(하드코딩 컬럼, DB 루프, 분기별 표시 변경)를 메타(10장)와 함께 봐야 합니다.
- 코드에서 생성하는 시트: Lookup Type, Lookup Values

| 메서드 | 시트(추정) | 줄 | 구분 | API | 헤더 / 값 | 필드 | 분기 조건 |
|---|---|---:|---|---|---|---|---|
| InitSpread |  | 188 | 하드코딩 | AddTextColumn | Lookup TypeKey | LOOKUP_TYPE_KEY | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 189 | 하드코딩 | AddTextColumn | Lookup Type* | LOOKUP_TYPE | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 190 | 하드코딩 | AddTextColumn | Description* | DESCRIPTION | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 191 | 하드코딩 | AddComboColumn | System* | LOOKUP_GROUP | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 192 | 하드코딩 | AddComboColumn | Valid | VALID_YN | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 193 | 하드코딩 | AddTextColumn | Segment1* | SEGMENT1 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 194 | 하드코딩 | AddTextColumn | Segment2* | SEGMENT2 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 195 | 하드코딩 | AddTextColumn | Segment3* | SEGMENT3 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 196 | 하드코딩 | AddTextColumn | Segment4* | SEGMENT4 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 197 | 하드코딩 | AddTextColumn | Segment5* | SEGMENT5 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 198 | 하드코딩 | AddTextColumn | Segment6* | SEGMENT6 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 199 | 하드코딩 | AddTextColumn | Segment7* | SEGMENT7 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 200 | 하드코딩 | AddTextColumn | Segment8* | SEGMENT8 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 201 | 하드코딩 | AddTextColumn | Segment9* | SEGMENT9 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 203 | 하드코딩 | AddComboColumn | Admin* | SEGMENT10 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 204 | 하드코딩 | AddTextColumn | Attribute1 | ATTRIBUTE1 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 205 | 하드코딩 | AddTextColumn | Attribute2 | ATTRIBUTE2 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 206 | 하드코딩 | AddTextColumn | Attribute3 | ATTRIBUTE3 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 207 | 하드코딩 | AddTextColumn | Attribute4 | ATTRIBUTE4 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 208 | 하드코딩 | AddTextColumn | Attribute5 | ATTRIBUTE5 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 209 | 하드코딩 | AddTextColumn | Attribute6 | ATTRIBUTE6 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 210 | 하드코딩 | AddTextColumn | Attribute7 | ATTRIBUTE7 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 211 | 하드코딩 | AddTextColumn | Attribute8 | ATTRIBUTE8 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 212 | 하드코딩 | AddTextColumn | Attribute9 | ATTRIBUTE9 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 213 | 하드코딩 | AddTextColumn | Attribute10 | ATTRIBUTE10 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 214 | 하드코딩 | AddTextColumn | Attribute11 | ATTRIBUTE11 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 215 | 하드코딩 | AddTextColumn | Attribute12 | ATTRIBUTE12 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 216 | 하드코딩 | AddTextColumn | Attribute13 | ATTRIBUTE13 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 217 | 하드코딩 | AddTextColumn | Attribute14 | ATTRIBUTE14 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 218 | 하드코딩 | AddTextColumn | Attribute15 | ATTRIBUTE15 | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 219 | 하드코딩 | AddTextColumn | Created By | CREATED_BY | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 220 | 하드코딩 | AddDateTimeColumn | Creation Date | CREATION_DATE | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 221 | 하드코딩 | AddTextColumn | Last Updated By | LAST_UPDATED_BY | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 222 | 하드코딩 | AddDateTimeColumn | Last Update Date | LAST_UPDATE_DATE | if(spreadInfo.SheetName == "Lookup Type") |
| InitSpread |  | 234 | 하드코딩 | AddTextColumn | Lookup Type* | LOOKUP_TYPE | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 235 | 하드코딩 | AddTextColumn | Segment1 | SEGMENT1 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 236 | 하드코딩 | AddTextColumn | Segment2 | SEGMENT2 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 237 | 하드코딩 | AddTextColumn | Segment3 | SEGMENT3 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 238 | 하드코딩 | AddTextColumn | Segment4 | SEGMENT4 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 239 | 하드코딩 | AddTextColumn | Segment5 | SEGMENT5 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 240 | 하드코딩 | AddTextColumn | Segment6 | SEGMENT6 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 241 | 하드코딩 | AddTextColumn | Segment7 | SEGMENT7 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 242 | 하드코딩 | AddTextColumn | Segment8 | SEGMENT8 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 243 | 하드코딩 | AddTextColumn | Segment9 | SEGMENT9 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 244 | 하드코딩 | AddComboColumn | Valid | VALID_YN | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 245 | 하드코딩 | AddTextColumn | Attribute1 | ATTRIBUTE1 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 246 | 하드코딩 | AddTextColumn | Attribute2 | ATTRIBUTE2 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 247 | 하드코딩 | AddTextColumn | Attribute3 | ATTRIBUTE3 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 248 | 하드코딩 | AddTextColumn | Attribute4 | ATTRIBUTE4 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 249 | 하드코딩 | AddTextColumn | Attribute5 | ATTRIBUTE5 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 250 | 하드코딩 | AddTextColumn | Attribute6 | ATTRIBUTE6 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 251 | 하드코딩 | AddTextColumn | Attribute7 | ATTRIBUTE7 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 252 | 하드코딩 | AddTextColumn | Attribute8 | ATTRIBUTE8 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 253 | 하드코딩 | AddTextColumn | Attribute9 | ATTRIBUTE9 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 254 | 하드코딩 | AddTextColumn | Attribute10 | ATTRIBUTE10 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 255 | 하드코딩 | AddTextColumn | Attribute11 | ATTRIBUTE11 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 256 | 하드코딩 | AddTextColumn | Attribute12 | ATTRIBUTE12 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 257 | 하드코딩 | AddTextColumn | Attribute13 | ATTRIBUTE13 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 258 | 하드코딩 | AddTextColumn | Attribute14 | ATTRIBUTE14 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 259 | 하드코딩 | AddTextColumn | Attribute15 | ATTRIBUTE15 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 260 | 하드코딩 | AddTextColumn | Display Seq | DISPLAY_SEQ | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 261 | 하드코딩 | AddTextColumn | Description | DESCRIPTION | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 262 | 하드코딩 | AddTextColumn | Created By | CREATED_BY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 263 | 하드코딩 | AddDateTimeColumn | Creation Date | CREATION_DATE | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 264 | 하드코딩 | AddTextColumn | Last Updated By | LAST_UPDATED_BY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 265 | 하드코딩 | AddDateTimeColumn | Last Update Date | LAST_UPDATE_DATE | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 267 | 하드코딩 | AddTextColumn | Segment10 | SEGMENT10 | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 270 | 하드코딩 | AddTextColumn | Segment1 | SEGMENT1_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 271 | 하드코딩 | AddTextColumn | Segment2 | SEGMENT2_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 272 | 하드코딩 | AddTextColumn | Segment3 | SEGMENT3_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 273 | 하드코딩 | AddTextColumn | Segment4 | SEGMENT4_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 274 | 하드코딩 | AddTextColumn | Segment5 | SEGMENT5_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 275 | 하드코딩 | AddTextColumn | Segment6 | SEGMENT6_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 276 | 하드코딩 | AddTextColumn | Segment7 | SEGMENT7_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 277 | 하드코딩 | AddTextColumn | Segment8 | SEGMENT8_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 278 | 하드코딩 | AddTextColumn | Segment9 | SEGMENT9_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitSpread |  | 279 | 하드코딩 | AddTextColumn | Segment10 | SEGMENT10_KEY | if(spreadInfo.SheetName == "Lookup Values") |
| InitializeComponent |  | 116 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 117 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 118 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 119 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |
| InitializeComponent |  | 344 | 표시/라벨 변경 | set:HorizontalAlignment | HorizontalAlignment = {?FarPoint.Win.Spread.CellHorizontalAlignment.General} |  |  |
| InitializeComponent |  | 345 | 표시/라벨 변경 | set:NoteIndicatorColor | NoteIndicatorColor = {?System.Drawing.Color.Red} |  |  |
| InitializeComponent |  | 346 | 표시/라벨 변경 | set:Parent | Parent = ColumnHeaderDefaultEnhanced |  |  |
| InitializeComponent |  | 347 | 표시/라벨 변경 | set:VerticalAlignment | VerticalAlignment = {?FarPoint.Win.Spread.CellVerticalAlignment.General} |  |  |

## 12. 최종 Grid (메타 + 코드 합성, division별 표시 컬럼 수 — 상세 grid_effective.csv)
최종 표시 = 메타(필수/기본) 또는 코드추가, 단 마지막 코드 변경이 →숨김이면 제외. `?` = 분기 조건을 정적으로 판단 못 한 건(실행 확인 필요).

| 시트 | 연결 규칙 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lookup Type | 코드 하드코딩 전용(메타 없음) | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |
| Lookup Values | 코드 하드코딩 전용(메타 없음) | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 |

연결 규칙: `META+코드연결` 메타 시트를 코드가 AddSheet/ChangeSheet 로 사용 · `메타 미연결(코드는 하드코딩)` 메타에 시트 정의가 있지만 코드는 그 이름을 쓰지 않고 Add*Column 으로 직접 구성(메타 행은 사실상 미사용) · `메타 정의만, 코드 미참조` 메타에만 있고 코드 어디서도 안 씀(폐기 후보) · `코드 하드코딩 전용` 메타 없이 코드로만 구성.
분기 조건 판단불가 적용 0건. 코드 분기는 division 변수 비교(==, Equals, StartsWith, Substring 등)만 평가합니다.


### FILE endpoints.csv (12 rows)
```csv
"variant","file","class","member","line","site_kind","kind","candidate","key","status","sp_or_sql","objects","via","detail"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","<field:dtSystem>","35","derived","biz","CommonData.CommonDataList [code=LookupCommon]","biz:CommonData.CommonDataList","BIZ_MATCH","","","Data.Common[case Type.LookupCommon:Type.LookupCommon] > Data.CallBizCommonData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","<field:dtYesOrNo>","36","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","Data.Common[case Type.YesOrNo:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitControls","152","derived","biz","CommonData.YesOrNo","biz:CommonData.YesOrNo","BIZ_MATCH","","","UsrComboBox.DataBind[case Type.YesOrNo:Type.YesOrNo] > Data.Common[case param:Type.YesOrNo] > Data.CallBizData",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","GetPlanGroupByUserID","306","ctor","fox","SCP.SCP0121_GET_SEARCH_INFO","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Main","399","ctor","fox","SCP.SCP0120_GET_LOOKUP_MASTER","SCP.SCP0120_GET_LOOKUP_MASTER","MATCH","SP SCP0120_GET_LOOKUP_MASTER","EXEC:SCP0120_GET_LOOKUP_MASTER, SELECT:SCP_OPMZ_LOOKUP_MASTER","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","438","ctor","fox","SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL","SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_GET_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_GET_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","630","prop","fox","SCP.SCP0120_SAVE_LOOKUP_MASTER","SCP.SCP0120_SAVE_LOOKUP_MASTER","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER","EXEC:SCP0120_SAVE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:SCP0120_SCP_OPT_LOOKUP_MASTER_HIST, INSERT:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","631","prop","fox","SCP.SCP0120_DELETE_LOOKUP_MASTER","SCP.SCP0120_DELETE_LOOKUP_MASTER","MATCH","SP SCP0120_DELETE_LOOKUP_MASTER","EXEC:SCP0120_DELETE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","632","prop","fox","SCP.SCP0120_SAVE_LOOKUP_MASTER","SCP.SCP0120_SAVE_LOOKUP_MASTER","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER","EXEC:SCP0120_SAVE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:SCP0120_SCP_OPT_LOOKUP_MASTER_HIST, INSERT:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_H","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","747","prop","fox","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_SAVE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","748","prop","fox","SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL","SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_DELETE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_DELETE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","SaveData","749","prop","fox","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_SAVE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH","",""
```

### FILE flow.csv (14 rows)
```csv
"variant","file","class","entry_kind","entry","path","member","line","endpoint","status","sp_or_sql","objects"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","event","this.Load","Form_Load > InitControls","InitControls","152","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","event","this.spdMain.CellDoubleClick","SpdMain_CellDoubleClick > FindData_Sub","FindData_Sub","438","SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_GET_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_GET_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","FindButton","FindButton > FindData_Main","FindData_Main","399","SCP.SCP0120_GET_LOOKUP_MASTER","MATCH","SP SCP0120_GET_LOOKUP_MASTER","EXEC:SCP0120_GET_LOOKUP_MASTER, SELECT:SCP_OPMZ_LOOKUP_MASTER"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","630","SCP.SCP0120_SAVE_LOOKUP_MASTER","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER","EXEC:SCP0120_SAVE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:SCP0120_SCP_OPT_LOOKUP_MASTER_HIST, INSERT:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","631","SCP.SCP0120_DELETE_LOOKUP_MASTER","MATCH","SP SCP0120_DELETE_LOOKUP_MASTER","EXEC:SCP0120_DELETE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, DELETE:SCP_OPMZ_LOOKUP_MASTER, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","632","SCP.SCP0120_SAVE_LOOKUP_MASTER","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER","EXEC:SCP0120_SAVE_LOOKUP_MASTER, EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:SCP0120_SCP_OPT_LOOKUP_MASTER_HIST, INSERT:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_H"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","747","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_SAVE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","748","SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_DELETE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_DELETE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, DELETE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData","SaveData","749","SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_SAVE_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_SAVE_LOOKUP_MASTER_DETAIL, EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCP_OPMZ_LOOKUP_MASTER_DETAIL, UPDATE:SCP_OPMZ_LOOKUP_MASTER_DETAIL, INSERT:SCM_SYS_LOG_BATCH"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData > FindData_Sub","FindData_Sub","438","SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL","MATCH","SP SCP0120_GET_LOOKUP_MASTER_DETAIL","EXEC:SCP0120_GET_LOOKUP_MASTER_DETAIL, SELECT:SCP_OPMZ_LOOKUP_MASTER_DETAIL"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","button","SaveButton","SaveButton > SaveData > FindData_Main","FindData_Main","399","SCP.SCP0120_GET_LOOKUP_MASTER","MATCH","SP SCP0120_GET_LOOKUP_MASTER","EXEC:SCP0120_GET_LOOKUP_MASTER, SELECT:SCP_OPMZ_LOOKUP_MASTER"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","unreached","(진입점 미연결)","GetPlanGroupByUserID","GetPlanGroupByUserID","306","SCP.SCP0121_GET_SEARCH_INFO","MATCH","SP SCP0121_GET_SEARCH_INFO","EXEC:SCP0121_GET_SEARCH_INFO, INSERT:#DIVISION_INFO, SELECT:SCM_MST_DIVISION, INSERT:#LINE_MASTER, SELECT:SCM_MST_LINE_SN, SELECT:SCM_MST_FACTORY_SN, SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL, INSERT:#OSP_PLANT_INFO, SELECT:SCM_MST_LINE_OSP, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:#LINE_MASTER, SELECT:#DIVISION_INFO, SELECT:SCP_MST_CAPA_LINE, SELECT:#OSP_PLANT_INFO, SELECT:SCP_OPMZ_PLAN_GR_M, SELECT:SCM_ADM_LOOKUP_MASTER, SELECT:SCM_OPERATION_M_SN"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","unreached","(진입점 미연결)","<field:dtYesOrNo>","<field:dtYesOrNo>","36","biz:CommonData.YesOrNo","BIZ_MATCH","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","unreached","(진입점 미연결)","<field:dtSystem>","<field:dtSystem>","35","biz:CommonData.CommonDataList [code=LookupCommon]","BIZ_MATCH","",""
```

### FILE events.csv (2 rows)
```csv
"variant","file","class","member","line","target","event","handler","op"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt",".ctor","128","this","Load","Form_Load","+="
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt",".ctor","129","this.spdMain","CellDoubleClick","SpdMain_CellDoubleClick","+="
```

### FILE controls.csv (16 rows)
```csv
"variant","file","class","name","type","parent","line"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","splitContainer1","System.Windows.Forms.SplitContainer","this","33"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","spdMain","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel1","34"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","spdMain_Sheet1","FarPoint.Win.Spread.SheetView","","35"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","usrConditionPanel1","GSCM.Windows.Forms.Controls.UsrConditionPanel","splitContainer1.Panel1","36"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","usrLayoutControl1","GSCM.Windows.Forms.Controls.UsrLayoutControl","usrConditionPanel1","37"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","clbPlanGroup","GSCM.Windows.Forms.Controls.UsrCheckedList2","usrLayoutControl1","38"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","cboValid","GSCM.Windows.Forms.Controls.UsrComboBox","usrLayoutControl1","39"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","txtLookupType","GSCM.Windows.Forms.Controls.UsrTextBox","usrLayoutControl1","40"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","layoutControlGroup1","DevExpress.XtraLayout.LayoutControlGroup","","41"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","emptySpaceItem1","DevExpress.XtraLayout.EmptySpaceItem","","42"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","layoutControlItem1","DevExpress.XtraLayout.LayoutControlItem","","43"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","layoutControlItem5","DevExpress.XtraLayout.LayoutControlItem","","44"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","layoutControlItem2","DevExpress.XtraLayout.LayoutControlItem","","45"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","spdSub","FarPoint.Win.Spread.FpSpread","splitContainer1.Panel2","46"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","spdSub_Sheet1","FarPoint.Win.Spread.SheetView","","47"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","cboLookupGroup","GSCM.Windows.Forms.Controls.UsrComboBox","","48"
```

### FILE props.csv (31 rows)
```csv
"variant","file","class","member","line","target","prop","value"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","73","splitContainer1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","77","splitContainer1","Orientation","System.Windows.Forms.Orientation.Horizontal"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","87","splitContainer1","Size","new System.Drawing.Size(1162, 658)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","88","splitContainer1","SplitterDistance","406"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","94","spdMain","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","99","spdMain","Size","new System.Drawing.Size(1162, 365)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","145","usrConditionPanel1","Dock","System.Windows.Forms.DockStyle.Top"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","148","usrConditionPanel1","Size","new System.Drawing.Size(1162, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","150","usrConditionPanel1","UsrPanelType","GSCM.Windows.Forms.Controls.UsrConditionPanel.PanelType.HidePanel"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","158","usrLayoutControl1","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","162","usrLayoutControl1","Size","new System.Drawing.Size(1162, 41)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","164","usrLayoutControl1","Text","""usrLayoutControl1"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","201","clbPlanGroup","Size","new System.Drawing.Size(182, 21)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","216","cboValid","Size","new System.Drawing.Size(80, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","248","txtLookupType","Size","new System.Drawing.Size(245, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","263","layoutControlGroup1","Size","new System.Drawing.Size(1162, 45)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","271","emptySpaceItem1","Size","new System.Drawing.Size(452, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","276","layoutControlItem1","Control","this.txtLookupType"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","281","layoutControlItem1","Size","new System.Drawing.Size(326, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","283","layoutControlItem1","Text","""Lookup Type"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","290","layoutControlItem5","Control","this.cboValid"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","295","layoutControlItem5","Size","new System.Drawing.Size(114, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","297","layoutControlItem5","Text","""Valid"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","306","layoutControlItem2","Control","this.clbPlanGroup"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","311","layoutControlItem2","Size","new System.Drawing.Size(250, 25)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","313","layoutControlItem2","Text","""Plan Group"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","322","spdSub","Dock","System.Windows.Forms.DockStyle.Fill"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","327","spdSub","Size","new System.Drawing.Size(1162, 248)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","378","cboLookupGroup","Size","new System.Drawing.Size(182, 20)"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","389","this","Text","""SCP0120_ConstraintMgmt"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","467","col","Visible","false"
```

### FILE grid_effective.csv (90 rows)
```csv
"sheet","sheet_rule","column","label","source","40","81","81_HD","81_HG","81_HM","81_ST","81_UC","82","EE","EE_HD","EE_HG","EE_HM","EE_ST","EE_UC"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE1","Attribute1","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE10","Attribute10","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE11","Attribute11","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE12","Attribute12","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE13","Attribute13","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE14","Attribute14","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE15","Attribute15","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE2","Attribute2","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE3","Attribute3","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE4","Attribute4","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE5","Attribute5","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE6","Attribute6","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE7","Attribute7","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE8","Attribute8","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","ATTRIBUTE9","Attribute9","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","CREATED_BY","Created By","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","CREATION_DATE","Creation Date","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","DESCRIPTION","Description*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","DISPLAY_SEQ","Display Seq","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","LAST_UPDATE_DATE","Last Update Date","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","LAST_UPDATED_BY","Last Updated By","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","LOOKUP_GROUP","System*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","LOOKUP_TYPE","Lookup Type*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","LOOKUP_TYPE_KEY","Lookup TypeKey","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT1","Segment1*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT1_KEY","Segment1","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT10","Admin*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT10_KEY","Segment10","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT2","Segment2*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT2_KEY","Segment2","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT3","Segment3*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT3_KEY","Segment3","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT4","Segment4*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT4_KEY","Segment4","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT5","Segment5*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT5_KEY","Segment5","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT6","Segment6*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT6_KEY","Segment6","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT7","Segment7*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT7_KEY","Segment7","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT8","Segment8*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT8_KEY","Segment8","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT9","Segment9*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Type","코드 하드코딩 전용(메타 없음)","SEGMENT9_KEY","Segment9","CODE","","","","","","","","","","","","","",""
"Lookup Type","코드 하드코딩 전용(메타 없음)","VALID_YN","Valid","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE1","Attribute1","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE10","Attribute10","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE11","Attribute11","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE12","Attribute12","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE13","Attribute13","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE14","Attribute14","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE15","Attribute15","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE2","Attribute2","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE3","Attribute3","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE4","Attribute4","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE5","Attribute5","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE6","Attribute6","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE7","Attribute7","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE8","Attribute8","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","ATTRIBUTE9","Attribute9","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","CREATED_BY","Created By","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","CREATION_DATE","Creation Date","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","DESCRIPTION","Description*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","DISPLAY_SEQ","Display Seq","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","LAST_UPDATE_DATE","Last Update Date","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","LAST_UPDATED_BY","Last Updated By","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","LOOKUP_GROUP","System*","CODE","","","","","","","","","","","","","",""
"Lookup Values","코드 하드코딩 전용(메타 없음)","LOOKUP_TYPE","Lookup Type*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","LOOKUP_TYPE_KEY","Lookup TypeKey","CODE","","","","","","","","","","","","","",""
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT1","Segment1*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT1_KEY","Segment1","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT10","Admin*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT10_KEY","Segment10","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT2","Segment2*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT2_KEY","Segment2","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT3","Segment3*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT3_KEY","Segment3","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT4","Segment4*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT4_KEY","Segment4","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT5","Segment5*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT5_KEY","Segment5","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT6","Segment6*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT6_KEY","Segment6","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT7","Segment7*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT7_KEY","Segment7","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT8","Segment8*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT8_KEY","Segment8","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT9","Segment9*","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","SEGMENT9_KEY","Segment9","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
"Lookup Values","코드 하드코딩 전용(메타 없음)","VALID_YN","Valid","CODE","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가","코드추가"
```

### FILE grid_code.csv (95 rows)
```csv
"variant","file","class","member","line","sheet_hint","kind","api","source","header","field","columns","args","arg_names","conditions","raw"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","CreateSpread","169","Lookup Type","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Lookup Type ¦ Lookup Type ¦ 1 ¦ 1 ¦ 30","","","spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","CreateSpread","170","Lookup Type","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?spdMain.ActiveSheetIndex}","","","spdMain.Name ¦ spdMain.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","CreateSpread","172","Lookup Values","SHEET","AddSheet","HARDCODED","","","","{?new FarPoint.Win.Spread.FpSpread()} ¦ Lookup Values ¦ Lookup Values ¦ 1 ¦ 1 ¦ 30","","","spdSub ¦ SpdSheet.shtSub ¦ SpdSheet.shtSub ¦ 1 ¦ 1 ¦ 30"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","CreateSpread","173","Lookup Values","SHEET","GetSheetInfo","EXPR","","","","{?spdSub.Name} ¦ {?spdSub.ActiveSheetIndex}","","","spdSub.Name ¦ spdSub.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","CreateSpread","175","Lookup Values","SHEET","ChangeSheet","EXPR","","","","","","",""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","185","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Lookup Type"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","188","","COLUMN","AddTextColumn","HARDCODED","Lookup TypeKey","LOOKUP_TYPE_KEY","","Lookup TypeKey ¦ LOOKUP_TYPE_KEY ¦ {?FPMerge.None} ¦ 160 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Lookup TypeKey"" ¦ DefColumns.LOOKUP_TYPE_KEY ¦ FPMerge.None ¦ 160 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","189","","COLUMN","AddTextColumn","HARDCODED","Lookup Type*","LOOKUP_TYPE","","Lookup Type* ¦ LOOKUP_TYPE ¦ {?FPMerge.None} ¦ 160 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Lookup Type*"" ¦ DefColumns.LOOKUP_TYPE ¦ FPMerge.None ¦ 160 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","190","","COLUMN","AddTextColumn","HARDCODED","Description*","DESCRIPTION","","Description* ¦ DESCRIPTION ¦ {?FPMerge.None} ¦ 220 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Description*"" ¦ DefColumns.DESCRIPTION ¦ FPMerge.None ¦ 220 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","191","","COLUMN","AddComboColumn","HARDCODED","System*","LOOKUP_GROUP","","System* ¦ LOOKUP_GROUP ¦ {?FPMerge.None} ¦ 80 ¦ {?true} ¦ {?Data.Common(Data.Type.LookupCommon, false, CConstVariable.System)} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,dt,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""System*"" ¦ DefColumns.LOOKUP_GROUP ¦ FPMerge.None ¦ 80 ¦ true ¦ dtSystem ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","192","","COLUMN","AddComboColumn","HARDCODED","Valid","VALID_YN","","Valid ¦ VALID_YN ¦ {?FPMerge.None} ¦ 50 ¦ {?true} ¦ {?Data.Common(Data.Type.YesOrNo, false)} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,dt,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Valid"" ¦ DefColumns.VALID_YN ¦ FPMerge.None ¦ 50 ¦ true ¦ dtYesOrNo ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","193","","COLUMN","AddTextColumn","HARDCODED","Segment1*","SEGMENT1","","Segment1* ¦ SEGMENT1 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment1*"" ¦ DefColumns.SEGMENT1 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","194","","COLUMN","AddTextColumn","HARDCODED","Segment2*","SEGMENT2","","Segment2* ¦ SEGMENT2 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment2*"" ¦ DefColumns.SEGMENT2 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","195","","COLUMN","AddTextColumn","HARDCODED","Segment3*","SEGMENT3","","Segment3* ¦ SEGMENT3 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment3*"" ¦ DefColumns.SEGMENT3 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","196","","COLUMN","AddTextColumn","HARDCODED","Segment4*","SEGMENT4","","Segment4* ¦ SEGMENT4 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment4*"" ¦ DefColumns.SEGMENT4 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","197","","COLUMN","AddTextColumn","HARDCODED","Segment5*","SEGMENT5","","Segment5* ¦ SEGMENT5 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment5*"" ¦ DefColumns.SEGMENT5 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","198","","COLUMN","AddTextColumn","HARDCODED","Segment6*","SEGMENT6","","Segment6* ¦ SEGMENT6 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment6*"" ¦ DefColumns.SEGMENT6 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","199","","COLUMN","AddTextColumn","HARDCODED","Segment7*","SEGMENT7","","Segment7* ¦ SEGMENT7 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment7*"" ¦ DefColumns.SEGMENT7 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","200","","COLUMN","AddTextColumn","HARDCODED","Segment8*","SEGMENT8","","Segment8* ¦ SEGMENT8 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment8*"" ¦ DefColumns.SEGMENT8 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","201","","COLUMN","AddTextColumn","HARDCODED","Segment9*","SEGMENT9","","Segment9* ¦ SEGMENT9 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Segment9*"" ¦ DefColumns.SEGMENT9 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","203","","COLUMN","AddComboColumn","HARDCODED","Admin*","SEGMENT10","","Admin* ¦ SEGMENT10 ¦ {?FPMerge.None} ¦ 50 ¦ {?true} ¦ {?Data.Common(Data.Type.YesOrNo, false)} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,dt,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Admin*"" ¦ DefColumns.SEGMENT10 ¦ FPMerge.None ¦ 50 ¦ true ¦ dtYesOrNo ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","204","","COLUMN","AddTextColumn","HARDCODED","Attribute1","ATTRIBUTE1","","Attribute1 ¦ ATTRIBUTE1 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute1"" ¦ DefColumns.ATTRIBUTE1 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","205","","COLUMN","AddTextColumn","HARDCODED","Attribute2","ATTRIBUTE2","","Attribute2 ¦ ATTRIBUTE2 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute2"" ¦ DefColumns.ATTRIBUTE2 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","206","","COLUMN","AddTextColumn","HARDCODED","Attribute3","ATTRIBUTE3","","Attribute3 ¦ ATTRIBUTE3 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute3"" ¦ DefColumns.ATTRIBUTE3 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","207","","COLUMN","AddTextColumn","HARDCODED","Attribute4","ATTRIBUTE4","","Attribute4 ¦ ATTRIBUTE4 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute4"" ¦ DefColumns.ATTRIBUTE4 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","208","","COLUMN","AddTextColumn","HARDCODED","Attribute5","ATTRIBUTE5","","Attribute5 ¦ ATTRIBUTE5 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute5"" ¦ DefColumns.ATTRIBUTE5 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","209","","COLUMN","AddTextColumn","HARDCODED","Attribute6","ATTRIBUTE6","","Attribute6 ¦ ATTRIBUTE6 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute6"" ¦ DefColumns.ATTRIBUTE6 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","210","","COLUMN","AddTextColumn","HARDCODED","Attribute7","ATTRIBUTE7","","Attribute7 ¦ ATTRIBUTE7 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute7"" ¦ DefColumns.ATTRIBUTE7 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","211","","COLUMN","AddTextColumn","HARDCODED","Attribute8","ATTRIBUTE8","","Attribute8 ¦ ATTRIBUTE8 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute8"" ¦ DefColumns.ATTRIBUTE8 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","212","","COLUMN","AddTextColumn","HARDCODED","Attribute9","ATTRIBUTE9","","Attribute9 ¦ ATTRIBUTE9 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute9"" ¦ DefColumns.ATTRIBUTE9 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","213","","COLUMN","AddTextColumn","HARDCODED","Attribute10","ATTRIBUTE10","","Attribute10 ¦ ATTRIBUTE10 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute10"" ¦ DefColumns.ATTRIBUTE10 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","214","","COLUMN","AddTextColumn","HARDCODED","Attribute11","ATTRIBUTE11","","Attribute11 ¦ ATTRIBUTE11 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute11"" ¦ DefColumns.ATTRIBUTE11 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","215","","COLUMN","AddTextColumn","HARDCODED","Attribute12","ATTRIBUTE12","","Attribute12 ¦ ATTRIBUTE12 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute12"" ¦ DefColumns.ATTRIBUTE12 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","216","","COLUMN","AddTextColumn","HARDCODED","Attribute13","ATTRIBUTE13","","Attribute13 ¦ ATTRIBUTE13 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute13"" ¦ DefColumns.ATTRIBUTE13 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","217","","COLUMN","AddTextColumn","HARDCODED","Attribute14","ATTRIBUTE14","","Attribute14 ¦ ATTRIBUTE14 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute14"" ¦ DefColumns.ATTRIBUTE14 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","218","","COLUMN","AddTextColumn","HARDCODED","Attribute15","ATTRIBUTE15","","Attribute15 ¦ ATTRIBUTE15 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Type"")","""Attribute15"" ¦ DefColumns.ATTRIBUTE15 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","219","","COLUMN","AddTextColumn","HARDCODED","Created By","CREATED_BY","","Created By ¦ CREATED_BY ¦ {?FPMerge.None} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Created By"" ¦ DefColumns.CREATED_BY ¦ FPMerge.None ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","220","","COLUMN","AddDateTimeColumn","HARDCODED","Creation Date","CREATION_DATE","","Creation Date ¦ CREATION_DATE ¦ {?FPMerge.None} ¦ 160 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Creation Date"" ¦ DefColumns.CREATION_DATE ¦ FPMerge.None ¦ 160 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","221","","COLUMN","AddTextColumn","HARDCODED","Last Updated By","LAST_UPDATED_BY","","Last Updated By ¦ LAST_UPDATED_BY ¦ {?FPMerge.None} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Last Updated By"" ¦ DefColumns.LAST_UPDATED_BY ¦ FPMerge.None ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","222","","COLUMN","AddDateTimeColumn","HARDCODED","Last Update Date","LAST_UPDATE_DATE","","Last Update Date ¦ LAST_UPDATE_DATE ¦ {?FPMerge.None} ¦ 160 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Type"")","""Last Update Date"" ¦ DefColumns.LAST_UPDATE_DATE ¦ FPMerge.None ¦ 160 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","231","","SHEET","InitSheet","EXPR","","","","{?spreadInfo.SheetName}","","if(spreadInfo.SheetName == ""Lookup Values"")","spreadInfo.SheetName"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","234","","COLUMN","AddTextColumn","HARDCODED","Lookup Type*","LOOKUP_TYPE","","Lookup Type* ¦ LOOKUP_TYPE ¦ {?FPMerge.None} ¦ 160 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Lookup Type*"" ¦ DefColumns.LOOKUP_TYPE ¦ FPMerge.None ¦ 160 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","235","","COLUMN","AddTextColumn","HARDCODED","Segment1","SEGMENT1","","Segment1 ¦ SEGMENT1 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment1"" ¦ DefColumns.SEGMENT1 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","236","","COLUMN","AddTextColumn","HARDCODED","Segment2","SEGMENT2","","Segment2 ¦ SEGMENT2 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment2"" ¦ DefColumns.SEGMENT2 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","237","","COLUMN","AddTextColumn","HARDCODED","Segment3","SEGMENT3","","Segment3 ¦ SEGMENT3 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment3"" ¦ DefColumns.SEGMENT3 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","238","","COLUMN","AddTextColumn","HARDCODED","Segment4","SEGMENT4","","Segment4 ¦ SEGMENT4 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment4"" ¦ DefColumns.SEGMENT4 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","239","","COLUMN","AddTextColumn","HARDCODED","Segment5","SEGMENT5","","Segment5 ¦ SEGMENT5 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment5"" ¦ DefColumns.SEGMENT5 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","240","","COLUMN","AddTextColumn","HARDCODED","Segment6","SEGMENT6","","Segment6 ¦ SEGMENT6 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment6"" ¦ DefColumns.SEGMENT6 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","241","","COLUMN","AddTextColumn","HARDCODED","Segment7","SEGMENT7","","Segment7 ¦ SEGMENT7 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment7"" ¦ DefColumns.SEGMENT7 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","242","","COLUMN","AddTextColumn","HARDCODED","Segment8","SEGMENT8","","Segment8 ¦ SEGMENT8 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment8"" ¦ DefColumns.SEGMENT8 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","243","","COLUMN","AddTextColumn","HARDCODED","Segment9","SEGMENT9","","Segment9 ¦ SEGMENT9 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment9"" ¦ DefColumns.SEGMENT9 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","244","","COLUMN","AddComboColumn","HARDCODED","Valid","VALID_YN","","Valid ¦ VALID_YN ¦ {?FPMerge.None} ¦ 50 ¦ {?true} ¦ {?Data.Common(Data.Type.YesOrNo, false)} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,dt,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Valid"" ¦ DefColumns.VALID_YN ¦ FPMerge.None ¦ 50 ¦ true ¦ dtYesOrNo ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","245","","COLUMN","AddTextColumn","HARDCODED","Attribute1","ATTRIBUTE1","","Attribute1 ¦ ATTRIBUTE1 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute1"" ¦ DefColumns.ATTRIBUTE1 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","246","","COLUMN","AddTextColumn","HARDCODED","Attribute2","ATTRIBUTE2","","Attribute2 ¦ ATTRIBUTE2 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute2"" ¦ DefColumns.ATTRIBUTE2 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","247","","COLUMN","AddTextColumn","HARDCODED","Attribute3","ATTRIBUTE3","","Attribute3 ¦ ATTRIBUTE3 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute3"" ¦ DefColumns.ATTRIBUTE3 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","248","","COLUMN","AddTextColumn","HARDCODED","Attribute4","ATTRIBUTE4","","Attribute4 ¦ ATTRIBUTE4 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute4"" ¦ DefColumns.ATTRIBUTE4 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","249","","COLUMN","AddTextColumn","HARDCODED","Attribute5","ATTRIBUTE5","","Attribute5 ¦ ATTRIBUTE5 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute5"" ¦ DefColumns.ATTRIBUTE5 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","250","","COLUMN","AddTextColumn","HARDCODED","Attribute6","ATTRIBUTE6","","Attribute6 ¦ ATTRIBUTE6 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute6"" ¦ DefColumns.ATTRIBUTE6 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","251","","COLUMN","AddTextColumn","HARDCODED","Attribute7","ATTRIBUTE7","","Attribute7 ¦ ATTRIBUTE7 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute7"" ¦ DefColumns.ATTRIBUTE7 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","252","","COLUMN","AddTextColumn","HARDCODED","Attribute8","ATTRIBUTE8","","Attribute8 ¦ ATTRIBUTE8 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute8"" ¦ DefColumns.ATTRIBUTE8 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","253","","COLUMN","AddTextColumn","HARDCODED","Attribute9","ATTRIBUTE9","","Attribute9 ¦ ATTRIBUTE9 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute9"" ¦ DefColumns.ATTRIBUTE9 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","254","","COLUMN","AddTextColumn","HARDCODED","Attribute10","ATTRIBUTE10","","Attribute10 ¦ ATTRIBUTE10 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute10"" ¦ DefColumns.ATTRIBUTE10 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","255","","COLUMN","AddTextColumn","HARDCODED","Attribute11","ATTRIBUTE11","","Attribute11 ¦ ATTRIBUTE11 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute11"" ¦ DefColumns.ATTRIBUTE11 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","256","","COLUMN","AddTextColumn","HARDCODED","Attribute12","ATTRIBUTE12","","Attribute12 ¦ ATTRIBUTE12 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute12"" ¦ DefColumns.ATTRIBUTE12 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","257","","COLUMN","AddTextColumn","HARDCODED","Attribute13","ATTRIBUTE13","","Attribute13 ¦ ATTRIBUTE13 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute13"" ¦ DefColumns.ATTRIBUTE13 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","258","","COLUMN","AddTextColumn","HARDCODED","Attribute14","ATTRIBUTE14","","Attribute14 ¦ ATTRIBUTE14 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute14"" ¦ DefColumns.ATTRIBUTE14 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","259","","COLUMN","AddTextColumn","HARDCODED","Attribute15","ATTRIBUTE15","","Attribute15 ¦ ATTRIBUTE15 ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Attribute15"" ¦ DefColumns.ATTRIBUTE15 ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","260","","COLUMN","AddTextColumn","HARDCODED","Display Seq","DISPLAY_SEQ","","Display Seq ¦ DISPLAY_SEQ ¦ {?FPMerge.None} ¦ 60 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Display Seq"" ¦ DefColumns.DISPLAY_SEQ ¦ FPMerge.None ¦ 60 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","261","","COLUMN","AddTextColumn","HARDCODED","Description","DESCRIPTION","","Description ¦ DESCRIPTION ¦ {?FPMerge.None} ¦ 120 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Description"" ¦ DefColumns.DESCRIPTION ¦ FPMerge.None ¦ 120 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","262","","COLUMN","AddTextColumn","HARDCODED","Created By","CREATED_BY","","Created By ¦ CREATED_BY ¦ {?FPMerge.None} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Created By"" ¦ DefColumns.CREATED_BY ¦ FPMerge.None ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","263","","COLUMN","AddDateTimeColumn","HARDCODED","Creation Date","CREATION_DATE","","Creation Date ¦ CREATION_DATE ¦ {?FPMerge.None} ¦ 160 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Creation Date"" ¦ DefColumns.CREATION_DATE ¦ FPMerge.None ¦ 160 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","264","","COLUMN","AddTextColumn","HARDCODED","Last Updated By","LAST_UPDATED_BY","","Last Updated By ¦ LAST_UPDATED_BY ¦ {?FPMerge.None} ¦ 100 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Last Updated By"" ¦ DefColumns.LAST_UPDATED_BY ¦ FPMerge.None ¦ 100 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","265","","COLUMN","AddDateTimeColumn","HARDCODED","Last Update Date","LAST_UPDATE_DATE","","Last Update Date ¦ LAST_UPDATE_DATE ¦ {?FPMerge.None} ¦ 160 ¦ {?true} ¦ {?FPHAlign.Center} ¦ {?FPVAlign.Center}","sHeaderText,sFieldName,merge,fWidth,bVisible,fph,fpv","if(spreadInfo.SheetName == ""Lookup Values"")","""Last Update Date"" ¦ DefColumns.LAST_UPDATE_DATE ¦ FPMerge.None ¦ 160 ¦ true ¦ FPHAlign.Center ¦ FPVAlign.Center"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","267","","COLUMN","AddTextColumn","HARDCODED","Segment10","SEGMENT10","","Segment10 ¦ SEGMENT10 ¦ {?FPMerge.None} ¦ 0 ¦ {?true}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment10"" ¦ DefColumns.SEGMENT10 ¦ FPMerge.None ¦ 0 ¦ true"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","270","","COLUMN","AddTextColumn","HARDCODED","Segment1","SEGMENT1_KEY","","Segment1 ¦ SEGMENT1_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment1"" ¦ DefColumns.SEGMENT1_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","271","","COLUMN","AddTextColumn","HARDCODED","Segment2","SEGMENT2_KEY","","Segment2 ¦ SEGMENT2_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment2"" ¦ DefColumns.SEGMENT2_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","272","","COLUMN","AddTextColumn","HARDCODED","Segment3","SEGMENT3_KEY","","Segment3 ¦ SEGMENT3_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment3"" ¦ DefColumns.SEGMENT3_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","273","","COLUMN","AddTextColumn","HARDCODED","Segment4","SEGMENT4_KEY","","Segment4 ¦ SEGMENT4_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment4"" ¦ DefColumns.SEGMENT4_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","274","","COLUMN","AddTextColumn","HARDCODED","Segment5","SEGMENT5_KEY","","Segment5 ¦ SEGMENT5_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment5"" ¦ DefColumns.SEGMENT5_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","275","","COLUMN","AddTextColumn","HARDCODED","Segment6","SEGMENT6_KEY","","Segment6 ¦ SEGMENT6_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment6"" ¦ DefColumns.SEGMENT6_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","276","","COLUMN","AddTextColumn","HARDCODED","Segment7","SEGMENT7_KEY","","Segment7 ¦ SEGMENT7_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment7"" ¦ DefColumns.SEGMENT7_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","277","","COLUMN","AddTextColumn","HARDCODED","Segment8","SEGMENT8_KEY","","Segment8 ¦ SEGMENT8_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment8"" ¦ DefColumns.SEGMENT8_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","278","","COLUMN","AddTextColumn","HARDCODED","Segment9","SEGMENT9_KEY","","Segment9 ¦ SEGMENT9_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment9"" ¦ DefColumns.SEGMENT9_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","InitSpread","279","","COLUMN","AddTextColumn","HARDCODED","Segment10","SEGMENT10_KEY","","Segment10 ¦ SEGMENT10_KEY ¦ {?FPMerge.None} ¦ 120 ¦ {?false}","sHeaderText,sFieldName,merge,fWidth,bVisible","if(spreadInfo.SheetName == ""Lookup Values"")","""Segment10"" ¦ DefColumns.SEGMENT10_KEY ¦ FPMerge.None ¦ 120 ¦ false"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","EditButton","349","","SHEET","GetSheetInfo","EXPR","","","","{?spdMain.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdMain"")","spdMain.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","EditButton","357","","SHEET","GetSheetInfo","EXPR","","","","{?spdSub.Name} ¦ {?fps.ActiveSheetIndex}","","if(fps != null) ⟫ if(fps.Name == ""spdSub"")","spdSub.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","446","","SHEET","GetSheetInfo","EXPR","","","","{?spdSub.Name} ¦ {?fps.ActiveSheetIndex}","","","spdSub.Name ¦ fps.ActiveSheetIndex"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","116","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","117","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","118","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","119","","OVERRIDE","set:VerticalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellVerticalAlignment.General}","VerticalAlignment","","FarPoint.Win.Spread.CellVerticalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","344","","OVERRIDE","set:HorizontalAlignment","EXPR","","","","{?FarPoint.Win.Spread.CellHorizontalAlignment.General}","HorizontalAlignment","","FarPoint.Win.Spread.CellHorizontalAlignment.General"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","345","","OVERRIDE","set:NoteIndicatorColor","EXPR","","","","{?System.Drawing.Color.Red}","NoteIndicatorColor","","System.Drawing.Color.Red"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","346","","OVERRIDE","set:Parent","HARDCODED","","","","ColumnHeaderDefaultEnhanced","Parent","","""ColumnHeaderDefaultEnhanced"""
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.Designer.cs","SCP0120_ConstraintMgmt","InitializeComponent","347","","OVERRIDE","set:VerticalAli
… (truncated, 153 chars more — 전체는 Fact Pack CSV 참조)
```

### FILE meta_reads.csv (5 rows)
```csv
"variant","file","class","member","line","receiver","column","via"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","GetPlanGroupByUserID","295","TheOne.Security.FoxUserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Main","384","TheOne.Security.FoxUserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","483","TheOne.Security.FoxUserInfoContext.Current","NowGroupID","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","512","dtPlanGroupAll.Rows[i]","NAME","[]"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","SCP0120_ConstraintMgmt","FindData_Sub","516","dtPlanGroupAll.Rows[i]","NAME","[]"
```

### FILE commented_calls.csv (1 rows)
```csv
"variant","file","line","kind","candidate","key","status"
"current","06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.cs","783","fox","SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL","SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL","commented:MATCH"
```
