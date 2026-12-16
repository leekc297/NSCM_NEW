# SCP0055 소스 링크

기준 경로: `06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/` (아래 CS = SCP0055_Shipment_Allo_Report.cs, DS = SCP0055_Shipment_Allo_Report.Designer.cs)

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:154](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L154) | InitControls | 154 | biz:CommonData.CommonDataList [code=LookupCommon] |
| [CS:271](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L271) | GetBucketType | 271 | DM.DM0003_GET_BUCKET_TYPE_CODE |
| [CS:779](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L779) | RefreshGrid | 779 | SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN |
| [CS:1049](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1049) | RefreshNote | 1049 | SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE |
| [CS:1274](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1274) | SaveData_Main | 1274 | SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN |
| [CS:1431](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1431) | SCM_SYS_LOG_BATCH | 1431 | SCP.PR_SCM_SYS_LOG_BATCH (진입점 미연결) |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:536](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L536) | InitializeComponent | 536 | clbTeam.SelectedIndexChanged += clbTeam_SelectedIndexChanged |
| [CS:123](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L123) | .ctor | 123 | Load += Form_Load |
| [CS:408](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L408) | InitEvent | 408 | btnModel_ID.Click += btnModel_ID_Click |
| [CS:409](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L409) | InitEvent | 409 | btnNickName.Click += btnNickName_Click |
| [CS:410](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L410) | InitEvent | 410 | spdMain.CellDoubleClick += SpdMain_CellDoubleClick |
| [CS:411](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L411) | InitEvent | 411 | cboBucketType.SelectedIndexChanged += cboBucketType_SelectedIndexChanged |
| [CS:412](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L412) | InitEvent | 412 | cboPlanDate.SelectedIndexChanged += cboPlanDate_SelectedIndexChanged |
| [CS:414](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L414) | InitEvent | 414 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [CS:415](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L415) | InitEvent | 415 | cboOperationGroup.SelectedIndexChanged += CboBizType_SelectedIndexChanged |
| [CS:416](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L416) | InitEvent | 416 | cboPlanDate.SelectedIndexChanged += CboPlanDate_SelectedIndexChanged |

## 3. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:374](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L374) | CreateSpread | 374 | spdMain AddSheet SpdSheet.shtMain, 인자 2, 1, 30 |
| [CS:378](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L378) | CreateSpread | 378 | spdGap AddSheet SpdSheet.shtMain, 인자 2, 1, 30 |
| [CS:390](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L390) | InitSpread | 390 | ChangeActiveSheet SpdSheet.shtMain |
| [CS:401](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L401) | SetSpreadInit | 401 | SetSheetHeaderColumn(siObj, 1) 메타 컬럼 생성 |
| [CS:188](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L188) | InitSpreadDateColumn | 188 | SetSheetHeaderColumn(spdInfo, 2) |
| [CS:200](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L200) | InitSpreadDateColumn | 200~204 | 기준월 이전 월 컬럼, 헤더 Result |
| [CS:209](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L209) | InitSpreadDateColumn | 209~213 | 기준월 이후 월 컬럼, 헤더 Plan |
| [CS:218](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L218) | InitSpreadDateColumn | 218~239 | 기준월 3컬럼 Result, Plan, Total, 헤더 병합 |
| [CS:247](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L247) | InitSpreadDateColumn | 247~250 | SUBTOTAL, 헤더 "소계" |
| [CS:254](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L254) | InitSpreadDateColumn | 254~257 | GAP |
| [CS:261](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L261) | InitSpreadDateColumn | 261~263 | 비고, 텍스트, 최대 500자 |
| [CS:502](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L502) | EditButton | 502 | GetSheetInfo(spdMain) |
| [CS:579](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L579) | FindData_Main | 579 | InitSpreadDateColumn(siMain, cboPlanDate) |
| [CS:582](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L582) | FindData_Main | 582 | InitSpreadDateColumn(siGap, cboGapDate) |
| [CS:726](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L726) | MergeGrid | 726~727 | DEPT_NAME 까지 컬럼 폭 자동 맞춤 (svMain, svGap) |
| [CS:983](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L983) | RefreshGrid | 983 | 결과 테이블 4개 이상일 때 SUB_TOTAL 폭 맞춤 |
| [CS:1136](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1136) | RefreshGridGAP | 1136 | GAP 폭 맞춤 |
| [CS:1355](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1355) | cboBucketType_SelectedIndexChanged | 1355 | SetSpreadColumn(siMain) |
| [CS:1366](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1366) | chkSum_CheckedChanged | 1366 | SetSpreadColumn(siMain), 배선 미확인 |
| [DS:1139](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1139) | InitializeComponent | 1139~1142 | spdMain 헤더 스타일, NoteIndicatorColor Red |
| [DS:1255](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1255) | InitializeComponent | 1255~1258 | spdGap 헤더 스타일, NoteIndicatorColor Red |

## 4. 데이터·메타 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [CS:279](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L279) | RefreshOperationGroup | 279 | GetCheckedListValue |
| [CS:295](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L295) | RefreshFromSite | 295~296 | GetCheckedListValue 2회 |
| [CS:325](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L325) | RefreshTeam | 325~330 | GetCheckedListValue, UserInfoContext.Current.NowGroupID (328, 330) |
| [CS:337](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L337) | RefreshGapDate | 337 | GetCheckedListValue |
| [CS:346](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L346) | RefreshPlanDate | 346 | GetCheckedListValue |
| [CS:470](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L470) | CboPlanDate_SelectedIndexChanged | 470 | GetCheckedListValue |
| [CS:474](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L474) | CboPlanType_SelectedIndexChanged | 474 | GetCheckedListValue, 배선 미확인 |
| [CS:822](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L822) | RefreshGrid | 822~828 | SITE_NAME, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME |
| [CS:848](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L848) | RefreshGrid | 848~854 | SITE_NAME, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME, YYYYMMDD, QTY |
| [CS:913](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L913) | RefreshGrid | 913~918 | SITE_NAME, EXTRA_SPEC, NICK_NAME, DEPT_NAME, YYYYMMDD, QTY |
| [CS:1458](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.cs#L1458) | OnShown | 1458 | BaseForm.OnShown, NowGroupID, USER_ID |

## 5. 조회조건 라벨 (Designer)

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [DS:829](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L829) | InitializeComponent | 829 | lblCombo "Operation Group*" |
| [DS:844](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L844) | InitializeComponent | 844 | lblCombo1 "Division*" |
| [DS:858](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L858) | InitializeComponent | 858 | lblItemId "Model" |
| [DS:870](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L870) | InitializeComponent | 870 | PlanDate "Plan Date*" |
| [DS:895](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L895) | InitializeComponent | 895 | lblBucket "Bucket" |
| [DS:968](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L968) | InitializeComponent | 968 | layoutControlItem2 "From Site" |
| [DS:990](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L990) | InitializeComponent | 990 | layoutControlItem8 "Cell Type GR" |
| [DS:1001](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1001) | InitializeComponent | 1001 | layoutControlItem12 "Team " |
| [DS:1012](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1012) | InitializeComponent | 1012 | layoutControlItem3 "Gap Date*" |
| [DS:1043](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1043) | InitializeComponent | 1043 | layoutControlItem1 "Nick Name" |
| [DS:1078](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1078) | InitializeComponent | 1078 | layoutControlItem7 "Period*" |
| [DS:1091](06.UIL/GSCM.SCP.Forms.UIL/Analysis/SCP0055_Shipment_Allo_Report/SCP0055_Shipment_Allo_Report.Designer.cs#L1091) | InitializeComponent | 1091 | layoutControlItem6 "~" |
